/* 生成 README 用的页面截图：纯 Chrome CDP，零依赖 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const OUT = fileURLToPath(new URL('./', import.meta.url))
const PROFILE = fileURLToPath(new URL('../.prof-readme/', import.meta.url))
const PORT = 9471

const targets = [
  ['/?static', 'shot-gate', 1280, 800],
  ['/home/?static', 'shot-home', 1280, 900],
  ['/software/?static', 'shot-software', 1280, 900],
  ['/games/?static', 'shot-games', 1280, 900],
  ['/novels/?static', 'shot-novels', 1280, 900],
  ['/gallery/?static', 'shot-gallery', 1280, 900]
]

const proc = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-crash-reporter',
  '--disable-breakpad', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--remote-debugging-port=' + PORT, '--user-data-dir=' + PROFILE,
  '--window-size=1280,900', 'about:blank'
], { stdio: 'ignore' })

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
let wsUrl = null
for (let i = 0; i < 80; i++) {
  try {
    const r = await fetch('http://127.0.0.1:' + PORT + '/json/list')
    const list = await r.json()
    const page = list.find((t) => t.type === 'page')
    if (page) { wsUrl = page.webSocketDebuggerUrl; break }
  } catch (e) {}
  await wait(200)
}
if (!wsUrl) { proc.kill(); throw new Error('Chrome DevTools 未就绪') }

const ws = new WebSocket(wsUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data)
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id) }
})
const send = (method, params) => new Promise((resolve, reject) => {
  const n = ++id
  pending.set(n, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)))
  ws.send(JSON.stringify({ id: n, method, params: params || {} }))
})

await send('Page.enable')
await send('Runtime.enable')
for (const [path, name, width, height] of targets) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: 'http://127.0.0.1:4321' + path })
  await wait(900)
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false })
  fs.writeFileSync(OUT + name + '.png', Buffer.from(shot.data, 'base64'))
  console.log('shot ' + name + ' ' + width + 'x' + height)
}
ws.close()
proc.kill()
