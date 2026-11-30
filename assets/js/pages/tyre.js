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
  const sizes = [...freq.entries()].filter(([s]) => F.tyreAvail(t, s)).sort((a, b) => b[1] - a[1]).slice(0, 36).map(x => x[0])
    .sort((a, b) => { const A = F.parseTyre(a), B = F.parseTyre(b); return A.d - B.d || A.w - B.w || A.p - B.p; });
  const c = car();
  let size = F.parseTyre(q.get('size') || (c && F.tyreAvail(t, c.front.tyre) ? c.front.tyre : sizes[Math.floor(sizes.length / 2)] || `${t.widths[0]}/${t.profiles[1]} R${t.rims[0]}`)).str;
  if (!sizes.includes(size)) sizes.unshift(size);
  let rear = c && c.staggered && F.tyreAvail(t, c.rear.tyre) && size === F.parseTyre(c.front.tyre).str ? F.parseTyre(c.rear.tyre).str : '';
  let qty = 4;

  $('#crumb').textContent = `${t.brand} ${t.name}`;
  $('#t-studio').innerHTML = WF.studio(img, `${t.brand} ${t.name} tyre`, fb, 'is-tyre');
  $('#t-tread').innerHTML = `<img src="${img}" alt="Close-up of the ${esc(t.name)} sidewall and tread" onerror="this.src='${fb}';this.onerror=null"><span class="badge badge-ink">Sidewall close-up</span>`;
  const RN = ['Mileage', 'Dry grip', 'Wet grip', 'Low noise', 'Comfort'];
  $('#t-bars').innerHTML = `<div class="wall mb-2">Freakz rating</div>` + RN.map((k, i) => `<div class="rbar"><span>${k}</span><span class="track"><span class="fill" style="width:${t.r[i] * 10}%"></span></span><span class="val">${t.r[i]}</span></div>`).join('');
  $('#t-desc').textContent = t.desc;
  $('#t-warranty').textContent = `${t.warranty}. We handle claims in-store.`;
  // drag to spin studio tyre
  const sImg = $('#t-studio img'); if (sImg) { sImg.style.transform = 'translateX(-50%) rotate(var(--spin,0deg))'; FX.spin($('#t-studio')); $('#t-studio').style.cursor = 'grab'; }
  // tread zoom follows pointer
  const tz = $('#t-tread');
  tz.addEventListener('pointermove', e => { const r = tz.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; const im = tz.querySelector('img'); im.style.left = (-160 * x) + '%'; im.style.top = (-80 * y) + '%'; });

  /* ---------- buy box ---------- */
  function renderBuy() {
    const ps = F.parseTyre(size), li = F.typicalLiSr(ps, t), stock = F.tyreStock(t, size);
    const price = F.tyrePrice(t, size), rp = rear ? F.tyrePrice(t, rear) : 0;
    const tot = rear ? price * 2 + rp * 2 : price * qty;
    const key = `tyre:${t.id}:${size}`;
    $('#buy').innerHTML = `
      <span class="p-brand" style="font-family:var(--f-wall);font-style:italic;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--text-3)">${esc(t.brand)}</span>
      <h1 class="tpd-title">${esc(t.name)}</h1>
      <div class="flex flex-wrap mb-2"><span class="badge">${esc(t.type.replace('-', ' '))}</span><span class="badge ${t.tier === 'premium' ? 'badge-ink' : ''}">${esc(t.tier)}</span>${t.rft ? '<span class="badge">Run-flat options</span>' : ''}<span class="badge ${stock.k === 'today' ? 'badge-fit' : stock.k === 'low' ? 'badge-warn' : ''}">${stock.t}</span></div>
      <p class="small">${esc(t.desc)}</p>
      <div class="form-grid mt-2">
        <div class="field"><label for="b-size">${rear ? 'Front size' : 'Size'}</label><select class="select" id="b-size">${sizes.map(s => `<option ${s === size ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="field"><label>Load / speed</label><div class="input mono" style="display:flex;align-items:center">${li.li}${li.sr}${li.lt ? ' LT' : ''} · ${F.LOAD[li.li] || '—'} kg · ${F.SPEED[li.sr]} km/h</div></div>
      </div>
      <label class="toggle mt-2"><span>Staggered: different rear size</span><input type="checkbox" id="b-stag" ${rear ? 'checked' : ''}></label>
      ${rear ? `<div class="field mt-2"><label for="b-rear">Rear size</label><select class="select" id="b-rear">${sizes.filter(s => F.parseTyre(s).d === ps.d).map(s => `<option ${s === rear ? 'selected' : ''}>${s}</option>`).join('')}</select></div>` : `
      <div class="flex between mt-2"><span class="label">Quantity</span><div class="qty"><button data-q="-1" aria-label="Fewer">${icon('minus')}</button><output id="b-qty">${qty}</output><button data-q="1" aria-label="More">${icon('plus')}</button></div></div>`}
      <div class="buy-total"><span class="label">${rear ? '2 front + 2 rear' : qty + ' × ' + money(price)}</span><span class="price" id="b-total" data-v="0"></span></div>
      <div class="flex flex-wrap">
        <button class="btn btn-primary" id="b-add" data-magnetic>${icon('quote')} Add to quote</button>
        <a class="btn btn-dark" href="book.html?tyre=${t.id}&size=${encodeURIComponent(size)}">${icon('calendar')} Book fitment</a>
        <button class="icon-btn ${WF.compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, size }))}' aria-label="Compare">${icon('compare')}</button>
      </div>
      <p class="demo-note mt-2 mb-0">Demo pricing — final quote confirmed by the team · fitted &amp; balanced</p>
      ${c ? `<p class="small mt-2 mb-0">${F.tyreAvail(t, c.front.tyre) ? `✓ Available in your ${esc(c.short)}’s ${esc(c.front.tyre)}` : `Your ${esc(c.short)} runs ${esc(c.front.tyre)} — not in this tyre’s range.`}</p>` : ''}`;
    FX.tween($('#b-total'), tot, money);
    renderSpecs();
  }
  $('#buy').addEventListener('change', e => {
    if (e.target.id === 'b-size') { size = e.target.value; if (rear && F.parseTyre(rear).d !== F.parseTyre(size).d) rear = ''; renderBuy(); }
    if (e.target.id === 'b-rear') { rear = e.target.value; renderBuy(); }
    if (e.target.id === 'b-stag') { if (e.target.checked) { const p = F.parseTyre(size); const cand = sizes.filter(s => { const x = F.parseTyre(s); return x.d === p.d && x.w > p.w; }); rear = cand[0] || size; } else rear = ''; renderBuy(); }
  });
  $('#buy').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (b) { qty = Math.min(8, Math.max(1, qty + +b.dataset.q)); renderBuy(); return; }
    if (e.target.closest('#b-add')) {
      const price = F.tyrePrice(t, size);
      if (rear) {
        WF.quote.add({ key: `tyre:${t.id}:${size}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${size} (front)`, price, qty: 2, img, meta: 'Fitted & balanced' });
        WF.quote.add({ key: `tyre:${t.id}:${rear}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${rear} (rear)`, price: F.tyrePrice(t, rear), qty: 2, img, meta: 'Fitted & balanced' });
      } else WF.quote.add({ key: `tyre:${t.id}:${size}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${size}`, price, qty, img, meta: 'Fitted & balanced' });
      WF.toast(`${esc(t.name)} added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
    }
  });

  /* ---------- specs + sizes ---------- */
  function renderSpecs() {
    const d = F.decode(size); const li = F.typicalLiSr(F.parseTyre(size), t);
    $('#spec-size').innerHTML = `<span class="mono">${esc(size)}</span>`;
    $('#spec-tbl tbody').innerHTML = [
      ['Width', `${d.w} mm`], ['Profile', `${d.p}% · ${d.sidewall} mm sidewall`], ['Rim', `${d.d}"`], ['Overall diameter', `${d.diameter} mm`],
      ['Load index', `${li.li} · ${F.LOAD[li.li] || '—'} kg per tyre`], ['Speed rating', `${li.sr} · up to ${F.SPEED[li.sr]} km/h`],
      ['Type', t.type.replace('-', ' ')], ['Run-flat', t.rft ? 'Available in selected sizes' : 'No'], ['Reinforced (XL)', t.xl ? 'Yes, in most sizes' : 'Standard load'],
    ].map(([k, v]) => `<tr><th style="width:42%">${k}</th><td class="mono">${esc(v)}</td></tr>`).join('');
    $('#size-tbl tbody').innerHTML = sizes.map(s => { const p = F.parseTyre(s), l = F.typicalLiSr(p, t); return `<tr class="size-row ${s === size ? 'is-sel' : ''}"><td class="mono">${s}</td><td class="mono">${l.li}${l.sr}</td><td class="mono">${money(F.tyrePrice(t, s))}</td><td><button class="btn btn-ghost btn-sm" data-pick="${s}">Select</button></td></tr>`; }).join('');
  }
  $('#size-tbl').addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (!b) return; size = b.dataset.pick; rear = ''; renderBuy(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* ---------- driving-style mixer ---------- */
  const MIX = [['City & traffic', [3, 1, 2, 4, 4]], ['Long highway trips', [5, 2, 3, 4, 3]], ['Spirited / mountain passes', [1, 5, 3, 1, 1]], ['Rain & wet roads', [2, 2, 5, 1, 1]], ['Gravel & dirt', [4, 1, 2, 0, 2]]];
  const mv = [60, 50, 30, 40, t.type.includes('terrain') ? 60 : 5];
  $('#mixer').innerHTML = `<div>${MIX.map(([l], i) => `<div class="field mb-2"><label for="mx${i}">${l} <span class="mono" id="mxv${i}">${mv[i]}%</span></label><input class="range" type="range" id="mx${i}" data-mx="${i}" min="0" max="100" value="${mv[i]}"></div>`).join('')}</div>
    <div class="grid g-2" style="align-items:center"><div class="match-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--bg-3)" stroke-width="12"/><circle id="mx-arc" cx="60" cy="60" r="52" fill="none" stroke="#E10600" stroke-width="12" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="326.7" style="transition:stroke-dashoffset .6s cubic-bezier(.22,1,.36,1)"/></svg><div class="num"><div><b id="mx-score">0</b><span class="wall">% match</span></div></div></div>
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
    $('#radar').innerHTML = `${grid}<polygon points="${poly}" fill="rgba(225,6,0,.22)" stroke="#E10600" stroke-width="2"/>${lbl}`;
  }
  $('#mixer').addEventListener('input', e => { const i = e.target.dataset.mx; if (i == null) return; mv[i] = +e.target.value; $('#mxv' + i).textContent = mv[i] + '%'; score(); });
  radar(); score();

  /* ---------- similar ---------- */
  $('#similar').innerHTML = D.tyres.filter(x => x.id !== t.id && x.type === t.type && F.tyreAvail(x, size)).slice(0, 4).map(x => WF.tyreCard(x, size)).join('') || D.tyres.filter(x => x.id !== t.id).slice(0, 4).map(x => WF.tyreCard(x)).join('');

  renderBuy();
  window.addEventListener('DOMContentLoaded', () => { if (window.gsap && !reduce) gsap.from('#buy > *', { y: 24, opacity: 0, stagger: .05, duration: .9, ease: 'expo.out' }); });
})();
