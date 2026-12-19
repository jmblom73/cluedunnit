// ClueDunnit – Oefenpotje met uitleg: inspecteur Grant leidt je door je eerste beurten.
(function (root) {
  'use strict';
  const $ = s => document.querySelector(s);
  let st = null; // { step, el, obs, g }

  const STEPS = {
    hand: { target: '.hand-bar', text: 'Welkom! Ik ben inspecteur Grant. Dit zijn jouw kaarten. Wat jij in je hand hebt, zit dus <b>niet</b> in de envelop.', next: 'notes' },
    notes: { target: '#notes', text: 'Dit is je notitieboek. Je eigen kaarten zijn al weggestreept. De rest moet je uitzoeken door vragen te stellen.', next: 'waitTurn' },
    waitTurn: { target: null, text: 'Even wachten tot jij aan de beurt bent…', wait: true },
    roll: { target: '#actions [data-act=roll]', text: 'Jij bent aan de beurt. Gooi de dobbelstenen.', wait: true },
    move: { target: '#board', text: 'Tik op een plek die oplicht. Probeer een <b>kamer</b> te halen, want alleen in een kamer mag je een vermoeden doen. Onder de knoppen staan ook snelkeuzes.', wait: true },
    noRoom: { target: '#actions [data-act=end]', text: 'Je hebt nog geen kamer gehaald. Geen probleem: beëindig je beurt. Volgende keer loop je verder.', wait: true },
    suggest: { target: '#actions [data-act=suggest]', text: 'Je staat in een kamer. Doe een vermoeden: kies wie het deed en waarmee. De kamer is die waar je nu staat.', wait: true },
    result: { target: '#notes', text: 'Kijk in je notitieboek: wat je net te zien kreeg, is weggestreept. Kreeg je niets te zien? Dan heeft niemand die kaarten, en zitten ze misschien in de envelop.', next: 'log' },
    log: { target: '#tabLog', text: 'Onder <b>Verslag</b> lees je wat de anderen vragen en wie er een kaart liet zien. Daar kun je ook veel van leren.', next: 'accuse' },
    accuse: { target: '#actions [data-act=accuse]', text: 'Zo speel je verder. Blijft er per rij nog één kaart over? Druk dan op <b>Beschuldigen</b>. Goed, dan win je. Fout, dan kun je niet meer winnen. Na afloop zie je bij <b>Terugblik</b> wanneer je het al had kunnen weten. Succes!', next: 'done', last: true }
  };

  function coach() {
    let c = $('#coach');
    if (!c) {
      c = document.createElement('div'); c.id = 'coach'; c.className = 'coach'; c.setAttribute('role', 'status'); c.setAttribute('aria-live', 'polite');
      document.body.appendChild(c);
    }
    return c;
  }
  function focusOn(sel) {
    document.querySelectorAll('.tut-focus').forEach(e => e.classList.remove('tut-focus'));
    const el = sel && $(sel); if (el) { el.classList.add('tut-focus'); if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  function show(step) {
    if (!st) return;
    st.step = step; const s = STEPS[step];
    if (step === 'done') return stop();
    const face = root.CD_ART ? root.CD_ART.portrait('grant', '#E6ECEF') : '';
    const c = coach();
    c.innerHTML = `<span class="coach-face" aria-hidden="true">${face}</span>
      <div class="coach-body"><p>${s.text}</p>
        <div class="coach-btns"><button type="button" class="btn ghost small" data-c="stop">Uitleg stoppen</button>${s.wait ? '' : `<button type="button" class="btn primary small" data-c="next">${s.last ? 'Klaar' : 'Verder'}</button>`}</div></div>`;
    c.querySelector('[data-c=stop]').onclick = stop;
    const nb = c.querySelector('[data-c=next]'); if (nb) { nb.onclick = () => show(s.next); nb.focus(); }
    c.hidden = false;
    focusOn(s.target);
    check();
  }
  // kijkt na elke wijziging of de wachtende stap verder kan
  function check() {
    if (!st) return;
    const S = root.CD_UIX.S, g = S.game;
    if (!g || g !== st.g || g.over || $('#game').hidden) return stop();
    const mine = g.current && g.current.human && !S.busy;
    const has = sel => !!$('#actions ' + sel);
    if (st.step === 'waitTurn' && mine && g.ts.phase === 'start' && has('[data-act=roll]')) {
      if (g.canSuggest() && has('[data-act=suggest]')) show('suggest'); else show('roll');
    } else if (st.step === 'roll' || st.step === 'suggest' || st.step === 'noRoom') {
      focusOn(STEPS[st.step].target); // knoppen worden opnieuw getekend
    }
  }
  function onEvent(e) {
    if (!st) return;
    const g = st.g; const who = e.player != null ? e.player : e.by; const human = who != null && g.players[who] && g.players[who].human;
    if (e.type === 'roll' && human && st.step === 'roll') show('move');
    else if (e.type === 'move' && human && st.step === 'move') setTimeout(() => show(g.ts.enteredRoom ? 'suggest' : 'noRoom'), 400);
    else if (e.type === 'suggestResult' && human && st.step === 'suggest') { st.after = true; }
    else if (e.type === 'turn' && st.step === 'noRoom') show('waitTurn');
    else if (e.type === 'gameOver') stop();
  }

  function start() {
    stop();
    const UIX = root.CD_UIX, D = root.CD_DATA;
    const others = D.SUSPECTS.map(s => s.id).filter(id => id !== 'isla').sort(() => Math.random() - .5).slice(0, 2);
    const setup = { players: [{ suspect: 'isla', human: true }, ...others.map(id => ({ suspect: id, human: false, level: 'makkelijk' }))],
      options: { coop: false, night: false, clock: false, fog: false, passages: false, carriage: false } };
    UIX.S.lastSetup = setup;
    UIX.newGame(setup);
    st = { step: null, g: UIX.S.game, after: false };
    st.g.on(onEvent);
    // het resultaat van een vermoeden staat even in beeld; wacht tot dat weg is
    const tick = () => {
      if (!st) return;
      if (st.after && !root.CD_UIX.S.busy && !$('#modal').open) { st.after = false; show('result'); return; }
      check();
    };
    st.obs = new MutationObserver(tick);
    st.timer = setInterval(tick, 500);
    st.obs.observe($('#actions'), { childList: true, subtree: true });
    st.obs.observe($('#game'), { attributes: true, attributeFilter: ['hidden'] });
    // een tip in het venster waarin jij een kaart moet laten zien
    st.mobs = new MutationObserver(() => {
      if (!st) return;
      const body = $('#modalBody');
      if (body && /vermoedt iets/.test(body.textContent) && !body.querySelector('.coach-inline')) {
        const tip = document.createElement('p'); tip.className = 'coach-inline';
        tip.innerHTML = '<b>Tip van inspecteur Grant:</b> iemand noemt een kaart die jij hebt. Je moet er één laten zien, maar alleen die speler ziet welke. Heb je er meer? Laat dan liefst een kaart zien die je al eerder liet zien.';
        const h = body.querySelector('h2'); if (h) h.after(tip);
      }
      if (body && st.after && !body.querySelector('.pk-slots') && !body.querySelector('.coach-inline') && body.querySelector('h2')) {
        const tip = document.createElement('p'); tip.className = 'coach-inline';
        tip.innerHTML = '<b>Tip van inspecteur Grant:</b> alleen jij ziet deze kaart. Wie niets had, heeft geen van de drie: ook dat is een aanwijzing.';
        body.querySelector('h2').after(tip);
      }
      if (body && st.step === 'suggest' && body.querySelector('.pk-slots') && !body.querySelector('.coach-inline')) {
        const tip = document.createElement('p'); tip.className = 'coach-inline';
        tip.innerHTML = '<b>Tip van inspecteur Grant:</b> kies eerst <b>wie</b>, dan <b>waarmee</b>. Neem kaarten die nog niet zijn doorgestreept: daar leer je het meest van.';
        const h = body.querySelector('h2'); if (h) h.after(tip);
      }
    });
    st.mobs.observe($('#modalBody'), { childList: true });
    setTimeout(() => show('hand'), 900);
  }
  function stop() {
    if (!st) return;
    if (st.obs) st.obs.disconnect();
    if (st.mobs) st.mobs.disconnect();
    clearInterval(st.timer);
    st = null;
    focusOn(null);
    const c = $('#coach'); if (c) c.hidden = true;
  }

  root.CD_TUTORIAL = { start, stop, active: () => !!st, step: () => st && st.step };
})(typeof window !== 'undefined' ? window : globalThis);
