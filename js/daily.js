// ClueDunnit – de zaak van de dag: elke dag één nacht, voor iedereen dezelfde kaarten en dezelfde dader.
(function () {
  'use strict';
  const D = window.CD_DATA, E = window.CD_ENGINE, ART = window.CD_ART;
  const U = () => window.CD_UIX;
  const KEY = 'cd-daily';
  const URL = 'https://jmblom73.github.io/cluedunnit/';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  const MONTHS = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dateKey(new Date());
  const nice = k => { const [y, m, d] = k.split('-').map(Number); const dt = new Date(y, m - 1, d); return `${DAYS[dt.getDay()]} ${d} ${MONTHS[m - 1]}`; };
  const short = k => k.split('-').reverse().join('-');
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } };
  const write = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };

  // de opzet van vandaag: wie je bent en tegen wie, vast per datum
  function setupFor(k) {
    const seed = hash('cluedunnit-dag-' + k);
    const R = E.mulberry(seed);
    const ids = E.shuffle(D.SUSPECTS.map(s => s.id), R);
    return {
      daily: k, seed,
      players: [{ suspect: ids[0], human: true }, ...ids.slice(1, 4).map(id => ({ suspect: id, human: false, level: 'normaal' }))],
      options: { night: true, clock: true, fog: true, passages: true, carriage: true, coop: false }
    };
  }

  function streak() {
    const r = read(); let n = 0; const d = new Date();
    if (!(r[dateKey(d)] && r[dateKey(d)].solved)) d.setDate(d.getDate() - 1); // vandaag nog niet gespeeld: tel vanaf gisteren
    while (r[dateKey(d)] && r[dateKey(d)].solved) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  function resultLine(res) {
    if (!res) return '';
    return res.solved ? `Opgelost om ${res.at}, met ${res.asks} ${res.asks === 1 ? 'vermoeden' : 'vermoedens'}` : (res.reason === 'dawn' ? 'De dader ontsnapte bij zonsopgang' : 'Niet opgelost');
  }

  // het kaartje op de voorpagina
  function render() {
    const box = document.getElementById('dailyCard'); if (!box) return;
    const k = today(); const st = setupFor(k); const me = D.SUSPECTS.find(s => s.id === st.players[0].suspect);
    const res = read()[k]; const n = streak();
    box.innerHTML = `<div class="daily-face">${ART.portrait(me.id, me.color)}</div>
      <div class="daily-text"><span class="daily-kicker">Zaak van de dag</span><h2>${esc(nice(k))}</h2>
        <p>${res ? `<b>${esc(resultLine(res))}.</b>` : `Iedereen krijgt vandaag dezelfde kaarten en dezelfde dader. Jij bent <b>${esc(me.short)}</b>, tegen drie computerspelers.`}${n > 1 ? ` <span class="daily-streak">${n} dagen op rij</span>` : ''}</p></div>
      <div class="daily-btns">${res ? `<button type="button" class="btn" data-daily="share">Deel je score</button><button type="button" class="btn ghost" data-daily="play">Nog eens <small>(telt niet mee)</small></button>` : '<button type="button" class="btn primary" data-daily="play">Speel de zaak van vandaag</button>'}</div>`;
    box.querySelectorAll('[data-daily]').forEach(b => b.addEventListener('click', () => b.dataset.daily === 'play' ? start() : share(k)));
  }

  function start() {
    const UI = U(); if (!UI) return;
    if (window.CD_SOUND && window.CD_SOUND.startWind) window.CD_SOUND.startWind();
    const st = setupFor(today());
    UI.S.lastSetup = st;
    UI.newGame(st);
    UI.toast('Zaak van de dag: iedereen heeft vandaag dezelfde kaarten');
  }

  // na het spel: alleen de eerste poging van de dag telt
  function gameOver(g, won) {
    const S = U().S; if (!S.daily) return;
    const r = read(); if (r[S.daily]) return;
    const me = g.players.find(p => p.human);
    const acc = g.log.find(e => e.type === 'accuse' && e.ok && e.player === me.idx);
    r[S.daily] = { solved: !!won, at: acc ? g.timeLabel(acc.at) : g.timeLabel(), asks: g.log.filter(e => e.type === 'suggestResult' && e.by === me.idx).length, reason: g.endReason };
    write(r);
    if (won && window.CD_MEDALS) window.CD_MEDALS.check({ daily: true, streak: streak() });
    render();
  }

  function endHTML() {
    const S = U().S; if (!S.daily) return '';
    const res = read()[S.daily]; const n = streak();
    return `<div class="daily-end"><span class="daily-kicker">Zaak van de dag, ${esc(short(S.daily))}</span><p><b>${esc(resultLine(res))}</b>${n > 1 ? ` · ${n} dagen op rij` : ''}</p>
      <button type="button" class="btn" data-daily-share>Deel je score</button></div>`;
  }
  function wire(body) { const b = body.querySelector('[data-daily-share]'); if (b) b.addEventListener('click', () => share(U().S.daily)); }

  async function share(k) {
    const res = read()[k]; const n = streak();
    const text = `ClueDunnit, zaak van de dag ${short(k)}\n${res && res.solved ? '🔎 ' : '🌅 '}${resultLine(res) || 'Nog niet gespeeld'}${n > 1 ? `\n🔥 ${n} dagen op rij` : ''}\n${URL}`;
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); U().toast('Je score is gekopieerd. Plak hem in een berichtje.'); }
    catch (e) { U().modal(`<h2>Deel je score</h2><p>Kopieer deze tekst:</p><pre class="daily-share">${esc(text)}</pre><div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>Klaar</button></div>`, { cancel: 'ok', cls: 'paper-dlg' }); }
  }

  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} render(); }

  window.CD_DAILY = { setupFor, start, gameOver, endHTML, wire, render, reset, streak, today };
  render();
})();
