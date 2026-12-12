# ClueDunnit

Een detectivespel voor het hele gezin. Kasteel Dunmorrach, oudejaarsnacht 1887: wie heeft Sir Alasdair van het leven beroofd, waarmee en waar?

![Het startscherm](media/intro.gif)

![Een paar beurten tegen de computer](media/spel.gif)

![De verhaalmodus](media/verhaal.gif)

## Spelen

Open `index.html` in je browser (dubbelklikken is genoeg). Er is geen internet nodig.

- Alleen tegen 1 tot 5 computerspelers, of met z'n tweeën op één apparaat (tegen elkaar of samen) plus 0 tot 4 computerspelers.
- Computerspelers op drie niveaus: Makkelijk, Normaal en Sluw.
- Extra regels (los aan of uit te zetten): de nacht, de klokkentoren met geruchten, mist, geheime gangen en het rijtuig.
- Nieuw? Klik op het startscherm op **Zo speel je** voor de regels in vijf korte stappen.
- Verhaalmodus: los als inspecteur Elspeth Grant elf losse zaken op, van makkelijk tot moeilijk, en de lange zaak *De lange schaduw van Dunmorrach* in drie hoofdstukken. Elk hoofdstuk gaat open als het vorige is opgelost. Alles samen duurt zo'n vier tot vijf uur. Sommige plekken zitten op slot tot je de juiste aanwijzing hebt. Vind aanwijzingen, verhoor verdachten en verdien tot drie sterren per zaak.
- **Instellingen** (op het startscherm en via het tandwiel in het spel): snelheid van de computerspelers, geluid, lettergrootte, Nacht/Daglicht/Zoals mijn apparaat, Minder beweging, tv-stand, hulp in het notitieboek, bevestigen bij beschuldigen, je statistieken en voortgang wissen.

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
| `assets/STIJL.md`, `assets/PROMPTS.md` | Stijlgids en kant-en-klare Gemini-prompts voor geschilderde portretten en sfeerplaten |
| `js/tv.js` | Tv-stand: groter beeld, spelen met de pijltjes, OK en Terug (vanzelf aan op een smart-tv, of via Instellingen, of met `?tv=1`) |
| `js/ui.js`, `js/sound.js`, `js/fx.js` | Schermen, knoppen, geluid, sneeuw, vuurwerk en klokslag |
| `js/howto.js` | De uitleg "Zo speel je" |
| `js/cases.js`, `js/cases-extra.js`, `js/story.js` | De zaken van de verhaalmodus (1-6 en 7-14) en hoe die werkt |
| `sw.js`, `manifest.webmanifest` | Offline spelen en installeren als app |
| `test/sim.js` | Speelt 400 potjes met computerspelers: `node test/sim.js` |
| `test/cases.js` | Controleert of elke zaak klopt: `node test/cases.js` |

Lettertypes: IM Fell English en Alegreya Sans (SIL Open Font License), meegeleverd in `fonts/`.

## Een nieuwe zaak toevoegen

Een zaak is gewone tekst in `js/cases.js` of `js/cases-extra.js`. Een hoofdstuk van een lange zaak krijgt daarnaast `series`, `chapter` en `after` (het hoofdstuk dat eerst opgelost moet zijn), en eventueel `startClues` (aanwijzingen die je meteen hebt). Kopieer een bestaande zaak en pas de personen, plekken en aanwijzingen aan. Draai daarna `node test/cases.js` om te controleren of alles te vinden is en of geen aanwijzing de dader ten onrechte uitsluit.
