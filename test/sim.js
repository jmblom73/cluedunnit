// Speelt complete potjes met alleen computerspelers en controleert de regels.
const { Game } = require('../js/engine.js');
const { Brain } = require('../js/ai.js');
const D = require('../js/data.js');

function playOne(seed, levels, options) {
  const ids = D.SUSPECTS.map(s => s.id).slice(0, levels.length);
  const g = new Game({ seed, players: ids.map((id, i) => ({ suspect: id, human: false, level: levels[i] })), options });
  const brains = g.players.map(p => new Brain(g, p.idx));
  g.on(e => brains.forEach(b => b.observe(e)));
  let turns = 0;
  while (!g.over && turns < 2000) {
    turns++;
    const p = g.current; const b = brains[p.idx];
    const plan = b.planStart();
    if (plan.type === 'accuse') { g.accuse(...plan.cards); if (g.over) break; g.endTurn(); continue; }
    if (plan.type === 'passage') g.usePassage();
    else if (plan.type === 'carriage') g.useCarriage();
    else if (plan.type === 'roll') { g.roll(); g.moveTo(b.chooseMove(g.ts.reach, plan.target)); }
    if (g.canSuggest()) {
      const [s, w] = b.chooseSuggestion();
      const pd = g.suggest(s, w);
      if (pd && pd.refuter != null && g.pending) g.show(brains[pd.refuter].chooseShow(pd.matches, p.idx));
    }
    const sol = b.solved();
    if (sol && !g.over) { g.accuse(...sol); if (g.over) break; }
    g.endTurn();
  }
  // controle: nooit een onjuiste deductie
  brains.forEach(b => {
    for (const c of Object.keys(b.k)) {
      if (b.k[c].E === 1 && ![g.solution.s, g.solution.w, g.solution.r].includes(c)) throw new Error('Foute deductie ' + c + ' door ' + b.me.name);
      g.players.forEach(p => { if (b.k[c][p.idx] === 1 && !p.hand.includes(c)) throw new Error('Foute eigenaar'); if (b.k[c][p.idx] === 0 && p.hand.includes(c)) throw new Error('Foute nee ' + c + ' ' + b.level); });
    }
  });
  return { winner: g.winner != null ? g.players[g.winner] : null, reason: g.endReason, rounds: g.round, time: g.timeLabel() };
}

const stats = {};
const N = 400;
for (let i = 0; i < N; i++) {
  const lv = ['makkelijk', 'normaal', 'sluw'];
  const n = 2 + (i % 5);
  const levels = Array.from({ length: n }, (_, j) => lv[(i + j) % 3]);
  const r = playOne(1000 + i, levels, { night: i % 2 === 0, events: i % 3 === 0 });
  const key = r.winner ? r.winner.level : r.reason;
  stats[key] = (stats[key] || 0) + 1;
  stats.rounds = (stats.rounds || 0) + r.rounds;
}
stats.avgRounds = (stats.rounds / N).toFixed(1); delete stats.rounds;
console.log(N + ' potjes gespeeld zonder fouten:', stats);
