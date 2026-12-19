/* MorseLingo — core: utilities, state, persistence, rewards, quests, league, achievements */
(function () {
  'use strict';

  const D = window.MorseContentData;
  const C = window.MorseContent;
  const I = window.MorseIcons;
  const A = window.MorseArt;
  const AU = window.MorseAudio;

  const M = window.ML = window.ML || {};
  const STORAGE_KEY = 'morselingo.v1';

  /* ------------------------------------------------------------------ */
  /* small utilities                                                     */
  /* ------------------------------------------------------------------ */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const uid = () => Math.random().toString(36).slice(2, 9);
  const nowISO = () => new Date().toISOString();

  M.$ = $; M.$$ = $$; M.esc = esc; M.clamp = clamp; M.pick = pick; M.uid = uid;
  M.icon = (name, size = 24, extra = '') => I.icon(name, size, extra);

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  M.hashStr = hashStr; M.mulberry32 = mulberry32;

  /* ------------------------------------------------------------------ */
  /* dates                                                               */
  /* ------------------------------------------------------------------ */
  const DAY_MS = 86400000;
  function dateKey(d = new Date()) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function parseKey(k) {
    if (!k) return null;
    const [y, m, d] = String(k).split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  function addDays(k, n) {
    const d = parseKey(k) || new Date();
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }
  function daysBetween(a, b) {
    const da = parseKey(a), db = parseKey(b);
    if (!da || !db) return 0;
    return Math.round((db.getTime() - da.getTime()) / DAY_MS);
  }
  function todayKey() { return dateKey(new Date()); }
  function yesterdayKey() { return addDays(todayKey(), -1); }
  function weekStartMs(now = Date.now()) {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    const dow = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - dow);
    return d.getTime();
  }
  function weekKey(now = Date.now()) { return 'W' + dateKey(new Date(weekStartMs(now))); }
  function monthKey(now = Date.now()) {
    const d = new Date(now);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function nextWeekMs(now = Date.now()) { return weekStartMs(now) + 7 * DAY_MS; }
  M.DAY_MS = DAY_MS;
  M.dateKey = dateKey; M.parseKey = parseKey; M.addDays = addDays; M.daysBetween = daysBetween;
  M.todayKey = todayKey; M.yesterdayKey = yesterdayKey;
  M.weekStartMs = weekStartMs; M.weekKey = weekKey; M.monthKey = monthKey; M.nextWeekMs = nextWeekMs;

  function fmtCountdown(ms) {
    if (ms <= 0) return '0s';
    const s = Math.floor(ms / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (d > 0) return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  function fmtTimer(ms) {
    if (ms <= 0) return '00:00';
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  function fmtDateLong(d) {
    try { return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }
    catch (e) { return String(d); }
  }
  M.fmtCountdown = fmtCountdown; M.fmtTimer = fmtTimer; M.fmtDuration = fmtDuration; M.fmtDateLong = fmtDateLong;

  /* ------------------------------------------------------------------ */
  /* pattern / item rendering helpers                                    */
  /* ------------------------------------------------------------------ */
  function patternHtml(pattern, opts = {}) {
    const raw = String(pattern == null ? '' : pattern).trim();
    const tokens = raw.split(/\s+/).filter(Boolean);
    let html = '';
    for (const tk of tokens) {
      if (tk === '/' || tk === '|') { html += '<span class="sig-break" aria-hidden="true"></span>'; continue; }
      let g = '';
      for (const ch of tk) g += ch === '-' ? '<i class="g-dash" aria-hidden="true"></i>' : '<i class="g-dot" aria-hidden="true"></i>';
      html += `<span class="sig-letter">${g}</span>`;
    }
    const cls = 'sig' + (opts.cls ? ' ' + opts.cls : '') + (opts.big ? ' sig-big' : '');
    return `<span class="${cls}" role="img" aria-label="Morse: ${esc(raw)}" title="${esc(raw)}">${html}</span>`;
  }
  function plainPattern(pattern) {
    return String(pattern == null ? '' : pattern).replace(/\s*\/\s*/g, ' / ').trim();
  }
  M.patternHtml = patternHtml; M.plainPattern = plainPattern;

  function avatarHtml(size = 48, extraCls = '', mood = 'happy') {
    const p = M.state.profile;
    return A.avatar(p.avatar, { size, mood, outfit: p.outfit || 'classic', className: extraCls });
  }
  M.avatarHtml = avatarHtml;
  M.ravenHtml = (mood = 'happy', size = 220, extra = '') => A.raven(mood, { size, outfit: M.state.profile.outfit || 'classic', className: extra });
  M.mascotHtml = M.ravenHtml;
  M.owlHtml = M.ravenHtml; // legacy alias
  M.charAvatar = (id, size = 48, cls = '') => A.avatar(id, { size, className: cls });

  /* ------------------------------------------------------------------ */
  /* default state                                                       */
  /* ------------------------------------------------------------------ */
  function defaultState() {
    const today = todayKey();
    return {
      v: 1,
      onboarded: false,
      onboarding: { course: 'morse', level: '', reason: '', goal: 20 },
      profile: { name: '', handle: '', avatar: 'dot', outfit: 'classic', motto: '', joinedAt: today },
      settings: {
        dark: false, sfx: true, listening: true, tapping: true, haptics: true, reduceMotion: false,
        toneHz: 620, charWpm: 12, effWpm: 10, reminders: false, reminderTime: '19:00'
      },
      stats: {
        xp: 0, gems: 500, hearts: 5, maxHearts: 5, heartsAt: nowISO(),
        streak: 0, lastLessonDay: null, streakFreezes: 0, freezeDays: [],
        dailyGoal: 20, dailyXp: 0, dailyXpDay: today,
        totalLessons: 0, totalCorrect: 0, totalMistakes: 0, perfectLessons: 0, highAccuracyLessons: 0,
        totalTimeSec: 0, bestCombo: 0, league: 'Bronze', top3: 0, firsts: 0, coursesDone: 0, joinedAt: today
      },
      course: { completed: {} },
      quests: { day: null, items: [], claimedChest: false, month: null, monthlyXp: 0, monthlyClaimed: false, friendWeek: null, friendXp: 0, friendClaimed: false },
      leaderboard: { week: null, xp: 0, joined: false, bots: [], lastResult: null },
      achievements: {},
      mistakes: [],
      activity: {},
      shop: { doubleXpUntil: 0, ownedOutfits: ['classic'], super: false, superPlan: null, superUntil: 0, trialUsed: false, autoRenew: true },
      flags: { resultPending: false, goalReachedDay: null, sectionsDone: [], courseDone: false, reminderShownDay: null, leagueIntroSeen: false },
      meta: { created: today, lessonsToday: 0, lessonsTodayDay: today, lastSeen: Date.now() }
    };
  }

  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
  function deepMerge(base, src) {
    if (Array.isArray(base)) return Array.isArray(src) ? src.slice() : base.slice();
    if (!isObj(base)) return src === undefined ? base : src;
    const out = {};
    const keys = new Set([...Object.keys(base), ...(isObj(src) ? Object.keys(src) : [])]);
    keys.forEach((k) => {
      if (isObj(base[k])) out[k] = deepMerge(base[k], isObj(src) ? src[k] : undefined);
      else if (Array.isArray(base[k])) out[k] = Array.isArray(src && src[k]) ? src[k].slice() : base[k].slice();
      else out[k] = src && Object.prototype.hasOwnProperty.call(src, k) && src[k] !== undefined ? src[k] : base[k];
    });
    return out;
  }

  let _saveTimer = null;
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(M.state)); } catch (e) { /* storage might be unavailable */ }
  }
  function saveSoon() {
    if (_saveTimer) return;
    _saveTimer = setTimeout(() => { _saveTimer = null; save(); }, 150);
  }
  M.save = save; M.saveSoon = saveSoon;

  M.freshState = function (keepSettings) {
    const prevSettings = keepSettings && M.state ? M.state.settings : null;
    const fresh = defaultState();
    if (prevSettings) { fresh.settings = { ...fresh.settings, ...prevSettings, reminders: false }; fresh.settings.dark = prevSettings.dark; }
    return fresh;
  };

  M.load = function () {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { saved = null; }
    M.state = saved && isObj(saved) ? deepMerge(defaultState(), saved) : defaultState();
    M.route = 'learn';
    M.reconcileAll();
    M.syncAudio(true);
    return M.state;
  };

  M.reset = function () {
    const dark = M.state && M.state.settings ? M.state.settings.dark : false;
    const fresh = defaultState();
    fresh.settings.dark = dark;
    M.state = fresh;
    save();
    M.reconcileAll();
  };

  /* ------------------------------------------------------------------ */
  /* settings → audio / theme                                            */
  /* ------------------------------------------------------------------ */
  M.syncAudio = function (silent) {
    const s = M.state.settings;
    if (s.effWpm > s.charWpm) s.effWpm = s.charWpm;
    AU.configure({ toneHz: s.toneHz, charWpm: s.charWpm, effWpm: s.effWpm, sfx: s.sfx });
    if (!silent) saveSoon();
  };
  M.applyTheme = function () {
    const dark = !!M.state.settings.dark;
    document.body.classList.toggle('dark', dark);
    document.body.classList.toggle('reduce-motion', !!M.state.settings.reduceMotion);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#151a20' : '#faf7f2');
  };

  /* ------------------------------------------------------------------ */
  /* hearts                                                              */
  /* ------------------------------------------------------------------ */
  const HEART_REGEN_MS = 30 * 60 * 1000;
  const HEART_REFILL_COST = 350;
  M.HEART_REGEN_MS = HEART_REGEN_MS; M.HEART_REFILL_COST = HEART_REFILL_COST;

  M.regenHearts = function (doSave) {
    const s = M.state.stats;
    const now = Date.now();
    let changed = false;
    let t = Date.parse(s.heartsAt);
    if (!t || isNaN(t)) { t = now; changed = true; }
    if (s.hearts >= s.maxHearts) {
      if (s.heartsAt !== new Date(now).toISOString() && !doSave) { /* leave */ }
      if (s.heartsAt !== new Date(now).toISOString()) { s.heartsAt = new Date(now).toISOString(); changed = true; }
    } else {
      let guard = 0;
      while (s.hearts < s.maxHearts && now - t >= HEART_REGEN_MS && guard++ < 20) {
        s.hearts++; t += HEART_REGEN_MS; changed = true;
      }
      if (s.hearts >= s.maxHearts) { s.hearts = s.maxHearts; t = now; }
      const iso = new Date(t).toISOString();
      if (s.heartsAt !== iso) { s.heartsAt = iso; changed = true; }
    }
    if (changed && doSave) save();
    return changed;
  };
  M.heartsValue = function () {
    if (M.state.shop.super) return Infinity;
    M.regenHearts(false);
    return M.state.stats.hearts;
  };
  M.nextHeartMs = function () {
    const s = M.state.stats;
    if (M.state.shop.super || s.hearts >= s.maxHearts) return 0;
    const t = Date.parse(s.heartsAt) || Date.now();
    return Math.max(0, HEART_REGEN_MS - (Date.now() - t));
  };
  M.loseHeart = function () {
    if (M.state.shop.super) return false;
    M.regenHearts(false);
    const s = M.state.stats;
    if (s.hearts <= 0) { s.hearts = 0; return false; }
    const wasFull = s.hearts >= s.maxHearts;
    s.hearts--;
    if (wasFull) s.heartsAt = nowISO();
    saveSoon();
    return true;
  };
  M.addHeart = function (n = 1) {
    const s = M.state.stats;
    M.regenHearts(false);
    if (s.hearts >= s.maxHearts) return 0;
    const before = s.hearts;
    s.hearts = Math.min(s.maxHearts, s.hearts + n);
    s.heartsAt = nowISO();
    saveSoon();
    return s.hearts - before;
  };
  M.refillHearts = function () {
    const s = M.state.stats;
    if (s.hearts >= s.maxHearts) return false;
    if (s.gems < HEART_REFILL_COST) return false;
    s.gems -= HEART_REFILL_COST;
    s.hearts = s.maxHearts;
    s.heartsAt = nowISO();
    save();
    return true;
  };

  /* ------------------------------------------------------------------ */
  /* daily quests                                                        */
  /* ------------------------------------------------------------------ */
  const QUEST_DEFS = {
    xp: { icon: 'bolt', color: '#c2a15a', targets: [30, 50, 80], gems: [15, 20, 25] },
    lessons: { icon: 'book', color: '#64788a', targets: [2, 3, 4], gems: [15, 20, 25] },
    correct: { icon: 'checkCircle', color: '#9c4a6b', targets: [15, 25, 40], gems: [15, 20, 25] },
    combo: { icon: 'flame', color: '#a85a76', targets: [8, 12, 20], gems: [15, 20, 25] },
    perfect: { icon: 'star', color: '#8a7396', targets: [1, 2, 3], gems: [20, 25, 30] },
    practice: { icon: 'practice', color: '#a9708a', targets: [1, 2, 2], gems: [15, 20, 20] }
  };
  function questLabel(type, target) {
    switch (type) {
      case 'xp': return `Earn ${target} XP`;
      case 'lessons': return `Complete ${target} lessons`;
      case 'correct': return `Get ${target} correct answers`;
      case 'combo': return `Reach a ${target} answer combo`;
      case 'perfect': return `Finish ${target} lesson${target > 1 ? 's' : ''} with no mistakes`;
      case 'practice': return `Do ${target} practice session${target > 1 ? 's' : ''}`;
      default: return 'Quest';
    }
  }
  function makeQuests() {
    const st = M.state;
    const easy = (st.stats.totalLessons || 0) < 6;
    const slots = [
      pick(['xp', 'lessons']),
      pick(['correct', 'combo', 'perfect']),
      pick(['practice', 'perfect', 'lessons'])
    ];
    // de-duplicate
    const pool2 = ['correct', 'combo', 'perfect', 'lessons'];
    const pool3 = ['practice', 'perfect', 'lessons', 'correct'];
    if (slots[1] === slots[0]) slots[1] = pick(pool2.filter((x) => x !== slots[0]));
    if (slots[2] === slots[0] || slots[2] === slots[1]) slots[2] = pick(pool3.filter((x) => x !== slots[0] && x !== slots[1]));
    return slots.map((type) => {
      const def = QUEST_DEFS[type];
      const tier = easy ? 0 : Math.floor(Math.random() * def.targets.length);
      const target = def.targets[tier];
      return {
        id: type + '-' + uid(), type, target, progress: 0, gems: def.gems[tier],
        label: questLabel(type, target), icon: def.icon, color: def.color, claimed: false
      };
    });
  }
  M.makeQuests = makeQuests;

  function reconcileDates() {
    const st = M.state, stats = st.stats;
    const today = todayKey();
    let changed = false;
    if (stats.dailyXpDay !== today) { stats.dailyXp = 0; stats.dailyXpDay = today; changed = true; }
    if (st.meta.lessonsTodayDay !== today) { st.meta.lessonsToday = 0; st.meta.lessonsTodayDay = today; changed = true; }
    if (st.quests.day !== today) {
      st.quests.day = today; st.quests.items = makeQuests(); st.quests.claimedChest = false; changed = true;
    }
    const mk = monthKey();
    if (st.quests.month !== mk) { st.quests.month = mk; st.quests.monthlyXp = 0; st.quests.monthlyClaimed = false; changed = true; }
    const wk = weekKey();
    if (st.quests.friendWeek !== wk) { st.quests.friendWeek = wk; st.quests.friendXp = 0; st.quests.friendClaimed = false; changed = true; }
    return changed;
  }
  M.reconcileDates = reconcileDates;

  function reconcileStreak() {
    const stats = M.state.stats;
    const today = todayKey(), yest = yesterdayKey();
    let changed = false;
    if (!stats.lastLessonDay) return false;
    if (stats.lastLessonDay === today || stats.lastLessonDay === yest) return false;
    const gap = daysBetween(stats.lastLessonDay, today) - 1;
    if (gap <= 0) return false;
    let remaining = gap;
    for (let i = 0; i < gap; i++) {
      if (stats.streakFreezes > 0) {
        stats.streakFreezes--;
        const day = addDays(stats.lastLessonDay, i + 1);
        if (!stats.freezeDays.includes(day)) stats.freezeDays.push(day);
        remaining--;
        changed = true;
      }
    }
    if (remaining <= 0) {
      stats.lastLessonDay = yest; // streak stays alive thanks to freezes
    } else {
      stats.streak = 0; stats.lastLessonDay = null; changed = true;
    }
    if (stats.freezeDays.length > 60) stats.freezeDays = stats.freezeDays.slice(-60);
    return changed;
  }
  M.reconcileStreak = reconcileStreak;

  M.claimQuest = function (id) {
    const st = M.state;
    reconcileDates();
    const q = st.quests.items.find((x) => x.id === id);
    if (!q || q.claimed || q.progress < q.target) return null;
    q.claimed = true; q.claimedAt = nowISO();
    st.stats.gems += q.gems;
    save();
    return q;
  };
  M.allQuestsClaimed = function () {
    const items = M.state.quests.items || [];
    return items.length > 0 && items.every((q) => q.claimed);
  };
  M.chestAvailable = function () {
    return M.allQuestsClaimed() && !M.state.quests.claimedChest;
  };
  M.claimChest = function () {
    const st = M.state;
    if (!M.chestAvailable()) return 0;
    const reward = 40;
    st.quests.claimedChest = true;
    st.stats.gems += reward;
    save();
    return reward;
  };
  M.claimMonthly = function () {
    const st = M.state;
    reconcileDates();
    if (st.quests.monthlyClaimed || st.quests.monthlyXp < 300) return false;
    st.quests.monthlyClaimed = true;
    st.stats.gems += 50;
    save();
    return true;
  };
  M.claimFriend = function () {
    const st = M.state;
    reconcileDates();
    if (st.quests.friendClaimed || st.quests.friendXp < 150) return false;
    st.quests.friendClaimed = true;
    st.stats.gems += 50;
    save();
    return true;
  };
  M.MONTHLY_TARGET = 300;
  M.FRIEND_TARGET = 150;
  M.FRIENDS = [
    { id: 'zara', name: 'Maryam', xp: 240 },
    { id: 'leo', name: 'Yusuf', xp: 150 },
    { id: 'mira', name: 'Khadijah', xp: 95 }
  ];

  /* ------------------------------------------------------------------ */
  /* leaderboard                                                         */
  /* ------------------------------------------------------------------ */
  const BOT_NAMES = [
    'Dotty Dash', 'Sandy Signal', 'Oscar Operator', 'Penny Paddle', 'Dee Dah', 'Rita Rhythm',
    'Watt Sparks', 'Milly Key', 'Benny Bug', 'Faye Frequency', 'Toby Tone', 'Gwen Ground',
    'Hugo Hertz', 'Ivy Iron', 'Juno Jolt', 'Kip Keyer', 'Lena Longwave', 'Milo Morse',
    'Nina Node', 'Ollie On Air', 'Pia Pulse', 'Quinn QSO', 'Remy Relay', 'Sage Signal',
    'Tess Tap', 'Umi UHF', 'Vic VFO', 'Wren Wave', 'Morse Merritt'
  ];
  const BOT_AVATARS = ['zara', 'leo', 'mira', 'finn', 'barnaby', 'dot'];

  function leagueIndex() {
    const l = M.state.stats.league;
    const i = I.LEAGUES.findIndex((x) => x.id === l);
    return i < 0 ? 0 : i;
  }
  M.leagueIndex = leagueIndex;
  M.leagueInfo = function (name) {
    return I.LEAGUES.find((x) => x.id === (name || M.state.stats.league)) || I.LEAGUES[0];
  };

  function genBots(li, wk) {
    const rnd = mulberry32(hashStr((wk || weekKey()) + '|' + li));
    const names = C.shuffle(BOT_NAMES);
    const scale = 1 + li * 0.07;
    const targets = [];
    for (let i = 0; i < 12; i++) targets.push(18 + rnd() * 55);
    for (let i = 0; i < 9; i++) targets.push(78 + rnd() * 75);
    for (let i = 0; i < 6; i++) targets.push(160 + rnd() * 105);
    for (let i = 0; i < 2; i++) targets.push(295 + rnd() * 190);
    // shuffle targets so names are not tier-correlated visually
    for (let i = targets.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [targets[i], targets[j]] = [targets[j], targets[i]]; }
    return targets.map((t, i) => ({
      id: 'b' + i, name: names[i] || ('Operator ' + (i + 1)),
      avatar: BOT_AVATARS[Math.floor(rnd() * BOT_AVATARS.length)],
      target: Math.max(10, Math.round((t * scale) / 5) * 5),
      wobble: 0.95 + rnd() * 0.1
    }));
  }
  function botXpAt(bot, weekMs, t) {
    const p = clamp((t - weekMs) / (7 * DAY_MS), 0, 1);
    const eased = 1 - Math.pow(1 - p, 1.55);
    return Math.floor(bot.target * eased * bot.wobble);
  }
  function settleWeek(oldWeek, oldXp, bots) {
    const st = M.state;
    const li = leagueIndex();
    const weekMs = parseKey(oldWeek.slice(1)) ? parseKey(oldWeek.slice(1)).getTime() : weekStartMs(Date.now()) - 7 * DAY_MS;
    const finalBots = bots.map((b) => ({ ...b, xp: Math.floor(b.target * b.wobble) }));
    const rank = 1 + finalBots.filter((b) => b.xp > oldXp).length;
    const oldLeague = st.stats.league;
    let newIdx = li, promoted = false, demoted = false;
    if (rank <= 10 && li < I.LEAGUES.length - 1) { newIdx = li + 1; promoted = true; }
    else if (rank >= 26 && li > 0) { newIdx = li - 1; demoted = true; }
    const gems = rank === 1 ? 100 : rank <= 3 ? 50 : rank <= 10 ? 25 : 0;
    st.stats.league = I.LEAGUES[newIdx].id;
    st.stats.gems += gems;
    if (rank <= 3) st.stats.top3 = (st.stats.top3 || 0) + 1;
    if (rank === 1) st.stats.firsts = (st.stats.firsts || 0) + 1;
    st.leaderboard.lastResult = {
      week: oldWeek, league: oldLeague, newLeague: st.stats.league, rank, promoted, demoted, gems,
      xp: oldXp, top3: rank <= 3, firsts: rank === 1
    };
    st.flags.resultPending = true;
    return st.leaderboard.lastResult;
  }
  M.settleWeek = settleWeek;

  function reconcileLeague() {
    const st = M.state, lb = st.leaderboard;
    const wk = weekKey();
    let changed = false;
    if (!lb.week) { lb.week = wk; lb.xp = 0; lb.bots = []; changed = true; }
    if (lb.week !== wk) {
      if (lb.joined && lb.bots && lb.bots.length) settleWeek(lb.week, lb.xp, lb.bots);
      lb.week = wk; lb.xp = 0; lb.bots = genBots(leagueIndex(), wk); changed = true;
    }
    if (!st.quests.friendWeek) { /* handled in dates */ }
    if (!lb.bots || lb.bots.length !== 29) { lb.bots = genBots(leagueIndex(), lb.week); changed = true; }
    if ((st.stats.totalLessons || 0) >= 3 && !lb.joined) { lb.joined = true; changed = true; }
    return changed;
  }
  M.reconcileLeague = reconcileLeague;

  function reconcileAll() {
    let changed = false;
    if (reconcileDates()) changed = true;
    if (reconcileStreak()) changed = true;
    if (M.regenHearts(false)) changed = true;
    if (reconcileLeague()) changed = true;
    if (changed) save();
  }
  M.reconcileAll = reconcileAll;

  M.lbJoined = function () {
    reconcileLeague();
    return !!M.state.leaderboard.joined;
  };
  M.lbRows = function (t = Date.now()) {
    const lb = M.state.leaderboard;
    if (!lb.bots || !lb.bots.length) { reconcileLeague(); }
    const ws = weekStartMs(Date.now());
    const rows = lb.bots.map((b) => ({ id: b.id, name: b.name, avatar: b.avatar, xp: botXpAt(b, ws, t), bot: true }));
    rows.push({ id: 'me', name: M.state.profile.name || 'You', avatar: M.state.profile.avatar, xp: lb.xp || 0, bot: false, me: true });
    rows.sort((a, b) => (b.xp - a.xp) || ((a.me ? -1 : 0) - (b.me ? -1 : 0)));
    return rows;
  };
  M.lbRank = function () {
    const rows = M.lbRows();
    const i = rows.findIndex((r) => r.me);
    return { rank: i + 1, rows };
  };

  /* ------------------------------------------------------------------ */
  /* achievements                                                        */
  /* ------------------------------------------------------------------ */
  M.ACHS = [
    { id: 'wildfire', name: 'Wildfire', desc: 'Reach a {n}-day streak', icon: 'flame', color: '#a85a76', tiers: [3, 7, 14, 30, 100, 365], key: 'streak', unit: 'day streak' },
    { id: 'sage', name: 'Sage', desc: 'Earn {n} XP', icon: 'bolt', color: '#64788a', tiers: [100, 250, 500, 1000, 2500, 5000], key: 'xp', unit: 'XP' },
    { id: 'scholar', name: 'Scholar', desc: 'Learn {n} signals', icon: 'signal', color: '#8a7396', tiers: [5, 10, 20, 30, 45], key: 'signals', unit: 'signals' },
    { id: 'explorer', name: 'Explorer', desc: 'Complete {n} unit(s)', icon: 'globe', color: '#9c4a6b', tiers: [1, 3, 5, 8, 12, 15], key: 'units', unit: 'units' },
    { id: 'sharpshooter', name: 'Sharpshooter', desc: 'Finish {n} lessons at 90% accuracy or higher', icon: 'target', color: '#b44a62', tiers: [5, 10, 25, 50], key: 'highAccuracyLessons', unit: 'lessons' },
    { id: 'flawless', name: 'Flawless', desc: 'Finish {n} lesson(s) with no mistakes', icon: 'checkCircle', color: '#a9708a', tiers: [1, 5, 10, 25, 50], key: 'perfectLessons', unit: 'lessons' },
    { id: 'champion', name: 'Champion', desc: 'Finish #1 in a league', icon: 'trophy', color: '#c2a15a', tiers: [1], key: 'firsts', unit: 'time' },
    { id: 'conqueror', name: 'Conqueror', desc: 'Complete the Morse Code course', icon: 'flag', color: '#ff6b6b', tiers: [1], key: 'courseDone', unit: '' }
  ];
  M.getAch = (id) => M.ACHS.find((a) => a.id === id);

  M.achStats = function () {
    const st = M.state, done = st.course.completed || {};
    const seen = new Set();
    let units = 0;
    C.UNITS.forEach((u) => {
      if (C.unitComplete(u.n, done)) units++;
      u.lessons.forEach((l, idx) => {
        if (done[u.id + '-l' + (idx + 1)]) (l.newItems || []).forEach((it) => seen.add(it));
      });
    });
    const courseDone = C.courseComplete(done);
    return {
      streak: st.stats.streak || 0,
      xp: st.stats.xp || 0,
      signals: seen.size,
      units,
      highAccuracyLessons: st.stats.highAccuracyLessons || 0,
      perfectLessons: st.stats.perfectLessons || 0,
      firsts: st.stats.firsts || 0,
      courseDone: courseDone ? 1 : 0,
      courseComplete: courseDone,
      signalsTotal: 63
    };
  };
  M.achTier = function (def, stats) {
    const v = (stats || M.achStats())[def.key] || 0;
    let t = 0;
    def.tiers.forEach((x, i) => { if (v >= x) t = i + 1; });
    return t;
  };
  M.achNext = function (def, stats) {
    const t = M.achTier(def, stats);
    if (t >= def.tiers.length) return null;
    return { n: def.tiers[t], tier: t + 1 };
  };
  M.checkAchievements = function () {
    const st = M.state, stats = M.achStats();
    const unlocked = [];
    M.ACHS.forEach((def) => {
      const tier = M.achTier(def, stats);
      const old = st.achievements[def.id] || 0;
      if (tier > old) { st.achievements[def.id] = tier; unlocked.push({ def, tier }); }
    });
    if (unlocked.length) saveSoon();
    return unlocked;
  };

  /* ------------------------------------------------------------------ */
  /* shop                                                                */
  /* ------------------------------------------------------------------ */
  M.OUTFITS = [
    { id: 'classic', name: 'Classic', price: 0, desc: 'Dot’s everyday look.', icon: 'checkCircle' },
    { id: 'headphones', name: 'Headphones', price: 400, desc: 'Tuned in and ready to copy.', icon: 'headphones' },
    { id: 'explorer', name: 'Explorer', price: 500, desc: 'Field hat for big adventures.', icon: 'globe' },
    { id: 'scarf', name: 'Cozy Scarf', price: 450, desc: 'Warm waves for winter ops.', icon: 'heartOutline' }
  ];
  M.SHOP_ITEMS = {
    refill: { name: 'Refill hearts', price: HEART_REFILL_COST },
    freeze: { name: 'Streak Freeze', price: 200 },
    double: { name: 'Double XP', price: 100 }
  };
  M.doubleXpActive = () => (M.state.shop.doubleXpUntil || 0) > Date.now();
  M.doubleXpLeft = () => Math.max(0, (M.state.shop.doubleXpUntil || 0) - Date.now());
  M.doubleXpLabel = function () {
    const ms = M.doubleXpLeft();
    if (ms <= 0) return '';
    const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000);
    return `${m}:${String(s).padStart(2, '0')}`;
  };
  M.buyOutfit = function (id) {
    const st = M.state, o = M.OUTFITS.find((x) => x.id === id);
    if (!o) return { ok: false, reason: 'missing' };
    if (st.shop.ownedOutfits.includes(id)) { st.profile.outfit = id; save(); return { ok: true, equipped: true }; }
    if (st.stats.gems < o.price) return { ok: false, reason: 'gems', need: o.price - st.stats.gems };
    st.stats.gems -= o.price;
    st.shop.ownedOutfits.push(id);
    st.profile.outfit = id;
    save();
    return { ok: true, bought: true };
  };
  M.equipOutfit = function (id) {
    if (!M.state.shop.ownedOutfits.includes(id)) return false;
    M.state.profile.outfit = id; save(); return true;
  };
  M.buyItem = function (kind) {
    const st = M.state, s = st.stats;
    const item = M.SHOP_ITEMS[kind];
    if (!item) return { ok: false };
    if (kind === 'refill') {
      if (s.hearts >= s.maxHearts) return { ok: false, reason: 'full' };
      if (s.gems < item.price) return { ok: false, reason: 'gems', need: item.price - s.gems };
      return { ok: M.refillHearts() };
    }
    if (kind === 'freeze') {
      if (s.streakFreezes >= 2) return { ok: false, reason: 'max' };
      if (s.gems < item.price) return { ok: false, reason: 'gems', need: item.price - s.gems };
      s.gems -= item.price; s.streakFreezes++; save();
      return { ok: true };
    }
    if (kind === 'double') {
      if (s.gems < item.price) return { ok: false, reason: 'gems', need: item.price - s.gems };
      s.gems -= item.price;
      const base = Math.max(Date.now(), st.shop.doubleXpUntil || 0);
      st.shop.doubleXpUntil = base + 15 * 60 * 1000;
      save();
      return { ok: true };
    }
    return { ok: false };
  };
  /* Super — £5/month subscription (7-day free trial).
     Entitlement is tracked locally; connect RevenueCat/Stripe (see
     docs/DEPLOYMENT.md) to charge real payments and verify receipts. */
  M.SUPER_PRICE_GBP = '£5.00';
  M.SUPER_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
  M.SUPER_TRIAL_MS = 7 * 24 * 60 * 60 * 1000;
  M.activateSuper = function (plan) {
    const shop = M.state.shop;
    shop.super = true;
    shop.superPlan = plan === 'trial' ? 'trial' : 'monthly';
    if (plan === 'trial') shop.trialUsed = true;
    shop.autoRenew = true;
    shop.superUntil = Date.now() + (plan === 'trial' ? M.SUPER_TRIAL_MS : M.SUPER_MONTH_MS);
    save();
    return shop;
  };
  M.cancelSuperRenewal = function () {
    const shop = M.state.shop;
    shop.autoRenew = false;
    save();
    return shop.superUntil || 0;
  };
  M.endSuperNow = function () {
    const shop = M.state.shop;
    shop.super = false; shop.superPlan = null; shop.superUntil = 0; shop.autoRenew = true;
    save();
  };
  M.checkSuperExpiry = function () {
    const shop = M.state.shop;
    if (shop.super && shop.superUntil && Date.now() >= shop.superUntil) {
      shop.super = false; shop.superPlan = null; shop.superUntil = 0; shop.autoRenew = true;
      save();
      return true;
    }
    return false;
  };
  M.setSuper = function (on) {
    if (on) M.activateSuper(M.state.shop.trialUsed ? 'monthly' : 'trial');
    else M.endSuperNow();
  };

  /* ------------------------------------------------------------------ */
  /* session completion                                                  */
  /* ------------------------------------------------------------------ */
  M.completeSession = function (res) {
    const st = M.state, stats = st.stats;
    reconcileDates();
    reconcileStreak();
    reconcileLeague();
    const kind = res.kind || 'lesson';
    const today = todayKey();
    const nodeId = res.nodeId || null;
    const firstTime = !!(nodeId && ['lesson', 'review', 'story'].includes(kind) && !st.course.completed[nodeId]);

    let baseXp;
    if (kind === 'heart') baseXp = 0;
    else if (firstTime) baseXp = res.xpBase != null ? res.xpBase : (kind === 'review' ? 20 : 10);
    else if (kind === 'lesson' || kind === 'review' || kind === 'story') baseXp = 5;
    else baseXp = res.xpBase != null ? res.xpBase : 10;

    const double = baseXp > 0 && M.doubleXpActive();
    const xp = double ? baseXp * 2 : baseXp;
    const accuracy = res.answered > 0 ? res.correct / res.answered : 1;
    const accuracyPct = Math.round(accuracy * 100);
    const perfect = !!res.perfect && res.answered > 0;
    const isHeartSession = kind === 'heart';

    // course completion record
    if (firstTime) {
      st.course.completed[nodeId] = {
        date: today, accuracy: accuracyPct, xp, seconds: res.seconds || 0, perfect,
        combo: res.maxCombo || 0, mistakes: res.mistakes || 0
      };
    }

    // stats
    let gemsGained = 0;
    const gemBreakdown = [];
    if (isHeartSession) {
      const gained = M.addHeart(1);
      stats.totalCorrect += res.correct || 0;
      stats.totalMistakes += res.mistakes || 0;
      stats.totalTimeSec += res.seconds || 0;
      return {
        kind, xp: 0, baseXp: 0, double: false, firstTime: false, accuracyPct,
        correct: res.correct || 0, answered: res.answered || 0, perfect, seconds: res.seconds || 0,
        maxCombo: res.maxCombo || 0, mistakes: res.mistakes || 0, heartEarned: gained,
        newAchievements: M.checkAchievements(), gemsGained: 0, gemBreakdown, heartSession: true,
        unitCompleted: false, sectionCompleted: false, courseCompleted: false, goalReached: false, streakUpdated: false
      };
    }

    stats.totalLessons = (stats.totalLessons || 0) + 1;
    st.meta.lessonsToday = (st.meta.lessonsToday || 0) + 1;
    stats.totalCorrect += res.correct || 0;
    stats.totalMistakes += res.mistakes || 0;
    stats.totalTimeSec += res.seconds || 0;
    stats.bestCombo = Math.max(stats.bestCombo || 0, res.maxCombo || 0);
    if (perfect && res.answered >= 2) stats.perfectLessons = (stats.perfectLessons || 0) + 1;
    if (res.answered >= 5 && accuracy >= 0.9) stats.highAccuracyLessons = (stats.highAccuracyLessons || 0) + 1;

    // XP & activity
    stats.xp += xp;
    if (xp > 0) {
      const todayXpBefore = stats.dailyXp || 0;
      stats.dailyXp = todayXpBefore + xp;
      st.activity[today] = (st.activity[today] || 0) + xp;
      // weekly league xp
      st.leaderboard.xp = (st.leaderboard.xp || 0) + xp;
      st.quests.monthlyXp = (st.quests.monthlyXp || 0) + xp;
      st.quests.friendXp = (st.quests.friendXp || 0) + xp;
    }

    // unit / section / course completion
    let unitCompleted = false, sectionCompleted = false, courseCompleted = false;
    let unitInfo = null, sectionInfo = null;
    if (firstTime) {
      unitInfo = C.nodeInfo(nodeId);
      if (unitInfo && unitInfo.type === 'review' && C.unitComplete(unitInfo.unitN, st.course.completed)) {
        unitCompleted = true;
        gemsGained += 20; gemBreakdown.push({ label: 'Unit complete', gems: 20 });
        if (unitInfo.unit && unitInfo.unit.section) {
          const secN = unitInfo.unit.section;
          if (C.sectionComplete(secN, st.course.completed) && !(st.flags.sectionsDone || []).includes(secN)) {
            sectionCompleted = true;
            st.flags.sectionsDone = [...(st.flags.sectionsDone || []), secN];
            gemsGained += 50; gemBreakdown.push({ label: 'Section complete', gems: 50 });
          }
          sectionInfo = { sectionN: secN, section: C.getSection(secN) };
        }
      }
      if (C.courseComplete(st.course.completed) && !st.flags.courseDone) {
        courseCompleted = true; st.flags.courseDone = true;
        st.stats.coursesDone = (st.stats.coursesDone || 0) + 1;
      }
    }

    // streak
    let streakUpdated = false, streakBefore = stats.streak || 0;
    if (stats.lastLessonDay !== today) {
      if (stats.lastLessonDay === yesterdayKey()) stats.streak = (stats.streak || 0) + 1;
      else stats.streak = 1;
      stats.lastLessonDay = today;
      streakUpdated = true;
    }

    // daily goal
    let goalReached = false;
    if (stats.dailyXp >= stats.dailyGoal && st.flags.goalReachedDay !== today && xp > 0) {
      goalReached = true; st.flags.goalReachedDay = today;
    }

    // daily quests
    const isNodeKind = ['lesson', 'review', 'story'].includes(kind);
    const isPractice = !isNodeKind && ['practice', 'mistakes', 'listening', 'tapping', 'speed', 'review'].includes(kind) || (isNodeKind && !firstTime);
    const ev = {
      xp, lesson: isNodeKind, practice: isPractice, correct: res.correct || 0,
      perfect: perfect && (res.answered || 0) > 0, combo: res.maxCombo || 0
    };
    for (const q of st.quests.items) {
      if (q.claimed) continue;
      switch (q.type) {
        case 'xp': q.progress = Math.min(q.target, q.progress + ev.xp); break;
        case 'lessons': if (ev.lesson) q.progress = Math.min(q.target, q.progress + 1); break;
        case 'correct': q.progress = Math.min(q.target, q.progress + ev.correct); break;
        case 'combo': q.progress = Math.max(q.progress, Math.min(q.target, ev.combo)); break;
        case 'perfect': if (ev.perfect) q.progress = Math.min(q.target, q.progress + 1); break;
        case 'practice': if (ev.practice) q.progress = Math.min(q.target, q.progress + 1); break;
      }
    }

    // gems from milestones
    stats.gems += gemsGained;

    const newAchievements = M.checkAchievements();

    save();

    return {
      kind, nodeId, unitN: res.unitN || (unitInfo ? unitInfo.unitN : null),
      xp, baseXp, double, firstTime, accuracyPct, correct: res.correct || 0, answered: res.answered || 0,
      perfect, seconds: res.seconds || 0, maxCombo: res.maxCombo || 0, mistakes: res.mistakes || 0,
      title: res.title || '', heartSession: false, heartEarned: 0,
      newAchievements, gemsGained, gemBreakdown,
      unitCompleted, unitInfo, sectionCompleted, sectionInfo, courseCompleted,
      goalReached, dailyXp: stats.dailyXp, dailyGoal: stats.dailyGoal,
      streakUpdated, streak: stats.streak, streakBefore, firstDayStreak: streakBefore === 0 && stats.streak === 1
    };
  };
  M.buildCelebrations = function (result) {
    const list = [];
    if (!result) return list;
    if (result.unitCompleted && result.unitInfo) {
      list.push({ type: 'unit', unitN: result.unitInfo.unitN, unit: result.unitInfo.unit, gems: 20 });
    }
    if (result.sectionCompleted && result.sectionInfo) {
      list.push({ type: 'section', sectionN: result.sectionInfo.sectionN, section: result.sectionInfo.section, gems: 50 });
    }
    if (result.courseCompleted) list.push({ type: 'course' });
    if (result.goalReached) list.push({ type: 'goal', dailyXp: result.dailyXp, dailyGoal: result.dailyGoal });
    if (result.streakUpdated) list.push({ type: 'streak', streak: result.streak, firstDay: result.firstDayStreak });
    (result.newAchievements || []).forEach((a) => list.push({ type: 'achievement', def: a.def, tier: a.tier }));
    if (M.state.flags.resultPending) {
      const lr = M.state.leaderboard.lastResult;
      M.state.flags.resultPending = false; saveSoon();
      if (lr) list.push({ type: 'league', result: lr });
    }
    return list;
  };
  M.takePendingLeagueResult = function () {
    if (!M.state.flags.resultPending) return null;
    M.state.flags.resultPending = false; saveSoon();
    return M.state.leaderboard.lastResult;
  };

  /* ------------------------------------------------------------------ */
  /* mistakes                                                            */
  /* ------------------------------------------------------------------ */
  M.recordMistake = function (item, unitN) {
    if (!item) return;
    const info = C.itemInfo(item);
    if (!info.pattern) return;
    const st = M.state;
    const existing = st.mistakes.find((m) => m.item === info.item);
    if (existing) { existing.count = (existing.count || 1) + 1; existing.at = Date.now(); existing.unitN = unitN || existing.unitN || 15; }
    else st.mistakes.push({ item: info.item, unitN: unitN || 15, count: 1, at: Date.now() });
    if (st.mistakes.length > 60) st.mistakes = st.mistakes.slice(-60);
    saveSoon();
  };
  M.clearMistakes = function (items) {
    const set = new Set(items.map((x) => String(x).toUpperCase()));
    const st = M.state;
    const before = st.mistakes.length;
    st.mistakes = st.mistakes.filter((m) => !set.has(m.item));
    if (st.mistakes.length !== before) save();
  };

  /* ------------------------------------------------------------------ */
  /* profile                                                             */
  /* ------------------------------------------------------------------ */
  M.makeHandle = function (name) {
    const base = String(name || 'operator').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'operator';
    return '@' + base + String(Math.floor(100 + Math.random() * 900));
  };
  M.displayHandle = function () {
    return M.state.profile.handle || M.makeHandle(M.state.profile.name);
  };

  /* ------------------------------------------------------------------ */
  /* modal + toast foundations (DOM implemented here for shared use)     */
  /* ------------------------------------------------------------------ */
  M._modal = null;
  M.openModal = function (opts) {
    const root = $('#modalRoot');
    if (!root) return;
    const prev = M._modal;
    if (prev && M._queueOnReplace) { /* replace */ }
    const lastFocus = document.activeElement;
    M._modal = { opts, lastFocus };
    const dismissible = opts.dismissible !== false;
    root.innerHTML = `<div class="modal-backdrop" data-modal-backdrop="1">
      <div class="modal-card ${opts.className || ''}" role="dialog" aria-modal="true" aria-label="${esc(opts.label || opts.title || 'Dialog')}" tabindex="-1">
        ${dismissible ? `<button class="modal-x icon-btn" type="button" data-modal-x="1" aria-label="Close">${I.icon('close', 22)}</button>` : ''}
        ${opts.html || ''}
      </div>
    </div>`;
    root.classList.remove('hidden');
    document.body.classList.add('modal-open');
    const card = $('.modal-card', root);
    requestAnimationFrame(() => { root.classList.add('is-visible'); try { (card || root).focus({ preventScroll: true }); } catch (e) {} });
  };
  M.closeModal = function (fromBackdrop) {
    const root = $('#modalRoot');
    if (!root || !M._modal) return;
    const cur = M._modal;
    if (cur.opts.dismissible === false && fromBackdrop) return;
    M._modal = null;
    root.classList.remove('is-visible');
    root.innerHTML = '';
    root.classList.add('hidden');
    if (!M.lessonOpen && !M.onboardingOpen) document.body.classList.remove('modal-open');
    if (cur.lastFocus && typeof cur.lastFocus.focus === 'function') { try { cur.lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    if (typeof cur.opts.onClose === 'function') { try { cur.opts.onClose(); } catch (e) { console.error(e); } }
  };
  M.modalIsOpen = () => !!M._modal;

  M._toastTimers = [];
  M.toast = function (msg, opts = {}) {
    const root = $('#toastRoot');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (opts.tone ? ' toast-' + opts.tone : '');
    el.setAttribute('role', 'status');
    el.innerHTML = `${opts.icon ? `<span class="toast-ic">${opts.icon}</span>` : ''}<span>${esc(msg)}</span>`;
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    const life = opts.duration || 3200;
    setTimeout(() => {
      el.classList.remove('is-in'); el.classList.add('is-out');
      setTimeout(() => el.remove(), 320);
    }, life);
  };

  M.confetti = function (count = 80) {
    if (M.state.settings.reduceMotion) return;
    const root = $('#confettiRoot');
    if (!root) return;
    const colors = ['#9c4a6b', '#64788a', '#c2a15a', '#b44a62', '#8a7396', '#a85a76', '#f3c9d9'];
    const batch = 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.className = 'confetti-piece';
      p.dataset.batch = batch;
      const size = 7 + Math.random() * 7;
      p.style.left = (Math.random() * 100) + '%';
      p.style.width = size + 'px';
      p.style.height = (size * (Math.random() > 0.5 ? 1 : 2.2)) + 'px';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.animationDelay = (Math.random() * 0.5) + 's';
      p.style.animationDuration = (1.9 + Math.random() * 1.6) + 's';
      p.style.setProperty('--drift', (Math.random() * 240 - 120) + 'px');
      p.style.setProperty('--spin', (Math.random() * 900 - 450) + 'deg');
      if (Math.random() > 0.6) p.style.borderRadius = '50%';
      frag.appendChild(p);
    }
    root.appendChild(frag);
    setTimeout(() => {
      root.querySelectorAll('.confetti-piece[data-batch="' + batch + '"]').forEach((el) => el.remove());
    }, 4800);
  };

  /* ------------------------------------------------------------------ */
  /* confirm dialog helper                                               */
  /* ------------------------------------------------------------------ */
  M.confirm = function (opts) {
    const o = opts || {};
    const actions = [];
    M._confirmActions = {
      confirm: o.onConfirm, cancel: o.onCancel
    };
    const cancelCls = o.cancelClass || (o.danger ? 'btn-red' : 'btn-outline');
    const confirmCls = o.confirmClass || 'btn-green';
    const html = `<div class="modal-body confirm-body">
      <h2 class="modal-title">${esc(o.title || 'Are you sure?')}</h2>
      ${o.body ? `<p class="modal-text">${o.body}</p>` : ''}
      ${o.extraHtml || ''}
      <div class="confirm-actions ${o.stacked ? 'is-stacked' : ''}">
        <button type="button" class="btn ${cancelCls}" data-modal-action="cancel">${esc(o.cancelLabel || 'CANCEL')}</button>
        <button type="button" class="btn ${confirmCls}" data-modal-action="confirm">${esc(o.confirmLabel || 'OK')}</button>
      </div>
    </div>`;
    M.openModal({ html, label: o.title || 'Confirm', className: 'modal-sm ' + (o.className || ''), dismissible: o.dismissible !== false, onClose: o.onClose });
  };

  M.handleModalAction = function (act) {
    const acts = M._confirmActions || {};
    const cur = M._modal;
    if (act === 'cancel') {
      M.closeModal();
      if (typeof acts.cancel === 'function') { try { acts.cancel(); } catch (e) { console.error(e); } }
    } else if (act === 'confirm') {
      M.closeModal();
      if (typeof acts.confirm === 'function') { try { acts.confirm(); } catch (e) { console.error(e); } }
    }
  };

})();
