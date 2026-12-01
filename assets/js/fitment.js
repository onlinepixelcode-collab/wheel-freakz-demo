/* =========================================================
   WHEEL FREAKZ — Fitment engine
   Works over window.WF_VEHICLES (vehicles.js) + window.WF_DATA (data.js)
   ========================================================= */
(function () {
  const V = () => window.WF_VEHICLES || [];
  const D = () => window.WF_DATA || {};
  const norm = s => (s || '').toString().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9.\/ ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const slug = s => norm(s).replace(/[ .\/]+/g, '-');

  const MAKE_ALIASES = {
    vw: 'Volkswagen', volksie: 'Volkswagen', volkswagon: 'Volkswagen', merc: 'Mercedes-Benz', mercedes: 'Mercedes-Benz', benz: 'Mercedes-Benz', amg: 'Mercedes-Benz', mb: 'Mercedes-Benz',
    bmw: 'BMW', beemer: 'BMW', bimmer: 'BMW', chev: 'Chevrolet', chevy: 'Chevrolet', landrover: 'Land Rover', 'land rover': 'Land Rover', rangerover: 'Land Rover', 'range rover': 'Land Rover',
    alfa: 'Alfa Romeo', 'alfa romeo': 'Alfa Romeo', citroen: 'Citroën', merc_benz: 'Mercedes-Benz', mini: 'MINI', rolls: 'Rolls-Royce', 'rolls royce': 'Rolls-Royce', aston: 'Aston Martin', 'aston martin': 'Aston Martin',
    toyota: 'Toyota', gwm: 'GWM', haval: 'Haval', vwgolf: 'Volkswagen', lambo: 'Lamborghini', porsche: 'Porsche', isuzu: 'Isuzu', ford: 'Ford', nissan: 'Nissan', honda: 'Honda', audi: 'Audi',
  };
  const MODEL_HINTS = [ // free-text model shortcuts -> [make, model regex]
    [/\bgolf\s*(mk)?\s*([1-8])\b|\bmk\s*([1-8])\b/, 'Volkswagen', 'Golf'], [/\bgti\b/, 'Volkswagen', 'Golf'], [/\bpolo\b/, 'Volkswagen', 'Polo'], [/\bciti\b/, 'Volkswagen', 'Citi'],
    [/\bamarok\b/, 'Volkswagen', 'Amarok'], [/\btiguan\b/, 'Volkswagen', 'Tiguan'], [/\bjetta\b/, 'Volkswagen', 'Jetta'],
    [/\bhilux\b/, 'Toyota', 'Hilux'], [/\bfortuner\b/, 'Toyota', 'Fortuner'], [/\bsupra\b/, 'Toyota', 'Supra'], [/\bcorolla\b/, 'Toyota', 'Corolla'], [/\bland ?cruiser\b|\blc ?(70|200|300)\b/, 'Toyota', 'Land Cruiser'],
    [/\branger\b/, 'Ford', 'Ranger'], [/\bmustang\b/, 'Ford', 'Mustang'], [/\bfiesta\b/, 'Ford', 'Fiesta'], [/\bgt-?r\b|\br35\b/, 'Nissan', 'GT-R'], [/\bs15\b|\bsilvia\b/, 'Nissan', 'Silvia'], [/\bnavara\b/, 'Nissan', 'Navara'],
    [/\bcivic\b|\btype ?r\b/, 'Honda', 'Civic'], [/\bdefender\b/, 'Land Rover', 'Defender'], [/\bd-?max\b/, 'Isuzu', 'D-Max'], [/\bswift\b/, 'Suzuki', 'Swift'], [/\bjimny\b/, 'Suzuki', 'Jimny'],
    [/\bm2\b/, 'BMW', 'M2'], [/\bm3\b/, 'BMW', 'M3'], [/\bm4\b/, 'BMW', 'M4'], [/\bm5\b/, 'BMW', 'M5'], [/\bm8\b/, 'BMW', 'M8'], [/\bx5\b/, 'BMW', 'X5'], [/\bx3\b/, 'BMW', 'X3'],
    [/\brs ?3\b/, 'Audi', 'RS3'], [/\bs3\b/, 'Audi', 'S3'], [/\ba3\b/, 'Audi', 'A3'], [/\ba4\b/, 'Audi', 'A4'], [/\ba5\b/, 'Audi', 'A5'], [/\btt\b/, 'Audi', 'TT'], [/\bq5\b/, 'Audi', 'Q5'],
    [/\bc ?63\b/, 'Mercedes-Benz', 'C 63'], [/\bc ?class\b|\bc ?200\b|\bc ?300\b/, 'Mercedes-Benz', 'C-Class'], [/\ba ?45\b/, 'Mercedes-Benz', 'A 45'], [/\bg ?wagon\b|\bg ?63\b|\bg ?class\b/, 'Mercedes-Benz', 'G-Class'],
    [/\b911\b/, 'Porsche', '911'], [/\bmacan\b/, 'Porsche', 'Macan'], [/\bcayenne\b/, 'Porsche', 'Cayenne'],
  ];
  const BMW_SERIES = /\b([1-8])\s*(series|er)\b|\b([1-8])(1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])[id]\b/;

  function makes() { return V().map(m => m.make); }
  function getMake(make) { const n = norm(make); return V().find(m => norm(m.make) === n); }
  function models(make) { const m = getMake(make); return m ? m.models.map(x => x.model) : []; }
  function getModel(make, model) { const m = getMake(make); if (!m) return null; const n = norm(model); return m.models.find(x => norm(x.model) === n); }
  function years(make, model) {
    const md = getModel(make, model); if (!md) return [];
    const ys = new Set(); md.gens.forEach(g => { for (let y = g.years[0]; y <= g.years[1]; y++) ys.add(y); });
    return [...ys].sort((a, b) => b - a);
  }
  function gensFor(make, model, year) {
    const md = getModel(make, model); if (!md) return [];
    return md.gens.filter(g => !year || (year >= g.years[0] && year <= g.years[1]));
  }

  /* Build a normalised car object */
  function makeCar(make, model, year, genCode, variantIdx) {
    const md = getModel(make, model); if (!md) return null;
    let gens = gensFor(make, model, year);
    if (genCode) gens = gens.filter(g => g.code === genCode).concat(gens.filter(g => g.code !== genCode));
    const g = gens[0] || md.gens[md.gens.length - 1]; if (!g) return null;
    const vi = Math.min(variantIdx || 0, g.oem.length - 1);
    const o = g.oem[vi] || g.oem[0];
    const side = a => a ? { tyre: a[0], w: a[1], d: a[2], et: a[3] } : null;
    const yr = year || g.years[1];
    const car = {
      id: slug(`${make}-${model}-${g.code}-${yr}-${vi}`),
      make: getMake(make).make, model: md.model, body: md.body, gen: g.code, years: g.years, year: yr,
      variant: o.name, variantIdx: vi, variants: g.oem.map(x => x.name),
      pcd: g.pcd, cb: g.cb, thread: g.thread, fastener: g.fastener,
      front: side(o.f), rear: side(o.r || o.f), staggered: !!o.r,
      et: g.et, dia: g.dia, w: g.w, notes: g.notes || '', chk: !!g.chk,
    };
    car.label = `${yr} ${car.make} ${car.model}`;
    car.short = `${car.make} ${car.model}`;
    car.lugs = parseInt(g.pcd, 10) || 5;
    return car;
  }

  /* Free-text parse: "I've got a 2026 BMW M5", "golf 7 r 2018", "F80 M3" */
  function parse(text) {
    const t = ' ' + norm(text) + ' ';
    if (!V().length) return null;
    const yearM = t.match(/\b(19[5-9]\d|20[0-3]\d)\b/) || t.match(/\b'?(\d{2})\b(?= )/);
    let year = null;
    if (yearM) { year = +yearM[1]; if (year < 100) year += year > 40 ? 1900 : 2000; }
    // gen code hit (e.g. f80, g20, e30, mk7, w205, r35, a90)
    const codes = [];
    V().forEach(mk => mk.models.forEach(md => md.gens.forEach(g => { if (g.code && g.code.length >= 2) codes.push({ mk, md, g, code: norm(g.code) }); })));
    // make
    let make = null;
    const makeList = V().map(m => m.make).sort((a, b) => b.length - a.length);
    for (const m of makeList) { const n = norm(m); if (t.includes(' ' + n + ' ') || t.includes(' ' + n.replace(/ /g, '') + ' ')) { make = m; break; } }
    if (!make) for (const a in MAKE_ALIASES) { if (t.includes(' ' + a + ' ')) { make = MAKE_ALIASES[a]; break; } }
    let model = null, genCode = null;
    // model by name within make (longest first)
    const tryModels = mk => {
      const list = mk.models.slice().sort((a, b) => b.model.length - a.model.length);
      for (const md of list) {
        const n = norm(md.model);
        const variants = [n, n.replace(/[ -]/g, ''), n.replace(/-/g, ' ')];
        if (variants.some(v => v.length > 1 && (t.includes(' ' + v + ' ') || (v.length > 3 && t.includes(v))))) return md;
      }
      return null;
    };
    if (make) { const mk = getMake(make); if (mk) { const md = tryModels(mk); if (md) model = md.model; } }
    if (!model) {
      for (const [re, mk, mdName] of MODEL_HINTS) {
        if (re.test(t)) {
          const mkObj = getMake(mk); if (!mkObj) continue;
          const md = mkObj.models.find(x => norm(x.model) === norm(mdName)) || mkObj.models.find(x => norm(x.model).includes(norm(mdName)));
          if (md) { make = mkObj.make; model = md.model; break; }
        }
      }
    }
    if (make === 'BMW' && !model) {
      const m = t.match(BMW_SERIES);
      if (m) { const n = m[1] || m[3]; const md = getMake('BMW').models.find(x => norm(x.model) === `${n} series`); if (md) model = md.model; }
    }
    // gen codes
    const hit = codes.find(c => (!make || c.mk.make === make) && (!model || c.md.model === model) && new RegExp(`\\b${c.code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t));
    if (hit) { make = hit.mk.make; model = hit.md.model; genCode = hit.g.code; if (!year) year = hit.g.years[1]; }
    // Golf Mk number -> gen
    const mkN = t.match(/\bgolf\s*(?:mk)?\s*([1-8])\b|\bmk\s*([1-8])\b/);
    if (make === 'Volkswagen' && model && /golf/i.test(model) && mkN) {
      const n = mkN[1] || mkN[2]; const md = getModel(make, model);
      const g = md && md.gens.find(x => new RegExp(`(mk ?${n}|\\b${n}\\b)`, 'i').test(x.code));
      if (g) { genCode = g.code; if (!year) year = g.years[1]; }
    }
    if (!make || !model) return { make, model, year, partial: true };
    // variant hints (gti/r/amg/competition)
    let vIdx = 0;
    const gens = gensFor(make, model, year);
    const g = (genCode && gens.find(x => x.code === genCode)) || gens[0];
    if (g) {
      const words = t.split(' ').filter(Boolean);
      let best = -1;
      g.oem.forEach((o, i) => { const on = norm(o.name); const score = words.filter(w => w.length > 1 && !/^\d{4}$/.test(w) && on.includes(w)).length; if (score > best) { best = score; vIdx = i; } });
    }
    if (year && g && (year < g.years[0] || year > g.years[1])) year = Math.min(Math.max(year, g.years[0]), g.years[1]);
    const car = makeCar(make, model, year, g && g.code, vIdx);
    return car ? { ...car, partial: false } : null;
  }

  /* ---------- Tyre maths ---------- */
  const LOAD = { 70: 335, 71: 345, 72: 355, 73: 365, 74: 375, 75: 387, 76: 400, 77: 412, 78: 425, 79: 437, 80: 450, 81: 462, 82: 475, 83: 487, 84: 500, 85: 515, 86: 530, 87: 545, 88: 560, 89: 580, 90: 600, 91: 615, 92: 630, 93: 650, 94: 670, 95: 690, 96: 710, 97: 730, 98: 750, 99: 775, 100: 800, 101: 825, 102: 850, 103: 875, 104: 900, 105: 925, 106: 950, 107: 975, 108: 1000, 109: 1030, 110: 1060, 111: 1090, 112: 1120, 113: 1150, 114: 1180, 115: 1215, 116: 1250, 117: 1285, 118: 1320, 119: 1360, 120: 1400, 121: 1450, 122: 1500, 123: 1550, 124: 1600, 125: 1650 };
  const SPEED = { L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300, '(Y)': 300, Z: 240 };
  function parseTyre(s) {
    const m = (s || '').toUpperCase().replace(/\s+/g, ' ').match(/(\d{3})\s*[\/ ]\s*(\d{2})\s*Z?R?F?\s*(\d{2})(?:\s*(\d{2,3})(?:\/\d{2,3})?\s*\(?([A-Z])\)?)?/);
    if (!m) return null;
    return { w: +m[1], p: +m[2], d: +m[3], li: m[4] ? +m[4] : null, sr: m[5] || null, str: `${m[1]}/${m[2]} R${m[3]}` };
  }
  function tyreDiameter(t) { return t.d * 25.4 + 2 * t.w * t.p / 100; }   // mm
  function sidewall(t) { return t.w * t.p / 100; }
  function decode(s) {
    const t = parseTyre(s); if (!t) return null;
    return {
      ...t, diameter: Math.round(tyreDiameter(t)), sidewall: Math.round(sidewall(t)),
      loadKg: t.li ? LOAD[t.li] : null, speedKmh: t.sr ? SPEED[t.sr] : null,
      parts: [
        { k: String(t.w), label: 'Width', text: `${t.w} mm wide from sidewall to sidewall.` },
        { k: String(t.p), label: 'Profile', text: `Sidewall is ${t.p}% of the width — ${Math.round(sidewall(t))} mm tall.` },
        { k: 'R', label: 'Construction', text: 'Radial construction — every modern car tyre.' },
        { k: String(t.d), label: 'Rim', text: `Fits a ${t.d}-inch wheel.` },
        ...(t.li ? [{ k: String(t.li), label: 'Load index', text: `Carries up to ${LOAD[t.li] || '—'} kg per tyre.` }] : []),
        ...(t.sr ? [{ k: t.sr, label: 'Speed rating', text: `Rated to ${SPEED[t.sr] || '—'} km/h.` }] : []),
      ],
    };
  }
  /* Typical load/speed for display (demo): based on size */
  function typicalLiSr(t, tyre) {
    if (tyre && tyre.lt) return { li: Math.round(110 + (t.w - 235) / 10), sr: 'S', lt: true };
    const li = Math.round(80 + (t.w - 195) / 6 + (t.d - 16) * 1.5 - (t.p - 45) * 0.1);
    const sr = tyre && tyre.type === 'touring' ? 'V' : (t.p <= 40 ? 'Y' : 'W');
    return { li: Math.max(84, Math.min(112, li)), sr };
  }

  /* Plus sizes: keep overall diameter within ±2.5% */
  function plusSizes(tyreStr, steps = [1, 2]) {
    const t = parseTyre(tyreStr); if (!t) return [];
    const base = tyreDiameter(t);
    const out = [];
    steps.forEach(st => {
      const d = t.d + st; let best = null;
      [t.w, t.w + 10, t.w + 20].forEach(w => {
        for (let p = 20; p <= 70; p += 5) {
          const c = { w, p, d }; const dd = tyreDiameter(c); const diff = (dd - base) / base * 100;
          if (!best || Math.abs(diff) < Math.abs(best.diff) || (Math.abs(diff) - Math.abs(best.diff) < 0.3 && w > best.w)) best = { w, p, d, diff };
        }
      });
      if (best && Math.abs(best.diff) <= 2.5) out.push({ step: `+${st}`, str: `${best.w}/${best.p} R${best.d}`, diff: +best.diff.toFixed(1), speedo: +(best.diff).toFixed(1) });
    });
    return out;
  }

  /* ---------- Wheel fit ---------- */
  function wheelSizeFit(size, car, axle = 'front') {
    const r = [];
    const custom = size.pcd.includes('custom');
    if (custom && car.lugs >= 6) r.push({ ok: false, k: 'PCD', t: `Not made in ${car.pcd} (6-lug)` });
    else if (!custom && !size.pcd.includes(car.pcd)) r.push({ ok: false, k: 'PCD', t: `Bolt pattern ${size.pcd.join(' / ')} ≠ your ${car.pcd}` });
    else r.push({ ok: true, k: 'PCD', t: custom ? `Drilled to order: ${car.pcd}` : `${car.pcd} ✓` });
    if (size.cb !== 'custom') {
      if (size.cb + 0.05 < car.cb) r.push({ ok: false, k: 'Bore', t: `Centre bore ${size.cb} mm is smaller than your hub ${car.cb} mm` });
      else r.push({ ok: true, k: 'Bore', t: size.cb > car.cb + 0.05 ? `${size.cb} → ${car.cb} mm with hub-centric rings` : `${car.cb} mm ✓` });
    } else r.push({ ok: true, k: 'Bore', t: `Machined to ${car.cb} mm` });
    if (size.d < car.dia[0] || size.d > car.dia[1]) r.push({ ok: false, k: 'Diameter', t: `${size.d}" outside your ${car.dia[0]}–${car.dia[1]}" range` });
    else r.push({ ok: true, k: 'Diameter', t: `${size.d}" ✓` });
    if (size.w < car.w[0] || size.w > car.w[1]) r.push({ ok: false, k: 'Width', t: `${size.w}J outside your ${car.w[0]}–${car.w[1]}J range` });
    else r.push({ ok: true, k: 'Width', t: `${size.w}J ✓` });
    if (size.et < car.et[0] || size.et > car.et[1]) r.push({ ok: false, k: 'Offset', t: `ET${size.et} outside your ET${car.et[0]}–${car.et[1]} range` });
    else r.push({ ok: true, k: 'Offset', t: `ET${size.et} ✓` });
    const minD = (car.notes.match(/min(?:imum)?\.?\s*(\d{2})/i) || [])[1];
    if (minD && size.d < +minD) r.push({ ok: false, k: 'Brakes', t: `Needs ${minD}"+ to clear the brakes` });
    return { ok: r.every(x => x.ok), reasons: r };
  }

  function wheelFits(wheel, car) {
    if (!car || !wheel) return { status: 'unknown' };
    const sizes = wheel.sizes.map(s => ({ size: s, ...wheelSizeFit(s, car) }));
    const okSizes = sizes.filter(s => s.ok);
    let stagger = null;
    if (car.staggered && okSizes.length > 1) {
      // find a narrower front + wider rear of the same diameter
      for (const f of okSizes) for (const r of okSizes) if (f.size.d === r.size.d && r.size.w > f.size.w) { stagger = { front: f.size, rear: r.size }; break; }
    }
    const firstFail = sizes.find(s => !s.ok);
    return {
      status: okSizes.length ? 'fits' : 'nofit',
      sizes, okSizes, stagger,
      reason: okSizes.length ? null : (firstFail && firstFail.reasons.find(x => !x.ok).t),
    };
  }

  function wheelsForCar(car, list) {
    return (list || D().allWheels || []).map(w => ({ w, fit: wheelFits(w, car) })).filter(x => x.fit.status === 'fits');
  }

  /* ---------- Real tyre sizes ----------
     A tyre range's rims/widths/profiles are min–max bounds, so not every combination inside them is a
     tyre that is actually made (e.g. 205/25 R17 or 225/30 R16). A size only counts as available when it is
     a real, production size: every factory size in vehicles.js, their plus-1/plus-2 sizes, and this list of
     common SA passenger, SUV and bakkie sizes. Anything else gets "no exact match" + closest real sizes. */
  const COMMON = {
    13: '145/70 145/80 155/65 155/70 155/80 165/65 165/70 165/80 175/60 175/70 185/60 185/70',
    14: '155/65 165/60 165/65 165/70 175/65 175/70 185/55 185/60 185/65 185/70 195/60 195/70 195/80 205/70',
    15: '165/60 175/55 175/60 175/65 185/55 185/60 185/65 195/50 195/55 195/60 195/65 195/70 195/80 205/50 205/55 205/60 205/65 205/70 215/65 215/70 215/75 225/50 225/60 225/70 225/75 235/75 255/70 265/70',
    16: '175/55 185/55 195/45 195/50 195/55 195/60 205/45 205/50 205/55 205/60 205/65 205/80 215/45 215/55 215/60 215/65 215/70 215/85 225/50 225/55 225/60 225/70 225/75 235/60 235/70 235/85 245/70 245/75 255/65 255/70 265/70 265/75 285/75 315/75',
    17: '195/45 205/40 205/45 205/50 205/55 215/40 215/45 215/50 215/55 215/60 225/45 225/50 225/55 225/60 225/65 235/45 235/50 235/55 235/60 235/65 245/40 245/45 245/65 245/70 255/40 255/45 255/60 255/65 265/65 265/70 275/40 275/65 275/70 285/70 315/70',
    18: '215/35 215/40 215/45 215/55 225/35 225/40 225/45 225/50 225/55 225/60 235/40 235/45 235/50 235/55 235/60 235/65 245/35 245/40 245/45 245/50 245/60 255/35 255/40 255/45 255/55 255/60 265/35 265/60 265/65 265/70 275/35 275/40 275/60 275/65 275/70 285/35 285/60 285/65 295/35',
    19: '225/35 225/40 225/45 225/55 235/35 235/40 235/45 235/50 235/55 245/35 245/40 245/45 245/50 245/55 255/30 255/35 255/40 255/45 255/50 255/55 265/30 265/35 265/50 265/55 275/30 275/35 275/40 275/45 275/55 285/30 285/35 285/45 295/30 295/35 305/30',
    20: '225/35 235/30 235/35 235/45 235/55 245/30 245/35 245/40 245/45 245/50 255/30 255/35 255/40 255/45 255/50 255/55 265/30 265/35 265/40 265/45 265/50 275/30 275/35 275/40 275/45 275/55 275/60 285/30 285/35 285/40 285/45 285/50 285/55 295/30 295/35 295/40 305/25 305/30 305/35 305/40 305/50 315/35 325/30',
    21: '245/35 245/40 255/30 255/35 255/40 265/30 265/35 265/40 265/45 275/30 275/35 275/40 275/45 285/30 285/35 285/40 285/45 295/30 295/35 295/40 305/30 315/30 315/35 325/30',
    22: '255/30 255/35 265/35 265/40 275/35 275/40 275/45 285/30 285/35 285/40 285/45 295/30 295/35 305/35 305/40 305/45 315/30 315/35 325/35',
    23: '285/35 295/35 305/30 315/30 325/30',
    24: '285/30 295/35 305/35',
  };
  let KNOWN = null;
  function knownSizes() {
    if (KNOWN) return KNOWN;
    const s = new Set();
    Object.entries(COMMON).forEach(([d, list]) => list.split(' ').forEach(wp => s.add(`${wp} R${d}`)));
    const oem = new Set();
    V().forEach(mk => mk.models.forEach(md => md.gens.forEach(g => g.oem.forEach(o => [o.f, o.r].forEach(a => { const t = a && parseTyre(a[0]); if (t) oem.add(t.str); })))));
    oem.forEach(x => { s.add(x); plusSizes(x).forEach(p => s.add(p.str)); });
    if (V().length) KNOWN = s;   // only cache once vehicles.js has loaded
    return s;
  }
  function sizeKnown(sizeStr) { const t = typeof sizeStr === 'string' ? parseTyre(sizeStr) : sizeStr; return !!t && knownSizes().has(t.str); }
  /* Closest real sizes we can supply: same rim first, then nearest overall diameter, then nearest width */
  function closestSizes(sizeStr, n = 4, test) {
    const t = typeof sizeStr === 'string' ? parseTyre(sizeStr) : sizeStr; if (!t) return [];
    const dia = tyreDiameter(t);
    return [...knownSizes()].filter(x => x !== t.str).map(parseTyre).filter(c => c && (test ? test(c) : tyresForSize(c).length))
      .map(c => ({ c, k: (c.d === t.d ? 0 : 1000) + Math.abs(tyreDiameter(c) - dia) / dia * 400 + Math.abs(c.w - t.w) / 2 }))
      .sort((a, b) => a.k - b.k).slice(0, n).map(x => x.c.str);
  }

  /* ---------- Tyre availability ---------- */
  function tyreAvail(tyre, sizeStr) {
    const t = typeof sizeStr === 'string' ? parseTyre(sizeStr) : sizeStr; if (!t) return false;
    if (!sizeKnown(t)) return false;   // not a production size: never list tyres for it
    return t.d >= tyre.rims[0] && t.d <= tyre.rims[1] && t.w >= tyre.widths[0] && t.w <= tyre.widths[1] && t.p >= tyre.profiles[0] && t.p <= tyre.profiles[1];
  }

  /* ---------- Wheel spec search (Find my fitment → Wheel specs, wheels.html?d=&w=&pcd=) ----------
     A wheel matches only when ONE of its real size entries has the exact diameter AND width AND PCD.
     Special-order brand wheels (pcd 'custom') are drilled to order, which covers 4- and 5-stud patterns;
     they are not made in 6-stud bakkie patterns (same rule as wheelSizeFit). */
  const lugsOf = pcd => parseInt(pcd, 10) || 0;
  function pcdMatch(size, pcd) { if (!pcd) return true; if (size.pcd.includes(pcd)) return true; return size.pcd.includes('custom') && lugsOf(pcd) > 0 && lugsOf(pcd) < 6; }
  function specMatch(size, q) { return (!q.d || size.d === +q.d) && (!q.w || size.w === +q.w) && pcdMatch(size, q.pcd); }
  function wheelsForSpec(q, list) {
    return (list || D().allWheels || []).filter(w => w.sizes.some(s => specMatch(s, q)))
      .map(w => ({ w, drilled: !w.sizes.some(s => specMatch(s, q) && (!q.pcd || s.pcd.includes(q.pcd))) }));
  }
  function tyrePrice(tyre, sizeStr) {
    const t = typeof sizeStr === 'string' ? parseTyre(sizeStr) : sizeStr; if (!t) return tyre.base;
    const f = 1 + (t.d - 17) * 0.12 + (t.w - 225) * 0.004 + (45 - t.p) * 0.004;
    return Math.round(tyre.base * Math.max(0.55, f) / 10) * 10 - 1;   // demo pricing
  }
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
  function tyreStock(tyre, sizeStr) { const h = hash(tyre.id + sizeStr) % 10; return h < 6 ? { k: 'today', t: 'In stock · fit today' } : h < 9 ? { k: 'soon', t: 'In 2–3 days' } : { k: 'low', t: 'Limited stock' }; }
  function tyresForSize(sizeStr, list) { return (list || D().tyres || []).filter(t => tyreAvail(t, sizeStr)); }
  function carTyreSizes(car) {
    if (!car) return [];
    const out = [{ axle: car.staggered ? 'Front' : 'All round', str: car.front.tyre, oem: true }];
    if (car.staggered) out.push({ axle: 'Rear', str: car.rear.tyre, oem: true });
    return out;
  }

  /* ---------- Search helpers ---------- */
  function searchVehicles(q, limit = 8) {
    const n = norm(q); if (n.length < 2) return [];
    const out = [];
    V().forEach(mk => mk.models.forEach(md => {
      const name = norm(`${mk.make} ${md.model}`);
      if (name.includes(n) || norm(md.model).startsWith(n) || n.split(' ').every(w => name.includes(w))) {
        const g = md.gens[md.gens.length - 1];
        out.push({ make: mk.make, model: md.model, years: [md.gens[0].years[0], g.years[1]], code: g.code });
      }
    }));
    return out.slice(0, limit);
  }

  window.WFFit = { norm, slug, makes, models, years, gensFor, getModel, makeCar, parse, parseTyre, decode, tyreDiameter, plusSizes, typicalLiSr, wheelSizeFit, wheelFits, wheelsForCar, tyreAvail, tyrePrice, tyreStock, tyresForSize, carTyreSizes, searchVehicles, knownSizes, sizeKnown, closestSizes, pcdMatch, specMatch, wheelsForSpec, LOAD, SPEED };
})();
