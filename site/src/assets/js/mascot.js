
/* 看板娘：轻微跟随 / 点击台词 / 拖拽 / 双击换姿势 / 收起唤回 */
(function () {
  var wrap = document.getElementById('mascot');
  if (!wrap) return;
  var art = wrap.querySelector('.mascot-img');
  var bubble = wrap.querySelector('[data-mascot-bubble]');
  var bubbleText = bubble ? bubble.firstElementChild : null;
  var KEY = 'yg-mascot';
  var HINTED = 'yg-mascot-hinted';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lines = [];
  try { lines = JSON.parse(wrap.getAttribute('data-lines') || '[]'); } catch (e) { lines = []; }
  var hint = wrap.getAttribute('data-hint') || '';
  var poses = ['', 'pose-a', 'pose-b', 'pose-c'];
  var poseIndex = 0;
  var sayTimer = 0;

  var restore = document.querySelector('[data-mascot-restore]');
  function show() { wrap.hidden = false; if (restore) restore.hidden = true; try { localStorage.setItem(KEY, 'on'); } catch (e) {} }
  function hide() { wrap.hidden = true; if (restore) restore.hidden = false; try { localStorage.setItem(KEY, 'off'); } catch (e) {} }
  try { if (localStorage.getItem(KEY) === 'off') { wrap.hidden = true; if (restore) restore.hidden = false; } } catch (e) {}

  /* 轻微跟随：整只往鼠标方向偏一点点，像在看你 */
  var tx = 0, ty = 0, ticking = false;
  function apply() {
    ticking = false;
    wrap.style.setProperty('--tx', tx.toFixed(3));
    wrap.style.setProperty('--ty', ty.toFixed(3));
  }
  function onMove(e) {
    if (dragging || reduce) return;
    var r = wrap.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height * 0.4;
    tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.6)));
    ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.6)));
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }
  window.addEventListener('pointermove', onMove, { passive: true });

  function say(text, ms) {
    if (!bubble || !bubbleText || !text) return;
    bubbleText.textContent = text;
    bubble.classList.add('is-on');
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { bubble.classList.remove('is-on'); }, ms || 4200);
  }
  function randomLine() {
    if (!lines.length) return '';
    return lines[Math.floor(Math.random() * lines.length)];
  }
  function hop() {
    wrap.classList.remove('is-happy');
    void wrap.offsetWidth;
    wrap.classList.add('is-happy');
    setTimeout(function () { wrap.classList.remove('is-happy'); }, 640);
  }

  var dragging = false, moved = 0, startX = 0, startY = 0;
  wrap.addEventListener('pointerdown', function (e) {
    if (e.target.closest('[data-mascot-close]')) return;
    dragging = true; moved = 0; startX = e.clientX; startY = e.clientY;
    wrap.classList.remove('is-return');
    wrap.classList.add('is-dragging');
    try { wrap.setPointerCapture(e.pointerId); } catch (err) {}
  });
  wrap.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
    wrap.style.translate = dx + 'px ' + dy + 'px';
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('is-dragging');
    wrap.classList.add('is-return');
    wrap.style.translate = '';
    setTimeout(function () { wrap.classList.remove('is-return'); }, 520);
    if (moved < 8) { hop(); say(randomLine()); }
    else say(randomLine(), 3200);
  }
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);

  wrap.addEventListener('dblclick', function (e) {
    e.preventDefault();
    wrap.classList.remove('pose-a', 'pose-b', 'pose-c');
    poseIndex = (poseIndex + 1) % poses.length;
    if (poses[poseIndex]) wrap.classList.add(poses[poseIndex]);
    hop();
    say(randomLine(), 2600);
  });

  var closeBtn = wrap.querySelector('[data-mascot-close]');
  if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); hide(); });
  if (restore) restore.addEventListener('click', function () { show(); hop(); say(randomLine()); });

  try {
    if (hint && !sessionStorage.getItem(HINTED)) {
      sessionStorage.setItem(HINTED, '1');
      setTimeout(function () { if (!wrap.hidden) say(hint, 5200); }, 2800);
    }
  } catch (e) {}

  if (!reduce) {
    setTimeout(function () { hop(); }, 2400);
  }
})();


/* 追加：点击冒心心 / 闲置睡着 / 拖拽状态 */
(function () {
  var wrap = document.getElementById('mascot');
  if (!wrap) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var idleTimer = 0;

  function hearts(n) {
    if (reduce) return;
    for (var i = 0; i < n; i++) {
      var h = document.createElement('span');
      h.className = 'mascot-heart';
      h.textContent = i % 2 ? '♡' : '♥';
      h.style.setProperty('--hx', ((i - (n - 1) / 2) * 16).toFixed(0) + 'px');
      h.style.animationDelay = (i * 90) + 'ms';
      wrap.appendChild(h);
      setTimeout(function (el) { return function () { el.remove(); }; }(h), 1900);
    }
  }
  function wake() {
    wrap.classList.remove('is-asleep');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (wrap.classList.contains('is-dragging')) return;
      wrap.classList.add('is-asleep');
    }, 90000);
  }
  wrap.addEventListener('click', function () { hearts(3); wake(); });
  wrap.addEventListener('pointerdown', function () { wrap.classList.add('is-dragging'); wake(); });
  window.addEventListener('pointerup', function () { wrap.classList.remove('is-dragging'); });
  wrap.addEventListener('pointerenter', wake);
  wake();
})();

