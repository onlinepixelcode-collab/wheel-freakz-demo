/* Tyre product page */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, FX = window.ShopFX;
  const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money, reduce = WF.reduce;
  const q = new URLSearchParams(location.search);
  const t = D.tyres.find(x => x.id === q.get('id')) || D.tyres[0];
  const car = () => WF.garage.get();
  const img = `assets/img/renders/tyre-${t.id}.png`, fb = 'assets/img/renders/tyre-generic.png';
  document.title = `${t.brand} ${t.name} — tyres fitted in Randburg | Wheel Freakz`;
  document.querySelector('meta[name=description]').content = `${t.brand} ${t.name} ${t.type} tyre: ratings, sizes ${t.rims[0]}–${t.rims[1]}", load and speed ratings and fitted pricing at Wheel Freakz, Randburg.`;

  /* common sizes in range (from real OEM fitments in the vehicle database) */
  const freq = new Map();
  (window.WF_VEHICLES || []).forEach(mk => mk.models.forEach(md => md.gens.forEach(g => g.oem.forEach(o => [o.f, o.r].forEach(a => { if (!a) return; const p = F.parseTyre(a[0]); if (p) freq.set(p.str, (freq.get(p.str) || 0) + 1); })))));
  const P = s => F.parseTyre(s);
  const bySize = (a, b) => { const A = P(a), B = P(b); return A.d - B.d || A.w - B.w || A.p - B.p; };
  const allSizes = [...freq.keys()].filter(s => F.tyreAvail(t, s));
  const sizes = [...freq.entries()].filter(([s]) => F.tyreAvail(t, s)).sort((a, b) => b[1] - a[1]).slice(0, 36).map(x => x[0]).sort(bySize);
  const c = car();
  let size = P(q.get('size') || (c && F.tyreAvail(t, c.front.tyre) ? c.front.tyre : sizes[Math.floor(sizes.length / 2)] || `${t.widths[0]}/${t.profiles[1]} R${t.rims[0]}`)).str;
  if (!sizes.includes(size)) sizes.unshift(size);
  if (!allSizes.includes(size)) allSizes.push(size);
  let rear = c && c.staggered && F.tyreAvail(t, c.rear.tyre) && size === P(c.front.tyre).str ? P(c.rear.tyre).str : '';
  let qty = 4;
  /* construction: run-flat-only tyres, tyres offered both ways, standard-only */
  const rftOnly = t.type === 'run-flat', rftChoice = !!t.rft && !rftOnly;
  const carRft = () => { const k = car(); return !!(k && /run-?flat/i.test(k.notes || '')); };
  let cons = rftOnly ? 'rft' : rftChoice && (q.get('rft') === '1' || (q.get('rft') !== 'std' && carRft())) ? 'rft' : 'std';
  const label = `${t.brand} ${t.name}`;
  const svc = D.services.find(s => s.id === 'tyre-fitment') || { steps: [], fromLabel: '' };
  const brandSlug = (D.brands.find(b => b.name === t.brand) || {}).slug;
  const mqMobile = window.matchMedia('(max-width: 920px)');

  /* recently viewed (shared with wheel pages) */
  const prevRecent = WF.store.get('recentViewed', []).filter(r => !(r.type === 'tyre' && r.id === t.id));
  WF.store.set('recentViewed', [{ type: 'tyre', id: t.id, size }].concat(prevRecent).slice(0, 12));

  $('#crumbs').insertAdjacentHTML('beforeend', `${brandSlug ? `<li><a href="brand.html?b=${brandSlug}">${esc(t.brand)}</a></li>` : ''}<li><span aria-current="page">${esc(t.name)}</span></li>`);
  $('#t-studio').innerHTML = WF.studio(img, `${label} tyre`, fb, 'is-tyre');
  $('#t-tread').innerHTML = `<img src="${img}" alt="Close-up of the ${esc(t.name)} sidewall and tread" onerror="this.src='${fb}';this.onerror=null">`;
  $('#pd-badges').innerHTML = `<span class="badge">${esc(t.type.replace('-', ' '))}</span>${t.tier === 'premium' ? '<span class="badge badge-ink">Premium</span>' : `<span class="badge">${esc(t.tier)}</span>`}${rftOnly ? '<span class="badge badge-rft">Run-flat</span>' : t.rft ? '<span class="badge badge-rft">Run-flat available</span>' : ''}`;
  $('#pd-views').innerHTML = [['studio', icon('tyre') || icon('wheel'), 'Studio'], ['tread', icon('search'), 'Sidewall']].map(([m, ic, l]) => `<button type="button" data-mode="${m}" aria-pressed="${m === 'studio'}">${ic}<span>${l}</span></button>`).join('');
  $('#pd-views').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b) return; $('#pd-stage').dataset.mode = b.dataset.mode; document.querySelectorAll('#pd-views [data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#pd-hint').textContent = b.dataset.mode === 'tread' ? 'Move to explore the sidewall' : 'Drag to spin'; });
  const RN = ['Mileage', 'Dry grip', 'Wet grip', 'Low noise', 'Comfort'];
  $('#t-bars').innerHTML = RN.map((k, i) => `<div class="rbar" role="img" aria-label="${k}: ${t.r[i]} out of 10"><span aria-hidden="true">${k}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${t.r[i] * 10}%"></span></span><span class="val" aria-hidden="true">${t.r[i]}</span></div>`).join('') + '<p class="demo-note mb-0">Freakz ratings out of 10 · demo data</p>';
  $('#t-desc').textContent = t.desc;
  const tsvc = [
    ['pin', 'Fitted in Randburg', svc.fromLabel || D.business.addressShort],
    ['check', svc.steps[2] || 'Computer balance', 'New valves with every fitment'],
    ['bolt', svc.steps[3] || 'Torque to spec', svc.steps[0] || 'Sizes & ratings checked'],
    ['shield', 'Warranty', t.warranty],
  ];
  $('#pd-trust').innerHTML = tsvc.map(([ic, b, s]) => `<div><span class="ti" aria-hidden="true">${icon(ic)}</span><div><b>${esc(b)}</b><span>${esc(s)}</span></div></div>`).join('');
  // drag to spin studio tyre
  const sImg = $('#t-studio img'); if (sImg) { sImg.style.transform = 'translateX(-50%) rotate(var(--spin,0deg))'; sImg.classList.add('pd-enter'); FX.spin($('#t-studio')); }
  // sidewall view follows the pointer
  const tz = $('#t-tread');
  tz.addEventListener('pointermove', e => { const r = tz.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; const im = tz.querySelector('img'); im.style.left = (-160 * x) + '%'; im.style.top = (-80 * y) + '%'; });

  /* ---------- buy box ---------- */
  const uniq = a => [...new Set(a)];
  const rims = () => uniq(allSizes.map(s => P(s).d)).sort((a, b) => a - b);
  const widthsFor = d => uniq(allSizes.filter(s => P(s).d === d).map(s => P(s).w)).sort((a, b) => a - b);
  const profilesFor = (d, w) => uniq(allSizes.filter(s => { const x = P(s); return x.d === d && x.w === w; }).map(s => P(s).p)).sort((a, b) => a - b);
  const popular = list => list.slice().sort((a, b) => (freq.get(b) || 0) - (freq.get(a) || 0))[0];
  const QTY = [[4, 'Set of 4'], [2, 'Pair'], [1, 'Single']];
  const isRft = () => cons === 'rft';
  function fitPanel() {
    const k = car();
    if (!k) return `<div class="pd-fit is-none"><span class="fi">${icon('car')}</span><div><b>Is this your size?</b><p><button type="button" class="text-link" data-open-garage>Add your car</button> and we match its factory tyre size.</p></div></div>`;
    const of = P(k.front.tyre), orr = k.staggered ? P(k.rear.tyre) : null;
    const rftNote = carRft() && !isRft() ? ' Your car came with run-flats — with standard tyres keep a repair kit or space-saver.' : '';
    const sizeOk = size === of.str && (!orr || !rear || rear === orr.str);
    if (sizeOk) return `<div class="pd-fit ${rftNote ? 'is-warn' : 'is-ok'}"><span class="fi">${icon(rftNote ? 'alert' : 'check')}</span><div><b>Factory size for your ${esc(k.short)}</b><p>${esc(of.str)}${orr && orr.str !== of.str ? ` front · ${esc(orr.str)} rear` : ''} matches your car.${esc(rftNote)}</p></div></div>`;
    if (F.tyreAvail(t, of)) return `<div class="pd-fit is-warn"><span class="fi">${icon('alert')}</span><div><b>Not your factory size</b><p>Your ${esc(k.short)} runs ${esc(of.str)}${orr && orr.str !== of.str ? ` / ${esc(orr.str)}` : ''}. <button type="button" class="text-link" data-oem>Switch to it</button></p></div></div>`;
    return `<div class="pd-fit is-no"><span class="fi">${icon('x')}</span><div><b>Not made in your ${esc(k.short)}’s size</b><p>It runs ${esc(of.str)}. <a class="text-link" href="tyres.html?size=${encodeURIComponent(of.str)}">See tyres in ${esc(of.str)}</a></p></div></div>`;
  }
  function totals() {
    const price = F.tyrePrice(t, size), rp = rear ? F.tyrePrice(t, rear) : 0;
    return { price, rp, tot: rear ? price * 2 + rp * 2 : price * qty };
  }
  function waHref() { const k = car(); return `${D.business.whatsapp}?text=${encodeURIComponent(`Hi Wheel Freakz, please quote ${rear ? '2 + 2' : qty} x ${label} ${size}${rear ? ` / ${rear}` : ''}${isRft() ? ' run-flat' : ''}${k ? ` for my ${k.label}` : ''}, fitted.`)}`; }
  function renderBuy() {
    const box = $('#buy');
    const a = document.activeElement, fsel = a && box.contains(a) ? (a.id ? '#' + a.id : ['data-qty', 'data-cons'].filter(k => a.hasAttribute(k)).map(k => `[${k}="${a.getAttribute(k)}"]`)[0]) : null;
    const ps = P(size), li = F.typicalLiSr(ps, t), stock = F.tyreStock(t, size);
    const key = `tyre:${t.id}:${size}`;
    const ws = widthsFor(ps.d), prs = profilesFor(ps.d, ps.w);
    box.innerHTML = `
      <div class="pd-kicker">${brandSlug ? `<a class="pd-brand" href="brand.html?b=${brandSlug}">${esc(t.brand)}</a>` : `<span class="pd-brand">${esc(t.brand)}</span>`}<span class="badge ${stock.k === 'today' ? 'badge-fit' : stock.k === 'low' ? 'badge-warn' : ''}">${esc(stock.t)}</span></div>
      <h1 class="pd-title">${esc(t.name)}</h1>
      <p class="pd-sub">${esc(t.type.replace('-', ' ').replace(/^./, m => m.toUpperCase()))} · ${esc(t.tier)} tier${t.xl ? ' · XL in most sizes' : ''}${t.lt ? ' · LT construction' : ''}</p>
      <div class="pd-price"><div><span class="price" id="b-total" data-v="0" aria-live="polite"></span><span class="pd-price-per" id="b-per"></span></div>
        ${rear ? '<span class="pd-price-per">2 front + 2 rear</span>' : `<div class="seg" role="group" aria-label="Quantity">${QTY.map(([n, l]) => `<button type="button" aria-pressed="${qty === n}" data-qty="${n}">${l}</button>`).join('')}</div>`}
        <span class="pd-price-from">Fitted &amp; balanced · demo price, confirmed on quote</span></div>
      ${fitPanel()}
      <div class="pd-opts">
        <div class="pd-opt"><span class="label" id="lbl-size">${rear ? 'Front' : 'Size'}</span>
          <div class="pd-selects pd-selects-3" role="group" aria-labelledby="lbl-size">
            <select class="select" id="b-w" aria-label="Width (mm)">${ws.map(x => `<option value="${x}" ${x === ps.w ? 'selected' : ''}>${x}</option>`).join('')}</select>
            <select class="select" id="b-p" aria-label="Profile (%)">${prs.map(x => `<option value="${x}" ${x === ps.p ? 'selected' : ''}>/${x}</option>`).join('')}</select>
            <select class="select" id="b-d" aria-label="Rim (inch)">${rims().map(x => `<option value="${x}" ${x === ps.d ? 'selected' : ''}>R${x}</option>`).join('')}</select>
          </div></div>
        ${rear ? `<div class="pd-opt"><span class="label"><label for="b-rear">Rear</label></span><select class="select" id="b-rear">${allSizes.filter(s => P(s).d >= ps.d && P(s).d <= ps.d + 1).concat(allSizes.includes(rear) ? [] : [rear]).sort(bySize).map(s => `<option ${s === rear ? 'selected' : ''}>${s}</option>`).join('')}</select></div>` : ''}
        <div class="pd-opt"><span class="label">Rating</span><p class="pd-meta" style="margin:0"><b>${li.li}${li.sr}${li.lt ? ' LT' : ''}</b> · ${F.LOAD[li.li] || '—'} kg · ${F.SPEED[li.sr]} km/h <span style="color:var(--text-3)">(typical)</span></p></div>
        <div class="pd-opt"><span class="label" id="lbl-cons">Build</span>
          ${rftChoice ? `<div class="pd-chips" role="radiogroup" aria-labelledby="lbl-cons">${[['std', 'Standard'], ['rft', 'Run-flat']].map(([k, l]) => `<button type="button" class="pd-chip" role="radio" data-cons="${k}" aria-checked="${cons === k}" aria-pressed="${cons === k}">${l}</button>`).join('')}<button type="button" class="pd-chip" data-rft-help aria-label="Run-flat or standard — which do I need?">?</button></div>`
            : `<p class="pd-meta" style="margin:0">${rftOnly ? '<b>Run-flat</b> (RFT) only' : '<b>Standard</b> · no run-flat version'} <button type="button" class="text-link" data-rft-help>Which do I need?</button></p>`}</div>
      </div>
      <button type="button" class="btn btn-primary btn-block pd-cta" id="b-add">${icon('quote')} Add to quote</button>
      <div class="pd-acts">
        <a class="pd-act" href="book.html?tyre=${t.id}&size=${encodeURIComponent(size)}" aria-label="Book fitment">${icon('calendar')}<span>Book</span></a>
        <button type="button" class="pd-act" data-ask aria-label="Ask Freakz about this tyre">${icon('sparkle')}<span>Ask Freakz</span></button>
        <a class="pd-act is-wa" href="${waHref()}" target="_blank" rel="noopener" aria-label="WhatsApp us about this tyre (opens WhatsApp)">${icon('whatsapp')}<span>WhatsApp</span></a>
      </div>
      <div class="pd-more"><details data-k="more"><summary>Staggered &amp; compare <small>${rear ? 'Staggered set' : 'Optional'}</small></summary><div class="pd-more-body">
        <label class="toggle"><span>Different rear size (staggered)</span><input type="checkbox" id="b-stag" ${rear ? 'checked' : ''}></label>
        <button type="button" class="btn btn-ghost btn-sm mt-2 ${WF.compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, size }))}'>${icon('compare')} Compare this tyre</button>
      </div></details></div>`;
    if (fsel) box.querySelector(fsel)?.focus({ preventScroll: true });
    updateTotal();
    $('#pd-tools').innerHTML = `<button class="icon-btn ${WF.compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, size }))}' aria-label="Compare ${esc(label)}" title="Compare">${icon('compare')}</button>`;
    renderSpecs();
  }
  function updateTotal() {
    const { price, rp, tot } = totals();
    FX.tween($('#b-total'), tot, money);
    const per = rear ? `${money(price)} + ${money(rp)} each` : `${qty} × ${money(price)} · ${size}`;
    $('#b-per').textContent = per + (isRft() && rftChoice ? ' · RFT price on quote' : '');
    $('#pd-mbar').innerHTML = `<div class="pd-mbar-info"><span>${esc(t.name)} · ${esc(per)}</span><b>${money(tot)}</b></div><button type="button" class="btn btn-primary btn-sm" data-mbar-add>${icon('quote')} Add to quote</button>`;
  }
  function setSize(s) { size = s; if (rear && (P(rear).d < P(size).d || P(rear).d > P(size).d + 1)) rear = ''; renderBuy(); }
  function addToQuote() {
    const price = F.tyrePrice(t, size), r = isRft() && rftChoice;
    const meta = `${r ? 'Run-flat · run-flat price confirmed on quote · ' : rftOnly ? 'Run-flat · ' : ''}Fitted & balanced`, kx = r ? ':rft' : '', nx = r ? ' RFT' : '';
    if (rear) {
      WF.quote.add({ key: `tyre:${t.id}:${size}${kx}`, type: 'tyre', id: t.id, name: `${label} ${size}${nx} (front)`, price, qty: 2, img, meta });
      WF.quote.add({ key: `tyre:${t.id}:${rear}${kx}`, type: 'tyre', id: t.id, name: `${label} ${rear}${nx} (rear)`, price: F.tyrePrice(t, rear), qty: 2, img, meta });
    } else WF.quote.add({ key: `tyre:${t.id}:${size}${kx}`, type: 'tyre', id: t.id, name: `${label} ${size}${nx}`, price, qty, img, meta });
    WF.toast(`${esc(t.name)} added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
  }
  $('#buy').addEventListener('change', e => {
    const ps = P(size);
    if (e.target.id === 'b-d') { const d = +e.target.value; setSize(popular(allSizes.filter(s => P(s).d === d))); }
    if (e.target.id === 'b-w') { const w = +e.target.value, ok = allSizes.filter(s => { const x = P(s); return x.d === ps.d && x.w === w; }); setSize(ok.find(s => P(s).p === ps.p) || popular(ok)); }
    if (e.target.id === 'b-p') setSize(`${ps.w}/${e.target.value} R${ps.d}`);
    if (e.target.id === 'b-rear') { rear = e.target.value; renderBuy(); }
    if (e.target.id === 'b-stag') { if (e.target.checked) { const cand = allSizes.filter(s => { const x = P(s); return x.d === ps.d && x.w > ps.w; }).sort(bySize); rear = cand[0] || size; } else rear = ''; renderBuy(); $('#buy details[data-k=more]').open = true; }
  });
  $('#buy').addEventListener('click', e => {
    const qb = e.target.closest('[data-qty]'); if (qb) { qty = +qb.dataset.qty; document.querySelectorAll('#buy [data-qty]').forEach(b => b.setAttribute('aria-pressed', b === qb)); updateTotal(); return; }
    const cb = e.target.closest('[data-cons]'); if (cb) { cons = cb.dataset.cons; renderBuy(); return; }
    if (e.target.closest('[data-oem]')) { const k = car(); size = P(k.front.tyre).str; rear = k.staggered && F.tyreAvail(t, k.rear.tyre) && k.rear.tyre !== k.front.tyre ? P(k.rear.tyre).str : ''; renderBuy(); return; }
    if (e.target.closest('[data-rft-help]')) { WF.modal(`<h3 class="h4">Run-flat or standard?</h3><p><strong>Run-flat (RFT/RSC/ZP)</strong> tyres have stiff reinforced sidewalls so you can keep driving about 80 km at up to 80 km/h after a puncture. Many BMWs, MINIs and some Mercedes, Lexus and Audi models come with run-flats and <em>no spare wheel</em>.</p><p><strong>Standard</strong> tyres ride softer and quieter and cost less, but if your car has no spare you’ll want a tyre repair kit or space-saver in the boot.</p><p>Run-flats need a car with tyre-pressure monitoring (TPMS). Don’t mix run-flat and standard tyres on the same axle.</p>`); return; }
    if (e.target.closest('[data-ask]')) { const k = car(); const msg = `Is the ${label} in ${size} right for ${k ? 'my ' + k.label : 'my car'}?`; if (window.WFAI) window.WFAI.open(msg); else location.href = 'contact.html'; return; }
    if (e.target.closest('#b-add')) addToQuote();
  });
  $('#pd-mbar').addEventListener('click', e => { if (e.target.closest('[data-mbar-add]')) addToQuote(); });
  if ('IntersectionObserver' in window) {
    const mb = $('#pd-mbar');
    new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0; mb.classList.toggle('is-on', on); mb.setAttribute('aria-hidden', String(!on)); }, { rootMargin: '-90px 0px 0px 0px' }).observe($('#buy'));
    document.body.classList.toggle('pd-buy-in-view', $('#buy').getBoundingClientRect().top < innerHeight);
    new IntersectionObserver(([en]) => document.body.classList.toggle('pd-buy-in-view', en.isIntersecting)).observe($('#buy'));
  }
  document.addEventListener('wf:car', () => { const k = car(); if (k && F.tyreAvail(t, k.front.tyre)) { size = P(k.front.tyre).str; if (!allSizes.includes(size)) allSizes.push(size); } renderBuy(); });

  /* ---------- specs + sizes ---------- */
  function renderSpecs() {
    const d = F.decode(size); const li = F.typicalLiSr(P(size), t);
    $('#spec-size').textContent = size;
    $('#spec-tbl').innerHTML = [
      ['Width', `${d.w} mm`], ['Profile', `${d.p}% · ${d.sidewall} mm wall`], ['Rim', `${d.d}"`], ['Overall diameter', `${d.diameter} mm`],
      ['Load index', `${li.li} · ${F.LOAD[li.li] || '—'} kg`], ['Speed rating', `${li.sr} · ${F.SPEED[li.sr]} km/h`],
      ['Type', t.type.replace('-', ' ')], ['Run-flat', rftOnly ? 'Run-flat only' : t.rft ? 'Standard or run-flat' : 'Standard only'],
      ['Reinforced (XL)', t.xl ? 'Most sizes' : 'Standard load'], ['Made in', `${t.rims[0]}–${t.rims[1]}" rims`],
    ].concat(t.lt ? [['Construction', 'LT (light truck)']] : []).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    $('#size-tbl tbody').innerHTML = sizes.map(s => { const p = P(s), l = F.typicalLiSr(p, t); return `<tr class="size-row ${s === size ? 'is-sel' : ''}"${s === size ? ' aria-current="true"' : ''}><td class="mono">${s}</td><td class="mono">${l.li}${l.sr}</td><td class="mono">${money(F.tyrePrice(t, s))}</td><td><button type="button" class="btn btn-ghost btn-sm" data-pick="${s}" aria-label="Select ${s}">${s === size ? 'Selected' : 'Select'}</button></td></tr>`; }).join('');
  }
  $('#size-tbl').addEventListener('click', e => {
    const b = e.target.closest('[data-pick]'); if (!b) return; rear = ''; setSize(b.dataset.pick);
    const el = $('#buy'); if (mqMobile.matches) { WF.lenis ? WF.lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } else { WF.lenis ? WF.lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  });

  /* ---------- driving-style mixer ---------- */
  const MIX = [['City & traffic', [3, 1, 2, 4, 4]], ['Long highway trips', [5, 2, 3, 4, 3]], ['Spirited / mountain passes', [1, 5, 3, 1, 1]], ['Rain & wet roads', [2, 2, 5, 1, 1]], ['Gravel & dirt', [4, 1, 2, 0, 2]]];
  const mv = [60, 50, 30, 40, t.type.includes('terrain') ? 60 : 5];
  $('#mixer').innerHTML = `<div>${MIX.map(([l], i) => `<div class="field mb-2"><label for="mx${i}">${l} <span class="mono" id="mxv${i}">${mv[i]}%</span></label><input class="range" type="range" id="mx${i}" data-mx="${i}" min="0" max="100" value="${mv[i]}"></div>`).join('')}</div>
    <div class="grid g-2" style="align-items:center"><div class="match-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--bg-3)" stroke-width="12"/><circle id="mx-arc" cx="60" cy="60" r="52" fill="none" stroke="var(--red)" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="326.7" style="transition:stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)"/></svg><div class="num"><div><b id="mx-score">0</b><span class="wall">% match</span></div></div></div>
    <svg class="radar" viewBox="-36 -6 292 232" id="radar" role="img" aria-label="Rating radar chart"></svg></div>`;
  function score() {
    const w = [0, 0, 0, 0, 0]; let tw = 0;
    MIX.forEach(([, ws], i) => ws.forEach((x, k) => { w[k] += x * mv[i]; tw += x * mv[i]; }));
    if (t.type.includes('terrain')) w[0] += mv[4] * 2;
    const s = tw ? w.reduce((a, x, k) => a + x * t.r[k], 0) / (tw * 10) : 0;
    const gravelPenalty = !t.type.includes('terrain') ? mv[4] * 0.25 : 0;
    const v = Math.max(5, Math.min(99, Math.round(s * 100 - gravelPenalty)));
    $('#mx-score').textContent = v; $('#mx-arc').style.strokeDashoffset = 326.7 * (1 - v / 100);
  }
  function radar() {
    const cx = 110, cy = 110, R = 80; const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
    const grid = [0.25, 0.5, 0.75, 1].map(k => `<polygon points="${[0, 1, 2, 3, 4].map(i => pt(i, k).join(',')).join(' ')}" fill="none" stroke="var(--line-2)"/>`).join('');
    const poly = [0, 1, 2, 3, 4].map(i => pt(i, t.r[i] / 10).join(',')).join(' ');
    const lbl = RN.map((n, i) => { const [x, y] = pt(i, 1.22); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" style="font:700 10px Manrope;fill:var(--text)">${n}</text>`; }).join('');
    $('#radar').innerHTML = `${grid}<polygon points="${poly}" fill="color-mix(in srgb, var(--red) 22%, transparent)" stroke="var(--red)" stroke-width="2"/>${lbl}`;
  }
  $('#mixer').addEventListener('input', e => { const i = e.target.dataset.mx; if (i == null) return; mv[i] = +e.target.value; $('#mxv' + i).textContent = mv[i] + '%'; score(); });
  radar(); score();

  /* ---------- similar + recently viewed rails ---------- */
  const sim = WF.carOnly(D.tyres, 'tyre').filter(x => x.id !== t.id && F.tyreAvail(x, size)).sort((a, b) => (b.type === t.type) - (a.type === t.type) || (b.tier === t.tier) - (a.tier === t.tier)).slice(0, 8);
  $('#similar').innerHTML = (sim.length ? sim.map(x => WF.tyreCard(x, size)) : WF.carOnly(D.tyres, 'tyre').filter(x => x.id !== t.id).slice(0, 8).map(x => WF.tyreCard(x))).join('');
  const recent = prevRecent.map(r => {
    if (r.type === 'wheel') { const x = D.allWheels.find(y => y.id === r.id); return x ? WF.wheelCard(x) : ''; }
    if (r.type === 'tyre') { const x = D.tyres.find(y => y.id === r.id); return x ? WF.tyreCard(x, r.size) : ''; }
    return '';
  }).filter(Boolean).slice(0, 8);
  $('#recent-sec').hidden = !recent.length; $('#recent').innerHTML = recent.join('');
  document.querySelectorAll('[data-rail-nav]').forEach(n => {
    const rail = document.getElementById(n.dataset.railNav); if (!rail) return;
    const nm = esc(rail.getAttribute('aria-label') || '');
    n.innerHTML = `<button type="button" class="icon-btn" data-dir="-1" aria-label="Scroll ${nm} left">${icon('arrowL')}</button><button type="button" class="icon-btn" data-dir="1" aria-label="Scroll ${nm} right">${icon('arrow')}</button>`;
    n.addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (b) rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }); });
  });

  renderBuy();
  window.addEventListener('DOMContentLoaded', () => { if (window.gsap && !reduce) gsap.from('#buy > *', { y: 24, opacity: 0, stagger: .05, duration: .9, ease: 'expo.out', clearProps: 'transform,opacity' }); });
})();
