#!/usr/bin/env node
/* Juju 本地可视化后台 · 零依赖 · 只监听 127.0.0.1
 * 安全基线：scrypt 密码 / 内存会话 + HttpOnly SameSite=Strict Cookie /
 * CSRF 双提交 / Origin 校验 / 路径白名单 / 请求体上限 / 登录限速 / CSP /
 * 写盘前自动备份 / 构建互斥
 * 同时在本机 4321 提供 dist 预览（替代 python -m http.server）
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const SITE = path.resolve(HERE, '..')
const CONTENT = path.join(SITE, 'content')
const DIST = path.join(SITE, 'dist')
const PUBLIC = path.join(HERE, 'public')
const BACKUPS = path.join(HERE, '.backups')
const AUTH_FILE = path.join(HERE, '.auth.json')
const HOST = '127.0.0.1'
const PORT = Number(process.env.ADMIN_PORT || 4399)
const PREVIEW_PORT = Number(process.env.PREVIEW_PORT || 4321)
const LANGS = ['zh', 'en', 'ja', 'ru', 'de']
const MAX_BODY = 2 * 1024 * 1024
const SESSION_TTL = 30 * 60 * 1000
const SITE_KEYS = ['brand', 'brandSub', 'name', 'role', 'location', 'email', 'signature', 'site', 'base', 'themeColor', 'startDate', 'timezone', 'links']

const FIELDS = {
  works: ['title', 'summary', 'category', 'type', 'year', 'role', 'order', 'cover', 'stack', 'link'],
  novels: ['title', 'summary', 'category', 'year', 'date', 'order', 'cover', 'words'],
  notes: ['title', 'summary', 'date'],
  misc: ['title', 'summary', 'date', 'tags'],
  about: ['title', 'lead', 'skills', 'focus', 'status']
}
const LIST_FIELDS = { stack: 1, tags: 1, skills: 1 }

/* ---------- 密码 ---------- */
function hashPassword(password, salt) {
  return crypto.scryptSync(String(password), salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex')
}
function saveAuth(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const auth = { algo: 'scrypt', salt: salt, hash: hashPassword(password, salt), createdAt: new Date().toISOString() }
  fs.writeFileSync(AUTH_FILE, JSON.stringify(auth, null, 2), { mode: 0o600 })
  return auth
}
function loadAuth() {
  if (fs.existsSync(AUTH_FILE)) {
    try { return JSON.parse(fs.readFileSync(AUTH_FILE, 'utf8')) } catch (e) { /* 落回重建 */ }
  }
  const generated = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url')
  const auth = saveAuth(generated)
  console.log('')
  console.log('  [admin] 已生成后台密码：' + generated)
  console.log('  [admin] 只显示这一次；可在后台「设置」里改。')
  console.log('')
  return auth
}
let AUTH = loadAuth()

function passwordOk(input) {
  if (typeof input !== 'string' || input.length < 1 || input.length > 256) return false
  const a = Buffer.from(hashPassword(input, AUTH.salt), 'hex')
  const b = Buffer.from(AUTH.hash, 'hex')
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

/* ---------- 会话 / 限速 ---------- */
const sessions = new Map()
const attempts = new Map()

function newSession() {
  const sid = crypto.randomBytes(24).toString('hex')
  const csrf = crypto.randomBytes(24).toString('hex')
  sessions.set(sid, { csrf: csrf, exp: Date.now() + SESSION_TTL })
  return { sid: sid, csrf: csrf }
}
function sessionOf(req) {
  const raw = req.headers.cookie || ''
  const m = raw.match(/(?:^|; )sid=([a-f0-9]{48})/)
  if (!m) return null
  const s = sessions.get(m[1])
  if (!s) return null
  if (s.exp < Date.now()) { sessions.delete(m[1]); return null }
  s.exp = Date.now() + SESSION_TTL
  return { sid: m[1], csrf: s.csrf }
}
setInterval(function () {
  const now = Date.now()
  sessions.forEach(function (v, k) { if (v.exp < now) sessions.delete(k) })
}, 60000).unref()

function throttleKey(req) { return (req.socket.remoteAddress || 'local') }
function blocked(req) {
  const rec = attempts.get(throttleKey(req))
  return !!(rec && rec.until > Date.now())
}
function noteFail(req) {
  const k = throttleKey(req)
  const rec = attempts.get(k) || { n: 0, until: 0 }
  rec.n += 1
  if (rec.n >= 5) { rec.until = Date.now() + Math.min(15 * 60 * 1000, 30000 * Math.pow(2, rec.n - 5)); rec.n = 0 }
  attempts.set(k, rec)
}

/* ---------- 路径白名单 ---------- */
function safeSlug(s) { return typeof s === 'string' && /^[a-z0-9][a-z0-9-]{0,63}$/.test(s) }
function docPath(kind, slug, lang) {
  if (LANGS.indexOf(lang) < 0) return null
  if (kind === 'about') return path.join(CONTENT, 'about.' + lang + '.md')
  if (!FIELDS[kind] || !safeSlug(slug)) return null
  const dir = path.join(CONTENT, kind)
  const full = path.resolve(dir, slug + '.' + lang + '.md')
  if (full.indexOf(dir + path.sep) !== 0) return null
  return full
}

/* ---------- 备份 ---------- */
function pruneBackups(keep) {
  keep = keep || 80
  if (!fs.existsSync(BACKUPS)) return
  const rows = fs.readdirSync(BACKUPS).map(function (n) {
    const full = path.join(BACKUPS, n)
    let m = 0
    try { m = fs.statSync(full).mtimeMs } catch (e) { m = 0 }
    return { n: n, m: m }
  }).sort(function (a, b) { return b.m - a.m })
  rows.slice(keep).forEach(function (r) { try { fs.unlinkSync(path.join(BACKUPS, r.n)) } catch (e) { /* ignore */ } })
}
function backup(file) {
  try {
    if (!fs.existsSync(file)) return null
    fs.mkdirSync(BACKUPS, { recursive: true })
    const stamp = new Date().toISOString().replace(/[:.]/g, '-')
    const rel = path.relative(SITE, file).split(path.sep).join('~')
    const name = stamp + '__' + rel
    fs.copyFileSync(file, path.join(BACKUPS, name))
    pruneBackups(80)
    return name
  } catch (e) { return null }
}
function listBackups(limit) {
  if (!fs.existsSync(BACKUPS)) return []
  const rows = fs.readdirSync(BACKUPS).map(function (n) {
    const full = path.join(BACKUPS, n)
    const st = fs.statSync(full)
    return { name: n, bytes: st.size, at: new Date(st.mtimeMs).toISOString() }
  }).sort(function (a, b) { return a.at < b.at ? 1 : -1 })
  return rows.slice(0, limit || 12)
}
function restoreBackup(name) {
  if (typeof name !== 'string' || !/^[0-9T-]+Z?__[A-Za-z0-9._~-]+$/.test(name)) return null
  const full = path.join(BACKUPS, name)
  if (!fs.existsSync(full)) return null
  const rel = name.split('__')[1].split('~').join(path.sep)
  if (rel.indexOf('content' + path.sep) !== 0) return null
  const target = path.resolve(SITE, rel)
  if (target.indexOf(CONTENT + path.sep) !== 0) return null
  backup(target)
  fs.writeFileSync(target, fs.readFileSync(full))
  return rel
}

/* ---------- frontmatter ---------- */
function parseDoc(text) {
  const t = String(text).replace(/\r\n?/g, '\n')
  if (t.slice(0, 3) !== '---') return { data: {}, body: t }
  const end = t.indexOf('\n---', 3)
  if (end < 0) return { data: {}, body: t }
  const head = t.slice(3, end).trim()
  const body = t.slice(t.indexOf('\n', end + 1) + 1)
  const data = {}
  head.split('\n').forEach(function (line) {
    const m = line.match(/^([\w-]+):\s*(.*)$/)
    if (!m) return
    let v = m[2].trim()
    if (v.charAt(0) === '[' && v.charAt(v.length - 1) === ']') {
      v = v.slice(1, -1).split(',').map(function (x) { return x.trim().replace(/^["']|["']$/g, '') }).filter(Boolean)
    } else {
      v = v.replace(/^["']|["']$/g, '')
    }
    data[m[1]] = v
  })
  return { data: data, body: body }
}

function serializeDoc(kind, data, body) {
  const order = FIELDS[kind] || []
  const keys = order.filter(function (k) { return data[k] !== undefined && data[k] !== '' })
  Object.keys(data).forEach(function (k) { if (keys.indexOf(k) < 0 && data[k] !== '' && data[k] !== undefined) keys.push(k) })
  const lines = ['---']
  keys.forEach(function (k) {
    let v = data[k]
    if (Array.isArray(v)) v = '[' + v.map(function (x) { return String(x).trim() }).filter(Boolean).join(', ') + ']'
    lines.push(k + ': ' + String(v).replace(/\n/g, ' '))
  })
  lines.push('---', '')
  return lines.join('\n') + String(body || '').replace(/\r\n?/g, '\n').replace(/^\n+/, '')
}

/* ---------- 响应 ---------- */
const HEAD = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
}
function json(res, code, obj) {
  const body = JSON.stringify(obj)
  res.writeHead(code, Object.assign({}, HEAD, { 'Content-Length': Buffer.byteLength(body) }))
  res.end(body)
}
function readJson(req) {
  return new Promise(function (resolve, reject) {
    let size = 0
    const chunks = []
    req.on('data', function (c) {
      size += c.length
      if (size > MAX_BODY) { reject(new Error('body too large')); req.destroy(); return }
      chunks.push(c)
    })
    req.on('end', function () {
      if (!chunks.length) return resolve({})
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch (e) { reject(new Error('bad json')) }
    })
    req.on('error', reject)
  })
}
function originOk(req) {
  const origin = req.headers.origin
  const allowed = ['http://' + HOST + ':' + PORT, 'http://localhost:' + PORT]
  return !!origin && allowed.indexOf(origin) >= 0
}

/* ---------- 静态 ---------- */
const STATIC = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/logo.svg': ['logo.svg', 'image/svg+xml']
}
function serveStatic(res, url) {
  const hit = STATIC[url]
  if (!hit) return false
  const file = path.join(PUBLIC, hit[0])
  if (!fs.existsSync(file)) { json(res, 404, { error: 'missing asset' }); return true }
  const body = fs.readFileSync(file)
  res.writeHead(200, Object.assign({}, HEAD, { 'Content-Type': hit[1], 'Content-Length': body.length }))
  res.end(body)
  return true
}

/* ---------- dist 预览（4321） ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
}
function distFile(urlPath) {
  let rel = urlPath
  try { rel = decodeURIComponent(rel) } catch (e) { return null }
  if (rel.indexOf('\0') >= 0) return null
  const full = path.resolve(DIST, '.' + rel)
  if (full !== DIST && full.indexOf(DIST + path.sep) !== 0) return null
  let file = full
  try { if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html') } catch (e) { return null }
  try { if (!fs.statSync(file).isFile()) return null } catch (e) { return null }
  return file
}
const preview = http.createServer(function (req, res) {
  const url = (req.url || '/').split('?')[0]
  let file = distFile(url)
  if (!file) {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end('<!doctype html><meta charset="utf-8"><title>404</title><body style="font:15px system-ui;padding:40px">还没构建，或这个地址不存在。<a href="/">回首页</a></body>')
    return
  }
  const body = fs.readFileSync(file)
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': body.length,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  })
  res.end(body)
})

/* ---------- 数据 ---------- */
function listKind(kind) {
  const dir = path.join(CONTENT, kind)
  if (!fs.existsSync(dir)) return []
  const map = new Map()
  fs.readdirSync(dir).forEach(function (file) {
    const m = file.match(/^(.+)\.([a-z]{2})\.md$/)
    if (!m || LANGS.indexOf(m[2]) < 0) return
    if (!map.has(m[1])) map.set(m[1], { slug: m[1], langs: {}, titles: {} })
    const row = map.get(m[1])
    row.langs[m[2]] = true
    try {
      const d = parseDoc(fs.readFileSync(path.join(dir, file), 'utf8')).data
      row.titles[m[2]] = d.title || ''
    } catch (e) { row.titles[m[2]] = '' }
  })
  return Array.from(map.values()).sort(function (a, b) { return a.slug < b.slug ? -1 : 1 })
}
function aboutLangs() {
  const out = {}
  LANGS.forEach(function (l) {
    const f = path.join(CONTENT, 'about.' + l + '.md')
    out[l] = fs.existsSync(f)
  })
  return out
}
function readSite() {
  try { return JSON.parse(fs.readFileSync(path.join(CONTENT, 'site.json'), 'utf8')) } catch (e) { return null }
}

let building = false
let lastBuild = null
function runBuild() {
  return new Promise(function (resolve) {
    if (building) return resolve({ ok: false, out: '正在构建中，稍等一下', busy: true })
    building = true
    const started = Date.now()
    execFile(process.execPath, ['build.mjs'], { cwd: SITE, timeout: 180000, windowsHide: true }, function (err, stdout, stderr) {
      building = false
      const out = (String(stdout || '') + String(stderr || '')).slice(-8000)
      lastBuild = { at: new Date().toISOString(), ok: !err, out: out, ms: Date.now() - started }
      resolve({ ok: !err, out: out, ms: lastBuild.ms, at: lastBuild.at })
    })
  })
}

/* ---------- 路由 ---------- */
const server = http.createServer(async function (req, res) {
  const url = (req.url || '/').split('?')[0]
  const method = req.method || 'GET'
  try {
    if (method === 'GET' && serveStatic(res, url)) return

    if (method === 'POST' && url === '/api/login') {
      if (!originOk(req)) return json(res, 403, { error: 'origin' })
      if (blocked(req)) return json(res, 429, { error: '试太多次了，等一会儿再说' })
      const body = await readJson(req)
      if (!passwordOk(body.password)) { noteFail(req); return json(res, 401, { error: '密码不对' }) }
      attempts.delete(throttleKey(req))
      const s = newSession()
      res.setHeader('Set-Cookie', 'sid=' + s.sid + '; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + Math.floor(SESSION_TTL / 1000))
      return json(res, 200, { ok: true, csrf: s.csrf })
    }

    const session = sessionOf(req)

    if (method === 'GET' && url === '/api/state') {
      if (!session) return json(res, 401, { error: 'unauth' })
      const out = { csrf: session.csrf, langs: LANGS, kinds: Object.keys(FIELDS).filter(function (k) { return k !== 'about' }), about: aboutLangs(), site: readSite(), building: building, lastBuild: lastBuild, backups: listBackups(12) }
      out.works = listKind('works')
      out.novels = listKind('novels')
      out.notes = listKind('notes')
      out.misc = listKind('misc')
      return json(res, 200, out)
    }

    if (method === 'GET' && url === '/api/doc') {
      if (!session) return json(res, 401, { error: 'unauth' })
      const q = new URL(req.url, 'http://x').searchParams
      const file = docPath(q.get('kind'), q.get('slug'), q.get('lang'))
      if (!file) return json(res, 400, { error: 'bad path' })
      if (!fs.existsSync(file)) return json(res, 200, { exists: false, data: {}, body: '' })
      const doc = parseDoc(fs.readFileSync(file, 'utf8'))
      return json(res, 200, { exists: true, data: doc.data, body: doc.body })
    }

    if (method === 'GET' && url === '/api/site') {
      if (!session) return json(res, 401, { error: 'unauth' })
      return json(res, 200, { data: readSite() })
    }

    if (method === 'POST') {
      if (!session) return json(res, 401, { error: 'unauth' })
      if (!originOk(req)) return json(res, 403, { error: 'origin' })
      if (req.headers['x-csrf-token'] !== session.csrf) return json(res, 403, { error: 'csrf' })
    }

    if (method === 'POST' && url === '/api/save') {
      const body = await readJson(req)
      const file = docPath(body.kind, body.slug, body.lang)
      if (!file) return json(res, 400, { error: 'bad path' })
      const data = body.data && typeof body.data === 'object' ? body.data : {}
      const text = serializeDoc(body.kind, data, body.body)
      if (text.length > MAX_BODY) return json(res, 413, { error: '内容太长' })
      fs.mkdirSync(path.dirname(file), { recursive: true })
      const saved = backup(file)
      fs.writeFileSync(file, text, 'utf8')
      return json(res, 200, { ok: true, bytes: Buffer.byteLength(text), file: path.relative(SITE, file).split(path.sep).join('/'), backup: saved })
    }

    if (method === 'POST' && url === '/api/save-site') {
      const body = await readJson(req)
      const data = body.data && typeof body.data === 'object' ? body.data : null
      if (!data) return json(res, 400, { error: 'bad data' })
      const clean = {}
      Object.keys(data).forEach(function (k) { if (SITE_KEYS.indexOf(k) >= 0) clean[k] = data[k] })
      if (Array.isArray(clean.links)) {
        clean.links = clean.links.filter(function (x) { return x && typeof x.label === 'string' && typeof x.url === 'string' }).slice(0, 12)
      }
      const file = path.join(CONTENT, 'site.json')
      const saved = backup(file)
      fs.writeFileSync(file, JSON.stringify(clean, null, 2) + '\n', 'utf8')
      return json(res, 200, { ok: true, file: 'content/site.json', backup: saved })
    }

    if (method === 'POST' && url === '/api/delete') {
      const body = await readJson(req)
      const file = docPath(body.kind, body.slug, body.lang)
      if (!file) return json(res, 400, { error: 'bad path' })
      if (!fs.existsSync(file)) return json(res, 200, { ok: true, removed: false })
      const saved = backup(file)
      fs.unlinkSync(file)
      return json(res, 200, { ok: true, removed: true, backup: saved })
    }

    if (method === 'POST' && url === '/api/restore') {
      const body = await readJson(req)
      const rel = restoreBackup(body.name)
      if (!rel) return json(res, 400, { error: 'bad backup' })
      return json(res, 200, { ok: true, file: rel.split(path.sep).join('/') })
    }

    if (method === 'POST' && url === '/api/password') {
      const body = await readJson(req)
      if (!passwordOk(body.old)) return json(res, 403, { error: '当前密码不对' })
      const next = String(body.next || '')
      if (next.length < 8 || next.length > 128) return json(res, 400, { error: '新密码至少 8 位' })
      AUTH = saveAuth(next)
      sessions.clear()
      res.setHeader('Set-Cookie', 'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
      return json(res, 200, { ok: true })
    }

    if (method === 'POST' && url === '/api/build') {
      const r = await runBuild()
      return json(res, 200, r)
    }

    if (method === 'POST' && url === '/api/logout') {
      if (session) sessions.delete(session.sid)
      res.setHeader('Set-Cookie', 'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
      return json(res, 200, { ok: true })
    }

    json(res, 404, { error: 'not found' })
  } catch (e) {
    json(res, 400, { error: String(e && e.message ? e.message : e) })
  }
})

server.listen(PORT, HOST, function () {
  console.log('  [admin]   http://' + HOST + ':' + PORT + '   后台（只监听本机）')
})
preview.on('error', function (e) {
  console.log('  [preview] 4321 启动失败：' + String(e && e.message ? e.message : e))
})
preview.listen(PREVIEW_PORT, HOST, function () {
  console.log('  [preview] http://' + HOST + ':' + PREVIEW_PORT + '/   预览（构建产物）')
})
