/* Space Crew – Hülle (Login, Station, Hangar, Missionen, Speichern)
   Bilder liegen in img/ (Dateinamen siehe Bilderliste). Fehlt ein Bild, erscheint ein Emoji als Platzhalter.

   AVATAR: Jede Figur hat eigene Kopfmaße (Scheitel, Schädelbreite, Augenbrauen), jede Kopfbedeckung eine
   Sitz-Regel (z. B. Cap bis knapp über die Augenbrauen, Krone nur auf dem Scheitel). Beides steht in
   avatar-masse.js und wird von _Werkzeug/bilder_einpassen.py erzeugt. Daraus wird für jede Kombination
   Größe und Position des Huts berechnet. Für den Hangar gibt es zugeschnittene Vorschaubilder (icon-…). */
(function () {
  'use strict';
  const CFG = window.SPACE_CONFIG || {};
  const MISSIONS = window.MISSIONS || {};
  const IMG = 'img/';
  const $app = document.getElementById('app');

  // ---------- Bild mit Emoji-Platzhalter ----------
  function pic(file, fb, cls, style) {
    return `<img class="${cls || ''}" style="${style || ''}" src="${IMG}${file}.png" alt="" data-fb="${fb}" draggable="false">`;
  }
  document.addEventListener('error', e => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.dataset.fb !== undefined) {
      const s = document.createElement('span');
      s.className = 'fb ' + t.className; s.style.cssText = t.style.cssText; s.textContent = t.dataset.fb;
      t.replaceWith(s);
    }
  }, true);

  // ---------- Wiederkehrende Figuren ----------
  const CREW = {
    stella: { name: 'Kapitänin Stella', fb: '👩‍🚀' },
    blip: { name: 'Blip', fb: '👽' },
    oki: { name: 'Oki', fb: '🐙' },
    bolt: { name: 'Bolt', fb: '🤖' }
  };
  function crewPic(key, happy, size) {
    return pic(`${key}-${happy ? 'freut-sich' : 'normal'}`, CREW[key].fb, 'crewpic', `width:${size}px;height:${size}px;font-size:${size * .8}px`);
  }
  function guide(key, text, happy, size) {
    return `<div class="guide">${crewPic(key, happy, size || 110)}<div class="bubble"><b>${CREW[key].name}</b><span class="say">${esc(text)}</span></div></div>`;
  }

  // ---------- Bilder-Code ----------
  const SYMBOLS = {
    rocket: ['symbol-rakete', '🚀'], star: ['symbol-stern', '⭐'], moon: ['symbol-mond', '🌙'],
    planet: ['symbol-planet', '🪐'], comet: ['symbol-komet', '☄️'], alien: ['symbol-alien', '👽'],
    ufo: ['symbol-ufo', '🛸'], earth: ['symbol-erde', '🌍'], sun: ['symbol-sonne', '☀️']
  };
  const SYM_KEYS = Object.keys(SYMBOLS);
  const symPic = k => pic(SYMBOLS[k][0], SYMBOLS[k][1], 'sympic');

  // ---------- Planeten ----------
  const PLANETS = [
    { key: 'english', name: 'Englisch', world: 'Planet Hello', guide: 'blip', color: '#7b3fbf', glow: '#b48cff', fb: '🔤' },
    { key: 'music', name: 'Musik', world: 'Planet Melodia', guide: 'oki', color: '#e8a800', glow: '#ffe07a', fb: '🎵' },
    { key: 'maths', name: 'Mathe', world: 'Planet Numera', guide: 'bolt', color: '#2f7de1', glow: '#8cc2ff', fb: '➗' }
  ];

  // ---------- Hangar ----------
  const LOOKS = {
    farbe: [
      { id: 'blue', c: '#7cc0ff', s: 0 }, { id: 'red', c: '#ff9a9a', s: 0 }, { id: 'green', c: '#8fe0ae', s: 0 }, { id: 'yellow', c: '#ffe28a', s: 0 },
      { id: 'pink', c: '#ffb3df', s: 10 }, { id: 'orange', c: '#ffc285', s: 20 }, { id: 'purple', c: '#cdb4ff', s: 35 }, { id: 'gold', c: 'linear-gradient(135deg,#fff6c2,#f0c53a)', s: 60 }
    ],
    figur: [
      { id: 'junge-1', fb: '👦', s: 0 }, { id: 'maedchen-1', fb: '👧', s: 0 }, { id: 'junge-2', fb: '👦🏾', s: 0 }, { id: 'maedchen-2', fb: '👧🏻', s: 0 },
      { id: 'katze', fb: '🐱', s: 15 }, { id: 'hund', fb: '🐶', s: 30 }, { id: 'roboter', fb: '🤖', s: 45 }, { id: 'monster', fb: '👾', s: 70 }
    ],
    hut: [
      { id: 'kein', fb: '', s: 0 }, { id: 'basecap', fb: '🧢', s: 5 }, { id: 'muetze', fb: '🧶', s: 15 }, { id: 'kopfhoerer', fb: '🎧', s: 25 },
      { id: 'partyhut', fb: '🎉', s: 40 }, { id: 'zauberhut', fb: '🪄', s: 60 }, { id: 'piratenhut', fb: '🏴‍☠️', s: 80 }, { id: 'antenne', fb: '📡', s: 105 }, { id: 'krone', fb: '👑', s: 150 }
    ],
    tier: [
      { id: 'kein', fb: '', s: 0 }, { id: 'hamster', fb: '🐹', s: 8 }, { id: 'welpe', fb: '🐕', s: 18 }, { id: 'pinguin', fb: '🐧', s: 30 },
      { id: 'mini-ufo', fb: '🛸', s: 50 }, { id: 'baby-dino', fb: '🦖', s: 80 }, { id: 'sternchen', fb: '🌟', s: 110 }
    ]
  };
  const TABS = [['figur', 'Figur'], ['farbe', 'Farbe'], ['hut', 'Hut'], ['tier', 'Haustier']];
  const DEFAULT_AVATAR = { farbe: 'blue', figur: 'junge-1', hut: 'kein', tier: 'kein' };
  const find = (cat, id) => LOOKS[cat].find(x => x.id === id) || LOOKS[cat][0];

  // Avatar: Kreis = untere 80 % der Fläche, oben bleibt Platz für hohe Hüte.
  // Sitz der Hüte: avatar-masse.js (Kopfmaße je Figur + Regel je Hut, erzeugt von _Werkzeug/bilder_einpassen.py)
  const AM = window.AVATAR_MASSE || null;
  const R = 0.8;
  function hutStil(figId, hutId) {
    if (!AM || !AM.figur[figId] || !AM.hut[hutId]) return '';
    const F = AM.figur[figId], H = AM.hut[hutId], fein = (AM.fein || {})[figId + '|' + hutId] || {};
    const unten = (AM.hutKanon || {}).unten || 400, kb = (AM.hutKanon || {}).breite || 256;
    const k = H.breite * F.W * (fein.s || 1) / H.cw;
    const top = ('unten' in H)
      ? F.T + H.unten * (F.B - F.T) + (fein.dy || 0) * F.W - unten * k
      : F.T + H.oben * F.W + (fein.dy || 0) * F.W - (unten - H.ch) * k;
    const left = 256 - kb * k + (fein.dx || 0) * F.W;
    const pct = v => (v * 100).toFixed(2) + '%';
    return `left:${pct((1 - R) / 2 + left / 512 * R)};top:${pct((1 - R) + top / 512 * R)};width:${pct(k * R)};height:${pct(k * R)}`;
  }
  function avatarHTML(av, size) {
    av = Object.assign({}, DEFAULT_AVATAR, av || {});
    const f = find('farbe', av.farbe), fig = find('figur', av.figur), hut = find('hut', av.hut), tier = find('tier', av.tier);
    return `<div class="ava" style="width:${size}px;height:${size}px;--s:${size}px">
      <div class="clip" style="background:${f.c}">${pic('figur-' + fig.id, fig.fb, 'L fig')}</div>
      ${tier.id !== 'kein' ? `<div class="circ">${pic('tier-' + tier.id, tier.fb, 'L tier')}</div>` : ''}
      ${hut.id !== 'kein' ? pic('hut-' + hut.id, hut.fb, 'hut', hutStil(fig.id, hut.id)) : ''}</div>`;
  }

  // ---------- Speicher: online (Supabase) oder lokal ----------
  const online = !!(CFG.supabaseUrl && CFG.supabaseKey);
  const Store = online ? {
    async rpc(fn, body) {
      const r = await fetch(`${CFG.supabaseUrl}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', apikey: CFG.supabaseKey }, /^eyJ/.test(CFG.supabaseKey) ? { Authorization: `Bearer ${CFG.supabaseKey}` } : {}),
        body: JSON.stringify(body || {})
      });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    },
    list() { return this.rpc('crew_list'); },
    async login(name, code) {
      const d = await this.rpc('crew_login', { p_name: name, p_code: code });
      // Erster Online-Login: bisherigen Spielstand von diesem Tablet übernehmen
      const empty = x => !x || (!x.stars && !(x.missions && Object.keys(x.missions).length));
      if (d && empty(d)) { try { const loc = (JSON.parse(localStorage.getItem('spacecrew_local_v2')) || {})[name]; if (!empty(loc)) return loc; } catch (e) { } }
      return d;
    },
    save(name, code, data) { return this.rpc('crew_save', { p_name: name, p_code: code, p_data: data }); }
  } : {
    KEY: 'spacecrew_local_v2',
    read() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) { return {}; } },
    write(db) { try { localStorage.setItem(this.KEY, JSON.stringify(db)); } catch (e) { } },
    async list() {
      const db = this.read();
      return (CFG.localCrews || []).map(([name]) => ({ name, avatar: (db[name] || {}).avatar || null }));
    },
    async login(name, code) {
      const c = (CFG.localCrews || []).find(x => x[0] === name);
      if (!c || c[1] !== code) return null;
      return this.read()[name] || {};
    },
    async save(name, code, data) {
      const c = (CFG.localCrews || []).find(x => x[0] === name);
      if (!c || c[1] !== code) return false;
      const db = this.read(); db[name] = data; this.write(db); return true;
    }
  };

  // ---------- Zustand ----------
  let me = null;
  let crewCache = [];
  let saveTimer = null, saving = false, dirty = false;

  function blankData() { return { avatar: Object.assign({}, DEFAULT_AVATAR), stars: 0, missions: {}, badges: { english: 0, music: 0, maths: 0 } }; }

  // ---------- Statistik für die Lehrer-Übersicht (nur Crew-Namen, keine echten Namen) ----------
  // days[Datum] = [aktive Sekunden, gelöste Aufgaben, Logins] · mission.log[Schritt] = [Fehlversuche, Sekunden]
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  function dayRec() { const D = me.data.days = me.data.days || {}, k = today(); return (D[k] = D[k] || [0, 0, 0]); }
  let stepT0 = Date.now(), stepWrong = 0;
  function stepStart() { stepT0 = Date.now(); stepWrong = 0; }
  function stepDone(st, i) {
    const secs = Math.min(600, Math.round((Date.now() - stepT0) / 1000));
    if (st) { st.log = st.log || []; st.log[i] = [stepWrong, secs]; }
    const r = dayRec(); r[0] += Math.min(secs, 240); r[1]++;
  }

  function queueSave() {
    if (!me) return;
    dirty = true; setSaved('…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flushSave, 700);
  }
  async function flushSave() {
    if (!me || !dirty || saving) return;
    saving = true; dirty = false;
    const snap = { name: me.name, code: me.code, data: JSON.parse(JSON.stringify(me.data)) };
    try {
      const ok = await Store.save(snap.name, snap.code, snap.data);
      setSaved(ok === false ? 'nicht gespeichert' : '✓ gespeichert');
      hideOffline();
    } catch (e) {
      dirty = true; showOffline();
      setTimeout(flushSave, 4000);
    }
    saving = false;
    if (dirty) flushSave();
  }
  function setSaved(t) { const el = document.getElementById('saved'); if (el) el.textContent = t; }
  function showOffline() { if (!document.querySelector('.offline')) document.body.insertAdjacentHTML('beforeend', '<div class="offline">Kein Internet – wird gleich gespeichert</div>'); }
  function hideOffline() { const o = document.querySelector('.offline'); if (o) o.remove(); }

  async function logout() {
    clearTimeout(saveTimer); clearTimeout(idleTimer);
    if (me && dirty) { try { await flushSave(); } catch (e) { } }
    me = null;
    renderStart();
  }

  // ---------- Inaktivität ----------
  let idleTimer = null;
  function resetIdle() {
    clearTimeout(idleTimer);
    if (me) idleTimer = setTimeout(() => { toast('Automatisch ausgeloggt'); logout(); }, (CFG.idleMinutes || 3) * 60000);
  }
  ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, resetIdle, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden && me) flushSave(); });

  // ---------- Helfer ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  let screenId = 0;
  function view(html) { screenId++; stopSpeech(); if (window.SC_CLEANUP_GAMES) window.SC_CLEANUP_GAMES(); $app.innerHTML = html; }
  function toast(t) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = t;
    document.body.appendChild(el); setTimeout(() => el.remove(), 2200);
  }
  function confetti() {
    const imgs = ['symbol-stern', 'symbol-komet', 'symbol-stern'];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement('img'); s.className = 'confetti'; s.alt = '';
      s.src = IMG + imgs[i % imgs.length] + '.png';
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = 2.4 + Math.random() * 1.6 + 's';
      s.style.animationDelay = Math.random() * .5 + 's';
      document.body.appendChild(s); setTimeout(() => s.remove(), 4600);
    }
  }
  const PRAISE = {
    en: ['Great!', 'Super!', 'Well done!', 'Yes!', 'Cool!', 'Fantastic!'],
    de: ['Super!', 'Klasse!', 'Genau!', 'Spitze!', 'Richtig!', 'Toll gemacht!']
  };
  const RETRY = { en: 'Oops! Try again.', de: 'Fast! Versuch es nochmal.' };

  // ---------- 1) Start ----------
  function renderStart() {
    view(`<div class="screen" style="justify-content:center">
      <div class="hero">${crewPic('stella', false, 250)}</div>
      <h1>SPACE CREW</h1>
      <div class="sub">Kapitänin Stella wartet auf dich!</div>
      <button class="big" id="go">Start</button>
    </div>`);
    document.getElementById('go').onclick = renderCrews;
  }

  // ---------- 2) Crew wählen ----------
  async function renderCrews() {
    view(`<div class="screen"><h2>Wer bist du?</h2><div class="sub">Tippe auf deinen Crew-Namen.</div><div class="grid" id="grid"><div class="sub">Lade Crew …</div></div>
      <button class="icon-btn" id="back">← zurück</button></div>`);
    document.getElementById('back').onclick = renderStart;
    try { crewCache = await Store.list(); } catch (e) { showOffline(); }
    const g = document.getElementById('grid'); if (!g) return;
    g.innerHTML = crewCache.map((c, i) => `<button class="crew" data-i="${i}">${avatarHTML(c.avatar, 64)}<span>${esc(c.name)}</span></button>`).join('')
      || '<div class="sub">Keine Crew gefunden – Internet prüfen.</div>';
    g.querySelectorAll('.crew').forEach(b => b.onclick = () => renderCode(crewCache[+b.dataset.i]));
  }

  // ---------- 3) Bilder-Code ----------
  function renderCode(crew) {
    let code = [];
    view(`<div class="screen">
      ${avatarHTML(crew.avatar, 100)}
      <h2>Hallo ${esc(crew.name)}!</h2>
      <div class="sub">Tippe deinen Geheim-Code.</div>
      <div class="slots" id="slots"></div>
      <div class="pad">${SYM_KEYS.map(k => `<button class="sym" data-k="${k}">${symPic(k)}</button>`).join('')}</div>
      <div style="display:flex;gap:12px"><button class="icon-btn" id="back">← nicht ich</button><button class="icon-btn" id="del">⌫ löschen</button></div>
    </div>`);
    const slots = document.getElementById('slots');
    const draw = () => slots.innerHTML = [0, 1, 2].map(i => `<div class="slot ${code[i] ? 'full' : ''}">${code[i] ? symPic(code[i]) : ''}</div>`).join('');
    draw();
    document.getElementById('back').onclick = renderCrews;
    document.getElementById('del').onclick = () => { code.pop(); draw(); };
    document.querySelectorAll('.sym').forEach(b => b.onclick = async () => {
      if (code.length >= 3) return;
      code.push(b.dataset.k); draw();
      if (code.length === 3) {
        const c = code.join('-');
        let data = null;
        try { data = await Store.login(crew.name, c); } catch (e) { showOffline(); }
        if (data) {
          me = { name: crew.name, code: c, data: Object.assign(blankData(), data) };
          me.data.avatar = Object.assign({}, DEFAULT_AVATAR, me.data.avatar);
          me.data.badges = Object.assign({ english: 0, music: 0, maths: 0 }, me.data.badges);
          dayRec()[2]++; queueSave();
          resetIdle(); renderStation(true);
        } else {
          slots.classList.remove('shake'); void slots.offsetWidth; slots.classList.add('shake');
          setTimeout(() => { code = []; draw(); }, 450);
        }
      }
    });
  }

  // ---------- 4) Raumstation ----------
  function topbar() {
    return `<div class="topbar">${avatarHTML(me.data.avatar, 52)}<span>${esc(me.name)}</span><span id="saved" class="saved"></span>
      <span class="grow"></span><span class="stars-pill"><img class="st" src="img/symbol-stern.png" alt="Sterne"> ${me.data.stars}</span>
      <button class="icon-btn" id="home">Ausloggen</button></div>`;
  }
  function missionState(m) { return (me.data.missions[m.id] = me.data.missions[m.id] || { step: 0, done: false }); }

  function renderStation(fresh) {
    const hello = fresh ? `Hallo ${me.name}! Wohin fliegst du heute?` : pick(['Wohin geht die Reise?', 'Welcher Planet ist jetzt dran?', 'Bereit für die nächste Mission?']);
    view(`${topbar()}<div class="screen station">
      ${guide('stella', hello, false, 130)}
      <div class="planets">${PLANETS.map(p => {
        const m = MISSIONS[p.key];
        const orb = `<div class="orb" style="--c:${p.color};--glow:${p.glow}">${pic('planet-' + ({ english: 'englisch', music: 'musik', maths: 'mathe' })[p.key], p.fb, 'orbpic')}`;
        if (!m) return `<div class="planet" style="opacity:.55">${orb}</div><span class="pname">${p.name}</span><div class="mtitle">Bald gibt's hier eine Mission!</div></div>`;
        if (m.locked) return `<div class="planet" style="opacity:.55;filter:grayscale(.8)">${orb}<span class="badge lockb">Gesperrt</span></div><span class="pname">${p.name}</span><div class="mtitle">Gerade gesperrt – bald geht's weiter!</div></div>`;
        const st = me.data.missions[m.id] || { step: 0, done: false };
        const pct = Math.round(Math.min(st.step, m.steps.length) / m.steps.length * 100);
        const badge = st.done ? '<span class="badge done">✓</span>' : st.step === 0 ? '<span class="badge">NEU</span>' : '';
        return `<button class="planet" data-p="${p.key}">${orb}${badge}<span class="peek">${crewPic(p.guide, false, 92)}</span></div>
          <span class="pname">${p.name}</span><div class="mtitle">${esc(m.title)}</div><div class="bar"><i style="width:${pct}%"></i></div></button>`;
      }).join('')}</div>
      <div class="bottom"><button class="big small" id="hangar">Hangar</button></div>
    </div>`);
    document.getElementById('home').onclick = logout;
    document.getElementById('hangar').onclick = () => renderHangar('figur');
    document.querySelectorAll('.planet[data-p]').forEach(b => b.onclick = () => renderMission(b.dataset.p, true));
  }

  // ---------- 5) Hangar ----------
  function renderHangar(tab) {
    const av = me.data.avatar, stars = me.data.stars, b = me.data.badges;
    view(`${topbar()}<div class="screen">
      <h2>Hangar</h2>
      <div class="hangar">
        <div class="hleft">${avatarHTML(av, 220)}
          <div class="shelf">${PLANETS.map(p => `<div class="medal">${pic('abzeichen-' + ({ english: 'englisch', music: 'musik', maths: 'mathe' })[p.key], '🏅', 'medalpic')}<span>${b[p.key] || 0}</span></div>`).join('')}</div>
          <div class="sub small">Deine Abzeichen</div></div>
        <div><div class="tabs">${TABS.map(([k, n]) => `<button class="tab ${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
          <div class="items">${LOOKS[tab].map(it => {
            const locked = stars < it.s, on = av[tab] === it.id;
            const face = tab === 'farbe' ? `<span class="swatch" style="background:${it.c}"></span>`
              : it.id === 'kein' ? '<span class="none">ohne</span>'
              : pic(`icon-${tab}-${it.id}`, it.fb, 'itempic');
            return `<button class="item ${on ? 'on' : ''} ${locked ? 'locked' : ''}" data-id="${it.id}" data-s="${it.s}">${face}
              ${locked ? `<span class="lock">ab ${it.s} <img class="st" src="img/symbol-stern.png" alt="Sterne"></span>` : ''}</button>`;
          }).join('')}</div></div>
      </div>
      <div class="bottom"><button class="big small" id="back"><img class="st" src="img/symbol-rakete.png" alt=""> Zur Station</button></div>
    </div>`);
    document.getElementById('home').onclick = logout;
    document.getElementById('back').onclick = () => renderStation(false);
    document.querySelectorAll('.tab').forEach(x => x.onclick = () => renderHangar(x.dataset.t));
    document.querySelectorAll('.item').forEach(x => x.onclick = () => {
      if (stars < +x.dataset.s) { toast(`Dafür brauchst du ${x.dataset.s} Sterne`); return; }
      av[tab] = x.dataset.id; queueSave(); renderHangar(tab);
    });
  }

  // ---------- 6) Mission ----------
  // Schritt-Typen: choose (Antwort tippen) · compare (<, =, >) · input (Felder + Zahlenfeld) · measure (Lineal + Felder) · order (der Reihe nach tippen)
  // Optional: stage/stageIntro (neuer Bauabschnitt mit eigener Einleitung), tip (Hilfe bei Fehler), say (was die Figur sagt)
  // ---------- Stimmen: jede Figur spricht mit ihrer eigenen, festen Stimme ----------
  // Oki und Stella sprechen natürlich (ohne verstellte Tonhöhe); Bolt klingt bewusst wie ein Roboter.
  // Hochwertige Stimmen (Premium/Enhanced/Natural/Google) werden automatisch bevorzugt.
  const VOICES = {
    stella: { lang: 'de-DE', pitch: 1.0, rate: 1.0, pref: ['Anna', 'Petra', 'Helena', 'Marlene', 'Vicki', 'Katja', 'Hedda', 'Google Deutsch'] },
    oki: { lang: 'de-DE', pitch: 1.0, rate: 0.97, pref: ['Anna', 'Helena', 'Petra', 'Marlene', 'Vicki', 'Seraphina', 'Amala', 'Katja', 'Google Deutsch', 'Hedda'] },
    bolt: { lang: 'de-DE', pitch: 0.7, rate: 0.92, pref: ['Markus', 'Yannick', 'Martin', 'Viktor', 'Hans', 'Stefan', 'Conrad', 'Killian', 'Google Deutsch'] },
    blip: { lang: 'en-GB', pitch: 1.3, rate: 0.85, pref: ['Kate', 'Serena', 'Martha', 'Stephanie', 'Daniel', 'Arthur', 'Google UK English Female', 'Libby', 'Sonia', 'Hazel', 'Google UK English Male'] }
  };
  const ODD = /Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Albert|Fred|Junior|Kathy|Ralph/i;
  let speechGen = 0, speechReady = false, voiceMap = null, voiceWait = null, curGuide = 'stella';
  function voicesLoaded() {
    if (!window.speechSynthesis || speechSynthesis.getVoices().length) return Promise.resolve();
    return voiceWait || (voiceWait = new Promise(res => {
      const t = setTimeout(res, 1500);
      speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); res(); }, { once: true });
    }));
  }
  function buildVoiceMap() {   // einmal festlegen → die Stimme einer Figur wechselt nie
    const all = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    if (!all.length) return null;
    const map = {}, taken = new Set();
    const byLang = l => all.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(l.slice(0, 2)) && !ODD.test(v.name))
      .sort((a, b) => (b.lang.replace('_', '-') === l) - (a.lang.replace('_', '-') === l) || a.name.localeCompare(b.name));
    ['oki', 'bolt', 'blip', 'stella'].forEach(k => {
      const c = VOICES[k], list = byLang(c.lang);
      const good = v => /Premium|Enhanced|Erweitert|Natural|Neural|Online|Google/i.test(v.name);
      const fromPref = c.pref.map(n => list.find(v => v.name.includes(n) && good(v) && !taken.has(v.name))).find(Boolean)
        || (k !== 'bolt' && list.find(v => good(v) && !taken.has(v.name)))
        || c.pref.map(n => list.find(v => v.name.includes(n) && !taken.has(v.name))).find(Boolean);
      const v = fromPref || list.find(v => !taken.has(v.name)) || list[0] || null;
      if (v) taken.add(v.name); map[k] = v;
    });
    return map;
  }
  function voiceFor(k) { if (!voiceMap) voiceMap = buildVoiceMap(); return voiceMap ? voiceMap[k] : null; }
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { if (!voiceMap) voiceMap = buildVoiceMap(); };
  document.addEventListener('pointerdown', () => {
    if (speechReady || !window.speechSynthesis) return; speechReady = true;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
  }, { passive: true });
  function speechText(t, lang) {
    t = String(t).replace(/<[^>]+>/g, ' ').replace(/[→·•✓]/g, ' ').replace(/…/g, '.').replace(/\s+/g, ' ').trim();
    if (lang.startsWith('de')) t = t.replace(/(\d)\s?km\b/g, '$1 Kilometer').replace(/(\d)\s?mm\b/g, '$1 Millimeter').replace(/(\d)\s?cm\b/g, '$1 Zentimeter').replace(/(\d)\s?m\b/g, '$1 Meter')
      .replace(/\bmm\b/g, 'Millimeter').replace(/\bcm\b/g, 'Zentimeter').replace(/\bEINE\b/g, 'eine').replace(/–/g, ',');
    return t;
  }
  function stopSpeech() { speechGen++; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  // talk(Figur, Text) → Promise, die nach dem Vorlesen (oder beim Abbrechen) erfüllt wird
  function talk(who, text) {
    const g = ++speechGen;
    if (!window.speechSynthesis || !text) return Promise.resolve();
    return voicesLoaded().then(() => new Promise(res => {
      if (g !== speechGen) return res();
      const c = VOICES[who] || VOICES.stella, txt = speechText(text, c.lang);
      let fin = false, chk = null, to = null;
      const done = () => { if (fin) return; fin = true; clearInterval(chk); clearTimeout(to); res(); };
      try {
        const busy = speechSynthesis.speaking || speechSynthesis.pending;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt); window.__scUtter = u;   // Referenz halten (iPad meldet sonst kein Ende)
        u.lang = c.lang; const v = voiceFor(who); if (v) u.voice = v;
        u.pitch = c.pitch; u.rate = c.rate; u.onend = done; u.onerror = done;
        to = setTimeout(done, 1500 + txt.length * 90 / c.rate);   // falls das Gerät kein „Ende“ meldet
        chk = setInterval(() => { if (g !== speechGen) done(); }, 150);
        setTimeout(() => { if (g === speechGen) speechSynthesis.speak(u); else done(); }, busy ? 80 : 0);   // iPad: nach cancel kurz warten
      } catch (e) { done(); }
    }));
  }
  const speak = w => talk(curGuide, w);
  window.SC_SPEAK = w => speak(w);
  const SPEAKER = '<svg viewBox="0 0 24 24" width="56%" height="56%"><path fill="currentColor" d="M3 9.5v5c0 .6.4 1 1 1h3.2l4.1 3.6c.6.5 1.7.1 1.7-.8V5.7c0-.9-1.1-1.3-1.7-.8L7.2 8.5H4c-.6 0-1 .4-1 1z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M16 8.5c1 .9 1.6 2.1 1.6 3.5s-.6 2.6-1.6 3.5M18.6 5.8c1.7 1.6 2.7 3.8 2.7 6.2s-1 4.6-2.7 6.2"/></svg>';

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function optHTML(o) {
    return `<button class="opt ${o.color ? 'col' : ''}" data-i="${o.i}" ${o.color ? `style="background:${o.color}"` : ''}>${o.img ? `<img src="${esc(o.img)}" alt="">` : esc(o.text || '')}</button>`;
  }
  function stageOf(m, i) { for (let k = i; k >= 0; k--) if (m.steps[k].stage) return m.steps[k].stage; return ''; }

  function rulerSVG(mm) {
    const cm = Math.max(6, Math.ceil(mm / 10) + 1), px = 9, W = cm * 10 * px + 40;
    let t = '';
    for (let i = 0; i <= cm * 10; i++) {
      const x = 20 + i * px, h = i % 10 === 0 ? 34 : i % 5 === 0 ? 24 : 15;
      t += `<line x1="${x}" y1="70" x2="${x}" y2="${70 + h}" stroke="#333" stroke-width="${i % 10 === 0 ? 2 : 1}"/>`;
      if (i % 10 === 0) t += `<text x="${x}" y="122" font-size="18" text-anchor="middle" fill="#333">${i / 10}</text>`;
    }
    return `<svg class="ruler" viewBox="0 0 ${W} 135" style="max-width:${W}px">
      <rect x="2" y="64" width="${W - 4}" height="68" rx="8" fill="#fff3c4" stroke="#c9a227" stroke-width="2"/>${t}
      <text x="${W - 12}" y="84" font-size="14" text-anchor="end" fill="#8a6d00">cm</text>
      <rect x="20" y="22" width="${mm * px}" height="30" rx="6" fill="#7aa7e8" stroke="#2f5fa8" stroke-width="3"/>
      <line x1="20" y1="10" x2="20" y2="70" stroke="#e5484d" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="${20 + mm * px}" y1="10" x2="${20 + mm * px}" y2="70" stroke="#e5484d" stroke-width="2" stroke-dasharray="4 3"/></svg>`;
  }
  function fieldsHTML(task) {
    let n = 0;
    return esc(task).replace(/\[\]/g, () => `<button class="field" data-f="${n++}"></button>`);
  }
  const KEYPAD = `<div class="keypad">${['1','2','3','4','5','6','7','8','9',',','0','⌫'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}
    <button class="key check" data-k="ok">Prüfen ✓</button></div>`;

  function taskHTML(step) {
    const t = step.type || 'choose';
    if (GAMES[t]) return GAMES[t].html(step);
    if (t === 'choose' || t === 'compare') {
      const opts = t === 'compare' ? ['<', '=', '>'].map((x, k) => ({ i: k, text: x })) : step.options.map((o, k) => Object.assign({ i: k }, o));
      const head = t === 'compare' ? `<div class="cmp"><span>${esc(step.a)}</span><b>?</b><span>${esc(step.b)}</span></div>` : '';
      return `<div class="prompt">${esc(step.prompt || 'Vergleiche!')}</div>${head}${step.img ? `<img class="qimg" src="${esc(step.img)}" alt="">` : ''}
        <div class="opts">${(step.fixed || t === 'compare' ? opts : shuffle(opts)).map(optHTML).join('')}</div>`;
    }
    if (t === 'listen') {
      const opts = step.options.map((o, k) => Object.assign({ i: k }, o));
      return `<div class="prompt">${esc(step.prompt || 'Listen and tap.')}</div><button class="speakbig" id="spk" aria-label="Listen">${SPEAKER}</button>
        <div class="opts pics">${shuffle(opts).map(optHTML).join('')}</div>`;
    }
    if (t === 'spell') {
      const w = step.word, letters = w.replace(/ /g, '').split('');
      const slots = w.split('').map((ch, k) => ch === ' ' ? '<span class="slot gap"></span>' : `<span class="slot"></span>`).join('');
      return `<div class="prompt">${esc(step.prompt || 'Spell it.')}</div>${step.img ? `<img class="qimg" src="${esc(step.img)}" alt="">` : ''}
        <div class="slots">${slots}</div><div class="tiles">${shuffle(letters).map(ch => `<button class="tile">${esc(ch)}</button>`).join('')}</div>
        <button class="icon-btn dark" id="spk">${SPEAKER.replace('56%','22').replace('56%','22')} Listen</button>`;
    }
    if (t === 'input') return `<div class="prompt">${esc(step.prompt || 'Rechne um!')}</div><div class="eq">${fieldsHTML(step.task)}</div>${KEYPAD}`;
    if (t === 'measure') return `<div class="prompt">${esc(step.prompt || 'Wie lang ist das Bauteil?')}</div>${rulerSVG(step.mm)}<div class="eq">${fieldsHTML('[] cm [] mm')}</div>${KEYPAD}`;
    if (t === 'order') return `<div class="prompt">${esc(step.prompt || 'Sortiere: von kurz nach lang!')}</div>${step.img ? `<img class="qimg" src="${esc(step.img)}" alt="">` : ''}
      <div class="opts">${step.items.map((x, k) => `<button class="opt ord" data-i="${k}">${esc(x)}<i></i></button>`).join('')}</div>
      <button class="icon-btn dark" id="reset">↺ ${step.lang === 'en' ? 'again' : 'nochmal'}</button>`;
    return '';
  }

  const GAMES = window.SC_GAMES || {};   // Spiel-Schritte aus spiele.js (Noten fangen, Werkstatt, Memory …)
  const VISUALS = { rakete: { img: 'symbol-rakete', lbl: 'Rakete' }, tasche: { img: 'en-schoolbag', lbl: 'Schoolbag' }, planet: { img: 'planet-musik', lbl: 'Melodia' } };
  function rocketPanel(done, total, launch, kind) {
    const V = VISUALS[kind || 'rakete'], pct = Math.round(done / total * 100);
    return `<div class="rocketpanel ${launch ? 'launch' : ''} ${kind === 'tasche' ? 'bag' : ''} ${kind === 'planet' ? 'planet' : ''}">
      <div class="rk">${pic(V.img, '', 'rk-ghost')}${pic(V.img, '', 'rk-fill', `clip-path:inset(${100 - pct}% 0 0 0)`)}</div>
      <div class="rk-lbl">${V.lbl}: <b>${done}</b> / ${total}</div></div>`;
  }

  function missionView(p, m, i, total, practice) {
    const step = m.steps[i]; curGuide = p.guide;
    const say = practice ? (step.say || step.stageIntro || 'Üben!') : (i === 0 && m.intro ? m.intro + (step.stageIntro ? ' ' + step.stageIntro : '') : (step.stageIntro || step.say || (m.lang === 'en' ? 'Let’s go!' : 'Los geht’s!')));
    const stage = stageOf(m, i);
    view(`<div class="mhead" style="background:${p.color}">
        <button class="icon-btn" id="back">← Station</button><span>${esc(practice ? 'Üben' : m.title)}</span>
        <div class="bar"><i style="width:${Math.round(i / total * 100)}%"></i></div><span>${i + 1}/${total}</span><span id="saved" class="saved"></span>
      </div>
      <div class="screen mission ${GAMES[step.type] ? 'game' : ''}">
        <div class="mwrap ${m.visual ? 'has-rocket' : ''}">
          ${m.visual ? rocketPanel(i, total, false, m.visual) : ''}
          <div class="mright">
            ${guide(p.guide, say, false, GAMES[step.type] ? 100 : 120)}
            <div class="task">${stage ? `<div class="stage">${esc(stage)}</div>` : ''}${taskHTML(step)}</div>
          </div>
        </div>
      </div>`);
    document.getElementById('back').onclick = () => renderStation(false);
    return step;
  }

  // Arbeitsauftrag vorlesen (Sprechblase + Aufgabe); erst danach ist die Aufgabe bedienbar
  function instructionText() {
    const b = document.querySelector('.bubble .say'), pr = document.querySelector('.task .prompt');
    const a = b ? b.textContent.trim() : '', c = pr ? pr.textContent.trim() : '';
    return c && !a.includes(c) ? `${a} ${c}` : a;
  }
  function addRepeat(who, text) {
    const bub = document.querySelector('.bubble'); if (!bub || !text) return;
    bub.insertAdjacentHTML('beforeend', `<button class="rep" aria-label="Nochmal hören">${SPEAKER}</button>`);
    bub.querySelector('.rep').onclick = e => { e.stopPropagation(); if (!bub.classList.contains('talking')) talk(who, text); };
  }
  function wireStep(step, m, p, onRight, state) {
    const text = instructionText(), sid = screenId, task = document.querySelector('.task'), bub = document.querySelector('.bubble');
    addRepeat(p.guide, text);
    if (!text || !window.speechSynthesis) return wireStepNow(step, m, p, onRight, state);
    if (task) task.classList.add('reading'); if (bub) bub.classList.add('talking');
    talk(p.guide, text).then(() => {
      if (sid !== screenId) return;   // Bildschirm schon verlassen
      if (task) task.classList.remove('reading'); if (bub) bub.classList.remove('talking');
      wireStepNow(step, m, p, onRight, state);
    });
  }
  function wireStepNow(step, m, p, onRight, state) {
    const t = step.type || 'choose', L = m.lang === 'en' ? 'en' : 'de', sid = screenId;
    const later = (fn, ms) => setTimeout(() => { if (sid === screenId) fn(); }, ms);
    const sayEl = document.querySelector('.say');
    const right = () => { sayEl.textContent = pick(PRAISE[L]); setTimeout(onRight, 800); };
    const wrong = () => { stepWrong++; sayEl.textContent = step.tip || RETRY[L]; };
    let locked = false;
    stepStart();
    if (GAMES[t]) {
      const fig = document.querySelector('.guide .crewpic');
      let moodT = null;
      const ctx = {
        state, lang: L, save: queueSave,
        say: txt => { sayEl.textContent = txt; },
        wrong: tip => { stepWrong++; sayEl.textContent = tip || step.tip || RETRY[L]; },
        right: (txt, ms) => {
          if (locked) return; locked = true;
          sayEl.textContent = txt || pick(PRAISE[L]);
          const cur = $app.firstElementChild;   // nur weiter, wenn der Schritt noch angezeigt wird
          setTimeout(() => { if ($app.firstElementChild === cur) onRight(); }, ms == null ? 900 : ms);
        },
        mood: happy => {
          if (!fig || fig.tagName !== 'IMG') return;
          fig.src = `${IMG}${p.guide}-${happy ? 'freut-sich' : 'normal'}.png`;
          clearTimeout(moodT); if (happy) moodT = setTimeout(() => { fig.src = `${IMG}${p.guide}-normal.png`; }, 1800);
        },
        dance: on => { if (fig) fig.classList.toggle('dance', !!on); }
      };
      GAMES[t].wire(step, ctx);
      return;
    }
    if (t === 'listen') {
      const spk = document.getElementById('spk');
      spk.onclick = () => speak(step.word);
      later(() => speak(step.word), 350);
      document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (locked) return;
        if (+b.dataset.i === step.answer) { locked = true; b.classList.add('right'); right(); }
        else { b.classList.add('wrong'); wrong(); later(() => { b.classList.remove('wrong'); speak(step.word); }, 600); }
      });
    } else if (t === 'spell') {
      const letters = step.word.replace(/ /g, '').split(''), slots = [...document.querySelectorAll('.slot:not(.gap)')];
      let pos = 0;
      document.getElementById('spk').onclick = () => speak(step.word);
      document.querySelectorAll('.tile').forEach(b => b.onclick = () => {
        if (locked || b.classList.contains('used')) return;
        if (b.textContent === letters[pos]) {
          b.classList.add('used'); slots[pos].textContent = b.textContent; slots[pos].classList.add('ok'); pos++;
          if (pos === letters.length) { locked = true; speak(step.word); right(); }
        } else { b.classList.add('no'); wrong(); setTimeout(() => b.classList.remove('no'), 450); }
      });
    } else if (t === 'choose' || t === 'compare') {
      const ans = t === 'compare' ? ['<', '=', '>'].indexOf(step.answer) : step.answer;
      document.querySelectorAll('.opt').forEach(b => b.onclick = () => {
        if (locked) return;
        if (+b.dataset.i === ans) { locked = true; b.classList.add('right'); right(); }
        else { b.classList.add('wrong'); wrong(); setTimeout(() => b.classList.remove('wrong'), 600); }
      });
    } else if (t === 'input' || t === 'measure') {
      const fields = [...document.querySelectorAll('.field')];
      let act = 0;
      const mark = () => fields.forEach((f, k) => f.classList.toggle('act', k === act));
      fields.forEach((f, k) => f.onclick = () => { act = k; mark(); });
      mark();
      document.querySelectorAll('.key').forEach(b => b.onclick = () => {
        if (locked) return;
        const k = b.dataset.k, f = fields[act];
        if (k === 'ok') {
          let ok = true;
          fields.forEach((fl, n) => {
            const v = parseFloat(fl.textContent.replace(',', '.'));
            const good = fl.textContent !== '' && Math.abs(v - step.answers[n]) < 1e-9;
            fl.classList.toggle('bad', !good); fl.classList.toggle('good', good);
            if (!good) ok = false;
          });
          if (ok) { locked = true; right(); } else wrong();
          return;
        }
        f.classList.remove('bad', 'good');
        if (k === '⌫') f.textContent = f.textContent.slice(0, -1);
        else if (f.textContent.length < 6 && !(k === ',' && f.textContent.includes(','))) f.textContent += k;
      });
    } else if (t === 'order') {
      let seq = [];
      const btns = [...document.querySelectorAll('.opt.ord')];
      const draw = () => btns.forEach(b => { const n = seq.indexOf(+b.dataset.i); b.querySelector('i').textContent = n >= 0 ? n + 1 : ''; b.classList.toggle('picked', n >= 0); });
      document.getElementById('reset').onclick = () => { seq = []; draw(); btns.forEach(b => b.classList.remove('wrong')); };
      btns.forEach(b => b.onclick = () => {
        if (locked || seq.includes(+b.dataset.i)) return;
        seq.push(+b.dataset.i); draw();
        if (seq.length === btns.length) {
          if (seq.every((v, k) => v === step.order[k])) { locked = true; btns.forEach(x => x.classList.add('right')); right(); }
          else { btns.forEach(x => x.classList.add('wrong')); wrong(); setTimeout(() => { seq = []; draw(); btns.forEach(x => x.classList.remove('wrong')); }, 900); }
        }
      });
    }
  }

  function renderMission(pkey) {
    const p = PLANETS.find(x => x.key === pkey), m = MISSIONS[pkey];
    if (!m || m.locked) return renderStation(false);
    const st = missionState(m);
    if (st.done) return renderDone(p, m, true);
    if (st.step >= m.steps.length) return finishMission(p, m, st);
    if (m.steps[st.step].story && st.card !== st.step) return renderStory(p, m, st);
    if (!st.t0) st.t0 = today();
    const step = missionView(p, m, st.step, m.steps.length, false);
    wireStep(step, m, p, () => {
      stepDone(st, st.step);
      st.step++; me.data.stars++; queueSave();
      if (st.step >= m.steps.length) finishMission(p, m, st); else renderMission(pkey);
    }, st);
  }
  // Story-Karte vor jedem Kapitel (roter Faden der Mission)
  function renderStory(p, m, st) {
    const step = m.steps[st.step];
    view(`<div class="mhead" style="background:${p.color}"><button class="icon-btn" id="back">← Station</button><span>${esc(m.title)}</span>
        <div class="bar"><i style="width:${Math.round(st.step / m.steps.length * 100)}%"></i></div><span>${st.step + 1}/${m.steps.length}</span><span id="saved" class="saved"></span></div>
      <div class="screen story">
        <div class="storybox">
          ${m.visual ? rocketPanel(st.step, m.steps.length, false, m.visual) : ''}
          <div class="storyr"><div class="chap">${esc(step.stage || '')}</div>${guide(p.guide, step.story, st.step > 0, 150)}
          <div class="storybtns"><button class="icon-btn dark" id="slisten">${SPEAKER.replace('56%', '22').replace('56%', '22')} ${m.lang === 'en' ? 'Listen again' : 'Nochmal hören'}</button>
          <button class="big small" id="go" disabled>${m.lang === 'en' ? "Let's go!" : "Los geht's!"}</button></div></div>
        </div>
      </div>`);
    document.getElementById('back').onclick = () => renderStation(false);
    curGuide = p.guide;
    const go = document.getElementById('go'), sl = document.getElementById('slisten'), sid = screenId, bub = document.querySelector('.bubble');
    go.onclick = () => { if (go.disabled) return; st.card = st.step; queueSave(); renderMission(p.key); };
    const read = () => { if (bub) bub.classList.add('talking'); return talk(p.guide, step.story).then(() => { if (sid !== screenId) return; if (bub) bub.classList.remove('talking'); go.disabled = false; }); };
    sl.onclick = () => { if (!bub || !bub.classList.contains('talking')) read(); };
    if (window.speechSynthesis) setTimeout(() => { if (sid === screenId) read(); }, 300); else go.disabled = false;
  }
  function finishMission(p, m, st) {
    st.done = true; st.t1 = today();
    me.data.stars += (m.bonus || 5);
    me.data.badges[p.key] = (me.data.badges[p.key] || 0) + 1;
    queueSave();
    if (m.visual === 'rakete') {   // Rakete startet
      view(`<div class="screen" style="justify-content:center">${guide(p.guide, '3 … 2 … 1 … START!', true, 120)}${rocketPanel(m.steps.length, m.steps.length, true)}</div>`);
      setTimeout(() => { confetti(); renderDone(p, m, false); }, 2600);
    } else if (m.visual === 'tasche') {
      view(`<div class="screen" style="justify-content:center">${guide(p.guide, m.finale || 'Yippee! My schoolbag is full!', true, 120)}${rocketPanel(m.steps.length, m.steps.length, true, 'tasche')}</div>`);
      setTimeout(() => { confetti(); renderDone(p, m, false); }, 2400);
    } else if (m.visual === 'planet') {   // Planet erwacht, das eigene Lied spielt
      view(`<div class="screen finale-mu">${guide(p.guide, m.finale || 'Hörst du das?', true, 120)}
        <div class="fin">${rocketPanel(m.steps.length, m.steps.length, true, 'planet')}<div id="songview"></div></div>
        <button class="big small" id="weiter" style="visibility:hidden">Weiter</button></div>`);
      const go = () => { confetti(); renderDone(p, m, false); };
      document.getElementById('weiter').onclick = go;
      const sv = document.getElementById('songview'), fig = document.querySelector('.guide .crewpic');
      if (st.song && window.SC_MUSIC) {
        window.SC_MUSIC.showSong(sv, st.song);
        if (fig) fig.classList.add('dance');
        setTimeout(() => window.SC_MUSIC.playSong(sv, st.song, () => {
          if (fig) fig.classList.remove('dance');
          const w = document.getElementById('weiter'); if (w) w.style.visibility = 'visible';
        }), 900);
      } else setTimeout(go, 2600);
    } else { confetti(); renderDone(p, m, false); }
  }
  function renderDone(p, m, already) {
    const pf = ({ english: 'englisch', music: 'musik', maths: 'mathe' })[p.key];
    const text = already
      ? (m.lang === 'en' ? 'You did it already! A new mission is coming soon.' : 'Die hast du schon geschafft! Bald gibt es hier eine neue Mission.')
      : (m.outro || (m.lang === 'en' ? 'Mission complete! Thank you!' : 'Mission geschafft! Danke für deine Hilfe!'));
    view(`${topbar()}<div class="screen" style="justify-content:center">
      <div class="done-card">
        ${guide(p.guide, text, true, 170)}
        ${already ? '' : `<div class="reward">${pic('abzeichen-' + pf, '🏅', 'rewardpic')}<div><b>Neues Abzeichen!</b><br>+${m.bonus || 5} Bonus-Sterne <img class="st" src="img/symbol-stern.png" alt="Sterne"></div></div>`}
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
          <button class="big small" id="back"><img class="st" src="img/symbol-rakete.png" alt=""> Zur Station</button>
          ${already ? '<button class="icon-btn dark" id="again">Nochmal üben (ohne Sterne)</button>' : ''}
          ${m.studio ? '<button class="icon-btn dark" id="studio">Lied-Studio</button>' : ''}
        </div>
      </div></div>`);
    { curGuide = p.guide; const sid = screenId; setTimeout(() => { if (sid === screenId) talk(p.guide, text); }, 300); }
    document.getElementById('home').onclick = logout;
    document.getElementById('back').onclick = () => renderStation(false);
    const ag = document.getElementById('again');
    if (ag) ag.onclick = () => practice(p, m, 0);
    const sd = document.getElementById('studio');
    if (sd) sd.onclick = () => renderStudio(p, m);
  }
  // Lied-Studio: eigenes Lied anhören, ändern, speichern (ohne Sterne)
  function renderStudio(p, m) {
    const st = missionState(m);
    const step = { type: 'compose', studio: true, bars: 4, prompt: 'Dein Lied' };
    view(`<div class="mhead" style="background:${p.color}"><button class="icon-btn" id="back">← Station</button><span>Lied-Studio</span><span class="grow"></span><span id="saved" class="saved"></span></div>
      <div class="screen mission game"><div class="mwrap"><div class="mright">
        ${guide(p.guide, st.song ? 'Das ist dein Lied! Tippe auf Anhören – oder ändere es und speichere neu.' : 'Komponiere ein Lied und speichere es!', false, 100)}
        <div class="task">${taskHTML(step)}</div></div></div></div>`);
    document.getElementById('back').onclick = () => renderStation(false);
    wireStep(step, m, p, () => renderStation(false), st);
  }
  function practice(p, m, i) {
    if (i >= m.steps.length) return renderStation(false);
    const step = missionView(p, m, i, m.steps.length, true);
    wireStep(step, m, p, () => { stepDone(null); me.data.practice = (me.data.practice || 0) + 1; queueSave(); practice(p, m, i + 1); }, missionState(m));
  }

  // ---------- Sternenhimmel (ruhig) ----------
  (function stars() {
    const c = document.getElementById('stars'), x = c.getContext('2d');
    let pts = [];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function size() {
      c.width = innerWidth; c.height = innerHeight;
      pts = Array.from({ length: Math.round(innerWidth * innerHeight / 7000) }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 1.4 + .3, t: Math.random() * 6 }));
    }
    function paint() {
      x.clearRect(0, 0, c.width, c.height);
      for (const p of pts) { p.t += .006; x.globalAlpha = .5 + .4 * Math.abs(Math.sin(p.t)); x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
    }
    size(); addEventListener('resize', () => { size(); paint(); });
    if (calm) paint(); else (function tick() { paint(); requestAnimationFrame(tick); })();
  })();

  // Prüfansicht aller Kombinationen: Adresse mit #avatar-test öffnen
  function renderAvatarTest() {
    view(`<div class="screen"><h2>Avatar-Test: jede Figur mit jeder Kopfbedeckung</h2>
      <div style="display:grid;grid-template-columns:repeat(${LOOKS.hut.length},auto);gap:10px;justify-content:center">
      ${LOOKS.figur.map(fg => LOOKS.hut.map(h => avatarHTML({ figur: fg.id, hut: h.id, farbe: 'green', tier: h.id === 'kein' ? 'pinguin' : 'kein' }, 104)).join('')).join('')}
      </div></div>`);
  }

  if (location.hash === '#avatar-test') renderAvatarTest(); else renderStart();
})();
