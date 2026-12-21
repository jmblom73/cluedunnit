// ClueDunnit – spelmotor. Bevat geen schermcode, zodat hij ook in tests draait.
(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.CD_DATA;

  const cardId = (t, id) => t + ':' + id;
  const ALL_CARDS = [
    ...D.SUSPECTS.map(s => cardId('s', s.id)),
    ...D.WEAPONS.map(w => cardId('w', w.id)),
    ...D.ROOMS.map(r => cardId('r', r.id))
  ];
  const CATS = { s: D.SUSPECTS.map(s => 's:' + s.id), w: D.WEAPONS.map(w => 'w:' + w.id), r: D.ROOMS.map(r => 'r:' + r.id) };

  function cardName(c) {
    const [t, id] = c.split(':');
    if (t === 's') return D.SUSPECTS.find(x => x.id === id).short;
    if (t === 'w') return D.WEAPONS.find(x => x.id === id).name;
    return D.ROOMS.find(x => x.id === id).name;
  }

  function shuffle(a, rnd) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function mulberry(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  const START_MIN = 20 * 60;   // 20:00
  const END_MIN = 30 * 60;     // 06:00 de volgende ochtend
  const ROUND_MIN = 30;
  const ESCAPE_MIN = 24 * 60;  // Daderspel: vanaf middernacht ligt de roeiboot klaar
  const ESCAPE_ROOM = 'botenhuis';

  // Verrassingen van het uur (extra regel). Elk effect duurt tot de klok weer slaat.
  const EVENTS = [
    { id: 'spook', title: 'Het spook van de laird', text: 'Een koude bries door de gangen. Iedereen hoort een fluistering: elke speurder krijgt een gerucht.' },
    { id: 'stroom', title: 'Alle kaarsen waaien uit', text: 'Het is aardedonker. Tot de klok weer slaat vindt niemand de geheime gangen terug.', needs: 'passages' },
    { id: 'storm', title: 'Sneeuwstorm', text: 'De paarden willen niet meer. Het rijtuig rijdt niet tot de klok weer slaat, en iedereen gooit één minder.', needs: 'carriage' },
    { id: 'vuurwerk', title: 'Vuurwerk boven het loch', text: 'Iedereen rent naar buiten om te kijken. Tot de klok weer slaat gooit iedereen twee ogen meer.' },
    { id: 'doedelzak', title: 'De doedelzak roept', text: 'De doedelzakspeler speelt in de Grote Hal. Wie onderweg is, loopt erheen.' },
    { id: 'klok', title: 'De klok loopt achter', text: 'De koster zette de torenklok een half uur terug. Er is een halfuur extra tot de dageraad.' },
    { id: 'lantaarn', title: 'Lantaarns op het landgoed', text: 'De tuinman steekt de lantaarns aan. De mist trekt meteen op.', needs: 'fog' }
  ];

  class Game {
    constructor(opts) {
      this.rnd = opts.seed != null ? mulberry(opts.seed) : Math.random;
      // aparte toevalsreeks voor de computerspelers: bij online spelen kiest alleen de host voor hen,
      // en dan moet de reeks van het spel zelf op elk apparaat gelijk blijven
      this.aiRnd = opts.seed != null ? mulberry(opts.seed ^ 0x5BD1E995) : Math.random;
      this.opts = Object.assign({ clock: true, fog: true, passages: true, carriage: true, night: true, coop: false, events: false, culprit: null, lies: 3 }, opts.options || {});
      this.board = D.buildBoard();
      this.listeners = [];
      this.log = [];
      // spelers in tafelvolgorde (volgorde van de verdachtenlijst)
      const chosen = opts.players.slice().sort((a, b) => D.SUSPECTS.findIndex(s => s.id === a.suspect) - D.SUSPECTS.findIndex(s => s.id === b.suspect));
      this.players = chosen.map((p, i) => ({
        idx: i, suspect: p.suspect, human: !!p.human, level: p.level || 'normaal',
        name: D.SUSPECTS.find(s => s.id === p.suspect).short,
        hand: [], out: false, seen: {}, rumors: [], passages: {}
      }));
      // posities van alle zes verdachten en alle wapens
      this.pos = {}; D.SUSPECTS.forEach(s => { this.pos[s.id] = 'hal'; });
      this.weaponPos = {}; D.WEAPONS.forEach(w => { this.weaponPos[w.id] = w.start; });
      // oplossing
      const pick = arr => arr[Math.floor(this.rnd() * arr.length)];
      // Daderspel: één mens speelt de dader en weet dus wat er in de envelop zit
      this.solution = { s: this.opts.culprit ? 's:' + this.opts.culprit : pick(CATS.s), w: pick(CATS.w), r: pick(CATS.r) };
      this.culpritIdx = this.opts.culprit ? this.players.findIndex(p => p.suspect === this.opts.culprit) : -1;
      this.liesLeft = this.opts.culprit ? this.opts.lies : 0;
      this.lies = [];   // geheim logboek van de dader (alleen voor het eindscherm)
      this.ev = null;   // de verrassing van dit uur
      const rest = shuffle(ALL_CARDS.filter(c => c !== this.solution.s && c !== this.solution.w && c !== this.solution.r), this.rnd);
      rest.forEach((c, i) => this.players[i % this.players.length].hand.push(c));
      this.round = 1; this.time = START_MIN; this.fog = false;
      this.turn = 0; this.over = false; this.winner = null; this.endReason = null;
      this.resetTurnState();
    }

    on(fn) { this.listeners.push(fn); }
    emit(type, data) { const e = Object.assign({ type, at: this.time, round: this.round }, data || {}); this.log.push(e); this.listeners.forEach(fn => fn(e)); }

    get current() { return this.players[this.turn]; }
    posOf(p) { return this.pos[p.suspect]; }
    roomAt(nodeId) { return this.board.nodes[nodeId] && this.board.nodes[nodeId].type === 'room' ? nodeId : null; }

    resetTurnState() {
      const p = this.current;
      this.ts = { phase: 'start', rolled: null, moved: false, enteredRoom: false, suggested: false,
        movedIn: !!(p && p.movedIn) };
      if (p) p.movedIn = false;
    }

    timeLabel(min) { const m = (min == null ? this.time : min) % (24 * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }

    // --- bewegen ---
    rollValue() {
      const d1 = 1 + Math.floor(this.rnd() * 6), d2 = 1 + Math.floor(this.rnd() * 6);
      let total = d1 + d2, fogged = false, bonus = 0;
      const here = this.board.nodes[this.posOf(this.current)];
      if (this.fog && here.area === 'landgoed' && here.id !== 'tuin') { total = Math.max(1, total - 2); fogged = true; }
      if (this.evOn('vuurwerk')) bonus = 2;
      if (this.evOn('storm')) bonus = -1;
      total = Math.max(1, total + bonus);
      return { d1, d2, total, fogged, bonus };
    }

    roll() {
      if (this.ts.phase !== 'start') throw new Error('Je hebt al bewogen.');
      const r = this.rollValue();
      this.ts.rolled = r; this.ts.phase = 'move';
      this.ts.reach = this.reachable(this.posOf(this.current), r.total);
      this.emit('roll', { player: this.turn, ...r });
      return r;
    }

    // Alle plekken binnen 'steps' stappen. Kamers zijn eindpunten: je loopt er niet doorheen.
    reachable(from, steps) {
      const dist = { [from]: 0 }; const q = [from]; const res = {};
      while (q.length) {
        const n = q.shift(); const d = dist[n];
        if (d >= steps) continue;
        if (n !== from && this.board.nodes[n].type === 'room') continue;
        for (const m of this.board.adj[n]) {
          if (dist[m] != null) continue;
          dist[m] = d + 1; res[m] = d + 1; q.push(m);
        }
      }
      delete res[from];
      return res;
    }

    distances(from) { // stappen van 'from' naar elke plek, door kamers heen mag hier niet
      const dist = { [from]: 0 }; const q = [from];
      while (q.length) { const n = q.shift(); for (const m of this.board.adj[n]) { if (dist[m] != null) continue; dist[m] = dist[n] + 1; if (this.board.nodes[m].type !== 'room') q.push(m); else q.push(m); } }
      return dist;
    }

    moveTo(nodeId) {
      if (this.ts.phase !== 'move' || !this.ts.reach || this.ts.reach[nodeId] == null) throw new Error('Daar kun je niet heen.');
      this.placeAt(nodeId, 'walk');
    }

    placeAt(nodeId, how) {
      const p = this.current; const from = this.posOf(p);
      this.pos[p.suspect] = nodeId;
      this.ts.moved = true; this.ts.phase = 'moved';
      this.ts.enteredRoom = !!this.roomAt(nodeId);
      this.emit('move', { player: this.turn, from, to: nodeId, how });
      if (this.ts.enteredRoom) this.discover(p, nodeId);
    }

    discover(p, room) {
      if (!this.opts.passages) return;
      for (const pair of D.PASSAGES) {
        if (pair.includes(room)) {
          const key = pair.join('-');
          if (!p.passages[key]) { p.passages[key] = true; this.emit('discover', { player: p.idx, room, to: pair[0] === room ? pair[1] : pair[0] }); }
        }
      }
    }

    passageFrom(p) {
      if (!this.opts.passages || this.evOn('stroom')) return null;
      const here = this.posOf(p);
      for (const pair of D.PASSAGES) {
        if (pair.includes(here) && p.passages[pair.join('-')]) return pair[0] === here ? pair[1] : pair[0];
      }
      return null;
    }
    carriageFrom(p) {
      if (!this.opts.carriage || this.evOn('storm')) return null;
      const here = this.posOf(p); const [a, b] = D.CARRIAGE;
      return here === a ? b : here === b ? a : null;
    }
    usePassage() { if (this.ts.phase !== 'start') throw new Error('Nu niet.'); const t = this.passageFrom(this.current); if (!t) throw new Error('Geen gang.'); this.placeAt(t, 'passage'); }
    useCarriage() { if (this.ts.phase !== 'start') throw new Error('Nu niet.'); const t = this.carriageFrom(this.current); if (!t) throw new Error('Geen rijtuig.'); this.placeAt(t, 'carriage'); }

    // --- vermoeden ---
    canSuggest() {
      const room = this.roomAt(this.posOf(this.current));
      return !!room && !this.ts.suggested && !this.current.out && (this.ts.enteredRoom || (this.ts.movedIn && this.ts.phase === 'start'));
    }

    // Geeft terug wie weerlegt; de kaart wordt daarna met show() gekozen.
    suggest(suspectCard, weaponCard) {
      if (!this.canSuggest()) throw new Error('Je kunt hier nu geen vermoeden doen.');
      const p = this.current; const room = this.roomAt(this.posOf(p));
      const roomCard = 'r:' + room;
      const sId = suspectCard.split(':')[1], wId = weaponCard.split(':')[1];
      // verdachte en wapen naar deze kamer
      if (this.pos[sId] !== room) {
        this.pos[sId] = room;
        const moved = this.players.find(q => q.suspect === sId);
        if (moved && moved !== p) moved.movedIn = true;
      }
      this.weaponPos[wId] = room;
      this.ts.suggested = true; this.ts.phase = 'suggested';
      const cards = [suspectCard, weaponCard, roomCard];
      const pd = { by: p.idx, cards, passes: [], refuter: null, matches: [] };
      this.findRefuter(pd, 1);
      this.pending = pd;
      this.emit('suggest', { player: p.idx, suspect: suspectCard, weapon: weaponCard, room: roomCard });
      if (pd.refuter == null) this.finishSuggestion(null);
      return pd;
    }

    findRefuter(pd, fromK) {
      pd.refuter = null; pd.matches = [];
      for (let k = fromK; k < this.players.length; k++) {
        const q = this.players[(pd.by + k) % this.players.length];
        const m = q.hand.filter(c => pd.cards.includes(c));
        if (m.length) { pd.refuter = q.idx; pd.matches = m; pd.k = k; return; }
        pd.passes.push(q.idx);
      }
    }

    // --- Daderspel: liegen ---
    isCulprit(idx) { return this.culpritIdx >= 0 && idx === this.culpritIdx; }
    // De dader zegt 'ik heb niets', terwijl hij wel een kaart heeft. Dan zoekt het vermoeden verder.
    deny() {
      const pd = this.pending;
      if (!pd || !this.isCulprit(pd.refuter)) throw new Error('Alleen de dader kan liegen.');
      if (this.liesLeft <= 0) throw new Error('Je hebt geen leugens meer.');
      this.liesLeft--;
      this.lies.push({ kind: 'deny', at: this.time, round: this.round, to: pd.by, cards: pd.matches.slice() });
      pd.passes.push(pd.refuter); pd.lied = pd.refuter;
      this.findRefuter(pd, pd.k + 1);
      if (pd.refuter == null) this.finishSuggestion(null);
      return pd;
    }
    // De dader fluistert een speurder een vals gerucht in: 'die kaart heeft die speler'.
    whisper(to, card, holder) {
      const p = this.current;
      if (!this.isCulprit(p.idx) || this.over) throw new Error('Alleen de dader kan fluisteren.');
      if (this.liesLeft <= 0) throw new Error('Je hebt geen leugens meer.');
      if (this.ts.whispered) throw new Error('Eén keer fluisteren per beurt.');
      if (to === p.idx || holder === to || this.players[to].out || !this.players[holder]) throw new Error('Dat kan niet.');
      this.liesLeft--; this.ts.whispered = true;
      const truth = this.players[holder].hand.includes(card);
      this.lies.push({ kind: 'whisper', at: this.time, round: this.round, to, card, holder, truth });
      this.emit('whisper', { from: p.idx, to, card, holder });
    }
    canEscape() {
      const p = this.current;
      return this.isCulprit(p.idx) && !this.over && this.posOf(p) === ESCAPE_ROOM && this.time >= ESCAPE_MIN && (this.ts.phase === 'start' || this.ts.enteredRoom);
    }
    escape() {
      if (!this.canEscape()) throw new Error('De boot ligt hier niet klaar.');
      this.over = true; this.winner = this.culpritIdx; this.endReason = 'escaped';
      this.emit('escape', { player: this.culpritIdx });
      this.emit('gameOver', { winner: this.winner, reason: this.endReason, solution: this.solution });
    }

    show(card) {
      const pd = this.pending; if (!pd || pd.refuter == null) throw new Error('Er hoeft niets getoond te worden.');
      if (!pd.matches.includes(card)) throw new Error('Die kaart past niet.');
      this.finishSuggestion(card);
    }

    finishSuggestion(card) {
      const pd = this.pending; this.pending = null;
      const by = this.players[pd.by];
      if (card) {
        by.seen[card] = pd.refuter;
        const ref = this.players[pd.refuter];
        ref.shownTo = ref.shownTo || {}; (ref.shownTo[pd.by] = ref.shownTo[pd.by] || []).push(card);
      }
      this.emit('suggestResult', { by: pd.by, cards: pd.cards, passes: pd.passes, refuter: pd.refuter, card });
      this.lastSuggestion = { by: pd.by, cards: pd.cards, passes: pd.passes, refuter: pd.refuter, card };
    }

    // --- beschuldigen ---
    accuse(s, w, r) {
      const p = this.current;
      const ok = s === this.solution.s && w === this.solution.w && r === this.solution.r;
      this.emit('accuse', { player: p.idx, s, w, r, ok });
      if (ok) {
        this.over = true; this.winner = p.idx; this.endReason = 'solved';
        if (this.opts.coop && p.human) this.winner = 'team';
      } else {
        if (this.opts.coop && p.human) this.players.forEach(q => { if (q.human) q.out = true; }); else p.out = true;
        const active = this.players.filter(q => !q.out);
        if (this.culpritIdx >= 0) {
          // Daderspel: als alle speurders af zijn, is de dader vrij
          if (!active.some(q => q.idx !== this.culpritIdx)) { this.over = true; this.winner = this.culpritIdx; this.endReason = 'detectivesOut'; }
        } else if (!this.players.some(q => q.human && !q.out) && this.players.some(q => q.human)) {
          // alle mensen zijn af: computerspelers spelen niet alleen verder
          this.over = true; this.endReason = 'humansOut';
        } else if (active.length === 0) { this.over = true; this.endReason = 'allOut'; }
        else if (active.length === 1 && !active[0].human) { this.over = true; this.winner = active[0].idx; this.endReason = 'lastStanding'; }
      }
      if (this.over) this.emit('gameOver', { winner: this.winner, reason: this.endReason, solution: this.solution });
      return ok;
    }

    // --- beurt afronden ---
    endTurn() {
      if (this.over) return;
      if (this.pending) throw new Error('Er moet nog een kaart getoond worden.');
      const n = this.players.length; let next = this.turn; let wrapped = false;
      for (let k = 1; k <= n; k++) {
        next = (this.turn + k) % n;
        if (next <= this.turn) wrapped = true;
        if (!this.players[next].out) break;
      }
      this.turn = next;
      if (wrapped) this.newRound();
      if (this.over) return;
      this.resetTurnState();
      this.emit('turn', { player: this.turn });
    }

    newRound() {
      this.round++;
      if (!this.opts.night && !this.opts.clock) return;
      const before = this.time; this.time += ROUND_MIN;
      const hourStruck = Math.floor(this.time / 60) !== Math.floor(before / 60);
      if (this.opts.night && this.time >= END_MIN) {
        this.over = true; this.endReason = 'dawn';
        if (this.culpritIdx >= 0) this.winner = this.culpritIdx;
        this.emit('gameOver', { winner: this.winner, reason: 'dawn', solution: this.solution });
        return;
      }
      if (hourStruck) {
        this.emit('clock', { time: this.time, hour: Math.floor(this.time / 60) % 24 });
        if (this.opts.fog) { const was = this.fog; this.fog = this.rnd() < 0.45; if (was !== this.fog) this.emit('fog', { on: this.fog }); }
        if (this.opts.clock) this.giveRumor();
        if (this.opts.events) this.drawEvent();
        else this.ev = null;
      }
    }

    // --- verrassingen van het uur ---
    drawEvent() {
      const pool = EVENTS.filter(e => (!e.needs || this.opts[e.needs]) && (!this.ev || e.id !== this.ev.id)
        && !(e.id === 'klok' && (!this.opts.night || this.clockBack)) && !(e.id === 'lantaarn' && !this.fog));
      const ev = pool[Math.floor(this.rnd() * pool.length)];
      this.ev = ev;
      const moved = [];
      if (ev.id === 'spook') this.players.filter(q => !q.out && !this.isCulprit(q.idx)).forEach(q => this.giveRumorTo(q));
      if (ev.id === 'doedelzak') {
        D.SUSPECTS.forEach(s => { const n = this.board.nodes[this.pos[s.id]]; if (n && n.type !== 'room') { moved.push({ s: s.id, from: this.pos[s.id] }); this.pos[s.id] = 'hal'; } });
      }
      if (ev.id === 'klok') { this.time -= ROUND_MIN; this.clockBack = true; }
      if (ev.id === 'lantaarn' && this.fog) { this.fog = false; this.emit('fog', { on: false }); }
      this.emit('event', { id: ev.id, title: ev.title, text: ev.text, moved });
    }
    evOn(id) { return !!(this.ev && this.ev.id === id); }

    knownCount(p) {
      if (p.brainKnown) return p.brainKnown();
      return new Set([...p.hand, ...Object.keys(p.seen), ...p.rumors]).size;
    }

    giveRumor() {
      const active = this.players.filter(q => !q.out && !this.isCulprit(q.idx));
      if (!active.length) return;
      let min = Infinity; let pool = [];
      active.forEach(q => { const k = this.knownCount(q); if (k < min) { min = k; pool = [q]; } else if (k === min) pool.push(q); });
      this.giveRumorTo(pool[Math.floor(this.rnd() * pool.length)]);
    }
    giveRumorTo(q) {
      const known = new Set([...q.hand, ...Object.keys(q.seen), ...q.rumors]);
      const options = this.players.filter(o => o !== q).flatMap(o => o.hand).filter(c => !known.has(c));
      if (!options.length) return;
      const card = options[Math.floor(this.rnd() * options.length)];
      q.rumors.push(card);
      const holder = this.players.find(o => o.hand.includes(card)).idx;
      this.emit('rumor', { to: q.idx, card, holder });
    }
  }

  const api = { Game, ALL_CARDS, CATS, cardName, shuffle, mulberry, EVENTS, ESCAPE_MIN, ESCAPE_ROOM };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CD_ENGINE = api;
})(typeof window !== 'undefined' ? window : globalThis);
