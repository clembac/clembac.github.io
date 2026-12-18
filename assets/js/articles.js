(function() {
  var wrap = document.querySelector('.video-articles');
  if (!wrap) return;
  var T = { en: { more: 'Read more', less: 'Show less', watch: 'Watch on YouTube ↗' },
            fr: { more: 'Lire la suite', less: 'Réduire', watch: 'Voir sur YouTube ↗' } };
  var lang = 'en';
  try { lang = localStorage.getItem('cb-lang') || ((navigator.language || '').slice(0, 2) === 'fr' ? 'fr' : 'en'); } catch (e) {}
  function labels() {
    wrap.querySelectorAll('.video-article').forEach(function(a) {
      var open = a.classList.contains('is-open');
      var b = a.querySelector('.va-more'), w = a.querySelector('.va-watch');
      if (b) b.lastChild.nodeValue = open ? T[lang].less : T[lang].more;
      if (w) w.textContent = T[lang].watch;
    });
  }
  window.__vaLabels = labels;
  function setLang(l) {
    lang = l;
    try { localStorage.setItem('cb-lang', l); } catch (e) {}
    wrap.querySelectorAll('.va-lang').forEach(function(d) { d.hidden = d.getAttribute('lang') !== l; });
    wrap.querySelectorAll('.va-langbar button').forEach(function(b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false'); });
    labels();
  }
  wrap.querySelectorAll('.va-langbar button').forEach(function(b) {
    b.addEventListener('click', function() { setLang(b.getAttribute('data-lang')); });
  });
  wrap.querySelectorAll('.va-more').forEach(function(b) {
    b.addEventListener('click', function() {
      var a = b.closest('.video-article');
      var open = a.classList.toggle('is-open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      labels();
      if (!open) a.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  });
  setLang(lang);
})();
