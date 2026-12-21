// ClueDunnit – de ontknoping: de envelop met het lakzegel, het verhaal van de moord en de terugblik.
(function () {
  'use strict';
  const D = window.CD_DATA, E = window.CD_ENGINE, ART = window.CD_ART, SND = window.CD_SOUND, FX = window.CD_FX, AI = window.CD_AI;
  const U = () => window.CD_UIX;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const key = c => c.split(':')[1];
  const sus = id => D.SUSPECTS.find(s => s.id === id);
  const wea = id => D.WEAPONS.find(w => w.id === id);
  const roo = id => D.ROOMS.find(r => r.id === id);
  const HET = ['botenhuis', 'herberg'];
  const inR = id => (HET.includes(id) ? 'het ' : 'de ') + roo(id).name;
  const withW = id => 'de ' + wea(id).name.toLowerCase();

  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; }

  // ---------- zo is het gegaan ----------
  const CLOSERS = [
    n => `Daarna mengde ${n} zich weer tussen de gasten, alsof er niets gebeurd was.`,
    n => `Maar een spoor in de verse sneeuw verraadde ${n} toch.`,
    n => `Eén afgevallen knoop op de vloer bracht ${n} uiteindelijk ten val.`,
    n => `${n} dacht slim te zijn, maar vergat de deur achter zich dicht te doen.`,
    n => `Toen de klok weer sloeg, stond ${n} al lachend bij het vuur in de Grote Hal.`
  ];
  // Vast per oplossing en per tafel, dus op elk apparaat hetzelfde verhaal
  function reconstruct(g) {
    const sol = g.solution; const s = sus(key(sol.s)), w = wea(key(sol.w)), r = roo(key(sol.r));
    const R = E.mulberry(hash(sol.s + sol.w + sol.r + g.players.map(p => p.suspect).join()));
    const pick = a => a[Math.floor(R() * a.length)];
    const m = 21 * 60 + Math.floor(R() * 17) * 10;
    const time = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const short = s.short;
    const parts = [
      `Om ${time} ${r.scene}.`,
      `${short} zag een kans en glipte ongezien naar binnen. Het motief? ${pick(s.motives)}`,
      pick(w.how),
      pick(g.culpritIdx >= 0 && g.winner === g.culpritIdx ? [CLOSERS[0], CLOSERS[4]] : CLOSERS)(short)
    ];
    return { time, text: parts, html: `<div class="recon"><h3>Zo is het gegaan</h3>${parts.map(p => `<p>${esc(p)}</p>`).join('')}</div>` };
  }

  // ---------- de envelop openen ----------
  function envelope(g, kicker) {
    const cards = [g.solution.s, g.solution.w, g.solution.r];
    const UI = U();
    const html = `<div class="finale">
      <p class="fin-kicker">${esc(kicker)}</p>
      <div class="env" aria-hidden="true">
        <div class="env-back"></div>
        <div class="env-cards">${cards.map((c, i) => `<div class="env-card" style="--i:${i}"><div class="card-back"><span>CD</span></div></div>`).join('')}</div>
        <div class="env-front"></div>
        <div class="env-flap"><i class="ef"></i><i class="eb"></i></div>
        <div class="env-seal-fallback"></div>
      </div>
      <div class="cards-row fin-cards" hidden>${cards.map(c => UI.cardHTML(c, 'reveal')).join('')}</div>
      <p class="fin-line" hidden>${esc(sus(key(g.solution.s)).name)}, met ${esc(withW(key(g.solution.w)))}, in ${esc(inR(key(g.solution.r)))}.</p>
      <div class="modal-actions"><button class="btn primary big" id="finOpen" autofocus>Breek het zegel</button><button class="btn primary big" data-v="ok" id="finGo" hidden>Verder</button></div>
    </div>`;
    return UI.modal(html, {
      cls: 'finale-dlg', cancel: 'ok',
      wire: body => {
        const env = body.querySelector('.env'); const open = body.querySelector('#finOpen'); const go = body.querySelector('#finGo');
        const reveal = () => {
          env.hidden = true; body.querySelector('.fin-cards').hidden = false; body.querySelector('.fin-line').hidden = false;
          open.hidden = true; go.hidden = false; go.focus();
        };
        open.addEventListener('click', () => {
          open.disabled = true;
          SND.crack(); FX.buzz('seal');
          if (FX.reduce()) return reveal();
          env.classList.add('open');
          setTimeout(() => { SND.paper(); env.classList.add('out'); }, 650);
          setTimeout(() => env.classList.add('away'), 1700);
          setTimeout(() => { reveal(); SND.reveal(); }, 2150);
        });
      }
    });
  }

  // ---------- terugblik ----------
  // Speel het spel na met een slimme 'schaduwspeurder' op de stoel van de speler:
  // vanaf welk moment was de oplossing met de bekende aanwijzingen zeker?
  function ahaMoment(g, idx) {
    if (!AI || idx == null) return null;
    const fake = { players: g.players.map(p => Object.assign({}, p, { level: 'sluw' })), aiRnd: () => 0.99 };
    const b = new AI.Brain(fake, idx);
    if (b.solved()) return { i: -1, at: 20 * 60, round: 1 };
    for (let i = 0; i < g.log.length; i++) {
      const e = g.log[i];
      if (!['suggestResult', 'rumor', 'accuse'].includes(e.type)) continue;
      b.observe(e);
      const s = b.solved();
      if (s && s[0] === g.solution.s && s[1] === g.solution.w && s[2] === g.solution.r) return { i, at: e.at, round: e.round };
    }
    return null;
  }

  const chip = c => `<span class="lb-chip lb-${c[0]}">${esc(E.cardName(c))}</span>`;

  function describe(g, e) {
    const nm = i => esc(g.players[i].name);
    if (e.type === 'suggestResult') {
      let t = `<b>${nm(e.by)}</b> vermoedt ${chip(e.cards[0])} ${chip(e.cards[1])} ${chip(e.cards[2])}.`;
      if (e.passes.length) t += ` ${e.passes.map(nm).join(', ')} ${e.passes.length > 1 ? 'passen' : 'past'}.`;
      t += e.refuter != null ? ` ${nm(e.refuter)} laat ${chip(e.card)} zien.` : ' <b>Niemand kan het weerleggen.</b>';
      return t;
    }
    if (e.type === 'rumor') return `Een gerucht voor <b>${nm(e.to)}</b>: ${chip(e.card)} heeft er niets mee te maken.`;
    if (e.type === 'whisper') return `Jij fluistert <b>${nm(e.to)}</b> in: ${nm(e.holder)} heeft ${chip(e.card)}. <i>(gelogen)</i>`;
    if (e.type === 'event') return `<b>${esc(e.title)}.</b> ${esc(e.text)}`;
    if (e.type === 'escape') return `<b>${nm(e.player)}</b> roeit weg over het loch.`;
    if (e.type === 'accuse') return `<b>${nm(e.player)}</b> beschuldigt ${chip(e.s)} ${chip(e.w)} ${chip(e.r)}: ${e.ok ? '<b class="ok">goed!</b>' : '<b class="bad">fout</b>'}`;
    return '';
  }

  function lookback(g, team) {
    const UI = U(); const tl = t => g.timeLabel(t);
    const me = team && team.length ? team[0] : null;
    const aha = g.culpritIdx >= 0 ? null : ahaMoment(g, me);
    const myAcc = g.log.find(e => e.type === 'accuse' && team.includes(e.player));
    const win = g.log.find(e => e.type === 'accuse' && e.ok);
    const meName = me != null && team.length > 1 ? 'jullie' : 'je';
    let verdict;
    if (g.culpritIdx >= 0) {
      const n = g.lies.length;
      verdict = n ? `Jij loog ${n === 1 ? 'één keer' : n + ' keer'}. Hieronder zie je wat er die nacht gebeurde.` : 'Jij loog geen enkele keer. Hieronder zie je wat er die nacht gebeurde.';
    } else if (!aha) verdict = `Er waren nog niet genoeg aanwijzingen om het helemaal zeker te weten. Dan helpt het om vaker een vermoeden te doen, juist in kamers die je nog niet kunt uitsluiten.`;
    else {
      const when = aha.i < 0 ? 'meteen bij het begin' : `om ${tl(aha.at)} (ronde ${aha.round})`;
      verdict = `Met slim combineren hadden ${meName} het ${when} al zeker kunnen weten.`;
      if (myAcc && myAcc.ok) verdict += myAcc.at <= aha.at ? ' En toen beschuldigde je meteen. Knap gedaan!' : ` Je beschuldigde om ${tl(myAcc.at)}.`;
      else if (win && !team.includes(win.player)) verdict += ` ${esc(g.players[win.player].name)} was ${meName} om ${tl(win.at)} voor.`;
    }
    const rows = g.players.map(p => { const s = sus(p.suspect); return `<div class="lb-hand" style="--pc:${s.color}"><span class="lb-face">${ART.portrait(s.id, s.color)}</span><span class="lb-name">${esc(p.name)}${team.includes(p.idx) ? ' <small>(jij)</small>' : ''}</span><span class="lb-cards">${p.hand.map(chip).join('')}</span></div>`; }).join('')
      + `<div class="lb-hand lb-env"><span class="lb-face lb-envicon" aria-hidden="true"></span><span class="lb-name">Envelop</span><span class="lb-cards">${[g.solution.s, g.solution.w, g.solution.r].map(chip).join('')}</span></div>`;
    const events = g.log.map((e, i) => ({ e, i })).filter(({ e }) => ['suggestResult', 'rumor', 'accuse', 'whisper', 'event', 'escape'].includes(e.type));
    const items = events.map(({ e, i }) => `<li class="${aha && aha.i === i ? 'aha' : ''} ${e.type}"><time>${tl(e.at)}</time><span>${describe(g, e)}${aha && aha.i === i ? '<em class="aha-tag">Hier had je het kunnen weten</em>' : ''}</span></li>`).join('');
    const html = `<h2>Terugblik</h2>
      <p class="lb-verdict">${verdict}</p>
      <h3 class="book-h">Wie had welke kaarten</h3><div class="lb-hands">${rows}</div>
      <h3 class="book-h">Zo verliep de nacht</h3><ol class="lb-time">${items || '<li><span>Er gebeurde niet veel deze nacht.</span></li>'}</ol>
      <div class="modal-actions"><button class="btn primary" data-v="ok" autofocus>Terug</button></div>`;
    return UI.modal(html, { cls: 'paper-dlg lookback-dlg', cancel: 'ok', wire: body => { const a = body.querySelector('.lb-time .aha'); if (a) setTimeout(() => a.scrollIntoView({ block: 'center', behavior: 'smooth' }), 350); } });
  }

  window.CD_FINALE = { reconstruct, envelope, lookback, ahaMoment };
})();
