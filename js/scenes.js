// ClueDunnit – filmische sfeerplaten bij het begin en het einde van een zaak,
// en de lijst met geschilderde beelden (uit Gemini) die al in media/ staan.
(function (root) {
  'use strict';

  // Zet hier een naam bij zodra het beeld in media/ staat (zie assets/PROMPTS.md).
  // portraits: 'euphemia', 'rory', 'ebenezer', 'agnes', 'callum', 'isla', 'grant' -> media/portret-<id>.webp
  // plates: zaak-id, bijv. 'hogmanay' -> media/zaak-hogmanay.webp
  const ASSETS = { culprit: true, events: ['spook', 'stroom', 'storm', 'vuurwerk', 'doedelzak', 'klok', 'lantaarn'], medals: true, daily: true, portraits: ['euphemia', 'rory', 'ebenezer', 'agnes', 'callum', 'isla', 'grant'], hero: true, bg: true, cardback: true, envelope: true, crest: true, endings: ['euphemia', 'rory', 'ebenezer', 'agnes', 'callum', 'isla'], rooms: ['klokkentoren', 'bibliotheek', 'hal', 'wapenkamer', 'wijnkelder', 'kapel', 'tuin', 'kennels', 'botenhuis', 'smidse', 'herberg', 'pastorie'], tiles: ['kasteel', 'landgoed', 'dorp'], weapons: ['claymore', 'haggis', 'deerhound', 'sgian', 'curling', 'karaf'], plates: ['hogmanay', 'loch', 'doedelzak', 'haggis', 'spook', 'toast', 'dertien', 'inkt', 'smid', 'burns', 'blaffen', 'schaduw1', 'schaduw2', 'schaduw3'] };

  // welke plek hoort bij de plaat (de plek van het begin, nooit de oplossing)
  const PLACE = { hogmanay: 'wapenkamer', loch: 'botenhuis', doedelzak: 'kapel', haggis: 'pastorie', spook: 'tuin', toast: 'wijnkelder',
    dertien: 'klokkentoren', inkt: 'bibliotheek', smid: 'smidse', burns: 'herberg', blaffen: 'kennels', schaduw1: 'botenhuis', schaduw2: 'kapel', schaduw3: 'hal' };

  // geschilderde platen die buiten spelen: alleen daar valt sneeuw (binnen niet)
  const OUTDOOR = ['loch', 'doedelzak', 'spook', 'blaffen', 'schaduw1', 'schaduw2'];

  // ramen op de binnenplaten, in procenten van het hele beeld (1280x720): links, boven, breed, hoog, vorm
  // ('a' = spitsboog, 'r' = rond, anders recht). Achter deze ramen valt wel sneeuw.
  const WINDOWS = {
    hogmanay: [[62.6, 15, 12.8, 41, 'a']],
    haggis: [[75.8, 12.5, 13.6, 45.5]],
    toast: [[20, 0, 15, 32]],
    dertien: [[11.4, 36, 5.4, 22, 'a'], [51.2, 22.5, 24, 43, 'r']],
    inkt: [[83, 3, 9.2, 59, 'a']],
    smid: [[55.6, 31, 5, 21], [77.2, 24, 8, 56], [95.3, 19.5, 4.7, 37]],
    burns: [[55.6, 24.5, 7.8, 20.5], [78.8, 16.5, 15.6, 30.5]],
    schaduw3: [[80.8, 12, 10.6, 53, 'a'], [63.6, 26, 5.4, 38, 'a'], [53.2, 37, 3, 26, 'a']]
  };

  function winSnow(id) {
    const r = seeded(id.length * 31 + id.charCodeAt(0));
    return (WINDOWS[id] || []).map(([x, y, w, h, f]) => {
      let flakes = '';
      const n = Math.max(5, Math.min(16, Math.round(w * h / 30)));
      for (let i = 0; i < n; i++) flakes += `<i style="left:${(r() * 100).toFixed(0)}%;animation-delay:-${(r() * 6).toFixed(1)}s;animation-duration:${(3.5 + r() * 3).toFixed(1)}s;--s:${(1.5 + r() * 1.6).toFixed(1)}px"></i>`;
      return `<span class="plate-win${f ? ' win-' + f : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${flakes}</span>`;
    }).join('');
  }

  function seeded(n) { let s = n; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  // getekende plaat: perkament, inkt, de plek groot in beeld en het kasteel in de verte
  function drawn(c, when) {
    const r = seeded(c.number * 17 + 3);
    const place = PLACE[c.id] || c.start;
    const art = root.CD_MAPART ? root.CD_MAPART.room(place) : '';
    let stars = '';
    for (let i = 0; i < 26; i++) stars += `<circle cx="${(r() * 640).toFixed(0)}" cy="${(r() * 120).toFixed(0)}" r="${(0.6 + r() * 1.2).toFixed(1)}"/>`;
    let pines = '';
    for (let i = 0; i < 14; i++) { const x = r() * 640, k = 6 + r() * 8, y = 214 + r() * 10; if (x > 60 && x < 230 || x > 280 && x < 580) continue; pines += `<path d="M${x.toFixed(0)} ${(y - k * 2.2).toFixed(0)} l${k.toFixed(0)} ${(k * 2.2).toFixed(0)} h${(-k * 2).toFixed(0)}z"/>`; }
    return `<svg class="plate-svg" viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="plSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="pl-sky1"/><stop offset="1" class="pl-sky2"/></linearGradient>
        <radialGradient id="plLight" cx="${when === 'dawn' ? '78%' : '50%'}" cy="${when === 'dawn' ? '70%' : '62%'}" r="60%"><stop offset="0" stop-color="#F2B65A" stop-opacity=".45"/><stop offset="1" stop-color="#F2B65A" stop-opacity="0"/></radialGradient>
        <radialGradient id="plVig" cx="50%" cy="50%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
        <filter id="plRough"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
      </defs>
      <g class="plate-zoom">
        <rect width="640" height="280" fill="url(#plSky)"/>
        <g class="pl-stars">${stars}</g>
        <circle class="pl-moon" cx="${when === 'dawn' ? 560 : 520}" cy="${when === 'dawn' ? 200 : 58}" r="${when === 'dawn' ? 30 : 20}"/>
        <path class="pl-hills" d="M0 196 L70 150 L130 182 L210 128 L290 176 L360 140 L440 186 L520 132 L590 170 L640 150 V280 H0Z"/>
        <g class="pl-castle" filter="url(#plRough)" transform="translate(-160 4)"><path d="M250 196 v-40 h10 v-14 l8 -12 l8 12 v14 h12 v-24 h8 v-8 h6 v8 h8 v24 h14 v-20 l9 -14 l9 14 v20 h10 v40z"/>
          <rect class="pl-win" x="273" y="164" width="3" height="6"/><rect class="pl-win" x="302" y="150" width="3" height="6"/><rect class="pl-win" x="330" y="160" width="3" height="6"/><rect class="pl-win" x="345" y="176" width="3" height="5"/></g>
        <path class="pl-snow" d="M0 214 C120 204 260 222 400 210 C500 202 580 214 640 208 V280 H0Z"/>
        <g class="pl-pines">${pines}</g>
        <g class="pl-card" transform="translate(300 126)"><rect width="248" height="118" rx="8" class="pl-paper"/><rect x="6" y="6" width="236" height="106" rx="5" class="pl-paper-in"/>
          <clipPath id="plClip"><rect x="7" y="7" width="234" height="104" rx="5"/></clipPath><g clip-path="url(#plClip)"><g class="map" transform="translate(-40 6) scale(1.32)" filter="url(#plRough)">${art}</g></g></g>
        <rect width="640" height="280" fill="url(#plLight)"/>
      </g>
      <rect width="640" height="280" fill="url(#plVig)"/>
    </svg>`;
  }

  function dust() {
    let s = '';
    for (let i = 0; i < 16; i++) s += `<i style="left:${(i * 6.3 + 3) % 100}%;animation-delay:${(i * 0.73) % 6}s;animation-duration:${6 + (i % 5)}s"></i>`;
    return `<span class="plate-dust" aria-hidden="true">${s}</span>`;
  }

  // de plaat bovenaan het begin (when 'night') of het einde (when 'dawn') van een zaak
  function plate(c, when) {
    const painted = ASSETS.plates.includes(c.id);
    // het beeld en de sneeuw achter de ramen bewegen samen mee
    const img = painted
      ? `<div class="plate-pic"><img class="plate-img" src="media/zaak-${c.id}.webp" alt="" width="1280" height="720" onerror="this.parentNode.remove()">${OUTDOOR.includes(c.id) ? '' : `<span class="plate-wins" aria-hidden="true">${winSnow(c.id)}</span>`}</div>` : '';
    // de getekende terugval is altijd een buitenplaat
    const snow = !painted || OUTDOOR.includes(c.id) ? dust() : '';
    return `<figure class="plate plate-${when || 'night'}">${drawn(c, when)}${img}${snow}</figure>`;
  }

  // geschilderd kasteel op de voorpagina (media/hero.webp), met de getekende scène als terugval
  function hero() {
    if (typeof document === 'undefined') return;
    if (!ASSETS.hero) { const s0 = document.querySelector('.scene'); if (s0) s0.classList.remove('wait-hero'); return; }
    const sc = document.querySelector('.scene'); if (!sc || sc.querySelector('.hero-img')) return;
    const img = document.createElement('img');
    img.className = 'hero-img'; img.decoding = 'async'; img.fetchPriority = 'high'; img.src = 'media/hero.webp'; img.alt = ''; img.width = 1493; img.height = 640;
    img.onload = () => sc.classList.add('painted');
    img.onerror = () => { img.remove(); sc.classList.remove('wait-hero'); };
    sc.insertBefore(img, sc.querySelector('canvas'));
  }
  hero();
  if (typeof document !== 'undefined') {
    const H = document.documentElement.classList;
    if (ASSETS.bg) H.add('bg-paint');
    if (ASSETS.cardback) H.add('has-cardback');
    if (ASSETS.envelope) H.add('has-envelope');
    if (ASSETS.daily) H.add('has-daily');
    if (ASSETS.crest) {
      const t = document.getElementById('title');
      if (t && !document.querySelector('.crest')) { const im = document.createElement('img'); im.className = 'crest'; im.src = 'media/wapenschild.webp'; im.alt = ''; im.width = 160; im.height = 160; t.after(im); }
    }
  }
  // slotbeeld bij de ontknoping (de dader bij dageraad), als dat er is
  function ending(suspectId, weaponId) {
    if (!ASSETS.endings.includes(suspectId)) return ASSETS.envelope ? '<img class="ending-envelope" src="media/envelop.webp" alt="" width="220" height="160">' : '';
    // het wapen als bewijsstuk op een perkamenten label in de hoek
    const ev = weaponId && ASSETS.weapons.includes(weaponId) ? `<span class="evidence"><img src="media/wapen-${weaponId}.webp" alt="" width="256" height="256"><b>Bewijsstuk</b></span>` : '';
    return `<div class="ending-pic"><img class="ending-img" src="media/slot-${suspectId}.webp" alt="" width="1280" height="720">${ev}</div>`;
  }

  root.CD_SCENES = { plate, ending, ASSETS, OUTDOOR, WINDOWS };
})(typeof window !== 'undefined' ? window : globalThis);
