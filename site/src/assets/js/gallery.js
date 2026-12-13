/* Juju · 画廊灯箱 */
(function () {
  'use strict';
  var grid = document.querySelector('[data-gallery]');
  var box = document.querySelector('[data-lightbox]');
  if (!grid || !box) return;
  var items = [].slice.call(grid.querySelectorAll('.m-item'));
  var img = box.querySelector('[data-lb-img]');
  var cap = box.querySelector('[data-lb-cap]');
  var cnt = box.querySelector('[data-lb-count]');
  var cur = 0;
  var closeBtn = box.querySelector('[data-lb-close]');

  function draw(i) {
    cur = (i + items.length) % items.length;
    var fig = items[cur];
    var source = fig.querySelector('img');
    var b = fig.querySelector('figcaption b');
    var s = fig.querySelector('figcaption span');
    img.src = source.getAttribute('src');
    img.alt = source.getAttribute('alt') || '';
    cap.textContent = (b ? b.textContent : '') + (s ? ' · ' + s.textContent : '');
    cnt.textContent = (cur + 1) + ' / ' + items.length;
  }
  function open(i) {
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    draw(i);
    if (closeBtn) closeBtn.focus();
  }
  function close() {
    box.hidden = true;
    document.body.style.overflow = '';
    if (items[cur]) items[cur].focus();
  }
  items.forEach(function (fig, i) {
    fig.addEventListener('click', function () { open(i); });
    fig.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });
  if (closeBtn) closeBtn.addEventListener('click', close);
  box.querySelector('[data-lb-prev]').addEventListener('click', function () { draw(cur - 1); });
  box.querySelector('[data-lb-next]').addEventListener('click', function () { draw(cur + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') draw(cur - 1);
    else if (e.key === 'ArrowRight') draw(cur + 1);
  });
})();
