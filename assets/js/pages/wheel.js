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
  { k: 'freakz-red', label: 'Powder coat: Freakz red', add: 3600, tint: getComputedStyle(document.documentElement).getPropertyValue('--red').trim() || 'red' },
];
const EXTRAS = [
  { k: 'tpms', label: 'TPMS sensors (set of 4)', p: 3450 },
  { k: 'locks', label: 'Locking nuts / bolts', p: 650 },
  { k: 'spacers', label: 'Hub-centric spacers 10 mm (pair)', p: 1450 },
];
const st = { size: 0, coat: '', qty: 4, pcd: null, extras: new Set() };
const car = () => WF.garage.get();
const label = `${w.brand} ${w.name}`;
const key = 'wheel:' + w.id;
const brandSlug = D.brands.find(b => b.name === w.brand)?.slug || 'wheel-freakz-select';
const svc = D.services.find(s => s.id === 'wheel-fitment') || { steps: [], fromLabel: '' };
const mqMobile = window.matchMedia('(max-width: 920px)');
/* hub-centric spacer pairs we actually sell (accessories), smallest first */
const SPACERS = (D.accessories || []).filter(a => a.cat === 'spacers').map(a => ({ mm: +((a.name.match(/(\d+)\s*mm/) || [])[1] || 0), a })).filter(x => x.mm).sort((a, b) => a.mm - b.mm);

/* Fit state for one size against the saved car: ok / warn (needs spacer) / no / none (no car) */
function fitState(s, c) {
  if (!c) return { k: 'none' };
  const f = F.wheelSizeFit(s, c);
  if (f.ok) return { k: 'ok', f };
  const bad = f.reasons.filter(r => !r.ok);
  // only the offset is out, and only because the wheel sits too far in: a hub-centric spacer pulls it back into range
  if (bad.length === 1 && bad[0].k === 'Offset' && s.et > c.et[1]) {
    const need = s.et - c.et[1];
    const sp = SPACERS.find(x => x.mm >= need && s.et - x.mm >= c.et[0]);
    if (sp) return { k: 'warn', f, mm: sp.mm, need, acc: sp.a };
  }
  return { k: 'no', f, bad };
}

/* pick best default size for the car: a straight fit first, then one that only needs spacers */
(function () {
  const c = car(); if (!c) return;
  const i = w.sizes.findIndex(s => fitState(s, c).k === 'ok'), j = w.sizes.findIndex(s => fitState(s, c).k === 'warn');
  if (i >= 0) st.size = i; else if (j >= 0) st.size = j;
})();

/* recently viewed (shared with tyre pages): read the list before adding this wheel */
const prevRecent = WF.store.get('recentViewed', []).filter(r => !(r.type === 'wheel' && r.id === w.id));
WF.store.set('recentViewed', [{ type: 'wheel', id: w.id }].concat(prevRecent).slice(0, 12));

/* finish variants: same brand + style + base name (e.g. Turbine 20 Hyper / Turbine 20 Dark) */
const baseName = n => n.split(' ').slice(0, 2).join(' ');
const variants = w.name.includes(' ') ? D.allWheels.filter(x => x.brand === w.brand && x.style === w.style && x.name.includes(' ') && baseName(x.name) === baseName(w.name)) : [w];
const FIN = { 'matte-black': '#1d1e21', 'gloss-black': 'linear-gradient(135deg,#3a3c40,#050505 60%)', 'machined-black': 'linear-gradient(135deg,#111 0 48%,#c9ccd1 52%)', gold: 'linear-gradient(135deg,#e9cf86,#a8812f)', 'hyper-silver': 'linear-gradient(135deg,#eef0f3,#9ea4ad)', 'brushed-silver': 'linear-gradient(135deg,#dfe2e6,#a9afb7)', gunmetal: 'linear-gradient(135deg,#6b7078,#2c2f34)', 'satin-bronze': 'linear-gradient(135deg,#b48a55,#6b4a26)', white: '#f4f5f6', chrome: 'linear-gradient(135deg,#fff,#8d939b 55%,#f2f3f5)' };

/* ---------- Breadcrumbs ---------- */
$('#crumbs').insertAdjacentHTML('beforeend', `<li><a href="brand.html?b=${brandSlug}">${esc(w.brand)}</a></li><li><span aria-current="page">${esc(w.name)}</span></li>`);

/* ---------- Hero ---------- */
$('#pdp-studio').innerHTML = w.real ? WF.studio(w.render, `${label} in ${w.colour}`, w.img) : WF.typeStudio(w);
if (w.img) $('#pdp-photo').innerHTML = `<img src="${w.img}" alt="Actual stock photo of the ${esc(w.name)} at Wheel Freakz" loading="lazy">`;
$('#pd-badges').innerHTML = `${w.range === 'order' ? '<span class="badge badge-ink">Special order</span>' : '<span class="badge">In store</span>'}<span class="badge">${esc(w.build)}</span>`;
$('#pd-tools').innerHTML = `<button class="icon-btn ${WF.compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'wheel', id: w.id }))}' aria-label="Compare ${esc(label)}" title="Compare">${icon('compare')}</button>
  <button class="icon-btn ${WF.wish.has(key) ? 'is-on' : ''}" data-wish='${esc(JSON.stringify({ key, type: 'wheel', id: w.id, name: label, price: WF.minPrice(w) * 4, img: w.render }))}' aria-label="Save ${esc(label)} to wishlist" title="Wishlist">${icon('heart')}</button>`;
const VIEWS = [['studio', icon('wheel'), w.real ? 'Photo' : 'Overview', w.real ? 'Studio photo, drag to spin' : 'Overview card'], ['3d', icon('rotate'), '3D', w.real ? '3D view, drag to spin' : '3D style preview']].concat(w.img ? [['photo', icon('camera'), 'Shop', 'Actual stock photo in our shop']] : []);
$('#pd-views').innerHTML = VIEWS.map(([m, ic, l, t]) => `<button type="button" data-mode="${m}" aria-pressed="${m === 'studio'}" title="${t}">${ic}<span>${l}</span></button>`).join('')
  + (w.real ? `<a href="visualise.html?wheel=${w.id}" title="See this wheel on a photo of your car">${icon('car')}<span>On my car</span>${icon('arrow')}</a>` : '');
if (!w.real) $('#pd-hint').textContent = '';

function sizeLabel(s) { return `${s.d}" × ${s.w}J · ET${s.et}`; }
function pcdOptions(s) {
  if (s.pcd.includes('custom')) { const c = car(); return [c ? c.pcd : 'Drilled to your car']; }
  return s.pcd;
}
const dias = [...new Set(w.sizes.map(s => s.d))].sort((a, b) => a - b);
const fromSet = WF.minPrice(w) * 4;
const QTY = [[4, 'Set of 4'], [2, 'Pair'], [1, 'Single']];
function fitPanel(s, c) {
  const fs = fitState(s, c);
  if (fs.k === 'none') return `<div class="pd-fit is-none"><span class="fi">${icon('car')}</span><div><b>Will it fit your car?</b><p><button type="button" class="text-link" data-open-garage>Add your car</button> and we check PCD, bore, size and offset.</p></div></div>`;
  if (fs.k === 'ok') return `<div class="pd-fit is-ok"><span class="fi">${icon('check')}</span><div><b>Fits your ${esc(c.label)}</b><p>${fs.f.reasons.filter(r => r.k === 'PCD' || r.k === 'Bore').map(r => esc(r.t.replace(' ✓', ''))).join(' · ')} · size &amp; offset in range</p></div></div>`;
  if (fs.k === 'warn') return `<div class="pd-fit is-warn"><span class="fi">${icon('alert')}</span><div><b>Needs ${fs.mm} mm spacers on your ${esc(c.short)}</b><p>ET${s.et} is ${fs.need} mm past your ET${c.et[0]}–${c.et[1]} range; a hub-centric pair per axle fixes it. <button type="button" class="text-link" data-add-spacer>Add spacers to quote</button></p></div></div>`;
  const alt = w.sizes.findIndex(x => fitState(x, c).k === 'ok'), alt2 = alt >= 0 ? alt : w.sizes.findIndex(x => fitState(x, c).k === 'warn');
  return `<div class="pd-fit is-no"><span class="fi">${icon('x')}</span><div><b>${esc(sizeLabel(s))} doesn’t fit your ${esc(c.short)}</b><p>${fs.bad.map(r => esc(r.t)).join(' · ')}. ${alt2 >= 0 ? `<button type="button" class="text-link" data-size="${alt2}">Switch to ${esc(sizeLabel(w.sizes[alt2]))}</button>` : `<a class="text-link" href="wheels.html">See wheels that fit</a>`}</p></div></div>`;
}
function waHref(s, c) { return `${D.business.whatsapp}?text=${encodeURIComponent(`Hi Wheel Freakz, I'm interested in the ${label} (${s.d}x${s.w}J ET${s.et}, ${st.pcd})${c ? ` for my ${c.label}` : ''}. Please confirm price and availability.`)}`; }
function renderInfo() {
  const box = $('#pdp-info');
  // keep open accordions + keyboard focus across re-renders
  const open = [...box.querySelectorAll('details[open]')].map(d => d.dataset.k);
  const a = document.activeElement, fsel = a && box.contains(a) ? (a.id ? '#' + a.id : ['data-size', 'data-dia', 'data-pcd', 'data-qty', 'data-extra'].filter(k => a.hasAttribute(k)).map(k => `[${k}="${a.getAttribute(k)}"]`)[0]) : null;
  const s = w.sizes[st.size], c = car(), pcds = pcdOptions(s);
  if (!st.pcd || !pcds.includes(st.pcd)) st.pcd = c && pcds.includes(c.pcd) ? c.pcd : pcds[0];
  const sameD = w.sizes.map((x, i) => [x, i]).filter(([x]) => x.d === s.d);
  const fk = x => fitState(x, c).k;
  const dot = x => fk(x) === 'none' ? '' : `<i class="dot ${fk(x)}" aria-hidden="true"></i>`;
  const dotTxt = x => ({ ok: ', fits your car', warn: ', needs spacers on your car', no: ', doesn’t fit your car' })[fk(x)] || '';
  const coat = COATS.find(o => o.k === st.coat);
  const custom = s.pcd.includes('custom');
  box.innerHTML = `
    <div class="pd-kicker"><a class="pd-brand" href="brand.html?b=${brandSlug}">${esc(w.brand)}</a>${w.range === 'order' ? '<span class="badge badge-ink">Special order</span>' : '<span class="badge badge-fit">In store · Randburg</span>'}</div>
    <h1 class="pd-title">${esc(w.name)}</h1>
    <p class="pd-sub">${esc(w.build)} · ${esc(w.look)} · ${esc(w.colour)}</p>
    <div class="pd-price"><div><span class="price" id="pdp-total" data-v="0" aria-live="polite">R 0</span><span class="pd-price-per" id="pd-per"></span></div>
      <div class="seg" role="group" aria-label="Quantity">${QTY.map(([q, l]) => `<button type="button" aria-pressed="${st.qty === q}" data-qty="${q}">${l}</button>`).join('')}</div>
      <span class="pd-price-from">Sets from ${money(fromSet)} · demo price, confirmed on quote</span></div>
    ${fitPanel(s, c)}
    <div class="pd-opts">
    ${variants.length > 1 ? `<div class="pd-opt"><span class="label" id="lbl-fin">Finish</span><div class="pd-swatches" role="list" aria-labelledby="lbl-fin">${variants.map(v => v.id === w.id ? `<span class="pd-sw" role="listitem" aria-current="true" title="${esc(v.colour)} (selected)"><i style="background:${FIN[v.finish] || 'var(--line-2)'}"></i><span class="sr-only">${esc(v.colour)}, selected</span></span>` : `<a class="pd-sw" role="listitem" href="wheel.html?id=${v.id}" title="${esc(v.name)} in ${esc(v.colour)}"><i style="background:${FIN[v.finish] || 'var(--line-2)'}"></i><span class="sr-only">${esc(v.name)} in ${esc(v.colour)}</span></a>`).join('')}</div></div>` : ''}
    <div class="pd-opt"><span class="label" id="lbl-dia">Diameter</span><div class="pd-chips" role="group" aria-labelledby="lbl-dia">${dias.map(d => { const best = w.sizes.filter(x => x.d === d).sort((x, y) => ({ ok: 0, warn: 1, none: 1, no: 2 })[fk(x)] - ({ ok: 0, warn: 1, none: 1, no: 2 })[fk(y)])[0]; return `<button type="button" class="pd-chip" data-dia="${d}" aria-pressed="${d === s.d}" aria-label="${d} inch${dotTxt(best)}">${dot(best)}${d}"</button>`; }).join('')}</div></div>
    <div class="pd-opt"><span class="label" id="lbl-w">Width</span><div class="pd-chips" role="group" aria-labelledby="lbl-w">${sameD.map(([x, i]) => `<button type="button" class="pd-chip" data-size="${i}" aria-pressed="${i === st.size}" aria-label="${x.w}J, offset ET${x.et}, set of 4 ${money(x.p * 4)}${dotTxt(x)}">${dot(x)}<span class="mono">${x.w}J</span><small>ET${x.et}</small></button>`).join('')}</div></div>
    <div class="pd-opt"><span class="label" id="lbl-pcd">PCD</span><div class="pd-chips" role="group" aria-labelledby="lbl-pcd">${pcds.map(p => `<button type="button" class="pd-chip" data-pcd="${esc(p)}" aria-pressed="${p === st.pcd}"${c && p === c.pcd ? ` aria-label="${esc(p)}, matches your car"` : ''}>${c && p === c.pcd ? '<i class="dot ok" aria-hidden="true"></i>' : ''}<span class="mono">${esc(custom && !c ? 'To your car' : p)}</span>${custom ? '<small>drilled</small>' : ''}</button>`).join('')}</div></div>
    </div>
    <button type="button" class="btn btn-primary btn-block pd-cta" id="add-cart">${icon('quote')} Add to quote</button>
    <div class="pd-acts">
      <a class="pd-act" href="book.html?wheel=${w.id}" aria-label="Book fitment">${icon('calendar')}<span>Book</span></a>
      <button type="button" class="pd-act" data-ask aria-label="Ask Freakz about this wheel">${icon('sparkle')}<span>Ask Freakz</span></button>
      <a class="pd-act is-wa" href="${waHref(s, c)}" target="_blank" rel="noopener" aria-label="WhatsApp us about this wheel (opens WhatsApp)">${icon('whatsapp')}<span>WhatsApp</span></a>
    </div>
    <div class="pd-more">
      <details data-k="extras"${open.includes('extras') ? ' open' : ''}><summary>Powder coat &amp; add-ons <small>${[coat.k ? coat.label.replace('Powder coat: ', '') : '', st.extras.size ? st.extras.size + ' add-on' + (st.extras.size > 1 ? 's' : '') : ''].filter(Boolean).join(' · ') || 'Optional'}</small></summary><div class="pd-more-body">
        <label for="sel-coat" class="label">Custom powder coat</label><select class="select mt-1" id="sel-coat">${COATS.map(o => `<option value="${o.k}" ${o.k === st.coat ? 'selected' : ''}>${esc(o.label)}${o.add ? ` (+${money(o.add)} per set)` : ''}</option>`).join('')}</select>
        <div class="mt-2">${EXTRAS.map(e => `<div class="extra-row"><label class="check"><input type="checkbox" data-extra="${e.k}" ${st.extras.has(e.k) ? 'checked' : ''}> ${esc(e.label)}</label><span class="mono">+${money(e.p)}</span></div>`).join('')}</div>
      </div></details>
    </div>`;
  if (fsel) box.querySelector(fsel)?.focus({ preventScroll: true });
  updateTotal();
}
function extrasSummary() { const sm = document.querySelector('#pdp-info details[data-k=extras] summary small'); if (!sm) return; const coat = COATS.find(o => o.k === st.coat); sm.textContent = [coat.k ? coat.label.replace('Powder coat: ', '') : '', st.extras.size ? st.extras.size + ' add-on' + (st.extras.size > 1 ? 's' : '') : ''].filter(Boolean).join(' · ') || 'Optional'; }
function total() {
  const s = w.sizes[st.size]; const coat = COATS.find(o => o.k === st.coat);
  return s.p * st.qty + (coat.add ? Math.round(coat.add * st.qty / 4) : 0) + [...st.extras].reduce((a, k) => a + EXTRAS.find(e => e.k === k).p, 0);
}
function updateTotal() {
  const el = $('#pdp-total'); const s = w.sizes[st.size];
  const per = `${QTY.find(q => q[0] === st.qty)[1]} · ${s.d}×${s.w}J ET${s.et}${st.extras.size || st.coat ? ' · incl. extras' : ''}`;
  if (el) FX.tween(el, total(), money);
  if ($('#pd-per')) $('#pd-per').textContent = per;
  const mb = $('#pd-mbar');
  if (mb) mb.innerHTML = `<div class="pd-mbar-info"><span>${esc(w.name)} · ${esc(per)}</span><b>${money(total())}</b></div><button type="button" class="btn btn-primary btn-sm" data-mbar-add>${icon('quote')} Add to quote</button>`;
}
function setSize(i) {
  st.size = i; renderAll();
  stage3d && stage3d.set({ size: w.sizes[st.size].d, width: w.sizes[st.size].w });
}
function addToQuote() {
  const s = w.sizes[st.size]; const coat = COATS.find(o => o.k === st.coat);
  WF.quote.add({ key: `wheel:${w.id}:${st.size}:${st.coat}:${st.pcd}`, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} ${s.d}×${s.w}J ET${s.et}`, price: s.p + Math.round(coat.add / 4), qty: st.qty, img: w.render, meta: `${st.pcd} · ${coat.k ? coat.label.replace('Powder coat: ', '') : w.colour} · demo pricing` });
  st.extras.forEach(k => { const x = EXTRAS.find(e => e.k === k); WF.quote.add({ key: 'acc:' + k, type: 'acc', id: k, name: x.label, price: x.p, qty: 1, img: '' }); });
  WF.toast(`${esc(w.name)} added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
}

$('#pdp-info').addEventListener('change', e => {
  if (e.target.id === 'sel-coat') { st.coat = e.target.value; updateTotal(); applyTint(); extrasSummary(); }
  if (e.target.dataset.extra) { e.target.checked ? st.extras.add(e.target.dataset.extra) : st.extras.delete(e.target.dataset.extra); updateTotal(); extrasSummary(); }
});
$('#pdp-info').addEventListener('click', e => {
  const q = e.target.closest('[data-qty]'); if (q) { st.qty = +q.dataset.qty; document.querySelectorAll('#pdp-info [data-qty]').forEach(b => b.setAttribute('aria-pressed', b === q)); updateTotal(); return; }
  const sz = e.target.closest('[data-size]'); if (sz) { setSize(+sz.dataset.size); return; }
  const dd = e.target.closest('[data-dia]'); if (dd) {
    const d = +dd.dataset.dia, c = car(); if (d === w.sizes[st.size].d) return;
    const opts = w.sizes.map((x, i) => [x, i]).filter(([x]) => x.d === d);
    const pick = opts.find(([x]) => fitState(x, c).k === 'ok') || opts.find(([x]) => fitState(x, c).k === 'warn') || opts[0];
    setSize(pick[1]); return;
  }
  const pc = e.target.closest('[data-pcd]'); if (pc) { st.pcd = pc.dataset.pcd; renderInfo(); return; }
  if (e.target.closest('[data-add-spacer]')) {
    const fs = fitState(w.sizes[st.size], car()); if (fs.k !== 'warn') return;
    WF.quote.add({ key: 'acc:' + fs.acc.id, type: 'acc', id: fs.acc.id, name: `${fs.acc.brand} ${fs.acc.name}`, price: fs.acc.price, qty: 2, img: '', meta: 'Pair per axle · front + rear' });
    WF.toast(`${fs.mm} mm hub-centric spacers added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' }); return;
  }
  if (e.target.closest('[data-ask]')) {
    const s = w.sizes[st.size], c = car();
    const msg = `Will the ${label} ${s.d}x${s.w}J ET${s.et} fit ${c ? 'my ' + c.label : 'my car'}?`;
    if (window.WFAI) window.WFAI.open(msg); else location.href = 'contact.html';
    return;
  }
  if (e.target.closest('#add-cart')) addToQuote();
});
/* hide the floating Ask Freakz orb while the buy box is on screen (it would cover Add to quote; the box has its own Ask button) */
document.body.classList.toggle('pd-buy-in-view', $('#pdp-info').getBoundingClientRect().top < innerHeight);
if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => document.body.classList.toggle('pd-buy-in-view', en.isIntersecting)).observe($('#pdp-info'));
$('#pd-mbar').addEventListener('click', e => { if (e.target.closest('[data-mbar-add]')) addToQuote(); });
/* mobile: show the sticky bar once the buy box has scrolled up out of view */
if ('IntersectionObserver' in window) {
  const mb = $('#pd-mbar');
  new IntersectionObserver(([en]) => { const on = !en.isIntersecting && en.boundingClientRect.top < 0; mb.classList.toggle('is-on', on); mb.setAttribute('aria-hidden', String(!on)); }, { rootMargin: '-90px 0px 0px 0px' }).observe($('#pdp-info'));
}

/* ---------- View modes + 3D ---------- */
let stage3d = null, loading3d = false;
const vis = $('#pd-stage');
$('#pd-views').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
async function setMode(m) {
  if (!document.querySelector(`#pd-views [data-mode="${m}"]`)) m = 'studio';
  vis.dataset.mode = m;
  document.querySelectorAll('#pd-views [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  $('#pd-hint').textContent = m === '3d' ? 'Drag to spin · scroll to zoom' : m === 'studio' && w.real ? 'Drag to spin' : '';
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
      box.innerHTML = `<div class="empty">3D needs WebGL in your browser. The photo view shows the wheel instead.</div>`;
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
if (studioImg) { studioImg.style.transform = 'translateX(-50%) rotate(var(--spin,0deg))'; studioImg.classList.add('pd-enter'); FX.spin($('#pdp-studio')); }

/* ---------- Trust row (facts from WF_DATA.services / accessories only) ---------- */
function renderTrust() {
  const rings = (D.accessories || []).find(a => a.cat === 'rings');
  const items = [
    ['pin', 'Fitted & balanced in Randburg', svc.fromLabel || D.business.addressShort],
    ['check', svc.steps[0] || 'Test-fit for clearance', 'Before anything is balanced'],
    ['wheel', svc.steps[1] || 'Hub-centric rings & correct bolts', rings ? rings.desc.replace(/^.*?\.\s*/, '') : 'Rings supplied with sets'],
    ['bolt', svc.steps[3] || 'Torque & re-check', 'Torqued to spec, then re-checked'],
  ];
  $('#pd-trust').innerHTML = items.map(([ic, b, s]) => `<div><span class="ti" aria-hidden="true">${icon(ic)}</span><div><b>${esc(b)}</b><span>${esc(s)}</span></div></div>`).join('');
}

/* ---------- Spec sheet ---------- */
function renderSpec() {
  const ds = [...new Set(w.sizes.map(s => s.d))].sort((a, b) => a - b), ws = [...new Set(w.sizes.map(s => s.w))].sort((a, b) => a - b);
  const ets = w.sizes.map(s => s.et), cbs = [...new Set(w.sizes.map(s => s.cb))], pcds = [...new Set(w.sizes.flatMap(s => s.pcd))];
  const stagger = ds.some(d => new Set(w.sizes.filter(s => s.d === d).map(s => s.w)).size > 1);
  $('#spec-strip').innerHTML = [
    ['Brand', w.brand], ['Availability', w.range === 'order' ? 'Special order' : 'In store'],
    ['Construction', w.build], ['Style', w.look], ['Finish', w.colour], ['Diameters', ds.join(' / ') + '"'],
    ['Widths', ws.join(' / ') + 'J'], ['Offsets', Math.min(...ets) === Math.max(...ets) ? `ET${ets[0]}` : `ET${Math.min(...ets)}–${Math.max(...ets)}`],
    ['Bolt patterns', pcds.includes('custom') ? 'Drilled to your car' : pcds.join(' · ')], ['Centre bore', cbs[0] === 'custom' ? 'Machined to your hub' : cbs.join(' / ') + ' mm'],
    ['Fitment', stagger ? 'Square or staggered' : 'Square'], ['Fitting', svc.fromLabel || 'Quoted'],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
}

/* ---------- Size table ---------- */
function renderSizes() {
  const c = car();
  $('#size-car-btn').textContent = c ? `Checking: ${c.short}` : 'Add your car';
  $('#size-table tbody').innerHTML = w.sizes.map((s, i) => {
    const fs = fitState(s, c);
    const cell = fs.k === 'none' ? '<span class="small" style="color:var(--text-3)">Add your car</span>'
      : fs.k === 'ok' ? `<span class="badge badge-fit">${icon('check')} Fits</span>`
      : fs.k === 'warn' ? `<span class="badge badge-warn">${icon('alert')} ${fs.mm} mm spacer</span>`
      : `<span class="badge badge-nofit">${icon('x')} No</span> <span class="small" style="color:var(--text-3)">${fs.bad.map(r => esc(r.k)).join(', ')}</span>`;
    return `<tr class="size-row ${i === st.size ? 'is-sel' : ''}" data-row="${i}" tabindex="0"${i === st.size ? ' aria-current=true' : ''}>
      <td class="mono">${s.d}" × ${s.w}J</td><td class="mono">${s.pcd.includes('custom') ? 'Drilled to order' : s.pcd.join(', ')}</td><td class="mono">ET${s.et}</td><td class="mono">${s.cb === 'custom' ? 'To your hub' : s.cb + ' mm'}</td><td class="mono">${money(s.p * 4)}</td><td>${cell}</td></tr>`;
  }).join('');
}
$('#size-table').addEventListener('click', e => {
  const r = e.target.closest('[data-row]'); if (!r) return;
  setSize(+r.dataset.row);
  if (mqMobile.matches) { const el = $('#pdp-info'); WF.lenis ? WF.lenis.scrollTo(el, { offset: -90 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  else document.querySelector(`#size-table [data-row="${r.dataset.row}"]`)?.focus({ preventScroll: true });
});
$('#size-table').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-row]')) { e.preventDefault(); e.target.click(); } });

/* ---------- Fits these cars (vehicle database, full PCD / bore / size / offset check) ---------- */
function renderCars() {
  const PRI = ['Volkswagen', 'BMW', 'Audi', 'Mercedes-Benz', 'Toyota', 'Ford', 'Hyundai', 'Kia', 'Honda', 'Nissan', 'Mazda', 'Volvo', 'Porsche', 'Land Rover', 'Renault', 'Opel', 'Suzuki', 'Mini'];
  const byModel = new Map();
  (window.WF_VEHICLES || []).forEach(mk => mk.models.forEach(md => md.gens.forEach(g => {
    if (g.years[1] < 2008) return;
    const cc = { pcd: g.pcd, cb: g.cb, dia: g.dia, w: g.w, et: g.et, notes: g.notes || '', lugs: parseInt(g.pcd, 10) || 5 };
    const ok = w.sizes.filter(s => F.wheelSizeFit(s, cc).ok);
    if (!ok.length) return;
    const k = mk.make + '|' + md.model, prev = byModel.get(k);
    if (!prev || g.years[1] > prev.g.years[1]) byModel.set(k, { make: mk.make, model: md.model, g, ds: [...new Set(ok.map(s => s.d))].sort((a, b) => a - b) });
  })));
  const all = [...byModel.values()];
  const rank = m => { const i = PRI.indexOf(m.make); return i < 0 ? 99 : i; };
  const list = all.sort((a, b) => rank(a) - rank(b) || b.g.years[1] - a.g.years[1]).filter((m, i, arr) => arr.slice(0, i).filter(x => x.make === m.make).length < 2).slice(0, 10);
  const custom = w.sizes[0].pcd.includes('custom');
  $('#cars-lead').textContent = !all.length ? `None of the cars in our database match this wheel’s sizes. Ask us — we may be able to order a different fitment.`
    : custom ? `Made to order: drilled and bored for your car. Within this wheel’s diameter, width and offset range it suits ${all.length} models in our vehicle database, including:`
    : `Checked against our vehicle database for bolt pattern, centre bore, diameter, width and offset: ${all.length} models match. A few popular ones (your exact car is confirmed on the quote):`;
  $('#pd-cars').innerHTML = list.map(m => `<a class="chip" href="car.html?car=${encodeURIComponent([m.make, m.model, m.g.years[1], m.g.code, 0].join('|'))}">${esc(m.make)} ${esc(m.model)} <small>${esc(m.g.code)} · ${m.ds.join('/')}"</small></a>`).join('');
}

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
  $('#pk-svg').innerHTML = `<style>.cur{fill:none;stroke:var(--text-3);stroke-width:2;stroke-dasharray:6 5}.new{fill:color-mix(in srgb,var(--red) 14%,transparent);stroke:var(--red);stroke-width:2.5;transition:all .3s}.lbl{font:700 13px Manrope,sans-serif;fill:var(--text)}.ax{stroke:var(--text);stroke-width:2}.small2{font:600 12px 'JetBrains Mono',monospace;fill:var(--text-2)}</style>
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
      <button class="btn btn-dark btn-sm" data-pkg='${esc(JSON.stringify({ t: t.id, size, tp }))}'>Add package to quote</button></div>`;
  }).join('') || `<div class="empty">No tyres in our range for ${esc(size)} — <a class="text-link" href="quote.html">request a quote</a>.</div>`;
  WF.reveal($('#pkg-tyres'));
}
$('#pkg-tyres').addEventListener('click', e => {
  const b = e.target.closest('[data-pkg]'); if (!b) return;
  const p = JSON.parse(b.dataset.pkg); const t = D.tyres.find(x => x.id === p.t); const s = w.sizes[st.size];
  WF.quote.add({ key: `wheel:${w.id}:${st.size}::${st.pcd}`, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} ${s.d}×${s.w}J ET${s.et}`, price: s.p, qty: 4, img: w.render, meta: `${st.pcd} · package` });
  WF.quote.add({ key: `tyre:${t.id}:${p.size}`, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${p.size}`, price: p.tp, qty: 4, img: `assets/img/renders/tyre-${t.id}.png`, meta: 'Mounted & balanced on your wheels' });
  WF.toast('Wheel & tyre package added to your quote', { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
});

/* ---------- Related ---------- */
function renderRelated() {
  const score = x => (x.look === w.look ? 3 : 0) + (x.tags?.some(t => w.tags?.includes(t)) ? 2 : 0) + (x.range === w.range ? 1 : 0) + (x.style === w.style ? 1 : 0);
  const rel = D.allWheels.filter(x => x.id !== w.id).map(x => [x, score(x)]).filter(([, s]) => s > 1).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x]) => x);
  $('#related').innerHTML = rel.map(x => WF.wheelCard(x)).join('');
}
function renderRecent() {
  const cards = prevRecent.map(r => {
    if (r.type === 'wheel') { const x = D.allWheels.find(y => y.id === r.id); return x ? WF.wheelCard(x) : ''; }
    if (r.type === 'tyre') { const t = D.tyres.find(y => y.id === r.id); return t ? WF.tyreCard(t, r.size) : ''; }
    return '';
  }).filter(Boolean).slice(0, 8);
  $('#recent-sec').hidden = !cards.length;
  $('#recent').innerHTML = cards.join('');
}
/* prev / next buttons for the horizontal rails */
function railNav() {
  document.querySelectorAll('[data-rail-nav]').forEach(n => {
    const rail = document.getElementById(n.dataset.railNav); if (!rail) return;
    n.innerHTML = `<button type="button" class="icon-btn" data-dir="-1" aria-label="Scroll ${esc(rail.getAttribute('aria-label') || '')} left">${icon('arrowL')}</button><button type="button" class="icon-btn" data-dir="1" aria-label="Scroll ${esc(rail.getAttribute('aria-label') || '')} right">${icon('arrow')}</button>`;
    n.addEventListener('click', e => { const b = e.target.closest('[data-dir]'); if (b) rail.scrollBy({ left: +b.dataset.dir * rail.clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' }); });
  });
}

function renderAll() { renderInfo(); renderSizes(); renderPoke(); renderPkg(); }
renderTrust(); renderSpec(); initPoke(); renderAll(); renderCars(); renderRelated(); renderRecent(); railNav();
document.addEventListener('wf:car', () => {
  initPoke(); const c = car();
  if (c) { const i = w.sizes.findIndex(s => fitState(s, c).k === 'ok'), j = w.sizes.findIndex(s => fitState(s, c).k === 'warn'); if (i >= 0) st.size = i; else if (j >= 0) st.size = j; }
  renderAll(); renderRelated(); renderRecent();
});
if (params.get('view') === '3d') setMode('3d');

// entrance motion (gallery uses the shared data-reveal; buy box staggers in)
window.addEventListener('DOMContentLoaded', () => {
  if (!window.gsap || reduce) return;
  gsap.from('#pdp-info > *', { y: 24, opacity: 0, duration: .9, stagger: .05, ease: 'expo.out', delay: .1, clearProps: 'transform,opacity' });
});
