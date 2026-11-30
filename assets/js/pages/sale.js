/* =========================================================
   SALE / CLEARANCE
   Everything here is DEMO pricing derived from WF_DATA:
   "was" = the normal demo price on the site, "now" = a clearly
   labelled demo discount. The team sets real items, % and dates.
   No stock claims, no checkout: items go to the quote list.
   ========================================================= */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;

  /* ---- Team settings (demo) ---- */
  const SALE = {
    ends: '2027-01-31T17:00:00+02:00', // demo end date; set by the team
    wheels: [['lm-mesh', 15], ['rally-mesh', 12], ['turbine-20-hyper', 18], ['arrow-ff', 10], ['bronze-10', 20], ['split-y', 10]],
    tyres: [['michelin-ps4s', 10, '225/40 R18'], ['pirelli-pzero-pz4', 12, '245/35 R19'], ['conti-sc7', 10, '225/40 R18'], ['hankook-s1-evo3', 15, '215/45 R17'], ['yokohama-v107', 12, '225/45 R18'], ['bfg-ko2', 10, '265/65 R17']],
    packages: 4, // first N packages that carry a demo "was" price
    accessories: [['spacer-hc-15', 15], ['locknuts', 20], ['tpms', 10], ['centre-caps', 20], ['racechip', 10]],
  };

  const roundP = n => n >= 2000 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10;
  const deal = (was, pct) => { const now = roundP(was * (1 - pct / 100)); return { was, now, pct: Math.round((1 - now / was) * 100), save: was - now }; };
  const items = [];

  SALE.wheels.forEach(([id, pct]) => {
    const w = D.allWheels.find(x => x.id === id); if (!w) return;
    const s = w.sizes.reduce((a, b) => (b.p < a.p ? b : a));
    items.push({ kind: 'wheel', key: 'sale:wheel:' + w.id, brand: w.brand, name: w.name, spec: `Set of 4 · ${s.d}x${s.w}" ET${s.et} · ${w.colour}`, link: `wheel.html?id=${w.id}`, media: WF.studio(w.render, `${w.brand} ${w.name} wheel`, w.img || ''), img: w.render, ...deal(s.p * 4, pct), meta: `${s.d}" set of 4` });
  });
  SALE.tyres.forEach(([id, pct, want]) => {
    const t = D.tyres.find(x => x.id === id); if (!t) return;
    const size = [want, '225/40 R18', '225/45 R17', '265/65 R17'].find(z => F.tyreAvail(t, z)); if (!size) return;
    items.push({ kind: 'tyre', key: `sale:tyre:${t.id}:${size}`, brand: t.brand, name: t.name, spec: `Set of 4 · ${size} · fitted & balanced`, link: `tyre.html?id=${t.id}&size=${encodeURIComponent(size)}`, media: WF.studio(`assets/img/renders/tyre-${t.id}.png`, `${t.brand} ${t.name} tyre`, 'assets/img/renders/tyre-generic.png', 'is-tyre'), img: `assets/img/renders/tyre-${t.id}.png`, ...deal(F.tyrePrice(t, size) * 4, pct), meta: `${size} × 4` });
  });
  D.packages.filter(p => p.was > p.price).slice(0, SALE.packages).forEach(p => {
    const w = p.wheel && D.allWheels.find(x => x.id === p.wheel); const t = D.tyres.find(x => x.id === p.tyre);
    const d = { was: p.was, now: p.price, pct: Math.round((1 - p.price / p.was) * 100), save: p.was - p.price };
    items.push({ kind: 'package', key: 'sale:pkg:' + p.id, brand: p.car, name: p.title, spec: `${w ? w.brand + ' ' + w.name : p.wheelNote || 'Your wheels'} + ${t ? t.brand + ' ' + t.name : 'tyres'} · ${p.tyreSize}`, link: `packages.html#${p.id}`, media: w ? WF.studio(w.render, `${p.title} package`, w.img || '') : WF.studio(`assets/img/renders/tyre-${p.tyre}.png`, `${p.title} package`, 'assets/img/renders/tyre-generic.png', 'is-tyre'), img: w ? w.render : `assets/img/renders/tyre-${p.tyre}.png`, ...d, meta: 'Wheel & tyre package, fitted' });
  });
  SALE.accessories.forEach(([id, pct]) => {
    const a = D.accessories.find(x => x.id === id); if (!a) return;
    items.push({ kind: 'accessory', key: 'sale:acc:' + a.id, brand: a.brand || 'Accessories', name: a.name, spec: a.desc, link: 'accessories.html', media: `<div class="sl-ico">${icon(a.cat === 'tuning' ? 'bolt' : 'spacer')}</div>`, img: '', ...deal(a.price, pct), meta: 'Accessory' });
  });

  const KINDS = [['all', 'Everything'], ['wheel', 'Wheels'], ['tyre', 'Tyres'], ['package', 'Packages'], ['accessory', 'Accessories']];
  const LABEL = { wheel: 'Wheels', tyre: 'Tyres', package: 'Package', accessory: 'Accessory' };
  const maxPct = Math.max(...items.map(i => i.pct));

  /* ---- hero ---- */
  $('#sl-max').textContent = maxPct + '%';
  $('#sl-count').textContent = items.length;
  $('#sl-cats').textContent = new Set(items.map(i => i.kind)).size;
  const heroW = items.filter(i => i.kind === 'wheel').sort((a, b) => b.pct - a.pct)[0];
  if (heroW) $('#sl-hero-art').innerHTML = `<img src="${WF.BASE}${heroW.img}" alt="" decoding="async"><span class="sl-hero-tag"><b>-${heroW.pct}%</b><span>${esc(heroW.brand === 'Wheel Freakz Select' ? heroW.name : heroW.brand + ' ' + heroW.name)}</span></span>`;

  /* ---- honest countdown ---- */
  const end = Date.parse(SALE.ends);
  const cd = $('#sl-count-down');
  const pad = n => String(n).padStart(2, '0');
  let timer;
  function tick() {
    const left = end - Date.now();
    if (!(left > 0)) { cd.innerHTML = `<p class="sl-cd-off">Promotion dates are set by the team. Ask in store or on WhatsApp for what’s on now.</p>`; clearInterval(timer); return; }
    const p = { d: Math.floor(left / 864e5), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60 };
    cd.querySelectorAll('[data-u]').forEach(el => { const v = pad(p[el.dataset.u]); if (el.textContent !== v) el.textContent = v; });
  }
  cd.querySelector('.sl-cd-date').textContent = 'Ends ' + new Date(end).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric' });
  tick(); timer = setInterval(tick, 1000);

  /* ---- filters + sort ---- */
  let kind = new URLSearchParams(location.search).get('type') || 'all';
  if (!KINDS.some(k => k[0] === kind)) kind = 'all';
  let sort = 'pct';
  const fEl = $('#sl-filter');
  fEl.innerHTML = KINDS.map(([k, t]) => { const n = k === 'all' ? items.length : items.filter(i => i.kind === k).length; return n ? `<button type="button" class="chip" data-k="${k}" aria-pressed="${k === kind}">${t} <span class="count">${n}</span></button>` : ''; }).join('');
  fEl.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; kind = b.dataset.k; fEl.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', x === b)); render(); const u = new URL(location); kind === 'all' ? u.searchParams.delete('type') : u.searchParams.set('type', kind); history.replaceState(null, '', u); });
  $('#sl-sort').addEventListener('change', e => { sort = e.target.value; render(); });

  const card = i => {
    const inQ = WF.quote.has(i.key);
    const q = { key: i.key, type: i.kind === 'accessory' ? 'part' : i.kind, name: `${i.kind === 'package' ? '' : i.brand + ' '}${i.name}`.trim(), price: i.now, qty: 1, img: i.img, meta: `Promotion · ${i.meta} · demo price (was ${money(i.was)})` };
    return `<article class="sl-card" data-kind="${i.kind}">
      <div class="sl-media">${i.media}<span class="sl-off" aria-label="${i.pct}% off">-${i.pct}%</span><span class="sl-kind">${LABEL[i.kind]}</span></div>
      <div class="sl-body">
        <span class="sl-brand">${esc(i.brand)}</span>
        <h3 class="sl-name"><a href="${WF.BASE}${i.link}">${esc(i.name)}</a></h3>
        <p class="sl-spec">${esc(i.spec)}</p>
        <div class="sl-price"><span class="sl-now">${money(i.now)}</span><s class="sl-was" aria-label="Was ${money(i.was)}">${money(i.was)}</s><span class="sl-save">Save ${money(i.save)}</span></div>
        <div class="sl-actions"><button type="button" class="btn ${inQ ? 'btn-dark' : 'btn-primary'} btn-sm" data-sale-quote='${esc(JSON.stringify(q))}'>${inQ ? icon('check') + ' In your quote' : icon('quote') + ' Add to quote'}</button><a class="btn btn-ghost btn-sm" href="${WF.BASE}${i.link}">Details</a></div>
      </div>
    </article>`;
  };
  const grid = $('#sl-grid'), live = $('#sl-live');
  function render() {
    const list = items.filter(i => kind === 'all' || i.kind === kind).sort((a, b) => sort === 'pct' ? b.pct - a.pct || b.save - a.save : sort === 'save' ? b.save - a.save : a.now - b.now);
    grid.innerHTML = list.map(card).join('');
    live.textContent = `${list.length} promotion${list.length === 1 ? '' : 's'}${kind === 'all' ? '' : ' in ' + KINDS.find(k => k[0] === kind)[1].toLowerCase()}`;
    if (window.gsap && !WF.reduce) gsap.from(grid.children, { y: 24, opacity: 0, duration: .55, stagger: .04, ease: 'power3.out', clearProps: 'all' });
  }
  render();

  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-sale-quote]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const it = JSON.parse(b.dataset.saleQuote);
    WF.quote.add(it);
    WF.toast(`${esc(it.name)} added to your quote`, { icon: 'quote', link: WF.BASE + 'quote.html', linkText: 'View quote' });
    b.className = 'btn btn-dark btn-sm'; b.innerHTML = `${icon('check')} In your quote`;
  });

  /* ---- hero art drift ---- */
  if (window.gsap && window.ScrollTrigger && !WF.reduce && heroW) {
    gsap.to('#sl-hero-art img', { rotate: 120, ease: 'none', scrollTrigger: { trigger: '.sl-hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
})();
