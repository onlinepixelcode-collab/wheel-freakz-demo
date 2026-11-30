(function () {
  const $ = s => document.querySelector(s);
  // tread trail inside the trail element
  const trail = $('.nf-trail'); if (trail && window.WF) trail.innerHTML = WF.treadSVG(60);
  $('#nf-form').addEventListener('submit', e => { e.preventDefault(); WF.openSearch($('#nf-q').value); });
  $('#nf-again').addEventListener('click', () => {
    ['.nf-wheel', '.nf-wheel svg', '.nf-trail'].forEach(s => { const el = $(s); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    const nf = $('.nf'); nf.classList.remove('tilt'); void nf.offsetWidth; nf.classList.add('tilt');
  });
})();
