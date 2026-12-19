// ClueDunnit – verhaalmodus: de zaken van inspecteur Elspeth Grant.
(function () {
  'use strict';
  const D = window.CD_DATA, E = window.CD_ENGINE, ART = window.CD_ART, SND = window.CD_SOUND, FX = window.CD_FX;
  const U = window.CD_UIX; const S = U.S; const esc = U.esc;
  const $ = s => document.querySelector(s);
  const CASES = window.CD_CASES;
  const roomName = id => D.ROOMS.find(r => r.id === id).name;
  const suspect = id => D.SUSPECTS.find(s => s.id === id);
  const HET = ['botenhuis', 'herberg'];
  const inRoom = id => (HET.includes(id) ? 'het ' : 'de ') + roomName(id);
  const KIND = { brief: 'Brief', voorwerp: 'Voorwerp', spoor: 'Spoor', getuige: 'Verklaring', foto: 'Foto' };

  // ---------- opgeslagen sterren ----------
  const store = {
    get(id) { try { return +(localStorage.getItem('cd-stars-' + id) || 0); } catch (e) { return 0; } },
    set(id, n) { try { if (n > store.get(id)) localStorage.setItem('cd-stars-' + id, n); } catch (e) {} }
  };
  const starRow = n => `<span class="stars" aria-label="${n} van 3 sterren">${[1, 2, 3].map(i => `<span class="star ${i <= n ? 'on' : ''}">★</span>`).join('')}</span>`;

  const SERIES = { schaduw: { title: 'De lange schaduw van Dunmorrach', text: 'Een lange zaak in drie hoofdstukken, van de avond tot zonsopgang. Elk hoofdstuk gaat open als het vorige is opgelost.' } };
  const isOpen = c => !c.after || store.get(c.after) > 0;
  const nextChapter = c => c.series && CASES.find(x => x.series === c.series && x.chapter === c.chapter + 1);

  function caseCard(c) {
    const open = isOpen(c); const st = store.get(c.id);
    const prev = c.after && CASES.find(x => x.id === c.after);
    return `<button type="button" class="case-card ${st ? 'solved' : ''} ${open ? '' : 'locked'}" data-case="${c.id}" ${open ? '' : 'aria-disabled="true"'}>
      <span class="case-num">${c.series ? 'Hoofdstuk ' + c.chapter : 'Zaak ' + c.number}</span>
      <span class="case-title">${esc(c.title)}</span>
      <span class="case-teaser">${esc(open ? c.teaser : 'Los eerst ' + (prev ? prev.title : 'het vorige hoofdstuk') + ' op.')}</span>
      <span class="case-foot"><span class="case-level">${esc(c.level)}</span>${open ? starRow(st) : '<span class="case-lock" aria-label="Op slot">&#128274;</span>'}</span>
      ${st ? '<span class="case-stamp" aria-label="Opgelost">Opgelost</span>' : ''}
    </button>`;
  }

  function renderCaseList() {
    const box = $('#caseList');
    const single = CASES.filter(c => !c.series);
    const series = [...new Set(CASES.filter(c => c.series).map(c => c.series))];
    box.innerHTML = single.map(caseCard).join('') + series.map(id => {
      const info = SERIES[id] || { title: id, text: '' };
      const parts = CASES.filter(c => c.series === id).sort((a, b) => a.chapter - b.chapter);
      const done = parts.filter(c => store.get(c.id)).length;
      return `<section class="case-series"><header><h3>${esc(info.title)}</h3><p>${esc(info.text)}</p><span class="series-done">${done} van ${parts.length} hoofdstukken opgelost</span></header>
        <div class="series-row">${parts.map(caseCard).join('')}</div></section>`;
    }).join('');
    box.querySelectorAll('[data-case]').forEach(b => b.addEventListener('click', () => {
      const c = CASES.find(x => x.id === b.dataset.case);
      if (!isOpen(c)) { U.toast('Dit hoofdstuk gaat open als je het vorige hebt opgelost.'); return; }
      start(c.id);
    }));
  }

  // ---------- een zaak starten ----------
  let T = null; // toestand van de zaak

  function timeLabel(min) { const m = min % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

  async function start(id) {
    const c = CASES.find(x => x.id === id);
    T = { c, at: c.start, time: c.startTime, found: (c.startClues || []).slice(), asked: {}, crossed: {}, hintsUsed: 0, visited: { [c.start]: true } };
    S.mode = 'story'; document.body.classList.add('story-mode');
    $('#setup').hidden = true; $('#game').hidden = false;
    $('#log').innerHTML = '';
    $('#tabNotes').textContent = 'Casusboek'; $('#tabLog').textContent = 'Verslag';
    // een eenvoudig 'spel' voor de kaart: verdachten op hun plek, de inspecteur als extra stuk
    const pos = {}; Object.entries(c.people).forEach(([sid, p]) => { pos[sid] = p.at; }); pos.inspector = c.start;
    T.g = { board: D.buildBoard(), pos, weaponPos: {}, players: [{ idx: 0, suspect: 'inspector', human: true, out: false, passages: {} }],
      turn: 0, over: false, fog: false, opts: { passages: false },
      extraTokens: [{ id: 'inspector', name: 'Inspecteur Elspeth Grant', short: 'Inspecteur Grant', color: '#E6ECEF', letter: 'I', cls: 'inspector' }] };
    S.board = new window.CD_Board($('#board'), T.g);
    if (!S.boardSnow) S.boardSnow = new FX.Snow($('#boardSnow'), { density: 0.00008 });
    requestAnimationFrame(() => { S.boardSnow.resize(); S.boardSnow.start(); });
    if (S.heroSnow) S.heroSnow.stop();
    $('#dice').innerHTML = '';
    log(`${timeLabel(T.time)}. Inspecteur Grant komt aan op Kasteel Dunmorrach.`);
    render();
    requestAnimationFrame(() => S.board.focusOn('inspector', false));
    await U.modal(`<div class="case-intro">${window.CD_SCENES ? window.CD_SCENES.plate(c, 'night') : ''}<span class="case-num">${c.series ? (SERIES[c.series] || {}).title + ', hoofdstuk ' + c.chapter : 'Zaak ' + c.number}</span><h2>${esc(c.title)}</h2>${c.intro.map(p => `<p>${esc(p)}</p>`).join('')}${(c.startClues || []).length ? `<p class="hint">Je begint met ${c.startClues.length} aanwijzingen uit de vorige hoofdstukken in je casusboek.</p>` : ''}
      <div class="modal-actions"><button class="btn primary" data-v="go" autofocus>Aan het werk</button></div></div>`, { cls: 'paper-dlg' });
    arrive(c.start, true);
  }

  function log(text, cls) {
    const li = document.createElement('li'); if (cls) li.className = cls;
    li.innerHTML = `<time>${timeLabel(T.time)}</time> ${esc(text)}`; $('#log').prepend(li);
  }

  // afstand in vakjes, dwars door kamers heen
  function steps(from) {
    const g = T.g; const dist = { [from]: 0 }; const q = [from];
    while (q.length) { const n = q.shift(); for (const m of g.board.adj[n]) if (dist[m] == null) { dist[m] = dist[n] + 1; q.push(m); } }
    return dist;
  }
  const travelCost = n => 5 + Math.ceil(n / 3) * 5; // minuten

  // ---------- reizen ----------
  async function travel(to) {
    if (S.busy || to === T.at) return;
    const cost = travelCost(steps(T.at)[to]);
    S.busy = true; render();
    const from = T.at; T.at = to; T.g.pos.inspector = to; T.time += cost;
    await new Promise(r => S.board.animateMove('inspector', from, to, 'travel', r));
    S.busy = false;
    log(`Naar ${roomName(to)} (${cost} minuten).`);
    arrive(to, false);
  }

  function arrive(room, first) {
    T.visited[room] = true;
    const place = T.c.places[room];
    const fresh = [];
    if (place && place.requires && !T.found.includes(place.requires)) {
      render(); U.toast(place.locked || 'Deze deur zit op slot.'); log(place.locked || 'Op slot.');
      return;
    }
    if (place) {
      (place.clues || []).forEach(id => { if (!T.found.includes(id)) fresh.push(id); });
      (place.more || []).forEach(m => { if (T.found.includes(m.requires) && !T.found.includes(m.clue)) fresh.push(m.clue); });
    }
    render();
    if (fresh.length) showFound(fresh, place);
  }

  async function showFound(ids, place) {
    ids.forEach(id => { if (!T.found.includes(id)) T.found.push(id); });
    ids.forEach(id => log(`Aanwijzing: ${T.c.clues[id].title}.`, 'good'));
    SND.reveal();
    const intro = place && place.more ? (place.more.find(m => ids.includes(m.clue)) || {}).text : '';
    await U.modal(`<h2>${ids.length > 1 ? 'Aanwijzingen gevonden' : 'Aanwijzing gevonden'}</h2>${intro ? `<p>${esc(intro)}</p>` : ''}
      <div class="clue-stack">${ids.map(clueHTML).join('')}</div>
      <div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>In het casusboek</button></div>`, { cls: 'paper-dlg' });
    render();
  }

  function clueHTML(id) {
    const k = T.c.clues[id];
    const ex = (k.excludes || []).map(c => `<span class="ex">${esc(E.cardName(c))}</span>`).join('');
    return `<article class="clue clue-${k.kind}"><header><span class="clue-kind">${KIND[k.kind] || ''}</span><h3>${esc(k.title)}</h3></header><p>${esc(k.text)}</p>${ex ? `<p class="clue-ex">Valt af: ${ex}</p>` : ''}</article>`;
  }

  // ---------- verhoren ----------
  async function interview(sid) {
    const person = T.c.people[sid]; const s = suspect(sid);
    while (true) {
      const qs = person.questions.filter(q => !q.requires || T.found.includes(q.requires));
      const html = `<div class="interview" style="--pc:${s.color}"><div class="iv-head">${ART.portrait(sid, s.color)}<div><h2>${esc(s.name)}</h2><p class="hint">${esc(person.intro)}</p></div></div>
        <div class="iv-answers">${person.questions.filter(q => T.asked[q.id]).map(q => `<p class="iv-q">${esc(q.q)}</p><p class="iv-a${q.id === T.lastAsked ? ' type' : ''}" data-text="${esc(q.a)}">“${esc(q.a)}”</p>`).join('')}</div>
        <div class="iv-questions">${qs.filter(q => !T.asked[q.id]).map(q => `<button class="btn ask" data-v="${q.id}">${esc(q.q)}<span class="cost">5 min</span></button>`).join('') || '<p class="hint">Je hebt nu niets meer te vragen. Nieuwe aanwijzingen kunnen nieuwe vragen opleveren.</p>'}</div>
        <div class="modal-actions"><button class="btn" data-v="close">Klaar met verhoren</button></div></div>`;
      const v = await U.modal(html, { cls: 'paper-dlg', cancel: 'close', wire: typewriter });
      if (v === 'close' || !v) break;
      const q = person.questions.find(x => x.id === v);
      T.asked[q.id] = true; T.time += 5; T.lastAsked = q.id;
      log(`${s.short}: ${q.q}`);
      if (q.gives && !T.found.includes(q.gives)) { T.found.push(q.gives); log(`Aanwijzing: ${T.c.clues[q.gives].title}.`, 'good'); U.toast('Nieuwe aanwijzing in je casusboek'); }
      // nieuwe vondst op deze plek mogelijk?
      render();
    }
    render();
    const place = T.c.places[T.at];
    if (place && place.more) { const fresh = place.more.filter(m => T.found.includes(m.requires) && !T.found.includes(m.clue)).map(m => m.clue); if (fresh.length) showFound(fresh, place); }
  }

  // het nieuwste antwoord verschijnt letter voor letter
  function typewriter(body) {
    const el = body.querySelector('.iv-a.type'); if (!el || FX.reduce()) return;
    const full = '“' + el.dataset.text + '”'; let i = 0; el.textContent = ''; el.classList.add('typing');
    const tick = () => { if (!el.isConnected) return; i += 2; el.textContent = full.slice(0, i); if (i < full.length) setTimeout(tick, 18); else el.classList.remove('typing'); };
    tick(); T.lastAsked = null;
  }

  // ---------- oplossen ----------
  async function solve() {
    const c = T.c; const sel = { s: null, w: null, r: null, m: null };
    const opt = (card) => `<button type="button" class="opt ${excluded(card) ? 'cleared' : ''}" data-c="${card}" aria-pressed="false">${U.cardHTML(card)}</button>`;
    const res = await U.modal(`<h2>De zaak oplossen</h2><p>Kies wie het deed, waarmee, waar en waarom. Je hebt één kans.</p>
      <h3>Wie?</h3><div class="opts">${E.CATS.s.map(opt).join('')}</div>
      <h3>Waarmee?</h3><div class="opts">${E.CATS.w.map(opt).join('')}</div>
      <h3>Waar?</h3><div class="opts small">${E.CATS.r.map(opt).join('')}</div>
      <h3>Waarom?</h3><div class="motives">${c.motives.map(m => `<button type="button" class="motive" data-m="${m.id}" aria-pressed="false">${esc(m.text)}</button>`).join('')}</div>
      <div class="modal-actions"><button class="btn" data-v="cancel">Nog even verder zoeken</button><button class="btn danger" data-v="__submit" id="solveGo" disabled>Dit is mijn oplossing</button></div>`, {
      cancel: 'cancel',
      wire: body => {
        const upd = () => { body.querySelector('#solveGo').disabled = !(sel.s && sel.w && sel.r && sel.m); };
        body.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
          const t = b.dataset.c.split(':')[0]; body.querySelectorAll(`.opt[data-c^="${t}:"]`).forEach(x => x.setAttribute('aria-pressed', 'false'));
          b.setAttribute('aria-pressed', 'true'); sel[t] = b.dataset.c; upd();
        }));
        body.querySelectorAll('.motive').forEach(b => b.addEventListener('click', () => {
          body.querySelectorAll('.motive').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); sel.m = b.dataset.m; upd();
        }));
      },
      collect: () => (sel.s && sel.w && sel.r && sel.m) ? sel : null
    });
    if (res === 'cancel') return;
    const sol = c.solution;
    const core = res.s === 's:' + sol.s && res.w === 'w:' + sol.w && res.r === 'r:' + sol.r;
    const motiveOk = res.m === sol.motive;
    const inTime = T.time <= c.goodTime;
    const stars = core ? 1 + (motiveOk ? 1 : 0) + (motiveOk && inTime ? 1 : 0) : 0;
    if (core) { store.set(c.id, stars); SND.win(); FX.buzz('win'); if (window.CD_MEDALS) window.CD_MEDALS.check({ story: c.id, stars }); await FX.fireworks(4); } else { SND.fail(); FX.buzz('lose'); }
    const next = nextChapter(c);
    const solCards = ['s:' + sol.s, 'w:' + sol.w, 'r:' + sol.r];
    const notes = [];
    if (core) {
      notes.push(motiveOk ? 'Je had ook het motief goed.' : 'Het motief klopte niet helemaal.');
      notes.push(inTime ? `Opgelost om ${timeLabel(T.time)}, op tijd.` : `Opgelost om ${timeLabel(T.time)}. Voor ${timeLabel(c.goodTime)} levert een extra ster op.`);
    }
    if (!core) FX.lightning();
    const v = await U.modal(`<div class="ending">${window.CD_SCENES ? window.CD_SCENES.plate(c, core ? 'dawn' : 'night') : ''}<div class="stamp ${core ? 'ok' : 'no'}" aria-hidden="true">${core ? 'Opgelost' : 'Mis'}</div><h2>${core ? 'Zaak opgelost!' : 'Dat klopt niet'}</h2>${core ? starRow(stars) : ''}
      <p>${core ? esc(notes.join(' ')) : 'De dader lacht in zijn of haar vuistje. Zo zat het echt:'}</p>
      <div class="cards-row">${solCards.map(x => U.cardHTML(x, 'reveal')).join('')}</div>
      <p class="solution-line">${esc(c.solved)}</p>
      <div class="modal-actions"><button class="btn" data-v="menu">Andere zaak kiezen</button>${core && next ? `<button class="btn" data-v="again">Opnieuw spelen</button><button class="btn primary" data-v="next" autofocus>Naar hoofdstuk ${next.chapter}</button>` : '<button class="btn primary" data-v="again" autofocus>Zaak opnieuw spelen</button>'}</div></div>`, { cls: 'ending-dlg' });
    if (v === 'again') start(c.id); else if (v === 'next' && next) start(next.id); else backToMenu();
  }

  function backToMenu() {
    S.mode = null; document.body.classList.remove('story-mode');
    $('#tabNotes').textContent = 'Notitieboek';
    $('#game').hidden = true; $('#setup').hidden = false; S.boardSnow && S.boardSnow.stop(); S.heroSnow && (S.heroSnow.resize(), S.heroSnow.start());
    renderCaseList();
  }

  async function hint() {
    const c = T.c; const i = Math.min(T.hintsUsed, c.hints.length - 1);
    T.hintsUsed = Math.max(T.hintsUsed, i + 1); T.time += 10;
    log('Een tip gevraagd (10 minuten).');
    await U.modal(`<h2>Een tip van brigadier MacLeod</h2><p class="quote">“${esc(c.hints[i])}”</p><p class="hint">Tip ${i + 1} van ${c.hints.length}. Een tip kost 10 minuten.</p><button class="btn primary" data-v="ok" autofocus>Bedankt</button>`, { cls: 'paper-dlg' });
    render();
  }

  // ---------- casusboek ----------
  function excluded(card) {
    if (T.crossed[card] != null) return T.crossed[card];
    return T.found.some(id => (T.c.clues[id].excludes || []).includes(card));
  }
  function autoExcluded(card) { return T.found.some(id => (T.c.clues[id].excludes || []).includes(card)); }

  function renderBook() {
    const box = $('#notes');
    const group = (title, list) => `<h3 class="book-h">${title}</h3><div class="book-grid">${list.map(card => {
      const ex = excluded(card); const auto = autoExcluded(card);
      return `<button type="button" class="book-item ${ex ? 'x' : ''}" data-c="${card}" aria-pressed="${ex}" title="${auto ? 'Uitgesloten door een aanwijzing' : 'Tik om zelf door te strepen'}">${esc(E.cardName(card))}</button>`;
    }).join('')}</div>`;
    const clues = T.found.slice().reverse();
    box.innerHTML = `<p class="nb-sum">${T.found.length} aanwijzingen. Tik op een naam om die zelf door te strepen.</p>
      ${group('Wie?', E.CATS.s)}${group('Waarmee?', E.CATS.w)}${group('Waar?', E.CATS.r)}
      <h3 class="book-h">Aanwijzingen</h3><div class="clue-list">${clues.map(clueHTML).join('') || '<p class="hint">Nog niets gevonden.</p>'}</div>`;
    box.querySelectorAll('.book-item').forEach(b => b.addEventListener('click', () => { const c = b.dataset.c; T.crossed[c] = !excluded(c); renderBook(); }));
  }

  // ---------- weergave ----------
  function render() {
    if (!T || S.mode !== 'story') return;
    const c = T.c; S.board.update();
    // kop: de zaak
    $('#turnCard').innerHTML = `${window.CD_SCENES && window.CD_SCENES.ASSETS.portraits.includes('grant') ? `<div class="turn-portrait" aria-hidden="true">${ART.portrait('grant', '#E6ECEF')}</div>` : '<div class="turn-portrait inspector-badge" aria-hidden="true"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27"/><path d="M30 10 l5 12 13 1 -10 8 4 13 -12 -7 -12 7 4 -13 -10 -8 13 -1z"/></svg></div>'}
      <div><h2 class="turn-name">${esc(c.title)}</h2><p class="turn-sub">${c.series ? 'Hoofdstuk ' + c.chapter : 'Zaak ' + c.number}, ${esc(c.level.toLowerCase())}. Slachtoffer: ${esc(c.victim)}</p></div>`;
    $('#turnCard').style.setProperty('--pc', '#E6ECEF');
    $('#clockLabel').textContent = timeLabel(T.time);
    $('#dawnLabel').hidden = false; $('#dawnLabel').textContent = `drie sterren voor ${timeLabel(c.goodTime)}`;
    $('#fogLabel').hidden = true;
    // de plek waar je bent
    const place = c.places[T.at];
    const here = Object.entries(c.people).filter(([, p]) => p.at === T.at);
    const box = $('#actions');
    if (S.busy) { box.innerHTML = '<p class="waiting">Onderweg…</p>'; $('#quickMoves').innerHTML = ''; return; }
    const locked = place && place.requires && !T.found.includes(place.requires);
    box.innerHTML = `<div class="place ${locked ? 'locked' : ''}"><h3>${esc(roomName(T.at))}</h3><p>${esc(locked ? place.locked : place ? place.text : 'Hier is niets bijzonders te zien.')}</p></div>
      ${here.map(([sid]) => { const s = suspect(sid); const open = c.people[sid].questions.filter(q => (!q.requires || T.found.includes(q.requires)) && !T.asked[q.id]).length;
        return `<button class="btn person" data-iv="${sid}" style="--pc:${s.color}"><span class="mini">${ART.portrait(sid, s.color)}</span>Verhoor ${esc(s.short)}${open ? `<span class="badge">${open}</span>` : ''}</button>`; }).join('')}
      <div class="row-btns"><button class="btn ghost" data-act="hint">Tip (10 min)</button><button class="btn primary" data-act="solve">Los de zaak op</button></div>`;
    box.querySelectorAll('[data-iv]').forEach(b => b.addEventListener('click', () => interview(b.dataset.iv)));
    box.querySelector('[data-act=hint]').addEventListener('click', hint);
    box.querySelector('[data-act=solve]').addEventListener('click', solve);
    // reizen
    const dist = steps(T.at);
    const rooms = D.ROOMS.filter(r => r.id !== T.at).map(r => ({ r, cost: travelCost(dist[r.id]), people: Object.values(c.people).filter(p => p.at === r.id).length, seen: T.visited[r.id] }))
      .sort((a, b) => a.cost - b.cost);
    const isLocked = id => { const pl = c.places[id]; return pl && pl.requires && !T.found.includes(pl.requires); };
    $('#quickMoves').innerHTML = '<span>Ga naar:</span>' + rooms.map(x => `<button class="chip ${x.seen ? '' : 'new'} ${isLocked(x.r.id) && x.seen ? 'locked' : ''}" data-go="${x.r.id}">${esc(x.r.name)} <small>${isLocked(x.r.id) && x.seen ? 'op slot' : x.cost + ' min'}</small></button>`).join('');
    $('#quickMoves').querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => travel(b.dataset.go)));
    // kamers op de kaart zijn aanklikbaar
    const reach = {}; rooms.forEach(x => { reach[x.r.id] = 1; });
    S.board.showReach(reach, id => travel(id));
    S.board.svg.querySelectorAll('.tile.reachable').forEach(t => t.classList.remove('reachable'));
    // aanwijzingen onderin
    $('#handLabel').textContent = 'Aanwijzingen';
    $('#hand').innerHTML = T.found.length ? T.found.slice().reverse().map(id => `<button class="mini-clue clue-${T.c.clues[id].kind}" data-clue="${id}">${esc(T.c.clues[id].title)}</button>`).join('') : '<p class="hint">Nog niets gevonden.</p>';
    $('#hand').querySelectorAll('[data-clue]').forEach(b => b.addEventListener('click', () => U.modal(`<div class="clue-stack">${clueHTML(b.dataset.clue)}</div><div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>Sluiten</button></div>`, { cls: 'paper-dlg', cancel: 'ok' })));
    renderBook();
  }

  window.CD_STORY = { renderCaseList, start };
  renderCaseList();
})();
