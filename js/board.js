// ClueDunnit – de kaart tekenen en bijwerken.
(function (root) {
  'use strict';
  const D = root.CD_DATA, ART = root.CD_ART;
  const NS = 'http://www.w3.org/2000/svg';
  const RW = 176, RH = 78; // afmeting van een kamerplaquette

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // vaste 'willekeurige' getallen zodat de kaart altijd hetzelfde is
  function seeded(n) { let s = n; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  class Board {
    constructor(svg, game) {
      this.svg = svg; this.g = game; this.onPick = null; this.focus = null;
      this.render();
    }

    render() {
      const svg = this.svg; svg.innerHTML = '';
      const defs = el('defs', {}, svg);
      defs.innerHTML = `
        <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .93  0 0 0 0 .95  0 0 0 .05 0"/></filter>
        <filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
        <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="hole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="candle"><stop offset="0" stop-color="#D9A441" stop-opacity=".28"/><stop offset="1" stop-color="#D9A441" stop-opacity="0"/></radialGradient>
        <mask id="lightMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="820"><rect width="1200" height="820" fill="#fff"/><g id="holes"></g></mask>`;

      // achtergrond
      el('rect', { width: 1200, height: 820, fill: '#1E2A33' }, svg);
      const land = el('g', { class: 'land' }, svg);
      // kasteelmuur met kantelen
      let wall = 'M60 250 L60 60 ';
      for (let x = 60; x < 1140; x += 30) wall += `L${x} 40 L${x + 15} 40 L${x + 15} 52 L${x + 30} 52 `;
      wall += 'L1140 60 L1140 250 Z';
      el('path', { d: wall, class: 'castle-wall' }, land);
      for (let x = 90; x < 1120; x += 46) if ((x / 46 | 0) % 3) el('rect', { x, y: 240 - ((x / 46 | 0) % 2) * 8, width: 7, height: 11, rx: 3, class: 'win', style: `animation-delay:${(x % 7) * 0.6}s` }, land);
      // loch
      el('path', { d: 'M930 330 C1000 300 1150 310 1180 360 C1200 420 1190 560 1120 590 C1060 610 980 570 960 520 C930 470 880 380 930 330Z', class: 'loch' }, land);
      el('path', { d: 'M990 360 l40 -6 M1100 400 l30 4 M1010 540 l50 -4 M1120 520 l26 0', class: 'ice' }, land);
      el('path', { d: 'M960 450 l60 0 M1060 470 l70 0 M1000 500 l40 0', class: 'shimmer' }, land);
      // bomen op het landgoed
      const r = seeded(7);
      for (let i = 0; i < 70; i++) {
        const x = 40 + r() * 1120, y = 300 + r() * 280;
        if (x > 920 && y < 590) continue;
        if (D.ROOMS.some(q => Math.abs(q.x - x) < 120 && Math.abs(q.y - y) < 70)) continue;
        const s = 8 + r() * 10;
        el('path', { d: `M${x} ${y - s * 1.6} L${x + s} ${y + s * 0.4} L${x - s} ${y + s * 0.4}Z`, class: 'tree' }, land);
      }
      // huisjes in het dorp
      for (let i = 0; i < 16; i++) {
        const x = 120 + i * 62 + (i % 3) * 6, y = 790 - (i % 2) * 10;
        if (D.ROOMS.some(q => q.area === 'dorp' && Math.abs(q.x - x) < 110)) continue;
        el('path', { d: `M${x} ${y} v-16 l12 -10 l12 10 v16z`, class: 'house' }, land);
        el('rect', { x: x + 9, y: y - 11, width: 6, height: 7, class: 'win', style: `animation-delay:${(i * 0.7) % 5}s` }, land);
        if (i % 3 === 0) {
          el('rect', { x: x + 16, y: y - 28, width: 4, height: 10, class: 'house' }, land);
          for (let k = 0; k < 3; k++) el('path', { d: `M${x + 18} ${y - 30} c -8 -10 8 -16 0 -28 c -8 -10 6 -16 0 -26`, class: 'smoke', style: `animation-delay:${k * 1.6 + i * 0.3}s` }, land);
        }
      }
      el('rect', { width: 1200, height: 820, filter: 'url(#paper)', opacity: 1, 'pointer-events': 'none' }, svg);

      // gebiedsnamen
      [['Kasteel Dunmorrach', 600, 290], ['Het landgoed', 600, 360], ['Kilbrannoch', 600, 640]].forEach(([t, x, y], i) => {
        const tx = el('text', { x, y, class: 'area-label' + (i === 1 ? ' mid' : '') }, svg); tx.textContent = t;
      });

      // paden
      const paths = el('g', { class: 'paths' }, svg);
      D.PATHS.forEach(([a, b, , bend]) => {
        const A = D.ROOMS.find(q => q.id === a), B = D.ROOMS.find(q => q.id === b);
        const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy);
        const cx = (A.x + B.x) / 2 + (-dy / len) * bend * 2, cy = (A.y + B.y) / 2 + (dx / len) * bend * 2;
        el('path', { d: `M${A.x} ${A.y} Q${cx} ${cy} ${B.x} ${B.y}`, class: 'trail' }, paths);
      });
      // geheime gangen en rijtuig
      this.passageLines = el('g', { class: 'passages' }, svg);
      const car = D.CARRIAGE.map(id => D.ROOMS.find(q => q.id === id));
      el('path', { id: 'carriagePath', d: `M${car[0].x} ${car[0].y} C${car[0].x - 60} ${car[0].y + 160} ${car[1].x + 160} ${car[1].y - 140} ${car[1].x} ${car[1].y}`, class: 'carriage-line' }, svg);
      if (!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) && this.g.opts.carriage !== false) {
        // een pony met kar rijdt af en toe heen en weer
        const cart = el('g', { class: 'cart' }, svg);
        cart.innerHTML = '<path d="M-14 -6 h14 v8 h-14z"/><circle cx="-11" cy="4" r="4"/><circle cx="-3" cy="4" r="4"/><path d="M2 -2 l10 -4 l4 -6 l3 1 l-2 6 l2 8 h-3 l-2 -6 l-8 0 l-2 6 h-3 z"/><circle cx="-7" cy="-9" r="2.5" class="lamp"/>';
        const am = document.createElementNS(NS, 'animateMotion');
        am.setAttribute('dur', '24s'); am.setAttribute('repeatCount', 'indefinite'); am.setAttribute('rotate', 'auto');
        am.setAttribute('keyPoints', '0;0;1;1;0;0'); am.setAttribute('keyTimes', '0;.15;.45;.6;.9;1'); am.setAttribute('calcMode', 'linear');
        const mp = document.createElementNS(NS, 'mpath'); mp.setAttribute('href', '#carriagePath');
        am.appendChild(mp); cart.appendChild(am);
      }

      // tegels
      this.tileLayer = el('g', { class: 'tiles' }, svg);
      this.tileEls = {};
      Object.values(this.g.board.nodes).filter(n => n.type === 'tile').forEach(n => {
        const c = el('circle', { cx: n.x.toFixed(1), cy: n.y.toFixed(1), r: 9, class: 'tile area-' + n.area, 'data-node': n.id }, this.tileLayer);
        this.tileEls[n.id] = c;
        c.addEventListener('click', () => this.pick(n.id));
      });

      // kamers
      this.roomLayer = el('g', { class: 'rooms' }, svg);
      this.roomEls = {};
      D.ROOMS.forEach(q => {
        const g = el('g', { class: 'room area-' + q.area, transform: `translate(${q.x - RW / 2} ${q.y - RH / 2})`, 'data-node': q.id }, this.roomLayer);
        el('rect', { width: RW, height: RH, rx: 10, class: 'plaque' }, g);
        el('rect', { x: 4, y: 4, width: RW - 8, height: RH - 8, rx: 7, class: 'plaque-inner' }, g);
        const ic = el('g', { transform: 'translate(10 12) scale(.72)', class: 'room-icon' }, g);
        ic.innerHTML = ART.roomIcon(q.id).replace(/<\/?svg[^>]*>/g, '');
        const t = el('text', { x: 50, y: 32, class: 'room-name' + (q.name.length > 12 ? ' long' : '') }, g); t.textContent = q.name;
        el('g', { class: 'room-weapons', transform: 'translate(50 42)' }, g);
        this.roomEls[q.id] = g;
        g.addEventListener('click', () => this.pick(q.id));
      });

      this.tokenLayer = el('g', { class: 'tokens' }, svg);
      this.tokenEls = {};
      this.tokens().forEach(s => {
        const g = el('g', { class: 'token' + (s.cls ? ' ' + s.cls : ''), 'data-s': s.id }, this.tokenLayer);
        el('circle', { r: 15, class: 'token-halo', stroke: s.color }, g);
        el('circle', { r: 15, fill: s.color, class: 'token-body' }, g);
        el('circle', { r: 15, class: 'token-ring' }, g);
        const t = el('text', { class: 'token-letter', y: 5 }, g); t.textContent = s.letter || s.short.replace(/^(Lady|Kapitein|Dominee|Mevrouw|Miss) /, '')[0];
        const ti = el('title', {}, g); ti.textContent = s.name;
        this.tokenEls[s.id] = g;
      });

      // mist en het donker met kaarslicht
      this.fogLayer = el('g', { class: 'fog' }, svg);
      for (let i = 0; i < 7; i++) el('ellipse', { cx: 80 + i * 170, cy: 420 + (i % 2) * 70, rx: 220, ry: 70, filter: 'url(#blur30)' }, this.fogLayer);
      el('rect', { width: 1200, height: 820, class: 'night', mask: 'url(#lightMask)', 'pointer-events': 'none' }, svg);
      this.candles = el('g', { class: 'candles', 'pointer-events': 'none' }, svg);
      this.holes = svg.querySelector('#holes');
      this.update();
    }

    tokens() { return D.SUSPECTS.concat(this.g.extraTokens || []); }

    tokenSpot(sid) {
      const node = this.g.pos[sid]; const n = this.g.board.nodes[node];
      const here = this.tokens().filter(s => this.g.pos[s.id] === node).map(s => s.id);
      const i = here.indexOf(sid);
      if (n.type === 'room') {
        // in een kamer: in een rij langs de onderrand
        const w = Math.min(28, (RW + 20) / Math.max(1, here.length));
        return { x: n.x - ((here.length - 1) * w) / 2 + i * w, y: n.y + RH / 2 + 4 };
      }
      const a = (i / Math.max(1, here.length)) * Math.PI * 2;
      return here.length > 1 ? { x: n.x + Math.cos(a) * 10, y: n.y + Math.sin(a) * 10 } : { x: n.x, y: n.y };
    }

    update() {
      const g = this.g;
      this.tokens().forEach(s => {
        if (g.pos[s.id] == null) { this.tokenEls[s.id].style.display = 'none'; return; }
        this.tokenEls[s.id].style.display = '';
        const p = this.tokenSpot(s.id); const t = this.tokenEls[s.id];
        if (!t.dataset.anim) t.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        const pl = g.players.find(q => q.suspect === s.id);
        t.classList.toggle('npc', !pl);
        t.classList.toggle('active', !!pl && pl.idx === g.turn && !g.over);
        t.classList.toggle('out', !!pl && pl.out);
      });
      // wapens in kamers
      D.ROOMS.forEach(q => {
        const wg = this.roomEls[q.id].querySelector('.room-weapons'); wg.innerHTML = '';
        D.WEAPONS.filter(w => g.weaponPos[w.id] === q.id).forEach((w, i) => {
          const holder = el('g', { transform: `translate(${i * 24} 0) scale(.46)`, class: 'room-weapon' }, wg);
          holder.innerHTML = ART.weaponIcon(w.id).replace(/<\/?svg[^>]*>/g, '');
          const ti = el('title', {}, holder); ti.textContent = w.name;
        });
      });
      // ontdekte geheime gangen
      this.passageLines.innerHTML = '';
      const viewer = this.viewer != null ? g.players[this.viewer] : null;
      D.PASSAGES.forEach(pair => {
        if (!g.opts.passages) return;
        if (viewer && !viewer.passages[pair.join('-')]) return;
        if (!viewer) return;
        const [A, B] = pair.map(id => D.ROOMS.find(q => q.id === id));
        el('path', { d: `M${A.x} ${A.y} Q${(A.x + B.x) / 2 - 40} ${(A.y + B.y) / 2 + 40} ${B.x} ${B.y}`, class: 'passage' }, this.passageLines);
      });
      this.fogLayer.classList.toggle('on', g.fog);
      this.light();
    }

    light() {
      const g = this.g; this.holes.innerHTML = ''; this.candles.innerHTML = '';
      const all = g.players.filter(p => !p.out);
      all.forEach(p => {
        const s = this.tokenSpot(p.suspect); const active = p.idx === g.turn;
        const r = active ? 210 : (p.human ? 130 : 95);
        el('circle', { cx: s.x, cy: s.y, r, fill: 'url(#hole)' }, this.holes);
        if (active) el('circle', { cx: s.x, cy: s.y, r: r * 0.8, fill: 'url(#candle)', class: 'flicker', style: `transform-origin:${s.x}px ${s.y}px` }, this.candles);
      });
      // bereikbare plekken blijven ook zichtbaar
      if (this.reach) Object.keys(this.reach).forEach(id => {
        const n = g.board.nodes[id];
        el('circle', { cx: n.x, cy: n.y, r: n.type === 'room' ? 110 : 40, fill: 'url(#hole)' }, this.holes);
      });
    }

    showReach(reach, onPick) {
      this.clearReach();
      this.reach = reach; this.onPick = onPick;
      Object.keys(reach).forEach(id => {
        const e = this.tileEls[id] || this.roomEls[id];
        e.classList.add('reachable');
        if (this.tileEls[id]) { e.setAttribute('tabindex', '0'); }
      });
      this.light();
    }
    clearReach() {
      this.svg.querySelectorAll('.reachable').forEach(e => { e.classList.remove('reachable'); e.removeAttribute('tabindex'); });
      this.reach = null; this.onPick = null; this.light();
    }
    pick(id) { if (this.reach && this.reach[id] != null && this.onPick) { const f = this.onPick; this.clearReach(); f(id); } }

    // Op een ingezoomd bord: schuif de kaart zodat dit punt in beeld komt
    focusXY(x, y, smooth) {
      const sc = this.svg.parentElement;
      if (!sc || !sc.classList.contains('board-scroll') || sc.scrollWidth <= sc.clientWidth + 4) return;
      const k = this.svg.clientWidth / 1200;
      sc.scrollTo({ left: x * k - sc.clientWidth / 2, top: y * k - sc.clientHeight / 2, behavior: smooth === false ? 'auto' : 'smooth' });
    }
    focusOn(sid, smooth) { if (this.g.pos[sid] == null) return; const p = this.tokenSpot(sid); this.focusXY(p.x, p.y, smooth); }

    // Loop stap voor stap langs de kortste route
    animateMove(sid, from, to, how, done) {
      const g = this.g; const t = this.tokenEls[sid];
      { const n = g.board.nodes[to]; if (n) this.focusXY(n.x, n.y); }
      const reduce = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let route = [to];
      if (how === 'walk' || how === 'travel') {
        const prev = { [from]: null }; const q = [from];
        while (q.length) { const n = q.shift(); if (n === to) break; for (const m of g.board.adj[n]) { if (m in prev) continue; if (n !== from && g.board.nodes[n].type === 'room' && how !== 'travel') continue; prev[m] = n; q.push(m); } }
        route = []; for (let n = to; n && n !== from; n = prev[n]) route.unshift(n);
      }
      if (reduce || !route.length) { this.update(); done && done(); return; }
      t.dataset.anim = '1'; let i = 0;
      const step = () => {
        if (i >= route.length) { delete t.dataset.anim; t.style.transition = ''; this.update(); const r = this.roomEls[to]; if (r) { r.classList.remove('arrive'); void r.getBBox(); r.classList.add('arrive'); } done && done(); return; }
        const n = g.board.nodes[route[i++]];
        const p = i === route.length ? this.tokenSpot(sid) : n;
        const quick = how === 'walk' || how === 'travel';
        t.style.transition = quick ? `transform ${how === 'travel' ? .08 : .13}s linear` : 'transform .6s ease-in-out';
        t.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        setTimeout(step, how === 'travel' ? 85 : how === 'walk' ? 140 : 650);
      };
      step();
    }
  }

  root.CD_Board = Board;
})(typeof window !== 'undefined' ? window : globalThis);
