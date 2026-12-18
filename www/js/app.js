/* Hola Pinoy - learn Spanish the Filipino way. Plain JS, no build step. */
(function () {
  'use strict';

  /* ======================= state ======================= */
  const STORE_KEY = 'holapinoy:v1';
  const DEFAULTS = {
    onboarded: false, name: '', lang: 'fil', showBoth: true, goal: 20, rate: 0.9, sounds: true,
    unlockAll: false, course: 'es',
    xp: 0, streak: 0, bestStreak: 0, lastDay: null, todayXp: 0, todayDay: null,
    done: {}, words: {}, learned: {}
  };
  let S = load();

  function load() {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); }
    catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } }

  const T = (k) => (STRINGS[S.lang] && STRINGS[S.lang][k]) || STRINGS.en[k] || k;

  /* ======================= course model ======================= */
  const COURSE = COURSES[S.course] || COURSES.es;
  const UNIT_COLORS = ['#4F46E5', '#0369A1', '#BE185D', '#C2410C', '#15803D', '#7E22CE', '#0F766E', '#B45309', '#1D4ED8', '#9D174D', '#6D28D9', '#047857'];
  const ALL_WORDS = [];
  const LESSONS = [];        // flat, in unlock order
  const UNITS = COURSE.units.map((u, ui) => {
    const words = u.words.map((w, wi) => {
      const o = { key: u.id + ':' + wi, unitId: u.id, es: w[0], en: w[1], fil: w[2], pron: w[3], cog: w[4] || null };
      ALL_WORDS.push(o);
      return o;
    });
    const parts = Math.ceil(words.length / 6);
    const size = Math.ceil(words.length / parts);
    const unit = { id: u.id, idx: ui, title: u.title, en: u.en, fil: u.fil, icon: u.icon, tip: u.tip, sentences: u.sentences || [], words, color: UNIT_COLORS[ui % UNIT_COLORS.length], lessons: [] };
    for (let i = 0; i < parts; i++) {
      unit.lessons.push({ key: u.id + ':' + i, unit, n: i + 1, review: false, words: words.slice(i * size, (i + 1) * size) });
    }
    unit.lessons.push({ key: u.id + ':r', unit, n: parts + 1, review: true, words });
    unit.lessons.forEach((l) => LESSONS.push(l));
    return unit;
  });
  const lessonByKey = (k) => LESSONS.find((l) => l.key === k);
  const wordByKey = (k) => ALL_WORDS.find((w) => w.key === k);

  function isUnlocked(lesson) {
    if (S.unlockAll) return true;
    const i = LESSONS.indexOf(lesson);
    return i === 0 || !!S.done[LESSONS[i - 1].key];
  }
  const nextLesson = () => LESSONS.find((l) => !S.done[l.key]) || null;
  const learnedWords = () => ALL_WORDS.filter((w) => S.learned[w.key]);
  const weakWords = () => learnedWords().filter((w) => { const s = S.words[w.key]; return s && s.wrong > 0 && (s.box || 0) < 2; });

  /* translations shown to the learner */
  const primary = (w) => (S.lang === 'fil' ? w.fil : w.en);
  const secondary = (w) => (S.showBoth ? (S.lang === 'fil' ? w.en : w.fil) : '');
  const unitName = (u) => (S.lang === 'fil' ? u.fil : u.en);

  /* ======================= utils ======================= */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const app = $('#app');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const dayStr = (d) => { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,…;:"]/g, ' ').replace(/\s+/g, ' ').trim();
  const stripArticle = (s) => s.replace(/^(el|la|los|las)\s+/i, '');

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2800);
  }

  /* ======================= streak & XP ======================= */
  function currentStreak() {
    return (S.lastDay === dayStr() || S.lastDay === yesterday()) ? S.streak : 0;
  }
  function todayXp() { return S.todayDay === dayStr() ? S.todayXp : 0; }
  function addXp(n) {
    const today = dayStr();
    if (S.lastDay !== today) {
      S.streak = S.lastDay === yesterday() ? S.streak + 1 : 1;
      S.lastDay = today;
    }
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    if (S.todayDay !== today) { S.todayDay = today; S.todayXp = 0; }
    S.todayXp += n;
    S.xp += n;
    save();
  }
  function recordWord(key, ok) {
    const s = S.words[key] || { right: 0, wrong: 0, box: 0 };
    if (ok) { s.right++; s.box = Math.min(5, (s.box || 0) + 1); } else { s.wrong++; s.box = 0; }
    S.words[key] = s;
  }

  /* ======================= audio: speech, sfx, haptics ======================= */
  const TTS = window.capacitorTextToSpeech && window.capacitorTextToSpeech.TextToSpeech;
  const Haptics = window.capacitorHaptics && window.capacitorHaptics.Haptics;
  const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  let ttsLang = COURSE.ttsLang;
  let voiceWarned = false;

  (async function pickVoice() {
    if (!TTS || !isNative) return;
    for (const lang of ['es-ES', 'es-US', 'es-MX', 'es']) {
      try { const r = await TTS.isLanguageSupported({ lang }); if (r && r.supported) { ttsLang = lang; return; } } catch (e) { return; }
    }
  })();

  function speak(text, slow) {
    const clean = String(text).replace(/\.\.\./g, '').replace(/\s*\/\s*/g, ', ');
    const rate = (S.rate || 0.9) * (slow ? 0.65 : 1);
    if (TTS) {
      TTS.speak({ text: clean, lang: ttsLang, rate, pitch: 1, volume: 1, category: 'playback' }).catch(() => {
        if (!voiceWarned) { voiceWarned = true; toast(T('noVoice')); }
      });
    } else if (window.speechSynthesis) {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = ttsLang; u.rate = rate;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
  }

  let actx = null;
  function tone(freqs, type, dur, gap) {
    if (!S.sounds) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime;
      freqs.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f;
        const st = t0 + i * gap;
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(0.18, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        o.connect(g).connect(actx.destination);
        o.start(st); o.stop(st + dur + 0.02);
      });
    } catch (e) { /* audio unavailable */ }
  }
  const sfx = {
    ok: () => { tone([660, 990], 'sine', 0.18, 0.09); buzz('LIGHT'); },
    bad: () => { tone([220, 180], 'triangle', 0.22, 0.1); buzz('HEAVY'); },
    done: () => tone([523, 659, 784, 1046], 'sine', 0.25, 0.11),
    tap: () => buzz('LIGHT')
  };
  function buzz(style) { if (Haptics && isNative) Haptics.impact({ style }).catch(() => {}); }

  /* ======================= router ======================= */
  const TABS = ['learn', 'practice', 'words', 'me'];
  let view = null;     // { on: {action: fn}, input?: fn, keydown?: fn }

  function go(path, replace) {
    const h = '#/' + path;
    if (location.hash === h) { route(); return; }
    if (replace) location.replace(h); else location.hash = h;
  }
  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const name = parts[0] || 'learn';
    if (!S.onboarded) return renderOnboarding();
    window.scrollTo(0, 0);
    switch (name) {
      case 'lesson': return startLesson(decodeURIComponent(parts[1] || ''));
      case 'quiz': return startPractice(parts[1]);
      case 'flash': return renderFlashcards();
      case 'cognates': return renderCognates();
      case 'practice': return renderPractice();
      case 'words': return renderWords();
      case 'me': return renderProfile();
      default: return renderHome();
    }
  }
  window.addEventListener('hashchange', () => { if (player && !location.hash.startsWith('#/lesson') && !location.hash.startsWith('#/quiz')) player = null; route(); });

  function mount(html, opts) {
    opts = opts || {};
    app.innerHTML = html;
    app.classList.toggle('no-tabs', !opts.tab);
    const bar = $('#tabbar');
    bar.hidden = !opts.tab;
    if (opts.tab) {
      const items = [['learn', 'book', T('tabLearn')], ['practice', 'dumbbell', T('tabPractice')], ['words', 'search', T('tabWords')], ['me', 'user', T('tabMe')]];
      bar.innerHTML = '<div class="tabs">' + items.map(([id, ic, lbl]) =>
        `<button class="tab" data-tab="${id}" ${opts.tab === id ? 'aria-current="page"' : ''}>${icon(ic, 24)}<span>${esc(lbl)}</span></button>`).join('') + '</div>';
    }
    document.documentElement.lang = S.lang === 'fil' ? 'fil' : 'en';
  }

  $('#tabbar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    const cur = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'learn';
    if (b.dataset.tab === cur) return;
    sfx.tap();
    go(b.dataset.tab, cur !== 'learn');
  });

  app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || !view || !view.on) return;
    const fn = view.on[el.dataset.act];
    if (fn) fn(el, e);
  });
  app.addEventListener('input', (e) => { if (view && view.input) view.input(e); });
  app.addEventListener('keydown', (e) => { if (view && view.keydown) view.keydown(e); });

  /* shared click handlers */
  const common = {
    say: (el) => speak(el.dataset.say, el.dataset.slow === '1')
  };

  /* ======================= sheets ======================= */
  function sheet(html, on) {
    const root = $('#sheet-root');
    root.innerHTML = `<div class="scrim" data-close="1"><div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div></div>`;
    const close = () => { root.innerHTML = ''; };
    root.onclick = (e) => {
      if (e.target.dataset.close) return close();
      const el = e.target.closest('[data-act]');
      if (el && !el.disabled && on && on[el.dataset.act]) { on[el.dataset.act](el, close); }
    };
    const first = root.querySelector('button');
    if (first) first.focus();
    return close;
  }
  function confirmSheet(title, body, yes, no, danger, onYes) {
    sheet(`<h2>${esc(title)}</h2><p class="muted" style="margin-bottom:20px">${esc(body)}</p>
      <div class="stack"><button class="btn ${danger ? 'red' : ''}" data-act="yes">${esc(yes)}</button>
      <button class="btn ghost" data-act="no">${esc(no)}</button></div>`,
      { yes: (el, close) => { close(); onYes(); }, no: (el, close) => close() });
  }
  function flagHtml(l, cls) {
    const dir = l.vertical ? 'v' : 'h';
    return `<span class="flag ${dir} ${cls || ''}" aria-hidden="true">${l.flag.map((c) => `<span style="background:${c}"></span>`).join('')}${l.dot ? `<i style="background:${l.dot}"></i>` : ''}</span>`;
  }
  function languageSheet() {
    sheet(`<h2>${esc(T('languages'))}</h2><div class="stack" style="gap:6px">` + LANGUAGES.map((l) =>
      `<button class="lang-opt ${l.id === S.course ? 'active' : ''}" ${l.ready ? '' : 'disabled'} data-act="lang">
        ${flagHtml(l)}<span style="flex:1">${esc(l.name)}<br><small class="muted">${esc(l.en)}</small></span>
        ${l.ready ? (l.id === S.course ? `<span class="soon" style="background:var(--primary);color:var(--on-primary)">${esc(T('learning'))}</span>` : '') : `<span class="soon">${esc(T('comingSoon'))}</span>`}
      </button>`).join('') + '</div>', { lang: (el, close) => close() });
  }

  /* ======================= onboarding ======================= */
  function renderOnboarding() {
    const d = { name: S.name, lang: S.lang, goal: S.goal };
    const draw = () => {
      mount(`<div class="onboard enter">
        <img class="logo" src="img/logo.png" alt="">
        <div><h1>${esc(T('welcomeTitle'))}</h1><p class="lead" style="margin-top:8px">${esc(T('welcomeBody'))}</p></div>
        <div><label class="field-label" for="nm">${esc(T('yourName'))}</label>
          <input id="nm" class="text-input" maxlength="24" autocomplete="given-name" placeholder="${esc(T('namePlaceholder'))}" value="${esc(d.name)}"></div>
        <div><span class="field-label">${esc(T('chooseLang'))}</span>
          <div class="choice-row two">
            <button class="choice" data-act="lang" data-v="fil" aria-pressed="${d.lang === 'fil'}">Filipino</button>
            <button class="choice" data-act="lang" data-v="en" aria-pressed="${d.lang === 'en'}">English</button>
          </div></div>
        <div><span class="field-label">${esc(T('dailyGoal'))}</span>
          <div class="choice-row">
            ${[[10, 'goalCasual'], [20, 'goalRegular'], [40, 'goalSerious']].map(([v, k]) =>
              `<button class="choice" data-act="goal" data-v="${v}" aria-pressed="${d.goal === v}">${esc(T(k))}<small>${v} ${esc(T('xpPerDay'))}</small></button>`).join('')}
          </div></div>
        <button class="btn green" data-act="start">${esc(T('start'))}</button>
      </div>`);
    };
    view = {
      on: {
        lang: (el) => { d.name = $('#nm').value; d.lang = S.lang = el.dataset.v; draw(); },
        goal: (el) => { d.name = $('#nm').value; d.goal = +el.dataset.v; draw(); },
        start: () => {
          S.name = $('#nm').value.trim(); S.lang = d.lang; S.goal = d.goal; S.onboarded = true; save();
          speak('¡Hola! ¡Vamos!');
          go('learn', true);
        }
      }
    };
    draw();
  }

  /* ======================= home / learn ======================= */
  function greeting() {
    const h = new Date().getHours();
    return T(h < 12 ? 'greetMorning' : h < 18 ? 'greetAfternoon' : 'greetEvening');
  }
  function goalRing(val, goal) {
    const r = 28, c = 2 * Math.PI * r, pct = Math.min(1, val / goal);
    return `<div class="ring"><svg width="64" height="64" viewBox="0 0 64 64"><circle class="track" cx="32" cy="32" r="${r}"/>
      <circle class="val" cx="32" cy="32" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/></svg>
      <div class="ring-ic">${icon(pct >= 1 ? 'trophy' : 'target', 24)}</div></div>`;
  }
  function topbar() {
    const lang = LANGUAGES.find((l) => l.id === S.course);
    const st = currentStreak();
    return `<div class="topbar">
      <button class="chip lang-chip" data-act="langs" aria-label="${esc(T('languages'))}">${flagHtml(lang)}${esc(COURSE.name)}</button>
      <span class="spacer"></span>
      <span class="chip flame ${st ? '' : 'off'}" title="${esc(T('streak'))}">${icon('flame', 20)}${st}</span>
      <span class="chip xp" title="XP">${icon('zap', 20)}${S.xp}</span>
    </div>`;
  }

  function renderHome() {
    const nxt = nextLesson();
    const tx = todayXp();
    const html = `${topbar()}
      <div class="stack enter">
        <div class="hello"><h1>${esc(greeting())}${S.name ? ', ' + esc(S.name) : ''}!</h1><p>${esc(T('appTagline'))}</p></div>
        <div class="card goal">${goalRing(tx, S.goal)}
          <div style="flex:1"><h3>${tx >= S.goal ? esc(T('goalDone')) : esc(T('dailyGoal'))}</h3>
          <p class="muted small" style="font-weight:700">${esc(T('today'))}: ${tx} / ${S.goal} XP · ${currentStreak()} ${esc(T('streak'))}</p></div>
        </div>
        ${UNITS.map((u) => unitCard(u, nxt)).join('')}
        <p class="muted small center" style="padding:8px 0">${esc(T('about'))}</p>
      </div>`;
    view = {
      on: Object.assign({}, common, {
        langs: () => languageSheet(),
        lesson: (el) => {
          const l = lessonByKey(el.dataset.key);
          if (!isUnlocked(l)) { toast(T('locked')); return; }
          sfx.tap();
          go('lesson/' + encodeURIComponent(l.key));
        }
      })
    };
    mount(html, { tab: 'learn' });
    // bring the current lesson into view on open
    const cur = $('.lesson-row.current');
    if (cur && LESSONS.indexOf(nxt) > 2) cur.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  function unitCard(u, nxt) {
    const doneCount = u.lessons.filter((l) => S.done[l.key]).length;
    const showTip = nxt && nxt.unit === u;
    return `<section class="unit" style="--u:${u.color}">
      <div class="unit-head"><div class="badge">${icon(u.icon, 26)}</div>
        <div style="flex:1;min-width:0"><div class="eyebrow">${esc(T('unit'))} ${u.idx + 1} · ${doneCount}/${u.lessons.length}</div>
        <h2>${esc(u.title)}</h2><div class="sub">${esc(unitName(u))}</div></div></div>
      <div class="unit-body">
        ${showTip ? `<div class="tip">${icon('bulb', 20)}<div><b>${esc(T('tipTitle'))}:</b> ${esc(u.tip[S.lang] || u.tip.en)}</div></div>` : ''}
        ${u.lessons.map((l) => {
          const done = !!S.done[l.key], open = isUnlocked(l), current = nxt === l;
          const cls = done ? 'done' : !open ? 'locked' : current ? 'current' : '';
          const label = l.review ? T('review') : T('lesson') + ' ' + l.n;
          const preview = l.review ? (u.sentences[0] ? u.sentences[0].es : '') : l.words.map((w) => w.es).join(', ');
          return `<button class="lesson-row ${cls}" data-act="lesson" data-key="${esc(l.key)}" aria-label="${esc(label)}${!open ? ' (locked)' : ''}">
            <span class="node">${done ? icon('check', 22) : !open ? icon('lock', 18) : l.review ? icon('star', 20) : l.n}</span>
            <span class="meta"><span class="title">${esc(label)}</span><span class="words" style="display:block">${esc(preview)}</span></span>
            ${open ? icon('chevron', 22, 'muted') : ''}
          </button>`;
        }).join('')}
      </div></section>`;
  }

  /* ======================= exercise builder ======================= */
  let exId = 0;
  function distractors(w, field, n, pool) {
    const seen = new Set([norm(field(w))]);
    const out = [];
    const candidates = shuffle(pool.filter((x) => x.unitId === w.unitId)).concat(shuffle(ALL_WORDS));
    for (const c of candidates) {
      const k = norm(field(c));
      if (seen.has(k)) continue;
      seen.add(k); out.push(c);
      if (out.length >= n) break;
    }
    return out;
  }
  function mc(type, w, pool) {
    const field = type === 'meaning' ? primary : (x) => x.es;
    const opts = shuffle([w].concat(distractors(w, field, 3, pool)));
    return { id: ++exId, type, w, opts, answer: opts.indexOf(w) };
  }
  function buildEx(sentence, unit) {
    const tokens = sentence.es.split(/\s+/).map((t) => t.replace(/[¿?¡!.,]/g, '')).filter(Boolean);
    const have = new Set(tokens.map((t) => t.toLowerCase()));
    const extra = [];
    for (const w of shuffle(unit.words)) {
      const t = stripArticle(w.es).replace(/[¿?¡!.,]/g, '');
      if (t.includes(' ') || have.has(t.toLowerCase())) continue;
      extra.push(t); have.add(t.toLowerCase());
      if (extra.length >= 3) break;
    }
    return { id: ++exId, type: 'build', s: sentence, tokens, tiles: shuffle(tokens.concat(extra)) };
  }
  const typeable = (w) => !w.es.includes('...') && w.es.length <= 18;

  function lessonQueue(lesson) {
    const W = lesson.words, unit = lesson.unit, q = [];
    if (!lesson.review) {
      W.forEach((w, i) => {
        q.push({ id: ++exId, type: 'teach', w });
        if (i > 0) q.push(mc('meaning', W[i - 1], W));
      });
      q.push(mc('meaning', W[W.length - 1], W));
      q.push({ id: ++exId, type: 'match', words: shuffle(W).slice(0, 5) });
      shuffle(W).forEach((w) => q.push(mc(Math.random() < 0.5 ? 'spanish' : 'listen', w, W)));
      if (unit.sentences.length) q.push(buildEx(unit.sentences[(lesson.n - 1) % unit.sentences.length], unit));
      const t = shuffle(W.filter(typeable))[0];
      if (t) q.push({ id: ++exId, type: 'type', w: t });
    } else {
      const sample = shuffle(W).slice(0, 8);
      sample.forEach((w) => q.push(mc(pick(['meaning', 'spanish', 'listen']), w, W)));
      q.splice(3, 0, { id: ++exId, type: 'match', words: shuffle(W).slice(0, 5) });
      unit.sentences.forEach((s) => q.push(buildEx(s, unit)));
      shuffle(W.filter(typeable)).slice(0, 2).forEach((w) => q.push({ id: ++exId, type: 'type', w }));
    }
    return q;
  }
  function practiceQueue(words) {
    const q = shuffle(words).slice(0, 10).map((w) => {
      const t = pick(typeable(w) ? ['meaning', 'spanish', 'listen', 'type'] : ['meaning', 'spanish', 'listen']);
      return t === 'type' ? { id: ++exId, type: 'type', w } : mc(t, w, words);
    });
    if (words.length >= 4) q.splice(Math.min(4, q.length), 0, { id: ++exId, type: 'match', words: shuffle(words).slice(0, 5) });
    return q;
  }

  /* ======================= lesson player ======================= */
  let player = null;

  function startLesson(key) {
    const lesson = lessonByKey(key);
    if (!lesson || !isUnlocked(lesson)) return go('learn', true);
    if (player && player.key === key) return drawStep();
    player = newPlayer({ key, lesson, queue: lessonQueue(lesson) });
    drawStep();
  }
  function startPractice(kind) {
    if (player && player.practice === kind) return drawStep();
    const words = kind === 'weak' ? weakWords() : learnedWords();
    if (!words.length) { toast(T(kind === 'weak' ? 'noWeak' : 'needWords')); return go('practice', true); }
    player = newPlayer({ practice: kind, queue: practiceQueue(words) });
    drawStep();
  }
  function newPlayer(o) {
    return Object.assign({ pos: 0, graded: {}, startedAt: Date.now(), state: 'idle', sel: null, built: [], typed: '' }, o);
  }

  function drawStep() {
    const p = player;
    if (p.pos >= p.queue.length) return drawResults();
    const ex = p.queue[p.pos];
    p.state = 'idle'; p.sel = null; p.built = []; p.typed = ''; p.match = null;
    const pct = Math.round((p.pos / p.queue.length) * 100);
    mount(`<div class="player">
      <div class="player-top">
        <button class="icon-btn" data-act="quit" aria-label="Close">${icon('x', 28)}</button>
        <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
      </div>
      <div class="player-body enter" id="body">${exerciseHtml(ex)}</div>
      <div class="footer" id="footer">${footerHtml(ex)}</div>
    </div>`);
    view = { on: Object.assign({}, common, playerHandlers), input: playerInput, keydown: playerKey };
    if (ex.type === 'teach' || ex.type === 'meaning' || ex.type === 'listen') setTimeout(() => speak(ex.w.es), 250);
    if (ex.type === 'type') { const ta = $('#ta'); if (ta) setTimeout(() => ta.focus(), 300); }
  }

  function wordHead(w, big) {
    return `<div class="q-word"><button class="speak ${big ? '' : 'sm'}" data-act="say" data-say="${esc(w.es)}" aria-label="${esc(T('tapToHear'))}">${icon('volume', big ? 30 : 22)}</button>
      <div><div class="es">${esc(w.es)}</div><div class="pron">${esc(w.pron)}</div></div></div>`;
  }
  function optLabel(w, esOpt) {
    if (esOpt) return esc(w.es);
    const sec = secondary(w);
    return `<span>${esc(primary(w))}${sec ? `<br><small class="muted" style="font-weight:600">${esc(sec)}</small>` : ''}</span>`;
  }

  function exerciseHtml(ex) {
    const w = ex.w;
    switch (ex.type) {
      case 'teach':
        return `<div class="pill-new">${icon('sparkles', 16)} ${esc(T('newWord'))}</div>
          <div class="card teach">
            <button class="speak lg" data-act="say" data-say="${esc(w.es)}" aria-label="${esc(T('tapToHear'))}">${icon('volume', 48)}</button>
            <div class="es">${esc(w.es)}</div>
            <div class="pron">/ ${esc(w.pron)} /</div>
            <div><div class="tr">${esc(primary(w))}</div>${secondary(w) ? `<div class="tr2">${esc(secondary(w))}</div>` : ''}</div>
            ${w.cog ? `<span class="kilala">${icon('sparkles', 18)} ${esc(T('youKnowIt'))} ${esc(T('youKnowItLong'))} <b>${esc(w.cog)}</b></span>` : ''}
            <button class="btn ghost" style="width:auto;min-height:44px;font-size:16px" data-act="say" data-say="${esc(w.es)}" data-slow="1">${icon('clock', 18)} ${esc(T('slow'))}</button>
          </div>`;
      case 'meaning':
        return `<h2 class="prompt-label">${esc(T('qMeaning'))}</h2>${wordHead(w, true)}
          <div class="options">${ex.opts.map((o, i) => `<button class="opt" data-act="opt" data-i="${i}"><span class="k">${i + 1}</span>${optLabel(o)}</button>`).join('')}</div>`;
      case 'spanish':
        return `<h2 class="prompt-label">${esc(T('qSpanish'))}</h2>
          <div class="q-native">${esc(primary(w))}${secondary(w) ? `<div class="muted" style="font-size:18px">${esc(secondary(w))}</div>` : ''}</div>
          <div class="options">${ex.opts.map((o, i) => `<button class="opt es-opt" data-act="opt" data-i="${i}"><span class="k">${i + 1}</span>${optLabel(o, true)}</button>`).join('')}</div>`;
      case 'listen':
        return `<h2 class="prompt-label">${esc(T('qListen'))}</h2>
          <div class="row" style="justify-content:center;gap:18px;padding:8px 0">
            <button class="speak lg" data-act="say" data-say="${esc(w.es)}" aria-label="${esc(T('tapToHear'))}">${icon('volume', 48)}</button>
            <button class="speak" style="background:var(--primary-soft);color:var(--primary);box-shadow:0 5px 0 var(--border)" data-act="say" data-say="${esc(w.es)}" data-slow="1" aria-label="${esc(T('slow'))}">${icon('clock', 26)}</button>
          </div>
          <div class="options">${ex.opts.map((o, i) => `<button class="opt es-opt" data-act="opt" data-i="${i}"><span class="k">${i + 1}</span>${optLabel(o, true)}</button>`).join('')}</div>`;
      case 'match': {
        const L = player.match ? player.match.left : shuffle(ex.words), R = player.match ? player.match.right : shuffle(ex.words);
        if (!player.match) player.match = { pick: null, left: L, right: R, done: 0, mistakes: 0 };
        let html = '';
        for (let i = 0; i < L.length; i++) {
          html += `<button class="opt es-opt" data-act="m" data-side="L" data-k="${esc(L[i].key)}">${esc(L[i].es)}</button>`;
          html += `<button class="opt" data-act="m" data-side="R" data-k="${esc(R[i].key)}">${esc(primary(R[i]))}</button>`;
        }
        return `<h2 class="prompt-label">${esc(T('qMatch'))}</h2><div class="match">${html}</div>`;
      }
      case 'build': {
        const s = ex.s;
        const nat = S.lang === 'fil' ? s.fil : s.en, other = S.lang === 'fil' ? s.en : s.fil;
        return `<h2 class="prompt-label">${esc(T('qBuild'))}</h2>
          <div class="card"><div style="font-weight:800;font-size:19px">${esc(nat)}</div>${S.showBoth ? `<div class="muted small" style="font-weight:600">${esc(other)}</div>` : ''}</div>
          <div class="answer-line" id="line" aria-label="${esc(T('tapWords'))}"></div>
          <div class="bank" id="bank">${ex.tiles.map((t, i) => `<button class="tile" data-act="tile" data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
      }
      case 'type':
        return `<h2 class="prompt-label">${esc(T('qType'))}</h2>
          <div class="q-native">${esc(primary(w))}${secondary(w) ? `<div class="muted" style="font-size:18px">${esc(secondary(w))}</div>` : ''}</div>
          <textarea id="ta" class="type-input" rows="2" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(T('typeHere'))}" aria-label="${esc(T('typeHere'))}"></textarea>
          <div class="accent-keys">${['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'].map((c) => `<button data-act="key" data-c="${c}" aria-label="${c}">${c}</button>`).join('')}</div>
          <p class="muted small" style="font-weight:700">${esc(T('accentHint'))}</p>`;
    }
    return '';
  }

  function footerHtml(ex) {
    if (ex.type === 'teach') return `<button class="btn" data-act="next">${esc(T('next'))}</button>`;
    if (ex.type === 'match') return `<button class="btn" disabled>${esc(T('check'))}</button>`;
    return `<button class="btn" id="checkBtn" data-act="check" disabled>${esc(T('check'))}</button>`;
  }
  function setCheckEnabled(on) { const b = $('#checkBtn'); if (b) b.disabled = !on; }

  function showFeedback(ok, detail) {
    const p = player, ex = p.queue[p.pos];
    p.state = 'answered';
    let ans = '';
    if (!ok || detail) {
      if (ex.type === 'build') ans = ex.s.es;
      else if (ex.type === 'meaning') ans = primary(ex.w);
      else if (ex.w) ans = ex.w.es;
    }
    const f = $('#footer');
    f.className = 'footer ' + (ok ? 'ok' : 'bad');
    f.innerHTML = `<div class="feedback bounce"><div class="fb-ic">${icon(ok ? 'check' : 'x', 26)}</div>
      <div><h3>${esc(T(ok ? 'correct' : 'wrong'))}</h3>${ans ? `<p>${ok && detail ? esc(detail) + ' ' : esc(T('correctAnswer')) + ' '}<b>${esc(ans)}</b></p>` : ''}</div></div>
      <button class="btn ${ok ? 'green' : 'red'}" data-act="next">${esc(T('next'))}</button>`;
    (ok ? sfx.ok : sfx.bad)();
    if (!ok) { const b = $('#body'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
    // grade first attempt only; wrong answers come back later
    if (!(ex.id in p.graded)) p.graded[ex.id] = ok;
    if (ex.w) recordWord(ex.w.key, ok);
    if (!ok) p.queue.push(Object.assign({}, ex, { opts: ex.opts ? shuffle(ex.opts) : undefined, tiles: ex.tiles ? shuffle(ex.tiles) : undefined }));
    if (ok && (ex.type === 'listen' || ex.type === 'spanish' || ex.type === 'type' || ex.type === 'build')) speak(ex.type === 'build' ? ex.s.es : ex.w.es);
    $('#footer .btn').focus({ preventScroll: true });
    save();
  }

  const playerHandlers = {
    quit: () => {
      confirmSheet(T('quitTitle'), T('quitBody'), T('quitYes'), T('quitNo'), true, () => { player = null; history.back(); });
    },
    next: () => { player.pos++; drawStep(); },
    opt: (el) => {
      if (player.state === 'answered') return;
      app.querySelectorAll('.opt').forEach((b) => b.classList.remove('sel'));
      el.classList.add('sel');
      player.sel = +el.dataset.i;
      const ex = player.queue[player.pos];
      if (ex.type !== 'meaning') speak(ex.opts[player.sel].es);
      sfx.tap();
      setCheckEnabled(true);
    },
    check: () => {
      const p = player, ex = p.queue[p.pos];
      if (p.state === 'answered') return;
      if (ex.opts) {
        const ok = p.sel === ex.answer;
        app.querySelectorAll('.opt').forEach((b) => {
          const i = +b.dataset.i;
          b.disabled = true;
          if (i === ex.answer) b.classList.add('ok'); else if (i === p.sel) b.classList.add('bad');
        });
        showFeedback(ok);
      } else if (ex.type === 'build') {
        const got = p.built.map((i) => ex.tiles[i]).join(' ');
        app.querySelectorAll('.tile').forEach((b) => { b.disabled = true; });
        showFeedback(norm(got) === norm(ex.tokens.join(' ')));
      } else if (ex.type === 'type') {
        const v = $('#ta').value;
        const ta = $('#ta'); ta.disabled = true;
        const target = ex.w.es;
        const ok = norm(v) === norm(target) || norm(v) === norm(stripArticle(target));
        const loose = (x) => x.toLowerCase().replace(/[¿?¡!.,…]/g, '').replace(/\s+/g, ' ').trim();
        const exact = loose(v) === loose(target) || loose(v) === loose(stripArticle(target));
        showFeedback(ok, ok && !exact ? (S.lang === 'fil' ? 'Tingnan ang tuldik:' : 'Watch the accents:') : '');
      }
    },
    tile: (el) => {
      const p = player;
      if (p.state === 'answered') return;
      const i = +el.dataset.i;
      sfx.tap();
      if (el.closest('#bank')) {
        if (el.classList.contains('used')) return;
        el.classList.add('used');
        p.built.push(i);
        speak(el.textContent);
      } else {
        p.built = p.built.filter((x) => x !== i);
        const src = $(`#bank .tile[data-i="${i}"]`);
        if (src) src.classList.remove('used');
      }
      const ex = p.queue[p.pos];
      $('#line').innerHTML = p.built.map((x) => `<button class="tile" data-act="tile" data-i="${x}">${esc(ex.tiles[x])}</button>`).join('');
      setCheckEnabled(p.built.length > 0);
    },
    key: (el) => {
      const ta = $('#ta');
      if (!ta || ta.disabled) return;
      const s = ta.selectionStart, e = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + el.dataset.c + ta.value.slice(e);
      ta.focus(); ta.selectionStart = ta.selectionEnd = s + el.dataset.c.length;
      setCheckEnabled(ta.value.trim().length > 0);
    },
    m: (el) => {
      const p = player, m = p.match, ex = p.queue[p.pos];
      if (!m || el.classList.contains('ok') || el.classList.contains('gone')) return;
      const side = el.dataset.side, key = el.dataset.k;
      if (side === 'L') speak(wordByKey(key).es);
      if (!m.pick || m.pick.side === side) {
        app.querySelectorAll('.match .opt.sel').forEach((b) => b.classList.remove('sel'));
        el.classList.add('sel');
        m.pick = { side, key, el };
        sfx.tap();
        return;
      }
      const a = m.pick.el, b = el;
      m.pick = null;
      a.classList.remove('sel');
      if (a.dataset.k === b.dataset.k) {
        a.classList.add('ok'); b.classList.add('ok');
        sfx.tap();
        setTimeout(() => { a.classList.add('gone'); b.classList.add('gone'); }, 350);
        if (++m.done === ex.words.length) {
          ex.words.forEach((w) => recordWord(w.key, true));
          setTimeout(() => {
            p.state = 'answered';
            if (!(ex.id in p.graded)) p.graded[ex.id] = m.mistakes === 0;
            const f = $('#footer');
            f.className = 'footer ok';
            f.innerHTML = `<div class="feedback bounce"><div class="fb-ic">${icon('check', 26)}</div><div><h3>${esc(T('correct'))}</h3></div></div>
              <button class="btn green" data-act="next">${esc(T('next'))}</button>`;
            sfx.ok();
          }, 400);
        }
      } else {
        m.mistakes++;
        a.classList.add('bad'); b.classList.add('bad');
        sfx.bad();
        setTimeout(() => { a.classList.remove('bad'); b.classList.remove('bad'); }, 500);
      }
    }
  };
  function playerInput(e) {
    if (e.target.id === 'ta') setCheckEnabled(e.target.value.trim().length > 0);
  }
  function playerKey(e) {
    if (!player) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (player.state === 'answered') return playerHandlers.next();
      const b = $('#checkBtn');
      if (b && !b.disabled) return playerHandlers.check();
      const nb = $('#footer [data-act="next"]');
      if (nb) playerHandlers.next();
      return;
    }
    if (player.state !== 'answered' && e.target.tagName !== 'TEXTAREA' && /^[1-4]$/.test(e.key)) {
      const o = $(`.opt[data-i="${+e.key - 1}"]`);
      if (o) playerHandlers.opt(o);
    }
  }

  function drawResults() {
    const p = player;
    const ids = Object.keys(p.graded);
    const right = ids.filter((k) => p.graded[k]).length;
    const acc = ids.length ? Math.round((right / ids.length) * 100) : 100;
    const perfect = acc === 100;
    const lesson = p.lesson;
    let xp = lesson ? (lesson.review ? 15 : 10) : 5;
    if (perfect) xp += 5;
    if (!p.finished) {
      p.finished = true;
      if (lesson) {
        S.done[lesson.key] = { acc, at: Date.now() };
        lesson.words.forEach((w) => { S.learned[w.key] = 1; });
      }
      addXp(xp);
      sfx.done();
    }
    const secs = Math.round((Date.now() - p.startedAt) / 1000);
    const time = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0');
    mount(`<div class="player"><div class="results enter">
      <div class="trophy bounce">${icon(perfect ? 'trophy' : 'star', 64)}</div>
      <div><h1>${esc(T(perfect ? 'perfect' : 'lessonComplete'))}</h1>
      <p class="muted" style="font-weight:700;margin-top:6px">${lesson ? esc(lesson.unit.title) + ' · ' + esc(lesson.review ? T('review') : T('lesson') + ' ' + lesson.n) : esc(T('practiceTitle'))}</p></div>
      <div class="stat-grid">
        <div class="stat" style="--c:var(--sun-ink)"><div class="lbl">${esc(T('earned'))}</div><div class="v">${icon('zap', 20)}${xp}</div></div>
        <div class="stat" style="--c:var(--accent)"><div class="lbl">${esc(T('accuracy'))}</div><div class="v">${icon('target', 20)}${acc}%</div></div>
        <div class="stat" style="--c:var(--primary)"><div class="lbl">${esc(T('time'))}</div><div class="v">${icon('clock', 20)}${time}</div></div>
      </div>
      <div class="chip flame" style="font-size:17px">${icon('flame', 22)} ${currentStreak()} ${esc(T('streak'))}</div>
    </div>
    <div class="footer"><button class="btn green" data-act="home">${esc(T('backHome'))}</button></div></div>`);
    view = { on: { home: () => { player = null; history.back(); } }, keydown: (e) => { if (e.key === 'Enter') { player = null; history.back(); } } };
  }

  /* ======================= practice ======================= */
  function renderPractice() {
    const learned = learnedWords().length, weak = weakWords().length, cog = ALL_WORDS.filter((w) => w.cog).length;
    const feat = (act, ic, color, title, body, count, disabled) =>
      `<button class="card feature" data-act="${act}" style="--c:${color}" ${disabled ? 'aria-disabled="true"' : ''}>
        <span class="fi">${icon(ic, 28)}</span><span style="flex:1"><h3>${esc(T(title))}</h3><p>${esc(T(body))}</p></span>
        <span class="count">${count}</span></button>`;
    mount(`<div class="stack enter">
      <h1 class="page-title">${esc(T('practiceTitle'))}</h1>
      ${feat('flash', 'layers', '#4F46E5', 'flashcards', 'flashcardsBody', learned)}
      ${feat('quick', 'shuffle', '#0369A1', 'quickQuiz', 'quickQuizBody', Math.min(10, learned))}
      ${feat('weak', 'refresh', '#BE185D', 'weakWords', 'weakWordsBody', weak)}
      ${feat('cog', 'sparkles', '#B45309', 'cognates', 'cognatesBody', cog)}
    </div>`, { tab: 'practice' });
    view = {
      on: {
        flash: () => learned ? go('flash') : toast(T('needWords')),
        quick: () => learned ? go('quiz/quick') : toast(T('needWords')),
        weak: () => weak ? go('quiz/weak') : toast(learned ? T('noWeak') : T('needWords')),
        cog: () => go('cognates')
      }
    };
  }

  function renderFlashcards() {
    const deck = shuffle(learnedWords()).sort((a, b) => ((S.words[a.key] || {}).box || 0) - ((S.words[b.key] || {}).box || 0)).slice(0, 20);
    if (!deck.length) return go('practice', true);
    let i = 0, flipped = false;
    const draw = () => {
      if (i >= deck.length) {
        mount(`<div class="player"><div class="results enter"><div class="trophy bounce">${icon('layers', 60)}</div>
          <h1>${esc(T('cardsDone'))}</h1></div><div class="footer"><button class="btn green" data-act="back">${esc(T('next'))}</button></div></div>`);
        sfx.done();
        return;
      }
      const w = deck[i];
      const pct = Math.round((i / deck.length) * 100);
      mount(`<div class="player">
        <div class="player-top"><button class="icon-btn" data-act="back" aria-label="Close">${icon('x', 28)}</button>
          <div class="progress-bar"><i style="width:${pct}%"></i></div><span class="muted" style="font-weight:800">${i + 1}/${deck.length}</span></div>
        <div class="player-body">
          <div class="flash-wrap"><div class="flash ${flipped ? 'flipped' : ''}" id="card" data-act="flip" role="button" tabindex="0" aria-label="${esc(T('flipHint'))}">
            <div class="card face"><div class="es">${esc(w.es)}</div><div class="muted" style="font-weight:700">${esc(w.pron)}</div>
              <button class="speak" data-act="say" data-say="${esc(w.es)}" aria-label="${esc(T('tapToHear'))}">${icon('volume', 28)}</button>
              <p class="muted small" style="font-weight:700">${esc(T('flipHint'))}</p></div>
            <div class="card face back"><div class="tr">${esc(primary(w))}</div>${secondary(w) ? `<div class="muted" style="font-weight:700">${esc(secondary(w))}</div>` : ''}
              ${w.cog ? `<span class="kilala">${icon('sparkles', 18)} ${esc(T('youKnowItLong'))} <b>${esc(w.cog)}</b></span>` : ''}</div>
          </div></div>
        </div>
        <div class="footer"><div class="choice-row two">
          <button class="btn red" data-act="again">${icon('refresh', 20)} ${esc(T('again'))}</button>
          <button class="btn green" data-act="got">${icon('check', 20)} ${esc(T('gotIt'))}</button></div></div>
      </div>`);
      if (!flipped) setTimeout(() => speak(w.es), 200);
    };
    const advance = (ok) => { recordWord(deck[i].key, ok); save(); (ok ? sfx.ok : sfx.tap)(); if (!ok) deck.push(deck[i]); i++; flipped = false; draw(); };
    view = {
      on: {
        say: (el, e) => { e.stopPropagation(); common.say(el); },
        flip: () => { flipped = !flipped; $('#card').classList.toggle('flipped', flipped); sfx.tap(); },
        again: () => advance(false),
        got: () => advance(true),
        back: () => history.back()
      },
      keydown: (e) => { if (e.target.id === 'card' && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); view.on.flip(); } }
    };
    draw();
  }

  function renderCognates() {
    const list = ALL_WORDS.filter((w) => w.cog);
    mount(`<div class="topbar"><button class="icon-btn" data-act="back" aria-label="Back">${icon('x', 26)}</button>
      <h1 class="page-title" style="margin:0">${esc(T('cognates'))}</h1></div>
      <div class="stack"><div class="tip">${icon('sparkles', 20)}<div>${esc(T('cognatesBody'))} - ${list.length}!</div></div>
      <div class="word-list">${list.map(wordItem).join('')}</div></div>`);
    view = { on: Object.assign({}, common, { back: () => history.back() }) };
  }

  /* ======================= dictionary ======================= */
  function wordItem(w) {
    const sec = secondary(w);
    return `<div class="word-item"><button class="speak sm" data-act="say" data-say="${esc(w.es)}" aria-label="${esc(T('tapToHear'))} ${esc(w.es)}">${icon('volume', 20)}</button>
      <div class="meta"><div class="es">${esc(w.es)}</div><div class="tr">${esc(primary(w))}${sec ? ' · ' + esc(sec) : ''}</div>
      ${w.cog ? `<span class="tag">${esc(T('youKnowIt'))} ${esc(w.cog)}</span>` : ''}</div></div>`;
  }
  let wordsFilter = 'all', wordsQuery = '';
  function renderWords() {
    mount(`<div class="stack">
      <h1 class="page-title">${esc(T('wordsTitle'))}</h1>
      <label class="search">${icon('search', 22, 'muted')}<span class="sr-only">${esc(T('search'))}</span>
        <input id="q" type="search" placeholder="${esc(T('search'))}" value="${esc(wordsQuery)}" autocomplete="off"></label>
      <div class="seg" role="group">${[['all', T('all')], ['learned', T('learned')], ['cog', T('youKnowIt')]].map(([v, l]) =>
        `<button data-act="filter" data-v="${v}" aria-pressed="${wordsFilter === v}">${esc(l)}</button>`).join('')}</div>
      <div id="wl"></div></div>`, { tab: 'words' });
    view = {
      on: Object.assign({}, common, {
        filter: (el) => { wordsFilter = el.dataset.v; app.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', b === el)); drawList(); }
      }),
      input: (e) => { if (e.target.id === 'q') { wordsQuery = e.target.value; drawList(); } }
    };
    drawList();
  }
  function drawList() {
    const q = norm(wordsQuery);
    let html = '';
    UNITS.forEach((u) => {
      const items = u.words.filter((w) =>
        (wordsFilter === 'all' || (wordsFilter === 'learned' && S.learned[w.key]) || (wordsFilter === 'cog' && w.cog)) &&
        (!q || norm(w.es + ' ' + w.en + ' ' + w.fil + ' ' + (w.cog || '')).includes(q)));
      if (items.length) html += `<div class="group-label">${esc(u.title)} · ${esc(unitName(u))}</div><div class="word-list">${items.map(wordItem).join('')}</div>`;
    });
    $('#wl').innerHTML = html || `<p class="muted center" style="padding:40px 0;font-weight:700">${esc(T('noResults'))}</p>`;
  }

  /* ======================= profile ======================= */
  function renderProfile() {
    const sw = (act, on, label) => `<div class="setting"><span class="lbl" id="l-${act}">${esc(label)}</span>
      <button class="switch" role="switch" aria-checked="${on}" aria-labelledby="l-${act}" data-act="${act}"></button></div>`;
    const stat = (ic, c, v, l) => `<div class="card stat-card" style="--c:${c}">${icon(ic, 28)}<div><b>${v}</b><span>${esc(T(l))}</span></div></div>`;
    mount(`<div class="stack enter">
      <div class="row"><div class="avatar">${esc((S.name || 'A').charAt(0).toUpperCase())}</div>
        <div><h1 class="page-title" style="margin:0">${esc(S.name || 'Amigo')}</h1><p class="muted" style="font-weight:700">${esc(T('learning'))}: ${esc(COURSE.name)} · ${esc(COURSE.nameEn)}</p></div></div>
      <div class="stats4">
        ${stat('zap', 'var(--sun-ink)', S.xp, 'totalXp')}
        ${stat('flame', '#EA580C', S.bestStreak, 'bestStreak')}
        ${stat('book', 'var(--primary)', learnedWords().length, 'wordsLearned')}
        ${stat('trophy', 'var(--accent)', Object.keys(S.done).length, 'lessonsCompleted')}
      </div>
      <div class="card"><h2 style="font-size:22px;margin-bottom:6px">${esc(T('settings'))}</h2>
        <div class="setting"><span class="lbl">${esc(T('appLanguage'))}</span>
          <div class="seg" style="flex:none">
            <button data-act="ui" data-v="fil" aria-pressed="${S.lang === 'fil'}">Filipino</button>
            <button data-act="ui" data-v="en" aria-pressed="${S.lang === 'en'}">English</button></div></div>
        ${sw('both', S.showBoth, T('showBoth'))}
        <div class="setting"><span class="lbl">${esc(T('speechRate'))}</span>
          <div class="seg" style="flex:none">
            <button data-act="rate" data-v="0.7" aria-pressed="${S.rate < 0.8}">${esc(T('slow'))}</button>
            <button data-act="rate" data-v="0.9" aria-pressed="${S.rate >= 0.8}">${esc(T('normal'))}</button></div></div>
        <div class="setting"><span class="lbl">${esc(T('dailyGoal'))}</span>
          <div class="seg" style="flex:none">${[10, 20, 40].map((v) => `<button data-act="goal" data-v="${v}" aria-pressed="${S.goal === v}">${v}</button>`).join('')}</div></div>
        ${sw('sounds', S.sounds, T('sounds'))}
        ${sw('unlock', S.unlockAll, T('unlockAll'))}
        <div class="setting"><span class="lbl">${esc(T('languages'))}</span><button class="chip" data-act="langs">${icon('globe', 18)} ${esc(COURSE.name)}</button></div>
        <div class="setting"><button class="link-danger" data-act="reset">${esc(T('resetProgress'))}</button></div>
      </div>
      <p class="muted small center">Hola Pinoy v1.0 · ${esc(T('about'))}</p>
    </div>`, { tab: 'me' });
    const set = (k, v) => { S[k] = v; save(); renderProfile(); };
    view = {
      on: {
        ui: (el) => set('lang', el.dataset.v),
        both: () => set('showBoth', !S.showBoth),
        rate: (el) => { set('rate', +el.dataset.v); speak('Hola, ¿cómo estás?'); },
        goal: (el) => set('goal', +el.dataset.v),
        sounds: () => set('sounds', !S.sounds),
        unlock: () => set('unlockAll', !S.unlockAll),
        langs: () => languageSheet(),
        reset: () => confirmSheet(T('resetProgress'), T('resetConfirm'), T('resetProgress'), T('cancel'), true, () => {
          const keep = { onboarded: true, name: S.name, lang: S.lang, showBoth: S.showBoth, goal: S.goal, rate: S.rate, sounds: S.sounds };
          S = Object.assign({}, DEFAULTS, keep, { done: {}, words: {}, learned: {} });
          save(); toast(T('resetDone')); renderProfile();
        })
      }
    };
  }

  /* ======================= boot ======================= */
  const start = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (!TABS.includes(start)) location.replace('#/learn');
  route();
})();
