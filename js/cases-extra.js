// ClueDunnit – extra zaken (7 tot 11) en de lange zaak "De lange schaduw van Dunmorrach" in drie hoofdstukken.
// Zelfde opbouw als js/cases.js. Hoofdstukken hebben series, chapter en after (de zaak die eerst opgelost moet zijn).
(function (root) {
  'use strict';
  const CASES = root.CD_CASES;

  // ------------------------------------------------------------------
  CASES.push({
    id: 'dertien', title: 'Dertien slagen', level: 'Normaal', number: 7,
    teaser: 'De torenklok slaat om middernacht dertien keer. Onder aan de trap ligt de klokkenmaker.',
    intro: [
      'Middernacht, de eerste minuten van 1888. De torenklok van Dunmorrach begint te slaan, en iedereen telt mee. Twaalf. Dertien.',
      'Bij de dertiende slag gaat de staljongen kijken. Onder aan de wenteltrap van de klokkentoren ligt Angus Kerr, de klokkenmaker uit Inverness, die de klok deze week kwam repareren.',
      'Iedereen denkt dat hij om twaalf uur viel, toen de klok sloeg. Weet je dat zeker?'
    ],
    start: 'klokkentoren', startTime: 24 * 60 + 5, goodTime: 27 * 60,
    victim: 'Angus Kerr',
    solution: { s: 'rory', w: 'curling', r: 'klokkentoren', motive: 'gokschuld' },
    motives: [
      { id: 'gokschuld', text: 'Kerr had een schuldbrief van een kaartspel' },
      { id: 'erfenis', text: 'Kerr wist iets over het testament' },
      { id: 'liefde', text: 'Een oude liefde uit Inverness' },
      { id: 'klok', text: 'Kerr had de klok verkeerd gerepareerd' }
    ],
    hints: [
      'Iedereen denkt aan twaalf uur. Hoe laat viel Kerr echt?',
      'Wie kwam er buiten adem de herberg binnen, en hoe laat?',
      'Curlingstenen liggen in het botenhuis. Zijn ze allemaal droog?'
    ],
    people: {
      rory: { at: 'herberg', intro: 'Kapitein Kinloch staat aan de toog met een glas whisky. Zijn laarzen zijn nog nat.', questions: [
        { id: 'r1', q: 'Waar was u toen de klok sloeg?', a: 'Hier, aan deze toog. Vraag het iedereen. Toen de toren twaalf sloeg, hief ik mijn glas.', gives: 'rory_alibi' },
        { id: 'r2', q: 'Kerr viel om twintig voor twaalf. Waar was u toen?', a: 'Hij zet zijn glas neer. "Ik maakte een wandeling. Alleen. Is dat verboden?"', requires: 'horloge' },
        { id: 'r3', q: 'U was Kerr tweehonderd pond schuldig.', a: '"Een kaartspel, meer niet. Hij zou het de laird vertellen. Ik ben net terug uit India, inspecteur, ik héb geen tweehonderd pond."', requires: 'schuldbrief' }
      ] },
      euphemia: { at: 'hal', intro: 'Lady Euphemia zit bij de haard met een kopje warme melk.', questions: [
        { id: 'e1', q: 'Waar was u tussen half twaalf en twaalf?', a: 'Hier bij de haard, samen met mevrouw McTavish. We hebben samen de klok horen slaan. Dertien keer, het was griezelig.', gives: 'haard' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish schenkt warme melk in.', questions: [
        { id: 'a1', q: 'Kende u meneer Kerr?', a: 'Hij at in de keuken. Gisteravond speelde hij daar kaart met de kapitein. De kapitein verloor en werd zo rood als een biet.', gives: 'kaartspel' },
        { id: 'a2', q: 'Is er vanavond haggis gegeten?', a: 'Nog niet, inspecteur. Die staat onaangesneden in de keuken, voor morgen. Niemand heeft eraan gezeten.', gives: 'haggis_heel' }
      ] },
      ebenezer: { at: 'kapel', intro: 'De dominee doet de kaarsen uit na de nachtdienst.', questions: [
        { id: 'd1', q: 'Waar was u tussen elf en twaalf?', a: 'Hier, in de kapel. Ik leidde de nachtdienst. Twintig mensen uit het dorp kunnen het bevestigen.', gives: 'nachtdienst' }
      ] },
      isla: { at: 'tuin', intro: 'Miss Baird staat met haar camera in de sneeuw. Callum houdt een lantaarn vast.', questions: [
        { id: 'i1', q: 'Wat deed u vanaf half twaalf?', a: 'Ik maakte foto\'s van de sterren boven het kasteel. Callum hield de lantaarn en de statiefpoten. We hebben de tuin niet verlaten.', gives: 'sterrenfoto' }
      ] },
      callum: { at: 'tuin', intro: 'Callum blaast in zijn handen om ze warm te houden.', questions: [
        { id: 'c1', q: 'Heeft u iemand gezien?', a: 'Om kwart voor twaalf liep er iemand van de toren naar het botenhuis, met iets zwaars onder de arm. Lang, rechte rug, een soldatenloop.', gives: 'soldatenloop' },
        { id: 'c2', q: 'Wat ligt er in het botenhuis?', a: 'Boten, netten, en de kist met curlingstenen. Acht stuks. De kapitein won er vroeger prijzen mee bij zijn regiment.' }
      ] }
    },
    places: {
      klokkentoren: { text: 'Een koude, ronde toren. Onder aan de wenteltrap ligt Angus Kerr. Boven tikt het slagwerk onregelmatig.', clues: ['lichaam', 'klok', 'horloge'], more: [{ requires: 'horloge', clue: 'schuldbrief', text: 'Je doorzoekt Kerrs jas nog eens grondig.' }] },
      herberg: { text: 'In het Verdronken Hert is het warm en vol. De herbergier poetst glazen.', clues: ['herbergier'] },
      botenhuis: { text: 'Het ruikt naar teer en ijs. Langs de muur staan de netten.', clues: ['steen_nat'] },
      hal: { text: 'De Grote Hal, met een knetterend haardvuur.', clues: [] },
      kapel: { text: 'De kaarsen walmen nog na.', clues: [] },
      tuin: { text: 'De ommuurde tuin ligt wit onder de sterren.', clues: [] },
      wijnkelder: { text: 'Koel en stil. De whiskykaraf staat vol en heel op de plank.', clues: ['karaf_heel'] },
      wapenkamer: { text: 'Alle wapens hangen op hun plek.', clues: ['wapens_ok'] }
    },
    clues: {
      lichaam: { title: 'Een ronde klap', kind: 'spoor', text: 'Kerr heeft een harde, ronde klap op zijn achterhoofd gekregen. Geen snee, geen beet, geen bloed aan zijn handen.', excludes: ['w:sgian', 'w:deerhound'] },
      klok: { title: 'Een verbogen tandwiel', kind: 'voorwerp', text: 'In het slagwerk is een tandwiel verbogen, alsof iemand ertegenaan viel. Daarom sloeg de klok dertien.' },
      horloge: { title: 'Stil om 23:40', kind: 'voorwerp', text: 'Kerrs zakhorloge is gebarsten bij de val. De wijzers staan stil op twintig voor twaalf.' },
      schuldbrief: { title: 'Een schuldbrief', kind: 'brief', text: 'In de binnenzak van Kerrs jas: "Ik ben A. Kerr tweehonderd pond schuldig. R. Kinloch." Verloren met kaarten.' },
      rory_alibi: { title: 'Aan de toog', kind: 'getuige', text: 'De kapitein zegt dat hij in de herberg stond toen de toren twaalf sloeg.' },
      herbergier: { title: 'Buiten adem', kind: 'getuige', text: 'De herbergier: "De kapitein kwam om vijf voor twaalf binnen. Buiten adem, sneeuw op zijn jas, natte handschoenen."' },
      steen_nat: { title: 'Eén natte steen', kind: 'voorwerp', text: 'In de curlingkist liggen acht stenen. Zeven zijn droog en stoffig. Eén is nat, met een rode veeg op het handvat.' },
      soldatenloop: { title: 'Een soldatenloop', kind: 'getuige', text: 'Callum zag om kwart voor twaalf iemand met een rechte rug en iets zwaars van de toren naar het botenhuis lopen.' },
      kaartspel: { title: 'Rood als een biet', kind: 'getuige', text: 'Gisteravond verloor de kapitein met kaarten van Kerr, in de keuken.' },
      haard: { title: 'Bij de haard', kind: 'getuige', text: 'Lady Euphemia en mevrouw McTavish zaten van half twaalf tot twaalf samen bij de haard in de hal.', excludes: ['s:euphemia', 's:agnes'] },
      nachtdienst: { title: 'De nachtdienst', kind: 'getuige', text: 'De dominee leidde van elf tot twaalf de nachtdienst in de kapel, met twintig dorpelingen erbij.', excludes: ['s:ebenezer'] },
      sterrenfoto: { title: 'Sterren boven het kasteel', kind: 'getuige', text: 'Miss Baird en Callum stonden vanaf half twaalf samen in de tuin te fotograferen.', excludes: ['s:isla', 's:callum'] },
      haggis_heel: { title: 'Een hele haggis', kind: 'voorwerp', text: 'De haggis staat onaangesneden in de keuken. Niemand heeft ervan gegeten.', excludes: ['w:haggis'] },
      karaf_heel: { title: 'Een volle karaf', kind: 'voorwerp', text: 'De whiskykaraf staat vol en ongeschonden in de kelder.', excludes: ['w:karaf'] },
      wapens_ok: { title: 'Alle wapens op hun plek', kind: 'spoor', text: 'De claymore hangt stoffig aan de muur. Niemand heeft hem vannacht aangeraakt.', excludes: ['w:claymore'] }
    },
    solved: 'Kapitein Kinloch had tweehonderd pond verloren aan Angus Kerr, en Kerr wilde het de laird vertellen. Om twintig voor twaalf sloeg de kapitein hem in de toren neer met een curlingsteen. Kerr viel tegen het slagwerk, en daardoor sloeg de klok om middernacht dertien keer. De kapitein bracht de steen terug naar het botenhuis en rende naar de herberg, zodat hij daar stond toen de klok sloeg. Zijn alibi gold voor twaalf uur, maar Kerr viel al om twintig voor twaalf.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'inkt', title: 'Inkt en as', level: 'Moeilijk', number: 8,
    teaser: 'De notaris ligt dood in de bibliotheek. In de haard ligt een half verbrande brief.',
    intro: [
      'Oudejaarsavond, half elf. Meester Duncan Fraser, de notaris van de familie, kwam vanavond met nieuws: de laird had zijn testament veranderd.',
      'Om tien uur trok Fraser zich terug in de bibliotheek om de papieren door te nemen. Om kwart over tien hoorde men glas breken. Hij ligt nu op het tapijt, tussen de scherven.',
      'In de haard smeult een brief. Er is nog maar de helft van over.'
    ],
    start: 'bibliotheek', startTime: 22 * 60 + 30, goodTime: 26 * 60,
    victim: 'Duncan Fraser',
    solution: { s: 'euphemia', w: 'karaf', r: 'bibliotheek', motive: 'testament' },
    motives: [
      { id: 'testament', text: 'Het nieuwe testament liet haar of hem met lege handen achter' },
      { id: 'schuld', text: 'Fraser eiste een oude schuld op' },
      { id: 'geheim', text: 'Fraser kende een geheim uit Edinburgh' },
      { id: 'wraak', text: 'Wraak voor een verloren rechtszaak' }
    ],
    hints: [
      'Lees de verbrande brief goed. Wie wordt er genoemd, en wie niet meer?',
      'Er zijn twee testamenten. Waar verstop je iets in de kamer van een dominee? Vraag het de dominee.',
      'Om kwart over tien brak er glas. Wie was er toen niet in de hal?'
    ],
    people: {
      euphemia: { at: 'hal', intro: 'Lady Euphemia zit kaarsrecht. Haar handschoenen liggen naast haar, één is vochtig.', questions: [
        { id: 'e1', q: 'Waar was u om kwart over tien?', a: 'Op mijn kamer. Ik had hoofdpijn. Ik heb niemand gezien.', gives: 'euph_kamer' },
        { id: 'e2', q: 'Wist u dat de laird zijn testament veranderde?', a: 'Ze trekt wit weg. "Een vrouw hoort niet over geld te praten, inspecteur."', requires: 'brief_half' },
        { id: 'e3', q: 'Uw handschoen ruikt naar whisky.', a: '"Ik… heb een glas laten vallen. Op mijn kamer." Haar stem trilt.', requires: 'whiskygeur' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch speelt biljart met de jachtopziener.', questions: [
        { id: 'r1', q: 'Waar was u om kwart over tien?', a: 'Hier, aan het biljart, met Callum. We hoorden het glas breken, boven ons. Uit de bibliotheek, dacht ik.', gives: 'biljart' }
      ] },
      callum: { at: 'hal', intro: 'Callum krijt zijn keu.', questions: [
        { id: 'c1', q: 'Heeft u iemand gezien bij de bibliotheek?', a: 'Toen ik om tien over tien naar het toilet ging, zag ik een zijden japon de trap op gaan. Paars, geloof ik. Of donkerrood.', gives: 'japon' }
      ] },
      agnes: { at: 'wijnkelder', intro: 'Mevrouw McTavish telt flessen in de kelder.', questions: [
        { id: 'a1', q: 'Mist er iets uit de kelder?', a: 'De kristallen karaf uit de bibliotheek, inspecteur. Die stond om tien uur nog op het bijzettafeltje. Ik had hem zelf gevuld.', gives: 'karaf_weg' },
        { id: 'a2', q: 'Waar was u om kwart over tien?', a: 'Hier in de kelder, met het keukenmeisje. We tellen elk jaar op oudejaarsavond de flessen.', gives: 'flessen' }
      ] },
      ebenezer: { at: 'pastorie', intro: 'De dominee zit in zijn studeerkamer, tussen stapels preken.', questions: [
        { id: 'd1', q: 'Wat weet u van het testament?', a: 'De laird vertrouwde mij een kopie toe. Ik heb hem bewaard waar niemand zoekt: in de bijbel op de lessenaar van de kapel.', gives: 'bijbel_tip' },
        { id: 'd2', q: 'Waar was u om kwart over tien?', a: 'Hier, aan het schrijven. Mijn huishoudster bracht om tien en om half elf thee.', gives: 'pastorie_alibi' }
      ] },
      isla: { at: 'herberg', intro: 'Miss Baird ontwikkelt platen in een kamertje achter de herberg.', questions: [
        { id: 'i1', q: 'Waar was u om kwart over tien?', a: 'Hier in de herberg, in mijn donkere kamer. De herbergier heeft me om tien uur nog chemicaliën gebracht.', gives: 'donkere_kamer' }
      ] }
    },
    places: {
      bibliotheek: { text: 'Hoge kasten vol boeken. Op het tapijt ligt meester Fraser tussen scherven glas. In de haard smeult iets.', clues: ['lichaam', 'scherven', 'brief_half'] },
      kapel: { text: 'Op de lessenaar ligt een zware bijbel.', clues: [], more: [{ requires: 'bijbel_tip', clue: 'testament', text: 'Je slaat de bijbel open bij Ruth. Tussen de bladzijden zit een opgevouwen document.' }] },
      hal: { text: 'De Grote Hal. Het biljart staat in de hoek.', clues: [], more: [{ requires: 'japon', clue: 'whiskygeur', text: 'Onder aan de trap naar de bibliotheek ligt een zijden handschoen op de vloer.' }] },
      wijnkelder: { text: 'Rijen flessen, en een lege plek op de plank met kristal.', clues: [] },
      pastorie: { text: 'Een sobere studeerkamer met een warme kachel.', clues: [] },
      herberg: { text: 'Achter de gelagkamer is een donker kamertje met rood licht.', clues: [] },
      wapenkamer: { text: 'Aan de muur hangen claymores en schilden, in het rek ligt een sgian-dubh.', clues: ['wapens_ok'] },
      kennels: { text: 'De honden liggen te slapen in het stro.', clues: ['honden_slapen'] },
      botenhuis: { text: 'Koud en donker. De curlingstenen liggen in hun kist.', clues: ['stenen_ok'] }
    },
    clues: {
      lichaam: { title: 'Een klap van glas', kind: 'spoor', text: 'Fraser is op zijn slaap geraakt met iets zwaars van glas. Overal liggen kristallen scherven. Het tapijt ruikt naar whisky. Geen spoor van gif.', excludes: ['w:haggis'] },
      scherven: { title: 'Kristalscherven', kind: 'voorwerp', text: 'Tussen de scherven zit een geslepen stop: van een whiskykaraf.' },
      brief_half: { title: 'Een half verbrande brief', kind: 'brief', text: '"…mijn vrouw Euphemia krijgt niet langer het landgoed, maar slechts een toelage van… De rest gaat naar…" De rest is verbrand.' },
      testament: { title: 'Het tweede testament', kind: 'brief', text: 'De kopie uit de bijbel: het landgoed gaat naar het dorp Kilbrannoch, voor een school. Lady Euphemia krijgt honderd pond per jaar.' },
      euph_kamer: { title: 'Op haar kamer', kind: 'getuige', text: 'Lady Euphemia zegt dat ze om kwart over tien met hoofdpijn op haar kamer lag. Niemand zag haar.' },
      japon: { title: 'Een paarse japon', kind: 'getuige', text: 'Callum zag om tien over tien een paarse of donkerrode zijden japon de trap naar de bibliotheek op gaan.' },
      whiskygeur: { title: 'Een vochtige handschoen', kind: 'voorwerp', text: 'Eén van Lady Euphemia\'s zijden handschoenen is vochtig en ruikt naar whisky. Er zit een splintertje kristal in de naad.' },
      karaf_weg: { title: 'De karaf is weg', kind: 'getuige', text: 'De volle kristallen karaf stond om tien uur nog in de bibliotheek. Nu ligt hij in scherven.' },
      biljart: { title: 'Aan het biljart', kind: 'getuige', text: 'De kapitein en Callum speelden van tien tot half elf biljart in de hal.', excludes: ['s:rory', 's:callum'] },
      flessen: { title: 'Flessen tellen', kind: 'getuige', text: 'Mevrouw McTavish telde met het keukenmeisje flessen in de kelder.', excludes: ['s:agnes'] },
      pastorie_alibi: { title: 'Thee in de pastorie', kind: 'getuige', text: 'De huishoudster van de dominee bracht hem om tien uur en om half elf thee in de pastorie.', excludes: ['s:ebenezer'] },
      donkere_kamer: { title: 'De donkere kamer', kind: 'getuige', text: 'Miss Baird zat de hele avond in haar donkere kamer achter de herberg.', excludes: ['s:isla'] },
      bijbel_tip: { title: 'Waar niemand zoekt', kind: 'getuige', text: 'De dominee bewaart een kopie van het testament in de bijbel op de lessenaar van de kapel.' },
      wapens_ok: { title: 'Alles op zijn plek', kind: 'spoor', text: 'De claymores en de sgian-dubh liggen schoon en stoffig op hun plek.', excludes: ['w:claymore', 'w:sgian'] },
      honden_slapen: { title: 'Slapende honden', kind: 'spoor', text: 'De honden zijn de hele avond niet uit de kennels geweest. Het stro ligt onaangeroerd.', excludes: ['w:deerhound'] },
      stenen_ok: { title: 'Acht stenen', kind: 'voorwerp', text: 'Alle acht curlingstenen liggen droog en stoffig in de kist.', excludes: ['w:curling'] }
    },
    solved: 'Lady Euphemia hoorde dat de laird zijn testament had veranderd: het landgoed zou naar het dorp gaan, en zij kreeg honderd pond per jaar. Om tien over tien ging ze naar de bibliotheek om Fraser te smeken. Toen hij weigerde, sloeg ze hem met de kristallen karaf en gooide ze de nieuwe brief in de haard. Ze wist niet dat de dominee een kopie in de bijbel bewaarde, en een splintertje kristal in haar handschoen verraadde haar.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'smid', title: 'Het zwaard van de smid', level: 'Normaal', number: 9,
    teaser: 'De smid zou de oude claymore van de clan opnieuw smeden. Hij ligt dood bij het aambeeld.',
    intro: [
      'Oudejaarsdag, vier uur in de middag. Het wordt al donker. In de smidse van Kilbrannoch zou Hamish Munro vandaag de beroemde claymore van de Dunmorrachs opnieuw slijpen, voor het Hogmanay-feest.',
      'Zijn leerjongen vond hem om half vier bij het aambeeld. Het vuur brandde nog, het zwaard lag ernaast.',
      'Munro was een eerlijk man. Hij zei de laatste tijd vaak: "Sommige mensen in dit dorp zijn niet wat ze lijken."'
    ],
    start: 'smidse', startTime: 16 * 60, goodTime: 19 * 60,
    victim: 'Hamish Munro',
    solution: { s: 'ebenezer', w: 'claymore', r: 'smidse', motive: 'kerkgeld' },
    motives: [
      { id: 'kerkgeld', text: 'Munro wist dat er geld uit de kerk verdween' },
      { id: 'grond', text: 'Een ruzie over een stuk grond' },
      { id: 'jaloers', text: 'Jaloezie om zijn vakmanschap' },
      { id: 'zwaard', text: 'Iemand wilde het zwaard stelen' }
    ],
    hints: [
      'Roet blijft overal zitten. Wie had er zwarte vingers?',
      'Munro schreef alles op in zijn rekeningboek. Wat kocht de pastorie bij hem?',
      'De kerkenraad telt de collecte. Vraag mevrouw McTavish, zij zit in de kerkenraad.'
    ],
    people: {
      ebenezer: { at: 'pastorie', intro: 'De dominee schrijft aan zijn preek. Hij draagt zwarte handschoenen, binnen.', questions: [
        { id: 'd1', q: 'Waar was u tussen drie en half vier?', a: 'Hier, aan mijn preek. Alleen. Een predikant heeft stilte nodig.', gives: 'dom_alleen' },
        { id: 'd2', q: 'Wilt u uw handschoenen even uitdoen?', a: 'Hij aarzelt, en trekt ze dan uit. Zijn vingertoppen zijn zwart van roet. "Ik… heb de kachel aangemaakt."', requires: 'roet', gives: 'roetvingers' },
        { id: 'd3', q: 'Munro wist van de collecte.', a: 'Lange stilte. "Het dak van de kerk lekt al jaren, inspecteur. Niemand in het dorp betaalde mee. Ik heb geleend, ik zou alles terugbetalen."', requires: 'collecte' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish zet het zilver klaar voor het feest.', questions: [
        { id: 'a1', q: 'Kende u Munro goed?', a: 'Hij zat met mij in de kerkenraad. Vorige week zei hij: "Agnes, de collecte klopt niet. Er verdwijnt elke week geld." Hij wilde het uitzoeken.', gives: 'collecte' },
        { id: 'a2', q: 'Waar was u tussen drie en half vier?', a: 'Hier in de hal, met het zilver, en met Lady Euphemia die de bloemen schikte.', gives: 'zilver' }
      ] },
      euphemia: { at: 'hal', intro: 'Lady Euphemia schikt hulst en dennentakken.', questions: [
        { id: 'e1', q: 'Was u vanmiddag in het dorp?', a: 'Nee, ik ben de hele middag hier geweest, met mevrouw McTavish. Ach, die arme Munro.' }
      ] },
      rory: { at: 'herberg', intro: 'Kapitein Kinloch speelt darts in het Verdronken Hert.', questions: [
        { id: 'r1', q: 'Waar was u tussen drie en half vier?', a: 'Hier, darts met Miss Baird en de herbergier. Ik verloor drie keer. Ze gooit als een kanonnier.', gives: 'darts' }
      ] },
      isla: { at: 'herberg', intro: 'Miss Baird gooit een pijltje in de roos.', questions: [
        { id: 'i1', q: 'Heeft u vanmiddag foto\'s gemaakt?', a: 'Om tien over drie, van de dorpsstraat in de sneeuw. Kijk: daar loopt iemand in een lange zwarte jas naar de smidse. Ik zag het pas bij het ontwikkelen.', gives: 'foto_straat' }
      ] },
      callum: { at: 'kennels', intro: 'Callum geeft de honden hun avondeten.', questions: [
        { id: 'c1', q: 'Waar was u tussen drie en half vier?', a: 'Op jacht op de heide, met de laird en twee drijvers. Pas om vier uur terug.', gives: 'jacht' },
        { id: 'c2', q: 'Waren de honden mee?', a: 'Allemaal. Ze waren de hele middag bij ons op de heide.', gives: 'honden_mee' }
      ] }
    },
    places: {
      smidse: { text: 'Het vuur gloeit nog na. Hamish Munro ligt bij het aambeeld. Naast hem ligt de grote claymore van de clan.', clues: ['wond', 'zwaard', 'roet'], more: [{ requires: 'collecte', clue: 'rekeningboek', text: 'Je bladert door het rekeningboek van de smid.' }] },
      pastorie: { text: 'In de kachel brandt geen vuur. Het is er koud.', clues: ['koude_kachel'] },
      hal: { text: 'Het zilver glimt op lange tafels.', clues: [] },
      herberg: { text: 'Pijltjes in het bord, bier op de toog.', clues: [] },
      kennels: { text: 'De honden schrokken hun eten naar binnen.', clues: [] },
      wijnkelder: { text: 'De whiskykaraf staat vol op de plank.', clues: ['karaf_ok'] },
    },
    clues: {
      wond: { title: 'Een lange snee', kind: 'spoor', text: 'Munro werd getroffen door een lang, zwaar lemmet. Geen klap van een steen, geen beet, geen gif.', excludes: ['w:curling', 'w:deerhound', 'w:haggis', 'w:sgian'] },
      zwaard: { title: 'Bloed op de kling', kind: 'voorwerp', text: 'Op de kling van de claymore zit bloed, haastig afgeveegd met een doek.' },
      roet: { title: 'Roet op het gevest', kind: 'spoor', text: 'Op het gevest van het zwaard staan vingerafdrukken van roet. Wie het vasthield, had zwarte vingers.' },
      roetvingers: { title: 'Zwarte vingertoppen', kind: 'voorwerp', text: 'De vingertoppen van de dominee zijn zwart van roet. Hij zegt dat hij de kachel aanmaakte.' },
      koude_kachel: { title: 'Een koude kachel', kind: 'spoor', text: 'De kachel in de pastorie is koud en schoon. Hier is vandaag geen vuur aangemaakt.' },
      dom_alleen: { title: 'Alleen in de pastorie', kind: 'getuige', text: 'De dominee zegt dat hij tussen drie en half vier alleen aan zijn preek werkte.' },
      collecte: { title: 'De collecte klopt niet', kind: 'getuige', text: 'Munro zat in de kerkenraad en ontdekte dat er elke week geld uit de collecte verdween.' },
      rekeningboek: { title: 'Het rekeningboek', kind: 'brief', text: 'Munro noteerde: "Collecte 3 weken nageteld. Telkens 2 pond te weinig. Na de dienst gaat de schaal naar de pastorie. Morgen vraag ik het hem."' },
      foto_straat: { title: 'Een lange zwarte jas', kind: 'foto', text: 'Op de foto van tien over drie loopt iemand in een lange zwarte jas en met een breedgerande hoed naar de smidse.' },
      zilver: { title: 'Het zilver', kind: 'getuige', text: 'Mevrouw McTavish en Lady Euphemia waren de hele middag samen in de hal.', excludes: ['s:agnes', 's:euphemia'] },
      darts: { title: 'Darts in de herberg', kind: 'getuige', text: 'De kapitein en Miss Baird speelden van drie tot vier darts in de herberg.', excludes: ['s:rory', 's:isla'] },
      jacht: { title: 'Op de heide', kind: 'getuige', text: 'Callum was de hele middag met de laird op jacht en kwam pas om vier uur terug.', excludes: ['s:callum'] },
      honden_mee: { title: 'De honden waren mee', kind: 'getuige', text: 'Alle honden waren de hele middag mee op de heide.' },
      karaf_ok: { title: 'De volle karaf', kind: 'voorwerp', text: 'De whiskykaraf staat vol en heel op de plank.', excludes: ['w:karaf'] }
    },
    solved: 'Dominee Gilchrist nam al maanden geld uit de collecte, voor het lekkende kerkdak. Munro telde na en wilde hem ermee confronteren. Om tien over drie liep de dominee in zijn lange zwarte jas naar de smidse. Ze kregen ruzie, en de dominee greep het zwaard van het aambeeld. Zijn handschoenen verborgen het roet aan zijn vingers, maar de kachel in de pastorie was koud.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'burns', title: 'Burns-avond in het Verdronken Hert', level: 'Makkelijk', number: 10,
    teaser: 'Tijdens het voorlezen van een gedicht valt een gast om. Er ging maar één haggis rond.',
    intro: [
      'Oudejaarsavond, negen uur. In het Verdronken Hert lezen de dorpelingen gedichten van Robert Burns voor. Er staat een dampende haggis op tafel, binnengebracht met doedelzak en al.',
      'Archibald Lennox, een rijke koopman uit Glasgow, staat op om "To a Haggis" voor te dragen. Na drie regels grijpt hij naar zijn keel en valt om.',
      'De dokter zegt meteen: vergif. Maar iedereen heeft van dezelfde haggis gegeten. Hoe kan dat?'
    ],
    start: 'herberg', startTime: 21 * 60 + 15, goodTime: 23 * 60 + 30,
    victim: 'Archibald Lennox',
    solution: { s: 'isla', w: 'haggis', r: 'herberg', motive: 'foto' },
    motives: [
      { id: 'foto', text: 'Lennox wilde haar foto\'s als zijn eigen werk verkopen' },
      { id: 'liefde', text: 'Een gebroken verloving' },
      { id: 'geld', text: 'Lennox was haar geld schuldig' },
      { id: 'erf', text: 'Een ruzie over een erfenis' }
    ],
    hints: [
      'Iedereen at van de haggis, maar kreeg iedereen hetzelfde stuk?',
      'Wie sneed de haggis aan, en wie bracht Lennox zijn bord?',
      'Kijk wat Miss Baird in haar tas heeft voor het ontwikkelen van foto\'s.'
    ],
    people: {
      isla: { at: 'herberg', intro: 'Miss Baird zit bij het raam. Haar tas met fotospullen staat op de grond.', questions: [
        { id: 'i1', q: 'Kende u meneer Lennox?', a: 'Hij kocht mijn foto\'s van de Hooglanden. Voor een prikje.', gives: 'kende' },
        { id: 'i2', q: 'U bracht hem zijn bord?', a: 'Hij was de gast van eer. Ik wilde aardig zijn.', requires: 'bord' },
        { id: 'i3', q: 'Wat zit er in dat flesje in uw tas?', a: '"Cyaankali, voor het fixeren van foto\'s. Iedere fotograaf heeft het." Ze kijkt weg.', requires: 'flesje' }
      ] },
      agnes: { at: 'herberg', intro: 'Mevrouw McTavish hielp vanavond in de keuken van de herberg.', questions: [
        { id: 'a1', q: 'Wie sneed de haggis aan?', a: 'Ik, met het grote mes. Iedereen kreeg een stuk van dezelfde haggis. Behalve meneer Lennox: Miss Baird nam zijn bord mee en bracht het zelf naar hem toe.', gives: 'bord' },
        { id: 'a2', q: 'Heeft u zelf ook gegeten?', a: 'Natuurlijk. En ik voel me kiplekker.', gives: 'zelf_gegeten' }
      ] },
      rory: { at: 'herberg', intro: 'Kapitein Kinloch staat bij de doedelzakspeler.', questions: [
        { id: 'r1', q: 'Waar was u toen de haggis werd uitgedeeld?', a: 'Aan de andere kant van de zaal, bij de doedelzak. Ik ben niet bij de tafel van Lennox geweest.', gives: 'rory_ver' }
      ] },
      euphemia: { at: 'hal', intro: 'Lady Euphemia bleef vanavond op het kasteel.', questions: [
        { id: 'e1', q: 'Was u bij de Burns-avond?', a: 'Nee, ik ben de hele avond op het kasteel gebleven, met de laird. Gedichten in een kroeg, dat is niets voor mij.', gives: 'kasteel' }
      ] },
      ebenezer: { at: 'kapel', intro: 'De dominee bereidt de nachtdienst voor.', questions: [
        { id: 'd1', q: 'Was u bij de Burns-avond?', a: 'Burns was een zondaar. Ik zat hier, en de koster kan dat bevestigen.', gives: 'koster' }
      ] },
      callum: { at: 'kennels', intro: 'Callum zit bij een zieke hond.', questions: [
        { id: 'c1', q: 'Waar was u vanavond?', a: 'Hier. Mijn beste teef is ziek, ik ben niet van haar zijde geweken. De honden ook niet: die liggen allemaal hier.', gives: 'zieke_hond' }
      ] }
    },
    places: {
      herberg: { text: 'Lange tafels, de halve haggis nog op het bord, en meneer Lennox op de grond bij zijn stoel. Een tas met fotospullen staat bij het raam.', clues: ['vergif', 'haggis_rest'], more: [{ requires: 'bord', clue: 'flesje', text: 'Met toestemming van de herbergier kijk je in de tas bij het raam.' }] },
      hal: { text: 'Op het kasteel is het stil.', clues: [] },
      kapel: { text: 'De koster poetst de kandelaars.', clues: [] },
      kennels: { text: 'Een zieke hond ligt onder een deken.', clues: [] },
      wapenkamer: { text: 'Alles hangt op zijn plek.', clues: ['wapens_ok'] },
      wijnkelder: { text: 'De karaf staat vol op de plank.', clues: ['karaf_ok'] },
      botenhuis: { text: 'De curlingstenen liggen in de kist.', clues: ['stenen_ok'] }
    },
    clues: {
      vergif: { title: 'Bittere amandelen', kind: 'spoor', text: 'De dokter ruikt bittere amandelen aan de lippen van Lennox. Vergif, geen wond en geen klap.' },
      haggis_rest: { title: 'Het bord van Lennox', kind: 'voorwerp', text: 'Op het bord van Lennox ligt nog een hap haggis. Die ruikt ook naar bittere amandelen. De rest van de haggis op tafel ruikt gewoon.' },
      bord: { title: 'Het bord van de gast', kind: 'getuige', text: 'Iedereen kreeg haggis van dezelfde schaal. Alleen het bord van Lennox werd door Miss Baird zelf naar hem gebracht.' },
      flesje: { title: 'Een flesje uit de tas', kind: 'voorwerp', text: 'In de fototas van Miss Baird zit een flesje cyaankali, voor het fixeren van foto\'s. Het is half leeg.' },
      kende: { title: 'Foto\'s voor een prikje', kind: 'getuige', text: 'Miss Baird verkocht haar foto\'s van de Hooglanden aan Lennox, voor heel weinig geld.' },
      zelf_gegeten: { title: 'Kiplekker', kind: 'getuige', text: 'Mevrouw McTavish at zelf van de haggis en voelt zich prima. Zij sneed alleen aan, het bord van Lennox heeft ze niet aangeraakt.', excludes: ['s:agnes'] },
      rory_ver: { title: 'Bij de doedelzak', kind: 'getuige', text: 'De kapitein stond de hele tijd aan de andere kant van de zaal. Meerdere gasten bevestigen dat.', excludes: ['s:rory'] },
      kasteel: { title: 'Op het kasteel', kind: 'getuige', text: 'Lady Euphemia bleef de hele avond op het kasteel.', excludes: ['s:euphemia'] },
      koster: { title: 'De koster', kind: 'getuige', text: 'De koster bevestigt dat de dominee de hele avond in de kapel was.', excludes: ['s:ebenezer'] },
      zieke_hond: { title: 'Een zieke hond', kind: 'getuige', text: 'Callum en alle honden waren de hele avond in de kennels.', excludes: ['s:callum', 'w:deerhound'] },
      wapens_ok: { title: 'Alles op zijn plek', kind: 'spoor', text: 'De claymore en de sgian-dubh hangen schoon op hun plek.', excludes: ['w:claymore', 'w:sgian'] },
      karaf_ok: { title: 'De volle karaf', kind: 'voorwerp', text: 'De whiskykaraf staat vol in de kelder.', excludes: ['w:karaf'] },
      stenen_ok: { title: 'Acht stenen', kind: 'voorwerp', text: 'Alle curlingstenen liggen droog in de kist.', excludes: ['w:curling'] }
    },
    solved: 'Archibald Lennox kocht de foto\'s van Miss Baird voor een prikje en verkocht ze in Glasgow onder zijn eigen naam, als groot kunstenaar. Op de Burns-avond nam ze zijn bord, deed er een paar druppels cyaankali uit haar fototas over, en bracht het hem met een glimlach. De rest van de haggis was helemaal in orde. Daarom bleef iedereen gezond, behalve hij.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'blaffen', title: 'Het blaffen dat stopte', level: 'Moeilijk', number: 11,
    teaser: 'De honden blaften de hele nacht. Behalve tien minuten rond twee uur.',
    intro: [
      'Nieuwjaarsnacht, kwart over twee. De honden van Dunmorrach blaffen al de hele nacht, van het vuurwerk en de doedelzakken.',
      'Maar rond twee uur werd het tien minuten stil. Toen het blaffen weer begon, lag hondenkoopman Silas Crane uit Aberdeen dood in de kennels. Hij was gekomen om de beste deerhounds te kopen.',
      'Honden blaffen naar vreemden. Wie kenden ze zo goed dat ze stil bleven?'
    ],
    start: 'kennels', startTime: 26 * 60 + 15, goodTime: 29 * 60 + 30,
    victim: 'Silas Crane',
    solution: { s: 'agnes', w: 'sgian', r: 'kennels', motive: 'hond' },
    motives: [
      { id: 'hond', text: 'Crane wilde haar lievelingshond kopen en meenemen' },
      { id: 'geld', text: 'Crane betaalde een oude schuld niet terug' },
      { id: 'liefde', text: 'Een verloren liefde uit Aberdeen' },
      { id: 'chantage', text: 'Crane chanteerde iemand' }
    ],
    hints: [
      'De honden bleven stil. Wie voert ze elke dag?',
      'Er ligt iets in het stro dat niet van een hond is. Kijk goed.',
      'De wapenkamer is op slot. Wie heeft er een sleutel? Callum weet het.'
    ],
    people: {
      agnes: { at: 'hal', intro: 'Mevrouw McTavish poetst glazen. Op haar schort zitten hondenharen.', questions: [
        { id: 'a1', q: 'Waar was u rond twee uur?', a: 'In de keuken, de vaat. Alleen, iedereen was aan het feesten.', gives: 'agnes_keuken' },
        { id: 'a2', q: 'Wie voert de honden?', a: 'Ik breng ze elke avond de restjes uit de keuken. Vooral Morag, de oude teef. Ze is als een kind voor me.', requires: 'stilte', gives: 'voert' },
        { id: 'a3', q: 'Crane wilde Morag kopen.', a: 'Haar handen trillen. "Hij zei dat hij haar zou laten fokken tot ze erbij neerviel. Ze is twaalf, inspecteur. Twaalf."', requires: 'koopbrief' }
      ] },
      callum: { at: 'kennels', intro: 'Callum zit gehurkt bij de honden en kalmeert ze.', questions: [
        { id: 'c1', q: 'Waarom waren de honden stil?', a: 'Ze blaffen naar iedereen die ze niet kennen. Ze zwegen dus voor iemand die ze goed kennen. Iemand die ze dagelijks ziet.', gives: 'stilte' },
        { id: 'c2', q: 'Waar was u rond twee uur?', a: 'Bij het vuurwerk op de binnenplaats, met de kapitein. We hebben samen de pijlen aangestoken.', gives: 'vuurwerk' },
        { id: 'c3', q: 'Wie heeft een sleutel van de wapenkamer?', a: 'De laird, ik, en de huishoudster. Zij poetst er elke week het zilver van de gevesten.', gives: 'sleutels' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch ruikt naar buskruit.', questions: [
        { id: 'r1', q: 'Waar was u rond twee uur?', a: 'Vuurwerk afsteken, met Callum. Mijn mouw is nog geschroeid.' }
      ] },
      euphemia: { at: 'hal', intro: 'Lady Euphemia danst een reel met de dominee.', questions: [
        { id: 'e1', q: 'Waar was u rond twee uur?', a: 'Dansen, inspecteur. Met de dominee, de hele nacht, al vond hij het geen gepaste bezigheid.', gives: 'dans' }
      ] },
      ebenezer: { at: 'hal', intro: 'De dominee hijgt na de dans.', questions: [
        { id: 'd1', q: 'Waar was u rond twee uur?', a: 'Ik werd tot dansen gedwongen door Lady Euphemia. Iedereen heeft ons gezien.' }
      ] },
      isla: { at: 'tuin', intro: 'Miss Baird fotografeert het vuurwerk vanaf de tuinmuur.', questions: [
        { id: 'i1', q: 'Waar was u rond twee uur?', a: 'Hier op de muur. Kijk: deze plaat nam ik om twee uur precies, met de klok in beeld. En daar, bij de keukendeur, loopt iemand met een schort naar de kennels.', gives: 'foto_schort' }
      ] }
    },
    places: {
      kennels: { text: 'Warme stallen, onrustige honden. In het stro bij het hok van Morag ligt Silas Crane.', clues: ['wond', 'stro'], more: [{ requires: 'stilte', clue: 'koopbrief', text: 'Je doorzoekt de jaszakken van Crane.' }] },
      wapenkamer: { requires: 'sleutels', locked: 'De wapenkamer zit op slot. Wie heeft er een sleutel?', text: 'Met de sleutel van Callum open je de wapenkamer. Alles glimt, net gepoetst.', clues: ['lege_schede', 'claymore_ok'] },
      hal: { text: 'De Grote Hal, vol muziek en dansende gasten.', clues: [] },
      tuin: { text: 'Op de tuinmuur staat een statief.', clues: [] },
      wijnkelder: { text: 'De karaf staat vol op de plank.', clues: ['karaf_ok'] },
      botenhuis: { text: 'De curlingstenen liggen in de kist.', clues: ['stenen_ok'] }
    },
    clues: {
      wond: { title: 'Een korte steek', kind: 'spoor', text: 'Crane is gestoken met een kort, scherp mes. Geen beet, geen klap, geen gif.', excludes: ['w:deerhound', 'w:haggis'] },
      stro: { title: 'Een kraal in het stro', kind: 'voorwerp', text: 'In het stro ligt een zwarte kraal van git, het soort dat op een rouwbroche zit. En een spoor van keukenzeep.' },
      koopbrief: { title: 'De koopbrief', kind: 'brief', text: 'In Cranes jas: een koopbrief voor "Morag, deerhound, 12 jaar, voor de fokkerij". Getekend door de laird, morgen op te halen.' },
      stilte: { title: 'Stil voor een bekende', kind: 'getuige', text: 'Callum: de honden zwijgen alleen voor iemand die ze elke dag zien.' },
      voert: { title: 'De restjes', kind: 'getuige', text: 'Mevrouw McTavish voert de honden elke avond. Morag, de oude teef, is als een kind voor haar.' },
      agnes_keuken: { title: 'Alleen in de keuken', kind: 'getuige', text: 'Mevrouw McTavish zegt dat ze rond twee uur alleen de vaat deed in de keuken.' },
      foto_schort: { title: 'Een schort om twee uur', kind: 'foto', text: 'Op de foto van twee uur precies loopt iemand met een witte schort en een git-broche van de keukendeur naar de kennels. Miss Baird stond zelf achter de camera.', excludes: ['s:isla'] },
      vuurwerk: { title: 'Het vuurwerk', kind: 'getuige', text: 'Callum en de kapitein staken rond twee uur samen vuurwerk af op de binnenplaats.', excludes: ['s:callum', 's:rory'] },
      dans: { title: 'Een reel', kind: 'getuige', text: 'Lady Euphemia en de dominee dansten de hele nacht in de hal, voor ieders ogen.', excludes: ['s:euphemia', 's:ebenezer'] },
      sleutels: { title: 'Drie sleutels', kind: 'getuige', text: 'Een sleutel van de wapenkamer hebben de laird, Callum en de huishoudster. Callum leent je de zijne.' },
      lege_schede: { title: 'Een lege schede', kind: 'voorwerp', text: 'In het rek ligt de schede van een sgian-dubh, maar het mesje zelf is weg. Op het rek ligt een poetsdoek die naar keukenzeep ruikt.' },
      claymore_ok: { title: 'De claymore', kind: 'voorwerp', text: 'De claymore hangt glimmend gepoetst aan de muur. Niemand heeft hem gebruikt.', excludes: ['w:claymore'] },
      karaf_ok: { title: 'De volle karaf', kind: 'voorwerp', text: 'De whiskykaraf staat vol in de kelder.', excludes: ['w:karaf'] },
      stenen_ok: { title: 'Acht stenen', kind: 'voorwerp', text: 'Alle curlingstenen liggen droog in de kist.', excludes: ['w:curling'] }
    },
    solved: 'De laird had Morag, de oude deerhound, verkocht aan Silas Crane voor de fokkerij. Mevrouw McTavish voerde Morag al twaalf jaar en kon het niet verdragen. Ze nam de sgian-dubh uit de wapenkamer, waar ze elke week poetste, en liep om twee uur met haar schort nog aan naar de kennels. De honden kenden haar en bleven stil. Maar ze verloor een kraal van haar git-broche, en Miss Baird had haar op de foto.'
  });

  // ==================================================================
  // De lange schaduw van Dunmorrach – drie hoofdstukken
  // ==================================================================
  const SERIES = 'schaduw';

  CASES.push({
    id: 'schaduw1', series: SERIES, chapter: 1, title: 'De lange schaduw I: De avond', level: 'Normaal', number: 12,
    teaser: 'De rentmeester ligt dood in het botenhuis. Het is het begin van een lange nacht.',
    intro: [
      'Oudejaarsavond, half negen. Fergus Ballantyne, de rentmeester van het landgoed, beheert al twintig jaar de pachten en de boeken van Dunmorrach.',
      'Om acht uur liep hij naar het botenhuis, "voor een afspraak". Een uur later vond de veerman hem daar, tussen de netten.',
      'Dit is het eerste hoofdstuk van een lange zaak. Wat je vannacht ontdekt, neem je mee naar de volgende hoofdstukken.'
    ],
    start: 'botenhuis', startTime: 20 * 60 + 30, goodTime: 23 * 60 + 30,
    victim: 'Fergus Ballantyne',
    solution: { s: 'euphemia', w: 'sgian', r: 'botenhuis', motive: 'chantage' },
    motives: [
      { id: 'chantage', text: 'Ballantyne chanteerde haar met haar schulden' },
      { id: 'pacht', text: 'Een ruzie over de pacht' },
      { id: 'liefde', text: 'Een geheime liefde' },
      { id: 'erfenis', text: 'De erfenis van de laird' }
    ],
    hints: [
      'Wie had er om acht uur een afspraak met Ballantyne? Er ligt een briefje.',
      'Lady Euphemia speelt graag kaart in Edinburgh. Vraag de kapitein wat hij daarvan weet.',
      'Ballantyne bewaarde zijn papieren in de pastorie, bij zijn oude vriend de dominee.'
    ],
    people: {
      euphemia: { at: 'hal', intro: 'Lady Euphemia staart in het vuur. Haar zakmesje van parelmoer ontbreekt aan haar ketting.', questions: [
        { id: 'e1', q: 'Waar was u om acht uur?', a: 'Een wandeling langs het loch. De lucht was zo helder.', gives: 'wandeling' },
        { id: 'e2', q: 'U had schulden in Edinburgh.', a: '"Iedereen speelt kaart in Edinburgh, inspecteur." Ze knippert snel met haar ogen.', requires: 'schulden' },
        { id: 'e3', q: 'Ballantyne vroeg u om geld.', a: 'Ze barst in tranen uit. "Elke maand meer. Hij zou het de laird vertellen. Ik wilde alleen dat het ophield."', requires: 'brief_ballantyne' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch leest de krant.', questions: [
        { id: 'r1', q: 'Waar was u om acht uur?', a: 'Hier, kaarten met de dominee en mevrouw McTavish. Ik won, voor de verandering.', gives: 'kaartavond' },
        { id: 'r2', q: 'Weet u iets van Lady Euphemia\'s zaken?', a: 'In Edinburgh vertelt men dat ze vorig jaar duizend pond verloor aan de kaarttafel. De laird weet van niets.', gives: 'schulden' }
      ] },
      ebenezer: { at: 'pastorie', intro: 'De dominee zit met een grootboek op schoot. Hij slaat het snel dicht als je binnenkomt.', questions: [
        { id: 'd1', q: 'Waar was u om acht uur?', a: 'Op het kasteel, kaarten met de kapitein. Om negen uur ben ik hierheen gelopen.', gives: 'kaartavond' },
        { id: 'd2', q: 'Bewaarde Ballantyne hier papieren?', a: '"Fergus was een oude vriend." Hij geeft je een bundel brieven, maar het grootboek houdt hij op schoot. "Dat is van de kerk."', gives: 'brief_ballantyne' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish ruimt de speeltafel op.', questions: [
        { id: 'a1', q: 'Heeft u Lady Euphemia vanavond gezien?', a: 'Om kwart voor acht ging ze naar buiten, met haar donkere mantel. Pas om half negen kwam ze terug, en ze waste lang haar handen.', gives: 'handen' }
      ] },
      callum: { at: 'kennels', intro: 'Callum geeft de honden water.', questions: [
        { id: 'c1', q: 'Waar was u om acht uur?', a: 'Hier, met de honden en de staljongen. Ze waren onrustig van het vuurwerk in het dorp.', gives: 'kennels_alibi' }
      ] },
      isla: { at: 'herberg', intro: 'Miss Baird drinkt warme punch.', questions: [
        { id: 'i1', q: 'Waar was u om acht uur?', a: 'Hier in de herberg, met mijn platen. De herbergier en zijn vrouw zaten bij me.', gives: 'herberg_alibi' }
      ] }
    },
    places: {
      botenhuis: { text: 'Tussen de netten ligt Fergus Ballantyne. Op de vloer, in een plas gesmolten sneeuw, ligt een opgevouwen briefje.', clues: ['wond', 'briefje', 'parelmoer'] },
      pastorie: { text: 'Een studeerkamer met stapels papier. Op het bureau ligt een groot grootboek.', clues: [] },
      hal: { text: 'De speeltafel staat nog vol kaarten.', clues: [] },
      kennels: { text: 'De honden drinken onrustig.', clues: [] },
      herberg: { text: 'Warme punch en vrolijke muziek.', clues: [] },
      wapenkamer: { text: 'De claymore hangt op zijn plek.', clues: ['claymore_ok'] },
      wijnkelder: { text: 'De karaf staat vol.', clues: ['karaf_ok'] }
    },
    clues: {
      wond: { title: 'Een kleine steek', kind: 'spoor', text: 'Ballantyne is gestoken met een klein mes. Geen klap van een steen, geen gif, geen beet.', excludes: ['w:curling', 'w:haggis', 'w:deerhound'] },
      briefje: { title: 'Een afspraak', kind: 'brief', text: '"Om acht uur in het botenhuis. Ik breng wat u vraagt. E." Het papier ruikt naar lavendel.' },
      parelmoer: { title: 'Een stukje parelmoer', kind: 'voorwerp', text: 'Bij het lichaam ligt een splinter parelmoer, afgebroken van het heft van een sgian-dubh. Een damesmodel.' },
      wandeling: { title: 'Een wandeling', kind: 'getuige', text: 'Lady Euphemia zegt dat ze om acht uur alleen langs het loch wandelde.' },
      handen: { title: 'Lang handen wassen', kind: 'getuige', text: 'Mevrouw McTavish zag Lady Euphemia om kwart voor acht vertrekken en om half negen terugkomen. Ze waste lang haar handen.' },
      schulden: { title: 'Duizend pond', kind: 'getuige', text: 'Lady Euphemia verloor vorig jaar in Edinburgh duizend pond aan de kaarttafel. De laird weet het niet.' },
      brief_ballantyne: { title: 'De brieven van Ballantyne', kind: 'brief', text: 'Kopieën van brieven aan Lady Euphemia: "Vijftig pond deze maand, of de laird hoort van Edinburgh." Onderaan in een ander handschrift: "Goed zo, Fergus. E.G."' },
      kaartavond: { title: 'De kaartavond', kind: 'getuige', text: 'De kapitein, de dominee en mevrouw McTavish speelden van zeven tot negen kaart in de hal.', excludes: ['s:rory', 's:ebenezer', 's:agnes'] },
      kennels_alibi: { title: 'Bij de honden', kind: 'getuige', text: 'Callum was de hele avond met de staljongen bij de honden.', excludes: ['s:callum'] },
      herberg_alibi: { title: 'Punch in de herberg', kind: 'getuige', text: 'Miss Baird zat de hele avond met de herbergier en zijn vrouw in de herberg.', excludes: ['s:isla'] },
      claymore_ok: { title: 'De claymore', kind: 'voorwerp', text: 'De claymore hangt stoffig op zijn plek.', excludes: ['w:claymore'] },
      karaf_ok: { title: 'De volle karaf', kind: 'voorwerp', text: 'De whiskykaraf staat vol in de kelder.', excludes: ['w:karaf'] }
    },
    solved: 'Ballantyne chanteerde Lady Euphemia al maanden met haar speelschulden. Om acht uur zou ze hem in het botenhuis betalen, maar ze nam haar kleine sgian-dubh met parelmoer mee in plaats van geld. Zaak gesloten? Niet helemaal. Onder Ballantyne\'s brieven stond in een ander handschrift: "Goed zo, Fergus. E.G." Iemand anders wist van de chantage, en had er plezier in. Wie is E.G.?'
  });

  CASES.push({
    id: 'schaduw2', series: SERIES, chapter: 2, after: 'schaduw1', title: 'De lange schaduw II: De nacht', level: 'Normaal', number: 13,
    teaser: 'Lady Euphemia zit opgesloten. Om drie uur valt er een tweede slachtoffer: het dienstmeisje dat te veel wist.',
    intro: [
      'Nieuwjaarsnacht, kwart over drie. Lady Euphemia zit onder bewaking in de bibliotheek. Je dacht dat de nacht voorbij was.',
      'Toen klonk er een gil uit de kapel. Morag Innes, het jonge dienstmeisje dat de brieven van Ballantyne altijd naar de post bracht, ligt bij het altaar.',
      'Lady Euphemia kan het niet geweest zijn. Wie is E.G., en waarom moest Morag zwijgen?'
    ],
    start: 'kapel', startTime: 27 * 60 + 15, goodTime: 30 * 60,
    victim: 'Morag Innes',
    solution: { s: 'ebenezer', w: 'karaf', r: 'kapel', motive: 'zwijgen' },
    motives: [
      { id: 'zwijgen', text: 'Morag wist wie de partner van Ballantyne was' },
      { id: 'diefstal', text: 'Morag had iets gestolen' },
      { id: 'liefde', text: 'Een jaloerse minnaar' },
      { id: 'wraak', text: 'Wraak voor Ballantyne' }
    ],
    hints: [
      'E.G. Wie in het dorp heeft die voorletters? Kijk naar de namen van de verdachten.',
      'Morag bracht brieven naar de post. Haar vriendin in de keuken weet meer: vraag mevrouw McTavish.',
      'Kristal en whisky: waar komt een karaf vandaan, en wie nam er een mee naar de kapel?'
    ],
    people: {
      euphemia: { at: 'bibliotheek', intro: 'Lady Euphemia zit onder bewaking. Ze is bleek, maar kalm.', questions: [
        { id: 'e1', q: 'Wie wist nog meer van Ballantyne\'s chantage?', a: '"Fergus zei eens: \'Ik doe dit niet alleen, milady. Ik heb een stille vennoot met een hoge positie.\' Ik dacht dat hij blufte."', gives: 'vennoot' },
        { id: 'e2', q: 'Waar was u om drie uur?', a: 'Hier, inspecteur. Met uw agent aan de deur. Waar anders?', gives: 'bewaakt' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish huilt zachtjes in een zakdoek.', questions: [
        { id: 'a1', q: 'Wat deed Morag voor Ballantyne?', a: 'Ze bracht zijn brieven naar de post. Gisteren zei ze tegen mij: "Ik heb er één gelezen, Agnes. Het geld ging niet naar meneer Ballantyne alleen. Ik weet naar wie." Ze was doodsbang.', gives: 'morag_wist' },
        { id: 'a2', q: 'Waar was u om drie uur?', a: 'In de keuken, met de kapitein, die om koffie kwam. We hoorden samen de gil.', gives: 'keuken_koffie' },
        { id: 'a3', q: 'Mist er iets uit het huis?', a: 'De tweede whiskykaraf, de kleine van de pastorie-avond. De dominee nam hem gisteren mee, "voor de wijn van het avondmaal".', gives: 'karaf_mee' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch drinkt sterke koffie.', questions: [
        { id: 'r1', q: 'Waar was u om drie uur?', a: 'In de keuken, koffie halen bij mevrouw McTavish. Ik heb haar geen moment uit het oog verloren.' }
      ] },
      ebenezer: { at: 'pastorie', intro: 'De dominee is net binnen. Zijn jas is nat en zijn manchet is vochtig.', questions: [
        { id: 'd1', q: 'Waar was u om drie uur?', a: 'Hier, in gebed. Ik heb de pastorie niet verlaten.', gives: 'gebed' },
        { id: 'd2', q: 'Wat is uw volledige naam, dominee?', a: '"Ebenezer… Gilchrist." Hij kijkt naar de grond.', requires: 'vennoot', gives: 'voorletters' },
        { id: 'd3', q: 'Uw manchet ruikt naar whisky.', a: '"Wijn van het avondmaal." Maar het ruikt naar turf en rook, zoals de whisky van de laird.', requires: 'scherf' }
      ] },
      callum: { at: 'kennels', intro: 'Callum houdt de wacht bij de honden.', questions: [
        { id: 'c1', q: 'Waar was u om drie uur?', a: 'Hier, met de honden en uw tweede agent, die het koud had.', gives: 'kennels_agent' },
        { id: 'c2', q: 'Heeft u iemand gezien?', a: 'Om tien voor drie ging er licht aan in de kapel. Een lantaarn, vanaf de kant van de pastorie.', gives: 'lantaarn' }
      ] },
      isla: { at: 'herberg', intro: 'Miss Baird slaapt half boven haar punch.', questions: [
        { id: 'i1', q: 'Waar was u om drie uur?', a: 'Hier, slapend aan tafel. De herbergier heeft een deken over me gelegd.', gives: 'slapend' }
      ] }
    },
    places: {
      kapel: { text: 'Bij het altaar ligt Morag Innes. De kaarsen branden nog. Het ruikt naar whisky.', clues: ['wond', 'scherf'], more: [{ requires: 'morag_wist', clue: 'zakje', text: 'Je kijkt in de schortzak van Morag.' }] },
      pastorie: { text: 'Natte voetsporen lopen van de deur naar de kachel.', clues: ['sporen'], more: [{ requires: 'voorletters', clue: 'grootboek', text: 'Nu je weet wie E.G. is, vraag je naar het grootboek op het bureau.' }] },
      bibliotheek: { text: 'Een agent bewaakt de deur.', clues: [] },
      hal: { text: 'De lampen branden laag.', clues: [] },
      kennels: { text: 'Een agent warmt zijn handen bij een lantaarn.', clues: [] },
      herberg: { text: 'Bijna leeg. Miss Baird slaapt aan een tafeltje.', clues: [] },
      wapenkamer: { text: 'Alle wapens hangen schoon op hun plek.', clues: ['wapens_ok'] },
      botenhuis: { text: 'Het botenhuis is verzegeld. De curlingstenen liggen in de kist.', clues: ['stenen_ok'] }
    },
    clues: {
      wond: { title: 'Een klap met glas', kind: 'spoor', text: 'Morag werd geslagen met iets van glas. Geen mes, geen steen, geen beet, geen gif.', excludes: ['w:sgian', 'w:curling', 'w:deerhound', 'w:haggis', 'w:claymore'] },
      scherf: { title: 'Een geslepen scherf', kind: 'voorwerp', text: 'Onder de kerkbank ligt een scherf van een geslepen whiskykaraf. Hij ruikt naar turf en rook.' },
      zakje: { title: 'Een verfrommelde brief', kind: 'brief', text: 'In Morags schort: een brief van Ballantyne. "Uw deel van deze maand, 30 pond. Ik hoop dat het dak er goed van wordt. F."' },
      vennoot: { title: 'Een stille vennoot', kind: 'getuige', text: 'Ballantyne had volgens Lady Euphemia "een stille vennoot met een hoge positie".' },
      morag_wist: { title: 'Morag wist het', kind: 'getuige', text: 'Morag las een brief en wist naar wie het chantagegeld ging. Ze was doodsbang.' },
      karaf_mee: { title: 'De kleine karaf', kind: 'getuige', text: 'De dominee nam gisteren de kleine whiskykaraf mee naar de pastorie, "voor de wijn van het avondmaal".' },
      lantaarn: { title: 'Licht in de kapel', kind: 'getuige', text: 'Om tien voor drie zag Callum een lantaarn van de pastorie naar de kapel gaan.' },
      gebed: { title: 'In gebed', kind: 'getuige', text: 'De dominee zegt dat hij om drie uur in de pastorie bad en niet buiten is geweest.' },
      sporen: { title: 'Natte voetsporen', kind: 'spoor', text: 'Natte voetsporen lopen van de deur naar de kachel. Er zit een kristalsplinter in de mat.' },
      voorletters: { title: 'E.G.', kind: 'getuige', text: 'Ebenezer Gilchrist: E.G. Dezelfde voorletters als onder de brieven van Ballantyne.' },
      grootboek: { title: 'Het grootboek', kind: 'brief', text: 'Het grootboek van "de kerk" blijkt een kasboek van de chantage: elke maand de helft voor F.B., de helft voor E.G. Voor het dak.' },
      bewaakt: { title: 'Onder bewaking', kind: 'getuige', text: 'Lady Euphemia zat de hele nacht onder bewaking in de bibliotheek.', excludes: ['s:euphemia'] },
      keuken_koffie: { title: 'Koffie in de keuken', kind: 'getuige', text: 'Mevrouw McTavish en de kapitein waren om drie uur samen in de keuken.', excludes: ['s:agnes', 's:rory'] },
      kennels_agent: { title: 'Met de agent', kind: 'getuige', text: 'Callum zat om drie uur met een agent bij de kennels.', excludes: ['s:callum'] },
      slapend: { title: 'Slapend in de herberg', kind: 'getuige', text: 'Miss Baird sliep in de herberg, onder een deken van de herbergier.', excludes: ['s:isla'] },
      wapens_ok: { title: 'Alle wapens schoon', kind: 'spoor', text: 'In de wapenkamer hangt alles schoon op zijn plek.' },
      stenen_ok: { title: 'Acht stenen', kind: 'voorwerp', text: 'Alle curlingstenen liggen droog in de verzegelde kist.' }
    },
    solved: 'E.G. was dominee Ebenezer Gilchrist. Hij was de stille vennoot van Ballantyne en kreeg de helft van het chantagegeld, voor het dak van zijn kerk. Morag had een brief gelezen en wist het. Om drie uur lokte hij haar met een lantaarn naar de kapel en sloeg haar met de kleine whiskykaraf. Maar het verhaal is nog niet uit. Bij het ochtendgloren klinkt er een schreeuw uit de Grote Hal.'
  });

  CASES.push({
    id: 'schaduw3', series: SERIES, chapter: 3, after: 'schaduw2', title: 'De lange schaduw III: Zonsopgang', level: 'Moeilijk', number: 14,
    teaser: 'Bij zonsopgang ligt de dominee zelf dood in de Grote Hal. Iemand wilde geen rechtszaak afwachten.',
    intro: [
      'Nieuwjaarsdag, zes uur, het eerste licht. De dominee zou om zeven uur door de politie uit Inverness worden opgehaald.',
      'Maar toen de agent hem uit de pastorie naar de Grote Hal bracht om te wachten, ging het mis. Even later lag dominee Gilchrist dood onder het grote raam van de hal.',
      'Alle gasten zijn er. Dit is het laatste hoofdstuk: wijs tegenover iedereen aan wie het deed, waarmee en waarom.'
    ],
    start: 'hal', startTime: 30 * 60 + 15, goodTime: 32 * 60 + 30,
    victim: 'Dominee Ebenezer Gilchrist',
    solution: { s: 'callum', w: 'claymore', r: 'hal', motive: 'ontruiming' },
    motives: [
      { id: 'ontruiming', text: 'De dominee en Ballantyne hadden zijn familie van hun land gezet' },
      { id: 'morag', text: 'Wraak voor Morag' },
      { id: 'geld', text: 'Het chantagegeld' },
      { id: 'kerk', text: 'Een ruzie in de kerkenraad' }
    ],
    hints: [
      'De claymore hangt niet meer aan de muur. Wie heeft er vannacht de sleutel van de wapenkamer gehad?',
      'In het grootboek staan niet alleen chantagebedragen. Kijk naar oude bladzijden, van jaren geleden.',
      'De pachters van Glen Ruadh: welke verdachte draagt die naam?'
    ],
    people: {
      callum: { at: 'kennels', intro: 'Callum zit tussen de honden. Zijn handen zijn net gewassen, zijn mouwen nat tot de ellebogen.', questions: [
        { id: 'c1', q: 'Waar was u om zes uur?', a: 'Hier. De honden moesten eten. Ik heb niets gehoord.', gives: 'callum_kennels' },
        { id: 'c2', q: 'Waar komt u vandaan, Callum?', a: 'Hij kijkt je lang aan. "Uit Glen Ruadh, inspecteur. Of wat ervan over is. Daar staan nu schapen."', requires: 'ontruimd', gives: 'glen_ruadh' },
        { id: 'c3', q: 'Uw sleutel van de wapenkamer?', a: '"Die heb ik vannacht aan de agent geleend." Maar aan zijn sleutelbos hangt er nog één: dezelfde baard, nieuw geslepen.', requires: 'claymore_weg' }
      ] },
      euphemia: { at: 'bibliotheek', intro: 'Lady Euphemia staat bij het raam, nog altijd onder bewaking.', questions: [
        { id: 'e1', q: 'Waar was u om zes uur?', a: 'Hier, met de agent. Ik zag door het raam iemand met iets langs over de binnenplaats lopen, van de kennels naar de hal. Een lange man in een geruite plaid.', gives: 'plaid' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch staat bij het lichaam, met zijn hoed in zijn handen.', questions: [
        { id: 'r1', q: 'Wat heeft u gezien?', a: 'Ik kwam binnen met mevrouw McTavish, de dominee lag er al. De agent zat bij de deur in slaap. Er hing een geur van honden.', gives: 'hondengeur' },
        { id: 'r2', q: 'Waar was u vlak voor zes uur?', a: 'In de keuken met mevrouw McTavish. Ontbijt. We kwamen samen binnen.', gives: 'ontbijt' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish dekt het lichaam toe met een tafelkleed.', questions: [
        { id: 'a1', q: 'Waar was u om zes uur?', a: 'In de keuken, met de kapitein. Pap en thee.', gives: 'ontbijt' },
        { id: 'a2', q: 'Kent u de naam Glen Ruadh?', a: '"Een dal achter de heuvels. Zes families zijn daar twaalf jaar geleden van hun land gezet, midden in de winter, voor de schapen. Het was de rentmeester die het regelde. En de dominee preekte dat het Gods wil was."', requires: 'oude_bladzijde', gives: 'ontruimd' }
      ] },
      isla: { at: 'tuin', intro: 'Miss Baird fotografeert de zonsopgang.', questions: [
        { id: 'i1', q: 'Waar was u om zes uur?', a: 'Hier op de tuinmuur, voor de zonsopgang. Twee tuinmannen stonden erbij te kijken.', gives: 'zonsopgang' }
      ] }
    },
    places: {
      hal: { text: 'Het eerste licht valt door het grote raam. Onder het raam ligt de dominee. Op de lege haken aan de muur hing vroeger iets langs.', clues: ['wond', 'haken'] },
      wapenkamer: { requires: 'haken', locked: 'De deur van de wapenkamer is dicht. Je wilt eerst weten wat er in de hal ontbreekt.', text: 'De deur staat op een kier. Een sleutel steekt nog in het slot.', clues: ['claymore_weg', 'wapens_rest'] },
      pastorie: { text: 'Op het bureau ligt het grootboek nog open.', clues: [], more: [{ requires: 'claymore_weg', clue: 'oude_bladzijde', text: 'Je bladert verder terug in het grootboek, jaren terug.' }] },
      kennels: { text: 'De honden eten. Achter het hooi ligt een geruite plaid, nat van de dauw.', clues: [], more: [{ requires: 'plaid', clue: 'plaid_bloed', text: 'Je pakt de plaid uit het hooi.' }] },
      bibliotheek: { text: 'Een agent en Lady Euphemia.', clues: [] },
      tuin: { text: 'Roze licht boven de muur.', clues: [] },
      wijnkelder: { text: 'Een lege plek waar de kleine karaf stond. De grote staat vol.', clues: ['karaf_ok'] }
    },
    clues: {
      slachtoffer: { title: 'Het slachtoffer', kind: 'spoor', text: 'De dominee is zelf het slachtoffer. Hij kan het niet gedaan hebben.', excludes: ['s:ebenezer'] },
      wond: { title: 'Een zware houw', kind: 'spoor', text: 'De dominee werd getroffen door een lang, zwaar zwaard. Geen klein mes, geen glas, geen steen, geen gif.', excludes: ['w:sgian', 'w:karaf', 'w:curling', 'w:haggis'] },
      haken: { title: 'Lege haken', kind: 'voorwerp', text: 'Boven de haard hangen twee lege haken. Daar hing altijd de oude claymore van de clan, voor het feest uit de wapenkamer gehaald.' },
      claymore_weg: { title: 'Het zwaard terug', kind: 'voorwerp', text: 'De claymore hangt weer in de wapenkamer, maar scheef. De kling is nat van het afvegen, en er zitten hondenharen aan het gevest.' },
      wapens_rest: { title: 'De rest van de wapens', kind: 'spoor', text: 'Alle andere wapens hangen droog en stoffig op hun plek.' },
      oude_bladzijde: { title: 'Glen Ruadh, 1875', kind: 'brief', text: 'Een oude bladzijde: "Glen Ruadh ontruimd, zes families. Voor F.B. 200 pond, voor E.G. 200 pond, van de schapenboer uit de Lowlands."' },
      ontruimd: { title: 'Van hun land gezet', kind: 'getuige', text: 'Twaalf jaar geleden werden zes families uit Glen Ruadh van hun land gezet, midden in de winter. De rentmeester regelde het, de dominee zegende het.' },
      glen_ruadh: { title: 'Callum uit Glen Ruadh', kind: 'getuige', text: 'Callum Ruadh komt uit Glen Ruadh. Zijn familie werd van hun land gezet.' },
      plaid: { title: 'Een man in een plaid', kind: 'getuige', text: 'Lady Euphemia zag om zes uur een lange man in een geruite plaid met iets langs van de kennels naar de hal lopen.' },
      plaid_bloed: { title: 'De plaid in het hooi', kind: 'voorwerp', text: 'De geruite plaid uit het hooi heeft bloedvlekken aan de zoom en zit vol hondenharen.' },
      hondengeur: { title: 'Een geur van honden', kind: 'getuige', text: 'In de hal hing een geur van honden, toen de kapitein en mevrouw McTavish binnenkwamen. De honden zelf waren niet in de hal.', excludes: ['w:deerhound'] },
      callum_kennels: { title: 'Bij de honden', kind: 'getuige', text: 'Callum zegt dat hij om zes uur de honden voerde en niets heeft gehoord.' },
      ontbijt: { title: 'Ontbijt in de keuken', kind: 'getuige', text: 'De kapitein en mevrouw McTavish ontbeten om zes uur samen in de keuken.', excludes: ['s:rory', 's:agnes'] },
      zonsopgang: { title: 'De zonsopgang', kind: 'getuige', text: 'Miss Baird stond om zes uur met twee tuinmannen op de tuinmuur.', excludes: ['s:isla'] },
      bewaakt: { title: 'Nog steeds bewaakt', kind: 'getuige', text: 'Lady Euphemia was de hele ochtend onder bewaking in de bibliotheek.', excludes: ['s:euphemia'] },
      karaf_ok: { title: 'De grote karaf', kind: 'voorwerp', text: 'De grote whiskykaraf staat vol in de kelder. De kleine ligt in scherven in de kapel, sinds vannacht.' }
    },
    solved: 'Twaalf jaar geleden zetten Ballantyne en dominee Gilchrist zes families uit Glen Ruadh van hun land, voor geld van een schapenboer. Eén van die kinderen was Callum Ruadh. Hij werd jachtopziener op Dunmorrach en zweeg twaalf jaar lang. Toen hij hoorde dat de dominee zou worden afgevoerd, en misschien zou vrijkomen, haalde hij met zijn eigen sleutel de oude claymore uit de wapenkamer. In zijn plaid liep hij om zes uur naar de hal. De lange schaduw van Dunmorrach was de schaduw van Glen Ruadh.'
  });

  // aanwijzingen die je bij de start van een zaak meteen hebt
  CASES.find(c => c.id === 'schaduw3').startClues = ['slachtoffer', 'bewaakt'];
})(typeof window !== 'undefined' ? window : globalThis);
