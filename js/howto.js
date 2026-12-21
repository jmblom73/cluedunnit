// ClueDunnit – "Zo speel je": de regels in korte, bewegende stappen.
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
      title: 'Rondlopen',
      text: 'Gooi de twee dobbelstenen en tik op een plek die oplicht: een steen op het pad of een kamer. Een kamer mag je ook in met minder ogen. Twee geheime gangen (Bibliotheek en Klokkentoren, Wijnkelder en Kapelruïne) en het rijtuig (Kennels en Smidse) brengen je in één keer naar de overkant.',
      scene: () => `<div class="ht-walk">
          <span class="die" aria-label="4"><i></i><i></i><i></i><i></i></span><span class="die" aria-label="3"><i></i><i></i><i></i></span>
          <span class="ht-path"><i></i><i></i><i></i><i></i><i></i><b>${ART.roomIcon('bibliotheek', 'ht-icon')}</b></span>
        </div>`
    },
    {
      title: 'Een vermoeden',
      text: 'Sta je in een kamer, noem dan wie het deed en waarmee. De kamer is de kamer waar je staat. Wie je noemt, wordt naar die kamer gehaald, en mag daar de volgende beurt meteen zelf een vermoeden doen. Je mag ook je eigen kaarten noemen, om de anderen op een dwaalspoor te zetten.',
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
      text: 'Je notitieboek streept vanzelf door wat je te weten komt. Blijft er in een rij één kaart over, dan wordt die goud: die zit in de envelop. Tik op een vakje voor je eigen tekentjes. Wil je zelf puzzelen? Zet de hulp uit bij Instellingen.',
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
    },
    {
      title: 'De nacht',
      text: 'Het spel begint om 20:00. Elke ronde duurt een half uur. Elk uur slaat de klokkentoren, en wie het minst weet, krijgt een gerucht: een kaart die niet in de envelop zit. Soms trekt er mist over het landgoed, en dan loop je daar 2 stappen minder. Om 06:00 ontsnapt de dader. Bij het begin kun je elke extra regel aan- of uitzetten.',
      scene: () => `<div class="ht-night"><span class="ht-clock"><i class="h"></i><i class="m"></i></span><span class="ht-times"><b>20:00</b><span>→</span><b>06:00</b></span><span class="ht-sun"></span></div>`
    },
    {
      title: 'Verrassingen van het uur',
      text: 'Met deze extra regel gebeurt er bij elke klokslag iets onverwachts, tot de klok weer slaat. Vuurwerk boven het loch (twee ogen meer), een sneeuwstorm (geen rijtuig, één oog minder), alle kaarsen waaien uit (geen geheime gangen), de doedelzak roept iedereen naar de Grote Hal, het spook van de laird geeft elke speurder een gerucht, of de koster zet de klok een halfuur terug.',
      scene: () => `<div class="ht-finale"><span class="ht-tipchip">Vuurwerk boven het loch</span><span class="ht-tipchip">Sneeuwstorm</span><span class="ht-tipchip">De doedelzak roept</span></div>`
    },
    {
      title: 'De ontknoping',
      text: 'Is de zaak voorbij? Dan breek je het lakzegel en komen de drie kaarten uit de envelop. Daarna lees je <b>Zo is het gegaan</b>: wanneer, waarom en hoe het gebeurde. Onder <b>Terugblik</b> zie je wie welke kaarten had, de hele nacht op een rij, en het moment waarop je het al had kunnen weten.',
      scene: () => `<div class="ht-finale"><img class="ht-env-img" src="media/envelop.webp" alt="" width="180" height="128"><span class="ht-tipchip">Zo is het gegaan</span><span class="ht-tipchip">Terugblik</span></div>`
    },
    {
      title: 'Zaak van de dag en medailles',
      text: 'Op de voorpagina staat elke dag een <b>zaak van de dag</b>: iedereen krijgt dezelfde kaarten en dezelfde dader. Alleen je eerste poging telt, en met <b>Deel je score</b> stuur je je tijd naar familie of vrienden. Voor van alles verdien je <b>medailles</b> in brons, zilver en goud. Die bekijk je in de <b>Prijzenkast</b>.',
      scene: () => `<div class="ht-medals">${['brons', 'goud', 'zilver'].map((t, k) => `<img src="media/medaille-${t}.webp" alt="" width="72" height="96" style="animation-delay:${k * 0.15}s">`).join('')}</div>`
    },
    {
      title: 'Speel de dader',
      text: 'Kies bovenaan <b>Speel de dader</b>. Nu zit jouw naam in de envelop en weet jij als enige waarmee en waar. De computerspelers zoeken jou. Je wint als je na middernacht met de <b>roeiboot</b> uit het Botenhuis vlucht, als je volhoudt tot 06:00, of als elke speurder de verkeerde beschuldigt. Je mag <b>drie keer liegen</b>: een kaart verzwijgen, of een speurder een vals gerucht influisteren. Wordt een leugen ontdekt, dan weet die speurder dat jij het was. Onder <b>Speurders</b> zie je hoe dicht ze bij de waarheid zitten.',
      scene: () => `<div class="ht-finale">${face('euphemia')}<span class="ht-tipchip">Jij deed het.</span><span class="ht-tipchip">Roeiboot vanaf 00:00</span></div>`
    },
    {
      title: 'De verhaalmodus',
      text: 'Kies bovenaan Verhaalmodus en speel als inspecteur Elspeth Grant. Er zijn 14 zaken, van makkelijk tot moeilijk, en een lange zaak in drie hoofdstukken. Zoek aanwijzingen, verhoor verdachten en open afgesloten plekken. Hoe sneller je het oplost, hoe meer sterren je krijgt.',
      scene: () => `<div class="ht-story">${face('isla')}${face('rory')}<span class="ht-stars">★★★</span></div>`
    },
    {
      title: 'Handig om te weten',
      text: 'Bij Instellingen (het tandwiel) kies je de lettergrootte, Nacht of Daglicht, Minder beweging, de snelheid van de computer en het geluid. Daar zie je ook je statistieken en zet je het trillen van je telefoon aan of uit. Op een telefoon zoom je in met + en −. Op een tv speel je met de pijltjes en OK. Wil je online spelen, ieder op een eigen telefoon? Kies bij Hoeveel mensen spelen er? de knop Online: één persoon maakt een spel en deelt de code van vier tekens. Wil je het een keer samen met mij proberen? Kies Oefenpotje met uitleg.',
      scene: () => `<div class="ht-tips"><span class="ht-gear">⚙</span><span class="ht-tipchip">Aa</span><span class="ht-tipchip">☾ ☀</span><span class="ht-tipchip">＋ −</span></div>`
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
          ${last && root.CD_TUTORIAL ? '<button type="button" class="btn" id="htTut">Oefenpotje met uitleg</button>' : ''}<button type="button" class="btn primary" id="htNext" autofocus>${last ? 'Helder, spelen maar' : 'Verder'}</button>
        </div>
        <button type="button" class="ht-close" id="htClose" aria-label="Uitleg sluiten">×</button>
      </div>`;
      body.querySelector('#htBack').onclick = () => { if (i > 0) { i--; draw(); } };
      body.querySelector('#htNext').onclick = () => { if (last) close(); else { i++; draw(); } };
      body.querySelector('#htClose').onclick = close;
      const tut = body.querySelector('#htTut'); if (tut) tut.onclick = () => { close(); root.CD_TUTORIAL.start(); };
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
