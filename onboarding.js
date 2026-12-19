/* MorseLingo — onboarding flow (welcome → course → level → reason → goal → profile → reminder → ready) */
(function () {
  'use strict';
  const M = window.ML, I = window.MorseIcons, A = window.MorseArt, AU = window.MorseAudio;
  const esc = M.esc;
  const TOTAL = 7; // steps after welcome (1..7)
  const AVATARS = ['dot', 'zara', 'leo', 'mira', 'finn', 'barnaby'];
  const TIMES = ['07:00', '12:00', '18:00', '19:00', '20:00', '21:00'];

  let draft = null;
  let bound = false;

  function defaults() {
    const s = M.state;
    const ob = (s.onboarding || {});
    return {
      step: 0,
      name: s.profile.name || '',
      avatar: s.profile.avatar || 'dot',
      reminder: !!s.settings.reminders,
      reminderTime: s.settings.reminderTime || '19:00',
      level: ob.level || '',
      reason: ob.reason || '',
      goal: Number(ob.goal) || 20,
      course: 'morse'
    };
  }

  function attach() {
    const ov = document.getElementById('onboarding');
    if (!ov || bound) return;
    bound = true;
    ov.addEventListener('input', (e) => {
      const t = e.target;
      if (t && t.id === 'obNameInput') {
        if (!draft) draft = defaults();
        draft.name = t.value;
      }
    });
    ov.addEventListener('change', (e) => {
      const t = e.target;
      if (t && t.hasAttribute('data-ob-reminder')) {
        if (!draft) draft = defaults();
        draft.reminder = !!t.checked;
        AU.sfx('pop');
        render();
      }
    });
  }

  function show() {
    const ov = document.getElementById('onboarding');
    if (!ov) return;
    draft = defaults();
    M.onboardingOpen = true;
    ov.classList.remove('hidden');
    document.body.classList.add('onboarding-open', 'modal-open');
    attach();
    render();
    window.scrollTo(0, 0);
  }

  function hide() {
    const ov = document.getElementById('onboarding');
    if (ov) { ov.classList.add('hidden'); ov.innerHTML = ''; }
    M.onboardingOpen = false;
    document.body.classList.remove('onboarding-open');
    if (!M.modalIsOpen() && !(M.Lesson && M.Lesson.active)) document.body.classList.remove('modal-open');
  }

  /* ------------------------------------------------------------------ */
  /* pieces                                                              */
  /* ------------------------------------------------------------------ */
  function floatHtml(cls, pattern) {
    const g = [...pattern].map((c) => (c === '-' ? '<i class="g-dash"></i>' : '<i class="g-dot"></i>')).join('');
    return `<span class="ob-float ${cls}" aria-hidden="true">${g}</span>`;
  }

  function optionBtn(field, value, iconHtml, title, sub, selected, disabled, tag) {
    return `<button type="button" class="ob-option${selected ? ' is-selected' : ''}${disabled ? ' is-disabled' : ''}" data-action="ob-select" data-field="${esc(field)}" data-value="${esc(value)}"${disabled ? ' aria-disabled="true"' : ''}${selected ? ' aria-pressed="true"' : ''}>
      <span class="ob-option-ic">${iconHtml}</span>
      <span class="ob-option-text">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>
      ${tag ? `<span class="ob-option-tag">${esc(tag)}</span>` : ''}
      <span class="ob-option-radio">${I.icon('check', 16)}</span>
    </button>`;
  }

  function topHtml() {
    const prog = Math.round((draft.step / TOTAL) * 100);
    return `<div class="ob-top">
      <button type="button" class="icon-btn ob-back" data-action="ob-back" aria-label="Go back">${I.icon('back', 26)}</button>
      <div class="ob-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${prog}" aria-label="Onboarding progress"><div class="ob-progress-fill" style="width:${prog}%"></div></div>
    </div>`;
  }

  function footHtml() {
    if (draft.step >= TOTAL) {
      return `<div class="ob-foot"><button type="button" class="btn btn-green btn-lg btn-block" data-action="ob-finish">START LEARNING</button></div>`;
    }
    let disabled = false;
    if (draft.step === 2) disabled = !draft.level;
    if (draft.step === 3) disabled = !draft.reason;
    return `<div class="ob-foot"><button type="button" class="btn btn-green btn-lg btn-block" data-action="ob-next"${disabled ? ' disabled' : ''}>CONTINUE</button></div>`;
  }

  /* ------------------------------------------------------------------ */
  /* welcome                                                             */
  /* ------------------------------------------------------------------ */
  function welcomeHtml() {
    return `<div class="ob-screen"><div class="ob-welcome">
      <div class="ob-hero">
        <div class="ob-hero-blob"></div>
        ${floatHtml('f1', '.-')}${floatHtml('f2', '-...')}${floatHtml('f3', '...')}${floatHtml('f4', '-.-')}
        ${M.ravenHtml('happy', 228)}
      </div>
      <div class="ob-logo">morselingo</div>
      <p class="ob-tagline">The fun, free way to learn Morse code — one beep at a time.</p>
      <div class="ob-welcome-actions">
        <button type="button" class="btn btn-green btn-lg btn-block" data-action="ob-next">GET STARTED</button>
      </div>
      <div class="ob-lang">${I.icon('globe', 16)} MORSE CODE · FREE FOREVER · NO ACCOUNT NEEDED</div>
    </div></div>`;
  }

  /* ------------------------------------------------------------------ */
  /* steps                                                               */
  /* ------------------------------------------------------------------ */
  function stepMain() {
    if (draft.step === 1) {
      return `<div class="ob-main">
        <h1 class="ob-title">What would you like to learn?</h1>
        <p class="ob-sub">Pick a course — more signal languages are on the way!</p>
        <div class="ob-options">
          ${optionBtn('course', 'morse', I.icon('radio', 28), 'Morse Code', 'International Morse · 15 units', true, false, '')}
          ${optionBtn('course', 'semaphore', I.icon('flag', 28), 'Semaphore Flags', 'Coming soon', false, true, 'SOON')}
          ${optionBtn('course', 'braille', I.icon('book', 28), 'Braille', 'Coming soon', false, true, 'SOON')}
        </div>
      </div>`;
    }
    if (draft.step === 2) {
      return `<div class="ob-main">
        <h1 class="ob-title">How much Morse do you already know?</h1>
        <p class="ob-sub">This helps Dot cheer you on at the right level. You’ll start at the beginning of the path either way.</p>
        <div class="ob-options">
          ${optionBtn('level', 'new', I.icon('star', 28), 'I’m brand new', 'Never learned Morse before', draft.level === 'new', false, '')}
          ${optionBtn('level', 'some', I.icon('signal', 28), 'I know a few letters', 'Mostly E, T, I, A and SOS', draft.level === 'some', false, '')}
          ${optionBtn('level', 'pro', I.icon('radio', 28), 'I’m a licensed operator', 'Comfortable copying on the air', draft.level === 'pro', false, '')}
        </div>
      </div>`;
    }
    if (draft.step === 3) {
      return `<div class="ob-main">
        <h1 class="ob-title">Why are you learning Morse code?</h1>
        <p class="ob-sub">Choose the reason that sounds most like you.</p>
        <div class="ob-options">
          ${optionBtn('reason', 'ham', I.icon('radio', 28), 'Amateur radio', 'Get on the air with CW', draft.reason === 'ham', false, '')}
          ${optionBtn('reason', 'brain', I.icon('bolt', 28), 'Sharpen my brain', 'A daily mental workout', draft.reason === 'brain', false, '')}
          ${optionBtn('reason', 'fun', I.icon('star', 28), 'Just for fun', 'Learn something delightfully different', draft.reason === 'fun', false, '')}
          ${optionBtn('reason', 'work', I.icon('shield', 28), 'Work or emergencies', 'Signaling when it counts', draft.reason === 'work', false, '')}
          ${optionBtn('reason', 'friends', I.icon('users', 28), 'Connect with friends', 'Share a secret language', draft.reason === 'friends', false, '')}
        </div>
      </div>`;
    }
    if (draft.step === 4) {
      return `<div class="ob-main">
        <h1 class="ob-title">How much XP do you want to earn each day?</h1>
        <p class="ob-sub">XP is your daily learning energy. You can change your goal any time in Settings.</p>
        <div class="ob-options">
          ${optionBtn('goal', '10', I.icon('star', 28), 'Casual', '10 XP / day · about 5 minutes', draft.goal === 10, false, '')}
          ${optionBtn('goal', '20', I.icon('bolt', 28), 'Regular', '20 XP / day · about 10 minutes', draft.goal === 20, false, '')}
          ${optionBtn('goal', '30', I.icon('signal', 28), 'Serious', '30 XP / day · about 15 minutes', draft.goal === 30, false, '')}
          ${optionBtn('goal', '50', I.icon('target', 28), 'Intense', '50 XP / day · about 25 minutes', draft.goal === 50, false, '')}
          ${optionBtn('goal', '100', I.icon('trophy', 28), 'Insane', '100 XP / day · about 45 minutes', draft.goal === 100, false, '')}
        </div>
      </div>`;
    }
    if (draft.step === 5) {
      const picks = AVATARS.map((id) => `<button type="button" class="avatar-pick${draft.avatar === id ? ' is-selected' : ''}" data-action="ob-avatar" data-id="${id}" aria-label="${esc(A.NAMES[id] || id)}" aria-pressed="${draft.avatar === id}">${A.avatar(id, { size: 58, outfit: 'classic' })}</button>`).join('');
      return `<div class="ob-main">
        <h1 class="ob-title">Create your profile</h1>
        <p class="ob-sub">Pick an avatar and tell Dot what to call you.</p>
        <div class="ob-avatar-preview">${A.avatar(draft.avatar, { size: 110, mood: 'happy', outfit: 'classic' })}</div>
        <div class="ob-avatar-grid">${picks}</div>
        <div class="ob-form">
          <label class="sr-only" for="obNameInput">Your name</label>
          <input class="ob-input" id="obNameInput" type="text" maxlength="24" placeholder="Your name" value="${esc(draft.name)}" autocomplete="nickname">
        </div>
      </div>`;
    }
    if (draft.step === 6) {
      const chips = TIMES.map((t) => `<button type="button" class="chip${draft.reminderTime === t ? ' is-active' : ''}" data-action="ob-select" data-field="reminderTime" data-value="${t}">${t}</button>`).join('');
      return `<div class="ob-main">
        <h1 class="ob-title">Stay consistent with a reminder</h1>
        <p class="ob-sub">A daily nudge while MorseLingo is open helps you keep your streak alive.</p>
        <div class="ob-remind-row"><span style="display:inline-flex;align-items:center;gap:8px">${I.icon('bell', 22)} Daily reminder</span>
          <label class="switch"><input type="checkbox" id="obRemindToggle" data-ob-reminder="1" ${draft.reminder ? 'checked' : ''} aria-label="Daily reminder"><span class="switch-track"></span></label></div>
        <div class="ob-time-row">${chips}</div>
        <p class="section-note" style="text-align:center;margin-top:10px">${draft.reminder ? `We’ll nudge you at ${draft.reminderTime} each day.` : 'No pressure — you can turn reminders on later in Settings.'}</p>
      </div>`;
    }
    // step 7: ready
    const first = String(draft.name || '').trim().split(/\s+/)[0];
    return `<div class="ob-main">
      <div class="ob-ready-owl">${M.ravenHtml('celebrate', 190)}</div>
      <h1 class="ob-title">You’re all set${first ? ', ' + esc(first) : ''}!</h1>
      <p class="ob-sub">Dot is ready to send your very first signals. Let’s light up your streak!</p>
      <div class="ob-summary">
        <span class="ob-summary-chip">${A.avatar(draft.avatar, { size: 30, outfit: 'classic' })} ${esc(String(draft.name || '').trim() || 'Operator')}</span>
        <span class="ob-summary-chip">${I.icon('radio', 18)} Morse Code</span>
        <span class="ob-summary-chip">${I.icon('target', 18)} ${draft.goal} XP / day</span>
        <span class="ob-summary-chip">${I.icon('bell', 18)} ${draft.reminder ? draft.reminderTime : 'No reminder'}</span>
      </div>
    </div>`;
  }

  function render() {
    const ov = document.getElementById('onboarding');
    if (!ov || !draft) return;
    if (draft.step <= 0) {
      ov.innerHTML = welcomeHtml();
    } else {
      ov.innerHTML = `<div class="ob-screen">${topHtml()}${stepMain()}${footHtml()}</div>`;
    }
    ov.scrollTop = 0;
  }

  /* ------------------------------------------------------------------ */
  /* flow                                                                */
  /* ------------------------------------------------------------------ */
  function next() {
    if (!draft) return;
    if (draft.step === 0) { draft.step = 1; AU.sfx('pop'); render(); return; }
    if (draft.step === 2 && !draft.level) { M.toast('Pick the option that fits you best.', { icon: I.icon('info', 18) }); return; }
    if (draft.step === 3 && !draft.reason) { M.toast('Choose a reason to personalize your course.', { icon: I.icon('info', 18) }); return; }
    if (draft.step >= TOTAL) { finish(); return; }
    draft.step++;
    AU.sfx('pop');
    render();
  }

  function back() {
    if (!draft || draft.step <= 0) return;
    draft.step--;
    AU.sfx('pop');
    render();
  }

  function finish() {
    const s = M.state;
    const name = String(draft.name || '').trim().slice(0, 24) || 'Operator';
    const goal = Number(draft.goal) || 20;
    s.onboarded = true;
    s.onboarding = { course: 'morse', level: draft.level || 'new', reason: draft.reason || 'fun', goal };
    s.profile.name = name;
    s.profile.avatar = draft.avatar || 'dot';
    s.profile.outfit = s.profile.outfit || 'classic';
    if (!s.profile.handle) s.profile.handle = M.makeHandle(name);
    s.stats.dailyGoal = goal;
    s.settings.reminders = !!draft.reminder;
    s.settings.reminderTime = draft.reminderTime || '19:00';
    M.save();
    hide();
    AU.sfx('levelup');
    M.confetti(70);
    if (M.enterApp) M.enterApp();
    else if (M.Views) M.Views.renderAll();
  }

  /* ------------------------------------------------------------------ */
  /* actions                                                             */
  /* ------------------------------------------------------------------ */
  const A_ = M.Actions = M.Actions || {};
  Object.assign(A_, {
    'ob-next': () => { next(); },
    'ob-back': () => { back(); },
    'ob-finish': () => { finish(); },
    'ob-avatar': (el) => {
      if (!draft) return;
      draft.avatar = el.dataset.id || 'dot';
      AU.sfx('pop');
      render();
    },
    'ob-select': (el) => {
      if (!draft) return;
      const field = el.dataset.field, value = el.dataset.value;
      if (field === 'course') {
        if (value !== 'morse') { M.toast('Morse Code is the course available today — more coming soon!', { icon: I.icon('info', 18) }); return; }
        draft.course = 'morse';
        M.state.onboarding.course = 'morse';
        render();
        return;
      }
      if (field === 'level') { draft.level = value; M.state.onboarding.level = value; }
      else if (field === 'reason') { draft.reason = value; M.state.onboarding.reason = value; }
      else if (field === 'goal') { draft.goal = Number(value) || 20; M.state.onboarding.goal = draft.goal; }
      else if (field === 'reminderTime') { draft.reminderTime = value; draft.reminder = true; }
      AU.sfx('pop');
      render();
    }
  });

  M.Onboarding = { show, hide, state: () => draft };
})();
