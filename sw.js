// ClueDunnit offline: bewaart alle spelbestanden in de browser.
// Verhoog VERSIE na elke wijziging, dan haalt de app de nieuwe bestanden op.
const VERSIE = 'cluedunnit-v40';
const BESTANDEN = [
  './', './index.html', './manifest.webmanifest', './css/style.css', './fonts/fonts.css',
  './fonts/AlegreyaSans-400.woff2', './fonts/AlegreyaSans-500.woff2', './fonts/AlegreyaSans-700.woff2',
  './fonts/IMFellEnglish-400.woff2', './fonts/IMFellEnglish-400i.woff2',
  './js/data.js', './js/engine.js', './js/ai.js', './js/art.js', './js/sound.js', './js/fx.js',
  './js/mapart.js', './js/board.js', './js/cases.js', './js/cases-extra.js', './js/scenes.js', './js/howto.js', './js/tutorial.js', './js/ui.js', './js/story.js', './js/finale.js', './js/medals.js', './js/daily.js', './js/tv.js', './js/net.js', './js/vendor/peerjs.min.js', './js/vendor/peerjs-LICENSE.txt', './fonts/OFL-AlegreyaSans.txt', './fonts/OFL-IMFellEnglish.txt',
  './media/icon.svg', './media/hero.webp', './media/achtergrond-nacht.webp', './media/achtergrond-dag.webp', './media/kaartrug.webp', './media/envelop.webp', './media/wapenschild.webp', './media/icon-192.png', './media/icon-512.png', './media/icon-180.png', './media/muziek.mp3', './media/dagzaak.webp', './media/medaille-brons.webp', './media/medaille-zilver.webp', './media/medaille-goud.webp', './media/geheim.webp', './media/ontsnapt.webp', './media/vrij.webp', ...['spook', 'stroom', 'storm', 'vuurwerk', 'doedelzak', 'klok', 'lantaarn'].map(id => './media/verrassing-' + id + '.webp'),
  ...['euphemia', 'rory', 'ebenezer', 'agnes', 'callum', 'isla', 'grant'].map(n => './media/portret-' + n + '.webp'),
  ...['hogmanay', 'loch', 'doedelzak', 'haggis', 'spook', 'toast', 'dertien', 'inkt', 'smid', 'burns', 'blaffen', 'schaduw1', 'schaduw2', 'schaduw3'].map(n => './media/zaak-' + n + '.webp'),
  ...['klokkentoren', 'bibliotheek', 'hal', 'wapenkamer', 'wijnkelder', 'kapel', 'tuin', 'kennels', 'botenhuis', 'smidse', 'herberg', 'pastorie'].map(n => './media/kamer-' + n + '.webp'),
  ...['kasteel', 'landgoed', 'dorp'].map(n => './media/tegel-' + n + '.webp'),
  ...['claymore', 'haggis', 'deerhound', 'sgian', 'curling', 'karaf'].map(n => './media/wapen-' + n + '.webp'),
  ...['euphemia', 'rory', 'ebenezer', 'agnes', 'callum', 'isla'].map(n => './media/slot-' + n + '.webp')
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSIE).then(c => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Eerst het internet proberen (zo zie je altijd de nieuwste versie), en zonder internet de bewaarde kopie.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.status === 200 && !e.request.headers.has('range')) { const kopie = res.clone(); caches.open(VERSIE).then(c => c.put(e.request, kopie)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html'))));
});
