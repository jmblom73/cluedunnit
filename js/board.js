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

  // ramen met kaarslicht: [x, y, minuut waarop het licht uitgaat (na middernacht + 24 uur)]
  const LIGHTS = [[59, 59, 1745], [600, 59, 1790], [1139, 59, 1700], [59, 253, 1770], [1139, 253, 1725],
    [129, 776, 1690], [200, 770, 1760], [453, 776, 1715], [504, 780, 1780], [757, 776, 1735], [1061, 776, 1705]];
  // hoe donker de nacht is, per tijdstip (minuten vanaf 00:00 van de feestdag)
  const NIGHT = [[1200, 1], [1440, 1.35], [1620, 1.25], [1740, .7], [1800, .35]];
  const lerp = (tab, t) => { if (t <= tab[0][0]) return tab[0][1]; for (let i = 1; i < tab.length; i++) if (t <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + (vb - va) * (t - a) / (b - a); } return tab[tab.length - 1][1]; };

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
        <filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .25  0 0 0 0 .14  0 0 0 .22 -.04"/></filter>
        <filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
        <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <radialGradient id="hole"><stop offset="0" stop-color="#000"/><stop offset=".55" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <radialGradient id="parch" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#F1E6CB"/><stop offset=".7" stop-color="#E4D3AE"/><stop offset="1" stop-color="#BF9F6E"/></radialGradient>
        <filter id="wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="2.5"/></filter>
        <filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
        <radialGradient id="candle"><stop offset="0" stop-color="#D9A441" stop-opacity=".28"/><stop offset="1" stop-color="#D9A441" stop-opacity="0"/></radialGradient>
        <linearGradient id="dawnG" x1="1" y1="0" x2="0" y2=".35"><stop offset="0" stop-color="#F6B27A" stop-opacity=".85"/><stop offset=".45" stop-color="#E9A0A0" stop-opacity=".35"/><stop offset="1" stop-color="#9FB8D0" stop-opacity="0"/></linearGradient>
        <clipPath id="tokClip"><circle r="13.5"/></clipPath><mask id="lightMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="820"><rect width="1200" height="820" fill="#fff"/><g id="holes"></g></mask>`;

      // achtergrond: een getekende kaart op perkament
      const land = el('g', { class: 'land map' }, svg);
      land.innerHTML = root.CD_MAPART.land(D);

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
      if (!((root.CD_FX ? root.CD_FX.reduce() : false)) && this.g.opts.carriage !== false) {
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
        const TA = root.CD_SCENES && root.CD_SCENES.ASSETS;
        if (TA && TA.tiles.includes(n.area)) el('image', { class: 'tile-paint', href: `media/tegel-${n.area}.webp`, x: (n.x - 12).toFixed(1), y: (n.y - 12).toFixed(1), width: 24, height: 24, 'pointer-events': 'none' }, this.tileLayer);
        const c = el('circle', { cx: n.x.toFixed(1), cy: n.y.toFixed(1), r: 9, class: 'tile area-' + n.area + (TA && TA.tiles.includes(n.area) ? ' painted' : ''), 'data-node': n.id }, this.tileLayer);
        this.tileEls[n.id] = c;
        c.addEventListener('click', () => this.pick(n.id));
        c.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.pick(n.id); } });
      });

      // kamers
      this.roomLayer = el('g', { class: 'rooms' }, svg);
      this.roomEls = {};
      D.ROOMS.forEach(q => {
        const g = el('g', { class: 'room area-' + q.area, transform: `translate(${q.x - RW / 2} ${q.y - RH / 2})`, 'data-node': q.id }, this.roomLayer);
        el('rect', { width: RW, height: RH, rx: 6, class: 'plaque' }, g);
        el('rect', { x: 4, y: 4, width: RW - 8, height: RH - 8, rx: 4, class: 'plaque-inner' }, g);
        const ic = el('g', { class: 'room-art map' }, g);
        const PA = root.CD_SCENES && root.CD_SCENES.ASSETS;
        ic.innerHTML = PA && PA.rooms.includes(q.id)
          ? `<image class="room-paint" href="media/kamer-${q.id}.webp" x="4" y="4" width="${RW - 8}" height="${RH - 8}" preserveAspectRatio="xMidYMid slice"/>`
          : root.CD_MAPART.room(q.id);
        const t = el('text', { x: 12, y: 27, class: 'room-name' + (q.name.length > 12 ? ' long' : '') }, g); t.textContent = q.name;
        el('g', { class: 'room-weapons', transform: 'translate(12 38)' }, g);
        this.roomEls[q.id] = g;
        g.addEventListener('click', () => this.pick(q.id));
        g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); this.pick(q.id); } });
        const rt = el('title', {}, g); rt.textContent = q.name;
      });

      // voetstappen in de sneeuw, onder de pionnen
      this.printLayer = el('g', { class: 'prints', 'pointer-events': 'none' }, svg);
      this.tokenLayer = el('g', { class: 'tokens' }, svg);
      this.tokenEls = {};
      this.tokens().forEach(s => {
        const g = el('g', { class: 'token' + (s.cls ? ' ' + s.cls : ''), 'data-s': s.id }, this.tokenLayer);
        el('circle', { r: 15, class: 'token-halo', stroke: s.color }, g);
        el('circle', { r: 15, fill: s.color, class: 'token-body' }, g);
        const pid = s.id === 'inspector' ? 'grant' : s.id;
        if (root.CD_SCENES && root.CD_SCENES.ASSETS.portraits.includes(pid)) {
          // geschilderd portretmedaillon
          g.classList.add('medal');
          el('image', { href: `media/portret-${pid}.webp`, x: -15, y: -12, width: 30, height: 37.5, 'clip-path': 'url(#tokClip)', preserveAspectRatio: 'xMidYMin slice' }, g);
          el('circle', { r: 14, class: 'token-color', stroke: s.color }, g);
          el('circle', { r: 15.5, class: 'token-ring' }, g);
        } else {
          el('circle', { r: 15, class: 'token-ring' }, g);
          const t = el('text', { class: 'token-letter', y: 5 }, g); t.textContent = s.letter || s.short.replace(/^(Lady|Kapitein|Dominee|Mevrouw|Miss) /, '')[0];
        }
        const ti = el('title', {}, g); ti.textContent = s.name;
        this.tokenEls[s.id] = g;
      });

      // mist en het donker met kaarslicht
      this.fogLayer = el('g', { class: 'fog' }, svg);
      for (let i = 0; i < 7; i++) el('ellipse', { cx: 80 + i * 170, cy: 420 + (i % 2) * 70, rx: 220, ry: 70, filter: 'url(#blur30)' }, this.fogLayer);
      el('rect', { width: 1200, height: 820, class: 'night', mask: 'url(#lightMask)', 'pointer-events': 'none' }, svg);
      // de dageraad kleurt de kaart vanuit het oosten, en de ramen gaan één voor één uit
      el('rect', { width: 1200, height: 820, class: 'dawn', fill: 'url(#dawnG)', 'pointer-events': 'none' }, svg);
      this.lightLayer = el('g', { class: 'win-lights', 'pointer-events': 'none' }, svg);
      LIGHTS.forEach(([x, y, out], i) => {
        const w = el('g', { class: 'wl', 'data-out': out, transform: `translate(${x} ${y})` }, this.lightLayer);
        el('circle', { r: 14, class: 'wl-glow' }, w);
        el('rect', { x: -2.6, y: -3.4, width: 5.2, height: 6.8, rx: 1.2, class: 'wl-pane', style: `animation-delay:${(i * 0.7) % 4}s` }, w);
      });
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
      this.nightTime();
      this.light();
    }

    // de nacht verdiept tot middernacht en wordt licht tegen zessen
    nightTime() {
      const g = this.g; const t = typeof g.time === 'number' && g.opts && (g.opts.night || g.opts.clock) ? g.time : 1200;
      this.svg.style.setProperty('--nightk', lerp(NIGHT, t).toFixed(3));
      this.svg.style.setProperty('--dawn', Math.max(0, Math.min(1, (t - 1650) / 140)).toFixed(3));
      this.lightLayer.querySelectorAll('.wl').forEach(w => w.classList.toggle('off', t >= +w.dataset.out));
    }

    // een paar voetstappen in de sneeuw, die langzaam weer dichtwaaien
    footprint(x, y, angle, color) {
      if (root.CD_FX && root.CD_FX.reduce()) return;
      const f = el('g', { class: 'print', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(angle * 180 / Math.PI + 90).toFixed(0)})`, style: `--pc:${color}` }, this.printLayer);
      el('path', { d: 'M-4.2 6.5c-2 0-3-1.8-3-4.4s1.2-5.6 3-5.6 2.6 2.4 2.4 5.2-.6 4.8-2.4 4.8zM-4.4 9.2a1.9 1.5 0 1 0 .1 0z' }, f);
      el('path', { d: 'M4.2 -.5c-2 0-3-1.8-3-4.4s1.2-5.6 3-5.6 2.6 2.4 2.4 5.2-.6 4.8-2.4 4.8zM4 2.2a1.9 1.5 0 1 0 .1 0z' }, f);
      while (this.printLayer.childNodes.length > 80) this.printLayer.firstChild.remove();
      setTimeout(() => f.remove(), 16000);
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
        e.setAttribute('tabindex', '0');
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
      const reduce = (root.CD_FX ? root.CD_FX.reduce() : false);
      let route = [to];
      if (how === 'walk' || how === 'travel') {
        const prev = { [from]: null }; const q = [from];
        while (q.length) { const n = q.shift(); if (n === to) break; for (const m of g.board.adj[n]) { if (m in prev) continue; if (n !== from && g.board.nodes[n].type === 'room' && how !== 'travel') continue; prev[m] = n; q.push(m); } }
        route = []; for (let n = to; n && n !== from; n = prev[n]) route.unshift(n);
      }
      if (reduce || !route.length) { this.update(); done && done(); return; }
      t.dataset.anim = '1'; let i = 0;
      const walking = how === 'walk' || how === 'travel';
      if (walking) t.classList.add('walking');
      const color = (D.SUSPECTS.find(x => x.id === sid) || (this.g.extraTokens || []).find(x => x.id === sid) || { color: '#3B2A1E' }).color;
      let last = g.board.nodes[from] ? { x: g.board.nodes[from].x, y: g.board.nodes[from].y } : null;
      const step = () => {
        if (i >= route.length) { t.classList.remove('walking'); delete t.dataset.anim; t.style.transition = ''; this.update(); const r = this.roomEls[to]; if (r) { r.classList.remove('arrive'); void r.getBBox(); r.classList.add('arrive'); } done && done(); return; }
        const n = g.board.nodes[route[i++]];
        const p = i === route.length ? this.tokenSpot(sid) : n;
        const quick = walking;
        if (walking && last) {
          const ang = Math.atan2(p.y - last.y, p.x - last.x);
          this.footprint((last.x + p.x) / 2, (last.y + p.y) / 2, ang, color);
        }
        last = { x: p.x, y: p.y };
        t.style.transition = quick ? `transform ${how === 'travel' ? .08 : .13}s linear` : 'transform .6s ease-in-out';
        t.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
        setTimeout(step, how === 'travel' ? 85 : how === 'walk' ? 140 : 650);
      };
      step();
    }
  }

  root.CD_Board = Board;
})(typeof window !== 'undefined' ? window : globalThis);
