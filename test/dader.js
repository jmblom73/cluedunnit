// Speelt potjes "Speel de dader" met een computer-dader en controleert:
// - een eerlijke dader wordt nooit 'betrapt' (geen valse ontmaskering)
// - een liegende dader wordt alleen betrapt na een echte leugen
// - het spel eindigt altijd netjes (ontsnapt, dageraad, speurders af of opgelost)
const E = require('../js/engine.js');
const { Brain } = require('../js/ai.js');
const D = require('../js/data.js');

function play(seed, nAI, level, liar) {
  const ids = D.SUSPECTS.map(s => s.id);
  const cid = ids[seed % 6];
  const players = [{ suspect: cid, human: true }, ...ids.filter(i => i !== cid).slice(0, nAI).map(id => ({ suspect: id, human: false, level }))];
  const g = new E.Game({ seed, players, options: { culprit: cid, night: true, events: seed % 2 === 0 } });
  if (g.solution.s !== 's:' + cid) throw new Error('Dader zit niet in de envelop');
  const brains = {}; g.players.forEach(p => { if (!p.human) brains[p.idx] = new Brain(g, p.idx); });
  let exposed = 0; Object.values(brains).forEach(b => { b.onExpose = () => { exposed++; if (!g.lies.length) throw new Error('Betrapt zonder leugen'); }; });
  g.on(e => Object.values(brains).forEach(b => b.observe(e)));
  const C = g.culpritIdx; const R = E.mulberry(seed * 7 + 1);
  const answer = () => {
    const pd = g.pending; if (!pd) return;
    if (pd.refuter === C && liar && g.liesLeft > 0 && R() < 0.6) { g.deny(); return answer(); }
    g.show(pd.refuter === C ? pd.matches[0] : brains[pd.refuter].chooseShow(pd.matches, pd.by));
  };
  let t = 0;
  while (!g.over && t++ < 3000) {
    const p = g.current;
    if (p.idx === C) {
      if (g.canEscape()) { g.escape(); break; }
      if (liar && g.liesLeft > 0 && R() < 0.3) {
        const to = Object.values(brains).find(b => !b.me.out);
        const holder = g.players.find(q => q.idx !== to.idx && q.idx !== C);
        if (to && holder) g.whisper(to.idx, R() < 0.5 ? g.solution.w : g.solution.r, holder.idx);
      }
      g.roll(); const dist = g.distances(E.ESCAPE_ROOM);
      g.moveTo(Object.keys(g.ts.reach).sort((a, b) => (dist[a] ?? 99) - (dist[b] ?? 99))[0]);
      if (g.canEscape()) { g.escape(); break; }
      g.endTurn(); continue;
    }
    const b = brains[p.idx]; const plan = b.planStart();
    if (plan.type === 'accuse') { g.accuse(...plan.cards); if (g.over) break; g.endTurn(); continue; }
    if (plan.type === 'passage') g.usePassage(); else if (plan.type === 'carriage') g.useCarriage();
    else if (plan.type === 'roll') { g.roll(); g.moveTo(b.chooseMove(g.ts.reach, plan.target)); }
    if (g.canSuggest()) { const [s, w] = b.chooseSuggestion(); g.suggest(s, w); answer(); }
    const so = b.solved(); if (so && !g.over) { g.accuse(...so); if (g.over) break; }
    g.endTurn();
  }
  if (!g.over) throw new Error('Spel eindigde niet');
  if (!['escaped', 'dawn', 'detectivesOut', 'solved'].includes(g.endReason)) throw new Error('Vreemd einde ' + g.endReason);
  if (g.endReason !== 'solved' && g.winner !== C) throw new Error('Dader had moeten winnen');
  return { reason: g.endReason, exposed };
}

const out = {};
let n = 0;
for (const liar of [false, true]) for (const level of ['makkelijk', 'normaal', 'sluw']) {
  const st = { escaped: 0, dawn: 0, detectivesOut: 0, solved: 0, betrapt: 0 };
  for (let i = 0; i < 100; i++) { const r = play(9000 + i, 2 + (i % 4), level, liar); st[r.reason]++; st.betrapt += r.exposed; n++; }
  out[(liar ? 'liegt, ' : 'eerlijk, ') + level] = st;
}
console.log(n + ' potjes als dader gespeeld zonder fouten:');
console.table(out);
