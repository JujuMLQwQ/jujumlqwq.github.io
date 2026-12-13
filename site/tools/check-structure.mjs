import fs from 'node:fs'
import path from 'node:path'

const walk = (d, out = []) => {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name)
    f.isDirectory() ? walk(p, out) : out.push(p)
  }
  return out
}
const files = walk('dist').filter((f) => f.endsWith('.html'))
const bad = []
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8')
  const open = (s.match(/<div\b/g) || []).length
  const close = (s.match(/<\/div>/g) || []).length
  const lang = (s.match(/<html lang="([a-z]{2})"/) || [])[1]
  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || ''
  const h1 = (s.match(/<h1\b/g) || []).length
  if (open !== close) bad.push(f + ' div ' + open + '/' + close)
  if (!lang) bad.push(f + ' no lang')
  if (!title.trim()) bad.push(f + ' empty title')
  if (h1 === 0) bad.push(f + ' no h1')
  if (h1 > 1) bad.push(f + ' h1 x' + h1)
}
console.log('checked', files.length, 'issues', bad.length)
console.log(bad.slice(0, 15).join('\n'))
