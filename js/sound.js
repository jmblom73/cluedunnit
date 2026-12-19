// ClueDunnit – geluid: effecten opgewekt in de browser, plus achtergrondmuziek (media/muziek.mp3).
(function (root) {
  'use strict';
  let ctx = null, on = true, wind = null, master = null, volume = 0.8, windOn = true;
  // achtergrondmuziek: "The Stone Hall at Dusk", herhaalt steeds
  let musicOn = true, music = null, wantMusic = false, wantWind = false;
  function musicEl() {
    if (!music && typeof Audio !== 'undefined') { music = new Audio('media/muziek.mp3'); music.loop = true; music.preload = 'auto'; }
    return music;
  }
  function musicVol() { if (music) music.volume = Math.max(0, Math.min(1, volume * 0.55)); }
  // geeft een belofte: true als de muziek speelt, false als de browser nog een tik wil
  function startMusic() {
    wantMusic = true; if (!on || !musicOn) return Promise.resolve(false);
    const m = musicEl(); if (!m) return Promise.resolve(false);
    musicVol(); if (!m.paused) return Promise.resolve(true);
    let p; try { p = m.play(); } catch (e) { return Promise.resolve(false); }
    return (p && p.then) ? p.then(() => true, () => false) : Promise.resolve(!m.paused);
  }
  function stopMusic() { if (music && !music.paused) music.pause(); }
  function ac() { if (!ctx) { const C = root.AudioContext || root.webkitAudioContext; if (!C) return null; ctx = new C(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  // alle geluid loopt via één volumeknop
  function out(c) { if (!master) { master = c.createGain(); master.gain.value = volume; master.connect(c.destination); } return master; }

  function noiseBuffer(c, secs) {
    const b = c.createBuffer(1, c.sampleRate * secs, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
  }

  function bell(times) {
    const c = ac(); if (!c || !on) return;
    for (let k = 0; k < times; k++) {
      const t0 = c.currentTime + k * 1.1;
      [1, 2.4, 3.0, 4.2].forEach((m, i) => {
        const o = c.createOscillator(), g = c.createGain();
        o.frequency.value = 196 * m; o.type = 'sine';
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18 / (i + 1), t0 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 2.2);
        o.connect(g).connect(out(c)); o.start(t0); o.stop(t0 + 2.3);
      });
    }
  }

  function dice() {
    const c = ac(); if (!c || !on) return;
    for (let k = 0; k < 5; k++) {
      const t0 = c.currentTime + k * 0.07 + Math.random() * 0.03;
      const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.05);
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800 + Math.random() * 1500;
      const g = c.createGain(); g.gain.setValueAtTime(0.25, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
      s.connect(f).connect(g).connect(out(c)); s.start(t0);
    }
  }

  function chord(notes, dur, type) {
    const c = ac(); if (!c || !on) return;
    notes.forEach((n, i) => {
      const t0 = c.currentTime + i * 0.12; const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'triangle'; o.frequency.value = n;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.08, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(out(c)); o.start(t0); o.stop(t0 + dur + 0.05);
    });
  }

  // de wind hoort bij de muziek: staat de muziek uit, dan is het stil (geen ruis)
  function startWind() {
    wantWind = true; if (wind || !on || !windOn || !musicOn) return;
    const c = ac(); if (!c) return;
    const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 4); s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
    const g = c.createGain(); g.gain.value = 0.035;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.08; lg.gain.value = 160;
    lfo.connect(lg).connect(f.frequency); lfo.start();
    s.connect(f).connect(g).connect(out(c)); s.start();
    wind = { s, lfo, g };
  }
  function resumeWind() { if (wantWind) startWind(); }
  function stopWind() { if (wind) { try { wind.s.stop(); wind.lfo.stop(); } catch (e) {} wind = null; } }

  // papiergeritsel: een kaart wordt omgedraaid of uit de envelop geschoven
  function paper() {
    const c = ac(); if (!c || !on) return;
    const t0 = c.currentTime; const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.35);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(2600, t0); f.frequency.exponentialRampToValueAtTime(5200, t0 + 0.25);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
    s.connect(f).connect(g).connect(out(c)); s.start(t0);
  }
  // pen kras: een korte, hoge streep
  function scratch() {
    const c = ac(); if (!c || !on) return;
    const t0 = c.currentTime; const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.2);
    const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3800;
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    s.connect(f).connect(g).connect(out(c)); s.start(t0);
  }
  // het lakzegel breekt: een droge knak
  function crack() {
    const c = ac(); if (!c || !on) return;
    [0, 0.06].forEach((d, i) => {
      const t0 = c.currentTime + d; const s = c.createBufferSource(); s.buffer = noiseBuffer(c, 0.08);
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = i ? 900 : 1500; f.Q.value = 2;
      const g = c.createGain(); g.gain.setValueAtTime(0.5, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
      s.connect(f).connect(g).connect(out(c)); s.start(t0);
    });
  }

  root.CD_SOUND = {
    paper, scratch, crack,
    medal() { chord([523, 659, 784, 1046], 1.2, 'sine'); },
    bell, dice, startWind, stopWind() { wantWind = false; stopWind(); },
    reveal() { chord([294, 370, 440], 0.9); },
    fail() { chord([220, 207, 196], 1.2, 'sawtooth'); },
    win() { chord([392, 494, 587, 784], 1.6); },
    get on() { return on; },
    set on(v) { on = v; if (!v) { stopWind(); stopMusic(); } else { resumeWind(); if (wantMusic) startMusic(); } },
    get volume() { return volume; },
    set volume(v) { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = volume; musicVol(); },
    get wind() { return windOn; },
    set wind(v) { windOn = v; if (!v) stopWind(); else resumeWind(); },
    startMusic, stopMusic,
    get music() { return musicOn; },
    set music(v) { musicOn = v; if (!v) { stopMusic(); stopWind(); } else { if (wantMusic) startMusic(); resumeWind(); } },
    get musicPlaying() { return !!(music && !music.paused); },
    get windPlaying() { return !!wind; },
    test() { chord([392, 494, 587], 0.6); }
  };
})(typeof window !== 'undefined' ? window : globalThis);
