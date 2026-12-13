/* Space Crew – Spiel-Bausteine für Missionen (spiele.js)
   Zusätzliche Schritt-Typen für missions.js (Musik / Notenwerte):
     catch   – Noten-Schauer: Noten schweben durchs All, nur die gesuchten antippen.
               target: 'w' | 'h' | 'q', need: Anzahl, prompt, hint (kleine Merkhilfe)
     build   – Noten-Werkstatt: Notenkopf (leer/ausgemalt) und Hals (ohne/mit) einstellen.
               target, prompt (Name oder Rätsel), riddle: true = Rätsel über die Schläge
     memory  – Noten-Memory: pairs 'name' (Note ↔ Name) oder 'beats' (Note ↔ Schläge)
     hear    – Funkspruch: Rhythmus anhören, passende Notenreihe antippen.
               rhythm: ['h','q','q'] (die Lösung), options: [[…],[…],[…]] (Lösung + 2 falsche, werden gemischt)
     fill    – Energie-Streifen (4 Schläge) genau voll machen.
               count: Anzahl Noten, pre: schon vorhandene Noten, tip: Hilfe bei falscher Anzahl
     compose – Eigenes Lied aus 4 Streifen komponieren (wird im Spielstand gespeichert).
   w = ganze Note, h = halbe Note, q = Viertelnote.
   Jeder Typ hat html(step) und wire(step, ctx).
   ctx: right(text, ms) · wrong(tip) · say(text) · mood(froh) · state (Spielstand der Mission) · save() */
(function () {
  'use strict';
  const NAME = { w: 'ganze Note', h: 'halbe Note', q: 'Viertelnote' };
  const PLURAL = { w: 'ganzen Noten', h: 'halben Noten', q: 'Viertelnoten' };
  const BEATS = { w: 4, h: 2, q: 1 };
  const DESC = { w: 'leerer Notenkopf, kein Hals', h: 'leerer Notenkopf mit Hals', q: 'ausgemalter Notenkopf mit Hals' };
  const INK = '#2b2140', S = 10;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const $ = id => document.getElementById(id);
  const schlag = n => n === 1 ? '1 Schlag' : n + ' Schläge';

  // ---------- Aufräumen beim Verlassen eines Schritts (app.js ruft SC_CLEANUP in view() auf) ----------
  let live = [];
  function track(fn) { live.push(fn); return fn; }
  function cleanup() { const l = live; live = []; l.forEach(f => { try { f(); } catch (e) { } }); stopAll(); }
  window.SC_CLEANUP_GAMES = cleanup;

  // ---------- Ton (Web Audio, kein Download nötig) ----------
  const AU = { c: null, master: null, unlocked: false };
  function ac() {
    try {
      if (!AU.c) {
        const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
        AU.c = new C(); AU.master = AU.c.createGain(); AU.master.gain.value = 0.9; AU.master.connect(AU.c.destination);
      }
      if (AU.c.state === 'suspended') AU.c.resume();
      return AU.c;
    } catch (e) { return null; }
  }
  document.addEventListener('pointerdown', () => {
    if (AU.unlocked) { ac(); return; }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    const c = ac(); if (!c) return;
    try { const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); AU.unlocked = true; } catch (e) { }
  }, true);
  function stopAll() {
    if (!AU.c) return;
    try { AU.master.disconnect(); } catch (e) { }
    AU.master = AU.c.createGain(); AU.master.gain.value = 0.9; AU.master.connect(AU.c.destination);
  }
  // weicher Kristall-Ton, der so lange klingt wie die Note
  function tone(f, t0, dur, vol) {
    const c = ac(); if (!c) return;
    vol = vol || 0.16; dur = Math.max(0.12, dur);
    const end = t0 + dur, rel = Math.min(0.12, dur * 0.3), dec = Math.min(0.18, (dur - rel) * 0.5);
    const g = c.createGain(), o = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain();
    o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = 0.2;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(AU.master);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(vol * 0.62, t0 + 0.012 + dec);
    g.gain.linearRampToValueAtTime(vol * 0.45, end - rel);
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.start(t0); o2.start(t0); o.stop(end + 0.03); o2.stop(end + 0.03);
  }
  const now = () => { const c = ac(); return c ? c.currentTime : 0; };
  const sfx = {
    ok() { const t = now(); tone(784, t, 0.14, 0.1); tone(1047, t + 0.1, 0.25, 0.1); },
    no() { tone(233, now(), 0.22, 0.09); },
    pop(n) { tone(587 * Math.pow(2, (n || 0) / 12), now(), 0.16, 0.09); },
    tock() { tone(440, now(), 0.12, 0.07); }
  };
  // Rhythmus abspielen: notes [{k, f}] · opt {beat, onBeat(i), onNote(i), onEnd()}
  function playRhythm(notes, opt) {
    stopAll();
    const beat = opt.beat || 0.6, lead = 0.15, t0 = now() + lead, timers = [];
    let b = 0;
    notes.forEach((n, i) => {
      const d = BEATS[n.k] * beat;
      tone(n.f || 523, t0 + b * beat, d * 0.92, opt.vol);
      timers.push(setTimeout(() => opt.onNote && opt.onNote(i), (b * beat + lead) * 1000));
      b += BEATS[n.k];
    });
    for (let k = 0; k < b; k++) timers.push(setTimeout(() => opt.onBeat && opt.onBeat(k), (k * beat + lead) * 1000));
    timers.push(setTimeout(() => opt.onEnd && opt.onEnd(), (b * beat + lead + 0.1) * 1000));
    return track(() => timers.forEach(clearTimeout));
  }

  // ---------- Noten zeichnen ----------
  function head(x, y, filled, col, whole) {
    const rx = whole ? 0.78 * S : 0.62 * S, ry = whole ? 0.52 * S : 0.44 * S, rot = whole ? 0 : -22;
    if (filled) return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${col}"/>`;
    if (whole) return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${col}"/><ellipse cx="${x}" cy="${y}" rx="${rx * 0.58}" ry="${ry * 0.8}" transform="rotate(-55 ${x} ${y})" fill="#fff"/>`;
    const sw = 0.2 * S;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx - sw / 2}" ry="${ry - sw / 2}" transform="rotate(${rot} ${x} ${y})" fill="#fff" stroke="${col}" stroke-width="${sw}"/>`;
  }
  const stem = (x, y, col) => `<line x1="${x + 0.56 * S}" y1="${y - 0.15 * S}" x2="${x + 0.56 * S}" y2="${y - 3.4 * S}" stroke="${col}" stroke-width="${0.13 * S}" stroke-linecap="round"/>`;
  function noteBody(k, x, y, col) {
    col = col || INK;
    if (k === 'w') return head(x, y, false, col, true);
    return head(x, y, k === 'q', col, false) + stem(x, y, col);
  }
  function noteSVG(k, cls, col, base) {
    // einzeln stehende ganze Note mittig und etwas größer, damit sie gut erkennbar ist
    const big = k === 'w' && !base, y = big ? 24 : 38.5;
    const vb = big ? '4.9 10.25 16.2 27.5' : '1 2 26 44';
    return `<svg class="nt ${cls || ''}" viewBox="${vb}" aria-label="${NAME[k]}">${noteBody(k, 13, y, col)}</svg>`;
  }
  // Werkstatt: frei kombinierbar (Kopf leer/ausgemalt/unbekannt, Hals ja/nein/unbekannt)
  function buildSVG(hd, st) {
    const x = 13, y = 38.5;
    let s = '';
    if (st === 1) s += stem(x, y, INK);
    else if (st == null) s += `<line x1="${x + 0.56 * S}" y1="${y - 0.6 * S}" x2="${x + 0.56 * S}" y2="${y - 3.4 * S}" stroke="#b9b0dd" stroke-width="1" stroke-dasharray="2 2"/>`;
    if (hd == null) s += `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.4" transform="rotate(-22 ${x} ${y})" fill="none" stroke="#b9b0dd" stroke-width="1.2" stroke-dasharray="2 1.6"/>`;
    else s += head(x, y, hd === 1, INK, hd === 0 && st === 0);
    return `<svg class="nt" viewBox="1 2 26 44">${s}</svg>`;
  }
  const SPEAKER = '<svg viewBox="0 0 24 24" width="56%" height="56%"><path fill="currentColor" d="M3 9.5v5c0 .6.4 1 1 1h3.2l4.1 3.6c.6.5 1.7.1 1.7-.8V5.7c0-.9-1.1-1.3-1.7-.8L7.2 8.5H4c-.6 0-1 .4-1 1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5c1 .9 1.6 2.1 1.6 3.5s-.6 2.6-1.6 3.5M18.6 5.8c1.7 1.6 2.7 3.8 2.7 6.2s-1 4.6-2.7 6.2"/></svg>';
  const PLAY = '<svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M7 4.5v15c0 .8.9 1.3 1.6.8l11-7.5c.6-.4.6-1.2 0-1.6l-11-7.5C7.9 3.2 7 3.7 7 4.5z"/></svg>';

  // ---------- Schlag-Streifen (4 Kästchen, Noten als Blöcke) ----------
  // notes: [{k, c}] – c = Hintergrundfarbe des Blocks (optional)
  function stripHTML(notes, id, cls) {
    let b = 0;
    const blocks = notes.map((n, i) => {
      const s = b; b += BEATS[n.k];
      return `<div class="blk" data-i="${i}" style="left:calc(${s * 25}% + 3px);width:calc(${BEATS[n.k] * 25}% - 6px)"><div style="${n.c ? 'background:' + n.c : ''}">${noteSVG(n.k)}</div></div>`;
    }).join('');
    return `<div class="strip ${cls || ''}" ${id ? `id="${id}"` : ''}><div class="cells">${'<div class="cell"></div>'.repeat(4)}</div><div class="blocks">${blocks}</div></div>`;
  }
  function lightCell(stripEl, k) {
    if (!stripEl) return;
    const cells = stripEl.querySelectorAll('.cell');
    cells.forEach((c, n) => c.classList.toggle('lit', n === k % 4));
  }
  function clearLights(el) { if (el) el.querySelectorAll('.lit,.playing').forEach(c => c.classList.remove('lit', 'playing')); }
  const used = notes => notes.reduce((a, n) => a + BEATS[n.k], 0);

  // ---------- Klang-Kristalle (Tonhöhen fürs eigene Lied, Boomwhacker-Farben) ----------
  const CRYSTALS = [
    { n: 'G', f: 392.0, c: '#2e9e4f', t: '#c4ebcf' },
    { n: 'A', f: 440.0, c: '#8a4fd3', t: '#e3d3f8' },
    { n: 'C', f: 523.3, c: '#e5484d', t: '#fbd0d1' },
    { n: 'D', f: 587.3, c: '#f08c1a', t: '#fde1c0' },
    { n: 'E', f: 659.3, c: '#f2c200', t: '#fff1ad' }
  ];

  // =====================================================================
  const GAMES = {};

  // ---------- 1) Noten-Schauer ----------
  GAMES.catch = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt)}</div>
        <div class="hint">${noteSVG(step.target)}<span>${esc(step.hint || DESC[step.target])}</span></div></div>
        <div class="sky" id="sky"></div>
        <div class="net" id="net">${'<div class="netslot"></div>'.repeat(step.need || 5)}</div>`;
    },
    wire(step, ctx) {
      const sky = $('sky'), slots = [...document.querySelectorAll('#net .netslot')], need = step.need || 5, T = step.target;
      let items = [], got = 0, last = performance.now(), spawnT = 0.2, raf = 0, done = false, first = true;
      const others = ['w', 'h', 'q'].filter(k => k !== T);
      function spawn() {
        const liveT = items.filter(i => !i.gone && i.k === T).length;
        const isT = first || Math.random() < (liveT === 0 ? 0.75 : 0.4);
        first = false;
        const k = isT ? T : pick(others);
        const size = sky.clientWidth < 600 ? 76 : 90, W = sky.clientWidth;
        let x = 0;
        for (let tries = 0; tries < 8; tries++) {
          x = 8 + Math.random() * Math.max(10, W - size - 16);
          if (!items.some(i => !i.gone && i.y < size * 1.6 && Math.abs(i.x - x) < size * 1.1)) break;
        }
        const el = document.createElement('button');
        el.className = 'bub'; el.style.width = el.style.height = size + 'px'; el.innerHTML = noteSVG(k);
        const it = { el, k, x, y: -size, vy: 34 + Math.random() * 26, ph: Math.random() * 6.3, amp: 5 + Math.random() * 9 };
        el.addEventListener('pointerdown', e => { e.preventDefault(); hit(it); });
        sky.appendChild(el); items.push(it);
      }
      function hit(it) {
        if (it.gone || done) return;
        if (it.k === T) {
          it.gone = true; it.el.classList.add('got'); sfx.pop(got * 2);
          setTimeout(() => it.el.remove(), 380);
          slots[got].innerHTML = noteSVG(it.k); slots[got].classList.add('full'); got++;
          if (got >= need) return finish();
          ctx.say(got === need - 1 ? 'Nur noch eine!' : pick(['Hab sie!', 'Super!', 'Weiter so!', 'Klasse!', 'Genau die!']));
        } else {
          it.el.classList.remove('no'); void it.el.offsetWidth; it.el.classList.add('no'); sfx.no();
          ctx.wrong(`Das ist eine ${NAME[it.k]}: ${DESC[it.k]}.`);
        }
      }
      function finish() {
        done = true;
        items.forEach(i => { if (!i.gone) i.el.classList.add('fade'); });
        sfx.ok();
        ctx.right(`Super! Alle ${PLURAL[T]} sind eingesammelt!`, 1500);
      }
      function frame(t) {
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        if (!done) {
          spawnT -= dt;
          if (spawnT <= 0 && items.filter(i => !i.gone).length < 6) { spawn(); spawnT = 0.85 + Math.random() * 0.6; }
        }
        const H = sky.clientHeight;
        items.forEach(it => {
          if (it.gone) return;
          it.y += it.vy * dt * (done ? 0 : 1); it.ph += dt * 1.5;
          it.el.style.transform = `translate(${it.x + Math.sin(it.ph) * it.amp}px,${it.y}px)`;
          if (it.y > H + 4) { it.gone = true; it.el.remove(); }
        });
        items = items.filter(i => !i.gone || i.el.isConnected);
        raf = requestAnimationFrame(frame);
      }
      raf = requestAnimationFrame(frame);
      track(() => cancelAnimationFrame(raf));
    }
  };

  // ---------- 2) Noten-Werkstatt ----------
  const headIcon = f => `<svg viewBox="0 0 22 16" class="ico">${f ? '<ellipse cx="11" cy="8" rx="7" ry="5" transform="rotate(-22 11 8)" fill="#2b2140"/>' : '<ellipse cx="11" cy="8" rx="6" ry="4" transform="rotate(-22 11 8)" fill="#fff" stroke="#2b2140" stroke-width="2"/>'}</svg>`;
  const stemIcon = s => `<svg viewBox="0 0 22 26" class="ico">${s ? '<line x1="14" y1="20" x2="14" y2="3" stroke="#2b2140" stroke-width="2.4" stroke-linecap="round"/>' : '<line x1="14" y1="20" x2="14" y2="3" stroke="#c9c2e4" stroke-width="2" stroke-dasharray="3 3"/>'}</svg>`;
  GAMES.build = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="bench">
          <div class="plate"><div id="prev">${buildSVG(null, null)}</div><div class="plate-lbl" id="plbl">Deine Note</div></div>
          <div class="switches">
            <div class="sw"><span class="swl">Notenkopf</span>
              <button class="tog" data-g="h" data-v="0">${headIcon(false)}leer</button>
              <button class="tog" data-g="h" data-v="1">${headIcon(true)}ausgemalt</button></div>
            <div class="sw"><span class="swl">Hals</span>
              <button class="tog" data-g="s" data-v="0">${stemIcon(false)}ohne Hals</button>
              <button class="tog" data-g="s" data-v="1">${stemIcon(true)}mit Hals</button></div>
            <button class="big small okb" id="okb">Fertig!</button>
          </div>
        </div>
        <div class="msw" id="msw"></div>`;
    },
    wire(step, ctx) {
      const T = step.target, st = { h: null, s: null };
      let done = false;
      const draw = () => {
        $('prev').innerHTML = buildSVG(st.h, st.s);
        document.querySelectorAll('.tog').forEach(b => b.classList.toggle('on', st[b.dataset.g] === +b.dataset.v));
      };
      document.querySelectorAll('.tog').forEach(b => b.onclick = () => {
        if (done) return;
        st[b.dataset.g] = +b.dataset.v; sfx.tock(); draw();
      });
      $('okb').onclick = () => {
        if (done) return;
        if (st.h == null || st.s == null) { ctx.say('Stell erst beide Schalter ein: Notenkopf und Hals.'); return; }
        const k = st.h === 0 ? (st.s === 0 ? 'w' : 'h') : (st.s === 1 ? 'q' : null);
        if (!k) { sfx.no(); shake($('prev')); ctx.wrong('So eine Note gibt es bei uns nicht. Ein ausgemalter Notenkopf hat immer einen Hals.'); return; }
        if (k !== T) {
          sfx.no(); shake($('prev'));
          if (step.riddle) ctx.wrong(`Das ist eine ${NAME[k]}. Sie klingt ${schlag(BEATS[k])} lang. Gesucht ist die Note mit ${schlag(BEATS[T])}.`);
          else if ((st.h === 1) !== (T === 'q')) ctx.wrong(`Schau auf den Notenkopf: Die ${NAME[T]} hat einen ${T === 'q' ? 'ausgemalten' : 'leeren'} Notenkopf.`);
          else ctx.wrong(`Schau auf den Hals: Die ${NAME[T]} hat ${T === 'w' ? 'keinen Hals' : 'einen Hals'}.`);
          return;
        }
        done = true;
        $('plbl').textContent = NAME[T];
        document.querySelector('.plate').classList.add('ok');
        $('msw').innerHTML = `<div class="msw-in">${stripHTML([{ k: T }], 'bs', 'mini')}<span>klingt ${schlag(BEATS[T])} lang</span></div>`;
        const strip = $('bs');
        playRhythm([{ k: T, f: 523.3 }], { beat: 0.5, onBeat: i => lightCell(strip, i), onEnd: () => clearLights(strip) });
        ctx.mood(true);
        ctx.right(`Richtig! Die ${NAME[T]} klingt ${schlag(BEATS[T])} lang.`, BEATS[T] * 500 + 1100);
      };
    }
  };
  function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }

  // ---------- 3) Noten-Memory ----------
  GAMES.memory = {
    html(step) {
      const cards = [];
      ['w', 'h', 'q'].forEach(k => {
        cards.push({ k, t: 'n', face: noteSVG(k, 'lg') });
        cards.push({ k, t: 'x', face: step.pairs === 'beats'
          ? `<div class="mtxt">${schlag(BEATS[k])}</div>${miniBeats(BEATS[k])}`
          : `<div class="mtxt">${NAME[k].replace(' ', '<br>')}</div>` });
      });
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="mem">${shuffle(cards).map(c => `<button class="mcard" data-k="${c.k}" data-t="${c.t}"><div class="mi">
          <div class="mback"><img src="img/planet-musik.png" alt="" draggable="false"></div><div class="mfront">${c.face}</div></div></button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      const cards = [...document.querySelectorAll('.mcard')];
      let open = [], busy = false, pairs = 0;
      cards.forEach(c => c.onclick = () => {
        if (busy || c.classList.contains('flip')) return;
        c.classList.add('flip'); sfx.tock(); open.push(c);
        if (open.length < 2) return;
        const [a, b] = open; open = [];
        if (a.dataset.k === b.dataset.k && a.dataset.t !== b.dataset.t) {
          pairs++;
          setTimeout(() => { a.classList.add('match'); b.classList.add('match'); sfx.ok(); }, 250);
          if (pairs === 3) { ctx.mood(true); ctx.right('Alle Paare gefunden! Die Kisten sind sortiert.', 1400); }
          else ctx.say(pick(['Ein Paar! Weiter so.', 'Passt zusammen!', 'Super gemerkt!']));
        } else {
          busy = true;
          ctx.say(a.dataset.k === b.dataset.k ? 'Zwei gleiche Karten zählen nicht. Finde Note und ' + (step.pairs === 'beats' ? 'Schläge!' : 'Name!') : 'Die passen nicht zusammen. Merk dir, wo sie liegen!');
          setTimeout(() => { a.classList.remove('flip'); b.classList.remove('flip'); busy = false; }, 1100);
        }
      });
    }
  };
  function miniBeats(n) {
    return `<div class="mbeats">${[0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
  }

  // ---------- 4) Funkspruch ----------
  const HEAR_PITCH = [523.3, 659.3, 784.0, 659.3, 587.3];
  GAMES.hear = {
    html(step) {
      const opts = step.options.map((o, i) => ({ o, i }));
      return `<div class="prompt">${esc(step.prompt || 'Hör zu: Welche Noten waren das?')}</div>
        <div class="radio"><button class="speakbig" id="play" aria-label="Anhören">${SPEAKER}</button>
          <div class="radio-strip">${stripHTML([], 'hs', 'lights')}<span class="radio-lbl">Funkspruch – Schlag für Schlag</span></div></div>
        <div class="rhy-opts">${shuffle(opts).map(x => `<button class="opt rhy" data-i="${x.i}"><div class="rrow">${x.o.map(k => noteSVG(k, '', '', true)).join('')}</div></button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      const strip = $('hs'), btn = $('play');
      let locked = false, playing = false;
      const notes = step.rhythm.map((k, i) => ({ k, f: HEAR_PITCH[i % HEAR_PITCH.length] }));
      const play = () => {
        playing = true; btn.classList.add('on');
        playRhythm(notes, { beat: 0.62, onBeat: i => lightCell(strip, i), onEnd: () => { clearLights(strip); btn.classList.remove('on'); playing = false; } });
      };
      btn.onclick = play;
      const t = setTimeout(play, 600); track(() => clearTimeout(t));
      document.querySelectorAll('.rhy').forEach(b => b.onclick = () => {
        if (locked) return;
        if (step.options[+b.dataset.i].join() === step.rhythm.join()) {
          locked = true; b.classList.add('right'); sfx.ok(); ctx.mood(true);
          ctx.right(pick(['Genau, richtig gehört!', 'Funkspruch entschlüsselt!', 'Super Ohren!']), 1300);
        } else {
          b.classList.add('wrong'); sfx.no();
          ctx.wrong('Hör nochmal genau hin: Wie viele Töne sind es – und wie lange klingt jeder?');
          setTimeout(() => { b.classList.remove('wrong'); if (!playing) play(); }, 900);
        }
      });
    }
  };

  // ---------- 5) Energie-Streifen ----------
  function paletteHTML() {
    return ['w', 'h', 'q'].map(k => `<button class="pbtn" data-k="${k}">${noteSVG(k)}<span>${NAME[k]}</span></button>`).join('');
  }
  GAMES.fill = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="tank"><div class="tank-lbl">Energie-Streifen · 4 Schläge</div><div id="fsw">${stripHTML([], 'fs', 'tall')}</div></div>
        <div class="pal">${paletteHTML()}<button class="icon-btn dark undo" id="undo">↶ zurück</button></div>`;
    },
    wire(step, ctx) {
      const pre = (step.pre || []).map(k => ({ k, pre: true }));
      let notes = pre.slice(), locked = false;
      const draw = () => { $('fsw').innerHTML = stripHTML(notes.map(n => ({ k: n.k, c: n.pre ? '#e6e1f5' : '#ffe9a6' })), 'fs', 'tall'); };
      draw();
      document.querySelectorAll('.pbtn').forEach(b => b.onclick = () => {
        if (locked) return;
        const k = b.dataset.k, free = 4 - used(notes);
        if (BEATS[k] > free) {
          sfx.no(); shake($('fs'));
          ctx.wrong(`Passt nicht! Die ${NAME[k]} braucht ${schlag(BEATS[k])}. Im Streifen ${free === 1 ? 'ist nur noch 1 Schlag' : 'sind nur noch ' + free + ' Schläge'} frei.`);
          return;
        }
        notes.push({ k }); sfx.pop(notes.length * 2); draw();
        if (used(notes) < 4) { ctx.say(`Noch ${schlag(4 - used(notes))} frei.`); return; }
        if (notes.length === step.count) {
          locked = true; ctx.mood(true);
          const strip = $('fs');
          playRhythm(notes.map((n, i) => ({ k: n.k, f: HEAR_PITCH[i % 5] })), {
            beat: 0.5, onBeat: i => lightCell(strip, i),
            onNote: i => strip.querySelectorAll('.blk').forEach((x, j) => x.classList.toggle('playing', j === i)),
            onEnd: () => clearLights(strip)
          });
          ctx.right(pick(['Voll! Die Energie fließt.', 'Genau voll – perfekt!', 'Streifen geladen!']), 2000 + 400);
        } else {
          sfx.no(); locked = true;
          ctx.wrong(step.tip || `Der Streifen ist voll, aber mit ${notes.length} ${notes.length === 1 ? 'Note' : 'Noten'}. Ich brauche genau ${step.count}.`);
          setTimeout(() => { notes = pre.slice(); draw(); locked = false; }, 1700);
        }
      });
      $('undo').onclick = () => { if (locked) return; if (notes.length > pre.length) { notes.pop(); draw(); ctx.say(`Noch ${schlag(4 - used(notes))} frei.`); } };
    }
  };

  // ---------- 6) Lied komponieren ----------
  function songRows(song, active) {
    return song.map((bar, i) => `<div class="srow ${i === active ? 'act' : ''}" data-b="${i}"><span class="snum">${i + 1}</span>
      ${stripHTML(bar.map(n => ({ k: n.k, c: CRYSTALS[n.p].t })), 'ss' + i, 'song')}</div>`).join('');
  }
  function playSong(rowsEl, song, opt) {
    const flat = [], map = [];
    song.forEach((bar, bi) => bar.forEach((n, ni) => { flat.push({ k: n.k, f: CRYSTALS[n.p].f }); map.push([bi, ni]); }));
    const beatStarts = []; let b = 0;
    song.forEach((bar, bi) => { for (let k = 0; k < 4; k++) beatStarts.push([bi, k]); });
    const strips = song.map((_, i) => rowsEl.querySelector('#ss' + i));
    return playRhythm(flat, {
      beat: opt && opt.beat || 0.5,
      onBeat: i => { const [bi, k] = beatStarts[i] || [0, 0]; strips.forEach((s, j) => j === bi ? lightCell(s, k) : clearLights(s)); },
      onNote: i => { const [bi, ni] = map[i]; rowsEl.querySelectorAll('.blk.playing').forEach(x => x.classList.remove('playing')); const blk = strips[bi] && strips[bi].querySelectorAll('.blk')[ni]; if (blk) blk.classList.add('playing'); },
      onEnd: () => { strips.forEach(clearLights); opt && opt.onEnd && opt.onEnd(); }
    });
  }
  GAMES.compose = {
    html(step) {
      const bars = step.bars || 4;
      return `<div class="prompt">${esc(step.prompt || 'Komponiere dein Lied!')}</div>
        <div class="songwrap" id="rows"></div>
        <div class="ctools">
          <div class="crys"><span class="swl">Ton</span>${CRYSTALS.map((c, i) => `<button class="cry" data-p="${i}" style="--c:${c.c};height:${64 - i * 6}px" aria-label="Ton ${c.n}"></button>`).join('')}</div>
          <div class="pal">${paletteHTML()}</div>
        </div>
        <div class="cacts"><button class="icon-btn dark" id="undo">↶ zurück</button><button class="icon-btn dark" id="clr">Alles löschen</button>
          <button class="icon-btn dark playb" id="playb">${PLAY} Anhören</button><button class="big small" id="donec" disabled>${step.studio ? 'Speichern' : 'Fertig!'}</button></div>`;
    },
    wire(step, ctx) {
      const bars = step.bars || 4;
      let song = Array.from({ length: bars }, () => []), act = 0, pitch = 2, locked = false, stopPlay = null;
      if (step.studio && ctx.state && Array.isArray(ctx.state.song)) song = JSON.parse(JSON.stringify(ctx.state.song));
      const full = () => song.every(b => used(b) === 4);
      const draw = () => {
        $('rows').innerHTML = songRows(song, act);
        document.querySelectorAll('.srow').forEach(r => r.onclick = () => { act = +r.dataset.b; draw(); });
        document.querySelectorAll('.cry').forEach(c => c.classList.toggle('on', +c.dataset.p === pitch));
        $('donec').disabled = !full();
      };
      const firstFree = () => { const i = song.findIndex(b => used(b) < 4); return i < 0 ? act : i; };
      act = firstFree(); draw();
      document.querySelectorAll('.cry').forEach(c => c.onclick = () => { pitch = +c.dataset.p; tone(CRYSTALS[pitch].f, now(), 0.35); draw(); });
      document.querySelectorAll('.pbtn').forEach(b => b.onclick = () => {
        if (locked) return;
        const k = b.dataset.k;
        if (used(song[act]) === 4) act = firstFree();
        const free = 4 - used(song[act]);
        if (free === 0) { ctx.say('Alle Streifen sind voll! Hör dir dein Lied an.'); return; }
        if (BEATS[k] > free) { sfx.no(); shake($('ss' + act)); ctx.wrong(`Passt nicht mehr in Streifen ${act + 1}: Dort ${free === 1 ? 'ist nur noch 1 Schlag' : 'sind nur noch ' + free + ' Schläge'} frei.`); return; }
        song[act].push({ k, p: pitch });
        tone(CRYSTALS[pitch].f, now(), BEATS[k] * 0.5 * 0.9);
        if (used(song[act]) === 4 && act < bars - 1 && used(song[act + 1]) < 4) act++;
        draw();
        ctx.say(full() ? 'Dein Lied ist fertig! Hör es dir an – oder tippe auf Fertig.' : `Streifen ${act + 1}: noch ${schlag(4 - used(song[act]))} frei.`);
      });
      $('undo').onclick = () => {
        if (locked) return;
        let i = song[act].length ? act : [...song.keys()].reverse().find(j => song[j].length);
        if (i == null || i < 0) return;
        song[i].pop(); act = i; draw();
      };
      $('clr').onclick = () => { if (locked) return; song = song.map(() => []); act = 0; draw(); };
      $('playb').onclick = () => {
        if (!song.some(b => b.length)) { ctx.say('Setz zuerst ein paar Noten in die Streifen.'); return; }
        if (stopPlay) { stopPlay(); stopAll(); }
        ctx.dance(true);
        stopPlay = playSong($('rows'), song, { onEnd: () => ctx.dance(false) });
      };
      $('donec').onclick = () => {
        if (locked || !full()) return;
        locked = true;
        if (ctx.state) { ctx.state.song = song; ctx.save(); }
        ctx.mood(true); ctx.dance(true);
        playSong($('rows'), song, { onEnd: () => ctx.dance(false) });
        if (step.studio) { ctx.right('Gespeichert! Dein Lied klingt super.', 1200); }
        else ctx.right('Wunderschön! Dein Lied ist fertig. Jetzt schicke ich es in den Klangturm …', 16 * 500 + 600);
      };
    }
  };

  // Lied nur anzeigen und abspielen (Finale, Lied-Studio)
  window.SC_MUSIC = {
    showSong(el, song) { el.innerHTML = `<div class="songwrap ro">${songRows(song, -1)}</div>`; },
    playSong(el, song, onEnd) { return playSong(el, song, { onEnd }); },
    stop: cleanup
  };
  window.SC_GAMES = GAMES;

  // ---------- Aussehen ----------
  const css = `
.phead{display:flex;align-items:center;gap:18px;flex-wrap:wrap;justify-content:center}
.hint{display:flex;align-items:center;gap:8px;background:#fff8dc;border:2px solid #f5d77a;color:#6b5200;border-radius:16px;padding:4px 14px 4px 8px;font-size:clamp(16px,2vw,20px);font-weight:600}
.hint .nt{height:40px;width:auto}
.sky{position:relative;width:100%;height:clamp(200px,calc(100vh - 410px),380px);border-radius:22px;overflow:hidden;touch-action:none;
  background:radial-gradient(circle at 12% 22%,#fff8 1px,transparent 2px),radial-gradient(circle at 70% 12%,#fff6 1px,transparent 2px),radial-gradient(circle at 42% 66%,#fff5 1px,transparent 2px),radial-gradient(circle at 86% 74%,#fff7 1px,transparent 2px),radial-gradient(circle at 28% 88%,#fff4 1px,transparent 2px),radial-gradient(ellipse at 50% 0%,#3a3180 0%,#1b1748 70%);
  background-size:160px 140px,190px 170px,150px 150px,210px 180px,170px 160px,100% 100%;box-shadow:inset 0 0 0 3px #e8a80055}
.bub{position:absolute;left:0;top:0;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #ffe07a66,0 0 22px #ffe07a55;display:grid;place-items:center;will-change:transform;transition:background .2s,box-shadow .2s,opacity .35s}
.bub .nt{height:84%;width:auto;pointer-events:none}
.bub.no{background:#ffe3e4;box-shadow:0 0 0 5px var(--bad);animation:bubno .45s}
@keyframes bubno{25%{margin-left:-9px}75%{margin-left:9px}}
.bub.got{background:#e1f7e8;box-shadow:0 0 0 6px var(--ok),0 0 30px #7ef0a0;opacity:0;transition:opacity .38s,transform .38s}
.bub.fade{opacity:0}
.net{display:flex;gap:10px;justify-content:center}
.netslot{width:clamp(52px,7vw,66px);height:clamp(52px,7vw,66px);border-radius:16px;border:3px dashed #d6cff0;background:#faf9ff;display:grid;place-items:center}
.netslot.full{border:3px solid var(--ok);background:#e9f8ee;animation:popin .3s}
.netslot .nt{height:80%;width:auto}
@keyframes popin{0%{transform:scale(.6)}70%{transform:scale(1.12)}100%{transform:scale(1)}}

.bench{display:flex;gap:3vw;align-items:center;justify-content:center;flex-wrap:wrap}
.plate{width:clamp(150px,20vw,200px);height:clamp(170px,24vh,220px);border-radius:26px;background:#f7f5ff;border:3px solid #e2dcf6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition:all .3s}
.plate .nt{height:clamp(120px,17vh,160px);width:auto}
.plate.ok{border-color:var(--ok);background:#ecfaf0;box-shadow:0 0 26px #7ef0a088}
.plate-lbl{font-size:18px;font-weight:600;color:#7a6f9e}
.plate.ok .plate-lbl{color:#1d8a4a}
.switches{display:flex;flex-direction:column;gap:14px;align-items:flex-start}
.sw{display:flex;align-items:center;gap:10px}
.swl{font-weight:700;font-size:18px;color:#7a6f9e;min-width:92px}
.tog{display:flex;align-items:center;gap:8px;background:#f3f0ff;border:3px solid #e2dcf6;border-radius:16px;padding:10px 16px;font-size:clamp(18px,2.3vw,22px);font-weight:600;box-shadow:0 4px 0 #0002}
.tog .ico{height:26px;width:auto}
.tog.on{background:#fff3c4;border-color:#e8a800;box-shadow:0 4px 0 #b86e0055}
.okb{align-self:flex-end;margin-top:4px}
.msw{min-height:0}
.msw-in{display:flex;align-items:center;gap:14px;font-size:20px;font-weight:600;color:#1d8a4a;animation:popin .3s}
.strip{position:relative;width:100%;height:var(--sh,84px)}
.strip.mini{--sh:46px;width:220px}
.strip.tall{--sh:96px}
.strip.lights{--sh:52px;width:clamp(240px,32vw,340px)}
.strip.song{--sh:48px}
.cells{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;height:100%}
.cell{border:3px solid #d6cff0;border-radius:12px;background:#faf9ff;transition:background .12s,border-color .12s,box-shadow .12s}
.cell.lit{background:#ffe07a;border-color:#e8a800;box-shadow:0 0 18px #ffd24d}
.blocks{position:absolute;inset:0;pointer-events:none}
.blk{position:absolute;top:9%;bottom:9%}
.blk>div{height:100%;border-radius:10px;background:#d9d4ec;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 -3px 0 #0001;transition:transform .15s,box-shadow .15s;animation:popin .25s}
.blk .nt{height:86%;width:auto}
.blk.playing>div{transform:scale(1.06);box-shadow:0 0 0 3px #e8a800,0 0 18px #ffd24d}

.mem{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(10px,1.6vw,18px)}
.mcard{width:clamp(118px,15vw,158px);height:clamp(104px,15vh,140px);perspective:700px;background:none;padding:0}
.mi{position:relative;width:100%;height:100%;transition:transform .45s;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.mcard.flip .mi{transform:rotateY(180deg)}
.mback,.mfront{position:absolute;inset:0;border-radius:18px;backface-visibility:hidden;-webkit-backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 5px 0 #0003}
.mback{background:linear-gradient(#ffd24d,#f5a50b);border:3px solid #fff8}
.mback img{width:62%;height:62%;object-fit:contain;opacity:.95}
.mfront{background:#fff;border:3px solid #e2dcf6;transform:rotateY(180deg)}
.mfront .nt.lg{height:78%;width:auto}
.mcard.match .mfront{border-color:var(--ok);background:#ecfaf0}
.mtxt{font-size:clamp(19px,2.4vw,25px);font-weight:700;text-align:center;line-height:1.1}
.mbeats{display:flex;gap:4px}.mbeats i{width:18px;height:18px;border-radius:5px;border:2px solid #b9b0dd;background:#fff}.mbeats i.on{background:#9a90c4;border-color:#7a6f9e}

.radio{display:flex;align-items:center;gap:22px;background:#f7f5ff;border-radius:24px;padding:12px 22px;border:3px solid #e2dcf6}
.radio .speakbig{background:linear-gradient(135deg,#e8a800,#f5c842);box-shadow:0 6px 0 #a87400}
.radio .speakbig.on{animation:pulse .62s infinite}
@keyframes pulse{50%{transform:scale(1.07)}}
.radio-strip{display:flex;flex-direction:column;gap:6px;align-items:center}
.radio-lbl{font-size:15px;color:#7a6f9e;font-weight:600}
.rhy-opts{display:flex;gap:2vw;flex-wrap:wrap;justify-content:center}
.opt.rhy{min-width:clamp(150px,19vw,220px);height:clamp(96px,14vh,124px);background:#fff;border:3px solid #ece6fb}
.rrow{display:flex;gap:6px;align-items:flex-end;height:100%}
.rrow .nt{height:82%;width:auto}

.tank{width:min(560px,100%);background:#f7f5ff;border-radius:24px;padding:12px 16px 16px;border:3px solid #e2dcf6}
.tank-lbl{font-size:15px;font-weight:700;color:#7a6f9e;margin-bottom:8px}
.pal{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center}
.pbtn{display:flex;flex-direction:column;align-items:center;gap:2px;background:#fff;border:3px solid #ece6fb;border-radius:20px;width:clamp(96px,12vw,124px);padding:8px 6px 6px;font-size:16px;font-weight:600;box-shadow:0 5px 0 #0002}
.pbtn .nt{height:clamp(52px,8vh,70px);width:auto}
.pbtn:active{transform:translateY(4px);box-shadow:0 1px 0 #0002}
.undo{align-self:center}

.songwrap{display:flex;flex-direction:column;gap:5px;width:min(620px,100%)}
.srow{display:flex;align-items:center;gap:10px;border-radius:16px;padding:3px 8px 3px 4px;border:3px solid transparent;cursor:pointer}
.srow.act{border-color:#e8a800;background:#fff8dc}
.songwrap.ro .srow{cursor:default}
.snum{width:30px;height:30px;border-radius:50%;background:#e8a800;color:#fff;font-weight:700;display:grid;place-items:center;flex-shrink:0}
.ctools{display:flex;gap:3vw;align-items:center;justify-content:center;flex-wrap:wrap}
.ctools .pbtn{width:clamp(88px,10vw,108px);padding:4px 6px}
.ctools .pbtn .nt{height:clamp(40px,6vh,54px)}
.cacts .big.small{font-size:22px;padding:10px 28px}
.crys{display:flex;align-items:flex-end;gap:7px}
.cry{width:30px;border-radius:10px;background:var(--c);box-shadow:0 4px 0 #0003,inset 0 0 0 3px #fff6;transition:transform .15s}
.cry.on{outline:4px solid #2b2140;outline-offset:2px;transform:translateY(-4px)}
.cacts{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center}
.playb{display:flex;align-items:center;gap:6px}
#donec:disabled{filter:grayscale(1);opacity:.45}
.crewpic.dance{animation:dance .5s ease-in-out infinite}
@keyframes dance{25%{transform:rotate(-7deg) translateY(-6px)}75%{transform:rotate(7deg) translateY(-6px)}}

.rocketpanel.planet .rk-ghost{filter:grayscale(1) brightness(.9);opacity:.35}
.rocketpanel.planet.launch .rk{animation:planetwake 2.4s ease-in-out forwards}
@keyframes planetwake{0%{transform:scale(.9);filter:drop-shadow(0 0 0 #ffd24d)}60%{transform:scale(1.12);filter:drop-shadow(0 0 40px #ffd24d)}100%{transform:scale(1.05);filter:drop-shadow(0 0 28px #ffd24d)}}
.finale-mu{justify-content:center}
.fin{display:flex;gap:3vw;align-items:center;justify-content:center;flex-wrap:wrap;width:min(1100px,100%)}
.fin #songview{flex:1 1 460px;max-width:620px}
.fin .songwrap{background:#fff;border-radius:24px;padding:16px;box-shadow:0 8px 0 #0004;width:auto}
.planet .lockb{background:#5d5880}
.mission.game .task{gap:1.8vh;padding:2vh 2.2vw}
.mission.game .stage{display:none}
.mission.game .prompt{font-size:clamp(22px,3vw,32px)}
.mission.game .bubble{font-size:clamp(18px,2.1vw,23px);margin-bottom:14px;padding:8px 18px 10px}
.mission.game .mright{gap:1vh}
.story{justify-content:center}
.storybox{display:flex;gap:3vw;align-items:center;justify-content:center;width:min(1100px,100%)}
.storyr{flex:1;display:flex;flex-direction:column;align-items:center;gap:2.4vh;min-width:0}
.storyr .guide{width:100%}
.chap{background:#e8a800;color:#fff;font-weight:700;font-size:clamp(20px,2.8vw,30px);padding:8px 26px;border-radius:999px;box-shadow:0 5px 0 #a87400;letter-spacing:.5px}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
