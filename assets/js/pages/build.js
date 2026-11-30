/* Build Your Set — 3D configurator (module) */
import { WheelStage, FINISHES, CALIPERS, webglOK } from '../wheel3d.js';

const WF = window.WF, F = window.WFFit, D = window.WF_DATA;
const $ = s => document.querySelector(s);
const esc = s => WF.esc(s);
const STEPS = ['Design', 'Size', 'Finish', 'Tyre', 'Extras'];
const TINTS = [
  { k: null, label: 'As photographed', c: 'linear-gradient(135deg,#e9ebee,#a9aeb5)' },
  { k: '#3a3b3e', label: 'Gloss Black', c: '#111' },
  { k: '#c49a62', label: 'Satin Bronze', c: '#8c6a3f' },
  { k: '#8e939b', label: 'Gunmetal', c: '#4b4f56' },
  { k: '#e3c06f', label: 'Gold', c: '#c9a14b' },
  { k: '#FF1F1A', label: 'Freakz Red', c: '#E10600' },
];
const EXTRAS = [
  { id: 'spacers', label: 'Hub-centric spacers', opts: [['spacer-hc-10', '10 mm'], ['spacer-hc-15', '15 mm'], ['spacer-hc-20', '20 mm']], per: 2 },
  { id: 'locknuts', label: 'Locking wheel nuts', ref: 'locknuts' },
  { id: 'tpms', label: 'TPMS sensors (4)', ref: 'tpms' },
  { id: 'centre-caps', label: 'Custom centre caps (4)', ref: 'centre-caps' },
  { id: 'valves', label: 'Alloy valve stems (4)', ref: 'valves' },
];
const acc = id => D.accessories.find(a => a.id === id);

const st = { step: 0, wheel: null, sizeIdx: 0, rearIdx: null, tint: null, finish: null, tierKey: 'performance', tyre: null, tyreSize: null, extras: {}, caliper: CALIPERS.red, range: 'instore' };
let stage = null;

/* ---------- helpers ---------- */
const car = () => WF.garage.get();
const sizes = () => st.wheel.sizes;
const curSize = () => sizes()[st.sizeIdx];
function sizeFit(s) { const c = car(); return c ? F.wheelSizeFit(s, c) : null; }
function tyreSizeFor(d) {
  const c = car();
  if (c) {
    if (c.front.d === d) return c.front.tyre;
    const ps = F.plusSizes(c.front.tyre, [d - c.front.d]);
    if (ps[0]) return ps[0].str;
  }
  const w = d <= 15 ? 195 : d <= 17 ? 225 : d <= 19 ? 235 : 255, p = d <= 15 ? 50 : d <= 17 ? 45 : d <= 19 ? 35 : 30;
  return `${w}/${p} R${d}`;
}
function tyresByTier(sizeStr) {
  const rft = car() && /run-?flat/i.test(car().notes || '');
  const pool = F.tyresForSize(sizeStr).filter(t => (rft ? ['run-flat', 'performance', 'touring'] : ['performance', 'touring', 'all-season']).includes(t.type));
  const pick = tier => pool.filter(t => t.tier === tier).sort((a, b) => b.base - a.base)[0];
  return [['premium', 'Premium'], ['performance', 'Performance'], ['value', 'Value']].map(([k, label]) => ({ k, label, t: pick(k) })).filter(x => x.t);
}

/* ---------- pricing ---------- */
function price() {
  if (!st.wheel) return { total: 0, lines: [] };
  const f = curSize(), r = st.rearIdx != null ? sizes()[st.rearIdx] : null;
  const wheels = r ? f.p * 2 + r.p * 2 : f.p * 4;
  let tyres = 0;
  if (st.tyre) { tyres = F.tyrePrice(st.tyre, st.tyreSize) * 4; }
  let extras = 0;
  for (const k in st.extras) { const v = st.extras[k]; if (!v) continue; const e = EXTRAS.find(x => x.id === k); const a = acc(e.opts ? v : e.ref); if (a) extras += a.price * (e.per || 1); }
  const coat = st.tint ? 2950 : 0; // demo powder-coat price
  return { total: wheels + tyres + extras + coat, wheels, tyres, extras, coat };
}
function updatePrice() {
  const p = price();
  $('#price').textContent = WF.money(p.total);
  window.WFX && WFX.pop($('#price'));
  $('#priceBreak').innerHTML = [`Wheels ${WF.money(p.wheels)}`, p.tyres ? `Tyres ${WF.money(p.tyres)}` : '', p.extras ? `Extras ${WF.money(p.extras)}` : '', p.coat ? `Coating ${WF.money(p.coat)}` : ''].filter(Boolean).join('<br>');
}

/* ---------- stage sync ---------- */
async function syncStage(extra = {}) {
  if (!stage || !st.wheel) return;
  const s = curSize(), w = st.wheel;
  const patch = { size: s.d, width: s.w, caliper: st.caliper, tyreSize: st.tyreSize ? `${st.tyreSize.replace(' R', ' ZR')}  ·  ${F.typicalLiSr(F.parseTyre(st.tyreSize), st.tyre).li}Y` : null };
  if (w.real) Object.assign(patch, { faceImage: w.render.replace('/cut/', '/face/').replace(/\.webp$/, '.png'), faceTint: st.tint, style: w.style, finish: w.finish });
  else Object.assign(patch, { faceImage: null, faceTint: null, style: w.style, finish: st.finish || w.finish, lip: w.lip || null, rivets: !!w.rivets });
  if (st.tyre) Object.assign(patch, { tyreBrand: st.tyre.brand.toUpperCase(), tyreModel: st.tyre.name.toUpperCase() });
  else Object.assign(patch, { tyreBrand: 'WHEEL FREAKZ', tyreModel: 'SPORT' });
  const c = car(); if (c) patch.lugs = c.lugs;
  Object.assign(patch, extra);
  await stage.set(patch);
}

function updateMeta() {
  const s = curSize(), r = st.rearIdx != null ? sizes()[st.rearIdx] : null;
  $('#metaName').textContent = `${st.wheel.brand === 'Wheel Freakz Select' ? '' : st.wheel.brand + ' '}${st.wheel.name}`;
  $('#metaSpec').textContent = r ? `F ${s.d}×${s.w} ET${s.et} · R ${r.d}×${r.w} ET${r.et}` : `${s.d}×${s.w} ET${s.et}${s.pcd.includes('custom') ? ' · drilled to order' : ' · ' + s.pcd.join('/')}`;
  const f = sizeFit(s);
  $('#fitBadge').innerHTML = f ? (f.ok ? `<span class="badge badge-fit">✓ Fits your ${esc(car().short)}</span>` : `<span class="badge badge-nofit" title="${esc(f.reasons.filter(x => !x.ok).map(x => x.t).join(' · '))}">✗ ${esc(f.reasons.find(x => !x.ok).t)}</span>`) : `<button class="badge" data-open-garage>Add your car to check fit</button>`;
  $('#giant').textContent = s.d + '"';
  $('#aBook').href = `book.html?${new URLSearchParams({ service: 'wheel-fitment', wheel: st.wheel.id, size: s.d })}`;
  $('#aTry').href = st.wheel.real ? `visualise.html?wheel=${st.wheel.id}` : 'visualise.html';
  $('#aCompare').classList.toggle('is-on', WF.compare.has('wheel:' + st.wheel.id));
  if (st.wheel.real) $('#poster').src = st.wheel.render;
}

/* ---------- steps rendering ---------- */
const body = $('#body');
function renderStep() {
  const i = st.step;
  $('#sNum').textContent = '0' + (i + 1); $('#sName').textContent = STEPS[i]; $('#sBar').style.width = ((i + 1) / 5 * 100) + '%';
  document.querySelectorAll('.cfg-steps [data-step]').forEach(b => { b.setAttribute('aria-selected', +b.dataset.step === i); b.classList.toggle('done', +b.dataset.step < i); });
  $('#prevBtn').disabled = i === 0;
  $('#nextBtn').textContent = i < 4 ? `Next: ${STEPS[i + 1]}` : 'Add set to quote';
  [stepDesign, stepSize, stepFinish, stepTyre, stepExtras][i]();
  body.scrollTop = 0;
}

function stepDesign() {
  const c = car();
  const list = (st.range === 'instore' ? D.wheels : D.brandWheels);
  const tile = w => {
    const f = c ? F.wheelFits(w, c) : null;
    const dot = f ? (f.status === 'fits' ? '<i class="ok" title="Fits your car"></i>' : '<i class="nf" title="Doesn’t fit your car"></i>') : '';
    const media = w.real ? `<img src="${w.render}" alt="" loading="lazy">` : WF.rimSVG(w.style && w.style.includes('mesh') ? 10 : (w.style === 'multi-20' ? 10 : w.style === '6-spoke' ? 6 : w.style === 'y-spoke' ? 7 : 5));
    return `<button type="button" class="cfg-tile" aria-pressed="${st.wheel && st.wheel.id === w.id}" data-wid="${w.id}">${dot}${media}<b>${esc(w.name)}</b><small>${esc(w.range === 'order' ? w.brand : w.look)}</small></button>`;
  };
  body.innerHTML = `<h3>Choose a design</h3><p class="small">${st.range === 'instore' ? 'Real wheels photographed on our wall — mapped onto a 3D tyre and brake.' : 'Special-order brands, made to your fitment. Shown as a 3D style preview.'}${c ? ` Green dot = fits your ${esc(c.short)}.` : ''}</p>
    <div class="cfg-tabs seg" role="group" aria-label="Range"><button type="button" aria-pressed="${st.range === 'instore'}" data-range="instore">In store · ${D.wheels.length}</button><button type="button" aria-pressed="${st.range === 'order'}" data-range="order">Special order · ${D.brandWheels.length}</button></div>
    <div class="cfg-grid">${list.map(tile).join('')}</div>`;
}

function stepSize() {
  const c = car(); const w = st.wheel;
  const fit = c ? F.wheelFits(w, c) : null;
  body.innerHTML = `<h3>Size &amp; width</h3><p class="small">${c ? `Checked against your ${esc(c.label)} (${esc(c.pcd)}, ET${c.et[0]}–${c.et[1]}, ${c.dia[0]}–${c.dia[1]}").` : `<button class="text-link" data-open-garage>Add your car</button> to check every size.`}</p>
    <div class="cfg-sizes">${sizes().map((s, i) => { const f = sizeFit(s); return `<button type="button" class="cfg-size" aria-pressed="${i === st.sizeIdx}" data-size="${i}"><span class="d">${s.d}"</span><span><b style="color:var(--text)">${s.w}J × ${s.d}  ET${s.et}</b><br><span class="m">${s.pcd.includes('custom') ? 'PCD & bore made to order' : esc(s.pcd.join(' / ')) + ' · CB ' + s.cb}</span></span><span class="p">${WF.money(s.p * 4)}</span>${f && !f.ok ? `<span class="why">✗ ${esc(f.reasons.filter(x => !x.ok).map(x => x.t).join(' · '))}</span>` : f ? '<span class="why" style="color:var(--ok)">✓ Fits</span>' : ''}</button>`; }).join('')}</div>
    ${c && c.staggered && fit && fit.stagger ? `<label class="check mt-3"><input type="checkbox" id="stagChk" ${st.rearIdx != null ? 'checked' : ''}> Staggered set: ${fit.stagger.front.w}J front / ${fit.stagger.rear.w}J rear (like your factory setup)</label>` : ''}`;
}

function stepFinish() {
  const w = st.wheel;
  if (w.real) {
    body.innerHTML = `<h3>Finish</h3><p class="small">Shown as photographed. Want a different colour? Preview a powder-coat finish (best on silver wheels) — our team quotes the coating.</p>
      <div class="cfg-swatches">${TINTS.map(t => `<div class="cfg-sw"><button type="button" class="swatch" style="background:${t.c}" aria-pressed="${st.tint === t.k}" data-tint="${t.k || ''}" aria-label="${t.label}"></button>${t.label}</div>`).join('')}</div>
      <p class="tiny muted mt-3">Powder coating adds about ${WF.money(2950)} per set (demo pricing).</p>`;
  } else {
    body.innerHTML = `<h3>Finish</h3><p class="small">${esc(w.brand)} builds to order — pick a finish to preview in 3D.</p>
      <div class="cfg-swatches">${Object.entries(FINISHES).map(([k, f]) => `<div class="cfg-sw"><button type="button" class="swatch" style="background:#${f.color.toString(16).padStart(6, '0')}" aria-pressed="${(st.finish || w.finish) === k}" data-finish="${k}" aria-label="${f.label}"></button>${f.label}</div>`).join('')}</div>`;
  }
}

function stepTyre() {
  const s = curSize(); st.tyreSize = st.tyreSize && F.parseTyre(st.tyreSize).d === s.d ? st.tyreSize : tyreSizeFor(s.d);
  const tiers = tyresByTier(st.tyreSize);
  body.innerHTML = `<h3>Tyres</h3><p class="small">Size worked out for your ${s.d}" wheels: <b class="mono" style="color:var(--text)">${esc(st.tyreSize)}</b>${car() ? ' — keeps your speedo accurate.' : '.'}</p>
    <div class="cfg-tiers">${tiers.map(x => `<button type="button" class="cfg-tier" aria-pressed="${st.tyre && st.tyre.id === x.t.id}" data-tyre="${x.t.id}"><span class="t">${x.label}</span><span class="p">${WF.money(F.tyrePrice(x.t, st.tyreSize) * 4)}</span><strong>${esc(x.t.brand)} ${esc(x.t.name)}</strong><span class="rb"><span>Dry ${x.t.r[1]}/10</span><span>Wet ${x.t.r[2]}/10</span><span>Quiet ${x.t.r[3]}/10</span><span>${esc(F.tyreStock(x.t, st.tyreSize).t)}</span></span></button>`).join('')}
    <button type="button" class="cfg-tier" aria-pressed="${!st.tyre}" data-tyre=""><span class="t">Wheels only</span><span class="p">R 0</span><strong>I’ll keep my tyres</strong><span class="rb"><span>We’ll swap them over when we fit</span></span></button></div>
    <p class="small mt-3">Watch the sidewall lettering change on the 3D tyre.</p>`;
}

function stepExtras() {
  const p = price(), s = curSize();
  body.innerHTML = `<h3>Extras</h3><p class="small">Hub-centric rings are free with every wheel set.</p>
    ${EXTRAS.map(e => { const a = acc(e.opts ? (st.extras[e.id] || e.opts[0][0]) : e.ref); return `<div class="cfg-extra"><label class="check"><input type="checkbox" data-extra="${e.id}" ${st.extras[e.id] ? 'checked' : ''}> ${esc(e.label)}</label>${e.opts ? `<select class="select" data-extra-opt="${e.id}" aria-label="Spacer thickness">${e.opts.map(([id, t]) => `<option value="${id}" ${st.extras[e.id] === id ? 'selected' : ''}>${t}</option>`).join('')}</select>` : ''}<span class="p">${WF.money(a.price * (e.per || 1))}</span></div>`; }).join('')}
    <div class="label mt-3 mb-2">Caliper colour</div>
    <div class="cfg-swatches">${Object.entries(CALIPERS).map(([k, c]) => `<div class="cfg-sw"><button type="button" class="swatch" style="background:${c}" aria-pressed="${st.caliper === c}" data-caliper="${c}" aria-label="${k} calipers"></button>${k[0].toUpperCase() + k.slice(1)}</div>`).join('')}</div>
    <p class="tiny muted">Caliper painting is quoted separately — <a class="text-link" href="brakes.html">see brakes</a>.</p>
    <div class="cfg-summary"><div><span>Wheels</span><b>${esc(st.wheel.brand)} ${esc(st.wheel.name)} · ${s.d}×${s.w} ET${s.et}</b></div><div><span>Finish</span><b>${st.wheel.real ? (TINTS.find(t => t.k === st.tint) || TINTS[0]).label : FINISHES[st.finish || st.wheel.finish].label}</b></div><div><span>Tyres</span><b>${st.tyre ? esc(st.tyre.brand + ' ' + st.tyre.name + ' · ' + st.tyreSize) : 'Keeping mine'}</b></div><div><span>Total</span><b>${WF.money(p.total)}</b></div></div>`;
}

/* ---------- interactions ---------- */
async function selectWheel(w, quiet) {
  st.wheel = w; st.sizeIdx = 0; st.rearIdx = null; st.tint = null; st.finish = null;
  const c = car();
  if (c) { const okIdx = w.sizes.findIndex(s => F.wheelSizeFit(s, c).ok); if (okIdx >= 0) st.sizeIdx = okIdx; }
  st.tyreSize = tyreSizeFor(curSize().d);
  const tiers = tyresByTier(st.tyreSize); st.tyre = (tiers.find(x => x.k === 'performance') || tiers[0] || {}).t || null;
  updateMeta(); updatePrice(); await syncStage();
  if (!quiet) { stage && stage.setView(VIEWS['three-quarter']); setTimeout(() => stage && stage.setView(VIEWS[currentView]), 900); }
}
let currentView = 'front';
const VIEWS = { front: { az: 0, el: 7, dist: 1.28 }, 'three-quarter': { az: -38, el: 10, dist: 1.3 }, side: { az: -78, el: 8, dist: 1.4 } };

body.addEventListener('click', async e => {
  const t = e.target;
  const r = t.closest('[data-range]'); if (r) { st.range = r.dataset.range; renderStep(); return; }
  const wt = t.closest('[data-wid]'); if (wt) { const w = D.allWheels.find(x => x.id === wt.dataset.wid); body.querySelectorAll('[data-wid]').forEach(b => b.setAttribute('aria-pressed', b === wt)); await selectWheel(w); return; }
  const sz = t.closest('[data-size]'); if (sz) { st.sizeIdx = +sz.dataset.size; st.rearIdx = null; st.tyreSize = tyreSizeFor(curSize().d); const tiers = tyresByTier(st.tyreSize); if (st.tyre && !tiers.find(x => x.t.id === st.tyre.id)) st.tyre = (tiers[0] || {}).t || null; renderStep(); updateMeta(); updatePrice(); syncStage(); return; }
  const tn = t.closest('[data-tint]'); if (tn) { st.tint = tn.dataset.tint || null; renderStep(); updatePrice(); syncStage(); return; }
  const fn = t.closest('[data-finish]'); if (fn) { st.finish = fn.dataset.finish; renderStep(); syncStage(); return; }
  const ty = t.closest('[data-tyre]'); if (ty) { st.tyre = ty.dataset.tyre ? D.tyres.find(x => x.id === ty.dataset.tyre) : null; renderStep(); updatePrice(); syncStage(); return; }
  const cp = t.closest('[data-caliper]'); if (cp) { st.caliper = cp.dataset.caliper; renderStep(); syncStage(); return; }
});
body.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'stagChk') { const f = F.wheelFits(st.wheel, car()); if (t.checked && f.stagger) { st.sizeIdx = sizes().indexOf(f.stagger.front); st.rearIdx = sizes().indexOf(f.stagger.rear); } else st.rearIdx = null; renderStep(); updateMeta(); updatePrice(); syncStage(); }
  if (t.dataset.extra) { const e2 = EXTRAS.find(x => x.id === t.dataset.extra); st.extras[e2.id] = t.checked ? (e2.opts ? (body.querySelector(`[data-extra-opt="${e2.id}"]`).value) : true) : null; updatePrice(); renderStep(); }
  if (t.dataset.extraOpt) { if (st.extras[t.dataset.extraOpt]) st.extras[t.dataset.extraOpt] = t.value; updatePrice(); renderStep(); }
});
document.querySelectorAll('.cfg-steps [data-step]').forEach(b => b.addEventListener('click', () => { st.step = +b.dataset.step; renderStep(); }));
$('#prevBtn').addEventListener('click', () => { if (st.step > 0) { st.step--; renderStep(); } });
$('#nextBtn').addEventListener('click', () => {
  if (st.step < 4) { st.step++; renderStep(); return; }
  const s = curSize(), p = price();
  WF.quote.add({ key: `set:${st.wheel.id}:${s.d}:${st.tyre ? st.tyre.id : 'none'}`, type: 'set', id: st.wheel.id, name: `${st.wheel.brand} ${st.wheel.name} ${s.d}" set${st.tyre ? ' + ' + st.tyre.brand + ' ' + st.tyre.name : ''}`, price: p.total, qty: 1, img: st.wheel.render, meta: `${s.w}J ET${s.et}${st.tyreSize && st.tyre ? ' · ' + st.tyreSize : ''} · fitted & balanced` });
  WF.toast('Your set is in your quote', { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
});

// top actions
$('#aCompare').addEventListener('click', () => { if (!st.wheel) return; WF.compare.toggle({ key: 'wheel:' + st.wheel.id, type: 'wheel', id: st.wheel.id }); updateMeta(); });
$('#aSave').addEventListener('click', () => {
  if (!st.wheel) return;
  const s = curSize();
  const a = WF.store.get('savedBuilds', []);
  let thumb = null; try { thumb = stage ? stage.snapshot('image/jpeg') : null; } catch (e) { }
  if (thumb) { const im = new Image(); im.src = thumb; }
  a.unshift({ id: 'b' + Date.now(), wheel: st.wheel.id, name: `${st.wheel.brand} ${st.wheel.name}`, size: s.d, width: s.w, et: s.et, tint: st.tint, finish: st.finish, tyre: st.tyre && st.tyre.id, tyreSize: st.tyreSize, extras: st.extras, caliper: st.caliper, total: price().total, car: car() ? car().label : null, at: Date.now() });
  WF.store.set('savedBuilds', a.slice(0, 10));
  WF.toast('Build saved to your Garage', { icon: 'save', link: 'garage.html#builds', linkText: 'Garage' });
});
$('#aFull').addEventListener('click', () => { const el = $('#cfg'); if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => WF.toast('Full screen isn’t available here', { icon: 'info' })); else WF.toast('Full screen isn’t available here', { icon: 'info' }); });
document.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('[data-view]').forEach(x => x.setAttribute('aria-pressed', x === b));
  currentView = b.dataset.view; if (stage) { stage.userInteracted = false; stage.setView(VIEWS[currentView]); }
}));
$('#explodeBtn').addEventListener('click', e => {
  const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on);
  if (!stage) return; stage.setExplode(on ? 1 : 0); if (on) { stage.userInteracted = false; stage.setView({ az: -62, el: 12, dist: 1.75 }); } else stage.setView(VIEWS[currentView]);
  $('#labels').classList.toggle('show', on);
});
$('#spinBtn').addEventListener('click', e => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); stage && stage.set({ spin: on ? 1.6 : 0 }); });
WF.on('car', () => { if (!st.wheel) return; const c = car(); if (c) { const okIdx = sizes().findIndex(s => F.wheelSizeFit(s, c).ok); if (okIdx >= 0) st.sizeIdx = okIdx; } st.tyreSize = tyreSizeFor(curSize().d); renderStep(); updateMeta(); updatePrice(); syncStage(); });

/* explode labels */
function drawLabels() {
  const L = $('#labels'); if (!stage || !L.classList.contains('show')) return;
  const a = stage.getAnchors();
  L.innerHTML = a.map(p => `<div class="wheel-label" style="left:${p.x}px;top:${p.y}px"><i></i><span>${esc(p.label)}</span></div>`).join('');
}

/* ---------- boot ---------- */
const q = new URLSearchParams(location.search);
const startId = q.get('wheel');
let first = D.allWheels.find(w => w.id === startId) || null;
if (!first) { const c = car(); first = (c && D.wheels.find(w => F.wheelFits(w, c).status === 'fits')) || D.wheels.find(w => w.id === 'rally-mesh'); }
st.range = first.range === 'order' ? 'order' : 'instore';
await selectWheel(first, true);
renderStep();

if (webglOK()) {
  try {
    const s = curSize();
    stage = await WheelStage.create($('#stage'), {
      size: s.d, width: s.w, faceImage: first.real ? first.render.replace('/cut/', '/face/').replace(/\.webp$/, '.png') : null, style: first.style, finish: first.finish, lip: first.lip || null,
      caliper: st.caliper, pedestal: true, controls: true, zoom: true, view: VIEWS.front, capture: true,
      tyreBrand: st.tyre ? st.tyre.brand.toUpperCase() : 'WHEEL FREAKZ', tyreModel: st.tyre ? st.tyre.name.toUpperCase() : 'SPORT', lugs: car() ? car().lugs : 5,
    });
    await syncStage();
    stage.onFrame = () => { if ($('#labels').classList.contains('show')) drawLabels(); };
  } catch (e) { console.error(e); WF.toast('3D preview unavailable on this device — showing the photo', { icon: 'info' }); }
} else {
  $('.cfg-hint').textContent = '3D needs WebGL — showing the real photo';
}
