// ClueDunnit – bewegende effecten: sneeuw, vuurwerk, klokslag en het verhoortoneel.
(function (root) {
  'use strict';
  const reduce = () => (root.document && root.document.documentElement.classList.contains('calm')) || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- vallende sneeuw op een canvas ----------
  class Snow {
    constructor(canvas, opts) {
      this.c = canvas; this.x = canvas.getContext('2d'); this.o = Object.assign({ density: 0.00012, wind: 0.25 }, opts);
      this.flakes = []; this.running = false; this.t = 0;
      this.resize = this.resize.bind(this); this.frame = this.frame.bind(this);
      root.addEventListener('resize', this.resize); this.resize();
    }
    resize() {
      const r = this.c.getBoundingClientRect(); const d = Math.min(2, root.devicePixelRatio || 1);
      this.w = r.width; this.h = r.height; this.c.width = r.width * d; this.c.height = r.height * d; this.x.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.round(this.w * this.h * this.o.density);
      while (this.flakes.length < n) this.flakes.push(this.flake(true));
      this.flakes.length = n;
      if (!this.running) this.draw();
    }
    flake(anywhere) { const z = Math.random(); return { x: Math.random() * this.w, y: anywhere ? Math.random() * this.h : -5, r: 0.6 + z * 2.2, v: 0.25 + z * 0.9, p: Math.random() * 6.28, a: 0.35 + z * 0.55 }; }
    start() { if (this.running || reduce()) { this.draw(); return; } this.running = true; requestAnimationFrame(this.frame); }
    stop() { this.running = false; }
    frame() {
      if (!this.running) return;
      if (!document.hidden) {
        this.t += 0.01;
        for (const f of this.flakes) {
          f.y += f.v; f.x += Math.sin(this.t * 2 + f.p) * 0.3 + this.o.wind * f.v;
          if (f.y > this.h + 5 || f.x > this.w + 5) Object.assign(f, this.flake(false), { x: Math.random() * this.w * 1.1 - this.w * 0.1 });
        }
        this.draw();
      }
      requestAnimationFrame(this.frame);
    }
    draw() {
      const x = this.x; x.clearRect(0, 0, this.w, this.h);
      for (const f of this.flakes) { x.globalAlpha = f.a; x.fillStyle = '#E6ECEF'; x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill(); }
      x.globalAlpha = 1;
    }
  }

  // ---------- vuurwerk (Hogmanay!) ----------
  function fireworks(seconds) {
    if (reduce()) return Promise.resolve();
    const c = document.createElement('canvas'); c.className = 'fireworks'; document.body.appendChild(c);
    const x = c.getContext('2d'); const d = Math.min(2, root.devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight; c.width = W * d; c.height = H * d; x.scale(d, d);
    const colors = ['#D9A441', '#E6ECEF', '#C0475A', '#A37BB0', '#7FA37A', '#6F93B5'];
    const parts = []; const rockets = []; const end = performance.now() + seconds * 1000; let last = 0;
    return new Promise(res => {
      function launch() { rockets.push({ x: W * (0.15 + Math.random() * 0.7), y: H, vy: -(H / 70) - Math.random() * 3, ty: H * (0.15 + Math.random() * 0.3), col: colors[Math.floor(Math.random() * colors.length)] }); }
      function burst(r) { const n = 70; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, s = 1.5 + Math.random() * 3.5; parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: r.col }); } }
      function frame(t) {
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = 'lighter';
        if (t < end && t - last > 380) { launch(); last = t; }
        for (let i = rockets.length - 1; i >= 0; i--) { const r = rockets[i]; r.y += r.vy; x.fillStyle = r.col; x.fillRect(r.x, r.y, 2, 6); if (r.y <= r.ty) { burst(r); rockets.splice(i, 1); } }
        for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.life -= 0.012;
          if (p.life <= 0) { parts.splice(i, 1); continue; } x.globalAlpha = p.life; x.fillStyle = p.col; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 6.283); x.fill(); }
        x.globalAlpha = 1;
        if (t < end || parts.length || rockets.length) requestAnimationFrame(frame); else { c.remove(); }
      }
      requestAnimationFrame(frame);
      setTimeout(res, Math.min(seconds, 2.2) * 1000);
    });
  }

  // ---------- de klokkentoren slaat ----------
  function clockStrike(hour, label) {
    const h = hour % 12; const el = document.createElement('div'); el.className = 'clock-strike'; el.setAttribute('aria-hidden', 'true');
    const ticks = Array.from({ length: 12 }, (_, i) => `<line x1="50" y1="9" x2="50" y2="${i % 3 ? 14 : 18}" transform="rotate(${i * 30} 50 50)"/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="face"/><g class="ticks">${ticks}</g>
      <line x1="50" y1="50" x2="50" y2="26" class="hand hour" style="--to:${h * 30}deg"/><line x1="50" y1="50" x2="50" y2="14" class="hand minute"/><circle cx="50" cy="50" r="3" class="pin"/></svg>
      <p>${label}</p>`;
    document.body.appendChild(el);
    setTimeout(() => el.classList.add('show'), 20);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 600); }, reduce() ? 1600 : 2600);
  }

  // bliksem en een korte schok, bij een verkeerde beschuldiging
  function lightning() {
    if (reduce()) return;
    const f = document.createElement('div'); f.className = 'lightning'; document.body.appendChild(f);
    document.body.classList.add('shake');
    setTimeout(() => { f.remove(); document.body.classList.remove('shake'); }, 900);
  }

  // groot naambord bij een nieuwe beurt
  function banner(html, color) {
    const old = document.querySelector('.turn-banner'); if (old) old.remove();
    const b = document.createElement('div'); b.className = 'turn-banner'; b.style.setProperty('--pc', color); b.innerHTML = html;
    document.querySelector('.board-wrap').appendChild(b);
    setTimeout(() => b.remove(), reduce() ? 900 : 1700);
  }

  // korte tik op telefoons (Android; iPhone ondersteunt dit niet). Uit te zetten in Instellingen.
  let buzzOn = true;
  const BUZZ = { dice: [18], show: [30, 40, 30], turn: [12], win: [60, 40, 60, 40, 140], lose: [220], wrong: [120, 60, 120], seal: [25, 30, 50], medal: [20, 30, 20, 30, 60] };
  function buzz(kind) {
    if (!buzzOn || !root.navigator || typeof root.navigator.vibrate !== 'function') return;
    try { root.navigator.vibrate(BUZZ[kind] || kind); } catch (e) {}
  }

  root.CD_FX = { Snow, fireworks, clockStrike, reduce, lightning, banner, buzz,
    get buzzOn() { return buzzOn; }, set buzzOn(v) { buzzOn = !!v; },
    canBuzz: () => !!(root.navigator && typeof root.navigator.vibrate === 'function') };
})(typeof window !== 'undefined' ? window : globalThis);
