/* MorseLingo — original SVG icon set */
(function () {
  'use strict';

  const S = (inner, size = 24, extra = '') => `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  const F = (inner, size = 24, extra = '') => `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${inner}</svg>`;

  const strokeIcons = {
    home: '<path d="M3.5 10.6 12 3.6l8.5 7"/><path d="M5.4 9.2v9.3a1.9 1.9 0 0 0 1.9 1.9h9.4a1.9 1.9 0 0 0 1.9-1.9V9.2"/><path d="M9.8 20.4v-5.2a1 1 0 0 1 1-1h2.4a1 1 0 0 1 1 1v5.2"/>',
    leaderboard: '<path d="M12 2.8 4.4 5.6v6c0 4.4 3.1 7.8 7.6 9.5 4.5-1.7 7.6-5.1 7.6-9.5v-6L12 2.8Z"/><path d="m12 7.4 1.3 2.7 3 .4-2.2 2.1.6 2.9-2.7-1.4-2.7 1.4.6-2.9-2.2-2.1 3-.4L12 7.4Z" fill="currentColor" stroke="none"/>',
    quests: '<path d="M3.5 10.2h17v8.3a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-8.3Z"/><path d="M3.1 9.8a3 3 0 0 1 3-2.8h11.8a3 3 0 0 1 3 2.8v.8H3.1v-.8Z" fill="currentColor"/><rect x="10.2" y="11.4" width="3.6" height="4.6" rx="1.2" fill="currentColor" stroke="none"/>',
    shop: '<path d="M5.2 8.2h13.6l.9 10.4a2 2 0 0 1-2 2.2H6.3a2 2 0 0 1-2-2.2l.9-10.4Z" fill="currentColor" stroke="none"/><path d="M8.6 9V6.8a3.4 3.4 0 0 1 6.8 0V9"/>',
    profile: '<circle cx="12" cy="8" r="3.7" fill="currentColor" stroke="none"/><path d="M4.6 20.7c.3-3.7 3.3-6 7.4-6s7.1 2.3 7.4 6H4.6Z" fill="currentColor" stroke="none"/>',
    more: '<circle cx="5" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.8" fill="currentColor" stroke="none"/>',
    practice: '<path d="M6.6 8.2v7.6M17.4 8.2v7.6M3.6 10v4M20.4 10v4M6.6 12h10.8"/>',
    settings: '<circle cx="12" cy="12" r="3.1"/><path d="M19.2 13.4a7.7 7.7 0 0 0 0-2.8l1.9-1.4-1.8-3.1-2.3.7a7.6 7.6 0 0 0-2.4-1.4L14.1 3h-4.2l-.5 2.4a7.6 7.6 0 0 0-2.4 1.4l-2.3-.7-1.8 3.1 1.9 1.4a7.7 7.7 0 0 0 0 2.8l-1.9 1.4 1.8 3.1 2.3-.7c.7.6 1.5 1.1 2.4 1.4l.5 2.4h4.2l.5-2.4c.9-.3 1.7-.8 2.4-1.4l2.3.7 1.8-3.1-1.9-1.4Z"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    chevronRight: '<path d="m9 5 7 7-7 7"/>',
    chevronLeft: '<path d="m15 5-7 7 7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    arrowRight: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    check: '<path d="m4.5 12.6 5 5L19.8 6.8"/>',
    lock: '<rect x="4.5" y="10.2" width="15" height="10.6" rx="2.4" fill="currentColor" stroke="none"/><path d="M7.8 10V7.6a4.2 4.2 0 0 1 8.4 0V10"/>',
    speaker: '<path d="M4 9.4h3.4L12 5.4v13.2l-4.6-4H4V9.4Z" fill="currentColor" stroke="none"/><path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8M18.2 5.8a8.8 8.8 0 0 1 0 12.4"/>',
    book: '<path d="M12 6.4C10.4 4.9 8.2 4.3 4.5 4.4v13.4c3.7-.1 5.9.5 7.5 2 1.6-1.5 3.8-2.1 7.5-2V4.4c-3.7-.1-5.9.5-7.5 2Z"/><path d="M12 6.4v13.4"/>',
    bookSolid: '<path d="M11.2 5.6C9.5 4.2 7.2 3.7 3.6 3.8v14.4c3.6-.1 5.9.4 7.6 1.9V5.6Z" fill="currentColor" stroke="none"/><path d="M12.8 5.6c1.7-1.4 4-1.9 7.6-1.8v14.4c-3.6-.1-5.9.4-7.6 1.9V5.6Z" fill="currentColor" stroke="none"/>',
    crown: '<path d="M3.6 8.2 7.8 12l4.2-6.4L16.2 12l4.2-3.8-1.8 10H5.4l-1.8-10Z" fill="currentColor" stroke="none"/><rect x="5.4" y="19" width="13.2" height="2.2" rx="1.1" fill="currentColor" stroke="none"/>',
    users: '<circle cx="9" cy="8.6" r="3.3" fill="currentColor" stroke="none"/><path d="M2.6 19.8c.3-3.2 2.8-5.2 6.4-5.2s6.1 2 6.4 5.2H2.6Z" fill="currentColor" stroke="none"/><circle cx="17.2" cy="9.6" r="2.5" fill="currentColor" stroke="none" opacity=".75"/><path d="M15.4 14.9c3 .1 5.2 1.8 5.6 4.9h-4.1" fill="currentColor" stroke="none" opacity=".75"/>',
    globe: '<circle cx="12" cy="12" r="8.6"/><path d="M3.6 12h16.8M12 3.4c2.6 2.4 3.9 5.3 3.9 8.6s-1.3 6.2-3.9 8.6c-2.6-2.4-3.9-5.3-3.9-8.6s1.3-6.2 3.9-8.6Z"/>',
    pencil: '<path d="M4 20l1-4.2L16.6 4.2a2.1 2.1 0 0 1 3 3L8 18.8 4 20Z"/><path d="m14.8 6 3 3"/>',
    bell: '<path d="M6.2 16.8V11a5.8 5.8 0 0 1 11.6 0v5.8l1.7 2H4.5l1.7-2Z"/><path d="M10 20.4a2.2 2.2 0 0 0 4 0"/>',
    moon: '<path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" fill="currentColor" stroke="none"/>',
    sun: '<circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.5 1.5M17.1 17.1l1.5 1.5M18.6 5.4l-1.5 1.5M6.9 17.1l-1.5 1.5"/>',
    volume: '<path d="M4 9.4h3.4L12 5.4v13.2l-4.6-4H4V9.4Z" fill="currentColor" stroke="none"/><path d="M15.4 8.6a4.8 4.8 0 0 1 0 6.8M18.2 5.8a8.8 8.8 0 0 1 0 12.4"/>',
    vibrate: '<rect x="7.5" y="4" width="9" height="16" rx="2.2"/><path d="M3.6 9.2v5.6M20.4 9.2v5.6"/>',
    info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 10.6V17M12 7.4h.01"/>',
    logout: '<path d="M9.5 4.5H6.2a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3.3M15.5 8l4 4-4 4M19 12H9.4"/>',
    trash: '<path d="M4.5 6.8h15M9.2 6.8V4.6h5.6v2.2M6.2 6.8l.9 12.4a1.9 1.9 0 0 0 1.9 1.7h6a1.9 1.9 0 0 0 1.9-1.7l.9-12.4M10 10.8v6M14 10.8v6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    link: '<path d="M10.2 13.8a4 4 0 0 0 5.7 0l2.7-2.7a4 4 0 0 0-5.7-5.7l-1.4 1.4M13.8 10.2a4 4 0 0 0-5.7 0l-2.7 2.7a4 4 0 0 0 5.7 5.7l1.4-1.4"/>',
    chat: '<path d="M4 6.4A2.4 2.4 0 0 1 6.4 4h11.2A2.4 2.4 0 0 1 20 6.4v8.2a2.4 2.4 0 0 1-2.4 2.4h-5.2L8 20.6V17H6.4A2.4 2.4 0 0 1 4 14.6V6.4Z"/><path d="M8.2 9h7.6M8.2 12.4h4.6"/>',
    radio: '<rect x="3.4" y="8" width="17.2" height="11.6" rx="2.4"/><path d="m7 8 9.4-4.8"/><circle cx="8.2" cy="13.8" r="2.2" fill="currentColor" stroke="none"/><path d="M13.2 12.6h4.2M13.2 15.6h4.2"/>',
    timer: '<circle cx="12" cy="13.4" r="7.4"/><path d="M12 9.4v4l2.6 1.8M9.4 2.8h5.2M12 2.8v3.2"/>',
    shield: '<path d="M12 2.8 4.4 5.6v6c0 4.4 3.1 7.8 7.6 9.5 4.5-1.7 7.6-5.1 7.6-9.5v-6L12 2.8Z"/>',
    gift: '<rect x="3.6" y="8.6" width="16.8" height="4" rx="1.2"/><path d="M5 12.6v6.6a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-6.6M12 8.6V21"/><path d="M12 8.6C10.8 5.6 9.6 4 7.8 4a2.2 2.2 0 0 0 0 4.4H12ZM12 8.6c1.2-3 2.4-4.6 4.2-4.6a2.2 2.2 0 0 1 0 4.4H12Z"/>',
    target: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    signal: '<circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 5.4a9.4 9.4 0 0 1 0 13.2"/>',
    heartOutline: '<path d="M12 20.4S4.8 16 2.8 12.1C1.2 8.8 3 5.2 6.4 5.2c2 0 3.5 1.1 4.5 2.6l1.1 1.6 1.1-1.6c1-1.5 2.5-2.6 4.5-2.6 3.4 0 5.2 3.6 3.6 6.9C19.2 16 12 20.4 12 20.4Z"/>',
    starOutline: '<path d="m12 3.4 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.4Z"/>',
    checkCircle: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="m7.6 12.4 3 3 5.8-6.4" stroke="#fff" stroke-width="2.6"/>',
    xCircle: '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M8.4 8.4l7.2 7.2M15.6 8.4l-7.2 7.2" stroke="#fff" stroke-width="2.6"/>',
    dot: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
    dash: '<rect x="3" y="9" width="18" height="6" rx="3" fill="currentColor" stroke="none"/>',
    flag: '<path d="M5.4 21V3.8M5.4 4.4h12.4l-2.4 4 2.4 4H5.4"/>',
    wifi: '<path d="M3.6 9a12 12 0 0 1 16.8 0M6.6 12.2a7.6 7.6 0 0 1 10.8 0M9.6 15.4a3.4 3.4 0 0 1 4.8 0"/><circle cx="12" cy="19" r="1.3" fill="currentColor" stroke="none"/>',
    fire: '<path d="M12.4 2.6c.4 2.8-1.5 4.3-3 6.1-1.4 1.7-2.3 3.4-2.3 5.4a6.2 6.2 0 0 0 12.4 0c0-2.1-1-4-2.2-5.5-.4 1-.9 1.7-1.7 2.2.4-2.9-.5-6-2-8.2h-1.2Z" fill="currentColor" stroke="none"/>',
    bolt: '<path d="M13.4 2.4 4.8 13.6h5.8l-1 8 9-11.8h-5.8l.6-7.4Z" fill="currentColor" stroke="none"/>',
    snow: '<path d="M12 2.6v18.8M3.9 7.3l16.2 9.4M20.1 7.3 3.9 16.7M9.2 3.9 12 6.4l2.8-2.5M9.2 20.1 12 17.6l2.8 2.5M3.5 10.4l3.7.6-1 3.5M20.5 13.6l-3.7-.6 1-3.5M20.5 10.4l-3.7.6 1 3.5M3.5 13.6l3.7-.6-1-3.5"/>',
    clover: '<path d="M12 12c-4.6-4.6-8.4-2.4-8.4.6 0 2.4 2 4.2 4.4 3.6 3.4-.9 4-4.2 4-4.2Zm0 0c4.6-4.6 8.4-2.4 8.4.6 0 2.4-2 4.2-4.4 3.6-3.4-.9-4-4.2-4-4.2Zm0 0c-4.6 4.6-2.4 8.4.6 8.4 2.4 0 4.2-2 3.6-4.4-.9-3.4-4.2-4-4.2-4Zm0 0c4.6 4.6 2.4 8.4-.6 8.4-2.4 0-4.2-2-3.6-4.4.9-3.4 4.2-4 4.2-4Z" fill="currentColor" stroke="none"/>',
    headphones: '<path d="M4.4 14v-2.2a7.6 7.6 0 0 1 15.2 0V14"/><rect x="3.2" y="13" width="4.4" height="7" rx="2" fill="currentColor" stroke="none"/><rect x="16.4" y="13" width="4.4" height="7" rx="2" fill="currentColor" stroke="none"/>'
  };

  const solidIcons = {
    play: '<path d="M7 4.8v14.4a1 1 0 0 0 1.5.9l11.4-7.2a1 1 0 0 0 0-1.8L8.5 3.9A1 1 0 0 0 7 4.8Z"/>',
    pause: '<rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/>',
    star: '<path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.1l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9L12 2.8Z"/>',
    checkBold: '<path d="M4.4 12.7 9.2 17.5 19.6 6.7" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    dot: '<circle cx="12" cy="12" r="5.2"/>',
    dash: '<rect x="3" y="9" width="18" height="6" rx="3"/>'
  };

  function icon(name, size = 24, extra = '') {
    if (strokeIcons[name]) return S(strokeIcons[name], size, extra);
    if (solidIcons[name]) return F(solidIcons[name], size, extra);
    return '';
  }

  /* ---- full-colour stat icons ---- */
  function flame(size = 24, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12.9 1.8c.5 3.1-1.7 4.8-3.4 6.9-1.6 2-2.6 3.9-2.6 6.2 0 3.9 2.8 6.9 6.3 6.9s6.3-3 6.3-6.9c0-2.4-1-4.5-2.4-6.2-.2 1.2-.9 2.1-1.9 2.6.4-3.3-.5-6.8-2.3-9.5Z" fill="#a85a76"/>
      <path d="M12 10.4c.3 2-1.4 3-2.1 4.6-.6 1.2-.5 2.9.6 3.9 1.4 1.3 3.7 1.1 4.9-.3 1.2-1.4 1.1-3.4.1-4.8-.6-.9-1.3-1.5-1.6-2.6-.5.6-1.2 1-1.9 1.2Z" fill="#c2a15a"/>
      <path d="M12.1 14.6c.1 1-.7 1.5-1 2.3-.3.6-.2 1.4.3 1.9.7.6 1.8.5 2.4-.1.6-.7.5-1.7 0-2.4-.3-.4-.6-.7-.8-1.3-.2.3-.6.5-.9.6Z" fill="#f7efdc"/>
    </svg>`;
  }

  function gem(size = 24, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.2 3.4h11.6L22 9.2 12 21.2 2 9.2l4.2-5.8Z" fill="#64788a"/>
      <path d="M2 9.2h20L12 21.2 2 9.2Z" fill="#506274"/>
      <path d="M6.2 3.4 8.2 9.2H2l4.2-5.8ZM17.8 3.4l-2 5.8H22l-4.2-5.8Z" fill="#b9c9d4"/>
      <path d="M12 3.4 8.2 9.2h7.6L12 3.4Z" fill="#e6edee"/>
      <path d="M12 21.2 8.2 9.2h7.6L12 21.2Z" fill="#93a5b1"/>
    </svg>`;
  }

  function heart(size = 24, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.8S4.6 16.3 2.5 12.3C.8 8.9 2.7 5.1 6.2 5.1c2.1 0 3.7 1.2 4.7 2.8l1.1 1.6 1.1-1.6C14.1 6.3 15.7 5.1 17.8 5.1c3.5 0 5.4 3.8 3.7 7.2C19.4 16.3 12 20.8 12 20.8Z" fill="#b44a62"/>
      <path d="M12 20.8S4.6 16.3 2.5 12.3c1.9 2.9 6.4 6.1 9.5 8.5Z" fill="#933a50"/>
      <path d="M6.6 8.2c.9-1.2 2-1.3 3-.9" fill="none" stroke="#f0c3cd" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  }

  function chest(size = 28, extra = '', open = false) {
    if (open) {
      return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
        <ellipse cx="18" cy="31" rx="13" ry="3" fill="#000" opacity=".12"/>
        <path d="M8 15h20l4-8H4l4 8Z" fill="#c2a15a" stroke="#9d8148" stroke-width="2" stroke-linejoin="round"/>
        <path d="M12 15h12l3-7H9l3 7Z" fill="#e7d3ac"/>
        <rect x="6" y="15" width="24" height="15" rx="3" fill="#c2a15a" stroke="#9d8148" stroke-width="2"/>
        <rect x="6" y="20" width="24" height="3" fill="#9d8148" opacity=".55"/>
        <rect x="15" y="19" width="6" height="7" rx="1.6" fill="#9d8148"/>
        <circle cx="18" cy="22.5" r="1.4" fill="#e7d3ac"/>
        <circle cx="12" cy="11" r="1.6" fill="#f7efdc"/><circle cx="24" cy="10" r="1.2" fill="#f7efdc"/><circle cx="18" cy="7" r="1.4" fill="#f7efdc"/>
      </svg>`;
    }
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 36 36" aria-hidden="true">
      <ellipse cx="18" cy="31.4" rx="13" ry="2.6" fill="#000" opacity=".12"/>
      <rect x="5" y="14" width="26" height="15" rx="3.4" fill="#c2a15a" stroke="#9d8148" stroke-width="2"/>
      <path d="M6.6 14a10.4 7.4 0 0 1 22.8 0" fill="#c2a15a" stroke="#9d8148" stroke-width="2"/>
      <path d="M10.2 14a6.8 5 0 0 1 15.6 0" fill="none" stroke="#9d8148" stroke-width="1.6" opacity=".6"/>
      <rect x="5" y="18.4" width="26" height="3" fill="#9d8148" opacity=".55"/>
      <rect x="14.6" y="19.4" width="6.8" height="8" rx="1.8" fill="#9d8148"/>
      <circle cx="18" cy="23" r="1.5" fill="#e7d3ac"/>
      <path d="M8 6.8l1.2 1.4M28 7.4l-1 1.3M18.6 3.4v1.8" stroke="#c2a15a" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }

  function trophy(size = 28, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M9 5h14v7.2a7 7 0 0 1-14 0V5Z" fill="#c2a15a"/>
      <path d="M9 6.6H5.2c-.6 4 1.3 6.6 4.4 7.2M23 6.6h3.8c.6 4-1.3 6.6-4.4 7.2" fill="none" stroke="#c2a15a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M16 19v4.8M11.4 23.8h9.2v3.6h-9.2z" fill="#9d8148"/>
      <rect x="9.4" y="26.8" width="13.2" height="2.4" rx="1.2" fill="#c2a15a"/>
      <path d="M17.8 8.2 18.7 10.4l2.3.2-1.7 1.5.5 2.2-2-1.2-2 1.2.5-2.2-1.7-1.5 2.3-.2.9-2.2Z" fill="#f7efdc"/>
    </svg>`;
  }

  function medal(size = 28, color = '#c2a15a', extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M10 3h5l3 9h-5l-3-9ZM22 3h-5l-2 9h5l2-9Z" fill="#64788a"/>
      <circle cx="16" cy="20" r="9" fill="${color}"/>
      <circle cx="16" cy="20" r="6.4" fill="#fff" opacity=".28"/>
      <path d="m16 14.8 1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5 1.6-3.3Z" fill="#f7efdc"/>
    </svg>`;
  }

  function soccer(size = 28, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#fff" stroke="#4b4b4b" stroke-width="2"/>
      <path d="m16 10 4 2.8-1.5 4.7h-5L12 12.8 16 10ZM10 19.2l3 3.8-1 4.2M22 19.2l-3 3.8 1 4.2M16 4v6M4.4 13.4 12 12.8M27.6 13.4 20 12.8" fill="#4b4b4b" stroke="#4b4b4b" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>`;
  }

  function turtle(size = 24, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true">
      <ellipse cx="13.6" cy="16.4" rx="9.2" ry="6.6" fill="#9c4a6b"/>
      <path d="M13.6 9.8c-3.6 0-6.6 1.6-8.2 4.2M13.6 9.8c3.6 0 6.6 1.6 8.2 4.2M9.8 17.6c1.4 1 2.6 1.4 3.8 1.4s2.4-.4 3.8-1.4" fill="none" stroke="#7e3a56" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="23.2" cy="14.4" r="3.2" fill="#f3c9d9"/>
      <circle cx="24" cy="13.6" r=".7" fill="#3c3c3c"/>
      <path d="M8.6 21.8v2.4M17.4 21.8v2.4M6 12.8l-2.2-.8" stroke="#9c4a6b" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  }

  function keySVG(size = 24, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="3.4" y="20.4" width="21.2" height="4.4" rx="2.2" fill="#3c3c3c"/>
      <rect x="7" y="17.4" width="4.4" height="3.6" rx="1.4" fill="#c2a15a"/>
      <path d="M9.2 18.6 19.8 7.8" stroke="#c2a15a" stroke-width="3" stroke-linecap="round"/>
      <path d="M19.8 7.8 21 6.4" stroke="#3c3c3c" stroke-width="3" stroke-linecap="round"/>
      <circle cx="21.6" cy="5.6" r="2.8" fill="#64788a"/>
    </svg>`;
  }

  function courseFlag(size = 28, extra = '') {
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4" y="4" width="24" height="24" rx="6" fill="#64788a"/>
      <rect x="7.6" y="7.6" width="16.8" height="16.8" rx="3.2" fill="#fff" opacity=".16"/>
      <circle cx="11.6" cy="16" r="2.1" fill="#fff"/>
      <rect x="15.6" y="14.7" width="6.8" height="2.6" rx="1.3" fill="#fff"/>
      <rect x="10.4" y="20" width="11.2" height="2" rx="1" fill="#fff" opacity=".65"/>
    </svg>`;
  }

  /* ---- league badges ---- */
  const LEAGUES = [
    { id: 'Bronze', color: '#9d8148', dark: '#8a6a3b', light: '#c9a86a' },
    { id: 'Silver', color: '#b8bcc0', dark: '#8b9299', light: '#eef0f2' },
    { id: 'Gold', color: '#c2a15a', dark: '#9d8148', light: '#e7d3ac' },
    { id: 'Sapphire', color: '#64788a', dark: '#506274', light: '#b9c9d4' },
    { id: 'Ruby', color: '#b44a62', dark: '#933a50', light: '#f0c3cd' },
    { id: 'Emerald', color: '#a9708a', dark: '#9c4a6b', light: '#efc3d3' },
    { id: 'Amethyst', color: '#8a7396', dark: '#6f5a7a', light: '#d9cbdf' },
    { id: 'Pearl', color: '#e6def0', dark: '#a89bb5', light: '#ffffff' },
    { id: 'Obsidian', color: '#39434f', dark: '#262d36', light: '#93a0ae' },
    { id: 'Diamond', color: '#b9c9d4', dark: '#64788a', light: '#e3fbff' }
  ];

  function leagueBadge(tierName, size = 72, extra = '') {
    const t = LEAGUES.find(l => l.id === tierName) || LEAGUES[0];
    return `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">
      <path d="M36 5 12 13v20c0 14.6 10.3 26.6 24 33 13.7-6.4 24-18.4 24-33V13L36 5Z" fill="${t.dark}"/>
      <path d="M36 5 12 13v20c0 14.6 10.3 26.6 24 33V5Z" fill="${t.color}" opacity=".55"/>
      <path d="M36 9.4 15.8 16v17c0 12.4 8.6 22.7 20.2 28.6C47.6 55.7 56.2 45.4 56.2 33V16L36 9.4Z" fill="${t.color}"/>
      <path d="M36 17.6 26.4 23v11c0 7.4 4.2 13.6 9.6 17.4 5.4-3.8 9.6-10 9.6-17.4V23L36 17.6Z" fill="${t.light}" opacity=".55"/>
      <path d="m36 24.4 2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9 2.9-6Z" fill="#fff"/>
      <path d="M36 5 12 13v20c0 14.6 10.3 26.6 24 33" fill="none" stroke="${t.light}" stroke-width="1.6" opacity=".5"/>
    </svg>`;
  }

  function badge(iconName, color, level = 1, size = 64, locked = false) {
    const gray = locked ? '#c9d1d6' : color;
    const inner = iconName === 'flame' ? flame(28) : iconName === 'heart' ? heart(26) : iconName === 'trophy' ? trophy(28) : iconName === 'gem' ? gem(26)
      : iconName === 'soccer' ? soccer(28) : iconName === 'medal' ? medal(28, '#c2a15a')
      : `<span style="color:${locked ? '#8b979e' : '#fff'};display:flex">${icon(iconName, 28)}</span>`;
    return `<span class="badge-medal ${locked ? 'is-locked' : ''}" style="--badge-color:${gray};width:${size}px;height:${size}px" aria-hidden="true">
      <span class="badge-ring"></span>
      <span class="badge-core">${inner}</span>
      ${level > 0 ? `<span class="badge-level">${level}</span>` : ''}
    </span>`;
  }

  window.MorseIcons = {
    icon, flame, gem, heart, chest, trophy, medal, soccer, turtle, keySVG, courseFlag, leagueBadge, badge, LEAGUES
  };
})();
