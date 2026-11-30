/* Fitment Guide — interactive chapters */
(function () {
  const WF = window.WF, F = window.WFFit, Dg = window.WFD;
  const $ = s => document.querySelector(s), esc = WF.esc;
  const q = new URLSearchParams(location.search);

  /* ---------- 01 decoder ---------- */
  let size = q.get('size') || '255/35 R19 96Y';
  const hero = $('#heroSize'); hero.value = size;
  function decode(str) {
    const d = F.decode(str);
    const out = $('#heroOut');
    if (!d) { out.innerHTML = `<span class="text-red-ink">Format like 225/45 R17 94W</span>`; return; }
    out.innerHTML = `<span><b>${d.w}</b> mm wide</span><span><b>${d.sidewall}</b> mm sidewall</span><span><b>${d.diameter}</b> mm tall</span>${d.loadKg ? `<span><b>${d.loadKg}</b> kg max</span>` : ''}${d.speedKmh ? `<span><b>${d.speedKmh}</b> km/h</span>` : ''}`;
    // sidewall row
    $('#swRow').innerHTML = d.parts.map((p, i) => `<button type="button" class="g-part" data-i="${i}" aria-describedby="swTip"><b>${esc(p.k)}</b><small>${esc(p.label)}</small></button>${i === 0 ? '<span class="g-sep">/</span>' : ''}`).join('');
    const tip = $('#swTip');
    $('#swRow').querySelectorAll('.g-part').forEach(b => { const p = d.parts[+b.dataset.i]; const say = () => { tip.innerHTML = `<b>${esc(p.label)}:</b> ${esc(p.text)}`; $('#swRow').querySelectorAll('.g-part').forEach(x => x.classList.toggle('on', x === b)); }; b.addEventListener('mouseenter', say); b.addEventListener('focus', say); b.addEventListener('click', say); });
    $('#decSvg').outerHTML = Dg.tyre(d).replace('<svg ', '<svg id="decSvg" ');
    const rev = Math.round(1e6 / (Math.PI * d.diameter));
    $('#decSpecs').innerHTML = [
      ['Overall diameter', `${d.diameter} mm`], ['Sidewall height', `${d.sidewall} mm`], ['Section width', `${d.w} mm`], ['Rim', `${d.d}"`],
      ['Revs per km', `${rev}`], ['Load', d.loadKg ? `${d.li} · ${d.loadKg} kg` : '—'], ['Speed', d.speedKmh ? `${d.sr} · ${d.speedKmh} km/h` : '—'],
      ['Tyres in stock', `<a class="text-link" href="tyres.html?size=${encodeURIComponent(d.str)}">${F.tyresForSize(d.str).length} options</a>`],
    ].map(([k, v]) => `<div class="spec"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
    $('#plusBase').value = d.str; plus();
  }
  hero.addEventListener('input', () => decode(hero.value));
  decode(size);

  /* ---------- 02 PCD ---------- */
  const PCDS = { 4: [98, 100, 108, 114.3], 5: [100, 108, 110, 112, 114.3, 120, 130, 165.1], 6: [114.3, 139.7] };
  const PCD_CARS = { '4x100': 'VW Citi, Golf 1–3, BMW E30, Toyota Yaris (older)', '4x108': 'Ford Fiesta, Peugeot, older Fords', '4x114.3': 'Older Nissan & Toyota', '4x98': 'Fiat, Alfa (older)', '5x100': 'VW Polo, Toyota 86, Subaru', '5x108': 'Ford, Volvo, Jaguar', '5x110': 'Opel, Alfa Romeo', '5x112': 'VW Golf 5+, Audi, Mercedes, BMW G-series, GR Supra', '5x114.3': 'Toyota, Honda, Nissan, Hyundai, Kia', '5x120': 'BMW E/F-series, Land Rover Defender, Civic Type R', '5x130': 'Porsche, Mercedes G-Class', '5x165.1': 'Classic Land Rover Defender', '6x114.3': 'Nissan Navara (some), Mitsubishi', '6x139.7': 'Toyota Hilux & Fortuner, Ford Ranger, Isuzu, Nissan Navara' };
  let pn = 5, pd = 112;
  function drawPCD() {
    if (!PCDS[pn].includes(pd)) pd = PCDS[pn][Math.min(1, PCDS[pn].length - 1)];
    $('#pcdD').innerHTML = PCDS[pn].map(d => `<button type="button" class="chip ${d === pd ? 'is-active' : ''}" data-d="${d}">${d}</button>`).join('');
    $('#pcdSvg').outerHTML = Dg.pcd(pn, pd, null).replace('<svg ', '<svg id="pcdSvg" ');
    const key = `${pn}x${pd}`;
    $('#pcdOut').innerHTML = `<b class="mono">${key}</b> — ${esc(PCD_CARS[key] || 'Less common pattern — ask us')}.<br><a class="text-link" href="wheels.html?pcd=${key}">Wheels in ${key}</a>`;
  }
  $('#pcdN').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; pn = +b.dataset.n; $('#pcdN').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawPCD(); });
  $('#pcdD').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (!b) return; pd = +b.dataset.d; drawPCD(); });
  drawPCD();

  /* ---------- 03 offset ---------- */
  const ref = { et: 35, w: 8 };
  function drawOff() {
    const et = +$('#et').value, w = +$('#ow').value;
    $('#etVal').textContent = 'ET' + et; $('#wVal').textContent = w + 'J';
    const r = Dg.offset(et, w, { ref });
    $('#offSvg').outerHTML = r.svg.replace('<svg ', '<svg id="offSvg" ');
    let verdict, cls;
    if (r.archGap < 0) { verdict = `Poke — sits ${-r.archGap} mm past the arch. Expect rubbing; needs rolled arches or camber.`; cls = 'bad'; }
    else if (r.archGap <= 6) { verdict = `Flush — just inside the arch line. The look most people want.`; cls = 'good'; }
    else if (r.strutGap < 5) { verdict = `Tucked hard — only ${Math.max(0, r.strutGap)} mm to the strut. Likely to foul suspension; a hub-centric spacer fixes it.`; cls = 'bad'; }
    else { verdict = `Tucked — ${r.archGap} mm inside the arch. Safe, but a spacer would fill the arch.`; cls = 'mid'; }
    $('#offOut').className = 'g-callout ' + cls;
    $('#offOut').innerHTML = `<b>${verdict}</b><br><span class="small">Versus factory ${ref.w}J ET${ref.et}: outer lip ${r.poke >= 0 ? '+' : ''}${r.poke} mm, inner lip ${r.inner >= 0 ? '+' : ''}${r.inner} mm closer to the strut.</span>`;
  }
  $('#et').addEventListener('input', drawOff); $('#ow').addEventListener('input', drawOff); drawOff();

  /* ---------- 04 bore ---------- */
  function drawBore() {
    const h = +$('#hubB').value, w = +$('#whlB').value;
    $('#boreSvg').outerHTML = Dg.bore(h, w).replace('<svg ', '<svg id="boreSvg" ');
    const o = $('#boreOut');
    if (w + 0.05 < h) { o.className = 'g-callout bad'; o.innerHTML = `<b>Won’t fit.</b> A ${w} mm bore can’t go over a ${h} mm hub. It would need machining — only on wheels designed for it.`; }
    else if (w > h + 0.05) { o.className = 'g-callout good'; o.innerHTML = `<b>Fits with a ${w} → ${h} mm hub-centric ring.</b> We include rings free with every wheel set.`; }
    else { o.className = 'g-callout good'; o.innerHTML = `<b>Perfect hub-centric match.</b> No ring needed.`; }
  }
  $('#hubB').addEventListener('change', drawBore); $('#whlB').addEventListener('change', drawBore); drawBore();

  /* ---------- 05 plus ---------- */
  function plus() {
    const base = F.parseTyre($('#plusBase').value);
    const out = $('#plusOut');
    if (!base) { out.innerHTML = `<p class="text-red-ink">Type a size like 225/45 R17</p>`; return; }
    const D0 = F.tyreDiameter(base);
    const rows = [{ step: 'Factory', str: base.str, diff: 0 }, ...F.plusSizes(base.str, [1, 2])];
    const max = Math.max(...rows.map(r => F.tyreDiameter(F.parseTyre(r.str))));
    out.innerHTML = rows.map(r => { const t = F.parseTyre(r.str), d = F.tyreDiameter(t), side = t.w * t.p / 100; const speedo = (100 * D0 / d).toFixed(1);
      return `<div class="g-plus-row" data-reveal><span class="g-plus-step">${esc(r.step)}</span><div class="g-plus-vis" aria-hidden="true"><span class="tyre" style="width:${d / max * 100}%"><span class="rim" style="width:${(t.d * 25.4) / d * 100}%"></span></span></div><div class="g-plus-data"><b class="mono">${esc(r.str)}</b><span>Ø ${Math.round(d)} mm · sidewall ${Math.round(side)} mm</span><span class="${Math.abs(r.diff) > 2 ? 'text-red-ink' : ''}">${r.diff ? (r.diff > 0 ? '+' : '') + r.diff + '% · at 100 km/h you’re doing ' + (100 * d / D0).toFixed(1) : 'Speedo reads true'}</span></div></div>`; }).join('');
    WF.reveal(out);
  }
  $('#plusBase').addEventListener('input', plus);
  $('#useCar').addEventListener('click', () => { const c = WF.garage.get(); if (!c) { WF.openGarage(c2 => { $('#plusBase').value = c2.front.tyre; plus(); }); return; } $('#plusBase').value = c.front.tyre; plus(); WF.toast(`Using your ${c.short}: ${c.front.tyre}`, { icon: 'car' }); });

  /* ---------- 06 load & speed ---------- */
  function li() { const v = +$('#li').value, kg = F.LOAD[v]; $('#liVal').textContent = v; $('#liKg').textContent = kg + ' kg'; $('#liCar').textContent = (kg * 4).toLocaleString('en-ZA').replace(/,/g, ' ') + ' kg'; window.WFX && WFX.pop($('#liKg')); }
  $('#li').addEventListener('input', li); li();
  const SR = ['Q', 'S', 'T', 'H', 'V', 'W', 'Y'];
  $('#speedRow').innerHTML = SR.map(k => `<button type="button" class="g-speed-card" data-tilt="10"><b>${k}</b><span>${F.SPEED[k]} km/h</span><i style="--p:${F.SPEED[k] / 300}"></i></button>`).join('');

  /* ---------- 07 wear ---------- */
  const SVC = { suspension: 'Suspension & alignment check', 'tyre-fitment': 'Tyre check', puncture: 'Puncture & repairs', balancing: 'Balancing', shocks: 'Shocks' };
  $('#wearGrid').innerHTML = Object.keys(Dg.WEAR).map(k => `<button type="button" class="g-wear-card" role="listitem" data-w="${k}" data-tilt="8">${Dg.wear(k)}<b>${esc(Dg.WEAR[k].name)}</b></button>`).join('');
  function showWear(k) {
    const W = Dg.WEAR[k];
    $('#wearGrid').querySelectorAll('.g-wear-card').forEach(b => b.classList.toggle('on', b.dataset.w === k));
    $('#wearDetail').innerHTML = `<div class="g-wear-d"><div><span class="eyebrow">${esc(W.name)}</span><h3 class="h4">What’s causing it</h3><p>${esc(W.cause)}</p><h3 class="h4">The fix</h3><p>${esc(W.fix)}</p></div><div class="flex flex-wrap"><a class="btn btn-primary" href="book.html?service=${W.svc}">Book: ${esc(SVC[W.svc])}</a><button class="btn btn-ghost" type="button" data-open-ai="My tyres show ${esc(W.name.toLowerCase())} — what should I do?">Ask Freakz</button></div></div>`;
  }
  $('#wearGrid').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) showWear(b.dataset.w); });
  showWear('camber');

  /* ---------- TOC progress ---------- */
  const chs = [...document.querySelectorAll('.g-ch')], links = [...document.querySelectorAll('.g-toc a')];
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  chs.forEach(c => io.observe(c));
  window.addEventListener('scroll', () => { const a = chs[0].getBoundingClientRect().top + scrollY, b = chs[chs.length - 1].getBoundingClientRect().bottom + scrollY - innerHeight; $('#tocBar').style.height = Math.max(0, Math.min(100, (scrollY - a + innerHeight * 0.4) / (b - a) * 100)) + '%'; }, { passive: true });
  if (location.hash === '#decoder' && q.get('size')) setTimeout(() => document.getElementById('decoder').scrollIntoView(), 400);
})();
