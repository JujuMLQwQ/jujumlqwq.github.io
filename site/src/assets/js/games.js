/* YG — 小游戏：2048 / 贪吃蛇 / 记忆翻牌
   纯前端、无依赖、无网络。分数与最佳成绩存 localStorage。 */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  var tabs = $$('[data-game-tab]');
  var stages = $$('[data-game-stage]');
  var started = {};
  var current = '';

  function show(name) {
    current = name;
    tabs.forEach(function (t) { t.classList.toggle('is-on', t.getAttribute('data-game-tab') === name); });
    stages.forEach(function (s) { s.classList.toggle('is-on', s.getAttribute('data-game-stage') === name); });
    var start = {
      '2048': init2048,
      snake: initSnake,
      memory: initMemory
    }[name];
    if (start && !started[name]) { started[name] = true; start(); }
    if (name === 'snake' && started.snake) snakeResume();
    else if (name !== 'snake') snakePause();
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { show(t.getAttribute('data-game-tab')); });
  });

  /* ==================== 2048 ==================== */
  var b2048, cells = [], state = [], score = 0, best2048 = 0, over2048 = false, mergedFlag = [];
  var SIZE = 4;

  function init2048() {
    b2048 = $('#board2048');
    if (!b2048) return;
    cells = [];
    for (var i = 0; i < SIZE * SIZE; i++) {
      var d = document.createElement('div');
      d.className = 'cell';
      b2048.appendChild(d);
      cells.push(d);
    }
    best2048 = +store.get('yg-2048-best', 0) || 0;
    paintBest2048();
    new2048();

    document.addEventListener('keydown', function (e) {
      if (current !== '2048') return;
      var map = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', a: 'l', d: 'r', w: 'u', s: 'd', A: 'l', D: 'r', W: 'u', S: 'd' };
      var dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      move2048(dir);
    });

    var sx = 0, sy = 0, tracking = false;
    b2048.addEventListener('pointerdown', function (e) { tracking = true; sx = e.clientX; sy = e.clientY; });
    b2048.addEventListener('pointerup', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
      move2048(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'));
    });
    var restart = $('[data-restart="2048"]');
    if (restart) restart.addEventListener('click', new2048);
  }

  function new2048() {
    state = [];
    for (var i = 0; i < SIZE * SIZE; i++) state.push(0);
    score = 0; over2048 = false; mergedFlag = [];
    spawn2048(); spawn2048(); draw2048();
    set2048Status('');
    paintScore2048();
  }

  function spawn2048() {
    var empty = [];
    for (var i = 0; i < state.length; i++) if (!state[i]) empty.push(i);
    if (!empty.length) return;
    var idx = empty[Math.floor(Math.random() * empty.length)];
    state[idx] = Math.random() < 0.9 ? 2 : 4;
    mergedFlag[idx] = true;
  }

  function draw2048() {
    for (var i = 0; i < state.length; i++) {
      var v = state[i];
      cells[i].textContent = v ? String(v) : '';
      if (v) cells[i].setAttribute('data-v', String(v)); else cells[i].removeAttribute('data-v');
      cells[i].classList.toggle('pop', !!mergedFlag[i]);
    }
    mergedFlag = [];
  }

  function paintScore2048() {
    var s = $('[data-score="2048"]'); if (s) s.textContent = String(score);
    var b = $('[data-best="2048"]'); if (b) b.textContent = String(best2048);
  }
  function paintBest2048() { var b = $('[data-best="2048"]'); if (b) b.textContent = String(best2048); }
  function set2048Status(msg) {
    var el = $('[data-status="2048"]'); if (!el) return;
    el.textContent = msg; el.style.opacity = msg ? '1' : '0';
  }

  function lineIndices(dir, n) {
    var idx = [], i;
    if (dir === 'l') { for (i = 0; i < SIZE; i++) idx.push(n * SIZE + i); }
    else if (dir === 'r') { for (i = SIZE - 1; i >= 0; i--) idx.push(n * SIZE + i); }
    else if (dir === 'u') { for (i = 0; i < SIZE; i++) idx.push(i * SIZE + n); }
    else { for (i = SIZE - 1; i >= 0; i--) idx.push(i * SIZE + n); }
    return idx;
  }

  function move2048(dir) {
    if (over2048) return;
    var moved = false, gained = 0;
    for (var n = 0; n < SIZE; n++) {
      var idxs = lineIndices(dir, n);
      var vals = idxs.map(function (ix) { return state[ix]; }).filter(Boolean);
      var out = [];
      for (var i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) { out.push(vals[i] * 2); gained += vals[i] * 2; i++; }
        else out.push(vals[i]);
      }
      while (out.length < SIZE) out.push(0);
      for (var j = 0; j < SIZE; j++) {
        if (state[idxs[j]] !== out[j]) moved = true;
        state[idxs[j]] = out[j];
      }
    }
    if (!moved) return;
    score += gained;
    if (score > best2048) { best2048 = score; store.set('yg-2048-best', best2048); }
    spawn2048();
    draw2048();
    paintScore2048();
    if (isStuck2048()) {
      over2048 = true;
      set2048Status('GAME OVER');
    }
  }

  function isStuck2048() {
    for (var i = 0; i < state.length; i++) {
      if (!state[i]) return false;
      var r = i % SIZE, c = Math.floor(i / SIZE);
      if (r < SIZE - 1 && state[i] === state[i + 1]) return false;
      if (c < SIZE - 1 && state[i] === state[i + SIZE]) return false;
    }
    return true;
  }

  /* ==================== 贪吃蛇 ==================== */
  var snakeCanvas, sctx, snakeTimer = null, snakePaused = false, snakeOver = false;
  var GRID = 20, CELLPX = 22;
  var snake, sdir, squeue, food, snakeScore, snakeBest = 0;

  function initSnake() {
    snakeCanvas = $('#snake-canvas');
    if (!snakeCanvas) return;
    snakeCanvas.width = GRID * CELLPX;
    snakeCanvas.height = GRID * CELLPX;
    sctx = snakeCanvas.getContext('2d');
    snakeBest = +store.get('yg-snake-best', 0) || 0;
    var b = $('[data-best="snake"]'); if (b) b.textContent = String(snakeBest);
    newSnake();

    document.addEventListener('keydown', function (e) {
      if (current !== 'snake') return;
      var map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1], A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1] };
      var d = map[e.key];
      if (!d) return;
      e.preventDefault();
      var last = squeue.length ? squeue[squeue.length - 1] : sdir;
      if (last[0] === -d[0] && last[1] === -d[1]) return;
      if (last[0] === d[0] && last[1] === d[1]) return;
      if (squeue.length < 3) squeue.push(d);
    });

    var sx = 0, sy = 0, tracking = false;
    snakeCanvas.addEventListener('pointerdown', function (e) { tracking = true; sx = e.clientX; sy = e.clientY; });
    snakeCanvas.addEventListener('pointerup', function (e) {
      if (!tracking) return;
      tracking = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
      var d = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1];
      var last = squeue.length ? squeue[squeue.length - 1] : sdir;
      if (last[0] === -d[0] && last[1] === -d[1]) return;
      if (squeue.length < 3) squeue.push(d);
    });

    var restart = $('[data-restart="snake"]');
    if (restart) restart.addEventListener('click', newSnake);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) snakePause(); else if (current === 'snake' && started.snake && !snakeOver) snakeResume();
    });
    snakeResume();
  }

  function newSnake() {
    snake = [[8, 10], [7, 10], [6, 10]];
    sdir = [1, 0]; squeue = [];
    snakeScore = 0; snakeOver = false;
    placeFood();
    var s = $('[data-score="snake"]'); if (s) s.textContent = '0';
    var st = $('[data-status="snake"]'); if (st) { st.textContent = ''; st.style.opacity = '0'; }
    drawSnake();
    snakeResume();
  }

  function placeFood() {
    while (true) {
      var f = [Math.floor(Math.random() * GRID), Math.floor(Math.random() * GRID)];
      var hit = snake.some(function (p) { return p[0] === f[0] && p[1] === f[1]; });
      if (!hit) { food = f; return; }
    }
  }

  function snakePause() { if (snakeTimer) { clearInterval(snakeTimer); snakeTimer = null; } }
  function snakeResume() {
    if (snakeTimer || snakeOver || current !== 'snake') return;
    snakeTimer = setInterval(stepSnake, 118);
  }

  function stepSnake() {
    if (squeue.length) sdir = squeue.shift();
    var head = [snake[0][0] + sdir[0], snake[0][1] + sdir[1]];
    if (head[0] < 0 || head[1] < 0 || head[0] >= GRID || head[1] >= GRID) return endSnake();
    for (var i = 1; i < snake.length - 1; i++) {
      if (snake[i][0] === head[0] && snake[i][1] === head[1]) return endSnake();
    }
    snake.unshift(head);
    if (head[0] === food[0] && head[1] === food[1]) {
      snakeScore += 10;
      if (snakeScore > snakeBest) { snakeBest = snakeScore; store.set('yg-snake-best', snakeBest); var b = $('[data-best="snake"]'); if (b) b.textContent = String(snakeBest); }
      var s = $('[data-score="snake"]'); if (s) s.textContent = String(snakeScore);
      placeFood();
    } else {
      snake.pop();
    }
    drawSnake();
  }

  function endSnake() {
    snakeOver = true;
    snakePause();
    var st = $('[data-status="snake"]');
    if (st) { st.textContent = 'GAME OVER'; st.style.opacity = '1'; }
  }

  function drawSnake() {
    if (!sctx) return;
    var W = GRID * CELLPX;
    sctx.clearRect(0, 0, W, W);
    var grid = 'rgba(255,255,255,0.045)';
    var dark = document.documentElement.getAttribute('data-theme') !== 'light';
    grid = dark ? 'rgba(255,255,255,0.05)' : 'rgba(20,18,30,0.07)';
    sctx.strokeStyle = grid; sctx.lineWidth = 1;
    for (var i = 0; i <= GRID; i++) {
      sctx.beginPath(); sctx.moveTo(i * CELLPX, 0); sctx.lineTo(i * CELLPX, W); sctx.stroke();
      sctx.beginPath(); sctx.moveTo(0, i * CELLPX); sctx.lineTo(W, i * CELLPX); sctx.stroke();
    }
    sctx.fillStyle = '#f472b6';
    roundRect(sctx, food[1] * CELLPX + 4, food[0] * CELLPX + 4, CELLPX - 8, CELLPX - 8, 5);
    sctx.fill();
    for (var j = snake.length - 1; j >= 0; j--) {
      var p = snake[j];
      var t = j / Math.max(1, snake.length);
      sctx.fillStyle = j === 0 ? '#a78bfa' : mix('#22d3ee', '#a78bfa', t);
      roundRect(sctx, p[1] * CELLPX + 3, p[0] * CELLPX + 3, CELLPX - 6, CELLPX - 6, 6);
      sctx.fill();
    }
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function mix(a, b, t) {
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    var A = hex(a), B = hex(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' + Math.round(A[1] + (B[1] - A[1]) * t) + ',' + Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }

  /* ==================== 记忆翻牌 ==================== */
  var memGrid, memCards = [], memOpen = [], memMoves = 0, memDone = 0, memTimer = null, memStart = 0, memLock = false;
  var SYMBOLS = ['✦', '✧', '❖', '✺', '☾', '☀', '❄', '⚡'];

  function initMemory() {
    memGrid = $('#memory-grid');
    if (!memGrid) return;
    var restart = $('[data-restart="memory"]');
    if (restart) restart.addEventListener('click', newMemory);
    newMemory();
  }

  function newMemory() {
    memGrid.innerHTML = '';
    memCards = []; memOpen = []; memMoves = 0; memDone = 0; memLock = false;
    var deck = SYMBOLS.concat(SYMBOLS);
    for (var i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    deck.forEach(function (sym) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'mcard';
      card.setAttribute('aria-label', 'card');
      var face = document.createElement('span');
      face.className = 'face';
      face.textContent = sym;
      var back = document.createElement('span');
      back.className = 'back';
      back.textContent = '?';
      card.appendChild(back); card.appendChild(face);
      card.addEventListener('click', function () { flipMemory(card, sym); });
      memGrid.appendChild(card);
      memCards.push(card);
    });
    var mv = $('[data-moves="memory"]'); if (mv) mv.textContent = '0';
    var tm = $('[data-time="memory"]'); if (tm) tm.textContent = '0:00';
    var st = $('[data-status="memory"]'); if (st) { st.textContent = ''; st.style.opacity = '0'; }
    if (memTimer) clearInterval(memTimer);
    memStart = Date.now();
    memTimer = setInterval(function () {
      var el = $('[data-time="memory"]');
      if (!el) return;
      var s = Math.floor((Date.now() - memStart) / 1000);
      el.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    }, 500);
  }

  function flipMemory(card, sym) {
    if (memLock || card.classList.contains('open') || card.classList.contains('done')) return;
    card.classList.add('open');
    memOpen.push({ card: card, sym: sym });
    if (memOpen.length < 2) return;
    memMoves++;
    var mv = $('[data-moves="memory"]'); if (mv) mv.textContent = String(memMoves);
    var a = memOpen[0], b = memOpen[1];
    if (a.sym === b.sym) {
      a.card.classList.add('done'); b.card.classList.add('done');
      a.card.classList.remove('open'); b.card.classList.remove('open');
      memOpen = [];
      memDone++;
      if (memDone === SYMBOLS.length) {
        if (memTimer) { clearInterval(memTimer); memTimer = null; }
        var st = $('[data-status="memory"]');
        if (st) { st.textContent = 'CLEAR'; st.style.opacity = '1'; }
        var bestMoves = +store.get('yg-memory-best', 0) || 0;
        if (!bestMoves || memMoves < bestMoves) store.set('yg-memory-best', memMoves);
      }
    } else {
      memLock = true;
      setTimeout(function () {
        a.card.classList.remove('open'); b.card.classList.remove('open');
        memOpen = []; memLock = false;
      }, 620);
    }
  }

  /* ---------- 入口 ---------- */
  var first = tabs[0];
  if (first) show(first.getAttribute('data-game-tab'));
})();
