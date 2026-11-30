(function () {
  const toc = [...document.querySelectorAll('.lg-toc a')];
  const secs = toc.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const on = () => { let cur = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < 160) cur = i; }); toc.forEach((a, i) => a.classList.toggle('on', i === cur)); };
  window.addEventListener('scroll', on, { passive: true }); on();
})();
