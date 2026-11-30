(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s), esc = W.esc;
  const builds = D.builds;
  const makes = ['All', ...[...new Set(builds.map(b => b.make))].sort()];
  const looks = [...new Set(builds.map(b => b.look))].sort();
  let make = 'All', look = '';
  const bar = $('#bw-bar');
  bar.innerHTML = makes.map(m => `<button class="chip ${m === make ? 'is-active' : ''}" data-m="${esc(m)}" aria-pressed="${m === make}">${esc(m)} <span class="count">${m === 'All' ? builds.length : builds.filter(b => b.make === m).length}</span></button>`).join('') + '<span class="sep" aria-hidden="true"></span>' + looks.map(l => `<button class="chip" data-l="${esc(l)}" aria-pressed="false">${esc(l)}</button>`).join('');
  bar.addEventListener('click', e => {
    const m = e.target.closest('[data-m]'), l = e.target.closest('[data-l]');
    if (m) { make = m.dataset.m; bar.querySelectorAll('[data-m]').forEach(x => { x.classList.toggle('is-active', x === m); x.setAttribute('aria-pressed', x === m); }); }
    if (l) { look = look === l.dataset.l ? '' : l.dataset.l; bar.querySelectorAll('[data-l]').forEach(x => { const on = x.dataset.l === look; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on); }); }
    if (m || l) render(true);
  });
  const grid = $('#bw-grid');
  function render(animate) {
    const list = builds.filter(b => (make === 'All' || b.make === make) && (!look || b.look === look));
    $('#bw-count').textContent = `${String(list.length).padStart(2, '0')} / ${builds.length} builds`;
    grid.innerHTML = list.length ? list.map(b => `<button class="bw-item" data-id="${b.id}" aria-label="Open spec sheet: ${esc(b.car)}"><img src="${b.sm}" alt="${esc(b.car)} on ${esc(b.wheel.toLowerCase())} wheels" loading="lazy" width="640" height="480"><span class="cap"><span><strong>${esc(b.car)}</strong><span>${esc(b.wheel)}${b.size ? ' · ' + b.size : ''}</span></span><span class="plus">${W.icon('plus')}</span></span></button>`).join('') : `<div class="empty"><h3 class="h3">No builds match.</h3><p>Try another make or style.</p></div>`;
    if (animate && !W.reduce) [...grid.children].forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: Math.min(i, 12) * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
  }
  grid.addEventListener('click', e => { const it = e.target.closest('.bw-item'); if (it) open(it.dataset.id); });
  function open(id) {
    const list = builds.filter(b => (make === 'All' || b.make === make) && (!look || b.look === look));
    const b = builds.find(x => x.id === id); if (!b) return;
    const idx = list.findIndex(x => x.id === id);
    const m = W.modal(`<div class="bw-sheet">
      <div><img src="${b.src}" alt="${esc(b.car)} fitted at Wheel Freakz"><p class="tiny muted mt-1 mb-0">Photo: Wheel Freakz gallery</p></div>
      <div>
        <span class="eyebrow">Spec sheet</span>
        <h2 class="h3">${esc(b.car)}</h2>
        <dl><dt>Make</dt><dd>${esc(b.make)}</dd><dt>Wheels</dt><dd>${esc(b.wheel)}</dd>${b.size ? `<dt>Size</dt><dd>${esc(b.size)}</dd>` : ''}<dt>Style</dt><dd>${esc(b.look)}</dd><dt>Work done</dt><dd>${b.work.map(esc).join(' · ')}</dd></dl>
        <p class="small">Want this look on your car? We’ll check what fits your exact model first.</p>
        <div class="flex flex-wrap"><a class="btn btn-primary" href="wheels.html?look=${encodeURIComponent(b.look)}#results">Get this look</a><a class="btn btn-dark" href="book.html?service=wheel-fitment">Book fitment</a></div>
        <div class="flex between mt-3"><button class="btn btn-ghost btn-sm" data-nav="-1" ${idx <= 0 ? 'disabled' : ''}>${W.icon('arrowL')} Prev</button><span class="mono small muted">${idx + 1} / ${list.length}</span><button class="btn btn-ghost btn-sm" data-nav="1" ${idx >= list.length - 1 ? 'disabled' : ''}>Next ${W.icon('arrow')}</button></div>
      </div></div>`, { wide: true, id: 'bw-modal' });
    m.querySelectorAll('[data-nav]').forEach(x => x.addEventListener('click', () => { const n = list[idx + +x.dataset.nav]; if (n) open(n.id); }));
    m.onkeydown = e => { if (e.key === 'ArrowRight') m.querySelector('[data-nav="1"]').click(); if (e.key === 'ArrowLeft') m.querySelector('[data-nav="-1"]').click(); };
  }
  render(false);
  const pre = new URLSearchParams(location.search).get('b'); if (pre) setTimeout(() => open(pre), 500);
  $('#bw-ig').innerHTML = D.igBuilds.map(x => `<a href="${D.business.instagram}" target="_blank" rel="noopener"><span><strong>${esc(x.car)}</strong>${esc(x.detail)}</span>${W.icon('instagram')}</a>`).join('');
})();
