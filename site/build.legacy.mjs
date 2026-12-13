/* 旧渲染层存档（原 build.mjs 第 237 行起），新站改用 lib/。 */
const ICON = {
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.6" cy="9.6" r="1.6"/><path d="m5 17 4.5-4.2 3 2.6 2.8-2.4L20 16"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17.5V6.2l9-1.8v11"/><circle cx="6.8" cy="17.8" r="2.4"/><circle cx="15.8" cy="15.6" r="2.4"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M14 7l3 3"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3Z"/><path d="M5 17.5h9"/></svg>',
  pad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.4l-.7 3.4A2.2 2.2 0 0 1 18 18.4l-1.6-1.2h-8.8L6 18.4a2.2 2.2 0 0 1-2.2-1.6l-.7-3.4A4.5 4.5 0 0 1 7.5 8Z"/><path d="M8.5 11.5v3M7 13h3M15.5 12.5h.01M17.5 14.5h.01"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.3A8.8 8.8 0 1 1 9.7 3.5a6.8 6.8 0 0 0 10.8 10.8Z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 18 6M9 6h9v9"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.4l-1.9-5.6L4.5 10.9 10.1 9 12 3.5Z"/></svg>'
}

/* ---------------- 布局片段 ---------------- */
const THEME_BOOT = "(function(){try{var t=localStorage.getItem('yg-theme');if(!t){t='dark'}document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('js')})()"

function head(o) {
  const title = o.title ? o.title + ' · ' + site.name : site.name + ' · ' + (site.brandSub || 'Portfolio')
  const desc = o.desc || t(o.lang, 'seo.homeDesc')
  const canon = absUrl(o.url)
  return '<!doctype html>\n<html lang="' + o.lang + '" data-theme="dark" data-base="' + BASE + '">\n<head>\n' +
    '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<link rel="canonical" href="' + esc(canon) + '">\n' +
    '<meta property="og:type" content="' + (o.type || 'website') + '">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n' +
    '<meta property="og:description" content="' + esc(desc) + '">\n' +
    '<meta property="og:url" content="' + esc(canon) + '">\n' +
    (o.cover ? '<meta property="og:image" content="' + esc(absUrl(o.cover)) + '">\n' : '<meta property="og:image" content="' + esc(absUrl(BASE + '/assets/img/avatar.jpg')) + '">\n') +
    '<meta name="twitter:card" content="summary_large_image">\n' +
    '<meta name="theme-color" content="#07070c">\n' +
    '<link rel="icon" href="' + BASE + '/assets/img/favicon-32.png" sizes="32x32" type="image/png">\n' +
    '<link rel="icon" href="' + BASE + '/assets/img/favicon-512.png" sizes="512x512" type="image/png">\n' +
    '<link rel="apple-touch-icon" href="' + BASE + '/assets/img/apple-touch-icon.png">\n' +
    '<script>' + THEME_BOOT + '</script>\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/style.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/pages.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/lang.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/mascot.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/polish.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/extras.css">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/anime.css">\n' +
    '<link rel="alternate" hreflang="x-default" href="' + esc(canon) + '">\n' +
    LANGS.map((l) => {
      const cur = '/' + o.lang
      const rest = o.lang === DEFAULT_LANG ? o.url : (o.url.startsWith(cur) ? (o.url.slice(cur.length) || '/') : o.url)
      const alt = l === DEFAULT_LANG ? (BASE + rest) : (BASE + '/' + l + (rest === '/' ? '/' : rest))
      return '<link rel="alternate" hreflang="' + l + '" href="' + esc(absUrl(alt)) + '">'
    }).join('\n') +
    '\n</head>\n'
}

const LANG_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" style="width:14px;height:14px;opacity:.9"><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3.2c2.6 2.7 2.6 15 0 17.6M12 3.2c-2.6 2.7-2.6 15 0 17.6"/></svg>'

function topbar(lang, active) {
  const langLinks = LANGS.map((l) => {
    const on = l === lang
    return '<a href="' + esc(urlFor(active || 'home', l)) + '"' + (on ? ' aria-current="true"' : '') + '><span>' + LANG_NAME[l] + '</span><span class="code">' + LANG_CODE[l] + '</span></a>'
  }).join('')
  return '<header class="topbar">\n<div class="topbar-in">\n' +
    '<a class="brand" href="' + urlFor('home', lang) + '"><span class="brand-mark"><img src="' + BASE + '/assets/img/avatar.jpg" alt="" width="34" height="34"></span><span class="brand-text">' + esc(site.brand) + '</span><span class="brand-sub">' + esc(t(lang, 'nav.brandSub') || site.brandSub || 'Portfolio') + '</span></a>\n' +
    topNav(lang, active) +
    '<div class="topbar-spacer"></div>\n' +
    '<span class="status-pill"><i class="status-dot"></i>' + esc(t(lang, 'nav.status')) + '</span>\n' +
    '<button class="icon-btn" data-search-open aria-label="' + esc(t(lang, 'nav.search')) + '">' + ICON.search + '</button>\n' +
    '<button class="icon-btn" data-theme-toggle aria-label="' + esc(t(lang, 'nav.theme')) + '">' + ICON.sun + '</button>\n' +
    '<details class="lang-menu"><summary class="lang-btn" aria-label="Language">' + LANG_ICON + LANG_CODE[lang] + ' ▾</summary><div class="lang-panel">' + langLinks + '</div></details>\n' +
    navMenu(lang, active) +
    '</div>\n</header>\n'
}

const NAV_ITEMS = [
  { key: 'home', icon: 'home' },
  { key: 'works', icon: 'grid' },
  { key: 'misc', icon: 'pen' },
  { key: 'notes', icon: 'book' },
  { key: 'gallery', icon: 'image' },
  { key: 'music', icon: 'music' },
  { key: 'about', icon: 'user' }
]

function topNav(lang, active) {
  return '<nav class="topnav" aria-label="' + esc(t(lang, 'nav.menu')) + '">' +
    NAV_ITEMS.map((it) => '<a href="' + urlFor(it.key, lang) + '"' + (it.key === active ? ' class="is-active" aria-current="page"' : '') + '>' + esc(t(lang, 'nav.' + it.key)) + '</a>').join('') +
    '</nav>'
}

function navMenu(lang, active) {
  return '<details class="nav-menu">' +
    '<summary class="icon-btn" aria-label="' + esc(t(lang, 'nav.menu')) + '">' + ICON.menu + '</summary>' +
    '<div class="nav-panel">' +
    NAV_ITEMS.map((it) => '<a href="' + urlFor(it.key, lang) + '"' + (it.key === active ? ' class="is-active" aria-current="page"' : '') + '>' + ICON[it.icon] + '<span>' + esc(t(lang, 'nav.' + it.key)) + '</span></a>').join('') +
    '</div></details>'
}

function dock(lang, active) {
  const items = [
    { key: 'home', href: urlFor('home', lang), icon: 'home' },
    { key: 'works', href: urlFor('works', lang), icon: 'grid' },
    { key: 'misc', href: urlFor('misc', lang), icon: 'pen' },
    { key: 'notes', href: urlFor('notes', lang), icon: 'book' },
    { key: 'games', href: urlFor('games', lang), icon: 'pad' },
    { key: 'about', href: urlFor('about', lang), icon: 'user' }
  ]
  return '<nav class="dock" aria-label="' + esc(t(lang, 'nav.menu')) + '">\n' +
    items.map((it) => '<a href="' + it.href + '"' + (it.key === active ? ' class="is-active" aria-current="page"' : '') + ' data-tip="' + esc(t(lang, 'nav.' + it.key)) + '" aria-label="' + esc(t(lang, 'nav.' + it.key)) + '">' + ICON[it.icon] + '</a>').join('\n') +
    '\n<span class="dock-sep"></span>\n' +
    '<button data-search-open data-tip="' + esc(t(lang, 'nav.search')) + '" aria-label="' + esc(t(lang, 'nav.search')) + '">' + ICON.search + '</button>\n' +
    '<button data-theme-toggle data-tip="' + esc(t(lang, 'nav.theme')) + '" aria-label="' + esc(t(lang, 'nav.theme')) + '">' + ICON.sun + '</button>\n</nav>\n'
}

function mascotMarkup(lang) {
  const lines = raw(lang, 'mascot.lines')
  return '<div class="mascot-wrap" id="mascot" data-name="' + esc(t(lang, 'mascot.name')) + '" data-hint="' + esc(t(lang, 'mascot.hint')) + '" data-lines="' + esc(JSON.stringify(lines)) + '">\n' +
    '<div class="mascot-bubble" data-mascot-bubble aria-live="polite"><span></span></div>\n' +
    '<button class="mascot-close" data-mascot-close type="button" aria-label="' + esc(t(lang, 'mascot.close')) + '">✕</button>\n' +
    '<img class="mascot-img" src="' + BASE + '/assets/img/mascot.webp" alt="' + esc(t(lang, 'mascot.name')) + '" width="414" height="760" decoding="async">\n' +
    '<span class="mascot-zzz" aria-hidden="true">z z</span>\n</div>\n' +
    '<button class="mascot-restore" data-mascot-restore type="button" hidden aria-label="' + esc(t(lang, 'mascot.name')) + '">' + ICON.spark + '</button>\n'
}

function footer(lang) {
  const year = new Date().getFullYear()
  const links = (site.links || []).map((l) => '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>').join('')
  return '<footer class="footer"><div class="wrap">\n<div class="footer-grid">\n' +
    '<div><div class="big-mark">' + esc(site.brand) + '</div><p style="margin-top:18px;max-width:34ch">' + esc(site.role) + ' · ' + esc(site.location) + '</p><p>' + esc(t(lang, 'footer.note')) + '</p></div>\n' +
    '<div><h4>' + esc(t(lang, 'footer.navTitle')) + '</h4><div class="footer-links">' +
    ['home', 'works', 'misc', 'notes', 'archive', 'games', 'about'].map((k) => '<a href="' + urlFor(k, lang) + '">' + esc(t(lang, 'nav.' + k)) + '</a>').join('') +
    '</div></div>\n' +
    '<div><h4>' + esc(t(lang, 'footer.findTitle')) + '</h4><div class="footer-links">' + links +
    '<a href="mailto:' + esc(site.email) + '">' + esc(site.email) + '</a></div></div>\n' +
    '</div>\n<div class="footer-bottom"><span>© ' + year + ' ' + esc(site.name) + ' · ' + esc(t(lang, 'footer.built')) + '</span><span>' + esc(t(lang, 'footer.madeWith')) + '</span></div>\n' +
    '</div></footer>\n'
}

function searchOverlay(lang) {
  const kinds = JSON.stringify({ work: t(lang, 'nav.works'), note: t(lang, 'nav.notes'), post: t(lang, 'nav.misc'), page: t(lang, 'nav.menu') })
  return '<div class="search-overlay" id="search" data-empty="' + esc(t(lang, 'search.empty')) + '" data-kinds="' + esc(kinds) + '">\n' +
    '<div class="search-box">\n<div class="search-input-row">' + ICON.search +
    '<input id="search-input" type="search" placeholder="' + esc(t(lang, 'search.placeholder')) + '" autocomplete="off" aria-label="' + esc(t(lang, 'search.placeholder')) + '">' +
    '<span class="kbd">ESC</span></div>\n<div class="search-results" id="search-results"></div>\n' +
    '<div class="search-foot"><span>' + esc(t(lang, 'search.hint')) + '</span><span>Ctrl / ⌘ + K</span></div>\n</div>\n</div>\n'
}

function layout(o) {
  return head(o) + '<body class="' + (o.bodyClass || '') + '">\n' +
    '<a class="skip" href="#main">' + esc(t(o.lang, 'nav.skip')) + '</a>\n' +
    '<canvas id="sky" aria-hidden="true"></canvas>\n<div class="grain" aria-hidden="true"></div>\n<div id="glow" aria-hidden="true"></div>\n<div id="progress" aria-hidden="true"></div>\n' +
    topbar(o.lang, o.active) + '\n' +
    '<main id="main" data-page="' + esc(o.active || 'home') + '">' + o.body + '</main>\n' +
    footer(o.lang) + '\n' + searchOverlay(o.lang) + '\n' +
    (o.mascot === false ? '' : mascotMarkup(o.lang)) +
    '<script src="' + BASE + '/assets/js/app.js" defer></script>\n' +
    (o.mascot === false ? '' : '<script src="' + BASE + '/assets/js/mascot.js" defer></script>\n') +
    (o.scripts || '') +
    '</body>\n</html>'
}

/* ---------------- 首页 ---------------- */
function workCard(lang, w, i) {
  const e = pick(w, lang)
  const d = e.data
  const cover = d.cover || '/assets/img/hero.jpg'
  return '<a class="work-card reveal" data-d="' + (i % 4) + '" href="' + urlFor('work', lang, w.slug) + '" data-cat="' + esc(d.category || '') + '">' +
    '<div class="shot"><img src="' + BASE + esc(cover) + '" alt="' + esc(d.title) + '" loading="lazy"></div>' +
    '<div class="body"><div class="meta"><span>' + esc(d.category || '') + '</span><span>' + esc(d.year || '') + '</span></div>' +
    '<h3>' + esc(d.title) + '</h3><p>' + esc(d.summary || '') + '</p></div>' +
    (Array.isArray(d.stack) && d.stack.length ? '<div class="chips">' + d.stack.slice(0, 4).map((s) => '<span class="chip">' + esc(s) + '</span>').join('') + '</div>' : '') +
    '</a>'
}

function postRow(lang, post, kind) {
  const e = pick(post, lang)
  const d = e.data
  const href = urlFor(kind === 'note' ? 'note' : 'post', lang, post.slug)
  const tags = Array.isArray(d.tags) ? d.tags.slice(0, 3).map((tg) => '<span class="tag">#' + esc(tg) + '</span>').join('') : ''
  return '<a class="post-row reveal" href="' + href + '"><time>' + esc(d.date || '') + '</time>' +
    '<div><h3>' + esc(d.title) + '</h3><p>' + esc(d.summary || '') + '</p>' + (tags ? '<div class="tags">' + tags + '</div>' : '') + '</div>' +
    '<span class="arrow">' + ICON.arrow + '</span></a>'
}

function ticker(lang) {
  const items = raw(lang, 'home.ticker')
  const one = items.map((x) => '<span>' + esc(x) + ' <i>✦</i></span>').join('')
  return '<div class="ticker" aria-hidden="true"><div class="ticker-track">' + one + one + '</div></div>'
}

function heatmap() {
  const counts = {}
  const add = (d) => { if (d) counts[d] = (counts[d] || 0) + 1 }
  notes.forEach((n) => add(pick(n, DEFAULT_LANG).data.date))
  misc.forEach((m) => add(pick(m, DEFAULT_LANG).data.date))
  const today = new Date()
  const cells = []
  const start = new Date(today)
  start.setDate(start.getDate() - (17 * 7 + today.getDay()))
  for (let i = 0; i < 18 * 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = d.toISOString().slice(0, 10)
    const c = counts[key] || 0
    const lv = c >= 3 ? 4 : c === 2 ? 3 : c === 1 ? 2 : (Math.random() < 0.08 ? 1 : 0)
    cells.push('<i data-l="' + lv + '" title="' + key + (c ? ' · ' + c : '') + '"></i>')
  }
  return '<div class="heat">' + cells.join('') + '</div>'
}

function pageHome(lang) {
  const daysSince = site.startDate ? Math.max(1, Math.floor((Date.now() - new Date(site.startDate).getTime()) / 86400000)) : 0
  const ro = t(lang, 'nav.brandSub') || site.brandSub || ''
  return '' +
  '<section class="gate" data-gate>\n' +
  '<div class="gate-aura" aria-hidden="true"><i></i><i></i><i></i><i></i></div>\n' +
  '<span class="gate-aside" aria-hidden="true">' + esc(t(lang, 'home.gateAside') || 'Portfolio · 2024 — 2026') + '</span>\n' +
  '<div class="gate-inner">\n' +
  '<span class="gate-badge">' + ICON.spark + ' ' + esc(t(lang, 'hero.badge')) + '</span>\n' +
  '<h1 class="gate-name"><span class="gn-in">' + esc(site.brand) + '</span><span class="gn-mark">.</span></h1>\n' +
  '<p class="gate-sub">' + esc(site.name) + '<i>·</i>' + esc(ro) + '<i>·</i>' + esc(site.location) + '</p>\n' +
  '<p class="gate-kana" aria-hidden="true">じゅじゅ ／ juju</p>\n' +
  '<p class="gate-sign">' + esc(site.signature || t(lang, 'about.lead')) + '</p>\n' +
  '<div class="gate-cta">\n' +
  '<a class="gate-enter" href="' + urlFor('works', lang) + '" data-gate-enter><span>' + esc(t(lang, 'home.gateEnter')) + '</span>' + ICON.arrow + '</a>\n' +
  '<span class="gate-hint">' + esc(t(lang, 'home.gateHint')) + '</span>\n' +
  '</div>\n' +
  '</div>\n' +
  '<div class="gate-foot">\n' +
  '<span class="gf-dot" aria-hidden="true"></span><span>PORTFOLIO · 2024 — 2026</span>\n' +
  '<span class="gf-sep">/</span><span>' + esc(t(lang, 'home.gateFoot')) + '</span>\n' +
  '<span class="gf-sep">/</span><span><b data-uptime="' + esc(site.startDate || '2024-01-01') + '">' + daysSince + '</b> ' + esc(t(lang, 'home.days')) + '</span>\n' +
  '</div>\n' +
  '</section>'
}

/* ---------------- 作品 ---------------- */
function pageWorks(lang, mode) {
  const isGames = mode === 'games'
  const list = works.filter((w) => (pick(w, lang).data.type === 'game') === isGames)
  const cats = []
  list.forEach((w) => { const c = pick(w, lang).data.category; if (c && !cats.includes(c)) cats.push(c) })
  const tab = (href, label, on) => '<a href="' + href + '"' + (on ? ' class="is-on" aria-current="page"' : '') + '>' + esc(label) + '</a>'
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'works.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,88px)">' + esc(t(lang, 'works.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, isGames ? 'works.leadGames' : 'works.lead')) + '</p></div>' +
    '<div class="works-bar"><div class="seg">' + tab(urlFor('works', lang), t(lang, 'works.tabApps'), !isGames) + tab(urlFor('workGames', lang), t(lang, 'works.tabGames'), isGames) + '</div>' +
    (isGames ? '<a class="btn btn-sm" href="' + urlFor('games', lang) + '">' + esc(t(lang, 'works.playCta')) + ICON.arrow + '</a>' : '') + '</div>' +
    '<div class="filter-bar" data-filter-bar><button class="filter-btn is-on" data-filter="all">' + esc(t(lang, 'works.all')) + '</button>' +
    cats.map((c) => '<button class="filter-btn" data-filter="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div>' +
    '<div class="works-grid">' + list.map((w, i) => workCard(lang, w, i)).join('') + '</div></div>'
}

function pageWork(lang, w, prev, next) {
  const e = pick(w, lang)
  const d = e.data
  const aside = []
  if (d.year) aside.push('<div class="aside-block"><dt>' + esc(t(lang, 'works.year')) + '</dt><dd>' + esc(d.year) + '</dd></div>')
  if (d.role) aside.push('<div class="aside-block"><dt>' + esc(t(lang, 'works.role')) + '</dt><dd>' + esc(d.role) + '</dd></div>')
  if (Array.isArray(d.stack) && d.stack.length) aside.push('<div class="aside-block"><dt>' + esc(t(lang, 'works.stack')) + '</dt><dd><ul>' + d.stack.map((s) => '<li class="chip">' + esc(s) + '</li>').join('') + '</ul></dd></div>')
  if (d.link) {
    const parts = String(d.link).split('|')
    const label = parts.length > 1 ? parts[0].trim() : t(lang, 'works.visit')
    const href = parts.length > 1 ? parts[1].trim() : parts[0].trim()
    aside.push('<div class="aside-block"><dt>' + esc(t(lang, 'works.link')) + '</dt><dd><a class="btn btn-sm" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + ICON.arrow + '</a></dd></div>')
  }
  const nav = []
  if (prev) nav.push('<a href="' + urlFor('work', lang, prev.slug) + '"><span>' + esc(t(lang, 'works.prev')) + '</span><b>' + esc(pick(prev, lang).data.title) + '</b></a>')
  if (next) nav.push('<a class="next" href="' + urlFor('work', lang, next.slug) + '"><span>' + esc(t(lang, 'works.next')) + '</span><b>' + esc(pick(next, lang).data.title) + '</b></a>')
  return '<div class="work-hero wrap"><div class="shot"><img src="' + BASE + esc(d.cover || '/assets/img/hero.jpg') + '" alt="' + esc(d.title) + '"></div>' +
    '<div class="work-title-row"><div><div class="eyebrow">' + esc(d.category || '') + ' · ' + esc(d.year || '') + '</div><h1>' + esc(d.title) + '</h1>' +
    (d.summary ? '<p class="work-lead">' + esc(d.summary) + '</p>' : '') + '</div>' +
    '<a class="btn" href="' + urlFor('works', lang) + '">← ' + esc(t(lang, 'nav.works')) + '</a></div>' +
    '<div class="work-layout"><aside class="work-aside">' + aside.join('') + '</aside><div><article class="prose">' + e.html + '</article>' +
    (nav.length ? '<div class="post-nav">' + nav.join('') + '</div>' : '') + '</div></div></div>'
}

/* ---------------- 笔记 / 杂谈 ---------------- */
function pageNotes(lang) {
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'notes.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,84px)">' + esc(t(lang, 'notes.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'notes.lead')) + '</p></div>' +
    '<div class="post-list">' + notes.map((n) => postRow(lang, n, 'note')).join('') + '</div></div>'
}

function articleHead(lang, d, kicker, cover) {
  return '<div class="wrap article-head"><div class="article-head-in"><div class="eyebrow">' + esc(kicker) + '</div>' +
    '<h1>' + esc(d.title) + '</h1>' +
    '<div class="article-meta"><span>' + esc(d.date || '') + '</span><i class="dot"></i><span>' + esc(t(lang, 'notes.read')) + ' ' + readMinutes(d.body || '') + ' ' + esc(t(lang, 'note.min')) + '</span>' +
    (Array.isArray(d.tags) && d.tags.length ? '<i class="dot"></i><span>' + d.tags.map((x) => '#' + esc(x)).join(' ') + '</span>' : '') + '</div>' +
    (cover ? '<div class="article-cover"><img src="' + BASE + esc(cover) + '" alt="' + esc(d.title) + '"></div>' : '') +
    '</div></div>'
}

function readMinutes(text) {
  const cjk = (String(text).match(/[\u4e00-\u9fa5]/g) || []).length
  const words = String(text).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(cjk / 320 + words / 200))
}

function pageNote(lang, n, prev, next) {
  const e = pick(n, lang)
  const nav = []
  if (prev) nav.push('<a href="' + urlFor('note', lang, prev.slug) + '"><span>' + esc(t(lang, 'works.prev')) + '</span><b>' + esc(pick(prev, lang).data.title) + '</b></a>')
  if (next) nav.push('<a class="next" href="' + urlFor('note', lang, next.slug) + '"><span>' + esc(t(lang, 'works.next')) + '</span><b>' + esc(pick(next, lang).data.title) + '</b></a>')
  const toc = e.toc && e.toc.length ? '<aside class="toc"><div class="toc-title">' + esc(t(lang, 'note.toc')) + '</div><ol>' +
    e.toc.map((x) => '<li class="lv' + x.level + '"><a href="#' + esc(x.id) + '">' + esc(x.text) + '</a></li>').join('') + '</ol></aside>' : ''
  return articleHead(lang, e.data, t(lang, 'nav.notes')) +
    '<div class="wrap"><div class="article-layout"><article class="prose">' + e.html + '</article>' + toc + '</div>' +
    (nav.length ? '<div class="post-nav">' + nav.join('') + '</div>' : '') +
    '<div class="article-foot"><a class="btn btn-sm" href="' + urlFor('notes', lang) + '">← ' + esc(t(lang, 'nav.notes')) + '</a><a class="btn btn-sm" href="#main">' + esc(t(lang, 'note.top')) + '</a></div></div>'
}

function pageMisc(lang) {
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'misc.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,84px)">' + esc(t(lang, 'misc.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'misc.lead')) + '</p>' +
    '<div style="display:flex;gap:10px;margin-top:20px"><a class="btn btn-sm" href="' + urlFor('archive', lang) + '">' + esc(t(lang, 'nav.archive')) + '</a>' +
    '<a class="btn btn-sm" href="' + urlFor('tags', lang) + '">' + esc(t(lang, 'nav.tags')) + '</a></div></div>' +
    '<div class="post-list">' + misc.map((m) => postRow(lang, m, 'post')).join('') + '</div></div>'
}

function pagePost(lang, m, prev, next) {
  const e = pick(m, lang)
  const d = e.data
  const nav = []
  if (prev) nav.push('<a href="' + urlFor('post', lang, prev.slug) + '"><span>' + esc(t(lang, 'works.prev')) + '</span><b>' + esc(pick(prev, lang).data.title) + '</b></a>')
  if (next) nav.push('<a class="next" href="' + urlFor('post', lang, next.slug) + '"><span>' + esc(t(lang, 'works.next')) + '</span><b>' + esc(pick(next, lang).data.title) + '</b></a>')
  const toc = e.toc && e.toc.length ? '<aside class="toc"><div class="toc-title">' + esc(t(lang, 'note.toc')) + '</div><ol>' +
    e.toc.map((x) => '<li class="lv' + x.level + '"><a href="#' + esc(x.id) + '">' + esc(x.text) + '</a></li>').join('') + '</ol></aside>' : ''
  return articleHead(lang, d, t(lang, 'nav.misc'), d.cover) +
    '<div class="wrap"><div class="article-layout"><article class="prose">' + e.html + '</article>' + toc + '</div>' +
    (nav.length ? '<div class="post-nav">' + nav.join('') + '</div>' : '') +
    '<div class="article-foot"><a class="btn btn-sm" href="' + urlFor('misc', lang) + '">← ' + esc(t(lang, 'nav.misc')) + '</a><a class="btn btn-sm" href="#main">' + esc(t(lang, 'note.top')) + '</a></div></div>'
}

/* ---------------- 归档 / 标签 ---------------- */
function archiveRows(lang) {
  const rows = []
  works.forEach((w) => { const d = pick(w, lang).data; rows.push({ date: String(d.year || '') + '-01-01', y: String(d.year || ''), title: d.title, kind: t(lang, 'nav.works'), href: urlFor('work', lang, w.slug) }) })
  notes.forEach((n) => { const d = pick(n, lang).data; rows.push({ date: d.date || '', y: String(d.date || '').slice(0, 4), title: d.title, kind: t(lang, 'nav.notes'), href: urlFor('note', lang, n.slug) }) })
  misc.forEach((m) => { const d = pick(m, lang).data; rows.push({ date: d.date || '', y: String(d.date || '').slice(0, 4), title: d.title, kind: t(lang, 'nav.misc'), href: urlFor('post', lang, m.slug) }) })
  return rows.sort((a, b) => String(b.date).localeCompare(String(a.date)))
}

function pageArchive(lang) {
  const rows = archiveRows(lang)
  const years = []
  rows.forEach((r) => { if (!years.includes(r.y)) years.push(r.y) })
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'archive.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,84px)">' + esc(t(lang, 'archive.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'archive.lead')) + '</p></div>' +
    '<div class="timeline" style="padding-bottom:clamp(40px,6vw,80px)">' +
    years.map((y) => '<section class="year-group"><h2><span>' + esc(y) + '</span></h2>' +
      rows.filter((r) => r.y === y).map((r) => '<div class="tl-row"><time>' + esc(String(r.date).slice(0, 10)) + '</time><a href="' + r.href + '">' + esc(r.title) + '</a><span class="tl-kind">' + esc(r.kind) + '</span></div>').join('') +
      '</section>').join('') + '</div></div>'
}

function tagList(lang) {
  const map = new Map()
  const add = (name) => { if (!name) return; map.set(name, (map.get(name) || 0) + 1) }
  misc.forEach((m) => { const d = pick(m, lang).data; (Array.isArray(d.tags) ? d.tags : []).forEach(add) })
  notes.forEach((n) => { const d = pick(n, lang).data; (Array.isArray(d.tags) ? d.tags : []).forEach(add) })
  works.forEach((w) => { const d = pick(w, lang).data; (Array.isArray(d.stack) ? d.stack : []).forEach((s) => add(String(s).toLowerCase())) })
  return Array.from(map.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

function pageTags(lang) {
  const tags = tagList(lang)
  const all = []
  const push = (tag, d, href) => all.push({ tag, title: d.title, summary: d.summary || '', href, date: d.date || d.year || '' })
  misc.forEach((m) => { const d = pick(m, lang).data; (Array.isArray(d.tags) ? d.tags : []).forEach((tg) => push(tg, d, urlFor('post', lang, m.slug))) })
  notes.forEach((n) => { const d = pick(n, lang).data; (Array.isArray(d.tags) ? d.tags : []).forEach((tg) => push(tg, d, urlFor('note', lang, n.slug))) })
  works.forEach((w) => { const d = pick(w, lang).data; (Array.isArray(d.stack) ? d.stack : []).forEach((s) => push(String(s).toLowerCase(), d, urlFor('work', lang, w.slug))) })
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'tags.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,84px)">' + esc(t(lang, 'tags.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'tags.lead')) + '</p>' +
    '<div class="tag-cloud tag-hero" style="margin-top:26px">' +
    tags.map((x) => '<a class="tag' + (x.count > 2 ? ' big' : '') + '" href="#' + esc(slugify(x.name)) + '">#' + esc(x.name) + '<span class="n">' + x.count + '</span></a>').join('') +
    '</div></div>' +
    tags.map((x) => '<section class="tag-results" id="' + esc(slugify(x.name)) + '"><h2>#' + esc(x.name) + '</h2><div class="post-list">' +
      all.filter((r) => r.tag === x.name).map((r) => '<a class="post-row" href="' + r.href + '"><time>' + esc(String(r.date).slice(0, 10)) + '</time><div><h3>' + esc(r.title) + '</h3><p>' + esc(r.summary) + '</p></div><span class="arrow">' + ICON.arrow + '</span></a>').join('') +
      '</div></section>').join('') + '</div>'
}

/* ---------------- 游戏 ---------------- */
function pageGames(lang) {
  const tabs = [
    { k: '2048', n: t(lang, 'games.tab2048') },
    { k: 'snake', n: t(lang, 'games.tabSnake') },
    { k: 'memory', n: t(lang, 'games.tabMemory') }
  ]
  const tabHtml = tabs.map((x, i) => '<button class="game-tab' + (i === 0 ? ' is-on' : '') + '" data-game-tab="' + x.k + '">' + esc(x.n) + '</button>').join('')
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'games.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,84px)">' + esc(t(lang, 'games.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'games.lead')) + '</p></div>' +
    '<div class="games-shell" style="margin-bottom:clamp(40px,6vw,80px)"><div class="game-tabs">' + tabHtml + '</div>' +
    '<div class="game-stage is-on" data-game-stage="2048"><div class="game-top">' +
    '<span class="stat-inline">' + esc(t(lang, 'games.score')) + ' <b data-score="2048">0</b></span>' +
    '<span class="stat-inline">' + esc(t(lang, 'games.best')) + ' <b data-best="2048">0</b></span>' +
    '<span class="game-toast" data-status="2048" style="opacity:0"></span>' +
    '<button class="btn btn-sm" data-restart="2048" style="margin-left:auto">' + esc(t(lang, 'games.restart')) + '</button></div>' +
    '<p class="game-hint" style="margin:0 0 16px">' + esc(t(lang, 'games.hint2048')) + '</p>' +
    '<div class="game-board-wrap"><div id="board2048"></div></div></div>' +
    '<div class="game-stage" data-game-stage="snake"><div class="game-top">' +
    '<span class="stat-inline">' + esc(t(lang, 'games.score')) + ' <b data-score="snake">0</b></span>' +
    '<span class="stat-inline">' + esc(t(lang, 'games.best')) + ' <b data-best="snake">0</b></span>' +
    '<span class="game-toast" data-status="snake" style="opacity:0"></span>' +
    '<button class="btn btn-sm" data-restart="snake" style="margin-left:auto">' + esc(t(lang, 'games.restart')) + '</button></div>' +
    '<p class="game-hint" style="margin:0 0 16px">' + esc(t(lang, 'games.hintSnake')) + '</p>' +
    '<div class="game-board-wrap"><canvas id="snake-canvas" width="440" height="440" aria-label="snake"></canvas></div></div>' +
    '<div class="game-stage" data-game-stage="memory"><div class="game-top">' +
    '<span class="stat-inline">' + esc(t(lang, 'games.moves')) + ' <b data-moves="memory">0</b></span>' +
    '<span class="stat-inline">' + esc(t(lang, 'games.time')) + ' <b data-time="memory">0:00</b></span>' +
    '<span class="game-toast" data-status="memory" style="opacity:0"></span>' +
    '<button class="btn btn-sm" data-restart="memory" style="margin-left:auto">' + esc(t(lang, 'games.restart')) + '</button></div>' +
    '<p class="game-hint" style="margin:0 0 16px">' + esc(t(lang, 'games.hintMemory')) + '</p>' +
    '<div class="game-board-wrap"><div class="memory-wrap" id="memory-grid"></div></div></div>' +
    '</div></div>'
}

/* ---------------- 画廊 ---------------- */
const GALLERY = [
  { src: '/assets/img/gallery/g1.jpg', name: 'Aurora Drift', meta: 'gradient field' },
  { src: '/assets/img/gallery/g2.jpg', name: 'Night Grid', meta: 'dot matrix' },
  { src: '/assets/img/gallery/g3.jpg', name: 'Contour', meta: 'concentric lines' },
  { src: '/assets/img/gallery/g4.jpg', name: 'Prism', meta: 'blurred bands' },
  { src: '/assets/img/gallery/g5.jpg', name: 'Static', meta: 'fractal noise' },
  { src: '/assets/img/gallery/g6.jpg', name: 'Arc', meta: 'swept arcs' }
]

function pageGallery(lang) {
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'gallery.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,88px)">' + esc(t(lang, 'gallery.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'gallery.lead')) + '</p></div>' +
    '<div class="gallery-grid" data-gallery>' +
    GALLERY.map((g, i) => '<figure class="g-item" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(g.name) + '">' +
      '<img src="' + BASE + g.src + '" alt="' + esc(g.name) + '" loading="lazy">' +
      '<figcaption><span>' + esc(g.name) + '</span><i>' + esc(g.meta) + '</i></figcaption></figure>').join('') +
    '</div>' +
    '<p class="gallery-hint">' + esc(t(lang, 'gallery.hint')) + '</p>' +
    '<div class="lightbox" data-lightbox hidden><div class="lb-inner"><img data-lb-img alt=""><div class="lb-cap" data-lb-cap></div></div>' +
    '<button class="lb-btn lb-close" data-lb-close aria-label="close">×</button>' +
    '<button class="lb-btn lb-prev" data-lb-prev aria-label="prev">‹</button>' +
    '<button class="lb-btn lb-next" data-lb-next aria-label="next">›</button></div></div>'
}

/* ---------------- 音乐 ---------------- */
const TRACKS = [
  { name: 'Night Walk', meta: 'lo-fi · 84 bpm' },
  { name: 'Stardust', meta: 'arpeggio · 108 bpm' },
  { name: 'Rain on Glass', meta: 'ambient · 66 bpm' }
]

function pageMusic(lang) {
  const t0 = TRACKS[0]
  return '<div class="wrap"><div class="page-head"><div class="eyebrow">' + esc(t(lang, 'music.eyebrow')) + '</div>' +
    '<h1 class="display" style="font-size:clamp(40px,7vw,88px)">' + esc(t(lang, 'music.title')) + '</h1>' +
    '<p class="lead" style="margin-top:18px">' + esc(t(lang, 'music.lead')) + '</p></div>' +
    '<div class="music-card" data-player data-label-play="' + esc(t(lang, 'music.play')) + '" data-label-pause="' + esc(t(lang, 'music.pause')) + '" data-label-playing="' + esc(t(lang, 'music.playing')) + '" data-label-paused="' + esc(t(lang, 'music.paused')) + '">' +
    '<div class="m-art"><img src="' + BASE + '/assets/img/gallery/g4.jpg" alt="' + esc(t0.name) + '"><span class="m-disc"></span></div>' +
    '<div class="m-body"><div class="m-head"><div><div class="m-now" data-m-title>' + esc(t0.name) + '</div><div class="m-meta" data-m-meta>' + esc(t0.meta) + '</div></div><span class="m-state" data-m-state>' + esc(t(lang, 'music.paused')) + '</span></div>' +
    '<canvas class="m-wave" data-m-wave width="900" height="120"></canvas>' +
    '<div class="m-controls"><button class="m-btn" data-m-prev aria-label="prev">' + esc(t(lang, 'music.prev')) + '</button>' +
    '<button class="m-play" data-m-play aria-label="play"><span data-m-icon>' + esc(t(lang, 'music.play')) + '</span></button>' +
    '<button class="m-btn" data-m-next aria-label="next">' + esc(t(lang, 'music.next')) + '</button>' +
    '<label class="m-vol"><span>' + esc(t(lang, 'music.volume')) + '</span><input type="r
