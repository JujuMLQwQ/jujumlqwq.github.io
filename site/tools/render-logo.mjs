/* 把 logo.svg 渲染为各尺寸 PNG（favicon / apple-touch / og），零依赖，用系统 Chrome CDP */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const IMG = path.join(ROOT, 'src', 'assets', 'img')
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9481
const proc = spawn(CHROME, ['--headless=new','--no-sandbox','--disable-gpu','--disable-crash-reporter','--disable-breakpad','--hide-scrollbars','--force-device-scale-factor=1','--remote-debugging-port='+PORT,'--user-data-dir='+path.join(ROOT,'.prof-logo2'),'--window-size=600,600','about:blank'], { stdio: 'ignore' })
const wait = ms => new Promise(r => setTimeout(r, ms))
let u = null
for (let i=0;i<80;i++){ try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); const l = await r.json(); const p = l.find(t=>t.type==='page'); if(p){u=p.webSocketDebuggerUrl;break} } catch(e){} await wait(200) }
if(!u){proc.kill();throw new Error('CDP 未就绪')}
const ws = new WebSocket(u); await new Promise(r=>ws.addEventListener('open',r))
let id=0; const P=new Map()
ws.addEventListener('message',e=>{const m=JSON.parse(e.data);if(m.id&&P.has(m.id)){P.get(m.id)(m);P.delete(m.id)}})
const send=(method,params)=>new Promise((res,rej)=>{const n=++id;P.set(n,m=>m.error?rej(new Error(m.error.message)):res(m.result));ws.send(JSON.stringify({id:n,method,params:params||{}}))})
await send('Page.enable'); await send('Runtime.enable')

const svg = fs.readFileSync(path.join(IMG,'logo.svg'),'utf8')
const sizes = [[32,'favicon-32.png'],[180,'apple-touch-icon.png'],[512,'favicon-512.png'],[256,'og-logo.png']]
for (const [size,name] of sizes) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:${size}px;height:${size}px;overflow:hidden;background:transparent}svg{width:${size}px;height:${size}px;display:block}</style></head><body>${svg}</body></html>`
  await send('Page.navigate',{url:'data:text/html;charset=utf-8,'+encodeURIComponent(html)})
  await wait(250)
  await send('Emulation.setDeviceMetricsOverride',{width:size,height:size,deviceScaleFactor:1,mobile:false})
  const shot = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false,fromSurface:true})
  fs.writeFileSync(path.join(IMG,name), Buffer.from(shot.data,'base64'))
  console.log('rendered',name,size+'x'+size)
}
ws.close(); proc.kill()
