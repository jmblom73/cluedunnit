// ClueDunnit – de geïllustreerde kaart: perkament, inkt en aquarel.
// room(id) geeft een kleine tekening voor een kamer (176 x 78), land() de ondergrond.
(function (root) {
  'use strict';

  // vaste 'willekeurige' getallen zodat de kaart altijd hetzelfde is
  function seeded(n) { let s = n; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  const f = n => n.toFixed(1);

  // een licht trillende inktlijn, zoals met de hand getrokken
  function wobble(points, r, amp) {
    return 'M' + points.map(([x, y], i) => i ? `${f(x + (r() - .5) * amp)} ${f(y + (r() - .5) * amp)}` : `${x} ${y}`).join(' L');
  }

  const fire = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mfire"><path class="fl1" d="M0 0 C-6 -4 -5 -12 0 -18 C1 -11 7 -10 5 -3 C4 0 2 1 0 0Z"/><path class="fl2" d="M0 -1 C-3 -3 -2 -8 0 -11 C1 -7 4 -6 2 -2Z"/></g></g>`;
  const candle = (x, y) => `<g class="mcandle"><rect class="ink-fill" x="${x - 1.5}" y="${y}" width="3" height="7"/><path class="fl1" d="M${x} ${y - 1} c-2 -2 -1 -5 0 -6 c1 1 2 4 0 6z"/></g>`;

  const ART = {
    klokkentoren(r) {
      let ticks = ''; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ticks += `M${f(132 + Math.cos(a) * 17)} ${f(40 + Math.sin(a) * 17)} L${f(132 + Math.cos(a) * 21)} ${f(40 + Math.sin(a) * 21)} `; }
      let teeth = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; teeth += `M${f(98 + Math.cos(a) * 9)} ${f(58 + Math.sin(a) * 9)} L${f(98 + Math.cos(a) * 13)} ${f(58 + Math.sin(a) * 13)} `; }
      return `<circle class="wash stone" cx="132" cy="40" r="25"/><circle class="ink" cx="132" cy="40" r="24"/><circle class="ink thin" cx="132" cy="40" r="21"/><path class="ink" d="${ticks}"/>
        <path class="ink thick" d="M132 40 L132 25 M132 40 L143 46"/><circle class="ink-fill" cx="132" cy="40" r="2"/>
        <circle class="ink" cx="98" cy="58" r="9"/><path class="ink" d="${teeth}"/><circle class="ink thin" cx="98" cy="58" r="3"/>
        <circle class="ink thin" cx="80" cy="64" r="6"/><circle class="ink thin" cx="80" cy="64" r="2"/>
        <g class="pendulum"><path class="ink" d="M162 14 L162 52"/><circle class="wash brass" cx="162" cy="56" r="5"/><circle class="ink" cx="162" cy="56" r="5"/></g>`;
    },
    bibliotheek(r) {
      let books = ''; const cols = ['red', 'green', 'blue', 'ochre', 'brown'];
      [[8, 72], [8, 56]].forEach(([x0, base], row) => {
        let x = x0 + 52 * row;
        while (x < (row ? 120 : 170)) { const w = 3 + r() * 4, h = 9 + r() * 6; const c = cols[(r() * cols.length) | 0];
          books += `<rect class="wash ${c}" x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}"/><rect class="ink thin" x="${f(x)}" y="${f(base - h)}" width="${f(w)}" height="${f(h)}"/>`; x += w + .6 + (r() < .1 ? 3 : 0); }
        books += `<path class="ink" d="M${x0 + 52 * row - 2} ${base} L${row ? 122 : 172} ${base}"/>`;
      });
      return books + `<rect class="wash wood" x="134" y="26" width="30" height="16" rx="2"/><rect class="ink" x="134" y="26" width="30" height="16" rx="2"/>
        <path class="ink thin" d="M140 30 q5 -3 9 0 q5 -3 9 0 M149 30 v8"/>${candle(160, 18)}`;
    },
    hal() {
      let chairs = ''; for (let i = 0; i < 6; i++) chairs += `<rect class="ink thin" x="${58 + i * 15}" y="38" width="7" height="5" rx="1"/><rect class="ink thin" x="${58 + i * 15}" y="61" width="7" height="5" rx="1"/>`;
      return `<rect class="wash wood" x="52" y="45" width="94" height="13" rx="3"/><rect class="ink" x="52" y="45" width="94" height="13" rx="3"/>${chairs}
        <path class="ink thin" d="M64 51 h4 M84 51 h4 M104 51 h4 M124 51 h4"/>
        <path class="ink" d="M90 18 c-6 -2 -10 -8 -12 -12 M90 18 c-4 -6 -2 -10 0 -13 M98 18 c6 -2 10 -8 12 -12 M98 18 c4 -6 2 -10 0 -13"/><path class="ink-fill" d="M90 17 h8 l-2 8 h-4z"/>
        <path class="wash stone" d="M152 60 v-26 h20 v26z"/><path class="ink" d="M152 62 v-28 h20 v28 M155 62 v-18 q7 -8 14 0 v18"/>${fire(162, 61, .9)}`;
    },
    wapenkamer() {
      return `<path class="ink thick" d="M104 22 L146 66 M146 22 L104 66"/><path class="ink" d="M100 28 l10 -10 M140 18 l10 10 M106 66 l-6 4 M144 66 l6 4"/>
        <path class="wash steel" d="M106 24 L146 66 L144 68 L104 26z"/>
        <circle class="wash red" cx="160" cy="32" r="12"/><circle class="ink" cx="160" cy="32" r="12"/><circle class="ink thin" cx="160" cy="32" r="8"/><circle class="ink-fill" cx="160" cy="32" r="2.2"/>
        <circle class="ink-fill" cx="160" cy="23" r="1"/><circle class="ink-fill" cx="169" cy="32" r="1"/><circle class="ink-fill" cx="160" cy="41" r="1"/><circle class="ink-fill" cx="151" cy="32" r="1"/>
        <path class="wash blue" d="M80 22 h18 v14 q0 12 -9 16 q-9 -4 -9 -16z"/><path class="ink" d="M80 22 h18 v14 q0 12 -9 16 q-9 -4 -9 -16z M89 22 v30 M80 34 h18"/>`;
    },
    wijnkelder() {
      const barrel = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="wash wood" d="M-11 -12 q-3 12 0 24 h22 q3 -12 0 -24z"/><path class="ink" d="M-11 -12 q-3 12 0 24 h22 q3 -12 0 -24z M-12.5 -5 h25 M-12.5 5 h25"/><ellipse class="ink thin" cx="0" cy="0" rx="3" ry="3"/></g>`;
      return `<path class="ink thin" d="M60 30 q18 -24 36 0 q18 -24 36 0 q18 -24 36 0"/>` + barrel(84, 58, 1) + barrel(112, 58, 1) + barrel(140, 58, 1) + barrel(98, 36, .8) + barrel(126, 36, .8) + candle(165, 56);
    },
    kapel(r) {
      const grave = (x, y) => `<path class="wash stone" d="M${x - 5} ${y} v-9 q5 -7 10 0 v9z"/><path class="ink" d="M${x - 5} ${y} v-9 q5 -7 10 0 v9 M${x - 7} ${y} h14"/>`;
      return `<path class="wash stone" d="M100 70 V30 q20 -26 40 0 V70 h-8 V34 q-12 -16 -24 0 V70z"/>
        <path class="ink" d="M100 70 V30 q20 -26 40 0 L142 38 l-5 4 l3 6 L140 70 M108 70 V34 q12 -16 24 0 V70"/><path class="ink thin" d="M104 40 h4 M104 52 h4 M132 46 h4 M104 62 h4"/>
        <path class="ink" d="M156 70 v-30 M149 48 h14"/><circle class="ink" cx="156" cy="48" r="4.5"/>` + grave(74, 70) + grave(88, 64) + grave(170, 70);
    },
    tuin() {
      return `<g transform="translate(54 22) scale(.68)"><rect class="wash green" x="60" y="10" width="110" height="62" rx="3"/><rect class="ink" x="60" y="10" width="110" height="62" rx="3"/><rect class="ink thin" x="64" y="14" width="102" height="54" rx="2"/>
        <path class="ink thin dash" d="M115 14 V68 M64 41 H166"/>
        <circle class="wash ice" cx="115" cy="41" r="12"/><circle class="ink" cx="115" cy="41" r="12"/><circle class="ink" cx="115" cy="41" r="4"/><path class="ink thin" d="M107 37 l5 2 M118 46 l5 1"/>
        <g class="ink thin">${[[78, 24], [152, 24], [78, 58], [152, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/><path d="M${x - 3} ${y - 1} q3 -3 5 1 M${x - 2} ${y + 2} q3 1 4 -2"/>`).join('')}</g></g>`;
    },
    kennels() {
      const box = x => `<path class="wash wood" d="M${x} 66 v-20 l12 -10 l12 10 v20z"/><path class="ink" d="M${x} 66 v-20 l12 -10 l12 10 v20z M${x + 7} 66 v-9 q5 -6 10 0 v9"/>`;
      return box(80) + box(112) + `<path class="ink thin" d="M72 70 l6 -3 M84 70 l4 -4 M100 70 l5 -3 M136 70 l6 -4 M146 70 l4 -3"/>
        <path class="wash grey" d="M146 64 q2 -10 12 -10 q6 0 8 -4 l4 1 l-1 5 q2 4 -1 8z"/><path class="ink" d="M146 64 q2 -10 12 -10 q6 0 8 -4 l4 1 l-1 5 q2 4 -1 8z M166 51 l-2 -4"/>
        <path class="ink thin" d="M150 30 l10 -4 M149 27 l2 4 M158 23 l3 5"/>`;
    },
    botenhuis() {
      const boat = (x, y) => `<path class="wash wood" d="M${x - 18} ${y} q18 10 36 0 q-18 -6 -36 0z"/><path class="ink" d="M${x - 18} ${y} q18 10 36 0 q-18 -6 -36 0z M${x - 6} ${y - 4} l-6 -6 M${x + 6} ${y - 4} l6 -6"/>`;
      return `<path class="wash water" d="M58 40 h118 v36 h-118z"/><path class="ink thin" d="M64 70 q6 -3 12 0 M92 72 q6 -3 12 0 M150 70 q6 -3 12 0"/>
        <path class="wash wood" d="M120 8 v58 h12 V8z"/><path class="ink" d="M120 8 v58 h12 V8z M120 20 h12 M120 32 h12 M120 44 h12 M120 56 h12"/>` + boat(92, 52) + boat(156, 50);
    },
    smidse() {
      return `<path class="wash stone" d="M138 66 v-34 h32 v34z"/><path class="ink" d="M138 66 v-34 h32 v34 M142 66 v-16 q12 -12 24 0 v16"/>${fire(154, 66, 1.1)}<circle class="glow" cx="154" cy="56" r="16"/>
        <path class="wash steel" d="M82 46 h40 l-6 6 h-6 v10 h6 v4 h-24 v-4 h6 v-10 h-6 q-10 0 -10 -6z"/><path class="ink" d="M82 46 h40 l-6 6 h-6 v10 h6 v4 h-24 v-4 h6 v-10 h-6 q-10 0 -10 -6z"/>
        <path class="ink thick" d="M100 40 l14 -18"/><rect class="ink-fill" x="108" y="16" width="12" height="6" transform="rotate(-52 114 19)"/>`;
    },
    herberg() {
      const table = (x, y) => `<circle class="wash wood" cx="${x}" cy="${y}" r="9"/><circle class="ink" cx="${x}" cy="${y}" r="9"/><path class="ink thin" d="M${x - 3} ${y - 2} v5 h4 v-5z M${x + 1} ${y} h2 v2 h-2"/>`;
      return table(100, 58) + table(124, 50) + `<g transform="translate(-8 26)"><path class="ink" d="M144 8 v6 M144 14 h26 M150 14 v4 M164 14 v4"/><rect class="wash ochre" x="146" y="18" width="22" height="18" rx="2"/><rect class="ink" x="146" y="18" width="22" height="18" rx="2"/>
        <path class="ink thin" d="M157 24 q-2 6 0 9 q2 -3 0 -9 M154 24 c-3 -2 -4 -4 -4 -6 M160 24 c3 -2 4 -4 4 -6 M149 32 q4 2 8 0 q4 2 8 0"/></g>
        <path class="wash stone" d="M60 68 v-20 h22 v20z"/><path class="ink" d="M60 68 v-20 h22 v20 M63 68 v-12 q8 -8 16 0 v12"/>${fire(71, 68, .75)}`;
    },
    pastorie() {
      return `<rect class="wash wood" x="96" y="40" width="44" height="22" rx="2"/><rect class="ink" x="96" y="40" width="44" height="22" rx="2"/>
        <path class="wash paper" d="M104 44 q7 -3 10 0 q3 -3 10 0 v10 q-7 -3 -10 0 q-3 -3 -10 0z"/><path class="ink thin" d="M104 44 q7 -3 10 0 q3 -3 10 0 v10 q-7 -3 -10 0 q-3 -3 -10 0z M114 44 v10 M106 47 h6 M116 47 h6 M106 50 h6 M116 50 h6"/>
        ${candle(134, 34)}<path class="ink" d="M156 68 v-30 M148 38 l8 -6 l8 6z M150 68 h12"/><path class="ink thin" d="M152 18 h8 M156 12 v14"/>
        <path class="ink thin" d="M70 62 h16 M71 58 h14 M72 54 h12 M70 66 h16"/>`;
    }
  };

  function room(id) {
    const r = seeded(id.length * 31 + id.charCodeAt(0));
    return ART[id] ? ART[id](r) : '';
  }

  // de ondergrond van de kaart
  function land(D) {
    const r = seeded(11);
    let s = '';
    // perkament met vlekken
    s += `<rect width="1200" height="820" fill="url(#parch)"/>`;
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${f(r() * 1200)}" cy="${f(r() * 820)}" rx="${f(60 + r() * 140)}" ry="${f(40 + r() * 90)}" class="stain" filter="url(#blur30)"/>`;
    s += `<rect width="1200" height="820" filter="url(#paper)" opacity=".9"/>`;
    // aquarelvlakken: bos, landgoed, dorp
    s += `<g filter="url(#wc)">
      <path class="wc green" d="M40 300 C200 280 420 330 600 300 C760 280 880 300 920 330 C900 420 940 540 990 600 C800 620 500 590 300 610 C180 620 70 600 40 560Z"/>
      <path class="wc ochre" d="M80 660 C300 640 520 670 700 650 C860 640 1020 660 1110 680 L1120 790 L80 795Z"/>
      <path class="wc stone" d="M60 62 H1140 V250 H60Z"/>
      <path class="wc water" d="M930 330 C1000 300 1150 310 1180 360 C1200 420 1190 560 1120 590 C1060 610 980 570 960 520 C930 470 880 380 930 330Z"/>
    </g>`;
    // het loch: oeverlijnen in inkt
    s += `<path class="ink" d="M930 330 C1000 300 1150 310 1180 360 C1200 420 1190 560 1120 590 C1060 610 980 570 960 520 C930 470 880 380 930 330Z"/>
      <path class="ink thin" d="M944 344 C1006 318 1138 326 1164 370 M950 520 C944 470 904 392 944 344"/>
      <path class="ink thin" d="M990 400 q10 -4 20 0 M1110 430 q10 -4 20 0 M1030 560 q10 -4 20 0 M1140 500 q8 -3 16 0" />
      <path class="ice" d="M990 360 l40 -6 M1100 400 l30 4 M1010 540 l50 -4 M1120 520 l26 0"/>
      <path class="shimmer" d="M960 450 l60 0 M1060 470 l70 0 M1000 500 l40 0"/>`;
    // de kasteelmuur als plattegrond: dikke inkt, kantelen, ronde torens en een poort
    let crn = 'M60 60 '; for (let x = 60; x < 1140; x += 24) crn += `L${x} 60 L${x} 54 L${x + 12} 54 L${x + 12} 60 `; crn += 'L1140 60';
    s += `<path class="ink wall" d="M60 60 V250 H560 M640 250 H1140 V60"/><path class="ink wall-in" d="M72 72 V238 H560 M640 238 H1128 V72 H72"/><path class="ink" d="${crn}"/>
      <path class="ink thin hatch" d="${Array.from({ length: 44 }, (_, i) => `M${72 + i * 24} 66 l8 -6`).join(' ')}"/>`;
    [[60, 60], [1140, 60], [60, 250], [1140, 250], [600, 60]].forEach(([x, y]) => { s += `<circle class="wash stone2" cx="${x}" cy="${y}" r="22"/><circle class="ink wall" cx="${x}" cy="${y}" r="22"/><circle class="ink thin" cx="${x}" cy="${y}" r="15"/>`; });
    s += `<path class="wash stone2" d="M556 236 h88 v30 h-88z"/><path class="ink" d="M556 236 h88 v30 h-88z M584 266 v-16 q16 -14 32 0 v16"/><path class="ink thin" d="M590 266 v-12 M600 266 v-16 M610 266 v-12"/>`;
    // bomen: inkt met een groene waas
    for (let i = 0; i < 80; i++) {
      const x = 40 + r() * 1120, y = 300 + r() * 300;
      if (x > 900 && y < 610) continue;
      if (D.ROOMS.some(q => Math.abs(q.x - x) < 110 && Math.abs(q.y - y) < 62)) continue;
      const k = 7 + r() * 7;
      if (r() < .6) s += `<g class="pine"><path class="wash green2" d="M${f(x)} ${f(y - k * 2)} l${f(k)} ${f(k * 2)} h${f(-k * 2)}z"/><path class="ink thin" d="M${f(x)} ${f(y - k * 2)} l${f(k)} ${f(k * 2)} h${f(-k * 2)}z M${f(x)} ${f(y)} v${f(k * .5)} M${f(x - k * .5)} ${f(y - k)} h${f(k)}"/></g>`;
      else s += `<g class="oak"><circle class="wash green2" cx="${f(x)}" cy="${f(y - k)}" r="${f(k)}"/><path class="ink thin" d="M${f(x - k)} ${f(y - k)} a${f(k)} ${f(k)} 0 1 1 ${f(k * 2)} 0 q0 ${f(k * .7)} ${f(-k * .5)} ${f(k * .8)} h${f(-k)} q${f(-k * .5)} 0 ${f(-k * .5)} ${f(-k * .8)} M${f(x)} ${f(y - k * .2)} v${f(k * .7)}"/></g>`;
    }
    // huisjes in het dorp met rook en verlichte ramen
    for (let i = 0; i < 16; i++) {
      const x = 120 + i * 62 + (i % 3) * 6, y = 790 - (i % 2) * 10;
      if (D.ROOMS.some(q => q.area === 'dorp' && Math.abs(q.x - x) < 110)) continue;
      s += `<path class="wash roof" d="M${x - 2} ${y - 16} l14 -12 l14 12z"/><path class="ink" d="M${x} ${y} v-16 l12 -10 l12 10 v16z M${x - 2} ${y - 15} l14 -12 l14 12"/><rect class="win" x="${x + 9}" y="${y - 11}" width="6" height="7" style="animation-delay:${(i * 0.7) % 5}s"/>`;
      if (i % 3 === 0) { s += `<path class="ink-fill" d="M${x + 16} ${y - 28} h4 v10 h-4z"/>`; for (let k = 0; k < 3; k++) s += `<path class="smoke" d="M${x + 18} ${y - 30} c -8 -10 8 -16 0 -28 c -8 -10 6 -16 0 -26" style="animation-delay:${k * 1.6 + i * 0.3}s"/>`; }
    }
    // kader, windroos en titelcartouche
    s += `<rect class="ink frame" x="12" y="12" width="1176" height="796"/><rect class="ink thin" x="20" y="20" width="1160" height="780"/>`;
    s += compass(1120, 720) + `<g class="cartouche"><path class="wash paper" d="M40 590 h200 l-10 18 l10 18 h-200 l10 -18z"/><path class="ink" d="M40 590 h200 l-10 18 l10 18 h-200 l10 -18z"/>
      <text x="140" y="613" class="map-title">Dunmorrach, anno 1887</text></g>`;
    return s;
  }

  function compass(x, y) {
    return `<g class="compass" transform="translate(${x} ${y})"><circle class="ink thin" r="34"/><circle class="ink thin" r="28"/>
      <path class="wash red" d="M0 -40 L7 0 L0 0z M0 40 L-7 0 L0 0z"/><path class="ink-fill" d="M0 -40 L-7 0 L0 0z M0 40 L7 0 L0 0z"/>
      <path class="ink" d="M0 -40 L7 0 L0 40 L-7 0z M-40 0 L0 -6 L40 0 L0 6z"/><text y="-44" class="compass-n">N</text></g>`;
  }

  root.CD_MAPART = { room, land };
})(typeof window !== 'undefined' ? window : globalThis);
