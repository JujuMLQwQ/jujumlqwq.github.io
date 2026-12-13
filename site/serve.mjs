#!/usr/bin/env node
/* 本地开发服务器：零依赖。
 * - 启动时先构建一次
 * - 监听 content/ 与 src/assets/，文件一改就自动重建（刷新浏览器即可看到）
 * - 端口被占用时自动往后找
 * 用法：npm run dev   （等价 node serve.mjs）
 */
import http from 'node:http'
import { createReadStream, existsSync, statSync, watch } from 'node:fs'
import { join, dirname, extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = dirname(fileURLToPath(import.meta.url))
const DIST = join(ROOT, 'dist')
const WATCH = [join(ROOT, 'content'), join(ROOT, 'src', 'assets')]

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8'
}

function build() {
  const r = spawnSync(process.execPath, [join(ROOT, 'build.mjs')], { cwd: ROOT, stdio: 'inherit' })
  return r.status === 0
}

function send(res, file, status) {
  res.writeHead(status, {
    'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-store'
  })
  createReadStream(file).pipe(res)
}

const server = http.createServer((req, res) => {
  let pathname = '/'
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname) } catch { pathname = '/' }
  let target = resolve(join(DIST, pathname))
  if (!target.startsWith(resolve(DIST) + sep) && target !== resolve(DIST)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
    return res.end('403')
  }
  if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html')
  if (existsSync(target) && statSync(target).isFile()) return send(res, target, 200)

  const fallback = join(DIST, '404.html')
  if (existsSync(fallback)) return send(res, fallback, 404)
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('404')
})

let timer = null
let pending = false
function schedule() {
  if (pending) return
  pending = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    pending = false
    const ok = build()
    console.log(ok ? '[dev] rebuilt — 刷新浏览器即可' : '[dev] build 失败，检查上面的报错')
  }, 160)
}

function start(port, attempt) {
  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && attempt < 12) {
      console.log('[dev] 端口 ' + port + ' 被占用，换一个')
      start(port + 1, attempt + 1)
    } else {
      console.error('[dev] ' + err.message)
      process.exit(1)
    }
  })
  server.listen(port, () => {
    console.log('')
    console.log('  YG Portfolio · dev')
    console.log('  →  http://localhost:' + port)
    console.log('')
    console.log('  改 content/ 里的 .md，保存后刷新浏览器即可看到。')
    console.log('  Ctrl+C 退出')
    console.log('')
    for (const dir of WATCH) {
      if (!existsSync(dir)) continue
      try { watch(dir, { recursive: true }, schedule) } catch { /* 平台不支持就跳过 */ }
    }
  })
}

if (!build()) {
  console.error('[dev] 首次构建失败，先修好再启动。')
  process.exit(1)
}
start(Number(process.env.PORT) || 4321, 0)
