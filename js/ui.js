// ClueDunnit – besturing en schermen.
(function () {
  'use strict';
  const D = window.CD_DATA, E = window.CD_ENGINE, AI = window.CD_AI, ART = window.CD_ART, SND = window.CD_SOUND, FX = window.CD_FX;
  const $ = s => document.querySelector(s);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const S = { game: null, board: null, brains: {}, viewer: null, manual: {}, publicPasses: [], pendingRumors: {}, busy: false, lastSetup: null, speed: 0.6,
    prefs: { font: 'normaal', theme: 'donker', calm: false, help: true, confirm: true, haptic: true } };

  // ---------- hulpfuncties voor kaarten ----------
  const suspectOf = id => D.SUSPECTS.find(s => s.id === id);
  const cardType = c => c.split(':')[0];
  const cardKey = c => c.split(':')[1];
  function cardHTML(c, extra) {
    const t = cardType(c), k = cardKey(c);
    let art = '', sub = '';
    if (t === 's') { const s = suspectOf(k); art = ART.portrait(k, s.color, { label: s.name }); sub = 'Verdachte'; }
    if (t === 'w') { art = ART.weaponIcon(k, 'card-icon'); sub = 'Wapen'; }
    if (t === 'r') { art = ART.roomIcon(k, 'card-icon'); sub = 'Locatie'; }
    const inner = `<div class="vcard vcard-${t}${extra && extra !== 'reveal' ? ' ' + extra : ''}">`;
    if (extra === 'reveal') return `<div class="flip"><div class="flip-inner"><div class="card-back" aria-hidden="true"><span>CD</span></div>${inner}<div class="vcard-art">${art}</div><div class="vcard-text"><span class="vcard-name">${esc(E.cardName(c))}</span><span class="vcard-sub">${sub}</span></div></div></div></div>`;
    return `<div class="vcard vcard-${t}${extra ? ' ' + extra : ''}"><div class="vcard-art">${art}</div><div class="vcard-text"><span class="vcard-name">${esc(E.cardName(c))}</span><span class="vcard-sub">${sub}</span></div></div>`;
  }
  const name = idx => S.game.players[idx].name;
  const humans = () => S.game.players.filter(p => p.human);
  const isCoop = () => S.game.opts.coop && humans().length > 1;
  const isVersus = () => !S.game.opts.coop && humans().length > 1;
  // online: elk apparaat bestuurt één speler; de host bestuurt ook de computerspelers
  const online = () => !!(S.net && S.net.inGame);
  const isMe = idx => online() ? idx === S.net.me : S.game.players[idx].human;
  const runsAI = () => !online() || S.net.role === 'host';

  // ---------- startscherm ----------
  const setupState = { picks: [] };
  function initSetup() {
    const picker = $('#suspectPicker');
    picker.innerHTML = D.SUSPECTS.map(s => `<button type="button" class="pick" data-id="${s.id}" aria-pressed="false">
      ${ART.portrait(s.id, s.color, { label: s.name })}<span class="pick-name">${esc(s.name)}</span><span class="pick-role">${esc(s.role)}</span><span class="pick-tag"></span></button>`).join('');
    picker.addEventListener('click', e => {
      const b = e.target.closest('.pick'); if (!b) return;
      const id = b.dataset.id; const max = humansWanted();
      const i = setupState.picks.indexOf(id);
      if (i >= 0) setupState.picks.splice(i, 1);
      else { if (setupState.picks.length >= max) setupState.picks.shift(); setupState.picks.push(id); }
      refreshSetup();
    });
    document.querySelectorAll('input[name=humans]').forEach(r => r.addEventListener('change', () => {
      while (setupState.picks.length > humansWanted()) setupState.picks.pop();
      refreshSetup();
    }));
    $('#aiCount').addEventListener('input', refreshSetup);
    $('#setupForm').addEventListener('submit', e => { e.preventDefault(); startFromSetup(); });
    refreshSetup();
  }
  const culpritWanted = () => { const m = document.querySelector('input[name=mode]:checked'); return !!m && m.value === 'culprit'; };
  function humansWanted() { if (culpritWanted()) return 1; const v = document.querySelector('input[name=humans]:checked').value; return v === 'net' ? 1 : +v; }
  const netWanted = () => !culpritWanted() && document.querySelector('input[name=humans]:checked').value === 'net';
  function refreshSetup() {
    const net = netWanted(); $('#setupForm').classList.toggle('net', net);
    if (window.CD_NET) window.CD_NET.show(net);
    if (net) {
      $('.coop-row').hidden = false;
      const range = $('#aiCount'); const seats = window.CD_NET ? Math.max(2, window.CD_NET.seatCount()) : 2;
      range.min = 0; range.max = 6 - seats;
      if (+range.value > +range.max) range.value = range.max;
      $('#aiCountOut').textContent = range.value;
      return;
    }
    const h = humansWanted(); const cul = culpritWanted();
    $('.coop-row').hidden = h < 2;
    const range = $('#aiCount');
    range.min = cul ? 2 : h === 1 ? 1 : 0; range.max = h === 1 ? 5 : 4;
    if (+range.value > +range.max) range.value = range.max;
    if (+range.value < +range.min) range.value = range.min;
    $('#aiCountOut').textContent = range.value;
    $('#pickLegend').textContent = cul ? 'Wie is de dader?' : h === 1 ? 'Kies je verdachte' : 'Kies jullie verdachten';
    const need = h - setupState.picks.length;
    $('#pickHint').textContent = need > 0 ? (cul ? 'Kies wie jij bent. Jouw naam gaat in de envelop.' : h === 1 ? 'Wie wil je zijn vannacht?' : `Speler ${setupState.picks.length + 1} kiest nu.`) : 'Klaar. Klik nog eens om te wisselen.';
    $('#startBtn').textContent = cul ? 'Begin de nacht als dader' : 'Begin de nacht';
    document.querySelectorAll('.pick').forEach(b => {
      const i = setupState.picks.indexOf(b.dataset.id);
      b.setAttribute('aria-pressed', i >= 0);
      b.querySelector('.pick-tag').textContent = i >= 0 ? (h === 1 ? 'Jij' : 'Speler ' + (i + 1)) : '';
    });
    $('#startBtn').disabled = setupState.picks.length !== h;
  }

  function startFromSetup() {
    const f = $('#setupForm');
    const h = humansWanted();
    const ai = +$('#aiCount').value;
    const level = f.querySelector('input[name=level]:checked').value;
    const rest = D.SUSPECTS.map(s => s.id).filter(id => !setupState.picks.includes(id));
    E.shuffle(rest, Math.random);
    const players = [
      ...setupState.picks.map(id => ({ suspect: id, human: true })),
      ...rest.slice(0, ai).map(id => ({ suspect: id, human: false, level }))
    ];
    const options = { coop: h > 1 && f.querySelector('input[name=coop]:checked').value === '1' };
    ['night', 'clock', 'fog', 'passages', 'carriage', 'events'].forEach(k => { options[k] = f.querySelector(`input[name=${k}]`).checked; });
    if (culpritWanted()) { options.culprit = setupState.picks[0]; options.lies = 3; options.coop = false; }
    S.lastSetup = { players, options };
    SND.startWind();
    newGame(S.lastSetup);
  }

  // ---------- nieuw spel ----------
  function newGame(setup) {
    S.mode = 'classic'; document.body.classList.remove('story-mode');
    S.daily = setup.daily || null; document.body.classList.toggle('daily-game', !!S.daily);
    if (S.heroSnow) S.heroSnow.stop();
    if (!S.boardSnow) S.boardSnow = new FX.Snow($('#boardSnow'), { density: 0.00008 });
    const g = new E.Game({ players: setup.players, options: setup.options, seed: setup.seed });
    S.game = g; S.brains = {}; S.manual = {}; S.publicPasses = []; S.pendingRumors = {}; S.viewer = null;
    S.net = setup.online && window.CD_NET ? window.CD_NET.session : null;
    if (S.net) { S.net.inGame = true; S.net.me = g.players.find(p => p.suspect === S.net.mySuspect).idx; }
    S.lastTurnShown = null; S.busy = false;
    g.players.forEach(p => { if (!p.human) S.brains[p.idx] = new AI.Brain(g, p.idx); else S.pendingRumors[p.idx] = []; });
    S.culprit = g.culpritIdx >= 0; S.exposures = [];
    document.body.classList.toggle('culprit-game', S.culprit);
    $('#tabNotes').textContent = S.culprit ? 'Speurders' : 'Notitieboek';
    if (S.culprit) Object.values(S.brains).forEach(b => { b.onExpose = (br, why) => onExposed(br, why); });
    g.on(onEvent);
    $('#setup').hidden = true; $('#game').hidden = false;
    $('#log').innerHTML = ''; $('#hand').dataset.key = ''; S.inkFresh = {}; S.nbSeen = {};
    S.board = new window.CD_Board($('#board'), g);
    requestAnimationFrame(() => { S.boardSnow.resize(); S.boardSnow.start(); });
    if (S.culprit) addLog(`20:00. Het feest is voorbij: Sir Alasdair is dood gevonden. ${g.players.length - 1} speurders zoeken de dader. Jij weet wie dat is.`);
    else addLog(`20:00. Het feest is voorbij: Sir Alasdair is dood gevonden. ${g.players.length} spelers zoeken de dader.`);
    if (g.players.filter(p => p.human).length === 1) S.viewer = g.players.find(p => p.human).idx;
    if (S.net) { S.viewer = S.net.me; addLog('Online spel: ieder speelt op een eigen apparaat.'); }
    document.body.classList.toggle('net-game', !!S.net);
    if (setup.noStart) return;
    if (S.culprit) { renderAll(); S.board.focusOn(g.current.suspect); }
    if (S.culprit) showSecret().then(() => { if (S.game === g) startTurn(); });
    else startTurn();
  }

  // ---------- Speel de dader ----------
  // Bij het begin: het geheim dat alleen jij kent
  function showSecret() {
    const g = S.game; const me = g.players[g.culpritIdx]; const sol = g.solution; const s = suspectOf(me.suspect);
    SND.reveal();
    const A = window.CD_SCENES && window.CD_SCENES.ASSETS;
    const head = A && A.culprit ? `<img class="secret-pic" src="media/geheim.webp" alt="" width="1280" height="720">` : '';
    return modal(`<div class="secret">${head}${ART.portrait(s.id, s.color)}<h2>Jij deed het.</h2>
      <p>Niemand zag het. Jij, ${esc(s.name)}, deed het met ${esc(withW(sol.w))}, in ${esc(inR(sol.r))}. Deze drie kaarten zitten in de envelop, en jij bent de enige die het weet.</p>
      <div class="cards-row">${[sol.s, sol.w, sol.r].map(c => cardHTML(c)).join('')}</div>
      <ul class="culprit-goals"><li><b>Vlucht</b>: sta na middernacht in het Botenhuis, daar ligt een roeiboot klaar.</li><li><b>Houd vol</b> tot de zon opkomt om 06:00.</li><li><b>Laat ze falen</b>: zit elke speurder ernaast, dan ben je vrij.</li></ul>
      <p class="hint">Je hebt <b>3 leugens</b>. Verzwijg een kaart als iemand iets vermoedt, of fluister een speurder een vals gerucht in. Wordt een leugen ontdekt, dan weet die speurder dat jij het was. Onder <b>Speurders</b> zie je hoe dicht ze bij de waarheid zitten.</p>
      <button class="btn primary" data-v="ok" autofocus>Ik zwijg als het graf</button></div>`, { cls: 'paper-dlg secret-dlg', cancel: 'ok' });
  }
  const liesHTML = () => { const g = S.game; return `<span class="lies" aria-label="Nog ${g.liesLeft} leugens">${Array.from({ length: g.opts.lies }, (_, i) => `<i class="${i < g.liesLeft ? 'on' : ''}"></i>`).join('')}</span>`; };
  // een speurder betrapt je op een leugen
  function onExposed(b, why) {
    const g = S.game; if (S.replaying) return;
    S.exposures.push({ idx: b.idx, why, at: g.time });
    const p = b.me; const lines = ['Wacht eens even… dat klopt niet!', 'U liegt. En wie liegt, heeft iets te verbergen.', 'Nu weet ik genoeg.', 'Dat had u niet moeten zeggen.'];
    addLog(`${p.name} betrapt je op een leugen en weet nu dat jij het was!`, 'bad');
    setTimeout(() => { if (S.game !== g) return; boardSay(p.suspect, lines[Math.floor(Math.random() * lines.length)]); SND.fail(); FX.lightning(); FX.buzz('wrong'); toast(`${p.name} doorziet je leugen!`); renderAll(); }, 300);
  }
  // hoe dicht zit elke speurder bij de waarheid (wat de bedienden je toefluisteren)
  function renderSuspects() {
    const g = S.game; const box = $('#notes'); const sol = g.solution; const me = g.players[g.culpritIdx];
    const esc2 = c => esc(E.cardName(c));
    const det = g.players.filter(p => p.idx !== g.culpritIdx).map(p => {
      const b = S.brains[p.idx]; const s = suspectOf(p.suspect);
      const cs = b.candidates('s'), cw = b.candidates('w'), cr = b.candidates('r');
      const bar = (lab, list, right, n) => { const lost = !list.length || (list.length === 1 && list[0] !== right); const pct = list.length ? Math.round((n - list.length) / (n - 1) * 100) : 0;
        return `<div class="sp-bar ${lost ? 'lost' : ''} ${list.length === 1 && list[0] === right ? 'hit' : ''}"><span>${lab}</span><b style="--w:${pct}%"></b><em>${lost ? 'dwaalspoor' : list.length === 1 ? 'weet het' : list.length + ' over'}</em></div>`; };
      const lostAll = [cs, cw, cr].some((l, i) => !l.length || (l.length === 1 && l[0] !== [sol.s, sol.w, sol.r][i]));
      const danger = cs.length * cw.length * cr.length;
      const tag = p.out ? '<span class="sp-tag out">af</span>' : b.exposed ? '<span class="sp-tag hot">doorziet je!</span>' : lostAll ? '<span class="sp-tag lost">op een dwaalspoor</span>' : danger <= 2 ? '<span class="sp-tag hot">bijna!</span>' : '';
      return `<li class="sp ${p.out ? 'out' : ''} ${b.exposed ? 'exposed' : ''}" style="--pc:${s.color}"><span class="sp-face">${ART.portrait(s.id, s.color)}</span><div class="sp-body"><b>${esc(p.name)}</b> <small>${esc(p.level)}</small> ${tag}
        ${bar('Wie', cs, sol.s, 6)}${bar('Waarmee', cw, sol.w, 6)}${bar('Waar', cr, sol.r, 12)}</div></li>`;
    }).join('');
    const boat = g.time >= E.ESCAPE_MIN ? '<b>De roeiboot ligt klaar</b> in het Botenhuis.' : `De roeiboot in het Botenhuis ligt klaar vanaf middernacht (nog ${Math.ceil((E.ESCAPE_MIN - g.time) / 30)} rondes).`;
    box.innerHTML = `<div class="sp-secret"><span>Jouw geheim</span>${[sol.s, sol.w, sol.r].map(c => `<b class="chip-c">${esc2(c)}</b>`).join('')}</div>
      <p class="sp-row">Leugens over: ${liesHTML()}</p><p class="hint">${boat}</p>
      <ol class="sp-list">${det}</ol><p class="hint">Een volle balk betekent: die speurder weet het. Een dwaalspoor betekent dat jouw leugen werkt.</p>`;
  }
  // fluister een speurder een vals gerucht in
  async function humanWhisper() {
    const g = S.game; const me = g.current; const sol = g.solution;
    const dets = g.players.filter(p => p.idx !== me.idx && !p.out);
    const sel = { to: null, card: null, holder: null };
    const face = (p, k) => { const s = suspectOf(p.suspect); return `<button type="button" class="opt wh-p" data-k="${k}" data-i="${p.idx}" aria-pressed="false">${ART.portrait(s.id, s.color)}<span>${esc(p.name)}</span></button>`; };
    const cardsOrder = [sol.w, sol.r, sol.s, ...E.ALL_CARDS.filter(c => ![sol.s, sol.w, sol.r].includes(c))];
    const tagOf = c => c === sol.s ? 'jouw eigen naam' : (c === sol.w || c === sol.r) ? 'uit de envelop' : me.hand.includes(c) ? 'jouw kaart' : '';
    const html = `<h2>Fluister een gerucht</h2><p class="hint">Vertel een speurder dat iemand een kaart heeft. Is het een kaart uit de envelop, dan zet je de speurder op een dwaalspoor. Weet de speurder al beter, dan is de leugen meteen ontdekt.</p>
      <h3 class="book-h">Aan wie?</h3><div class="opts wh-row">${dets.map(p => face(p, 'to')).join('')}</div>
      <h3 class="book-h">Over welke kaart?</h3><div class="opts small wh-cards">${cardsOrder.map(c => `<button type="button" class="opt wh-c" data-c="${c}" aria-pressed="false">${cardHTML(c)}${tagOf(c) ? `<small class="wh-tag">${tagOf(c)}</small>` : ''}</button>`).join('')}</div>
      <h3 class="book-h">Wie zou die kaart hebben?</h3><div class="opts wh-row" id="whHolders"></div>
      <p class="hint" id="whRisk"></p>
      <div class="modal-actions"><button class="btn" data-v="cancel">Toch niet</button><button class="btn primary" data-v="__submit" id="whGo" disabled>Fluister (kost 1 leugen)</button></div>`;
    const res = await modal(html, { cancel: 'cancel', cls: 'picker-dlg whisper-dlg',
      wire: body => {
        const refresh = () => {
          const hs = g.players.filter(p => p.idx !== sel.to);
          if (sel.holder === sel.to) sel.holder = null;
          body.querySelector('#whHolders').innerHTML = sel.to == null ? '<p class="hint">Kies eerst aan wie je het fluistert.</p>' : hs.map(p => face(p, 'holder')).join('');
          body.querySelectorAll('#whHolders .wh-p').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.i === sel.holder); b.addEventListener('click', () => { sel.holder = +b.dataset.i; refresh(); }); });
          body.querySelectorAll('.wh-p[data-k=to]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === sel.to));
          body.querySelectorAll('.wh-c').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === sel.card));
          // openbare kennis: paste die speler al eens op deze kaart?
          let risk = '';
          if (sel.card && sel.holder != null) {
            const passed = S.publicPasses.some(sp => sp.passes.includes(sel.holder) && sp.cards.includes(sel.card));
            const seen = g.players[sel.to] && g.players[sel.to].hand.includes(sel.card);
            if (seen) risk = 'Die speurder heeft deze kaart zelf. Die trapt er nooit in!';
            else if (passed && sel.holder !== me.idx) risk = `Riskant: ${name(sel.holder)} paste al eens toen deze kaart genoemd werd.`;
            else if (g.players[sel.holder].hand.includes(sel.card)) risk = 'Dit is eigenlijk de waarheid. Dat helpt de speurder juist.';
          }
          body.querySelector('#whRisk').textContent = risk;
          body.querySelector('#whGo').disabled = !(sel.to != null && sel.card && sel.holder != null);
        };
        body.querySelectorAll('.wh-p[data-k=to]').forEach(b => b.addEventListener('click', () => { sel.to = +b.dataset.i; refresh(); }));
        body.querySelectorAll('.wh-c').forEach(b => b.addEventListener('click', () => { sel.card = b.dataset.c; refresh(); }));
        refresh();
      },
      collect: () => (sel.to != null && sel.card && sel.holder != null) ? sel : null });
    if (res === 'cancel') return;
    await run({ t: 'whisper', to: res.to, card: res.card, holder: res.holder, by: me.idx });
    const b = S.brains[res.to];
    SND.paper();
    if (!b.exposed) { toast(`${name(res.to)} knikt langzaam. Het gerucht is geplant.`); boardSay(g.players[res.to].suspect, 'Zo zo… interessant.'); }
    renderAll();
  }
  async function humanEscape() {
    const g = S.game;
    const v = await modal(`<h2>Vluchten met de roeiboot?</h2><p>De boot ligt klaar aan de steiger. Het loch is donker en stil. Als je nu gaat, ben je weg voor iemand het merkt.</p>
      <div class="modal-actions"><button class="btn" data-v="no">Nog even blijven</button><button class="btn primary" data-v="yes" autofocus>Roeien!</button></div>`, { cancel: 'no' });
    if (v !== 'yes') return;
    await run({ t: 'escape', by: g.current.idx });
    gameOver();
  }

  // ---------- gebeurtenissen ----------
  function onEvent(e) {
    const g = S.game;
    Object.values(S.brains).forEach(b => b.observe(e));
    switch (e.type) {
      case 'suggestResult': {
        S.publicPasses.push({ passes: e.passes, cards: e.cards, refuter: e.refuter, by: e.by });
        const who = name(e.by);
        let txt = `${who} vermoedt: ${E.cardName(e.cards[0])}, met ${withW(e.cards[1])}, in ${inR(e.cards[2])}. `;
        if (e.passes.length) txt += e.passes.map(name).join(', ') + (e.passes.length > 1 ? ' passen. ' : ' past. ');
        if (e.refuter != null) {
          const seeIt = canSee(e.by) || canSee(e.refuter);
          txt += seeIt ? `${name(e.refuter)} laat ${E.cardName(e.card)} zien.` : `${name(e.refuter)} laat ${who} een kaart zien.`;
        } else txt += 'Niemand kan het weerleggen!';
        addLog(txt);
        answerBubbles(e);
        break;
      }
      case 'accuse':
        if (!e.ok && !S.replaying) { const others = g.players.filter(q => !q.human && q.idx !== e.player); if (others.length) react(others[Math.floor(Math.random() * others.length)].suspect, 'wrong', 1200); }
        addLog(`${name(e.player)} beschuldigt ${E.cardName(e.s)}, met ${withW(e.w)}, in ${inR(e.r)}. ${e.ok ? 'Dat klopt!' : 'Dat klopt niet. ' + name(e.player) + ' is af.'}`, e.ok ? 'good' : 'bad');
        break;
      case 'clock': {
        const h = e.hour % 12 || 12;
        addLog(`De klok slaat ${h} uur.`, 'clock');
        if (S.replaying) break;
        SND.bell(Math.min(3, h));
        if (e.hour === 0) {
          FX.clockStrike(0, 'Middernacht! Gelukkig nieuwjaar 1888');
          FX.fireworks(4); addLog('Middernacht. Boven het loch knalt het vuurwerk van Hogmanay.', 'clock');
          g.players.filter(q => !q.human).slice(0, 3).forEach((q, i) => react(q.suspect, 'ny', 1400 + i * 900));
        } else FX.clockStrike(e.hour, `De klokkentoren slaat ${h} uur`);
        break;
      }
      case 'fog':
        addLog(e.on ? 'Mist trekt over het landgoed. Wie op het landgoed start, loopt twee vakjes minder.' : 'De mist trekt op.', 'fog');
        if (!S.replaying) toast(e.on ? 'Mist trekt over het landgoed' : 'De mist trekt op');
        break;
      case 'rumor':
        if (g.players[e.to].human) { if (isMe(e.to) || !online()) S.pendingRumors[e.to].push(e.card); addLog(`Een gerucht uit het dorp bereikt ${name(e.to)}.`, 'rumor'); }
        else addLog(`Een gerucht uit het dorp bereikt ${name(e.to)}.`, 'rumor');
        break;
      case 'event': {
        addLog(`${e.title}. ${e.text}`, 'clock');
        if (S.replaying) break;
        showEventCard(e);
        if (e.moved && e.moved.length && S.board) { S.board.update(); e.moved.forEach(m => S.board.animateMove(m.s, m.from, 'hal', 'summon')); }
        break;
      }
      case 'whisper':
        if (isMe(e.from)) addLog(`Je fluistert ${name(e.to)} in dat ${name(e.holder)} ${E.cardName(e.card)} heeft.`, 'rumor');
        break;
      case 'escape':
        addLog(`${name(e.player)} glipt naar de steiger en roeit het donkere loch op.`, 'good');
        break;
      case 'discover':
        if (isMe(e.player) && !S.replaying) { toast(`Achter een wandtapijt vind je een geheime gang naar ${roomName(e.to)}!`); addLog(`${name(e.player)} ontdekt een geheime gang.`); }
        break;
      case 'move':
        if (e.how === 'carriage') addLog(`${name(e.player)} neemt het rijtuig naar ${roomName(e.to)}.`);
        if (e.how === 'passage') addLog(`${name(e.player)} glipt door een geheime gang naar ${roomName(e.to)}.`);
        break;
    }
  }
  // de verrassing van het uur: een kaartje dat even midden over het bord komt
  const EV_ICON = {
    spook: '<path d="M12 34V18a8 8 0 0 1 16 0v16l-3-3-3 3-2-3-2 3-3-3z"/><circle cx="17" cy="18" r="1.6" fill="#1E2A33"/><circle cx="23" cy="18" r="1.6" fill="#1E2A33"/>',
    stroom: '<path d="M17 16h6v17h-6z"/><path d="M20 13c-2-2-1-4 1-6" fill="none" stroke-width="2"/><path d="M24 10c2 0 3-1 4-3M26 13c2 1 4 1 5 0" fill="none" stroke-width="1.6"/>',
    storm: '<path d="M10 20a7 7 0 0 1 13-4 6 6 0 0 1 8 6H10z"/><path d="M14 27l-2 4M20 27l-2 4M26 27l-2 4" stroke-width="2.4" fill="none"/>',
    vuurwerk: '<circle cx="20" cy="18" r="2.5"/><path d="M20 6v6M20 24v6M8 18h6M26 18h6M12 10l4 4M24 22l4 4M28 10l-4 4M16 22l-4 4" stroke-width="2.2" fill="none"/>',
    doedelzak: '<ellipse cx="18" cy="24" rx="9" ry="7"/><path d="M24 18l8-10M20 17l3-11M15 18l-2-11M26 26l6 6" stroke-width="2.4" fill="none"/>',
    klok: '<circle cx="20" cy="20" r="12" fill="none" stroke-width="3"/><path d="M20 12v8l-5 4" stroke-width="2.6" fill="none"/><path d="M7 9l3 5 4-4" stroke-width="2.4" fill="none"/>',
    lantaarn: '<path d="M15 14h10l-1 16h-8z"/><path d="M17 14l3-5 3 5M14 30h12" stroke-width="2" fill="none"/>'
  };
  function showEventCard(e) {
    const wrap = document.querySelector('.board-wrap'); if (!wrap) return;
    wrap.querySelectorAll('.ev-card').forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'ev-card'; el.setAttribute('role', 'status');
    const A = window.CD_SCENES && window.CD_SCENES.ASSETS;
    const pic = A && A.events && A.events.includes(e.id) ? `<img src="media/verrassing-${e.id}.webp" alt="" width="320" height="320">` : `<svg viewBox="0 0 40 40" aria-hidden="true">${EV_ICON[e.id] || ''}</svg>`;
    el.innerHTML = `<small>Verrassing van het uur</small>${pic}<b>${esc(e.title)}</b><span>${esc(e.text)}</span>`;
    wrap.appendChild(el);
    SND.paper(); if (e.id === 'vuurwerk') FX.fireworks(2); if (e.id === 'storm' || e.id === 'stroom') FX.lightning();
    const stay = 5200 / Math.max(1, S.speed / 1.2);
    setTimeout(() => el.classList.add('gone'), 1500 + stay); setTimeout(() => el.remove(), 2200 + stay);
  }
  const roomName = id => D.ROOMS.find(r => r.id === id).name;
  const HET = ['botenhuis', 'herberg'];
  // 'met de claymore', 'in het Verdronken Hert'
  const withW = c => 'de ' + E.cardName(c).toLowerCase();
  const inR = c => (HET.includes(cardKey(c)) ? 'het ' : 'de ') + E.cardName(c);
  function canSee(idx) { const p = S.game.players[idx]; if (!p.human) return false; if (isCoop()) return true; return S.viewer === idx; }

  function addLog(text, cls) {
    const li = document.createElement('li');
    if (cls) li.className = cls;
    li.innerHTML = `<time>${S.game.timeLabel()}</time> ${esc(text)}`;
    const log = $('#log'); log.prepend(li);
  }

  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200); }

  // ---------- modale vensters ----------
  function modal(html, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const dlg = $('#modal'); const body = $('#modalBody');
      body.innerHTML = html;
      dlg.className = opts.cls || '';
      const done = v => { dlg.close(); dlg.oncancel = null; resolve(v); };
      dlg.oncancel = ev => { ev.preventDefault(); if (opts.cancel !== undefined) done(opts.cancel); };
      body.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => {
        if (b.dataset.v === '__submit') { const v = opts.collect ? opts.collect(body) : null; if (v) done(v); return; }
        done(b.dataset.v);
      }));
      if (opts.wire) opts.wire(body);
      if (!dlg.open) dlg.showModal();
      const f = body.querySelector('[autofocus]') || body.querySelector('button'); if (f) f.focus();
    });
  }

  async function passTo(idx) {
    if (online()) return;
    if (!isVersus() || S.viewer === idx) { S.viewer = idx; return; }
    S.viewer = null; renderAll();
    const s = suspectOf(S.game.players[idx].suspect);
    await modal(`<div class="pass">${ART.portrait(s.id, s.color)}<h2>Geef het apparaat aan ${esc(s.short)}</h2><p>De andere speler kijkt even weg.</p><button class="btn primary" data-v="ok" autofocus>Ik ben ${esc(s.short)}</button></div>`, { cls: 'blackout' });
    S.viewer = idx; renderAll();
  }

  // ---------- beurten ----------
  async function startTurn() {
    if (S.mode !== 'classic') return;
    const g = S.game; if (g.over) return gameOver();
    const p = g.current;
    renderAll();
    S.board.focusOn(p.suspect);
    if (p.human) {
      if (!isMe(p.idx)) return; // online: een andere speler is aan de beurt, wij kijken mee
      FX.buzz('turn');
      await passTo(p.idx);
      await showRumors(p.idx);
      renderAll();
    } else if (runsAI()) {
      await sleep(500 / S.speed);
      if (S.game !== g || g.over) return;
      runAI(p.idx);
    }
  }

  async function showRumors(idx) {
    const list = S.pendingRumors[idx] || [];
    while (list.length) {
      const c = list.shift();
      await modal(`<h2>Een gerucht uit het dorp</h2><p>De klok sloeg net. Een dorpeling fluistert je toe dat dit er niets mee te maken heeft:</p><div class="cards-row">${cardHTML(c)}</div><button class="btn primary" data-v="ok" autofocus>Genoteerd</button>`);
    }
  }

  async function endTurn() {
    if (S.mode !== 'classic') return;
    clearTimeout(S.autoSuggest);
    S.board.clearReach();
    const g = S.game;
    await run({ t: 'end', by: g.turn });
    if (S.game !== g) return;
    if (g.over) return gameOver();
    startTurn();
  }

  // ---------- zetten uitvoeren ----------
  // Elke zet is een klein bericht. Zonder internet voeren we hem meteen uit; online gaat hij via de host,
  // die hem controleert en in dezelfde volgorde naar alle apparaten stuurt.
  function exec(c) {
    const g = S.game;
    switch (c.t) {
      case 'roll': return g.roll();
      case 'move': return g.moveTo(c.to);
      case 'passage': return g.usePassage();
      case 'carriage': return g.useCarriage();
      case 'suggest': return g.suggest(c.s, c.w);
      case 'show': S.lastSay = c.say || ''; return g.show(c.card);
      case 'accuse': return g.accuse(c.s, c.w, c.r);
      case 'end': return g.endTurn();
      case 'deny': return g.deny();
      case 'whisper': return g.whisper(c.to, c.card, c.holder);
      case 'escape': return g.escape();
    }
    throw new Error('Onbekende zet');
  }
  function run(c) { return online() ? S.net.submit(c) : exec(c); }

  // wacht tot de weerlegde kaart getoond is (door wie dan ook) en geef die terug
  function waitShow() {
    const g = S.game;
    if (!g.pending) return Promise.resolve({ card: g.lastSuggestion && g.lastSuggestion.card, say: S.lastSay });
    return new Promise(res => { const fn = e => { if (e.type === 'suggestResult') { g.listeners.splice(g.listeners.indexOf(fn), 1); res({ card: e.card, say: S.lastSay }); } }; g.on(fn); });
  }
  // de weerlegger kiest een kaart: ik zelf, de computer (op de host), of iemand op een ander apparaat
  async function resolveShow(pd, byIdx) {
    const g = S.game; const ref = g.players[pd.refuter];
    if (ref.human && isMe(pd.refuter)) {
      const card = await humanShow(pd.refuter, byIdx, pd.matches);
      if (card === '__deny') {
        // de dader liegt: 'ik heb niets'. Dan zoekt het vermoeden verder bij de volgende.
        await run({ t: 'deny', by: pd.refuter });
        addLog(`Je zegt dat je niets hebt. Dat is een leugen (nog ${g.liesLeft} over).`, 'bad');
        renderAll();
        if (pd.refuter == null) return { card: null, say: '' };
        return resolveShow(pd, byIdx);
      }
      await run({ t: 'show', card, by: pd.refuter }); return { card, say: '' };
    }
    if (!ref.human && runsAI()) { const b = S.brains[pd.refuter]; const card = b.chooseShow(pd.matches, byIdx); const say = b.line('show'); await run({ t: 'show', card, by: pd.refuter, say }); return { card, say }; }
    if (ref.human) toast(`${ref.name} kiest een kaart om te laten zien…`);
    return waitShow();
  }

  // Een zet van een ander apparaat (of van de computer op de host): uitvoeren is al gebeurd, hier tonen we hem.
  async function spectate(c, r, ctx) {
    const g = S.game; if (!g || S.mode !== 'classic') return;
    const p = g.players[c.by];
    switch (c.t) {
      case 'roll': SND.dice(); showDice(r); renderAll(); await sleep(500); break;
      case 'move': case 'passage': case 'carriage':
        await animate(p, ctx.from, c.t === 'move' ? 'walk' : c.t); renderAll(); break;
      case 'suggest':
        if (c.say) speak(p, c.say);
        S.board.update(); animateSummoned(ctx.pos); renderAll();
        stage(c.by, r.cards, r);
        if (r.refuter != null) {
          const ref = g.players[r.refuter];
          if ((ref.human && isMe(r.refuter)) || (!ref.human && runsAI())) {
            // niet wachten: het tonen komt als eigen zet weer binnen
            setTimeout(() => { if (S.game === g && g.pending) resolveShow(r, c.by).catch(err => toast(err.message)); }, ref.human ? 900 : 1600 / S.speed);
          }
        }
        await sleep(600); break;
      case 'show':
        if (c.say) speak(p, c.say);
        renderAll(); break;
      case 'accuse':
        if (c.say && !g.players[c.by].human) speak(p, c.say);
        renderAll();
        if (g.over) { gameOver(); break; }
        SND.fail(); FX.lightning(); FX.buzz('wrong'); toast(`${p.name} beschuldigde verkeerd en is af`);
        break;
      case 'end':
        S.board.clearReach();
        if (g.over) { gameOver(); break; }
        startTurn(); break;
    }
  }
  const netCtx = () => ({ pos: { ...S.game.pos }, from: S.game.posOf(S.game.current) });

  // na opnieuw verbinden: het hele spel tot nu toe snel naspelen
  function applySync(setup, cmds) {
    newGame(Object.assign({}, setup, { noStart: true }));
    const g = S.game; S.replaying = true;
    try { cmds.forEach(c => exec(c)); } finally { S.replaying = false; }
    S.board.update(); renderAll();
    if (g.over) return gameOver();
    if (g.pending) {
      if (isMe(g.pending.refuter) || (!g.players[g.pending.refuter].human && runsAI())) resolveShow(g.pending, g.pending.by);
      else if (g.pending.by === S.net.me) waitShow().then(({ card }) => card && showReveal(g.players[g.pending ? g.pending.refuter : g.lastSuggestion.refuter], card, '', ''));
      return;
    }
    if (isMe(g.turn)) {
      if (g.ts.phase === 'move') S.board.showReach(g.ts.reach, id => humanMove(id, 'walk'));
      renderAll();
    } else if (!g.current.human && runsAI() && g.ts.phase === 'start') runAI(g.turn);
  }

  // menselijke acties
  async function act(kind) {
    const g = S.game; if (S.busy) return;
    const p = g.current;
    if (!p.human) return;
    if (online() && !isMe(p.idx)) return;
    try {
    if (kind === 'roll') {
      S.busy = true; let r;
      try { r = await run({ t: 'roll', by: p.idx }); } finally { S.busy = false; }
      SND.dice();
      showDice(r);
      S.board.showReach(g.ts.reach, id => humanMove(id, 'walk'));
      renderActions();
    } else if (kind === 'passage' || kind === 'carriage') {
      const from = g.posOf(p); S.busy = true;
      try { await run({ t: kind, by: p.idx }); } finally { S.busy = false; }
      await animate(p, from, kind); renderAll();
    }
    else if (kind === 'suggest') await humanSuggest();
    else if (kind === 'accuse') await humanAccuse();
    else if (kind === 'whisper') await humanWhisper();
    else if (kind === 'escape') await humanEscape();
    else if (kind === 'end') await endTurn();
    } catch (err) { S.busy = false; toast(err.message); renderAll(); }
  }

  async function humanMove(id) {
    const g = S.game; const p = g.current; const from = g.posOf(p);
    if (S.busy) return;
    S.busy = true; renderActions();
    try { await run({ t: 'move', to: id, by: p.idx }); } catch (err) { S.busy = false; toast(err.message); renderAll(); return; }
    await animate(p, from, 'walk');
    S.busy = false; renderAll();
    if (g.canSuggest()) {
      const who = p.idx;
      S.autoSuggest = setTimeout(() => { if (!g.over && g.current.idx === who && g.canSuggest() && !$('#modal').open) act('suggest'); }, 250);
    }
  }

  function animate(p, from, how) { return new Promise(res => S.board.animateMove(p.suspect, from, S.game.posOf(p), how, res)); }

  function showDice(r) {
    FX.buzz('dice');
    const pip = (n, cls) => `<span class="die ${cls || ''}" aria-label="${n}">${'<i></i>'.repeat(n)}</span>`;
    const box = $('#dice');
    bigDice(r, pip);
    const final = () => { box.innerHTML = `${pip(r.d1, 'land')}${pip(r.d2, 'land')}<span class="dice-total">${r.total} stappen${r.fogged ? ' (mist: −2)' : ''}${r.bonus > 0 ? ' (vuurwerk: +2)' : r.bonus < 0 ? ' (storm: −1)' : ''}</span>`; };
    if (FX.reduce()) return final();
    let k = 0;
    const spin = () => {
      if (k++ > 6) return final();
      box.innerHTML = `${pip(1 + Math.floor(Math.random() * 6), 'tumble')}${pip(1 + Math.floor(Math.random() * 6), 'tumble b')}`;
      setTimeout(spin, 70);
    };
    spin();
  }

  // grote dobbelstenen die midden over het bord rollen
  function bigDice(r, pip) {
    if (FX.reduce()) return;
    const wrap = document.querySelector('.board-wrap'); const old = wrap.querySelector('.big-dice'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'big-dice'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = pip(r.d1, 'big roll a') + pip(r.d2, 'big roll b');
    wrap.appendChild(el);
    setTimeout(() => el.classList.add('done'), 1500 / Math.max(1, S.speed));
    setTimeout(() => el.remove(), 2000 / Math.max(1, S.speed));
  }

  // kaartkiezer met tabbladen: Verdachten, Wapens, Kamers
  function pickCards({ title, intro, fixedRoom, go, goCls }) {
    const nb = notebookFor(S.viewer);
    const tabs = [['s', 'Verdachten', 'Wie?'], ['w', 'Wapens', 'Waarmee?'], ['r', 'Kamers', 'Waar?']];
    const sel = { s: null, w: null, r: fixedRoom ? 'r:' + fixedRoom : null };
    const slot = k => `<button type="button" class="pk-slot ${sel[k] ? 'filled' : ''}" data-tab="${k}" ${k === 'r' && fixedRoom ? 'disabled' : ''}><span class="pk-q">${tabs.find(t => t[0] === k)[2]}</span>${sel[k] ? `<span class="pk-v">${esc(E.cardName(sel[k]))}</span>` : '<span class="pk-v empty">kies</span>'}</button>`;
    const opt = c => `<button type="button" class="opt ${nb.rows[c].cleared ? 'cleared' : ''}" data-c="${c}" aria-pressed="false">${cardHTML(c)}</button>`;
    const html = `<h2>${title}</h2>${intro ? `<p class="hint">${intro}</p>` : ''}
      <div class="pk-slots">${tabs.map(([k]) => slot(k)).join('')}</div>
      <div class="pk-tabs" role="tablist">${tabs.map(([k, l]) => `<button type="button" role="tab" class="pk-tab" data-tab="${k}" aria-selected="false" ${k === 'r' && fixedRoom ? 'disabled' : ''}>${l}</button>`).join('')}</div>
      ${tabs.map(([k]) => `<div class="opts pk-panel ${k === 'r' ? 'small' : ''}" data-panel="${k}" role="tabpanel" hidden>${E.CATS[k].map(opt).join('')}</div>`).join('')}
      <p class="hint">Doorgestreepte kaarten heb je al uitgesloten.</p>
      <div class="modal-actions pk-actions"><button class="btn" data-v="cancel">Toch niet</button><button class="btn big ${goCls || 'primary'}" data-v="__submit" id="pkGo" disabled>${go}</button></div>`;
    return modal(html, {
      cancel: 'cancel', cls: 'picker-dlg',
      wire: body => {
        const show = k => {
          body.querySelectorAll('.pk-tab').forEach(t => t.setAttribute('aria-selected', t.dataset.tab === k));
          body.querySelectorAll('.pk-panel').forEach(p => { p.hidden = p.dataset.panel !== k; });
          // tv-stand: de focus meteen op de eerste kaart die nog kan
          if (window.CD_TV && window.CD_TV.on()) { const pn = body.querySelector(`.pk-panel[data-panel="${k}"]`); const o = pn && (pn.querySelector('.opt:not(.cleared)') || pn.querySelector('.opt')); if (o) setTimeout(() => o.focus(), 30); }
        };
        const refresh = () => {
          body.querySelector('.pk-slots').innerHTML = tabs.map(([k]) => slot(k)).join('');
          body.querySelectorAll('.pk-slot').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
          body.querySelector('#pkGo').disabled = !(sel.s && sel.w && sel.r);
        };
        body.querySelectorAll('.pk-tab').forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
        body.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
          const c = b.dataset.c; const t = cardType(c);
          body.querySelectorAll(`.opt[data-c^="${t}:"]`).forEach(x => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true'); sel[t] = c; refresh();
          const next = tabs.map(x => x[0]).find(k => !sel[k]); if (next) show(next); else if (window.CD_TV && window.CD_TV.on()) setTimeout(() => body.querySelector('#pkGo').focus(), 30);
        }));
        refresh(); show('s');
      },
      collect: () => (sel.s && sel.w && sel.r) ? sel : null
    });
  }

  async function humanSuggest() {
    const g = S.game; const p = g.current; const room = g.posOf(p);
    const nb = notebookFor(S.viewer);
    const res = await pickCards({ title: `Een vermoeden in ${esc(inR('r:' + room))}`, intro: 'Kies wie het deed en waarmee. De kamer is die waar je nu staat.', fixedRoom: room, go: 'Vraag het de anderen' });
    if (res === 'cancel') return;
    const before = { ...g.pos };
    const pd = await run({ t: 'suggest', s: res.s, w: res.w, by: p.idx });
    S.board.update(); animateSummoned(before);
    renderAll();
    if (online()) stage(p.idx, pd.cards, pd);
    if (pd.refuter == null) {
      SND.reveal();
      await modal(`<h2>Niemand kan het weerleggen</h2><p>Niemand aan tafel heeft een van deze kaarten. Tenzij je er zelf een hebt, zit je dicht bij de oplossing.</p><div class="cards-row">${pd.cards.map(c => cardHTML(c)).join('')}</div><button class="btn primary" data-v="ok" autofocus>Verder</button>`);
    } else {
      const ref = g.players[pd.refuter];
      const { card, say } = await resolveShow(pd, pd.by);
      if (ref.human) await passTo(pd.by);
      SND.reveal();
      const passed = pd.passes.length ? `${esc(pd.passes.map(name).join(', '))} ${pd.passes.length > 1 ? 'hadden' : 'had'} niets.` : '';
      await showReveal(ref, card, say, passed);
    }
    renderAll();
  }
  function showReveal(ref, card, say, passed) {
    SND.paper(); FX.buzz('show');
    const line = say ? `<p class="quote">“${esc(say)}”</p>` : '';
    return modal(`<h2>${esc(ref.name)} laat je een kaart zien</h2>${passed ? `<p>${passed}</p>` : ''}${line}<div class="cards-row">${cardHTML(card, 'reveal')}</div><p class="hint">Je notitieboek is bijgewerkt.</p><button class="btn primary" data-v="ok" autofocus>Genoteerd</button>`);
  }

  function animateSummoned(before) {
    const g = S.game;
    D.SUSPECTS.forEach(s => { if (before[s.id] !== g.pos[s.id]) { S.board.animateMove(s.id, before[s.id], g.pos[s.id], 'summon'); if (Math.random() < 0.8) react(s.id, 'summoned', 900); } });
  }

  async function humanShow(refIdx, toIdx, matches) {
    await passTo(refIdx);
    const g = S.game;
    const lie = g.isCulprit(refIdx) && g.liesLeft > 0;
    const res = await modal(`<h2>${esc(name(toIdx))} vermoedt iets</h2><p>Jij hebt ${matches.length > 1 ? 'meerdere van deze kaarten. Kies welke je laat zien' : 'deze kaart. Laat hem zien'} aan ${esc(name(toIdx))}.</p>
      <div class="opts">${matches.map(c => `<button type="button" class="opt" data-v="${c}">${cardHTML(c)}</button>`).join('')}</div>
      ${lie ? `<div class="lie-box"><p>Of je liegt en zegt dat je niets hebt. Dan vraagt ${esc(name(toIdx))} het de volgende. Laat je deze kaart later toch aan iemand zien, of hoort die het via een gerucht, dan ben je betrapt.</p><button type="button" class="btn danger" data-v="__deny">Liegen: “Ik heb niets” ${liesHTML()}</button></div>` : ''}`);
    renderAll();
    return res;
  }

  async function humanAccuse() {
    const g = S.game; const nb = notebookFor(S.viewer);
    const res = await pickCards({ title: 'Beschuldigen', intro: 'Weet je het zeker? Een verkeerde beschuldiging betekent dat je niet meer kunt winnen.', go: 'Beschuldig', goCls: 'danger' });
    if (res === 'cancel') return;
    if (S.prefs.confirm) {
      const sure = await modal(`<h2>Echt beschuldigen?</h2><p>${esc(E.cardName(res.s))}, met ${esc(withW(res.w))}, in ${esc(inR(res.r))}.</p><p class="hint">Is het fout, dan kun je niet meer winnen.</p>
        <div class="modal-actions"><button class="btn" data-v="no" autofocus>Nog even niet</button><button class="btn danger" data-v="yes">Ja, beschuldig</button></div>`, { cancel: 'no' });
      if (sure !== 'yes') return;
    }
    const me = g.current;
    const ok = await run({ t: 'accuse', s: res.s, w: res.w, r: res.r, by: me.idx });
    if (ok) return gameOver();
    SND.fail(); FX.lightning(); FX.buzz('wrong');
    if (!g.over) {
      await modal(`<h2>Dat klopt niet</h2><p>De echte oplossing is anders. Je kunt niet meer winnen, maar je blijft kaarten laten zien aan de anderen.</p><button class="btn primary" data-v="ok" autofocus>Verder</button>`);
      await endTurn();
    } else gameOver(me.idx);
  }

  // ---------- computerbeurt ----------
  function runAI(idx) { runAIinner(idx).catch(e => { if (e.message !== 'gestopt') console.error(e); }); }
  async function runAIinner(idx) {
    const g = S.game; const b = S.brains[idx]; const p = g.players[idx];
    S.busy = true; renderAll();
    const wait = async ms => { await sleep(ms / S.speed); if (S.mode !== 'classic' || S.game !== g) throw new Error('gestopt'); };
    const plan = b.planStart();
    if (plan.type === 'accuse') { const say = randLine(p.suspect, 'accuse'); speak(p, say); await wait(1600); await run({ t: 'accuse', s: plan.cards[0], w: plan.cards[1], r: plan.cards[2], by: idx, say }); S.busy = false; if (g.over) return gameOver(); SND.fail(); FX.lightning(); FX.buzz('wrong'); toast(`${p.name} beschuldigde verkeerd en is af`); await wait(900); return endTurn(); }
    if (plan.type === 'passage' || plan.type === 'carriage') {
      const from = g.posOf(p); await run({ t: plan.type, by: idx });
      await animate(p, from, plan.type);
    } else if (plan.type === 'roll') {
      const r = await run({ t: 'roll', by: idx }); SND.dice(); showDice(r); await wait(700);
      const dest = b.chooseMove(g.ts.reach, plan.target); const from = g.posOf(p);
      await run({ t: 'move', to: dest, by: idx }); await animate(p, from, 'walk');
    }
    renderAll();
    if (g.canSuggest()) {
      await wait(400);
      const [s, w] = b.chooseSuggestion();
      const say = b.line('suggest'); speak(p, say);
      const before = { ...g.pos };
      const pd = await run({ t: 'suggest', s, w, by: idx, say });
      S.board.update(); animateSummoned(before); renderAll();
      stage(idx, pd.cards, pd);
      await wait(2200);
      if (pd.refuter != null) {
        const shown = await resolveShow(pd, idx);
        if (S.game !== g) throw new Error('gestopt');
        const ref = pd.refuter != null ? g.players[pd.refuter] : null; // de dader kan gelogen hebben
        if (ref && !ref.human) speak(ref, shown.say);
        else if (!ref) speak(p, 'Niemand? Dan zit ik er dicht bij…');
      }
      renderAll(); await wait(1100);
    }
    const sol = b.solved();
    if (sol && !g.over) { await wait(300); const say = randLine(p.suspect, 'accuse'); speak(p, say); await wait(1400); await run({ t: 'accuse', s: sol[0], w: sol[1], r: sol[2], by: idx, say }); if (g.over) { S.busy = false; return gameOver(); } }
    S.busy = false;
    await endTurn();
  }

  // Het verhoortoneel boven de kaart: wie vermoedt wat, en wat er gebeurt
  function stage(byIdx, cards, result) {
    const box = $('#stage'); const g = S.game; const p = g.players[byIdx]; const s = suspectOf(p.suspect);
    let res = '';
    if (result.refuter == null) res = `<p class="stage-res none">Niemand kan het weerleggen!</p>`;
    else res = `<p class="stage-res">${esc(name(result.refuter))} laat ${esc(p.name)} een kaart zien</p><div class="slide-card"><div class="card-back"><span>CD</span></div></div>`;
    box.innerHTML = `<div class="stage-inner" style="--pc:${s.color}"><div class="stage-who">${ART.portrait(s.id, s.color)}<span>${esc(p.name)} vermoedt</span></div>
      <div class="cards-row">${cards.map(c => cardHTML(c, 'reveal')).join('')}</div>${res}</div>`;
    box.classList.remove('show'); void box.offsetWidth; box.classList.add('show');
    if (!S.replaying) setTimeout(() => SND.paper(), 250);
    clearTimeout(S.stageTimer); S.stageTimer = setTimeout(() => box.classList.remove('show'), 2600 / S.speed + 600);
  }

  // tekstballon boven een pion op de kaart
  const randLine = (sid, kind) => { const l = (suspectOf(sid).lines || {})[kind]; return l && l.length ? l[Math.floor(Math.random() * l.length)] : ''; };
  function boardSay(sid, text, delay) {
    if (!text || !S.board || S.replaying) return;
    setTimeout(() => {
      if (!S.board || S.mode !== 'classic') return;
      const t = S.board.tokenEls[sid]; const wrap = document.querySelector('.board-wrap'); if (!t || !wrap || t.style.display === 'none') return;
      const r = t.getBoundingClientRect(), w = wrap.getBoundingClientRect(); if (!r.width) return;
      wrap.querySelectorAll(`.bsay[data-s="${sid}"]`).forEach(x => x.remove());
      const b = document.createElement('div'); b.className = 'bsay'; b.dataset.s = sid; b.setAttribute('aria-hidden', 'true');
      b.style.setProperty('--pc', suspectOf(sid).color); b.textContent = text;
      const x = Math.max(w.left + 90, Math.min(w.right - 90, r.left + r.width / 2)) - w.left;
      const y = Math.max(w.top + 60, r.top) - w.top;
      b.style.left = x + 'px'; b.style.top = (y - 6) + 'px';
      wrap.appendChild(b);
      const stay = Math.max(1800, Math.min(4200, text.length * 70)) / Math.max(1, S.speed / 1.2);
      setTimeout(() => b.classList.add('gone'), stay); setTimeout(() => b.remove(), stay + 500);
    }, delay || 0);
  }
  // een computerspeler (of een verdachte die niet meespeelt) reageert
  function react(sid, kind, delay) { const pl = S.game && S.game.players.find(q => q.suspect === sid); if (pl && pl.human) return; boardSay(sid, randLine(sid, kind), delay); }

  function speak(p, text) {
    boardSay(p.suspect, text);
    const s = suspectOf(p.suspect);
    const el = document.createElement('div'); el.className = 'speech';
    el.innerHTML = `<b style="color:${s.color}">${esc(p.name)}</b> “${esc(text)}”`;
    const tc = $('#turnCard'); tc.querySelectorAll('.speech').forEach(x => x.remove()); tc.appendChild(el);
  }

  // ---------- einde ----------
  async function gameOver(lostIdx) {
    const g = S.game; if (S.endShown === g) return; S.endShown = g;
    S.board.update(); renderAll();
    const sol = g.solution; let title, text;
    const sName = suspectOf(cardKey(sol.s)).name;
    const wonHere = S.culprit ? g.winner === g.culpritIdx : g.endReason === 'solved' && (g.winner === 'team' || (online() ? g.winner === S.net.me : g.players[g.winner].human));
    recordGame(wonHere, cardKey(sol.s));
    if (S.culprit) {
      const t = {
        escaped: ['Ontsnapt!', 'De riemen plonsen zacht in het zwarte water. Als de speurders bij het Botenhuis aankomen, ben jij al halverwege het loch.'],
        dawn: ['Je bent ermee weggekomen', 'De zon komt op, de sneeuw smelt van de weg, en niemand kon het bewijzen. Jij rijdt met de eerste koets mee naar Inverness.'],
        detectivesOut: ['Ze zaten er allemaal naast', 'Elke speurder beschuldigde de verkeerde. Niemand kan de zaak nog oplossen, en jij schenkt jezelf een whisky in.'],
        solved: ['Gearresteerd!', g.winner != null && g.players[g.winner] ? `${g.players[g.winner].name} wijst naar je, en heeft gelijk. De handboeien klikken dicht.` : 'Je bent ontmaskerd.']
      }[g.endReason] || ['De nacht is voorbij', ''];
      [title, text] = t;
      if (wonHere) { SND.win(); FX.buzz('win'); await FX.fireworks(3); } else { SND.fail(); FX.lightning(); FX.buzz('lose'); }
    } else if (g.endReason === 'solved') {
      const winnerTxt = g.winner === 'team' ? 'Jullie hebben' : (online() && g.winner === S.net.me ? 'Je hebt' : (g.players[g.winner].human ? (humans().length > 1 ? g.players[g.winner].name + ' heeft' : 'Je hebt') : g.players[g.winner].name + ' heeft'));
      const humanWon = online() ? wonHere : (g.winner === 'team' || g.players[g.winner].human);
      title = humanWon ? 'Zaak opgelost!' : 'Te laat…';
      text = `${winnerTxt} de zaak opgelost voor de zon opkwam.`;
      if (humanWon) { SND.win(); FX.buzz('win'); await FX.fireworks(5); } else { SND.fail(); FX.buzz('lose'); }
    } else if (g.endReason === 'dawn') { title = 'De zon komt op'; text = 'De sneeuw smelt van de weg, en de dader verdwijnt in de ochtendmist.'; SND.fail(); FX.buzz('lose'); }
    else { title = 'De zaak blijft open'; text = g.endReason === 'humansOut' ? 'Elke beschuldiging was mis. Niemand aan tafel kan de zaak nu nog oplossen.' : 'Er is niemand meer over die de zaak kan oplossen.'; }
    let endImg = window.CD_SCENES ? window.CD_SCENES.ending(cardKey(sol.s), cardKey(sol.w)) : '';
    // daderspel gewonnen: de roeiboot of de koets in plaats van de arrestatie
    if (S.culprit && wonHere && window.CD_SCENES && window.CD_SCENES.ASSETS.culprit) endImg = `<div class="ending-pic"><img class="ending-img" src="media/${g.endReason === 'escaped' ? 'ontsnapt' : 'vrij'}.webp" alt="" width="1280" height="720"></div>`;
    const F = window.CD_FINALE;
    // eerst de envelop met het lakzegel, dan het verhaal
    if (F) {
      const opener = S.culprit ? (wonHere ? 'Jij komt ermee weg. Kijk nog één keer wat er in de envelop zit.' : 'Wat zit er in de envelop?') : g.endReason === 'solved' ? (g.winner === 'team' ? 'Jullie hebben het geraden.' : (online() ? g.winner === S.net.me : g.players[g.winner].human && humans().length === 1) ? 'Je beschuldiging klopt.' : `${g.players[g.winner].name} heeft het geraden.`) + ' Wat zit er in de envelop?' : 'Wat zat er al die tijd in de envelop?';
      await F.envelope(g, opener);
      if (S.game !== g) return;
    }
    if (window.CD_DAILY) window.CD_DAILY.gameOver(g, wonHere);
    if (window.CD_MEDALS) window.CD_MEDALS.check({ game: g, won: wonHere, team: myTeam() });
    const recon = F ? F.reconstruct(g).html : `<div class="cards-row">${[sol.s, sol.w, sol.r].map(c => cardHTML(c, 'reveal')).join('')}</div>`;
    const daily = window.CD_DAILY ? window.CD_DAILY.endHTML(g) : '';
    if (online()) return netGameOver(g, endImg, title, text, sName, sol, recon);
    let res;
    for (;;) {
      res = await modal(`<div class="ending">${endImg}<h2>${esc(title)}</h2><p>${esc(text)}</p>
      <p class="solution-line">${esc(sName)} deed het, met ${esc(withW(sol.w))}, in ${esc(inR(sol.r))}.</p>
      ${S.culprit ? liesSummary() : ''}${recon}${daily}
      <div class="modal-actions"><button class="btn" data-v="look">Terugblik</button><button class="btn" data-v="menu">${S.daily ? 'Naar het menu' : 'Andere spelers kiezen'}</button>${S.daily ? '' : '<button class="btn primary" data-v="again" autofocus>Nog een nacht</button>'}</div></div>`, { cls: 'ending-dlg', wire: body => window.CD_DAILY && window.CD_DAILY.wire(body, g) });
      if (res !== 'look') break;
      await F.lookback(g, myTeam());
    }
    if (res === 'again') {
      // dezelfde mensen, nieuwe computerspelers en nieuwe oplossing
      const setup = S.lastSetup; const humansP = setup.players.filter(p => p.human); const ai = setup.players.filter(p => !p.human);
      const rest = E.shuffle(D.SUSPECTS.map(s => s.id).filter(id => !humansP.some(h => h.suspect === id)), Math.random);
      S.lastSetup = { options: setup.options, players: [...humansP, ...ai.map((a, i) => ({ suspect: rest[i], human: false, level: a.level }))] };
      newGame(S.lastSetup);
    } else { $('#game').hidden = true; $('#setup').hidden = false; S.boardSnow && S.boardSnow.stop(); S.heroSnow.resize(); S.heroSnow.start(); }
  }

  // eindscherm van het daderspel: wat deden je leugens?
  function liesSummary() {
    const g = S.game; if (!g.lies.length) return '<p class="hint lie-sum">Je hebt niet één keer gelogen. Eerlijk duurt het langst?</p>';
    const items = g.lies.map(l => {
      const caught = S.exposures.find(x => (l.kind === 'whisper' ? x.idx === l.to : true) && x.why && x.why.card && (l.kind === 'whisper' ? x.why.card === l.card : l.cards.includes(x.why.card)));
      const what = l.kind === 'deny' ? `${g.timeLabel(l.at)}: tegen ${esc(name(l.to))} gezegd dat je niets had (${l.cards.map(c => esc(E.cardName(c))).join(', ')})` : `${g.timeLabel(l.at)}: ${esc(name(l.to))} ingefluisterd dat ${esc(name(l.holder))} ${esc(E.cardName(l.card))} had`;
      return `<li class="${caught ? 'bad' : ''}">${what}${caught ? ` <b>doorzien door ${esc(name(caught.idx))}</b>` : ''}</li>`;
    }).join('');
    const fooled = g.log.filter(e => e.type === 'accuse' && !e.ok).map(e => name(e.player));
    return `<div class="lie-sum"><h3 class="book-h">Jouw leugens</h3><ol>${items}</ol>${fooled.length ? `<p>${esc(fooled.join(' en '))} ${fooled.length > 1 ? 'beschuldigden' : 'beschuldigde'} de verkeerde.</p>` : ''}</div>`;
  }

  // online: alleen de host kan een nieuwe nacht beginnen; iedereen kan stoppen
  async function netGameOver(g, endImg, title, text, sName, sol, recon) {
    const host = S.net.role === 'host';
    let res;
    for (;;) {
      res = await modal(`<div class="ending">${endImg}<h2>${esc(title)}</h2><p>${esc(text)}</p>
      <p class="solution-line">${esc(sName)} deed het, met ${esc(withW(sol.w))}, in ${esc(inR(sol.r))}.</p>
      ${recon}
      ${host ? '' : '<p class="hint net-wait">Wil je nog een nacht? Dan begint de speler die het spel maakte een nieuwe.</p>'}
      <div class="modal-actions"><button class="btn" data-v="look">Terugblik</button><button class="btn" data-v="menu">Stoppen</button>${host ? '<button class="btn primary" data-v="again" autofocus>Nog een nacht samen</button>' : ''}</div></div>`, { cls: 'ending-dlg' });
      if (S.game !== g) return; // de host begon al een nieuwe nacht
      if (res !== 'look') break;
      await window.CD_FINALE.lookback(g, myTeam());
      if (S.game !== g) return;
    }
    if (res === 'again' && host) window.CD_NET.again();
    else leaveToMenu();
  }
  function leaveToMenu() {
    if (window.CD_NET) window.CD_NET.leave();
    S.net = null; S.mode = null; S.busy = false; document.body.classList.remove('story-mode', 'net-game');
    const dlg = $('#modal'); if (dlg.open) dlg.close();
    $('#game').hidden = true; $('#setup').hidden = false; S.boardSnow && S.boardSnow.stop(); S.heroSnow.resize(); S.heroSnow.start();
  }

  // wie kijkt er mee aan deze kant van het scherm (voor terugblik en medailles)
  function myTeam() {
    const g = S.game; if (online()) return [S.net.me];
    if (isCoop()) return humans().map(p => p.idx);
    if (humans().length === 1) return [humans()[0].idx];
    return humans().map(p => p.idx);
  }

  // ---------- notitieboek ----------
  function notebookFor(viewerIdx) {
    const g = S.game;
    const team = isCoop() ? humans().map(p => p.idx) : (viewerIdx != null ? [viewerIdx] : []);
    const rows = {};
    E.ALL_CARDS.forEach(c => { rows[c] = { cells: {}, cleared: false, note: '' }; });
    const yes = (c, o, note) => { rows[c].cleared = true; rows[c].owner = o; if (note) rows[c].note = note; g.players.forEach(p => { rows[c].cells[p.idx] = p.idx === o ? 'yes' : 'no'; }); };
    team.forEach(t => {
      const me = g.players[t];
      me.hand.forEach(c => yes(c, t, isCoop() && t !== viewerIdx ? 'kaart van ' + me.name : 'in je hand'));
      Object.entries(me.seen).forEach(([c, o]) => yes(c, +o, 'gezien bij ' + g.players[o].name));
      me.rumors.forEach(c => { if (!rows[c].cleared) { rows[c].cleared = true; rows[c].note = 'gerucht'; } });
    });
    // openbare informatie: wie paste
    S.publicPasses.forEach(sp => sp.passes.forEach(pi => sp.cards.forEach(c => { if (rows[c].cells[pi] == null) rows[c].cells[pi] = 'no'; })));
    if (team.length) {
      // eigen hand: wie niet de kaart heeft
      E.ALL_CARDS.forEach(c => { team.forEach(t => { if (!g.players[t].hand.includes(c) && rows[c].cells[t] == null) rows[c].cells[t] = 'no'; }); });
    }
    E.ALL_CARDS.forEach(c => { const r = rows[c]; r.allNo = !r.cleared && g.players.every(p => r.cells[p.idx] === 'no'); });
    return { team, rows, key: isCoop() ? 'team' : viewerIdx };
  }

  function renderNotes() {
    const g = S.game; const box = $('#notes');
    if (S.culprit && S.mode === 'classic') return renderSuspects();
    if (S.viewer == null && !isCoop()) { box.innerHTML = '<p class="hint">Het notitieboek is verborgen tot de volgende speler kijkt.</p>'; return; }
    const nb = notebookFor(S.viewer); const man = S.manual[nb.key] = S.manual[nb.key] || {};
    // pas weggestreept? Dan trekt de pen er een streep door, met een inktvlekje
    S.nbSeen = S.nbSeen || {}; S.inkFresh = S.inkFresh || {};
    const seen = S.nbSeen[nb.key]; const now = Date.now(); let scratched = false;
    const isOut = c => S.prefs.help ? nb.rows[c].cleared : Object.values(nb.rows[c].cells).includes('yes');
    if (seen) E.ALL_CARDS.forEach(c => { if (isOut(c) && !seen.has(c)) { S.inkFresh[c] = now; scratched = true; } });
    S.nbSeen[nb.key] = new Set(E.ALL_CARDS.filter(isOut));
    if (scratched && !S.replaying) SND.scratch();
    const ink = c => { const t = S.inkFresh[c]; return t && now - t < 1100 && !FX.reduce() ? ` ink-new" style="--ink-d:-${now - t}ms` : ''; };
    const head = g.players.map(p => { const s = suspectOf(p.suspect); const me = nb.team.includes(p.idx); return `<th scope="col" title="${esc(p.name)}" class="${me ? 'me' : ''}"><span class="dot" style="background:${s.color}"></span><span class="col-name">${me ? 'jij' : esc(s.short.replace(/^(Lady|Kapitein|Dominee|Mevrouw|Miss) /, '').slice(0, 3))}</span></th>`; }).join('');
    const group = (title, list) => `<tr class="grp"><th colspan="${g.players.length + 2}" scope="colgroup">${title}</th></tr>` + list.map(c => {
      const r = nb.rows[c]; const m = man[c] || {};
      const cells = g.players.map(p => {
        const auto = S.prefs.help || r.cells[p.idx] === 'yes' ? r.cells[p.idx] : ''; const v = auto || m[p.idx] || '';
        const sym = { yes: '●', no: '×', maybe: '?' }[v] || '';
        return `<td class="cell ${v} ${auto ? 'auto' : 'manual'}" data-c="${c}" data-p="${p.idx}" ${auto ? '' : 'tabindex="0" role="button"'} aria-label="${esc(E.cardName(c))} bij ${esc(p.name)}: ${v || 'leeg'}">${sym}</td>`;
      }).join('');
      const seen = Object.values(r.cells).includes('yes');
      const cleared = S.prefs.help ? r.cleared : seen; const hot = S.prefs.help && r.allNo;
      const status = cleared ? `<span class="why">${esc(r.note)}</span>` : (hot ? '<span class="why hot">niemand heeft hem!</span>' : '');
      return `<tr class="${cleared ? 'cleared' : ''} ${hot ? 'hot' : ''}${cleared ? ink(c) : ''}"><th scope="row"><span class="cname">${esc(E.cardName(c))}</span>${status}</th>${cells}</tr>`;
    }).join('');
    const known = E.ALL_CARDS.filter(c => S.prefs.help ? nb.rows[c].cleared : Object.values(nb.rows[c].cells).includes('yes')).length;
    box.innerHTML = `<p class="nb-sum">${known} van 21 kaarten uitgesloten. Tik op een vakje voor je eigen aantekening (× of ?).</p>
      <table class="nb"><thead><tr><th></th>${head}</tr></thead><tbody>${group('Verdachten', E.CATS.s)}${group('Wapens', E.CATS.w)}${group('Locaties', E.CATS.r)}</tbody></table>`;
    box.querySelectorAll('td.manual').forEach(td => {
      const cycle = () => { const c = td.dataset.c, p = td.dataset.p; man[c] = man[c] || {}; const order = ['', 'no', 'maybe']; man[c][p] = order[(order.indexOf(man[c][p] || '') + 1) % order.length]; renderNotes(); };
      td.addEventListener('click', cycle);
      td.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cycle(); } });
    });
  }

  // ---------- weergave ----------
  // rij portretten boven het bord: wie speelt mee en wie is aan de beurt
  function renderStrip() {
    const g = S.game; const box = $('#playersStrip'); if (!box) return;
    box.innerHTML = g.players.map(p => {
      const s = suspectOf(p.suspect); const now = p.idx === g.current.idx;
      const off = online() && S.net.offline && S.net.offline(p.idx);
      const tag = p.out ? 'uit' : (online() && p.idx === S.net.me ? 'jij' : off ? 'weg' : (p.human ? (humans().length > 1 ? 'mens' : 'jij') : ''));
      const state = now ? 'is aan de beurt' : (p.out ? 'speelt niet meer mee' : 'wacht');
      return `<li data-idx="${p.idx}" class="ps ${now ? 'now' : ''} ${p.out ? 'out' : ''} ${p.human ? 'human' : ''}" style="--pc:${s.color}" aria-label="${esc(s.name)}, ${p.human ? 'mens' : 'computer'}, ${state}${now ? '' : ''}" ${now ? 'aria-current="true"' : ''}>
        <span class="ps-face">${ART.portrait(s.id, s.color)}</span>
        <span class="ps-name">${esc(s.short.replace(/^(Lady|Kapitein|Dominee|Mevrouw|Miss) /, ''))}</span>
        ${tag ? `<span class="ps-tag">${tag}</span>` : ''}<span class="ps-cards" title="Kaarten in de hand">${p.hand.length}</span></li>`;
    }).join('');
  }

  // tekstballonnen boven de portretten als de anderen antwoorden
  function bubble(idx, text, cls, delay) {
    setTimeout(() => {
      const li = document.querySelector(`#playersStrip [data-idx="${idx}"]`); if (!li || S.mode !== 'classic') return;
      const wrap = document.querySelector('.board-wrap'); const r = li.getBoundingClientRect(), w = wrap.getBoundingClientRect();
      const b = document.createElement('div'); b.className = 'say ' + (cls || ''); b.textContent = text; b.setAttribute('aria-hidden', 'true');
      b.style.left = (r.left - w.left + r.width / 2) + 'px'; b.style.top = (r.bottom - w.top + 6) + 'px';
      wrap.appendChild(b); setTimeout(() => b.classList.add('gone'), 1900 / Math.max(1, S.speed / 1.5)); setTimeout(() => b.remove(), 2400 / Math.max(1, S.speed / 1.5));
    }, delay);
  }
  function answerBubbles(e) {
    const step = 420 / Math.max(1, S.speed / 1.5); let t = 150;
    e.passes.forEach(pi => { const q = S.game.players[pi]; bubble(pi, q.human ? 'Niets' : (Math.random() < 0.6 ? randLine(q.suspect, 'pass') : 'Niets'), 'no', t); t += step; });
    if (e.refuter != null) bubble(e.refuter, 'Ik heb er één', 'yes', t);
    else bubble(e.by, 'Niemand?', 'hot', t);
  }

  function renderAll() { if (!S.game || S.mode === 'story') return; S.board.viewer = isCoop() ? humans()[0].idx : S.viewer; S.board.update(); renderStrip(); renderTurn(); renderActions(); renderHand(); renderNotes(); renderClock(); }

  function renderTurn() {
    const g = S.game; const p = g.current; const s = suspectOf(p.suspect);
    const who = p.human ? (online() ? (isMe(p.idx) ? 'Jij bent aan de beurt' : 'speelt op een ander apparaat') : humans().length > 1 ? 'is aan de beurt' : 'Jij bent aan de beurt') : `computer, ${p.level}`;
    const keep = $('#turnCard').querySelector('.speech');
    $('#turnCard').innerHTML = `<div class="turn-portrait">${ART.portrait(s.id, s.color)}</div><div><h2 class="turn-name">${esc(s.name)}</h2><p class="turn-sub">${esc(who)}, ${esc(roomOrPath(g.posOf(p)).toLowerCase() === 'onderweg' ? 'onderweg' : 'in ' + roomOrPath(g.posOf(p)))}</p></div>`;
    if (keep && !p.human) $('#turnCard').appendChild(keep);
    $('#turnCard').style.setProperty('--pc', s.color);
    if (S.lastTurnShown !== g.turn) { S.lastTurnShown = g.turn; const tc = $('#turnCard'); tc.classList.remove('swap'); void tc.offsetWidth; tc.classList.add('swap');
      FX.banner(`${ART.portrait(s.id, s.color)}<span><b>${esc(s.name)}</b><small>${p.human ? 'is aan de beurt' : 'denkt na'}</small></span>`, s.color); }
  }
  function roomOrPath(id) { const n = S.game.board.nodes[id]; return n.type === 'room' ? roomName(id) : 'onderweg'; }

  function renderClock() {
    const g = S.game;
    $('#clockLabel').textContent = g.timeLabel(); $('#dawnLabel').hidden = !g.opts.night;
    $('#fogLabel').hidden = !g.fog;
    const ev = $('#evLabel'); if (ev) { ev.hidden = !g.ev; if (g.ev) ev.textContent = g.ev.title; }
  }

  function renderActions() {
    const g = S.game; const box = $('#actions'); const qm = $('#quickMoves'); qm.innerHTML = '';
    const p = g.current;
    if (online() && p.human && !isMe(p.idx) && !g.over) { box.innerHTML = `<p class="waiting">${esc(p.name)} is aan de beurt op een ander apparaat…</p>`; return; }
    if (!p.human || g.over || S.viewer !== p.idx && !isCoop()) { box.innerHTML = p.human ? '' : `<p class="waiting">${esc(p.name)} denkt na…</p>`; return; }
    if (S.busy) { box.innerHTML = ''; return; }
    const btn = (k, label, cls) => `<button class="btn ${cls || ''}" data-act="${k}">${label}</button>`;
    let h = '';
    const ph = g.ts.phase;
    if (ph === 'start') {
      h += btn('roll', 'Gooi de dobbelstenen', 'primary');
      const pas = g.passageFrom(p); if (pas) h += btn('passage', `Geheime gang naar ${esc(roomName(pas))}`);
      const car = g.carriageFrom(p); if (car) h += btn('carriage', `Rijtuig naar ${esc(roomName(car))}`);
      if (g.canSuggest()) h += btn('suggest', 'Vermoeden in deze kamer');
      if (S.culprit) h += culpritButtons(btn);
      else h += btn('accuse', 'Beschuldigen', 'danger ghost');
    } else if (ph === 'move') {
      h += `<p class="hint">Kies op de kaart waar je heen loopt. Oplichtende stenen en kamers kun je bereiken.</p>`;
      // knoppen per kamer: erheen, of zo ver mogelijk in die richting
      const here = g.posOf(p); const reach = Object.keys(g.ts.reach);
      const fromHere = g.distances(here);
      const items = D.ROOMS.filter(r => r.id !== here).map(r => {
        if (g.ts.reach[r.id] != null) return { id: r.id, go: r.id, label: 'Naar ' + r.name, near: true, d: 0 };
        const dist = g.distances(r.id);
        const best = reach.filter(n => g.board.nodes[n].type !== 'room').sort((a, b) => (dist[a] ?? 99) - (dist[b] ?? 99))[0];
        return best ? { id: r.id, go: best, label: 'Richting ' + r.name, near: false, d: fromHere[r.id] ?? 99 } : null;
      }).filter(Boolean).sort((a, b) => (b.near - a.near) || a.d - b.d).filter((it, i, arr) => it.near || i < arr.filter(x => x.near).length + 4);
      qm.innerHTML = '<span>Of kies:</span>' + items.map(it => `<button class="chip ${it.near ? 'near' : ''}" data-go="${it.go}">${esc(it.label)}</button>`).join('');
      qm.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => S.board.pick(b.dataset.go)));
    } else {
      if (g.canSuggest()) h += btn('suggest', 'Doe een vermoeden', 'primary');
      h += btn('end', 'Beëindig je beurt', g.canSuggest() || (S.culprit && g.canEscape()) ? '' : 'primary');
      if (S.culprit) h += culpritButtons(btn);
      else h += btn('accuse', 'Beschuldigen', 'danger ghost');
    }
    box.innerHTML = h;
    box.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => act(b.dataset.act)));
  }

  function culpritButtons(btn) {
    const g = S.game; let h = '';
    if (g.canEscape()) h = btn('escape', 'Vlucht met de roeiboot!', 'primary escape-btn') + h;
    if (g.liesLeft > 0 && !g.ts.whispered && g.players.some(p => p.idx !== g.culpritIdx && !p.out)) h += btn('whisper', `Fluister een vals gerucht ${liesHTML()}`, 'ghost whisper-btn');
    return h;
  }

  function renderHand() {
    const g = S.game; const box = $('#hand');
    let cards = [];
    if (isCoop()) humans().forEach(p => cards.push(...p.hand));
    else if (S.viewer != null) cards = g.players[S.viewer].hand;
    $('#handLabel').textContent = isCoop() ? 'Jullie kaarten' : (humans().length > 1 && S.viewer != null && !online() ? `Kaarten van ${name(S.viewer)}` : 'Jouw kaarten');
    const key = cards.join(',') || '-';
    if (box.dataset.key === key) return; // niets veranderd: laat de kaarten (en hun animatie) staan
    const deal = !!cards.length && !box.dataset.key.includes(cards[0]) && !FX.reduce();
    box.dataset.key = key;
    box.innerHTML = cards.length ? cards.map((c, i) => cardHTML(c, deal ? 'deal" style="--i:' + i : '')).join('') : '<p class="hint">Verborgen</p>';
    if (deal) { SND.paper(); }
  }

  // tabbladen en geluid
  function initChrome() {
    const tabs = [['#tabNotes', '#notes'], ['#tabLog', '#log']];
    tabs.forEach(([t, panel]) => $(t).addEventListener('click', () => tabs.forEach(([t2, p2]) => { const on = t2 === t; $(t2).setAttribute('aria-selected', on); $(p2).hidden = !on; })));
    const toMenu = async () => {
      const v = await modal(`<h2>Terug naar het menu?</h2><p>${online() ? 'Je stopt dan met het online spel. Is jij de host, dan stopt het voor iedereen.' : 'Het huidige spel stopt dan.'}</p><div class="modal-actions"><button class="btn" data-v="no">Verder spelen</button><button class="btn primary" data-v="yes" autofocus>Naar het menu</button></div>`, { cancel: 'no' });
      if (v !== 'yes') return;
      if (window.CD_NET && S.net) window.CD_NET.leave(); S.net = null; document.body.classList.remove('net-game');
      S.mode = null; S.busy = false; document.body.classList.remove('story-mode'); $('#tabNotes').textContent = 'Notitieboek';
      $('#game').hidden = true; $('#setup').hidden = false; S.boardSnow && S.boardSnow.stop(); S.heroSnow.resize(); S.heroSnow.start();
      if (window.CD_STORY) window.CD_STORY.renderCaseList();
    };
    $('#menuBtn').addEventListener('click', toMenu);
    $('#backBtn').addEventListener('click', toMenu);
    $('#settingsBtn').addEventListener('click', openSettings);
    $('#gearBtn').addEventListener('click', openSettings);
    $('#howtoBtn').addEventListener('click', () => window.CD_HOWTO.open());
    const hs = $('#homeSettingsBtn'); if (hs) hs.addEventListener('click', openSettings);
    const ab = $('#aboutBtn'); if (ab) ab.addEventListener('click', openAbout);
    const tb = $('#tutBtn'); if (tb) tb.addEventListener('click', () => { if (window.CD_SOUND && window.CD_SOUND.startWind) window.CD_SOUND.startWind(); window.CD_TUTORIAL.start(); });
    loadSettings();
  }

  // ---------- instellingen: snelheid en geluid (onthouden in deze browser) ----------
  const SPEEDS = [['0.4', 'Rustig'], ['0.6', 'Normaal'], ['1', 'Snel'], ['2', 'Heel snel']];
  const OLD_SPEEDS = [0.6, 1, 2, 4]; // vóór 13-12-2026: elke stand was een stap sneller
  function saveSettings() { try { localStorage.setItem('cd-settings', JSON.stringify({ speed: S.speed, spd2: true, on: SND.on, volume: SND.volume, wind: SND.wind, music: SND.music, prefs: S.prefs })); } catch (e) {} applyPrefs(); syncMusicBtn(); }
  function loadSettings() {
    let v = null; try { v = JSON.parse(localStorage.getItem('cd-settings') || 'null'); } catch (e) {}
    if (!v) return;
    if (!v.spd2 && OLD_SPEEDS.includes(v.speed)) v.speed = +SPEEDS[OLD_SPEEDS.indexOf(v.speed)][0]; // zelfde stand, nu rustiger
    if (SPEEDS.some(([k]) => +k === v.speed)) S.speed = v.speed;
    if (typeof v.volume === 'number') SND.volume = v.volume;
    if (typeof v.wind === 'boolean') SND.wind = v.wind;
    if (typeof v.music === 'boolean') SND.music = v.music;
    if (typeof v.on === 'boolean') SND.on = v.on;
    if (v.prefs && typeof v.prefs === 'object') Object.assign(S.prefs, v.prefs);
    applyPrefs(); syncMusicBtn();
  }

  // weergave: lettergrootte, licht of donker, minder beweging
  const darkMq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyPrefs() {
    const h = document.documentElement, P = S.prefs;
    h.classList.toggle('font-l', P.font === 'groot'); h.classList.toggle('font-xl', P.font === 'extra');
    const light = P.theme === 'licht' || (P.theme === 'auto' && darkMq && !darkMq.matches);
    h.classList.toggle('light', light);
    h.classList.toggle('calm', !!P.calm);
    FX.buzzOn = P.haptic !== false;
    const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.setAttribute('content', light ? '#F2EADB' : '#1E2A33');
    if (P.calm) { S.heroSnow && S.heroSnow.stop && S.heroSnow.stop(); S.boardSnow && S.boardSnow.stop && S.boardSnow.stop(); }
  }
  if (darkMq && darkMq.addEventListener) darkMq.addEventListener('change', () => applyPrefs());

  // statistieken (alleen in deze browser)
  const STATS_KEY = 'cd-stats';
  function readStats() { try { return Object.assign({ played: 0, won: 0, culprits: {} }, JSON.parse(localStorage.getItem(STATS_KEY) || '{}')); } catch (e) { return { played: 0, won: 0, culprits: {} }; } }
  function recordGame(won, culprit) {
    const st = readStats(); st.played++; if (won) st.won++; st.culprits[culprit] = (st.culprits[culprit] || 0) + 1;
    try { localStorage.setItem(STATS_KEY, JSON.stringify(st)); } catch (e) {}
  }
  function storyStats() {
    const cs = window.CD_CASES || []; let solved = 0, stars = 0;
    cs.forEach(c => { let n = 0; try { n = +(localStorage.getItem('cd-stars-' + c.id) || 0); } catch (e) {} if (n) solved++; stars += n; });
    return { solved, stars, total: cs.length };
  }
  function statsHTML() {
    const st = readStats(), ss = storyStats();
    const top = Object.entries(st.culprits || {}).filter(([k]) => suspectOf(k)).sort((a, b) => b[1] - a[1])[0];
    const pct = st.played ? Math.round(st.won / st.played * 100) : 0;
    return `<dl class="stats">
      <div><dt>Klassieke nachten</dt><dd>${st.played}</dd></div>
      <div><dt>Zelf opgelost</dt><dd>${st.won}${st.played ? ` <small>(${pct}%)</small>` : ''}</dd></div>
      <div><dt>Vaakst de dader</dt><dd>${top ? esc(suspectOf(top[0]).short) + ` <small>(${top[1]}×)</small>` : '–'}</dd></div>
      <div><dt>Zaken opgelost</dt><dd>${ss.solved} van ${ss.total}</dd></div>
      <div><dt>Sterren</dt><dd>${ss.stars} van ${ss.total * 3}</dd></div>
      ${window.CD_MEDALS ? `<div><dt>Medailles</dt><dd>${window.CD_MEDALS.count().got} van ${window.CD_MEDALS.count().total}</dd></div>` : ''}
    </dl>${window.CD_MEDALS ? '<button type="button" class="btn ghost" id="setMedals">Bekijk de prijzenkast</button> ' : ''}`;
  }
  async function resetProgress() {
    const v = await modal(`<h2>Voortgang wissen?</h2><p>Alle sterren, opgeloste zaken, medailles, zaken van de dag en statistieken worden gewist. Je instellingen blijven bewaard. Dit kun je niet ongedaan maken.</p>
      <div class="modal-actions"><button class="btn" data-v="no" autofocus>Nee, bewaren</button><button class="btn danger" data-v="yes">Ja, alles wissen</button></div>`, { cancel: 'no', cls: 'paper-dlg' });
    if (v !== 'yes') return false;
    try { Object.keys(localStorage).filter(k => k.startsWith('cd-stars-') || k === STATS_KEY).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    if (window.CD_MEDALS) window.CD_MEDALS.reset();
    if (window.CD_DAILY) window.CD_DAILY.reset();
    if (window.CD_STORY) window.CD_STORY.renderCaseList();
    toast('Voortgang gewist');
    return true;
  }
  function openSettings() {
    const html = `<h2>Instellingen</h2>
      <fieldset class="set-group"><legend>Snelheid van de computerspelers</legend>
        <div class="seg" role="radiogroup">${SPEEDS.map(([k, l]) => `<label class="seg-opt"><input type="radio" name="spd" value="${k}" ${+k === S.speed ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
        <p class="hint">Hoe lang ze nadenken en hoe lang hun zetten in beeld blijven.</p>
      </fieldset>
      <fieldset class="set-group"><legend>Geluid</legend>
        <label class="check"><input type="checkbox" id="setOn" ${SND.on ? 'checked' : ''}> Geluid aan</label>
        <label class="vol">Volume <input type="range" id="setVol" min="0" max="100" step="5" value="${Math.round(SND.volume * 100)}"><output id="setVolOut">${Math.round(SND.volume * 100)}%</output></label>
        <label class="check"><input type="checkbox" id="setMusic" ${SND.music ? 'checked' : ''}> Muziek: <i>The Stone Hall at Dusk</i></label>
        <label class="check"><input type="checkbox" id="setWind" ${SND.wind ? 'checked' : ''}> Wind op de achtergrond <small>(alleen als de muziek aan staat)</small></label>
      </fieldset>
      <fieldset class="set-group"><legend>Weergave</legend>
        <p class="set-label">Lettergrootte</p>
        <div class="seg" role="radiogroup" aria-label="Lettergrootte">${[['normaal', 'Normaal'], ['groot', 'Groot'], ['extra', 'Extra groot']].map(([k, l]) => `<label class="seg-opt"><input type="radio" name="font" value="${k}" ${S.prefs.font === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
        <p class="set-label">Kleuren</p>
        <div class="seg" role="radiogroup" aria-label="Kleuren">${[['donker', 'Nacht (donker)'], ['licht', 'Daglicht (licht)'], ['auto', 'Zoals mijn apparaat']].map(([k, l]) => `<label class="seg-opt"><input type="radio" name="theme" value="${k}" ${S.prefs.theme === k ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div>
        <label class="check"><input type="checkbox" id="setCalm" ${S.prefs.calm ? 'checked' : ''}> Minder beweging: geen sneeuw, zoom en vuurwerk</label>
        <label class="check"><input type="checkbox" id="setHaptic" ${S.prefs.haptic !== false ? 'checked' : ''}> Trillen bij dobbelen, kaarten en winst <small>(op telefoons met Android)</small></label>
        <label class="check"><input type="checkbox" id="setTv" ${window.CD_TV && window.CD_TV.on() ? 'checked' : ''}> Tv-stand: groter beeld, spelen met de pijltjes en OK</label>
      </fieldset>
      <fieldset class="set-group"><legend>Spel</legend>
        <label class="check"><input type="checkbox" id="setHelp" ${S.prefs.help ? 'checked' : ''}> Hulp in het notitieboek: streept vanzelf af wat je kunt afleiden</label>
        <label class="check"><input type="checkbox" id="setConfirm" ${S.prefs.confirm ? 'checked' : ''}> Vraag het nog één keer voordat ik iemand beschuldig</label>
      </fieldset>
      <fieldset class="set-group"><legend>Mijn statistieken</legend>
        <div id="statsBox">${statsHTML()}</div>
        <button type="button" class="btn danger ghost" id="setReset">Voortgang wissen…</button>
      </fieldset>
      <div class="modal-actions"><button class="btn" data-v="about">Over dit spel</button><button class="btn" data-v="howto">Zo speel je</button><button class="btn primary" data-v="ok" autofocus>Klaar</button></div>`;
    modal(html, { cancel: 'ok', cls: 'paper-dlg', wire: body => {
      body.querySelectorAll('input[name=spd]').forEach(r => r.addEventListener('change', () => { S.speed = +r.value; saveSettings(); }));
      const on = body.querySelector('#setOn'), vol = body.querySelector('#setVol'), wind = body.querySelector('#setWind'), mus = body.querySelector('#setMusic');
      const sync = () => { vol.disabled = wind.disabled = mus.disabled = !on.checked; };
      on.addEventListener('change', () => { SND.on = on.checked; sync(); if (on.checked) SND.test(); saveSettings(); });
      vol.addEventListener('input', () => { SND.volume = vol.value / 100; body.querySelector('#setVolOut').textContent = vol.value + '%'; saveSettings(); });
      vol.addEventListener('change', () => SND.test());
      wind.addEventListener('change', () => { SND.wind = wind.checked; saveSettings(); });
      mus.addEventListener('change', () => { SND.music = mus.checked; if (mus.checked) SND.startMusic(); saveSettings(); });
      const tv = body.querySelector('#setTv'); if (tv) tv.addEventListener('change', () => window.CD_TV && window.CD_TV.set(tv.checked));
      body.querySelectorAll('input[name=font]').forEach(r => r.addEventListener('change', () => { S.prefs.font = r.value; saveSettings(); }));
      body.querySelectorAll('input[name=theme]').forEach(r => r.addEventListener('change', () => { S.prefs.theme = r.value; saveSettings(); }));
      body.querySelector('#setCalm').addEventListener('change', e => { S.prefs.calm = e.target.checked; saveSettings(); if (!S.prefs.calm) { const sn = $('#game').hidden ? S.heroSnow : S.boardSnow; sn && sn.start && sn.start(); } });
      body.querySelector('#setHaptic').addEventListener('change', e => { S.prefs.haptic = e.target.checked; saveSettings(); if (e.target.checked) FX.buzz('show'); });
      body.querySelector('#setHelp').addEventListener('change', e => { S.prefs.help = e.target.checked; saveSettings(); if (S.game && S.mode !== 'story') renderNotes(); });
      body.querySelector('#setConfirm').addEventListener('change', e => { S.prefs.confirm = e.target.checked; saveSettings(); });
      const sm = body.querySelector('#setMedals'); if (sm) sm.addEventListener('click', () => { const dlg = body.closest('dialog'); if (dlg) dlg.close('ok'); window.CD_MEDALS.open(); });
      body.querySelector('#setReset').addEventListener('click', async () => { const dlg = body.closest('dialog'); if (dlg) dlg.close('ok'); await resetProgress(); });
      sync();
    } }).then(v => { if (v === 'howto') window.CD_HOWTO.open(); else if (v === 'about') openAbout(); });
  }

  // ---------- over dit spel: copyright, disclaimer en credits ----------
  function openAbout() {
    const html = `<h2>Over ClueDunnit</h2>
      <p class="about-copy">© 2026 jmblom73. Alle rechten voorbehouden.</p>
      <p class="hint">ClueDunnit is een eigen spel, gemaakt voor familie en vrienden. Het is niet verbonden aan Hasbro of Cluedo en wordt niet door hen gesteund of goedgekeurd. Cluedo is een merk van Hasbro.</p>
      <fieldset class="set-group"><legend>Credits</legend>
        <ul class="about-list">
          <li><b>Idee, spel en verhalen</b>: jmblom73, met hulp van Claude (Anthropic).</li>
          <li><b>Beelden</b>: geschilderd met Gemini (Google). De kaart, de iconen en de animaties zijn in code getekend.</li>
          <li><b>Muziek</b>: <i>The Stone Hall at Dusk</i>, door jmblom73.</li>
          <li><b>Lettertypes</b>: <i>IM Fell English</i> van Igino Marini en <i>Alegreya Sans</i> van Huerta Tipográfica, onder de SIL Open Font License 1.1 (licenties: <a href="fonts/OFL-IMFellEnglish.txt" target="_blank" rel="noopener">IM Fell English</a>, <a href="fonts/OFL-AlegreyaSans.txt" target="_blank" rel="noopener">Alegreya Sans</a>).</li>
          <li><b>Online spelen</b>: <a href="https://peerjs.com" target="_blank" rel="noopener">PeerJS</a> 1.5.4, © 2015 Michelle Bu en Eric Zhang, onder de MIT-licentie (<a href="js/vendor/peerjs-LICENSE.txt" target="_blank" rel="noopener">licentie</a>).</li>
        </ul>
      </fieldset>
      <div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>Sluiten</button></div>`;
    return modal(html, { cancel: 'ok', cls: 'paper-dlg about-dlg' });
  }

  // gedeelde hulpmiddelen voor de verhaalmodus
  // muziekknop rechtsboven op de voorpagina
  function syncMusicBtn() {
    const b = $('#musicBtn'); if (!b) return;
    const on = SND.on && SND.music; b.classList.toggle('muted', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    const t = on ? 'Muziek dempen' : 'Muziek aanzetten'; b.title = t; b.setAttribute('aria-label', t);
  }
  { const b = $('#musicBtn'); if (b) b.addEventListener('click', () => {
    // speelt de muziek nog niet (browser wachtte op een tik), dan zet deze knop hem juist aan
    if (SND.on && SND.music && SND.musicPlaying) SND.music = false;
    else { SND.music = true; if (!SND.on) SND.on = true; SND.startMusic(); }
    saveSettings();
  }); syncMusicBtn(); }

  // muziek meteen bij openen; houdt de browser dat tegen, dan bij de eerste tik, klik of toets.
  // Op telefoons telt pas het loslaten (pointerup/touchend) als tik, daarom luisteren we naar alles
  // en stoppen we pas als de muziek echt speelt.
  const KICK = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'];
  const stopKick = () => KICK.forEach(t => removeEventListener(t, kickMusic, true));
  function kickMusic(e) {
    if (e && e.target && e.target.closest && e.target.closest('#musicBtn')) return; // die knop regelt het zelf
    if (!SND.startMusic) return stopKick();
    SND.startMusic().then(ok => { if (ok) stopKick(); syncMusicBtn(); });
  }
  KICK.forEach(t => addEventListener(t, kickMusic, true));

  window.CD_UIX = { cardHTML, modal, toast, esc, sleep, S, newGame, exec, spectate, netCtx, applySync, leaveToMenu, renderAll: () => renderAll(), refreshSetup: () => refreshSetup() };
  function initModes() {
    const sync = () => {
      const mode = document.querySelector('input[name=mode]:checked').value; const story = mode === 'story';
      document.querySelectorAll('.classic-only').forEach(e => { e.hidden = story; });
      document.querySelectorAll('.not-culprit').forEach(e => { e.hidden = story || mode === 'culprit'; });
      $('.story-setup').hidden = !story; $('.culprit-setup').hidden = mode !== 'culprit';
      if (mode === 'culprit') while (setupState.picks.length > 1) setupState.picks.pop();
      refreshSetup();
      if (story && window.CD_STORY) window.CD_STORY.renderCaseList();
    };
    document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', sync));
    sync();
  }
  // Inzoomen op de kaart (vooral handig op een telefoon)
  function initZoom() {
    const game = $('#game'); const levels = [1, 1.5, 2, 2.6];
    let z = matchMedia('(max-width: 980px)').matches ? 2 : 0;
    const apply = () => {
      game.style.setProperty('--zoom', levels[z]);
      game.classList.toggle('zoomed', z > 0);
      $('#zoomOut').disabled = z === 0; $('#zoomIn').disabled = z === levels.length - 1;
      if (S.board) requestAnimationFrame(() => { const p = S.game && S.mode === 'classic' && S.game.current ? S.game.current.suspect : 'inspector'; S.board.focusOn(p, false); });
    };
    $('#zoomIn').addEventListener('click', () => { z = Math.min(levels.length - 1, z + 1); apply(); });
    $('#zoomOut').addEventListener('click', () => { z = Math.max(0, z - 1); apply(); });
    apply();
  }

  initSetup(); initChrome(); initModes(); initZoom();
  kickMusic(); // na het laden van de instellingen, dus 'muziek uit' wordt gerespecteerd
  S.heroSnow = new FX.Snow($('#heroSnow'), { density: 0.00016 }); S.heroSnow.start();
  window.CD_UI = S; // handig bij testen
})();
