// ClueDunnit – online spelen, ieder op een eigen apparaat.
// Verbinding: WebRTC van apparaat naar apparaat via PeerJS (js/vendor/peerjs.min.js).
// Om elkaar te vinden gebruikt PeerJS zijn gratis openbare dienst (0.peerjs.com); de zetten zelf gaan
// rechtstreeks tussen de apparaten. Het apparaat dat het spel maakt (de host) is de baas: het controleert
// elke zet en stuurt hem in een vaste volgorde naar iedereen. Elk apparaat speelt hetzelfde spel mee
// (zelfde startgetal voor het toeval) en laat alleen de eigen kaarten zien.
(function () {
  'use strict';
  const U = window.CD_UIX, S = U.S, esc = U.esc, D = window.CD_DATA, ART = window.CD_ART, E = window.CD_ENGINE;
  const $ = s => document.querySelector(s);
  const PREFIX = 'cluedunnit-';
  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // geen 0/O en 1/I: makkelijk over te typen
  const MAX = 6;
  const SITE = 'https://jmblom73.github.io/cluedunnit/';

  let peer = null, st = null, queue = Promise.resolve(), beat = null;
  const pending = {}; // eigen zetten die wachten op de host (alleen gast)

  // Wat ui.js gebruikt tijdens een online spel
  const session = {
    role: null, me: null, mySuspect: null, inGame: false,
    submit(c) { return st && st.role === 'host' ? hostLocal(c) : guestSubmit(c); },
    offline(idx) {
      if (!st || !S.game) return false; const sus = S.game.players[idx].suspect;
      if (st.role === 'host') { const s = st.seats.find(x => x.suspect === sus); return !!s && !s.online; }
      return (st.off || []).includes(sus);
    }
  };

  const rid = n => Array.from({ length: n }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const enqueue = fn => { queue = queue.then(fn).catch(e => console.error(e)); };
  const sendTo = (conn, m) => { try { if (conn && conn.open) conn.send(m); } catch (e) {} };

  function supported() {
    if (/claude\.ai$|claudeusercontent\.com$|claude\.site$/.test(location.hostname)) return false; // Artifact-venster: WebRTC mag daar niet
    return typeof RTCPeerConnection !== 'undefined';
  }
  function loadPeer() {
    if (window.Peer) return Promise.resolve();
    return new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = 'js/vendor/peerjs.min.js';
      sc.onload = res; sc.onerror = () => rej(new Error('De verbindingscode kon niet laden. Heb je internet?'));
      document.head.appendChild(sc);
    });
  }
  // ?peerhost=localhost:9000 gebruikt een eigen PeerJS-server (alleen voor testen)
  function peerOpts() {
    const q = new URLSearchParams(location.search).get('peerhost');
    if (!q) return { debug: 0 };
    const [host, port] = q.split(':');
    return { host, port: +port || 9000, path: '/', secure: false, debug: 0 };
  }
  function errText(err) {
    const t = err && err.type;
    if (t === 'peer-unavailable') return `Geen spel gevonden met code ${st && st.code}. Klopt de code, en staat het spel op het andere apparaat nog open?`;
    if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') return 'Geen verbinding met de verbindingsdienst. Heb je internet? Probeer het zo nog eens.';
    if (t === 'browser-incompatible') return 'Deze browser kan niet online spelen. Probeer Chrome, Safari, Edge of Firefox.';
    return (err && err.message) || 'Er ging iets mis met de verbinding.';
  }

  // ---------- host ----------
  function host() {
    leave(true);
    st = { role: 'host', phase: 'opening', seats: [{ token: 'host', suspect: null, online: true, host: true }], cmds: [], n: 0 };
    render();
    loadPeer().then(() => openHost(0)).catch(fail);
  }
  function openHost(tries) {
    const code = rid(4); const p = new window.Peer(PREFIX + code, peerOpts());
    p.on('open', () => { if (!st || st.role !== 'host') return p.destroy(); peer = p; st.code = code; st.phase = 'lobby'; startBeat(); render(); });
    p.on('error', err => {
      if (err.type === 'unavailable-id' && tries < 6) { p.destroy(); return openHost(tries + 1); }
      if (st && st.phase !== 'opening' && (err.type === 'network' || err.type === 'server-error' || err.type === 'socket-error')) return; // spel loopt al: de verbindingen blijven
      fail(err);
    });
    p.on('disconnected', () => { setTimeout(() => { if (peer === p && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 1500); });
    p.on('connection', c => {
      c.on('data', m => hostMsg(c, m));
      c.on('close', () => dropConn(c));
      c.on('error', () => dropConn(c));
    });
  }
  const seatOf = c => st.seats.find(s => s.conn === c);
  function hostMsg(c, m) {
    if (!st || st.role !== 'host' || !m || typeof m !== 'object') return;
    const seat = seatOf(c); if (seat) seat.last = Date.now();
    switch (m.k) {
      case 'hello': {
        const tok = String(m.token || '').slice(0, 40);
        let s = st.seats.find(x => x.token === tok && !x.host);
        if (!s) {
          if (st.phase === 'game') return sendTo(c, { k: 'full', msg: 'Dit spel is al begonnen. Vraag de host om een nieuw spel te maken.' });
          if (st.seats.length >= MAX) return sendTo(c, { k: 'full', msg: 'Dit spel zit vol: er spelen al zes mensen mee.' });
          s = { token: tok, suspect: null }; st.seats.push(s);
        }
        if (s.conn && s.conn !== c) try { s.conn.close(); } catch (e) {}
        const back = s.online === false;
        s.conn = c; s.online = true; s.last = Date.now();
        if (st.phase === 'game') { sendSync(s); if (back) U.toast(`${nameOfSeat(s)} is weer verbonden`); sendStatus(); U.renderAll(); }
        else lobbyChanged();
        break;
      }
      case 'pick':
        if (st.phase !== 'lobby' || !seat) return;
        if (D.SUSPECTS.some(x => x.id === m.suspect) && !st.seats.some(x => x !== seat && x.suspect === m.suspect)) seat.suspect = m.suspect;
        lobbyChanged(); break;
      case 'cmd': if (seat && st.phase === 'game') enqueue(() => hostRemote(seat, m.c)); break;
      case 'resync': if (seat && st.phase === 'game') sendSync(seat); break;
      case 'bye':
        if (!seat) return;
        if (st.phase === 'lobby') { st.seats.splice(st.seats.indexOf(seat), 1); lobbyChanged(); }
        else { seat.online = false; seat.conn = null; U.toast(`${nameOfSeat(seat)} is gestopt`); sendStatus(); U.renderAll(); }
        break;
    }
  }
  function dropConn(c) {
    if (!st || st.role !== 'host') return; const s = seatOf(c); if (!s) return;
    s.conn = null;
    if (st.phase === 'lobby') { st.seats.splice(st.seats.indexOf(s), 1); lobbyChanged(); return; }
    if (s.online) { s.online = false; U.toast(`${nameOfSeat(s)} is de verbinding kwijt. We wachten even.`); sendStatus(); U.renderAll(); }
  }
  const nameOfSeat = s => { const x = D.SUSPECTS.find(q => q.id === s.suspect); return x ? x.short : 'Een speler'; };
  function lobbyChanged() {
    st.seats.forEach((s, i) => { if (s.conn) sendTo(s.conn, { k: 'lobby', code: st.code, you: i, seats: st.seats.map(x => ({ suspect: x.suspect, host: !!x.host })) }); });
    U.refreshSetup(); render();
  }
  function sendStatus() {
    const off = st.seats.filter(s => !s.online).map(s => s.suspect);
    st.seats.forEach(s => sendTo(s.conn, { k: 'status', off }));
  }
  function sendSync(seat) { sendTo(seat.conn, { k: 'sync', setup: st.setup, cmds: st.cmds, n: st.n, you: seat.suspect }); }
  function broadcast(m) { st.seats.forEach(s => { if (!s.host) sendTo(s.conn, m); }); }
  function record(c) { st.n++; st.cmds.push(c); broadcast({ k: 'cmd', n: st.n, c }); }

  // een zet van de host zelf of van een computerspeler
  function hostLocal(c) {
    const r = U.exec(c); record(c); return Promise.resolve(r);
  }
  // een zet van een gast: controleren, uitvoeren, doorsturen, tonen
  async function hostRemote(seat, c) {
    const g = S.game; if (!g || !c || typeof c !== 'object') return;
    const idx = g.players.findIndex(p => p.suspect === seat.suspect);
    const ok = c.t === 'show' ? (g.pending && g.pending.refuter === idx) : (g.current.idx === idx && !g.over);
    if (!ok) return sendTo(seat.conn, { k: 'err', id: c.id, msg: 'Dat kan nu niet: je bent niet aan de beurt.' });
    const clean = { t: String(c.t), by: idx, id: c.id };
    ['to', 's', 'w', 'r', 'card'].forEach(k => { if (c[k] != null) clean[k] = String(c[k]); });
    const ctx = U.netCtx(); let r;
    try { r = U.exec(clean); } catch (e) { return sendTo(seat.conn, { k: 'err', id: c.id, msg: e.message }); }
    record(clean);
    await U.spectate(clean, r, ctx);
  }

  function buildSetup() {
    const f = $('#setupForm');
    const humanIds = st.seats.map(s => s.suspect);
    const ai = Math.min(+$('#aiCount').value, MAX - humanIds.length);
    const level = f.querySelector('input[name=level]:checked').value;
    const rest = E.shuffle(D.SUSPECTS.map(s => s.id).filter(id => !humanIds.includes(id)), Math.random);
    const options = { coop: f.querySelector('input[name=coop]:checked').value === '1' };
    ['night', 'clock', 'fog', 'passages', 'carriage'].forEach(k => { options[k] = f.querySelector(`input[name=${k}]`).checked; });
    return { online: true, seed: Math.floor(Math.random() * 2147483647), options,
      players: [...humanIds.map(id => ({ suspect: id, human: true })), ...rest.slice(0, ai).map(id => ({ suspect: id, human: false, level }))] };
  }
  function startGame(setup) {
    st.phase = 'game'; st.setup = setup; st.cmds = []; st.n = 0;
    session.role = 'host'; session.mySuspect = st.seats[0].suspect;
    broadcast({ k: 'start', setup });
    if (window.CD_SOUND && window.CD_SOUND.startWind) window.CD_SOUND.startWind();
    const dlg = $('#modal'); if (dlg.open) dlg.close();
    U.newGame(setup);
  }
  function again() {
    if (!st || st.role !== 'host') return;
    const humanIds = st.seats.map(s => s.suspect);
    const old = st.setup; const ai = old.players.filter(p => !p.human);
    const rest = E.shuffle(D.SUSPECTS.map(s => s.id).filter(id => !humanIds.includes(id)), Math.random);
    startGame({ online: true, seed: Math.floor(Math.random() * 2147483647), options: old.options,
      players: [...old.players.filter(p => p.human), ...ai.map((a, i) => ({ suspect: rest[i], human: false, level: a.level }))] });
  }

  // ---------- gast ----------
  function join(code) {
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    if (code.length !== 4) { U.toast('Een speelcode heeft 4 tekens'); return; }
    leave(true);
    let token; try { token = localStorage.getItem('cd-net-' + code); } catch (e) {}
    if (!token) { token = rid(12); try { localStorage.setItem('cd-net-' + code, token); } catch (e) {} }
    st = { role: 'guest', phase: 'connecting', code, token, seats: [], you: null, n: 0, last: Date.now() };
    render();
    loadPeer().then(() => {
      const p = new window.Peer(undefined, peerOpts()); peer = p;
      p.on('open', () => connect());
      p.on('error', err => {
        if (!st || st.role !== 'guest') return;
        if (st.phase === 'game' && err.type !== 'peer-unavailable') return; // we proberen het vanzelf opnieuw
        if (st.phase === 'game') return lost();
        fail(err);
      });
      p.on('disconnected', () => { setTimeout(() => { if (peer === p && !p.destroyed) try { p.reconnect(); } catch (e) {} }, 1500); });
    }).catch(fail);
  }
  function connect() {
    if (!st || st.role !== 'guest' || !peer || peer.destroyed) return;
    if (st.conn) try { st.conn.close(); } catch (e) {}
    const c = peer.connect(PREFIX + st.code, { reliable: true, serialization: 'json' });
    st.conn = c;
    c.on('open', () => { st.last = Date.now(); sendTo(c, { k: 'hello', token: st.token }); startBeat(); });
    c.on('data', m => { if (st && st.conn === c) { st.last = Date.now(); guestMsg(m); } });
    c.on('close', () => { if (st && st.conn === c) lost(); });
  }
  function guestMsg(m) {
    if (!m || typeof m !== 'object') return;
    switch (m.k) {
      case 'lobby': st.seats = m.seats; st.you = m.you; if (st.phase !== 'game') st.phase = 'lobby'; setLost(false); render(); break;
      case 'start':
        st.phase = 'game'; st.n = 0; setLost(false);
        session.role = 'guest'; session.mySuspect = st.seats[st.you] && st.seats[st.you].suspect;
        Object.keys(pending).forEach(id => { pending[id].rej(new Error('Nieuw spel')); delete pending[id]; });
        queue = Promise.resolve();
        { const dlg = $('#modal'); if (dlg.open) dlg.close(); }
        if (window.CD_SOUND && window.CD_SOUND.startWind) window.CD_SOUND.startWind();
        U.newGame(m.setup); break;
      case 'sync':
        st.phase = 'game'; setLost(false);
        session.role = 'guest'; session.mySuspect = m.you;
        Object.keys(pending).forEach(id => { pending[id].rej(new Error('Weer verbonden')); delete pending[id]; });
        queue = Promise.resolve().then(() => { { const dlg = $('#modal'); if (dlg.open) dlg.close(); } st.n = m.n; U.applySync(m.setup, m.cmds); }).catch(e => console.error(e));
        break;
      case 'cmd': enqueue(() => guestApply(m.n, m.c)); break;
      case 'err': if (pending[m.id]) { pending[m.id].rej(new Error(m.msg)); delete pending[m.id]; } else U.toast(m.msg); break;
      case 'status': st.off = m.off || []; U.renderAll(); break;
      case 'full': fail({ message: m.msg }); break;
      case 'end': hostEnded(); break;
    }
  }
  async function guestApply(n, c) {
    if (!S.game || !session.inGame) return;
    if (n <= st.n) return;            // al gehad
    if (n !== st.n + 1) return resync();
    const ctx = U.netCtx(); let r;
    try { r = U.exec(c); } catch (e) { console.error(e); return resync(); }
    st.n = n;
    if (c.id && pending[c.id]) { pending[c.id].res(r); delete pending[c.id]; return; }
    await U.spectate(c, r, ctx);
  }
  function resync() { sendTo(st.conn, { k: 'resync' }); }
  function guestSubmit(c) {
    return new Promise((res, rej) => {
      if (!st || !st.conn || !st.conn.open) return rej(new Error('Geen verbinding met de host. Even geduld…'));
      c.id = rid(10);
      const t = setTimeout(() => { if (pending[c.id]) { delete pending[c.id]; rej(new Error('De host antwoordt niet. Probeer het nog eens.')); } }, 20000);
      pending[c.id] = { res: v => { clearTimeout(t); res(v); }, rej: e => { clearTimeout(t); rej(e); } };
      sendTo(st.conn, { k: 'cmd', c });
    });
  }
  function lost() {
    if (!st || st.role !== 'guest') return;
    if (st.phase !== 'game') { fail({ message: 'De verbinding met de host is weg.' }); return; }
    setLost(true);
  }
  // balk bovenin tijdens het spel; we proberen vanzelf opnieuw te verbinden
  function setLost(on) {
    let b = $('#netLost');
    if (!on) { if (b) b.remove(); if (st) st.retry = 0; return; }
    if (!b) { b = document.createElement('div'); b.id = 'netLost'; b.className = 'net-lost'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.innerHTML = 'Verbinding met de host kwijt. Opnieuw verbinden… <button type="button" class="btn">Stoppen</button>';
    b.querySelector('button').onclick = () => U.leaveToMenu();
    st.retry = (st.retry || 0) + 1;
    if (peer && peer.disconnected && !peer.destroyed) try { peer.reconnect(); } catch (e) {}
    setTimeout(() => { if (st && st.role === 'guest' && $('#netLost')) connect(); }, 1200);
  }
  async function hostEnded() {
    const g = S.game; const ingame = st && st.phase === 'game';
    leave(true);
    if (ingame && g) { await U.modal('<h2>Het online spel is gestopt</h2><p>De host heeft het spel beëindigd.</p><button class="btn primary" data-v="ok" autofocus>Naar het menu</button>'); U.leaveToMenu(); }
    else { st = { role: 'guest', phase: 'error', msg: 'De host heeft het spel gestopt.' }; render(); }
  }

  // ---------- hartslag: merken dat iemand weg is ----------
  function startBeat() {
    clearInterval(beat);
    beat = setInterval(() => {
      if (!st) return clearInterval(beat);
      const now = Date.now();
      if (st.role === 'host') {
        st.seats.forEach(s => { if (s.host) return; sendTo(s.conn, { k: 'ping' }); if (st.phase === 'game' && s.online && s.last && now - s.last > 15000) { const c = s.conn; s.conn = null; s.online = false; if (c) try { c.close(); } catch (e) {} U.toast(`${nameOfSeat(s)} is de verbinding kwijt. We wachten even.`); sendStatus(); U.renderAll(); } });
      } else {
        sendTo(st.conn, { k: 'ping' });
        if (st.phase === 'game' && now - st.last > 15000) { st.last = now; setLost(true); }
      }
    }, 4000);
  }

  // ---------- stoppen ----------
  function leave(quiet) {
    clearInterval(beat);
    if (st) {
      if (st.role === 'host') st.seats.forEach(s => { if (!s.host) sendTo(s.conn, { k: 'end' }); });
      else sendTo(st.conn, { k: 'bye' });
    }
    const p = peer; peer = null;
    if (p) setTimeout(() => { try { p.destroy(); } catch (e) {} }, 300);
    Object.keys(pending).forEach(id => { pending[id].rej(new Error('Gestopt')); delete pending[id]; });
    st = null; session.inGame = false; session.role = null; setLost(false);
    if (!quiet) render();
  }
  function fail(err) {
    const msg = errText(err); const role = st ? st.role : null;
    leave(true); st = { role, phase: 'error', msg }; render();
  }

  // ---------- lobby op de voorpagina ----------
  function show(on) { const box = $('#netBox'); if (box) box.hidden = !on; if (on) render(); }
  function seatCount() { return st && st.seats ? st.seats.length : 0; }

  function render() {
    const box = $('#netBox'); if (!box) return;
    $('#setupForm').classList.toggle('net-guest', !!(st && st.role === 'guest' && st.phase !== 'error'));
    if (!supported()) {
      box.innerHTML = `<p class="net-note">Online spelen werkt niet in dit venster. Open ClueDunnit op de website, dan kan het wel: <a href="${SITE}" target="_blank" rel="noopener">${SITE.replace('https://', '')}</a></p>`;
      return;
    }
    if (!st || st.phase === 'error') {
      box.innerHTML = `${st && st.msg ? `<p class="net-error" role="alert">${esc(st.msg)}</p>` : ''}
        <p class="hint">Iedereen speelt op een eigen telefoon, tablet of computer, waar je ook bent. Eén persoon maakt het spel en deelt de code. De anderen tikken die code in. Er is internet nodig.</p>
        <div class="net-start">
          <button type="button" class="btn primary" id="netHost">Nieuw online spel maken</button>
          <div class="net-join"><label for="netCode">Of doe mee met code</label>
            <span class="net-join-row"><input id="netCode" class="net-code-in" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCD" inputmode="text">
            <button type="button" class="btn" id="netJoin">Doe mee</button></span></div>
        </div>`;
      box.querySelector('#netHost').onclick = host;
      const inp = box.querySelector('#netCode');
      inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); join(inp.value); } });
      box.querySelector('#netJoin').onclick = () => join(inp.value);
      return;
    }
    if (st.phase === 'opening' || st.phase === 'connecting') {
      box.innerHTML = `<p class="net-wait-line"><span class="net-spin" aria-hidden="true"></span>${st.role === 'host' ? 'Spel maken…' : `Verbinden met spel ${esc(st.code)}…`}</p><button type="button" class="btn ghost" id="netStop">Stoppen</button>`;
      box.querySelector('#netStop').onclick = () => leave();
      return;
    }
    // lobby
    const isHost = st.role === 'host';
    const seats = st.seats; const me = isHost ? 0 : st.you;
    const mine = seats[me] && seats[me].suspect;
    const link = /^https?:$/.test(location.protocol) ? location.origin + location.pathname + '?join=' + st.code : '';
    const ready = seats.length >= 2 && seats.every(s => s.suspect) && (!isHost || seats.every(s => s.online !== false));
    const list = seats.map((s, i) => {
      const x = D.SUSPECTS.find(q => q.id === s.suspect);
      return `<li class="${i === me ? 'me' : ''}">${x ? ART.portrait(x.id, x.color) : '<span class="net-empty" aria-hidden="true">?</span>'}<span><b>${i === me ? 'Jij' : 'Speler ' + (i + 1)}</b>${s.host ? ' (maakte het spel)' : ''}<small>${x ? esc(x.name) : 'kiest nog…'}</small></span></li>`;
    }).join('');
    const picks = D.SUSPECTS.map(x => {
      const takenBy = seats.findIndex(s => s.suspect === x.id); const own = takenBy === me; const taken = takenBy >= 0 && !own;
      return `<button type="button" class="pick net-pick" data-id="${x.id}" aria-pressed="${own}" ${taken ? 'disabled' : ''}>${ART.portrait(x.id, x.color, { label: x.name })}<span class="pick-name">${esc(x.short)}</span>${taken ? `<span class="pick-tag">Speler ${takenBy + 1}</span>` : own ? '<span class="pick-tag">Jij</span>' : ''}</button>`;
    }).join('');
    box.innerHTML = `<div class="net-code-box"><span>Speelcode</span><strong class="net-code">${esc(st.code)}</strong>
        ${isHost ? `<span class="hint">Geef deze code aan de anderen. Zij kiezen <b>Online</b> en tikken de code in.</span>
        ${link ? `<span class="net-share"><button type="button" class="btn" id="netShare">${navigator.share ? 'Deel de link' : 'Kopieer de link'}</button></span>` : ''}` : '<span class="hint">Je bent verbonden.</span>'}</div>
      <h3 class="net-h">Wie spelen er mee?</h3><ul class="net-seats">${list}</ul>
      <h3 class="net-h">${mine ? 'Jouw verdachte' : 'Kies je verdachte'}</h3><div class="suspect-picker net-picker">${picks}</div>
      ${isHost ? `<p class="hint">Computerspelers, niveau, samen of tegen elkaar en de extra regels kies je hieronder. ${seats.length < 2 ? 'Wacht tot er iemand meedoet.' : !ready ? 'Wacht tot iedereen een verdachte heeft gekozen.' : 'Iedereen is er. Begin maar!'}</p>`
        : `<p class="net-wait-line"><span class="net-spin" aria-hidden="true"></span>${mine ? 'Wacht tot de host de nacht begint…' : 'Kies een verdachte.'}</p>`}
      <div class="net-actions"><button type="button" class="btn ghost" id="netStop">Stoppen</button>${isHost ? `<button type="button" class="btn primary big" id="netGo" ${ready ? '' : 'disabled'}>Begin de nacht samen</button>` : ''}</div>`;
    box.querySelector('#netStop').onclick = () => leave();
    box.querySelectorAll('.net-pick').forEach(b => b.addEventListener('click', () => {
      if (isHost) { if (!seats.some((s, i) => i !== 0 && s.suspect === b.dataset.id)) { seats[0].suspect = b.dataset.id; lobbyChanged(); } }
      else sendTo(st.conn, { k: 'pick', suspect: b.dataset.id });
    }));
    const go = box.querySelector('#netGo'); if (go) go.onclick = () => startGame(buildSetup());
    const sh = box.querySelector('#netShare');
    if (sh) sh.onclick = async () => {
      const text = `Speel ClueDunnit met me! Code: ${st.code}`;
      if (navigator.share) { try { await navigator.share({ title: 'ClueDunnit', text, url: link }); } catch (e) {} return; }
      try { await navigator.clipboard.writeText(link); U.toast('Link gekopieerd'); } catch (e) { U.toast(link); }
    };
  }

  window.CD_NET = { session, host, join, leave: () => leave(), again, show, seatCount, render };

  // link met ?join=CODE: meteen meedoen
  const j = new URLSearchParams(location.search).get('join');
  if (j) {
    const r = document.querySelector('input[name=humans][value=net]');
    const classic = document.querySelector('input[name=mode][value=classic]');
    if (classic && !classic.checked) { classic.checked = true; classic.dispatchEvent(new Event('change')); }
    if (r) { r.checked = true; r.dispatchEvent(new Event('change')); }
    if (supported()) join(j);
  }
})();
