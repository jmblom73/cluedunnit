// ClueDunnit – de zaken van inspecteur Elspeth Grant.
// Een zaak is gewone data: nieuwe zaken kunnen hier zonder programmeerwerk bij.
//
// Opbouw van een zaak:
//   start: kamer waar de inspecteur begint; startTime: minuten na middernacht van 31 dec (22:00 = 1320)
//   people:    waar elke verdachte is, met vragen. Een vraag kan een aanwijzing geven (gives)
//              en kan pas verschijnen na een andere aanwijzing (requires).
//   places:    wat je in elke locatie vindt. Ook hier kan 'requires' staan.
//   clues:     alle aanwijzingen. 'excludes' streept kaarten weg in het casusboek.
//   solution:  wie, waarmee, waar en waarom (motive = id uit motives).
(function (root) {
  'use strict';
  const CASES = [];

  // ------------------------------------------------------------------
  CASES.push({
    id: 'hogmanay', title: 'Hogmanay-nacht', level: 'Makkelijk', number: 1,
    teaser: 'Sir Alasdair ligt dood in de wapenkamer. Iemand loog over waar hij was.',
    intro: [
      'Het is 22:00 op oudejaarsavond 1887. Je bent inspecteur Elspeth Grant van de politie van Inverness, en je zat toevallig in het dorp toen de bode van het kasteel aanklopte.',
      'In de wapenkamer van Kasteel Dunmorrach ligt Sir Alasdair Dunmorrach, de oude laird. Niemand mag het kasteel verlaten: de sneeuwstorm heeft de weg naar Inverness dichtgegooid.',
      'Loop rond, kijk goed en stel vragen. Elke wandeling en elk gesprek kost tijd. Kun je het oplossen voor 02:00, dan krijg je drie sterren.'
    ],
    start: 'hal', startTime: 22 * 60, goodTime: 26 * 60,
    victim: 'Sir Alasdair Dunmorrach',
    solution: { s: 'rory', w: 'claymore', r: 'wapenkamer', motive: 'schulden' },
    motives: [
      { id: 'schulden', text: 'Speelschulden: hij had geld nodig en de laird weigerde te helpen' },
      { id: 'erfenis', text: 'De erfenis: het kasteel zou naar Lady Euphemia gaan' },
      { id: 'kerkgrond', text: 'De kerkgrond die de laird wilde verkopen' },
      { id: 'ontslag', text: 'Wraak, omdat de laird iemand wilde ontslaan' }
    ],
    hints: [
      'Begin in de wapenkamer: daar is het gebeurd. Wat ontbreekt er aan de muur?',
      'Iemand zegt dat hij in de bibliotheek zat. Vraag mevrouw McTavish naar de sleutel.',
      'Miss Baird maakte foto\'s vanaf de klokkentoren. Wat staat erop?'
    ],
    people: {
      euphemia: { at: 'hal', intro: 'Lady Euphemia zit bleek bij de haard, een zakdoek in haar hand.', questions: [
        { id: 'e1', q: 'Waar was u tussen elf en twaalf?', a: 'Ik danste. Met de dominee, als u het weten wilt. Hij trapte twee keer op mijn tenen.', gives: 'alibi_euph' },
        { id: 'e2', q: 'Wie wist dat uw man zijn testament wilde veranderen?', a: 'Iedereen, inspecteur. Alasdair schreeuwde het vanmiddag door de gang: "Die neef van mij krijgt geen penny meer!"' }
      ] },
      rory: { at: 'bibliotheek', intro: 'Kapitein Kinloch staat bij het raam, zijn groene kilt nog in feestplooien.', questions: [
        { id: 'r1', q: 'Waar was u om elf uur?', a: 'Hier, in de bibliotheek. Een boek lezen. Al die doedelzakken gaven me hoofdpijn.', gives: 'rory_bieb' },
        { id: 'r2', q: 'Hoe gaat het met uw geldzaken, kapitein?', a: 'Dat gaat u niets aan. Ik ben een officier van het regiment, geen bedelaar.', requires: 'telegram' },
        { id: 'r3', q: 'De bibliotheek was op slot. Hoe kwam u binnen?', a: 'Op slot? Ik… nou ja, ik bedoel dat ik bij de deur stond. Ach, laat ook maar.', requires: 'sleutel' }
      ] },
      ebenezer: { at: 'hal', intro: 'Dominee Gilchrist bidt zacht naast de gedoofde kaarsen.', questions: [
        { id: 'd1', q: 'Was u bij Lady Euphemia tussen elf en twaalf?', a: 'Inderdaad. Een reel, en daarna nog een. Ik ben geen danser, maar het is Hogmanay.', gives: 'alibi_euph' },
        { id: 'd2', q: 'U had ruzie met de laird over de kerkgrond?', a: 'Ruzie is een groot woord. Hij beloofde gisteren de grond níet te verkopen. Ik had geen reden tot wrok meer.', gives: 'kerk_ok' }
      ] },
      agnes: { at: 'wijnkelder', intro: 'Mevrouw McTavish telt flessen, maar haar handen trillen.', questions: [
        { id: 'a1', q: 'Wie had de sleutel van de bibliotheek vanavond?', a: 'Ik, inspecteur. Altijd. Vanavond zat hij de hele avond in mijn schort. Pas om half één deed ik open.', gives: 'sleutel' },
        { id: 'a2', q: 'Heeft u iets vreemds gezien in de kelder?', a: 'Ja! Iemand heeft achter het grote vat gerommeld. Ik durfde niet te kijken.' }
      ] },
      callum: { at: 'kennels', intro: 'Callum Ruadh zit tussen de honden. Bran, de grote grijze deerhound, ligt met zijn kop op zijn knie.', questions: [
        { id: 'c1', q: 'Waar was Bran vanavond?', a: 'Bij mij. Aan de lijn, de hele avond. Hij is gek op haggis, dus ik hield hem weg van het feest.', gives: 'bran' },
        { id: 'c2', q: 'Wilde de laird u ontslaan?', a: 'Dat zei hij elke week. Hij meende het nooit. Ik ken dit land beter dan hij.' }
      ] },
      isla: { at: 'klokkentoren', intro: 'Miss Baird zit tussen haar fotoplaten in de klokkentoren.', questions: [
        { id: 'i1', q: 'Heeft u vanavond foto\'s gemaakt?', a: 'Vanaf hier, ja. Om tien over elf maakte ik een opname van de binnenplaats. Kijk zelf maar.', gives: 'foto' },
        { id: 'i2', q: 'Kende u de laird goed?', a: 'Nauwelijks. Hij betaalde me om het feest vast te leggen. Een vriendelijke, luide man.' }
      ] }
    },
    places: {
      wapenkamer: { text: 'Sir Alasdair ligt op de stenen vloer. Aan de muur hangen schilden en zwaarden, maar één haak is leeg.', clues: ['lege_haak', 'wond1', 'tartan'] },
      wijnkelder: { text: 'Kaarslicht, vaten, en de zoete geur van whisky.', clues: ['karaf_vol'], more: [{ requires: 'sleutel', clue: 'claymore_vat', text: 'Achter het grote vat waar mevrouw McTavish over sprak:' }] },
      hal: { text: 'De feestzaal ruikt nog naar haggis en turf. Overal staan halflege borden.', clues: ['haggis_op'] },
      herberg: { text: 'De herbergier veegt de toog. "U zoekt nieuws, inspecteur? Er kwam vanmiddag een telegram voor het kasteel."', clues: ['telegram'] },
      bibliotheek: { text: 'Hoge kasten, een glazen vitrine, en op het bureau ligt een half geschreven document.', clues: ['testament'] }
    },
    clues: {
      wond1: { title: 'Een lange snee', kind: 'spoor', text: 'De laird werd getroffen door een lang, zwaar lemmet. Geen klein mes, geen klap met een steen.', excludes: ['w:sgian', 'w:curling'] },
      rory_bieb: { title: 'In de bibliotheek?', kind: 'getuige', text: 'Kapitein Kinloch zegt dat hij om elf uur in de bibliotheek een boek zat te lezen.' },
      lege_haak: { title: 'De lege haak', kind: 'spoor', text: 'Aan de muur van de wapenkamer ontbreekt de grote claymore van de clan. Het stof laat de vorm van het zwaard nog zien.' },
      tartan: { title: 'Een draadje tartan', kind: 'voorwerp', text: 'Aan een spijker bij de deur hangt een draadje dennengroen tartan. Groen, zoals de kilt van het regiment.' },
      karaf_vol: { title: 'De volle karaf', kind: 'voorwerp', text: 'De kristallen whiskykaraf staat ongeschonden en vol op de plank. Hier is niets mee gebeurd.', excludes: ['w:karaf'] },
      haggis_op: { title: 'Lege borden', kind: 'spoor', text: 'Iedereen heeft van de haggis gegeten, en niemand is ziek. Gif zat er niet in.', excludes: ['w:haggis'] },
      bran: { title: 'Bran aan de lijn', kind: 'getuige', text: 'Callum hield de deerhound de hele avond bij zich in de kennels. De stalknecht zat er ook en kan het bevestigen.', excludes: ['w:deerhound', 's:callum'] },
      alibi_euph: { title: 'Dansen tot middernacht', kind: 'getuige', text: 'Lady Euphemia en dominee Gilchrist dansten samen van elf tot twaalf. Ze geven elkaar een alibi.', excludes: ['s:euphemia', 's:ebenezer'] },
      kerk_ok: { title: 'De kerkgrond blijft', kind: 'getuige', text: 'De laird beloofde de dominee de kerkgrond niet te verkopen.' },
      sleutel: { title: 'De sleutel in de schort', kind: 'getuige', text: 'De bibliotheek was de hele avond op slot. Mevrouw McTavish had de sleutel, tot half één. Ze sprak ook over gerommel achter het grote vat in de kelder.' },
      foto: { title: 'Foto van 23:10', kind: 'foto', text: 'Op de foto staat de deur van de wapenkamer open. Een man in een kilt loopt naar binnen. Te klein om het gezicht te zien, maar de kilt is donker geruit.', excludes: ['s:isla', 's:agnes'] },
      claymore_vat: { title: 'De claymore achter het vat', kind: 'voorwerp', text: 'Achter het grote whiskyvat ligt de claymore, haastig schoongeveegd met een feestservet.' },
      telegram: { title: 'Telegram uit Glasgow', kind: 'brief', text: '"Kapitein Kinloch. Betalen voor nieuwjaar, of de heren komen het zelf halen. M." Afgegeven bij het kasteel om 15:00.' },
      testament: { title: 'Het nieuwe testament', kind: 'brief', text: 'In het handschrift van de laird: "Mijn neef Rory Kinloch zal niets ontvangen, tot hij zijn schulden heeft betaald." Nog niet ondertekend.' }
    },
    solved: 'Kapitein Kinloch had grote speelschulden in Glasgow. Toen de laird hem uit zijn testament schreef, nam hij de claymore van de muur. Hij verstopte het zwaard in de kelder en vertelde iedereen dat hij in de bibliotheek zat, maar die was de hele avond op slot.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'loch', title: 'Het lijk in het loch', level: 'Normaal', number: 2,
    teaser: 'Een vreemdeling ligt onder het ijs bij het botenhuis. Niemand kent hem, maar iedereen liegt.',
    intro: [
      'Nieuwjaarsnacht, 23:00. De vuurpijlen zijn nog niet afgestoken als Callum Ruadh hijgend de Grote Hal binnenkomt: onder het ijs bij het botenhuis ligt een man.',
      'Het is een Engelsman, Silas Pennock, die drie dagen geleden in de herberg van Kilbrannoch aankwam. Niemand op het kasteel zegt hem te kennen.',
      'Pennock had een fototoestel bij zich. Waar is het gebleven? En waarom kwam hij juist naar Dunmorrach?'
    ],
    start: 'hal', startTime: 23 * 60, goodTime: 27 * 60,
    victim: 'Silas Pennock',
    solution: { s: 'callum', w: 'curling', r: 'botenhuis', motive: 'chantage' },
    motives: [
      { id: 'chantage', text: 'Chantage: Pennock had bewijs van stroperij' },
      { id: 'rivaal', text: 'Jaloezie tussen twee fotografen' },
      { id: 'schulden', text: 'Pennock kwam schulden innen' },
      { id: 'erfenis', text: 'Pennock wist iets over de erfenis van het kasteel' }
    ],
    hints: [
      'Kijk in het botenhuis hoe Pennock stierf. Welke wapens passen daar niet bij?',
      'Pennock logeerde in de herberg. Laat de herbergier zijn kamer zien.',
      'Wie liet gisteren iets repareren bij de smid?'
    ],
    people: {
      callum: { at: 'kennels', intro: 'Callum zit op een omgekeerde emmer. Zijn laarzen zijn nat tot aan de knie.', questions: [
        { id: 'c1', q: 'Hoe vond u het lichaam?', a: 'Bran blafte bij het loch. Ik liep erheen met een lantaarn, en daar lag hij, onder het ijs.' },
        { id: 'c2', q: 'Kende u Silas Pennock?', a: 'Nooit van gehoord. Ik praat niet met Engelsen.', gives: 'callum_ontkent' },
        { id: 'c3', q: 'Waarom staat er een curlingsteen in uw hondenhok?', a: 'Dat… heeft iemand daar neergezet. Om mij erin te luizen! Iedereen kan in de kennels komen.', requires: 'steen_kennel' },
        { id: 'c4', q: 'Pennock had foto\'s van u, met een gestroopt hert.', a: 'Callum is lang stil. "Vijftig pond. Dat vroeg hij. Ik verdien twaalf pond per jaar, inspecteur."', requires: 'platen' }
      ] },
      isla: { at: 'klokkentoren', intro: 'Miss Baird ontwikkelt platen in een donker hoekje van de toren.', questions: [
        { id: 'i1', q: 'Kende u Pennock?', a: 'Helaas wel. Hij stal ooit mijn foto\'s en verkocht ze in Londen als de zijne. Ik haatte die man.', gives: 'isla_haat' },
        { id: 'i2', q: 'Waar was u tussen tien en elf?', a: 'Hier, in de donkere kamer. Kapitein Kinloch hielp me met de zware platen. Vraag het hem maar.' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch staat bij de haard met een glas in zijn hand.', questions: [
        { id: 'r1', q: 'Waar was u tussen tien en elf?', a: 'In de klokkentoren, met Miss Baird. Ik heb een uur lang glazen platen gesjouwd. Mijn rug!', gives: 'alibi_toren' },
        { id: 'r2', q: 'Heeft u Pennock ontmoet?', a: 'In de herberg, gisteravond. Ik dacht dat hij voor mijn schuldeisers kwam. Maar hij vroeg alleen naar de jachtopziener.', gives: 'vroeg_jager' }
      ] },
      euphemia: { at: 'bibliotheek', intro: 'Lady Euphemia leest, of doet alsof.', questions: [
        { id: 'e1', q: 'Waar was u tussen tien en elf?', a: 'Hier, met mevrouw McTavish. Ze las me voor uit de krant. Saaier kan het niet.', gives: 'alibi_bieb' },
        { id: 'e2', q: 'Wat weet u van de curlingstenen?', a: 'Callum veegt het ijs voor de wedstrijd van morgen. Hij zorgt voor de stenen, voor zover ik weet.' }
      ] },
      agnes: { at: 'bibliotheek', intro: 'Mevrouw McTavish vouwt een krant op.', questions: [
        { id: 'a1', q: 'Was u bij Lady Euphemia tussen tien en elf?', a: 'Zeker. Ik las de Inverness Courier voor. Zij viel twee keer in slaap.', gives: 'alibi_bieb' }
      ] },
      ebenezer: { at: 'pastorie', intro: 'De dominee zit bij zijn kerkregisters.', questions: [
        { id: 'd1', q: 'Heeft u Pennock gezien?', a: 'Gistermiddag, bij het kerkhof, in een woedende ruzie met Callum Ruadh. Ik verstond alleen "vijftig pond".', gives: 'ruzie' },
        { id: 'd2', q: 'Waar was u vanavond?', a: 'Hier, mijn preek voor nieuwjaarsmorgen schrijven. De herbergier zag mijn lamp branden.', gives: 'alibi_dominee' }
      ] }
    },
    places: {
      botenhuis: { text: 'Op de steiger is een gat in het ijs gehakt. Daaronder ligt het lichaam. Bij de rand ligt een plas bevroren bloed.', clues: ['wond', 'curlingset'] },
      kennels: { text: 'Hooi, warmte, en zes honden die je nieuwsgierig besnuffelen.', clues: ['steen_kennel'] },
      herberg: { text: '"Meneer Pennock? Kamer drie," zegt de herbergier. "Hij betaalde vooruit en liet zijn spullen hier."', clues: ['platen'] },
      smidse: { text: 'De smid hamert een hoefijzer recht. "Gisteren nog bezoek van het kasteel gehad."', clues: ['smid'] },
      wijnkelder: { text: 'Vaten, flessen, en de kristallen karaf op zijn vaste plek.', clues: ['karaf_heel'] },
      wapenkamer: { text: 'Alle zwaarden en messen hangen netjes op hun plek.', clues: ['wapens_compleet'] },
      hal: { text: 'De feestzaal. Op tafel staat nog een halve haggis.', clues: [] }
    },
    clues: {
      wond: { title: 'Een harde klap', kind: 'spoor', text: 'Pennock is niet verdronken: hij kreeg een harde klap op zijn achterhoofd. Geen snee, geen beet, geen gif. Iets zwaars en ronds.', excludes: ['w:sgian', 'w:deerhound', 'w:haggis', 'w:claymore'] },
      curlingset: { title: 'Zeven stenen', kind: 'voorwerp', text: 'De curlingset van het kasteel hoort acht stenen te hebben. Er liggen er maar zeven op de steiger.' },
      karaf_heel: { title: 'De karaf staat er nog', kind: 'voorwerp', text: 'De whiskykaraf staat schoon en vol in de kelder. Niet gebruikt.', excludes: ['w:karaf'] },
      wapens_compleet: { title: 'Alles op zijn plek', kind: 'spoor', text: 'De claymore en de sgian-dubh van de clan hangen allebei aan de muur.' },
      steen_kennel: { title: 'Een steen onder het stro', kind: 'voorwerp', text: 'In het hok van Bran, onder het stro: een curlingsteen met een donkere vlek. De handgreep is gloednieuw.' },
      smid: { title: 'De nieuwe handgreep', kind: 'getuige', text: 'De smid: "Callum bracht gisteren een curlingsteen met een losse handgreep. Ik zette er een nieuwe op. Mooi werk, al zeg ik het zelf."' },
      platen: { title: 'Glasplaten in kamer drie', kind: 'foto', text: 'In Pennocks koffer: fotoplaten van een man met een gestroopt hert op het land van de laird, bij maanlicht. Het is duidelijk Callum. Erbij een briefje: "J.R. 50 pond, of de laird ziet dit."' },
      callum_ontkent: { title: 'Callum ontkent', kind: 'getuige', text: 'Callum zegt dat hij Silas Pennock nooit heeft gekend.' },
      isla_haat: { title: 'Een oude vete', kind: 'getuige', text: 'Miss Baird haatte Pennock: hij stal ooit haar foto\'s.' },
      alibi_toren: { title: 'Samen in de toren', kind: 'getuige', text: 'Miss Baird en kapitein Kinloch waren van tien tot elf samen in de klokkentoren.', excludes: ['s:isla', 's:rory'] },
      alibi_bieb: { title: 'Voorlezen in de bibliotheek', kind: 'getuige', text: 'Lady Euphemia en mevrouw McTavish zaten van tien tot elf samen in de bibliotheek.', excludes: ['s:euphemia', 's:agnes'] },
      alibi_dominee: { title: 'Een lamp in de pastorie', kind: 'getuige', text: 'De dominee schreef de hele avond aan zijn preek. De herbergier zag zijn lamp branden.', excludes: ['s:ebenezer'] },
      vroeg_jager: { title: 'Op zoek naar de jachtopziener', kind: 'getuige', text: 'Pennock vroeg in de herberg naar de jachtopziener van Dunmorrach.' },
      ruzie: { title: 'Ruzie bij het kerkhof', kind: 'getuige', text: 'De dominee zag Callum en Pennock gisteren ruziën. Hij hoorde "vijftig pond".' }
    },
    solved: 'Silas Pennock had Callum betrapt bij het stropen en wilde vijftig pond voor zijn zwijgen. Callum lokte hem naar het botenhuis en sloeg hem met een curlingsteen. Hij verstopte de steen onder het stro bij Bran en beweerde dat iemand hem erin luisde. Maar de smid wist nog precies wie die nieuwe handgreep had laten maken.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'doedelzak', title: 'De zwijgende doedelzak', level: 'Moeilijk', number: 3,
    teaser: 'De doedelspeler verdwijnt halverwege het feest. Zijn doedelzak verbergt een geheim.',
    intro: [
      'Om middernacht moest Fergus Munro, de doedelspeler van de clan, het nieuwe jaar inspelen. Maar de doedelzak bleef stil: Fergus was al sinds half twaalf zoek.',
      'Om half één vindt Callum hem in de sneeuw bij de kapelruïne. Fergus leeft niet meer. Zijn doedelzak ligt nog in de Grote Hal, op een stoel.',
      'Let op tijden en voetsporen. Niet iedereen vertelt waar hij écht was.'
    ],
    start: 'hal', startTime: 24 * 60 + 30, goodTime: 28 * 60,
    victim: 'Fergus Munro',
    solution: { s: 'euphemia', w: 'sgian', r: 'kapel', motive: 'testament' },
    motives: [
      { id: 'testament', text: 'Fergus was getuige van het echte testament' },
      { id: 'kerk', text: 'Ruzie over de doedelzak in de kerk' },
      { id: 'spaargeld', text: 'Het spaargeld van Fergus' },
      { id: 'jaloezie', text: 'Jaloezie om een geheime liefde' }
    ],
    hints: [
      'Iets klinkt dof in de doedelzak. Wie weet daar meer van? Vraag het in het dorp.',
      'Bij de kapel liggen twee soorten voetsporen. Wie hoort bij de kleine schoenen?',
      'Iemand zegt de hele avond in de hal te zijn gebleven. Wie zag haar naar buiten gaan?'
    ],
    people: {
      euphemia: { at: 'hal', intro: 'Lady Euphemia schikt haar jurk. Ze glimlacht te snel.', questions: [
        { id: 'e1', q: 'Waar was u na half twaalf?', a: 'Hier, in de hal. De hele avond. Waar zou ik anders zijn, in deze kou?', gives: 'euph_hal' },
        { id: 'e2', q: 'Er mist een parelknoop aan uw jurk.', a: 'O… die is vast bij het dansen afgesprongen. Wat een avond.', requires: 'knoop' },
        { id: 'e3', q: 'Er zijn twee testamenten. Welk is het echte?', a: 'Ze wordt wit. "Dat in de bibliotheek natuurlijk. Alasdair heeft het zelf geschreven." Haar stem trilt.', requires: 'echt_testament' }
      ] },
      agnes: { at: 'wijnkelder', intro: 'Mevrouw McTavish huilt zacht. Fergus was familie.', questions: [
        { id: 'a1', q: 'Kende u Fergus goed?', a: 'Hij was mijn neef. Vanavond zei hij nog: "Tante, ik heb iets gezien wat Lady Euphemia niet zal bevallen."', gives: 'fergus_zag' },
        { id: 'a2', q: 'Erft u iets van Fergus?', a: 'Zijn spaarpot? Zeven pond en een zakmes. Dat is geen reden om iemand kwaad te doen, inspecteur.' },
        { id: 'a3', q: 'Waar was u vanaf half twaalf?', a: 'Hier beneden, de champagne klaarzetten voor middernacht. Kapitein Kinloch kwam meteen helpen tillen.', gives: 'alibi_kelder' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch heeft zijn sabel afgegord en kijkt ernstig.', questions: [
        { id: 'r1', q: 'Heeft u iemand naar buiten zien gaan?', a: 'Om half twaalf: Lady Euphemia, met een lantaarn. "Ik wil de sterren zien," zei ze. Het sneeuwde, inspecteur. Er waren geen sterren.', gives: 'lantaarn' },
        { id: 'r2', q: 'Waar was u na half twaalf?', a: 'Na die rare opmerking van Lady Euphemia ging ik naar de kelder, om mevrouw McTavish te helpen met de champagne. Tot de toast om middernacht.', gives: 'alibi_kelder' }
      ] },
      ebenezer: { at: 'pastorie', intro: 'Dominee Gilchrist zit nog in zijn jas. Er ligt sneeuw op zijn hoed.', questions: [
        { id: 'd1', q: 'U had ruzie met Fergus?', a: 'Hij wilde zijn doedelzak spelen in mijn kerk. Een doedelzak! In het huis van God! Ja, we hadden woorden.', gives: 'ruzie_kerk' },
        { id: 'd2', q: 'Waar was u tussen elf en één?', a: 'Om tien voor elf liep ik naar huis, langs de herberg. Daarna zat ik hier. Vraag het de herbergier.', requires: 'ruzie_kerk', gives: 'dominee_weg' }
      ] },
      callum: { at: 'kennels', intro: 'Callum wrijft zijn handen warm. Bran ligt onrustig naast hem.', questions: [
        { id: 'c1', q: 'Hoe vond u Fergus?', a: 'Om half één blafte Bran naar de kapel. Ik liep erheen, in mijn grote laarzen. Toen zag ik hem liggen.', gives: 'callum_laarzen' },
        { id: 'c2', q: 'Zag u verder iemand?', a: 'Nee. Maar er liepen al sporen naar de kapel, kleine. Van een dame, zou ik zeggen.' }
      ] },
      isla: { at: 'klokkentoren', intro: 'Miss Baird houdt een plaat tegen het licht.', questions: [
        { id: 'i1', q: 'Heeft u vanavond foto\'s gemaakt?', a: 'Om twintig voor twaalf, de kapel in de sneeuw. Kijk: twee lantaarns, vlak bij elkaar. Ik vond het romantisch.', gives: 'foto_kapel' },
        { id: 'i2', q: 'Waar was u om half twaalf?', a: 'Hier boven. De klokkenluider kan het bevestigen: hij wilde me om middernacht van de trap duwen.', gives: 'alibi_isla' }
      ] }
    },
    places: {
      hal: { text: 'Op een stoel bij het podium ligt de doedelzak van Fergus. Een van de bourdons klinkt dof als je erop tikt.', clues: ['doedelzak'], more: [{ requires: 'smid', clue: 'echt_testament', text: 'Je schroeft de bourdon open, zoals de smid uitlegde:' }] },
      kapel: { text: 'De ruïne staat zwart tegen de sneeuw. Fergus ligt bij de oude doopvont. Rond hem lopen voetsporen.', clues: ['wond', 'sporen', 'knoop'] },
      smidse: { text: 'De smid poetst zijn gereedschap. "Fergus? Die was hier gisteren. Rare vraag had hij."', clues: ['smid'] },
      bibliotheek: { text: 'Op het bureau van de laird ligt een testament, netjes in een map.', clues: ['vals_testament'] },
      wapenkamer: { text: 'De claymore hangt aan de muur. Op de plank met messen ontbreekt er één.', clues: ['mes_weg'] },
      herberg: { text: '"De dominee? Kwam om tien voor elf langs, nat van de sneeuw. Zijn lamp brandde tot diep in de nacht."', clues: ['herbergier'] },
      wijnkelder: { text: 'Lege champagnekisten. Hier werd om middernacht gesjouwd.', clues: [] }
    },
    clues: {
      doedelzak: { title: 'Een doffe bourdon', kind: 'voorwerp', text: 'Een van de drie bourdons van de doedelzak klinkt dof. Er zit iets in, maar hij zit muurvast.' },
      smid: { title: 'Het verzoek van Fergus', kind: 'getuige', text: 'De smid: "Fergus liet me gisteren een bourdon openmaken en weer dichtschroeven. Linksom draaien, zei ik nog. Hij was zenuwachtig."' },
      echt_testament: { title: 'Het echte testament', kind: 'brief', text: 'In de bourdon zit een opgerold testament. Het kasteel gaat naar het dorp Kilbrannoch, niet naar Lady Euphemia. Getekend door de laird, met als getuige: Fergus Munro.' },
      vals_testament: { title: 'Het testament op het bureau', kind: 'brief', text: 'Dit testament laat alles na aan Lady Euphemia. Dezelfde datum als het andere, maar de handtekening van de laird is net iets te netjes.' },
      wond: { title: 'Een kleine steekwond', kind: 'spoor', text: 'Fergus werd gestoken met een kort mes. Geen zwaard, geen klap, geen gif, geen beet.', excludes: ['w:claymore', 'w:curling', 'w:karaf', 'w:haggis', 'w:deerhound'] },
      mes_weg: { title: 'Een lege plek', kind: 'spoor', text: 'Op de plank in de wapenkamer ontbreekt de sgian-dubh met de zilveren distel van de Dunmorrachs.' },
      sporen: { title: 'Twee soorten sporen', kind: 'spoor', text: 'Kleine schoenen met hakjes gaan naar de kapel en terug. Grote laarzen komen later en blijven bij het lichaam staan.' },
      knoop: { title: 'Een parelknoop', kind: 'voorwerp', text: 'In de sneeuw naast Fergus ligt een kleine parelknoop, van een avondjurk.' },
      fergus_zag: { title: 'Fergus had iets gezien', kind: 'getuige', text: 'Fergus vertelde zijn tante dat hij iets had gezien wat Lady Euphemia niet zou bevallen.' },
      euph_hal: { title: 'De hele avond in de hal?', kind: 'getuige', text: 'Lady Euphemia zegt dat ze de hele avond in de Grote Hal bleef.' },
      lantaarn: { title: 'Naar de sterren kijken', kind: 'getuige', text: 'Kapitein Kinloch zag Lady Euphemia om half twaalf met een lantaarn naar buiten gaan. Het sneeuwde.' },
      foto_kapel: { title: 'Foto van 23:40', kind: 'foto', text: 'Twee lantaarns bij de kapel, vlak bij elkaar, om twintig voor twaalf.' },
      alibi_kelder: { title: 'Champagne in de kelder', kind: 'getuige', text: 'Mevrouw McTavish en kapitein Kinloch waren van half twaalf tot middernacht samen in de wijnkelder.', excludes: ['s:agnes', 's:rory'] },
      alibi_isla: { title: 'Boven in de toren', kind: 'getuige', text: 'Miss Baird was om half twaalf boven in de klokkentoren, met de klokkenluider.', excludes: ['s:isla'] },
      ruzie_kerk: { title: 'Geen doedelzak in de kerk', kind: 'getuige', text: 'De dominee had woorden met Fergus over de doedelzak in de kerk.' },
      dominee_weg: { title: 'Om tien voor elf naar huis', kind: 'getuige', text: 'De dominee zegt dat hij om tien voor elf naar de pastorie liep.' },
      herbergier: { title: 'De lamp van de dominee', kind: 'getuige', text: 'De herbergier zag de dominee om tien voor elf voorbijkomen. Zijn lamp brandde tot diep in de nacht.', excludes: ['s:ebenezer'] },
      callum_laarzen: { title: 'Callum in grote laarzen', kind: 'getuige', text: 'Callum vond Fergus om half één. Hij droeg zijn grote laarzen.', excludes: ['s:callum'] }
    },
    solved: 'Lady Euphemia had het testament van de laird vervalst. Fergus was getuige van het echte en verstopte het in zijn doedelzak. Om half twaalf lokte ze hem naar de kapel, met een lantaarn en het mes van de familie. Haar kleine schoenen en een parelknoop van haar jurk bleven achter in de sneeuw.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'haggis', title: 'Een bittere haggis', level: 'Normaal', number: 4,
    teaser: 'De notaris uit Edinburgh sterft aan tafel in de pastorie. Er stonden twee borden klaar.',
    intro: [
      'Nieuwjaarsdag 1888, één uur in de middag. De storm is gaan liggen, maar de weg naar Inverness ligt nog dicht.',
      'Meneer Duncan Fairbairn, notaris uit Edinburgh, zou bij de dominee lunchen. De koster vond hem voorover aan de eettafel van de pastorie. Op zijn bord: een halve portie haggis.',
      'Fairbairn was hier om de boeken van de parochie te controleren. Wat had hij gevonden?'
    ],
    start: 'pastorie', startTime: 13 * 60, goodTime: 16 * 60,
    victim: 'Duncan Fairbairn',
    solution: { s: 'ebenezer', w: 'haggis', r: 'pastorie', motive: 'kerkkas' },
    motives: [
      { id: 'kerkkas', text: 'Geld uit de kerkkas: Fairbairn zou het aangeven' },
      { id: 'testament', text: 'Fairbairn had een testament bij zich' },
      { id: 'grond', text: 'Een ruzie over de grond van het dorp' },
      { id: 'jaloezie', text: 'Jaloezie om de gunst van de laird' }
    ],
    hints: [
      'Twee borden, één leeg. Wie zou er met Fairbairn eten, en waar was die persoon?',
      'De dominee zegt dat hij bij een zieke was. Vraag in de herberg of er iemand ziek is.',
      'De koster weet waar de dominee zijn papieren bewaart.'
    ],
    people: {
      ebenezer: { at: 'herberg', intro: 'De dominee zit bij het vuur van de herberg, een glas warme melk voor zich.', questions: [
        { id: 'd1', q: 'Waar was u tussen twaalf en één?', a: 'Ik werd weggeroepen, naar een zieke in het dorp. Toen ik terugkwam, lag de arme man daar al.', gives: 'dominee_ziek' },
        { id: 'd2', q: 'U kocht vorige week rattengif.', a: 'Voor de ratten, natuurlijk! De kerk zit er vol mee. Wat wilt u daarmee zeggen?', requires: 'rattengif' },
        { id: 'd3', q: 'In uw la ligt een kasboek met doorgestreepte bedragen.', a: 'De dominee zakt in elkaar. "Twintig jaar dienst, inspecteur. Twintig jaar. En hij wilde het aan de bisschop schrijven."', requires: 'kasboek' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish veegt haar handen af aan haar schort.', questions: [
        { id: 'a1', q: 'Wie maakte de haggis voor de pastorie?', a: 'Ik, in de keuken van het kasteel. Twee porties. De dominee haalde ze om twaalf uur zelf op, in een mand.', gives: 'haggis_opgehaald' },
        { id: 'a2', q: 'Was u de hele ochtend in de keuken?', a: 'Van zeven uur tot nu. De kokkin en de keukenmeid kunnen het zeggen.', gives: 'alibi_keuken' }
      ] },
      euphemia: { at: 'bibliotheek', intro: 'Lady Euphemia schudt een spel kaarten.', questions: [
        { id: 'e1', q: 'Waar was u tussen twaalf en één?', a: 'Hier, met kapitein Kinloch. Whist. Hij verloor drie keer.', gives: 'alibi_kaart' }
      ] },
      rory: { at: 'bibliotheek', intro: 'Kapitein Kinloch telt zijn laatste munten.', questions: [
        { id: 'r1', q: 'Waar was u tussen twaalf en één?', a: 'Kaarten met Lady Euphemia. Ze speelt als een generaal, inspecteur.', gives: 'alibi_kaart' },
        { id: 'r2', q: 'Kende u meneer Fairbairn?', a: 'Hij vroeg gisteren in de herberg naar de kerkkas. Rare vraag voor een notaris op vakantie.', gives: 'vraag_kerkkas' }
      ] },
      callum: { at: 'kennels', intro: 'Callum maakt sneeuwschoenen voor de honden.', questions: [
        { id: 'c1', q: 'Waar was u vanmiddag?', a: 'Op de heuvel, met Bran en de staljongen. Miss Baird zat in de tuin met haar camera, die zag ik bij het teruglopen.', gives: 'alibi_heuvel' }
      ] },
      isla: { at: 'tuin', intro: 'Miss Baird fotografeert de bevroren fontein.', questions: [
        { id: 'i1', q: 'Heeft u iets gezien vanmiddag?', a: 'Om kwart over twaalf liep de dominee met een mand naar de pastorie. Hij had haast en groette niet.', gives: 'mand' },
        { id: 'i2', q: 'Waar was u tussen twaalf en één?', a: 'Hier, bij de fontein. Callum kwam om één uur voorbij met de honden.', gives: 'alibi_heuvel' }
      ] }
    },
    places: {
      pastorie: { text: 'De eetkamer van de pastorie. Fairbairn ligt voorover aan tafel. Er staan twee borden: het zijne half leeg, het andere onaangeroerd.', clues: ['bord', 'twee_borden'], more: [{ requires: 'koster', clue: 'kasboek', text: 'In het bureau, onder de dubbele bodem die de koster beschreef:' }] },
      smidse: { text: 'De smid legt zijn hamer neer. "Dominee Gilchrist? Die was vorige week nog hier."', clues: ['rattengif'] },
      kapel: { text: 'De koster veegt sneeuw van de grafstenen. Hij kijkt schichtig om zich heen.', clues: ['koster'] },
      herberg: { text: 'Turfvuur en de geur van bier. De herbergier poetst glazen.', clues: [], more: [{ requires: 'dominee_ziek', clue: 'geen_zieke', text: 'Je vraagt de herbergier naar zieken in het dorp:' }] },
      wapenkamer: { text: 'Alle wapens hangen op hun plek.', clues: ['wapens_ok'] },
      hal: { text: 'In de hal ruikt het naar de kerstbraadpan van gisteren.', clues: [] }
    },
    clues: {
      bord: { title: 'Wit poeder', kind: 'spoor', text: 'Langs de rand van Fairbairns bord ligt een dun laagje wit poeder. Zijn lippen zijn blauw. Geen wond, geen bult. Vergif.', excludes: ['w:claymore', 'w:sgian', 'w:curling', 'w:karaf', 'w:deerhound'] },
      twee_borden: { title: 'Twee borden', kind: 'spoor', text: 'Er was voor twee gedekt. Het tweede bord, aan het hoofd van de tafel, is niet aangeraakt.' },
      haggis_opgehaald: { title: 'De mand van de dominee', kind: 'getuige', text: 'Mevrouw McTavish maakte twee porties haggis. De dominee haalde ze om twaalf uur zelf op in een mand.' },
      alibi_keuken: { title: 'De hele ochtend in de keuken', kind: 'getuige', text: 'Mevrouw McTavish stond van zeven uur tot één uur in de keuken, met de kokkin en de keukenmeid.', excludes: ['s:agnes'] },
      alibi_kaart: { title: 'Whist in de bibliotheek', kind: 'getuige', text: 'Lady Euphemia en kapitein Kinloch speelden van twaalf tot één uur kaart in de bibliotheek.', excludes: ['s:euphemia', 's:rory'] },
      alibi_heuvel: { title: 'De heuvel en de fontein', kind: 'getuige', text: 'Callum was met de staljongen op de heuvel. Miss Baird zat bij de fontein. Ze zagen elkaar om één uur.', excludes: ['s:callum', 's:isla'] },
      mand: { title: 'Een man met een mand', kind: 'getuige', text: 'Miss Baird zag de dominee om kwart over twaalf gehaast met een mand naar de pastorie lopen.' },
      dominee_ziek: { title: 'Een zieke in het dorp?', kind: 'getuige', text: 'De dominee zegt dat hij tussen twaalf en één naar een zieke werd geroepen.' },
      geen_zieke: { title: 'Niemand is ziek', kind: 'getuige', text: 'De herbergier: "Ziek? Niemand in Kilbrannoch. En de dokter zit al een week in Inverness. De dominee kwam hier om half één binnen en bestelde warme melk."' },
      rattengif: { title: 'Rattengif', kind: 'getuige', text: 'De smid: "De dominee kocht vorige week een pot rattengif. Voor de ratten in de kerk, zei hij. Een flinke pot."' },
      koster: { title: 'De dubbele bodem', kind: 'getuige', text: 'De koster fluistert: "De dominee bewaart zijn geheime papieren in het bureau in de pastorie. Er zit een dubbele bodem in de onderste la."' },
      kasboek: { title: 'Het kasboek van de kerk', kind: 'brief', text: 'Een kasboek vol doorgestreepte bedragen: in tien jaar is er 340 pond uit de kerkkas verdwenen. Er ligt een briefje van Fairbairn bij: "Dominee, ik moet dit aan de bisschop melden."' },
      vraag_kerkkas: { title: 'Vragen over de kerkkas', kind: 'getuige', text: 'Fairbairn vroeg gisteren in de herberg naar de kerkkas.' },
      wapens_ok: { title: 'Alles hangt nog', kind: 'spoor', text: 'De claymore en de sgian-dubh hangen op hun plek in de wapenkamer.' }
    },
    solved: 'Notaris Fairbairn had ontdekt dat de dominee al jaren geld uit de kerkkas haalde. De dominee haalde twee porties haggis op, strooide rattengif over die van zijn gast en verzon een zieke in het dorp. Maar in Kilbrannoch was niemand ziek, en het kasboek lag nog in zijn bureau.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'spook', title: 'Het spook in de tuin', level: 'Normaal', number: 5,
    teaser: 'Een kunsthandelaar ligt in de bevroren fontein. Rondom hem: de sporen van een grote hond.',
    intro: [
      'Oudejaarsavond, kwart over elf. Meneer Ambrose Holt, kunsthandelaar uit Londen, kwam naar Dunmorrach voor de beroemde geestenfoto\'s van de Witte Dame die door het kasteel zou dwalen.',
      'Callum vond hem om elf uur in de ommuurde tuin, achterover in de bevroren fontein. In de sneeuw eromheen: de pootafdrukken van een grote hond.',
      'Bran, de deerhound, is het liefste dier van het kasteel. Wat heeft hem zo wild gemaakt?'
    ],
    start: 'tuin', startTime: 23 * 60 + 15, goodTime: 26 * 60 + 30,
    victim: 'Ambrose Holt',
    solution: { s: 'isla', w: 'deerhound', r: 'tuin', motive: 'bedrog' },
    motives: [
      { id: 'bedrog', text: 'Holt ging de geestenfoto\'s als bedrog ontmaskeren' },
      { id: 'schuld', text: 'Holt was iemand veel geld schuldig' },
      { id: 'liefde', text: 'Een verloren liefde uit Londen' },
      { id: 'erfenis', text: 'Holt wilde het kasteel kopen' }
    ],
    hints: [
      'Bran luistert alleen naar een fluitje. Wie had er een?',
      'De foto die het alibi geeft: klopt het weer erop met wat de herbergier zag?',
      'In de klokkentoren liggen meer platen. Waarom was Holt boos na het eten?'
    ],
    people: {
      isla: { at: 'klokkentoren', intro: 'Miss Baird zit tussen haar platen. Ze kijkt je strak aan.', questions: [
        { id: 'i1', q: 'Waar was u om half elf?', a: 'Hier boven. Kijk: deze foto nam ik om half elf. De kerktoren met de volle maan erboven.', gives: 'isla_foto' },
        { id: 'i2', q: 'Om half elf sneeuwde het. Er was geen maan te zien.', a: 'Ze zwijgt even. "Dan heb ik me in de tijd vergist. Het was een lange avond."', requires: 'maan' },
        { id: 'i3', q: 'Uw Witte Dame is een dubbele belichting.', a: '"Weet u wat een vrouw verdient als fotografe, inspecteur? Niets. De geesten verkochten wel. En Holt wilde het in elke krant van Londen zetten."', requires: 'dubbel' }
      ] },
      callum: { at: 'kennels', intro: 'Bran ligt bevend in de hoek. Callum aait hem over zijn kop.', questions: [
        { id: 'c1', q: 'Hoe luistert Bran?', a: 'Alleen naar het zilveren fluitje. Twee korte stoten: rennen. Eén lange: terug. Het mijne zit hier, in mijn vestzak.', gives: 'callum_fluit' },
        { id: 'c2', q: 'Is er nog een fluitje?', a: 'Er was een tweede, aan de spijker hier. Miss Baird leende het vorige week, voor een foto van Bran in de sneeuw. Ze heeft het nooit teruggebracht.', requires: 'fluitje', gives: 'geleend' },
        { id: 'c3', q: 'Waar was u tussen tien en elf?', a: 'Hier, met de staljongen. Bran liet ik om tien uur los om te rennen. Pas om elf uur vond ik hem, bij de tuin.', gives: 'alibi_callum' }
      ] },
      euphemia: { at: 'hal', intro: 'Lady Euphemia legt haar speelkaarten neer.', questions: [
        { id: 'e1', q: 'Sprak u meneer Holt vanavond?', a: 'Aan tafel. Hij keek naar de foto\'s van Miss Baird en zei één woord: "bedrog". Daarna was het stil aan tafel.', gives: 'bedrog_woord' },
        { id: 'e2', q: 'Waar was u tussen tien en elf?', a: 'Hier aan de kaarttafel, met de kapitein en de dominee. Mevrouw McTavish schonk thee.', gives: 'kaarttafel' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch staat bij het raam en kijkt naar de tuin.', questions: [
        { id: 'r1', q: 'Waar was u tussen tien en elf?', a: 'Kaarten. Ik verloor weer. Niemand is van tafel geweest, behalve Miss Baird, die "even licht wilde vangen".', gives: 'kaarttafel' }
      ] },
      ebenezer: { at: 'hal', intro: 'De dominee mompelt iets over spoken en bijgeloof.', questions: [
        { id: 'd1', q: 'Gelooft u in de Witte Dame?', a: 'Natuurlijk niet. Spoken zijn voor de kermis. Ik zei het Holt nog: kijk goed naar die platen.' }
      ] },
      agnes: { at: 'hal', intro: 'Mevrouw McTavish schenkt thee.', questions: [
        { id: 'a1', q: 'Heeft u iemand naar buiten zien gaan?', a: 'Om kwart over tien, Miss Baird. Met haar camera-statief en een sjaal over haar hoofd. Ze nam de deur naar de tuin.', gives: 'naar_tuin' }
      ] }
    },
    places: {
      tuin: { text: 'De ommuurde tuin ligt stil onder de sneeuw. In de bevroren fontein ligt meneer Holt. Rond de fontein is de sneeuw vertrapt.', clues: ['val', 'sporen_tuin', 'fluitje'] },
      herberg: { text: 'De herbergier kijkt op van de toog. "U komt vast voor het weer, inspecteur?"', clues: ['maan'] },
      klokkentoren: { text: 'Overal staan glazen platen te drogen. Het ruikt naar chemicaliën.', clues: [], more: [{ requires: 'bedrog_woord', clue: 'dubbel', text: 'Je bekijkt de platen nu met andere ogen:' }] },
      kennels: { text: 'Warme stallen, onrustige honden.', clues: [] },
      wapenkamer: { text: 'Alle wapens hangen op hun plek.', clues: [] },
      wijnkelder: { text: 'De karaf staat vol op de plank.', clues: [] }
    },
    clues: {
      val: { title: 'Een val in de fontein', kind: 'spoor', text: 'Holts jas is aan de mouw gescheurd door grote tanden. Hij viel achterover en sloeg met zijn hoofd tegen de stenen rand. Geen mes, geen zwaard, geen gif, geen steen.', excludes: ['w:claymore', 'w:sgian', 'w:haggis', 'w:curling', 'w:karaf'] },
      sporen_tuin: { title: 'Pootafdrukken en laarsjes', kind: 'spoor', text: 'Grote pootafdrukken van een hond, en bij de muur de sporen van smalle laarsjes en drie punten van een statief.' },
      fluitje: { title: 'Een zilveren fluitje', kind: 'voorwerp', text: 'In de sneeuw bij de tuinmuur ligt een zilveren hondenfluitje.' },
      callum_fluit: { title: 'Het fluitje van Callum', kind: 'getuige', text: 'Bran luistert alleen naar een zilveren fluitje. Callum heeft het zijne nog in zijn vestzak.' },
      geleend: { title: 'Het tweede fluitje', kind: 'getuige', text: 'Miss Baird leende vorige week het tweede fluitje van de kennels en bracht het nooit terug.' },
      alibi_callum: { title: 'In de kennels', kind: 'getuige', text: 'Callum was van tien tot elf met de staljongen in de kennels. Bran rende vanaf tien uur los rond.', excludes: ['s:callum'] },
      kaarttafel: { title: 'De kaarttafel', kind: 'getuige', text: 'Lady Euphemia, kapitein Kinloch en de dominee speelden van tien tot elf kaart in de hal. Mevrouw McTavish schonk thee. Alleen Miss Baird ging naar buiten.', excludes: ['s:euphemia', 's:rory', 's:ebenezer', 's:agnes'] },
      isla_foto: { title: 'Foto van "half elf"', kind: 'foto', text: 'Een foto van de kerktoren met de volle maan erboven. Volgens Miss Baird genomen om half elf.' },
      maan: { title: 'Sneeuw tot elf uur', kind: 'getuige', text: 'De herbergier: "Het heeft gesneeuwd tot elf uur, dik en grijs. Pas daarna brak de maan door."' },
      bedrog_woord: { title: '"Bedrog"', kind: 'getuige', text: 'Na het eten keek Holt naar de geestenfoto\'s van Miss Baird en zei: "bedrog".' },
      naar_tuin: { title: 'Naar de tuin', kind: 'getuige', text: 'Mevrouw McTavish zag Miss Baird om kwart over tien met haar statief naar de tuin gaan.' },
      dubbel: { title: 'De Witte Dame', kind: 'foto', text: 'Twee platen van dezelfde gang: één met een witte dame, één zonder. De "geest" is een slimme dubbele belichting.' }
    },
    solved: 'De geestenfoto\'s van Miss Baird waren bedrog, en Holt zou dat in heel Londen vertellen. Ze lokte hem naar de tuin "voor een nachtfoto" en blies twee korte stoten op het geleende fluitje. Bran sprong op Holt af en hij viel in de fontein. Haar foto met de maan moest haar een alibi geven, maar om half elf sneeuwde het nog.'
  });

  // ------------------------------------------------------------------
  CASES.push({
    id: 'toast', title: 'De laatste toast', level: 'Moeilijk', number: 6,
    teaser: 'De nieuwe butler ligt bij de kelderdeur. Een val van de trap, zegt iedereen. Maar de kelder is op slot.',
    intro: [
      'Nieuwjaarsnacht, half één. Iedereen heft net het glas op 1888, als een dienstmeisje gilt: bij de kelderdeur ligt Ewan Crombie, de nieuwe butler uit Edinburgh.',
      '"Gevallen," zegt men. "Die trap is spiegelglad." Maar Crombie was pas drie weken in dienst en telde alles: elk zilveren lepeltje, elke fles.',
      'De kelderdeur zit op slot, en niemand weet waar de sleutel is. Je hebt een manier nodig om naar binnen te gaan.'
    ],
    start: 'hal', startTime: 24 * 60 + 30, goodTime: 28 * 60,
    victim: 'Ewan Crombie',
    solution: { s: 'agnes', w: 'karaf', r: 'wijnkelder', motive: 'diefstal' },
    motives: [
      { id: 'diefstal', text: 'Crombie had een diefstal ontdekt' },
      { id: 'plaats', text: 'Crombie zou haar plaats in het huishouden innemen' },
      { id: 'schulden', text: 'Speelschulden bij de butler' },
      { id: 'liefde', text: 'Een liefde die geheim moest blijven' }
    ],
    hints: [
      'Wie heeft er een sleutel van de kelder, behalve de bediening?',
      'Miss Baird fotografeerde de toast. Wie staat er níet op?',
      'Crombie schreef alles op. Laat zijn boekje zien in de herberg.'
    ],
    people: {
      agnes: { at: 'hal', intro: 'Mevrouw McTavish staat stijf rechtop, met haar sleutelbos in haar hand.', questions: [
        { id: 'a1', q: 'Waar was u rond middernacht?', a: 'In de keuken, de afwas. De hele tijd. In de kelder ben ik vanavond niet geweest.', gives: 'agnes_keuken' },
        { id: 'a2', q: 'De kapitein zag u om tien voor twaalf de keldertrap afgaan.', a: 'Haar sleutels rinkelen. "De kapitein had al flink wat op. Ik… ik moest iets halen. Meer niet."', requires: 'trap_gezien' },
        { id: 'a3', q: 'In de herberg staan flessen Dunmorrach 1850, getekend A.M.', a: '"Mijn zuster in Glasgow is ziek, inspecteur. De dokter kost geld. De laird drinkt die flessen toch nooit." Ze huilt.', requires: 'whisky_herberg' }
      ] },
      rory: { at: 'hal', intro: 'Kapitein Kinloch heeft zijn glas nog in de hand.', questions: [
        { id: 'r1', q: 'Heeft u iets gezien voor middernacht?', a: 'Om tien voor twaalf ging mevrouw McTavish met een lantaarn de keldertrap af. Crombie liep vlak achter haar aan, met zijn zwarte boekje.', gives: 'trap_gezien' },
        { id: 'r2', q: 'Waar was u om middernacht?', a: 'Hier. Ik heb het hardst gezongen van iedereen. Vraag Miss Baird maar, die stond met haar camera klaar.' }
      ] },
      euphemia: { at: 'bibliotheek', intro: 'Lady Euphemia zit met een deken om haar schouders.', questions: [
        { id: 'e1', q: 'Heeft u een sleutel van de kelder?', a: 'Natuurlijk. De vrouw des huizes heeft van elke deur een reservesleutel. Hier, neem maar.', gives: 'reservesleutel' },
        { id: 'e2', q: 'Wat vond u van Crombie?', a: 'Een uitstekende butler. Vanavond zei hij nog dat hij me morgen iets belangrijks moest vertellen over het huishouden.', gives: 'crombie_nieuws' }
      ] },
      isla: { at: 'hal', intro: 'Miss Baird klapt haar statief in.', questions: [
        { id: 'i1', q: 'Heeft u de toast gefotografeerd?', a: 'Precies om middernacht. Iedereen staat erop, kijk maar. Behalve de bediening natuurlijk.', gives: 'toast_foto' }
      ] },
      ebenezer: { at: 'hal', intro: 'De dominee heeft zijn glas niet aangeraakt.', questions: [
        { id: 'd1', q: 'Wie ontbrak er bij de toast?', a: 'Mevrouw McTavish, en de butler. Ik vond het al vreemd. Die twee missen nooit iets.', gives: 'ontbraken' }
      ] },
      callum: { at: 'kennels', intro: 'Callum houdt de honden rustig. Buiten knalt nog wat vuurwerk.', questions: [
        { id: 'c1', q: 'Was u bij de toast?', a: 'Nee, bij de honden. Het vuurwerk maakt ze gek. De staljongen zat de hele tijd bij me.', gives: 'callum_stal' },
        { id: 'c2', q: 'Kende u Crombie?', a: 'Een stijve Edinburgher. Hij telde alles, zelfs mijn haver. Hij vroeg me of ik iemand flessen naar het dorp had zien dragen.' }
      ] }
    },
    places: {
      hal: { text: 'Bij de kelderdeur ligt Ewan Crombie. De deur zelf zit op slot.', clues: ['lichaam', 'notitieboek'] },
      wijnkelder: { requires: 'reservesleutel', locked: 'De kelderdeur zit op slot. Je hebt een sleutel nodig.', text: 'Met de reservesleutel open je de kelder. Het ruikt naar boenwas, alsof hier net is schoongemaakt.', clues: ['karaf', 'bloed_trap', 'lege_rekken'] },
      herberg: { text: 'De herberg is vol: half Kilbrannoch viert nieuwjaar.', clues: [], more: [{ requires: 'notitieboek', clue: 'whisky_herberg', text: 'Je laat de herbergier de lijst uit Crombies boekje zien. Hij wordt rood:' }] },
      wapenkamer: { text: 'Alle zwaarden en messen hangen op hun plek.', clues: ['wapens_ok'] },
      botenhuis: { text: 'De curlingstenen liggen netjes in de kist. Alle acht.', clues: ['stenen_ok'] }
    },
    clues: {
      lichaam: { title: 'Kristal in zijn haar', kind: 'spoor', text: 'Crombie heeft een harde klap op zijn achterhoofd gekregen. In zijn haar glinsteren kleine kristalscherfjes. Geen snee, geen beet, geen gif.', excludes: ['w:claymore', 'w:sgian', 'w:haggis', 'w:deerhound'] },
      notitieboek: { title: 'Het zwarte boekje', kind: 'brief', text: 'In Crombies jaszak: "Kelder: 14 flessen Dunmorrach 1850 weg. Alleen A.M. heeft nog een sleutel. Morgen naar de laird. Zij weet dat ik het weet."' },
      karaf: { title: 'De afgebroken karaf', kind: 'voorwerp', text: 'De kristallen whiskykaraf staat schoongewassen op de plank. Aan de rand ontbreekt een schilfer, zo groot als de scherfjes in Crombies haar.' },
      bloed_trap: { title: 'De onderste traptree', kind: 'spoor', text: 'Op de onderste traptree zit een veeg bloed, haastig weggepoetst. Crombie is hier beneden gestorven en naar boven gesleept.' },
      lege_rekken: { title: 'Lege rekken', kind: 'spoor', text: 'In het rek voor Dunmorrach 1850 liggen nog maar zes flessen. Er is plaats voor twintig.' },
      trap_gezien: { title: 'De keldertrap af', kind: 'getuige', text: 'Kapitein Kinloch zag mevrouw McTavish om tien voor twaalf met een lantaarn de keldertrap afgaan. Crombie liep achter haar aan.' },
      agnes_keuken: { title: '"De hele tijd in de keuken"', kind: 'getuige', text: 'Mevrouw McTavish zegt dat ze rond middernacht in de keuken was en niet in de kelder is geweest.' },
      reservesleutel: { title: 'De reservesleutel', kind: 'voorwerp', text: 'Lady Euphemia geeft je haar reservesleutel van de kelder.' },
      crombie_nieuws: { title: 'Belangrijk nieuws', kind: 'getuige', text: 'Crombie wilde Lady Euphemia morgen iets belangrijks vertellen over het huishouden.' },
      toast_foto: { title: 'Foto van de toast', kind: 'foto', text: 'Om middernacht in de hal: Lady Euphemia, kapitein Kinloch, de dominee en Miss Baird zelf, met de zelfontspanner. Callum en mevrouw McTavish staan er niet op.', excludes: ['s:euphemia', 's:rory', 's:ebenezer', 's:isla'] },
      ontbraken: { title: 'Wie ontbrak er?', kind: 'getuige', text: 'Bij de toast ontbraken mevrouw McTavish en de butler.' },
      callum_stal: { title: 'Bij de honden', kind: 'getuige', text: 'Callum zat tijdens de toast met de staljongen bij de honden.', excludes: ['s:callum'] },
      whisky_herberg: { title: 'Dunmorrach 1850 in de herberg', kind: 'getuige', text: 'Achter de toog staan acht flessen Dunmorrach 1850. "Gekocht van iemand van het kasteel," zegt de herbergier. "Ze tekende met A.M."' },
      wapens_ok: { title: 'Alle wapens op hun plek', kind: 'spoor', text: 'In de wapenkamer ontbreekt niets.' },
      stenen_ok: { title: 'Acht stenen', kind: 'voorwerp', text: 'Alle acht curlingstenen liggen in de kist, zonder een spoortje bloed.', excludes: ['w:curling'] }
    },
    solved: 'Mevrouw McTavish verkocht al maanden whisky van de laird aan de herberg, voor de dokter van haar zieke zuster. Crombie ontdekte het en volgde haar naar de kelder. Daar sloeg ze hem met de kristallen karaf. Ze sleepte hem naar de trap, zodat het op een val leek, en deed de kelder op slot. Maar een schilfer kristal en een zwart boekje vertelden de waarheid.'
  });

  root.CD_CASES = CASES;
})(typeof window !== 'undefined' ? window : globalThis);
