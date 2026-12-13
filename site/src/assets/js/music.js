/* Juju · WebAudio 现场合成播放器（零音频文件） */
(function () {
  'use strict';
  var root = document.querySelector('[data-player]');
  if (!root) return;
  var ctx = null, master = null, analyser = null, timer = 0;
  var playing = false, idx = 0, nextTime = 0, step = 0, vol = 0.72;

  var LBL = { play: root.getAttribute('data-label-play') || '播放', pause: root.getAttribute('data-label-pause') || '暂停' };

  var TRACKS = [
    { name: 'Night Walk', meta: 'lo-fi · 84 bpm', bpm: 84, kind: 'lofi', root: 220 },
    { name: 'Stardust', meta: 'arpeggio · 108 bpm', bpm: 108, kind: 'arp', root: 261.63 },
    { name: 'Rain on Glass', meta: 'ambient · 66 bpm', bpm: 66, kind: 'ambient', root: 174.61 }
  ];

  var titleEl = root.querySelector('[data-m-title]');
  var metaEl = root.querySelector('[data-m-meta]');
  var stateEl = root.querySelector('[data-m-state]');
  var iconEl = root.querySelector('[data-m-icon]');
  var volEl = root.querySelector('[data-m-vol]');
  var wave = root.querySelector('[data-m-wave]');
  var tracks = [].slice.call(document.querySelectorAll('[data-track]'));

  function ac() {
    if (ctx) return ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = vol * 0.6;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    master.connect(analyser);
    analyser.connect(ctx.destination);
    return ctx;
  }

  function note(freq, when, dur, type, gain) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain || 0.16), when + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(master);
    o.start(when); o.stop(when + dur + 0.05);
  }

  function noise(when, dur, gain, hp) {
    var c = ac(); if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1600;
    var g = c.createGain(); g.gain.value = gain || 0.05;
    src.connect(f); f.connect(g); g.connect(master);
    src.start(when);
  }

  function schedule(t) {
    var tr = TRACKS[idx];
    var beat = 60 / tr.bpm;
    var scale = [0, 2, 3, 7, 10, 12, 14, 15];
    if (tr.kind === 'lofi') {
      note(tr.root / 2, t, beat * 1.8, 'sine', 0.18);
      if (step % 2 === 0) note(tr.root * 1.5, t, beat * 0.9, 'triangle', 0.09);
      if (step % 4 === 2) note(tr.root * 2.25, t, beat * 1.1, 'sine', 0.07);
      noise(t, 0.05, 0.03, 4200);
      if (step % 4 === 0) noise(t, 0.12, 0.06, 900);
    } else if (tr.kind === 'arp') {
      var n = scale[step % scale.length];
      var f = tr.root * Math.pow(2, n / 12);
      note(f, t, beat * 0.7, 'triangle', 0.1);
      note(f * 2, t + beat * 0.5, beat * 0.5, 'sine', 0.05);
      if (step % 3 === 0) note(tr.root / 2, t, beat * 2, 'sine', 0.12);
    } else {
      if (step % 8 === 0) note(tr.root, t, beat * 8, 'sine', 0.12);
      if (step % 8 === 4) note(tr.root * 1.5, t, beat * 4, 'sine', 0.07);
      note(tr.root * (step % 2 ? 3 : 2), t, beat * 1.4, 'sine', 0.035);
    }
    step++;
  }

  function pump() {
    var c = ac(); if (!c) return;
    var beat = 60 / TRACKS[idx].bpm;
    while (nextTime < c.currentTime + 0.25) {
      schedule(nextTime);
      nextTime += beat / 2;
    }
  }

  function start() {
    var c = ac(); if (!c) return;
    if (c.state === 'suspended') c.resume();
    playing = true;
    root.classList.add('is-playing');
    step = 0;
    nextTime = c.currentTime + 0.08;
    clearInterval(timer);
    timer = setInterval(pump, 40);
    pump();
    paint();
    if (stateEl) stateEl.textContent = LBL.play;
    if (iconEl) iconEl.innerHTML = pauseIcon();
    markTrack();
  }
  function stop() {
    playing = false;
    root.classList.remove('is-playing');
    clearInterval(timer);
    timer = 0;
    if (stateEl) stateEl.textContent = LBL.pause;
    if (iconEl) iconEl.innerHTML = playIcon();
    markTrack();
    paint();
  }
  function playIcon() { return '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.2v13.6L19 12z"/></svg>'; }
  function pauseIcon() { return '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3.6" height="14" rx="1.4"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.4"/></svg>'; }

  function load(i, autoplay) {
    idx = (i + TRACKS.length) % TRACKS.length;
    var tr = TRACKS[idx];
    if (titleEl) titleEl.textContent = tr.name;
    if (metaEl) metaEl.textContent = tr.meta;
    markTrack();
    if (autoplay) { stop(); start(); }
  }
  function markTrack() {
    tracks.forEach(function (el, i) { el.classList.toggle('is-on', i === idx && playing); });
  }

  function paint() {
    if (!wave || !wave.getContext) return;
    var g = wave.getContext('2d');
    var w = wave.width = wave.clientWidth || 900;
    var h = wave.height = 140;
    var buf = new Uint8Array(analyser ? analyser.frequencyBinCount : 128);
    function frame() {
      if (!playing) {
        g.clearRect(0, 0, w, h);
        var g0 = g.createLinearGradient(0, 0, w, 0);
        g0.addColorStop(0, 'rgba(255,143,199,.55)'); g0.addColorStop(.5, 'rgba(185,163,255,.45)'); g0.addColorStop(1, 'rgba(134,224,255,.55)');
        g.fillStyle = g0;
        for (var j = 0; j < 64; j++) {
          var vv = 0.16 + Math.abs(Math.sin(j * 0.7)) * 0.44;
          var bh0 = vv * h * 0.7, bw0 = w / 64, x0 = j * bw0 + bw0 * 0.22;
          g.beginPath();
          if (g.roundRect) g.roundRect(x0, (h - bh0) / 2, bw0 * 0.56, bh0, 3); else g.rect(x0, (h - bh0) / 2, bw0 * 0.56, bh0);
          g.fill();
        }
        return;
      }
      if (analyser) analyser.getByteFrequencyData(buf);
      g.clearRect(0, 0, w, h);
      var bars = 64, bw = w / bars;
      var grd = g.createLinearGradient(0, 0, w, 0);
      grd.addColorStop(0, '#ff8fc7'); grd.addColorStop(.5, '#b9a3ff'); grd.addColorStop(1, '#86e0ff');
      g.fillStyle = grd;
      for (var i = 0; i < bars; i++) {
        var v = (buf[Math.floor(i * buf.length / bars)] || 0) / 255;
        var bh = Math.max(3, v * h * 0.85);
        var x = i * bw + bw * 0.22;
        g.globalAlpha = .35 + v * .65;
        g.beginPath();
        if (g.roundRect) g.roundRect(x, (h - bh) / 2, bw * 0.56, bh, 3);
        else g.rect(x, (h - bh) / 2, bw * 0.56, bh);
        g.fill();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    frame();
  }

  var playBtn = root.querySelector('[data-m-play]');
  if (playBtn) playBtn.addEventListener('click', function () { playing ? stop() : start(); });
  var prev = root.querySelector('[data-m-prev]');
  if (prev) prev.addEventListener('click', function () { load(idx - 1, playing); });
  var next = root.querySelector('[data-m-next]');
  if (next) next.addEventListener('click', function () { load(idx + 1, playing); });
  tracks.forEach(function (el, i) {
    el.addEventListener('click', function () { load(i, true); });
  });
  if (volEl) volEl.addEventListener('input', function () {
    vol = Number(volEl.value) / 100;
    if (master) master.gain.value = vol * 0.6;
  });
  markTrack();
  paint();
})();
