(function() {
  Array.prototype.forEach.call(document.querySelectorAll('.cv-hero-mail'), function(a) {
    var addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    var txt = a.querySelector('.cv-mail-text');
    if (txt) txt.textContent = addr;
  });
})();
