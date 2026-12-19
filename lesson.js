/* MorseLingo — lesson player (part 1: rendering) */
(function () {
  'use strict';
  const C = window.MorseContent, M = window.ML, I = window.MorseIcons, A = window.MorseArt, AU = window.MorseAudio;
  const esc = M.esc, $ = M.$, $$ = M.$$;

  const PRAISE = ['Nice!', 'Great job!', 'Excellent!', 'You got it!', 'Awesome!', 'Well done!', 'Exactly!'];
  const MASCOT_PRAISE = ['Nice!', 'Great job!', 'You’re on a roll!', 'Exactly!', 'Well done!', 'Look at you go!'];
  const MASCOT_WRONG = ['Not quite — you’ve got this!', 'Almost! Give it another go.', 'Mistakes help you learn!', 'Keep going — you’ll get it.'];
  const MASCOT_PRAISE_CHAT = ['That is the sound of progress!', 'Your ear is getting sharp!', 'Clean copy — QSL!', 'Dot-ally excellent!', 'One small win at a time.'];
  const MASCOT_WRONG_CHAT = ['Hey, even SOS pros practice.', 'Breathe. Listen once more, slowly.', 'Wrong beeps are how ears learn.', 'I believe in your ear. Again!'];
  const MASCOT_TIP_CHAT = ['Tip: say the pattern out loud.', 'Dots are quick, dashes are long.', 'Guess boldly — then listen again.', 'You have got this, operator.'];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  let root = null;
  let s = null;
  let key = null;          // held straight-key tone { osc, g }
  let audioTok = 0;        // guards audio button animations
  let storyTok = 0;        // guards story "play all"
  let listenersAttached = false;
  let lastLesson = null;   // remembered for out-of-hearts refill

  const L = M.Lesson = {
    active: false,
    startNode, startPractice, close: closeLesson, requestQuit,
    start, _s: () => s
  };

  /* ------------------------------------------------------------------ */
  /* session setup                                                       */
  /* ------------------------------------------------------------------ */
  function ensureRoot() {
    root = document.getElementById('lessonRoot');
    if (!root) return false;
    if (!listenersAttached) { attachListeners(); listenersAttached = true; }
    return true;
  }

  function openRootUI() {
    const r = ensureRoot();
    if (!r) return;
    root.classList.remove('hidden');
    M.Lesson.active = true;
    M.lessonOpen = true;
    document.body.classList.add('lesson-open', 'modal-open');
    AU.unlock();
    window.scrollTo(0, 0);
  }

  function closeRootUI() {
    stopAudio(); stopKeyTone(); storyTok++; storyPlaying = false;
    if (root) { root.innerHTML = ''; root.classList.add('hidden'); }
    M.Lesson.active = false;
    M.lessonOpen = false;
    if (!M.modalIsOpen() && !M.onboardingOpen) document.body.classList.remove('lesson-open', 'modal-open');
    else document.body.classList.remove('lesson-open');
    s = null;
  }

  function closeLesson() {
    closeRootUI();
    if (M.go) M.go('learn', { scroll: true });
  }

  function ensureHearts() {
    if (M.state.shop.super) return true;
    M.regenHearts(false);
    if (M.heartsValue() <= 0) {
      if (M.Modals && M.Modals.openOutOfHearts) M.Modals.openOutOfHearts();
      return false;
    }
    return true;
  }

  function beginSession(cfg) {
    stopAudio(); stopKeyTone(); storyTok++;
    openRootUI();
    const exercises = cfg.exercises || [];
    s = {
      kind: cfg.kind || 'lesson', nodeId: cfg.nodeId || null, unitN: cfg.unitN || null,
      lessonIndex: cfg.lessonIndex == null ? null : cfg.lessonIndex,
      title: cfg.title || '', xpBase: cfg.xpBase == null ? null : cfg.xpBase,
      exercises, exStates: exercises.map(() => null), idx: 0, phase: 'quiz',
      graded: false, status: 'input', statusTitle: '', statusDetail: '', skippedThis: false,
      mascotMsg: '', mascotMood: 'happy',
      answered: 0, correct: 0, skipped: 0, mistakes: 0, combo: 0, maxCombo: 0,
      startedAt: Date.now(), finished: false, result: null, clearItems: [],
      story: null, _resetScroll: true
    };
    lastLesson = cfg;
    setupExercise(0);
    render();
  }

  function start(cfg) { beginSession(cfg); }

  function startNode(nodeId) {
    const info = C.nodeInfo(nodeId);
    if (!info) return;
    if (info.type === 'chest') return;
    if (!C.isNodeUnlocked(nodeId, M.state.course.completed)) {
      M.toast('Finish the previous lesson first.', { icon: I.icon('lock', 18) });
      return;
    }
    if (!ensureHearts()) return;
    if (info.type === 'story') { startStory(info); return; }
    if (info.type === 'lesson') {
      const exs = C.buildLesson(info.unit, info.lessonIndex, M.state.settings);
      beginSession({ kind: 'lesson', nodeId, unitN: info.unitN, lessonIndex: info.lessonIndex, title: info.lesson.title, xpBase: null, exercises: exs });
    } else {
      const exs = C.buildReviewLesson(info.unit, M.state.settings);
      beginSession({ kind: 'review', nodeId, unitN: info.unitN, lessonIndex: null, title: info.unit.title + ' Review', xpBase: null, exercises: exs });
    }
  }

  function activeUnitN() {
    const n = C.nextUnitN(M.state.course.completed);
    return n || 15;
  }

  function buildListening(n) {
    const learned = C.learnedItems(n).map((i) => C.itemInfo(i)).filter((x) => x.pattern).map((x) => x.item);
    const words = C.wordsThrough(n).filter((w) => !w.includes(' ') && C.canBuildWord(w) && C.itemInfo(w).pattern);
    const out = [], used = new Set();
    let guard = 0;
    while (out.length < 10 && guard++ < 120) {
      const useWord = words.length && Math.random() < 0.4;
      const item = useWord ? C.rand(words) : C.rand(learned);
      if (!item || used.has(item)) continue;
      used.add(item);
      out.push(C.listenExercise(item, n));
    }
    return out;
  }

  function buildTapping(n) {
    const pool = C.learnedItems(n).filter((i) => {
      const inf = C.itemInfo(i);
      return inf.pattern && inf.pattern.length <= 5 && !inf.pattern.includes(' ');
    });
    const out = [], used = new Set();
    let guard = 0;
    while (out.length < 10 && guard++ < 120 && pool.length) {
      const item = C.rand(pool);
      if (used.has(item)) continue;
      const ex = C.tapExercise(item);
      if (!ex) continue;
      used.add(item); out.push(ex);
    }
    return out;
  }

  function startPractice(mode) {
    const completed = M.state.course.completed;
    const n = activeUnitN();
    const unit = C.getUnit(n);
    let exercises = [], kind = mode, title = 'Practice', xpBase = 10;
    if (mode === 'heart') {
      exercises = C.buildHeartLesson(Math.min(n, 6)); kind = 'heart'; title = 'Practice to earn a heart'; xpBase = 0;
    } else {
      if (mode === 'speed' && !M.speedUnlocked()) { M.toast('Speed Challenge unlocks after Unit 8.', { icon: I.icon('lock', 18) }); return; }
      if (!ensureHearts()) return;
      if (mode === 'mistakes') {
        exercises = C.buildMistakeLesson(M.state.mistakes, M.state.settings);
        if (!exercises.length) { M.toast('No mistakes to review. Nice work!', { icon: I.icon('checkCircle', 18) }); return; }
        kind = 'mistakes'; title = 'Mistake review'; xpBase = 10;
      } else if (mode === 'listening') {
        exercises = buildListening(n); kind = 'listening'; title = 'Listening practice'; xpBase = 10;
      } else if (mode === 'tapping') {
        exercises = buildTapping(n); kind = 'tapping'; title = 'Tap practice'; xpBase = 10;
      } else if (mode === 'speed') {
        exercises = C.buildSpeedLesson(n, M.state.settings); kind = 'speed'; title = 'Speed Challenge'; xpBase = 15;
      } else {
        exercises = C.buildReviewLesson(unit, M.state.settings); kind = 'practice'; title = 'Mixed review'; xpBase = 10;
      }
    }
    if (!exercises.length) { M.toast('Nothing to practice right now.'); return; }
    beginSession({ kind, nodeId: null, unitN: n, lessonIndex: null, title, xpBase, exercises });
  }

  function startStory(info) {
    stopAudio(); stopKeyTone(); storyTok++;
    openRootUI();
    const story = info.story;
    s = {
      kind: 'story', nodeId: info.id, unitN: info.unitN, lessonIndex: null, title: story.title, xpBase: null,
      exercises: [], exStates: [], idx: 0, phase: 'reader', story,
      graded: false, status: 'input', statusTitle: '', statusDetail: '', skippedThis: false,
      mascotMsg: '', mascotMood: 'happy',
      answered: 0, correct: 0, skipped: 0, mistakes: 0, combo: 0, maxCombo: 0,
      startedAt: Date.now(), finished: false, result: null, clearItems: [], _resetScroll: true
    };
    lastLesson = { story: true, nodeId: info.id, unitN: info.unitN };
    render();
  }

  /* ------------------------------------------------------------------ */
  /* exercise state                                                      */
  /* ------------------------------------------------------------------ */
  function cur() { return s && s.exercises[s.idx]; }
  function curEs() { return s.exStates[s.idx]; }

  function initEx(ex) {
    switch (ex.type) {
      case 'choice': return { selected: null };
      case 'fill': return { selected: null };
      case 'listen': return { selected: null, skipped: false, autoPlayed: false };
      case 'build-word': case 'build-pattern': return { picked: [] };
      case 'match': return { matched: [], selLeft: null, selRight: null, flash: null, hadWrong: false, allMatched: false, recorded: false };
      case 'type': return { value: '', skipped: false, autoPlayed: false };
      case 'tap': return { input: [], pressing: false, keyDown: false, downAt: 0 };
      case 'intro': return { autoPlayed: false };
      default: return {};
    }
  }

  function setupExercise(i) {
    const ex = s.exercises[i];
    if (!ex) return;
    if (!s.exStates[i]) s.exStates[i] = initEx(ex);
    s.graded = false; s.status = 'input'; s.statusTitle = ''; s.statusDetail = '';
    s.skippedThis = false; s.mascotMsg = ''; s.mascotMood = 'happy';
    s._resetScroll = true;
  }

  function isReady(ex, es) {
    if (!ex || !es) return false;
    switch (ex.type) {
      case 'intro': return true;
      case 'choice': case 'listen': case 'fill': return es.selected != null;
      case 'build-word': return es.picked.length === ex.answerChars.length;
      case 'build-pattern': return es.picked.length === ex.answerPatterns.length;
      case 'type': return es.value.trim().length > 0;
      case 'tap': return es.input.length === ex.answer.length;
      default: return true;
    }
  }

  function isPatternOptions(ex) { return ex.mode === 'item-to-pattern' || ex.mode === 'text-to-pattern'; }

  function solutionHtml(ex) {
    let label = ex.label || ex.item || ex.answer || '';
    let pattern = ex.pattern || '';
    if (ex.type === 'choice' && ex.mode === 'pattern-to-item') { label = ex.answer; pattern = ex.pattern; }
    else if (ex.type === 'choice' && ex.mode === 'pattern-to-text') { label = ex.answer; pattern = ex.pattern; }
    else if (ex.type === 'choice' && (ex.mode === 'item-to-pattern' || ex.mode === 'text-to-pattern')) { label = ex.text || ex.label || ex.item || ''; pattern = ex.answer; }
    else if (ex.type === 'listen') { label = ex.answer; pattern = ex.pattern; }
    else if (ex.type === 'fill') { label = ex.label; pattern = ex.pattern; }
    else if (ex.type === 'build-word') { label = ex.answer; pattern = pattern || C.patternFor(ex.answer); }
    else if (ex.type === 'build-pattern') { label = ex.label || ex.item; pattern = (ex.answerPatterns || []).join(' '); }
    else if (ex.type === 'type') { label = ex.answer; pattern = ex.pattern; }
    else if (ex.type === 'tap') { label = ex.label || ex.item; pattern = ex.answer; }
    const showLabel = label && !(ex.type === 'fill' && /^[.\-]$/.test(String(label)) === false) ? label : label;
    return `<span class="solution-item"><b>${esc(showLabel)}</b>${M.patternHtml(pattern)}</span>`;
  }

  /* ------------------------------------------------------------------ */
  /* rendering — quiz                                                    */
  /* ------------------------------------------------------------------ */
  function render() {
    if (!root || !s) return;
    if (s.finished) { renderComplete(); return; }
    if (s.phase === 'reader') { renderStoryReader(); return; }

    const ex = cur(), es = curEs();
    const bodyPrev = root.querySelector('.lesson-body');
    const prevScroll = bodyPrev ? bodyPrev.scrollTop : 0;
    const total = s.exercises.length;
    const done = s.idx + (s.graded && s.status === 'correct' ? 1 : 0);
    const pct = Math.round((done / Math.max(1, total)) * 100);
    const hearts = s.kind === 'heart' ? '<div style="width:56px" aria-hidden="true"></div>' : heartsHtml();
    const header = `<header class="lesson-header">
      <button class="icon-btn lesson-close" type="button" data-l="quit" aria-label="Quit lesson">${I.icon('close', 26)}</button>
      <div class="lesson-progress" role="progressbar" aria-label="Lesson progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><div class="lesson-progress-fill" style="width:${pct}%"></div></div>
      ${hearts}
    </header>`;
    let body;
    if (ex.type === 'intro') body = introHtml(ex, es);
    else if (ex.type === 'choice') body = choiceHtml(ex, es);
    else if (ex.type === 'listen') body = listenHtml(ex, es);
    else if (ex.type === 'build-word') body = buildWordHtml(ex, es);
    else if (ex.type === 'build-pattern') body = buildPatternHtml(ex, es);
    else if (ex.type === 'match') body = matchHtml(ex, es);
    else if (ex.type === 'fill') body = fillHtml(ex, es);
    else if (ex.type === 'type') body = typeHtml(ex, es);
    else if (ex.type === 'tap') body = tapHtml(ex, es);
    else body = '';
    const footer = footerHtml(ex, es);
    root.innerHTML = `<div class="lesson-shell">${header}<div class="lesson-body"><div class="lesson-main">${body}</div></div>${footer}</div>`;
    const nb = root.querySelector('.lesson-body');
    if (nb) nb.scrollTop = s._resetScroll ? 0 : prevScroll;
    s._resetScroll = false;
    postRender(ex, es);
  }

  function heartsHtml() {
    if (M.state.shop.super) return `<div class="lesson-hearts" aria-label="Unlimited hearts">${I.heart(24)}<span>∞</span></div>`;
    const h = M.heartsValue();
    return `<div class="lesson-hearts${h <= 1 ? ' is-low' : ''}" aria-label="${h} hearts left">${I.heart(24)}<span>${h}</span></div>`;
  }

  function promptHtml(text, extra) {
    return `<div class="ex-prompt">${esc(text)}${extra || ''}</div>`;
  }

  function patternStage(pattern, withPlay) {
    return `<div class="pattern-stage">
      ${M.patternHtml(pattern, { big: true })}
      ${withPlay ? `<button class="audio-btn sm js-play" type="button" data-l="play" aria-label="Play signal">${I.icon('speaker', 24)}</button>` : ''}
    </div>`;
  }

  function itemStage(ex, opts) {
    const o = opts || {};
    const label = o.label != null ? o.label : (ex.label || ex.item || '');
    let cls = 'item-big';
    const kind = ex.kind || '';
    const len = String(label).length;
    if (o.quote) cls += ' is-word';
    else if (kind === 'letter' || kind === 'digit' || (kind === 'punct' && len === 1) || kind === 'prosign') cls += ' is-symbol';
    else if (len > 12) cls += ' is-long';
    else if (len > 2) cls += ' is-word';
    let sub = o.sub != null ? o.sub : (kind === 'letter' || kind === 'digit' || kind === 'punct') ? (ex.sub || '') : '';
    if (o.quote) sub = o.quote;
    return `<div class="item-stage">
      <div class="${cls}">${esc(label)}</div>
      ${sub ? `<div class="item-sub${kind === 'letter' || kind === 'digit' ? ' is-upper' : ''}">${esc(sub)}</div>` : ''}
    </div>`;
  }

  function optLabelHtml(val, ex) {
    const info = C.itemInfo(val);
    const kind = info.kind;
    const label = info.label;
    const showSub = kind === 'punct' || kind === 'prosign' || kind === 'term';
    const long = label.length > 10 || (showSub && (label + ' ' + info.sub).length > 16);
    return { html: `<span class="opt-main"><span>${esc(label)}</span>${showSub && info.sub ? `<span class="opt-sub">${esc(info.sub)}</span>` : ''}</span>`, long };
  }

  function optionsHtml(ex, es, opts) {
    const o = opts || {};
    const pat = isPatternOptions(ex);
    const canClick = !s.graded && !(o.locked);
    const revealedWrong = s.graded && s.status === 'wrong' && !s.skippedThis;
    const items = ex.options.map((val, i) => {
      let cls = 'opt', inner = '';
      if (pat) {
        inner = M.patternHtml(val);
        if (val.length > 9) cls += ' is-long';
      } else {
        const built = optLabelHtml(val, ex);
        inner = built.html;
        if (built.long) cls += ' is-long';
      }
      if (!s.graded) { if (es.selected === val) cls += ' is-selected'; }
      else if (val === ex.answer) cls += ' is-correct';
      else if (es.selected === val) cls += revealedWrong ? ' is-wrong' : ' is-dim';
      else cls += ' is-dim';
      return `<button type="button" class="${cls}" data-l="opt" data-idx="${i}" ${canClick ? '' : 'disabled'} aria-pressed="${es.selected === val}"><span class="opt-key" aria-hidden="true">${i + 1}</span>${inner}</button>`;
    }).join('');
    return `<div class="choice-grid" role="group" aria-label="Answer choices">${items}</div>`;
  }

  function choiceHtml(ex, es) {
    const patOpts = isPatternOptions(ex);
    let stage = '';
    if (ex.showPattern) stage = patternStage(ex.pattern, true);
    else if (ex.text) stage = itemStage(ex, { label: ex.text, quote: 'Decode this message', sub: '' });
    else stage = itemStage(ex, {});
    return `${promptHtml(ex.prompt || (patOpts ? 'Choose the Morse signal' : 'What does this signal say?'))}${stage}${optionsHtml(ex, es)}`;
  }

  function listenHtml(ex, es) {
    const revealed = es.skipped || s.graded;
    const disabled = s.graded ? 'disabled' : '';
    let html = `${promptHtml(ex.prompt || 'What do you hear?')}
      <div class="listen-stage">
        <button class="audio-btn js-play" type="button" data-l="play" aria-label="Play audio" ${disabled}>${I.icon('speaker', 40)}</button>
        <div class="audio-row">
          <button class="audio-btn sm turtle-btn" type="button" data-l="play-slow" aria-label="Play slowly" ${disabled}>${I.turtle(30)}</button>
          <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        </div>
      </div>`;
    if (revealed) html += patternStage(ex.pattern, false);
    if (!es.skipped && !s.graded) html += `<div class="skip-row"><button class="skip-link" type="button" data-l="skip">Can’t listen now</button></div>`;
    html += optionsHtml(ex, es);
    return html;
  }

  function introHtml(ex, es) {
    const kindLabel = { letter: 'letter', digit: 'number', punct: 'punctuation mark', prosign: 'prosign', term: 'radio term', code: 'radio code', phrase: 'phrase', word: 'word' }[ex.kind] || 'signal';
    const isWord = !['letter', 'digit', 'punct', 'prosign'].includes(ex.kind);
    return `<div class="intro-card">
      <div class="intro-badge">New ${esc(kindLabel)}</div>
      <div class="intro-label${isWord ? ' is-word' : ''}">${esc(ex.label)}</div>
      <div class="intro-sub">${esc(ex.sub || '')}</div>
      <div class="intro-pattern">
        ${M.patternHtml(ex.pattern, { big: true })}
        <button class="audio-btn sm js-play" type="button" data-l="play" aria-label="Play signal">${I.icon('speaker', 24)}</button>
      </div>
      ${ex.example ? `<div class="intro-example">As in <b>${esc(ex.example)}</b></div>` : ''}
      <p class="intro-instruction">${esc(ex.instruction || 'Listen to the rhythm, then say it out loud.')}</p>
    </div>`;
  }

  function buildAnswerHtml(ex, es, mode) {
    const isWord = mode === 'word';
    const targetLen = isWord ? ex.answerChars.length : ex.answerPatterns.length;
    const byId = (id) => ex.tiles.find((t) => t.id === id);
    let html = '';
    for (let i = 0; i < es.picked.length; i++) {
      const t = byId(es.picked[i]);
      if (!t) continue;
      let cls = 'tile' + (isWord ? '' : ' tile-sig');
      if (s.graded) cls += s.status === 'correct' ? ' is-correct' : (s.status === 'wrong' ? ' is-wrong' : '');
      const inner = isWord ? esc(t.label) : M.patternHtml(t.pattern);
      html += `<button type="button" class="${cls}" data-l="unpick" data-id="${esc(t.id)}" ${s.graded ? 'disabled' : ''} aria-label="Remove tile">${inner}</button>`;
    }
    for (let i = es.picked.length; i < targetLen; i++) {
      html += `<span class="tile is-placeholder" aria-hidden="true">${isWord ? '' : '·'}</span>`;
    }
    return html;
  }

  function buildBankHtml(ex, es, mode) {
    const isWord = mode === 'word';
    const used = new Set(es.picked);
    return ex.tiles.filter((t) => !used.has(t.id)).map((t) => {
      const inner = isWord ? esc(t.label) : M.patternHtml(t.pattern);
      return `<button type="button" class="tile${isWord ? '' : ' tile-sig'}" data-l="tile" data-id="${esc(t.id)}" ${s.graded ? 'disabled' : ''}>${inner}</button>`;
    }).join('');
  }

  function buildWordHtml(ex, es) {
    return `${promptHtml(ex.prompt || 'Build what you read')}
      ${patternStage(ex.pattern, true)}
      <div class="build-answer" aria-label="Your answer">${buildAnswerHtml(ex, es, 'word')}</div>
      <div class="tile-bank" role="group" aria-label="Letter tiles">${buildBankHtml(ex, es, 'word')}</div>`;
  }

  function buildPatternHtml(ex, es) {
    return `${promptHtml(ex.prompt || ('Build the Morse for ' + (ex.label || ex.item) + '.'))}
      ${itemStage(ex, { label: ex.label || ex.item, sub: ex.kind === 'letter' || ex.kind === 'digit' ? (ex.sub || '') : (ex.kind === 'code' ? 'Radio code' : (ex.sub || '')) })}
      <div class="build-answer" aria-label="Your answer">${buildAnswerHtml(ex, es, 'pattern')}</div>
      <div class="tile-bank" role="group" aria-label="Morse tiles">${buildBankHtml(ex, es, 'pattern')}</div>`;
  }

  function matchHtml(ex, es) {
    const col = (side) => {
      const ids = side === 'left' ? ex.left : ex.right;
      const isLeft = side === 'left';
      return ids.map((id) => {
        const p = ex.pairs.find((x) => x.id === id);
        if (!p) return '';
        let cls = 'match-tile';
        if (isLeft && p.label.length > 9) cls += ' is-long';
        const sel = isLeft ? es.selLeft === id : es.selRight === id;
        const matched = es.matched.includes(id);
        const flash = es.flash && (es.flash.left === id || es.flash.right === id);
        if (matched) cls += ' is-matched';
        else if (flash) cls += ' is-wrong';
        else if (sel) cls += ' is-selected';
        const inner = isLeft ? `<span>${esc(p.label)}</span>` : M.patternHtml(p.pattern);
        return `<button type="button" class="${cls}" data-l="match" data-side="${side}" data-id="${esc(id)}" ${matched || s.graded ? 'disabled' : ''}>${inner}</button>`;
      }).join('');
    };
    return `${promptHtml('Tap the matching pairs')}
      <div class="match-grid">
        <div class="match-col" aria-label="Signals">${col('left')}</div>
        <div class="match-col" aria-label="Morse patterns">${col('right')}</div>
      </div>`;
  }

  function glyphHtml(sym, big) {
    return `<i class="${sym === '-' ? 'g-dash' : 'g-dot'}" aria-hidden="true"></i>`;
  }

  function fillHtml(ex, es) {
    const pat = ex.blankPattern;
    const wrong = s.graded && s.status === 'wrong' && !s.skippedThis;
    let letters = '';
    for (let i = 0; i < pat.length; i++) {
      const ch = pat[i];
      if (ch === '?') {
        let bcls = 'fill-blank';
        if (s.graded) bcls += s.status === 'correct' ? ' is-correct' : ' is-wrong';
        else if (es.selected != null) bcls += ' is-filled';
        const inner = es.selected != null ? glyphHtml(es.selected) : '<span class="q-mark">?</span>';
        letters += `<span class="${bcls}">${inner}</span>`;
      } else {
        letters += `<span class="fill-char${wrong ? ' is-wrong' : ''}">${glyphHtml(ch)}</span>`;
      }
    }
    const opts = ['.', '-'].map((val, i) => {
      let cls = 'opt fill-opt';
      if (!s.graded) { if (es.selected === val) cls += ' is-selected'; }
      else if (val === ex.answer) cls += ' is-correct';
      else if (es.selected === val) cls += wrong ? ' is-wrong' : ' is-dim';
      else cls += ' is-dim';
      return `<button type="button" class="${cls}" data-l="fill" data-val="${val}" ${s.graded ? 'disabled' : ''} aria-pressed="${es.selected === val}"><span class="opt-key" aria-hidden="true">${i + 1}</span>${glyphHtml(val)}</button>`;
    }).join('');
    return `${promptHtml(ex.prompt || ('Complete the pattern for ' + ex.label + '.'))}
      <div class="fill-pattern" aria-label="Pattern with a missing symbol">${letters}</div>
      <div class="choice-grid fill-options">${opts}</div>`;
  }

  function typeHtml(ex, es) {
    const audioMode = !ex.showPattern;
    const revealed = es.skipped || (audioMode && s.graded);
    const disabled = s.graded ? 'disabled' : '';
    let html = `${promptHtml(ex.prompt || (audioMode ? 'Type what you hear' : 'Type the English for this signal'))}`;
    if (audioMode) {
      html += `<div class="listen-stage">
        <button class="audio-btn js-play" type="button" data-l="play" aria-label="Play audio" ${disabled}>${I.icon('speaker', 40)}</button>
        <div class="audio-row">
          <button class="audio-btn sm turtle-btn" type="button" data-l="play-slow" aria-label="Play slowly" ${disabled}>${I.turtle(30)}</button>
          <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        </div>
      </div>`;
      if (revealed) html += patternStage(ex.pattern, false);
      if (!es.skipped && !s.graded) html += `<div class="skip-row"><button class="skip-link" type="button" data-l="skip">Can’t listen now</button></div>`;
    } else {
      html += patternStage(ex.pattern, true);
    }
    let icls = 'type-input';
    if (s.graded) icls += s.status === 'correct' ? ' is-correct' : ' is-wrong';
    let val = es.value;
    if (s.graded && s.status === 'wrong' && !s.skippedThis && !val) val = '';
    html += `<div class="type-wrap">
      <input class="${icls}" id="typeInput" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false"
        placeholder="${audioMode ? 'Type what you hear' : 'Type the English'}" value="${esc(val)}" maxlength="40" aria-label="Your answer" ${s.graded ? 'disabled' : ''}>
      <div class="type-hint">${audioMode ? 'Type the letters or word in English.' : 'Type the English meaning.'}</div>
    </div>`;
    return html;
  }

  function tapSlotsHtml(ex, es) {
    const len = ex.answer.length;
    let html = '';
    for (let i = 0; i < len; i++) {
      const sym = es.input[i];
      html += `<span class="tap-slot${sym ? ' is-filled' : ''}">${sym ? glyphHtml(sym) : ''}</span>`;
    }
    return html;
  }

  function tapHtml(ex, es) {
    const len = ex.answer.length;
    const full = es.input.length >= len;
    const dis = s.graded || full ? 'disabled' : '';
    const label = ex.kind === 'letter' || ex.kind === 'digit' ? (ex.sub || '') : '';
    return `${promptHtml(ex.prompt || ('Tap out ' + (ex.label || ex.item) + '.'))}
      <div class="tap-zone">
        <div class="tap-slots" aria-label="Recorded signal">${tapSlotsHtml(ex, es)}</div>
        <button type="button" class="tap-pad${s.graded ? ' is-disabled' : ''}" data-l="tap-pad" aria-label="Straight key. Tap quickly for a dot, hold for a dash.">
          ${I.keySVG(52)}
          <span>Hold to key</span>
        </button>
        <div class="tap-legend">
          <span class="legend-chip">${glyphHtml('.')} Quick tap = dot</span>
          <span class="legend-chip">${glyphHtml('-')} Hold = dash</span>
        </div>
        <div class="tap-alt">
          <span class="tap-alt-label">Or use buttons</span>
          <button type="button" class="btn btn-outline" data-l="tap-key" data-sym="." ${dis}>Dot .</button>
          <button type="button" class="btn btn-outline" data-l="tap-key" data-sym="-" ${dis}>Dash –</button>
          <button type="button" class="btn btn-outline" data-l="tap-undo" ${s.graded || !es.input.length ? 'disabled' : ''}>Undo</button>
        </div>
        <div class="tap-hint">Tip: on a keyboard hold Space, or press <b>.</b> and <b>-</b>.</div>
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* footer                                                              */
  /* ------------------------------------------------------------------ */
  function footerHtml(ex, es) {
    if (ex.type === 'intro') {
      return `<footer class="lesson-footer status-input"><div class="footer-row"><div class="footer-inner"><div></div>
        <button type="button" class="btn btn-green" data-l="continue">CONTINUE</button></div></div></footer>`;
    }
    if (!s.graded) {
      const ready = isReady(ex, es);
      return `<footer class="lesson-footer status-input"><div class="footer-row"><div class="footer-inner"><div></div>
        <button type="button" class="btn btn-green" data-l="check" ${ready ? '' : 'disabled'}>CHECK</button></div></div></footer>`;
    }
    const ok = s.status === 'correct';
    const icon = ok ? I.icon('checkCircle', 34) : I.icon('xCircle', 34);
    const detail = s.statusDetail ? `<div class="feedback-detail">${s.statusDetail}</div>` : '';
    const mascot = s.mascotMsg ? `<div class="lesson-mascot">
        <button type="button" class="mascot-owl" data-l="mascot-talk" aria-label="Talk to Dot" title="Tap Dot">${M.ravenHtml(s.mascotMood || 'happy', 116)}</button>
        <div class="mascot-bubble">${esc(s.mascotMsg)}</div>
      </div>` : '';
    return `<footer class="lesson-footer status-${ok ? 'correct' : 'wrong'}">
      <div class="footer-row">
        ${mascot}
        <div class="footer-inner">
          <div class="feedback">
            <span class="feedback-icon">${icon}</span>
            <div><div class="feedback-title">${esc(s.statusTitle)}</div>${detail}</div>
          </div>
          ${ok
            ? `<button type="button" class="btn btn-green" data-l="continue">CONTINUE</button>`
            : `<button type="button" class="btn btn-red" data-l="gotit">GOT IT</button>`}
        </div>
      </div>
    </footer>`;
  }

  /* ------------------------------------------------------------------ */
  /* story reader rendering                                              */
  /* ------------------------------------------------------------------ */
  function renderStoryReader() {
    if (!root || !s || !s.story) return;
    const story = s.story;
    const lines = (story.lines || []).filter((l) => l.text);
    const linesHtml = lines.map((line, i) => {
      const isDot = line.speaker === 'dot';
      const name = A.NAMES[line.speaker] || 'Dot';
      const avatar = A.avatar(line.speaker, { size: 54, outfit: M.state.profile.outfit || 'classic' });
      const pat = C.patternFor(line.text);
      return `<div class="story-line ${isDot ? 'left' : 'right'}" data-line="${i}" style="animation-delay:${Math.min(i * 0.09, 0.6)}s">
        <div class="story-avatar">${avatar}</div>
        <div class="story-bubble">
          <div class="story-name">${esc(name)}</div>
          <div class="story-text">${esc(line.text)}</div>
          <div class="story-subs">
            <span class="story-sig">${M.patternHtml(pat)}</span>
            <button type="button" class="audio-btn xs story-play js-line-play" data-l="story-line" data-idx="${i}" aria-label="Play ${esc(name)}’s line">${I.icon('speaker', 18)}</button>
          </div>
        </div>
      </div>`;
    }).join('');
    root.innerHTML = `<div class="lesson-shell">
      <header class="lesson-header">
        <button class="icon-btn lesson-close" type="button" data-l="quit" aria-label="Quit story">${I.icon('close', 26)}</button>
        <div class="lesson-progress"><div class="lesson-progress-fill" style="width:100%"></div></div>
        <div style="width:56px" aria-hidden="true"></div>
      </header>
      <div class="lesson-body"><div class="lesson-main">
        <div class="story-reader">
          <div class="story-head">
            <span class="story-kicker">Story · Unit ${s.unitN}</span>
            <h1 class="story-title">${esc(story.title)}</h1>
            <p class="story-desc">${esc(story.desc || '')}</p>
          </div>
          <div class="story-tools">
            <button type="button" class="btn btn-purple btn-sm" data-l="story-play-all">${I.icon('speaker', 18)} PLAY THE STORY</button>
          </div>
          <div class="story-lines">${linesHtml}</div>
          <p class="empty-note">Read along with the signals — then answer two quick questions.</p>
        </div>
      </div></div>
      <footer class="lesson-footer status-input"><div class="footer-row"><div class="footer-inner"><div></div>
        <button type="button" class="btn btn-green" data-l="story-continue">CONTINUE</button></div></div></footer>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* grading & exercise flow                                             */
  /* ------------------------------------------------------------------ */
  const TAP_DASH_MS = 190;
  const WRONG_TITLES = ['Not quite', 'Oops!', 'Almost!', 'So close!'];

  function normType(v) {
    return String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toUpperCase();
  }
  function typeMatches(value, answer) {
    const v = normType(value), a = normType(answer);
    if (v === a) return true;
    return v.replace(/\s+/g, '') === a.replace(/\s+/g, '') && a.length > 1;
  }

  function addClear(ex) {
    if (!ex || !ex.item) return;
    if (ex.story) return;
    s.clearItems.push(ex.item);
  }
  function dropClear(item) {
    if (!item || !s) return;
    const k = String(item).toUpperCase();
    s.clearItems = s.clearItems.filter((x) => String(x).toUpperCase() !== k);
  }

  function grade(ok, ex) {
    if (!s || s.graded) return;
    s.graded = true;
    s.skippedThis = false;
    if (ok) {
      s.answered++; s.correct++;
      s.combo++; if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      s.status = 'correct';
      s.statusTitle = pick(PRAISE);
      s.statusDetail = '';
      s.mascotMood = pick(['happy', 'excited', 'celebrate']);
      s.mascotMsg = Math.random() < 0.75 ? pick(MASCOT_PRAISE) : '';
      addClear(ex);
      AU.sfx('correct');
    } else {
      s.answered++; s.mistakes++; s.combo = 0;
      s.status = 'wrong';
      s.statusTitle = pick(WRONG_TITLES);
      s.statusDetail = solutionHtml(ex);
      s.mascotMood = 'sad';
      s.mascotMsg = pick(MASCOT_WRONG);
      if (s.kind !== 'heart') {
        const lost = M.loseHeart();
        if (lost && M.state.settings.haptics && navigator.vibrate) { try { navigator.vibrate(35); } catch (e) {} }
      }
      if (!ex.story) M.recordMistake(ex.item, s.unitN);
      dropClear(ex.item);
      AU.sfx('wrong');
    }
    render();
  }

  function mascotChat() {
    if (!s) return;
    const lines = s.status === 'wrong' ? MASCOT_WRONG_CHAT : s.graded ? MASCOT_PRAISE_CHAT : MASCOT_TIP_CHAT;
    s.mascotTalkIdx = (s.mascotTalkIdx || 0) + 1;
    const i = s.mascotTalkIdx - 1;
    s.mascotMsg = lines[i % lines.length];
    s.mascotMood = ['happy', 'excited', 'wink', 'celebrate'][i % 4];
    if (AU && AU.sfx) AU.sfx('pop');
    render();
  }

  function check() {
    if (!s || s.finished || s.phase !== 'quiz') return;
    const ex = cur(), es = curEs();
    if (!ex || !es || s.graded || ex.type === 'intro' || ex.type === 'match') return;
    if (!isReady(ex, es)) return;
    let ok = false;
    switch (ex.type) {
      case 'choice': case 'listen': case 'fill':
        ok = es.selected === ex.answer; break;
      case 'build-word': {
        const word = es.picked.map((id) => (ex.tiles.find((t) => t.id === id) || {}).label || '').join('');
        ok = word === ex.answerChars.join(''); break;
      }
      case 'build-pattern': {
        const pat = es.picked.map((id) => (ex.tiles.find((t) => t.id === id) || {}).pattern || '').join(' ');
        ok = pat === ex.answerPatterns.join(' '); break;
      }
      case 'type': ok = typeMatches(es.value, ex.answer); break;
      case 'tap': ok = es.input.join('') === ex.answer; break;
      default: return;
    }
    stopAudio();
    grade(ok, ex);
  }

  function selectOption(i) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || (ex.type !== 'choice' && ex.type !== 'listen')) return;
    if (i < 0 || i >= ex.options.length) return;
    es.selected = ex.options[i];
    render();
  }
  function selectFill(val) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'fill') return;
    es.selected = val;
    render();
  }
  function pickTile(id) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || (ex.type !== 'build-word' && ex.type !== 'build-pattern')) return;
    if (es.picked.includes(id)) return;
    const targetLen = ex.type === 'build-word' ? ex.answerChars.length : ex.answerPatterns.length;
    if (es.picked.length >= targetLen) return;
    if (!ex.tiles.some((t) => t.id === id)) return;
    es.picked.push(id);
    AU.sfx('pop');
    render();
  }
  function unpickTile(id) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || !es.picked) return;
    const i = es.picked.lastIndexOf(id);
    if (i < 0) return;
    es.picked.splice(i, 1);
    render();
  }

  /* ---------- match ---------- */
  function finishMatch(ex, es) {
    if (!s || es.recorded) return;
    es.recorded = true; es.allMatched = true;
    s.graded = true; s.skippedThis = false;
    s.answered++; s.correct++;
    s.combo++; if (s.combo > s.maxCombo) s.maxCombo = s.combo;
    s.status = 'correct';
    s.statusTitle = pick(PRAISE);
    s.statusDetail = '';
    s.mascotMood = 'excited';
    s.mascotMsg = Math.random() < 0.75 ? pick(MASCOT_PRAISE) : '';
    (ex.pairs || []).forEach((p) => { if (p.item) s.clearItems.push(p.item); });
    AU.sfx('correct');
    render();
  }

  function onMatchClick(side, id) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'match' || es.matched.includes(id)) return;
    if (side === 'left') es.selLeft = id; else es.selRight = id;
    if (es.selLeft && es.selRight) {
      const l = es.selLeft, r = es.selRight;
      es.selLeft = null; es.selRight = null;
      if (l === r) {
        es.matched.push(l);
        es.flash = null;
        AU.sfx('pop');
        if (es.matched.length >= ex.pairs.length) { finishMatch(ex, es); return; }
        render();
        return;
      }
      // wrong pair
      es.flash = { left: l, right: r };
      es.hadWrong = true;
      s.graded = true; s.skippedThis = false;
      s.answered++; s.mistakes++; s.combo = 0;
      s.status = 'wrong';
      s.statusTitle = pick(WRONG_TITLES);
      s.statusDetail = 'Tap the matching pairs again.';
      s.mascotMood = 'sad';
      s.mascotMsg = pick(MASCOT_WRONG);
      if (s.kind !== 'heart') {
        const lost = M.loseHeart();
        if (lost && M.state.settings.haptics && navigator.vibrate) { try { navigator.vibrate(35); } catch (e) {} }
      }
      const lp = ex.pairs.find((p) => p.id === l);
      if (lp && lp.item) { M.recordMistake(lp.item, s.unitN); dropClear(lp.item); }
      AU.sfx('wrong');
      render();
      return;
    }
    render();
  }

  function backToMatch() {
    if (!s) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'match') return;
    es.flash = null; es.selLeft = null; es.selRight = null;
    s.graded = false; s.status = 'input'; s.statusTitle = ''; s.statusDetail = '';
    s.mascotMsg = ''; s.mascotMood = 'happy'; s.skippedThis = false;
    render();
  }

  /* ---------- straight key / tapping ---------- */
  function startKeyTone() {
    if (key) return;
    const startedAt = performance.now();
    try {
      const ctx = AU.ensure();
      if (!ctx) { key = { startedAt, osc: null, g: null }; return; }
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = M.clamp(Number(M.state.settings.toneHz) || 620, 200, 1400);
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.2, t + 0.008);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      key = { startedAt, osc, g };
    } catch (e) { key = { startedAt, osc: null, g: null }; }
  }
  function stopKeyTone() {
    if (!key) return 0;
    const k = key; key = null;
    const held = performance.now() - k.startedAt;
    try {
      if (k.osc) {
        const ctx = AU.ensure();
        if (ctx && k.g) {
          const t = ctx.currentTime;
          k.g.gain.cancelScheduledValues(t);
          k.g.gain.setValueAtTime(0.2, t);
          k.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
        }
        k.osc.stop((ctx ? ctx.currentTime : 0) + 0.03);
      }
    } catch (e) {}
    return held;
  }
  function tapInsert(sym) {
    if (!s || s.graded || s.phase !== 'quiz') return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'tap') return;
    if (es.input.length >= ex.answer.length) return;
    es.input.push(sym === '-' ? '-' : '.');
    render();
  }
  function tapUndo() {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'tap' || !es.input.length) return;
    es.input.pop();
    render();
  }
  function tapPressSym(sym) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'tap' || es.input.length >= ex.answer.length) return;
    AU.stop();
    AU.playPattern(sym === '-' ? '-' : '.', { volume: 0.16 });
    es.input.push(sym === '-' ? '-' : '.');
    render();
  }
  let padEl = null;
  function onPadPointerDown(e) {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'tap' || es.input.length >= ex.answer.length) return;
    const el = e.target && e.target.closest ? e.target.closest('[data-l="tap-pad"]') : null;
    if (!el) return;
    if (e.button != null && e.button !== 0) return;
    if (es.pressing) return;
    e.preventDefault();
    stopAudio();
    es.pressing = true; es.pointerId = e.pointerId; es.downAt = performance.now();
    padEl = el;
    el.classList.add('is-down');
    es.keyToneActive = true;
    startKeyTone();
  }
  function endPad(cancel) {
    if (!s) return;
    const ex = cur(), es = curEs();
    if (!ex || !es || ex.type !== 'tap' || !es.pressing) return;
    es.pressing = false;
    if (padEl) { padEl.classList.remove('is-down'); padEl = null; }
    const held = es.keyToneActive ? stopKeyTone() : (performance.now() - es.downAt);
    es.keyToneActive = false;
    if (cancel) return;
    tapInsert(held >= TAP_DASH_MS ? '-' : '.');
  }

  /* ---------- skipping audio exercises ---------- */
  function skipExercise() {
    if (!s || s.graded) return;
    const ex = cur(), es = curEs();
    if (!ex || !es) return;
    const audioType = ex.type === 'listen' || (ex.type === 'type' && !ex.showPattern);
    if (!audioType) return;
    stopAudio();
    es.skipped = true; es.selected = null;
    if (ex.type === 'type') es.value = ex.answer;
    s.skippedThis = true; s.skipped++;
    s.graded = true;
    s.status = 'correct';
    s.statusTitle = 'Answer revealed';
    s.statusDetail = solutionHtml(ex);
    s.mascotMsg = ''; s.mascotMood = 'happy';
    render();
  }

  /* ---------- advancing ---------- */
  function next() {
    if (!s || s.finished) return;
    if (s.phase === 'story') s.phase = 'quiz';
    if (s.idx < s.exercises.length - 1) {
      stopAudio(); stopKeyTone();
      s.idx++;
      setupExercise(s.idx);
      render();
      return;
    }
    finish();
  }

  function handleGotIt() {
    if (!s || !s.graded || s.status !== 'wrong') return;
    const ex = cur();
    const out = M.heartsValue() <= 0 && !M.state.shop.super && s.kind !== 'heart';
    const proceed = () => {
      if (!s) return;
      const e2 = cur(), es = curEs();
      if (!e2 || !es) return;
      if (e2.type === 'match') backToMatch(); else next();
    };
    if (out && M.Modals && M.Modals.openOutOfHearts) {
      stopKeyTone(); stopAudio();
      const es = curEs();
      if (es) { es.keyDown = false; es.pressing = false; es.keyToneActive = false; }
      M.Modals.openOutOfHearts({
        onRefill: proceed,
        onPractice: () => { closeLesson(); if (M.Lesson.startPractice) M.Lesson.startPractice('heart'); },
        onQuit: () => { closeLesson(); }
      });
    } else proceed();
  }

  function finish() {
    if (!s || s.finished) return;
    stopAudio(); stopKeyTone();
    const seconds = Math.max(1, Math.round((Date.now() - s.startedAt) / 1000));
    s.finished = true;
    const uniqueClear = [...new Set(s.clearItems.filter(Boolean))];
    if (uniqueClear.length) M.clearMistakes(uniqueClear);
    const res = {
      kind: s.kind, nodeId: s.nodeId, unitN: s.unitN || activeUnitN(), title: s.title, xpBase: s.xpBase,
      answered: s.answered, correct: s.correct, seconds, maxCombo: s.maxCombo, mistakes: s.mistakes,
      perfect: s.mistakes === 0 && s.answered > 0
    };
    s.result = M.completeSession(res);
    s.phase = 'complete';
    render();
    if (s.result.heartSession) { AU.sfx('levelup'); M.confetti(44); }
    else {
      AU.sfx('complete');
      M.confetti(s.result.unitCompleted || s.result.sectionCompleted || s.result.courseCompleted ? 150 : 84);
    }
  }

  /* ---------- complete screen ---------- */
  function renderComplete() {
    if (!root || !s) return;
    const r = s.result || {};
    const kind = s.kind;
    let title = 'Lesson complete!', sub = 'Every rep makes the signals stick.';
    if (kind === 'lesson') {
      title = r.unitCompleted ? 'Unit complete!' : 'Lesson complete!';
      sub = r.perfect ? 'Flawless! You didn’t make a single mistake.' : r.accuracyPct >= 80 ? 'You’re picking up the rhythm fast.' : 'Every rep makes the signals stick.';
    } else if (kind === 'review') {
      title = 'Unit review complete!';
      sub = r.perfect ? 'Flawless review — this unit is locked in.' : 'Unit reviewed. The signals are getting stronger.';
    } else if (kind === 'story') {
      title = 'Story complete!';
      sub = 'Another chapter decoded, one beep at a time.';
    } else if (kind === 'speed') {
      title = 'Speed challenge complete!';
      sub = r.perfect ? 'Fast and flawless. Your ear is on fire!' : `${r.correct} of ${r.answered} at challenge pace.`;
    } else if (kind === 'heart') {
      title = 'Heart earned!';
      sub = r.heartEarned ? 'You earned a heart back. Keep it safe out there!' : 'Your hearts were already full — nice practice!';
    } else {
      title = 'Practice complete!';
      sub = r.perfect ? 'A perfect practice run. Impressive!' : 'Practice makes perfect copy. Nicely done.';
    }
    const mood = r.courseCompleted || r.perfect ? 'celebrate' : (kind === 'heart' ? 'happy' : 'excited');
    const cards = [];
    if (kind === 'heart') {
      cards.push(`<div class="stat-card stat-xp"><div class="stat-label">Heart earned</div><div class="stat-value">${I.heart(26)} +${r.heartEarned || 0}</div></div>`);
    } else {
      cards.push(`<div class="stat-card stat-xp"><div class="stat-label">Total XP</div><div class="stat-value">${I.icon('bolt', 24)} +${r.xp || 0}</div></div>`);
    }
    cards.push(`<div class="stat-card stat-acc"><div class="stat-label">Accuracy</div><div class="stat-value">${r.answered ? (r.accuracyPct + '%') : '—'}</div></div>`);
    cards.push(`<div class="stat-card stat-time"><div class="stat-label">Time</div><div class="stat-value">${M.fmtDuration(r.seconds || 0)}</div></div>`);

    const badges = [];
    if (r.double) badges.push(`<span class="reward-pill is-gold">${I.icon('bolt', 16)} 2× XP boost</span>`);
    if (r.perfect && kind !== 'heart') badges.push(`<span class="reward-pill is-green">${I.icon('checkCircle', 16)} No mistakes</span>`);
    if (r.gemsGained > 0) badges.push(`<span class="reward-pill">${I.gem(16)} +${r.gemsGained} gems</span>`);
    if (r.streakUpdated && kind !== 'heart') badges.push(`<span class="reward-pill">${I.icon('flame', 16)} ${r.streak}-day streak</span>`);
    if (r.maxCombo >= 5 && kind !== 'heart') badges.push(`<span class="reward-pill is-gold">${I.icon('flame', 16)} ${r.maxCombo} combo</span>`);

    root.innerHTML = `<div class="complete-screen">
      <div class="complete-owl">${M.ravenHtml(mood, 178)}</div>
      <div class="complete-kicker">${esc(r.unitCompleted && kind === 'lesson' ? 'Unit milestone' : 'Session complete')}</div>
      <h1 class="complete-title">${esc(title)}</h1>
      <p class="complete-sub">${esc(sub)}</p>
      <div class="complete-stats">${cards.join('')}</div>
      ${badges.length ? `<div class="complete-badges">${badges.join('')}</div>` : ''}
      ${r.xp > 0 ? `<p class="complete-note">${M.state.stats.dailyXp} / ${M.state.stats.dailyGoal} XP toward today’s goal</p>` : ''}
      <button type="button" class="btn btn-green btn-lg" data-l="complete-continue">CONTINUE</button>
    </div>`;
  }

  function onCompleteContinue() {
    if (!s || !s.finished) return;
    const result = s.result || {};
    closeRootUI();
    if (M.go) M.go('learn', { scroll: true });
    setTimeout(() => {
      const list = M.buildCelebrations(result);
      if (M.showCelebrations) M.showCelebrations(list);
      else if (result.heartSession && result.heartEarned) M.toast('Heart earned! +1 heart', { icon: I.heart(18), tone: 'success' });
    }, 260);
  }

  /* ------------------------------------------------------------------ */
  /* audio playback                                                      */
  /* ------------------------------------------------------------------ */
  function setPlayingUI(on) {
    if (!root) return;
    root.querySelectorAll('.js-play.is-playing').forEach((el) => el.classList.remove('is-playing'));
    root.querySelectorAll('.wave.is-playing').forEach((el) => el.classList.remove('is-playing'));
    if (on) {
      root.querySelectorAll('.js-play').forEach((el) => { if (!el.disabled) el.classList.add('is-playing'); });
      root.querySelectorAll('.wave').forEach((el) => el.classList.add('is-playing'));
    }
  }
  function stopAudio() {
    audioTok++;
    AU.stop();
    setPlayingUI(false);
  }
  function playAudio(ex, slow) {
    if (!s || !ex) return;
    const pattern = ex.audioPattern || ex.pattern || '';
    if (!pattern) return;
    AU.stop();
    const tok = ++audioTok;
    setPlayingUI(true);
    AU.playPattern(pattern, { slow: !!slow }).then(() => {
      if (tok !== audioTok) return;
      setPlayingUI(false);
    });
  }

  /* ------------------------------------------------------------------ */
  /* story playback                                                      */
  /* ------------------------------------------------------------------ */
  let storyPlaying = false;
  function clearStoryMarks() {
    if (!root) return;
    root.querySelectorAll('.story-line.is-reading').forEach((el) => el.classList.remove('is-reading'));
  }
  function stopStory() {
    storyTok++; storyPlaying = false; clearStoryMarks();
    if (root) {
      const b = root.querySelector('[data-l="story-play-all"]');
      if (b) b.innerHTML = `${I.icon('speaker', 18)} PLAY THE STORY`;
    }
  }
  function storyLines() {
    return ((s && s.story && s.story.lines) || []).filter((l) => l.text);
  }
  function playStoryLine(idx) {
    if (!s || s.phase !== 'reader') return;
    const line = storyLines()[idx];
    if (!line) return;
    stopStory();
    const tok = ++storyTok;
    const el = root.querySelector(`.story-line[data-line="${idx}"]`);
    if (el) el.classList.add('is-reading');
    AU.playPattern(C.patternFor(line.text), { wpmScale: 0.85 }).then(() => {
      if (tok !== storyTok) return;
      if (el) el.classList.remove('is-reading');
    });
  }
  function storyPlayAll() {
    if (!s || s.phase !== 'reader') return;
    if (storyPlaying) { AU.stop(); stopStory(); return; }
    const lines = storyLines();
    if (!lines.length) return;
    stopStory();
    storyPlaying = true;
    const tok = ++storyTok;
    const btn = root.querySelector('[data-l="story-play-all"]');
    if (btn) btn.innerHTML = `${I.icon('pause', 18)} STOP PLAYBACK`;
    const seq = lines.map((l) => C.patternFor(l.text));
    let i = 0;
    const step = () => {
      if (tok !== storyTok || !s || s.phase !== 'reader') return;
      clearStoryMarks();
      if (i >= seq.length) {
        storyPlaying = false;
        if (btn) btn.innerHTML = `${I.icon('speaker', 18)} PLAY THE STORY`;
        return;
      }
      const el = root.querySelector(`.story-line[data-line="${i}"]`);
      if (el) {
        el.classList.add('is-reading');
        try { el.scrollIntoView({ block: 'nearest', behavior: M.state.settings.reduceMotion ? 'auto' : 'smooth' }); } catch (e) {}
      }
      AU.playPattern(seq[i], { wpmScale: 0.85 }).then((why) => {
        if (tok !== storyTok) return;
        if (el) el.classList.remove('is-reading');
        if (why === 'done') { i++; setTimeout(step, 340); }
        else { storyPlaying = false; }
      });
    };
    step();
  }
  function storyContinue() {
    if (!s || s.phase !== 'reader') return;
    stopStory(); AU.stop();
    const qs = C.buildStoryQuestions(s.story);
    s.phase = 'quiz';
    s.exercises = qs;
    s.exStates = qs.map(() => null);
    s.idx = 0;
    if (!qs.length) { finish(); return; }
    setupExercise(0);
    render();
  }

  /* ------------------------------------------------------------------ */
  /* post-render side effects (auto-play, focus)                         */
  /* ------------------------------------------------------------------ */
  function postRender(ex, es) {
    if (!s || !ex || !es || s.graded) {
      if (s && ex && ex.type === 'type' && !s.graded) {
        setTimeout(() => {
          const inp = root && root.querySelector('#typeInput');
          if (inp && s && !s.finished && cur() === ex && !s.graded) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
        }, 60);
      }
      return;
    }
    const audioMode = ex.type === 'listen' || (ex.type === 'type' && !ex.showPattern);
    if ((ex.type === 'intro' || audioMode) && !es.autoPlayed) {
      es.autoPlayed = true;
      const delay = ex.type === 'intro' ? 140 : 280;
      setTimeout(() => {
        if (s && !s.finished && s.phase === 'quiz' && cur() === ex && !s.graded && !es.skipped) playAudio(ex, false);
      }, delay);
    }
    if (ex.type === 'type') {
      setTimeout(() => {
        const inp = root && root.querySelector('#typeInput');
        if (inp && s && !s.finished && cur() === ex && !s.graded) { try { inp.focus({ preventScroll: true }); } catch (e) {} }
      }, 60);
    }
  }

  /* ------------------------------------------------------------------ */
  /* event handlers                                                      */
  /* ------------------------------------------------------------------ */
  function onClick(e) {
    if (!s || !root) return;
    const el = e.target && e.target.closest ? e.target.closest('[data-l]') : null;
    if (!el || !root.contains(el)) return;
    const l = el.dataset.l;
    if (l === 'quit') { requestQuit(); return; }
    if (l === 'complete-continue') { onCompleteContinue(); return; }
    if (s.finished) return;
    if (s.phase === 'reader') {
      if (l === 'story-line') playStoryLine(Number(el.dataset.idx));
      else if (l === 'story-play-all') storyPlayAll();
      else if (l === 'story-continue') storyContinue();
      return;
    }
    const ex = cur(), es = curEs();
    if (!ex || !es) return;
    switch (l) {
      case 'play': playAudio(ex, false); break;
      case 'play-slow': playAudio(ex, true); break;
      case 'skip': if (!s.graded) skipExercise(); break;
      case 'opt': if (!s.graded) selectOption(Number(el.dataset.idx)); break;
      case 'fill': if (!s.graded) selectFill(el.dataset.val); break;
      case 'tile': if (!s.graded) pickTile(el.dataset.id); break;
      case 'unpick': if (!s.graded) unpickTile(el.dataset.id); break;
      case 'match': onMatchClick(el.dataset.side, el.dataset.id); break;
      case 'tap-key': if (!s.graded) tapPressSym(el.dataset.sym); break;
      case 'tap-undo': tapUndo(); break;
      case 'check': check(); break;
      case 'mascot-talk': mascotChat(); break;
      case 'continue':
        if (ex.type === 'intro') next();
        else if (s.graded && s.status === 'correct') next();
        break;
      case 'gotit': if (s.graded && s.status === 'wrong') handleGotIt(); break;
      default: break;
    }
  }

  function onInput(e) {
    if (!s || s.finished) return;
    const t = e.target;
    if (!t || t.id !== 'typeInput') return;
    const es = curEs();
    if (!es) return;
    es.value = t.value;
    const btn = root && root.querySelector('[data-l="check"]');
    if (btn) btn.disabled = !isReady(cur(), es);
  }

  function onWinPointerUp(e) {
    if (!s) return;
    const es = curEs();
    if (!es || !es.pressing) return;
    if (es.pointerId != null && e.pointerId !== es.pointerId) return;
    endPad(false);
  }
  function onWinPointerCancel(e) {
    if (!s) return;
    const es = curEs();
    if (!es || !es.pressing) return;
    if (es.pointerId != null && e.pointerId !== es.pointerId) return;
    endPad(true);
  }
  function onWinBlur() {
    if (key) stopKeyTone();
    if (!s) return;
    const es = curEs();
    if (!es) return;
    if (padEl) { padEl.classList.remove('is-down'); padEl = null; }
    es.pressing = false; es.keyDown = false; es.keyToneActive = false;
  }

  function onKeyDown(e) {
    if (!M.Lesson.active || !s) return;
    if (M.modalIsOpen && M.modalIsOpen()) return;
    const tgt = e.target;
    const tag = (tgt && tgt.tagName) || '';
    const isText = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    const onButton = !!(tgt && tgt.closest && tgt.closest('button'));
    if (e.key === 'Escape') {
      if (!s.finished) { e.preventDefault(); requestQuit(); }
      return;
    }
    if (s.finished) {
      if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); onCompleteContinue(); }
      return;
    }
    if (s.phase === 'reader') {
      if (e.key === 'Enter' && !e.repeat && !onButton) { e.preventDefault(); storyContinue(); }
      return;
    }
    const ex = cur(), es = curEs();
    if (!ex || !es) return;
    if (e.key === 'Enter' && !e.repeat) {
      if (onButton) return; // let the focused button handle it
      e.preventDefault();
      if (!s.graded) { if (isReady(ex, es)) check(); }
      else if (s.status === 'correct') next();
      else handleGotIt();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!s.graded && !isText && /^[1-5]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if ((ex.type === 'choice' || ex.type === 'listen') && ex.options && i < ex.options.length) { e.preventDefault(); selectOption(i); return; }
      if (ex.type === 'fill' && i < 2) { e.preventDefault(); selectFill(i === 0 ? '.' : '-'); return; }
    }
    if (ex.type === 'tap' && !s.graded && !isText) {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat && !es.keyDown) { es.keyDown = true; es.keyToneActive = true; startKeyTone(); }
        return;
      }
      if (e.key === '.' || e.key === '-') { e.preventDefault(); if (!e.repeat) tapPressSym(e.key); return; }
      if (e.key === 'Backspace') { e.preventDefault(); tapUndo(); return; }
    }
    if ((ex.type === 'build-word' || ex.type === 'build-pattern') && !s.graded && !isText && e.key === 'Backspace') {
      e.preventDefault();
      if (es.picked && es.picked.length) unpickTile(es.picked[es.picked.length - 1]);
      return;
    }
    if ((e.code === 'Space' || e.key === ' ') && !isText && !onButton && !s.graded) {
      if (ex.type === 'listen' || (ex.type === 'type' && !ex.showPattern) || ex.type === 'intro') {
        e.preventDefault();
        if (!e.repeat) playAudio(ex, false);
      }
    }
  }

  function onKeyUp(e) {
    if (!M.Lesson.active || !s || s.finished || s.phase !== 'quiz') return;
    if (M.modalIsOpen && M.modalIsOpen()) return;
    const ex = cur(), es = curEs();
    if (!ex || !es) return;
    if (ex.type === 'tap' && (e.code === 'Space' || e.key === ' ')) {
      if (!es.keyDown) return;
      e.preventDefault();
      es.keyDown = false;
      const held = es.keyToneActive ? stopKeyTone() : 0;
      es.keyToneActive = false;
      if (!s.graded) tapInsert(held >= TAP_DASH_MS ? '-' : '.');
    }
  }

  function attachListeners() {
    if (!root) return;
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('pointerdown', onPadPointerDown);
    root.addEventListener('contextmenu', (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-l="tap-pad"]')) e.preventDefault();
    });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerup', onWinPointerUp);
    window.addEventListener('pointercancel', onWinPointerCancel);
    window.addEventListener('blur', onWinBlur);
  }

  /* ------------------------------------------------------------------ */
  /* quit confirmation                                                   */
  /* ------------------------------------------------------------------ */
  function requestQuit() {
    if (!s || s.finished) return;
    stopAudio(); stopKeyTone(); stopStory();
    const es = curEs();
    if (es) { es.keyDown = false; es.pressing = false; es.keyToneActive = false; }
    M.confirm({
      title: 'Are you sure you want to quit?',
      body: 'If you quit now, you’ll lose your progress in this session.',
      stacked: true,
      cancelLabel: 'QUIT', confirmLabel: 'KEEP LEARNING',
      cancelClass: 'btn-red', confirmClass: 'btn-green',
      onCancel: () => { closeLesson(); },
      onConfirm: () => {}
    });
  }

})();
