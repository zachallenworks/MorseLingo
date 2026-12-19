/* MorseLingo — exercise engine
   Turns the curriculum into Duolingo-style exercises. */
(function () {
  'use strict';

  const D = window.MorseContentData;
  const { MORSE, NATO, DIGIT_NAMES, PUNCT_NAMES, PROSIGNS, RADIO_TERMS, SECTIONS, UNITS } = D;

  const LETTERS = Object.keys(MORSE).filter(k => /^[A-Z]$/.test(k));
  const DIGITS = '0123456789'.split('');
  const PUNCT = Object.keys(MORSE).filter(k => k.length === 1 && !/[A-Z0-9]/.test(k));

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function uniq(arr) { return [...new Set(arr)]; }
  function chance(p) { return Math.random() < p; }

  function patternFor(text) {
    const key = String(text).toUpperCase().trim();
    if (PROSIGNS[key]) return PROSIGNS[key].pattern;
    if (MORSE[key]) return MORSE[key];
    return key.split(/\s+/).filter(Boolean).map(token => {
      if (PROSIGNS[token]) return PROSIGNS[token].pattern;
      return [...token].map(ch => MORSE[ch] || '').filter(Boolean).join(' ');
    }).filter(Boolean).join(' / ');
  }

  function itemInfo(item) {
    const key = String(item).toUpperCase();
    if (PROSIGNS[key]) {
      return { item: key, label: key, sub: PROSIGNS[key].meaning, kind: 'prosign', pattern: PROSIGNS[key].pattern };
    }
    if (MORSE[key] && key.length === 1) {
      if (/[A-Z]/.test(key)) return { item: key, label: key, sub: NATO[key], kind: 'letter', pattern: MORSE[key] };
      if (/[0-9]/.test(key)) return { item: key, label: key, sub: DIGIT_NAMES[key], kind: 'digit', pattern: MORSE[key] };
      return { item: key, label: key, sub: PUNCT_NAMES[key] || key, kind: 'punct', pattern: MORSE[key] };
    }
    if (RADIO_TERMS[key]) {
      return { item: key, label: key, sub: RADIO_TERMS[key], kind: 'term', pattern: patternFor(key) };
    }
    if (/^[A-Z0-9]+$/.test(key) && key.length > 1) {
      return { item: key, label: key, sub: 'Radio code', kind: 'code', pattern: patternFor(key) };
    }
    return { item: key, label: key, sub: '', kind: key.includes(' ') ? 'phrase' : 'word', pattern: patternFor(key) };
  }

  function learnedItems(n) {
    const out = [];
    UNITS.filter(u => u.n <= n).forEach(u => {
      (u.newItems || []).forEach(i => { if (!out.includes(i)) out.push(i); });
    });
    return out;
  }

  function wordsThrough(n) {
    const out = [];
    UNITS.filter(u => u.n <= n).forEach(u => {
      (u.words || []).concat((u.lessons || []).flatMap(l => l.words || [])).forEach(w => {
        if (w && !out.includes(w)) out.push(w);
      });
    });
    return out;
  }

  function getUnit(n) { return UNITS.find(u => u.n === n); }
  function getSection(n) { return SECTIONS.find(s => s.n === n); }

  function isSymbolKind(kind) { return ['letter', 'digit', 'punct'].includes(kind); }

  function optionsForItem(item, n, count = 4) {
    const info = itemInfo(item);
    let pool = [];
    if (isSymbolKind(info.kind)) {
      pool = learnedItems(n).filter(x => itemInfo(x).kind === info.kind);
      if (pool.length < count) {
        pool = pool.concat(learnedItems(n).filter(x => isSymbolKind(itemInfo(x).kind)));
      }
    } else {
      const all = wordsThrough(n);
      if (info.kind === 'phrase' || info.item.includes(' ')) {
        pool = all.filter(w => w.includes(' '));
        if (pool.length < count) pool = all;
      } else {
        pool = all.filter(w => !w.includes(' '));
        if (pool.length < count) pool = all;
      }
    }
    pool = uniq(pool).filter(x => x !== item);
    let opts = shuffle(pool).slice(0, Math.max(1, count - 1));
    if (opts.length < count - 1) {
      const fallback = uniq([...learnedItems(n), ...wordsThrough(n)]).filter(x => x !== item && !opts.includes(x));
      opts = opts.concat(shuffle(fallback).slice(0, count - 1 - opts.length));
    }
    return shuffle([item, ...opts]);
  }

  function optionsForPattern(item, n, count = 4) {
    const items = optionsForItem(item, n, count);
    const seen = new Set();
    const out = [];
    items.forEach(x => {
      const p = patternFor(x);
      if (p && !seen.has(p)) { seen.add(p); out.push(p); }
    });
    if (out.length < 2) {
      const fallback = shuffle([...LETTERS, ...DIGITS]).map(x => MORSE[x]);
      for (const p of fallback) {
        if (!seen.has(p)) { seen.add(p); out.push(p); }
        if (out.length >= 2) break;
      }
    }
    return shuffle(out);
  }

  function promptForItem(info) {
    switch (info.kind) {
      case 'letter': return 'Which letter is this?';
      case 'digit': return 'Which number is this?';
      case 'punct': return 'Which punctuation mark is this?';
      case 'prosign': return 'Which prosign is this?';
      case 'term': return 'Which radio term is this?';
      case 'code': return 'What does this signal say?';
      case 'phrase': return 'What does this signal say?';
      default: return 'What does this signal say?';
    }
  }

  function nameForPrompt(info) {
    if (info.kind === 'letter') return info.label;
    if (info.kind === 'digit') return info.label;
    if (info.kind === 'punct') return 'the ' + info.sub.toLowerCase();
    if (info.kind === 'prosign') return 'the prosign ' + info.label;
    if (info.kind === 'term') return info.label;
    return info.label;
  }

  function pickSymbol(plan, unit, n, opts = {}) {
    const newItems = (plan.newItems || []).filter(i => itemInfo(i).pattern);
    const learned = learnedItems(n).filter(i => itemInfo(i).pattern);
    if (newItems.length && chance(opts.newBias == null ? 0.55 : opts.newBias)) return rand(newItems);
    return rand(learned.length ? learned : LETTERS);
  }

  function pickWord(plan, unit, opts = {}) {
    let words = (plan.words && plan.words.length ? plan.words : unit.words).slice();
    if (opts.maxLen) words = words.filter(w => w.replace(/\s/g, '').length <= opts.maxLen);
    if (opts.noSpace) words = words.filter(w => !w.includes(' '));
    if (!words.length) words = unit.words.slice();
    return rand(words);
  }

  /* ---------- exercise builders ---------- */

  function introExercise(item, unit) {
    const info = itemInfo(item);
    const example = (unit.words || []).find(w => w.length > 1 && w.includes(info.item) && w !== info.item) || '';
    return {
      type: 'intro', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, audioPattern: info.pattern, example,
      prompt: 'New signal', instruction: 'Listen to the rhythm, then say it out loud.'
    };
  }

  function patternToItem(item, n) {
    const info = itemInfo(item);
    return {
      type: 'choice', mode: 'pattern-to-item', kind: info.kind, item: info.item,
      label: info.label, sub: info.sub, pattern: info.pattern, audioPattern: info.pattern,
      prompt: promptForItem(info), options: optionsForItem(item, n, 4), answer: item,
      showPattern: true
    };
  }

  function itemToPattern(item, n) {
    const info = itemInfo(item);
    return {
      type: 'choice', mode: 'item-to-pattern', kind: info.kind, item: info.item,
      label: info.label, sub: info.sub, pattern: info.pattern, audioPattern: info.pattern,
      prompt: 'Which is the Morse for ' + nameForPrompt(info) + '?',
      options: optionsForPattern(item, n, 4), answer: info.pattern,
      showPattern: false, showItem: true
    };
  }

  function listenExercise(item, n) {
    const info = itemInfo(item);
    return {
      type: 'listen', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, audioPattern: info.pattern, prompt: 'What do you hear?',
      options: optionsForItem(item, n, 4), answer: item, showPattern: false
    };
  }

  function readWordExercise(item, n) {
    const info = itemInfo(item);
    return {
      type: 'choice', mode: 'pattern-to-item', kind: info.kind, item: info.item,
      label: info.label, sub: info.sub, pattern: info.pattern, audioPattern: info.pattern,
      prompt: info.kind === 'code' ? 'What call sign is this?' : 'What does this signal say?',
      options: optionsForItem(item, n, 4), answer: item, showPattern: true, isWord: true
    };
  }

  function buildWordExercise(item, n) {
    const info = itemInfo(item);
    const chars = [...info.item];
    const distract = shuffle(learnedItems(n).filter(x => itemInfo(x).kind === 'letter' || itemInfo(x).kind === 'digit')).slice(0, 3);
    const tiles = [...chars, ...distract].map((ch, i) => ({ id: 't' + i, label: ch }));
    return {
      type: 'build-word', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, audioPattern: info.pattern,
      prompt: info.kind === 'code' ? 'Build the call sign you read' : 'Build what you read',
      answer: info.item, answerChars: chars, tiles: shuffle(tiles), showPattern: true
    };
  }

  function buildPatternExercise(item, n) {
    const info = itemInfo(item);
    const chars = [...info.item];
    const answerPatterns = chars.map(ch => MORSE[ch]).filter(Boolean);
    if (!answerPatterns.length) return null;
    const distractPool = shuffle(learnedItems(n).map(x => MORSE[x])).filter(p => p && !answerPatterns.includes(p));
    const extra = distractPool.slice(0, 3);
    const tiles = [...answerPatterns, ...extra].map((p, i) => ({ id: 'p' + i, pattern: p }));
    return {
      type: 'build-pattern', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, prompt: 'Build the Morse for ' + info.label + '.',
      answerPatterns, tiles: shuffle(tiles), showItem: true
    };
  }

  function matchExercise(items) {
    const pairs = items.map((item, i) => {
      const info = itemInfo(item);
      return { id: 'm' + i, item: info.item, label: info.label, sub: info.sub, pattern: info.pattern, kind: info.kind };
    });
    return {
      type: 'match', prompt: 'Tap the matching pairs',
      pairs,
      left: shuffle(pairs.map(p => p.id)),
      right: shuffle(pairs.map(p => p.id))
    };
  }

  function fillExercise(item) {
    const info = itemInfo(item);
    const p = info.pattern;
    if (!p || p.length < 2 || p.includes(' ')) return null;
    const idx = Math.floor(Math.random() * p.length);
    const answer = p[idx];
    return {
      type: 'fill', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: p, blankPattern: p.slice(0, idx) + '?' + p.slice(idx + 1),
      blankIndex: idx, answer, options: ['.', '-'], audioPattern: p,
      prompt: 'Complete the pattern for ' + info.label + '.'
    };
  }

  function typeExercise(item, n, opts = {}) {
    const info = itemInfo(item);
    return {
      type: 'type', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, audioPattern: info.pattern,
      prompt: opts.visual ? 'Type the English for this signal' : 'Type what you hear',
      answer: info.item, showPattern: !!opts.visual, isWord: !isSymbolKind(info.kind)
    };
  }

  function tapExercise(item) {
    const info = itemInfo(item);
    if (info.pattern.length > 6 || info.pattern.includes(' ')) return null;
    return {
      type: 'tap', kind: info.kind, item: info.item, label: info.label, sub: info.sub,
      pattern: info.pattern, audioPattern: info.pattern,
      prompt: 'Tap out ' + (info.kind === 'letter' ? 'the letter ' : info.kind === 'digit' ? 'the number ' : '') + info.label + '.',
      answer: info.pattern
    };
  }

  function pickMatchItems(plan, unit, n, count = 4) {
    const candidates = uniq([...(plan.newItems || []), ...((plan.words && plan.words.length) ? plan.words : unit.words)]);
    const usable = candidates.filter(x => {
      const info = itemInfo(x);
      return info.pattern && info.pattern.length <= 30;
    });
    const chosen = [];
    const seen = new Set();
    for (const c of shuffle(usable)) {
      const info = itemInfo(c);
      if (!seen.has(info.pattern)) { seen.add(info.pattern); chosen.push(c); }
      if (chosen.length >= count) break;
    }
    if (chosen.length < 3) {
      for (const c of shuffle(learnedItems(n))) {
        const info = itemInfo(c);
        if (!seen.has(info.pattern)) { seen.add(info.pattern); chosen.push(c); }
        if (chosen.length >= count) break;
      }
    }
    return chosen;
  }

  /* ---------- lesson assembly ---------- */

  function canBuildWord(item) {
    const info = itemInfo(item);
    return info.kind !== 'prosign' && !info.item.includes(' ') && info.item.length >= 2 && info.item.length <= 8 && [...info.item].every(ch => MORSE[ch]);
  }

  function canBuildPattern(item) {
    const info = itemInfo(item);
    return info.kind !== 'prosign' && !info.item.includes(' ') && info.item.length >= 2 && info.item.length <= 5 && [...info.item].every(ch => MORSE[ch]);
  }

  function chooseWord(plan, unit, predicate) {
    const words = uniq([...((plan.words && plan.words.length) ? plan.words : unit.words), ...(unit.words || [])]);
    const ok = words.filter(predicate);
    return ok.length ? rand(ok) : null;
  }

  function buildLesson(unit, lessonIndex, settings = {}) {
    const plan = unit.lessons[lessonIndex];
    if (!plan) return [];
    const n = unit.n;
    const listening = settings.listening !== false;
    const tapping = settings.tapping !== false;
    const exercises = [];
    const used = new Set();

    const newItems = plan.newItems || [];
    newItems.slice(0, 5).forEach(item => exercises.push(introExercise(item, unit)));

    const pushUnique = (ex) => {
      if (!ex) return false;
      const key = ex.type + '|' + ex.mode + '|' + ex.item + '|' + (ex.answer || '');
      if (used.has(key)) return false;
      used.add(key);
      exercises.push(ex);
      return true;
    };

    // Show every new signal once in context before the mixed practice.
    newItems.slice(0, 5).forEach(item => {
      pushUnique(patternToItem(item, n));
    });

    const focus = plan.focus || 'letters';
    const sequences = {
      letters: ['listen', 'pattern', 'item', 'match', 'readWord', 'fill', 'buildWord', 'type', 'listen', 'tap', 'pattern'],
      numbers: ['listen', 'pattern', 'item', 'match', 'readWord', 'fill', 'buildWord', 'type', 'tap', 'listen', 'item'],
      punctuation: ['listen', 'pattern', 'item', 'match', 'fill', 'readWord', 'type', 'item', 'tap', 'listen'],
      prosigns: ['pattern', 'listen', 'item', 'match', 'readWord', 'type', 'item', 'fill', 'listen'],
      phrases: ['readWord', 'listen', 'item', 'readWord', 'type', 'match', 'listen', 'item'],
      words: ['readWord', 'buildPattern', 'listen', 'buildWord', 'match', 'readWord', 'type', 'buildPattern', 'listen', 'fill', 'tap', 'item'],
      listen: ['listen', 'type', 'listen', 'match', 'listen', 'buildWord', 'readWord', 'listen', 'type', 'fill', 'tap'],
      callsigns: ['listen', 'readWord', 'buildWord', 'type', 'match', 'listen', 'buildWord', 'item', 'readWord'],
      mixed: ['pattern', 'readWord', 'listen', 'buildPattern', 'match', 'item', 'type', 'listen', 'buildWord', 'fill', 'tap', 'readWord', 'item']
    };
    const seq = (sequences[focus] || sequences.letters).slice();
    let target = newItems.length >= 5 ? 14 : newItems.length >= 3 ? 13 : 12;
    if (focus === 'phrases') target = 12;

    let lastType = exercises.length ? exercises[exercises.length - 1].type : '';
    let attempts = 0;
    while (exercises.length < target && attempts < 80) {
      attempts++;
      let kind = seq[(exercises.length + attempts) % seq.length];
      if (kind === 'listen' && !listening) kind = focus === 'words' ? 'readWord' : 'pattern';
      if (kind === 'tap' && !tapping) kind = 'fill';
      if (kind === lastType) {
        const alt = seq[(seq.indexOf(kind) + 1) % seq.length];
        if (alt !== kind) kind = alt;
      }

      let ex = null;
      if (kind === 'pattern') {
        ex = patternToItem(pickSymbol(plan, unit, n), n);
      } else if (kind === 'item') {
        ex = itemToPattern(pickSymbol(plan, unit, n), n);
      } else if (kind === 'listen') {
        const useWord = chance(focus === 'listen' ? 0.5 : 0.35);
        if (useWord) {
          const w = chooseWord(plan, unit, w => canBuildWord(w));
          ex = w ? listenExercise(w, n) : listenExercise(pickSymbol(plan, unit, n), n);
        } else {
          ex = listenExercise(pickSymbol(plan, unit, n), n);
        }
      } else if (kind === 'readWord') {
        const w = chooseWord(plan, unit, w => itemInfo(w).pattern && itemInfo(w).item.length <= 14);
        ex = w ? readWordExercise(w, n) : null;
      } else if (kind === 'buildWord') {
        const w = chooseWord(plan, unit, canBuildWord);
        ex = w ? buildWordExercise(w, n) : null;
      } else if (kind === 'buildPattern') {
        const w = chooseWord(plan, unit, canBuildPattern);
        ex = w ? buildPatternExercise(w, n) : null;
      } else if (kind === 'match') {
        const items = pickMatchItems(plan, unit, n, focus === 'phrases' ? 3 : 4);
        if (items.length >= 3) ex = matchExercise(items);
      } else if (kind === 'fill') {
        const sym = pickSymbol(plan, unit, n);
        ex = fillExercise(sym);
        if (!ex) {
          const long = learnedItems(n).filter(i => itemInfo(i).pattern.length >= 2 && !itemInfo(i).pattern.includes(' '));
          if (long.length) ex = fillExercise(rand(long));
        }
      } else if (kind === 'type') {
        const useWord = chance(0.45);
        if (useWord) {
          const w = chooseWord(plan, unit, w => !w.includes(' ') && itemInfo(w).item.length <= 8);
          ex = w ? typeExercise(w, n) : null;
        } else {
          ex = typeExercise(pickSymbol(plan, unit, n), n);
        }
      } else if (kind === 'tap') {
        const candidates = learnedItems(n).filter(i => itemInfo(i).pattern.length <= 5 && !itemInfo(i).pattern.includes(' '));
        ex = candidates.length ? tapExercise(rand(candidates)) : null;
      }

      if (pushUnique(ex)) {
        lastType = ex.type;
      }
    }

    // Guarantee a varied lesson even when random picks collide.
    const anyWord = (pred) => {
      const local = uniq([...(plan.words || []), ...(unit.words || [])]).filter(pred);
      if (local.length) return rand(local);
      const global = wordsThrough(n).filter(pred);
      return global.length ? rand(global) : null;
    };
    const has = (fn) => exercises.some(fn);
    const ensure = (present, make) => {
      if (present()) return;
      for (let tries = 0; tries < 12; tries++) {
        const ex = make();
        if (ex && pushUnique(ex)) return;
      }
    };
    ensure(
      () => has(e => e.type === 'match'),
      () => { const items = pickMatchItems(plan, unit, n, focus === 'phrases' ? 3 : 4); return items.length >= 3 ? matchExercise(items) : null; }
    );
    if (listening) {
      ensure(
        () => has(e => e.type === 'listen'),
        () => {
          const w = anyWord(w => canBuildWord(w));
          return chance(0.5) && w ? listenExercise(w, n) : listenExercise(pickSymbol(plan, unit, n), n);
        }
      );
    }
    ensure(
      () => has(e => e.type === 'fill'),
      () => {
        const long = learnedItems(n).filter(x => itemInfo(x).pattern.length >= 2 && !itemInfo(x).pattern.includes(' '));
        return long.length ? fillExercise(rand(long)) : null;
      }
    );
    ensure(
      () => has(e => e.type === 'type'),
      () => {
        const w = anyWord(w => !w.includes(' ') && itemInfo(w).item.length <= 8);
        return chance(0.4) && w ? typeExercise(w, n) : typeExercise(pickSymbol(plan, unit, n), n);
      }
    );
    if (tapping) {
      ensure(
        () => has(e => e.type === 'tap'),
        () => {
          const candidates = learnedItems(n).filter(x => itemInfo(x).pattern.length <= 5 && !itemInfo(x).pattern.includes(' '));
          return candidates.length ? tapExercise(rand(candidates)) : null;
        }
      );
    }
    ensure(
      () => has(e => e.type === 'choice' && e.mode === 'item-to-pattern'),
      () => itemToPattern(pickSymbol(plan, unit, n), n)
    );
    if (['words', 'phrases', 'listen', 'callsigns', 'mixed', 'numbers'].includes(focus)) {
      ensure(
        () => has(e => e.type === 'choice' && e.mode === 'pattern-to-item' && e.isWord),
        () => { const w = anyWord(w => itemInfo(w).pattern && itemInfo(w).item.length <= 14); return w ? readWordExercise(w, n) : null; }
      );
    }
    return exercises;
  }

  function buildReviewLesson(unit, settings = {}) {
    const n = unit.n;
    const listening = settings.listening !== false;
    const tapping = settings.tapping !== false;
    const plan = { newItems: unit.newItems, words: unit.words };
    const exercises = [];
    const used = new Set();
    const push = (ex) => {
      if (!ex) return false;
      const key = ex.type + '|' + ex.mode + '|' + ex.item + '|' + (ex.answer || '');
      if (used.has(key)) return false;
      used.add(key); exercises.push(ex); return true;
    };
    const seq = ['pattern', 'readWord', 'listen', 'buildPattern', 'match', 'item', 'type', 'listen', 'buildWord', 'fill', 'tap', 'pattern', 'readWord', 'type', 'item'];
    let i = 0;
    let guard = 0;
    while (exercises.length < 14 && guard < 100) {
      guard++;
      let kind = seq[i++ % seq.length];
      if (kind === 'listen' && !listening) kind = 'readWord';
      if (kind === 'tap' && !tapping) kind = 'fill';
      let ex = null;
      if (kind === 'pattern') ex = patternToItem(pickSymbol(plan, unit, n, { newBias: 0.4 }), n);
      else if (kind === 'item') ex = itemToPattern(pickSymbol(plan, unit, n, { newBias: 0.4 }), n);
      else if (kind === 'listen') {
        const w = chooseWord(plan, unit, w => itemInfo(w).item.length <= 12);
        ex = chance(0.5) && w ? listenExercise(w, n) : listenExercise(pickSymbol(plan, unit, n), n);
      } else if (kind === 'readWord') {
        const w = chooseWord(plan, unit, w => itemInfo(w).item.length <= 14);
        ex = w ? readWordExercise(w, n) : null;
      } else if (kind === 'buildWord') {
        const w = chooseWord(plan, unit, canBuildWord);
        ex = w ? buildWordExercise(w, n) : null;
      } else if (kind === 'buildPattern') {
        const w = chooseWord(plan, unit, canBuildPattern);
        ex = w ? buildPatternExercise(w, n) : null;
      } else if (kind === 'match') {
        const items = pickMatchItems(plan, unit, n, unit.newItems.length === 0 ? 4 : 3);
        if (items.length >= 3) ex = matchExercise(items);
      } else if (kind === 'fill') {
        const long = learnedItems(n).filter(x => itemInfo(x).pattern.length >= 2 && !itemInfo(x).pattern.includes(' '));
        ex = long.length ? fillExercise(rand(long)) : null;
      } else if (kind === 'type') {
        const w = chooseWord(plan, unit, w => !w.includes(' ') && itemInfo(w).item.length <= 8);
        ex = chance(0.5) && w ? typeExercise(w, n) : typeExercise(pickSymbol(plan, unit, n), n);
      } else if (kind === 'tap') {
        const candidates = learnedItems(n).filter(x => itemInfo(x).pattern.length <= 5 && !itemInfo(x).pattern.includes(' '));
        ex = candidates.length ? tapExercise(rand(candidates)) : null;
      }
      push(ex);
    }
    return exercises;
  }

  function buildMistakeLesson(mistakes, settings = {}) {
    if (!mistakes || !mistakes.length) return [];
    const exercises = [];
    const used = new Set();
    const pool = mistakes.slice(-20);
    for (let i = 0; i < 10 && pool.length; i++) {
      const m = pool[i % pool.length];
      const info = itemInfo(m.item);
      if (!info.pattern) continue;
      let ex;
      const roll = Math.random();
      if (roll < 0.4) ex = patternToItem(info.item, m.unitN || 15);
      else if (roll < 0.65) ex = listenExercise(info.item, m.unitN || 15);
      else if (roll < 0.82) ex = itemToPattern(info.item, m.unitN || 15);
      else ex = typeExercise(info.item, m.unitN || 15, { visual: true });
      const key = ex.type + '|' + ex.item + '|' + ex.answer;
      if (!used.has(key)) { used.add(key); exercises.push(ex); }
    }
    return exercises;
  }

  function buildSpeedLesson(unitN, settings = {}) {
    const unit = getUnit(Math.min(15, Math.max(9, unitN || 14)));
    const n = unitN || 14;
    const plan = { newItems: [], words: wordsThrough(n) };
    const exercises = [];
    const seq = ['listen', 'type', 'listen', 'readWord', 'type', 'listen', 'buildWord', 'listen', 'type', 'readWord', 'listen', 'item'];
    for (let i = 0; i < 12; i++) {
      let ex = null;
      const kind = seq[i % seq.length];
      if (kind === 'listen') {
        const w = chooseWord(plan, unit, w => !w.includes(' ') && itemInfo(w).item.length <= 8);
        ex = chance(0.65) && w ? listenExercise(w, n) : listenExercise(pickSymbol(plan, unit, n), n);
      } else if (kind === 'type') {
        const w = chooseWord(plan, unit, w => !w.includes(' ') && itemInfo(w).item.length <= 8);
        ex = chance(0.5) && w ? typeExercise(w, n) : typeExercise(pickSymbol(plan, unit, n), n);
      } else if (kind === 'readWord') {
        const w = chooseWord(plan, unit, w => itemInfo(w).item.length <= 12);
        ex = w ? readWordExercise(w, n) : null;
      } else if (kind === 'buildWord') {
        const w = chooseWord(plan, unit, canBuildWord);
        ex = w ? buildWordExercise(w, n) : null;
      } else if (kind === 'item') {
        ex = itemToPattern(pickSymbol(plan, unit, n), n);
      }
      if (ex) { ex.fast = true; exercises.push(ex); }
    }
    return exercises;
  }

  function buildHeartLesson(n = 4) {
    const unit = getUnit(n);
    const plan = { newItems: learnedItems(n).filter(i => itemInfo(i).kind === 'letter').slice(0, 6), words: [] };
    const exercises = [];
    for (let i = 0; i < 5; i++) {
      const item = pickSymbol(plan, unit, n, { newBias: 0.5 });
      exercises.push(chance(0.5) ? patternToItem(item, n) : listenExercise(item, n));
    }
    return exercises;
  }

  function buildStoryQuestions(story) {
    const lines = (story.lines || []).filter(l => l.text);
    if (lines.length < 2) return [];
    const a = lines[0];
    const b = lines[1];
    const textOptions = shuffle(uniq([a.text, ...lines.slice(1).map(l => l.text), '73'])).slice(0, 3);
    if (!textOptions.includes(a.text)) textOptions[0] = a.text;
    const patternOptions = shuffle(uniq([patternFor(b.text), ...lines.filter(l => l !== b).map(l => patternFor(l.text))])).slice(0, 3);
    if (!patternOptions.includes(patternFor(b.text))) patternOptions[0] = patternFor(b.text);
    return [
      {
        type: 'choice', mode: 'pattern-to-text', kind: 'story', item: a.text,
        pattern: patternFor(a.text), audioPattern: patternFor(a.text),
        prompt: 'What does this signal mean?', options: textOptions, answer: a.text,
        showPattern: true, speaker: a.speaker, story: true
      },
      {
        type: 'choice', mode: 'text-to-pattern', kind: 'story', item: b.text,
        pattern: patternFor(b.text), audioPattern: patternFor(b.text),
        prompt: 'Which signal says this?', options: patternOptions, answer: patternFor(b.text),
        showItem: true, text: b.text, showPattern: false, speaker: b.speaker, story: true
      }
    ];
  }

  /* ---------- nodes ---------- */

  const NODES = [];
  UNITS.forEach(u => {
    u.lessons.forEach((l, i) => {
      NODES.push({
        id: u.id + '-l' + (i + 1), unitN: u.n, type: 'lesson', lessonIndex: i,
        title: l.title, xp: 10, color: u.color, dark: u.dark
      });
    });
    NODES.push({ id: u.id + '-story', unitN: u.n, type: 'story', title: u.story.title, xp: 10, color: '#8a7396', dark: '#6f5a7a' });
    NODES.push({ id: u.id + '-chest', unitN: u.n, type: 'chest', title: 'Treasure Chest', xp: 0, color: '#c2a15a', dark: '#9d8148' });
    NODES.push({ id: u.id + '-trophy', unitN: u.n, type: 'review', title: 'Unit Review', xp: 20, color: '#c2a15a', dark: '#9d8148' });
  });

  function nodeInfo(id) {
    const node = NODES.find(n => n.id === id);
    if (!node) return null;
    const unit = getUnit(node.unitN);
    return { ...node, unit, lesson: node.type === 'lesson' ? unit.lessons[node.lessonIndex] : null, story: node.type === 'story' ? unit.story : null };
  }

  function nodeIndex(id) { return NODES.findIndex(n => n.id === id); }

  function isNodeUnlocked(id, completed) {
    const idx = nodeIndex(id);
    if (idx < 0) return false;
    if (idx === 0) return true;
    return !!completed[NODES[idx - 1].id];
  }

  function nextNode(completed) {
    return NODES.find(n => !completed[n.id]) || null;
  }

  function unitNodes(n) { return NODES.filter(x => x.unitN === n); }

  function unitComplete(n, completed) {
    const u = getUnit(n);
    return !!completed[u.id + '-trophy'];
  }

  function sectionComplete(sectionN, completed) {
    return UNITS.filter(u => u.section === sectionN).every(u => unitComplete(u.n, completed));
  }

  function courseComplete(completed) {
    return UNITS.every(u => unitComplete(u.n, completed));
  }

  function nextUnitN(completed) {
    const next = UNITS.find(u => !unitComplete(u.n, completed));
    return next ? next.n : null;
  }

  function unitProgress(n, completed) {
    const nodes = unitNodes(n);
    return nodes.filter(x => completed[x.id]).length / nodes.length;
  }

  window.MorseContent = {
    ...D,
    LETTERS, DIGITS, PUNCT, NODES,
    patternFor, itemInfo, learnedItems, wordsThrough, getUnit, getSection,
    shuffle, rand, uniq,
    optionsForItem, optionsForPattern,
    introExercise, patternToItem, itemToPattern, listenExercise, readWordExercise,
    buildWordExercise, buildPatternExercise, matchExercise, fillExercise, typeExercise, tapExercise,
    buildLesson, buildReviewLesson, buildMistakeLesson, buildSpeedLesson, buildHeartLesson, buildStoryQuestions,
    nodeInfo, nodeIndex, isNodeUnlocked, nextNode, unitNodes, unitComplete, sectionComplete,
    courseComplete, nextUnitN, unitProgress, canBuildWord, canBuildPattern
  };
})();
