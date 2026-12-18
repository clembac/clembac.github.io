(function() {
  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  var videoCurrent = 0;
  function goToVideoSlide(index) {
    var slider = document.querySelector('.cv-video-slider');
    if (!slider) return;
    var slides = slider.querySelectorAll('.cv-video-slide');
    var dots = slider.querySelectorAll('.cv-video-dot');
    var n = slides.length;
    if (!n) return;
    index = (index + n) % n;
    videoCurrent = index;
    slides.forEach(function(s, i) { s.classList.toggle('is-active', i === index); });
    dots.forEach(function(d, i) { d.classList.toggle('is-active', i === index); });
    dots[index].setAttribute('aria-current', 'true');
    dots.forEach(function(d, i) { if (i !== index) d.removeAttribute('aria-current'); });
    var key = slides[index].getAttribute('data-video-index');
    var arts = document.querySelectorAll('.video-article');
    var any = false;
    arts.forEach(function(a) {
      var on = a.getAttribute('data-for') === key;
      a.hidden = !on; if (on) any = true;
      if (!on) { a.classList.remove('is-open'); var b = a.querySelector('.va-more'); if (b) b.setAttribute('aria-expanded', 'false'); }
    });
    var wrap = document.querySelector('.video-articles');
    if (wrap) wrap.hidden = !any;
    if (window.__vaLabels) window.__vaLabels();
  }

  var videoSlider = document.querySelector('.cv-video-slider');
  if (videoSlider) {
    var track = videoSlider.querySelector('.cv-video-track');
    var dotsContainer = videoSlider.querySelector('.cv-video-dots');
    var videoSlides = Array.prototype.slice.call(videoSlider.querySelectorAll('.cv-video-slide'));
    var videoDots = Array.prototype.slice.call(videoSlider.querySelectorAll('.cv-video-dot'));
    var n = videoSlides.length;
    if (n && track && dotsContainer) {
      var order = shuffleArray(videoSlides.map(function(_, i) { return i; }));
      order.forEach(function(i) { track.appendChild(videoSlides[i]); });
      order.forEach(function(i) { dotsContainer.appendChild(videoDots[i]); });
    }

    var prev = videoSlider.querySelector('.cv-video-slider-prev');
    var next = videoSlider.querySelector('.cv-video-slider-next');
    var dots = videoSlider.querySelectorAll('.cv-video-dot');

    if (prev) prev.addEventListener('click', function() { goToVideoSlide(videoCurrent - 1); });
    if (next) next.addEventListener('click', function() { goToVideoSlide(videoCurrent + 1); });
    dots.forEach(function(dot, i) {
      dot.addEventListener('click', function() { goToVideoSlide(i); });
    });

    goToVideoSlide(0);
  }
})();
