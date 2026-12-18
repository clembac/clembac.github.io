// Excalidraw-style board: on wide screens the sections sit at different spots of
// one big dotted canvas, and scrolling pans the camera from one spot to the next.
// Small screens, touch-only devices and "reduce motion" keep the normal page.
(function() {
  var big = window.matchMedia('(min-width: 1100px) and (min-height: 600px) and (pointer: fine)');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!big.matches || calm.matches) return;

  var root = document.documentElement;
  var wrap = document.querySelector('.arcade-wrap');
  var inner = document.querySelector('.arcade-inner');
  var main = inner && inner.querySelector('.cv-main');
  if (!main) return;

  var hero = inner.querySelector('.cv-hero');
  var footer = inner.querySelector('.arcade-footer');
  var secs = Array.prototype.filter.call(main.children, function(el) {
    return el.tagName === 'SECTION' || el.tagName === 'ARTICLE';
  });
  if (secs.length < 2) return;

  // One stop per section; the header rides with the summary, the footer with the last section.
  var stops = secs.map(function(s) { return { els: [s], id: s.id }; });
  if (hero) stops[0].els.unshift(hero);
  if (footer) stops[stops.length - 1].els.push(footer);

  // Where each stop sits: column, horizontal nudge and a little tilt, like notes on a board.
  var SPOTS = [[0, 0], [1, 40], [1, 220], [0, 120], [1, 80], [0, 160]];
  var W = Math.round(inner.getBoundingClientRect().width);
  var COL = W + 380, ORIGIN = 400, TRAVEL = 760;

  root.classList.add('board');
  var segs = [], total = 0;

  var layout = function() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var placed = [];
    stops.forEach(function(st, i) {
      var spot = SPOTS[i % SPOTS.length];
      var x = ORIGIN + spot[0] * COL + spot[1];
      var h = 0;
      st.els.forEach(function(el) { el.style.width = W + 'px'; h += el.offsetHeight; });
      // below anything already placed in the same lane, and always a bit lower than the previous stop
      var y = ORIGIN;
      if (i) y = placed[i - 1].y + 260;
      placed.forEach(function(p) {
        if (p.x < x + W && x < p.x + W) y = Math.max(y, p.y + p.h + 240);
      });
      var top = y;
      st.els.forEach(function(el) {
        el.style.left = x + 'px';
        el.style.top = top + 'px';
        top += el.offsetHeight;
      });
      st.x = x; st.y = y; st.h = h;
      placed.push(st);
    });

    // camera path: read each stop top to bottom, then glide to the next one
    segs = []; total = 0;
    stops.forEach(function(st, i) {
      var left = st.x + W / 2 - vw / 2;
      var t0 = st.y - 60;
      var t1 = Math.max(t0, st.y + st.h - vh + 80);
      st.scrollAt = total;
      segs.push({ kind: 'read', from: total, len: t1 - t0, left: left, t0: t0, t1: t1, i: i });
      total += t1 - t0;
      if (i < stops.length - 1) {
        segs.push({ kind: 'glide', from: total, len: TRAVEL, i: i });
        total += TRAVEL;
      }
    });
    segs.forEach(function(s) {
      if (s.kind === 'glide') { s.a = segs[segs.indexOf(s) - 1]; s.b = segs[segs.indexOf(s) + 1]; }
    });

    var right = 0, bottom = 0;
    stops.forEach(function(st) { right = Math.max(right, st.x + W); bottom = Math.max(bottom, st.y + st.h); });
    inner.style.width = (right + ORIGIN) + 'px';
    inner.style.height = (bottom + ORIGIN) + 'px';
    document.body.style.height = (total + vh) + 'px';
    apply();
  };

  var ease = function(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var current = -1;

  var apply = function() {
    var vw = window.innerWidth, vh = window.innerHeight;
    var s = Math.max(0, Math.min(total, window.scrollY));
    var left = 0, top = 0, zoom = 1, at = 0;
    for (var k = 0; k < segs.length; k++) {
      var g = segs[k];
      if (s > g.from + g.len && k < segs.length - 1) continue;
      var t = g.len ? Math.max(0, Math.min(1, (s - g.from) / g.len)) : 0;
      if (g.kind === 'read') {
        left = g.left; top = g.t0 + (g.t1 - g.t0) * t; at = g.i;
      } else {
        var e = ease(t);
        left = g.a.left + (g.b.left - g.a.left) * e;
        top = g.a.t1 + (g.b.t0 - g.a.t1) * e;
        zoom = 1 - 0.22 * Math.sin(Math.PI * t);   // zoom out a little while travelling
        at = t < 0.5 ? g.i : g.i + 1;
      }
      break;
    }
    var cx = left + vw / 2, cy = top + vh / 2;
    inner.style.transform = 'translate(' + (vw / 2) + 'px,' + (vh / 2) + 'px) scale(' + zoom + ') translate(' + (-cx) + 'px,' + (-cy) + 'px)';
    var size = 22 * zoom;
    wrap.style.backgroundSize = size + 'px ' + size + 'px';
    wrap.style.backgroundPosition = (vw / 2 - cx * zoom) + 'px ' + (vh / 2 - cy * zoom) + 'px';
    if (at !== current) {
      current = at;
      dots.forEach(function(d, j) { d.classList.toggle('is-on', j === at); d.setAttribute('aria-current', j === at ? 'true' : 'false'); });
    }
  };

  // little map of the board: one dot per stop, click to fly there
  var nav = document.createElement('nav');
  nav.className = 'board-nav';
  nav.setAttribute('aria-label', 'Board');
  var LABELS = { talks: 'Videos & talks', press: 'In the press', community: 'Community', experience: 'Experience' };
  var dots = stops.map(function(st, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'board-dot';
    b.title = i === 0 ? 'Hello' : (LABELS[st.id] || st.id);
    b.setAttribute('aria-label', b.title);
    b.addEventListener('click', function() { go(i); });
    nav.appendChild(b);
    return b;
  });
  var hint = document.createElement('p');
  hint.className = 'board-hint';
  hint.textContent = 'scroll to travel across the board ↓';
  document.body.appendChild(nav);
  document.body.appendChild(hint);

  var go = function(i) { window.scrollTo({ top: stops[i].scrollAt, behavior: 'smooth' }); };

  // in-page links (#talks, #press…) fly to the right spot instead of jumping
  document.addEventListener('click', function(ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].id === id) { ev.preventDefault(); go(i); history.replaceState(null, '', '#' + id); return; }
    }
  });

  // keyboard users: bring the stop that holds the focused element into view
  document.addEventListener('focusin', function(ev) {
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].els.some(function(el) { return el.contains(ev.target); })) {
        if (i !== current) window.scrollTo({ top: stops[i].scrollAt });
        return;
      }
    }
  });

  var raf = 0;
  window.addEventListener('scroll', function() {
    if (raf) return;
    raf = requestAnimationFrame(function() { raf = 0; apply(); });
    hint.classList.add('is-gone');
  }, { passive: true });
  window.addEventListener('resize', function() {
    if (!big.matches) { location.reload(); return; }
    layout();
  });
  calm.addEventListener && calm.addEventListener('change', function() { location.reload(); });

  // sections grow (Read more, another talk…): lay the board out again
  if ('ResizeObserver' in window) {
    var t;
    var ro = new ResizeObserver(function() { clearTimeout(t); t = setTimeout(layout, 50); });
    stops.forEach(function(st) { st.els.forEach(function(el) { ro.observe(el); }); });
  }

  layout();
  if (location.hash) {
    var id = location.hash.slice(1);
    stops.forEach(function(st) { if (st.id === id) window.scrollTo({ top: st.scrollAt }); });
  }
})();
