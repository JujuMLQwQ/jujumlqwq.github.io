/* YG — 前端交互
   无依赖、无构建：星空背景、鼠标光晕、滚动进度、主题、搜索、目录高亮
   注意：全部用字符串拼接而非模板字符串，方便零工具链维护 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pointerFine = window.matchMedia('(pointer: fine)').matches;
  var base = root.getAttribute('data-base') || '';
  var lang = (root.getAttribute('lang') || 'zh').toLowerCase();
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 主题 ---------- */
  var THEME_KEY = 'yg-theme';
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    root.style.colorScheme = t;
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', t === 'dark' ? '切换到浅色' : '切换到深色');
      btn.innerHTML = t === 'dark' ? ICON.sun : ICON.moon;
    });
  }
  $$('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
  var ICON = {};
  ICON.sun = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>';
  ICON.moon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.3A8.8 8.8 0 1 1 9.7 3.5a6.8 6.8 0 0 0 10.8 10.8Z"/></svg>';

  setTheme(root.getAttribute('data-theme') || 'dark');


  /* ---------- 顶部滚动状态 ---------- */
  var topbar = $('.topbar');
  var progress = $('#progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0;
      if (topbar) topbar.classList.toggle('is-solid', y > 12);
      document.body.classList.toggle('is-scrolled', y > window.innerHeight * 0.35);
      if (progress) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 星空 ---------- */
  var sky = $('#sky');
  if (sky && !reduce) {
    var ctx = sky.getContext('2d');
    var stars = [];
    var shooting = [];
    var w = 0, h = 0, dpr = 1;
    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    var last = 0;
    var running = true;

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      sky.width = Math.round(w * dpr); sky.height = Math.round(h * dpr);
      sky.style.width = w + 'px'; sky.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(220, Math.round((w * h) / 9000));
      stars = new Array(count);
      for (var i = 0; i < count; i++) {
        stars[i] = {
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.25 + 0.25,
          a: Math.random() * 0.55 + 0.15,
          s: Math.random() * 0.025 + 0.004,
          p: Math.random() * Math.PI * 2
        };
      }
    }
    function spawnShooting() {
      shooting.push({
        x: Math.random() * w * 0.8,
        y: Math.random() * h * 0.45,
        vx: 4.2 + Math.random() * 2.4,
        vy: 1.4 + Math.random() * 1.2,
        life: 1
      });
    }
    function frame(t) {
      if (!running) return;
      var dt = Math.min(40, t - last || 16); last = t;
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.045;
      mouse.y += (mouse.ty - mouse.y) * 0.045;
      var dark = root.getAttribute('data-theme') !== 'light';
      var baseA = dark ? 0.85 : 0.5;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.p += s.s * (dt / 16);
        var tw = 0.55 + Math.sin(s.p) * 0.45;
        var ox = (mouse.x * 0.012) * (s.r + 0.4);
        var oy = (mouse.y * 0.012) * (s.r + 0.4);
        ctx.beginPath();
        ctx.arc(s.x + ox, s.y + oy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = (dark ? 'rgba(226,222,255,' : 'rgba(70,60,110,') + (s.a * tw * baseA) + ')';
        ctx.fill();
      }
      if (Math.random() < 0.004 && shooting.length < 2) spawnShooting();
      for (var j = shooting.length - 1; j >= 0; j--) {
        var m = shooting[j];
        m.x += m.vx * (dt / 16); m.y += m.vy * (dt / 16);
        m.life -= 0.012 * (dt / 16);
        var grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
        grad.addColorStop(0, 'rgba(240,238,255,' + Math.max(0, m.life) + ')');
        grad.addColorStop(1, 'rgba(167,139,250,0)');
        ctx.strokeStyle = grad; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
        if (m.life <= 0 || m.x > w + 200) shooting.splice(j, 1);
      }
      requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', resize);
    if (pointerFine) {
      window.addEventListener('pointermove', function (e) {
        mouse.tx = e.clientX - window.innerWidth / 2;
        mouse.ty = e.clientY - window.innerHeight / 2;
      }, { passive: true });
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running) { last = 0; requestAnimationFrame(frame); }
    });
    requestAnimationFrame(frame);
  }

  /* ---------- 鼠标光晕 ---------- */
  var glow = $('#glow');
  if (glow && pointerFine) {
    var gx = 0, gy = 0, gtx = 0, gty = 0, glowOn = false;
    window.addEventListener('pointermove', function (e) {
      document.body.classList.add('has-pointer');
      gtx = e.clientX; gty = e.clientY;
      if (!glowOn) { glowOn = true; gx = gtx; gy = gty; loopGlow(); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () {
      document.body.classList.remove('has-pointer');
      glowOn = false;
    });
    function loopGlow() {
      if (!glowOn) return;
      gx += (gtx - gx) * 0.12; gy += (gty - gy) * 0.12;
      glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)';
      requestAnimationFrame(loopGlow);
    }
  }

  /* ---------- 滚动揭示 ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 打字机 ---------- */
  $$('[data-type]').forEach(function (el) {
    var words = (el.getAttribute('data-type') || '').split('|').filter(Boolean);
    var out = $('.typed', el);
    if (!words.length || !out) return;
    if (reduce) { out.textContent = words[0]; return; }
    var wi = 0, ci = words[0].length, deleting = false;
    out.textContent = words[0];
    function tick() {
      var word = words[wi];
      ci += deleting ? -1 : 1;
      out.textContent = word.slice(0, ci);
      var wait = deleting ? 26 : 74;
      if (!deleting && ci >= word.length) { deleting = true; wait = 3200; }
      else if (deleting && ci <= 0) { deleting = false; wi = (wi + 1) % words.length; wait = 260; }
      setTimeout(tick, wait);
    }
    tick();
  });

  /* ---------- 时钟 / 运行天数 ---------- */
  var clocks = $$('[data-clock]');
  if (clocks.length) {
    var tz = clocks[0].getAttribute('data-clock') || 'Asia/Shanghai';
    var fmt;
    try { fmt = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: tz }); }
    catch (e) { fmt = null; }
    var dateFmt;
    try { dateFmt = new Intl.DateTimeFormat(lang, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short', timeZone: tz }); }
    catch (e) { dateFmt = null; }
    function tickClock() {
      var now = new Date();
      var time = fmt ? fmt.format(now) : now.toTimeString().slice(0, 8);
      clocks.forEach(function (el) { var t = $('.now-clock', el); if (t) t.textContent = time; });
      $$('[data-clock-date]').forEach(function (el) { el.textContent = dateFmt ? dateFmt.format(now) : ''; });
    }
    tickClock(); setInterval(tickClock, 1000);

    $$('[data-uptime]').forEach(function (el) {
      var start = new Date(el.getAttribute('data-uptime'));
      if (isNaN(start.getTime())) return;
      var days = Math.max(1, Math.floor((Date.now() - start.getTime()) / 86400000));
      el.textContent = String(days);
    });
  }

  /* ---------- 门面：进入前的过渡 ---------- */
  var gateEl = document.querySelector('[data-gate]');
  var gateGo = gateEl && gateEl.querySelector('[data-gate-enter]');
  if (gateGo) {
    gateGo.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      document.documentElement.classList.add('is-leaving');
      setTimeout(function () { location.href = gateGo.href; }, 240);
    });
  }
  /* ---------- 站内跳转淡出 ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) !== '/' || href.charAt(1) === '/') return;
    if (a.hasAttribute('data-lightbox') || a.closest('.lightbox')) return;
    if (a.hasAttribute('data-gate-enter')) return;
    e.preventDefault();
    document.documentElement.classList.add('is-leaving');
    setTimeout(function () { location.href = a.href; }, 180);
  });
  /* ---------- 卡片轻微倾斜 ---------- */
  if (pointerFine && !reduce) {
    $$('[data-tilt]').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'perspective(900px) rotateX(' + (-py * 4).toFixed(2) + 'deg) rotateY(' + (px * 5).toFixed(2) + 'deg) translateY(-2px)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  /* ---------- 作品分类过滤 ---------- */
  var filterBar = $('[data-filter-bar]');
  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (!btn) return;
      var key = btn.getAttribute('data-filter');
      $$('[data-filter]', filterBar).forEach(function (b) { b.classList.toggle('is-on', b === btn); });
      $$('[data-cat]').forEach(function (card) {
        var show = key === 'all' || card.getAttribute('data-cat').toLowerCase().indexOf(key.toLowerCase()) !== -1;
        card.style.display = show ? '' : 'none';
      });
    });
  }

  /* ---------- 目录高亮 ---------- */
  var toc = $('.toc');
  if (toc) {
    var links = $$('a[href^="#"]', toc);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
    if ('IntersectionObserver' in window && targets.length) {
      var activeId = '';
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) activeId = en.target.id;
        });
        links.forEach(function (a) {
          a.classList.toggle('is-on', a.getAttribute('href') === '#' + activeId);
        });
      }, { rootMargin: '-90px 0px -70% 0px', threshold: 0 });
      targets.forEach(function (t) { spy.observe(t); });
    }
  }

  /* ---------- 搜索 ---------- */
  var overlay = $('#search');
  var input = $('#search-input');
  var list = $('#search-results');
  var index = null;
  var cursor = 0;
  var results = [];

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function highlight(s, q) {
    var safe = escapeHtml(s);
    if (!q) return safe;
    var i = safe.toLowerCase().indexOf(escapeHtml(q).toLowerCase());
    if (i < 0) return safe;
    var qq = escapeHtml(q);
    return safe.slice(0, i) + '<mark>' + safe.slice(i, i + qq.length) + '</mark>' + safe.slice(i + qq.length);
  }
  function openSearch(on) {
    if (!overlay) return;
    overlay.classList.toggle('is-open', on);
    document.body.style.overflow = on ? 'hidden' : '';
    if (on && input) { input.value = ''; render(''); setTimeout(function () { input.focus(); }, 30); }
  }
  function render(q) {
    if (!list) return;
    q = (q || '').trim();
    if (!index) { list.innerHTML = '<div class="search-empty">…</div>'; return; }
    var pool = index.filter(function (item) { return item.l === lang || lang === 'zh' && !item.l; });
    if (!q) {
      results = pool.slice(0, 6);
      list.innerHTML = results.map(rowHtml).join('') || '<div class="search-empty">—</div>';
    } else {
      var lq = q.toLowerCase();
      results = pool.map(function (item) {
        var hay = (item.t + ' ' + (item.s || '') + ' ' + (item.g || []).join(' ')).toLowerCase();
        var i = hay.indexOf(lq);
        return { item: item, score: i < 0 ? -1 : (item.t.toLowerCase().indexOf(lq) === 0 ? 100 : 50 - i * 0.01) };
      }).filter(function (r) { return r.score >= 0; })
        .sort(function (a, b) { return b.score - a.score; })
        .slice(0, 8)
        .map(function (r) { return r.item; });
      list.innerHTML = results.map(function (item) { return rowHtml(item, q); }).join('') || '<div class="search-empty">' + (overlay.getAttribute('data-empty') || 'No results') + '</div>';
    }
    cursor = 0;
    markCursor();
  }
  function kindLabel(k) {
    var map = JSON.parse(overlay.getAttribute('data-kinds') || '{}');
    return map[k] || k;
  }
  function rowHtml(item, q) {
    return '<a href="' + item.u + '" data-i="' + results.indexOf(item) + '">' +
      '<span class="r-title">' + highlight(item.t, q) + '</span>' +
      '<span class="r-meta">' + kindLabel(item.k) + (item.d ? ' · ' + item.d : '') + '</span>' +
      '<span class="r-snip">' + escapeHtml(item.s || '') + '</span></a>';
  }
  function markCursor() {
    $$('#search-results a').forEach(function (a, i) { a.classList.toggle('is-cursor', i === cursor); });
    var cur = $$('#search-results a')[cursor];
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function loadIndex() {
    if (index) return Promise.resolve(index);
    return fetch(base + '/search-index.json').then(function (r) { return r.json(); }).then(function (data) { index = data; return data; }).catch(function () { index = []; return index; });
  }
  document.addEventListener('keydown', function (e) {
    var isOpen = overlay && overlay.classList.contains('is-open');
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault(); loadIndex().then(function () { render(input ? input.value : ''); }); openSearch(true); return;
    }
    if (e.key === 'Escape' && isOpen) { openSearch(false); return; }
    if (!isOpen) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); cursor = Math.min(results.length - 1, cursor + 1); markCursor(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); cursor = Math.max(0, cursor - 1); markCursor(); }
    if (e.key === 'Enter') { var a = $$('#search-results a')[cursor]; if (a) window.location.href = a.getAttribute('href'); }
  });
  $$('[data-search-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { loadIndex().then(function () { render(''); }); openSearch(true); });
  });
  if (overlay) {
    overlay.addEventListener('click', function (e) { if (e.target === overlay) openSearch(false); });
  }
  if (input) {
    input.addEventListener('input', function () { render(input.value); });
    input.addEventListener('focus', function () { loadIndex().then(function () { if (index && !input.value) render(''); }); });
  }

  /* ---------- 语言菜单点击外部关闭 ---------- */
  $$('.lang-menu').forEach(function (menu) {
    document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.removeAttribute('open'); });
  });
})();
