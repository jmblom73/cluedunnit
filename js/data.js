// ClueDunnit – speldata: verdachten, wapens, locaties en het bord.
(function (root) {
  'use strict';

  const SUSPECTS = [
    { id: 'euphemia', name: 'Lady Euphemia Dunmorrach', short: 'Lady Euphemia', color: '#C0475A', role: 'De jonge tweede vrouw van de laird',
      style: 'voorzichtig', lines: {
        suggest: ['Het spijt me, maar ik moet het vragen.', 'Een dame let op details.', 'Vergeef me mijn achterdocht.'],
        show: ['Dit wil ik u liever niet laten zien…', 'Alstublieft, maar zeg het niemand.'],
        pass: ['Daar weet ik niets van.', 'Ik heb niets voor u.'] } },
    { id: 'rory', name: 'Kapitein Rory Kinloch', short: 'Kapitein Kinloch', color: '#5E8C61', role: 'Neef van de laird, net terug uit India',
      style: 'gewaagd', lines: {
        suggest: ['Recht op het doel af!', 'In het regiment zeiden we: wie aarzelt, verliest.', 'Ha! Ik weet het bijna zeker.'],
        show: ['Kijk maar, soldaat.', 'Daar gaat je theorie.'],
        pass: ['Niets, helaas.', 'Ik moet passen.'] } },
    { id: 'ebenezer', name: 'Dominee Ebenezer Gilchrist', short: 'Dominee Gilchrist', color: '#6F93B5', role: 'Strenge predikant van Kilbrannoch',
      style: 'methodisch', lines: {
        suggest: ['Laten we ordelijk te werk gaan.', 'De waarheid komt altijd boven.', 'Eén voor één, zoals het hoort.'],
        show: ['De Heer ziet alles, en u nu ook.', 'Hier, met tegenzin.'],
        pass: ['Ik kan u niet helpen.', 'Daar zwijg ik over, want ik weet het niet.'] } },
    { id: 'agnes', name: 'Mevrouw Agnes McTavish', short: 'Mevrouw McTavish', color: '#D9A441', role: 'Huishoudster, al dertig jaar in dienst',
      style: 'bluffer', lines: {
        suggest: ['In dit huis weet ik overal van.', 'Ik heb wel wat opgevangen in de keuken…', 'Dertig jaar, en nooit zoiets meegemaakt.'],
        show: ['Kijk, maar niet aan de laird vertellen. O jee.', 'Vooruit dan maar.'],
        pass: ['Niets in mijn schort.', 'Ik heb niets gezien, echt niet.'] } },
    { id: 'callum', name: 'Callum Ruadh', short: 'Callum Ruadh', color: '#A9774C', role: 'Jachtopziener en hondenman',
      style: 'landgoed', lines: {
        suggest: ['Ik ken elk spoor op dit land.', 'De honden ruiken het ook.', 'Buiten liegt niemand.'],
        show: ['Hier. Kijk goed.', 'Aye, deze heb ik.'],
        pass: ['Nee.', 'Niks.'] } },
    { id: 'isla', name: 'Miss Isla Baird', short: 'Miss Baird', color: '#A37BB0', role: 'Fotografe uit Edinburgh',
      style: 'slim', lines: {
        suggest: ['Mijn camera vergeet niets, en ik ook niet.', 'Interessant… laten we dit uitsluiten.', 'Elk detail telt.'],
        show: ['Een momentopname, speciaal voor u.', 'Kijk maar snel.'],
        pass: ['Daar heb ik geen plaatje van.', 'Helaas, niets.'] } }
  ];

  const WEAPONS = [
    { id: 'claymore', name: 'Claymore', desc: 'Het enorme tweehandige zwaard van de clan', start: 'wapenkamer' },
    { id: 'haggis', name: 'Vergiftigde haggis', desc: 'Het feestgerecht, met een vreemde nasmaak', start: 'hal' },
    { id: 'deerhound', name: 'Valse deerhound', desc: 'Bran, de grote grijze jachthond', start: 'kennels' },
    { id: 'sgian', name: 'Sgian-dubh', desc: 'Het kleine zwarte mes uit de kous', start: 'herberg' },
    { id: 'curling', name: 'Curlingsteen', desc: 'Zware graniet van het bevroren loch', start: 'botenhuis' },
    { id: 'karaf', name: 'Whiskykaraf', desc: 'Een loodzware kristallen karaf', start: 'wijnkelder' }
  ];

  // area: kasteel | landgoed | dorp. x/y in een bord van 1200 x 820.
  const ROOMS = [
    { id: 'klokkentoren', name: 'Klokkentoren', area: 'kasteel', x: 150, y: 140, desc: 'Tandwielen en uitzicht over het loch' },
    { id: 'bibliotheek', name: 'Bibliotheek', area: 'kasteel', x: 390, y: 105, desc: 'Stoffige boeken en een glazen kijkkast' },
    { id: 'hal', name: 'Grote Hal', area: 'kasteel', x: 610, y: 170, desc: 'Feestzaal met geweien en een open haard' },
    { id: 'wapenkamer', name: 'Wapenkamer', area: 'kasteel', x: 830, y: 105, desc: 'Schilden, zwaarden en familiewapens' },
    { id: 'wijnkelder', name: 'Wijnkelder', area: 'kasteel', x: 1050, y: 150, desc: 'Whiskyvaten bij kaarslicht' },
    { id: 'kapel', name: 'Kapelruïne', area: 'landgoed', x: 150, y: 450, desc: 'Ingestorte kapel met oude grafstenen' },
    { id: 'tuin', name: 'Ommuurde tuin', area: 'landgoed', x: 430, y: 420, desc: 'Bevroren fontein, kale rozen' },
    { id: 'kennels', name: 'Kennels', area: 'landgoed', x: 780, y: 430, desc: 'Jachthonden en de stallen' },
    { id: 'botenhuis', name: 'Botenhuis', area: 'landgoed', x: 1060, y: 460, desc: 'Roeiboten op het bevroren loch' },
    { id: 'smidse', name: 'Smidse', area: 'dorp', x: 300, y: 715, desc: 'Gloeiend vuur en hoefijzers' },
    { id: 'herberg', name: 'Verdronken Hert', area: 'dorp', x: 610, y: 730, desc: 'Turfvuur, roddels en een fiddler' },
    { id: 'pastorie', name: 'Pastorie', area: 'dorp', x: 920, y: 715, desc: 'Studeerkamer en kerkregisters' }
  ];

  // Paden: [van, naar, aantal vakjes ertussen, bocht (px loodrecht op het midden)]
  const PATHS = [
    ['hal', 'bibliotheek', 3, -20], ['hal', 'wapenkamer', 3, -20],
    ['bibliotheek', 'klokkentoren', 4, -10], ['wapenkamer', 'wijnkelder', 3, 15],
    ['hal', 'tuin', 4, 25], ['hal', 'kennels', 4, -25],
    ['klokkentoren', 'kapel', 5, 30], ['wijnkelder', 'botenhuis', 5, -30],
    ['kapel', 'tuin', 4, 20], ['tuin', 'kennels', 5, -15], ['kennels', 'botenhuis', 4, 20],
    ['kapel', 'smidse', 4, -20], ['tuin', 'herberg', 5, 30], ['botenhuis', 'pastorie', 4, 25],
    ['smidse', 'herberg', 4, 15], ['herberg', 'pastorie', 4, -15]
  ];

  const PASSAGES = [['bibliotheek', 'klokkentoren'], ['wijnkelder', 'kapel']];
  const CARRIAGE = ['kennels', 'smidse'];

  function buildBoard() {
    const nodes = {}; const adj = {};
    function add(n) { nodes[n.id] = n; adj[n.id] = adj[n.id] || []; }
    function link(a, b) { adj[a].push(b); adj[b].push(a); }
    ROOMS.forEach(r => add({ id: r.id, type: 'room', x: r.x, y: r.y, area: r.area }));
    PATHS.forEach(([a, b, n, bend], pi) => {
      const A = nodes[a], B = nodes[b];
      const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy);
      const cx = mx + (-dy / len) * bend * 2, cy = my + (dx / len) * bend * 2; // controlepunt
      let prev = a;
      for (let i = 1; i <= n; i++) {
        // tegels tussen 18% en 82% van de curve, zodat ze buiten de kamer blijven
        const t = 0.2 + 0.6 * (i - 1) / Math.max(1, n - 1);
        const x = (1 - t) * (1 - t) * A.x + 2 * (1 - t) * t * cx + t * t * B.x;
        const y = (1 - t) * (1 - t) * A.y + 2 * (1 - t) * t * cy + t * t * B.y;
        const id = `p${pi}_${i}`;
        const area = y < 290 ? 'kasteel' : (y < 600 ? 'landgoed' : 'dorp');
        add({ id, type: 'tile', x, y, area, path: pi });
        link(prev, id); prev = id;
      }
      link(prev, b);
    });
    return { nodes, adj };
  }

  const api = { SUSPECTS, WEAPONS, ROOMS, PATHS, PASSAGES, CARRIAGE, buildBoard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CD_DATA = api;
})(typeof window !== 'undefined' ? window : globalThis);
