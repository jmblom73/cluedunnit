// ClueDunnit – "Zo speel je": de regels in vijf korte, bewegende stappen.
(function (root) {
  'use strict';
  const ART = root.CD_ART, D = root.CD_DATA;
  const $ = s => document.querySelector(s);
  const sus = id => D.SUSPECTS.find(s => s.id === id);
  const face = id => `<span class="ht-face" style="--pc:${sus(id).color}">${ART.portrait(id, sus(id).color)}</span>`;
  const card = (kind, inner, label, extra) => `<span class="ht-card ${kind} ${extra || ''}">${inner}<em>${label}</em></span>`;

  const STEPS = [
    {
      title: 'De verzegelde envelop',
      text: 'Drie kaarten gaan verzegeld in de envelop: wie het deed, waarmee en waar. De rest wordt uitgedeeld. Een kaart in je eigen hand zit dus nooit in de envelop.',
      scene: () => `<div class="ht-env">
          <div class="ht-envelope"><span class="ht-seal">D</span></div>
          <div class="ht-into">${card('back', '', '?', 'i1')}${card('back', '', '?', 'i2')}${card('back', '', '?', 'i3')}</div>
        </div>
        <div class="ht-deal">${['euphemia', 'rory', 'isla'].map((id, i) => `<span class="ht-hand" style="--d:${1.4 + i * .25}s">${face(id)}<span class="ht-mini"></span><span class="ht-mini"></span><span class="ht-mini"></span></span>`).join('')}</div>`
    },
    {
      title: 'Een vermoeden',
      text: 'Gooi de dobbelstenen en loop naar een kamer. Noem dan wie het deed en waarmee. De kamer is de kamer waar je staat. Je mag ook je eigen kaarten noemen, om de anderen op een dwaalspoor te zetten.',
      scene: () => `<div class="ht-slots">
          <span class="ht-slot s1"><b>Wie?</b>${card('front', face('rory'), 'Kapitein Kinloch')}</span>
          <span class="ht-slot s2"><b>Waarmee?</b>${card('front', ART.weaponIcon('claymore', 'ht-icon'), 'Claymore')}</span>
          <span class="ht-slot s3"><b>Waar?</b>${card('front', ART.roomIcon('wapenkamer', 'ht-icon'), 'Wapenkamer')}</span>
        </div>`
    },
    {
      title: 'De anderen antwoorden',
      text: 'Om de beurt kijken de anderen in hun hand. Wie als eerste een van de drie kaarten heeft, laat er jou één zien, en alleen jij ziet welke. Wie niets heeft, zegt dat.',
      scene: () => `<div class="ht-table">
          <span class="ht-seat b1">${face('ebenezer')}<i class="ht-bubble">Niets</i></span>
          <span class="ht-seat b2">${face('agnes')}<i class="ht-bubble">Niets</i></span>
          <span class="ht-seat b3">${face('callum')}<i class="ht-bubble yes">Ik heb er één</i></span>
        </div>
        <div class="ht-show">${card('front shown', `<span class="ht-flip-in">${ART.weaponIcon('claymore', 'ht-icon')}</span>`, 'Claymore')}<span class="ht-only">alleen voor jou</span></div>`
    },
    {
      title: 'Wegstrepen',
      text: 'Je notitieboek streept vanzelf door wat je te weten komt. Blijft er in een rij één kaart over, dan wordt die goud: die zit in de envelop.',
      scene: () => `<div class="ht-notes"><b>Waarmee?</b>
          ${['Claymore', 'Vergiftigde haggis', 'Valse deerhound', 'Sgian-dubh', 'Curlingsteen', 'Whiskykaraf'].map((w, i) => `<span class="ht-row ${i === 2 ? 'gold' : 'strike'}" style="--d:${.4 + (i > 2 ? i - 1 : i) * .45}s">${w}</span>`).join('')}
        </div>`
    },
    {
      title: 'Beschuldigen',
      text: 'Weet je alle drie? Beschuldig. Heb je het goed, dan win je. Heb je het fout, dan kun je niet meer winnen, maar je laat nog wel kaarten zien. En pas op: om zes uur ’s ochtends ontsnapt de dader.',
      scene: () => `<div class="ht-accuse">
          ${card('front', face('isla'), 'Miss Baird', 'a1')}${card('front', ART.weaponIcon('deerhound', 'ht-icon'), 'Valse deerhound', 'a2')}${card('front', ART.roomIcon('tuin', 'ht-icon'), 'Ommuurde tuin', 'a3')}
          <span class="ht-stamp">Opgelost</span>
        </div>`
    }
  ];

  function open() {
    const dlg = $('#modal'), body = $('#modalBody');
    let i = 0;
    const draw = () => {
      const s = STEPS[i]; const last = i === STEPS.length - 1;
      body.innerHTML = `<div class="ht">
        <p class="ht-kicker">Zo speel je ClueDunnit</p>
        <div class="ht-dots" aria-hidden="true">${STEPS.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="ht-scene" aria-hidden="true">${s.scene()}</div>
        <h2 class="ht-title"><span class="ht-n">${i + 1}/${STEPS.length}</span> ${s.title}</h2>
        <p class="ht-text">${s.text}</p>
        <div class="modal-actions ht-nav">
          <button type="button" class="btn" id="htBack" ${i === 0 ? 'disabled' : ''}>Terug</button>
          <button type="button" class="btn primary" id="htNext" autofocus>${last ? 'Helder, spelen maar' : 'Verder'}</button>
        </div>
        <button type="button" class="ht-close" id="htClose" aria-label="Uitleg sluiten">×</button>
      </div>`;
      body.querySelector('#htBack').onclick = () => { if (i > 0) { i--; draw(); } };
      body.querySelector('#htNext').onclick = () => { if (last) close(); else { i++; draw(); } };
      body.querySelector('#htClose').onclick = close;
      body.querySelector('#htNext').focus();
    };
    const keys = e => { if (e.key === 'ArrowRight') body.querySelector('#htNext').click(); if (e.key === 'ArrowLeft') body.querySelector('#htBack').click(); };
    const close = () => { dlg.removeEventListener('keydown', keys); dlg.oncancel = null; dlg.close(); };
    dlg.className = 'howto-dlg';
    dlg.oncancel = e => { e.preventDefault(); close(); };
    dlg.addEventListener('keydown', keys);
    draw();
    if (!dlg.open) dlg.showModal();
  }

  root.CD_HOWTO = { open };
})(typeof window !== 'undefined' ? window : globalThis);
