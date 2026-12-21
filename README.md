# ClueDunnit

Een detectivespel voor het hele gezin. Kasteel Dunmorrach, oudejaarsnacht 1887: wie heeft Sir Alasdair van het leven beroofd, waarmee en waar?

![Het startscherm met de zaak van de dag](media/intro.gif)

![Een paar beurten tegen de computer, en de envelop aan het eind](media/spel.gif)

![De verhaalmodus](media/verhaal.gif)

## Spelen

Open `index.html` in je browser (dubbelklikken is genoeg). Er is geen internet nodig.

- Alleen tegen 1 tot 5 computerspelers, of met z'n tweeën op één apparaat (tegen elkaar of samen) plus 0 tot 4 computerspelers.
- **Online**, ieder op een eigen telefoon, tablet of computer: 2 tot 6 mensen plus computerspelers, tegen elkaar of samen. Zie hieronder.
- Computerspelers op drie niveaus: Makkelijk, Normaal en Sluw.
- **Speel de dader** (nieuw): jouw naam zit in de envelop, en 2 tot 5 computerspelers zoeken jou. Je wint als je na middernacht met de roeiboot uit het Botenhuis vlucht, als je volhoudt tot 06:00, of als elke speurder de verkeerde beschuldigt. Je mag drie keer liegen: een kaart verzwijgen als iemand iets vermoedt, of een speurder een vals gerucht influisteren. Maar wie je op een tegenspraak betrapt, weet meteen dat jij het was. Onder **Speurders** zie je per computerspeler hoe dicht die bij de waarheid zit.
- Extra regels (los aan of uit te zetten): de nacht, de klokkentoren met geruchten, mist, geheime gangen, het rijtuig en de verrassingen van het uur.
- Nieuw? Klik op het startscherm op **Zo speel je** voor de regels in dertien korte stappen (envelop, rondlopen, vermoeden, antwoorden, wegstrepen, beschuldigen, de nacht, verrassingen van het uur, de ontknoping, zaak van de dag en medailles, speel de dader, de verhaalmodus en handige tips).
- Liever meteen proberen? Kies **Oefenpotje met uitleg**: inspecteur Grant speelt met je mee en legt bij elke stap uit wat je moet doen (tegen 2 makkelijke computerspelers, zonder extra regels). Je kunt de uitleg altijd stoppen.
- Extra regels: **de nacht** (20:00 tot 06:00, een half uur per ronde; om 06:00 ontsnapt de dader), **de klokkentoren** (elk uur krijgt wie het minst weet een gerucht), **mist** (op het landgoed 2 stappen minder), **geheime gangen** (Bibliotheek–Klokkentoren en Wijnkelder–Kapelruïne), **het rijtuig** (Kennels–Smidse) en **verrassingen van het uur** (nieuw: bij elke klokslag gebeurt er iets, tot de klok weer slaat: vuurwerk boven het loch, een sneeuwstorm, alle kaarsen waaien uit, de doedelzak roept iedereen naar de Grote Hal, het spook van de laird geeft elke speurder een gerucht, de koster zet de klok een halfuur terug, of de lantaarns verdrijven de mist).
- Verhaalmodus: los als inspecteur Elspeth Grant elf losse zaken op, van makkelijk tot moeilijk, en de lange zaak *De lange schaduw van Dunmorrach* in drie hoofdstukken. Elk hoofdstuk gaat open als het vorige is opgelost. Alles samen duurt zo'n vier tot vijf uur. Sommige plekken zitten op slot tot je de juiste aanwijzing hebt. Vind aanwijzingen, verhoor verdachten en verdien tot drie sterren per zaak.
- **Zaak van de dag**: elke dag één nacht met voor iedereen dezelfde kaarten en dezelfde dader. Alleen je eerste poging telt; deel je score met **Deel je score** en houd je reeks dagen bij.
- **De ontknoping**: aan het eind breek je het lakzegel van de envelop, de drie kaarten komen eruit en je leest *Zo is het gegaan*: wanneer, waarom en hoe het gebeurde.
- **Terugblik** na elk potje: wie welke kaarten had, de hele nacht op een rij, en het moment waarop je het had kunnen weten.
- **Prijzenkast** met 24 medailles (brons, zilver en goud), van je eerste nacht tot het hele casusboek.
- **Een levende kaart**: pionnen lopen stap voor stap en laten voetstappen in de sneeuw achter, de nacht wordt donkerder tot middernacht, tegen zessen kleurt de dageraad de kaart en gaan de ramen één voor één uit. De computerspelers praten in tekstballonnen boven hun pion.
- **Instellingen** (op het startscherm en via het tandwiel in het spel): snelheid van de computerspelers, geluid, achtergrondmuziek aan/uit, lettergrootte, Nacht/Daglicht/Zoals mijn apparaat, Minder beweging, tv-stand, hulp in het notitieboek, bevestigen bij beschuldigen, je statistieken en voortgang wissen, trillen op de telefoon (Android) aan of uit.

## Online spelen, ieder op een eigen apparaat

1. Open ClueDunnit via de website: <https://jmblom73.github.io/cluedunnit/> (of de geïnstalleerde app). Er is internet nodig.
2. Kies bij *Hoeveel mensen spelen er?* de knop **Online, ieder op een eigen apparaat**.
3. Eén persoon kiest **Nieuw online spel maken** en krijgt een code van vier tekens, bijvoorbeeld `K7QP`. Geef die code door, of deel de link.
4. De anderen kiezen ook **Online**, tikken de code in en kiezen **Doe mee**. Met de gedeelde link gaat dat vanzelf.
5. Iedereen kiest een verdachte. Wie het spel maakte, kiest de computerspelers, tegen elkaar of samen, en de extra regels, en drukt op **Begin de nacht samen**.

Iedereen ziet alleen de eigen kaarten en het eigen notitieboek. Ben je de verbinding even kwijt, of herlaad je de pagina, dan doe je vanzelf weer mee waar je was (tik zo nodig de code opnieuw in). Stopt degene die het spel maakte, dan stopt het spel voor iedereen.

Hoe het werkt: de apparaten praten rechtstreeks met elkaar (WebRTC). Om elkaar te vinden gebruiken ze de gratis openbare dienst van [PeerJS](https://peerjs.com) (`js/vendor/peerjs.min.js`, MIT-licentie). Lukt een rechtstreekse verbinding niet, bijvoorbeeld op sommige mobiele netwerken, dan loopt het verkeer via een gratis doorgeefserver van PeerJS. Er is geen eigen server en er wordt niets bewaard. In het Artifact-venster van Claude werkt online spelen niet, omdat dat venster zulke verbindingen blokkeert.

## Op je telefoon of tablet, ook zonder internet

1. Open de online versie in Chrome (Android) of Safari (iPhone/iPad).
2. Android: menu ⋮ en dan **App installeren** of **Toevoegen aan startscherm**. iPhone: deelknop en dan **Zet op beginscherm**.
3. Open ClueDunnit één keer met internet. Daarna werkt het ook in vliegtuigstand.

Op een klein scherm kun je de kaart met de knoppen + en − in- en uitzoomen en met je vinger verschuiven. De kaart schuift vanzelf mee naar wie er aan de beurt is.

## Bestanden

| Map | Inhoud |
| --- | --- |
| `js/data.js` | Verdachten, wapens, locaties en het bord |
| `js/engine.js` | De spelregels (zonder schermcode) |
| `js/ai.js` | De computerspelers |
| `js/board.js`, `js/mapart.js`, `js/art.js` | De getekende kaart (perkament, inkt en aquarel), portretten en voorwerpen |
| `assets/STIJL.md`, `assets/PROMPTS.md` | Stijlgids en kant-en-klare Gemini-prompts voor alle geschilderde beelden (portretten, sfeerplaten, kamers, wapens, achtergrond, kaartrug, wapenschild, slotbeelden, en nieuw: medailles en de zaak van de dag) |
| `js/net.js`, `js/vendor/peerjs.min.js` | Online spelen: speelcode, wachtkamer, zetten via de host, opnieuw verbinden |
| `js/tv.js` | Tv-stand: groter beeld, spelen met de pijltjes, OK en Terug (vanzelf aan op een smart-tv, of via Instellingen, of met `?tv=1`) |
| `js/ui.js`, `js/sound.js`, `js/fx.js` | Schermen, knoppen, geluid, sneeuw, vuurwerk en klokslag |
| `media/muziek.mp3` | Achtergrondmuziek *The Stone Hall at Dusk* (begint na de eerste klik, speelt steeds opnieuw) |
| `js/finale.js` | De ontknoping: envelop met lakzegel, *Zo is het gegaan* en de terugblik |
| `js/medals.js` | Medailles en de prijzenkast |
| `js/daily.js` | De zaak van de dag |
| `js/howto.js` | De uitleg "Zo speel je" |
| `js/tutorial.js` | Oefenpotje met uitleg: inspecteur Grant begeleidt je eerste beurten |
| `js/cases.js`, `js/cases-extra.js`, `js/story.js` | De zaken van de verhaalmodus (1-6 en 7-14) en hoe die werkt |
| `sw.js`, `manifest.webmanifest` | Offline spelen en installeren als app |
| `test/sim.js` | Speelt 400 potjes met computerspelers: `node test/sim.js` |
| `test/cases.js` | Controleert of elke zaak klopt: `node test/cases.js` |
| `test/dader.js` | Speelt 600 potjes "Speel de dader" (eerlijk en met leugens) en controleert dat de speurders alleen echte leugens doorzien: `node test/dader.js` |


## Een nieuwe zaak toevoegen

Een zaak is gewone tekst in `js/cases.js` of `js/cases-extra.js`. Een hoofdstuk van een lange zaak krijgt daarnaast `series`, `chapter` en `after` (het hoofdstuk dat eerst opgelost moet zijn), en eventueel `startClues` (aanwijzingen die je meteen hebt). Kopieer een bestaande zaak en pas de personen, plekken en aanwijzingen aan. Draai daarna `node test/cases.js` om te controleren of alles te vinden is en of geen aanwijzing de dader ten onrechte uitsluit.

## Over dit spel

© 2026 jmblom73. Alle rechten voorbehouden. Je mag het spel spelen en delen via de link, maar de code, teksten, beelden en muziek mag je niet zonder toestemming hergebruiken.

ClueDunnit is een eigen spel, gemaakt voor familie en vrienden. Het is niet verbonden aan Hasbro of Cluedo en wordt niet door hen gesteund of goedgekeurd. Cluedo is een merk van Hasbro.

In het spel staat dit ook onder **Over dit spel** (onderaan het startscherm en in Instellingen).

### Credits

- **Idee, spel en verhalen**: jmblom73, met hulp van Claude (Anthropic).
- **Beelden**: geschilderd met Gemini (Google). De kaart, de iconen en de animaties zijn in code getekend.
- **Muziek**: *The Stone Hall at Dusk*, door jmblom73.
- **Lettertypes**: *IM Fell English* (© 2010 Igino Marini) en *Alegreya Sans* (© 2013 The Alegreya Sans Project Authors), onder de SIL Open Font License 1.1. De licenties staan in `fonts/OFL-IMFellEnglish.txt` en `fonts/OFL-AlegreyaSans.txt`.
- **Online spelen**: [PeerJS](https://peerjs.com) 1.5.4 (© 2015 Michelle Bu en Eric Zhang), onder de MIT-licentie. De licentie staat in `js/vendor/peerjs-LICENSE.txt`.
