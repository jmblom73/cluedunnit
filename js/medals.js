// ClueDunnit – medailles en de prijzenkast. Alles blijft in deze browser (localStorage).
(function () {
  'use strict';
  const D = window.CD_DATA, SND = window.CD_SOUND, FX = window.CD_FX;
  const U = () => window.CD_UIX;
  const KEY = 'cd-medals', PROG = 'cd-medal-progress';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // icoon: een klein symbool in het midden van de medaille (SVG-paden op 0..40)
  const IC = {
    candle: '<path d="M17 16h6v17h-6z"/><path d="M20 6c3 4 3 7 0 9-3-2-3-5 0-9z"/>',
    key: '<circle cx="14" cy="20" r="6" fill="none" stroke-width="3"/><path d="M19 20h14M28 20v5M32 20v4" fill="none" stroke-width="3"/>',
    fox: '<path d="M8 10l8 6h8l8-6-2 14-10 8-10-8z"/>',
    moon: '<path d="M25 7a13 13 0 1 0 8 21A11 11 0 0 1 25 7z"/>',
    crowd: '<circle cx="12" cy="15" r="4"/><circle cx="20" cy="13" r="4"/><circle cx="28" cy="15" r="4"/><path d="M5 31c1-7 13-7 14 0M13 31c1-8 13-8 14 0M21 31c1-7 13-7 14 0"/>',
    quill: '<path d="M30 6C18 10 12 20 11 32l3-1c2-9 8-16 16-20-6 1-9 4-11 7 2-6 6-9 11-12z"/>',
    door: '<path d="M11 33V9h18v24z" fill="none" stroke-width="3"/><circle cx="25" cy="21" r="2"/>',
    wheel: '<circle cx="20" cy="20" r="11" fill="none" stroke-width="3"/><path d="M20 9v22M9 20h22M12 12l16 16M28 12L12 28" stroke-width="2" fill="none"/>',
    hands: '<path d="M6 24l8-8 6 4 6-4 8 8-6 6-8-4-8 4z"/>',
    wifi: '<path d="M8 16a17 17 0 0 1 24 0M12 21a11 11 0 0 1 16 0M16 26a5 5 0 0 1 8 0" fill="none" stroke-width="3"/><circle cx="20" cy="30" r="2"/>',
    sun: '<circle cx="20" cy="20" r="6"/><path d="M20 6v5M20 29v5M6 20h5M29 20h5M10 10l3 3M27 27l3 3M30 10l-3 3M13 27l-3 3" stroke-width="2.5" fill="none"/>',
    cal: '<rect x="8" y="10" width="24" height="22" rx="2" fill="none" stroke-width="3"/><path d="M8 16h24M14 7v6M26 7v6" stroke-width="3" fill="none"/>',
    six: '<circle cx="12" cy="14" r="3.5"/><circle cx="20" cy="14" r="3.5"/><circle cx="28" cy="14" r="3.5"/><circle cx="12" cy="26" r="3.5"/><circle cx="20" cy="26" r="3.5"/><circle cx="28" cy="26" r="3.5"/>',
    book: '<path d="M7 10c5-2 9-1 13 2v20c-4-3-8-4-13-2zM33 10c-5-2-9-1-13 2v20c4-3 8-4 13-2z"/>',
    star: '<path d="M20 5l4.5 9.5 10.5 1.3-7.7 7.2 2 10.4L20 28.3l-9.3 5.1 2-10.4-7.7-7.2 10.5-1.3z"/>',
    stars: '<path d="M11 8l2.6 5.4 5.9.8-4.3 4 1 5.9L11 21.3l-5.2 2.8 1-5.9-4.3-4 5.9-.8zM29 8l2.6 5.4 5.9.8-4.3 4 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4 5.9-.8zM20 20l2.6 5.4 5.9.8-4.3 4 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4 5.9-.8z"/>',
    tower: '<path d="M13 33V14l7-8 7 8v19z"/><rect x="18" y="16" width="4" height="6" fill="#000" opacity=".35"/>',
    boat: '<path d="M5 24h30l-5 8H10z"/><path d="M20 6v16M20 7l9 12h-9" stroke-width="2.4" fill="none"/>',
    mask: '<path d="M6 14c5-3 23-3 28 0-1 9-6 14-14 14S7 23 6 14z"/><ellipse cx="14" cy="18" rx="3" ry="2" fill="#1E2A33"/><ellipse cx="26" cy="18" rx="3" ry="2" fill="#1E2A33"/>',
    tongue: '<path d="M8 14c4 4 20 4 24 0-1 10-6 18-12 18S9 24 8 14z"/><path d="M20 18v8" stroke="#1E2A33" stroke-width="2" fill="none"/>',
    scales: '<path d="M20 6v26M10 32h20M8 12h24" stroke-width="2.6" fill="none"/><path d="M8 12l-4 9h8zM32 12l-4 9h8z"/>',
    gift: '<rect x="8" y="16" width="24" height="16"/><rect x="6" y="11" width="28" height="6"/><path d="M20 11v21" stroke="#1E2A33" stroke-width="2.5" fill="none"/><path d="M20 11c-3-6-10-6-8-1M20 11c3-6 10-6 8-1" stroke-width="2.4" fill="none"/>',
    trophy: '<path d="M12 7h16v6a8 8 0 0 1-16 0zM17 24h6v4h4v4H13v-4h4z"/><path d="M12 9H7c0 5 3 7 6 7M28 9h5c0 5-3 7-6 7" fill="none" stroke-width="2.5"/>'
  };

  // tier: brons, zilver of goud
  const LIST = [
    { id: 'eerste-nacht', icon: 'candle', tier: 'brons', name: 'Eerste nacht', how: 'Speel een klassieke nacht uit.' },
    { id: 'eerste-zege', icon: 'key', tier: 'brons', name: 'Speurneus', how: 'Los een klassieke zaak op.' },
    { id: 'sluw', icon: 'fox', tier: 'goud', name: 'Slimmer dan de vos', how: 'Win van computerspelers op Sluw.' },
    { id: 'middernacht', icon: 'moon', tier: 'zilver', name: 'Voor middernacht', how: 'Los de zaak op voordat de klok twaalf slaat (met de nacht aan).' },
    { id: 'vol-huis', icon: 'crowd', tier: 'zilver', name: 'Vol huis', how: 'Win tegen vijf computerspelers.' },
    { id: 'weinig-vragen', icon: 'quill', tier: 'goud', name: 'Weinig woorden', how: 'Win met hooguit drie eigen vermoedens.' },
    { id: 'geheime-gang', icon: 'door', tier: 'brons', name: 'Achter het wandtapijt', how: 'Neem een geheime gang.' },
    { id: 'rijtuig', icon: 'wheel', tier: 'brons', name: 'Instappen graag', how: 'Rijd met het rijtuig.' },
    { id: 'team', icon: 'hands', tier: 'zilver', name: 'Twee paar ogen', how: 'Win samen als team.' },
    { id: 'online', icon: 'wifi', tier: 'brons', name: 'Over de heuvels', how: 'Speel een online spel uit.' },
    { id: 'dageraad', icon: 'sun', tier: 'brons', name: 'Net op tijd', how: 'Los de zaak op na 05:00, vlak voor zonsopgang.' },
    { id: 'dagzaak', icon: 'cal', tier: 'brons', name: 'Zaak van de dag', how: 'Los een zaak van de dag op.' },
    { id: 'dagzaak-3', icon: 'cal', tier: 'zilver', name: 'Drie dagen op rij', how: 'Los drie dagen achter elkaar de zaak van de dag op.' },
    { id: 'alle-zes', icon: 'six', tier: 'goud', name: 'Iedereen een keer', how: 'Win een keer met elk van de zes verdachten.' },
    { id: 'tien-zeges', icon: 'trophy', tier: 'zilver', name: 'Tien keer raak', how: 'Win tien klassieke nachten.' },
    { id: 'dader', icon: 'mask', tier: 'brons', name: 'Niemand zag het', how: 'Speel de dader en kom ermee weg.' },
    { id: 'roeiboot', icon: 'boat', tier: 'zilver', name: 'Over het donkere loch', how: 'Ontsnap als dader met de roeiboot.' },
    { id: 'gladde-tong', icon: 'tongue', tier: 'goud', name: 'Gladde tong', how: 'Laat als dader een speurder de verkeerde beschuldigen.' },
    { id: 'eerlijk', icon: 'scales', tier: 'goud', name: 'Eerlijk duurt het langst', how: 'Kom als dader weg zonder één keer te liegen.' },
    { id: 'verrassing', icon: 'gift', tier: 'brons', name: 'Wat nu weer?', how: 'Speel een nacht uit met verrassingen van het uur.' },
    { id: 'verhaal', icon: 'book', tier: 'brons', name: 'Inspecteur in opleiding', how: 'Los een zaak uit de verhaalmodus op.' },
    { id: 'drie-sterren', icon: 'star', tier: 'zilver', name: 'Drie sterren', how: 'Haal drie sterren voor een zaak.' },
    { id: 'schaduw', icon: 'tower', tier: 'goud', name: 'De lange schaduw', how: 'Los alle drie hoofdstukken van de lange zaak op.' },
    { id: 'alle-zaken', icon: 'stars', tier: 'goud', name: 'Het hele casusboek', how: 'Los alle zaken van de verhaalmodus op.' }
  ];

  const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const earned = () => read(KEY);
  const stars = id => { try { return +(localStorage.getItem('cd-stars-' + id) || 0); } catch (e) { return 0; } };

  function medalSVG(m, on) {
    const A = window.CD_SCENES && window.CD_SCENES.ASSETS;
    if (A && A.medals) return `<span class="medal-img tier-${m.tier} ${on ? 'on' : 'off'}" aria-hidden="true"><img src="media/medaille-${m.tier}.webp" alt="" width="360" height="480"><svg class="medal-ico" viewBox="0 0 40 40">${IC[m.icon] || IC.star}</svg></span>`;
    return `<svg class="medal-svg tier-${m.tier} ${on ? 'on' : 'off'}" viewBox="0 0 64 80" aria-hidden="true">
      <path class="ribbon" d="M18 0h12l6 26H24zM34 0h12l-6 26H28z"/>
      <circle class="rim" cx="32" cy="48" r="26"/><circle class="disc" cx="32" cy="48" r="21"/>
      <g class="icon" transform="translate(12 28)">${IC[m.icon] || IC.star}</g></svg>`;
  }

  // nieuwe medaille: een gouden plaatje dat even opkomt
  const queue = []; let showing = false;
  function popup(m) {
    queue.push(m); if (showing) return; showing = true;
    const next = () => {
      const x = queue.shift(); if (!x) { showing = false; return; }
      const el = document.createElement('div'); el.className = 'medal-pop'; el.setAttribute('role', 'status');
      el.innerHTML = `${medalSVG(x, true)}<span><small>Medaille verdiend</small><b>${esc(x.name)}</b><i>${esc(x.how)}</i></span>`;
      // als 'popover' komt hij boven een open venster te staan
      const pop = typeof el.showPopover === 'function';
      if (pop) el.setAttribute('popover', 'manual');
      document.body.appendChild(el);
      if (pop) try { el.showPopover(); } catch (e) {}
      SND.medal(); FX.buzz('medal');
      setTimeout(() => el.classList.add('show'), 30);
      setTimeout(() => { el.classList.remove('show'); setTimeout(() => { if (pop) try { el.hidePopover(); } catch (e) {} el.remove(); next(); }, 500); }, 3600);
    };
    setTimeout(next, 600); // eerst het volgende venster laten openen
  }

  function award(id) {
    const e = earned(); if (e[id]) return false;
    const m = LIST.find(x => x.id === id); if (!m) return false;
    e[id] = new Date().toISOString().slice(0, 10); write(KEY, e); popup(m); return true;
  }

  // na elk spel of elke zaak: kijk welke medailles erbij komen
  function check(ctx) {
    ctx = ctx || {};
    const P = Object.assign({ wins: 0, winsWith: {} }, read(PROG));
    if (ctx.game) {
      const g = ctx.game, team = ctx.team || [];
      award('eerste-nacht');
      if (g.log.some(e => e.type === 'move' && e.how === 'passage' && team.includes(e.player))) award('geheime-gang');
      if (g.log.some(e => e.type === 'move' && e.how === 'carriage' && team.includes(e.player))) award('rijtuig');
      if (window.CD_UIX && window.CD_UIX.S.net) award('online');
      if (g.opts.events && g.log.some(e => e.type === 'event')) award('verrassing');
      if (g.culpritIdx >= 0) {
        // Speel de dader: andere medailles, de klassieke tellen hier niet
        if (ctx.won) {
          award('dader');
          if (g.endReason === 'escaped') award('roeiboot');
          if (!g.lies.length) award('eerlijk');
        }
        if (g.lies.length && g.log.some(e => e.type === 'accuse' && !e.ok)) award('gladde-tong');
      } else if (ctx.won) {
        const ai = g.players.filter(p => !p.human);
        const acc = g.log.find(e => e.type === 'accuse' && e.ok);
        const at = acc ? acc.at : g.time;
        P.wins++;
        team.forEach(i => { P.winsWith[g.players[i].suspect] = 1; });
        award('eerste-zege');
        if (ai.length && ai.every(p => p.level === 'sluw')) award('sluw');
        if (ai.length >= 5) award('vol-huis');
        if (g.opts.night && at < 24 * 60) award('middernacht');
        if (g.opts.night && at >= 29 * 60) award('dageraad');
        if (g.winner === 'team') award('team');
        const mine = g.log.filter(e => e.type === 'suggestResult' && team.includes(e.by)).length;
        if (mine <= 3) award('weinig-vragen');
        if (P.wins >= 10) award('tien-zeges');
        if (D.SUSPECTS.every(s => P.winsWith[s.id])) award('alle-zes');
      }
    }
    if (ctx.daily) {
      award('dagzaak');
      if (ctx.streak >= 3) award('dagzaak-3');
    }
    if (ctx.story) {
      const cs = window.CD_CASES || [];
      award('verhaal');
      if (cs.some(c => stars(c.id) >= 3)) award('drie-sterren');
      const sh = cs.filter(c => c.series === 'schaduw');
      if (sh.length && sh.every(c => stars(c.id) > 0)) award('schaduw');
      if (cs.length && cs.every(c => stars(c.id) > 0)) award('alle-zaken');
    }
    write(PROG, P);
  }

  // de prijzenkast
  function open() {
    const e = earned(); const n = LIST.filter(m => e[m.id]).length;
    const html = `<h2>Prijzenkast</h2><p class="hint">${n} van ${LIST.length} medailles verdiend. Grijze medailles kun je nog halen.</p>
      <div class="medal-case">${LIST.map(m => `<div class="medal-item ${e[m.id] ? 'on' : 'off'}" title="${esc(m.how)}">${medalSVG(m, !!e[m.id])}<b>${esc(m.name)}</b><small>${esc(m.how)}</small>${e[m.id] ? `<time>${e[m.id].split('-').reverse().join('-')}</time>` : ''}</div>`).join('')}</div>
      <div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>Sluiten</button></div>`;
    return U().modal(html, { cls: 'paper-dlg medal-dlg', cancel: 'ok' });
  }

  function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem(PROG); } catch (e) {} }
  function count() { const e = earned(); return { got: LIST.filter(m => e[m.id]).length, total: LIST.length }; }

  const b = document.getElementById('medalBtn'); if (b) b.addEventListener('click', open);
  window.CD_MEDALS = { LIST, check, award, open, reset, count, earned };
})();
