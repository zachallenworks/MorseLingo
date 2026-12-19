/* MorseLingo — bootstrap, routing, global interactions, live timers */
(function () {
  'use strict';
  const M = window.ML, AU = window.MorseAudio, I = window.MorseIcons, A = window.MorseArt;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  const ROUTES = ['learn', 'leaderboard', 'quests', 'shop', 'profile', 'practice'];
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  let wasDouble = null;
  let lastDayKey = null;
  let downOnBackdrop = false;

  /* ------------------------------------------------------------------ */
  /* routing                                                             */
  /* ------------------------------------------------------------------ */
  function parseHash() {
    const raw = String(location.hash || '').replace(/^#\/?/, '').split(/[?/#]/)[0].toLowerCase();
    return ROUTES.indexOf(raw) >= 0 ? raw : 'learn';
  }

  function closeMoreMenu() {
    const menu = $('#moreMenu');
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open');
    const btn = menu.parentElement && menu.parentElement.querySelector('[data-action="more-toggle"]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function performRoute(route, opts) {
    opts = opts || {};
    if (ROUTES.indexOf(route) < 0) route = 'learn';
    const prev = M.route || 'learn';
    const changed = prev !== route;
    M.route = route;
    closeMoreMenu();
    if (M.Views.isPopOpen()) M.Views.closePop();
    const want = '#/' + route;
    if (location.hash !== want) {
      try { location.hash = want; } catch (e) { /* ignore */ }
    }
    M.Views.renderAll();
    if (route === 'learn') {
      if (opts.scroll || changed) M.Views.scrollToCurrent();
    } else if (changed || opts.scroll) {
      window.scrollTo(0, 0);
    }
  }

  /* Page transition: Dot flies in along a random curved path, spreads his
     wings over the whole screen, holds with a gentle hover bob while the
     page swaps underneath, then folds up and flies out on a new random curve. */
  let pageTransitioning = false;
  let pendingRoute = null;
  let pendingOpts = null;

  const TRANSITION_TEXTS = [
    'Fun fact: SOS is not an abbreviation — ...---... was chosen because it is unmistakable in noise.',
    'Fun fact: A dash lasts three times as long as a dot.',
    'Fun fact: Numbers in Morse code are always five symbols long.',
    'Fun fact: The letter E is a single dot — the shortest signal in Morse.',
    'Fun fact: “73” means best regards, and hams have used it for over a century.',
    'Fun fact: The first Morse line ran 37 miles between Washington, DC and Baltimore in 1844.',
    'Fun fact: CW stands for continuous wave — the original radio-telegraphy signal.',
    'Fun fact: Expert operators can copy 40+ words a minute entirely by ear.',
    'Fun fact: Morse code became the international standard in 1865 — before the telephone.',
    'Fun fact: The prosign AR (.-.-.) means “end of message”, sent as one run-together character.',
    'Joke: Why did the raven study Morse code? To improve his caw-ligraphy.',
    'Joke: What did the dot say to the dash? “Stop dragging this out.”',
    'Joke: Why are ravens great operators? They never wing it — they practice.',
    'Joke: How does a raven sign off? “73 — and nest wishes!”',
    'Joke: Why did Dot bring a ladder to the antenna? For better reception, of course.',
    'Joke: What is a raven’s favourite line? “You must be 599 — perfect signal.”',
    'Joke: Why did the raven fail music class? He only knew beeps.',
    'Joke: What do you call a raven who copies perfectly? A QSL — quite superb listener.',
    'Joke: Why did Dot love the straight key? It really presses his buttons.',
    'Joke: How do ravens say “copy that”? “Caw — QSL!”'
  ];
  let lastTransitionText = -1;
  function pickTransitionText() {
    let i;
    do { i = Math.floor(Math.random() * TRANSITION_TEXTS.length); } while (i === lastTransitionText);
    lastTransitionText = i;
    return TRANSITION_TEXTS[i];
  }

  /* Per-destination transition scenes (SVG backdrops behind the bird). */
  function sceneSVGFor(variant) {
    if (variant === 'shop') {
      const jars = [[150,252],[300,238],[455,256],[620,244],[985,250],[1140,240],[1295,254],[1445,242]]
        .map(([x, y], i) => `<rect x="${x}" y="${y}" width="54" height="48" rx="10" fill="${['#9c4a6b', '#c2a15a', '#64788a', '#a9708a'][i % 4]}"/>`).join('');
      const jars2 = [[210,452],[380,440],[700,458],[880,446],[1060,454],[1300,444],[1450,456]]
        .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="27" fill="${['#64788a', '#c2a15a', '#9c4a6b'][i % 3]}"/>`).join('');
      return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="1600" height="900" fill="#33262f"/>
        <rect x="0" y="716" width="1600" height="184" fill="#241c22"/>
        <rect x="640" y="54" width="320" height="66" rx="16" fill="#2e2430" stroke="#c2a15a" stroke-width="5"/>
        <text x="800" y="98" text-anchor="middle" font-size="36" font-weight="800" fill="#f2d492" font-family="inherit">DOT'S SHOP</text>
        <path d="M300 0v70M800 0v54M1300 0v70" stroke="#57493a" stroke-width="6"/>
        <circle cx="300" cy="92" r="24" fill="#f2d492"/><circle cx="800" cy="76" r="20" fill="#f2d492"/><circle cx="1300" cy="92" r="24" fill="#f2d492"/>
        <rect x="70" y="298" width="1460" height="18" rx="8" fill="#7a563e"/>
        <rect x="70" y="498" width="1460" height="18" rx="8" fill="#7a563e"/>
        <rect x="70" y="688" width="1460" height="18" rx="8" fill="#6a4a34"/>
        ${jars}${jars2}
        <rect x="120" y="640" width="90" height="48" rx="8" fill="#8a4763"/><rect x="1390" y="640" width="90" height="48" rx="8" fill="#52657a"/>
      </svg>`;
    }
    if (variant === 'quests') {
      const qs = [[170, 240, 300], [620, 150, 190], [1180, 220, 340], [1420, 520, 210], [300, 640, 230], [980, 720, 170]]
        .map(([x, y, s]) => `<text x="${x}" y="${y}" font-size="${s}" font-weight="800" fill="#ffffff" opacity="0.07" font-family="inherit">?</text>`).join('');
      let dots = '';
      for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) dots += `<circle cx="${120 + c * 170}" cy="${140 + r * 160}" r="7" fill="#ffffff" opacity="0.10"/>`;
      return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="1600" height="900" fill="#12211f"/>
        ${dots}${qs}
        <circle cx="1310" cy="630" r="92" fill="#ffffff" fill-opacity="0.06" stroke="#c2a15a" stroke-width="16"/>
        <path d="M1372 692 L1470 790" stroke="#c2a15a" stroke-width="28" stroke-linecap="round"/>
      </svg>`;
    }
    if (variant === 'leaderboard') {
      return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="1600" height="900" fill="#1d1830"/>
        <circle cx="240" cy="150" r="34" fill="#f2d492" opacity="0.85"/><circle cx="1360" cy="120" r="26" fill="#f2d492" opacity="0.7"/>
        <path d="M420 180l14 28 31 4-23 21 6 30-28-15-27 15 5-30-22-21 31-4Z" fill="#e9c46a"/>
        <path d="M1180 250l11 22 24 3-18 16 5 24-22-12-21 12 4-24-17-16 24-3Z" fill="#e9c46a" opacity="0.85"/>
        <polyline points="170,720 470,540 750,585 1070,320 1350,205" fill="none" stroke="#9db1dd" stroke-width="10" stroke-dasharray="26 18" stroke-linecap="round"/>
        <polygon points="1350,205 1300,200 1332,248" fill="#9db1dd"/>
        <rect x="700" y="540" width="200" height="260" fill="#c2a15a"/>
        <rect x="500" y="630" width="200" height="170" fill="#b9c2c9"/>
        <rect x="900" y="690" width="200" height="110" fill="#b07a5e"/>
        <rect x="0" y="800" width="1600" height="100" fill="#141020"/>
      </svg>`;
    }
    return '';
  }

  /* Accessories drawn into the rasterised spread artwork (same 1600x900 space,
     so they stay registered on the bird's face/body at any scale). */
  function accessorySVG(variant) {
    if (variant === 'quests') {
      return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
        <path d="M698 240c12-52 54-78 102-78s90 26 102 78Z" fill="#6e4a38"/>
        <ellipse cx="800" cy="242" rx="128" ry="16" fill="#5a3d2c"/><circle cx="800" cy="164" r="9" fill="#57493a"/>
        <circle cx="750" cy="332" r="37" fill="none" stroke="#c2a15a" stroke-width="11"/>
        <circle cx="850" cy="332" r="37" fill="none" stroke="#c2a15a" stroke-width="11"/>
        <path d="M787 332h26M713 326L636 304M887 326l77-22" stroke="#c2a15a" stroke-width="11" stroke-linecap="round" fill="none"/>
      </svg>`;
    }
    if (variant === 'leaderboard') {
      let leaves = '';
      for (let i = 0; i <= 10; i++) {
        const a = (-205 + i * 13) * Math.PI / 180;
        const lx = 800 + Math.cos(a) * 252, ly = 470 + Math.sin(a) * 272;
        leaves += `<ellipse cx="${lx.toFixed(0)}" cy="${ly.toFixed(0)}" rx="17" ry="8" fill="#b9872f" transform="rotate(${(-205 + i * 13 + 90).toFixed(0)} ${lx.toFixed(0)} ${ly.toFixed(0)})"/>`;
        const a2 = (180 - (-205 + i * 13)) * Math.PI / 180;
        const rx = 800 + Math.cos(a2) * 252, ry = 470 + Math.sin(a2) * 272;
        leaves += `<ellipse cx="${rx.toFixed(0)}" cy="${ry.toFixed(0)}" rx="17" ry="8" fill="#b9872f" transform="rotate(${(-180 + (-205 + i * 13) + 90).toFixed(0)} ${rx.toFixed(0)} ${ry.toFixed(0)})"/>`;
      }
      return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
        ${leaves}
        <path d="M776 524l24 44 24-44-10 62h-28Z" fill="#9c4a6b"/>
        <circle cx="800" cy="588" r="37" fill="#d9a441" stroke="#b9872f" stroke-width="7"/>
        <path d="M800 564l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2Z" fill="#7a5a1e"/>
      </svg>`;
    }
    return '';
  }

  /* Rasterise the spread-wing SVG once per variant into a canvas bitmap.
     Animating a bitmap transform is composited and smooth; animating a
     fullscreen inline SVG forces a vector re-raster every frame (jank). */
  const spreadCanvasCache = {};
  async function ensureSpreadCanvas(bird, variant) {
    if (spreadCanvasCache[variant]) {
      const c = await spreadCanvasCache[variant];
      bird.innerHTML = '';
      if (c) bird.appendChild(c);
      else bird.innerHTML = A.ravenSpread();
      bird.dataset.builtVariant = variant;
      return c;
    }
    spreadCanvasCache[variant] = (async () => {
      try {
        const tmp = document.createElement('div');
        tmp.innerHTML = A.ravenSpread();
        const svg = tmp.querySelector('svg');
        svg.setAttribute('width', '1600');
        svg.setAttribute('height', '900');
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const str = new XMLSerializer().serializeToString(svg);
        const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml;charset=utf-8' }));
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        const c = document.createElement('canvas');
        c.width = 1600; c.height = 900;
        c.className = 'page-transition-canvas';
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 1600, 900);
        URL.revokeObjectURL(url);
        const acc = accessorySVG(variant);
        if (acc) {
          const aurl = URL.createObjectURL(new Blob([acc], { type: 'image/svg+xml;charset=utf-8' }));
          const aimg = new Image();
          await new Promise((res, rej) => { aimg.onload = res; aimg.onerror = rej; aimg.src = aurl; });
          ctx.drawImage(aimg, 0, 0, 1600, 900);
          URL.revokeObjectURL(aurl);
        }
        bird.innerHTML = '';
        bird.appendChild(c);
        bird.dataset.builtVariant = variant;
        return c;
      } catch (e) {
        bird.innerHTML = A.ravenSpread();
        bird.dataset.builtVariant = variant;
        return null;
      }
    })();
    return spreadCanvasCache[variant];
  }

  async function runPageTransition(targetRoute, opts) {
    const rootEl = $('#pageTransition');
    const bird = rootEl ? rootEl.querySelector('.page-transition-raven') : null;
    if (!rootEl || !bird || !A || !A.ravenSpread) { performRoute(targetRoute, opts); return; }
    const variant = targetRoute === 'shop' ? 'shop' : targetRoute === 'quests' ? 'quests' : targetRoute === 'leaderboard' ? 'leaderboard' : 'generic';
    const sceneEl = rootEl.querySelector('.page-transition-scene');
    if (sceneEl) { const sh = sceneSVGFor(variant); sceneEl.innerHTML = sh; sceneEl.style.display = sh ? '' : 'none'; }
    if (bird.dataset.builtVariant !== variant) { await ensureSpreadCanvas(bird, variant); }
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const wingL = bird.querySelector('.spread-wing-l');
    const wingR = bird.querySelector('.spread-wing-r');
    const W = window.innerWidth || 1024;
    const H = window.innerHeight || 768;
    const corners = [
      [-0.42 * W, -0.34 * H], [0.42 * W, -0.34 * H],
      [-0.42 * W, 0.30 * H], [0.42 * W, 0.30 * H],
      [0, -0.44 * H], [-0.48 * W, 0]
    ];
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const rand = (n) => (Math.random() * 2 - 1) * n;
    const smooth = (u) => u * u * (3 - 2 * u);
    const bez = (a, c, b, u) => {
      const v = 1 - u;
      return [v * v * a[0] + 2 * v * u * c[0] + u * u * b[0], v * v * a[1] + 2 * v * u * c[1] + u * u * b[1]];
    };

    const start = pick(corners);
    const cIn = [start[0] / 2 + rand(0.18 * W), start[1] / 2 + rand(0.14 * H)];
    // Exit handoff point: a random left/right edge spot, where the spread
    // raven shrinks away and becomes the ambient flyby raven.
    const exitSide0 = Math.random() < 0.5 ? -1 : 1;
    let exitSide = exitSide0;
    const exitPt = [exitSide * 0.46 * W, rand(0.15 * H)];
    const cOut = [exitPt[0] / 2 + rand(0.18 * W), exitPt[1] / 2 + rand(0.14 * H)];
    const shopY = rand(0.12 * H);
    const shopStart = [-0.48 * W, shopY];
    const shopEnd = [0.48 * W, shopY + rand(0.08 * H)];
    const cShop = [0, shopY + rand(0.18 * H)];
    if (variant === 'shop') { exitSide = 1; exitPt[0] = shopEnd[0]; exitPt[1] = shopEnd[1]; }
    const rot0 = rand(10);
    const rot1 = rand(14);
    const DUR = 2400;
    const T_IN = 0.30;
    const T_HOLD = 0.72;
    const N = 64;
    const frames = [], wingLFrames = [], wingRFrames = [], bgFrames = [], capFrames = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      let x, y, s, r, wl, op;
      if (variant === 'shop') {
        const u = smooth(t);
        const p = bez(shopStart, cShop, shopEnd, u);
        x = p[0]; y = p[1] + Math.pow(Math.sin(u * Math.PI), 2) * 10;
        s = 0.28 + 0.3 * Math.sin(u * Math.PI);
        r = -6 * Math.sin(u * Math.PI);
        wl = 0;
        op = smooth(Math.min(1, t / 0.12)) * (t > 0.88 ? 1 - smooth((t - 0.88) / 0.12) : 1);
      } else if (t < T_IN) {
        const u = t / T_IN;
        const p = bez(start, cIn, [0, 0], smooth(u));
        x = p[0]; y = p[1] + Math.pow(Math.sin(u * Math.PI), 2) * 12;
        s = 0.13 + (1.5 - 0.13) * Math.pow(smooth(u), 1.15);
        r = rot0 * (1 - smooth(u));
        wl = 46 + (-14 - 46) * smooth(u);
        op = Math.min(1, t / 0.20);
      } else if (t < T_HOLD) {
        const u = (t - T_IN) / (T_HOLD - T_IN);
        const bobUp = (1 - Math.cos(u * Math.PI * 2)) / 2; // zero velocity at both ends
        x = 0;
        y = -10 * bobUp;
        s = 1.5 + 0.03 * bobUp;
        r = 1.5 * bobUp - 0.75;
        wl = (-14 + 9 * smooth(Math.min(1, u * 3))) + Math.sin(u * Math.PI * 2) * Math.sin(u * Math.PI) * 2.5;
        op = 1;
      } else {
        const u = (t - T_HOLD) / (1 - T_HOLD);
        const p = bez([0, 0], cOut, exitPt, smooth(u));
        x = p[0]; y = p[1] + Math.pow(Math.sin(u * Math.PI), 2) * 10;
        s = 1.5 + (0.16 - 1.5) * smooth(u);
        r = rot1 * smooth(u);
        wl = -5 + 51 * smooth(u);
        op = t > 0.86 ? 1 - smooth((t - 0.86) / 0.14) : 1;
      }
      frames.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${r.toFixed(2)}deg)`, offset: t });
      wingLFrames.push({ transform: `rotate(${wl.toFixed(2)}deg)`, offset: t });
      wingRFrames.push({ transform: `rotate(${(-wl).toFixed(2)}deg)`, offset: t });
      bgFrames.push({ opacity: op.toFixed(3), offset: t });
      const capOp = t < T_IN ? 0 : (t < 0.38 ? smooth((t - T_IN) / 0.08) : (t > 0.86 ? 1 - smooth((t - 0.86) / 0.14) : 1));
      capFrames.push({ opacity: capOp.toFixed(3), offset: t });
    }

    // Play the whole flight as ONE continuous timeline (enter + hold +
    // exit sampled into 49 keyframes). No chained animations, no restarts.
    rootEl.classList.remove('hidden');
    const opt = { duration: DUR, easing: 'linear', fill: 'forwards' };
    const birdAnim = bird.animate(frames, opt);
    const anims = [rootEl.animate(bgFrames, opt), birdAnim];
    const caption = rootEl.querySelector('.page-transition-caption');
    if (caption) {
      caption.textContent = pickTransitionText();
      anims.push(caption.animate(capFrames, opt));
    }
    if (wingL) anims.push(wingL.animate(wingLFrames, opt));
    if (wingR) anims.push(wingR.animate(wingRFrames, opt));

    // Swap the page underneath at the moment the screen becomes covered.
    let swapped = false;
    const swapTimer = setTimeout(() => { swapped = true; performRoute(targetRoute, opts); }, variant === 'shop' ? DUR * 0.5 : DUR * T_IN + 30);
    // Handoff at t=0.90: the spread bird has shrunk to flyby size near the
    // exit edge, so launch the ambient flyby raven from that exact spot
    // (crossfading under the still-fading overlay) — no gap, no teleport.
    let handedOff = false;
    const handTimer = setTimeout(() => {
      handedOff = true;
      const uH = (0.90 - T_HOLD) / (1 - T_HOLD);
      const mid = variant === 'shop' ? bez(shopStart, cShop, shopEnd, smooth(0.90)) : bez([0, 0], cOut, exitPt, smooth(uH));
      const topVh = Math.max(6, Math.min(75, ((H / 2 + mid[1]) / H) * 100));
      launchFly({ dirL: exitSide < 0, topVh: topVh, dur: 7, startTx: (W / 2 + mid[0]) - 72, fadeIn: true });
    }, DUR * 0.90);
    try { await birdAnim.finished; } catch (e) { /* cancelled */ }
    clearTimeout(swapTimer);
    clearTimeout(handTimer);
    if (!swapped) performRoute(targetRoute, opts);
    if (!handedOff) {
      const topVh = Math.max(6, Math.min(75, ((H / 2 + exitPt[1]) / H) * 100));
      launchFly({ dirL: exitSide < 0, topVh: topVh, dur: 7, startTx: (W / 2 + exitPt[0]) - 72, fadeIn: true });
    }
    rootEl.classList.add('hidden');
    [rootEl, bird, wingL, wingR, caption].forEach((el) => {
      if (el && el.getAnimations) el.getAnimations().forEach((a) => a.cancel());
    });
  }

  function navigate(route, opts) {
    opts = opts || {};
    if (ROUTES.indexOf(route) < 0) route = 'learn';
    const prev = M.route || 'learn';
    const reduced = M.state.settings && M.state.settings.reduceMotion;
    if (pageTransitioning) { pendingRoute = route; pendingOpts = opts; return; }
    if (reduced || !M.state.onboarded || route === prev) { performRoute(route, opts); return; }
    pageTransitioning = true;
    runPageTransition(route, opts).then(() => {
      pageTransitioning = false;
      if (pendingRoute && pendingRoute !== route) {
        const r = pendingRoute, o = pendingOpts;
        pendingRoute = null; pendingOpts = null;
        performRoute(r, o);
      }
    }).catch(() => { pageTransitioning = false; });
  }
  M.go = navigate;

  function findRouteFromHash() {
    const r = parseHash();
    if (r !== (M.route || 'learn')) navigate(r, { fromHash: true });
  }

  /* ------------------------------------------------------------------ */
  /* enter app after onboarding / on load                                */
  /* ------------------------------------------------------------------ */
  M.enterApp = function () {
    if (M.Onboarding && M.Onboarding.hide) M.Onboarding.hide();
    document.body.classList.remove('onboarding-open');
    if (!M.modalIsOpen() && !M.lessonOpen) document.body.classList.remove('modal-open');
    closeMoreMenu();
    if (M.Views.isPopOpen()) M.Views.closePop();
    M.route = parseHash();
    const want = '#/' + M.route;
    if (location.hash !== want) {
      try { history.replaceState(null, '', want); } catch (e) { try { location.hash = want; } catch (e2) { /* ignore */ } }
    }
    M.Views.renderAll();
    if (M.route === 'learn') M.Views.scrollToCurrent(); else window.scrollTo(0, 0);
    lastDayKey = M.todayKey();
    wasDouble = M.doubleXpActive();
    const lr = M.takePendingLeagueResult ? M.takePendingLeagueResult() : null;
    if (lr) {
      setTimeout(() => {
        try { M.showLeagueResult(lr); } catch (err) { console.error(err); }
      }, 420);
    }
    tick();
  };

  /* ------------------------------------------------------------------ */
  /* click delegation                                                    */
  /* ------------------------------------------------------------------ */
  document.addEventListener('pointerdown', (e) => {
    const t = e.target && e.target.nodeType === 1 ? e.target : null;
    downOnBackdrop = !!(t && t.hasAttribute && t.hasAttribute('data-modal-backdrop'));
  }, true);

  document.addEventListener('click', (e) => {
    const raw = e.target;
    const t = raw && raw.nodeType === 1 ? raw : (raw && raw.parentElement ? raw.parentElement : null);
    if (!t || !t.closest) return;
    const startedOnBackdrop = downOnBackdrop;
    downOnBackdrop = false;

    // 1) application actions ([data-action])
    const a = t.closest('[data-action]');
    if (a) {
      if (a.disabled) return;
      const act = a.dataset.action;
      const fn = M.Actions && M.Actions[act];
      if (fn) {
        if (a.tagName === 'A' && a.getAttribute('href')) e.preventDefault();
        try {
          fn(a, e);
        } catch (err) {
          console.error('[MorseLingo] action "' + act + '" failed:', err);
        }
        return;
      }
    }

    // 2) confirm / cancel buttons inside confirm dialogs
    const ma = t.closest('[data-modal-action]');
    if (ma) {
      if (ma.disabled) return;
      e.preventDefault();
      M.handleModalAction(ma.dataset.modalAction);
      return;
    }

    // 3) modal close button
    const mx = t.closest('[data-modal-x]');
    if (mx) {
      e.preventDefault();
      M.closeModal();
      return;
    }

    // 4) click on the modal backdrop itself (must have started there too)
    if (startedOnBackdrop && t.hasAttribute('data-modal-backdrop')) {
      M.closeModal(true);
      return;
    }

    // 5) outside clicks close the More menu and any open node popover
    if (!t.closest('#moreMenu') && !t.closest('[data-action="more-toggle"]')) closeMoreMenu();
    if (M.Views.isPopOpen() && !t.closest('.node-wrap')) M.Views.closePop();
  });

  /* ------------------------------------------------------------------ */
  /* keyboard: Esc, focus trap                                           */
  /* ------------------------------------------------------------------ */
  function trapFocus(container, e) {
    if (!container) return;
    const items = Array.from(container.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
    if (!items.length) {
      e.preventDefault();
      if (container.focus) { try { container.focus({ preventScroll: true }); } catch (err) { /* ignore */ } }
      return;
    }
    const first = items[0], last = items[items.length - 1];
    const active = document.activeElement;
    if (active === container || !container.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
      return;
    }
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (M.modalIsOpen && M.modalIsOpen()) { e.preventDefault(); M.closeModal(true); return; }
      if (M.onboardingOpen) return;
      if (M.Views && M.Views.isPopOpen && M.Views.isPopOpen()) { M.Views.closePop(); return; }
      closeMoreMenu();
      return;
    }
    if (e.key === 'Tab') {
      if (M.modalIsOpen && M.modalIsOpen()) trapFocus($('#modalRoot .modal-card'), e);
      else if (M.onboardingOpen) trapFocus($('#onboarding'), e);
    }
  });

  /* ------------------------------------------------------------------ */
  /* settings controls + edit-profile fields                             */
  /* ------------------------------------------------------------------ */
  function setSettingLabel(key) {
    const se = M.state.settings;
    const lab = document.querySelector('[data-setting-val="' + key + '"]');
    if (!lab) return;
    if (key === 'toneHz') lab.textContent = se.toneHz + ' Hz';
    else if (key === 'charWpm') lab.textContent = se.charWpm + ' WPM';
    else if (key === 'effWpm') lab.textContent = se.effWpm + ' WPM';
  }

  function applyRangeSetting(el) {
    const key = el.dataset.setting, se = M.state.settings;
    const v = Number(el.value);
    if (!isFinite(v)) return;
    if (key === 'toneHz') {
      se.toneHz = Math.max(400, Math.min(900, Math.round(v / 10) * 10));
    } else if (key === 'charWpm') {
      se.charWpm = Math.max(5, Math.min(25, Math.round(v)));
      if (se.effWpm > se.charWpm) se.effWpm = se.charWpm;
    } else if (key === 'effWpm') {
      se.effWpm = Math.max(3, Math.min(se.charWpm, Math.round(v)));
      if (v > se.charWpm) el.value = String(se.charWpm);
    } else {
      return;
    }
    setSettingLabel(key);
    if (key === 'charWpm') {
      const effEl = $('#modalRoot [data-setting="effWpm"]');
      if (effEl) { effEl.max = String(se.charWpm); effEl.value = String(se.effWpm); }
      setSettingLabel('effWpm');
    }
    M.syncAudio();
  }

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (!t || !t.getAttribute) return;
    const ef = t.getAttribute('data-edit-field');
    if (ef && M.Modals && M.Modals._edit) { M.Modals._edit[ef] = t.value; return; }
    if (t.dataset && t.dataset.setting && t.type === 'range') applyRangeSetting(t);
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t || !t.dataset || !t.dataset.setting) return;
    const key = t.dataset.setting, se = M.state.settings, s = M.state;
    if (t.type === 'range') { applyRangeSetting(t); M.save(); return; }
    if (t.type === 'checkbox') {
      const val = !!t.checked;
      if (Object.prototype.hasOwnProperty.call(se, key)) se[key] = val;
      if (key === 'dark' || key === 'reduceMotion') M.applyTheme();
      if (key === 'sfx') { M.syncAudio(true); if (val) AU.sfx('pop'); }
      else M.syncAudio(true);
      M.save();
      return;
    }
    if (t.tagName === 'SELECT') {
      if (key === 'reminderTime') { se.reminderTime = t.value || '19:00'; M.save(); }
      else if (key === 'dailyGoal') { s.stats.dailyGoal = Number(t.value) || 20; M.save(); }
    }
  });

  /* ------------------------------------------------------------------ */
  /* live timers: hearts, double XP, league countdown, reminders         */
  /* ------------------------------------------------------------------ */
  function refreshTopbarHearts() {
    const s = M.state;
    const btn = $('#topbar .stat-hearts');
    if (!btn) return;
    const superOn = !!s.shop.super;
    const hearts = superOn ? Infinity : M.heartsValue();
    const txt = superOn ? '∞' : String(hearts);
    const span = btn.querySelector('span');
    if (span && span.textContent !== txt) span.textContent = txt;
    const empty = !superOn && hearts <= 0;
    if (btn.classList.contains('is-empty') !== empty) btn.classList.toggle('is-empty', empty);
    const aria = 'Hearts: ' + txt;
    if (btn.getAttribute('aria-label') !== aria) btn.setAttribute('aria-label', aria);
  }

  function liveHeartTimerText() {
    const s = M.state;
    if (s.shop.super) return 'Unlimited hearts with Super';
    if (M.heartsValue() >= s.stats.maxHearts) return 'Hearts are full!';
    return 'Next heart in ' + M.fmtCountdown(M.nextHeartMs());
  }

  function maybeReminder() {
    const s = M.state;
    if (!s || !s.onboarded || M.onboardingOpen) return;
    if (M.modalIsOpen && M.modalIsOpen()) return;
    if (M.Lesson && M.Lesson.active) return;
    const se = s.settings;
    if (!se.reminders) return;
    const now = new Date();
    const hm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    if (hm < (se.reminderTime || '19:00')) return;
    const tk = M.todayKey();
    if (s.flags.reminderShownDay === tk) return;
    s.flags.reminderShownDay = tk;
    M.saveSoon();
    M.toast('Daily reminder: time for a quick Morse practice. Keep your streak alive!', { icon: I.icon('bell', 18), duration: 5200 });
  }

  function tick() {
    const s = M.state;
    if (!s || M.onboardingOpen) return;

    // day rollover while the app stays open
    const tk = M.todayKey();
    if (!lastDayKey) lastDayKey = tk;
    else if (lastDayKey !== tk) {
      lastDayKey = tk;
      try { M.reconcileAll(); M.Views.renderAll(); } catch (err) { console.error(err); }
    }

    // hearts regeneration
    const before = s.stats.hearts;
    M.regenHearts(false);
    if (s.stats.hearts !== before) M.saveSoon();
    refreshTopbarHearts();

    // live labels (heart timer modal, double XP chip, league countdown)
    $$('[data-live]').forEach((el) => {
      const kind = el.getAttribute('data-live');
      let txt = null;
      if (kind === 'heart-timer') txt = liveHeartTimerText();
      else if (kind === 'double') txt = M.doubleXpLabel();
      else if (kind === 'league-timer') txt = M.fmtCountdown(M.nextWeekMs() - Date.now());
      if (txt !== null && el.textContent !== txt) el.textContent = txt;
    });

    // double XP expiry
    const dbl = M.doubleXpActive();
    if (wasDouble === null) wasDouble = dbl;
    else if (dbl !== wasDouble) {
      const expired = wasDouble && !dbl;
      wasDouble = dbl;
      if (expired) {
        M.Views.renderAll();
        M.toast('Double XP has ended. Nice work!', { icon: I.icon('bolt', 18) });
      }
    }

    maybeReminder();

    // Super subscription expiry
    if (M.checkSuperExpiry && M.checkSuperExpiry()) {
      M.Views.renderAll();
      M.toast('Your Super subscription has ended — hearts are back to normal.', { icon: I.heart(18) });
    }

    flyTick();
  }

  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });

  /* ------------------------------------------------------------------ */
  /* flying Dot — periodic flybys; tap Dot to talk                       */
  /* ------------------------------------------------------------------ */
  const FLY_LINES = [
    '73! Nice to see you out there.',
    'Heard that dash from three units away.',
    'Tap a node and I will ride along.',
    'Three dots, three dashes — hello, operator!',
    'Practising your ear today? Same.',
    'Slow is smooth, smooth is fast. 73!'
  ];
  let flyState = null;
  let nextFlyAt = 0;

  function flyRootEl() {
    const el = $('#flyRaven');
    if (!el || !A || !A.ravenFly) return null;
    if (!el.dataset.built) {
      el.dataset.built = '1';
      el.innerHTML = `<button type="button" class="fly-raven-btn" aria-label="Dot is flying by. Tap to talk to Dot."><span class="fly-raven-bird">${A.ravenFly({ size: 132 })}</span><span class="fly-raven-bubble hidden" role="status"></span></button>`;
      const btn = el.querySelector('.fly-raven-btn');
      if (btn) btn.addEventListener('click', onFlyTap);
    }
    return el;
  }
  function flyBlocked() {
    const s = M.state;
    return !s || !s.onboarded || M.onboardingOpen || (s.settings && s.settings.reduceMotion) || document.hidden
      || (M.Lesson && M.Lesson.active) || (M.modalIsOpen && M.modalIsOpen());
  }
  function endFly() {
    const el = $('#flyRaven');
    if (el) { el.classList.add('hidden'); el.style.transition = 'none'; el.style.opacity = ''; }
    if (flyState) flyState.flying = false;
    nextFlyAt = Date.now() + 18000 + Math.random() * 22000;
  }
  function onFlyTap() {
    if (!flyState || !flyState.flying) return;
    const el = flyState.el;
    el.style.transition = 'none';
    el.style.transform = getComputedStyle(el).transform;
    clearTimeout(flyState.endTimer);
    const bubble = el.querySelector('.fly-raven-bubble');
    if (bubble) {
      bubble.textContent = FLY_LINES[Math.floor(Math.random() * FLY_LINES.length)];
      bubble.classList.remove('hidden');
    }
    if (AU && AU.sfx) AU.sfx('pop');
    if (AU && AU.playPattern) AU.playPattern('-.-');
    setTimeout(() => {
      if (bubble) bubble.classList.add('hidden');
      el.style.transition = 'transform 2.4s ease-in';
      el.style.transform = `translateX(${flyState.dirL ? (window.innerWidth + 80) : -220}px)`;
      flyState.endTimer = setTimeout(endFly, 2500);
    }, 3400);
  }
  function launchFly(preset) {
    const el = flyRootEl();
    if (!el) return;
    preset = preset || {};
    const dirL = preset.dirL != null ? preset.dirL : Math.random() < 0.5; // true: flies left -> right
    el.classList.toggle('is-left', !dirL);
    el.classList.remove('hidden');
    el.style.top = (preset.topVh != null ? preset.topVh : 10 + Math.random() * 22) + 'vh';
    const W = window.innerWidth || 1024;
    const startX = preset.startTx != null ? preset.startTx : (dirL ? -190 : W + 60);
    const endX = dirL ? W + 60 : -190;
    const dur = preset.dur || 10 + Math.random() * 3;
    el.style.transition = 'none';
    if (preset.fadeIn) el.style.opacity = '0';
    el.style.transform = `translateX(${startX}px)`;
    void el.offsetWidth;
    el.style.transition = preset.fadeIn ? `transform ${dur}s linear, opacity 0.35s ease` : `transform ${dur}s linear`;
    el.style.transform = `translateX(${endX}px)`;
    if (preset.fadeIn) requestAnimationFrame(() => { el.style.opacity = '1'; });
    flyState = { el, dirL, flying: true, endTimer: setTimeout(endFly, dur * 1000 + 250) };
  }
  function flyTick() {
    if (flyBlocked()) return;
    if (!nextFlyAt) nextFlyAt = Date.now() + 7000;
    if (Date.now() >= nextFlyAt && !(flyState && flyState.flying)) launchFly();
  }

  /* ------------------------------------------------------------------ */
  /* boot                                                                */
  /* ------------------------------------------------------------------ */
  function boot() {
    M.load();
    M.applyTheme();
    lastDayKey = M.todayKey();
    wasDouble = M.doubleXpActive();
    if (!M.state.onboarded) {
      if (M.Onboarding && M.Onboarding.show) M.Onboarding.show();
    } else {
      M.enterApp();
    }
    window.addEventListener('hashchange', findRouteFromHash);
    setInterval(tick, 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
