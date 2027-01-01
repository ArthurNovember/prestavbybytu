/* Prohlížeč fotek na stránkách alb. Bez něj odkazy prostě otevřou velkou fotku. */
(function () {
  'use strict';
  var grid = document.querySelector('[data-fotky]');
  if (!grid || !window.HTMLDialogElement) return;

  var links = Array.prototype.slice.call(grid.querySelectorAll('a'));
  var current = 0;

  function arrow(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var dlg = document.createElement('dialog');
  dlg.className = 'lb';
  dlg.setAttribute('aria-label', 'Fotografie');
  dlg.innerHTML =
    '<div class="lb-bar"><span class="lb-count" aria-live="polite"></span>' +
    '<button type="button" class="lb-close">Zavřít</button></div>' +
    '<div class="lb-stage">' +
    '<button type="button" class="lb-prev" aria-label="Předchozí fotografie">' + arrow('M15 4l-8 8 8 8') + '</button>' +
    '<img alt="">' +
    '<button type="button" class="lb-next" aria-label="Další fotografie">' + arrow('M9 4l8 8-8 8') + '</button>' +
    '</div><p class="lb-cap"></p>';
  document.body.appendChild(dlg);

  var img = dlg.querySelector('img');
  var count = dlg.querySelector('.lb-count');
  var cap = dlg.querySelector('.lb-cap');
  var stage = dlg.querySelector('.lb-stage');

  function show(i) {
    current = (i + links.length) % links.length;
    var a = links[current];
    var w = +a.getAttribute('data-w'), h = +a.getAttribute('data-h');
    img.classList.add('is-loading');
    // malé fotky ze starého webu nezvětšuj víc než o polovinu, ať nejsou rozmazané
    img.style.maxWidth = Math.round(w * 1.5) + 'px';
    img.style.maxHeight = Math.round(h * 1.5) + 'px';
    img.alt = a.querySelector('img').alt;
    img.src = a.href;
    count.textContent = (current + 1) + ' / ' + links.length;
    cap.textContent = a.getAttribute('data-popis') || '';
    [current - 1, current + 1].forEach(function (n) {
      var l = links[(n + links.length) % links.length];
      if (l) new Image().src = l.href;
    });
  }

  img.addEventListener('load', function () { img.classList.remove('is-loading'); });
  img.addEventListener('error', function () { img.classList.remove('is-loading'); });

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      show(i);
      dlg.showModal();
    });
  });

  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });
  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
  stage.addEventListener('click', function (e) { if (e.target === stage) dlg.close(); });

  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
  });

  dlg.addEventListener('close', function () {
    img.removeAttribute('src');
    links[current].focus();
  });

  var x0 = null, y0 = null;
  stage.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } else { x0 = null; }
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
