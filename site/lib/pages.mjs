/* Juju · 页面渲染 v4 —— CANDY PLANET / 软糖星球
 * 封面 / 主页 / 软件 / 游戏 / 音乐 / 小说 / 笔记 / 画廊 / 关于 / 404
 * 保留 games.js / music.js / gallery.js 所需的数据钩子
 */
import { site, esc, t, raw, notes, misc, works, novels, aboutOf, pick, DEFAULT_LANG, BASE } from './content.mjs'
import { U, ICON, layout, TT, gateStickers, headStickers, searchData } from './ui.mjs'

const arr = (v) => (Array.isArray(v) ? v : v ? [v] : [])
const fmt = (d) => String(d || '').slice(0, 10).replace(/-/g, '.')
const daysAlive = () => Math.max(1, Math.round((Date.now() - new Date(site.startDate || '2024-03-01').getTime()) / 864e5))

/* 文章合并（笔记 + 随笔） */
export function allPosts() {
  const rows = [
    ...notes.map((p) => ({ ...p, kind: 'note' })),
    ...misc.map((p) => ({ ...p, kind: 'misc' }))
  ]
  return rows.sort((a, b) => String(pick(b, DEFAULT_LANG).data.date || '').localeCompare(String(pick(a, DEFAULT_LANG).data.date || '')))
}
export function postAt(lang, row) {
  const d = pick(row, lang) || {}
  const data = d.data || {}
  return {
    slug: row.slug, kind: row.kind, html: d.html || '', toc: d.toc || [],
    title: data.title || row.slug, summary: data.summary || '', date: data.date || '',
    tags: arr(data.tags)
  }
}
export function novelAt(lang, row) {
  const d = pick(row, lang) || {}
  const data = d.data || {}
  return {
    slug: row.slug, html: d.html || '', toc: d.toc || [],
    title: data.title || row.slug, summary: data.summary || '', date: data.date || '',
    cover: data.cover || '', category: data.category || '', year: data.year || '',
    words: data.words || ''
  }
}

/* ---------- 封面 ---------- */
export function pageGate(lang) {
  const langs = ['zh', 'en', 'ja', 'ru', 'de'].map((l) => '<a href="' + esc(U('gate', l)) + '"' + (l === lang ? ' class="is-active"' : '') + '>' + esc(l.toUpperCase()) + '</a>').join('')
  const body =
    '<section class="gate">' +
      gateStickers() +
      '<div class="gate-aura" aria-hidden="true"><i class="ga-1"></i><i class="ga-2"></i><i class="ga-3"></i></div>' +
      '<div class="gate-orbit" aria-hidden="true"><span class="go-ring r1"></span><span class="go-ring r2"></span><span class="go-ring r3"></span><span class="go-core"></span><i class="go-sat s1"></i><i class="go-sat s2"></i><i class="go-sat s3"></i></div>' +
      '<header class="gate-top"><a class="gate-mark" href="' + esc(U('gate', lang)) + '"><img src="' + BASE + '/assets/img/avatar.jpg" alt="" width="36" height="36"><b>' + esc(site.brand) + '</b><span>STUDIO</span></a>' +
      '<div class="gate-langs">' + langs + '</div></header>' +
      '<div class="gate-core">' +
        '<p class="gate-kicker"><span></span>PORTFOLIO · EST. ' + String(site.startDate || '2024').slice(0, 4) + '</p>' +
        '<h1 class="gate-name"><span class="gn-line">' + esc(site.brand) + '<i>.</i></span></h1>' +
        '<p class="gate-role">' + esc(TT(lang, 'home.gateRole', site.role || site.brandSub)) + '</p>' +
        '<p class="gate-sign">' + esc(TT(lang, 'home.gateSign', site.signature || '')) + '</p>' +
        '<div class="gate-enter-wrap"><a class="gate-enter" href="' + esc(U('home', lang)) + '" data-enter><span class="ge-glow"></span><span class="ge-txt">' + esc(TT(lang, 'ui.enter', '进入')) + '</span><span class="ge-ic">' + ICON.enter + '</span></a></div>' +
        '<p class="gate-hint">' + esc(TT(lang, 'home.gateHint', '软件、游戏、音乐、小说、笔记、画廊，都在里面。')) + '</p>' +
      '</div>' +
      '<div class="gate-rail" aria-hidden="true"><span>SCROLL · EXPLORE · STAY</span><span>' + String(new Date().getFullYear()) + '</span></div>' +
      '<footer class="gate-bottom"><span><i class="gb-dot"></i>' + esc(TT(lang, 'home.gateFoot', '每天在长')) + ' · ' + daysAlive() + ' ' + esc(TT(lang, 'home.days', '天')) + '</span><span>NO TRACKING · NO ADS · HAND-MADE</span></footer>' +
    '</section>'
  return layout({ lang, active: 'gate', bodyClass: 'page-gate', body, raw: true, title: '', desc: site.signature, kind: 'gate' })
}

/* ---------- 跑马灯 ---------- */
function ribbon() {
  const items = ['OPEN FOR WORK', String(new Date().getFullYear()), 'HAND-MADE · ZERO DEPENDENCY', 'FIVE LANGUAGES', 'DESIGN × CODE', 'JUJU · STUDIO']
  const line = items.map((x) => '<span>' + x + '<i>✦</i></span>').join('')
  return '<div class="ribbon" aria-hidden="true"><div class="ribbon-track">' + line + line + line + '</div></div>'
}

/* ---------- 首页 ---------- */
export function pageHome(lang) {
  const posts = allPosts().slice(0, 3).map((p) => postAt(lang, p))
  const ws = works.slice(0, 2)
  const nvs = novels.slice(0, 2)
  const nowRaw = raw(lang, 'home.nowList') || []
  const nowList = nowRaw.length ? nowRaw : ['写点新东西']
  const stats = [
    [works.length, TT(lang, 'home.statWorks', '软件'), 'software'],
    ['03', TT(lang, 'home.statGames', '游戏'), 'games'],
    [novels.length, TT(lang, 'novel.shelf', '小说'), 'novel'],
    [allPosts().length, TT(lang, 'home.statNotes', '笔记'), 'notes'],
    ['06', TT(lang, 'home.statGallery', '画廊'), 'gallery']
  ]
  const body = '<div class="wrap">' +
    '<section class="hero">' +
      '<div class="hero-l">' +
        '<p class="eyebrow"><span class="dot"></span>' + esc(TT(lang, 'hero.badge', '第 3 年 · 独立开发中')) + '</p>' +
        '<h1 class="hero-title"><span class="ht-small">' + esc(TT(lang, 'home.hi', '你好，我是')) + '</span><span class="ht-big">' + esc(site.brand) + '<i>.</i></span></h1>' +
        '<p class="hero-lead">' + esc(TT(lang, 'home.gateSign', site.signature || '')) + '</p>' +
        '<div class="hero-cta"><a class="btn btn-solid" href="' + esc(U('software', lang)) + '">' + esc(TT(lang, 'home.ctaWork', '看看软件')) + ICON.arrow + '</a>' +
        '<a class="btn btn-ghost" href="' + esc(U('novel', lang)) + '">' + esc(TT(lang, 'novel.read', '读个故事')) + ICON.book + '</a></div>' +
        '<div class="hero-social">' + (site.links || []).map((l) => '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + ' ↗</a>').join('') + '</div>' +
      '</div>' +
      '<aside class="hero-r">' +
        '<div class="portrait-card"><span class="pc-ring"></span><div class="pc-sticker">HELLO ✦</div><img src="' + BASE + '/assets/img/avatar.jpg" alt="" width="220" height="220"><div class="pc-tag"><b>' + esc(site.name) + '</b><span>' + esc(site.role || '') + '</span></div></div>' +
        '<div class="now-card"><div class="now-top"><span><i class="live-dot"></i>' + esc(TT(lang, 'home.nowLabel', '现在')) + '</span><b class="now-clock" data-clock>--:--</b></div>' +
        '<ol class="now-list">' + nowList.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ol></div>' +
        '<div class="mini-note"><span>' + esc(TT(lang, 'home.uptimeLabel', '这个站已经活了')) + '</span><b data-days>' + daysAlive() + '</b><span>' + esc(TT(lang, 'home.days', '天')) + '</span></div>' +
      '</aside>' +
    '</section>' +
    ribbon() +
    '<section class="stats-strip">' + stats.map(([n, l, k], i) => '<a class="stat-cell" href="' + esc(U(k, lang)) + '" style="--i:' + i + '"><b>' + esc(n) + '</b><span>' + esc(l) + '</span><i>' + ICON.arrow + '</i></a>').join('') + '</section>' +
    '<section class="home-grid"><div class="home-main">' +
      '<div class="sec"><div class="sec-head"><div><p class="sec-kicker">JOURNAL</p><h2>' + esc(TT(lang, 'home.latest', '最近在写')) + '</h2></div><a class="sec-more" href="' + esc(U('notes', lang)) + '">' + esc(TT(lang, 'home.viewAll', '全部')) + ICON.arrow + '</a></div>' +
      '<div class="post-list">' + posts.map((p) => '<a class="post-row" href="' + esc(U('note', lang, p.slug)) + '"><time>' + esc(fmt(p.date)) + '</time><div><h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p></div><span class="row-arrow">' + ICON.arrowUp + '</span></a>').join('') + '</div></div>' +
      '<div class="sec"><div class="sec-head"><div><p class="sec-kicker">SELECTED WORK</p><h2>' + esc(TT(lang, 'home.worksTitle', '精选软件')) + '</h2></div><a class="sec-more" href="' + esc(U('software', lang)) + '">' + esc(TT(lang, 'home.viewAll', '全部')) + ICON.arrow + '</a></div>' +
      '<div class="work-grid">' + ws.map((w) => workCard(lang, w)).join('') + '</div></div>' +
      '<div class="sec"><div class="sec-head"><div><p class="sec-kicker">FICTION</p><h2>' + esc(TT(lang, 'novel.title', '故事收藏夹')) + '</h2></div><a class="sec-more" href="' + esc(U('novel', lang)) + '">' + esc(TT(lang, 'home.viewAll', '全部')) + ICON.arrow + '</a></div>' +
      '<div class="novel-mini-grid">' + nvs.map((n) => '<a class="novel-mini" href="' + esc(U('novel', lang, n.slug)) + '"><div class="nm-cover"><img src="' + BASE + esc(novelAt(lang, n).cover) + '" alt="" loading="lazy"></div><div class="nm-body"><span>' + esc(novelAt(lang, n).category) + '</span><b>' + esc(novelAt(lang, n).title) + '</b><p>' + esc(novelAt(lang, n).summary) + '</p></div></a>').join('') + '</div></div>' +
      '</div><aside class="home-side">' +
      '<div class="side-card music-mini"><div class="sc-head"><span>' + esc(TT(lang, 'home.musicTitle', '音乐')) + '</span><a href="' + esc(U('music', lang)) + '">' + ICON.arrowUp + '</a></div><div class="mini-wave">' + Array.from({ length: 24 }, (_, i) => '<i style="--h:' + (26 + ((i * 41) % 62)) + '%;--d:' + (i * 0.06) + 's"></i>').join('') + '</div><p>' + esc(TT(lang, 'home.musicSub', '三段现场合成的循环，不联网。')) + '</p></div>' +
      '<div class="side-card gallery-mini"><div class="sc-head"><span>' + esc(TT(lang, 'home.galleryTitle', '画廊')) + '</span><a href="' + esc(U('gallery', lang)) + '">' + ICON.arrowUp + '</a></div><div class="mini-shots">' + ['g1', 'g3', 'g5', 'g2'].map((g) => '<img src="' + BASE + '/assets/img/gallery/' + g + '.jpg" alt="" loading="lazy">').join('') + '</div></div>' +
      '<div class="side-card tag-cloud"><div class="sc-head"><span>' + esc(TT(lang, 'home.tags', '标签')) + '</span></div><div class="tags">' + ((raw(lang, 'ui.tags') || []).length ? raw(lang, 'ui.tags') : ['设计', '前端', '游戏', 'Rust', '像素', '折腾']).map((x, i) => '<span class="chip" style="--i:' + i + '">#' + x + '</span>').join('') + '</div></div>' +
      '</aside></section></div>'
  return layout({ lang, active: 'home', body, title: '', desc: site.signature, kind: 'home', data: searchData(lang) })
}

/* ---------- 通用页头 ---------- */
function pageHead(lang, kicker, title, lead, meta) {
  return '<header class="page-head">' + headStickers() + '<p class="eyebrow"><span class="dot"></span>' + esc(kicker) + '</p>' +
    '<h1 class="page-title">' + title + '</h1><p class="lead">' + esc(lead) + '</p>' +
    (meta ? '<div class="page-meta">' + meta + '</div>' : '') + '</header>'
}

/* ---------- 软件 ---------- */
export function workCard(lang, w) {
  const d = pick(w, lang).data
  return '<a class="work-card" href="' + esc(U('work', lang, w.slug)) + '">' +
    '<div class="wc-shot"><img src="' + BASE + esc(d.cover || '/assets/img/works/aurora.jpg') + '" alt="' + esc(d.title) + '" loading="lazy"><span class="wc-visit">' + ICON.arrowUp + '</span></div>' +
    '<div class="wc-body"><div class="wc-meta"><span>' + esc(d.category || '') + '</span><span>' + esc(d.year || '') + '</span></div>' +
    '<h3>' + esc(d.title) + '</h3><p>' + esc(d.summary) + '</p>' +
    '<div class="wc-stack">' + arr(d.stack).slice(0, 3).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div></a>'
}

export function pageSoftware(lang) {
  const cats = [...new Set(works.map((w) => pick(w, lang).data.category).filter(Boolean))]
  const years = [...new Set(works.map((w) => pick(w, lang).data.year).filter(Boolean))].sort().reverse()
  // 同一类别下有多个项目，锚点必须带序号，否则会产生重复 id
  const firstOf = (c) => works.findIndex((w) => pick(w, lang).data.category === c)
  const head = pageHead(lang, TT(lang, 'software.eyebrow', '作品集'), esc(TT(lang, 'software.title', '做过的软件')) + '<i class="title-dot">.</i>', TT(lang, 'software.lead', '每个项目都还在，源码大多公开。'),
    '<span><b>' + works.length + '</b> PROJECTS</span><span>' + (years[years.length - 1] || '') + ' — ' + (years[0] || '') + '</span>')
  const body = '<div class="wrap">' + head +
    '<div class="sw-layout"><aside class="sw-side">' +
    '<div class="side-block"><h3>' + esc(TT(lang, 'ui.cat', '类别')) + '</h3>' + cats.map((c) => '<a href="#cat-' + esc(c) + '-' + Math.max(0, firstOf(c)) + '">' + esc(c) + '</a>').join('') + '</div>' +
    '<div class="side-block"><h3>' + esc(TT(lang, 'ui.year', '年份')) + '</h3><div class="year-chips">' + years.map((y) => '<span>' + esc(y) + '</span>').join('') + '</div></div>' +
    '<div class="side-block side-note"><b>' + works.length + '</b><p>' + esc(TT(lang, 'ui.projects', '个项目 · 全部一个人做完')) + '</p></div>' +
    '</aside><div class="sw-list">' +
    works.map((w, i) => {
      const d = pick(w, lang).data
      return '<a class="sw-card" id="cat-' + esc(d.category || '') + '-' + i + '" href="' + esc(U('work', lang, w.slug)) + '"><span class="sw-no">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div class="sw-shot"><img src="' + BASE + esc(d.cover || '') + '" alt="' + esc(d.title) + '" loading="lazy"></div>' +
        '<div class="sw-info"><div class="wc-meta"><span>' + esc(d.category || '') + '</span><span>' + esc(d.year || '') + '</span></div><h2>' + esc(d.title) + '</h2><p>' + esc(d.summary) + '</p>' +
        '<div class="wc-stack">' + arr(d.stack).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div>' +
        '<span class="sw-go">' + ICON.arrowUp + '</span></a>'
    }).join('') + '</div></div></div>'
  return layout({ lang, active: 'software', body, title: TT(lang, 'software.title', '做过的软件'), desc: TT(lang, 'software.lead', ''), kind: 'software', pathRest: '/software/' })
}

/* ---------- 项目详情 ---------- */
export function pageWork(lang, w, prev, next) {
  const d = pick(w, lang).data
  const stack = arr(d.stack)
  const link = String(d.link || '')
  const [label, url] = link.includes('|') ? link.split('|').map((x) => x.trim()) : ['链接', link]
  const body = '<div class="wrap article">' +
    '<nav class="crumb"><a href="' + esc(U('software', lang)) + '">' + esc(TT(lang, 'software.crumb', '软件')) + '</a><span>/</span><b>' + esc(d.title) + '</b></nav>' +
    '<header class="art-head"><div class="wc-meta"><span>' + esc(d.category || '') + '</span><span>' + esc(d.year || '') + '</span></div>' +
    '<h1 class="art-title">' + esc(d.title) + '</h1><p class="lead">' + esc(d.summary) + '</p>' +
    '<div class="art-actions">' + (url ? '<a class="btn btn-solid" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + ICON.arrowUp + '</a>' : '') +
    stack.map((x) => '<span class="chip">' + esc(x) + '</span>').join('') + '</div></header>' +
    (d.cover ? '<figure class="art-cover"><img src="' + BASE + esc(d.cover) + '" alt="' + esc(d.title) + '"></figure>' : '') +
    '<div class="art-grid"><article class="prose">' + (pick(w, lang).html || '') + '</article>' +
    '<aside class="art-aside"><div class="side-card info-card"><h3>' + esc(TT(lang, 'ui.info', '信息')) + '</h3>' +
    (d.year ? '<div class="kv"><span>' + esc(TT(lang, 'ui.year', '年份')) + '</span><b>' + esc(d.year) + '</b></div>' : '') +
    (d.role ? '<div class="kv"><span>' + esc(TT(lang, 'ui.role', '角色')) + '</span><b>' + esc(d.role) + '</b></div>' : '') +
    (stack.length ? '<div class="kv"><span>' + esc(TT(lang, 'ui.stack', '技术栈')) + '</span><b>' + esc(stack.join(' / ')) + '</b></div>' : '') + '</div></aside></div>' +
    navRows(lang, prev, next, 'work') + '</div>'
  return layout({ lang, active: 'software', body, title: d.title, desc: d.summary, cover: d.cover, kind: 'work', slug: w.slug, pathRest: '/software/' + w.slug + '/' })
}

export function navRows(lang, prev, next, kind) {
  const cell = (p, dir) => {
    if (!p) return '<span class="pn-cell is-empty"></span>'
    const d = pick(p, lang).data
    return '<a class="pn-cell ' + dir + '" href="' + esc(U(kind, lang, p.slug)) + '"><span>' + (dir === 'prev' ? TT(lang, 'ui.prev', '上一项') : TT(lang, 'ui.next', '下一项')) + '</span><b>' + esc(d.title || p.slug) + '</b></a>'
  }
  return '<nav class="pn">' + cell(prev, 'prev') + cell(next, 'next') + '</nav>'
}

/* ---------- 游戏 ---------- */
export function pageGames(lang) {
  const tabs = [['2048', '2048'], ['snake', TT(lang, 'games.tabSnake', '贪吃蛇')], ['memory', TT(lang, 'games.tabMemory', '记忆翻牌')]]
  const head = pageHead(lang, TT(lang, 'games.eyebrow', '小游戏'), esc(TT(lang, 'games.title', '玩一会儿')) + '<span class="coin-ic">' + ICON.coin + '</span>', TT(lang, 'games.lead', '纯手写，零依赖，打开就能玩。'))
  const body = '<div class="wrap games-page">' + head +
    '<div class="arcade-bar"><span>◈ INSERT COIN</span><span>1 PLAYER</span><span>NO SAVE · JUST PLAY</span></div>' +
    '<div class="arcade" data-arcade><div class="arcade-tabs">' + tabs.map(([k, label], i) => '<button class="arcade-tab' + (i === 0 ? ' is-on' : '') + '" type="button" data-game-tab="' + k + '"><i>' + ['▦', '⌁', '◫'][i] + '</i>' + esc(label) + '</button>').join('') + '</div>' +
    '<div class="arcade-stage is-on" data-game-stage="2048"><div class="g-top"><span class="g-stat">SCORE <b data-score="2048">0</b></span><span class="g-stat">BEST <b data-best="2048">0</b></span><span class="g-toast" data-status="2048"></span><button class="btn btn-sm" data-restart="2048" type="button">' + esc(TT(lang, 'games.restart', '重开')) + '</button></div>' +
    '<p class="g-hint">' + esc(TT(lang, 'games.hint2048', '方向键或滑动合并数字。')) + '</p><div class="board-wrap"><div id="board2048"></div></div></div>' +
    '<div class="arcade-stage" data-game-stage="snake"><div class="g-top"><span class="g-stat">SCORE <b data-score="snake">0</b></span><span class="g-stat">BEST <b data-best="snake">0</b></span><span class="g-toast" data-status="snake"></span><button class="btn btn-sm" data-restart="snake" type="button">' + esc(TT(lang, 'games.restart', '重开')) + '</button></div>' +
    '<p class="g-hint">' + esc(TT(lang, 'games.hintSnake', '方向键转向，吃到光点变长。')) + '</p><div class="board-wrap"><canvas id="snake-canvas" width="440" height="440" aria-label="snake"></canvas></div></div>' +
    '<div class="arcade-stage" data-game-stage="memory"><div class="g-top"><span class="g-stat">MOVES <b data-moves="memory">0</b></span><span class="g-stat">TIME <b data-time="memory">0:00</b></span><span class="g-toast" data-status="memory"></span><button class="btn btn-sm" data-restart="memory" type="button">' + esc(TT(lang, 'games.restart', '重开')) + '</button></div>' +
    '<p class="g-hint">' + esc(TT(lang, 'games.hintMemory', '翻开两张找相同的图案。')) + '</p><div class="board-wrap"><div class="memory-wrap" id="memory-grid"></div></div></div>' +
    '</div></div>'
  return layout({ lang, active: 'games', body, title: TT(lang, 'games.title', '小游戏'), desc: TT(lang, 'games.lead', ''), kind: 'games', pathRest: '/games/', scripts: '<script src="' + BASE + '/assets/js/games.js" defer></script>' })
}

/* ---------- 音乐 ---------- */
const TRACKS = [
  { name: 'Night Walk', meta: 'lo-fi · 84 bpm' },
  { name: 'Stardust', meta: 'arpeggio · 108 bpm' },
  { name: 'Rain on Glass', meta: 'ambient · 66 bpm' }
]
export function pageMusic(lang) {
  const head = pageHead(lang, TT(lang, 'music.eyebrow', '音乐'), esc(TT(lang, 'music.title', '写代码时的声场')) + '<i class="title-dot">.</i>', TT(lang, 'music.lead', '三段用 WebAudio 现场合成的循环，没有音频文件。'))
  const body = '<div class="wrap music-page">' + head +
    '<div class="player" data-player data-label-play="' + esc(TT(lang, 'music.play', '播放')) + '" data-label-pause="' + esc(TT(lang, 'music.pause', '暂停')) + '">' +
    '<div class="pl-left"><div class="pl-art"><img src="' + BASE + '/assets/img/gallery/g4.jpg" alt=""><span class="pl-disc"></span></div>' +
    '<div class="pl-now"><span class="pl-label">NOW PLAYING</span><b data-m-title>' + esc(TRACKS[0].name) + '</b><i data-m-meta>' + esc(TRACKS[0].meta) + '</i></div></div>' +
    '<div class="pl-right"><canvas class="pl-wave" data-m-wave width="900" height="140"></canvas>' +
    '<div class="pl-controls"><button class="pl-btn" data-m-prev type="button" aria-label="prev">' + ICON.prev + '</button>' +
    '<button class="pl-play" data-m-play type="button" aria-label="play"><span data-m-icon>' + ICON.play + '</span></button>' +
    '<button class="pl-btn" data-m-next type="button" aria-label="next">' + ICON.next + '</button>' +
    '<label class="pl-vol"><span>' + esc(TT(lang, 'music.volume', '音量')) + '</span><input type="range" min="0" max="100" value="72" data-m-vol></label>' +
    '<span class="pl-state" data-m-state>' + esc(TT(lang, 'music.paused', '已暂停')) + '</span></div></div></div>' +
    '<div class="tracklist">' + TRACKS.map((tr, i) => '<button class="track' + (i === 0 ? ' is-on' : '') + '" type="button" data-track="' + i + '"><span class="tk-n">' + String(i + 1).padStart(2, '0') + '</span><span class="tk-name">' + esc(tr.name) + '</span><span class="tk-meta">' + esc(tr.meta) + '</span><span class="tk-eq"><i></i><i></i><i></i></span></button>').join('') + '</div>' +
    '<p class="tiny-note">' + esc(TT(lang, 'music.note', '声音都在浏览器里合成，第一次按下播放才会有声音。')) + '</p></div>'
  return layout({ lang, active: 'music', body, title: TT(lang, 'music.title', '音乐'), desc: TT(lang, 'music.lead', ''), kind: 'music', pathRest: '/music/', scripts: '<script src="' + BASE + '/assets/js/music.js" defer></script>' })
}

/* ---------- 小说 · 书架 ---------- */
export function pageNovels(lang) {
  const rows = novels.map((n) => novelAt(lang, n))
  const head = pageHead(lang, TT(lang, 'novel.eyebrow', 'fiction · 短篇'), esc(TT(lang, 'novel.title', '故事收藏夹')) + '<i class="title-dot">.</i>', TT(lang, 'novel.lead', '一些写在深夜里的短篇。它们不解决任何问题，只是陪你待一会儿。'),
    '<span><b>' + rows.length + '</b> STORIES</span><span>FICTION · SHORT</span>')
  const body = '<div class="wrap novels-page">' + head +
    '<div class="bookshelf">' + rows.map((n, i) => '<a class="book-card" href="' + esc(U('novel', lang, n.slug)) + '" style="--i:' + i + '">' +
      '<div class="bk-cover"><img src="' + BASE + esc(n.cover) + '" alt="' + esc(n.title) + '" loading="lazy"><span class="bk-shine"></span><span class="bk-no">' + String(i + 1).padStart(2, '0') + '</span><span class="bk-genre">' + esc(n.category) + '</span></div>' +
      '<div class="bk-body"><h2>' + esc(n.title) + '</h2><p>' + esc(n.summary) + '</p><div class="bk-foot"><span>' + esc(n.words) + ' ' + esc(TT(lang, 'novel.words', '字')) + '</span><span class="bk-read">' + esc(TT(lang, 'novel.read', '开始阅读')) + ICON.arrow + '</span></div></div>' +
      '</a>').join('') + '</div>' +
    '<p class="shelf-foot">✦ ' + esc(TT(lang, 'novel.foot', '故事会讲完，但喜欢的故事会留下来。')) + ' ✦</p>' +
    '</div>'
  return layout({ lang, active: 'novel', body, title: TT(lang, 'novel.title', '故事收藏夹'), desc: TT(lang, 'novel.lead', ''), kind: 'novels', pathRest: '/novels/' })
}

/* ---------- 小说 · 阅读 ---------- */
export function pageNovel(lang, row, prev, next) {
  const p = novelAt(lang, row)
  const body = '<div class="wrap article novel-read">' +
    '<nav class="crumb"><a href="' + esc(U('novel', lang)) + '">' + esc(TT(lang, 'novel.crumb', '小说')) + '</a><span>/</span><b>' + esc(p.title) + '</b></nav>' +
    '<header class="novel-head"><div class="nh-cover"><img src="' + BASE + esc(p.cover) + '" alt="' + esc(p.title) + '"></div>' +
    '<div class="nh-info"><span class="nh-genre">' + esc(p.category) + ' · ' + esc(p.year) + '</span><h1 class="art-title">' + esc(p.title) + '</h1><p class="lead">' + esc(p.summary) + '</p>' +
    '<div class="nh-meta"><span>' + esc(p.words) + ' ' + esc(TT(lang, 'novel.words', '字')) + '</span><span>' + esc(TT(lang, 'novel.readMin', '约')) + ' ' + readMin(p.html) + ' ' + esc(TT(lang, 'novel.min', '分钟')) + '</span><span>' + esc(fmt(p.date)) + '</span></div></div></header>' +
    '<div class="art-grid"><article class="prose story">' + p.html + '</article>' +
    (p.toc.length ? '<aside class="art-aside"><div class="toc story-toc"><h3>' + esc(TT(lang, 'notes.toc', '目录')) + '</h3>' + p.toc.map((h) => '<a class="toc-l' + h.level + '" href="#' + esc(h.id) + '">' + esc(h.text) + '</a>').join('') + '</div></aside>' : '') + '</div>' +
    navRows(lang, prev, next, 'novel') +
    '<a class="back-shelf" href="' + esc(U('novel', lang)) + '">' + ICON.arrow + esc(TT(lang, 'novel.back', '回书架')) + '</a>' +
    '</div>'
  return layout({ lang, active: 'novel', body, title: p.title, desc: p.summary, cover: p.cover, kind: 'novel', slug: row.slug, pathRest: '/novels/' + row.slug + '/' })
}

/* ---------- 笔记 ---------- */
export function pageNotes(lang) {
  const rows = allPosts().map((p) => postAt(lang, p))
  const groups = new Map()
  for (const p of rows) {
    const y = String(p.date).slice(0, 4) || '—'
    if (!groups.has(y)) groups.set(y, [])
    groups.get(y).push(p)
  }
  const head = pageHead(lang, TT(lang, 'notes.eyebrow', '笔记'), esc(TT(lang, 'notes.title', '写下来的东西')) + '<i class="title-dot">.</i>', TT(lang, 'notes.lead', '技术笔记和一些没头没尾的随笔，想到就记。'),
    '<span>' + rows.length + ' ' + esc(TT(lang, 'ui.posts', '篇')) + '</span><span>' + groups.size + ' ' + esc(TT(lang, 'ui.years', '个年份')) + '</span>')
  const body = '<div class="wrap notes-page">' + head +
    '<div class="timeline">' + [...groups.entries()].map(([year, list]) => '<div class="tl-year"><span class="tl-year-label" data-year="' + year + '">' + year + '</span><div class="tl-rows">' +
      list.map((p) => '<a class="tl-row" href="' + esc(U('note', lang, p.slug)) + '"><span class="tl-dot"></span><time>' + esc(fmt(p.date).slice(5)) + '</time>' +
        '<div class="tl-body"><div class="tl-top"><span class="tl-kind' + (p.kind === 'misc' ? ' is-misc' : '') + '">' + (p.kind === 'misc' ? TT(lang, 'ui.misc', '随笔') : TT(lang, 'ui.note', '笔记')) + '</span>' +
        '<h3 class="tl-title">' + esc(p.title) + '</h3></div><p>' + esc(p.summary) + '</p>' +
        (p.tags.length ? '<div class="tl-tags">' + p.tags.map((x) => '<span class="chip">#' + esc(x) + '</span>').join('') + '</div>' : '') + '</div>' +
        '<span class="tl-go">' + ICON.arrowUp + '</span></a>').join('') + '</div></div>').join('') + '</div></div>'
  return layout({ lang, active: 'notes', body, title: TT(lang, 'notes.title', '笔记'), desc: TT(lang, 'notes.lead', ''), kind: 'notes', pathRest: '/notes/' })
}

/* ---------- 文章 ---------- */
export function pageNote(lang, row, prev, next) {
  const p = postAt(lang, row)
  const body = '<div class="wrap article">' +
    '<nav class="crumb"><a href="' + esc(U('notes', lang)) + '">' + esc(TT(lang, 'notes.crumb', '笔记')) + '</a><span>/</span><b>' + esc(p.title) + '</b></nav>' +
    '<header class="art-head"><div class="art-kicker"><span class="tl-kind' + (p.kind === 'misc' ? ' is-misc' : '') + '">' + (p.kind === 'misc' ? TT(lang, 'ui.misc', '随笔') : TT(lang, 'ui.note', '笔记')) + '</span><time>' + esc(fmt(p.date)) + '</time><span>' + esc(TT(lang, 'notes.readMin', '约')) + ' ' + readMin(p.html) + ' ' + esc(TT(lang, 'notes.min', '分钟')) + '</span></div>' +
    '<h1 class="art-title">' + esc(p.title) + '</h1><p class="lead">' + esc(p.summary) + '</p>' +
    (p.tags.length ? '<div class="tl-tags">' + p.tags.map((x) => '<span class="chip">#' + esc(x) + '</span>').join('') + '</div>' : '') + '</header>' +
    '<div class="art-grid"><article class="prose">' + p.html + '</article>' +
    (p.toc.length ? '<aside class="art-aside"><div class="toc"><h3>' + esc(TT(lang, 'notes.toc', '目录')) + '</h3>' + p.toc.map((h) => '<a class="toc-l' + h.level + '" href="#' + esc(h.id) + '">' + esc(h.text) + '</a>').join('') + '</div></aside>' : '') +
    '</div>' + navRows(lang, prev, next, 'note') + '</div>'
  return layout({ lang, active: 'notes', body, title: p.title, desc: p.summary, kind: 'note', slug: row.slug, pathRest: '/notes/' + row.slug + '/' })
}
export function readMin(html) { return Math.max(1, Math.round(String(html).replace(/<[^>]*>/g, '').length / 420)) }

/* ---------- 画廊 ---------- */
const GALLERY = [
  { src: '/assets/img/gallery/g1.jpg', name: 'Aurora Drift', meta: 'gradient field' },
  { src: '/assets/img/gallery/g2.jpg', name: 'Night Grid', meta: 'dot matrix' },
  { src: '/assets/img/gallery/g3.jpg', name: 'Contour', meta: 'concentric lines' },
  { src: '/assets/img/gallery/g4.jpg', name: 'Prism', meta: 'blurred bands' },
  { src: '/assets/img/gallery/g5.jpg', name: 'Static', meta: 'fractal noise' },
  { src: '/assets/img/gallery/g6.jpg', name: 'Arc', meta: 'swept arcs' }
]
export function pageGallery(lang) {
  const head = pageHead(lang, TT(lang, 'gallery.eyebrow', '画廊'), esc(TT(lang, 'gallery.title', '夜间像素')) + '<i class="title-dot">.</i>', TT(lang, 'gallery.lead', '没有客户、没有需求，只是把脑子里那点光留在图上。'),
    '<span><b>' + GALLERY.length + '</b> PIECES</span><span>2024 — ' + new Date().getFullYear() + '</span>')
  const body = '<div class="wrap gallery-page">' + head +
    '<div class="masonry" data-gallery>' + GALLERY.map((g, i) => '<figure class="m-item" data-i="' + i + '" tabindex="0" role="button" aria-label="' + esc(g.name) + '"><div class="mi-img"><img src="' + BASE + g.src + '" alt="' + esc(g.name) + '" loading="lazy"><span class="mi-zoom">' + ICON.spark + '</span></div><figcaption><b>' + esc(g.name) + '</b><span>' + esc(g.meta) + '</span></figcaption></figure>').join('') + '</div>' +
    '<p class="tiny-note">' + esc(TT(lang, 'gallery.hint', '点开任意一张可以放大，左右键切换。')) + '</p>' +
    '<div class="lightbox" data-lightbox role="dialog" aria-modal="true" aria-label="gallery" hidden><img data-lb-img alt=""><div class="lb-bar"><span data-lb-cap></span><span class="lb-count" data-lb-count></span></div>' +
    '<button class="lb-close" data-lb-close type="button" aria-label="close">' + ICON.close + '</button>' +
    '<button class="lb-prev" data-lb-prev type="button" aria-label="prev">' + ICON.prev + '</button>' +
    '<button class="lb-next" data-lb-next type="button" aria-label="next">' + ICON.next + '</button></div></div>'
  return layout({ lang, active: 'gallery', body, title: TT(lang, 'gallery.title', '画廊'), desc: TT(lang, 'gallery.lead', ''), kind: 'gallery', pathRest: '/gallery/', scripts: '<script src="' + BASE + '/assets/js/gallery.js" defer></script>' })
}

/* ---------- 关于 ---------- */
export function pageAbout(lang) {
  const a = aboutOf(lang)
  const d = a.data
  const rawSkills = Array.isArray(d.skills) ? d.skills : String(d.skills || '').split(',')
  const skills = rawSkills.map((x) => { const [n, v] = String(x).split('|'); return { name: (n || '').trim(), val: Number((v || '').trim()) || 0 } }).filter((x) => x.name)
  const links = (site.links || []).map((l) => {
    const ic = /github/i.test(l.label) ? ICON.github : /bili/i.test(l.label) ? ICON.bili : ICON.mail
    return '<a class="social" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + ic + '<span>' + esc(l.label) + '</span>' + ICON.arrowUp + '</a>'
  }).join('')
  const body = '<div class="wrap about-page">' +
    '<header class="about-hero"><div class="ah-l"><p class="eyebrow"><span class="dot"></span>' + esc(TT(lang, 'about.eyebrow', '关于我')) + '</p>' +
    '<h1 class="page-title">' + esc(d.title || site.name) + '</h1><p class="lead">' + esc(d.lead || site.signature || '') + '</p>' +
    '<div class="socials">' + links + '</div></div>' +
    '<div class="ah-r"><div class="ava-ring"><span></span><div class="ava"><img src="' + BASE + '/assets/img/avatar.jpg" alt="' + esc(site.name) + '"></div></div>' +
    '<div class="ava-tag">' + esc(site.name) + '<br><span>' + esc(site.role || '') + '</span></div></div></header>' +
    '<div class="about-grid"><aside class="about-side">' +
    (skills.length ? '<div class="side-card"><h3>' + esc(TT(lang, 'ui.skills', '技能')) + '</h3>' + skills.map((x) => '<div class="skill"><div class="sk-top"><span>' + esc(x.name) + '</span><b>' + x.val + '%</b></div><div class="sk-bar"><i style="--v:' + x.val + '%"></i></div></div>').join('') + '</div>' : '') +
    '<div class="side-card status-card"><h3>' + esc(TT(lang, 'ui.now', '现在')) + '</h3><p class="side-status"><i class="live-dot"></i>' + esc(d.status || TT(lang, 'nav.status', '在线 · 可接活')) + '</p><p class="side-note">' + esc(TT(lang, 'home.gateLoc', site.location || '')) + ' · ' + esc(site.email || '') + '</p></div>' +
    '</aside><article class="prose">' + a.html + '</article></div></div>'
  return layout({ lang, active: 'about', body, title: d.title || site.name, desc: d.lead || '', kind: 'about', pathRest: '/about/' })
}

/* ---------- 404 ---------- */
export function page404(lang) {
  const body = '<div class="wrap err"><p class="err-code">4<span>0</span>4</p><h1>' + esc(TT(lang, 'err.title', '这条路没有通')) + '</h1>' +
    '<p class="lead">' + esc(TT(lang, 'err.lead', '页面可能被移动了，或者从来没存在过。')) + '</p>' +
    '<div class="hero-cta"><a class="btn btn-solid" href="' + esc(U('home', lang)) + '">' + esc(TT(lang, 'err.back', '回首页')) + ICON.arrow + '</a></div></div>'
  return layout({ lang, active: 'home', body, title: '404', desc: '', kind: 'home' })
}
