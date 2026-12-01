(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s), esc = W.esc;
  const slug = new URLSearchParams(location.search).get('b') || 'rotiform';
  const b = D.brands.find(x => x.slug === slug) || D.brands[0];
  document.title = `${b.name} — ${b.type === 'wheel' ? 'Wheels' : b.type === 'tyre' ? 'Tyres' : 'Suspension'} | Wheel Freakz`;
  const md = document.querySelector('meta[name=description]'); if (md) md.content = `${b.name} at Wheel Freakz Johannesburg: ${b.story}`;
  const wheels = D.allWheels.filter(w => w.brand === b.name);
  const tyres = D.tyres.filter(t => t.brand === b.name);
  const susp = D.suspension.filter(s => s.brand === b.name);
  const acc = D.accessories.filter(a => a.brand === b.name);
  const heroWheel = wheels.find(w => w.real);
  const builds = D.builds.filter(x => wheels.some(w => w.look === x.look)).slice(0, 6);
  const igMention = D.igBuilds.filter(x => x.detail.toLowerCase().includes(b.name.toLowerCase().split(' ')[0]));
  const typeLabel = { wheel: 'Wheels', tyre: 'Tyres', suspension: 'Suspension', tuning: 'Tuning' }[b.type];
  const total = wheels.length + tyres.length + susp.length + acc.length;

  $('#bd-hero').innerHTML = `
    <div class="bd-ghost" aria-hidden="true">${esc(b.name)}</div>
    ${heroWheel ? `<div class="bd-wheel" aria-hidden="true"><img src="${heroWheel.render}" alt="" data-spin-on-scroll="0.12"></div>` : `<div class="bd-wheel" aria-hidden="true" style="color:rgba(255,255,255,.07)" data-spin-on-scroll="0.12">${W.rimSVG(b.type === 'tyre' ? 10 : 5)}</div>`}
    <div class="container"><div class="bd-copy">
      <nav class="crumbs ce-kicker" aria-label="Breadcrumb" style="display:flex;gap:8px;margin-bottom:18px"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="brands.html">Brands</a><span aria-hidden="true">/</span><span>${esc(b.name)}</span></nav>
      <div class="bd-logo" data-reveal>${window.WFBrands.logo(b, { size: 'xl' })}</div>
      <span class="eyebrow" style="color:#C9CCD1"><span class="num">${typeLabel}</span> ${esc(b.country)}</span>
      <h1 class="display split">${esc(b.name)}</h1>
      <p class="lead mt-3" style="color:#C9CCD1" data-reveal>${esc(b.story)}</p>
      <div class="bd-facts" data-reveal>
        <span class="ce-pill">${total ? `${total} ${b.type === 'wheel' ? 'styles' : 'products'} listed` : 'Available to order'}</span>
        ${wheels.some(w => w.range === 'order') ? '<span class="ce-pill">Made to your PCD &amp; offset</span>' : ''}
        ${b.seen ? '<span class="ce-pill">Fitted by Wheel Freakz</span>' : ''}
      </div>
      <div class="flex flex-wrap mt-4" data-reveal>
        <a class="btn btn-primary" href="#bd-products-sec" data-magnetic>Shop ${esc(b.name)}</a>
        <button class="btn btn-ghost" style="color:#fff;border-color:#444" data-add-quote='${esc(JSON.stringify({ key: 'brand:' + b.slug, type: 'brand', name: b.name + ' — quote request', price: 0 }))}'>Request a quote</button>
      </div>
    </div></div>`;

  const why = {
    wheel: ['We check PCD, centre bore, offset and brake clearance against your exact car before ordering.', 'Hub-centric rings and the correct bolts come with every set.', 'Fitted, balanced and torqued in-house — then re-checked.'],
    tyre: ['Matched to your car’s load and speed rating — never below spec.', 'Fitted and computer-balanced with new valves.', 'Front/rear pairs sorted for staggered cars.'],
    suspension: ['Target ride height agreed before we start.', 'Installed, set up and road tested.', 'Pairs with wheel and spacer fitment for the perfect stance.'],
    tuning: ['Matched to your engine code.', 'Installed and tested in-house.', 'Explained in plain language.'],
  }[b.type] || [];
  $('#bd-story').innerHTML = `
    <div><span class="eyebrow"><span class="num">01</span> Why ${esc(b.name)} at Wheel Freakz</span><h2 class="h2 split">Fitted right, first time.</h2></div>
    <div data-stagger>${why.map((t, i) => `<div class="flex" style="align-items:flex-start;gap:18px;padding:18px 0;border-bottom:1px solid var(--line)"><span class="pill-num">${i + 1}</span><p class="mb-0" style="color:var(--text);font-weight:600">${t}</p></div>`).join('')}
    ${igMention.length ? `<p class="small mt-3">On our Instagram: ${igMention.map(x => `<b>${esc(x.car)}</b> — ${esc(x.detail)}`).join(' · ')}. <a class="text-link" href="https://www.instagram.com/wheel_freakz/" target="_blank" rel="noopener">See @wheel_freakz</a></p>` : ''}</div>`;

  // products
  const head = $('#bd-products-head');
  const prod = $('#bd-products');
  if (wheels.length) {
    const sizes = [...new Set(wheels.flatMap(w => w.sizes.map(s => s.d)))].sort((a, c) => a - c);
    head.innerHTML = `<div><span class="eyebrow"><span class="num">02</span> ${wheels.length} styles</span><h2 class="h2">${esc(b.name)} wheels.</h2></div><div class="flex flex-wrap" id="bd-size" role="group" aria-label="Filter by diameter"><button class="chip is-active" data-d="" aria-pressed="true">All sizes</button>${sizes.map(d => `<button class="chip" data-d="${d}" aria-pressed="false">${d}"</button>`).join('')}</div>`;
    const draw = d => { const list = W.carOnly(wheels).filter(w => !d || w.sizes.some(s => s.d == d)); prod.innerHTML = list.length ? `<div class="grid g-auto" data-stagger>${list.map(w => W.wheelCard(w)).join('')}</div>` : W.noFitHTML('wheel'); W.reveal(prod); };
    draw('');
    head.querySelector('#bd-size').addEventListener('click', e => { const c = e.target.closest('[data-d]'); if (!c) return; [...c.parentElement.children].forEach(x => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-pressed', x === c); }); draw(c.dataset.d); });
    document.addEventListener('wf:car', () => draw(head.querySelector('#bd-size .is-active').dataset.d));
  } else if (tyres.length) {
    const car = W.garage.get();
    head.innerHTML = `<div><span class="eyebrow"><span class="num">02</span> ${tyres.length} tyres</span><h2 class="h2">${esc(b.name)} tyres.</h2></div><p class="small mb-0" style="max-width:40ch">${car ? `Shown in your ${esc(car.short)}’s size, ${esc(car.front.tyre)}.` : 'Add your car in the Garage chip to see your exact size.'}</p>`;
    const tl = W.carOnly(tyres, 'tyre'); prod.innerHTML = !tl.length ? W.noFitHTML('tyre') : `<div class="grid g-auto" data-stagger>${tl.map(t => W.tyreCard(t, car && window.WFFit.tyreAvail(t, car.front.tyre) ? car.front.tyre : null, { car })).join('')}</div>`;
  } else if (susp.length || acc.length) {
    const items = susp.length ? susp : acc;
    head.innerHTML = `<div><span class="eyebrow"><span class="num">02</span> ${items.length} products</span><h2 class="h2">${esc(b.name)} range.</h2></div><span class="demo-note">Demo pricing — confirm with the team</span>`;
    prod.innerHTML = `<div class="bd-susp" data-stagger>${items.map(s => `<article class="card card-hover" data-tilt="5"><span class="p-brand" style="font-family:var(--f-wall);font-style:italic;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--text-3)">${esc(s.brand)}${s.kind ? ' · ' + esc(s.kind) : ''}</span><h3 class="h4 mt-1">${esc(s.name)}</h3><p class="small">${esc(s.desc)}</p>${s.drop && s.drop[1] ? `<div class="spec mb-2"><div class="k">Drop</div><div class="v">${s.drop[0]}–${s.drop[1]} mm</div></div>` : ''}<div class="flex between" style="align-items:end"><span class="price">${W.money(s.price)}</span><button class="btn btn-dark btn-sm" data-add-quote='${esc(JSON.stringify({ key: 'p:' + s.id, type: 'part', id: s.id, name: s.brand + ' ' + s.name, price: s.price, qty: 1, meta: 'Fitment quoted separately' }))}'>Add to quote</button></div></article>`).join('')}</div>`;
  } else {
    head.innerHTML = `<div><span class="eyebrow"><span class="num">02</span> Order in</span><h2 class="h2">${esc(b.name)} to order.</h2></div>`;
    prod.innerHTML = `<div class="card"><p>Tell us your car and we’ll source the right ${esc(b.name)} product for it.</p><div class="flex flex-wrap"><a class="btn btn-primary" href="quote.html">Request a quote</a><a class="btn btn-ghost" href="contact.html">Talk to the team</a></div></div>`;
  }

  // builds
  if (builds.length && b.type === 'wheel') {
    $('#bd-builds').innerHTML = builds.map(x => `<a class="ratio r-4x3" href="portfolio.html?b=${x.id}" data-tilt="6" style="display:block"><img src="${x.sm}" alt="${esc(x.car)} fitted at Wheel Freakz" loading="lazy"><span style="position:absolute;left:0;right:0;bottom:0;padding:40px 14px 12px;background:linear-gradient(transparent,rgba(0,0,0,.8));color:#fff;font-family:var(--f-display);text-transform:uppercase;font-size:.95rem">${esc(x.car)}<br><span style="font-family:var(--f-body);text-transform:none;font-size:.8rem;color:#ddd;font-weight:600">${esc(x.wheel)}</span></span></a>`).join('');
  } else $('#bd-builds-sec').remove();

  const same = x => x.type === b.type || (['suspension', 'tuning'].includes(x.type) && ['suspension', 'tuning'].includes(b.type));
  $('#bd-more').innerHTML = D.brands.filter(x => x.slug !== b.slug && same(x)).map(x => `<a class="br-wall-tile" href="brand.html?b=${x.slug}">${window.WFBrands.logo(x, { size: 'lg' })}<span class="br-wall-meta"><span>${esc(x.name)}</span><span class="mono">${x.country && x.country !== '—' ? esc(x.country) : ''}</span></span></a>`).join('') + `<a class="br-wall-tile br-wall-all" href="brands.html"><span class="h4">All brands A–Z</span><span class="br-wall-meta"><span class="mono">${D.brands.length} brands</span></span></a>`;
  window.WFBrands.picker($('#bd-switch'), { groups: ['wheel', 'tyre', 'suspension'], value: b.slug, label: 'Jump to another brand', onSelect: x => { if (x && x.slug !== b.slug) location.href = `brand.html?b=${x.slug}`; } });
})();
