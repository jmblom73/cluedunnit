// ClueDunnit – tv-stand: groter beeld en spelen met alleen de pijltjes, OK en Terug van de afstandsbediening.
(function (root) {
  'use strict';
  const doc = root.document;
  const KEY = 'cd-tv';
  const isTv = () => /SMART-TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|HbbTV|AFT[A-Z]|CrKey/i.test(navigator.userAgent);
  const BACK = [10009, 461, 8]; // Samsung, LG, Backspace

  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function wanted() {
    if (/[?&]tv=1/.test(location.search)) return true;
    if (/[?&]tv=0/.test(location.search)) return false;
    const s = saved(); return s == null ? isTv() : s === '1';
  }
  function set(on) {
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
    apply(on);
  }
  function apply(on) {
    doc.documentElement.classList.toggle('tv', !!on);
    if (on && (!doc.activeElement || doc.activeElement === doc.body)) focusFirst();
  }
  const on = () => doc.documentElement.classList.contains('tv');

  // ---------- ruimtelijke navigatie ----------
  const SEL = 'button:not([disabled]), a[href], input:not([disabled]):not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])';
  function scope() { const d = doc.querySelector('dialog[open]'); return d || doc; }
  function visible(el) {
    if (el.closest('[hidden]') || el.closest('[inert]')) return false;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return false;
    // een radioknop of vinkje dat verstopt is in een label: dan telt het label
    return true;
  }
  function target(el) {
    // verstopte invoervelden (in .seg-opt e.d.) worden via hun label bediend
    if (el.matches('input[type=radio], input[type=checkbox]')) {
      const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) { const l = el.closest('label'); if (l) return l; }
    }
    return el;
  }
  function candidates() {
    return [...scope().querySelectorAll(SEL)].filter(el => {
      if (el.closest('[hidden]') || el.closest('[inert]')) return false;
      const t = target(el); return t === el ? visible(el) : t.getBoundingClientRect().width > 2;
    });
  }
  function rectOf(el) { return target(el).getBoundingClientRect(); }
  function focusFirst() {
    const list = candidates(); const pick = list.find(el => el.matches('[autofocus], .btn.primary')) || list[0];
    if (pick) focusEl(pick);
  }
  function focusEl(el) {
    el.focus({ preventScroll: true });
    const r = rectOf(el);
    if (r.top < 70 || r.bottom > innerHeight - 40) target(el).scrollIntoView({ block: 'center', behavior: 'smooth' });
    // op de ingezoomde kaart: schuif mee
    if (el.closest && el.closest('.board-scroll')) target(el).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function move(dir) {
    const cur = doc.activeElement && doc.activeElement !== doc.body && scope().contains(doc.activeElement) ? doc.activeElement : null;
    const list = candidates();
    if (!cur) { focusFirst(); return true; }
    const a = rectOf(cur); const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bestScore = Infinity;
    for (const el of list) {
      if (el === cur) continue;
      const b = rectOf(el); const bx = b.left + b.width / 2, by = b.top + b.height / 2;
      let main, side;
      if (dir === 'right') { main = b.left - a.right; side = by - ay; if (bx <= ax + 2) continue; }
      if (dir === 'left') { main = a.left - b.right; side = by - ay; if (bx >= ax - 2) continue; }
      if (dir === 'down') { main = b.top - a.bottom; side = bx - ax; if (by <= ay + 2) continue; }
      if (dir === 'up') { main = a.top - b.bottom; side = bx - ax; if (by >= ay - 2) continue; }
      const score = Math.max(main, 0) + Math.abs(side) * 2.2 + (main < 0 ? 40 : 0);
      if (score < bestScore) { bestScore = score; best = el; }
    }
    if (best) { focusEl(best); return true; }
    if (dir === 'down' || dir === 'up') { root.scrollBy({ top: dir === 'down' ? 300 : -300, behavior: 'smooth' }); return true; }
    return false;
  }

  doc.addEventListener('keydown', e => {
    if (!on()) return;
    const k = e.key; const el = doc.activeElement;
    const dirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (dirs[k]) {
      // een schuifbalk (volume) gebruikt links en rechts zelf
      if (el && el.matches && el.matches('input[type=range]') && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
      if (move(dirs[k])) e.preventDefault();
      return;
    }
    if (k === 'Enter' && el && el.matches && el.matches('input[type=radio], input[type=checkbox]')) { e.preventDefault(); el.click(); return; }
    if (BACK.includes(e.keyCode) || k === 'GoBack' || k === 'BrowserBack') {
      if (el && el.matches && el.matches('input[type=text], textarea')) return;
      const d = doc.querySelector('dialog[open]');
      if (d) { e.preventDefault(); d.dispatchEvent(new Event('cancel', { cancelable: true })); if (d.open && d.dataset.noBack == null) { const c = d.querySelector('[data-v=close], [data-v=cancel], [data-v=ok]'); if (c) c.click(); } }
      else { const g = doc.getElementById('game'), b = doc.getElementById('backBtn'); if (g && !g.hidden && b) { e.preventDefault(); b.click(); } }
    }
  }, true);

  // na een nieuw venster of scherm: zet de focus op iets zinnigs
  let queued = false, lastSig = '';
  const obs = new MutationObserver(() => {
    if (!on() || queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const s = scope(); const a = doc.activeElement;
      // jouw beurt: zet de focus op de belangrijkste knop (dobbelen, of de eerste bestemming)
      if (s === doc) {
        const act = doc.querySelector('#actions'), qm = doc.querySelector('#quickMoves');
        const sig = (act ? act.innerHTML.length + ':' + act.textContent.slice(0, 40) : '') + '|' + (qm ? qm.textContent.slice(0, 60) : '');
        if (sig !== lastSig) {
          lastSig = sig;
          const main = act && act.querySelector('.btn.primary') || qm && qm.querySelector('.chip');
          if (main && !main.closest('[hidden]') && candidates().includes(main)) { focusEl(main); return; }
        }
      }
      if (!a || a === doc.body || !s.contains(a) || !candidates().includes(a)) focusFirst();
    });
  });
  obs.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'hidden'] });

  root.CD_TV = { set, on, isTv, focusFirst };
  apply(wanted());
})(window);
