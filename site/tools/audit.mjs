import fs from 'node:fs'
import path from 'node:path'

const root = 'dist'
const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name)
    f.isDirectory() ? walk(p, out) : out.push(p)
  }
  return out
}
const files = walk(root)
const htmls = files.filter((f) => f.endsWith('.html'))
const css = files.filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(f, 'utf8')).join('\n')
const defined = new Set([...css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].map((m) => m[1]))
const used = new Map()
const missingLinks = new Map()
for (const h of htmls) {
  const s = fs.readFileSync(h, 'utf8')
  for (const m of s.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) used.set(c, (used.get(c) || 0) + 1)
  for (const m of s.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)) {
    const t = m[1]
    let p = path.join(root, decodeURIComponent(t))
    if (t.endsWith('/')) p = path.join(p, 'index.html')
    if (!fs.existsSync(p)) missingLinks.set(t, (missingLinks.get(t) || 0) + 1)
  }
}
// 看板娘 SVG 内部的类写在 <svg><style> 里，不在外链 CSS 中，跳过
const SVG_INTERNAL = /^m-(body|spout|head|eyes|pupils|lids|mouth|tail|arm-l|arm-r)$/
const missing = [...used.keys()].filter((c) => !defined.has(c) && !SVG_INTERNAL.test(c)).sort((a, b) => used.get(b) - used.get(a))
console.log('html files:', htmls.length)
console.log('classes used:', used.size, '| undefined in css:', missing.length)
console.log('top undefined:', missing.slice(0, 30).map((c) => c + '(' + used.get(c) + ')').join(', '))
console.log('broken internal links:', missingLinks.size, [...missingLinks.keys()].slice(0, 20).join(', '))
