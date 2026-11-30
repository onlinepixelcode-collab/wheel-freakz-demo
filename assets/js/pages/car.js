/* Vehicle fitment page — car.html?car=make|model|year|gen|variantIdx */
(function () {
  const WF = window.WF, F = window.WFFit, D = window.WF_DATA, Dg = window.WFD;
  const app = document.getElementById('carApp'), esc = WF.esc;
  const q = new URLSearchParams(location.search);
  let car = null;
  if (q.get('car')) { const [mk, md, yr, gen, vi] = q.get('car').split('|'); car = F.makeCar(mk, md, +yr || null, gen || null, +vi || 0); }
  if (!car && q.get('q')) { const r = F.parse(q.get('q')); if (r && !r.partial) car = r; }
  if (!car) car = WF.garage.get() && F.getModel(WF.garage.get().make, WF.garage.get().model) ? F.makeCar(WF.garage.get().make, WF.garage.get().model, WF.garage.get().year, WF.garage.get().gen, WF.garage.get().variantIdx) : null;
  const link = c => `car.html?car=${encodeURIComponent([c.make, c.model, c.year, c.gen, c.variantIdx || 0].join('|'))}`;

  if (!car) {
    document.title = 'Find your car — Wheel Freakz';
    app.innerHTML = `<section class="car-empty"><div class="container"><span class="eyebrow">Vehicle fitment</span><h1 class="h1 split">Which car are we fitting?</h1><p class="lead mt-2">Pick it below for the full fitment sheet with diagrams — or browse <a class="text-link" href="cars.html">every car A–Z</a>.</p><div id="carFinder" class="mt-4"></div></div></section>`;
    window.WFFinder.mount(document.getElementById('carFinder'), { onCar: c => { location.href = link(c); } });
    return;
  }

  const md = F.getModel(car.make, car.model);
  const gens = md.gens;
  const g = gens.find(x => x.code === car.gen);
  const fits = F.wheelsForCar(car);
  const real = fits.filter(x => x.w.real), order = fits.filter(x => !x.w.real);
  const tyres = F.tyresForSize(car.front.tyre);
  const sameMake = D.builds.filter(b => b.make === car.make);
  const pkgs = D.packages.filter(p => p.make === car.make);
  const isMine = (() => { const m = WF.garage.get(); return m && m.id === car.id; })();
  const yrs = `${car.years[0]}–${car.years[1] >= new Date().getFullYear() ? 'today' : car.years[1]}`;
  document.title = `${car.make} ${car.model} ${car.gen} wheel & tyre fitment (${yrs}) — Wheel Freakz`;
  document.querySelector('meta[name=description]').content = `${car.make} ${car.model} ${car.gen} (${yrs}): OEM tyres ${car.front.tyre}${car.staggered ? ' / ' + car.rear.tyre : ''}, PCD ${car.pcd}, centre bore ${car.cb} mm, ${car.thread} ${car.fastener}s, offset ET${car.et[0]}–${car.et[1]}. Wheels and tyres that fit, fitted in Randburg.`;

  const tf = F.parseTyre(car.front.tyre), tr = F.parseTyre(car.rear.tyre);
  const pcdMM = parseFloat(car.pcd.split('x')[1]);
  const seat = Dg.seatFor(car.make, car.fastener), pinfo = Dg.pcdInfo(car.lugs, pcdMM, car.thread);
  const widths = []; for (let x = car.w[0]; x <= car.w[1] + 0.01; x += 0.5) widths.push(+x.toFixed(1));
  if (!widths.includes(car.front.w)) { widths.push(car.front.w); widths.sort((a, b) => a - b); }
  const ps = F.plusSizes(car.front.tyre, [1, 2]);
  const otherGens = gens.filter(x => x.code !== car.gen);

  app.innerHTML = `
  <section class="car-hero">
    <div class="container container-wide car-hero-grid">
      <div class="car-hero-copy">
        <nav class="crumbs small" aria-label="Breadcrumb"><a href="index.html">Home</a> <span aria-hidden="true">/</span> <a href="cars.html">Cars A–Z</a> <span aria-hidden="true">/</span> <a href="cars.html?make=${encodeURIComponent(car.make)}">${esc(car.make)}</a> <span aria-hidden="true">/</span> <span>${esc(car.model)}</span></nav>
        <span class="eyebrow"><span class="num">${esc(car.gen)}</span> ${yrs} · ${esc(car.body || 'Car')}</span>
        <h1 class="car-title"><span class="car-make split">${esc(car.make)}</span><span class="car-model split" data-delay=".15">${esc(car.model)}</span></h1>
        <div class="car-variants" role="group" aria-label="Variant">${car.variants.map((v, i) => `<a class="chip ${i === car.variantIdx ? 'is-active' : ''}" href="${link({ ...car, variantIdx: i })}">${esc(v)}</a>`).join('')}</div>
        <div class="car-hero-actions">
          <button class="btn btn-primary" id="setMine" type="button">${isMine ? WF.icon('check') + ' In your Garage' : WF.icon('car') + ' Set as my car'}</button>
          <a class="btn btn-dark" href="#wheels">${fits.length} wheels that fit</a>
          <button class="btn btn-ghost" type="button" data-open-ai="What wheels and tyres suit my ${esc(car.label)} ${esc(car.variant)}?">Ask Freakz</button>
        </div>
        <label class="car-year small">Model year <select class="select" id="yearSel">${F.years(car.make, car.model).map(y => `<option ${y === car.year ? 'selected' : ''}>${y}</option>`).join('')}</select></label>
      </div>
      <div class="car-hero-dial" data-reveal="scale">
        <div class="car-dial-ring" aria-hidden="true">${ringText(`${car.make} ${car.model} · ${car.gen} · ${car.pcd} · CB ${car.cb} · ${car.front.tyre} · `)}</div>
        <div class="car-dial-pcd" id="heroPcd">${Dg.pcd(car.lugs, pcdMM, car.cb, { compact: true, thread: car.thread, fastener: car.fastener, make: car.make })}</div>
      </div>
    </div>
    <div class="car-strip">
      <div class="container container-wide car-strip-row" data-stagger>
        ${stat('Tyres', car.staggered ? `${car.front.tyre}<br><small>rear ${car.rear.tyre}</small>` : car.front.tyre)}
        ${stat('Wheels', car.staggered ? `${car.front.w}J×${car.front.d} ET${car.front.et}<br><small>rear ${car.rear.w}J×${car.rear.d} ET${car.rear.et}</small>` : `${car.front.w}J×${car.front.d} ET${car.front.et}`)}
        ${stat('PCD', car.pcd)}${stat('Centre bore', car.cb + ' mm')}${stat('Thread', `${car.thread}<br><small>${car.fastener}s</small>`)}${stat('Offset range', `ET${car.et[0]}–${car.et[1]}`)}
      </div>
    </div>
  </section>

  <nav class="car-subnav" aria-label="On this page"><div class="container container-wide"><a href="#sheet">Fitment sheet</a><a href="#diagrams">Diagrams</a>${car.staggered ? '<a href="#stagger">Staggered</a>' : ''}<a href="#plus">Plus sizes</a><a href="#wheels">Wheels</a><a href="#tyres">Tyres</a>${sameMake.length ? '<a href="#builds">Builds</a>' : ''}</div></nav>

  <section class="section-sm" id="sheet">
    <div class="container container-wide car-sheet">
      <div><span class="eyebrow">Fitment sheet</span><h2 class="h2 split">The numbers</h2><p class="lead mt-2">Factory fitment for the ${esc(car.model)} ${esc(car.gen)} ${esc(car.variant)}, plus the aftermarket range we work within.</p>${car.notes ? `<div class="g-callout mid mt-3"><b>Heads-up:</b> ${esc(car.notes)}</div>` : ''}<p class="tiny muted mt-3">Compiled reference data — our team confirms fitment on the car before fitting.</p></div>
      <div>${WF.carSpecHTML(car)}</div>
    </div>
  </section>

  <section class="section car-diagrams section-alt" id="diagrams">
    <div class="container container-wide">
      <div class="sec-head"><div><span class="eyebrow">Diagrams</span><h2 class="h2 split">Drawn to your car</h2></div><p class="lead">Every diagram is drawn from this car’s real numbers. Drag the offset slider to see what a different wheel does.</p></div>
      <div class="car-dg-grid">
        <figure class="g-fig car-dg-tyre" data-reveal><div class="car-dg-head"><b>Tyre &amp; wheel</b>${car.staggered ? `<div class="seg" role="group" aria-label="Axle"><button type="button" aria-pressed="true" data-axle="f">Front</button><button type="button" aria-pressed="false" data-axle="r">Rear</button></div>` : ''}</div><div id="dgTyre">${Dg.tyre(tf, { rimW: car.front.w, raw: car.front.tyre })}</div><figcaption class="small muted" id="dgTyreCap">${esc(car.front.tyre)} on ${car.front.w}J × ${car.front.d}" · load index &amp; speed rating: match or beat the door placard</figcaption></figure>
        <figure class="g-fig" data-reveal data-delay=".1"><div class="car-dg-head"><b>Bolt pattern &amp; bore</b><span class="mono small">${car.pcd} · ${car.thread.replace('x', '×')}</span></div>${Dg.pcd(car.lugs, pcdMM, car.cb, { thread: car.thread, fastener: car.fastener, make: car.make })}<figcaption class="small muted">${car.lugs} × ${esc(car.thread.replace('x', '×'))} ${car.fastener}s on a ${pcdMM} mm circle (adjacent studs ${Math.round(pinfo.adj * 10) / 10} mm apart). OEM seat is usually a ${seat} — aftermarket wheels mostly need 60° cone ${car.fastener}s, so we match the fasteners to the wheel. Aftermarket bores get a ${car.cb} mm hub-centric ring.</figcaption></figure>
        <figure class="g-fig car-dg-off" data-reveal data-delay=".2"><div class="car-dg-head"><b>Offset &amp; backspacing</b><span class="mono small" id="offLbl">${car.front.w}J ET${car.front.et}</span></div><div class="car-off-grid"><div id="dgOff"></div><div>
          <div class="label mb-2">Try a wheel width</div><div class="flex flex-wrap car-off-w" id="offW" role="group" aria-label="Wheel width">${widths.map(x => `<button type="button" class="chip ${x === car.front.w ? 'is-active' : ''}" data-w="${x}" aria-pressed="${x === car.front.w}">${x}J</button>`).join('')}</div>
          <div class="vz-ctl mt-3"><div class="flex between"><span>Try an offset</span><b class="mono" id="offVal" data-scrub data-target="#offR">ET${car.front.et}</b></div><input class="range" type="range" id="offR" min="${car.et[0] - 15}" max="${car.et[1] + 10}" value="${car.front.et}" aria-label="Offset to preview"><div class="car-range-band" aria-hidden="true"><span style="left:${15 / (car.et[1] - car.et[0] + 25) * 100}%;width:${(car.et[1] - car.et[0]) / (car.et[1] - car.et[0] + 25) * 100}%"></span></div></div>
          <div class="g-callout mt-2" id="offOut"></div><p class="g-fig-note" id="offNote"></p></div></div></figure>
      </div>
    </div>
  </section>

  ${car.staggered ? `<section class="section" id="stagger"><div class="container container-wide"><div class="sec-head"><div><span class="eyebrow">Staggered setup</span><h2 class="h2 split">Wider at the back</h2></div><p class="lead">Your ${esc(car.model)} runs wider wheels and tyres on the rear axle. Tyres can’t be rotated front-to-rear, so they’re usually replaced in pairs.</p></div>
    <div class="car-stagger" data-reveal>${axle('Front', car.front, tf)}${axle('Rear', car.rear, tr)}</div></div></section>` : ''}

  <section class="section" id="plus">
    <div class="container container-wide">
      <div class="sec-head"><div><span class="eyebrow">Plus sizes</span><h2 class="h2 split">Going bigger</h2></div><p class="lead">Same overall diameter, bigger wheel, shorter sidewall. Your diameter range is ${car.dia[0]}–${car.dia[1]}".</p></div>
      ${tf && ps.length ? `<figure class="g-fig g-plus-fig" data-reveal>${Dg.plus([{ step: 'OEM', str: car.front.tyre }].concat(ps))}<figcaption class="small muted">Drawn to one scale on a common ground line. Speedo figures: your speedo reads 100 km/h, you are actually doing this. We flag anything beyond ±3%.</figcaption></figure>` : ''}
      <div class="car-plus" data-stagger>
        ${[{ step: 'OEM', str: car.front.tyre, diff: 0 }].concat(ps).filter(p => F.parseTyre(p.str)).map(p => { const t = F.parseTyre(p.str); const ok = t.d <= car.dia[1]; return `<article class="car-plus-card ${ok ? '' : 'is-off'}" data-tilt="6"><span class="car-plus-step">${esc(p.step)}</span>${Dg.tyre(t, { compact: true })}<b class="mono">${esc(p.str)}</b><span class="small">${p.diff ? (p.diff > 0 ? '+' : '') + p.diff + '% diameter' : 'Factory'} · ${ok ? 'within your range' : 'beyond your ' + car.dia[1] + '" limit'}</span>${ok ? `<a class="text-link small" href="tyres.html?size=${encodeURIComponent(p.str)}">${F.tyresForSize(p.str).length} tyres in this size</a>` : ''}</article>`; }).join('')}
      </div>
    </div>
  </section>

  <section class="section section-alt" id="wheels">
    <div class="container container-wide">
      <div class="sec-head"><div><span class="eyebrow">${fits.length} fit</span><h2 class="h2 split">Wheels for your ${esc(car.model)}</h2></div><div class="flex flex-wrap"><a class="btn btn-dark" href="wheels.html" id="allWheels">Shop all ${fits.length}</a><a class="btn btn-ghost" href="visualise.html">Try them on your photo</a></div></div>
      ${fits.length ? `<div class="grid g-4" data-stagger>${real.concat(order).slice(0, 8).map(x => WF.wheelCard(x.w)).join('')}</div>` : `<div class="empty"><h3 class="h4">No catalogue wheel passes the strict check</h3><p>We fit special-order wheels made to the ${esc(car.model)}’s exact PCD and offset. <a class="text-link" href="contact.html">Chat to the team</a>.</p></div>`}
    </div>
  </section>

  <section class="section" id="tyres">
    <div class="container container-wide">
      <div class="sec-head"><div><span class="eyebrow">OEM size · ${esc(car.front.tyre)}</span><h2 class="h2 split">Tyres that fit</h2></div><a class="btn btn-dark" href="tyres.html?size=${encodeURIComponent(car.front.tyre)}${car.staggered ? '&rear=' + encodeURIComponent(car.rear.tyre) : ''}">All ${tyres.length} tyres</a></div>
      <div class="grid g-4" data-stagger>${tyres.slice(0, 4).map(t => WF.tyreCard(t, car.front.tyre)).join('')}</div>
    </div>
  </section>

  ${pkgs.length ? `<section class="section-sm"><div class="container container-wide"><div class="sec-head"><div><span class="eyebrow">Packages</span><h2 class="h3">Pre-matched ${esc(car.make)} sets</h2></div><a class="link-arrow" href="packages.html">All packages ${WF.icon('arrow')}</a></div><div class="car-pkgs" data-stagger>${pkgs.map(p => `<a class="card card-hover car-pkg" href="packages.html#${p.id}"><span class="badge">${esc(p.car)}</span><h3 class="h4 mt-2">${esc(p.title)}</h3><p class="small mb-2">${esc(p.tyreSize)}</p><b class="price">${WF.money(p.price)}</b> <span class="strike small">${WF.money(p.was)}</span><span class="tiny muted"> demo</span></a>`).join('')}</div></div></section>` : ''}

  ${sameMake.length ? `<section class="section section-ink" id="builds"><div class="container container-wide"><div class="sec-head"><div><span class="eyebrow" style="color:#c9ccd1">From our bays</span><h2 class="h2 split">${esc(car.make)} builds we’ve fitted</h2></div><a class="btn btn-light" href="build-wall.html?make=${encodeURIComponent(car.make)}">See the Build Wall</a></div><div class="car-builds scroll-x">${sameMake.slice(0, 8).map(b => `<a class="car-build" href="build-wall.html?build=${b.id}"><img src="${b.sm}" alt="${esc(b.car)} on ${esc(b.wheel)} at Wheel Freakz" loading="lazy"><span><b>${esc(b.car)}</b>${esc(b.wheel)}</span></a>`).join('')}</div></div></section>` : ''}

  ${otherGens.length ? `<section class="section-sm"><div class="container container-wide"><span class="label">Other ${esc(car.model)} generations</span><div class="flex flex-wrap mt-2">${otherGens.map(x => `<a class="chip" href="${link({ make: car.make, model: car.model, year: x.years[1], gen: x.code, variantIdx: 0 })}">${esc(x.code)} <span class="count">${x.years[0]}–${x.years[1]}</span></a>`).join('')}</div></div></section>` : ''}
  `;

  function stat(k, v) { return `<div class="car-stat"><span class="k">${k}</span><span class="v mono">${v}</span></div>`; }
  function axle(name, a, t) { return `<div class="car-axle"><span class="wall">${name}</span>${Dg.tyre(t, { rimW: a.w })}<div class="spec-grid"><div class="spec"><div class="k">Tyre</div><div class="v">${esc(a.tyre)}</div></div><div class="spec"><div class="k">Wheel</div><div class="v">${a.w}J × ${a.d}" ET${a.et}</div></div></div></div>`; }
  function ringText(t) { const id = 'rp' + Math.random().toString(36).slice(2, 6); return `<svg viewBox="0 0 300 300"><defs><path id="${id}" d="M150 150 m-132 0 a132 132 0 1 1 264 0 a132 132 0 1 1 -264 0"/></defs><text><textPath href="#${id}">${esc(t.toUpperCase().repeat(2))}</textPath></text></svg>`; }

  /* interactions */
  document.getElementById('setMine').addEventListener('click', e => { WF.garage.set(car); e.currentTarget.innerHTML = WF.icon('check') + ' In your Garage'; WF.toast(`${car.label} is now your car — fit badges updated`, { icon: 'car' }); });
  document.getElementById('yearSel').addEventListener('change', e => { const y = +e.target.value; const g2 = F.gensFor(car.make, car.model, y)[0]; location.href = link({ make: car.make, model: car.model, year: y, gen: g2 ? g2.code : car.gen, variantIdx: 0 }); });
  document.querySelectorAll('[data-axle]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-axle]').forEach(x => x.setAttribute('aria-pressed', x === b));
    const r = b.dataset.axle === 'r', a = r ? car.rear : car.front;
    document.getElementById('dgTyre').innerHTML = Dg.tyre(F.parseTyre(a.tyre), { rimW: a.w, raw: a.tyre });
    document.getElementById('dgTyreCap').textContent = `${a.tyre} on ${a.w}J × ${a.d}" · load index & speed rating: match or beat the door placard`;
  }));
  const offR = document.getElementById('offR');
  let offWidth = car.front.w;
  const mm = n => (Math.round(n * 10) / 10).toString(), inch = n => (Math.round(n / 25.4 * 100) / 100).toString();
  function drawOff() {
    const et = +offR.value, w = offWidth; document.getElementById('offVal').textContent = 'ET' + et; document.getElementById('offLbl').textContent = `${w}J ET${et}`;
    const r = Dg.offset(et, w, { ref: { et: car.front.et, w: car.front.w }, tyre: car.front.tyre, pcd: pcdMM, cb: car.cb, thread: car.thread, fastener: car.fastener });
    document.getElementById('dgOff').innerHTML = r.svg;
    const o = document.getElementById('offOut');
    const inR = et >= car.et[0] && et <= car.et[1], wOk = w >= car.w[0] && w <= car.w[1];
    const lips = r.ref && (r.poke || r.inner) ? ` Outer lip ${r.poke > 0 ? 'pokes out' : r.poke < 0 ? 'tucks in' : 'unchanged'} ${r.poke ? Math.abs(r.poke) + ' mm' : ''}, inner lip ${r.inner > 0 ? Math.abs(r.inner) + ' mm closer to the strut' : r.inner < 0 ? Math.abs(r.inner) + ' mm further from the strut' : 'unchanged'} vs factory.` : '';
    o.className = 'g-callout ' + (inR && wOk ? 'good' : (et < car.et[0] || r.poke > 15) ? 'bad' : 'mid');
    o.innerHTML = (inR ? `<b>${w}J ET${et} is inside the ET${car.et[0]}–${car.et[1]} range${wOk ? '' : `, but ${w}J is outside the ${car.w[0]}–${car.w[1]}J width range`}.</b>`
      : et < car.et[0] ? `<b>ET${et} is ${car.et[0] - et} mm below the ET${car.et[0]}–${car.et[1]} range.</b> Expect arch contact — needs an in-person check.` : `<b>ET${et} is ${et - car.et[1]} mm above the range.</b> Could foul the strut — a hub-centric spacer can bring it out.`) + lips;
    document.getElementById('offNote').innerHTML = `<b>Backspacing ${mm(r.bs)} mm (${inch(r.bs)}″)</b> · frontspacing ${mm(r.fs)} mm (${inch(r.fs)}″) · overall ${mm(r.ow)} mm. Convention: BS = J/2 + ET + 12.7 mm, measured from the mounting face to the inner lip, with ½″ of flange each side. Factory ${car.front.w}J ET${car.front.et}: BS ${mm(r.ref.bs)} mm, FS ${mm(r.ref.fs)} mm.`;
  }
  offR.addEventListener('input', drawOff);
  document.getElementById('offW').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; offWidth = +b.dataset.w; document.querySelectorAll('#offW [data-w]').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); }); drawOff(); });
  drawOff();
  window.WFX && WFX.tilt();

  /* JSON-LD */
  const ld = { '@context': 'https://schema.org', '@type': 'Car', name: `${car.make} ${car.model} ${car.gen}`, brand: { '@type': 'Brand', name: car.make }, model: car.model, vehicleModelDate: String(car.years[0]), bodyType: car.body, additionalProperty: [{ '@type': 'PropertyValue', name: 'PCD', value: car.pcd }, { '@type': 'PropertyValue', name: 'Centre bore', value: car.cb, unitCode: 'MMT' }, { '@type': 'PropertyValue', name: 'OEM tyre', value: car.front.tyre }] };
  const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.appendChild(s);
})();
