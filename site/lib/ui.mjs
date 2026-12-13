/* Juju · UI 层 v4 —— CANDY PLANET / 软糖星球
 * 图标 / 贴纸 / head / 顶栏 / 页脚 / 看板娘 / 页面骨架
 * 设计语言：二次元可爱 × 粉彩糖果 × 贴纸拼贴 × 弹性动效
 */
import { site, esc, t, LANGS, DEFAULT_LANG, LANG_NAME, LANG_CODE, BASE, notes, misc, works, novels, pick } from './content.mjs'

/* ---------- 路由 ---------- */
export function U(kind, lang, slug) {
  const p = lang === DEFAULT_LANG ? '' : '/' + lang
  const map = {
    gate: '/', home: '/home/', software: '/software/', work: '/software/' + slug + '/',
    games: '/games/', music: '/music/', gallery: '/gallery/',
    novels: '/novels/', novel: slug ? '/novels/' + slug + '/' : '/novels/',
    notes: '/notes/', note: slug ? '/notes/' + slug + '/' : '/notes/', about: '/about/'
  }
  return BASE + p + (map[kind] || '/')
}
export function altList(pathRest) {
  return LANGS.map((l) => ({ lang: l, href: (l === DEFAULT_LANG ? '' : '/' + l) + (pathRest || '/') }))
}

/* ---------- 文案兜底 ---------- */
export function TT(lang, key, fallback) {
  const v = t(lang, key)
  return v && v !== key ? v : fallback
}

/* ---------- 全站搜索数据（每页内嵌，保证任意页面可搜） ---------- */
const arr = (v) => (Array.isArray(v) ? v : v ? [v] : [])
export function searchData(lang) {
  const posts = [
    ...notes.map((p) => ({ ...p, kind: 'note' })),
    ...misc.map((p) => ({ ...p, kind: 'misc' }))
  ]
  return {
    posts: posts.map((row) => {
      const d = pick(row, lang) || {}
      const data = d.data || {}
      return {
        t: data.title || row.slug, s: data.summary || '', d: data.date || '',
        u: U('note', lang, row.slug), k: row.kind === 'misc' ? '随笔' : '笔记'
      }
    }),
    works: works.map((w) => {
      const d = (pick(w, lang) || {}).data || {}
      return { t: d.title || w.slug, s: d.summary || '', d: d.year || '', u: U('work', lang, w.slug), k: d.category || '软件' }
    }),
    novels: novels.map((n) => {
      const d = (pick(n, lang) || {}).data || {}
      return {
        t: d.title || n.slug, s: d.summary || '', d: d.date || '',
        u: U('novel', lang, n.slug), k: '小说'
      }
    })
  }
}

/* ---------- 图标 ---------- */
const s = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"'
export const ICON = {
  arrow: '<svg viewBox="0 0 24 24" ' + s + '><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  arrowUp: '<svg viewBox="0 0 24 24" ' + s + '><path d="M7 17 17 7M9 7h8v8"/></svg>',
  enter: '<svg viewBox="0 0 24 24" ' + s + '><path d="M5 12h12M13 6l6 6-6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" ' + s + '><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
  sun: '<svg viewBox="0 0 24 24" ' + s + '><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" ' + s + '><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>',
  menu: '<svg viewBox="0 0 24 24" ' + s + '><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg viewBox="0 0 24 24" ' + s + '><path d="m6 6 12 12M18 6 6 18"/></svg>',
  spark: '<svg viewBox="0 0 24 24" ' + s + '><path d="M12 2.5 13.9 9l6.6 2-6.6 2-1.9 6.5L10.1 13l-6.6-2 6.6-2L12 2.5Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" ' + s + '><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/></svg>',
  home: '<svg viewBox="0 0 24 24" ' + s + '><path d="m3 10.5 9-7 9 7V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/></svg>',
  code: '<svg viewBox="0 0 24 24" ' + s + '><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg>',
  game: '<svg viewBox="0 0 24 24" ' + s + '><path d="M7 8h10a4 4 0 0 1 4 4v1a3.5 3.5 0 0 1-6.3 2.1L13.5 14h-3L9 15.1A3.5 3.5 0 0 1 3 13v-1a4 4 0 0 1 4-4Z"/><path d="M7.5 10.5v3M6 12h3M15.5 11h.01M17.5 13h.01"/></svg>',
  music: '<svg viewBox="0 0 24 24" ' + s + '><path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>',
  book: '<svg viewBox="0 0 24 24" ' + s + '><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/></svg>',
  note: '<svg viewBox="0 0 24 24" ' + s + '><path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M15 3v5h4M8 12h8M8 16h6"/></svg>',
  image: '<svg viewBox="0 0 24 24" ' + s + '><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 18 5-5 3.5 3.5L16 13l4 4"/></svg>',
  user: '<svg viewBox="0 0 24 24" ' + s + '><circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
  github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.1.39-2 1.03-2.7-.1-.25-.45-1.28.1-2.67 0 0 .84-.27 2.75 1.03a9.4 9.4 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.39.2 2.42.1 2.67.64.7 1.03 1.6 1.03 2.7 0 3.85-2.35 4.7-4.58 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
  bili: '<svg viewBox="0 0 24 24" ' + s + '><rect x="3" y="7" width="18" height="13" rx="4"/><path d="M8 3l3 3M16 3l-3 3M9.5 12v3M14.5 12v3"/></svg>',
  mail: '<svg viewBox="0 0 24 24" ' + s + '><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
  globe: '<svg viewBox="0 0 24 24" ' + s + '><circle cx="12" cy="12" r="9"/><path d="M3.5 12h17M12 3.2c2.6 2.7 2.6 15 0 17.6M12 3.2c-2.6 2.7-2.6 15 0 17.6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.6" height="14" rx="1.4"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.4"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h2.4v14H7zM19 5.6v12.8L10 12l9-6.4Z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14.6 5H17v14h-2.4zM5 5.6v12.8L14 12 5 5.6Z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" ' + s + '><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3.2 2"/></svg>',
  tag: '<svg viewBox="0 0 24 24" ' + s + '><path d="M20 12.6 12.6 20 4 11.4V4h7.4L20 12.6Z"/><circle cx="8" cy="8" r="1.3"/></svg>',
  coin: '<svg viewBox="0 0 24 24" ' + s + '><ellipse cx="12" cy="7" rx="7" ry="3.2"/><path d="M5 7v10c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2V7"/><path d="M5 12c0 1.8 3.1 3.2 7 3.2s7-1.4 7-3.2"/></svg>',
  download: '<svg viewBox="0 0 24 24" ' + s + '><path d="M12 3v12M7 11l5 5 5-5M4 20h16"/></svg>'
}

/* ---------- 贴纸 ---------- */
const st = (body) => '<svg viewBox="0 0 64 64" aria-hidden="true" fill="currentColor" stroke="#fff" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + body + '</svg>'
export const STICKER = {
  star: st('<path d="M32 5 39 23 58 24 43 36 48 55 32 45 16 55 21 36 6 24 25 23Z"/>'),
  heart: st('<path d="M32 55S7 40 7 24c0-9 7-15 15-15 5 0 9 3 10 7 1-4 5-7 10-7 8 0 15 6 15 15 0 16-25 31-25 31Z"/>'),
  cloud: st('<path d="M16 47h32a11 11 0 0 0 1-22 15 15 0 0 0-28-4 12 12 0 0 0-5 26Z"/>'),
  bow: st('<path d="M32 32C20 16 8 18 8 28c0 8 9 12 24 4Zm0 0c12-16 24-14 24-4 0 8-9 12-24 4Z"/><circle cx="32" cy="32" r="6"/>'),
  candy: st('<rect x="20" y="22" width="24" height="20" rx="5"/><path d="M20 22 7 14v36l13-8Zm24 0 13-8v36l-13-8Z"/>'),
  paw: st('<ellipse cx="32" cy="41" rx="16" ry="12"/><circle cx="15" cy="26" r="6"/><circle cx="26" cy="18" r="6"/><circle cx="38" cy="18" r="6"/><circle cx="49" cy="26" r="6"/>'),
  sparkle: st('<path d="M32 4 38 26 60 32 38 38 32 60 26 38 4 32 26 26Z"/>'),
  flower: st('<circle cx="32" cy="14" r="10"/><circle cx="50" cy="32" r="10"/><circle cx="32" cy="50" r="10"/><circle cx="14" cy="32" r="10"/><circle cx="32" cy="32" r="7"/>')
}
const piece = (name, cls, style) => '<span class="stk stk-' + cls + '" style="' + style + '">' + STICKER[name] + '</span>'

export function stickerField() {
  const defs = [
    ['star', 'star', '--x:5%;--y:17%;--r:-16deg;--d:0s;--z:1.15'],
    ['heart', 'heart', '--x:93%;--y:13%;--r:14deg;--d:.7s;--z:.95'],
    ['cloud', 'cloud', '--x:88%;--y:47%;--r:-8deg;--d:1.4s;--z:.9'],
    ['candy', 'candy', '--x:7%;--y:62%;--r:18deg;--d:2.1s;--z:1.05'],
    ['sparkle', 'sparkle', '--x:95%;--y:78%;--r:-12deg;--d:1.1s;--z:.85'],
    ['paw', 'paw', '--x:14%;--y:88%;--r:12deg;--d:1.8s;--z:.8'],
    ['flower', 'flower', '--x:78%;--y:91%;--r:-20deg;--d:.4s;--z:.7'],
    ['bow', 'bow', '--x:26%;--y:7%;--r:10deg;--d:2.5s;--z:.75']
  ]
  return '<div class="sticker-field" aria-hidden="true">' + defs.map((d) => piece(d[0], d[1], d[2])).join('') + '</div>'
}

export function gateStickers() {
  const defs = [
    ['heart', 'heart', '--x:18%;--y:30%;--r:-18deg;--d:.2s;--z:1.2'],
    ['star', 'star', '--x:82%;--y:24%;--r:16deg;--d:1.1s;--z:1.1'],
    ['candy', 'candy', '--x:76%;--y:66%;--r:-10deg;--d:.6s;--z:1'],
    ['paw', 'paw', '--x:24%;--y:70%;--r:14deg;--d:1.6s;--z:.9'],
    ['sparkle', 'sparkle', '--x:50%;--y:82%;--r:8deg;--d:.9s;--z:.8']
  ]
  return '<div class="gate-stickers" aria-hidden="true">' + defs.map((d) => piece(d[0], d[1], d[2])).join('') + '</div>'
}

export function headStickers() {
  return '<div class="head-stickers" aria-hidden="true">' +
    piece('sparkle', 'sparkle', '--x:96%;--y:2%;--r:14deg;--d:.3s;--z:1') +
    piece('flower', 'flower', '--x:89%;--y:76%;--r:-16deg;--d:1.3s;--z:.8') +
    '</div>'
}

const THEME_BOOT = "(function(){try{var t=localStorage.getItem('juju-theme');if(t!=='light'&&t!=='dark'){t='light'}document.documentElement.setAttribute('data-theme',t)}catch(e){}document.documentElement.classList.add('js')})()"

/* ---------- head ---------- */
export function head(o) {
  const lang = o.lang || DEFAULT_LANG
  const title = o.title ? o.title + ' · ' + site.brand : site.brand + ' · ' + (site.brandSub || 'Portfolio')
  const desc = o.desc || site.signature || ''
  const canonical = (site.site || '') + U(o.kind || 'home', lang, o.slug)
  const alts = altList(o.pathRest || '/').map((a) => '<link rel="alternate" hreflang="' + a.lang + '" href="' + esc((site.site || '') + a.href) + '">').join('') +
    '<link rel="alternate" hreflang="x-default" href="' + esc((site.site || '') + '/') + '">'
  const og = o.cover ? esc(site.site + o.cover) : esc(site.site + '/assets/img/avatar.jpg')
  return '<!doctype html>\n<html lang="' + lang + '" data-theme="light">\n<head>\n' +
    '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
    '<title>' + esc(title) + '</title>\n' +
    '<meta name="description" content="' + esc(desc) + '">\n' +
    '<meta name="theme-color" content="#fff8fc">\n' +
    '<link rel="canonical" href="' + esc(canonical) + '">\n' + alts + '\n' +
    '<link rel="icon" href="' + BASE + '/assets/img/favicon-32.png" sizes="32x32">\n' +
    '<link rel="apple-touch-icon" href="' + BASE + '/assets/img/apple-touch-icon.png">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&family=Nunito:wght@400;600;700;800;900&family=Zen+Maru+Gothic:wght@500;700;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">\n' +
    '<meta property="og:type" content="' + (o.kind === 'note' || o.kind === 'work' || o.kind === 'novel' ? 'article' : 'website') + '">\n' +
    '<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n' +
    '<meta property="og:image" content="' + og + '">\n<meta name="twitter:card" content="summary_large_image">\n' +
    '<link rel="stylesheet" href="' + BASE + '/assets/css/site.css">\n' +
    '<script>' + THEME_BOOT + '</script>\n</head>\n<body class="' + esc(o.bodyClass || '') + '" data-page="' + esc(o.active || 'home') + '">'
}

/* ---------- 顶栏 ---------- */
const NAV = [
  ['home', 'home'], ['software', 'code'], ['games', 'game'], ['music', 'music'],
  ['novel', 'book'], ['notes', 'note'], ['gallery', 'image'], ['about', 'user']
]
function navLabel(lang, key, zh) {
  const map = {
    zh: { home: '主页', software: '软件', games: '游戏', music: '音乐', novel: '小说', notes: '笔记', gallery: '画廊', about: '关于' },
    en: { home: 'Home', software: 'Apps', games: 'Games', music: 'Music', novel: 'Stories', notes: 'Notes', gallery: 'Gallery', about: 'About' },
    ja: { home: 'ホーム', software: '作品', games: 'ゲーム', music: '音楽', novel: '小説', notes: 'ノート', gallery: 'ギャラリー', about: 'プロフィール' },
    ru: { home: 'Главная', software: 'Программы', games: 'Игры', music: 'Музыка', novel: 'Истории', notes: 'Заметки', gallery: 'Галерея', about: 'Обо мне' },
    de: { home: 'Start', software: 'Apps', games: 'Spiele', music: 'Musik', novel: 'Geschichten', notes: 'Notizen', gallery: 'Galerie', about: 'Über' }
  }
  return (map[lang] || map.zh)[key] || zh
}

export function topbar(lang, active) {
  const nav = NAV.map(([k, ic], i) => '<a class="nav-link' + (active === k ? ' is-active' : '') + '" href="' + esc(U(k, lang)) + '"' + (active === k ? ' aria-current="page"' : '') + ' style="--i:' + i + '"><span class="nav-ic">' + ICON[ic] + '</span><span>' + esc(navLabel(lang, k)) + '</span></a>').join('')
  const langs = LANGS.map((l) => '<a class="lang-item' + (l === lang ? ' is-active' : '') + '" href="' + esc(U(active || 'home', l)) + '" hreflang="' + l + '" lang="' + l + '"><i>' + LANG_CODE[l] + '</i><span>' + LANG_NAME[l] + '</span></a>').join('')
  const menu = '<details class="nav-menu"><summary aria-label="menu">' + ICON.menu + '</summary><div class="nav-panel">' +
    NAV.map(([k]) => '<a href="' + esc(U(k, lang)) + '"' + (active === k ? ' class="is-active"' : '') + '>' + esc(navLabel(lang, k)) + '</a>').join('') + '</div></details>'
  return '<a class="skip" href="#main">跳到正文</a>' +
    '<div class="scroll-progress" data-progress aria-hidden="true"><i></i></div>' +
    '<header class="topbar" data-topbar><div class="tb-inner">' +
    '<a class="brand" href="' + esc(U('home', lang)) + '"><span class="brand-ava"><img src="' + BASE + '/assets/img/avatar.jpg" alt="" width="42" height="42"></span>' +
    '<span class="brand-txt"><b>' + esc(site.brand) + '</b><i>' + esc(site.brandSub || '') + '</i></span></a>' +
    '<nav class="nav" aria-label="main">' + nav + '</nav>' + menu +
    '<div class="tb-right">' +
    '<span class="pill"><span class="dot"></span>' + esc(TT(lang, 'nav.status', '在线 · 可接活')) + '</span>' +
    '<button class="icon-btn" type="button" data-search-open aria-label="search">' + ICON.search + '<kbd>⌘K</kbd></button>' +
    '<button class="icon-btn" type="button" data-theme-toggle aria-label="theme">' + ICON.sun + ICON.moon + '</button>' +
    '<details class="lang-menu"><summary class="lang-btn">' + ICON.globe + '<span>' + (LANG_CODE[lang] || 'ZH') + '</span></summary>' +
    '<div class="lang-panel">' + langs + '</div></details>' +
    '</div></div></header>' +
    '<div class="search-layer" data-search hidden><div class="search-box" role="dialog" aria-modal="true" aria-label="search">' +
    '<div class="search-head">' + ICON.search + '<input type="search" placeholder="' + esc(TT(lang, 'home.searchHint', '搜标题、标签、正文…')) + '" data-search-input autocomplete="off"><button class="icon-btn" type="button" data-search-close aria-label="close">' + ICON.close + '</button></div>' +
    '<div class="search-results" data-search-results></div>' +
    '<div class="search-foot">↑↓ 选择 · ↵ 打开 · esc 关闭</div></div></div>'
}

/* ---------- 页脚 ---------- */
export function footer(lang) {
  const y = new Date().getFullYear()
  const nav = NAV.map(([k]) => '<a href="' + esc(U(k, lang)) + '">' + esc(navLabel(lang, k)) + '</a>').join('')
  const social = (site.links || []).map((l) => {
    const ic = /github/i.test(l.label) ? ICON.github : /bili/i.test(l.label) ? ICON.bili : ICON.mail
    return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + ic + '<span>' + esc(l.label) + '</span></a>'
  }).join('')
  return '<footer class="foot"><div class="foot-inner">' +
    '<div class="foot-brand"><div class="foot-mark">' + esc(site.brand) + '<i>.</i></div>' +
    '<p>' + esc(site.signature || '') + '</p>' +
    '<div class="foot-social">' + social + '</div></div>' +
    '<div class="foot-col"><h3>' + esc(TT(lang, 'footer.navTitle', '导航')) + '</h3><div class="foot-nav">' + nav + '</div></div>' +
    '<div class="foot-col"><h3>' + esc(TT(lang, 'footer.findTitle', '找到我')) + '</h3>' + (site.email ? '<a class="foot-mail" href="mailto:' + esc(site.email) + '">' + esc(site.email) + '</a>' : '') +
    '<span class="foot-note">' + esc(site.location || '') + ' · ' + esc(TT(lang, 'nav.status', '在线 · 可接活')) + '</span></div>' +
    '</div><div class="foot-base"><span>© ' + y + ' ' + esc(site.name) + ' · All rights reserved.</span><span>MADE WITH <b>♥</b> · ZERO DEPENDENCY</span></div></footer>'
}

/* ---------- 看板娘 ---------- */
const MASCOT_LINES = {
  zh: ['今天也写一点点吧。', '这个角落我负责看着。', '要不要去翻翻笔记？', '拖我换个位置也行。', '双击我，换个姿势。', '夜深了，记得喝水。', '写不出来就先跑起来。', '故事那页更新了哦。'],
  en: ['One small thing today.', 'I am guarding this corner.', 'Try the notes page?', 'You can drag me around.', 'Double-click for a new pose.', 'Drink some water, okay?'],
  ja: ['今日も少しだけ。', 'この角落はわたしが見てる。', 'ノートも読んでみる？', 'ドラッグで動かせるよ。', 'ダブルクリックでポーズ。'],
  ru: ['Хоть немного сегодня.', 'Я слежу за этим углом.', 'Загляни в заметки?', 'Меня можно перетащить.', 'Двойной клик — новая поза.'],
  de: ['Heute auch ein bisschen.', 'Ich passe auf diese Ecke auf.', 'Schon in den Notizen?', 'Zieh mich einfach weg.', 'Doppelklick für eine Pose.']
}
export function mascotMarkup(lang) {
  const lines = MASCOT_LINES[lang] || MASCOT_LINES.zh
  const hint = { zh: '我是小鲸，点我说话，拖我换位置，双击换姿势。', en: 'I am Kujira. Click to chat, drag me, double-click for a pose.', ja: 'クジラです。クリックで話す、ドラッグで移動、ダブルクリックでポーズ。', ru: 'Я Кудзира. Клик — поговорить, перетащи меня, двойной клик — поза.', de: 'Ich bin Kujira. Klick zum Reden, zieh mich, Doppelklick für eine Pose.' }[lang] || '点我说话。'
  return '<div class="mascot" id="mascot" data-lines="' + esc(JSON.stringify(lines)) + '" data-hint="' + esc(hint) + '" aria-label="mascot">' +
    '<button class="mascot-close" data-mascot-close type="button" aria-label="hide">' + ICON.close + '</button>' +
    '<div class="mascot-bubble" data-mascot-bubble><span></span></div>' +
    '<img class="mascot-img" src="' + BASE + '/assets/img/mascot.webp" alt="" width="414" height="760" draggable="false">' +
    '</div><button class="mascot-restore" data-mascot-restore type="button" hidden aria-label="show mascot">' + ICON.spark + '</button>'
}

/* ---------- 页面骨架 ---------- */
export function layout(o) {
  const lang = o.lang || DEFAULT_LANG
  const deco = '<div class="fx-layer" aria-hidden="true"><canvas data-stars></canvas><div class="fx-glow fx-glow-a"></div><div class="fx-glow fx-glow-b"></div><div class="fx-grid"></div></div>' +
    stickerField() + '<div class="cursor-dot" data-cursor aria-hidden="true"></div>'
  const payload = o.data || (o.raw ? null : searchData(lang))
  return head(o) + deco + (o.raw ? '' : topbar(lang, o.active)) +
    '<main id="main" data-page="' + esc(o.active || 'home') + '">' + o.body + '</main>' +
    footer(lang) + mascotMarkup(lang) +
    (payload ? '<script type="application/json" id="site-data">' + JSON.stringify(payload).replace(/</g, '\\u003c') + '</script>' : '') +
    '<script src="' + BASE + '/assets/js/site.js" defer></script>' +
    '<script src="' + BASE + '/assets/js/mascot.js" defer></script>' +
    (o.scripts || '') + '</body></html>'
}
