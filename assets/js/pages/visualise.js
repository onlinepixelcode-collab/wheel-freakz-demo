/* Visualise On My Car — photo try-on */
(function () {
  const WF = window.WF, F = window.WFFit, D = window.WF_DATA;
  const $ = s => document.querySelector(s);
  const esc = WF.esc;

  // Real side-profile photos from the Wheel Freakz bays. Tyres hand-measured on a zoomed grid:
  // e = traced rim outline [half-width % of W, half-height % of H, tilt deg] around x, y; cal = caliper position in degrees (0 = 3 o'clock, 180 = 9 o'clock) as on the real car; x, y = rim centre and rim = rim radius / tyre radius, fitted to the rim edge in each photo; rx, ry = outer tyre (% of width / height); kf = face width/height (camera angle)
  const SAMPLES = [
    { id: 'm135i', img: 'assets/img/builds/m135i-blue-side.jpg', sm: 'assets/img/builds/m135i-blue-side-sm.jpg', car: '2015 BMW 1 Series M135i', label: 'BMW M135i', d0: 18, w: [{ x: 19.605, y: 64.719, rx: 7.18, ry: 9.9, kf: 0.967, rim: 0.920, cal: 15, e: [6.257, 8.406, 61.6] }, { x: 84.268, y: 63.716, rx: 6.75, ry: 8.8, kf: 1.023, rim: 0.945, cal: 170, e: [6.109, 8.180, 132.2] }] },
    { id: 'golf7', img: 'assets/img/builds/golf7-red-side.jpg', sm: 'assets/img/builds/golf7-red-side-sm.jpg', car: '2016 Volkswagen Golf GTI', label: 'VW Golf 7 GTI', d0: 19, w: [{ x: 26.941, y: 62.101, rx: 6.07, ry: 8.15, kf: 0.993, rim: 0.908, cal: 185, e: [5.330, 7.257, 31.1] }, { x: 79.589, y: 62.103, rx: 5.96, ry: 7.95, kf: 1.000, rim: 0.944, cal: 185, e: [5.463, 7.358, 115.5] }] },
    { id: 'f20', img: 'assets/img/builds/f20-white-side.jpg', sm: 'assets/img/builds/f20-white-side-sm.jpg', car: '2017 BMW 1 Series 118i', label: 'BMW 1 Series', d0: 18, w: [{ x: 27.148, y: 60.552, rx: 6.0, ry: 8.0, kf: 1.0, rim: 0.811, cal: 15, e: [4.852, 6.490, 0] }, { x: 80.137, y: 60.807, rx: 5.95, ry: 7.3, kf: 1.043, rim: 0.909, cal: 170, e: [5.195, 6.641, 0] }] },
    { id: 'jetta3', img: 'assets/img/builds/jetta3-white-side.jpg', sm: 'assets/img/builds/jetta3-white-side-sm.jpg', car: '1998 Volkswagen Jetta', label: 'VW Jetta 3', d0: 17, w: [{ x: 24.657, y: 57.970, rx: 6.62, ry: 8.8, kf: 1.003, rim: 0.828, cal: 195, e: [5.279, 7.171, 136.3] }, { x: 82.177, y: 56.665, rx: 6.74, ry: 8.8, kf: 1.021, rim: 0.856, cal: 350, e: [5.470, 7.519, 68.7] }] },
    { id: 'golf2', img: 'assets/img/builds/golf2-white-side.jpg', sm: 'assets/img/builds/golf2-white-side-sm.jpg', car: '1990 Volkswagen Golf Mk2 GTI', label: 'VW Golf 2', d0: 16, w: [{ x: 24.123, y: 60.386, rx: 5.58, ry: 7.45, kf: 0.998, rim: 0.881, cal: 180, e: [4.762, 6.397, 11.1] }, { x: 74.809, y: 60.418, rx: 5.16, ry: 6.85, kf: 1.004, rim: 0.962, cal: 0, e: [4.818, 6.495, 129.1] }] },
  ];
  const RIDE = [{ mm: 0, t: 'Stock' }, { mm: 35, t: 'Springs −35 mm' }, { mm: 60, t: 'Coilovers −60 mm' }];

  const st = { photo: null, W: 0, H: 0, pos: [], car: null, list: [], wheel: null, wimg: null, size: 19, ride: 0, edit: false, ba: false, baPos: 50, look: 'All', sample: null, mode: 'photo', prevCar: null };
  const cv = $('#cv'), ctx = cv.getContext('2d');
  /* Wheel face, straightened in the browser from the product cut-out (so every new stock wheel works without extra
     files): finds the front-lip oval, maps it to a perfect circle, drops the barrel, corrects the recessed hub.
     Colours are left exactly as photographed. Same method as tools/wheel_front.py. */
  const faceCache = new Map();
  function straighten(img, N = 768) {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data;
    let y0 = h, y1 = -1, x0 = w, x1 = -1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (d[(j * w + i) * 4 + 3] > 128) { if (j < y0) y0 = j; if (j > y1) y1 = j; if (i < x0) x0 = i; if (i > x1) x1 = i; }
    if (y1 < 0) return img;
    const H = y1 - y0, W = x1 - x0, band = Math.max(2, Math.round(H * 0.012));
    const meanX = (ja, jb) => { let s = 0, n = 0; for (let j = ja; j <= jb; j++) for (let i = x0; i <= x1; i++) if (d[(j * w + i) * 4 + 3] > 128) { s += i; n++; } return n ? s / n : (x0 + x1) / 2; };
    const meanY = (ia, ib) => { let s = 0, n = 0; for (let j = y0; j <= y1; j++) for (let i = ia; i <= ib; i++) if (d[(j * w + i) * 4 + 3] > 128) { s += j; n++; } return n ? s / n : (y0 + y1) / 2; };
    let cx, cy, a, b, sx = 0, sy = 0;
    if (W >= H) {
      a = W / 2; cx = (x0 + x1) / 2; const cys = (meanY(x0, x0 + band) + meanY(x1 - band, x1)) / 2, dt = cys - y0, db = y1 - cys;
      if (Math.abs(dt - db) < 0.01 * H) { b = H / 2; cy = (y0 + y1) / 2; } else { b = Math.min(dt, db); cy = dt <= db ? y0 + b : y1 - b; sy = dt > db ? -1 : 1; }
    } else {
      b = H / 2; cy = (y0 + y1) / 2; const cxt = (meanX(y0, y0 + band) + meanX(y1 - band, y1)) / 2, dl = cxt - x0, dr = x1 - cxt;
      if (Math.abs(dl - dr) < 0.01 * W) { a = W / 2; cx = (x0 + x1) / 2; } else { a = Math.min(dl, dr); cx = dl <= dr ? x0 + a : x1 - a; sx = dl > dr ? -1 : 1; }
    }
    const k = 0.62 * (1 - Math.min(a, b) / Math.max(a, b)), HX = -sx * k, HY = -sy * k;
    const o = document.createElement('canvas'); o.width = o.height = N; const ox = o.getContext('2d'), od = ox.createImageData(N, N), q = od.data, R = N / 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5 - R) / R, v = (j + 0.5 - R) / R, r = Math.hypot(u, v); if (r > 1) continue;
      const wt = Math.pow(Math.max(0, 1 - r / 0.92), 1.3), px = cx + (u + HX * wt) * a, py = cy + (v + HY * wt) * b;
      const xi = Math.min(w - 2, Math.max(0, px | 0)), yi = Math.min(h - 2, Math.max(0, py | 0)), fx = Math.min(1, Math.max(0, px - xi)), fy = Math.min(1, Math.max(0, py - yi));
      let rr = 0, gg = 0, bb = 0, aa = 0;
      for (const [ii, jj, wv] of [[xi, yi, (1 - fx) * (1 - fy)], [xi + 1, yi, fx * (1 - fy)], [xi, yi + 1, (1 - fx) * fy], [xi + 1, yi + 1, fx * fy]]) {
        const t = (jj * w + ii) * 4, al = d[t + 3] * wv; rr += d[t] * al; gg += d[t + 1] * al; bb += d[t + 2] * al; aa += al;
      }
      const e = (j * N + i) * 4; if (aa < 0.5) continue;
      q[e] = rr / aa; q[e + 1] = gg / aa; q[e + 2] = bb / aa; q[e + 3] = aa * Math.min(1, (1 - r) * R / 1.2);
    }
    ox.putImageData(od, 0, 0); return o;
  }
  const faceImg = w => {
    if (!faceCache.has(w.id)) faceCache.set(w.id, loadImg(w.render).then(im => w.real ? straighten(im) : im));
    return faceCache.get(w.id);
  };
  let brakeImg = null; const brakeReady = new Promise(res => { const i = new Image(); i.onload = () => { brakeImg = i; res(); }; i.onerror = res; i.src = 'assets/img/visualise/brake.webp?v=2'; });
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
    st.pos = s.w.map(p => ({ x: p.x / 100 * st.W, y: p.y / 100 * st.H, r: p.rx / 100 * st.W, ry: p.ry / 100 * st.H, kf: p.kf, rim: p.rim, d0: s.d0, cal: p.cal, e: p.e && [p.e[0] / 100 * st.W, p.e[1] / 100 * st.H, p.e[2]] }));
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
    { const t = document.createElement('canvas'); t.width = st.W; t.height = st.H; const tx = t.getContext('2d', { willReadFrequently: true }); tx.drawImage(img, 0, 0, st.W, st.H); st.pdata = tx.getImageData(0, 0, st.W, st.H); ringCache.clear(); }
    $('#stage').style.aspectRatio = `${st.W} / ${st.H}`; $('#stage').style.setProperty('--ar', st.W / st.H);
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
    st.wheel = w; st.wimg = await faceImg(w); await brakeReady;
    document.querySelectorAll('.vz-wheel').forEach(x => x.setAttribute('aria-selected', x.dataset.wid === w.id));
    const ok = st.car ? F.wheelFits(w, st.car).okSizes.map(s => s.size.d) : [];
    const sizes = ok.length ? ok : w.sizes.map(s => s.d);
    const sz = $('#size');
    if (!sizes.includes(st.size)) { st.size = Math.max(+sz.min, Math.min(+sz.max, Math.max(...sizes))); sz.value = st.size; $('#sizeVal').textContent = st.size + '"'; }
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
  function litWheel(wimg, size, tone, ang, cal = 0) {
    // the wheel in its real colours: barrel + brake disc behind the spokes, then only a light touch of the photo's light
    const S = Math.max(64, Math.min(1024, Math.round(size)));
    wheelLayer.width = wheelLayer.height = S;
    const R = S / 2; wl.clearRect(0, 0, S, S);
    // inner barrel (seen through the spoke windows)
    let g = wl.createRadialGradient(R, R * 0.85, R * 0.1, R, R, R * 0.97);
    g.addColorStop(0, '#2b2c2f'); g.addColorStop(0.7, '#17181a'); g.addColorStop(1, '#0b0b0c');
    wl.fillStyle = g; wl.beginPath(); wl.arc(R, R, R * 0.97, 0, Math.PI * 2); wl.fill();
    // the client's brake (disc + caliper, rendered from their CAD) at true scale for this wheel size; caliper on top
    if (brakeImg) {
      const disc = Math.min(0.82, 350 / ((st.size + 1) * 25.4)), bs = R * disc / 0.42;
      wl.save(); wl.beginPath(); wl.arc(R, R, R * 0.97, 0, Math.PI * 2); wl.clip(); wl.globalAlpha = 0.92;
      // render has the caliper at 3 o'clock lit from above; mirror it for the 9 o'clock side so the light stays on top
      const left = Math.cos(cal * Math.PI / 180) < 0, rot = (left ? 180 - cal : cal) * Math.PI / 180;
      wl.translate(R, R); if (left) wl.scale(-1, 1); wl.rotate(rot); wl.drawImage(brakeImg, -bs / 2, -bs / 2, bs, bs); wl.restore();
      // the brake sits deep inside the barrel: darken it a touch
      wl.fillStyle = 'rgba(0,0,0,.18)'; wl.beginPath(); wl.arc(R, R, R * 0.97, 0, Math.PI * 2); wl.fill();
    }
    // wheel face on top
    wl.save(); wl.translate(R, R); wl.rotate(ang); wl.drawImage(wimg, -R, -R, S, S); wl.restore();
    // light from the photo: small exposure match, no colour cast, soft shade at the bottom, slight lip occlusion
    wl.globalCompositeOperation = 'source-atop';
    const L = tone ? tone.L : 0.5, ex = Math.max(-0.1, Math.min(0.05, (L - 0.5) * 0.3));
    if (Math.abs(ex) > 0.01) { wl.fillStyle = ex < 0 ? `rgba(0,0,0,${-ex})` : `rgba(255,255,255,${ex})`; wl.fillRect(0, 0, S, S); }
    g = wl.createLinearGradient(0, 0, 0, S);
    g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(0.75, 'rgba(0,0,0,.03)'); g.addColorStop(1, 'rgba(0,0,0,.2)');
    wl.fillStyle = g; wl.fillRect(0, 0, S, S);
    const o = wl.createRadialGradient(R, R, R * 0.4, R, R, R);
    o.addColorStop(0, 'rgba(0,0,0,0)'); o.addColorStop(0.95, 'rgba(0,0,0,0)'); o.addColorStop(1, 'rgba(0,0,0,.18)');
    wl.fillStyle = o; wl.fillRect(0, 0, S, S);
    wl.globalCompositeOperation = 'source-over';
    return wheelLayer;
  }
  /* The car's own tyre stays: its sidewall (from the photo) is stretched or squeezed radially so it meets the new
     rim, keeping the real rubber, lettering, light and arch shadow. Identity at the tread edge, so it blends in. */
  const ringCache = new Map();
  function tyreRing(p, rim0, face) {
    const key = [p.x, p.y, p.r, p.ry, rim0, face].map(v => (+v).toFixed(2)).join('|');
    if (ringCache.has(key)) return ringCache.get(key);
    const RX = p.r, RY = p.ry || p.r, x0 = Math.floor(p.x - RX - 2), y0 = Math.floor(p.y - RY - 2), w = Math.ceil(RX * 2 + 4), h = Math.ceil(RY * 2 + 4);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), out = x.createImageData(w, h), q = out.data;
    const src = st.pdata.data, SW = st.pdata.width, SH = st.pdata.height, k = (1 - rim0) / (1 - face);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = (x0 + i + 0.5 - p.x) / RX, v = (y0 + j + 0.5 - p.y) / RY, t = Math.hypot(u, v);
      if (t > 1.0 || t < face - 0.01) continue;
      const sr = 1 - (1 - t) * k, sx = p.x + u / t * sr * RX - 0.5, sy = p.y + v / t * sr * RY - 0.5;
      const xi = Math.max(0, Math.min(SW - 2, sx | 0)), yi = Math.max(0, Math.min(SH - 2, sy | 0)), fx = sx - xi, fy = sy - yi, e = (j * w + i) * 4;
      for (let ch = 0; ch < 3; ch++) {
        const a00 = src[(yi * SW + xi) * 4 + ch], a10 = src[(yi * SW + xi + 1) * 4 + ch], a01 = src[((yi + 1) * SW + xi) * 4 + ch], a11 = src[((yi + 1) * SW + xi + 1) * 4 + ch];
        q[e + ch] = (a00 * (1 - fx) + a10 * fx) * (1 - fy) + (a01 * (1 - fx) + a11 * fx) * fy;
      }
      q[e + 3] = 255 * Math.min(1, (1 - t) * RY / 1.5);    // soft at the tread edge
    }
    x.putImageData(out, 0, 0);
    const r = { c, x0, y0 }; ringCache.set(key, r); return r;
  }
  function drawScene(c, wheel, wimg, opts = {}) {
    const W = st.W, H = st.H; c.clearRect(0, 0, W, H);
    c.drawImage(st.photo, 0, 0, W, H);
    if (!st.pos.length) return;
    const mm = RIDE[st.ride].mm;
    const tp = st.car ? F.parseTyre(st.car.front.tyre) : null;
    const ODmm = tp ? F.tyreDiameter(tp) : 640;
    const ry0 = st.pos.reduce((a, p) => a + (p.ry || p.r), 0) / st.pos.length;
    const dropPx = mm * (ry0 * 2) / ODmm;
    if (dropPx > 0) {
      const sill = Math.min(H, Math.max(...st.pos.map(p => p.y)) + ry0 * 0.05);
      c.drawImage(st.photo, 0, 0, st.photo.naturalWidth, st.photo.naturalHeight * sill / H, 0, dropPx, W, sill);
    }
    if (!wheel || !wimg || !st.pdata) return;
    st.pos.forEach((p, i) => {
      const RY = p.ry || p.r;
      // rim edge in the photo (measured for samples, from the car's factory wheel size for uploads)
      const RX = p.r;
      // rim outline in the photo: traced (samples) or from the car's factory wheel size (uploads)
      let ea, eb, et = 0;
      if (p.e) [ea, eb, et] = p.e;
      else { const r0 = tp ? Math.min(0.9, (tp.d + 1) * 25.4 / ODmm) : 0.78; eb = RY * r0; ea = eb * (p.kf || 1); }
      const K = 0.97;                                   // new wheel a hair inside the old rim edge: real sidewall shows all round
      // tyre: the photo's own sidewall stretched in to meet the new wheel (identity at the tread, nothing of the old rim shows)
      const rimN = Math.max(ea / RX, eb / RY), faceN = Math.min(ea / RX, eb / RY) * K - 0.01;
      const ring = tyreRing(p, rimN, faceN);
      c.drawImage(ring.c, ring.x0, ring.y0);
      // the new wheel drawn into the traced outline (stretch along its axes, no turn of the wheel itself)
      const t = et * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), A = ea * K, B = eb * K;
      const m11 = A * cs * cs + B * sn * sn, m22 = A * sn * sn + B * cs * cs, m12 = (A - B) * cs * sn;
      const ang = (i ? 0.6 : 0.2) + (st.spin || 0) * Math.PI * 1.5;
      const layer = litWheel(wimg, Math.max(A, B) * 2, st.tone && st.tone[i], ang, p.cal != null ? p.cal : (i ? 180 : 0));
      c.save(); c.transform(m11, m12, m12, m22, p.x, p.y);
      c.drawImage(layer, -1, -1, 2, 2);
      // bead line where tyre meets the lip, and the arch shading the top of the wheel like the tyre around it
      c.beginPath(); c.arc(0, 0, 1, 0, Math.PI * 2); c.lineWidth = 1.5 / Math.max(A, B); c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke(); c.clip();
      const sg = c.createLinearGradient(0, -1, 0, -0.3); sg.addColorStop(0, 'rgba(0,0,0,.28)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = sg; c.fillRect(-1, -1, 2, 0.7); c.restore();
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
    const bimg = await faceImg(B);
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
