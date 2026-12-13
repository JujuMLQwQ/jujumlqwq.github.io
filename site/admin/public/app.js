(function () {
  'use strict'

  var state = { csrf: '', langs: [], kinds: [], about: {}, site: null, works: [], novels: [], notes: [], misc: [], backups: [], lastBuild: null }
  var view = 'content', kind = 'works', slug = '', lang = 'zh', aboutLang = 'zh'
  var LANGNAME = { zh: '中文', en: 'English', ja: '日本語', ru: 'Русский', de: 'Deutsch' }
  var LABELS = { works: '软件作品', novels: '小说故事', notes: '笔记', misc: '杂谈' }
  var FIELDS = {
    works: ['title', 'summary', 'category', 'type', 'year', 'role', 'order', 'cover', 'stack', 'link'],
    novels: ['title', 'summary', 'category', 'year', 'date', 'order', 'cover', 'words'],
    notes: ['title', 'summary', 'date'],
    misc: ['title', 'summary', 'date', 'tags'],
    about: ['title', 'lead', 'skills', 'focus', 'status']
  }
  var ARRAYS = { stack: 1, tags: 1, skills: 1 }
  var HINTS = {
    title: '标题', summary: '摘要', category: '分类', type: '类型', year: '年份', role: '角色',
    order: '排序', cover: '封面路径', stack: '技术栈 · 逗号分隔', link: '链接 · 名称 | URL',
    date: '日期 · YYYY-MM-DD', tags: '标签 · 逗号分隔', lead: '导语', skills: '技能 · 名称 | 百分比',
    focus: '方向', status: '状态', words: '字数'
  }

  function $(s) { return document.querySelector(s) }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n }

  function api(url, opt) {
    opt = opt || {}
    var init = { method: opt.method || 'GET', credentials: 'same-origin', headers: {} }
    if (init.method !== 'GET') {
      init.headers['Content-Type'] = 'application/json'
      init.headers['X-CSRF-Token'] = state.csrf
      init.body = JSON.stringify(opt.body || {})
    }
    return fetch(url, init).then(function (r) {
      return r.json().catch(function () { return {} }).then(function (j) {
        if (!r.ok) throw new Error(j.error || ('HTTP ' + r.status))
        return j
      })
    })
  }

  var toastTimer = 0
  function toast(text, bad) {
    var box = $('#toast')
    box.textContent = text
    box.className = bad ? 'toast bad' : 'toast'
    box.hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(function () { box.hidden = true }, 3200)
  }
  function status(text, cls) { var n = $('#status'); n.textContent = text; n.className = 'chip' + (cls ? ' ' + cls : '') }
  function msg(t) { $('#msg').textContent = t || '' }

  /* ---------- 登录 ---------- */
  $('#login-form').addEventListener('submit', function (e) {
    e.preventDefault()
    var pw = $('#password').value
    fetch('/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j } }) })
      .then(function (res) {
        if (!res.ok) { $('#login-err').textContent = res.j.error || '进不去'; return }
        state.csrf = res.j.csrf
        $('#login').hidden = true
        $('#app').hidden = false
        boot()
      })
      .catch(function () { $('#login-err').textContent = '连不上后台' })
  })

  function boot() {
    api('/api/state').then(function (s) {
      $('#login').hidden = true
      $('#app').hidden = false
      state.csrf = s.csrf
      state.langs = s.langs || ['zh', 'en', 'ja', 'ru', 'de']
      state.kinds = s.kinds || ['works', 'novels', 'notes', 'misc']
      state.about = s.about || {}
      state.site = s.site || {}
      state.backups = s.backups || []
      state.lastBuild = s.lastBuild
      ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
      state.works = s.works || []; state.novels = s.novels || []; state.notes = s.notes || []; state.misc = s.misc || []
      $('#site-host').textContent = (state.site.base ? state.site.base : '127.0.0.1:4399')
      if (state.lastBuild && state.lastBuild.ok === false) status('上次构建失败', 'bad')
      renderCounts()
      renderRail()
      renderView()
      if (state.lastBuild) showConsole(state.lastBuild)
    }).catch(function (e) {
      if (String(e.message || e) === 'unauth') return
      toast(String(e.message || e), true)
    })
  }

  function rows() { return state[kind] || [] }

  function renderCounts() {
    ;['works', 'novels', 'notes', 'misc'].forEach(function (k) {
      var n = document.querySelector('[data-n="' + k + '"]')
      if (n) n.textContent = String((state[k] || []).length)
    })
  }

  function renderRail() {
    Array.prototype.forEach.call(document.querySelectorAll('.rail-item'), function (b) {
      var on = b.dataset.kind ? (view === 'content' && b.dataset.kind === kind) : (b.dataset.view === view)
      b.className = 'rail-item' + (on ? ' on' : '')
    })
  }

  function renderView() {
    $('#view-content').hidden = view !== 'content'
    $('#view-about').hidden = view !== 'about'
    $('#view-settings').hidden = view !== 'settings'
    $('#listpane').hidden = view !== 'content'
    var shell = $('.shell')
    if (shell) shell.classList.toggle('no-list', view !== 'content')
    if (view === 'content') {
      $('#list-title').textContent = LABELS[kind] || kind
      renderList()
      if (!slug && rows().length) slug = rows()[0].slug
      if (slug) loadDoc()
      else { $('#fields').innerHTML = ''; $('#body').value = '' }
    }
    if (view === 'about') loadAbout()
    if (view === 'settings') loadSettings()
  }

  function renderList() {
    var box = $('#list')
    box.innerHTML = ''
    $('#list-count').textContent = String(rows().length)
    if (!rows().length) {
      var empty = el('p', 'muted', '还没有条目，右下角新建一个。')
      empty.style.padding = '10px'
      box.appendChild(empty)
      return
    }
    rows().forEach(function (row) {
      var b = el('button', 'item' + (row.slug === slug ? ' on' : ''))
      b.appendChild(el('b', null, row.titles[lang] || row.titles.zh || row.titles.en || row.slug))
      var have = state.langs.filter(function (l) { return row.langs[l] }).map(function (l) { return l.toUpperCase() })
      b.appendChild(el('span', null, row.slug + ' · ' + have.join(' ')))
      b.addEventListener('click', function () { slug = row.slug; renderList(); loadDoc() })
      box.appendChild(b)
    })
  }

  function renderLangs(box, exists, active, onPick) {
    box.innerHTML = ''
    state.langs.forEach(function (l) {
      var ok = exists && exists[l]
      var b = el('button', 'lang' + (l === active ? ' on' : '') + (ok ? '' : ' miss'))
      var dot = el('span', 'd')
      b.appendChild(dot)
      b.appendChild(document.createTextNode(LANGNAME[l] || l))
      b.title = ok ? '已有这一语言' : '还没有这一语言'
      b.addEventListener('click', function () { onPick(l) })
      box.appendChild(b)
    })
  }

  function renderFields(box, k, data) {
    box.innerHTML = ''
    ;(FIELDS[k] || []).forEach(function (f) {
      var lab = el('label')
      lab.appendChild(el('span', null, HINTS[f] || f))
      var inp = el('input')
      inp.dataset.f = f
      var v = data ? data[f] : ''
      inp.value = Array.isArray(v) ? v.join(', ') : (v === undefined || v === null ? '' : String(v))
      lab.appendChild(inp)
      box.appendChild(lab)
    })
  }

  function collect(box) {
    var data = {}
    Array.prototype.forEach.call(box.querySelectorAll('input[data-f]'), function (inp) {
      var v = inp.value.trim()
      var f = inp.dataset.f
      if (ARRAYS[f]) data[f] = v ? v.split(',').map(function (x) { return x.trim() }).filter(Boolean) : []
      else if (v) data[f] = v
    })
    return data
  }

  function siteUrl(path, l) {
    var prefix = (!l || l === 'zh') ? '' : '/' + l
    return location.protocol + '//' + location.hostname + ':4321' + prefix + path
  }

  function loadDoc() {
    if (!slug) { $('#doc-title').textContent = '选一条内容'; $('#path').textContent = ''; return }
    var row = rows().filter(function (r) { return r.slug === slug })[0]
    $('#doc-title').textContent = (row && (row.titles[lang] || row.titles.zh || row.titles.en)) || slug
    $('#path').textContent = 'content/' + kind + '/' + slug + '.' + lang + '.md'
    renderLangs($('#langs'), row ? row.langs : {}, lang, function (l) { lang = l; loadDoc() })
    api('/api/doc?kind=' + encodeURIComponent(kind) + '&slug=' + encodeURIComponent(slug) + '&lang=' + lang).then(function (doc) {
      renderFields($('#fields'), kind, doc.data)
      $('#body').value = doc.body || ''
      msg(doc.exists ? '' : '这一语言还没有，保存就会新建')
      var open = $('#doc-open')
      var route = kind === 'works' ? '/software/' + slug + '/' : kind === 'novels' ? '/novels/' + slug + '/' : kind === 'notes' ? '/notes/' + slug + '/' : '/misc/' + slug + '/'
      open.href = siteUrl(route, lang)
      open.hidden = !doc.exists
    }).catch(function (e) { toast(String(e.message || e), true) })
  }

  /* ---------- 关于页 ---------- */
  function loadAbout() {
    renderLangs($('#about-langs'), state.about, aboutLang, function (l) { aboutLang = l; loadAbout() })
    $('#about-open').href = siteUrl('/about/', aboutLang)
    api('/api/doc?kind=about&slug=about&lang=' + aboutLang).then(function (doc) {
      renderFields($('#about-fields'), 'about', doc.data)
      $('#about-body').value = doc.body || ''
      $('#about-msg').textContent = doc.exists ? '' : '这一语言还没有，保存就会新建'
    }).catch(function (e) { toast(String(e.message || e), true) })
  }
  $('#about-save').addEventListener('click', function () {
    var body = $('#' + 'about-body').value
    api('/api/save', { method: 'POST', body: { kind: 'about', slug: 'about', lang: aboutLang, data: collect($('#about-fields')), body: body } })
      .then(function (r) { $('#about-msg').textContent = '已保存 · ' + r.file; toast('关于页已保存'); return api('/api/state') })
      .then(function (s) { state.about = s.about || {}; state.backups = s.backups || []; loadAbout() })
      .catch(function (e) { toast(String(e.message || e), true) })
  })

  /* ---------- 保存 / 删除 / 新建 ---------- */
  $('#save').addEventListener('click', function () {
    if (!slug) return toast('先在左边选一条', true)
    api('/api/save', { method: 'POST', body: { kind: kind, slug: slug, lang: lang, data: collect($('#fields')), body: $('#body').value } })
      .then(function (r) { msg('已保存 · ' + r.file); toast('已保存'); return api('/api/state') })
      .then(function (s) {
        ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
        state.backups = s.backups || []
        renderList(); loadDoc()
      })
      .catch(function (e) { toast(String(e.message || e), true) })
  })

  $('#del').addEventListener('click', function () {
    if (!slug) return
    if (!confirm('删掉 ' + kind + '/' + slug + '.' + lang + '.md ？\n会先自动备份一份。')) return
    api('/api/delete', { method: 'POST', body: { kind: kind, slug: slug, lang: lang } })
      .then(function () { toast('已删除这一语言'); return api('/api/state') })
      .then(function (s) {
        ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
        state.backups = s.backups || []
        renderList(); loadDoc()
      })
      .catch(function (e) { toast(String(e.message || e), true) })
  })

  $('#create').addEventListener('click', function () {
    var v = ($('#new-slug').value || '').trim().toLowerCase()
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(v)) return toast('slug 只能用小写字母、数字和连字符', true)
    api('/api/save', { method: 'POST', body: { kind: kind, slug: v, lang: lang, data: { title: v }, body: '' } })
      .then(function () { $('#new-slug').value = ''; toast('已新建 ' + v); return api('/api/state') })
      .then(function (s) {
        ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
        state.backups = s.backups || []
        slug = v; renderList(); loadDoc()
      })
      .catch(function (e) { toast(String(e.message || e), true) })
  })

  /* ---------- 设置 ---------- */
  function fillSettings() {
    var s = state.site || {}
    Array.prototype.forEach.call(document.querySelectorAll('[data-s]'), function (inp) {
      var k = inp.dataset.s
      var v = s[k] === undefined || s[k] === null ? '' : String(s[k])
      if (inp.tagName === 'TEXTAREA') inp.value = v
      else inp.value = v
    })
    var sw = $('#theme-swatch')
    if (sw) sw.style.background = (s.themeColor || '#07070c')
    var links = Array.isArray(s.links) ? s.links : []
    $('#settings-links').value = links.map(function (x) { return (x.label || '') + ' | ' + (x.url || '') }).join('\n')
    renderBackups()
  }
  function loadSettings() { fillSettings() }
  var themeInput = document.querySelector('[data-s="themeColor"]')
  if (themeInput) themeInput.addEventListener('input', function () {
    var sw = $('#theme-swatch')
    var v = themeInput.value.trim()
    if (sw && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) sw.style.background = v
  })

  $('#settings-save').addEventListener('click', function () {
    var data = {}
    Array.prototype.forEach.call(document.querySelectorAll('[data-s]'), function (inp) { data[inp.dataset.s] = inp.value.trim() })
    var links = $('#settings-links').value.split('\n').map(function (line) {
      var i = line.indexOf('|')
      if (i < 0) return null
      var label = line.slice(0, i).trim(), url = line.slice(i + 1).trim()
      return label && url ? { label: label, url: url } : null
    }).filter(Boolean)
    data.links = links
    api('/api/save-site', { method: 'POST', body: { data: data } }).then(function (r) {
      $('#settings-msg').textContent = '已保存 · ' + r.file
      toast('站点设置已保存')
      return api('/api/state')
    }).then(function (s) {
      state.site = s.site || {}; state.backups = s.backups || []
      fillSettings()
    }).catch(function (e) { toast(String(e.message || e), true) })
  })

  function renderBackups() {
    var box = $('#backups')
    box.innerHTML = ''
    if (!state.backups.length) { box.appendChild(el('p', 'muted', '还没有备份。')); return }
    state.backups.forEach(function (b) {
      var row = el('div', 'backup')
      var name = b.name.indexOf('__') > 0 ? b.name.split('__')[1].split('~').join('/') : b.name
      row.appendChild(el('b', null, name))
      var btn = el('button', 'btn ghost sm', '恢复')
      btn.addEventListener('click', function () {
        if (!confirm('用这份备份覆盖当前文件？\n' + name + '\n当前内容也会先备份一次。')) return
        api('/api/restore', { method: 'POST', body: { name: b.name } }).then(function (r) {
          toast('已恢复 ' + r.file)
          return api('/api/state')
        }).then(function (s) {
          ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
          state.about = s.about || {}; state.site = s.site || {}; state.backups = s.backups || []
          renderList(); renderBackups(); fillSettings()
          if (view === 'content' && slug) loadDoc()
        }).catch(function (e) { toast(String(e.message || e), true) })
      })
      row.appendChild(btn)
      box.appendChild(row)
    })
  }

  $('#pw-save').addEventListener('click', function () {
    var oldPw = $('#pw-old').value, next = $('#pw-new').value, again = $('#pw-new2').value
    if (!oldPw || !next) return toast('密码不能为空', true)
    if (next !== again) return toast('两次输入的新密码不一样', true)
    api('/api/password', { method: 'POST', body: { old: oldPw, next: next } }).then(function () {
      $('#pw-msg').textContent = '已更新，正在退出……'
      setTimeout(function () { location.reload() }, 900)
    }).catch(function (e) { $('#pw-msg').textContent = String(e.message || e); toast(String(e.message || e), true) })
  })

  /* ---------- 构建 / 预览 / 退出 ---------- */
  function showConsole(r) {
    var box = $('#console')
    box.hidden = false
    $('#console-log').textContent = r.out || ''
    var ok = r.ok ? '成功' : (r.busy ? '进行中' : '失败')
    $('#console-meta').textContent = ok + (r.ms ? ' · ' + (r.ms / 1000).toFixed(1) + 's' : '') + (r.at ? ' · ' + r.at.replace('T', ' ').slice(0, 19) : '')
  }
  $('#console-close').addEventListener('click', function () { $('#console').hidden = true })

  $('#btn-build').addEventListener('click', function () {
    var btn = $('#btn-build')
    btn.disabled = true
    status('构建中…', 'busy')
    msg('构建中……')
    api('/api/build', { method: 'POST', body: {} }).then(function (r) {
      showConsole(r)
      status(r.ok ? '构建完成' : '构建失败', r.ok ? '' : 'bad')
      toast(r.ok ? '构建完成，刷新预览就能看到' : '构建失败，看下面的输出', !r.ok)
      return api('/api/state')
    }).then(function (s) {
      ;['works', 'novels', 'notes', 'misc'].forEach(function (k) { state[k] = s[k] || [] })
      state.backups = s.backups || []; state.lastBuild = s.lastBuild
      renderCounts(); renderList()
    }).catch(function (e) { status('构建失败', 'bad'); toast(String(e.message || e), true) })
      .then(function () { btn.disabled = false })
  })

  function previewUrl() { return location.protocol + '//' + location.hostname + ':4321/' }
  $('#btn-preview').addEventListener('click', function () { window.open(previewUrl(), '_blank', 'noopener') })
  $('#btn-logout').addEventListener('click', function () {
    api('/api/logout', { method: 'POST', body: {} }).catch(function () {}).then(function () { location.reload() })
  })

  /* ---------- 导航 ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.rail-item'), function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.kind) { view = 'content'; kind = b.dataset.kind; slug = (state[kind][0] || {}).slug || '' }
      else { view = b.dataset.view }
      renderRail(); renderView()
      if (view === 'content') { renderList(); if (slug) loadDoc() }
    })
  })

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      if (view === 'content') $('#save').click()
      else if (view === 'about') $('#about-save').click()
      else if (view === 'settings') $('#settings-save').click()
    }
  })

  boot()

  ;['#body', '#fields', '#about-body', '#about-fields'].forEach(function (s) {
    var n = $(s)
    if (!n) return
    n.addEventListener('input', function () {
      if (s === '#body') msg('有未保存的修改')
      if (s === '#about-body') $('#about-msg').textContent = '有未保存的修改'
    })
  })
})()
