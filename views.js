/* MorseLingo — views: shell, learning path, pages, modals, celebrations, actions */
(function () {
  'use strict';
  const C = window.MorseContent, M = window.ML, I = window.MorseIcons, A = window.MorseArt, AU = window.MorseAudio;
  const esc = M.esc, $ = M.$, $$ = M.$$;
  const st = () => M.state;
  const stats = () => M.state.stats;

  const NAV = [
    { route: 'learn', label: 'Learn', icon: 'home' },
    { route: 'leaderboard', label: 'Leaderboards', icon: 'leaderboard' },
    { route: 'quests', label: 'Quests', icon: 'quests' },
    { route: 'shop', label: 'Shop', icon: 'shop' },
    { route: 'profile', label: 'Profile', icon: 'profile' }
  ];
  const OFFSETS = [0, 64, 92, 64, 0, -64, -92];
  const DECO_FRIENDS = ['zara', 'leo', 'mira', 'finn', 'barnaby'];
  const DECO_LINES = ['You did it!', '73! Great job!', 'On the air!', 'Unit complete!', 'Keep it up!'];
  let popNode = null;

  function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }
  function pctOf(v, max) { return Math.max(0, Math.min(100, Math.round((v / Math.max(1, max)) * 100))); }
  function ord(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  function barHtml(value, max, cls) {
    return `<div class="progress-bar${cls ? ' ' + cls : ''}"><div class="progress-fill${cls === 'is-thin' ? '' : ''}" style="width:${pctOf(value, max)}%"></div></div>`;
  }

  /* ------------------------------------------------------------------ */
  /* shell: sidebar, topbar, bottom nav, right rail                      */
  /* ------------------------------------------------------------------ */
  function renderSidebar() {
    const el = $('#sidebar');
    if (!el) return;
    const p = st().profile, route = M.route || 'learn';
    const navHtml = NAV.map((n) => `<button type="button" class="nav-link${route === n.route ? ' active' : ''}" data-action="nav" data-route="${n.route}"${route === n.route ? ' aria-current="page"' : ''}>${I.icon(n.icon, 28)}<span>${n.label}</span></button>`).join('');
    el.innerHTML = `<a class="brand" href="#/learn" data-action="nav" data-route="learn" aria-label="MorseLingo home">${A.ravenPortrait('happy', { size: 46, outfit: p.outfit || 'classic' })}<span class="brand-word">morselingo</span></a>
      <nav class="side-nav" aria-label="Main navigation">${navHtml}</nav>
      <div class="side-foot">
        <div class="more-wrap">
          <button type="button" class="nav-link" data-action="more-toggle" aria-haspopup="true" aria-expanded="false">${I.icon('more', 28)}<span>More</span></button>
          <div class="more-menu" id="moreMenu" role="menu">
            <button type="button" class="more-item" role="menuitem" data-action="open-settings">${I.icon('settings', 22)}<span>Settings</span></button>
            <button type="button" class="more-item" role="menuitem" data-action="open-help">${I.icon('info', 22)}<span>Help</span></button>
            <button type="button" class="more-item danger" role="menuitem" data-action="logout">${I.icon('logout', 22)}<span>Log out</span></button>
          </div>
        </div>
        <p class="side-note">Learn Morse code, one beep at a time. 73!</p>
      </div>`;
  }

  function renderTopbar() {
    const el = $('#topbar');
    if (!el) return;
    const s = st(), p = s.profile;
    const hearts = M.heartsValue();
    const superOn = !!s.shop.super;
    const heartsTxt = superOn ? '∞' : String(hearts);
    const double = M.doubleXpActive();
    el.innerHTML = `<button type="button" class="topbar-brand" data-action="nav" data-route="learn" aria-label="MorseLingo home">${A.ravenPortrait('happy', { size: 34, outfit: p.outfit || 'classic' })}<span class="brand-word">morselingo</span></button>
      <div class="topbar-right">
        ${double ? `<span class="stat-btn" style="color:var(--yellow-text);cursor:default" title="Double XP is active">${I.icon('bolt', 22)}<span data-live="double">${M.doubleXpLabel()}</span></span>` : ''}
        <button type="button" class="stat-btn stat-theme" data-action="toggle-theme" aria-label="${s.settings.dark ? 'Switch to light mode' : 'Switch to dark mode'}" aria-pressed="${!!s.settings.dark}" title="${s.settings.dark ? 'Light mode' : 'Dark mode'}">${I.icon(s.settings.dark ? 'sun' : 'moon', 24)}</button>
        <button type="button" class="stat-btn stat-streak" data-action="open-streak" aria-label="Streak: ${s.stats.streak || 0} days" title="Streak">${I.flame(26)}<span>${s.stats.streak || 0}</span></button>
        <button type="button" class="stat-btn stat-gems" data-action="open-gems" aria-label="Gems: ${s.stats.gems}" title="Gems">${I.gem(26)}<span>${s.stats.gems}</span></button>
        <button type="button" class="stat-btn stat-hearts${!superOn && hearts <= 0 ? ' is-empty' : ''}" data-action="open-hearts" aria-label="Hearts: ${heartsTxt}" title="Hearts">${I.heart(26)}<span>${heartsTxt}</span></button>
      </div>`;
  }

  function renderBottomNav() {
    const el = $('#bottomNav');
    if (!el) return;
    const route = M.route || 'learn';
    el.innerHTML = NAV.map((n) => `<button type="button" class="bottom-link${route === n.route ? ' active' : ''}" data-action="nav" data-route="${n.route}"${route === n.route ? ' aria-current="page"' : ''}>${I.icon(n.icon, 24)}<span>${n.label}</span></button>`).join('');
  }

  function railQuestsHtml() {
    const qs = st().quests.items || [];
    const rows = qs.map((q) => {
      const done = q.progress >= q.target;
      const col = done ? 'var(--green)' : q.color;
      return `<button type="button" class="rail-quest${done ? ' is-done' : ''}" data-action="nav" data-route="quests">
        <span class="rail-quest-ic" style="color:${q.color}">${I.icon(q.icon, 20)}</span>
        <span class="rail-quest-info">
          <span class="rail-quest-label">${esc(q.label)}</span>
          <span class="progress-bar is-thin" style="display:block"><span class="progress-fill" style="width:${pctOf(q.progress, q.target)}%;background:${col}"></span></span>
        </span>
        ${done
          ? `<span class="rail-quest-status">${q.claimed ? I.icon('checkCircle', 22) : I.icon('gift', 22)}</span>`
          : `<span class="section-note">${q.progress}/${q.target}</span>`}
      </button>`;
    }).join('');
    return `<div class="card rail-card">
      <div class="rail-head"><h2 class="rail-title">Daily Quests</h2><button type="button" class="rail-link" data-action="nav" data-route="quests">View all</button></div>
      ${rows || '<p class="empty-note">Quests refresh soon.</p>'}
    </div>`;
  }

  function railLeagueHtml() {
    const s = st();
    if (!M.lbJoined()) {
      const lessons = Math.min(3, s.stats.totalLessons || 0);
      return `<div class="card rail-card">
        <button type="button" class="rail-locked" data-action="nav" data-route="leaderboard" style="border:none;background:none;width:100%;cursor:pointer;font-family:inherit">
          <span class="lock-art">${I.icon('lock', 28)}</span>
          <span class="rail-locked-title">Unlock Leaderboards!</span>
          <span class="rail-locked-desc">Complete 3 lessons to join the ${esc(s.stats.league)} League.</span>
          <span class="progress-wrap" style="width:100%"><span class="progress-bar" style="flex:1;display:block"><span class="progress-fill" style="width:${pctOf(lessons, 3)}%;display:block"></span></span><span class="progress-text">${lessons}/3</span></span>
        </button>
      </div>`;
    }
    const info = M.leagueInfo();
    const { rank, rows } = M.lbRank();
    const li = M.leagueIndex();
    const desc = li >= I.LEAGUES.length - 1 ? 'Top 10 earn gems. This is the top league!' : li === 0 ? 'Top 10 advance to the Silver League.' : 'Top 10 advance · Bottom 5 drop.';
    return `<div class="card rail-card">
      <button type="button" class="rail-league" data-action="nav" data-route="leaderboard">
        ${I.leagueBadge(info.id, 56)}
        <span class="rail-league-info" style="display:block">
          <span class="rail-league-name" style="display:block">${esc(info.id)} League</span>
          <span class="rail-league-desc" style="display:block">${desc}</span>
          <span class="rail-league-rank">${I.icon('leaderboard', 14)} ${ord(rank)} place · ${rows.length} operators</span>
        </span>
        <span class="rail-league-arrow">${I.icon('chevronRight', 22)}</span>
      </button>
    </div>`;
  }

  function railStreakHtml() {
    const s = st();
    const ws = M.weekStartMs(), tk = M.todayKey();
    const act = s.activity || {}, frozen = s.stats.freezeDays || [];
    const names = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    let dots = '';
    for (let i = 0; i < 7; i++) {
      const key = M.dateKey(new Date(ws + i * M.DAY_MS));
      const done = (act[key] || 0) > 0;
      const isFrozen = frozen.includes(key);
      const isToday = key === tk;
      const cls = 'week-dot' + (done ? ' is-done' : '') + (isFrozen ? ' is-frozen' : '') + (isToday ? ' is-today' : '');
      dots += `<div class="${cls}" title="${key}: ${act[key] || 0} XP"><div class="week-dot-circle">${done ? I.flame(15) : isFrozen ? I.icon('snow', 15) : ''}</div><span>${names[i]}</span></div>`;
    }
    const goal = s.stats.dailyGoal || 20, todayXp = s.stats.dailyXp || 0;
    const goalDone = todayXp >= goal;
    return `<div class="card rail-card">
      <div class="rail-head"><h2 class="rail-title">Streak</h2><button type="button" class="rail-link" data-action="open-streak">Details</button></div>
      <div class="rail-streak">
        ${I.flame(46)}
        <div><div class="rail-streak-num">${s.stats.streak || 0} day${s.stats.streak === 1 ? '' : 's'}</div><div class="rail-streak-label">${(s.stats.streak || 0) > 0 ? 'You’re on fire! Keep it going.' : 'Complete a lesson to start your streak.'}</div></div>
      </div>
      <div class="week-dots">${dots}</div>
      <div class="rail-daily">
        <div class="rail-daily-row"><span>Daily goal</span><span><b>${todayXp}</b> / ${goal} XP</span></div>
        <div class="progress-bar ${goalDone ? '' : 'is-thin'}"><div class="progress-fill ${goalDone ? '' : 'is-blue'}" style="width:${pctOf(todayXp, goal)}%"></div></div>
      </div>
    </div>`;
  }

  function railSuperHtml() {
    const on = !!st().shop.super;
    return `<div class="card rail-super${on ? ' is-active' : ''}">
      <div class="rail-super-text">
        <div class="rail-super-title">${on ? 'Super is active!' : 'Try Super'}</div>
        <div class="rail-super-desc">${on ? 'Unlimited hearts and no interruptions.' : 'Unlimited hearts for £5/month. No limits on learning.'}</div>
      </div>
      <button type="button" class="btn btn-white btn-sm" data-action="open-super">${on ? 'MANAGE' : '£5/MONTH'}</button>
    </div>`;
  }

  function railHtml() {
    return railQuestsHtml() + railLeagueHtml() + railStreakHtml() + railSuperHtml();
  }

  /* ------------------------------------------------------------------ */
  /* learn view: path                                                    */
  /* ------------------------------------------------------------------ */
  function calloutLabel(node) {
    if (node.type === 'chest') return 'OPEN';
    if (node.type === 'story') return 'STORY';
    if (node.type === 'review') return 'UNIT REVIEW';
    return 'START';
  }

  function nodePopHtml(node, done) {
    const info = C.nodeInfo(node.id);
    if (!info) return '';
    const rec = st().course.completed[node.id];
    let sub = '';
    if (node.type === 'lesson') sub = `Lesson ${info.lessonIndex + 1} of 4 · ${info.lesson.title}`;
    else if (node.type === 'story') sub = `Story · ${info.story.desc || 'Read, listen, then answer 2 questions'}`;
    else sub = `Review everything from Unit ${node.unitN}`;
    if (done && rec) {
      if (node.type === 'story') sub = `Completed ${M.fmtDateLong(rec.date)}`;
      else if (node.type === 'review') sub = `Completed · ${rec.accuracy}% accuracy`;
      else sub = `Completed · ${rec.accuracy}% accuracy`;
    }
    const xp = node.type === 'review' ? 20 : 10;
    return `<div class="node-pop" role="dialog" aria-label="${esc(node.title)}">
      <div class="node-pop-title">${esc(node.title)}</div>
      <div class="node-pop-sub">${esc(sub)}</div>
      <div class="node-pop-xp">${I.icon('bolt', 14)} ${done ? 'Practice · +5 XP' : 'Earn ' + xp + ' XP'}</div>
      <button type="button" class="btn btn-green" data-action="node-start" data-node="${esc(node.id)}">${done ? 'PRACTICE' : 'START'}</button>
    </div>`;
  }

  function nodeRowHtml(node, i, u, completed, nextId) {
    const done = !!completed[node.id];
    const unlocked = C.isNodeUnlocked(node.id, completed);
    const isCurrent = nextId === node.id;
    const ox = OFFSETS[i] || 0;
    const hasPop = popNode === node.id;
    let inner = '';
    if (node.type === 'chest') {
      const cls = 'node-chest' + (done ? ' is-open' : '') + (!unlocked && !done ? ' is-locked' : '') + (unlocked && !done ? ' is-available' : '');
      const call = isCurrent && unlocked && !done ? `<div class="callout" style="--hl:${node.color}">OPEN</div>` : '';
      const badge = !unlocked && !done ? `<span class="chest-lock">${I.icon('lock', 14)}</span>` : done ? `<span class="node-check">${I.icon('checkBold', 14)}</span>` : '';
      inner = `<div class="node-wrap">${call}<button type="button" class="${cls}" data-action="node-click" data-node="${node.id}" aria-label="${esc(node.title)}${done ? ' (opened)' : ''}">${I.chest(84, '', done)}${badge}</button></div>`;
    } else {
      let btnCls = 'node-btn';
      if (done) btnCls += ' is-done';
      else if (!unlocked) btnCls += ' is-locked';
      else if (isCurrent) btnCls += ' is-current';
      const icon = !done && !unlocked
        ? I.icon('lock', 30)
        : done ? I.icon('checkBold', 34)
        : (node.type === 'review' ? I.trophy(42) : node.type === 'story' ? I.icon('bookSolid', 34) : I.icon('play', 32));
      const call = isCurrent && unlocked && !done ? `<div class="callout" style="--hl:${node.color}">${calloutLabel(node)}</div>` : '';
      const pop = hasPop ? nodePopHtml(node, done) : '';
      inner = `<div class="node-wrap">${call}<button type="button" class="${btnCls}" data-action="node-click" data-node="${node.id}" aria-label="${esc(node.title)}${done ? ' (completed)' : ''}">${icon}</button>${pop}</div>`;
    }
    let deco = '';
    if (node.type === 'review' && done) {
      const fid = DECO_FRIENDS[(u.n - 1) % DECO_FRIENDS.length];
      const line = u.n === 15 ? 'Morse master!' : DECO_LINES[(u.n - 1) % DECO_LINES.length];
      deco = `<div class="node-deco deco-right" aria-hidden="true">${A.character(fid, { size: 96 })}<div class="deco-bubble">${esc(line)}</div></div>`;
    }
    return `<div class="node-row${hasPop ? ' has-pop' : ''}" style="--ox:${ox}">${inner}${deco}</div>`;
  }

  function unitHtml(u, completed, nextId) {
    const banner = `<div class="unit-banner" style="--unit-color:${u.color};--unit-dark:${u.dark}">
      <div class="unit-banner-text">
        <div class="unit-eyebrow">Section ${u.section} · Unit ${u.n}</div>
        <h2 class="unit-title">${esc(u.title)}</h2>
        <div class="unit-sub">${esc(u.subtitle || '')}</div>
      </div>
      <button type="button" class="guide-btn" data-action="open-guidebook" data-unit="${u.n}" aria-label="Open guidebook for Unit ${u.n}">${I.icon('book', 18)} GUIDEBOOK</button>
    </div>`;
    const rows = C.unitNodes(u.n).map((node, i) => nodeRowHtml(node, i, u, completed, nextId)).join('');
    return `<section class="unit-section" data-unit="${u.n}" aria-label="Unit ${u.n}: ${esc(u.title)}">${banner}<div class="path-wrap">${rows}</div></section>`;
  }

  /* Dot talks: pre-scripted, context-aware lines. Tap Dot to hear the next one. */
  let mascotTipIdx = 0, mascotTipInit = false, mascotClicks = [];
  function mascotLines() {
    const s = st();
    const lines = [];
    if (!mascotTipInit) { mascotTipIdx = (s.flags && s.flags.mascotTip) || 0; mascotTipInit = true; }
    if (!s.shop.super && M.heartsValue() <= 1) {
      lines.push({ mood: 'thinking', text: 'Your hearts are low, friend. Finish the free heart drill in Practice and I will top you up.' });
    }
    if ((s.stats.streak || 0) >= 1) {
      lines.push({ mood: 'happy', text: `${s.stats.streak}-day streak — look at us go. One small lesson keeps it alive.` });
    }
    const lessonsLeft = Math.max(0, 3 - (s.stats.totalLessons || 0));
    if (lessonsLeft > 0) {
      lines.push({ mood: 'excited', text: `${lessonsLeft} more lesson${lessonsLeft === 1 ? '' : 's'} and the Bronze League opens. Tap a node and we are off.` });
    } else {
      lines.push({ mood: 'happy', text: 'The league table is waiting — every XP point moves you up a row.' });
    }
    const next = C.nextNode(s.course.completed);
    if (next) lines.push({ mood: 'happy', text: `Next up: ${next.title}. Nice and short — you have got this.` });
    lines.push(
      { mood: 'happy', text: 'A dot is one beat, a dash is three. Say the pattern out loud as you listen — rhythm sticks better than counting.' },
      { mood: 'thinking', text: 'SOS is ... --- ... sent as one prosign: three dots, three dashes, three dots. Smooth, no gaps inside.' },
      { mood: 'wink', text: 'Missed a signal? Use “Can’t listen now” to reveal it, then copy it once more, slowly. That is how ears learn.' },
      { mood: 'happy', text: '73 means “best regards”. Sign off a practice with it and feel like a proper operator.' },
      { mood: 'thinking', text: 'Farnsworth spacing keeps generous gaps between letters while the signs stay fast. You can tune it in Settings.' },
      { mood: 'excited', text: 'On the straight key: quick tap for a dot, hold for a dash. Your fingers learn faster than your eyes.' },
      { mood: 'happy', text: 'Stuck on a new signal? Open the unit guidebook — it plays every new pattern for you.' }
    );
    return lines;
  }
  function mascotTalkHtml() {
    const lines = mascotLines();
    const idx = ((mascotTipIdx % lines.length) + lines.length) % lines.length;
    const line = lines[idx];
    return `<div class="mascot-talk card">
      <button type="button" class="mascot-talk-btn" data-action="mascot-talk" aria-label="Ask Dot for a tip">${M.ravenHtml(line.mood, 92)}</button>
      <div class="mascot-talk-body">
        <div class="mascot-talk-name">Dot says <span class="mascot-talk-hint">· tap me for another</span></div>
        <p class="mascot-talk-text" aria-live="polite"><span class="mascot-talk-anim">${esc(line.text)}</span></p>
      </div>
    </div>`;
  }

  function learnHtml() {
    const s = st(), completed = s.course.completed;
    const next = C.nextNode(completed);
    const nextId = next ? next.id : null;
    const unitsDone = C.UNITS.filter((u) => C.unitComplete(u.n, completed)).length;
    const top = `<div class="learn-top">
      <button type="button" class="btn btn-blue btn-sm" data-action="nav" data-route="practice">${I.icon('practice', 20)} PRACTICE</button>
      <span class="section-note">${unitsDone} of ${C.UNITS.length} units complete</span>
    </div>`;
    const units = C.UNITS.map((u) => unitHtml(u, completed, nextId)).join('');
    const end = C.courseComplete(completed) ? `<div class="card course-end">
      <div style="margin-bottom:-10px">${M.ravenHtml('celebrate', 150)}</div>
      <div class="course-end-title">You completed the Morse Code course!</div>
      <div class="course-end-sub">All 63 signals, from E to Z. Keep your ear sharp with Practice — 73!</div>
    </div>` : '';
    return `<div class="path">${top}${mascotTalkHtml()}${units}${end}</div>`;
  }

  function scrollToCurrent() {
    requestAnimationFrame(() => {
      const node = C.nextNode(st().course.completed);
      let el = node ? document.querySelector(`[data-action="node-click"][data-node="${node.id}"]`) : null;
      if (!el) el = document.querySelector('.course-end');
      if (el && el.scrollIntoView) {
        try { el.scrollIntoView({ block: 'center', behavior: st().settings.reduceMotion ? 'auto' : 'smooth' }); }
        catch (e) { el.scrollIntoView(); }
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /* leaderboard page                                                    */
  /* ------------------------------------------------------------------ */
  function leaderboardHtml() {
    const s = st();
    const head = `<div class="page-head"><h1 class="page-title">Leaderboards</h1><p class="page-sub">Compete with other operators in your weekly league. Earn XP to climb the ranks!</p></div>`;
    if (!M.lbJoined()) {
      const info = M.leagueInfo();
      const lessons = Math.min(3, s.stats.totalLessons || 0);
      const left = Math.max(0, 3 - lessons);
      return `<div class="page">${head}<div class="lb-panel"><div class="lb-locked">
        <div class="lb-lock-art">${I.icon('lock', 48)}</div>
        <h2 class="lb-locked-title">Unlock Leaderboards!</h2>
        <p class="lb-locked-text">Complete ${left} more lesson${left === 1 ? '' : 's'} to join the ${esc(info.id)} League and compete against other operators.</p>
        <div class="progress-wrap"><div class="progress-bar"><div class="progress-fill" style="width:${pctOf(lessons, 3)}%"></div></div><span class="progress-text">${lessons}/3</span></div>
      </div></div></div>`;
    }
    const info = M.leagueInfo();
    const li = M.leagueIndex();
    const { rank, rows } = M.lbRank();
    const isTop = li >= I.LEAGUES.length - 1;
    const nextL = I.LEAGUES[Math.min(I.LEAGUES.length - 1, li + 1)];
    const desc = isTop
      ? 'You’ve reached the top league! Finish in the top 10 each week to earn gems and defend your spot.'
      : `Top 10 advance to the ${nextL.id} League${li > 0 ? '. Bottom 5 drop down a league.' : '.'}`;
    let list = '';
    rows.forEach((r, i) => {
      const pos = i + 1;
      if (pos === 11) list += `<div class="lb-zone-divider promo">${isTop ? 'Gems zone' : 'Promotion zone'}</div>`;
      if (pos === 26 && li > 0) list += '<div class="lb-zone-divider demo">Demotion zone</div>';
      const cls = 'lb-row' + (r.me ? ' is-me' : '') + (!isTop && pos <= 10 ? ' zone-promo' : '') + (li > 0 && pos >= 26 ? ' zone-demo' : '');
      const av = r.me ? M.avatarHtml(40) : A.avatar(r.avatar, { size: 40 });
      list += `<div class="${cls}">
        <span class="lb-rank">${pos}</span>
        ${av}
        <span class="lb-name-col"><span style="overflow:hidden;text-overflow:ellipsis">${esc(r.name)}</span>${r.me ? '<span class="lb-you">YOU</span>' : ''}</span>
        <span class="lb-xp">${r.xp} XP</span>
      </div>`;
    });
    const myNote = rank <= 10
      ? (isTop ? 'You’re in the gems zone — keep it up!' : `You’re in the promotion zone, ${ord(rank)} place. Keep earning XP to stay in the top 10!`)
      : rank >= 26 && li > 0
        ? `You’re in the demotion zone, ${ord(rank)} place. Earn XP to climb above 25th!`
        : `You’re ${ord(rank)} with ${s.leaderboard.xp || 0} XP this week. ${ord(10)} place is the promotion line.`;
    return `<div class="page">${head}
      <div class="lb-panel">
        <div class="lb-head">
          ${I.leagueBadge(info.id, 88)}
          <div class="lb-name">${esc(info.id)} League</div>
          <div class="lb-desc">${esc(desc)}</div>
          <div class="lb-timer">${I.icon('timer', 16)} Ends in <span data-live="league-timer">${M.fmtCountdown(M.nextWeekMs() - Date.now())}</span></div>
        </div>
        <div class="lb-list">${list}</div>
      </div>
      <p class="section-note" style="text-align:center;margin:12px auto 0;max-width:460px">${esc(myNote)}</p>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* quests page                                                         */
  /* ------------------------------------------------------------------ */
  function questRowHtml(q) {
    const done = q.progress >= q.target;
    const p = pctOf(q.progress, q.target);
    return `<div class="quest-row${q.claimed ? ' is-done' : ''}">
      <div class="quest-ic" style="color:${q.color}">${I.icon(q.icon, 26)}</div>
      <div class="quest-info">
        <div class="quest-label">${esc(q.label)}</div>
        <div class="progress-wrap"><div class="progress-bar ${done ? '' : 'is-thin'}"><div class="progress-fill" style="width:${p}%;${done ? '' : 'background:' + q.color}"></div></div><span class="progress-text${done ? ' is-done' : ''}">${Math.min(q.progress, q.target)}/${q.target}</span></div>
      </div>
      <div class="quest-side">
        <span class="reward-chip">${I.gem(18)} +${q.gems}</span>
        ${q.claimed ? `<span class="claimed-tag">${I.icon('checkCircle', 16)} Claimed</span>`
          : done ? `<button type="button" class="btn btn-green" data-action="quest-claim" data-id="${esc(q.id)}">CLAIM</button>` : ''}
      </div>
    </div>`;
  }

  function questsHtml() {
    const s = st(), q = s.quests;
    const items = q.items || [];
    const doneCount = items.filter((x) => x.progress >= x.target).length;
    const claimedCount = items.filter((x) => x.claimed).length;
    let chestDesc, chestBtn;
    if (q.claimedChest) {
      chestDesc = 'Daily chest opened. Come back tomorrow for a new set of quests!';
      chestBtn = `<span class="claimed-tag">${I.icon('checkCircle', 16)} Opened</span>`;
    } else if (M.chestAvailable()) {
      chestDesc = 'All daily quests claimed! Open your chest for 40 gems.';
      chestBtn = `<button type="button" class="btn btn-yellow" data-action="quest-chest">OPEN CHEST</button>`;
    } else {
      chestDesc = `Claim all 3 daily quests to earn the chest. ${doneCount}/3 complete.`;
      chestBtn = `<button type="button" class="btn btn-green" disabled>LOCKED</button>`;
    }
    const daily = `<div class="quests-panel">
      <div class="quests-panel-head"><h2>Daily Quests</h2><span class="section-note">Resets daily</span></div>
      ${items.map(questRowHtml).join('')}
      <div class="chest-banner">
        <div class="chest-banner-art">${I.chest(64, '', !!q.claimedChest)}</div>
        <div class="chest-banner-info"><div class="chest-banner-title">Daily Quest Chest</div><p class="chest-banner-desc">${chestDesc}</p></div>
        ${chestBtn}
      </div>
    </div>`;
    const monthly = q.monthlyXp || 0, mDone = monthly >= M.MONTHLY_TARGET, mClaimed = !!q.monthlyClaimed;
    const monthlyCard = `<div class="card challenge-card">
      <div class="challenge-top"><div class="challenge-ic" style="color:var(--purple-text);background:var(--purple-light)">${I.icon('trophy', 28)}</div>
        <div><div class="challenge-title">Monthly Challenge</div><div class="challenge-desc">Earn ${M.MONTHLY_TARGET} XP this month</div></div></div>
      <div class="progress-wrap"><div class="progress-bar"><div class="progress-fill is-gold" style="width:${pctOf(monthly, M.MONTHLY_TARGET)}%"></div></div><span class="progress-text${mDone ? ' is-done' : ''}">${Math.min(monthly, M.MONTHLY_TARGET)}/${M.MONTHLY_TARGET}</span></div>
      <div class="challenge-foot"><span class="reward-chip">${I.gem(18)} +50 gems</span>
        ${mClaimed ? `<span class="claimed-tag">${I.icon('checkCircle', 16)} Claimed</span>` : `<button type="button" class="btn btn-green" data-action="claim-monthly" ${mDone ? '' : 'disabled'}>CLAIM</button>`}</div>
    </div>`;
    const fxp = q.friendXp || 0, fDone = fxp >= M.FRIEND_TARGET, fClaimed = !!q.friendClaimed;
    const avs = M.FRIENDS.map((f) => A.avatar(f.id, { size: 38 })).join('') + M.avatarHtml(38);
    const friendCard = `<div class="card challenge-card">
      <div class="challenge-top"><div class="challenge-ic" style="color:var(--blue-text);background:var(--blue-light)">${I.icon('users', 28)}</div>
        <div><div class="challenge-title">Friends Quest</div><div class="challenge-desc">Earn ${M.FRIEND_TARGET} XP with your friends this week</div></div></div>
      <div class="friend-avatars" style="justify-content:center;margin:2px 0">${avs}</div>
      <div class="progress-wrap"><div class="progress-bar"><div class="progress-fill is-blue" style="width:${pctOf(fxp, M.FRIEND_TARGET)}%"></div></div><span class="progress-text${fDone ? ' is-done' : ''}">${Math.min(fxp, M.FRIEND_TARGET)}/${M.FRIEND_TARGET}</span></div>
      <div class="challenge-foot"><span class="reward-chip">${I.gem(18)} +50 gems</span>
        ${fClaimed ? `<span class="claimed-tag">${I.icon('checkCircle', 16)} Claimed</span>` : `<button type="button" class="btn btn-green" data-action="claim-friend" ${fDone ? '' : 'disabled'}>CLAIM</button>`}</div>
    </div>`;
    return `<div class="page">
      <div class="page-head"><h1 class="page-title">Quests</h1><p class="page-sub">Complete quests to earn gems and build unstoppable habits.</p></div>
      <div class="challenge-grid">${monthlyCard}${friendCard}</div>
      <div class="section-row"><h2 class="section-title">Today’s Quests</h2><span class="section-note">${claimedCount}/${items.length} claimed</span></div>
      ${daily}
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* shop page                                                           */
  /* ------------------------------------------------------------------ */
  function shopHtml() {
    const s = st(), statsS = s.stats;
    const hearts = M.heartsValue();
    const superOn = !!s.shop.super;
    const dbl = M.doubleXpActive();
    const powerups = [
      { kind: 'refill', icon: I.heart(34), color: 'var(--red-text)', bg: 'var(--red-light)', title: 'Refill Hearts',
        desc: superOn ? 'Super gives you unlimited hearts — no refill needed.' : hearts >= statsS.maxHearts ? 'Your hearts are full. Come back when you run low.' : `Fill your hearts back to ${statsS.maxHearts} and jump straight back into a lesson.`,
        price: M.HEART_REFILL_COST, disabled: superOn || hearts >= statsS.maxHearts, badge: superOn ? 'UNLIMITED' : hearts >= statsS.maxHearts ? 'FULL' : '' },
      { kind: 'freeze', icon: I.icon('snow', 34), color: 'var(--blue-text)', bg: 'var(--blue-light)', title: 'Streak Freeze',
        desc: (statsS.streakFreezes || 0) >= 2 ? 'You’re fully stocked (2 of 2). A freeze protects your streak for one missed day.' : `Protects your streak if you miss a day. You have ${statsS.streakFreezes || 0} of 2.`,
        price: M.SHOP_ITEMS.freeze.price, disabled: (statsS.streakFreezes || 0) >= 2, badge: (statsS.streakFreezes || 0) >= 2 ? 'MAXED OUT' : '' },
      { kind: 'double', icon: I.icon('bolt', 34), color: 'var(--yellow-text)', bg: 'var(--yellow-light)', title: 'Double XP',
        desc: dbl ? `Active now — ${M.doubleXpLabel()} left. Buy again to add 15 more minutes.` : 'Earn double XP from lessons and practice for 15 minutes.',
        price: M.SHOP_ITEMS.double.price, disabled: false, badge: dbl ? 'ADD 15 MIN' : '' }
    ];
    const cards = powerups.map((p) => `<div class="card shop-card">
      <div class="shop-card-ic" style="color:${p.color};background:${p.bg}">${p.icon}</div>
      <div class="shop-card-info"><div class="shop-card-title">${p.title}</div><div class="shop-card-desc">${p.desc}</div>
        <button type="button" class="btn btn-green" data-action="buy-item" data-kind="${p.kind}" ${p.disabled ? 'disabled' : ''}>${p.disabled ? esc(p.badge || 'UNAVAILABLE') : `${p.badge ? `<span>${esc(p.badge)}</span>` : ''}<span class="price-btn">${I.gem(16)} ${p.price}</span>`}</button>
      </div>
    </div>`).join('');
    const owned = s.shop.ownedOutfits || ['classic'];
    const outfitCards = M.OUTFITS.map((o) => {
      const has = owned.includes(o.id), eq = (s.profile.outfit || 'classic') === o.id;
      return `<div class="card outfit-card${eq ? ' is-equipped' : ''}">
        <div class="outfit-art">${A.raven('happy', { size: 130, outfit: o.id })}</div>
        <div class="outfit-name">${esc(o.name)}</div>
        <p class="outfit-desc">${esc(o.desc)}</p>
        ${eq ? `<span class="outfit-owned-note">${I.icon('checkCircle', 16)} Equipped</span>`
          : has ? `<button type="button" class="btn btn-outline" data-action="equip-outfit" data-id="${o.id}">EQUIP</button>`
          : `<button type="button" class="btn btn-green" data-action="buy-item" data-kind="outfit" data-id="${o.id}"><span class="price-btn">${I.gem(16)} ${o.price}</span></button>`}
      </div>`;
    }).join('');
    const superBanner = `<div class="super-banner${superOn ? ' is-active' : ''}">
      <div class="super-owl">${A.raven(superOn ? 'celebrate' : 'excited', { size: 120, outfit: s.profile.outfit || 'classic' })}</div>
      <div class="super-text">
        <div class="super-kicker">MorseLingo Super</div>
        <div class="super-title">${superOn ? 'Super is active!' : 'Unlimited hearts. Zero limits.'}</div>
        <p class="super-desc">${superOn ? 'Enjoy unlimited hearts and uninterrupted learning.' : 'Learn without heart breaks. 7 days free, then £5.00/month — cancel anytime.'}</p>
        <div class="super-perks"><span>${I.icon('heartOutline', 16)} Unlimited hearts</span><span>${I.icon('bolt', 16)} No interruptions</span><span>${I.icon('checkCircle', 16)} All practice modes</span></div>
      </div>
      <button type="button" class="btn btn-white" data-action="open-super">${superOn ? 'MANAGE' : 'TRY FREE'}</button>
    </div>`;
    return `<div class="page">
      <div class="page-head"><h1 class="page-title">Shop</h1><p class="page-sub">Spend your gems on power-ups and outfits for Dot.</p></div>
      <div class="shop-top"><span class="gems-balance">${I.gem(22)} ${statsS.gems} gems</span><span class="section-note">${hearts === Infinity ? 'Unlimited hearts' : `${hearts}/${statsS.maxHearts} hearts`} · ${statsS.streakFreezes || 0}/2 freezes</span></div>
      ${superBanner}
      <h2 class="shop-h">Power-ups</h2>
      <div class="shop-grid">${cards}</div>
      <h2 class="shop-h">Outfits for Dot</h2>
      <div class="outfit-grid">${outfitCards}</div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* profile page                                                        */
  /* ------------------------------------------------------------------ */
  function profileHtml() {
    const s = st(), p = s.profile, statsS = s.stats;
    if (!p.handle) { p.handle = M.makeHandle(p.name || 'operator'); M.saveSoon(); }
    const astats = M.achStats();
    const completed = s.course.completed;
    const unitsDone = C.UNITS.filter((u) => C.unitComplete(u.n, completed)).length;
    const courseDone = C.courseComplete(completed);
    const totalNodes = C.NODES.filter((n) => n.type !== 'chest').length;
    const doneNodes = C.NODES.filter((n) => n.type !== 'chest' && completed[n.id]).length;
    const li = M.leagueInfo();
    const name = p.name || 'Operator';
    const unlockedAch = M.ACHS.filter((d) => M.achTier(d, astats) > 0).length;
    const achItems = M.ACHS.map((def) => {
      const tier = M.achTier(def, astats);
      return `<button type="button" class="ach-item${tier ? '' : ' is-locked'}" data-action="open-achievement" data-id="${def.id}" aria-label="${esc(def.name)} achievement">
        ${I.badge(def.icon, def.color, tier, 64, tier === 0)}
        <span class="ach-name">${esc(def.name)}</span>
        <span class="ach-level">${tier ? `Level ${tier}` : 'Locked'}</span>
      </button>`;
    }).join('');
    const friends = M.FRIENDS.map((f) => `<div class="friend-row">${A.avatar(f.id, { size: 44 })}
      <div class="friend-info"><div class="friend-name">${esc(f.name)}</div><div class="friend-sub">${f.xp} XP earned this week</div></div>
      <span class="friend-xp">${f.xp} XP</span></div>`).join('')
      + `<div class="friend-row">${M.avatarHtml(44)}
      <div class="friend-info"><div class="friend-name">${esc(name)} (you)</div><div class="friend-sub">Friends Quest progress: ${Math.min(s.quests.friendXp || 0, M.FRIEND_TARGET)}/${M.FRIEND_TARGET} XP</div></div>
      <span class="friend-xp">${Math.round(s.quests.friendXp || 0)} XP</span></div>`;
    return `<div class="page">
      <div class="page-head"><h1 class="page-title">Profile</h1></div>
      <div class="card profile-head">
        <div class="profile-avatar">
          ${A.avatar(p.avatar, { size: 96, mood: 'happy', outfit: p.outfit || 'classic' })}
          <button type="button" class="edit-badge" data-action="open-edit" aria-label="Edit profile">${I.icon('pencil', 18)}</button>
        </div>
        <div class="profile-main">
          <h2 class="profile-name">${esc(name)}</h2>
          <div class="profile-handle">${esc(p.handle)}</div>
          <div class="profile-meta">
            <span>${I.icon('globe', 15)} Learning Morse code</span>
            <span>${I.icon('leaderboard', 15)} ${esc(li.id)} League</span>
            <span>${I.icon('star', 15)} Joined ${esc(M.fmtDateLong(p.joinedAt))}</span>
            ${p.motto ? `<span class="profile-motto">“${esc(p.motto)}”</span>` : ''}
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm profile-edit-btn" data-action="open-edit">EDIT PROFILE</button>
      </div>
      <div class="stats-grid">
        <div class="stat-tile is-orange"><div class="tile-val">${I.flame(22)} ${statsS.streak || 0}</div><div class="tile-label">Day streak</div></div>
        <div class="stat-tile is-blue"><div class="tile-val">${I.icon('bolt', 20)} ${statsS.xp || 0}</div><div class="tile-label">Total XP</div></div>
        <div class="stat-tile is-gold"><div class="tile-val">${I.trophy(22)} ${statsS.top3 || 0}</div><div class="tile-label">Top 3 finishes</div></div>
        <div class="stat-tile"><div class="tile-val">${I.icon('signal', 20)} ${astats.signals}/63</div><div class="tile-label">Signals learned</div></div>
      </div>
      <div class="card profile-panel">
        <div class="profile-panel-head"><h2>Achievements</h2><span class="section-note">${unlockedAch} of ${M.ACHS.length} unlocked</span></div>
        <div class="ach-grid">${achItems}</div>
      </div>
      <div class="profile-cols">
        <div class="card profile-panel" style="margin-bottom:0">
          <div class="profile-panel-head"><h2>Friends</h2><button type="button" class="rail-link" data-action="nav" data-route="quests">Friends Quest</button></div>
          ${friends}
        </div>
        <div class="card">
          <div class="course-card">
            ${A.ravenPortrait(courseDone ? 'celebrate' : 'happy', { size: 64, outfit: p.outfit || 'classic' })}
            <div class="course-card-info">
              <div class="course-card-title">Morse Code</div>
              <div class="course-card-sub">${unitsDone} of ${C.UNITS.length} units · ${doneNodes} of ${totalNodes} lessons &amp; reviews</div>
            </div>
            <span class="course-card-tag">${courseDone ? 'Complete' : 'Active'}</span>
          </div>
          <div class="progress-wrap" style="margin-top:12px"><div class="progress-bar"><div class="progress-fill" style="width:${pctOf(doneNodes, totalNodes)}%"></div></div><span class="progress-text">${pctOf(doneNodes, totalNodes)}%</span></div>
          <p class="section-note" style="margin:10px 0 0">International Morse code · 26 letters · 10 numbers · punctuation · prosigns · radio terms</p>
        </div>
      </div>
      <div class="profile-actions">
        <button type="button" class="btn btn-outline btn-sm" data-action="open-settings">${I.icon('settings', 18)} SETTINGS</button>
        <button type="button" class="btn btn-outline btn-sm" data-action="logout">${I.icon('logout', 18)} LOG OUT</button>
        <button type="button" class="btn btn-outline btn-sm" data-action="reset-progress" style="color:var(--red-text)">${I.icon('trash', 18)} RESET PROGRESS</button>
      </div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* practice page                                                       */
  /* ------------------------------------------------------------------ */
  function practiceHtml() {
    const s = st(), settings = s.settings;
    const mistakes = (s.mistakes || []).length;
    const hearts = M.heartsValue();
    const full = hearts >= s.stats.maxHearts;
    const speedOn = M.speedUnlocked();
    const cards = [
      { mode: 'mistakes', icon: I.icon('target', 30), color: 'var(--red-text)', bg: 'var(--red-light)', title: 'Mistake review', tag: 'Smart practice',
        desc: mistakes ? `${plural(mistakes, 'signal')} waiting for a rematch. Clear them to sharpen your copy.` : 'No mistakes yet! Wrong answers show up here for a remix.',
        disabled: !mistakes, btn: mistakes ? 'START' : 'ALL CLEAR' },
      { mode: 'practice', icon: I.icon('star', 30), color: 'var(--green-text)', bg: 'var(--green-light)', title: 'Mixed review', tag: 'All skills',
        desc: 'A bit of everything from the units you’ve reached. A great daily warm-up.', disabled: false, btn: 'START' },
      { mode: 'listening', icon: I.icon('headphones', 30), color: 'var(--blue-text)', bg: 'var(--blue-light)', title: 'Listening practice', tag: 'Ear training',
        desc: 'Hear 10 signals at your current speed and pick the right answer. Audio only — no peeking!', disabled: false, btn: 'START' },
      { mode: 'tapping', icon: I.icon('practice', 30), color: 'var(--purple-text)', bg: 'var(--purple-light)', title: 'Tap practice', tag: 'Straight key',
        desc: 'Key 10 signals yourself using the paddles. Hold for a dash, tap for a dot.', disabled: false, btn: 'START' },
      { mode: 'speed', icon: I.icon('timer', 30), color: 'var(--yellow-text)', bg: 'var(--yellow-light)', title: 'Speed challenge', tag: 'Advanced',
        desc: speedOn ? '12 rapid-fire listening and typing questions at challenge pace. Earns +15 XP.' : 'Complete Unit 8 to unlock high-speed copying.', disabled: !speedOn, btn: speedOn ? 'START' : 'LOCKED' },
      { mode: 'heart', icon: I.heart(30), color: 'var(--red-text)', bg: 'var(--red-light)', title: 'Earn a heart', tag: 'Free heart',
        desc: full ? 'Your hearts are full. Lose a heart and come back to earn it right back.' : 'Hearts empty? A quick 5-question drill earns one heart back for free.',
        disabled: full, btn: full ? 'HEARTS FULL' : 'EARN A HEART', heartModal: true }
    ];
    const grid = cards.map((c) => `<div class="card practice-card${c.disabled ? ' is-locked' : ''}">
      <div class="practice-top"><div class="practice-ic" style="color:${c.color};background:${c.bg}">${c.icon}</div>
        <div><div class="practice-title">${c.title}</div><div class="practice-tag">${c.tag}</div></div></div>
      <p class="practice-desc">${c.desc}</p>
      ${c.disabled
        ? `<button type="button" class="btn btn-blue" disabled>${c.mode === 'speed' ? `${I.icon('lock', 16)} ` : ''}${c.btn}</button>`
        : c.heartModal
          ? `<button type="button" class="btn btn-blue" data-action="practice-heart-modal">${c.btn}</button>`
          : `<button type="button" class="btn btn-blue" data-action="practice-start" data-mode="${c.mode}">${c.btn}</button>`}
    </div>`).join('');
    return `<div class="page">
      <div class="page-head"><h1 class="page-title">Practice</h1><p class="page-sub">Practice sessions earn XP and keep your ear sharp. Pick a drill!</p></div>
      <div class="card practice-hero">
        <div class="practice-hero-text">
          <div class="practice-hero-title">Ready to copy some code?</div>
          <p class="practice-hero-desc">Your speed is set to ${settings.charWpm} WPM characters at ${settings.effWpm} WPM effective spacing (${settings.toneHz} Hz). Every session counts toward your quests and league XP.</p>
        </div>
        <div class="practice-hero-owl">${M.ravenHtml('happy', 128)}</div>
      </div>
      <div class="practice-grid">${grid}</div>
    </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* view render + path interactions                                     */
  /* ------------------------------------------------------------------ */
  function viewHtml(route) {
    switch (route) {
      case 'leaderboard': return leaderboardHtml();
      case 'quests': return questsHtml();
      case 'shop': return shopHtml();
      case 'profile': return profileHtml();
      case 'practice': return practiceHtml();
      case 'learn':
      default: return learnHtml();
    }
  }

  function renderAll() {
    if (!st()) return;
    const route = M.route || 'learn';
    if (popNode && route !== 'learn') popNode = null;
    const vr = $('#viewRoot');
    if (vr) { vr.className = 'view-root route-' + route; vr.innerHTML = viewHtml(route); }
    const rail = $('#rightRail'), content = $('#appContent');
    if (rail) { rail.innerHTML = route === 'learn' ? railHtml() : ''; rail.classList.toggle('hidden', route !== 'learn'); }
    if (content) content.classList.toggle('has-rail', route === 'learn');
    renderSidebar(); renderTopbar(); renderBottomNav();
  }

  function closePop() {
    if (popNode === null) return;
    popNode = null;
    if ((M.route || 'learn') === 'learn' && !M.Lesson.active) renderAll();
  }

  function toggleNode(id) {
    const node = C.nodeInfo(id);
    if (!node) return;
    const completed = st().course.completed;
    const done = !!completed[id];
    if (node.type === 'chest') {
      if (!done && !C.isNodeUnlocked(id, completed)) {
        M.toast('Finish the previous lesson to unlock this chest.', { icon: I.icon('lock', 18) });
        return;
      }
      popNode = null;
      openChest(id);
      return;
    }
    if (!done && !C.isNodeUnlocked(id, completed)) {
      const had = popNode !== null;
      popNode = null;
      if (had) renderAll();
      M.toast(node.type === 'story' ? 'Finish the lessons in this unit to unlock the story.' : 'Complete the previous lesson to unlock this one.', { icon: I.icon('lock', 18) });
      return;
    }
    if (popNode === id) {
      popNode = null;
      renderAll();
      M.Lesson.startNode(id);
      if (!M.Lesson.active) renderAll();
      return;
    }
    popNode = id;
    AU.sfx('pop');
    renderAll();
  }

  /* ------------------------------------------------------------------ */
  /* modal: guidebook                                                    */
  /* ------------------------------------------------------------------ */
  function openGuidebook(unitN) {
    const u = C.getUnit(Number(unitN));
    if (!u) return;
    const newItems = (u.newItems || []).map((it) => C.itemInfo(it)).filter((x) => x.pattern);
    const words = C.uniq([...(u.words || []), ...(u.lessons || []).flatMap((l) => l.words || [])]).filter((w) => C.itemInfo(w).pattern).slice(0, 12);
    const sigHtml = newItems.map((info) => `<button type="button" class="guide-signal" data-action="play-pattern" data-pattern="${esc(info.pattern)}" aria-label="Play ${esc(info.label)}: ${esc(info.sub)}">
      ${M.patternHtml(info.pattern)}
      <span class="guide-item-main"><span class="guide-item-label" style="display:block">${esc(info.label)}</span><span class="guide-item-sub" style="display:block">${esc(info.sub)}</span></span>
    </button>`).join('');
    const wordsHtml = words.map((w) => {
      const info = C.itemInfo(w);
      return `<button type="button" class="guide-word" data-action="play-pattern" data-pattern="${esc(info.pattern)}" aria-label="Play ${esc(w)}">${I.icon('volume', 16)}<span>${esc(w)}</span></button>`;
    }).join('');
    const lessonList = (u.lessons || []).map((l, i) => `<span class="guide-word" style="cursor:default">${I.icon('book', 15)} ${i + 1}. ${esc(l.title)}</span>`).join('');
    const html = `<div class="modal-body" style="text-align:left">
      <div class="guide-head" style="--unit-color:${u.color}">
        <div class="guide-kicker">Unit ${u.n} Guidebook</div>
        <h2 class="guide-title">${esc(u.title)}</h2>
        <p class="guide-sub">${esc(u.subtitle || '')}</p>
      </div>
      ${u.tip ? `<div class="guide-tip">${I.icon('info', 20)}<span>${esc(u.tip)}</span></div>` : ''}
      <div class="guide-sec">
        <h3 class="guide-sec-title">New signals · tap to hear</h3>
        <div class="guide-signals">${sigHtml || '<p class="empty-note">No new signals in this unit — it’s all practice with what you know.</p>'}</div>
      </div>
      ${wordsHtml ? `<div class="guide-sec"><h3 class="guide-sec-title">Words &amp; phrases · tap to hear</h3><div class="guide-words">${wordsHtml}</div></div>` : ''}
      <div class="guide-sec"><h3 class="guide-sec-title">Lessons in this unit</h3><div class="guide-words">${lessonList}</div></div>
    </div>`;
    M.openModal({ html, label: 'Unit ' + u.n + ' guidebook', className: 'modal-lg guide-modal' });
  }

  /* ------------------------------------------------------------------ */
  /* modal: treasure chest                                               */
  /* ------------------------------------------------------------------ */
  function openChest(nodeId) {
    const info = C.nodeInfo(nodeId);
    if (!info || info.type !== 'chest') return;
    const s = st(), completed = s.course.completed;
    const already = !!completed[nodeId];
    let gained = 0;
    if (!already) {
      if (!C.isNodeUnlocked(nodeId, completed)) { M.toast('Finish the previous lesson to unlock this chest.', { icon: I.icon('lock', 18) }); return; }
      gained = 25;
      completed[nodeId] = { date: M.todayKey(), accuracy: 100, xp: 0, seconds: 0, perfect: true, combo: 0, mistakes: 0, chest: true, gems: gained };
      s.stats.gems += gained;
      M.save();
      M.checkAchievements();
      AU.sfx('chest');
      M.confetti(90);
    }
    const html = already
      ? `<div class="modal-body celebrate">
          <div class="celebrate-art">${I.chest(120, '', true)}</div>
          <div class="celebrate-kicker">Unit ${info.unitN} Treasure Chest</div>
          <h2 class="celebrate-title">Already opened!</h2>
          <p class="celebrate-text">You collected this chest on ${esc(M.fmtDateLong(completed[nodeId].date))}. Keep blazing through Unit ${info.unitN} — the next chest is waiting.</p>
          <span class="reward-pill is-gold">${I.gem(18)} +25 gems collected</span>
          <button type="button" class="btn btn-green" data-action="close-modal">GOT IT!</button>
        </div>`
      : `<div class="modal-body celebrate">
          <div class="celebrate-art">${I.chest(124, '', true)}</div>
          <div class="celebrate-kicker">Unit ${info.unitN} Treasure Chest</div>
          <h2 class="celebrate-title">You found 25 gems!</h2>
          <p class="celebrate-text">A shiny reward for finishing ${esc(info.unit.title)}’s lessons. Next up is the Unit Review — complete it to finish the unit!</p>
          <span class="reward-pill is-gold">${I.gem(18)} +${gained} gems</span>
          <button type="button" class="btn btn-green" data-action="close-modal">AWESOME!</button>
        </div>`;
    M.openModal({ html, label: 'Treasure Chest', className: 'modal-sm', dismissible: true, onClose: () => { renderAll(); } });
    if (!already) renderAll();
  }

  /* ------------------------------------------------------------------ */
  /* modal: settings                                                     */
  /* ------------------------------------------------------------------ */
  function switchHtml(key, checked, label) {
    return `<label class="switch"><input type="checkbox" data-setting="${key}" ${checked ? 'checked' : ''} aria-label="${esc(label)}"><span class="switch-track"></span></label>`;
  }

  function openSettings() {
    const se = st().settings, s = st();
    const times = ['07:00', '08:00', '12:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
    const goalOpts = [10, 20, 30, 50, 100].map((n) => `<option value="${n}"${(s.stats.dailyGoal || 20) === n ? ' selected' : ''}>${n} XP / day</option>`).join('');
    const timeOpts = times.map((t) => `<option value="${t}"${se.reminderTime === t ? ' selected' : ''}>${t}</option>`).join('');
    const html = `<div class="settings-body">
      <h2 class="modal-title">Settings</h2>
      <div class="settings-sec">
        <h3 class="settings-sec-title">Morse audio</h3>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('volume', 18)} Tone pitch</div><div class="setting-desc">The sidetone frequency you hear.</div></div>
          <div class="setting-slider"><input type="range" min="400" max="900" step="10" value="${se.toneHz}" data-setting="toneHz" aria-label="Tone pitch"><span class="setting-val" data-setting-val="toneHz">${se.toneHz} Hz</span></div></div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('signal', 18)} Character speed</div><div class="setting-desc">How fast each dot and dash is sent.</div></div>
          <div class="setting-slider"><input type="range" min="5" max="25" step="1" value="${se.charWpm}" data-setting="charWpm" aria-label="Character speed"><span class="setting-val" data-setting-val="charWpm">${se.charWpm} WPM</span></div></div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('timer', 18)} Effective speed</div><div class="setting-desc">Farnsworth spacing: lower means longer gaps between letters.</div></div>
          <div class="setting-slider"><input type="range" min="3" max="25" step="1" value="${se.effWpm}" data-setting="effWpm" aria-label="Effective speed"><span class="setting-val" data-setting-val="effWpm">${se.effWpm} WPM</span></div></div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">Preview tone</div><div class="setting-desc">Hear the letter K using your current audio settings.</div></div>
          <button type="button" class="btn btn-blue btn-sm" data-action="test-tone">${I.icon('volume', 18)} PLAY K</button></div>
      </div>
      <div class="settings-sec">
        <h3 class="settings-sec-title">Exercises</h3>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('speaker', 18)} Sound effects</div><div class="setting-desc">Chimes for correct and wrong answers.</div></div>${switchHtml('sfx', se.sfx, 'Sound effects')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('headphones', 18)} Listening exercises</div><div class="setting-desc">Include “What do you hear?” audio questions.</div></div>${switchHtml('listening', se.listening, 'Listening exercises')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('practice', 18)} Tapping exercises</div><div class="setting-desc">Include straight-key tap pad questions.</div></div>${switchHtml('tapping', se.tapping, 'Tapping exercises')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('vibrate', 18)} Haptics</div><div class="setting-desc">Gentle vibration on supported devices.</div></div>${switchHtml('haptics', se.haptics, 'Haptics')}</div>
      </div>
      <div class="settings-sec">
        <h3 class="settings-sec-title">Appearance &amp; reminders</h3>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon(se.dark ? 'moon' : 'sun', 18)} Dark mode</div><div class="setting-desc">Easier on the eyes in the evening.</div></div>${switchHtml('dark', se.dark, 'Dark mode')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('bolt', 18)} Reduce motion</div><div class="setting-desc">Turn off confetti, pulses and extra animation.</div></div>${switchHtml('reduceMotion', se.reduceMotion, 'Reduce motion')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('bell', 18)} Daily reminder</div><div class="setting-desc">A friendly nudge while the app is open.</div></div>${switchHtml('reminders', se.reminders, 'Daily reminder')}</div>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">Reminder time</div><div class="setting-desc">When to remind you to practice.</div></div>
          <select class="settings-select" data-setting="reminderTime" aria-label="Reminder time">${timeOpts}</select></div>
      </div>
      <div class="settings-sec">
        <h3 class="settings-sec-title">Goals</h3>
        <div class="setting-row"><div class="setting-info"><div class="setting-name">${I.icon('target', 18)} Daily goal</div><div class="setting-desc">XP you aim to earn each day.</div></div>
          <select class="settings-select" data-setting="dailyGoal" aria-label="Daily goal">${goalOpts}</select></div>
      </div>
      <button type="button" class="btn btn-green btn-block" data-action="close-modal">DONE</button>
    </div>`;
    M.openModal({ html, label: 'Settings', className: 'modal-lg', onClose: () => { renderAll(); } });
  }

  /* ------------------------------------------------------------------ */
  /* modal: help                                                         */
  /* ------------------------------------------------------------------ */
  function openHelp() {
    const html = `<div class="modal-body" style="text-align:left">
      <h2 class="modal-title" style="text-align:center">Help &amp; how it works</h2>
      <div class="help-sec"><h3>${I.icon('radio', 20)} Morse in a minute</h3>
        <p>Morse code writes letters as short signals called <b>dots</b> (·) and <b>dashes</b> (−). Every letter, number and punctuation mark has its own pattern — for example E is one dot, T is one dash, and SOS is three dots, three dashes, three dots. In amateur radio, <b>73</b> means “best regards” and <b>CQ</b> means “calling any station”.</p></div>
      <div class="help-sec"><h3>${I.icon('book', 20)} How lessons work</h3>
        <p>Each unit has four lessons, a story, a treasure chest and a Unit Review. Lessons mix listening, reading patterns, building words, matching pairs and tapping on a straight key. Wrong answers cost a heart. If you run out, refill with gems or complete a quick heart practice session to earn one back for free.</p></div>
      <div class="help-sec"><h3>${I.icon('volume', 20)} Listening &amp; tapping</h3>
        <p>Tap any speaker button to replay a signal. On a tap question, hold the paddle to send a dash and tap it quickly to send a dot — or use the on-screen dot and dash buttons. You can reveal the answer on audio questions without losing accuracy.</p></div>
      <div class="help-sec"><h3>${I.icon('info', 20)} Keyboard shortcuts</h3>
        <div class="help-keys">
          <span><kbd>1</kbd> – <kbd>5</kbd></span><span>Choose an answer or fill a blank</span>
          <kbd>Enter</kbd><span>Check your answer, then continue</span>
          <kbd>Space</kbd><span>Replay audio · hold to key a dash on the tap pad</span>
          <kbd>.</kbd><span>Send a dot on the tap pad</span>
          <kbd>-</kbd><span>Send a dash on the tap pad</span>
          <kbd>Backspace</kbd><span>Remove the last tile or keyed symbol</span>
          <kbd>Esc</kbd><span>Close dialogs or quit a lesson</span>
        </div></div>
      <div class="help-sec"><h3>${I.icon('flame', 20)} Streaks, quests &amp; leagues</h3>
        <p>Complete at least one lesson a day to grow your streak. Daily quests award gems; claim all three to open the Daily Quest Chest. Each week you’re placed in a league of 30 operators — finish in the top 10 to be promoted and earn gems, but stay out of the bottom 5 to avoid demotion. Monthly and Friends quests add even more gems.</p></div>
      <div class="help-sec"><h3>${I.icon('heartOutline', 20)} Make it yours</h3>
        <p>Open Settings to change the tone pitch, adjust character speed or Farnsworth spacing, turn audio exercises on or off, switch to dark mode, or reduce motion. Everything is saved in your browser on this device.</p></div>
      <button type="button" class="btn btn-green btn-block" data-action="close-modal">GOT IT!</button>
    </div>`;
    M.openModal({ html, label: 'Help', className: 'modal-lg' });
  }

  /* ------------------------------------------------------------------ */
  /* modal: streak calendar                                              */
  /* ------------------------------------------------------------------ */
  function openStreak(offset) {
    const s = st();
    if (offset != null) M.Modals._calOffset = offset;
    let off = M.Modals._calOffset || 0;
    if (off > 0) off = 0;
    if (off < -24) off = -24;
    M.Modals._calOffset = off;
    const base = new Date();
    const cur = new Date(base.getFullYear(), base.getMonth() + off, 1);
    const y = cur.getFullYear(), m = cur.getMonth();
    const daysIn = new Date(y, m + 1, 0).getDate();
    const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // Monday = 0
    const act = s.activity || {}, frozen = s.stats.freezeDays || [];
    const tk = M.todayKey(), joined = s.profile.joinedAt || '';
    const dows = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
    let cells = dows.map((d) => `<div class="cal-dow">${d}</div>`).join('');
    for (let i = 0; i < firstDow; i++) cells += '<div class="cal-cell is-empty"></div>';
    for (let d = 1; d <= daysIn; d++) {
      const key = M.dateKey(new Date(y, m, d));
      const isAct = (act[key] || 0) > 0, isFrz = frozen.includes(key);
      let cls = 'cal-cell';
      if (isAct) cls += ' is-active';
      else if (isFrz) cls += ' is-frozen';
      if (key === tk) cls += ' is-today';
      if (key > tk) cls += ' is-future';
      if (joined && key < joined) cls += ' is-before';
      const inner = isAct ? I.flame(20) : isFrz ? I.icon('snow', 18) : String(d);
      const title = isAct ? `${key}: ${act[key]} XP` : isFrz ? `${key}: streak freeze used` : key;
      cells += `<div class="${cls}" title="${title}">${inner}</div>`;
    }
    const activeDays = Object.keys(act).filter((k) => (act[k] || 0) > 0).length;
    const title = cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const html = `<div class="modal-body">
      <div class="celebrate-art" style="margin-bottom:0">${I.flame(64)}</div>
      <h2 class="modal-title">${s.stats.streak || 0}-day streak</h2>
      <p class="modal-text">${(s.stats.streak || 0) > 0 ? 'You’re on fire! Complete a lesson every day to keep the flame alive.' : 'Complete a lesson today to light your streak. One lesson a day keeps it going!'}</p>
      <div class="cal-head">
        <button type="button" class="icon-btn sm" data-action="streak-cal-prev" aria-label="Previous month" ${off <= -24 ? 'disabled' : ''}>${I.icon('chevronLeft', 22)}</button>
        <span>${esc(title)}</span>
        <button type="button" class="icon-btn sm" data-action="streak-cal-next" aria-label="Next month" ${off >= 0 ? 'disabled' : ''}>${I.icon('chevronRight', 22)}</button>
      </div>
      <div class="cal-grid">${cells}</div>
      <div class="cal-legend">
        <span><span style="width:14px;height:14px;border-radius:4px;background:var(--orange-light);display:inline-block"></span> Active day</span>
        <span><span style="width:14px;height:14px;border-radius:4px;background:var(--blue-light);display:inline-block"></span> Freeze used</span>
        <span><span style="width:14px;height:14px;border-radius:4px;box-shadow:inset 0 0 0 2px var(--blue);display:inline-block"></span> Today</span>
      </div>
      <div class="reward-row">
        <span class="reward-pill">${I.icon('flame', 16)} ${s.stats.streak || 0} day streak</span>
        <span class="reward-pill">${I.icon('star', 16)} ${activeDays} active day${activeDays === 1 ? '' : 's'}</span>
        <span class="reward-pill">${I.icon('snow', 16)} ${s.stats.streakFreezes || 0} freeze${(s.stats.streakFreezes || 0) === 1 ? '' : 's'} owned</span>
      </div>
      <p class="section-note" style="margin-top:6px">Streak Freezes automatically protect your streak for missed days. Buy them in the Shop.</p>
      <button type="button" class="btn btn-green btn-block" style="margin-top:12px" data-action="close-modal">GOT IT!</button>
    </div>`;
    M.openModal({ html, label: 'Streak calendar', className: 'modal-sm' });
  }

  /* ------------------------------------------------------------------ */
  /* modal: gems, hearts, out of hearts                                  */
  /* ------------------------------------------------------------------ */
  function openGems() {
    const s = st();
    const sessions = s.stats.totalLessons || 0;
    const html = `<div class="modal-body">
      <div class="celebrate-art">${I.gem(84)}</div>
      <h2 class="modal-title">${s.stats.gems} gems</h2>
      <p class="modal-text">Gems are your reward for practicing. Spend them in the Shop on heart refills, Streak Freezes, Double XP and outfits for Dot.</p>
      <div class="reward-row" style="margin-bottom:8px">
        <span class="reward-pill">${I.icon('checkCircle', 16)} Lessons</span>
        <span class="reward-pill">${I.icon('gift', 16)} Daily quests</span>
        <span class="reward-pill">${I.icon('trophy', 16)} Leagues &amp; units</span>
      </div>
      <p class="section-note">Completed ${sessions} session${sessions === 1 ? '' : 's'} so far · 500 gems to start</p>
      <div class="confirm-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">CLOSE</button>
        <button type="button" class="btn btn-green" data-action="nav" data-route="shop">GO TO SHOP</button>
      </div>
    </div>`;
    M.openModal({ html, label: 'Gems', className: 'modal-sm' });
  }

  function heartTimerText() {
    const s = st();
    if (s.shop.super) return 'Unlimited hearts with Super';
    if (M.heartsValue() >= s.stats.maxHearts) return 'Hearts are full!';
    return `Next heart in ${M.fmtCountdown(M.nextHeartMs())}`;
  }

  function openHearts() {
    const s = st(), statsS = s.stats;
    const superOn = !!s.shop.super;
    const hearts = M.heartsValue();
    const full = superOn || hearts >= statsS.maxHearts;
    const canRefill = !full && statsS.gems >= M.HEART_REFILL_COST;
    let dots = '';
    for (let i = 0; i < Math.max(statsS.maxHearts, 5); i++) {
      dots += `<span style="display:inline-flex;opacity:${superOn || i < hearts ? 1 : 0.25}">${I.heart(34)}</span>`;
    }
    const html = `<div class="modal-body">
      <div class="celebrate-art" style="margin-bottom:2px">${I.heart(76)}</div>
      <h2 class="modal-title">${superOn ? 'Unlimited hearts' : `${hearts} / ${statsS.maxHearts} hearts`}</h2>
      <div style="display:flex;gap:4px;justify-content:center;margin:2px 0 10px">${dots}</div>
      <p class="modal-text">${superOn ? 'Super is active, so you can’t run out of hearts. Learn as much as you like!' : 'You lose a heart for each wrong answer. Hearts refill automatically — one every 30 minutes — or you can refill with gems.'}</p>
      ${superOn ? '' : `<span class="reward-pill" style="margin-bottom:6px">${I.icon('timer', 18)} <span data-live="heart-timer">${heartTimerText()}</span></span>`}
      <div class="confirm-actions is-stacked" style="margin-top:14px">
        ${superOn ? '' : `<button type="button" class="btn ${canRefill ? 'btn-green' : 'btn-outline'}" data-action="hearts-refill" ${full ? 'disabled' : ''}>${I.gem(18)} REFILL — ${M.HEART_REFILL_COST} GEMS</button>`}
        ${superOn ? '' : `<button type="button" class="btn btn-blue" data-action="hearts-practice">${I.icon('practice', 18)} PRACTICE TO EARN A HEART</button>`}
        <button type="button" class="btn btn-outline" data-action="close-modal">${superOn ? 'GOT IT!' : 'CLOSE'}</button>
      </div>
      <p class="section-note" style="margin-top:10px">You have ${statsS.gems} gems.</p>
    </div>`;
    M.openModal({ html, label: 'Hearts', className: 'modal-sm' });
  }

  function openOutOfHearts(opts) {
    const o = opts || {};
    const ooh = M.Modals._ooh = {
      onRefill: typeof o.onRefill === 'function' ? o.onRefill : null,
      onPractice: typeof o.onPractice === 'function' ? o.onPractice : null,
      onQuit: typeof o.onQuit === 'function' ? o.onQuit : null
    };
    const s = st();
    const canRefill = s.stats.gems >= M.HEART_REFILL_COST;
    const note = canRefill
      ? `You have ${s.stats.gems} gems.${ooh.onRefill ? '' : ' Hearts also refill automatically over time.'}`
      : `You have ${s.stats.gems} gems — you need ${M.HEART_REFILL_COST} to refill. Practice to earn a heart is always free!`;
    const html = `<div class="modal-body confirm-body">
      <div class="celebrate-art" style="margin-bottom:2px">${M.ravenHtml('sad', 132)}</div>
      <h2 class="modal-title">You ran out of hearts!</h2>
      <p class="modal-text">Hearts keep practice focused. Refill with gems, or complete a quick practice session to earn one heart back for free.</p>
      <div class="confirm-actions is-stacked">
        <button type="button" class="btn btn-green" data-action="ooh-refill" ${canRefill ? '' : 'disabled'}>${I.gem(18)} REFILL FOR ${M.HEART_REFILL_COST} GEMS</button>
        <button type="button" class="btn btn-blue" data-action="ooh-practice">${I.icon('practice', 18)} PRACTICE TO EARN A HEART</button>
        <button type="button" class="btn btn-outline" data-action="ooh-quit">QUIT</button>
      </div>
      <p class="section-note" style="margin-top:10px">${note}</p>
    </div>`;
    M.openModal({ html, label: 'Out of hearts', className: 'modal-sm', dismissible: false });
  }

  /* ------------------------------------------------------------------ */
  /* modal: achievement detail                                           */
  /* ------------------------------------------------------------------ */
  function achDesc(def, n) {
    return String(def.desc).replace('{n}', String(n))
      .replace('lesson(s)', Math.abs(Number(n)) === 1 ? 'lesson' : 'lessons')
      .replace('unit(s)', Math.abs(Number(n)) === 1 ? 'unit' : 'units');
  }

  function openAchievement(id) {
    const def = M.getAch(id);
    if (!def) return;
    const astats = M.achStats();
    const tier = M.achTier(def, astats);
    const next = M.achNext(def, astats);
    const val = astats[def.key] || 0;
    const focusN = next ? next.n : def.tiers[def.tiers.length - 1];
    const tiers = def.tiers.map((t, i) => {
      const done = i < tier, isNext = i === tier;
      return `<div class="tier-item${done ? ' is-done' : ''}${isNext ? ' is-next' : ''}">
        <span class="tier-num">${done ? I.icon('check', 15) : String(i + 1)}</span>
        <span style="flex:1">${esc(achDesc(def, t))}</span>
        ${isNext ? `<span class="section-note">${Math.min(val, t)}/${t}</span>` : done ? '' : `<span class="section-note">${t}</span>`}
      </div>`;
    }).join('');
    const progressText = !next ? 'All tiers complete!' : `Progress: ${Math.min(val, next.n)} / ${next.n}${def.unit ? ' ' + def.unit : ''}`;
    const html = `<div class="modal-body ach-detail">
      ${I.badge(def.icon, def.color, tier, 104, tier === 0)}
      <h2 class="modal-title" style="margin-top:10px">${esc(def.name)}</h2>
      <p class="ach-detail-desc">${esc(achDesc(def, focusN))}</p>
      <div class="section-note" style="margin-bottom:6px">${esc(progressText)}</div>
      <div class="tier-list">${tiers}</div>
      <button type="button" class="btn btn-green btn-block" style="margin-top:10px" data-action="close-modal">GOT IT!</button>
    </div>`;
    M.openModal({ html, label: def.name + ' achievement', className: 'modal-sm' });
  }

  /* ------------------------------------------------------------------ */
  /* modal: edit profile                                                 */
  /* ------------------------------------------------------------------ */
  function editPreviewHtml(e) {
    return A.avatar(e.avatar, { size: 108, mood: 'happy', outfit: e.outfit || 'classic' });
  }

  function openEditProfile() {
    const p = st().profile;
    if (!M.Modals._edit) M.Modals._edit = { name: p.name || '', avatar: p.avatar || 'dot', outfit: p.outfit || 'classic', motto: p.motto || '' };
    const e = M.Modals._edit;
    const ids = ['dot', 'zara', 'leo', 'mira', 'finn', 'barnaby'];
    const avatars = ids.map((id) => `<button type="button" class="avatar-pick${e.avatar === id ? ' is-selected' : ''}" data-action="edit-avatar" data-id="${id}" aria-label="${esc(A.NAMES[id] || id)}" aria-pressed="${e.avatar === id}">${A.avatar(id, { size: 58, outfit: e.outfit || 'classic' })}</button>`).join('');
    const owned = st().shop.ownedOutfits || ['classic'];
    const outfits = M.OUTFITS.map((o) => {
      const has = owned.includes(o.id);
      return `<button type="button" class="outfit-mini${e.outfit === o.id ? ' is-selected' : ''}" data-action="edit-outfit" data-id="${o.id}" ${has ? '' : 'disabled'} title="${has ? esc(o.name) : 'Buy in the Shop'}">${A.ravenPortrait('happy', { size: 42, outfit: o.id })}<span>${esc(o.name)}</span></button>`;
    }).join('');
    const html = `<div class="modal-body">
      <h2 class="modal-title">Edit profile</h2>
      <div class="edit-preview" id="editPreview">${editPreviewHtml(e)}</div>
      <div class="avatar-grid">${avatars}</div>
      <label class="field-label" for="editName">Name</label>
      <input class="text-input" id="editName" type="text" maxlength="24" placeholder="Your name" value="${esc(e.name)}" data-edit-field="name" autocomplete="nickname">
      <label class="field-label" for="editMotto">Motto (optional)</label>
      <input class="text-input" id="editMotto" type="text" maxlength="48" placeholder="e.g. 73 and see you on the air!" value="${esc(e.motto)}" data-edit-field="motto">
      <div class="field-label">Outfit for Dot <span style="text-transform:none;letter-spacing:0;font-weight:700">(owned outfits)</span></div>
      <div class="outfit-pick-row">${outfits}</div>
      <div class="confirm-actions">
        <button type="button" class="btn btn-outline" data-action="close-modal">CANCEL</button>
        <button type="button" class="btn btn-green" data-action="edit-save">SAVE</button>
      </div>
    </div>`;
    M.openModal({ html, label: 'Edit profile', className: 'modal-lg', onClose: () => { M.Modals._edit = null; } });
  }

  /* ------------------------------------------------------------------ */
  /* modal: Super                                                        */
  /* ------------------------------------------------------------------ */
  function openSuperModal() {
    const shop = st().shop;
    const on = !!shop.super;
    const trialAvailable = !shop.trialUsed && !on;
    const untilKey = shop.superUntil ? new Date(shop.superUntil).toISOString().slice(0, 10) : null;
    const perks = `<div class="super-perks" style="justify-content:center;margin:10px 0 4px;color:var(--text)"><span>${I.heart(18)} Unlimited hearts</span><span>${I.icon('bolt', 18)} No interruptions</span><span>${I.icon('checkCircle', 18)} Every practice mode</span></div>`;
    const fine = `<p class="modal-text" style="font-size:12px;margin-top:12px">£5.00/month after your trial. Cancel anytime in two taps. Demo checkout — no real payment is taken in this build; see docs/DEPLOYMENT.md to connect live billing.</p>`;
    let html;
    if (on) {
      const planLabel = shop.superPlan === 'trial' ? 'Free trial' : shop.superPlan === 'monthly' ? 'Monthly plan' : 'Super';
      const statusLine = shop.autoRenew === false && untilKey
        ? `Auto-renew is off. Super stays active until ${esc(M.fmtDateLong(untilKey))}.`
        : untilKey ? `${esc(planLabel)} active — renews ${esc(M.fmtDateLong(untilKey))} at £5.00/month.` : `${esc(planLabel)} active. Unlimited hearts, always.`;
      html = `<div class="modal-body celebrate">
          <div class="celebrate-art">${M.ravenHtml('celebrate', 140)}</div>
          <div class="celebrate-kicker">MorseLingo Super</div>
          <h2 class="celebrate-title">Super is active!</h2>
          <p class="celebrate-text">${statusLine}</p>
          ${perks}
          ${shop.autoRenew === false ? '' : `<button type="button" class="btn btn-outline" data-action="super-cancel">CANCEL AUTO-RENEW</button>`}
          <button type="button" class="btn btn-green" data-action="close-modal" style="margin-top:10px">KEEP LEARNING</button>
          <button type="button" class="btn-link" data-action="super-end" style="margin-top:12px;color:var(--red-text)">End Super now</button>
        </div>`;
    } else {
      html = `<div class="modal-body celebrate">
          <div class="celebrate-art">${M.ravenHtml('excited', 140)}</div>
          <div class="celebrate-kicker">MorseLingo Super</div>
          <h2 class="celebrate-title">${trialAvailable ? 'Try Super free for 7 days' : 'Go Super — £5/month'}</h2>
          <p class="celebrate-text">Unlimited hearts means no “out of hearts” screens and no waiting to refill. Just tap, listen and learn.</p>
          ${perks}
          <p class="celebrate-text" style="font-weight:800;color:var(--text-strong)">£5.00/month${trialAvailable ? ' after your 7-day free trial' : ''} · cancel anytime</p>
          <button type="button" class="btn btn-green" data-action="super-checkout">${trialAvailable ? 'START FREE TRIAL' : 'SUBSCRIBE — £5/MONTH'}</button>
          <button type="button" class="btn btn-outline" data-action="close-modal" style="margin-top:10px">MAYBE LATER</button>
          ${fine}
        </div>`;
    }
    M.openModal({ html, label: 'MorseLingo Super', className: 'modal-sm' });
  }

  function openSuperCheckout() {
    const trial = !st().shop.trialUsed && !st().shop.super;
    M.Modals._superTrial = trial;
    const html = `<div class="modal-body">
      <div class="celebrate-kicker">MorseLingo Super checkout</div>
      <h2 class="modal-title" style="margin-bottom:4px">${trial ? '7-day free trial' : 'Subscribe'}</h2>
      <p class="modal-text">${trial ? '£0.00 today, then £5.00/month. Cancel anytime before the trial ends and pay nothing.' : '£5.00 today, then £5.00/month. Cancel anytime.'}</p>
      <div style="text-align:left;display:flex;flex-direction:column;gap:10px;margin:14px 0">
        <label style="font-size:12px;font-weight:800;letter-spacing:.6px;color:var(--muted)">NAME ON CARD
          <input class="text-input" id="superName" type="text" autocomplete="cc-name" value="${esc((st().profile && st().profile.name) || '')}" style="margin-top:5px"></label>
        <label style="font-size:12px;font-weight:800;letter-spacing:.6px;color:var(--muted)">CARD NUMBER
          <input class="text-input" id="superCard" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="23" style="margin-top:5px"></label>
        <div style="display:flex;gap:10px">
          <label style="flex:1;font-size:12px;font-weight:800;letter-spacing:.6px;color:var(--muted)">EXPIRY
            <input class="text-input" id="superExpiry" type="text" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" maxlength="9" style="margin-top:5px"></label>
          <label style="flex:1;font-size:12px;font-weight:800;letter-spacing:.6px;color:var(--muted)">CVC
            <input class="text-input" id="superCvc" type="text" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" style="margin-top:5px"></label>
        </div>
      </div>
      <button type="button" class="btn btn-green btn-block" data-action="super-pay">${trial ? 'START FREE TRIAL' : 'PAY £5.00'}</button>
      <button type="button" class="btn btn-outline btn-block" data-action="close-modal" style="margin-top:10px">CANCEL</button>
      <p class="modal-text" style="font-size:12px;margin-top:12px">Test checkout — use any 16-digit number (e.g. 4242 4242 4242 4242). No real card is charged in this build.</p>
    </div>`;
    M.openModal({ html, label: 'Super checkout', className: 'modal-sm' });
  }

  /* ------------------------------------------------------------------ */
  /* modal: earn a heart                                                 */
  /* ------------------------------------------------------------------ */
  function openPracticeHeart() {
    const s = st(), hearts = M.heartsValue();
    const full = hearts >= s.stats.maxHearts;
    const html = `<div class="modal-body celebrate">
      <div class="celebrate-art">${M.ravenHtml('happy', 136)}</div>
      <div class="celebrate-kicker">Free heart</div>
      <h2 class="celebrate-title">${full ? 'Your hearts are full!' : 'Earn a heart for free'}</h2>
      <p class="celebrate-text">${full ? 'You already have all your hearts. Come back after a few wrong answers and earn one right back.' : 'Complete a quick 5-question heart practice session and earn 1 heart back. It only takes a minute, and it’s always free.'}</p>
      ${full ? `<button type="button" class="btn btn-green" data-action="close-modal">GOT IT!</button>`
        : `<button type="button" class="btn btn-green" data-action="practice-start" data-mode="heart">START PRACTICE</button>
           <button type="button" class="btn btn-outline" data-action="close-modal" style="margin-top:10px">NOT NOW</button>`}
    </div>`;
    M.openModal({ html, label: 'Earn a heart', className: 'modal-sm' });
  }

  function confirmLogout() {
    M.confirm({
      title: 'Log out?',
      body: 'You’ll return to the welcome screen and set up a fresh profile. Progress on this device will be cleared.',
      confirmLabel: 'LOG OUT', cancelLabel: 'CANCEL', cancelClass: 'btn-outline', confirmClass: 'btn-red',
      onConfirm: () => { M.logout(); }
    });
  }

  function confirmReset() {
    M.confirm({
      title: 'Reset progress?',
      body: 'This clears your lessons, XP, gems, hearts, streak, quests and achievements. Your profile, outfit and settings stay.',
      confirmLabel: 'RESET', cancelLabel: 'CANCEL', cancelClass: 'btn-outline', confirmClass: 'btn-red',
      onConfirm: () => { M.resetProgress(); }
    });
  }

  /* ------------------------------------------------------------------ */
  /* celebrations                                                        */
  /* ------------------------------------------------------------------ */
  let _celeShowing = false;
  const _celeQueue = [];

  function leagueResultHtml(lr) {
    const promoted = !!lr.promoted, demoted = !!lr.demoted;
    const changeCls = promoted ? ' is-up' : demoted ? ' is-down' : '';
    const changeIcon = promoted ? I.icon('arrowRight', 18) : demoted ? I.icon('chevronDown', 18) : I.icon('check', 18);
    const changeTxt = promoted ? `Promoted to the ${esc(lr.newLeague)} League!` : demoted ? `Demoted to the ${esc(lr.newLeague)} League` : `Staying in the ${esc(lr.newLeague)} League`;
    const suffix = lr.rank === 1 ? 'st' : lr.rank === 2 ? 'nd' : lr.rank === 3 ? 'rd' : 'th';
    const score = lr.top3 ? (lr.firsts ? ' You finished #1 — outstanding!' : ' You finished in the top 3!') : '';
    return `<div class="modal-body celebrate">
      <div class="celebrate-art">${I.leagueBadge(lr.newLeague, 96)}</div>
      <div class="celebrate-kicker">Weekly league results</div>
      <h2 class="celebrate-title">${esc(lr.league)} League</h2>
      <div class="rank-big">#${lr.rank}<small>${suffix}</small></div>
      <p class="celebrate-text">You earned ${lr.xp} XP this week and finished ${ord(lr.rank)} out of 30 operators.${score}</p>
      <span class="league-change${changeCls}">${changeIcon} ${changeTxt}</span>
      <div class="reward-row">
        ${lr.gems > 0 ? `<span class="reward-pill is-gold">${I.gem(18)} +${lr.gems} gems</span>` : ''}
        <span class="reward-pill">${I.icon('bolt', 16)} ${lr.xp} XP</span>
      </div>
      <p class="section-note">A new league week has started — earn XP to climb again!</p>
      <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
    </div>`;
  }

  function celebrateHtml(e) {
    if (e.type === 'league') return leagueResultHtml(e.result);
    if (e.type === 'unit') {
      const u = e.unit || {};
      return `<div class="modal-body celebrate">
        <div class="celebrate-art">${M.ravenHtml('celebrate', 150)}</div>
        <div class="celebrate-kicker">Unit ${e.unitN} complete</div>
        <h2 class="celebrate-title">${esc(u.title || 'Unit')} conquered!</h2>
        <p class="celebrate-text">You finished every lesson and the Unit Review. ${e.unitN < 15 ? 'A brand new unit is now open on your path!' : 'That’s the final unit — incredible work!'}</p>
        <span class="reward-pill is-gold">${I.gem(18)} +${e.gems || 20} gems</span>
        <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
      </div>`;
    }
    if (e.type === 'section') {
      const sec = e.section || {};
      return `<div class="modal-body celebrate">
        <div class="celebrate-avatar-row">${['zara', 'leo', 'mira'].map((id) => A.avatar(id, { size: 72 })).join('')}</div>
        <div class="celebrate-art" style="margin-top:-8px">${M.ravenHtml('celebrate', 150)}</div>
        <div class="celebrate-kicker">Section ${e.sectionN} complete</div>
        <h2 class="celebrate-title">${esc(sec.title || sec.name || 'Section')}!</h2>
        <p class="celebrate-text">You mastered every unit in the ${esc(sec.name || '')} section. ${esc(sec.blurb || '')}</p>
        <span class="reward-pill is-gold">${I.gem(18)} +${e.gems || 50} gems</span>
        <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
      </div>`;
    }
    if (e.type === 'course') {
      return `<div class="modal-body celebrate">
        <div class="celebrate-art">${M.ravenHtml('celebrate', 164)}</div>
        <div class="celebrate-kicker">Course complete</div>
        <h2 class="celebrate-title">You mastered Morse code!</h2>
        <p class="celebrate-text">All 15 units and 63 signals — from E to Z, 0 to 9, punctuation, prosigns and real callsigns. Dot is so proud. 73 and see you on the air!</p>
        <div class="reward-row"><span class="reward-pill is-gold">${I.trophy(18)} Morse Code Champion</span><span class="reward-pill">${I.icon('signal', 16)} 63 signals learned</span></div>
        <button type="button" class="btn btn-green" data-action="celebrate-next">73, DOT!</button>
      </div>`;
    }
    if (e.type === 'goal') {
      return `<div class="modal-body celebrate">
        <div class="celebrate-art">${M.ravenHtml('celebrate', 140)}</div>
        <div class="celebrate-kicker">Daily goal reached</div>
        <h2 class="celebrate-title">Daily goal complete!</h2>
        <p class="celebrate-text">You earned ${e.dailyXp} XP today and hit your goal of ${e.dailyGoal} XP. Come back tomorrow to keep the habit going!</p>
        <span class="reward-pill is-green">${I.icon('checkCircle', 18)} ${e.dailyXp} XP today</span>
        <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
      </div>`;
    }
    if (e.type === 'streak') {
      return `<div class="modal-body celebrate">
        <div class="celebrate-art">${I.flame(96)}</div>
        <div class="celebrate-kicker">${e.firstDay ? 'Streak started' : 'Streak extended'}</div>
        <h2 class="celebrate-title">${e.firstDay ? 'Your streak is lit!' : `${e.streak}-day streak!`}</h2>
        <p class="celebrate-text">${e.firstDay ? 'Day 1 is in the books. Complete a lesson every day to keep the flame burning.' : `You’ve learned ${e.streak} days in a row. Keep the flame alive — one lesson a day is all it takes!`}</p>
        <span class="reward-pill is-gold">${I.flame(18)} ${e.streak} day${e.streak === 1 ? '' : 's'} strong</span>
        <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
      </div>`;
    }
    if (e.type === 'achievement') {
      const def = e.def, tier = e.tier;
      const n = def.tiers[Math.max(0, Math.min(def.tiers.length - 1, tier - 1))];
      return `<div class="modal-body celebrate">
        <div class="celebrate-art">${I.badge(def.icon, def.color, tier, 112)}</div>
        <div class="celebrate-kicker">Achievement unlocked</div>
        <h2 class="celebrate-title">${esc(def.name)}</h2>
        <p class="celebrate-text">${esc(achDesc(def, n))}. A new badge is waiting on your profile!</p>
        <span class="reward-pill is-green">${I.icon('checkCircle', 18)} Level ${tier} badge</span>
        <button type="button" class="btn btn-green" data-action="celebrate-next">CONTINUE</button>
      </div>`;
    }
    return '';
  }

  function flushCele() {
    if (_celeShowing) return;
    const e = _celeQueue.shift();
    if (!e) { renderAll(); return; }
    const html = celebrateHtml(e);
    if (!html) { flushCele(); return; }
    _celeShowing = true;
    const big = e.type === 'unit' || e.type === 'section' || e.type === 'course';
    if (e.type === 'achievement' || e.type === 'league' || big) AU.sfx('levelup');
    else if (e.type === 'streak') AU.sfx('streak');
    else AU.sfx('pop');
    if (e.type !== 'goal') M.confetti(big || e.type === 'league' ? 120 : 70);
    if (!M.modalIsOpen()) {
      M.openModal({ html, label: 'Celebration', className: 'modal-sm celebrate-modal', dismissible: false, onClose: () => { _celeShowing = false; } });
    } else {
      _celeShowing = false;
      _celeQueue.unshift(e);
    }
  }

  function showCelebrations(list) {
    if (!list || !list.length) return;
    _celeQueue.push(...list);
    flushCele();
  }

  function showLeagueResult(result) {
    if (!result) return;
    showCelebrations([{ type: 'league', result }]);
  }

  /* ------------------------------------------------------------------ */
  /* actions                                                             */
  /* ------------------------------------------------------------------ */
  const Actions = M.Actions = M.Actions || {};

  function closeMore() {
    const menu = $('#moreMenu');
    if (!menu) return;
    menu.classList.remove('open');
    const btn = menu.parentElement && menu.parentElement.querySelector('[data-action="more-toggle"]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function syncEditInputs() {
    const e = M.Modals._edit;
    if (!e) return;
    const n = $('#editName'); if (n) e.name = n.value;
    const m = $('#editMotto'); if (m) e.motto = m.value;
  }

  Object.assign(Actions, {
    'nav': (el) => {
      const route = el.dataset.route || 'learn';
      if (M.modalIsOpen()) M.closeModal();
      closeMore();
      if (M.Lesson && M.Lesson.active) { M.Lesson.close(); return; }
      if (M.go) M.go(route); else { M.route = route; renderAll(); }
    },
    'node-click': (el) => toggleNode(el.dataset.node),
    'toggle-theme': () => {
      M.state.settings.dark = !M.state.settings.dark;
      M.applyTheme();
      M.save();
      renderTopbar();
    },
    'mascot-talk': () => {
      const now = Date.now();
      mascotClicks = mascotClicks.filter((t) => now - t < 1200);
      mascotClicks.push(now);
      if (mascotClicks.length >= 3) {
        mascotClicks = [];
        M.confetti(46);
        M.toast('73 — best regards, operator!', { icon: I.icon('heartOutline', 18) });
        if (AU && AU.playPattern) AU.playPattern('-.-'); // K, like the icon
        return;
      }
      mascotTipIdx++;
      const fl = st().flags || (st().flags = {});
      fl.mascotTip = mascotTipIdx;
      if (M.save) M.save();
      if (AU && AU.sfx) AU.sfx('pop');
      renderAll();
      requestAnimationFrame(() => {
        const b = document.querySelector('[data-action="mascot-talk"]');
        if (b && b.focus) b.focus({ preventScroll: true });
      });
    },
    'node-start': (el) => {
      popNode = null;
      M.Lesson.startNode(el.dataset.node);
      if (!M.Lesson.active) renderAll();
    },
    'more-toggle': (el) => {
      const menu = $('#moreMenu');
      if (!menu) return;
      const open = !menu.classList.contains('open');
      menu.classList.toggle('open', open);
      el.setAttribute('aria-expanded', open ? 'true' : 'false');
    },

    /* modals */
    'open-settings': () => { closeMore(); openSettings(); },
    'open-help': () => { closeMore(); openHelp(); },
    'open-streak': () => { openStreak(0); },
    'streak-cal-prev': () => { openStreak((M.Modals._calOffset || 0) - 1); },
    'streak-cal-next': () => { openStreak((M.Modals._calOffset || 0) + 1); },
    'open-gems': () => { openGems(); },
    'open-hearts': () => { openHearts(); },
    'open-super': () => { openSuperModal(); },
    'open-guidebook': (el) => { openGuidebook(el.dataset.unit); },
    'open-achievement': (el) => { openAchievement(el.dataset.id); },
    'open-edit': () => { M.Modals._edit = null; openEditProfile(); },
    'close-modal': () => { M.closeModal(); },

    /* guidebook audio */
    'test-tone': () => { AU.unlock(); AU.playPattern('-.-'); },
    'play-pattern': (el) => {
      const p = el.dataset.pattern;
      if (!p) return;
      AU.unlock();
      AU.playPattern(p);
    },

    /* shop */
    'buy-item': (el) => {
      const kind = el.dataset.kind;
      const s = st();
      if (kind === 'outfit') {
        const res = M.buyOutfit(el.dataset.id);
        if (res.ok) {
          AU.sfx(res.bought ? 'purchase' : 'pop');
          if (res.bought) M.confetti(40);
          M.toast(res.bought ? 'Outfit purchased! Dot is looking sharp.' : 'Outfit equipped!', { icon: I.icon('checkCircle', 18) });
          renderAll();
        } else if (res.reason === 'gems') M.toast(`Not enough gems — you need ${res.need} more.`, { icon: I.gem(18) });
        return;
      }
      const res = M.buyItem(kind);
      if (res.ok) {
        AU.sfx('purchase');
        if (kind === 'refill') M.toast('Hearts refilled!', { icon: I.heart(18) });
        else if (kind === 'freeze') M.toast(`Streak Freeze purchased! You have ${s.stats.streakFreezes} of 2.`, { icon: I.icon('snow', 18) });
        else M.toast('Double XP active for 15 minutes!', { icon: I.icon('bolt', 18) });
        renderAll();
      } else if (res.reason === 'gems') M.toast(`Not enough gems — you need ${res.need} more.`, { icon: I.gem(18) });
      else if (res.reason === 'full') M.toast('Your hearts are already full.', { icon: I.heart(18) });
      else if (res.reason === 'max') M.toast('You can hold at most 2 Streak Freezes.', { icon: I.icon('snow', 18) });
      else M.toast('That item isn’t available right now.', { icon: I.icon('info', 18) });
    },
    'equip-outfit': (el) => {
      if (M.equipOutfit(el.dataset.id)) {
        AU.sfx('pop');
        M.toast('Outfit equipped!', { icon: I.icon('checkCircle', 18) });
        renderAll();
      }
    },

    /* quests */
    'quest-claim': (el) => {
      const q = M.claimQuest(el.dataset.id);
      if (!q) return;
      AU.sfx('purchase');
      M.confetti(40);
      M.toast(`+${q.gems} gems claimed!`, { icon: I.gem(18) });
      renderAll();
    },
    'quest-chest': () => {
      const r = M.claimChest();
      if (!r) return;
      AU.sfx('chest');
      M.confetti(90);
      M.toast(`Daily chest opened: +${r} gems!`, { icon: I.gem(18) });
      renderAll();
    },
    'claim-monthly': () => {
      if (M.claimMonthly()) {
        AU.sfx('purchase'); M.confetti(50);
        M.toast('Monthly Challenge claimed: +50 gems!', { icon: I.gem(18) });
        renderAll();
      }
    },
    'claim-friend': () => {
      if (M.claimFriend()) {
        AU.sfx('purchase'); M.confetti(50);
        M.toast('Friends Quest claimed: +50 gems!', { icon: I.gem(18) });
        renderAll();
      }
    },

    /* practice */
    'practice-start': (el) => {
      const mode = el.dataset.mode || 'practice';
      if (M.modalIsOpen()) M.closeModal();
      AU.unlock();
      M.Lesson.startPractice(mode);
    },
    'practice-heart-modal': () => { openPracticeHeart(); },

    /* hearts */
    'hearts-refill': () => {
      const s = st();
      if (s.shop.super || s.stats.hearts >= s.stats.maxHearts) { M.toast('Your hearts are already full.', { icon: I.heart(18) }); return; }
      if (M.refillHearts()) {
        AU.sfx('purchase');
        if (M.modalIsOpen()) M.closeModal();
        M.toast('Hearts refilled!', { icon: I.heart(18) });
        renderAll();
      } else M.toast(`Not enough gems — refilling costs ${M.HEART_REFILL_COST} gems.`, { icon: I.gem(18) });
    },
    'hearts-practice': () => { openPracticeHeart(); },

    /* out of hearts */
    'ooh-refill': () => {
      const ooh = M.Modals._ooh || {};
      if (!M.refillHearts()) {
        M.toast(`Not enough gems — refilling costs ${M.HEART_REFILL_COST} gems.`, { icon: I.gem(18) });
        return;
      }
      AU.sfx('purchase');
      M.closeModal();
      M.toast('Hearts refilled! Let’s go!', { icon: I.heart(18) });
      renderAll();
      if (typeof ooh.onRefill === 'function') { try { ooh.onRefill(); } catch (e) { console.error(e); } }
    },
    'ooh-practice': () => {
      const ooh = M.Modals._ooh || {};
      M.closeModal();
      if (typeof ooh.onPractice === 'function') { try { ooh.onPractice(); } catch (e) { console.error(e); } }
      else M.Lesson.startPractice('heart');
    },
    'ooh-quit': () => {
      const ooh = M.Modals._ooh || {};
      M.closeModal();
      if (typeof ooh.onQuit === 'function') { try { ooh.onQuit(); } catch (e) { console.error(e); } }
      else renderAll();
    },

    /* super (£5/month, 7-day trial) */
    'super-toggle': () => {
      if (st().shop.super) { M.endSuperNow(); M.closeModal(); renderAll(); }
      else openSuperCheckout();
    },
    'super-checkout': () => { openSuperCheckout(); },
    'super-pay': () => {
      const card = (($('#superCard') || {}).value || '').replace(/\D/g, '');
      const expiry = (($('#superExpiry') || {}).value || '').trim();
      const cvc = (($('#superCvc') || {}).value || '').replace(/\D/g, '');
      if (card.length < 12 || !expiry || cvc.length < 3) {
        M.toast('Enter a valid test card (16 digits, any expiry, any 3-digit CVC).', { icon: I.icon('info', 18) });
        return;
      }
      const trial = !!M.Modals._superTrial;
      M.activateSuper(trial ? 'trial' : 'monthly');
      M.closeModal();
      AU.sfx('levelup');
      M.confetti(80);
      M.toast(trial ? 'Super trial started — 7 days of unlimited hearts!' : 'Welcome to Super — unlimited hearts, £5/month.', { icon: I.heart(18) });
      renderAll();
    },
    'super-cancel': () => {
      const until = M.cancelSuperRenewal();
      const key = until ? new Date(until).toISOString().slice(0, 10) : null;
      M.toast(key ? `Auto-renew off — Super stays active until ${M.fmtDateLong(key)}.` : 'Auto-renew off.', { icon: I.icon('checkCircle', 18) });
      openSuperModal();
    },
    'super-end': () => {
      M.endSuperNow();
      M.closeModal();
      AU.sfx('pop');
      M.toast('Super ended. Hearts are back to normal.', { icon: I.heart(18) });
      renderAll();
    },

    /* edit profile */
    'edit-avatar': (el) => {
      syncEditInputs();
      if (M.Modals._edit) M.Modals._edit.avatar = el.dataset.id;
      openEditProfile();
    },
    'edit-outfit': (el) => {
      syncEditInputs();
      if (M.Modals._edit) M.Modals._edit.outfit = el.dataset.id;
      openEditProfile();
    },
    'edit-save': () => {
      syncEditInputs();
      const e = M.Modals._edit || {};
      const p = st().profile;
      const oldAvatar = p.avatar, oldOutfit = p.outfit;
      p.name = String(e.name || '').trim().slice(0, 24) || 'Operator';
      p.motto = String(e.motto || '').trim().slice(0, 48);
      p.avatar = e.avatar || 'dot';
      p.outfit = e.outfit || 'classic';
      if (!p.handle) p.handle = M.makeHandle(p.name);
      M.save();
      M.closeModal();
      if (oldAvatar !== p.avatar || oldOutfit !== p.outfit) M.confetti(40);
      AU.sfx('pop');
      M.toast('Profile updated!', { icon: I.icon('checkCircle', 18) });
      renderAll();
    },

    /* account */
    'logout': () => { closeMore(); if (M.modalIsOpen()) M.closeModal(); confirmLogout(); },
    'reset-progress': () => { if (M.modalIsOpen()) M.closeModal(); confirmReset(); },

    /* celebrations */
    'celebrate-next': () => {
      M.closeModal();
      setTimeout(() => { flushCele(); }, 140);
    }
  });

  /* ------------------------------------------------------------------ */
  /* exports                                                             */
  /* ------------------------------------------------------------------ */
  M.Views = {
    renderAll, scrollToCurrent, closePop,
    isPopOpen: () => popNode !== null
  };
  M.Modals = {
    openGuidebook, openChest, openSettings, openHelp, openStreak, openGems, openHearts,
    openOutOfHearts, openAchievement, openEditProfile, openSuperModal, openSuperCheckout, openPracticeHeart,
    _calOffset: 0, _ooh: null, _edit: null
  };
  M.showCelebrations = showCelebrations;
  M.showLeagueResult = showLeagueResult;

  M.speedUnlocked = function () {
    const n = C.nextUnitN(M.state.course.completed);
    return n == null || n >= 9;
  };

  M.logout = function () {
    if (M.modalIsOpen && M.modalIsOpen()) M.closeModal();
    popNode = null;
    _celeQueue.length = 0;
    if (M.Lesson && M.Lesson.active) M.Lesson.close();
    M.state = M.freshState(true);
    M.save();
    M.reconcileAll();
    M.applyTheme();
    M.syncAudio(true);
    if (M.Onboarding && M.Onboarding.show) M.Onboarding.show();
  };

  M.resetProgress = function () {
    const prev = M.state;
    const fresh = M.freshState(true);
    fresh.settings = Object.assign({}, fresh.settings, prev.settings);
    fresh.onboarded = true;
    fresh.onboarding = Object.assign({}, prev.onboarding);
    fresh.profile = Object.assign({}, prev.profile);
    fresh.stats.dailyGoal = prev.stats.dailyGoal || 20;
    fresh.meta.joinedAt = (prev.meta && prev.meta.joinedAt) || fresh.meta.joinedAt;
    M.state = fresh;
    M.save();
    M.reconcileAll();
    M.applyTheme();
    M.syncAudio(true);
    popNode = null;
    _celeQueue.length = 0;
    if (!M.modalIsOpen()) {
      if (M.go) M.go('learn', { scroll: true });
      else { M.route = 'learn'; renderAll(); }
    }
    M.toast('Progress reset. A fresh start!', { icon: I.icon('checkCircle', 18) });
  };
})();
