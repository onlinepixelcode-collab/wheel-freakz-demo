/* Wheels shop page */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, FX = window.ShopFX;
  const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon;
  const ALL = D.allWheels;
  const reduce = WF.reduce;
  const VT = window.WF_VT;

  /* ---------------- Hero: showroom wall of real cut-outs + live counts ---------------- */
  const WALL = ['rally-mesh', 'bronze-10', 'lm-mesh', 'honeycomb-classic', 'arrow-ff', 'vortex', 'twist-dish', 'turbine-20-dark', 'split-y'].map(id => ALL.find(w => w.id === id && w.real)).filter(Boolean);
  const wall = $('#sw-wall'), spot = $('#sw-spot');
  wall.innerHTML = WALL.map((w, i) => `<li class="sw-tile" data-i="${i}"><a href="wheel.html?id=${w.id}" aria-label="${esc(w.brand + ' ' + w.name)} — ${esc(w.colour)}">${WF.studio(w.render, '', w.img || '')}<span class="sw-cap">${esc(w.name)}</span></a></li>`).join('');
  wall.querySelectorAll('img').forEach((im, i) => { im.alt = ''; if (i < 4) { im.loading = 'eager'; im.fetchPriority = i < 2 ? 'high' : 'auto'; } });
  const tiles = [...wall.children];
  let si = 0, sTimer;
  function spotlight(i) {
    si = (i + WALL.length) % WALL.length;
    tiles.forEach((t, k) => t.classList.toggle('is-spot', k === si));
    const w = WALL[si];
    spot.innerHTML = `<span class="wall">Spotlight</span> <b>${esc(w.name)}</b> · ${esc(w.colour)} · ${esc(w.build)} · from ${WF.money(WF.minPrice(w) * 4)} <span class="muted">(demo)</span>`;
  }
  const visibleTiles = () => tiles.filter(t => t.offsetParent !== null).length || tiles.length;
  function spotRun() { clearInterval(sTimer); if (!reduce) sTimer = setInterval(() => spotlight((si + 1) % visibleTiles()), 2600); }
  spotlight(0); spotRun();
  wall.addEventListener('pointerover', e => { const t = e.target.closest('.sw-tile'); if (t) { clearInterval(sTimer); spotlight(+t.dataset.i); } });
  wall.addEventListener('focusin', e => { const t = e.target.closest('.sw-tile'); if (t) { clearInterval(sTimer); spotlight(+t.dataset.i); } });
  wall.addEventListener('pointerleave', spotRun);
  document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(sTimer) : spotRun());
  // live counts straight from the catalogue
  (() => {
    const dias = ALL.flatMap(w => w.sizes.map(s => s.d));
    const stats = { instore: ALL.filter(w => w.range === 'instore').length, brands: new Set(ALL.map(w => w.brand)).size, order: ALL.filter(w => w.range === 'order').length, all: ALL.length };
    Object.entries(stats).forEach(([k, v]) => document.querySelectorAll(`[data-stat="${k}"]`).forEach(el => { el.textContent = v; if (!reduce && k !== 'all') FX.tween(el, v); }));
    document.querySelectorAll('[data-stat="sizes"]').forEach(el => el.textContent = `${Math.min(...dias)}–${Math.max(...dias)}"`);
  })();
  document.querySelector('[data-sw-finder]').addEventListener('click', e => { e.preventDefault(); const f = document.getElementById('finder'); WF.lenis ? WF.lenis.scrollTo(f, { offset: -90 }) : f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => { const i = f.querySelector('input, select, button'); i && i.focus({ preventScroll: true }); }, 700); });
  window.addEventListener('DOMContentLoaded', () => {
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    gsap.from('.sw-tile', { opacity: 0, y: 30, scale: .94, duration: .9, ease: 'power3.out', stagger: { each: .06, from: 'center' } });
    gsap.to('.sw-wall', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.sw-hero', start: 'top top', end: 'bottom top', scrub: true } });
  });

  /* ---------------- Finder ---------------- */
  window.WFFinder.mount($('#wheel-finder'), { onCar: () => setTimeout(() => document.getElementById('results').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }), 400) });

  /* ---------------- Filters ---------------- */
  const q = new URLSearchParams(location.search);
  const COLOURS = { Black: w => /black/i.test(w.colour), Silver: w => /silver|hyper|brushed/i.test(w.colour), Bronze: w => /bronze/i.test(w.colour), Gold: w => /gold/i.test(w.colour), Gunmetal: w => /gunmetal|titanium|graphite/i.test(w.colour), White: w => /white/i.test(w.colour), Chrome: w => /chrome/i.test(w.colour), 'Polished lip': w => /polished|diamond|riveted/i.test(w.colour) || w.lip === 'chrome' };
  const etRange = s => { const m = (s || '').match(/(\d+)\D+(\d+)/); return m ? [+m[1], +m[2]] : null; };
  const S = {
    brand: new Set(), look: new Set(q.get('look') ? [q.get('look')] : []), colour: new Set(q.get('colour') ? [q.get('colour')] : []), build: new Set(q.get('build') ? [q.get('build')] : []),
    d: new Set(q.get('d') ? [+q.get('d')] : []), w: new Set(q.get('w') ? [+q.get('w')] : []),
    pcd: q.get('pcd') || '', et: q.get('et') || '', cb: q.get('cb') || '',
    price: null, range: 'all', sort: 'rec',
    // an explicit search from a link (wheel specs, vehicle type, style…) shows exactly that — the saved car doesn't silently narrow it further
    fits: !!WF.garage.get() && !['d', 'w', 'pcd', 'et', 'cb', 'vt', 'look', 'colour', 'build'].some(k => q.get(k)),
    vt: VT && VT.byId(q.get('vt')) ? q.get('vt') : '',
  };
  const sizeOK = (s, skip) => (skip === 'd' || !S.d.size || S.d.has(s.d)) && (skip === 'w' || !S.w.size || S.w.has(s.w)) &&
    (skip === 'pcd' || F.pcdMatch(s, S.pcd)) &&
    (skip === 'et' || !S.et || (r => !r || (s.et >= r[0] && s.et <= r[1]))(etRange(S.et))) &&
    (skip === 'cb' || !S.cb || s.cb === 'custom' || s.cb >= +S.cb);
  const setPrice = (w, skip) => { const ok = w.sizes.filter(s => sizeOK(s, skip)); return ok.length ? Math.min(...ok.map(s => s.p)) * 4 : Infinity; };
  function pass(w, skip) {
    if (skip !== 'range' && S.range !== 'all' && w.range !== S.range) return false;
    if (skip !== 'brand' && S.brand.size && !S.brand.has(w.brand)) return false;
    if (skip !== 'look' && S.look.size && !S.look.has(w.look)) return false;
    if (skip !== 'build' && S.build.size && !S.build.has(w.build)) return false;
    if (skip !== 'vt' && S.vt && !VT.wheelOK(VT.byId(S.vt), w)) return false;
    if (skip !== 'colour' && S.colour.size && ![...S.colour].some(c => COLOURS[c] && COLOURS[c](w))) return false;
    if (!w.sizes.some(s => sizeOK(s, skip))) return false;
    if (skip !== 'price' && S.price && setPrice(w) > S.price) return false;
    if (skip !== 'fits' && S.fits && WF.garage.get() && WF.fitInfo(w).status !== 'fits') return false;
    return true;
  }
  const uniq = arr => [...new Set(arr)];
  const GROUPS = [
    ['brand', 'Brand', uniq(ALL.map(w => w.brand)).sort((a, b) => a === 'Wheel Freakz Select' ? -1 : b === 'Wheel Freakz Select' ? 1 : a.localeCompare(b)), (w, v) => w.brand === v],
    ['look', 'Style', uniq(ALL.map(w => w.look)), (w, v) => w.look === v],
    ['colour', 'Finish & colour', Object.keys(COLOURS), (w, v) => COLOURS[v](w)],
    ['build', 'Construction', ['Cast', 'Flow-formed', 'Forged', 'Multi-piece'], (w, v) => w.build === v],
    ['d', 'Diameter', uniq(ALL.flatMap(w => w.sizes.map(s => s.d))).sort((a, b) => a - b), (w, v) => w.sizes.some(s => s.d === v && sizeOK(s, 'd'))],
    ['w', 'Width', uniq(ALL.flatMap(w => w.sizes.map(s => s.w))).sort((a, b) => a - b), (w, v) => w.sizes.some(s => s.w === v && sizeOK(s, 'w'))],
  ];
  const maxSet = Math.max(...ALL.map(w => Math.min(...w.sizes.map(s => s.p)) * 4));
  const fEl = $('#filters');
  function renderFilters() {
    const car = WF.garage.get();
    const chipGroup = ([k, label, vals, test]) => {
      const base = ALL.filter(w => pass(w, k));
      return `<div class="f-group"><div class="label"><span>${label}</span>${S[k].size ? `<button class="text-link tiny" data-clear="${k}">Clear</button>` : ''}</div><div class="f-chips">${vals.map(v => {
        const n = base.filter(w => test(w, v)).length;
        const on = S[k].has(v);
        return `<button class="chip ${on ? 'is-active' : ''}" aria-pressed="${on}" data-f="${k}" data-v="${esc(v)}" ${!n && !on ? 'disabled style="opacity:.4"' : ''}>${esc(k === 'd' ? v + '"' : k === 'w' ? v + 'J' : v)} <span class="count">${n}</span></button>`;
      }).join('')}</div></div>`;
    };
    fEl.innerHTML = `
      <div class="f-sheet-head"><span class="h4">Filters</span><button class="icon-btn" data-close-filters aria-label="Close filters">${icon('x')}</button></div>
      <div class="f-group">${car ? `<label class="toggle"><span>Fits my ${esc(car.short)} only</span><input type="checkbox" id="fits" ${S.fits ? 'checked' : ''}></label><p class="tiny muted mt-1 mb-0">${esc(car.pcd)} · CB ${car.cb} · ET${car.et[0]}–${car.et[1]} · ${car.dia[0]}–${car.dia[1]}"</p>` : `<button class="toggle" style="width:100%" data-open-garage><span>Add your car to filter by fit</span>${icon('car')}</button>`}</div>
      <div class="f-group"><div class="label"><span>Set price (max)</span><output id="price-out">${S.price ? WF.money(S.price) : 'Any'}</output></div><input class="range" type="range" id="price" min="6000" max="${Math.ceil(maxSet / 1000) * 1000}" step="500" value="${S.price || Math.ceil(maxSet / 1000) * 1000}" aria-label="Maximum set price"></div>
      ${VT ? `<div class="f-group"><div class="label"><span>By vehicle body</span>${S.vt ? '<button class="text-link tiny" data-vt="">Clear</button>' : ''}</div><div class="f-chips">${VT.list.map(t => { const n = ALL.filter(w => pass(w, 'vt') && VT.wheelOK(t, w)).length, on = S.vt === t.id; return `<button class="chip ${on ? 'is-active' : ''}" aria-pressed="${on}" data-vt="${t.id}" ${!n && !on ? 'disabled style="opacity:.4"' : ''}>${esc(t.label)} <span class="count">${n}</span></button>`; }).join('')}</div></div>` : ''}
      ${GROUPS.map(chipGroup).join('')}
      <div class="f-group"><div class="label"><span>Bolt pattern (PCD)</span></div><select class="select" id="f-pcd"><option value="">Any PCD</option>${['4x100', '4x108', '4x114.3', '5x100', '5x112', '5x114.3', '5x120', '5x130', '6x139.7'].map(p => `<option ${S.pcd === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      <div class="f-group"><div class="label"><span>Offset (ET)</span></div><select class="select" id="f-et"><option value="">Any offset</option>${['15–25', '26–35', '36–45', '46–55'].map(p => `<option ${S.et === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      <div class="f-apply"><button class="btn btn-primary btn-block" data-close-filters>Show <span data-res-n>0</span> wheels</button></div>`;
  }
  fEl.addEventListener('click', e => {
    const c = e.target.closest('[data-f]');
    if (c) { const k = c.dataset.f; let v = c.dataset.v; if (k === 'd' || k === 'w') v = +v; S[k].has(v) ? S[k].delete(v) : S[k].add(v); update(); return; }
    const cl = e.target.closest('[data-clear]'); if (cl) { S[cl.dataset.clear].clear(); update(); return; }
    const vb = e.target.closest('[data-vt]'); if (vb) { S.vt = vb.dataset.vt === S.vt ? '' : vb.dataset.vt; update(); return; }
    if (e.target.closest('[data-close-filters]')) WF.closeLayer(fEl);
  });
  fEl.addEventListener('input', e => {
    if (e.target.id === 'price') { const v = +e.target.value; S.price = v >= +e.target.max ? null : v; $('#price-out').textContent = S.price ? WF.money(S.price) : 'Any'; renderGrid(); }
  });
  fEl.addEventListener('change', e => {
    if (e.target.id === 'fits') { S.fits = e.target.checked; update(); }
    if (e.target.id === 'f-pcd') { S.pcd = e.target.value; update(); }
    if (e.target.id === 'f-et') { S.et = e.target.value; update(); }
  });
  $('#open-filters').addEventListener('click', () => WF.openLayer(fEl));
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; renderGrid(); });
  // grid / showroom layout toggle (remembered per browser)
  const viewBtns = [...document.querySelectorAll('[data-view]')];
  viewBtns[0].innerHTML = icon('grid'); viewBtns[1].innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/></svg>';
  function setView(v) { $('#grid').classList.toggle('is-showroom', v === 'showroom'); viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v)); WF.store.set('wheels_view', v); }
  viewBtns.forEach(b => b.addEventListener('click', () => setView(b.dataset.view)));
  setView(WF.store.get('wheels_view', 'grid'));
  // sticky bar gets a shadow once it sticks
  (() => { const bar = $('#res-bar'), s0 = document.createElement('div'); s0.setAttribute('aria-hidden', 'true'); bar.before(s0); new IntersectionObserver(([e]) => bar.classList.toggle('is-stuck', !e.isIntersecting && e.boundingClientRect.top < 120), { rootMargin: '-80px 0px 0px 0px' }).observe(s0); })();
  document.querySelectorAll('[data-range]').forEach(b => b.addEventListener('click', () => { S.range = b.dataset.range; document.querySelectorAll('[data-range]').forEach(x => x.setAttribute('aria-pressed', x === b)); update(); }));
  document.addEventListener('click', e => { if (e.target.closest('[data-clear-filters]')) { clearAll(); } });
  function clearAll() { ['brand', 'look', 'colour', 'build', 'd', 'w'].forEach(k => S[k].clear()); S.pcd = S.et = S.cb = S.vt = ''; S.price = null; S.range = 'all'; document.querySelectorAll('[data-range]').forEach(x => x.setAttribute('aria-pressed', x.dataset.range === 'all')); update(); }

  /* ---------------- Sort & grid ---------------- */
  const buildScore = { Forged: 4, 'Multi-piece': 3, 'Flow-formed': 2, Cast: 1 };
  const order = new Map(ALL.map((w, i) => [w.id, i]));
  function sorted(list) {
    const car = WF.garage.get();
    const fitRank = w => car ? (WF.fitInfo(w).status === 'fits' ? 0 : 1) : 0;
    const cmp = {
      rec: (a, b) => fitRank(a) - fitRank(b) || (b.real ? 1 : 0) - (a.real ? 1 : 0) || order.get(a.id) - order.get(b.id),
      'price-asc': (a, b) => setPrice(a) - setPrice(b),
      'price-desc': (a, b) => setPrice(b) - setPrice(a),
      popular: (a, b) => (b.tags ? b.tags.length : 0) - (a.tags ? a.tags.length : 0) || order.get(a.id) - order.get(b.id),
      perf: (a, b) => (buildScore[b.build] - buildScore[a.build]) || Math.max(...b.sizes.map(s => s.d)) - Math.max(...a.sizes.map(s => s.d)),
      comfort: (a, b) => Math.min(...a.sizes.map(s => s.d)) - Math.min(...b.sizes.map(s => s.d)) || buildScore[a.build] - buildScore[b.build],
    }[S.sort];
    return list.slice().sort(cmp);
  }
  const grid = $('#grid');
  function renderGrid() {
    const list = sorted(ALL.filter(w => pass(w)));
    grid.innerHTML = list.map(w => WF.wheelCard(w)).join('');
    $('#empty').hidden = list.length > 0;
    if (!list.length) {   // say why, so an exact search never looks like a broken page
      const vtE = S.vt && VT.byId(S.vt), ep = $('#empty p');
      ep.textContent = vtE && vtE.emptyText ? vtE.emptyText
        : S.fits && WF.garage.get() && WF.garage.get().lugs >= 6 ? `None of our online wheels are made for your ${WF.garage.get().short} (${WF.garage.get().pcd}). Six-stud wheels are sourced to its exact offset and load rating — request a quote and we'll match it.`
        : S.pcd && parseInt(S.pcd, 10) >= 6 ? `No ${S.pcd} wheels in the online catalogue right now. Six-stud wheels are sourced to your bakkie's load rating — request a quote and we'll find the exact fitment.`
        : (S.d.size || S.w.size || S.pcd) ? 'No wheel in our catalogue is made in that exact size. Clear the width or diameter to see the nearest sizes — or let us source it.'
        : 'Loosen a filter, or let us source it: we fit 300+ styles and special-order the rest.';
    }
    const car = WF.garage.get();
    const t = $('#res-title');
    t.innerHTML = car && S.fits
      ? `We found <span class="n" data-n-title>${list.length}</span> wheels for your ${esc(car.label)} — <button data-open-garage>Edit</button>`
      : `We found <span class="n" data-n-title>${list.length}</span> wheels${car ? '' : ' — <button data-open-garage>add your car</button>'}`;
    FX.tween(t.querySelector('[data-n-title]'), list.length);
    document.querySelectorAll('[data-res-n]').forEach(n => n.textContent = list.length);
    if (!reduce) [...grid.children].slice(0, 8).forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    renderActive();
  }
  function renderActive() {
    const chips = [];
    if (S.vt) chips.push(['vt', S.vt, 'Vehicle body: ' + VT.byId(S.vt).label]);
    ['brand', 'look', 'colour', 'build'].forEach(k => S[k].forEach(v => chips.push([k, v, v])));
    S.d.forEach(v => chips.push(['d', v, v + '"'])); S.w.forEach(v => chips.push(['w', v, v + 'J']));
    if (S.pcd) chips.push(['pcd', S.pcd, S.pcd]); if (S.et) chips.push(['et', S.et, 'ET ' + S.et]); if (S.cb) chips.push(['cb', S.cb, 'CB ' + S.cb]);
    if (S.price) chips.push(['price', S.price, '≤ ' + WF.money(S.price)]);
    const box = $('#active-filters');
    box.innerHTML = chips.map(([k, v, l]) => `<button class="chip" data-rm="${k}" data-v="${esc(v)}">${esc(l)} ${icon('x')}</button>`).join('') + (chips.length ? `<button class="chip" data-clear-filters>Clear all</button>` : '');
    $('#f-count').textContent = chips.length ? `(${chips.length})` : '';
  }
  $('#active-filters').addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const k = b.dataset.rm; let v = b.dataset.v;
    if (S[k] instanceof Set) { if (k === 'd' || k === 'w') v = +v; S[k].delete(v); } else S[k] = k === 'price' ? null : '';
    update();
  });
  function update() { renderFilters(); renderGrid(); }
  update();
  document.addEventListener('wf:car', () => { S.fits = !!WF.garage.get(); update(); });
  document.addEventListener('wf:compare', () => grid.querySelectorAll('[data-compare]').forEach(b => b.classList.toggle('is-on', WF.compare.has(JSON.parse(b.dataset.compare).key))));
  if (location.hash === '#results' || [...q.keys()].length) window.addEventListener('load', () => document.getElementById('results').scrollIntoView());
})();
