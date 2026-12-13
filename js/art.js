// ClueDunnit – getekende portretten en voorwerpen (SVG).
(function (root) {
  'use strict';
  const INK = '#1E2A33';

  // Basis: buste in silhouet. Elk personage krijgt eigen kenmerken.
  const BUST = 'M14 120 C16 96 30 86 42 83 L44 74 C36 70 32 60 32 50 C32 34 41 25 50 25 C59 25 68 34 68 50 C68 60 64 70 56 74 L58 83 C70 86 84 96 86 120 Z';
  const EXTRA = {
    euphemia: '<path d="M38 34 C34 18 46 10 52 12 C62 10 70 20 64 32 C60 26 44 24 38 34Z"/><circle cx="51" cy="12" r="8"/><path d="M60 8 C70 -2 82 2 84 6 C76 6 68 8 62 14Z"/><path d="M40 84 L50 98 L60 84" fill="none" stroke="#E6ECEF" stroke-width="1.6" opacity=".55"/>',
    rory: '<path d="M33 40 L35 18 L65 18 L67 40 C60 36 40 36 33 40Z"/><rect x="30" y="38" width="40" height="4" rx="1"/><path d="M16 96 L34 88 L36 94 L18 102Z M84 96 L66 88 L64 94 L82 102Z"/><path d="M50 22 l2 5 5 0 -4 3 2 5 -5 -3 -5 3 2 -5 -4 -3 5 0Z" fill="#E6ECEF" opacity=".5"/>',
    ebenezer: '<path d="M22 36 C24 32 76 32 78 36 C72 40 28 40 22 36Z"/><path d="M36 35 L38 14 C46 11 54 11 62 14 L64 35Z"/><path d="M45 82 L45 96 L50 98 L55 96 L55 82" fill="#E6ECEF" opacity=".8"/>',
    agnes: '<path d="M30 42 C26 24 38 14 50 14 C62 14 74 24 70 42 C66 34 34 34 30 42Z" fill="none" stroke="'+INK+'" stroke-width="7" stroke-dasharray="3 2"/><path d="M33 40 C33 22 67 22 67 40 C60 32 40 32 33 40Z"/><path d="M36 88 L64 88 L66 120 L34 120Z" fill="#E6ECEF" opacity=".35"/>',
    callum: '<ellipse cx="50" cy="30" rx="24" ry="9"/><circle cx="50" cy="19" r="5"/><path d="M36 58 C38 80 62 80 64 58 C58 66 42 66 36 58Z"/><path d="M14 104 L86 92 L86 98 L14 110Z" fill="#E6ECEF" opacity=".25"/>',
    isla: '<path d="M20 34 C30 26 70 22 82 30 C76 34 26 40 20 34Z"/><path d="M34 32 C36 18 62 16 66 30Z"/><path d="M66 30 C74 32 78 40 76 46" fill="none" stroke="'+INK+'" stroke-width="3"/><rect x="40" y="96" width="20" height="14" rx="2" fill="#E6ECEF" opacity=".5"/><circle cx="50" cy="103" r="4" fill="'+INK+'"/>'
  };

  // een geschilderd portret (uit Gemini) gebruiken als het in media/ staat, zie js/scenes.js
  const painted = id => !!(root.CD_SCENES && root.CD_SCENES.ASSETS.portraits.includes(id));

  function portrait(id, color, opts) {
    opts = opts || {};
    const uid = 'pt' + id + Math.random().toString(36).slice(2, 7);
    return `<svg class="portrait" viewBox="0 0 100 130" role="img" aria-label="${opts.label || ''}">
      <defs><radialGradient id="${uid}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="#C9D3D8"/><stop offset="1" stop-color="#7D8D97"/></radialGradient></defs>
      <rect x="3" y="3" width="94" height="124" rx="6" fill="${color}"/>
      <rect x="8" y="8" width="84" height="114" rx="40" fill="url(#${uid})"/>
      <g fill="${INK}"><clipPath id="c${uid}"><rect x="8" y="8" width="84" height="114" rx="40"/></clipPath>
      <g clip-path="url(#c${uid})">${painted(id) ? `<image href="media/portret-${id}.webp" x="-5" y="6" width="110" height="137.5" preserveAspectRatio="xMidYMin slice"/>` : `<path d="${BUST}"/>${EXTRA[id] || ''}`}</g></g>
    </svg>`;
  }

  const WEAPON = {
    claymore: '<path d="M24 3 L27 8 L27 30 L21 30 L21 8Z"/><path d="M10 30 C14 34 20 31 24 31 C28 31 34 34 38 30 L38 33 C34 37 28 34 24 34 C20 34 14 37 10 33Z"/><rect x="22" y="34" width="4" height="8" rx="1"/><circle cx="24" cy="44" r="2.6"/>',
    haggis: '<path d="M8 30 C8 20 18 15 24 15 C32 15 40 20 40 30 C40 38 32 41 24 41 C16 41 8 38 8 30Z"/><path d="M22 15 C21 11 23 9 24 7 C25 9 27 11 26 15Z"/><path d="M14 9 c-2 3 2 3 0 6 M34 9 c-2 3 2 3 0 6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 29 h18 M17 34 h14" stroke="#1E2A33" stroke-width="1.4"/>',
    deerhound: '<path d="M8 40 L12 26 C12 18 18 12 24 11 L30 6 L31 12 C36 13 40 16 43 20 L44 24 C40 25 36 24 33 23 C31 28 31 34 33 40 Z"/><circle cx="32" cy="17" r="1.6" fill="#1E2A33"/><path d="M24 12 C20 16 20 22 22 26" fill="none" stroke="#1E2A33" stroke-width="1.4"/>',
    sgian: '<path d="M10 38 L28 20 L31 23 L13 41Z" /><path d="M28 20 L40 8 C42 7 42 9 41 10 L31 23Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="40" r="2.6"/>',
    curling: '<path d="M8 32 C8 25 15 22 24 22 C33 22 40 25 40 32 C40 39 33 42 24 42 C15 42 8 39 8 32Z"/><path d="M8 31 H40" stroke="#1E2A33" stroke-width="1.6"/><path d="M20 22 L20 14 L34 12 L34 16 L24 17 L24 22Z"/>',
    karaf: '<path d="M20 6 h8 v4 h-2 v6 C34 19 38 25 38 31 C38 39 32 43 24 43 C16 43 10 39 10 31 C10 25 14 19 22 16 v-6 h-2Z"/><path d="M14 30 L34 30" stroke="#1E2A33" stroke-width="1.4"/><path d="M16 34 L22 40" stroke="#E6ECEF" stroke-width="1.4" opacity=".5"/>'
  };
  function weaponIcon(id, cls) {
    if (root.CD_SCENES && root.CD_SCENES.ASSETS.weapons.includes(id)) return `<svg class="${cls || 'wicon'} painted" viewBox="0 0 48 48" aria-hidden="true"><image href="media/wapen-${id}.webp" width="48" height="48"/></svg>`;
    return `<svg class="${cls || 'wicon'}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${WEAPON[id] || ''}</svg>`; }

  const ROOM = {
    klokkentoren: '<rect x="18" y="12" width="12" height="30"/><path d="M16 12 L24 3 L32 12Z"/><circle cx="24" cy="20" r="4" fill="#1E2A33"/>',
    bibliotheek: '<rect x="8" y="10" width="6" height="30"/><rect x="16" y="14" width="6" height="26"/><rect x="24" y="8" width="6" height="32"/><path d="M32 14 L38 12 L44 38 L38 40Z"/>',
    hal: '<path d="M6 40 V18 L24 8 L42 18 V40Z"/><path d="M14 16 C10 10 12 6 16 4 M34 16 C38 10 36 6 32 4" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="28" width="8" height="12" fill="#1E2A33"/>',
    wapenkamer: '<path d="M10 8 H38 V24 C38 34 30 40 24 43 C18 40 10 34 10 24Z"/><path d="M24 12 V36 M16 22 H32" stroke="#1E2A33" stroke-width="2.4"/>',
    wijnkelder: '<ellipse cx="24" cy="26" rx="14" ry="16"/><path d="M10 18 H38 M10 34 H38" stroke="#1E2A33" stroke-width="2"/>',
    kapel: '<path d="M8 42 V20 L18 10 L28 20 V42Z"/><path d="M28 42 V30 L36 26 L40 30" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16 22 h4 v8 h-4z" fill="#1E2A33"/>',
    tuin: '<path d="M4 42 V22 H10 V42 M38 42 V22 H44 V42" /><path d="M24 40 V28 M18 30 C18 24 30 24 30 30" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="24" cy="41" rx="10" ry="3"/>',
    kennels: '<path d="M6 42 V24 L24 10 L42 24 V42Z"/><path d="M18 42 V32 C18 26 30 26 30 32 V42Z" fill="#1E2A33"/>',
    botenhuis: '<path d="M8 30 L24 12 L40 30Z"/><path d="M4 36 C14 42 34 42 44 36 L40 44 H8Z"/>',
    smidse: '<path d="M6 22 H32 C32 28 26 30 22 30 V36 H30 V40 H12 V36 H18 V30 C12 30 6 28 6 22Z"/><path d="M36 12 C40 16 34 18 38 22" fill="none" stroke="currentColor" stroke-width="2"/>',
    herberg: '<rect x="10" y="14" width="24" height="20" rx="2"/><path d="M34 18 C42 18 42 30 34 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 10 C14 6 18 6 20 10 C22 6 26 6 28 10" fill="none" stroke="currentColor" stroke-width="2"/>',
    pastorie: '<path d="M10 42 V22 L24 12 L38 22 V42Z"/><path d="M24 2 V12 M20 6 H28" stroke="currentColor" stroke-width="2.4"/><rect x="21" y="30" width="6" height="12" fill="#1E2A33"/>'
  };
  function roomIcon(id, cls) { return `<svg class="${cls || 'ricon'}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${ROOM[id] || ''}</svg>`; }

  const api = { portrait, weaponIcon, roomIcon };
  root.CD_ART = api;
})(typeof window !== 'undefined' ? window : globalThis);
