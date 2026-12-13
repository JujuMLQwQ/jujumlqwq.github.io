#!/usr/bin/env node
/* YG 静态生成器 · Midnight Arcade
 * 零依赖：Markdown + JSON -> HTML
 * 约定：本文件源码里 ` 代表反引号、$ 代表美元符（写入时由构建脚本还原）
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
export const CONTENT = path.join(ROOT, 'content')
export const ASSETS = path.join(ROOT, 'src', 'assets')
export const MASCOT_SVG = fs.readFileSync(path.join(ASSETS, 'img', 'mascot.svg'), 'utf8').replace(' id="mascot"', '').replace('<svg ', '<svg id="mascot-art" ')
export const DIST = path.join(ROOT, 'dist')
export const LANGS = ['zh', 'en', 'ja', 'ru', 'de']
export const DEFAULT_LANG = 'zh'
export const LANG_NAME = { zh: '中文', en: 'English', ja: '日本語', ru: 'Русский', de: 'Deutsch' }
export const LANG_CODE = { zh: 'ZH', en: 'EN', ja: 'JA', ru: 'RU', de: 'DE' }

export const site = JSON.parse(fs.readFileSync(path.join(CONTENT, 'site.json'), 'utf8'))
export const i18n = {}
for (const l of LANGS) i18n[l] = JSON.parse(fs.readFileSync(path.join(CONTENT, 'i18n', l + '.json'), 'utf8'))

/* ---------------- 小工具 ---------------- */
export function t(lang, key, vars) {
  const pack = i18n[lang] || i18n[DEFAULT_LANG]
  const val = key.split('.').reduce((o, k) => (o == null ? o : o[k]), pack)
  let str = typeof val === 'string' ? val : ''
  if (vars) for (const k of Object.keys(vars)) str = str.split('{' + k + '}').join(String(vars[k]))
  return str
}
export function raw(lang, key) {
  const pack = i18n[lang] || i18n[DEFAULT_LANG]
  const val = key.split('.').reduce((o, k) => (o == null ? o : o[k]), pack)
  return Array.isArray(val) ? val : []
}
export function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
export function stripTags(s) { return String(s).replace(/<[^>]*>/g, '') }
export function slugify(s) {
  return String(s).toLowerCase().trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w\u4e00-\u9fa5-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'section'
}
export function inline(s) {
  let out = esc(s)
  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, src) => '<img src="' + src + '" alt="' + alt + '" loading="lazy">')
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => '<a href="' + href + '">' + txt + '</a>')
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>')
  return out
}

/* ---------------- Markdown ---------------- */
export function markdown(src) {
  const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n')
  const html = []
  const toc = []
  const used = {}
  let buf = []
  let list = null
  let i = 0

  const flushPara = () => {
    if (!buf.length) return
    html.push('<p>' + inline(buf.join(' ')) + '</p>')
    buf = []
  }
  const flushList = () => {
    if (!list) return
    html.push('<' + list.type + '>' + list.items.map((x) => '<li>' + inline(x) + '</li>').join('') + '</' + list.type + '>')
    list = null
  }
  const flushAll = () => { flushPara(); flushList() }

  while (i < lines.length) {
    const line = lines[i]
    if (line.trim().startsWith('```')) {
      flushAll()
      const lang = line.trim().slice(3).trim()
      const code = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) { code.push(lines[i]); i++ }
      i++
      html.push('<pre><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' + esc(code.join('\n')) + '</code></pre>')
      continue
    }
    const head = line.match(/^(#{1,4})\s+(.+)$/)
    if (head) {
      flushAll()
      const level = head[1].length
      const text = head[2].trim()
      const plain = stripTags(inline(text)).replace(/<[^>]*>/g, '')
      let id = slugify(plain)
      if (used[id]) { used[id] += 1; id = id + '-' + used[id] } else { used[id] = 1 }
      if (level === 2 || level === 3) toc.push({ level, id, text: plain })
      html.push('<h' + level + ' id="' + esc(id) + '">' + inline(text) + '</h' + level + '>')
      i++
      continue
    }
    if (/^(-{3,}|\*{3,})\s*$/.test(line) || /^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flushAll(); html.push('<hr>'); i++; continue
    }
    if (/^>\s?/.test(line)) {
      flushAll()
      const quote = []
      while (i < lines.length && /^>\s?/.test(lines[i])) { quote.push(lines[i].replace(/^>\s?/, '')); i++ }
      html.push('<blockquote><p>' + inline(quote.join(' ')) + '</p></blockquote>')
      continue
    }
    const ul = line.match(/^\s*[-*]\s+(.+)$/)
    const ol = line.match(/^\s*\d+\.\s+(.+)$/)
    if (ul || ol) {
      flushPara()
      const type = ul ? 'ul' : 'ol'
      if (!list || list.type !== type) { flushList(); list = { type, items: [] } }
      list.items.push((ul ? ul[1] : ol[1]).trim())
      i++
      continue
    }
    if (!line.trim()) { flushAll(); i++; continue }
    buf.push(line.trim())
    i++
  }
  flushAll()
  return { html: html.join('\n'), toc }
}

/* ---------------- frontmatter / 内容集合 ---------------- */
export function parseFrontmatter(rawText) {
  const text = String(rawText).replace(/\r\n?/g, '\n')
  if (!text.startsWith('---')) return { data: {}, body: text }
  const end = text.indexOf('\n---', 3)
  if (end < 0) return { data: {}, body: text }
  const head = text.slice(3, end).trim()
  const body = text.slice(text.indexOf('\n', end + 1) + 1)
  const data = {}
  for (const line of head.split('\n')) {
    const m = line.match(/^([\w-]+):\s*(.*)$/)
    if (!m) continue
    let v = m[2].trim()
    if (v.startsWith('[') && v.endsWith(']')) {
      data[m[1]] = v.slice(1, -1).split(',').map((x) => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean)
    } else {
      data[m[1]] = v.replace(/^["']|["']$/g, '')
    }
  }
  return { data, body }
}

export function readCollection(dir) {
  const base = path.join(CONTENT, dir)
  if (!fs.existsSync(base)) return []
  const out = []
  for (const file of fs.readdirSync(base)) {
    const m = file.match(/^(.+)\.([a-z]{2})\.md$/)
    if (!m || !LANGS.includes(m[2])) continue
    const rawText = fs.readFileSync(path.join(base, file), 'utf8')
    const parsed = parseFrontmatter(rawText)
    const md = markdown(parsed.body)
    out.push({ slug: m[1], lang: m[2], data: parsed.data, body: parsed.body, html: md.html, toc: md.toc })
  }
  return out
}

export function group(dir) {
  const rows = readCollection(dir)
  const map = new Map()
  for (const row of rows) {
    if (!map.has(row.slug)) map.set(row.slug, { slug: row.slug, by: {} })
    map.get(row.slug).by[row.lang] = row
  }
  return Array.from(map.values())
}

export function pick(post, lang) {
  return post.by[lang] || post.by[DEFAULT_LANG] || Object.values(post.by)[0]
}

export const works = group('works').map((p) => {
  const e = pick(p, DEFAULT_LANG)
  return { slug: p.slug, by: p.by, order: Number(e.data.order || 99), year: e.data.year || '' }
}).sort((a, b) => a.order - b.order)

export const notes = group('notes').map((p) => {
  const e = pick(p, DEFAULT_LANG)
  return { slug: p.slug, by: p.by, date: e.data.date || '' }
}).sort((a, b) => String(b.date).localeCompare(String(a.date)))

export const novels = group('novels').map((p) => {
  const e = pick(p, DEFAULT_LANG)
  return { slug: p.slug, by: p.by, order: Number(e.data.order || 99), date: e.data.date || '' }
}).sort((a, b) => a.order - b.order)

export const misc = group('misc').map((p) => {
  const e = pick(p, DEFAULT_LANG)
  return { slug: p.slug, by: p.by, date: e.data.date || '' }
}).sort((a, b) => String(b.date).localeCompare(String(a.date)))

export function aboutOf(lang) {
  const file = path.join(CONTENT, 'about.' + lang + '.md')
  const fb = path.join(CONTENT, 'about.' + DEFAULT_LANG + '.md')
  const target = fs.existsSync(file) ? file : fb
  const parsed = parseFrontmatter(fs.readFileSync(target, 'utf8'))
  const md = markdown(parsed.body)
  return { data: parsed.data, html: md.html, toc: md.toc }
}

/* ---------------- URL ---------------- */
export const BASE = site.base || ''
export function P(lang) { return lang === DEFAULT_LANG ? '' : '/' + lang }
export function urlFor(kind, lang, slug) {
  const p = P(lang)
  if (kind === 'home') return BASE + (p ? p + '/' : '/')
  if (kind === 'works') return BASE + p + '/works/'
  if (kind === 'work') return BASE + p + '/works/' + slug + '/'
  if (kind === 'notes') return BASE + p + '/notes/'
  if (kind === 'note') return BASE + p + '/notes/' + slug + '/'
  if (kind === 'misc') return BASE + p + '/misc/'
  if (kind === 'post') return BASE + p + '/misc/' + slug + '/'
  if (kind === 'archive') return BASE + p + '/archive/'
  if (kind === 'tags') return BASE + p + '/tags/'
  if (kind === 'games') return BASE + p + '/games/'
  if (kind === 'workGames') return BASE + p + '/works/games/'
  if (kind === 'gallery') return BASE + p + '/gallery/'
  if (kind === 'novels') return BASE + p + '/novels/'
  if (kind === 'novel') return BASE + p + '/novels/' + slug + '/'
  if (kind === 'music') return BASE + p + '/music/'
  if (kind === 'about') return BASE + p + '/about/'
  return BASE + (p || '/')
}
export function langUrl(url, lang) {
  const p = P(lang)
  if (!p) return url
  return BASE + p + url.replace(BASE, '')
}
export const absUrl = (u) => String(site.site || '').replace(/\/$/, '') + u

/* ---------------- 图标 ---------------- */
