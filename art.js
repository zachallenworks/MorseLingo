/* MorseLingo — Dot the raven & modest character illustrations
   Dot (redesigned): a sleek adult raven — tapered blue-black body, heavy
   hooked charcoal beak with nasal tufts, shaggy throat hackles, layered
   chest feathers, long wedge tail and a perch branch. No belly patch.
   Friends are faceless abstract figures with modest dress (hijab + plain
   long-sleeved tops for women, no jewellery), in keeping with Islamic
   guidelines on imagery. */
(function () {
  'use strict';
  let uidCounter = 0;

  const NAMES = { dot: 'Dot', zara: 'Maryam', leo: 'Yusuf', mira: 'Khadijah', finn: 'Bilal', barnaby: 'Omar' };
  const PEOPLE = {
    zara:    { skin: '#8d5a3b', shade: '#744a2f', hijab: '#8a5a44', hijabDark: '#73503c', top: '#e9dfce', topDark: '#cbb590', bg: '#f3e6da' },
    leo:     { skin: '#e8b88a', shade: '#c99a68', hair: '#2e2a26', top: '#64788a', topDark: '#506274', bg: '#e9eef1' },
    mira:    { skin: '#a66a42', shade: '#8a5531', hijab: '#96707e', hijabDark: '#7d5c68', top: '#f1e7d7', topDark: '#d8c8ac', bg: '#f4ece8' },
    finn:    { skin: '#6b4226', shade: '#55331d', hair: '#1e1a17', top: '#93a5b1', topDark: '#64788a', bg: '#eaf0f2' },
    barnaby: { skin: '#d9a066', shade: '#b9854e', hair: '#c9c2b4', top: '#a89a86', topDark: '#8d7f6a', bg: '#f3ede1' }
  };
  const SKINS = PEOPLE;

  const INK = '#232b36', INK_DARK = '#171e26', BEAK = '#101318', AMBER = '#e0952b';

  /* ------------------------------------------------------------------ */
  /* Dot — adult raven (front)                                           */
  /* ------------------------------------------------------------------ */

  function ravenInner(mood = 'neutral', outfit = 'classic') {
    const raised = mood === 'excited' || mood === 'celebrate';
    const droop = mood === 'sad' || mood === 'sleepy';
    const thinking = mood === 'thinking';
    const happyClosed = mood === 'happy' || mood === 'celebrate' || mood === 'sleepy';
    const dx = thinking ? 2.5 : 0;
    const dy = thinking ? -2 : droop ? 2 : raised ? -0.5 : 0;

    const wingL = raised ? 'rotate(-32 88 138) translate(-9 -13)'
      : thinking ? 'rotate(-13 88 146) translate(-3 -5)'
      : droop ? 'rotate(7 88 196) translate(2 5)' : 'rotate(2 84 160)';
    const wingR = raised ? 'rotate(32 172 138) translate(9 -13)'
      : thinking ? 'rotate(15 172 148) translate(4 -6)'
      : droop ? 'rotate(-7 172 196) translate(-2 5)' : 'rotate(-2 176 160)';

    function eye(cx) {
      if (mood === 'wink' && cx < 130) {
        return `<path class="raven-eye" d="M${cx - 9} 99c5-7 14-7 19 0" fill="none" stroke="${AMBER}" stroke-width="4.5" stroke-linecap="round"/>`;
      }
      if (happyClosed) {
        return `<path class="raven-eye" d="M${cx - 9} 100c5-7 14-7 19 0" fill="none" stroke="${AMBER}" stroke-width="4.5" stroke-linecap="round"/>`;
      }
      return `<g class="raven-eye"><circle cx="${cx}" cy="96" r="11.5" fill="${AMBER}"/><circle cx="${cx + dx}" cy="${96 + dy}" r="5.6" fill="#101318"/><circle cx="${cx + dx - 2.6}" cy="${92.5 + dy}" r="2" fill="#ffffff"/></g>`;
    }

    const brows = '';
    const openBeak = mood === 'happy' || raised;
    const beak = openBeak
      ? `<path d="M117 109c8-4 18-4 26 0l-4 17c-2 6-5 9-9 10-4-1-7-4-9-10Z" fill="${BEAK}"/><ellipse cx="130" cy="140" rx="4.5" ry="2.8" fill="#df8a9c"/><path d="M121 107l-4-6M130 105v-7M139 107l4-6" stroke="${BEAK}" stroke-width="2.5" stroke-linecap="round"/>`
      : `<path d="M118 108c8-4 16-4 24 0l-4 20c-2 6-4 9-8 10-4-1-6-4-8-10Z" fill="${BEAK}"/><path d="M130 109v22" stroke="#454f5e" stroke-width="2.5" stroke-linecap="round"/><path d="M121 107l-4-6M130 105v-7M139 107l4-6" stroke="${BEAK}" stroke-width="2.5" stroke-linecap="round"/>`;

    const hackles = '';
    const chest = '<path d="M108 196c8 8 14 11 22 11s14-3 22-11M104 218c9 8 17 12 26 12s17-4 26-12" fill="none" stroke="#3d4856" stroke-width="4" stroke-linecap="round"/>';

    let accessory = '';
    if (outfit === 'headphones') {
      accessory = `<path d="M66 100C58 34 202 34 194 100" fill="none" stroke="#7e3a56" stroke-width="9" stroke-linecap="round"/><rect x="52" y="88" width="26" height="42" rx="13" fill="#9c4a6b"/><rect x="182" y="88" width="26" height="42" rx="13" fill="#9c4a6b"/>`;
    } else if (outfit === 'explorer') {
      accessory = `<path d="M92 62c5-24 20-36 38-36s33 12 38 36Z" fill="#d9c49a"/><ellipse cx="130" cy="65" rx="68" ry="11" fill="#bfa77f"/><circle cx="130" cy="28" r="5.5" fill="#9c4a6b"/>`;
    } else if (outfit === 'scarf') {
      accessory = `<path d="M88 188c26 14 58 14 84 0l6 18c-30 16-66 16-96 0Z" fill="#a34d68"/><path d="M168 204c10 13 12 27 6 40l-19-4c5-11 5-22 3-32Z" fill="#9c4a6b"/>`;
    }

    const tear = mood === 'sad' ? '<path d="M168 108c0 0-5 7-5 10a5 5 0 0 0 10 0c0-3-5-10-5-10Z" fill="#b9c9d4"/>' : '';
    const zzz = mood === 'sleepy' ? '<g fill="#b9c9d4" font-family="DIN Next Rounded, Nunito, Arial, sans-serif" font-weight="700"><text x="188" y="56" font-size="18">z</text><text x="204" y="40" font-size="13">z</text></g>' : '';

    const foldedWings = `<g class="raven-wing-l" transform="${wingL}">
        <path d="M89 116C66 148 61 196 78 232c6 14 22 16 29 6 10-14 10-42 3-72-5-22-12-40-21-50Z" fill="${INK_DARK}"/>
        <path d="M84 158c8 23 10 46 6 70M97 166c6 21 8 42 5 63M91 178c4 18 5 36 2 54" fill="none" stroke="#3d4856" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <g class="raven-wing-r" transform="${wingR}">
        <path d="M171 116c23 32 28 80 11 116-6 14-22 16-29 6-10-14-10-42-3-72 5-22 12-40 21-50Z" fill="${INK_DARK}"/>
        <path d="M176 158c-8 23-10 46-6 70M163 166c-6 21-8 42-5 63M169 178c-4 18-5 36-2 54" fill="none" stroke="#3d4856" stroke-width="3.5" stroke-linecap="round"/>
      </g>`;
    const spreadWings = `<g class="raven-wing-l" transform="rotate(-10 92 150)">
        <path d="M92 132C60 104 30 92 10 96c-8 2-8 16 2 22 24 14 54 24 82 30Z" fill="${INK_DARK}"/>
        <path d="M90 152C56 138 26 138 8 150c-8 6-4 18 8 20 28 4 56 2 78-4Z" fill="#232b36"/>
        <path d="M92 172C64 172 38 182 24 198c-8 10 0 22 14 20 24-4 44-16 56-30Z" fill="${INK_DARK}"/>
      </g>
      <g class="raven-wing-r" transform="rotate(10 168 150)">
        <path d="M168 132c32-28 62-40 82-36 8 2 8 16-2 22-24 14-54 24-82 30Z" fill="${INK_DARK}"/>
        <path d="M170 152c34-14 64-14 82-2 8 6 4 18-8 20-28 4-56 2-78-4Z" fill="#232b36"/>
        <path d="M168 172c28 0 54 10 68 26 8 10 0 22-14 20-24-4-44-16-56-30Z" fill="${INK_DARK}"/>
      </g>`;
    const wings = raised ? spreadWings : foldedWings;

    return `<path d="M104 210L84 266l36-16 10 22 10-22 36 16-20-56Z" fill="${INK_DARK}"/>
      <path d="M104 38C93 24 92 12 101 3c7 9 9 20 6 31Z" fill="${INK_DARK}"/>
      <path d="M38 258c52-13 104-17 156-14 23 1 42 5 56 10" fill="none" stroke="#6e4a38" stroke-width="10" stroke-linecap="round"/>
      ${wings}
      <path d="M130 28C100 28 80 54 78 92c-2 36 6 58 4 90-2 36 20 62 48 62s50-26 48-62c-2-32 6-54 4-90-2-38-22-64-52-64Z" fill="${INK}"/>
      ${hackles}${chest}
      <path d="M92 248h25c4 0 7 3 7 6s-3 7-8 7H99c-6 0-10-3-10-7s2-6 3-6Z" fill="${INK_DARK}"/>
      <path d="M143 248h25c4 0 7 3 7 6s-3 7-8 7h-17c-6 0-10-3-10-7s2-6 3-6Z" fill="${INK_DARK}"/>
      <g class="raven-head">${eye(104)}${eye(156)}${brows}${beak}${tear}${zzz}</g>
      ${accessory}`;
  }

  function raven(mood = 'neutral', opts = {}) {
    const size = opts.size || 220;
    return `<svg class="raven-svg owl-svg mood-${mood} ${opts.className || ''}" width="${size}" height="${Math.round(size * 280 / 260)}" viewBox="0 0 260 280" role="img" aria-label="Dot the raven, ${mood}" style="${opts.style || ''}">${ravenInner(mood, opts.outfit || 'classic')}</svg>`;
  }

  function ravenPortrait(mood = 'happy', opts = {}) {
    const uid = 'p' + (++uidCounter);
    const size = opts.size || 150;
    const clip = 'clip' + uid;
    return `<svg class="raven-portrait owl-portrait mood-${mood}" width="${size}" height="${Math.round(size * 180 / 160)}" viewBox="0 0 160 180" role="img" aria-label="Dot the raven" style="${opts.style || ''}">
      <defs><clipPath id="${clip}"><circle cx="80" cy="90" r="87"/></clipPath></defs>
      <circle cx="80" cy="90" r="88" fill="none"/>
      <g clip-path="url(#${clip})"><g transform="translate(-95.5 -45.6) scale(1.35)">${ravenInner(mood === 'neutral' ? 'happy' : mood, opts.outfit || 'classic')}</g></g>
    </svg>`;
  }

  /* Dot in flight (side profile of the same raven: ink body, amber eye,
     charcoal beak, throat hackles, wedge tail fan, layered flapping wing) */
  function ravenFly(opts = {}) {
    const size = opts.size || 120;
    return `<svg class="raven-fly-svg" width="${size}" height="${Math.round(size * 130 / 220)}" viewBox="0 0 220 130" role="img" aria-label="Dot the raven flying" style="${opts.style || ''}">
      <path d="M156 36c-7-12-4-24 5-31 5 9 4 20-1 28Z" fill="${INK_DARK}"/>
      <path d="M54 80L10 54l16 28-20 14 36 8c4-8 8-16 12-24Z" fill="${INK_DARK}"/>
      <path d="M44 94c6-32 34-56 72-62 38-6 68 4 82 18 4 4 2 9-3 11l-16 6c-3 16-19 30-42 36-42 11-84 1-93-9Z" fill="${INK}"/>
      <path class="fly-wing" d="M86 66c4-26 26-46 54-52 4-1 7 3 5 7-8 18-14 34-15 50-16 6-34 2-44-5Z" fill="${INK_DARK}"/>
      <path d="M96 64c10-16 24-28 42-34" fill="none" stroke="#4a5462" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M104 84c16 7 32 10 48 8M118 98c12 4 24 5 36 3" fill="none" stroke="#3d4856" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M182 72l14 10-13 4 10 12-16-2-3 12-6-16Z" fill="${INK_DARK}"/>
      <circle cx="174" cy="54" r="7.5" fill="${AMBER}"/><circle cx="176.5" cy="54" r="3.8" fill="#101318"/><circle cx="173" cy="51.5" r="1.4" fill="#ffffff"/>
      <path d="M190 46l30 16-26 16c5-10 4-22-4-32Z" fill="${BEAK}"/>
      <path d="M196 54l16 8" stroke="#454f5e" stroke-width="2.5" stroke-linecap="round"/>
    </svg>`;
  }

  /* Dot with wings fully spread — full-screen page-transition artwork.
     Wide 1600x900 canvas, slice-cropped to the viewport. Each wing is four
     layered primary feathers fanning out from the shoulder. */
  function ravenSpread() {
    return `<svg class="raven-spread-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Dot spreading his wings" style="width:100%;height:100%;display:block">
      <path d="M736 650L696 842l76-42 28 52 28-52 76 42-40-192Z" fill="${INK_DARK}"/>
      <g class="spread-wing-l">
        <path d="M778 516C604 536 404 606 252 696c-14 9-6 26 12 24 170-24 358-102 468-170Z" fill="#171e26"/>
        <path d="M784 486C582 488 344 528 152 598c-18 7-14 26 6 30 184 18 404-20 580-94Z" fill="#1e2732"/>
        <path d="M790 454C562 418 292 418 98 460c-22 5-24 26-6 34 190 44 430 44 652 4Z" fill="#232b36"/>
        <path d="M792 422C542 338 262 298 68 314c-22 2-28 24-12 36 186 88 456 128 698 120Z" fill="#2e3844"/>
        <path d="M798 394C582 258 322 188 86 176c-26-2-38 18-26 36 162 116 442 206 702 238Z" fill="#39434f"/>
        <path d="M804 378C650 284 440 238 252 244c128 86 288 176 448 224 56 14 96-16 104-90Z" fill="#4a5462"/>
        <path d="M360 300c70 44 142 76 218 92M420 340c60 36 122 60 186 72" fill="none" stroke="#5f6d7d" stroke-width="7" stroke-linecap="round"/>
        <path d="M796 388C600 272 340 214 92 214" fill="none" stroke="#5f6d7d" stroke-width="8" stroke-linecap="round"/>
      </g>
      <g class="spread-wing-r">
        <path d="M822 516C996 536 1196 606 1348 696c14 9 6 26-12 24-170-24-358-102-468-170Z" fill="#171e26"/>
        <path d="M816 486c202 2 440 42 632 112 18 7 14 26-6 30-184 18-404-20-580-94Z" fill="#1e2732"/>
        <path d="M810 454c228-36 498-36 692 6 22 5 24 26 6 34-190 44-430 44-652 4Z" fill="#232b36"/>
        <path d="M808 422c250-84 530-124 724-108 22 2 28 24 12 36-186 88-456 128-698 120Z" fill="#2e3844"/>
        <path d="M802 394c216-136 476-206 712-218 26-2 38 18 26 36-162 116-442 206-702 238Z" fill="#39434f"/>
        <path d="M796 378c154-94 364-140 552-134-128 86-288 176-448 224-56 14-96-16-104-90Z" fill="#4a5462"/>
        <path d="M1240 300c-70 44-142 76-218 92M1180 340c-60 36-122 60-186 72" fill="none" stroke="#5f6d7d" stroke-width="7" stroke-linecap="round"/>
        <path d="M804 388c196-116 456-174 704-174" fill="none" stroke="#5f6d7d" stroke-width="8" stroke-linecap="round"/>
      </g>
      <path d="M800 178c-122 0-188 92-198 194-7 72-26 122-18 202 7 86 84 174 216 174s209-88 216-174c8-80-11-130-18-202-10-102-76-194-198-194Z" fill="${INK}"/>
      <path d="M716 452l28 34 28-30 28 34 28-34 28 30 28-34-14 54-28-22-28 38-28-38-28 22Z" fill="${INK_DARK}"/>
      <path d="M736 540c20 16 40 24 64 24s44-8 64-24M744 592c17 13 35 19 56 19s39-6 56-19" fill="none" stroke="#3d4856" stroke-width="9" stroke-linecap="round"/>
      <circle cx="750" cy="332" r="25" fill="${AMBER}"/><circle cx="850" cy="332" r="25" fill="${AMBER}"/>
      <circle cx="754" cy="330" r="12" fill="#101318"/><circle cx="846" cy="330" r="12" fill="#101318"/>
      <circle cx="746" cy="324" r="4.2" fill="#ffffff"/><circle cx="838" cy="324" r="4.2" fill="#ffffff"/>
      <path d="M736 312c16-9 34-11 50-6M814 306c16-5 34-3 50 6" fill="none" stroke="#454f5e" stroke-width="9" stroke-linecap="round"/>
      <path d="M762 372c22-10 54-10 76 0l-13 52c-4 16-14 26-25 27s-21-11-25-27Z" fill="${BEAK}"/>
      <path d="M800 376v44" stroke="#454f5e" stroke-width="6" stroke-linecap="round"/>
      <path d="M768 368l-10-16M800 364v-19M832 368l10-16" stroke="${BEAK}" stroke-width="7" stroke-linecap="round"/>
    </svg>`;
  }

  /* ------------------------------------------------------------------ */
  /* Modest faceless friends                                             */
  /* ------------------------------------------------------------------ */

  function charWrap(id, bg, inner, opts = {}) {
    const uid = ++uidCounter;
    const size = opts.size || 150;
    return `<svg class="char-svg char-${id}" width="${size}" height="${Math.round(size * 180 / 160)}" viewBox="0 0 160 180" role="img" aria-label="${NAMES[id]}" style="${opts.style || ''}">
      <defs><clipPath id="ch${uid}"><circle cx="80" cy="90" r="88"/></clipPath></defs>
      <circle cx="80" cy="90" r="88" fill="${bg}"/>
      <g clip-path="url(#ch${uid})">${inner}</g>
    </svg>`;
  }

  function modestBody(s) {
    return `<path d="M14 184c2-36 28-56 66-56s64 20 66 56Z" fill="${s.top}"/>
      <rect x="68" y="112" width="24" height="24" rx="9" fill="${s.shade}"/>
      <path d="M66 130c9 5 19 5 28 0l-3 10c-7 3-15 3-22 0Z" fill="${s.topDark}"/>`;
  }

  function woman(id, opts) {
    const s = PEOPLE[id];
    return charWrap(id, s.bg, `
      ${modestBody(s)}
      <path d="M80 14C50 14 32 38 32 74c0 32 13 56 30 70l36-8c17-14 30-38 30-62 0-36-18-60-48-60Z" fill="${s.hijab}"/>
      <ellipse cx="80" cy="78" rx="33" ry="39" fill="${s.skin}"/>
      <path d="M49 102c8 16 18 26 31 26s23-10 31-26c-3 14-14 24-31 24s-28-10-31-24Z" fill="${s.hijabDark}"/>`, opts);
  }

  function man(id, opts) {
    const s = PEOPLE[id];
    return charWrap(id, s.bg, `
      ${modestBody(s)}
      <ellipse cx="80" cy="80" rx="36" ry="41" fill="${s.skin}"/>
      <path d="M44 80c-2-32 14-52 36-52s38 20 36 52c-7-13-16-21-28-24-5 4-11 6-18 5-10-1-19 6-26 19Z" fill="${s.hair}"/>`, opts);
  }

  function character(id, opts = {}) {
    if (id === 'zara' || id === 'mira') return woman(id, opts);
    if (id === 'leo' || id === 'finn' || id === 'barnaby') return man(id, opts);
    return ravenPortrait(opts.mood || 'happy', opts);
  }

  function avatar(id, opts = {}) {
    const size = opts.size || 48;
    const cls = `avatar avatar-${id} ${opts.className || ''}`;
    let inner;
    if (['zara', 'leo', 'mira', 'finn', 'barnaby'].includes(id)) inner = character(id, { size });
    else inner = ravenPortrait(opts.mood || 'happy', { size, outfit: opts.outfit || 'classic' });
    return `<span class="${cls}" style="width:${size}px;height:${size}px;${opts.style || ''}">${inner}</span>`;
  }

  const owl = raven, owlPortrait = ravenPortrait;
  window.MorseArt = { raven, ravenPortrait, ravenFly, ravenSpread, owl, owlPortrait, character, avatar, NAMES, SKINS, PEOPLE };
})();
