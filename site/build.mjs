#!/usr/bin/env node
/* Juju 静态站生成器 · STARCADE / 星港
 * 数据层：lib/content.mjs（Markdown + JSON）
 * UI 层：lib/ui.mjs，页面：lib/pages.mjs
 * 资源：src/assets/img、css/site.css、js/{site,music,gallery,games,mascot}.js
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { site, LANGS, DEFAULT_LANG, BASE, notes, misc, works, novels } from './lib/content.mjs'
import { U } from './lib/ui.mjs'
import {
  pageGate, pageHome, pageSoftware, pageWork, pageGames, pageMusic,
  pageGallery, pageNovels, pageNovel, pageNotes, pageNote, pageAbout, page404, allPosts
} from './lib/pages.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const DIST = path.join(ROOT, 'dist')
const ASSETS = path.join(ROOT, 'src', 'assets')

function write(rel, html) {
  const file = path.join(DIST, rel)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}
const dirOf = (lang, rest) => (lang === DEFAULT_LANG ? '' : lang + '/') + (rest ? rest + '/' : '')
const redirect = (to, lang) => '<!doctype html>\n<html lang="' + (lang || 'zh') + '">\n<head><meta charset="utf-8"><title>Moved</title>' +
  '<link rel="canonical" href="' + to + '"><meta http-equiv="refresh" content="0;url=' + to + '"></head>' +
  '<body style="background:#06060f;color:#f4f1ff;font:15px/1.7 system-ui;padding:80px"><h1 style="font-size:20px;margin:0 0 12px">Moved</h1>Moved to <a style="color:#5ef2ff" href="' + to + '">' + to + '</a></body></html>'

/* 自写递归复制，规避部分 Windows/Node 环境下 fs.cpSync 崩溃的问题 */
function copyDir(src, dst) {
  if (!fs.existsSync(src)) return
  fs.mkdirSync(dst, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name)
    const to = path.join(dst, entry.name)
    if (entry.isDirectory()) copyDir(from, to)
    else if (entry.isFile()) {
      try { fs.copyFileSync(from, to) } catch (e) {
        // 目标只读时先去掉只读位
        try { fs.chmodSync(to, 0o666); fs.copyFileSync(from, to) } catch (e2) { /* 跳过异常文件 */ }
      }
    }
  }
}
function copyAssets() {
  copyDir(path.join(ASSETS, 'img'), path.join(DIST, 'assets', 'img'))
  copyDir(path.join(ASSETS, 'fonts'), path.join(DIST, 'assets', 'fonts'))
  fs.mkdirSync(path.join(DIST, 'assets', 'css'), { recursive: true })
  fs.mkdirSync(path.join(DIST, 'assets', 'js'), { recursive: true })
  fs.copyFileSync(path.join(ASSETS, 'css', 'site.css'), path.join(DIST, 'assets', 'css', 'site.css'))
  for (const f of ['site.js', 'music.js', 'gallery.js', 'games.js', 'mascot.js']) {
    fs.copyFileSync(path.join(ASSETS, 'js', f), path.join(DIST, 'assets', 'js', f))
  }
}

function safeClean(dir) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) safeClean(p)
    else { try { fs.chmodSync(p, 0o666) } catch (e) {} try { fs.unlinkSync(p) } catch (e) {} }
  }
  try { fs.rmdirSync(dir) } catch (e) {}
}
function build() {
  safeClean(DIST)
  fs.mkdirSync(DIST, { recursive: true })
  let pages = 0

  for (const lang of LANGS) {
    write(dirOf(lang) + 'index.html', pageGate(lang)); pages++
    write(dirOf(lang, 'home') + 'index.html', pageHome(lang)); pages++
    write(dirOf(lang, 'software') + 'index.html', pageSoftware(lang)); pages++
    works.forEach((w, i) => {
      write(dirOf(lang, 'software/' + w.slug) + 'index.html', pageWork(lang, w, works[i - 1], works[i + 1])); pages++
    })
    write(dirOf(lang, 'games') + 'index.html', pageGames(lang)); pages++
    write(dirOf(lang, 'music') + 'index.html', pageMusic(lang)); pages++
    write(dirOf(lang, 'novels') + 'index.html', pageNovels(lang)); pages++
    novels.forEach((n, i) => {
      write(dirOf(lang, 'novels/' + n.slug) + 'index.html', pageNovel(lang, n, novels[i - 1], novels[i + 1])); pages++
    })
    write(dirOf(lang, 'gallery') + 'index.html', pageGallery(lang)); pages++
    write(dirOf(lang, 'notes') + 'index.html', pageNotes(lang)); pages++

    const posts = allPosts()
    posts.forEach((p, i) => {
      write(dirOf(lang, 'notes/' + p.slug) + 'index.html', pageNote(lang, p, posts[i - 1], posts[i + 1])); pages++
    })
    write(dirOf(lang, 'about') + 'index.html', pageAbout(lang)); pages++

    /* 旧地址跳转，避免书签死链 */
    for (const [from, to] of [['works', 'software'], ['misc', 'notes'], ['archive', 'notes'], ['tags', 'notes'], ['works/games', 'games'], ['stories', 'novel']]) {
      write(dirOf(lang, from) + 'index.html', redirect(U(to === 'notes' ? 'notes' : to === 'games' ? 'games' : to === 'novel' ? 'novel' : 'software', lang), lang))
    }
  }
  write('404.html', page404(DEFAULT_LANG))
  write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + String(site.site || '').replace(/\/$/, '') + '/sitemap.xml\n')

  const urls = ['']
  for (const lang of LANGS) {
    const pre = lang === DEFAULT_LANG ? '' : '/' + lang
    urls.push(pre + '/', pre + '/home/', pre + '/software/', pre + '/games/', pre + '/music/', pre + '/novels/', pre + '/notes/', pre + '/gallery/', pre + '/about/')
    for (const w of works) urls.push(pre + '/software/' + w.slug + '/')
    for (const n of novels) urls.push(pre + '/novels/' + n.slug + '/')
    for (const p of allPosts()) urls.push(pre + '/notes/' + p.slug + '/')
  }
  write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    [...new Set(urls)].map((u) => '<url><loc>' + String(site.site || '').replace(/\/$/, '') + (u || '/') + '</loc></url>').join('') + '</urlset>')

  copyAssets()
  console.log('[build] ' + (pages + 1) + ' pages · ' + LANGS.join('/').toUpperCase() +
    ' · software:' + works.length + ' · novels:' + novels.length + ' · notes:' + allPosts().length + ' -> dist/')
}

build()

