// ClueDunnit – computerspelers. Niveaus: makkelijk, normaal, sluw.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;
  const D = isNode ? require('./data.js') : root.CD_DATA;
  const E = isNode ? require('./engine.js') : root.CD_ENGINE;

  class Brain {
    constructor(game, idx) {
      this.g = game; this.idx = idx; this.me = game.players[idx];
      this.level = this.me.level; this.style = D.SUSPECTS.find(s => s.id === this.me.suspect).style;
      this.n = game.players.length;
      this.sizes = game.players.map(p => p.hand.length);
      // Daderspel: één speler is de dader en mag liegen. Wie een tegenspraak vindt, weet wie dat is.
      this.liar = null; this.exposed = false; this.onExpose = null;
      this.reset();
      this.me.brainKnown = () => this.knownCount();
    }

    reset() {
      this.k = {};          // k[card][owner] = 1 | 0, owner = spelerindex of 'E' (envelop)
      this.cons = [];       // { p, cards } – speler p heeft minstens één van deze kaarten
      E.ALL_CARDS.forEach(c => { this.k[c] = {}; });
      this.me.hand.forEach(c => this.setYes(c, this.idx));
      E.ALL_CARDS.forEach(c => { if (!this.me.hand.includes(c)) this.k[c][this.idx] = 0; });
      if (this.exposed) this.setYes('s:' + this.g.players[this.liar].suspect, 'E');
      this.deduce();
    }

    // kan deze speurder een leugen doorzien? (makkelijke computerspelers letten niet zo op)
    get wary() { return this.g.culpritIdx >= 0 && this.idx !== this.g.culpritIdx && this.level !== 'makkelijk'; }
    clash(c, o) { const yes = this.owners().find(x => this.k[c][x] === 1); return this.k[c][o] === 0 || (yes != null && yes !== o); }
    expose(why) {
      if (this.exposed || this.replaying) return;
      this.exposed = true; this.liar = this.g.culpritIdx; this.exposedWhy = why;
      // alles opnieuw doordenken, maar nu zonder wat de leugenaar zei of naliet
      this.replaying = true; this.reset();
      this.g.log.forEach(e => this.observe(e));
      this.replaying = false; this.deduce();
      if (this.onExpose) this.onExpose(this, why);
    }

    owners() { return [...Array(this.n).keys(), 'E']; }
    setYes(c, o) { this.owners().forEach(x => { this.k[c][x] = x === o ? 1 : 0; }); }
    setNo(c, o) { if (this.k[c][o] === 1) return; this.k[c][o] = 0; }

    observe(e) {
      if (e.type === 'suggestResult') {
        if (e.by === this.idx && e.card) {
          if (this.wary && this.clash(e.card, e.refuter)) return this.expose({ kind: 'show', card: e.card, p: e.refuter });
          this.setYes(e.card, e.refuter);
        }
        if (this.level !== 'makkelijk') {
          const passes = this.exposed ? e.passes.filter(p => p !== this.liar) : e.passes;
          if (this.wary) for (const p of passes) for (const c of e.cards) if (p !== this.idx && this.k[c][p] === 1) return this.expose({ kind: 'pass', card: c, p });
          passes.forEach(p => { if (p !== this.idx) e.cards.forEach(c => this.setNo(c, p)); });
          if (e.refuter != null && e.by !== this.idx && e.refuter !== this.idx && this.level === 'sluw') this.cons.push({ p: e.refuter, cards: e.cards.slice() });
        }
        this.deduce();
      } else if (e.type === 'rumor' && e.to === this.idx) {
        if (this.wary && this.clash(e.card, e.holder)) return this.expose({ kind: 'rumor', card: e.card, p: e.holder });
        this.setYes(e.card, e.holder); this.deduce();
      } else if (e.type === 'whisper' && e.to === this.idx) {
        if (this.exposed) return; // die leugenaar geloven we niet meer
        if (this.wary && this.clash(e.card, e.holder)) return this.expose({ kind: 'whisper', card: e.card, p: e.holder });
        if (!this.me.hand.includes(e.card)) { this.setYes(e.card, e.holder); this.deduce(); }
      } else if (e.type === 'accuse' && !e.ok && this.level === 'sluw') {
        this.failed = this.failed || []; this.failed.push([e.s, e.w, e.r]);
      }
    }

    deduce() {
      const P = [...Array(this.n).keys()];
      let changed = true, guard = 0;
      while (changed && guard++ < 50) {
        changed = false;
        const set = (c, o, v) => { if (this.k[c][o] !== v) { if (v === 1) this.setYes(c, o); else this.k[c][o] = v; changed = true; } };
        for (const c of E.ALL_CARDS) {
          const yes = this.owners().find(o => this.k[c][o] === 1);
          if (yes != null) { this.owners().forEach(o => { if (o !== yes && this.k[c][o] !== 0) { this.k[c][o] = 0; changed = true; } }); continue; }
          if (this.level !== 'makkelijk' && P.every(p => this.k[c][p] === 0)) set(c, 'E', 1);
        }
        for (const cat of Object.values(E.CATS)) {
          const inE = cat.find(c => this.k[c].E === 1);
          if (inE) { cat.forEach(c => { if (c !== inE && this.k[c].E !== 0) { this.k[c].E = 0; changed = true; } }); continue; }
          const open = cat.filter(c => this.k[c].E !== 0);
          if (open.length === 1 && this.level !== 'makkelijk') set(open[0], 'E', 1);
        }
        if (this.level === 'sluw') {
          for (const p of P) {
            const yes = E.ALL_CARDS.filter(c => this.k[c][p] === 1).length;
            const maybe = E.ALL_CARDS.filter(c => this.k[c][p] == null);
            if (yes === this.sizes[p] && maybe.length) { maybe.forEach(c => { this.k[c][p] = 0; }); changed = true; }
            else if (maybe.length && yes + maybe.length === this.sizes[p]) { maybe.forEach(c => this.setYes(c, p)); changed = true; }
          }
          this.cons = this.cons.filter(con => {
            if (con.cards.some(c => this.k[c][con.p] === 1)) return false;
            const left = con.cards.filter(c => this.k[c][con.p] !== 0);
            if (left.length === 1) { this.setYes(left[0], con.p); changed = true; return false; }
            return true;
          });
        }
      }
    }

    knownCount() { return E.ALL_CARDS.filter(c => this.owners().some(o => o !== 'E' && this.k[c][o] === 1)).length; }

    candidates(cat) {
      const list = E.CATS[cat];
      const inE = list.find(c => this.k[c].E === 1);
      if (inE) return [inE];
      return list.filter(c => this.k[c].E !== 0 && !this.owners().some(o => o !== 'E' && this.k[c][o] === 1));
    }

    solved() {
      const s = this.candidates('s'), w = this.candidates('w'), r = this.candidates('r');
      if (s.length === 1 && w.length === 1 && r.length === 1) return [s[0], w[0], r[0]];
      // De kapitein waagt een gok als er nog maar twee mogelijkheden over zijn
      if (this.style === 'gewaagd' && this.level !== 'sluw' && s.length * w.length * r.length === 2 && this.g.aiRnd() < 0.35) {
        return [this.pick(s), this.pick(w), this.pick(r)];
      }
      return null;
    }

    pick(a) { return a[Math.floor(this.g.aiRnd() * a.length)]; }

    // --- de beurt ---
    // Geeft een lijst acties terug die de besturing één voor één uitvoert.
    planStart() {
      const sol = this.solved();
      if (sol) return { type: 'accuse', cards: sol };
      const g = this.g; const here = g.posOf(this.me);
      const target = this.targetRoom();
      if (g.canSuggest() && this.roomIsUseful(here)) return { type: 'stay' };
      const dist = g.distances(target);
      const pas = g.passageFrom(this.me); const car = g.carriageFrom(this.me);
      const cur = dist[here] ?? 99;
      const best = [pas, car].filter(Boolean).map(t => ({ t, d: t === target ? 0 : (dist[t] ?? 99) })).sort((a, b) => a.d - b.d)[0];
      if (best && best.d + 4 < cur) return { type: best.t === pas ? 'passage' : 'carriage' };
      return { type: 'roll', target };
    }

    roomIsUseful(room) { return !!room && this.candidates('r').includes('r:' + room) && this.candidates('r').length > 1 || (!!room && this.candidates('r').length === 1 && this.candidates('r')[0] === 'r:' + room); }

    targetRoom() {
      const g = this.g; const here = g.posOf(this.me);
      const dist = g.distances(here);
      let rooms = this.candidates('r').map(c => c.split(':')[1]).filter(r => r !== here);
      if (!rooms.length) rooms = D.ROOMS.map(r => r.id).filter(r => r !== here);
      const score = r => {
        let s = dist[r] ?? 99;
        if (this.level === 'makkelijk') s += this.g.aiRnd() * 8;
        if (this.style === 'landgoed' && D.ROOMS.find(x => x.id === r).area === 'landgoed') s -= 3;
        if (this.style === 'methodisch') s += D.ROOMS.findIndex(x => x.id === r) * 0.3;
        return s;
      };
      return rooms.sort((a, b) => score(a) - score(b))[0];
    }

    chooseMove(reach, target) {
      const g = this.g; const dist = g.distances(target);
      const nodes = Object.keys(reach);
      // liever elke nuttige kamer binnen bereik
      const useful = nodes.filter(n => g.roomAt(n) && this.candidates('r').includes('r:' + n));
      if (useful.includes(target)) return target;
      if (useful.length && this.level !== 'makkelijk') return useful.sort((a, b) => (dist[a] ?? 99) - (dist[b] ?? 99))[0];
      return nodes.sort((a, b) => (dist[a] ?? 99) - (dist[b] ?? 99) || reach[b] - reach[a])[0];
    }

    chooseSuggestion() {
      const choose = cat => {
        const cand = this.candidates(cat);
        const unknown = cand.filter(c => this.k[c].E !== 1);
        // Na het oplossen van een categorie: eigen kaart noemen houdt de vraag scherp
        if (cand.length === 1 && this.level === 'sluw') {
          const own = E.CATS[cat].filter(c => this.me.hand.includes(c));
          if (own.length) return this.pick(own);
        }
        if (this.style === 'bluffer' && this.g.aiRnd() < 0.3) {
          const own = E.CATS[cat].filter(c => this.me.hand.includes(c));
          if (own.length) return this.pick(own);
        }
        const pool = unknown.length ? unknown : cand.length ? cand : E.CATS[cat];
        if (this.level === 'sluw') {
          // kies de kaart waarover het minst bekend is
          const score = c => this.owners().filter(o => this.k[c][o] == null).length;
          const best = Math.max(...pool.map(score));
          return this.pick(pool.filter(c => score(c) === best));
        }
        return this.pick(pool);
      };
      return [choose('s'), choose('w')];
    }

    chooseShow(matches, to) {
      const shown = (this.me.shownTo && this.me.shownTo[to]) || [];
      const again = matches.filter(c => shown.includes(c));
      if (again.length && this.level !== 'makkelijk') return again[0];
      return this.pick(matches);
    }

    line(kind) { const s = D.SUSPECTS.find(x => x.id === this.me.suspect); return this.pick(s.lines[kind]); }
  }

  const api = { Brain };
  if (isNode) module.exports = api; else root.CD_AI = api;
})(typeof window !== 'undefined' ? window : globalThis);
