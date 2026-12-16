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

  // =====================================================================
  // Weitere Spiel-Bausteine (Mathe: Längen · Englisch: School Things)
  // =====================================================================
  const say = (w) => { try { if (window.SC_SPEAK) window.SC_SPEAK(w); } catch (e) { } };
  const IMGP = w => `img/en-${w.replace(/ /g, '-')}.png`;
  const SPK = '<svg viewBox="0 0 24 24" width="24" height="24"><path fill="currentColor" d="M3 9.5v5c0 .6.4 1 1 1h3.2l4.1 3.6c.6.5 1.7.1 1.7-.8V5.7c0-.9-1.1-1.3-1.7-.8L7.2 8.5H4c-.6 0-1 .4-1 1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5c1 .9 1.6 2.1 1.6 3.5s-.6 2.6-1.6 3.5M18.6 5.8c1.7 1.6 2.7 3.8 2.7 6.2s-1 4.6-2.7 6.2"/></svg>';
  const COL = { red: '#E53935', blue: '#1E88E5', yellow: '#FDD835', green: '#43A047', orange: '#FB8C00', pink: '#F06292', purple: '#8E24AA', brown: '#8D6E63' };
  const cmTxt = v => v >= 100 ? `${v} cm = ${Math.floor(v / 100)},${String(v % 100).padStart(2, '0')} m` : `${v} cm`;
  const pause = (ms, fn) => { const t = setTimeout(fn, ms); track(() => clearTimeout(t)); return t; };
  function setSolve(fn) { window.__solve = fn; }

  // ---- fallende Dinge (für catchx und catchword) ----
  function rain(sky, cfg) {
    let items = [], last = performance.now(), spawnT = 0.15, raf = 0, stopped = false;
    function spawn() {
      const it = cfg.pick(); if (!it) return;
      const W = sky.clientWidth, w = cfg.w, h = cfg.h;
      let x = 0;
      for (let k = 0; k < 8; k++) { x = 6 + Math.random() * Math.max(10, W - w - 12); if (!items.some(i => !i.gone && i.y < h * 1.5 && Math.abs(i.x - x) < w * 1.05)) break; }
      const el = document.createElement('button');
      el.className = 'bub2 ' + (cfg.cls || ''); el.style.width = w + 'px'; el.style.height = h + 'px'; el.innerHTML = it.html;
      Object.assign(it, { el, x, y: -h, vy: (cfg.v || 32) + Math.random() * 22, ph: Math.random() * 6.3, amp: 4 + Math.random() * 7 });
      el.addEventListener('pointerdown', e => { e.preventDefault(); if (!it.gone && !stopped) cfg.tap(it); });
      sky.appendChild(el); items.push(it);
    }
    function frame(t) {
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!stopped) { spawnT -= dt; if (spawnT <= 0 && items.filter(i => !i.gone).length < (cfg.max || 5)) { spawn(); spawnT = 0.9 + Math.random() * 0.6; } }
      const H = sky.clientHeight;
      items.forEach(it => {
        if (it.gone) return;
        if (!stopped) { it.y += it.vy * dt; it.ph += dt * 1.5; }
        it.el.style.transform = `translate(${it.x + Math.sin(it.ph) * it.amp}px,${it.y}px)`;
        if (it.y > H + 4) { it.gone = true; it.el.remove(); }
      });
      items = items.filter(i => !i.gone || i.el.isConnected);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame); track(() => cancelAnimationFrame(raf));
    return {
      live: () => items.filter(i => !i.gone),
      take(it) { it.gone = true; it.el.classList.add('got'); setTimeout(() => it.el.remove(), 380); },
      shake(it) { it.el.classList.remove('no'); void it.el.offsetWidth; it.el.classList.add('no'); },
      stop() { stopped = true; items.forEach(i => { if (!i.gone) i.el.classList.add('fade'); }); }
    };
  }

  // ---------- catchx: Längen fangen (Text-Bubbles) ----------
  GAMES.catchx = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt)}</div>${step.hint ? `<div class="hint"><span>${esc(step.hint)}</span></div>` : ''}</div>
        <div class="sky" id="sky"></div><div class="net" id="net">${'<div class="netslot wide"></div>'.repeat(step.need || 5)}</div>`;
    },
    wire(step, ctx) {
      const sky = $('sky'), slots = [...document.querySelectorAll('#net .netslot')], need = step.need || 5;
      const okI = step.items.filter(i => i.ok), noI = step.items.filter(i => !i.ok);
      let got = 0, done = false;
      const r = rain(sky, {
        w: sky.clientWidth < 600 ? 108 : 124, h: 62, cls: 'txt',
        pick() {
          const liveOk = r ? r.live().filter(i => i.ok).length : 0;
          const src = (liveOk === 0 ? Math.random() < 0.7 : Math.random() < 0.42) ? okI : noI;
          const x = pick(src); return { ok: !!x.ok, t: x.t, tip: x.tip, html: `<b>${esc(x.t)}</b>` };
        },
        tap(it) {
          if (done) return;
          if (it.ok) {
            r.take(it); sfx.pop(got * 2); slots[got].innerHTML = `<b>${esc(it.t)}</b>`; slots[got].classList.add('full'); got++;
            if (got >= need) { done = true; r.stop(); sfx.ok(); ctx.mood(true); ctx.right(step.done || 'Super, alle Teile eingesammelt!', 1500); }
            else ctx.say(got === need - 1 ? 'Nur noch eins!' : pick(['Passt!', 'Genau das brauche ich!', 'Piep! Richtig!', 'Klasse!']));
          } else { r.shake(it); sfx.no(); ctx.wrong(it.tip || step.tip || 'Das passt nicht. Rechne in cm um!'); }
        }
      });
      setSolve(async () => {
        while (!done) { const it = r.live().find(i => i.ok); if (it) it.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(s => setTimeout(s, 120)); }
      });
    }
  };

  // ---------- Zahlenfelder + Tastatur (für gauge) ----------
  function padHTML(spec) {
    let k = 0;
    const f = esc(spec).replace(/\[\]/g, () => `<button class="nf" data-f="${k++}"></button>`);
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'];
    return `<div class="nfrow">${f}</div><div class="npad">${keys.map(x => `<button class="nk" data-k="${x}">${x}</button>`).join('')}<button class="nk ok" data-k="ok">Fertig</button></div>`;
  }
  function wirePad(onCheck) {
    const fs = [...document.querySelectorAll('.nf')]; let cur = 0;
    const mark = () => fs.forEach((f, i) => f.classList.toggle('cur', i === cur));
    fs.forEach((f, i) => f.onclick = () => { cur = i; mark(); }); mark();
    document.querySelectorAll('.nk').forEach(b => b.onclick = () => {
      const k = b.dataset.k, f = fs[cur];
      if (k === 'ok') { onCheck(fs.map(x => x.textContent)); return; }
      if (k === '⌫') f.textContent = f.textContent.slice(0, -1);
      else if (f.textContent.length < 6) f.textContent += k;
      sfx.tock();
    });
    return { set(vals) { vals.forEach((v, i) => fs[i].textContent = v); }, clear() { fs.forEach(f => f.textContent = ''); cur = 0; mark(); }, fields: fs };
  }
  const num = s => parseFloat(String(s).replace(',', '.'));

  // ---------- gauge: Bauteil am Lineal messen (beginnt nicht immer bei 0) ----------
  function gaugeSVG(start, end, L) {
    const u = 5, W = L * 10 * u + 40, x0 = 20;
    let s = `<svg class="gauge" viewBox="0 0 ${W} 104" preserveAspectRatio="xMidYMid meet">`;
    const xa = x0 + start * u, xb = x0 + end * u;
    s += `<line x1="${xa}" y1="16" x2="${xa}" y2="58" stroke="#E53935" stroke-width="1.2" stroke-dasharray="3 3"/><line x1="${xb}" y1="16" x2="${xb}" y2="58" stroke="#E53935" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    s += `<rect x="${xa}" y="14" width="${xb - xa}" height="22" rx="3" fill="#9FB3C8" stroke="#3F5468" stroke-width="2"/>`;
    s += `<rect x="${xa + 3}" y="17" width="${xb - xa - 6}" height="6" rx="2" fill="#C9D6E3"/>`;
    for (let x = xa + 12; x < xb - 6; x += 26) s += `<circle cx="${x}" cy="29" r="2.4" fill="#3F5468"/>`;
    s += `<rect x="${x0 - 12}" y="58" width="${L * 10 * u + 24}" height="44" rx="5" fill="#FFF3C4" stroke="#B8860B" stroke-width="1.6"/>`;
    for (let m = 0; m <= L * 10; m++) {
      const x = x0 + m * u, h = m % 10 === 0 ? 17 : (m % 5 === 0 ? 11 : 7);
      s += `<line x1="${x}" y1="58" x2="${x}" y2="${58 + h}" stroke="#333" stroke-width="${m % 10 === 0 ? 1.4 : 0.8}"/>`;
      if (m % 10 === 0) s += `<text x="${x}" y="93" font-size="13" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" fill="#333">${m / 10}</text>`;
    }
    s += `<text x="${x0 + L * 10 * u - 2}" y="101" font-size="9" text-anchor="end" fill="#666" font-family="sans-serif">cm</text></svg>`;
    return s;
  }
  GAMES.gauge = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt || 'Wie lang ist das Bauteil?')}</div>${gaugeSVG(step.start, step.end, step.L || 12)}
        <div class="gwrap">${padHTML(step.task || '[] cm [] mm')}</div>`;
    },
    wire(step, ctx) {
      const len = step.end - step.start, spec = step.task || '[] cm [] mm';
      const ans = (spec.match(/\[\]/g).length === 2) ? [Math.floor(len / 10), len % 10] : [len];
      let locked = false;
      const pad = wirePad(vals => {
        if (locked) return;
        if (vals.some(v => v === '')) { ctx.say('Füll erst alle Felder aus.'); return; }
        const v = vals.map(num);
        if (v.every((x, i) => x === ans[i])) {
          locked = true; sfx.ok(); ctx.mood(true);
          document.querySelector('.gauge').classList.add('ok');
          ctx.right(step.done || `Genau! Das Teil ist ${ans.length === 2 ? `${ans[0]} cm ${ans[1]} mm` : `${ans[0]} mm`} lang.`, 1400);
        } else {
          sfx.no();
          const endR = ans.length === 2 ? [Math.floor(step.end / 10), step.end % 10] : [step.end];
          if (step.start > 0 && v.every((x, i) => x === endR[i])) ctx.wrong(`Fast! Das Teil fängt nicht bei 0 an, sondern bei ${step.start % 10 ? `${Math.floor(step.start / 10)} cm ${step.start % 10} mm` : `${step.start / 10} cm`}. Zieh das ab!`);
          else ctx.wrong(step.tip || 'Schau genau: Wo fängt das Teil an, wo hört es auf? Zähle die kleinen Striche.');
        }
      });
      setSolve(async () => { pad.set(ans.map(String)); document.querySelector('.nk.ok').click(); });
    }
  };

  // ---------- bins: in Kisten sortieren ----------
  GAMES.bins = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="bincur"><div class="bcard" id="bcard"></div><span class="bcnt" id="bcnt"></span></div>
        <div class="bins">${step.bins.map((b, i) => `<button class="bin" data-b="${i}"><b>${esc(b)}</b><div class="bstack"></div></button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      const items = shuffle(step.items); let k = 0, locked = false;
      const show = () => { $('bcard').textContent = items[k].t; $('bcard').classList.remove('pop'); void $('bcard').offsetWidth; $('bcard').classList.add('pop'); $('bcnt').textContent = `${k + 1} / ${items.length}`; };
      show();
      document.querySelectorAll('.bin').forEach(b => b.onclick = () => {
        if (locked) return;
        const it = items[k];
        if (+b.dataset.b === it.b) {
          sfx.pop(k); const s = document.createElement('span'); s.textContent = it.t; b.querySelector('.bstack').appendChild(s);
          k++;
          if (k >= items.length) { locked = true; $('bcard').textContent = '✓'; sfx.ok(); ctx.mood(true); ctx.right(step.done || 'Alles einsortiert! Das Lager ist aufgeräumt.', 1300); }
          else { ctx.say(pick(['Richtig einsortiert!', 'Passt!', 'Piep! Gut gemacht.'])); show(); }
        } else { sfx.no(); shake(b); ctx.wrong(it.tip || 'Rechne zuerst in cm um, dann vergleiche.'); }
      });
      setSolve(async () => { while (!locked) { document.querySelector(`.bin[data-b="${items[k].b}"]`).click(); await new Promise(s => setTimeout(s, 60)); } });
    }
  };

  // ---------- pairs: zwei Teile = genau Ziel ----------
  const PAIRC = ['#FFE082', '#B3E5FC', '#C8E6C9', '#F8BBD0', '#D1C4E9'];
  GAMES.pairs = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt)}</div><div class="hint"><span>Ziel: genau ${esc(step.targetT)}</span></div></div>
        <div class="pgrid">${shuffle(step.cards.map((c, i) => ({ c, i }))).map(x => `<button class="pcard" data-i="${x.i}">${esc(x.c.t)}</button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      let sel = null, found = 0, locked = false; const need = step.need || Math.floor(step.cards.length / 2);
      const cards = [...document.querySelectorAll('.pcard')];
      cards.forEach(b => b.onclick = () => {
        if (locked || b.classList.contains('done')) return;
        if (!sel) { sel = b; b.classList.add('sel'); sfx.tock(); return; }
        if (sel === b) { b.classList.remove('sel'); sel = null; return; }
        const a = step.cards[+sel.dataset.i], c = step.cards[+b.dataset.i], sum = a.v + c.v;
        if (sum === step.target) {
          const col = PAIRC[found % PAIRC.length];
          [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); x.style.background = col; });
          sel = null; found++; sfx.ok();
          if (found >= need) { locked = true; ctx.mood(true); ctx.right(step.done || 'Alle Paare gefunden!', 1300); }
          else ctx.say(`${a.t} + ${c.t} = ${step.targetT}. Super!`);
        } else {
          sfx.no(); shake(sel); shake(b); sel.classList.remove('sel'); sel = null;
          ctx.wrong(`${a.t} + ${c.t} sind ${sum} cm – das ist nicht genau ${step.targetT}.`);
        }
      });
      setSolve(async () => {
        const left = () => cards.filter(x => !x.classList.contains('done'));
        while (!locked) {
          const L = left(); let done = false;
          for (const x of L) for (const y of L) if (x !== y && !done && step.cards[+x.dataset.i].v + step.cards[+y.dataset.i].v === step.target) { x.click(); y.click(); done = true; }
          if (!done) break; await new Promise(s => setTimeout(s, 60));
        }
      });
    }
  };

  // ---------- detective: falsche Zeilen finden ----------
  GAMES.detective = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="drows">${step.rows.map((r, i) => `<button class="drow" data-i="${i}"><span class="dt">${esc(r.t)}</span><span class="dst">falsch!</span><span class="dfix"></span></button>`).join('')}</div>
        <button class="big small" id="dchk">Prüfen</button>`;
    },
    wire(step, ctx) {
      const rows = [...document.querySelectorAll('.drow')]; let locked = false;
      rows.forEach(b => b.onclick = () => { if (locked) return; b.classList.toggle('x'); sfx.tock(); });
      $('dchk').onclick = () => {
        if (locked) return;
        const falseMarked = rows.find(b => b.classList.contains('x') && step.rows[+b.dataset.i].ok);
        const missed = rows.filter(b => !b.classList.contains('x') && !step.rows[+b.dataset.i].ok).length;
        if (falseMarked) { sfx.no(); shake(falseMarked); ctx.wrong(`„${step.rows[+falseMarked.dataset.i].t}“ stimmt aber! Rechne nochmal nach.`); return; }
        if (missed) { sfx.no(); ctx.wrong(missed === 1 ? 'Da ist noch 1 Fehler versteckt!' : `Da sind noch ${missed} Fehler versteckt!`); return; }
        locked = true; sfx.ok(); ctx.mood(true);
        rows.forEach(b => { const r = step.rows[+b.dataset.i]; if (!r.ok) b.querySelector('.dfix').textContent = '→ ' + r.fix; else b.classList.add('okrow'); });
        ctx.right(step.done || 'Alle Fehler gefunden! Der Bauplan stimmt wieder.', 2200);
      };
      setSolve(async () => { rows.forEach(b => { if (!step.rows[+b.dataset.i].ok) b.click(); }); $('dchk').click(); });
    }
  };

  // ---------- assemble: Stange genau lang bauen ----------
  GAMES.assemble = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt)}</div><div class="hint"><span>Ziel: ${esc(step.targetT)}${step.count ? ` · genau ${step.count} Stücke` : ''}</span></div></div>
        <div class="track"><div class="tbar" id="tbar"></div><div class="tgoal" id="tgoal"><span>${esc(step.targetT)}</span></div></div>
        <div class="tsum" id="tsum">zusammen: 0 cm</div>
        <div class="pieces">${step.pieces.map((p, i) => `<button class="piece" data-i="${i}">${esc(p.t)}</button>`).join('')}</div>
        <button class="icon-btn dark" id="treset">↺ neu</button>`;
    },
    wire(step, ctx) {
      const max = step.target * 1.25; let used = [], locked = false;
      $('tgoal').style.left = (step.target / max * 100) + '%';
      const cols = ['#90CAF9', '#FFCC80', '#A5D6A7', '#F48FB1', '#CE93D8', '#FFF59D'];
      const sum = () => used.reduce((a, i) => a + step.pieces[i].v, 0);
      const draw = () => {
        $('tbar').innerHTML = used.map((i, k) => `<div class="seg" style="width:${Math.min(100, step.pieces[i].v / max * 100)}%;background:${cols[k % cols.length]}">${esc(step.pieces[i].t)}</div>`).join('');
        document.querySelectorAll('.piece').forEach(b => b.classList.toggle('used', used.includes(+b.dataset.i)));
        const s = sum(); $('tsum').textContent = 'zusammen: ' + cmTxt(s);
      };
      const evaluate = () => {
        const s = sum(), n = used.length;
        if (s === step.target && (!step.count || n === step.count)) {
          locked = true; sfx.ok(); ctx.mood(true); $('tbar').classList.add('ok');
          ctx.right(step.done || `Genau ${step.targetT}! Die Stange passt.`, 1500); return;
        }
        if (s > step.target) { sfx.no(); ctx.wrong(`Zu lang! ${s} cm sind ${s - step.target} cm zu viel. Tipp auf ein Stück, um es wieder wegzunehmen.`); return; }
        if (s === step.target) { sfx.no(); ctx.wrong(`Die Länge stimmt – aber nimm genau ${step.count} Stücke!`); return; }
        if (step.count && n >= step.count) { sfx.no(); ctx.wrong(`Das sind ${n} Stücke, aber es fehlen noch ${step.target - s} cm. Tausch ein Stück aus!`); return; }
        ctx.say(`Noch ${step.target - s} cm bis zum Ziel.`);
      };
      document.querySelectorAll('.piece').forEach(b => b.onclick = () => {
        if (locked) return; const i = +b.dataset.i;
        if (used.includes(i)) used = used.filter(x => x !== i); else used.push(i);
        sfx.tock(); draw(); if (used.length) evaluate();
      });
      $('treset').onclick = () => { if (locked) return; used = []; draw(); ctx.say('Neu anfangen!'); };
      draw();
      setSolve(async () => {
        const P = step.pieces, n = P.length;
        for (let m = 1; m < (1 << n); m++) {
          const idx = [...Array(n).keys()].filter(i => m & (1 << i));
          if (step.count && idx.length !== step.count) continue;
          if (idx.reduce((a, i) => a + P[i].v, 0) === step.target) { used = []; draw(); for (const i of idx) document.querySelector(`.piece[data-i="${i}"]`).click(); return; }
        }
      });
    }
  };

  // ---------- route: kürzesten Weg finden ----------
  GAMES.route = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt)}</div>
        <div class="routes">${shuffle(step.routes.map((r, i) => ({ r, i }))).map(x => `<button class="route" data-i="${x.i}"><b class="rn">Weg ${esc(x.r.name)}</b>
          <div class="rpath"><span class="st">${esc(step.from)}</span>${x.r.segs.map((s, k) => `<span class="sg">${esc(s)}</span><span class="st">${esc(x.r.stops[k] || step.to)}</span>`).join('')}</div></button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      let locked = false;
      document.querySelectorAll('.route').forEach(b => b.onclick = () => {
        if (locked) return; const r = step.routes[+b.dataset.i];
        if (+b.dataset.i === step.answer) { locked = true; b.classList.add('right'); sfx.ok(); ctx.mood(true); ctx.right(step.done || `Richtig! Weg ${r.name} ist am kürzesten: ${r.total}.`, 1800); }
        else { b.classList.add('wrong'); sfx.no(); ctx.wrong(`Weg ${r.name} ist ${r.total} lang. Gibt es einen kürzeren? Rechne alles in m um!`); setTimeout(() => b.classList.remove('wrong'), 900); }
      });
      setSolve(async () => document.querySelector(`.route[data-i="${step.answer}"]`).click());
    }
  };

  // =================== Englisch ===================
  const pic = (w, cls) => `<img class="${cls || 'ei'}" src="${IMGP(w)}" alt="" draggable="false">`;

  // ---------- catchword: hören und fangen ----------
  GAMES.catchword = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt || 'Listen and catch!')}</div><button class="icon-btn dark lsn" id="lsn">${SPK} Listen</button></div>
        <div class="sky" id="sky"></div><div class="net" id="net">${step.targets.map(() => '<div class="netslot"></div>').join('')}</div>`;
    },
    wire(step, ctx) {
      const sky = $('sky'), slots = [...document.querySelectorAll('#net .netslot')], T = step.targets, pool = step.pool;
      let cur = 0, done = false;
      const sayCur = () => say(T[cur]);
      $('lsn').onclick = sayCur; pause(500, sayCur);
      const r = rain(sky, {
        w: sky.clientWidth < 600 ? 80 : 92, h: sky.clientWidth < 600 ? 80 : 92, cls: 'pic',
        pick() {
          const liveT = r ? r.live().filter(i => i.w === T[cur]).length : 0;
          const w = (liveT === 0 ? Math.random() < 0.6 : Math.random() < 0.3) ? T[cur] : pick(pool.filter(x => x !== T[cur]));
          return { w, html: pic(w) };
        },
        tap(it) {
          if (done) return;
          if (it.w === T[cur]) {
            r.take(it); sfx.pop(cur * 3); slots[cur].innerHTML = pic(it.w); slots[cur].classList.add('full'); cur++;
            if (cur >= T.length) { done = true; r.stop(); sfx.ok(); ctx.mood(true); ctx.right(step.done || 'Great! You caught them all!', 1500); }
            else { ctx.say(pick(['Yes!', 'Great!', 'Super!']) + ' Next one – listen!'); pause(700, sayCur); }
          } else { r.shake(it); sfx.no(); say(it.w); ctx.wrong(`Oops! That's the ${it.w}. Listen again!`); pause(1300, sayCur); }
        }
      });
      setSolve(async () => {
        while (!done) { const it = r.live().find(i => i.w === T[cur]); if (it) it.el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); await new Promise(s => setTimeout(s, 120)); }
      });
    }
  };

  // ---------- missing: Was fehlt? ----------
  GAMES.missing = {
    html(step) {
      return `<div class="prompt" id="mprompt">Look carefully!</div>
        <div class="mgrid" id="mgrid">${step.items.map(w => `<div class="mi2" data-w="${w}">${pic(w)}</div>`).join('')}</div>
        <div class="mbot" id="mbot"><button class="big small" id="mready">I'm ready!</button></div>`;
    },
    wire(step, ctx) {
      let locked = false;
      const opts = shuffle([step.missing, ...shuffle(step.extra).slice(0, 3)]);
      const go = () => {
        $('mready').disabled = true; $('mprompt').textContent = 'Close your eyes …';
        $('mgrid').classList.add('cover'); $('mgrid').innerHTML = `<img class="robo" src="img/figur-roboter.png" alt="">`;
        pause(1600, () => {
          const rest = shuffle(step.items.filter(w => w !== step.missing));
          $('mgrid').classList.remove('cover');
          $('mgrid').innerHTML = rest.map(w => `<div class="mi2">${pic(w)}</div>`).join('') + '<div class="mi2 gone">?</div>';
          $('mprompt').textContent = "What's missing?";
          $('mbot').innerHTML = `<div class="mopts">${opts.map(w => `<button class="opt mopt" data-w="${w}">${pic(w)}</button>`).join('')}</div>`;
          document.querySelectorAll('.mopt').forEach(b => b.onclick = () => {
            if (locked) return;
            if (b.dataset.w === step.missing) { locked = true; b.classList.add('right'); sfx.ok(); say(step.missing); ctx.mood(true); ctx.right(`Yes! The ${step.missing}!`, 1600); }
            else { b.classList.add('wrong'); sfx.no(); say(b.dataset.w); ctx.wrong(`No – the ${b.dataset.w} was not there. Try again!`); setTimeout(() => b.classList.remove('wrong'), 900); }
          });
        });
      };
      $('mready').onclick = go;
      setSolve(async () => { go(); await new Promise(s => setTimeout(s, 1900)); document.querySelector(`.mopt[data-w="${step.missing}"]`).click(); });
    }
  };

  // ---------- paint: Read and colour ----------
  GAMES.paint = {
    html(step) {
      return `<div class="sent"><button class="spk2" id="sspk">${SPK}</button><span id="stxt"></span><span class="scnt" id="scnt"></span></div>
        <div class="pitems">${step.items.map(w => `<button class="pitem" data-w="${w}"><span class="blob"></span>${pic(w)}</button>`).join('')}</div>
        <div class="pots">${Object.keys(COL).map(c => `<button class="pot" data-c="${c}" style="--c:${COL[c]}" aria-label="${c}"></button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      let k = 0, colr = null, locked = false;
      const S = step.sentences;
      const show = () => { $('stxt').textContent = S[k].s; $('scnt').textContent = `${k + 1} / ${S.length}`; };
      show(); $('sspk').onclick = () => say(S[k].s);
      document.querySelectorAll('.pot').forEach(p => p.onclick = () => { if (locked) return; colr = p.dataset.c; document.querySelectorAll('.pot').forEach(x => x.classList.toggle('on', x === p)); sfx.tock(); });
      document.querySelectorAll('.pitem').forEach(b => b.onclick = () => {
        if (locked) return;
        if (!colr) { ctx.say('First tap a colour!'); return; }
        const cur = S[k];
        if (b.dataset.w === cur.w && colr === cur.c) {
          b.querySelector('.blob').style.background = COL[colr]; b.classList.add('done'); sfx.ok(); k++;
          if (k >= S.length) { locked = true; ctx.mood(true); ctx.right('Wow, so colourful! Well done!', 1400); }
          else { ctx.say(pick(['Yes!', 'Great!', 'Super!'])); show(); }
        } else {
          sfx.no(); shake(b);
          ctx.wrong(b.dataset.w !== cur.w ? 'Read again: which thing?' : 'Read again: which colour?');
        }
      });
      setSolve(async () => { while (!locked) { const c = S[k]; document.querySelector(`.pot[data-c="${c.c}"]`).click(); document.querySelector(`.pitem[data-w="${c.w}"]`).click(); await new Promise(s => setTimeout(s, 60)); } });
    }
  };

  // ---------- sentence: Sätze bauen ----------
  GAMES.sentence = {
    html(step) {
      const words = ['This', 'is', 'my', step.w + '.', "It's", step.c + '.'];
      const tiles = shuffle([...words, ...(step.extra || [])]);
      return `<div class="prompt">${esc(step.prompt || 'Make the sentences.')}</div>
        <div class="swrap"><div class="spic"><span class="blob" style="background:${COL[step.c]}"></span>${pic(step.w)}</div>
          <div class="slines"><div class="sline">${words.slice(0, 4).map(() => '<span class="sslot"></span>').join('')}</div><div class="sline">${words.slice(4).map(() => '<span class="sslot"></span>').join('')}</div></div></div>
        <div class="stiles">${tiles.map(t => `<button class="stile">${esc(t)}</button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      const words = ['This', 'is', 'my', step.w + '.', "It's", step.c + '.'], slots = [...document.querySelectorAll('.sslot')];
      let pos = 0, locked = false;
      document.querySelectorAll('.stile').forEach(b => b.onclick = () => {
        if (locked || b.classList.contains('used')) return;
        if (b.textContent === words[pos]) {
          b.classList.add('used'); slots[pos].textContent = b.textContent; slots[pos].classList.add('ok'); pos++; sfx.tock();
          if (pos === 4) say(`This is my ${step.w}.`);
          if (pos === words.length) { locked = true; sfx.ok(); ctx.mood(true); pause(1200, () => say(`It's ${step.c}.`)); ctx.right('Great sentences!', 2600); }
        } else {
          sfx.no(); shake(b);
          ctx.wrong(pos === 0 ? 'Start with: This …' : pos === 4 ? "Now the colour sentence: It's …" : 'Look at the picture. Which word comes next?');
        }
      });
      setSolve(async () => { for (const w of words) { const b = [...document.querySelectorAll('.stile')].find(x => x.textContent === w && !x.classList.contains('used')); b.click(); } });
    }
  };

  // ---------- hearpick: Satz hören, Bild finden ----------
  GAMES.hearpick = {
    html(step) {
      return `<div class="phead"><div class="prompt">${esc(step.prompt || 'Listen. Which one is it?')}</div><button class="speakbig" id="hspk">${SPK}</button></div>
        <div class="hopts">${shuffle(step.options.map((o, i) => ({ o, i }))).map(x => `<button class="opt hopt" data-i="${x.i}"><span class="blob" style="background:${COL[x.o.c]}"></span>${pic(x.o.w)}</button>`).join('')}</div>`;
    },
    wire(step, ctx) {
      const a = step.options[0], text = `This is my ${a.w}. It's ${a.c}.`; let locked = false;
      $('hspk').onclick = () => say(text); pause(500, () => say(text));
      document.querySelectorAll('.hopt').forEach(b => b.onclick = () => {
        if (locked) return;
        if (+b.dataset.i === 0) { locked = true; b.classList.add('right'); sfx.ok(); ctx.mood(true); ctx.right(`Yes! ${text}`, 1700); }
        else { b.classList.add('wrong'); sfx.no(); ctx.wrong('Listen again: which thing – and which colour?'); setTimeout(() => b.classList.remove('wrong'), 900); pause(900, () => say(text)); }
      });
      setSolve(async () => document.querySelector('.hopt[data-i="0"]').click());
    }
  };

  // ---------- showtell: eigene Sätze (Finale) ----------
  GAMES.showtell = {
    html(step) {
      return `<div class="prompt">${esc(step.prompt || 'Show and tell!')}</div>
        <div class="stbox"><div class="stsel"><div class="pitems small">${step.items.map(w => `<button class="pitem" data-w="${w}"><span class="blob"></span>${pic(w)}</button>`).join('')}</div>
        <div class="pots">${Object.keys(COL).map(c => `<button class="pot" data-c="${c}" style="--c:${COL[c]}" aria-label="${c}"></button>`).join('')}</div></div>
        <div class="stlist" id="stlist">${'<div class="stline"></div>'.repeat(step.need || 3)}</div></div>`;
    },
    wire(step, ctx) {
      const need = step.need || 3, lines = [...document.querySelectorAll('.stline')];
      let w = null, done = [], locked = false;
      document.querySelectorAll('.pitem').forEach(b => b.onclick = () => {
        if (locked || b.classList.contains('done')) return;
        w = b.dataset.w; document.querySelectorAll('.pitem').forEach(x => x.classList.toggle('sel', x === b)); say(w);
        ctx.say('Now tap a colour!');
      });
      document.querySelectorAll('.pot').forEach(p => p.onclick = () => {
        if (locked) return;
        if (!w) { ctx.say('First tap one of your things!'); return; }
        const c = p.dataset.c, b = document.querySelector(`.pitem[data-w="${w}"]`);
        b.querySelector('.blob').style.background = COL[c]; b.classList.remove('sel'); b.classList.add('done');
        const s = `This is my ${w}. It's ${c}.`;
        lines[done.length].innerHTML = `${pic(w, 'ei mini')}<span>${esc(s)}</span>`; lines[done.length].classList.add('full');
        done.push({ w, c }); w = null; say(s); sfx.ok();
        if (done.length >= need) {
          locked = true; if (ctx.state) { ctx.state.show = done; ctx.save(); }
          ctx.mood(true); ctx.right('Wow! Now I can talk like an Earth kid. Thank you!', 3800);
        } else ctx.say(pick(['Super!', 'Great!', 'Cool!']) + ' Next thing!');
      });
      setSolve(async () => { for (let k = 0; k < need; k++) { document.querySelector(`.pitem:not(.done)`).click(); document.querySelectorAll('.pot')[k].click(); } });
    }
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
.storybtns{display:flex;gap:14px;align-items:center}
.bub2{position:absolute;left:0;top:0;background:#fff;box-shadow:0 0 0 4px #ffe07a66,0 0 22px #ffe07a55;display:grid;place-items:center;will-change:transform;transition:background .2s,box-shadow .2s,opacity .35s;color:#2b2140}
.bub2.txt{border-radius:20px;font-size:clamp(18px,2.3vw,22px);white-space:nowrap}
.bub2.pic{border-radius:50%}.bub2.pic img{width:80%;height:80%;object-fit:contain;pointer-events:none}
.bub2.no{background:#ffe3e4;box-shadow:0 0 0 5px var(--bad);animation:bubno .45s}
.bub2.got{background:#e1f7e8;box-shadow:0 0 0 6px var(--ok);opacity:0;transition:opacity .38s}
.bub2.fade{opacity:0}
.netslot.wide{width:clamp(84px,11vw,112px)}.netslot b{font-size:16px}
.netslot img{width:80%;height:80%;object-fit:contain}
.gauge{width:min(760px,100%);height:auto;transition:filter .3s}.gauge.ok{filter:drop-shadow(0 0 10px #7ef0a0)}
.gwrap{display:flex;flex-direction:column;align-items:center;gap:10px}
.nfrow{display:flex;align-items:center;gap:10px;font-size:clamp(22px,3vw,30px);font-weight:600}
.nf{min-width:76px;height:56px;border-radius:14px;border:3px solid #d6cff0;background:#fff;font-size:28px;font-weight:700;color:#2b2140}
.nf.cur{border-color:#e8a800;box-shadow:0 0 0 4px #ffe07a88}
.npad{display:grid;grid-template-columns:repeat(13,auto);gap:6px}
.nk{width:48px;height:48px;border-radius:12px;background:#f3f0ff;border:2px solid #e2dcf6;font-size:22px;font-weight:700;box-shadow:0 3px 0 #0002}
.nk.ok{width:auto;padding:0 16px;background:linear-gradient(#ffd24d,#f5a50b);border-color:#d08a00;font-size:19px}
.bincur{display:flex;align-items:center;gap:16px}
.bcard{min-width:200px;padding:14px 26px;border-radius:20px;background:#fff;border:3px solid #2b2140;font-size:clamp(28px,4vw,40px);font-weight:700;text-align:center;box-shadow:0 6px 0 #0002}
.bcard.pop{animation:popin .3s}.bcnt{font-size:16px;color:#7a6f9e;font-weight:600}
.bins{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%}
.bin{min-height:150px;border-radius:18px;border:3px solid #8d7a52;background:repeating-linear-gradient(0deg,#f3dfb3 0 18px,#ead1a0 18px 20px);display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 8px;box-shadow:0 5px 0 #0002}
.bin b{font-size:clamp(16px,2vw,20px);background:#fff;border-radius:10px;padding:2px 10px}
.bstack{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.bstack span{background:#fff;border-radius:8px;padding:1px 7px;font-size:14px;font-weight:600;animation:popin .3s}
.pgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;width:100%}
.pcard{height:clamp(62px,9vh,84px);border-radius:16px;border:3px solid #d6cff0;background:#fff;font-size:clamp(20px,2.6vw,26px);font-weight:700;box-shadow:0 5px 0 #0002;transition:all .2s}
.pcard.sel{border-color:#e8a800;box-shadow:0 0 0 4px #ffe07a,0 5px 0 #0002;transform:translateY(-3px)}
.pcard.done{border-color:#2b2140;transform:scale(.96)}
.drows{display:flex;flex-direction:column;gap:8px;width:min(640px,100%)}
.drow{display:flex;align-items:center;gap:12px;padding:8px 14px;border-radius:14px;border:3px solid #e2dcf6;background:#fff;font-size:clamp(18px,2.3vw,23px);font-weight:600;text-align:left}
.drow .dt{flex:1}.drow .dst{opacity:0;color:#fff;background:var(--bad);border-radius:8px;padding:1px 8px;font-size:14px;transform:rotate(-6deg)}
.drow.x{border-color:var(--bad);background:#fff1f1}.drow.x .dst{opacity:1}.drow.x .dt{text-decoration:line-through;text-decoration-color:#e5737388}
.drow .dfix{color:#1d8a4a;font-weight:700}.drow.okrow{border-color:#a8e0bb}
.track{position:relative;width:100%;height:58px;border-radius:12px;background:repeating-linear-gradient(90deg,#f3f0ff 0 calc(10% - 2px),#e2dcf6 calc(10% - 2px) 10%);border:3px solid #d6cff0;overflow:visible}
.tbar{position:absolute;left:0;top:6px;bottom:6px;display:flex;right:0}
.tbar .seg{height:100%;display:grid;place-items:center;font-size:14px;font-weight:700;border-right:2px solid #fff;border-radius:6px;animation:popin .25s;white-space:nowrap;overflow:hidden}
.tbar.ok .seg{box-shadow:0 0 12px #7ef0a0}
.tgoal{position:absolute;top:-10px;bottom:-10px;width:0;border-left:3px dashed #E53935}
.tgoal span{position:absolute;top:-24px;left:-30px;width:60px;text-align:center;font-size:14px;font-weight:700;color:#E53935}
.tsum{font-size:20px;font-weight:700}
.pieces{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.piece{padding:10px 18px;border-radius:14px;border:3px solid #9FB3C8;background:#eef3f8;font-size:clamp(18px,2.3vw,22px);font-weight:700;box-shadow:0 4px 0 #0002}
.piece.used{opacity:.35;transform:scale(.94)}
.routes{display:flex;flex-direction:column;gap:12px;width:min(760px,100%)}
.route{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:18px;border:3px solid #e2dcf6;background:#fff;box-shadow:0 5px 0 #0002}
.route .rn{font-size:20px;min-width:70px}.rpath{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:17px}
.rpath .st{background:#2b2140;color:#fff;border-radius:99px;padding:2px 10px;font-weight:600}.rpath .sg{border-bottom:3px dotted #7a6f9e;padding:0 4px;font-weight:700}
.route.right{border-color:var(--ok);background:#ecfaf0}.route.wrong{border-color:var(--bad);animation:bubno .45s}
.lsn{display:flex;align-items:center;gap:6px}
.mgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;min-height:220px;width:min(520px,100%);place-items:center}
.mgrid.cover{display:grid;place-items:center;grid-template-columns:1fr}.robo{height:190px;animation:popin .4s}
.mi2{width:clamp(96px,13vw,128px);height:clamp(96px,13vw,128px);border-radius:18px;background:#fff;border:3px solid #e2dcf6;display:grid;place-items:center;animation:popin .3s}
.mi2 img{width:82%;height:82%;object-fit:contain}.mi2.gone{border-style:dashed;font-size:40px;color:#b9b0dd;font-weight:700}
.mopts{display:flex;gap:12px}.mopt{width:clamp(92px,12vw,118px);height:clamp(92px,12vw,118px);padding:6px}.mopt img{width:100%;height:100%;object-fit:contain}
.sent{display:flex;align-items:center;gap:12px;background:#fff8dc;border:2px solid #f5d77a;border-radius:16px;padding:6px 16px 6px 8px;font-size:clamp(22px,3vw,30px);font-weight:700}
.spk2{width:44px;height:44px;border-radius:50%;background:#e8a800;color:#fff;display:grid;place-items:center}.scnt{font-size:14px;color:#7a6f9e}
.pitems{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;width:100%}
.pitems.small{grid-template-columns:repeat(5,1fr)}
.pitem{position:relative;aspect-ratio:1;border-radius:18px;background:#fff;border:3px solid #e2dcf6;display:grid;place-items:center;max-height:118px}
.pitem img{position:relative;width:76%;height:76%;object-fit:contain}
.pitem .blob,.spic .blob,.hopt .blob{position:absolute;inset:14%;border-radius:50%;background:transparent;transition:background .3s}
.pitem.done{border-color:#2b2140}.pitem.sel{border-color:#e8a800;box-shadow:0 0 0 4px #ffe07a}
.pots{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.pot{width:50px;height:50px;border-radius:50% 50% 46% 46%;background:var(--c);border:3px solid #fff;box-shadow:0 0 0 2px #2b214033,0 4px 0 #0003}
.pot.on{transform:translateY(-6px) scale(1.12);box-shadow:0 0 0 4px #2b2140,0 6px 0 #0003}
.swrap{display:flex;align-items:center;gap:22px}
.spic{position:relative;width:120px;height:120px;display:grid;place-items:center}.spic img{position:relative;width:84%;height:84%;object-fit:contain}
.slines{display:flex;flex-direction:column;gap:10px}.sline{display:flex;gap:8px}
.sslot{min-width:84px;height:50px;border-bottom:3px solid #b9b0dd;display:grid;place-items:center;font-size:clamp(20px,2.6vw,26px);font-weight:700}
.sslot.ok{color:#1d8a4a;border-color:var(--ok);animation:popin .25s}
.stiles{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.stile{padding:10px 18px;border-radius:14px;background:#fff;border:3px solid #d6cff0;font-size:clamp(20px,2.6vw,25px);font-weight:700;box-shadow:0 4px 0 #0002}.stile.used{visibility:hidden}
.hopts{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;width:100%}
.hopt{position:relative;aspect-ratio:1;max-height:150px;display:grid;place-items:center;background:#fff}.hopt img{position:relative;width:74%;height:74%;object-fit:contain}
.stbox{display:flex;flex-direction:column;gap:12px;width:100%}.stsel{display:flex;flex-direction:column;gap:10px}
.pitems.small .pitem{aspect-ratio:auto;height:80px;max-height:80px}.pitems.small .pitem img{height:62px;width:auto;max-width:80%}
.stlist{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stline{min-height:56px;border:3px dashed #d6cff0;border-radius:14px;display:flex;align-items:center;gap:6px;padding:4px 8px;font-size:15px;font-weight:600;line-height:1.2}
.stline.full{border-style:solid;border-color:var(--ok);background:#ecfaf0;animation:popin .3s}.ei.mini{width:46px;height:46px;object-fit:contain}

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
