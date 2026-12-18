(function() {
  var KEY = 'cb-visited';
  try { if (localStorage.getItem(KEY)) return; localStorage.setItem(KEY, '1'); } catch (e) { return; }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('load', function() {
    var cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    var ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, W, H;
    var size = function() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size();
    addEventListener('resize', size);

    var COLORS = ['#ffec99', '#b2f2bb', '#a5d8ff', '#ffc9c9', '#eebefa', '#ffd8a8', '#1e1e1e'];
    var parts = [];
    var burst = function(x, dir) {
      for (var i = 0; i < 90; i++) {
        var a = (-90 + dir * (25 + Math.random() * 40)) * Math.PI / 180, v = 9 + Math.random() * 9;
        parts.push({
          x: x, y: H + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.25,
          w: 6 + Math.random() * 7, h: 3 + Math.random() * 5,
          r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          shape: Math.random() < 0.25 ? 'squiggle' : 'rect', life: 0
        });
      }
    };
    burst(W * 0.1, 1);
    burst(W * 0.9, -1);
    setTimeout(function() { burst(W * 0.5, Math.random() < 0.5 ? -0.3 : 0.3); }, 350);

    var start = performance.now();
    var tick = function(now) {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(function(p) {
        p.vy += 0.28; p.vx *= 0.985; p.vy *= 0.985;
        p.x += p.vx + Math.sin(p.life / 9) * 0.6; p.y += p.vy; p.r += p.vr; p.life++;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        if (p.shape === 'rect') {
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.strokeStyle = '#1e1e1e'; ctx.lineWidth = 0.8;
          ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        } else {
          ctx.strokeStyle = p.c === '#1e1e1e' ? '#1e1e1e' : p.c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-7, 0);
          ctx.quadraticCurveTo(-3.5, -5, 0, 0); ctx.quadraticCurveTo(3.5, 5, 7, 0);
          ctx.stroke();
        }
        ctx.restore();
      });
      parts = parts.filter(function(p) { return p.y < H + 40; });
      if (parts.length && now - start < 7000) requestAnimationFrame(tick);
      else cv.remove();
    };
    requestAnimationFrame(tick);
  });
})();
