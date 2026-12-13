#!/usr/bin/env node
/* 新建内容：一次生成五个语言的文件，填好占位内容。
 *
 * 用法：
 *   npm run new -- work my-project     作品
 *   npm run new -- note my-post        笔记
 *   npm run new -- misc my-thoughts    杂谈
 *   npm run new -- misc my-thoughts --dry   只看会生成哪些文件
 *
 * 生成路径：content/<works|notes|misc>/<slug>.<lang>.md
 * 改完保存 → 如果 npm run dev 开着，会自动重建。
 */
import { writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = dirname(fileURLToPath(import.meta.url))
const CONTENT = join(ROOT, 'content')
const LANGS = ['zh', 'en', 'ja', 'ru', 'de']
const DIR = { work: 'works', note: 'notes', misc: 'misc' }

const TITLE = {
  work: { zh: '新作品标题', en: 'New work title', ja: '新しい作品のタイトル', ru: 'Название работы', de: 'Titel der Arbeit' },
  note: { zh: '新笔记标题', en: 'New note title', ja: '新しいノートのタイトル', ru: 'Заголовок заметки', de: 'Titel der Notiz' },
  misc: { zh: '新杂谈标题', en: 'New essay title', ja: '新しい雑記のタイトル', ru: 'Заголовок заметки', de: 'Titel des Beitrags' }
}
const SUMMARY = {
  work: { zh: '一句话说清它是什么、解决了谁的什么问题。', en: 'One sentence on what it is and whose problem it solves.', ja: '何なのか、誰の何を解決するのかを一文で。', ru: 'Одно предложение: что это и чью задачу решает.', de: 'Ein Satz: was es ist und wessen Problem es löst.' },
  note: { zh: '这篇笔记在讲什么。', en: 'What this note is about.', ja: 'このノートが扱うこと。', ru: 'О чём эта заметка.', de: 'Worum es in dieser Notiz geht.' },
  misc: { zh: '随便写点开头，让人想点进去。', en: 'A line that makes people want to click.', ja: '思わず開きたくなる一行。', ru: 'Строка, после которой хочется открыть.', de: 'Eine Zeile, die neugierig macht.' }
}
const BODY = {
  zh: '## 第一节\n\n在这里写正文。支持 `代码`、**加粗**、列表、引用和图片。\n\n## 第二节\n\n保存文件就会自动重建页面。\n',
  en: '## First section\n\nWrite the body here. Supports `code`, **bold**, lists, quotes and images.\n\n## Second section\n\nSaving the file rebuilds the site.\n',
  ja: '## 最初の節\n\nここに本文を書きます。`コード`、**太字**、リスト、引用、画像が使えます。\n\n## 二つ目の節\n\n保存すると自動で再ビルドされます。\n',
  ru: '## Первый раздел\n\nПишите текст здесь. Поддерживаются `код`, **жирный**, списки, цитаты и картинки.\n\n## Второй раздел\n\nСохранение файла пересобирает сайт.\n',
  de: '## Erster Abschnitt\n\nHier steht der Text. Unterstützt `Code`, **fett**, Listen, Zitate und Bilder.\n\n## Zweiter Abschnitt\n\nSpeichern baut die Seite neu.\n'
}
const DAY = new Date().toISOString().slice(0, 10)

const kind = (process.argv[2] || '').trim()
const slug = (process.argv[3] || '').trim()
const dry = process.argv.includes('--dry')

if (!DIR[kind] || !slug) {
  console.error('用法: npm run new -- <work|note|misc> <slug>  例: npm run new -- misc hello-world')
  process.exit(1)
}
if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error('slug 只能用小写字母、数字和连字符，例如 my-first-post')
  process.exit(1)
}

const head = (lang) => {
  const f = ['---', 'title: ' + TITLE[kind][lang], 'summary: ' + SUMMARY[kind][lang]]
  if (kind === 'work') {
    f.push('category: 实验', 'year: ' + DAY.slice(0, 4), 'role: 设计、开发（独立）', 'order: 9')
    f.push('cover: /assets/img/works/' + slug + '.jpg', 'stack: [TypeScript]', 'link: GitHub | https://github.com/')
  } else {
    f.push('date: ' + DAY, 'tags: []')
  }
  f.push('---')
  return f.join('\n') + '\n'
}

const dir = join(CONTENT, DIR[kind])
for (const lang of LANGS) {
  const file = join(dir, slug + '.' + lang + '.md')
  if (existsSync(file)) {
    console.error('已存在，跳过: ' + file)
    continue
  }
  if (dry) {
    console.log('[dry] ' + file)
    continue
  }
  mkdirSync(dir, { recursive: true })
  writeFileSync(file, head(lang) + BODY[lang])
  console.log('创建 ' + file)
}
console.log('')
console.log('下一步：')
console.log('  1. 打开刚生成的文件，改标题、摘要和正文（五种语言各一份）')
if (kind === 'work') console.log('  2. 把封面图放到 src/assets/img/works/' + slug + '.jpg')
if (kind === 'note' || kind === 'misc') console.log('  2. 正文里的 ## 小标题会自动生成右侧目录')
console.log('  3. 如果 npm run dev 开着，浏览器会自动刷新；否则跑 npm run build')
