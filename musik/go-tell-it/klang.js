/* Klang-Engine für die Melodiebausteine – reine WebAudio-Synthese mit Raumhall, keine Audiodateien nötig.
   Klänge: klavier · marimba · glocken · harfe · orgel · floete · chor
   Auswahl per Adresse: ?klang=orgel (sonst Standard). */
(function () {
  const DEFAULT = 'marimba';
  const NAMES = {
    klavier: 'Klavier', marimba: 'Marimba', glocken: 'Glockenspiel', harfe: 'Harfe',
    orgel: 'Gospel-Orgel', floete: 'Flöte', chor: 'Chor „Uuh“'
  };
  const q = new URLSearchParams(location.search).get('klang');
  let kind = NAMES[q] ? q : DEFAULT;
  let ac = null, out = null, wet = null, srcs = [], ksCache = {};

  function irBuffer(sec, decay) {
    const len = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let lp = 0;
      for (let i = 0; i < len; i++) { lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = lp * Math.pow(1 - i / len, decay); }
    }
    return b;
  }
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return ac; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
    const master = ac.createGain(); master.gain.value = 0.8; master.connect(comp).connect(ac.destination);
    out = ac.createGain(); out.connect(master);
    const conv = ac.createConvolver(); conv.buffer = irBuffer(1.3, 3.4);   // kürzerer Raum
    wet = ac.createGain(); wet.gain.value = 0.22; out.connect(conv).connect(wet).connect(master);
    return ac;
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function track(n) { srcs.push(n); return n; }
  function osc(type, f, t, stop, dest, detune) {
    const o = ac.createOscillator(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(stop); return track(o);
  }
  function gain(v) { const g = ac.createGain(); g.gain.value = v; return g; }
  function noise(sec) {
    const b = ac.createBuffer(1, Math.ceil(ac.sampleRate * sec), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  const V = {
    klavier(t, f, dur) {
      const end = t + dur, stop = end + 0.6, g = gain(0), lp = ac.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(1700, t + 0.5);
      g.connect(lp).connect(out);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.42, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.16, t + 0.7); g.gain.setTargetAtTime(0.0001, end, 0.12);
      [[1, 1], [2, .42], [3, .18], [4, .09], [5, .04]].forEach(([n, v]) => {
        const p = gain(v); p.connect(g);
        p.gain.setValueAtTime(v, t); p.gain.exponentialRampToValueAtTime(v * 0.25 + 1e-4, t + 1.8 / Math.pow(n, .7));
        osc('sine', f * n * (1 + 0.0004 * n * n), t, stop, p);
      });
      const hs = ac.createBufferSource(); hs.buffer = noise(0.04); const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400;
      const hg = gain(0.05); hs.connect(bp).connect(hg).connect(out); hs.start(t); track(hs);
    },
    marimba(t, f, dur) {
      const len = Math.max(dur, 0.9), stop = t + len + 0.1;
      [[1, .55, .55], [3.93, .16, .09], [9.9, .05, .035]].forEach(([n, v, tau]) => {
        const g = gain(0); g.connect(out);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.003, tau);
        osc('sine', f * n, t, stop, g);
      });
    },
    glocken(t, f, dur) {
      const b = f * 2, stop = t + Math.max(dur, 1.6) + 0.2;
      [[1, .3, .9], [2.76, .12, .35], [5.4, .05, .16], [8.93, .02, .08]].forEach(([n, v, tau]) => {
        const g = gain(0); g.connect(out);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.setTargetAtTime(0.0001, t + 0.002, tau);
        osc('sine', b * n, t, stop, g);
      });
    },
    harfe(t, f, dur) {
      const key = Math.round(f * 10) + ':' + Math.round(dur * 10);
      if (!ksCache[key]) {
        const sr = ac.sampleRate, N = Math.round(sr / f), len = Math.floor(sr * (dur + 1.4)), b = ac.createBuffer(1, len, sr), d = b.getChannelData(0);
        let prev = 0; for (let i = 0; i < N; i++) { const r = Math.random() * 2 - 1; d[i] = (r + prev) * 0.5; prev = r; }
        for (let i = N; i < len; i++) d[i] = 0.4985 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
        ksCache[key] = b;
      }
      const s = ac.createBufferSource(); s.buffer = ksCache[key];
      const g = gain(0.55), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
      g.gain.setTargetAtTime(0.0001, t + dur + 0.25, 0.25);
      s.connect(lp).connect(g).connect(out); s.start(t); s.stop(t + dur + 1.4); track(s);
    },
    orgel(t, f, dur) {
      const end = t + dur, stop = end + 0.3, g = gain(0), trem = gain(1);
      g.connect(trem).connect(out);
      const lfo = ac.createOscillator(); lfo.frequency.value = 6.2; const ld = gain(0.18); lfo.connect(ld).connect(trem.gain); lfo.start(t); lfo.stop(stop); track(lfo);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.012); g.gain.setValueAtTime(0.2, end); g.gain.setTargetAtTime(0.0001, end, 0.05);
      [[.5, .5], [1, 1], [1.5, .5], [2, .7], [3, .35], [4, .32], [6, .12]].forEach(([n, v]) => {
        const p = gain(v); p.connect(g); osc('sine', f * n, t, stop, p, (Math.random() - .5) * 6);
      });
      const ks = ac.createBufferSource(); ks.buffer = noise(0.012); const kg = gain(0.04); ks.connect(kg).connect(out); ks.start(t); track(ks);
    },
    floete(t, f, dur) {
      const end = t + dur, stop = end + 0.4, g = gain(0); g.connect(out);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.07); g.gain.setValueAtTime(0.27, end); g.gain.setTargetAtTime(0.0001, end, 0.07);
      const vib = ac.createOscillator(); vib.frequency.value = 5; const vd = gain(0); vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(9, t + 0.35);
      vib.connect(vd); vib.start(t); vib.stop(stop); track(vib);
      [[1, 1], [2, .16], [3, .05]].forEach(([n, v]) => { const p = gain(v); p.connect(g); const o = osc('sine', f * n, t, stop, p); vd.connect(o.detune); });
      const br = ac.createBufferSource(); br.buffer = noise(dur + 0.3); const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 2; bp.Q.value = 6;
      const bg = gain(0.05); br.connect(bp).connect(bg).connect(g); br.start(t); br.stop(stop); track(br);
    },
    chor(t, f, dur) {
      const end = t + dur, stop = end + 0.6, g = gain(0);
      const f1 = ac.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 380; f1.Q.value = 3;
      const f2 = ac.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = 5;
      const mix = gain(1); f1.connect(mix); const f2g = gain(0.45); f2.connect(f2g).connect(mix); mix.connect(out);
      g.connect(f1); g.connect(f2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.13); g.gain.setValueAtTime(0.45, end); g.gain.setTargetAtTime(0.0001, end, 0.12);
      const vib = ac.createOscillator(); vib.frequency.value = 5.3; const vd = gain(0); vd.gain.setValueAtTime(0, t); vd.gain.linearRampToValueAtTime(12, t + 0.4);
      vib.connect(vd); vib.start(t); vib.stop(stop); track(vib);
      [-8, 0, 8].forEach(dt => { const o = osc('sawtooth', f, t, stop, g, dt); vd.connect(o.detune); });
    }
  };

  window.Klang = {
    NAMES,
    get kind() { return kind; },
    set(k) { if (NAMES[k]) kind = k; },
    init,
    get ac() { return init(); },
    note(t, midi, dur) { init(); wet.gain.value = { marimba: 0.12, chor: 0.26, orgel: 0.14 }[kind] || 0.17; V[kind](t, hz(midi), dur); },
    stopAll() { srcs.forEach(s => { try { s.stop(); } catch (e) { } }); srcs = []; },
    tidy() { if (srcs.length > 400) srcs = srcs.slice(-200); }
  };
})();
