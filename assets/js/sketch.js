window.addEventListener('load', function() {
  if (!window.rough) return;
  var INK = '#1e1e1e';
  var NS = 'http://www.w3.org/2000/svg';
  var PAD = 6;
  var seed = 1;

  // kind: rect | circle | underline | rail ; fill: optional pastel colour
  function sketch(el, kind, opt) {
    opt = opt || {};
    el.setAttribute('data-rough', kind);
    var mySeed = seed++;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'rough-svg');
    svg.setAttribute('aria-hidden', 'true');
    el.insertBefore(svg, el.firstChild);
    var rc = rough.svg(svg);
    var draw = function() {
      var w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      svg.setAttribute('width', w + PAD * 2);
      svg.setAttribute('height', h + PAD * 2);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var o = {
        seed: mySeed, stroke: INK, strokeWidth: opt.width || 1.4,
        roughness: opt.roughness || 1.1, bowing: 1.2,
        fill: opt.fill, fillStyle: opt.fillStyle || 'hachure',
        hachureGap: 6, fillWeight: 1.1
      };
      var node;
      if (kind === 'rect') node = rc.rectangle(PAD, PAD, w, h, o);
      else if (kind === 'circle') node = rc.ellipse(PAD + w / 2, PAD + h / 2, w + 4, h + 4, o);
      else if (kind === 'topline') node = rc.line(PAD, PAD + 1, PAD + w, PAD - 1, o);
      else if (kind === 'underline') node = rc.line(PAD, PAD + h + 1, PAD + w, PAD + h - 1, o);
      else if (kind === 'tv') {
        var g = document.createElementNS(NS, 'g');
        var track = el.querySelector('.cv-video-track');
        var tx = PAD + track.offsetLeft, ty = PAD + track.offsetTop;
        var tw = track.offsetWidth, th = track.offsetHeight;
        var cx = PAD + w / 2;
        var C = function(extra) { return Object.assign({}, o, extra); };
        // caisse de la télé : fond crème + hachures orange + contre-hachures roses
        g.appendChild(rc.rectangle(PAD, PAD, w, h, C({ fill: '#fff4e6', fillStyle: 'solid', strokeWidth: 0.01, stroke: 'none' })));
        g.appendChild(rc.rectangle(PAD, PAD, w, h, C({ fill: '#ffc078', fillStyle: 'hachure', hachureGap: 9, strokeWidth: 2.2 })));
        // bandeau du bas (panneau de contrôle) en vert
        var py = ty + th + 8;
        if (PAD + h - py > 14) g.appendChild(rc.rectangle(PAD + 8, py, w - 16, PAD + h - py - 6, C({ fill: '#b2f2bb', fillStyle: 'zigzag', hachureGap: 7, strokeWidth: 1.2 })));
        // écran : cadre bleu
        g.appendChild(rc.rectangle(tx - 9, ty - 9, tw + 18, th + 18, C({ fill: '#a5d8ff', fillStyle: 'solid', strokeWidth: 1.8 })));
        // antennes + socle violet, boules rose et bleue
        g.appendChild(rc.arc(cx, PAD, 60, 34, Math.PI, Math.PI * 2, true, C({ fill: '#eebefa', fillStyle: 'solid' })));
        g.appendChild(rc.line(cx - 6, PAD - 14, cx - 70, PAD - 62, C({ strokeWidth: 2 })));
        g.appendChild(rc.line(cx + 6, PAD - 14, cx + 78, PAD - 56, C({ strokeWidth: 2 })));
        g.appendChild(rc.circle(cx - 70, PAD - 62, 14, C({ fill: '#ff8787', fillStyle: 'solid' })));
        g.appendChild(rc.circle(cx + 78, PAD - 56, 14, C({ fill: '#4dabf7', fillStyle: 'solid' })));
        // petite étoile jaune collée sur le coin
        var sx = PAD + 26, sy = PAD + 4, pts = [];
        for (var k = 0; k < 10; k++) { var r = k % 2 ? 7 : 16, a = -Math.PI / 2 + k * Math.PI / 5; pts.push([sx + r * Math.cos(a), sy + r * Math.sin(a)]); }
        g.appendChild(rc.polygon(pts, C({ fill: '#ffd43b', fillStyle: 'solid', strokeWidth: 1.4 })));
        // boutons de réglage : rose, bleu, jaune
        var by = PAD + h - 22;
        g.appendChild(rc.circle(PAD + w - 32, by, 20, C({ fill: '#ffc9c9', fillStyle: 'solid' })));
        g.appendChild(rc.circle(PAD + w - 60, by, 20, C({ fill: '#a5d8ff', fillStyle: 'solid' })));
        g.appendChild(rc.circle(PAD + w - 88, by, 20, C({ fill: '#ffec99', fillStyle: 'solid' })));
        g.appendChild(rc.line(PAD + w - 146, by - 5, PAD + w - 110, by - 5, o));
        g.appendChild(rc.line(PAD + w - 146, by + 1, PAD + w - 110, by + 1, o));
        g.appendChild(rc.line(PAD + w - 146, by + 7, PAD + w - 110, by + 7, o));
        // pieds avec patins colorés
        g.appendChild(rc.line(PAD + 46, PAD + h, PAD + 30, PAD + h + 22, C({ strokeWidth: 2.2 })));
        g.appendChild(rc.line(PAD + w - 46, PAD + h, PAD + w - 30, PAD + h + 22, C({ strokeWidth: 2.2 })));
        g.appendChild(rc.ellipse(PAD + 30, PAD + h + 24, 22, 9, C({ fill: '#eebefa', fillStyle: 'solid' })));
        g.appendChild(rc.ellipse(PAD + w - 30, PAD + h + 24, 22, 9, C({ fill: '#eebefa', fillStyle: 'solid' })));
        node = g;
      }
      else if (kind === 'rail') {
        var x = PAD + parseFloat(getComputedStyle(el).getPropertyValue('--rail')) / 2;
        node = rc.line(x, PAD + 16, x + 1, PAD + h - 16, o);
      }
      if (node) svg.appendChild(node);
    };
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(el);
    return draw;
  }

  var q = function(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var PASTEL = ['#a5d8ff', '#b2f2bb', '#ffec99', '#ffc9c9', '#eebefa', '#99e9f2'];

  q('.cv-hero-msg').forEach(function(b) { sketch(b, 'rect', { fill: b.classList.contains('cv-hero-mail') ? '#a5d8ff' : '#ffec99' }); });
  q('.cv-summary-h2').forEach(function(h) { sketch(h, 'underline', { width: 2, roughness: 1.6 }); });
  q('.cv-card h2').forEach(function(h) { sketch(h, 'underline', { width: 2, roughness: 1.6 }); });
  // ── Schéma d'architecture du parcours ──
  var grid = document.querySelector('.arch-grid');
  if (grid) {
    var nodeOf = function(k) { return grid.querySelector('.arch-node[data-k="' + k + '"]'); };
    var EDGES = [
      ['uca', 'groningen'], ['groningen', 'paris1'], ['paris1', 'essec'], ['essec', 'air-france'],
      ['air-france', 'saegus'], ['saegus', 'namr'], ['namr', 'brut'],
      ['brut', 'cma-media'], ['pollen', 'brut', { dashed: true }]
    ];
    var edgeSvg = document.createElementNS(NS, 'svg');
    edgeSvg.setAttribute('class', 'arch-edges');
    edgeSvg.setAttribute('aria-hidden', 'true');
    grid.insertBefore(edgeSvg, grid.firstChild);
    var erc = rough.svg(edgeSvg);
    var labels = [];
    var nodeDraws = [];

    var box = function(el) {
      var g = grid.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height,
               cx: r.left - g.left + r.width / 2, cy: r.top - g.top + r.height / 2 };
    };
    var arrowHead = function(x, y, ang, o) {
      var L = 12, s = 0.5;
      edgeSvg.appendChild(erc.line(x, y, x - L * Math.cos(ang - s), y - L * Math.sin(ang - s), o));
      edgeSvg.appendChild(erc.line(x, y, x - L * Math.cos(ang + s), y - L * Math.sin(ang + s), o));
    };
    var label = function(text, x, y, cls) {
      var el = document.createElement('span');
      el.className = cls;
      el.textContent = text;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      grid.appendChild(el);
      labels.push(el);
    };
    // ── doodles : un petit dessin par carte ──
    var drawDoodle = function(k, x, y, sd, rot) {
      var tf = 'translate(' + x + ',' + y + ') rotate(' + (rot || 0) + ' 18 18)';
      var o = { seed: sd, stroke: INK, strokeWidth: 1.3, roughness: 0.9, bowing: 0.8 };
      var F = function(fill, extra) { return Object.assign({}, o, { fill: fill, fillStyle: 'solid' }, extra || {}); };
      var P = function(d, opt) { var g = erc.path(d, opt || o); g.setAttribute('transform', tf); edgeSvg.appendChild(g); };
      var add = function(node) { node.setAttribute('transform', tf); edgeSvg.appendChild(node); };
      if (k === 'air-france') {          // petit avion
        P('M-14 22 L-4 22 M-18 27 L-6 27', Object.assign({}, o, { strokeLineDash: [3, 3] }));
        P('M0 22 L30 14 Q38 12 35 18 L4 27 Z', F('#ffffff'));
        P('M14 18 L9 6 L14 6 L22 16 Z', F('#ffc9c9'));
        P('M17 24 L15 35 L19 35 L24 22 Z', F('#ffc9c9'));
        P('M3 25 L0 15 L4 15 L8 23', F('#ffc9c9'));
      } else if (k === 'namr') {         // immeubles
        add(erc.rectangle(0, 14, 10, 22, F('#eebefa')));
        add(erc.rectangle(10, 2, 13, 34, F('#ffffff')));
        add(erc.rectangle(23, 10, 11, 26, F('#eebefa')));
        P('M13 8 L15 8 M18 8 L20 8 M13 15 L15 15 M18 15 L20 15 M13 22 L15 22 M18 22 L20 22 M3 20 L7 20 M3 27 L7 27 M26 16 L31 16 M26 23 L31 23');
      } else if (k === 'saegus') {       // ampoule d'idée
        P('M18 30 L18 40');
        add(erc.circle(18, 14, 20, F('#ffec99')));
        add(erc.rectangle(13, 23, 10, 7, F('#ffffff')));
        P('M18 -2 L18 -6 M4 4 L1 1 M32 4 L35 1 M2 15 L-2 15 M34 15 L38 15');
      } else if (k === 'brut') {         // petite télé
        add(erc.rectangle(2, 12, 32, 22, F('#ffd8a8')));
        add(erc.rectangle(6, 16, 18, 14, F('#a5d8ff')));
        P('M18 12 L10 2 M18 12 L26 3');
        add(erc.circle(29, 20, 4, F('#ffc9c9')));
      } else if (k === 'cma-media') {    // mégaphone
        P('M2 14 L2 24 L10 24 L28 33 L28 5 L10 14 Z', F('#ffec99'));
        P('M33 13 Q37 19 33 25 M37 9 Q43 19 37 29');
        P('M6 24 L8 32 L13 32 L11 24');
      } else if (k === 'pollen') {       // tableau noir
        add(erc.rectangle(2, 2, 32, 22, F('#2f4f3a', { stroke: INK })));
        P('M7 9 Q12 5 16 9 T26 9 M7 16 L22 16', Object.assign({}, o, { stroke: '#ffffff' }));
        P('M8 24 L4 36 M28 24 L32 36');
      } else if (k === 'uca') {          // soleil de Nice
        add(erc.circle(18, 16, 16, F('#ffd43b')));
        P('M18 2 L18 -3 M18 30 L18 35 M4 16 L-1 16 M32 16 L37 16 M8 6 L5 3 M28 6 L31 3 M8 26 L5 29 M28 26 L31 29');
      } else if (k === 'groningen') {    // tulipe
        P('M18 36 L18 16 M18 28 Q10 24 8 30 Q14 32 18 28');
        P('M10 6 L14 12 L18 4 L22 12 L26 6 L26 14 Q18 22 10 14 Z', F('#ff8787'));
      } else if (k === 'paris1') {       // fronton / colonnes
        P('M2 12 L18 3 L34 12 Z', F('#a5d8ff'));
        add(erc.rectangle(3, 31, 30, 4, F('#ffffff')));
        P('M7 13 L7 31 M14 13 L14 31 M22 13 L22 31 M29 13 L29 31');
      } else if (k === 'essec') {        // toque de diplômé
        P('M0 12 L18 4 L36 12 L18 20 Z', F('#343a40'));
        P('M8 16 L8 25 Q18 31 28 25 L28 16', F('#495057'));
        P('M30 13 L31 24');
        add(erc.circle(31, 26, 4, F('#ffd43b')));
        P('M-6 30 L-14 38 M2 34 L-4 44 M10 34 L8 44', Object.assign({}, o, { strokeLineDash: [3, 3] }));
      }
    };
    var drawEdges = function() {
      while (edgeSvg.firstChild) edgeSvg.removeChild(edgeSvg.firstChild);
      labels.forEach(function(l) { l.remove(); });
      labels = [];
      // zone "CMA Media group" autour de Brut. et CMA Media
      var zb = box(nodeOf('brut')), zc = box(nodeOf('cma-media'));
      var zx = Math.min(zb.x, zc.x) - 14, zy = Math.min(zb.y, zc.y) - 14;
      var zw = Math.max(zb.x + zb.w, zc.x + zc.w) + 14 - zx;
      var zh = Math.max(zb.y + zb.h, zc.y + zc.h) + 14 - zy;
      edgeSvg.appendChild(erc.rectangle(zx, zy, zw, zh, {
        seed: 7, stroke: '#9a9a9a', strokeWidth: 1.3, roughness: 1.2,
        strokeLineDash: [7, 7], fill: '#fff9db', fillStyle: 'solid'
      }));
      if (window.matchMedia('(max-width: 640px)').matches) label('CMA Media group', zx + 6, zy + zh + 4, 'arch-zone-label');
      else label('CMA Media group', zx + zw - 4, zy - 22, 'arch-zone-label is-right');

      // zone "Studies" autour des diplômes
      var sb = ['uca', 'groningen', 'paris1', 'essec'].map(function(k) { return box(nodeOf(k)); });
      var sx0 = Math.min.apply(null, sb.map(function(b) { return b.x; })) - 16;
      var sy0 = Math.min.apply(null, sb.map(function(b) { return b.y; })) - 16;
      var sx1 = Math.max.apply(null, sb.map(function(b) { return b.x + b.w; })) + 16;
      var sy1 = Math.max.apply(null, sb.map(function(b) { return b.y + b.h; })) + 16;
      edgeSvg.appendChild(erc.rectangle(sx0, sy0, sx1 - sx0, sy1 - sy0, {
        seed: 9, stroke: '#3bc9db', strokeWidth: 1.4, roughness: 1.2,
        strokeLineDash: [7, 7], fill: '#f0fcfd', fillStyle: 'solid'
      }));
      if (window.matchMedia('(max-width: 640px)').matches) label('🎓 Studies', sx0 + 6, sy0 - 24, 'arch-zone-label arch-zone-study');
      else label('🎓 Studies', sx0 + 10, sy1 - 34, 'arch-zone-label arch-zone-study');
      var wb = box(nodeOf('air-france'));
      label('💼 Work', wb.x - 2, wb.y - 30, 'arch-zone-label arch-zone-work');

      // petits doodles autour des cartes
      // chaque doodle a sa place : posé, accroché, en vol, qui pousse…
      var SPOT = {
        'uca':        function(b) { return [b.x - 20, b.y - 22, -8]; },             // soleil qui se lève dans le coin
        'groningen':  function(b) { return [b.x + b.w - 44, b.y - 37, 6]; },        // tulipe qui pousse sur la carte
        'paris1':     function(b) { return [b.x + 8, b.y + b.h + 3, 0]; },          // colonnes posées sous la carte
        'essec':      function(b) { return [b.x - 52, b.y + 2, -22]; },             // toque lancée en l'air
        'air-france': function(b) { return [b.x + 22, b.y + b.h + 4, -16]; },       // avion qui décolle sous la carte
        'saegus':     function(b) { return [b.x + 18, b.y + b.h + 4, 180]; },       // ampoule qui pend comme une lampe
        'namr':       function(b) { return [b.x + b.w + 3, b.y + b.h - 37, 0]; },   // immeubles à côté de la carte
        'brut':       function(b) { return [b.x + b.w - 54, b.y - 36, 6]; },       // télé posée sur la carte
        'cma-media':  function(b) { return [b.x + b.w + 4, b.cy - 22, -10]; },      // mégaphone sur le côté
        'pollen':     function(b) { return [b.x + 12, b.y + b.h + 3, 4]; }          // tableau sous la carte
      };
      q('.arch-node').forEach(function(n, i) {
        var f = SPOT[n.dataset.k]; if (!f) return;
        var p = f(box(n));
        drawDoodle(n.dataset.k, p[0], p[1], 40 + i, p[2]);
      });

      EDGES.forEach(function(e, i) {
        var a = box(nodeOf(e[0])), b = box(nodeOf(e[1])), opt = e[2] || {};
        var o = { seed: 20 + i, stroke: INK, strokeWidth: 1.6, roughness: 1.1, bowing: 1.5 };
        if (opt.dashed) o.strokeLineDash = [6, 6];
        var G = 6, pts, ang;
        var dx = b.cx - a.cx, dy = b.cy - a.cy;
        if (Math.abs(dy) < 20) {            // même ligne : horizontal
          var sx = dx > 0 ? a.x + a.w + G : a.x - G, ex = dx > 0 ? b.x - G : b.x + b.w + G;
          pts = [[sx, a.cy], [ex, b.cy]]; ang = dx > 0 ? 0 : Math.PI;
        } else if (Math.abs(dx) < 20) {     // même colonne : vertical
          var sy = dy > 0 ? a.y + a.h + G : a.y - G, ey = dy > 0 ? b.y - G : b.y + b.h + G;
          pts = [[a.cx, sy], [b.cx, ey]]; ang = dy > 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {                             // coude
          var down = dy > 0;
          var y1 = down ? a.y + a.h + G : a.y - G, y2 = down ? b.y - G : b.y + b.h + G, my = (y1 + y2) / 2;
          pts = [[a.cx, y1], [a.cx, my], [b.cx, my], [b.cx, y2]]; ang = down ? Math.PI / 2 : -Math.PI / 2;
        }
        edgeSvg.appendChild(pts.length === 2 ? erc.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], o) : erc.linearPath(pts, o));
        if (!opt.dashed) arrowHead(pts[pts.length - 1][0], pts[pts.length - 1][1], ang, o);
        if (opt.label) {
          var m = pts.length - 1;
          label(opt.label, (pts[0][0] + pts[m][0]) / 2, (pts[0][1] + pts[m][1]) / 2 - 4, 'arch-edge-label');
        }
      });
    };

    var nodes = q('.arch-node');
    nodes.forEach(function(n) {
      var redraw = function() {
        var svg = n.querySelector('.rough-svg');
        if (svg) svg.remove();
        n.removeAttribute('data-rough');
        sketch(n, 'rect', {
          fill: n.dataset.fill, fillStyle: 'solid', width: 1.6
        });
      };
      nodeDraws.push(redraw);
      redraw();
    });

    drawEdges();

    var hint = document.createElement('p');
    hint.className = 'arch-hint';
    hint.textContent = 'psst… you can drag anything on this page';
    grid.closest('.arch').appendChild(hint);
    var raf = 0;
    window.__archRedraw = function() {
      if (raf) return;
      raf = requestAnimationFrame(function() { raf = 0; drawEdges(); });
    };
    if ('ResizeObserver' in window) {
      var t;
      new ResizeObserver(function() { clearTimeout(t); t = setTimeout(drawEdges, 60); }).observe(grid);
    }
  }
  // ── Community : badges de conférence suspendus ──
  q('.badge').forEach(function(bd, i) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'rough-svg');
    svg.setAttribute('aria-hidden', 'true');
    bd.insertBefore(svg, bd.firstChild);
    bd.setAttribute('data-rough', 'badge');
    var rc = rough.svg(svg);
    var draw = function() {
      var w = bd.offsetWidth, h = bd.offsetHeight, band = bd.querySelector('.badge-org').offsetHeight;
      svg.setAttribute('width', w + PAD * 2);
      svg.setAttribute('height', h + PAD * 2);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var o = { seed: 300 + i * 7, stroke: INK, strokeWidth: 1.5, roughness: 1.1, bowing: 1.2 };
      var cx = PAD + w / 2;
      var fill = bd.dataset.fill;
      var DEEP = { '#a5d8ff': '#4dabf7', '#b2f2bb': '#51cf66', '#eebefa': '#cc5de8', '#99e9f2': '#22b8cf', '#ffec99': '#fcc419', '#ffc9c9': '#ff8787' };
      var TINT = { '#a5d8ff': '#f0f8ff', '#b2f2bb': '#f1fcf3', '#eebefa': '#fbf3fd', '#99e9f2': '#effcfd', '#ffec99': '#fffbe6', '#ffc9c9': '#fff3f3' };
      var STICK = ['#ffec99', '#ffc9c9', '#ffd8a8', '#b2f2bb'];
      var deep = DEEP[fill] || '#6b6b6b';
      // cordon de la couleur du badge (double trait)
      svg.appendChild(rc.line(cx - 7, PAD + 12, cx - 30, PAD - 52, Object.assign({}, o, { strokeWidth: 4, stroke: deep })));
      svg.appendChild(rc.line(cx + 7, PAD + 12, cx + 30, PAD - 52, Object.assign({}, o, { strokeWidth: 4, stroke: deep })));
      // carte légèrement teintée
      svg.appendChild(rc.rectangle(PAD, PAD, w, h, Object.assign({}, o, { fill: TINT[fill] || '#ffffff', fillStyle: 'solid' })));
      // gommette colorée en bas à droite
      svg.appendChild(rc.circle(PAD + w - 22, PAD + h - 22, 22, Object.assign({}, o, { fill: STICK[i % STICK.length], fillStyle: 'solid', strokeWidth: 1.2 })));
      // bandeau couleur
      svg.appendChild(rc.rectangle(PAD, PAD, w, band, Object.assign({}, o, { fill: bd.dataset.fill, fillStyle: 'hachure', hachureGap: 5, strokeWidth: 1.2 })));
      // fente + clip
      svg.appendChild(rc.rectangle(cx - 16, PAD + 8, 32, 8, Object.assign({}, o, { fill: '#ffffff', fillStyle: 'solid', strokeWidth: 1.2 })));
      svg.appendChild(rc.line(cx - 7, PAD + 12, cx + 7, PAD + 12, Object.assign({}, o, { strokeWidth: 2.6, stroke: deep })));
    };
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(bd);
  });

  // ── Tout est déplaçable (souris, stylet, appui long au doigt) ──
  (function() {
    var SEL = [
      '.cv-hello', '.cv-brand', '.cv-hero-tagline', '.cv-hero-msg',
      '.cv-card h2', '.cv-conf-text', '.cv-video-slider',
      '.arch-node', '.badge', '.press-clip', '.cv-me', '.arcade-footer'
    ];
    var els = q(SEL.join(','));
    var moved = [];
    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'drag-reset';
    resetBtn.textContent = '↺ put everything back';
    resetBtn.hidden = true;
    document.body.appendChild(resetBtn);
    var zTop = 5;
    var after = function(el) { if (el.classList.contains('arch-node') && window.__archRedraw) window.__archRedraw(); };

    els.forEach(function(el) {
      el.classList.add('is-draggable');
      el._dx = 0; el._dy = 0;
      var press = null, drag = false, hold = null, suppress = false;

      var startDrag = function() {
        drag = true;
        el.classList.add('is-dragging');
        el.style.zIndex = ++zTop;
        if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
        if (window.getSelection) window.getSelection().removeAllRanges();
        if (moved.indexOf(el) < 0) moved.push(el);
        resetBtn.hidden = false;
      };
      var onMove = function(e) {
        if (!press) return;
        var mx = e.clientX - press.x, my = e.clientY - press.y;
        if (hold) {
          if (Math.hypot(mx, my) > 8) { clearTimeout(hold); hold = null; press = null; cleanup(); }
          return;
        }
        if (!drag) {
          if (Math.hypot(mx, my) < 5 || press.touch) return;
          startDrag();
        }
        e.preventDefault();
        el._dx = press.dx + mx; el._dy = press.dy + my;
        el.style.translate = el._dx + 'px ' + el._dy + 'px';
        after(el);
      };
      var onUp = function() {
        if (hold) { clearTimeout(hold); hold = null; }
        if (drag) { suppress = true; setTimeout(function() { suppress = false; }, 0); }
        drag = false; press = null;
        el.classList.remove('is-dragging');
        cleanup();
      };
      var onTouchMove = function(e) { if (drag) e.preventDefault(); };
      var cleanup = function() {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        window.removeEventListener('touchmove', onTouchMove);
      };

      el.addEventListener('pointerdown', function(e) {
        if (e.button && e.button !== 0) return;
        if (e.target.closest('iframe')) return;
        e.stopPropagation(); // l'élément le plus profond gagne (ex. badge plutôt que section)
        press = { x: e.clientX, y: e.clientY, dx: el._dx, dy: el._dy, touch: e.pointerType === 'touch' };
        if (press.touch) hold = setTimeout(function() { hold = null; startDrag(); }, 300);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        window.addEventListener('touchmove', onTouchMove, { passive: false });
      });
      el.addEventListener('mousedown', function(e) { if (!e.target.closest('a,button')) e.preventDefault(); });
      el.addEventListener('dragstart', function(e) { e.preventDefault(); });
      // un vrai glisser n'ouvre pas le lien et ne déclenche pas le bouton
      el.addEventListener('click', function(e) { if (suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
      el._reset = function() { el._dx = 0; el._dy = 0; el.style.translate = ''; el.style.zIndex = ''; };
    });

    resetBtn.addEventListener('click', function() {
      moved.forEach(function(el) { el._reset(); });
      moved = [];
      resetBtn.hidden = true;
      if (window.__archRedraw) window.__archRedraw();
    });
  })();

  var foot = document.querySelector('.arcade-footer');
  if (foot) sketch(foot, 'topline', { width: 1.6, roughness: 1.6 });

  var slider = document.querySelector('.cv-video-slider');
  if (slider) sketch(slider, 'tv', { roughness: 1.2 });
  q('.summary-links a').forEach(function(a) { sketch(a, 'rect', { fill: a.dataset.fill, roughness: 1.3 }); });
  q('.cv-me').forEach(function(f) { sketch(f, 'circle', { fill: '#a5d8ff', roughness: 1.6 }); });
  // ── Portrait dessiné à la main (style Excalidraw) ──
  q('.cv-face').forEach(function(svg) {
    var rc = rough.svg(svg), INKF = '#1e1e1e';
    var SKIN = '#f6cfb1', HAIR = '#6b4a35', BEARD = '#7a5a45';
    var base = { stroke: INKF, strokeWidth: 1.6, roughness: 1.1, bowing: 0.8, seed: 3 };
    var o = function(x) { return Object.assign({}, base, x || {}); };
    var P = function(d, x) { svg.appendChild(rc.path(d, o(x))); };
    // veste + chemise
    P('M14 205 Q22 162 68 150 L132 150 Q178 162 186 205 Z', { fill: '#ced4da', fillStyle: 'hachure', hachureGap: 5, hachureAngle: 60 });
    P('M86 126 L86 152 Q100 162 114 152 L114 126 Z', { fill: SKIN, fillStyle: 'solid' });
    P('M78 150 L100 186 L122 150 L112 146 L100 162 L88 146 Z', { fill: '#ffffff', fillStyle: 'solid' });
    // oreilles + visage
    svg.appendChild(rc.ellipse(57, 100, 13, 24, o({ fill: SKIN, fillStyle: 'solid' })));
    svg.appendChild(rc.ellipse(143, 100, 13, 24, o({ fill: SKIN, fillStyle: 'solid' })));
    svg.appendChild(rc.ellipse(100, 96, 84, 106, o({ fill: SKIN, fillStyle: 'solid' })));
    // joues
    svg.appendChild(rc.circle(73, 110, 12, o({ stroke: 'none', fill: '#ffc9c9', fillStyle: 'solid' })));
    svg.appendChild(rc.circle(127, 110, 12, o({ stroke: 'none', fill: '#ffc9c9', fillStyle: 'solid' })));
    // cheveux : volume vers le haut, raie sur le côté
    P('M58 98 Q46 58 70 40 Q80 18 106 20 Q124 14 138 30 Q156 46 146 74 Q145 86 142 98 Q140 78 130 68 Q118 60 104 64 Q92 56 80 62 Q66 70 58 98 Z',
      { fill: HAIR, fillStyle: 'hachure', hachureGap: 3, hachureAngle: -35, fillWeight: 1.3 });
    P('M74 46 Q90 28 112 30 M86 54 Q104 36 132 42 M100 60 Q118 48 140 56', { strokeWidth: 1.2 });
    // barbe + moustache
    P('M60 106 Q64 140 100 147 Q136 140 140 106 Q133 122 120 126 Q100 120 80 126 Q67 122 60 106 Z',
      { fill: BEARD, fillStyle: 'hachure', hachureGap: 3.4, hachureAngle: 45, fillWeight: 1, strokeWidth: 1.2 });
    P('M82 117 Q100 107 118 117 Q100 113 82 117 Z', { fill: BEARD, fillStyle: 'solid' });
    // sourire (dents visibles)
    P('M86 122 Q100 135 114 122 Q100 127 86 122 Z', { fill: '#ffffff', fillStyle: 'solid', strokeWidth: 1.4 });
    // yeux rieurs, sourcils, nez
    P('M75 93 Q82 87 90 93 M110 93 Q118 87 125 93', { strokeWidth: 2 });
    P('M72 82 Q82 75 93 80 M107 80 Q118 75 128 82', { strokeWidth: 2.6 });
    P('M100 90 L97 107 Q101 110 105 107', { strokeWidth: 1.4 });
  });
  q('.press-clip').forEach(function(c) { sketch(c, 'rect', { fill: '#ffffff', fillStyle: 'solid', roughness: 1.2 }); });
  q('.video-article').forEach(function(a) { sketch(a, 'rect', { fill: '#ffffff', fillStyle: 'solid', roughness: 1.3 }); });
  q('.va-more').forEach(function(b) { sketch(b, 'rect', { fill: '#a5d8ff', roughness: 1.4 }); });
  var dl = document.querySelector('.cv-download');
  if (dl) sketch(dl, 'rect', { fill: '#b2f2bb' });
});
