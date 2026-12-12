// Controleert elke zaak: kloppen de verwijzingen, is alles te vinden, en wijst niets de dader ten onrechte af?
global.window = globalThis;
const D = require('../js/data.js'); require('../js/cases.js'); require('../js/cases-extra.js');
const CASES = globalThis.CD_CASES;
let fail = 0;
const err = (c, m) => { console.log(`  FOUT in ${c.id}: ${m}`); fail++; };
for (const c of CASES) {
  const ids = new Set(Object.keys(c.clues));
  if (CASES.filter(x => x.id === c.id).length > 1) err(c, 'dubbele id');
  const rooms = new Set(D.ROOMS.map(r => r.id));
  Object.entries(c.people).forEach(([sid, p]) => {
    if (!rooms.has(p.at)) err(c, `onbekende kamer ${p.at}`);
    p.questions.forEach(q => { if (q.gives && !ids.has(q.gives)) err(c, `vraag ${q.id} geeft onbekende ${q.gives}`); if (q.requires && !ids.has(q.requires)) err(c, `vraag ${q.id} vraagt onbekende ${q.requires}`); });
  });
  Object.entries(c.places).forEach(([r, pl]) => {
    if (!rooms.has(r)) err(c, `onbekende plek ${r}`);
    (pl.clues || []).forEach(id => { if (!ids.has(id)) err(c, `plek ${r}: onbekende ${id}`); });
    (pl.more || []).forEach(m => { if (!ids.has(m.clue) || !ids.has(m.requires)) err(c, `plek ${r}: more klopt niet`); });
    if (pl.requires && !ids.has(pl.requires)) err(c, `plek ${r}: slot vraagt onbekende ${pl.requires}`);
  });
  Object.entries(c.people).forEach(([sid, p]) => { const pl = c.places[p.at]; if (pl && pl.requires) err(c, `${sid} staat in een afgesloten plek`); });
  if (!c.hints || c.hints.length < 2) err(c, 'te weinig tips');
  if (!c.places[c.start]) err(c, 'startplek heeft geen beschrijving');
  // alles vinden door overal te kijken en alles te vragen
  const found = new Set(c.startClues || []); let changed = true;
  (c.startClues || []).forEach(id => { if (!ids.has(id)) err(c, `startaanwijzing ${id} bestaat niet`); });
  if (c.after && !CASES.some(x => x.id === c.after)) err(c, `after verwijst naar onbekende ${c.after}`);
  while (changed) {
    changed = false;
    const add = id => { if (!found.has(id)) { found.add(id); changed = true; } };
    Object.values(c.places).forEach(pl => { if (pl.requires && !found.has(pl.requires)) return; (pl.clues || []).forEach(add); (pl.more || []).forEach(m => { if (found.has(m.requires)) add(m.clue); }); });
    Object.values(c.people).forEach(p => p.questions.forEach(q => { if (q.gives && (!q.requires || found.has(q.requires))) add(q.gives); }));
  }
  ids.forEach(id => { if (!found.has(id)) err(c, `aanwijzing ${id} is nooit te vinden`); });
  const sol = ['s:' + c.solution.s, 'w:' + c.solution.w, 'r:' + c.solution.r];
  Object.entries(c.clues).forEach(([id, k]) => (k.excludes || []).forEach(x => { if (sol.includes(x)) err(c, `${id} sluit de oplossing ${x} uit`); }));
  if (!c.motives.some(m => m.id === c.solution.motive)) err(c, 'motief ontbreekt');
  const excl = new Set(Object.values(c.clues).flatMap(k => k.excludes || []));
  const leftS = D.SUSPECTS.filter(s => !excl.has('s:' + s.id)).map(s => s.id);
  const leftW = D.WEAPONS.filter(w => !excl.has('w:' + w.id)).map(w => w.id);
  if (leftS.length !== 1 || leftS[0] !== c.solution.s) err(c, `niet precies de dader over: ${leftS}`);
  if (leftW.length !== 1 || leftW[0] !== c.solution.w) err(c, `niet precies het wapen over: ${leftW}`);
  console.log(`${c.title}: ${found.size}/${ids.size} aanwijzingen vindbaar. Na alle aanwijzingen over: verdachten [${leftS}], wapens [${leftW}]`);
}
if (fail) { console.log(fail + ' fouten'); process.exit(1); } else console.log('Alle zaken kloppen.');
