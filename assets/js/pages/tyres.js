/* Tyres shop page */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, FX = window.ShopFX;
  const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money, reduce = WF.reduce;
  const q = new URLSearchParams(location.search);
  const car = () => WF.garage.get();
  const WID = [155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305, 315, 325, 335];
  const PRO = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85];
  const RIM = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  const TYPES = [['performance', 'Performance', 'gauge', 'Grip and steering feel'], ['touring', 'Comfort', 'shield', 'Quiet, long-lasting'], ['all-season', 'All-season', 'sun', 'Grip in heat and rain'], ['all-terrain', 'All-terrain', 'tyre', 'Gravel & highway'], ['mud-terrain', 'Mud-terrain', 'tyre', 'Serious off-road'], ['track', 'Track', 'bolt', 'Track days'], ['run-flat', 'Run-flat', 'shield', 'Drive on after a puncture']];

  /* ---------- state ---------- */
  const c0 = car();
  const VT = window.WF_VT; let vt = VT ? VT.byId(q.get('vt')) : null;   // ?vt= preset from Shop by vehicle type
  // a size we can't read (e.g. a non-metric "7.50 R16") never crashes the page: fall back and say so
  const asked = q.get('size') || (vt && vt.size) || (c0 && c0.front.tyre) || '225/40 R18';
  let unread = F.parseTyre(asked) ? '' : asked;
  let front = F.parseTyre(asked) || F.parseTyre('225/40 R18');
  let rear = q.get('rear') ? F.parseTyre(q.get('rear')) : (!q.get('size') && !vt && c0 && c0.staggered ? F.parseTyre(c0.rear.tyre) : null);
  const S = { brand: new Set(q.get('brand') ? [q.get('brand')] : []), type: new Set(q.get('type') ? [q.get('type')] : vt ? vt.tyreTypes : []), price: null, min: [0, 0, 0, 0, 0], rft: q.get('rft') === '1' ? '1' : q.get('rft') === 'std' ? 'std' : '', today: false, sort: 'rec' };

  /* ---------- size pickers ---------- */
  const fill = (id, arr, v, suf = '') => { $(id).innerHTML = arr.map(x => `<option value="${x}" ${x === v ? 'selected' : ''}>${x}${suf}</option>`).join(''); };
  function syncPickers() {
    fill('#s-w', WID, front.w); fill('#s-p', PRO, front.p); fill('#s-r', RIM, front.d, '"');
    const r = rear || front; fill('#r-w', WID, r.w); fill('#r-p', PRO, r.p); fill('#r-r', RIM, r.d, '"');
    $('#s-stag').checked = !!rear; $('#rear-pick').hidden = !rear;
  }
  syncPickers();
  const readSize = p => F.parseTyre(`${$(p + '-w').value}/${$(p + '-p').value} R${$(p + '-r').value}`);
  ['#s-w', '#s-p', '#s-r'].forEach(id => $(id).addEventListener('change', () => { front = readSize('#s'); drawDiagram(); }));
  ['#s-w', '#s-p', '#s-r', '#r-w', '#r-p', '#r-r'].forEach(id => { const el = $(id); if (el && window.WFSizePicker) window.WFSizePicker(el); });
  ['#r-w', '#r-p', '#r-r'].forEach(id => $(id).addEventListener('change', () => { rear = readSize('#r'); }));
  $('#s-stag').addEventListener('change', e => { $('#rear-pick').hidden = !e.target.checked; rear = e.target.checked ? readSize('#r') : null; });
  $('#s-go').addEventListener('click', () => { front = readSize('#s'); rear = $('#s-stag').checked ? readSize('#r') : null; pushUrl(); update(); scrollRes(); });
  function scrollRes() { document.getElementById('results').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  function pushUrl() { unread = ''; const u = new URLSearchParams(); if (vt) u.set('vt', vt.id); u.set('size', front.str); if (rear) u.set('rear', rear.str); if (S.type.size === 1 && !vt) u.set('type', [...S.type][0]); if (S.rft) u.set('rft', S.rft); history.replaceState(null, '', '?' + u); }

  /* ---------- vehicle tab ---------- */
  function renderCarPanel() {
    const c = car();
    $('#car-panel').innerHTML = c
      ? `<div class="flex between flex-wrap mb-2"><div><div class="wall" style="color:var(--red-ink)">Your car</div><div class="h4">${esc(c.label)}</div></div><button class="btn btn-ghost btn-sm" data-open-garage>Change car</button></div>
         <div class="flex flex-wrap">${F.carTyreSizes(c).map(s => `<span class="chip">${esc(s.axle)}: <b class="mono">${esc(s.str)}</b></span>`).join('')}</div>
         <div class="flex flex-wrap mt-2">${F.plusSizes(c.front.tyre).map(p => `<button class="chip" data-plus="${esc(p.str)}">Plus ${p.step}: ${esc(p.str)} <span class="count">${p.diff > 0 ? '+' : ''}${p.diff}%</span></button>`).join('')}</div>
         <button class="btn btn-primary mt-2" data-use-car>Show tyres for my ${esc(c.short)}</button>`
      : `<p>Add your car and we load its factory sizes — front and rear if it’s staggered.</p><button class="btn btn-primary" data-open-garage>${icon('car')} Add your car</button>`;
  }
  $('#car-panel').addEventListener('click', e => {
    if (e.target.closest('[data-use-car]')) { const c = car(); front = F.parseTyre(c.front.tyre); rear = c.staggered ? F.parseTyre(c.rear.tyre) : null; syncPickers(); drawDiagram(); pushUrl(); update(); scrollRes(); }
    const p = e.target.closest('[data-plus]'); if (p) { front = F.parseTyre(p.dataset.plus); rear = null; syncPickers(); drawDiagram(); pushUrl(); update(); scrollRes(); }
  });

  /* ---------- brand / type tabs ---------- */
  const brands = [...new Set(D.tyres.map(t => t.brand))].sort();
  $('#brand-chips').innerHTML = brands.map(b => `<button class="chip" data-hb="${esc(b)}">${esc(b)} <span class="count">${D.tyres.filter(t => t.brand === b).length}</span></button>`).join('');
  $('#brand-chips').addEventListener('click', e => { const b = e.target.closest('[data-hb]'); if (!b) return; S.brand = new Set([b.dataset.hb]); update(); scrollRes(); });
  $('#type-opts').innerHTML = TYPES.map(([k, l, i, s]) => `<button class="opt" data-ht="${k}"><span class="oi">${icon(i)}</span><strong>${l}</strong><span class="small">${s}</span></button>`).join('');
  $('#type-opts').addEventListener('click', e => { const b = e.target.closest('[data-ht]'); if (!b) return; S.type = new Set([b.dataset.ht]); update(); scrollRes(); });

  /* ---------- sidewall diagram ---------- */
  function drawDiagram() {
    const t = front; const li = F.typicalLiSr(t);
    const parts = [['w', t.w, `<b>${t.w}</b> — width in millimetres, sidewall to sidewall.`], ['sep', '/', ''], ['p', t.p, `<b>${t.p}</b> — profile: the sidewall is ${t.p}% of the width, so ${Math.round(t.w * t.p / 100)} mm tall.`], ['r', ' R', `<b>R</b> — radial construction.`], ['d', t.d, `<b>${t.d}</b> — fits a ${t.d}-inch wheel.`], ['li', ' ' + li.li, `<b>${li.li}</b> — load index: up to ${F.LOAD[li.li] || '—'} kg per tyre (typical for this size).`], ['sr', li.sr, `<b>${li.sr}</b> — speed rating: up to ${F.SPEED[li.sr]} km/h.`]];
    const tsp = parts.map(([k, v, tip]) => k === 'sep' ? `<tspan fill="#8c9098">${v}</tspan>` : `<tspan class="hot" data-k="${k}" data-tip="${esc(tip)}" tabindex="0" fill="#fff">${v}</tspan>`).join('');
    $('#ty-svg').innerHTML = `
      <defs><path id="arc" d="M 60 330 A 260 260 0 0 1 540 330"/><radialGradient id="rub" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#2a2c30"/><stop offset="1" stop-color="#121316"/></radialGradient></defs>
      <path d="M -20 360 A 320 320 0 0 1 620 360 L 620 380 L -20 380 Z" fill="url(#rub)"/>
      <path d="M 80 360 A 220 220 0 0 1 520 360" fill="none" stroke="#3a3e45" stroke-width="3"/>
      <path d="M 100 360 A 200 200 0 0 1 500 360 Z" fill="#c0c4ca"/>
      <path d="M 120 360 A 180 180 0 0 1 480 360 Z" fill="#9aa0a8"/>
      ${Array.from({ length: 18 }, (_, i) => { const a = Math.PI * (i / 17); const x1 = 300 - Math.cos(a) * 300, y1 = 360 - Math.sin(a) * 300, x2 = 300 - Math.cos(a) * 318, y2 = 360 - Math.sin(a) * 318; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#0b0b0c" stroke-width="7"/>`; }).join('')}
      <text class="lbl" font-size="46" letter-spacing="3"><textPath href="#arc" startOffset="50%" text-anchor="middle">${tsp}</textPath></text>
      <text x="300" y="300" text-anchor="middle" fill="#8c9098" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="16" letter-spacing="4">TAP A NUMBER</text>`;
    const dia = Math.round(F.tyreDiameter(t)); const revs = Math.round(1e6 / (Math.PI * dia));
    $('#ty-dims').innerHTML = [['Size', t.str], ['Overall diameter', dia + ' mm'], ['Sidewall', Math.round(t.w * t.p / 100) + ' mm'], ['Revs / km', revs]].map(([k, v]) => `<div class="spec"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
  }
  $('#ty-svg').addEventListener('click', e => { const h = e.target.closest('.hot'); if (!h) return; document.querySelectorAll('#ty-svg .hot').forEach(x => x.classList.toggle('on', x === h)); $('#ty-explain').innerHTML = h.dataset.tip; });
  $('#ty-svg').addEventListener('mouseover', e => { const h = e.target.closest('.hot'); if (h) $('#ty-explain').innerHTML = h.dataset.tip; });
  $('#ty-svg').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.closest('.hot')?.dispatchEvent(new Event('click', { bubbles: true })); });
  drawDiagram();

  /* ---------- filtering ---------- */
  const typeOK = t => !S.type.size || S.type.has(t.type) || (S.type.has('run-flat') && t.rft);
  function avail(t) { return !unread && F.tyreAvail(t, front) && (!rear || F.tyreAvail(t, rear)); }
  function pass(t, skip) {
    if (!avail(t)) return false;
    if (skip !== 'brand' && S.brand.size && !S.brand.has(t.brand)) return false;
    if (skip !== 'type' && !typeOK(t)) return false;
    if (S.rft === '1' && !t.rft) return false;
    if (S.rft === 'std' && t.type === 'run-flat') return false;
    if (S.today && F.tyreStock(t, front.str).k !== 'today') return false;
    if (S.price && F.tyrePrice(t, front) > S.price) return false;
    if (S.min.some((m, i) => t.r[i] < m)) return false;
    return true;
  }
  const fEl = $('#filters');
  const RN = ['Mileage', 'Dry grip', 'Wet grip', 'Low noise', 'Comfort'];
  function renderFilters() {
    const base = D.tyres.filter(t => avail(t));
    const maxP = Math.max(...base.map(t => F.tyrePrice(t, front)), 2000);
    fEl.innerHTML = `
      <div class="f-sheet-head"><span class="h4">Filters</span><button class="icon-btn" data-close-filters aria-label="Close filters">${icon('x')}</button></div>
      <div class="f-group"><label class="toggle"><span>Fit today only</span><input type="checkbox" id="f-today" ${S.today ? 'checked' : ''}></label><div class="rft-seg rft-seg-f mt-1" role="radiogroup" aria-label="Tyre construction"><span class="rft-lbl">Construction</span>${[['', 'Either'], ['std', 'Standard'], ['1', 'Run-flat']].map(([v, l]) => `<label><input type="radio" name="f-rft" value="${v}" ${S.rft === v ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></div>
      <div class="f-group"><div class="label"><span>Price per tyre (max)</span><output id="p-out">${S.price ? money(S.price) : 'Any'}</output></div><input class="range" type="range" id="f-price" min="1000" max="${Math.ceil(maxP / 500) * 500}" step="100" value="${S.price || Math.ceil(maxP / 500) * 500}" aria-label="Maximum price per tyre"></div>
      <div class="f-group"><div class="label"><span>Brand</span></div><div class="f-chips">${brands.map(b => { const n = D.tyres.filter(t => t.brand === b && pass(t, 'brand')).length; const on = S.brand.has(b); return `<button class="chip ${on ? 'is-active' : ''}" aria-pressed="${on}" data-fb="${esc(b)}" ${!n && !on ? 'disabled style="opacity:.4"' : ''}>${esc(b)} <span class="count">${n}</span></button>`; }).join('')}</div></div>
      <div class="f-group"><div class="label"><span>Type</span></div><div class="f-chips">${TYPES.map(([k, l]) => { const on = S.type.has(k); return `<button class="chip ${on ? 'is-active' : ''}" aria-pressed="${on}" data-ft="${k}">${l}</button>`; }).join('')}</div></div>
      <div class="f-group"><div class="label"><span>Minimum ratings</span><button class="text-link tiny" data-reset-r>Reset</button></div>${RN.map((n, i) => `<div class="f-range"><div class="flex between"><span class="small" style="font-weight:700;color:var(--text)">${n}</span><output class="mono small" id="rv${i}">${S.min[i] || 'Any'}</output></div><input class="range" type="range" min="0" max="10" step="1" value="${S.min[i]}" data-min="${i}" aria-label="Minimum ${n}"></div>`).join('')}</div>
      <div class="f-apply"><button class="btn btn-primary btn-block" data-close-filters>Show <span data-res-n>0</span> tyres</button></div>`;
  }
  fEl.addEventListener('click', e => {
    const b = e.target.closest('[data-fb]'); if (b) { const v = b.dataset.fb; S.brand.has(v) ? S.brand.delete(v) : S.brand.add(v); update(); return; }
    const t = e.target.closest('[data-ft]'); if (t) { const v = t.dataset.ft; S.type.has(v) ? S.type.delete(v) : S.type.add(v); update(); return; }
    if (e.target.closest('[data-reset-r]')) { S.min = [0, 0, 0, 0, 0]; update(); return; }
    if (e.target.closest('[data-close-filters]')) WF.closeLayer(fEl);
  });
  fEl.addEventListener('input', e => {
    if (e.target.id === 'f-price') { const v = +e.target.value; S.price = v >= +e.target.max ? null : v; $('#p-out').textContent = S.price ? money(S.price) : 'Any'; renderGrid(); }
    if (e.target.dataset.min != null) { const i = +e.target.dataset.min; S.min[i] = +e.target.value; $('#rv' + i).textContent = S.min[i] || 'Any'; renderGrid(); }
  });
  fEl.addEventListener('change', e => { if (e.target.id === 'f-today') { S.today = e.target.checked; update(); } if (e.target.name === 'f-rft') { S.rft = e.target.value; update(); } });
  $('#open-filters').addEventListener('click', () => WF.openLayer(fEl));
  $('#sort').addEventListener('change', e => { S.sort = e.target.value; renderGrid(); });
  $('#reset-f').addEventListener('click', () => { vt = null; S.brand.clear(); S.type.clear(); S.price = null; S.min = [0, 0, 0, 0, 0]; S.rft = ''; S.today = false; update(); });

  /* ---------- sort + grid ---------- */
  const tierR = { premium: 0, performance: 1, value: 2 };
  const avg = t => t.r.reduce((a, b) => a + b, 0) / 5;
  function sorted(list) {
    const cmp = {
      rec: (a, b) => (F.tyreStock(a, front.str).k === 'today' ? 0 : 1) - (F.tyreStock(b, front.str).k === 'today' ? 0 : 1) || tierR[a.tier] - tierR[b.tier] || avg(b) - avg(a),
      'price-asc': (a, b) => F.tyrePrice(a, front) - F.tyrePrice(b, front), 'price-desc': (a, b) => F.tyrePrice(b, front) - F.tyrePrice(a, front),
      rating: (a, b) => avg(b) - avg(a), perf: (a, b) => (b.r[1] + b.r[2]) - (a.r[1] + a.r[2]), comfort: (a, b) => (b.r[3] + b.r[4]) - (a.r[3] + a.r[4]), mileage: (a, b) => b.r[0] - a.r[0],
    }[S.sort];
    return list.slice().sort(cmp);
  }
  const grid = $('#grid');
  function renderGrid() {
    const list = sorted(D.tyres.filter(t => pass(t)));
    const c = car();
    const forCar = c && c.front.tyre.replace(/\s+/g, '') === front.str.replace(/\s+/g, '');
    $('#res-title').innerHTML = `We found <span class="n" data-nt>${list.length}</span> tyres · <span class="mono" style="letter-spacing:0">${esc(unread || front.str)}${rear && !unread ? ' + ' + esc(rear.str) : ''}</span>${forCar ? ` for your ${esc(c.short)}` : ''} — <button id="edit-size">Edit</button>`;
    FX.tween($('[data-nt]'), list.length);
    $('#edit-size').onclick = () => { document.querySelector('.ty-hero').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(() => $('#s-w').focus(), 500); };
    document.querySelectorAll('[data-res-n]').forEach(n => n.textContent = list.length);
    $('#empty').hidden = list.length > 0;
    renderEmpty(list.length);
    if (rear) {
      grid.className = 'pair-grid';
      grid.innerHTML = list.map(t => {
        const pf = F.tyrePrice(t, front), pr = F.tyrePrice(t, rear);
        return `<div class="pair"><div class="pair-head"><div><span class="wall" style="color:var(--red-ink)">Staggered pair</span><div class="h4">${esc(t.brand)} ${esc(t.name)}</div></div><div class="flex"><span class="price">${money(pf * 2 + pr * 2)}</span><button class="btn btn-primary btn-sm" data-pair='${esc(JSON.stringify({ id: t.id, f: front.str, r: rear.str, pf, pr }))}'>Add set of 4</button></div></div>
          <div class="pair-cards"><div style="position:relative">${WF.tyreCard(t, front.str)}<span class="badge badge-ink axle-tag">Front ×2</span></div><div style="position:relative">${WF.tyreCard(t, rear.str)}<span class="badge badge-ink axle-tag">Rear ×2</span></div></div></div>`;
      }).join('');
    } else {
      grid.className = 'shop-grid';
      grid.innerHTML = list.map(t => WF.tyreCard(t, front.str)).join('');
    }
    if (!reduce) [...grid.children].slice(0, 12).forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
    // animate rating bars
    grid.querySelectorAll('.rbar .fill').forEach(f => { if (!reduce) f.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)' }); });
  }
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-pair]'); if (!b) return;
    const p = JSON.parse(b.dataset.pair); const t = D.tyres.find(x => x.id === p.id);
    WF.quote.add({ key: `tyre:${t.id}:${p.f}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${p.f} (front)`, price: p.pf, qty: 2, img: `assets/img/renders/tyre-${t.id}.png`, meta: 'Front axle · fitted & balanced' });
    WF.quote.add({ key: `tyre:${t.id}:${p.r}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${p.r} (rear)`, price: p.pr, qty: 2, img: `assets/img/renders/tyre-${t.id}.png`, meta: 'Rear axle · fitted & balanced' });
    WF.toast('Staggered set of 4 added to your quote', { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
  });
  /* ---------- empty state: exact answers only, never a "near enough" tyre ---------- */
  const emptyEl = $('#empty'), emptyH = emptyEl.querySelector('h3'), emptyP = emptyEl.querySelector('p');
  function renderEmpty(n) {
    if (n) return;
    const sizes = [front].concat(rear ? [rear] : []);
    const fake = sizes.find(s => !F.sizeKnown(s));
    const none = sizes.find(s => !D.tyres.some(t => F.tyreAvail(t, s)));
    const chips = s => F.closestSizes(s, 4).map(x => `<button class="chip" data-near="${esc(x)}"><b class="mono">${esc(x)}</b> <span class="count">${F.tyresForSize(x).length}</span></button>`).join('');
    if (unread) {
      emptyH.textContent = `We can’t search “${unread}” online`;
      emptyP.innerHTML = `That size isn’t in the standard width/profile/rim format, so we won’t guess. <a class="text-link" href="quote.html">Ask us for ${esc(unread)} tyres</a> and we’ll quote the exact size.`;
    } else if (fake) {
      emptyH.textContent = `No exact match for ${fake.str}`;
      emptyP.innerHTML = `${esc(fake.str)} isn’t a tyre size that’s made, so we won’t show “close enough” tyres. Double-check the three numbers on your sidewall. Closest real sizes (a different size — check with us before fitting):<span class="f-chips mt-2" style="justify-content:center">${chips(fake)}</span>`;
    } else if (none) {
      emptyH.textContent = `No tyres listed in ${none.str} yet`;
      emptyP.innerHTML = `${esc(none.str)} is a real size, it’s just not in our online catalogue. We source it to order — <a class="text-link" href="quote.html">request a quote</a> or <a class="text-link" href="${esc(D.business.whatsapp)}" target="_blank" rel="noopener">WhatsApp us</a> and we’ll confirm price and stock.`;
    } else {
      emptyH.textContent = 'Nothing in that combo.';
      emptyP.textContent = 'Loosen the rating sliders, brand or type filters — or ask us to source it.';
    }
  }
  emptyEl.addEventListener('click', e => { const b = e.target.closest('[data-near]'); if (!b) return; front = F.parseTyre(b.dataset.near); rear = null; syncPickers(); drawDiagram(); pushUrl(); update(); scrollRes(); });

  /* ---------- vehicle-type chip (removable) ---------- */
  const vtBox = document.createElement('div'); vtBox.className = 'active-filters'; document.querySelector('#results .res-head').after(vtBox);
  function renderVt() {
    vtBox.hidden = !vt;
    vtBox.innerHTML = vt ? `<button class="chip" data-vt-off aria-label="Remove vehicle type ${esc(vt.label)}">Vehicle type: ${esc(vt.label)} ${icon('x')}</button><span class="small muted" style="align-self:center">${esc(vt.tyreText)} · typical size ${esc(vt.size)}</span>` : '';
  }
  vtBox.addEventListener('click', e => { if (!e.target.closest('[data-vt-off]')) return; vt = null; S.type.clear(); pushUrl(); update(); });
  function update() { renderFilters(); renderGrid(); renderVt(); }
  renderCarPanel(); update();
  document.addEventListener('wf:car', () => { renderCarPanel(); });
  if (q.get('size') || q.get('type') || q.get('brand') || vt) window.addEventListener('load', () => document.getElementById('results').scrollIntoView());
})();
