/* Wheel product page (module) */
const WF = window.WF, D = window.WF_DATA, F = window.WFFit, FX = window.ShopFX;
const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;
const reduce = WF.reduce;
const params = new URLSearchParams(location.search);
const w = D.allWheels.find(x => x.id === params.get('id')) || D.allWheels[0];

document.title = `${w.brand} ${w.name} — ${w.colour} | Wheel Freakz`;
document.querySelector('meta[name=description]').content = `${w.brand} ${w.name} in ${w.colour}: ${[...new Set(w.sizes.map(s => s.d))].join('/')}" sizes, PCD and offset per size, fitment check and tyre packages at Wheel Freakz, Randburg.`;

const COATS = [
  { k: '', label: `As pictured — ${w.colour}`, add: 0, tint: null },
  { k: 'gloss-black', label: 'Powder coat: Gloss black', add: 3200, tint: '#3a3a3c' },
  { k: 'satin-bronze', label: 'Powder coat: Satin bronze', add: 3200, tint: '#b88a52' },
  { k: 'gunmetal', label: 'Powder coat: Gunmetal', add: 3200, tint: '#7d828b' },
  { k: 'freakz-red', label: 'Powder coat: Freakz red', add: 3600, tint: '#d8322c' },
];
const EXTRAS = [
  { k: 'tpms', label: 'TPMS sensors (set of 4)', p: 3450 },
  { k: 'locks', label: 'Locking nuts / bolts', p: 650 },
  { k: 'spacers', label: 'Hub-centric spacers 10 mm (pair)', p: 1450 },
];
const st = { size: 0, coat: '', qty: 4, pcd: null, extras: new Set() };
const car = () => WF.garage.get();

/* pick best default size for the car */
(function () {
  const c = car(); if (!c) return;
  const f = F.wheelFits(w, c);
  if (f.okSizes && f.okSizes.length) st.size = w.sizes.indexOf(f.okSizes[0].size);
})();

/* ---------- Hero ---------- */
const railIcons = { studio: icon('wheel'), '3d': icon('rotate'), photo: icon('camera') };
document.querySelectorAll('.pdp-rail button').forEach(b => b.innerHTML = railIcons[b.dataset.mode]);
if (!w.img) document.querySelector('[data-mode=photo]').remove();
$('#pdp-studio').innerHTML = w.real ? WF.studio(w.render, `${w.brand} ${w.name} in ${w.colour}`, w.img) : WF.typeStudio(w);
$('#pdp-giant').textContent = w.name;
if (w.img) $('#pdp-photo').innerHTML = `<img src="${w.img}" alt="Actual stock photo of the ${esc(w.name)} at Wheel Freakz" loading="lazy"><span class="badge badge-ink">Actual stock photo</span>`;

function sizeLabel(s) { return `${s.d}" × ${s.w}J · ET${s.et}`; }
function pcdOptions(s) {
  if (s.pcd.includes('custom')) { const c = car(); return [c ? c.pcd : 'Drilled to your car']; }
  return s.pcd;
}
function renderInfo() {
  const s = w.sizes[st.size];
  const c = car();
  const fit = c ? F.wheelSizeFit(s, c) : null;
  const pcds = pcdOptions(s);
  if (!st.pcd || !pcds.includes(st.pcd)) st.pcd = c && pcds.includes(c.pcd) ? c.pcd : pcds[0];
  const key = 'wheel:' + w.id;
  $('#pdp-info').innerHTML = `
    <nav class="crumbs small" style="margin-bottom:18px;opacity:.8"><a href="wheels.html">Wheels</a> / <a href="brand.html?b=${D.brands.find(b => b.name === w.brand)?.slug || 'wheel-freakz-select'}">${esc(w.brand)}</a></nav>
    <span class="brandline">${esc(w.brand)} · ${w.range === 'order' ? 'Special order' : 'In store'}</span>
    <h1>${esc(w.name)}<span class="l2">${esc(w.name.toLowerCase().includes(w.look.toLowerCase()) ? w.build : w.look)}</span></h1>
    <p class="lead" style="margin:8px 0 0">${esc(w.desc)}</p>
    <div class="pdp-sel">
      <div class="field"><label for="sel-size">Size</label><select class="select" id="sel-size">${w.sizes.map((x, i) => `<option value="${i}" ${i === st.size ? 'selected' : ''}>${sizeLabel(x)}</option>`).join('')}</select></div>
      <div class="field"><label for="sel-pcd">Bolt pattern</label><select class="select" id="sel-pcd">${pcds.map(p => `<option ${p === st.pcd ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
      <div class="field"><label for="sel-coat">Finish</label><select class="select" id="sel-coat">${COATS.map(o => `<option value="${o.k}" ${o.k === st.coat ? 'selected' : ''}>${esc(o.label)}${o.add ? ` (+${money(o.add)})` : ''}</option>`).join('')}</select></div>
      <div class="field"><label>Quantity</label><div class="seg" role="group" aria-label="Quantity">${[[4, 'Set of 4'], [2, 'Pair'], [1, 'Single']].map(([q, l]) => `<button aria-pressed="${st.qty === q}" data-qty="${q}">${l}</button>`).join('')}</div></div>
    </div>
    <div class="pdp-fit ${!c ? 'none' : fit.ok ? 'ok' : 'no'}">
      ${!c ? `<b>Will it fit?</b> <button class="text-link" data-open-garage>Add your car</button> and we check PCD, bore, offset and size instantly.`
        : fit.ok ? `<b>✓ Fits your ${esc(c.label)}</b> in ${sizeLabel(s)}<ul>${fit.reasons.map(r => `<li>${esc(r.k)}: ${esc(r.t)}</li>`).join('')}</ul>`
        : `<b>✗ This size doesn’t fit your ${esc(c.label)}</b><ul>${fit.reasons.filter(r => !r.ok).map(r => `<li>${esc(r.t)}</li>`).join('')}</ul>${(F.wheelFits(w, c).okSizes || []).length ? `<button class="text-link" data-best-size>Switch to a size that fits</button>` : ''}`}
    </div>
    <div class="extras">${EXTRAS.map(e => `<div class="extra-row"><label class="check"><input type="checkbox" data-extra="${e.k}" ${st.extras.has(e.k) ? 'checked' : ''}> ${esc(e.label)}</label><span class="mono">+${money(e.p)}</span></div>`).join('')}</div>
    <div class="calc-total"><span class="wall" style="color:inherit">Total${st.qty === 4 ? ' · set of 4' : st.qty === 2 ? ' · pair' : ''}</span><span class="price" id="pdp-total" data-v="0">R 0</span></div>
    <p class="demo-note mt-1 mb-2">Demo pricing · fitting, balancing &amp; hub rings included with sets</p>
    <div class="pdp-actions">
      <button class="btn btn-primary" id="add-cart" data-magnetic>${icon('cart')} Add to cart</button>
      <a class="btn btn-light" href="book.html?wheel=${w.id}">${icon('calendar')} Book fitment</a>
      <a class="btn btn-ghost" style="color:inherit;border-color:currentColor" href="visualise.html?wheel=${w.id}">${icon('camera')} Try on my car</a>
      <button class="icon-btn" id="add-quote" aria-label="Add to quote">${icon('tag')}</button>
      <button class="icon-btn ${WF.compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'wheel', id: w.id }))}' aria-label="Compare">${icon('compare')}</button>
      <button class="icon-btn ${WF.wish.has(key) ? 'is-on' : ''}" data-wish='${esc(JSON.stringify({ key, type: 'wheel', id: w.id, name: w.brand + ' ' + w.name, price: WF.minPrice(w) * 4, img: w.render }))}' aria-label="Save to wishlist">${icon('heart')}</button>
    </div>`;
  updateTotal();
}
function total() {
  const s = w.sizes[st.size]; const coat = COATS.find(o => o.k === st.coat);
  return s.p * st.qty + (coat.add ? Math.round(coat.add * st.qty / 4) : 0) + [...st.extras].reduce((a, k) => a + EXTRAS.find(e => e.k === k).p, 0);
}
function updateTotal() { const el = $('#pdp-total'); if (el) FX.tween(el, total(), money); }

$('#pdp-info').addEventListener('change', e => {
  if (e.target.id === 'sel-size') { st.size = +e.target.value; renderAll(); stage3d && stage3d.set({ size: w.sizes[st.size].d, width: w.sizes[st.size].w }); }
  if (e.target.id === 'sel-pcd') { st.pcd = e.target.value; }
  if (e.target.id === 'sel-coat') { st.coat = e.target.value; updateTotal(); applyTint(); }
  if (e.target.dataset.extra) { e.target.checked ? st.extras.add(e.target.dataset.extra) : st.extras.delete(e.target.dataset.extra); updateTotal(); }
});
$('#pdp-info').addEventListener('click', e => {
  const q = e.target.closest('[data-qty]'); if (q) { st.qty = +q.dataset.qty; document.querySelectorAll('[data-qty]').forEach(b => b.setAttribute('aria-pressed', b === q)); updateTotal(); return; }
  if (e.target.closest('[data-best-size]')) { const f = F.wheelFits(w, car()); st.size = w.sizes.indexOf(f.okSizes[0].size); renderAll(); return; }
  if (e.target.closest('#add-cart')) {
    const s = w.sizes[st.size]; const coat = COATS.find(o => o.k === st.coat);
    WF.cart.add({ key: `wheel:${w.id}:${st.size}:${st.coat}:${st.pcd}`, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} ${s.d}×${s.w}J ET${s.et}`, price: s.p + Math.round(coat.add / 4), qty: st.qty, img: w.render, meta: `${st.pcd} · ${coat.k ? coat.label.replace('Powder coat: ', '') : w.colour} · demo pricing` });
    st.extras.forEach(k => { const x = EXTRAS.find(e => e.k === k); WF.cart.add({ key: 'acc:' + k, type: 'acc', id: k, name: x.label, price: x.p, qty: 1, img: '' }); });
    WF.toast(`${esc(w.name)} added to cart`, { icon: 'cart', link: 'cart.html', linkText: 'Cart' });
  }
  if (e.target.closest('#add-quote')) {
    const s = w.sizes[st.size];
    WF.quote.add({ key: `wheel:${w.id}:${st.size}`, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} ${sizeLabel(s)}`, price: total(), qty: 1, meta: `${st.pcd} · qty ${st.qty}` });
    WF.toast('Added to your quote', { icon: 'tag', link: 'quote.html', linkText: 'Quote' });
  }
});

/* ---------- View modes + 3D ---------- */
let stage3d = null, loading3d = false;
const vis = $('#pdp-visual');
document.querySelectorAll('.pdp-rail button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
async function setMode(m) {
  vis.className = 'pdp-visual mode-' + m;
  document.querySelectorAll('.pdp-rail button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  if (m === '3d' && !stage3d && !loading3d) {
    loading3d = true;
    const box = $('#pdp-3d'); box.classList.add('wheel-stage');
    box.innerHTML = `<div class="poster" style="display:grid;place-items:center">${WF.rimSVG(5, 'wheel-spinner')}</div>`;
    try {
      const { WheelStage, webglOK } = await import('../wheel3d.js');
      if (!webglOK()) throw new Error('no webgl');
      const s = w.sizes[st.size];
      const opts = w.real
        ? { faceImage: `assets/img/wheels/face/${w.n}.png`, size: s.d, width: s.w }
        : { style: w.style, finish: w.finish, lip: w.lip || null, rivets: !!w.rivets, size: s.d, width: s.w };
      const c = car();
      stage3d = await WheelStage.create(box, { ...opts, pedestal: true, controls: true, view: 'three-quarter', autoRotate: 0, spin: 0, lugs: c ? c.lugs : 5 });
      if (!w.real) box.insertAdjacentHTML('beforeend', '<span class="badge badge-ink" style="position:absolute;left:16px;bottom:16px;z-index:3">3D style preview — special order</span>');
      applyTint();
    } catch (err) {
      box.innerHTML = `<div class="empty" style="position:absolute;inset:20%;display:grid;place-items:center">3D needs WebGL — showing the studio view.</div>`;
    }
    loading3d = false;
  }
}
function applyTint() {
  const coat = COATS.find(o => o.k === st.coat);
  if (stage3d && w.real) stage3d.set({ faceTint: coat.tint });
  const img = document.querySelector('#pdp-studio img');
  if (img) img.style.filter = coat.tint ? `drop-shadow(0 14px 14px rgba(0,0,0,.28)) sepia(${coat.k === 'satin-bronze' ? .8 : 0}) saturate(${coat.k === 'freakz-red' ? 3 : coat.k === 'satin-bronze' ? 1.4 : .2}) brightness(${coat.k === 'gloss-black' ? .45 : coat.k === 'gunmetal' ? .7 : 1}) hue-rotate(${coat.k === 'freakz-red' ? '-40deg' : '0deg'})` : '';
}
// drag-to-spin on studio image
const studioImg = document.querySelector('#pdp-studio img');
if (studioImg) { studioImg.style.transform = 'translateX(-50%) rotate(var(--spin,0deg))'; studioImg.style.cursor = 'grab'; FX.spin($('#pdp-studio')); $('#pdp-studio').style.cursor = 'grab'; }

/* ---------- Spec strip ---------- */
function renderSpec() {
  const ds = [...new Set(w.sizes.map(s => s.d))], ws = [...new Set(w.sizes.map(s => s.w))];
  const cbs = [...new Set(w.sizes.map(s => s.cb))];
  $('#spec-strip').innerHTML = [
    ['Construction', w.build], ['Style', w.look], ['Finish', w.colour], ['Diameters', ds.join(' / ') + '"'],
    ['Widths', ws.join(' / ') + 'J'], ['Centre bore', cbs[0] === 'custom' ? 'To your hub' : cbs.join(' / ') + ' mm'], ['Availability', w.range === 'order' ? 'Special order' : 'In store'],
  ].map(([k, v]) => `<div><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`).join('');
}

/* ---------- Size table ---------- */
function renderSizes() {
  const c = car();
  $('#size-car-btn').textContent = c ? `Checking: ${c.label}` : 'Add your car';
  $('#size-table tbody').innerHTML = w.sizes.map((s, i) => {
    const fit = c ? F.wheelSizeFit(s, c) : null;
    return `<tr class="size-row ${i === st.size ? 'is-sel' : ''}" data-row="${i}" tabindex="0" style="cursor:pointer">
      <td class="mono">${s.d}" × ${s.w}J</td><td class="mono">${s.pcd.includes('custom') ? 'Drilled to order' : s.pcd.join(', ')}</td><td class="mono">ET${s.et}</td><td class="mono">${s.cb === 'custom' ? 'To your hub' : s.cb + ' mm'}</td><td class="mono">${money(s.p * 4)}</td>
      <td class="fit-cell">${!c ? '<span class="muted small">Add your car</span>' : fit.ok ? '<span class="badge badge-fit">✓ Fits</span>' : `<div class="reasons"><span class="badge badge-nofit">✗ No</span>${fit.reasons.filter(r => !r.ok).map(r => `<span class="badge">${esc(r.k)}</span>`).join('')}</div>`}</td></tr>`;
  }).join('');
}
$('#size-table').addEventListener('click', e => { const r = e.target.closest('[data-row]'); if (r) { st.size = +r.dataset.row; renderAll(); stage3d && stage3d.set({ size: w.sizes[st.size].d, width: w.sizes[st.size].w }); document.getElementById('pdp-hero').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } });
$('#size-table').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.closest('[data-row]')?.click(); });

/* ---------- Offset & poke calculator ---------- */
const pk = { cw: 8, cet: 40 };
function initPoke() { const c = car(); if (c) { pk.cw = c.front.w; pk.cet = c.front.et; } }
function renderPoke() {
  if (!$('#pk-svg')) {
    $('#poke').innerHTML = `
    <div>
      <svg viewBox="0 0 600 300" role="img" aria-label="Wheel position diagram: current vs new" id="pk-svg"></svg>
      <div class="form-grid mt-2">
        <div class="field"><label for="pk-w">Current width: <span class="mono" id="pk-wv"></span></label><input class="range" type="range" id="pk-w" min="6" max="11" step="0.5"></div>
        <div class="field"><label for="pk-et">Current offset: <span class="mono" id="pk-etv"></span></label><input class="range" type="range" id="pk-et" min="10" max="55" step="1"></div>
      </div>
    </div>
    <div>
      <div class="poke-out">
        <div class="spec"><div class="k">Poke (outer lip)</div><div class="v" id="pk-poke"></div></div>
        <div class="spec"><div class="k">Inner clearance</div><div class="v" id="pk-inner"></div></div>
      </div>
      <div class="poke-verdict" id="pk-verdict"></div>
      <p class="small mt-2" id="pk-note"></p>
    </div>`;
  }
  $('#pk-w').value = pk.cw; $('#pk-et').value = pk.cet;
  updatePoke();
}
function updatePoke() {
  const s = w.sizes[st.size], inch = 25.4;
  const outerOld = pk.cw * inch / 2 - pk.cet, innerOld = pk.cw * inch / 2 + pk.cet;
  const outerNew = s.w * inch / 2 - s.et, innerNew = s.w * inch / 2 + s.et;
  const poke = Math.round(outerNew - outerOld), inner = Math.round(innerNew - innerOld);
  const k = 1.5, hub = 300;
  const rect = (o, i, y, h, cls, lab) => `<rect x="${hub - o * k}" y="${y}" width="${(o + i) * k}" height="${h}" rx="6" class="${cls}"/><text x="${hub - o * k + 6}" y="${y + 18}" class="lbl">${lab}</text>`;
  $('#pk-svg').innerHTML = `<style>.cur{fill:none;stroke:var(--text-3);stroke-width:2;stroke-dasharray:6 5}.new{fill:rgba(225,6,0,.14);stroke:#E10600;stroke-width:2.5;transition:all .3s}.lbl{font:700 13px Manrope,sans-serif;fill:var(--text)}.ax{stroke:var(--text);stroke-width:2}.small2{font:600 12px 'JetBrains Mono',monospace;fill:var(--text-2)}</style>
    <line x1="${hub}" y1="20" x2="${hub}" y2="280" class="ax"/><text x="${hub + 6}" y="32" class="small2">hub face</text>
    <text x="20" y="32" class="small2">◀ outside (fender)</text><text x="420" y="292" class="small2">inside (struts) ▶</text>
    ${rect(outerOld, innerOld, 70, 70, 'cur', `Current ${pk.cw}J ET${pk.cet}`)}
    ${rect(outerNew, innerNew, 160, 70, 'new', `${esc(w.name)} ${s.w}J ET${s.et}`)}`;
  $('#pk-wv').textContent = pk.cw + 'J'; $('#pk-etv').textContent = 'ET' + pk.cet;
  $('#pk-poke').textContent = `${poke > 0 ? '+' : ''}${poke} mm`;
  $('#pk-inner').textContent = inner > 0 ? `−${inner} mm` : `+${Math.abs(inner)} mm`;
  $('#pk-verdict').textContent = (poke > 25 ? '⚠ Big poke — expect fender work or rolled arches.' : poke > 10 ? 'Aggressive: flush-to-poke on most cars. We test-fit before balancing.' : poke >= -5 ? 'Close to your current fitment — a safe swap.' : 'Tucks further in than your current wheels — check strut clearance.') + (inner > 12 ? ' Inner barrel gets notably closer to the suspension.' : '');
  $('#pk-note').innerHTML = `${car() ? `Starting point is your ${esc(car().label)} factory wheel (${car().front.w}J ET${car().front.et}). ` : ''}Move the sliders to match what’s on your car now. <a class="text-link" href="fitment-guide.html">How offset works</a>`;
}
$('#poke').addEventListener('input', e => {
  if (e.target.id === 'pk-w') pk.cw = +e.target.value;
  if (e.target.id === 'pk-et') pk.cet = +e.target.value;
  updatePoke();
});

/* ---------- Tyre packages ---------- */
const TYPICAL = { 15: '195/50 R15', 16: '205/45 R16', 17: '215/45 R17', 18: '225/40 R18', 19: '235/35 R19', 20: '245/35 R20', 21: '265/30 R21', 22: '275/35 R22', 23: '285/35 R23' };
function tyreSizeFor(d) {
  const c = car();
  if (c) {
    if (c.front.d === d) return c.front.tyre;
    const ps = F.plusSizes(c.front.tyre, [d - c.front.d]).find(p => p.str.endsWith('R' + d));
    if (ps) return ps.str;
  }
  return TYPICAL[d] || TYPICAL[18];
}
function renderPkg() {
  const s = w.sizes[st.size]; const size = tyreSizeFor(s.d);
  $('#pkg-lead').innerHTML = `${car() ? `Sized for your ${esc(car().label)}: ` : ''}<b class="mono">${esc(size)}</b> on the ${s.d}" ${esc(w.name)}. Mounted, balanced and fitted.`;
  const avail = F.tyresForSize(size);
  const pick = tier => avail.filter(t => t.tier === tier && (t.type === 'performance' || t.type === 'touring'))[0] || avail.find(t => t.tier === tier);
  const tiers = [['Premium', pick('premium')], ['Performance', pick('performance')], ['Value', pick('value')]].filter(x => x[1]);
  $('#pkg-tyres').innerHTML = tiers.map(([tier, t]) => {
    const tp = F.tyrePrice(t, size); const pkgTotal = s.p * 4 + tp * 4;
    return `<div class="pkg-tyre" data-reveal><img src="assets/img/renders/tyre-${t.id}.png" alt="" onerror="this.src='assets/img/renders/tyre-generic.png';this.onerror=null"><div><span class="tier">${tier}</span><strong>${esc(t.brand)} ${esc(t.name)}</strong><span class="small">${esc(size)} · ${money(tp)} each · package ${money(pkgTotal)}</span></div>
      <button class="btn btn-dark btn-sm" data-pkg='${esc(JSON.stringify({ t: t.id, size, tp }))}'>Add package</button></div>`;
  }).join('') || `<div class="empty">No tyres in our range for ${esc(size)} — <a class="text-link" href="quote.html">request a quote</a>.</div>`;
  WF.reveal($('#pkg-tyres'));
}
$('#pkg-tyres').addEventListener('click', e => {
  const b = e.target.closest('[data-pkg]'); if (!b) return;
  const p = JSON.parse(b.dataset.pkg); const t = D.tyres.find(x => x.id === p.t); const s = w.sizes[st.size];
  WF.cart.add({ key: `wheel:${w.id}:${st.size}::${st.pcd}`, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} ${s.d}×${s.w}J ET${s.et}`, price: s.p, qty: 4, img: w.render, meta: `${st.pcd} · package` });
  WF.cart.add({ key: `tyre:${t.id}:${p.size}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${p.size}`, price: p.tp, qty: 4, img: `assets/img/renders/tyre-${t.id}.png`, meta: 'Mounted & balanced on your wheels' });
  WF.toast('Wheel & tyre package added', { icon: 'package', link: 'cart.html', linkText: 'Cart' });
});

/* ---------- Related ---------- */
function renderRelated() {
  const rel = D.allWheels.filter(x => x.id !== w.id && (x.look === w.look || x.tags?.some(t => w.tags?.includes(t)))).slice(0, 4);
  $('#related').innerHTML = rel.map(x => WF.wheelCard(x)).join('');
}

function renderAll() { renderInfo(); renderSizes(); renderPoke(); renderPkg(); }
renderSpec(); initPoke(); renderAll(); renderRelated();
document.addEventListener('wf:car', () => { initPoke(); const c = car(); if (c) { const f = F.wheelFits(w, c); if (f.okSizes?.length) st.size = w.sizes.indexOf(f.okSizes[0].size); } renderAll(); renderRelated(); });
if (params.get('view') === '3d') setMode('3d');

// hero entrance + scroll
window.addEventListener('DOMContentLoaded', () => {
  if (!window.gsap || reduce) return;
  gsap.from('#pdp-studio', { scale: .82, rotate: -40, opacity: 0, duration: 1.4, ease: 'expo.out' });
  gsap.from('#pdp-info > *', { y: 30, opacity: 0, duration: 1, stagger: .06, ease: 'expo.out', delay: .15 });
  if (window.ScrollTrigger) gsap.to('#pdp-giant', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '#pdp-hero', start: 'top top', end: 'bottom top', scrub: true } });
});
