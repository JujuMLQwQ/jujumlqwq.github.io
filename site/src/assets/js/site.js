/* Juju · 全站交互 v4 —— CANDY PLANET
 * 主题 / 搜索 / 时钟 / 页面过渡 / 粉彩粒子 / 自定义光标 / 滚动揭示 / 贴纸动画 / 进度条
 */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STATIC = /[?&]static(?:[=&]|$)/.test(window.location.search);
  if (STATIC) root.classList.add('force-static');

  /* ---------- 主题 ---------- */
  var KEY = 'juju-theme';
  var toggle = document.querySelector('[data-theme-toggle]');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem(KEY, t); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'light' ? '#fff8fc' : '#2b2238');
    if (starField) starField.setTheme(t);
  }
  if (toggle) toggle.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });

  /* ---------- 时钟 ---------- */
  var clocks = [].slice.call(document.querySelectorAll('[data-clock]'));
  function tick() {
    var d = new Date();
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    var s = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
    clocks.forEach(function (el) { el.textContent = s; });
  }
  if (clocks.length) {
    tick();
    // 对齐到整秒再启动，避免秒数跳变落在动画中途
    setTimeout(function () { tick(); setInterval(tick, 1000); }, 1000 - (Date.now() % 1000) + 8);
  }

  /* ---------- 平台细节 ---------- */
  if (!/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
    [].slice.call(document.querySelectorAll('kbd')).forEach(function (k) { k.textContent = 'Ctrl K'; });
  }
  document.addEventListener('click', function (e) {
    [].slice.call(document.querySelectorAll('.lang-menu[open],.nav-menu[open]')).forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute('open');
    });
  });

  /* ---------- 页面过渡 ---------- */
  function leave(href) {
    if (reduce) { location.href = href; return; }
    root.classList.add('is-leaving');
    setTimeout(function () { location.href = href; }, 200);
  }
  var enter = document.querySelector('[data-enter]');
  if (enter) enter.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    leave(enter.getAttribute('href'));
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a || e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-enter')) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || href.indexOf('//') === 0 || /^(?:https?:|mailto:|tel:)/i.test(href)) return;
    if (a.origin && a.origin !== location.origin) return;
    if ((a.getAttribute('href') || '').charAt(0) !== '/') return;
    e.preventDefault();
    leave(a.href);
  });

  /* ---------- 搜索 ---------- */
  var layer = document.querySelector('[data-search]');
  var openBtn = document.querySelector('[data-search-open]');
  if (layer) {
    var input = layer.querySelector('[data-search-input]');
    var box = layer.querySelector('[data-search-results]');
    var closeBtn = layer.querySelector('[data-search-close]');
    var data = { posts: [], works: [], novels: [] };
    try {
      var rawEl = document.getElementById('site-data');
      if (rawEl) data = JSON.parse(rawEl.textContent || '{}');
    } catch (e) {}
    var rows = [], sel = -1;

    function all() {
      var out = [];
      (data.works || []).forEach(function (w) { out.push({ t: w.t, s: w.s, d: w.d, u: w.u, k: w.k }); });
      (data.novels || []).forEach(function (n) { out.push({ t: n.t, s: n.s, d: n.d, u: n.u, k: n.k }); });
      (data.posts || []).forEach(function (p) { out.push({ t: p.t, s: p.s, d: p.d, u: p.u, k: p.k }); });
      return out;
    }
    var POOL = all();
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
    function render(q) {
      var key = String(q || '').trim().toLowerCase();
      rows = !key ? POOL.slice(0, 8) : POOL.filter(function (r) {
        return (r.t + ' ' + r.s + ' ' + r.k).toLowerCase().indexOf(key) > -1;
      }).slice(0, 12);
      sel = rows.length ? 0 : -1;
      if (!rows.length) { box.innerHTML = '<p class="s-empty">没有找到，换个词试试。</p>'; return; }
      box.innerHTML = rows.map(function (r, i) {
        return '<a class="s-row' + (i === sel ? ' is-sel' : '') + '" href="' + esc(r.u) + '"><span class="s-t">' + esc(r.t) +
          '</span><span class="s-k">' + esc(r.k || '') + '</span><span class="s-d">' + esc(r.d || '') + ' · ' + esc(r.s || '') + '</span></a>';
      }).join('');
    }
    function move(d) {
      if (!rows.length) return;
      sel = (sel + d + rows.length) % rows.length;
      [].slice.call(box.children).forEach(function (el, i) { el.classList.toggle('is-sel', i === sel); });
      var cur = box.children[sel];
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
    }
    function open() {
      layer.hidden = false;
      document.body.style.overflow = 'hidden';
      render(input.value);
      setTimeout(function () { input.focus(); }, 30);
    }
    function close() {
      layer.hidden = true;
      document.body.style.overflow = '';
      if (openBtn) openBtn.focus();
    }
    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    layer.addEventListener('click', function (e) { if (e.target === layer) close(); });
    input.addEventListener('input', function () { render(input.value); });
    layer.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && sel > -1 && rows[sel]) { e.preventDefault(); leave(rows[sel].u); }
    });
    document.addEventListener('keydown', function (e) {
      var k = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && k === 'k') { e.preventDefault(); layer.hidden ? open() : close(); }
      else if (k === '/' && !/input|textarea/i.test((e.target.tagName || ''))) {
        e.preventDefault(); if (layer.hidden) open();
      }
    });
  }

  /* ---------- 顶栏滚动 + 进度条 ---------- */
  var bar = document.querySelector('[data-topbar]');
  var progress = document.querySelector('[data-progress] i');
  var scrollQueued = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (bar) bar.classList.toggle('is-scrolled', y > 12);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, y / h * 100) : 0) + '%';
    }
    scrollQueued = false;
  }
  window.addEventListener('scroll', function () {
    if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---------- 粒子星空 ---------- */
  var starField = (function () {
    var canvas = document.querySelector('[data-stars]');
    if (!canvas || reduce || STATIC) { if (canvas) canvas.style.display = 'none'; return { setTheme: function () {} }; }
    var ctx = canvas.getContext('2d');
    var stars = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var light = root.getAttribute('data-theme') === 'light';
    var raf;

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(110, Math.round(W * H / 16000));
      stars = [];
      var palette = ['255,158,196', '179,157,219', '99,205,174', '255,212,114', '142,205,240'];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * W, y: Math.random() * H,
          r: Math.random() * 2.2 + .8,
          vx: (Math.random() - .5) * .14, vy: Math.random() * .12 + .03,
          a: Math.random() * .6 + .25, tw: Math.random() * .02 + .005,
          p: Math.random() * Math.PI * 2,
          c: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.vx; s.y += s.vy; s.p += s.tw;
        if (s.x < 0) s.x = W; else if (s.x > W) s.x = 0;
        if (s.y < 0) s.y = H; else if (s.y > H) s.y = 0;
        var alpha = s.a * (0.55 + 0.45 * Math.sin(s.p));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + s.c + ',' + (light ? alpha * .75 : alpha) + ')';
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    function start() { cancelAnimationFrame(raf); draw(); }
    resize();
    start();
    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt); rt = setTimeout(function () { resize(); }, 200);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelAnimationFrame(raf); else start();
    });
    return {
      setTheme: function (t) { light = t === 'light'; },
      restore: function () { if (!reduce && !STATIC) start(); }
    };
  })();

  /* ---------- 自定义光标 ---------- */
  var cursor = document.querySelector('[data-cursor]');
  if (cursor && window.matchMedia('(hover: hover)').matches && !reduce && !STATIC) {
    var cx = 0, cy = 0, tx = 0, ty = 0, started = false, cursorRaf = 0;
    function follow() {
      var dx = tx - cx, dy = ty - cy;
      cx += dx * .22; cy += dy * .22;
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      // 追上鼠标后停止循环，避免空转占用主线程
      cursorRaf = Math.abs(dx) > .1 || Math.abs(dy) > .1 ? requestAnimationFrame(follow) : 0;
    }
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!started) { cx = tx; cy = ty; cursor.classList.add('is-on'); started = true; }
      if (!cursorRaf) cursorRaf = requestAnimationFrame(follow);
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var hot = e.target.closest('a,button,details,[role="button"],.mcard');
      cursor.classList.toggle('is-hot', !!hot);
    });
    document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });
    document.addEventListener('mouseenter', function () { cursor.classList.add('is-on'); });
  }

  /* ---------- 滚动揭示 ----------
   * 关键：首屏元素在 defer 脚本执行前已经被浏览器绘制。
   * 如果此时再补 .is-in，animation 的 both 填充会把已显示内容瞬间拉回
   * opacity:0 再重播一次，肉眼看到的就是“名字卡一下”。
   * 因此首屏元素直接标记为 no-motion；已有自身错峰入场动画的卡片也不叠加。
   */
  if ('IntersectionObserver' in window && !reduce && !STATIC) {
    var targets = document.querySelectorAll(
      '.stat-cell,.post-row,.work-card,.novel-mini,.sw-card,.book-card,.m-item,.tl-row,.skill,.side-card,.track,.arcade,.player,.novel-head,.about-hero,.hero-l,.hero-r'
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(targets, function (el) {
      // 这些卡片自带 riseIn + --i 错峰动画，叠加 reveal 会互相覆盖
      if (el.matches('.stat-cell,.book-card,.m-item')) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight - 24) {
        el.classList.add('reveal', 'is-in', 'no-motion');
        return;
      }
      el.classList.add('reveal');
      io.observe(el);
    });
  }

  /* ---------- bfcache 返回恢复 ----------
   * 点击站内链接时给 <html> 加了 is-leaving（opacity:0）。
   * 浏览器“后退”会从 bfcache 直接恢复这份带 is-leaving 的 DOM，
   * 脚本不会重跑，于是整页保持透明——看起来就是白屏。
   * pageshow.persisted 为 true 时清理所有离场/模态残留状态。
   */
  // 双重保险：离场入库前就清掉透明状态，bfcache 里存的已是干净 DOM
  window.addEventListener('pagehide', function () {
    root.classList.remove('is-leaving')
    document.body.style.overflow = ''
  })

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return
    root.classList.remove('is-leaving')
    document.body.style.overflow = ''
    if (layer) layer.hidden = true
    if (enter) enter.style.transform = ''
    if (cursor) { cursor.classList.remove('is-on'); cursor.style.transform = '' }
    if (typeof tick === 'function') tick()
    if (starField && starField.restore) starField.restore()
  })

  /* ---------- 磁吸按钮（封面进入） ---------- */
  if (enter && window.matchMedia('(hover: hover)').matches && !reduce) {
    enter.addEventListener('mousemove', function (e) {
      var r = enter.getBoundingClientRect();
      var mx = e.clientX - r.left - r.width / 2;
      var my = e.clientY - r.top - r.height / 2;
      enter.style.transform = 'translate(' + (mx * .12) + 'px,' + (my * .18) + 'px)';
    });
    enter.addEventListener('mouseleave', function () { enter.style.transform = ''; });
  }
})();
