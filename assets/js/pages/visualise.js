/* Visualise On My Car — photo try-on */
(function () {
  const WF = window.WF, F = window.WFFit, D = window.WF_DATA;
  const $ = s => document.querySelector(s);
  const esc = WF.esc;

  // Real side-profile photos from the Wheel Freakz bays. Tyres hand-measured on a zoomed grid:
  // x, rx = % of photo width; y, ry = % of photo height (outer tyre edge); kf = wheel-face width/height (camera angle)
  const SAMPLES = [
    { id: 'm135i', img: 'assets/img/builds/m135i-blue-side.jpg', sm: 'assets/img/builds/m135i-blue-side-sm.jpg', car: '2015 BMW 1 Series M135i', label: 'BMW M135i', w: [{ x: 19.55, y: 64.5, rx: 8.1, ry: 9.9, kf: 1 }, { x: 84.15, y: 64.4, rx: 6.75, ry: 8.8, kf: 0.84 }] },
    { id: 'golf7', img: 'assets/img/builds/golf7-red-side.jpg', sm: 'assets/img/builds/golf7-red-side-sm.jpg', car: '2016 Volkswagen Golf GTI', label: 'VW Golf 7 GTI', w: [{ x: 26.5, y: 62.45, rx: 6.0, ry: 8.15, kf: 0.97 }, { x: 80.25, y: 62.4, rx: 5.65, ry: 7.9, kf: 0.92 }] },
    { id: 'f20', img: 'assets/img/builds/f20-white-side.jpg', sm: 'assets/img/builds/f20-white-side-sm.jpg', car: '2017 BMW 1 Series 118i', label: 'BMW 1 Series', w: [{ x: 26.95, y: 60.8, rx: 5.6, ry: 8.0, kf: 0.95 }, { x: 80.2, y: 60.9, rx: 5.4, ry: 7.3, kf: 0.97 }] },
    { id: 'jetta3', img: 'assets/img/builds/jetta3-white-side.jpg', sm: 'assets/img/builds/jetta3-white-side-sm.jpg', car: '1998 Volkswagen Jetta', label: 'VW Jetta 3', w: [{ x: 24.65, y: 57.9, rx: 5.95, ry: 8.8, kf: 0.98 }, { x: 81.65, y: 57.7, rx: 6.7, ry: 8.8, kf: 1 }] },
    { id: 'golf2', img: 'assets/img/builds/golf2-white-side.jpg', sm: 'assets/img/builds/golf2-white-side-sm.jpg', car: '1990 Volkswagen Golf Mk2 GTI', label: 'VW Golf 2', w: [{ x: 24.85, y: 60.75, rx: 6.05, ry: 7.45, kf: 1.08 }, { x: 74.7, y: 60.85, rx: 5.7, ry: 6.85, kf: 1.15 }] },
  ];
  const RIDE = [{ mm: 0, t: 'Stock' }, { mm: 35, t: 'Springs −35 mm' }, { mm: 60, t: 'Coilovers −60 mm' }];

  const st = { photo: null, W: 0, H: 0, pos: [], car: null, list: [], wheel: null, wimg: null, size: 19, ride: 0, edit: false, ba: false, baPos: 50, look: 'All', sample: null, mode: 'photo', prevCar: null };
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const imgCache = new Map();
  const loadImg = src => { if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; })); return imgCache.get(src); };

  /* ---------- steps ---------- */
  const HINTS = ['Add a side photo of your car', 'Check the wheel circles', 'Pick a wheel that fits', 'Tune it, save it, book it'];
  function step(n) {
    $('#stepNum').textContent = '0' + n; $('#stepHint').textContent = HINTS[n - 1];
    $('#pb').style.width = (n / 4 * 100) + '%'; $('#pbU').style.width = Math.min(100, (n + 1) / 4 * 100) + '%';
  }

  /* ---------- samples ---------- */
  $('#sampleRow').innerHTML = SAMPLES.map(s => `<button class="vz-sample" type="button" data-sample="${s.id}" aria-label="Try with ${esc(s.label)} photo"><img src="${s.sm}" alt="${esc(s.label)} side profile in the Wheel Freakz bay" loading="lazy"><span>${esc(s.label)}</span></button>`).join('');
  $('#sampleRow').addEventListener('click', e => { const b = e.target.closest('[data-sample]'); if (b) useSample(SAMPLES.find(s => s.id === b.dataset.sample)); });

  async function useSample(s) {
    document.querySelectorAll('.vz-sample').forEach(b => b.classList.toggle('is-active', b.dataset.sample === s.id));
    st.sample = s;
    const img = await loadImg(s.img);
    setPhoto(img);
    st.pos = s.w.map(p => ({ x: p.x / 100 * st.W, y: p.y / 100 * st.H, r: p.rx / 100 * st.W, ry: p.ry / 100 * st.H, kf: p.kf }));
    measureScene();
    const car = F.parse(s.car);
    setCar(car && !car.partial ? car : WF.garage.get(), true);
    afterPositions();
  }

  /* ---------- photo input ---------- */
  const file = $('#file'), drop = $('#drop');
  file.addEventListener('change', () => { if (file.files[0]) readFile(file.files[0]); file.value = ''; });
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f && f.type.startsWith('image/')) readFile(f); });
  function readFile(f) { const r = new FileReader(); r.onload = () => loadFromURL(r.result); r.readAsDataURL(f); }
  async function loadFromURL(url) {
    const img = await loadImg(url);
    st.sample = null; document.querySelectorAll('.vz-sample').forEach(b => b.classList.remove('is-active'));
    setPhoto(img);
    $('#scan').hidden = false;
    await new Promise(r => setTimeout(r, 900));
    st.pos = detect(img).map(p => ({ ...p, ry: p.r, kf: 1 }));
    measureScene();
    $('#scan').hidden = true;
    setCar(st.car || WF.garage.get(), false);
    afterPositions();
    if (!st.car) WF.toast('Which car is this? Pick it so we only show wheels that fit.', { icon: 'car' });
    setEdit(true);
    WF.toast('Drag the circles onto your wheels if they’re off', { icon: 'info' });
  }

  function setPhoto(img) {
    const max = 1600, k = Math.min(1, max / img.naturalWidth);
    st.photo = img; st.W = Math.round(img.naturalWidth * k); st.H = Math.round(img.naturalHeight * k);
    cv.width = st.W; cv.height = st.H; cv.hidden = false;
    $('#stage').style.aspectRatio = `${st.W} / ${st.H}`;
    drop.hidden = true; $('#handles').hidden = false;
    step(2);
  }

  /* ---------- wheel auto-detect (darkness heuristic) ---------- */
  function detect(img) {
    const w = 240, h = Math.round(img.naturalHeight / img.naturalWidth * w);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(img, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data;
    const dark = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) { const l = 0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]; dark[i] = l < 60 ? 1 : l < 90 ? 0.4 : 0; }
    const y0 = Math.round(h * 0.42), y1 = Math.round(h * 0.92);
    const col = new Float32Array(w);
    for (let xx = 0; xx < w; xx++) for (let yy = y0; yy < y1; yy++) col[xx] += dark[yy * w + xx];
    const win = Math.round(w * 0.12), sm = new Float32Array(w);
    for (let xx = 0; xx < w; xx++) { let s = 0; for (let k = -win >> 1; k <= win >> 1; k++) s += col[Math.min(w - 1, Math.max(0, xx + k))]; sm[xx] = s; }
    const peak = (a, b) => { let bi = a, bv = -1; for (let xx = a; xx < b; xx++) if (sm[xx] > bv) { bv = sm[xx]; bi = xx; } return bi; };
    const out = [];
    [[0.06, 0.48], [0.52, 0.94]].forEach(([a, b]) => {
      const cx = peak(Math.round(w * a), Math.round(w * b));
      const row = new Float32Array(h);
      for (let yy = y0; yy < y1; yy++) for (let k = -6; k <= 6; k++) row[yy] += dark[yy * w + Math.min(w - 1, Math.max(0, cx + k))];
      let sy = 0, sw = 0; for (let yy = y0; yy < y1; yy++) { sy += yy * row[yy]; sw += row[yy]; }
      const cy = sw ? sy / sw : h * 0.62;
      const rr = Math.round(cy); let L = cx, R = cx;
      while (L > cx - w * 0.12 && (dark[rr * w + L] > 0 || dark[rr * w + L - 1] > 0 || dark[rr * w + L - 3] > 0)) L--;
      while (R < cx + w * 0.12 && (dark[rr * w + R] > 0 || dark[rr * w + R + 1] > 0 || dark[rr * w + R + 3] > 0)) R++;
      let r = (R - L) / 2; r = Math.max(w * 0.045, Math.min(w * 0.1, r || w * 0.065));
      const k = st.W / w;
      out.push({ x: cx * k, y: cy * k, r: r * k });
    });
    return out;
  }

  /* ---------- car ---------- */
  function setCar(car, fromSample) {
    st.car = car || null;
    const line = $('#carLine');
    if (!car) { line.innerHTML = `<span class="muted">No car picked yet.</span>`; $('#pickCar').textContent = 'Pick my car'; buildList(); return; }
    line.innerHTML = `${esc(car.label)}${car.variant && !car.label.includes(car.variant.split(' ')[0]) ? ` <span class="muted">${esc(car.variant)}</span>` : car.variant ? ` <span class="muted">${esc(car.variant.replace(car.model || '', '').trim())}</span>` : ""}<small>${esc(car.gen)} · ${esc(car.pcd)} · CB ${car.cb} · ${esc(car.front.tyre)}${fromSample ? ' · sample photo' : ''}</small>`;
    $('#pickCar').textContent = 'Change car';
    const b = $('#carBadge'); b.hidden = false; b.innerHTML = `<i></i>${esc(car.short)}`;
    const dmin = Math.max(15, Math.min(car.dia[0], 23)), dmax = Math.max(dmin, Math.min(car.dia[1], 23));
    const sz = $('#size'); sz.min = dmin; sz.max = dmax;
    st.size = Math.min(dmax, Math.max(dmin, car.front.d + (car.front.d < dmax ? 1 : 0)));
    sz.value = st.size; $('#sizeVal').textContent = st.size + '"';
    buildList();
  }
  $('#pickCar').addEventListener('click', () => WF.openGarage(car => { setCar(car, false); render(); }));

  /* ---------- wheel list (only real in-store wheels with cut-outs) ---------- */
  function nearMiss(w, car) {
    const f = F.wheelFits(w, car); if (f.status === 'fits') return null;
    const s = f.sizes.find(x => x.reasons.filter(r => !r.ok).every(r => r.k === 'Offset') && Math.min(Math.abs(x.size.et - car.et[0]), Math.abs(x.size.et - car.et[1])) <= 12);
    return s ? s.size : null;
  }
  function buildList() {
    const real = D.wheels.filter(w => w.real);
    let list = [], near = false;
    if (st.car && st.mode === '3d') {
      // 3D: every in-store wheel offered in the M4's bolt pattern at 18"+, fit tagged honestly
      list = real.filter(w => w.sizes.some(z => z.d >= 18 && z.pcd.includes(st.car.pcd))).map(w => ({ w, fit: F.wheelFits(w, st.car), any: true }));
    } else if (st.car) {
      list = real.map(w => ({ w, fit: F.wheelFits(w, st.car) })).filter(x => x.fit.status === 'fits');
      if (!list.length) { near = true; list = real.map(w => ({ w, near: nearMiss(w, st.car) })).filter(x => x.near); }
    }
    st.list = list;
    const looks = ['All', ...new Set(list.map(x => x.w.look))];
    if (!looks.includes(st.look)) st.look = 'All';
    $('#lookSeg').innerHTML = looks.map(l => `<button type="button" aria-pressed="${l === st.look}" data-look="${esc(l)}">${esc(l)}</button>`).join('');
    const shown = list.filter(x => st.look === 'All' || x.w.look === st.look);
    $('#fitCount').textContent = st.car ? (st.mode === '3d' ? `${list.length} in 5x112` : near ? 'Stance options' : `${list.length} fit`) : '—';
    $('#fitCount').className = 'badge ' + (near ? 'badge-warn' : list.length ? 'badge-fit' : '');
    const lw = $('#wheelList');
    if (!st.car) { lw.innerHTML = `<div class="vz-empty">Pick your car and we’ll only show wheels that fit it.</div>`; return; }
    if (!list.length) { lw.innerHTML = `<div class="vz-empty">None of our in-store wheels pass the strict PCD, bore, size and offset check for a ${esc(st.car.short)}. Our team fits special-order wheels made to your exact spec — <a class="text-link" href="contact.html">chat to us</a> or <button class="text-link" data-open-ai="Wheels for my ${esc(st.car.label)}">Ask Freakz</button>.</div>`; return; }
    lw.innerHTML = (near ? `<div class="vz-empty" style="grid-column:1/-1">No wheel sits inside the ${esc(st.car.short)}’s safe ET${st.car.et[0]}–${st.car.et[1]} range. These are within 12 mm — popular on stance builds, but our team must check arch clearance in person.</div>` : '') +
      shown.map(x => `<button type="button" class="vz-wheel" role="option" aria-selected="${st.wheel && st.wheel.id === x.w.id}" data-wid="${x.w.id}"><img src="${x.w.render}" alt="${esc(x.w.name)} — ${esc(x.w.colour)}" loading="lazy">${x.near ? `<em class="near">ET${x.near.et}</em>` : x.any && x.fit.status !== 'fits' ? '<em class="near">Stance</em>' : ''}<span>${esc(x.w.name)}</span></button>`).join('');
  }
  $('#lookSeg').addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (!b) return; st.look = b.dataset.look; buildList(); });
  $('#wheelList').addEventListener('click', async e => {
    const b = e.target.closest('[data-wid]'); if (!b) return;
    await pickWheel(D.wheels.find(w => w.id === b.dataset.wid));
  });
  async function pickWheel(w) {
    st.wheel = w; st.wimg = await loadImg(w.render);
    document.querySelectorAll('.vz-wheel').forEach(x => x.setAttribute('aria-selected', x.dataset.wid === w.id));
    const ok = st.car ? F.wheelFits(w, st.car).okSizes.map(s => s.size.d) : [];
    const sizes = ok.length ? ok : w.sizes.map(s => s.d);
    const sz = $('#size');
    if (!sizes.includes(st.size)) { st.size = Math.max(+sz.min, Math.min(+sz.max, sizes[sizes.length - 1])); sz.value = st.size; $('#sizeVal').textContent = st.size + '"'; }
    if (st.edit) setEdit(false);
    updatePrice(); step(4); render(); spinIn(); if (st.mode === '3d') apply3d();
  }
  function spinIn() { if (WF.reduce) return; const t0 = performance.now(); const go = t => { st.spin = Math.max(0, 1 - (t - t0) / 700); render(); if (st.spin > 0) requestAnimationFrame(go); }; requestAnimationFrame(go); }

  function offered(w, d) { return w.sizes.find(s => s.d === d); }
  function updateCap() {
    const cap = $('#vzCap'); if (!cap) return;
    if (!st.wheel || !st.photo) { cap.hidden = true; return; }
    const s = offered(st.wheel, st.size);
    const ok = st.car && s ? F.wheelSizeFit(s, st.car).ok : null;
    cap.hidden = false;
    cap.innerHTML = `<img src="${st.wheel.render}" alt=""><div><b>${esc(st.wheel.name)} · ${st.size}"</b><small>${esc(st.wheel.colour)}${s ? ` · ${s.w}J ET${s.et}` : ''} · ${esc(RIDE[st.ride].t)}</small></div>` +
      (st.car ? `<span class="fit ${ok ? '' : 'warn'}">${ok ? '✓ Fits your ' + esc(st.car.short) : s ? 'Check with our team' : 'Not offered in ' + st.size + '"'}</span>` : '');
  }
  function updatePrice() {
    updateCap();
    if (!st.wheel) { $('#priceVal').textContent = '—'; return; }
    const s = offered(st.wheel, st.size) || st.wheel.sizes[0];
    $('#priceVal').textContent = WF.money(s.p * 4);
    WFX.pop($('#priceVal'));
    const q = new URLSearchParams({ service: 'wheel-fitment', wheel: st.wheel.id, size: st.size });
    $('#bookBtn').href = `book.html?${q}`;
    const qb = $('#quoteBtn');
    if (qb) { qb.disabled = false; qb.dataset.addQuote = JSON.stringify({ key: `wheel:${st.wheel.id}:${s.d}`, type: 'wheel', id: st.wheel.id, name: `${st.wheel.brand} ${st.wheel.name} ${s.d}"`, price: s.p, qty: 4, img: st.wheel.render, meta: `Set of 4 · ${s.d}×${s.w}J · seen on my car in the visualiser` }); }
  }

  function afterPositions() { renderHandles(); render(); step(st.car ? 3 : 2); if (st.car) step(3); }

  /* ---------- render ---------- */
  // scene tone: brightness + colour of the photo around each wheel, used to light the new wheel like the photo
  function measureScene() {
    if (!st.photo || !st.pos.length) return;
    const w = 200, h = Math.round(st.H / st.W * w), c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(st.photo, 0, 0, w, h);
    const k = w / st.W;
    st.tone = st.pos.map(p => {
      const bx = Math.max(0, Math.round((p.x - p.r * 1.8) * k)), by = Math.max(0, Math.round((p.y - p.ry * 1.8) * k));
      const bw = Math.min(w - bx, Math.round(p.r * 3.6 * k)), bh = Math.min(h - by, Math.round(p.ry * 3.6 * k));
      const d = x.getImageData(bx, by, Math.max(1, bw), Math.max(1, bh)).data; let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      r /= n; g /= n; b /= n; const L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
      return { r, g, b, L };
    });
  }
  const wheelLayer = document.createElement('canvas'), wl = wheelLayer.getContext('2d');
  function litWheel(wimg, size, tone, ang) {
    // the cut-out lit to match the photo: exposure, colour cast, top light, bottom shade, lip occlusion
    const S = Math.max(64, Math.min(900, Math.round(size)));
    wheelLayer.width = wheelLayer.height = S;
    wl.clearRect(0, 0, S, S);
    wl.save(); wl.translate(S / 2, S / 2); wl.rotate(ang); wl.drawImage(wimg, -S / 2, -S / 2, S, S); wl.restore();
    wl.globalCompositeOperation = 'source-atop';
    const L = tone ? tone.L : 0.5, ex = Math.max(-0.22, Math.min(0.12, (L - 0.5) * 0.55));
    wl.fillStyle = ex < 0 ? `rgba(0,0,0,${-ex})` : `rgba(255,255,255,${ex})`; wl.fillRect(0, 0, S, S);
    if (tone) { wl.fillStyle = `rgba(${tone.r | 0},${tone.g | 0},${tone.b | 0},.10)`; wl.fillRect(0, 0, S, S); }
    const g = wl.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(0,0,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,.34)');
    wl.fillStyle = g; wl.fillRect(0, 0, S, S);
    const o = wl.createRadialGradient(S / 2, S / 2, S * 0.4, S / 2, S / 2, S / 2);
    o.addColorStop(0, 'rgba(0,0,0,0)'); o.addColorStop(0.93, 'rgba(0,0,0,0)'); o.addColorStop(1, 'rgba(0,0,0,.22)');
    wl.fillStyle = o; wl.fillRect(0, 0, S, S);
    wl.globalCompositeOperation = 'source-over';
    return wheelLayer;
  }
  function drawTyre(c, p, R, RY) {
    // new low-profile tyre over the original: dark rubber, sidewall sheen up top, darker toward the ground
    c.save(); c.translate(p.x, p.y); c.scale(R / RY, 1);
    const g = c.createRadialGradient(0, -RY * 0.12, RY * 0.5, 0, 0, RY);
    g.addColorStop(0, '#1a1b1e'); g.addColorStop(0.82, '#161719'); g.addColorStop(0.95, '#0f1012'); g.addColorStop(1, '#0a0a0b');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, RY, 0, Math.PI * 2); c.fill();
    const sh = c.createLinearGradient(0, -RY, 0, RY);
    sh.addColorStop(0, 'rgba(255,255,255,.07)'); sh.addColorStop(0.35, 'rgba(255,255,255,.02)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = sh; c.beginPath(); c.arc(0, 0, RY, 0, Math.PI * 2); c.fill();
    c.lineWidth = Math.max(1, RY * 0.012); c.strokeStyle = 'rgba(255,255,255,.06)';
    c.beginPath(); c.arc(0, 0, RY * 0.965, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.restore();
  }
  function drawScene(c, wheel, wimg, opts = {}) {
    const W = st.W, H = st.H; c.clearRect(0, 0, W, H);
    c.drawImage(st.photo, 0, 0, W, H);
    if (!st.pos.length) return;
    const mm = RIDE[st.ride].mm;
    const ODmm = st.car ? F.tyreDiameter(F.parseTyre(st.car.front.tyre)) : 640;
    const ry0 = st.pos.reduce((a, p) => a + (p.ry || p.r), 0) / st.pos.length;
    const dropPx = mm * (ry0 * 2) / ODmm;
    if (dropPx > 0) {
      const sill = Math.min(H, Math.max(...st.pos.map(p => p.y)) + ry0 * 0.05);
      c.drawImage(st.photo, 0, 0, st.photo.naturalWidth, st.photo.naturalHeight * sill / H, 0, dropPx, W, sill);
    }
    if (!wheel || !wimg) return;
    st.pos.forEach((p, i) => {
      const RY = (p.ry || p.r) * 1.025, R = p.r * 1.025;
      // ground contact shadow
      const cs = c.createRadialGradient(p.x, p.y + RY * 0.98, 0, p.x, p.y + RY * 0.98, R * 1.05);
      cs.addColorStop(0, 'rgba(0,0,0,.55)'); cs.addColorStop(1, 'rgba(0,0,0,0)');
      c.save(); c.translate(0, p.y + RY * 0.98); c.scale(1, 0.12); c.translate(0, -(p.y + RY * 0.98)); c.fillStyle = cs; c.fillRect(p.x - R * 1.1, p.y + RY * 0.98 - R * 1.1, R * 2.2, R * 2.2); c.restore();
      drawTyre(c, p, R, RY);
      // wheel face: rim + lip at true scale for this tyre (same overall diameter), drawn in the photo's perspective
      const face = Math.min(0.92, ((st.size + 2) * 25.4) / ODmm);
      const fy = (p.ry || p.r) * face / 0.97, fx = fy * (p.kf || 1);
      const ang = (i ? 0.6 : 0.2) + (st.spin || 0) * Math.PI * 1.5;
      const layer = litWheel(wimg, fy * 2, st.tone && st.tone[i], ang);
      c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = fy * 0.06; c.shadowOffsetY = fy * 0.02;
      c.drawImage(layer, p.x - fx, p.y - fy, fx * 2, fy * 2); c.restore();
      // wheel-arch shadow across the top of tyre and wheel
      c.save(); c.beginPath(); c.ellipse(p.x, p.y, R, RY, 0, 0, Math.PI * 2); c.clip();
      const sg = c.createLinearGradient(p.x, p.y - RY, p.x, p.y - RY * 0.35);
      sg.addColorStop(0, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sg; c.fillRect(p.x - R, p.y - RY, R * 2, RY * 0.7); c.restore();
    });
  }
  function render() {
    if (!st.photo) return;
    drawScene(ctx, st.wheel, st.wimg);
    if (st.ba && st.wheel) {
      const x = st.W * st.baPos / 100;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, st.H); ctx.clip(); ctx.drawImage(st.photo, 0, 0, st.W, st.H); ctx.restore();
      $('#baLine').style.left = st.baPos + '%';
    }
  }

  /* ---------- handles (fine-tune circles) ---------- */
  function renderHandles() {
    const hv = $('#handles');
    hv.innerHTML = st.pos.map((p, i) => `<div class="vz-handle" data-i="${i}" data-label="${i ? 'Right wheel' : 'Left wheel'}" role="slider" aria-label="${i ? 'Right' : 'Left'} wheel position" tabindex="0"><span class="rs" data-rs="${i}" aria-hidden="true"></span></div>`).join('');
    placeHandles();
  }
  function placeHandles() {
    document.querySelectorAll('.vz-handle').forEach(h => {
      const p = st.pos[+h.dataset.i];
      h.style.left = (p.x / st.W * 100) + '%'; h.style.top = (p.y / st.H * 100) + '%';
      h.style.width = (p.r * 2.07 / st.W * 100) + '%'; h.style.height = ((p.ry || p.r) * 2.07 / st.H * 100) + '%';
      h.style.display = st.edit ? '' : 'none';
    });
  }
  function setEdit(on) { st.edit = on; $('#editBtn').setAttribute('aria-pressed', on); $('#handles').classList.toggle('dim', on); placeHandles(); }
  $('#editBtn').addEventListener('click', () => { if (st.photo) setEdit(!st.edit); });
  (function bindDrag() {
    const hv = $('#handles'); let drag = null;
    hv.addEventListener('pointerdown', e => {
      const h = e.target.closest('.vz-handle'); if (!h) return;
      const rect = hv.getBoundingClientRect(), k = st.W / rect.width;
      drag = { i: +h.dataset.i, rs: !!e.target.closest('[data-rs]'), sx: e.clientX, sy: e.clientY, p: { ...st.pos[+h.dataset.i] }, k };
      h.setPointerCapture(e.pointerId); e.preventDefault();
    });
    hv.addEventListener('pointermove', e => {
      if (!drag) return; const p = st.pos[drag.i];
      if (drag.rs) { const nr = Math.max(st.W * 0.03, drag.p.r + (e.clientX - drag.sx) * drag.k); p.ry = (drag.p.ry || drag.p.r) * nr / drag.p.r; p.r = nr; }
      else { p.x = drag.p.x + (e.clientX - drag.sx) * drag.k; p.y = drag.p.y + (e.clientY - drag.sy) * drag.k; }
      placeHandles(); render();
    });
    hv.addEventListener('pointerup', () => { if (drag) measureScene(); drag = null; });
    hv.addEventListener('keydown', e => {
      const h = e.target.closest('.vz-handle'); if (!h) return; const p = st.pos[+h.dataset.i]; const s = e.shiftKey ? 10 : 2;
      const m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (m) { e.preventDefault(); p.x += m[0]; p.y += m[1]; placeHandles(); render(); }
      if (e.key === '+' || e.key === '=') { const k = (p.r + s) / p.r; p.r *= k; p.ry = (p.ry || p.r) * k; placeHandles(); render(); }
      if (e.key === '-') { const k = Math.max(10, p.r - s) / p.r; p.r *= k; p.ry = (p.ry || p.r) * k; placeHandles(); render(); }
    });
  })();

  /* ---------- tune controls ---------- */
  $('#size').addEventListener('input', e => {
    st.size = +e.target.value; $('#sizeVal').textContent = st.size + '"';
    if (st.wheel && !offered(st.wheel, st.size)) WF.toast(`${esc(st.wheel.name)} isn’t offered in ${st.size}" — preview only`, { icon: 'info', ms: 2200 });
    updatePrice(); render(); if (st.mode === '3d') apply3d();
  });
  $('#ride').addEventListener('input', e => { st.ride = +e.target.value; $('#rideVal').textContent = RIDE[st.ride].t; WFX.pop($('#rideVal')); updateCap(); render(); if (car3d) car3d.setDrop(RIDE[st.ride].mm); });
  $('#baBtn').addEventListener('click', () => {
    if (!st.wheel) { WF.toast('Pick a wheel first', { icon: 'info' }); return; }
    st.ba = !st.ba; $('#baBtn').setAttribute('aria-pressed', st.ba); $('#ba').hidden = !st.ba; if (st.ba) setEdit(false); render();
  });
  $('#baRange').addEventListener('input', e => { st.baPos = +e.target.value; render(); });

  /* ---------- actions ---------- */
  function snapshot(maxW = 1200, type = 'image/jpeg', q = 0.86) {
    const src = st.mode === '3d' && car3d ? car3d.renderer.domElement : cv, SW = src.width, SH = src.height;
    const k = Math.min(1, maxW / SW), c = document.createElement('canvas'); c.width = Math.round(SW * k); c.height = Math.round(SH * k);
    const x = c.getContext('2d'); x.drawImage(src, 0, 0, c.width, c.height);
    // watermark
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, c.height - 34, c.width, 34);
    x.fillStyle = '#fff'; x.font = 'italic 700 16px "Barlow Condensed", sans-serif'; x.textBaseline = 'middle';
    x.fillText(`WHEEL FREAKZ · ${st.wheel ? st.wheel.name.toUpperCase() + ' ' + st.size + '"' : ''} · DIGITAL PREVIEW`, 14, c.height - 17);
    return c.toDataURL(type, q);
  }
  $('#saveBtn').addEventListener('click', () => {
    if (!st.wheel) { WF.toast('Pick a wheel first', { icon: 'info' }); return; }
    const a = WF.store.get('tryons', []);
    a.unshift({ id: 'try-' + Date.now(), wheel: st.wheel.id, name: st.wheel.name, size: st.size, ride: RIDE[st.ride].t, car: st.car ? st.car.label : 'My car', thumb: snapshot(520, 'image/jpeg', 0.7), at: Date.now() });
    try { WF.store.set('tryons', a.slice(0, 8)); WF.toast('Saved to your Garage', { icon: 'save', link: 'garage.html#tryons', linkText: 'Garage' }); }
    catch (e) { WF.toast('Storage is full — remove an old try-on in your Garage', { icon: 'alert' }); }
  });
  $('#shareBtn').addEventListener('click', async () => {
    if (!st.wheel) { WF.toast('Pick a wheel first', { icon: 'info' }); return; }
    const url = snapshot(1600);
    const blob = await (await fetch(url)).blob();
    const f = new File([blob], `wheel-freakz-${st.wheel.id}-${st.size}.jpg`, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: 'My Wheel Freakz preview', text: `${st.wheel.name} ${st.size}" on my ${st.car ? st.car.short : 'car'}` }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); WF.toast('Image downloaded', { icon: 'check' });
  });
  $('#newBtn').addEventListener('click', () => file.click());

  // compare
  $('#cmpBtn').addEventListener('click', () => {
    if (!st.wheel || st.list.length < 2) { WF.toast(st.wheel ? 'Only one wheel fits — nothing to compare yet' : 'Pick a wheel first', { icon: 'info' }); return; }
    const sel = $('#selB'); sel.innerHTML = st.list.filter(x => x.w.id !== st.wheel.id).map(x => `<option value="${x.w.id}">${esc(x.w.name)} — ${esc(x.w.colour)}</option>`).join('');
    $('#compare').hidden = false; drawCompare(); $('#compare').scrollIntoView({ behavior: WF.reduce ? 'auto' : 'smooth', block: 'start' });
  });
  $('#selB').addEventListener('change', drawCompare);
  $('#cmpClose').addEventListener('click', () => { $('#compare').hidden = true; });
  async function drawCompare() {
    const B = D.wheels.find(w => w.id === $('#selB').value); if (!B) return;
    const bimg = await loadImg(B.render);
    [['#cvA', st.wheel, st.wimg, '#capA'], ['#cvB', B, bimg, '#capB']].forEach(([id, w, im, cap]) => {
      const c = $(id); c.width = st.W; c.height = st.H; const x = c.getContext('2d'); drawScene(x, w, im);
      $(cap).innerHTML = `${esc(w.name)} <span class="muted">· ${st.size}" · ${esc(w.colour)} · from ${WF.money((offered(w, st.size) || w.sizes[0]).p * 4)}/set</span>`;
    });
  }

  /* ---------- 3D car mode (BMW M4 G82) ---------- */
  let car3d = null, car3dLoading = null;
  const M4 = '2024 BMW M4 Competition';
  const PAINT_SW = [['Portimao Blue', '#1c4fa8'], ['Isle of Man Green', '#0f3d2e'], ['Sao Paulo Yellow', '#e8b90c'], ['Brooklyn Grey', '#8a8f94'], ['Alpine White', '#eef0f2'], ['Black Sapphire', '#0c0d10'], ['Freakz Red', '#b80500']];
  $('#paints').innerHTML = PAINT_SW.map(([n, c], i) => `<button type="button" style="background:${c}" aria-pressed="${i === 0}" aria-label="${esc(n)}" title="${esc(n)}" data-paint="${c}"></button>`).join('');
  $('#paints').addEventListener('click', e => { const b = e.target.closest('[data-paint]'); if (!b || !car3d) return; car3d.setPaint(b.dataset.paint); $('#paints').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  document.querySelector('.vz-views').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b || !car3d) return; car3d.view(b.dataset.view); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  document.querySelector('.vz-modes').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) setMode(b.dataset.mode); });

  async function ensure3d() {
    if (car3d) return car3d;
    if (!car3dLoading) car3dLoading = (async () => {
      const { CarStage } = await import('../car3d.js?v=20261212');
      const dark = document.documentElement.getAttribute('data-theme') !== 'light';
      car3d = await CarStage.create($('#car3d'), { paint: PAINT_SW[0][1], dark });
      $('#load3d').classList.add('is-done');
      return car3d;
    })().catch(err => { $('#load3d').innerHTML = '<b>3D needs WebGL — use the photo try-on instead.</b>'; throw err; });
    return car3dLoading;
  }
  async function setMode(m) {
    if (m === st.mode) return;
    st.mode = m;
    document.querySelectorAll('.vz-modes [data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
    const is3d = m === '3d';
    $('#stage').hidden = is3d; $('#stage3d').hidden = !is3d; $('#samples').hidden = is3d;
    if (is3d) {
      st.prevCar = st.car;
      const car = F.parse(M4); setCar(car, false);
      $('#carLine').insertAdjacentHTML('beforeend', '<small>3D model · wheels shown at true size, width and offset</small>');
      step(3);
      try { await ensure3d(); } catch (e) { return; }
      car3d.setDrop(RIDE[st.ride].mm);
      if (!st.wheel || !st.list.find(x => x.w.id === st.wheel.id)) { const first = st.list[0]; if (first) await pickWheel(first.w); }
      else apply3d();
    } else {
      setCar(st.prevCar || WF.garage.get(), !!st.sample);
      if (st.wheel) { updatePrice(); render(); }
    }
  }
  async function apply3d() {
    if (!car3d || !st.wheel) return;
    const w = st.wheel, ok5 = w.sizes.filter(z => z.d >= 18 && (!st.car || z.pcd.includes(st.car.pcd)));
    const pool = ok5.length ? ok5 : w.sizes;
    const sz = pool.find(z => z.d === st.size) || pool.reduce((a, b) => Math.abs(b.d - st.size) < Math.abs(a.d - st.size) ? b : a);
    if (sz.d !== st.size) { st.size = sz.d; $('#size').value = sz.d; $('#sizeVal').textContent = sz.d + '"'; updatePrice(); }
    const odIn = st.car ? F.tyreDiameter(F.parseTyre(st.car.front.tyre)) / 25.4 : undefined;
    const { pokeMm } = await car3d.setWheel(w, sz, { odIn });
    const cap = $('#vzCap3'), ok = st.car ? F.wheelSizeFit(sz, st.car).ok : false;
    const pos = pokeMm > 2 ? `${pokeMm} mm further out than factory` : pokeMm < -2 ? `${-pokeMm} mm further in than factory` : 'flush with factory';
    cap.hidden = false;
    cap.innerHTML = `<img src="${w.render}" alt=""><div><b>${esc(w.name)} · ${sz.d}×${sz.w}J ET${sz.et}</b><small>${esc(w.colour)} · ${pos} · ${esc(RIDE[st.ride].t)}</small></div><span class="fit ${ok ? '' : 'warn'}">${ok ? '✓ Fits the M4' : 'Check with our team'}</span>`;
  }

  /* ---------- boot ---------- */
  setCar(WF.garage.get(), false);
  step(1);
  WF.on('car', car => { if (!st.sample) { setCar(car, false); render(); } });
  window.addEventListener('resize', placeHandles);
  try { const p = sessionStorage.getItem('wf_vis_photo'); if (p) { sessionStorage.removeItem('wf_vis_photo'); loadFromURL(p); } } catch (e) { }
  if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then(ok => { if (ok) $('#xrNote').hidden = false; }).catch(() => { });
  const q = new URLSearchParams(location.search);
  if (q.get('mode') === '3d') setMode('3d');
  if (q.get('sample')) { const s = SAMPLES.find(x => x.id === q.get('sample')); if (s) useSample(s); }
  if (q.get('wheel')) { const w = D.wheels.find(x => x.id === q.get('wheel') && x.real); if (w) { const wait = setInterval(() => { if (st.photo && st.car) { clearInterval(wait); if (st.list.find(x => x.w.id === w.id)) pickWheel(w); } }, 300); setTimeout(() => clearInterval(wait), 20000); } }
})();
