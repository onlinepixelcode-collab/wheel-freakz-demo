(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s), esc = W.esc;
  const count = b => b.type === 'wheel' ? D.allWheels.filter(w => w.brand === b.name).length : b.type === 'tyre' ? D.tyres.filter(t => t.brand === b.name).length : b.type === 'suspension' ? D.suspension.filter(s => s.brand === b.name).length : D.accessories.filter(a => a.brand === b.name).length;
  const unit = b => b.type === 'wheel' ? 'styles' : b.type === 'tyre' ? 'tyres' : 'products';
  const groups = [
    ['wheel', 'Wheels', 'Rotiform, BBS, Work, Vossen, forged and our in-store range.', 'background:#E10600;color:#fff'],
    ['tyre', 'Tyres', 'Performance, comfort, all-terrain and run-flat.', 'background:#0B0B0C;color:#fff'],
    ['suspension', 'Suspension & tuning', 'Springs, coilovers, shocks and plug-in tuning.', 'background:var(--metal);color:#111'],
  ];
  $('#br-groups').innerHTML = groups.map(([k, t, d, s]) => { const n = D.brands.filter(b => b.type === k || (k === 'suspension' && b.type === 'tuning')).length; return `<button class="br-group" style="${s};text-align:left;border:0;cursor:pointer" data-tilt="6" data-g="${k}"><span class="n">${n}</span><span><span class="h3" style="color:inherit;display:block">${t}</span><span class="small" style="opacity:.85">${d}</span></span></button>`; }).join('');
  let filter = 'all';
  const fEl = $('#br-filter');
  const fl = [['all', 'All brands'], ['wheel', 'Wheels'], ['tyre', 'Tyres'], ['suspension', 'Suspension & tuning']];
  fEl.innerHTML = fl.map(([k, t]) => `<button class="chip ${k === filter ? 'is-active' : ''}" data-f="${k}" aria-pressed="${k === filter}">${t}</button>`).join('');
  const setF = k => { filter = k; [...fEl.children].forEach(x => { x.classList.toggle('is-active', x.dataset.f === k); x.setAttribute('aria-pressed', x.dataset.f === k); }); render(); };
  fEl.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) setF(b.dataset.f); });
  $('#br-groups').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { setF(b.dataset.g); document.querySelector('#br-filter').scrollIntoView({ behavior: 'smooth', block: 'start' }); } });
  function render() {
    const list = D.brands.filter(b => filter === 'all' || b.type === filter || (filter === 'suspension' && b.type === 'tuning')).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const letterOf = n => /^[0-9]/.test(n) ? '0–9' : n[0].toUpperCase();
    const letters = [...new Set(list.map(b => letterOf(b.name)))];
    const alpha = ['0–9', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
    $('#br-index').innerHTML = alpha.map(l => letters.includes(l) ? `<a href="#L-${l}" aria-label="Brands starting with ${l}">${l}</a>` : `<span aria-hidden="true">${l}</span>`).join('');
    $('#br-list').innerHTML = letters.map(l => `<div class="br-letter" id="L-${l}"><div class="L" aria-hidden="true">${l}</div><div class="br-tiles">${list.filter(b => letterOf(b.name) === l).map(b => { const n = count(b); return `<a class="br-tile" href="brand.html?b=${b.slug}" data-tilt="7"><span class="wm" aria-hidden="true">${esc(b.name.slice(0, 2))}</span><span><span class="br-type ${b.type}">${b.type}</span><span class="nm mt-2" style="display:block">${esc(b.name)}</span></span><span class="meta"><span class="small muted">${esc(b.country)}</span><span class="mono small" style="color:var(--text)">${n ? `${n} ${unit(b)}` : 'Ask us'}</span></span></a>`; }).join('')}</div></div>`).join('');
    W.reveal(document.getElementById('br-list'));
    window.WFFX && WFFX.tilt(document.getElementById('br-list'));
  }
  render();
})();
