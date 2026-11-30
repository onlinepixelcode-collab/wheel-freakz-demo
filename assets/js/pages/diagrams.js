/* Wheel Freakz — technical fitment diagrams (shared by fitment-guide.html and car.html)
   Every drawing is generated from real numbers and drawn to scale (one px-per-mm factor per view;
   enlarged views state their magnification). Styling lives in assets/css/pages/guide.css (.wd).
   Public API (window.WFD): tyre, pcd, offset, bore, plus, wear, WEAR, LOAD, SPEED, marking, geo, dim */
(function () {
  let UID = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f = (n, dp = 1) => { const v = +(+n).toFixed(dp); return String(Object.is(v, -0) ? 0 : v); };
  const sg = (n, dp = 1) => (n > 0 ? '+' : n < 0 ? '−' : '±') + f(Math.abs(n), dp);
  const etS = et => 'ET' + (et < 0 ? '−' + Math.abs(et) : et);
  const IN = 25.4, FLANGE = 17.5, LIP = 12.7; // mm: rim flange height (J contour), ½" flange allowance each side
  const CW = 0.6; // JetBrains Mono advance width (em)

  /* ---------- reference tables (ISO 4000 / ETRTO) ---------- */
  const LOAD = {}; [250, 257, 265, 272, 280, 290, 300, 307, 315, 325, 335, 345, 355, 365, 375, 387, 400, 412, 425, 437, 450, 462, 475, 487, 500, 515, 530, 545, 560, 580, 600, 615, 630, 650, 670, 690, 710, 730, 750, 775, 800, 825, 850, 875, 900, 925, 950, 975, 1000, 1030, 1060, 1090, 1120, 1150, 1180, 1215, 1250, 1285, 1320, 1360, 1400, 1450, 1500, 1550, 1600, 1650, 1700, 1750, 1800, 1850, 1900].forEach((kg, i) => { LOAD[60 + i] = kg; });
  const SPEED = { J: 100, K: 110, L: 120, M: 130, N: 140, P: 150, Q: 160, R: 170, S: 180, T: 190, U: 200, H: 210, V: 240, W: 270, Y: 300 };
  const CONSTR = { R: 'Radial', ZR: 'Radial, rated over 240 km/h', RF: 'Radial, run-flat', D: 'Diagonal (cross-ply)', '-': 'Diagonal (cross-ply)', B: 'Bias-belted' };

  /* ---------- geometry ---------- */
  function geo(t) {
    const sw = t.w * t.p / 100, rim = t.d * IN, od = rim + 2 * sw, circ = Math.PI * od;
    return { sw, rim, od, circ, rev: 1e6 / circ };
  }
  function measRim(t) { // approximate ETRTO measuring-rim width (inches) when the real wheel width is unknown
    const k = t.p <= 35 ? 0.88 : t.p <= 50 ? 0.85 : t.p <= 65 ? 0.76 : 0.7;
    return Math.max(4.5, Math.round((t.w * k / IN + 0.15) * 2) / 2);
  }
  function parseMarking(raw) {
    const s = String(raw || '').toUpperCase().replace(/\s+/g, ' ').trim();
    const m = s.match(/(\d{3})\s*\/\s*(\d{2})\s*(ZR|RF|R|D|B|-)?\s*F?\s*(\d{2})(?:\s*(\d{2,3})(?:\/(\d{2,3}))?\s*(\(Y\)|[A-Z]))?/);
    if (!m) return null;
    const li = m[5] ? +m[5] : null, sr = m[7] ? m[7].replace(/[()]/g, '') : null;
    return { w: +m[1], p: +m[2], c: m[3] || 'R', d: +m[4], li, li2: m[6] ? +m[6] : null, sr, srOver: m[7] === '(Y)' };
  }
  function toTyre(t) { if (!t) return null; if (typeof t === 'string') { const m = parseMarking(t); return m ? { w: m.w, p: m.p, d: m.d, li: m.li, sr: m.sr, str: `${m.w}/${m.p} R${m.d}` } : null; } return t.w && t.p && t.d ? t : null; }

  /* ---------- SVG primitives ---------- */
  function open(w, h, title, desc, cls = '') {
    const id = 'wd' + (++UID);
    const head = `<svg class="wd ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${id}t ${id}d"><title id="${id}t">${esc(title)}</title><desc id="${id}d">${esc(desc)}</desc>
<defs><marker id="${id}a" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 1.6 10 5 0 8.4z" class="wd-ak"/></marker><marker id="${id}r" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 1.6 10 5 0 8.4z" class="wd-ar"/></marker><pattern id="${id}h" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4.5" height="4.5" class="wd-hb"/><line x1="0" y1="0" x2="0" y2="4.5" class="wd-hl"/></pattern></defs>`;
    return { id, head };
  }
  const T = (x, y, s, cls = '', anchor = 'start', extra = '') => `<text x="${f(x, 2)}" y="${f(y, 2)}" class="${cls}" text-anchor="${anchor}"${extra}>${s}</text>`;
  const L = (x1, y1, x2, y2, cls = 'wd-th') => `<line x1="${f(x1, 2)}" y1="${f(y1, 2)}" x2="${f(x2, 2)}" y2="${f(y2, 2)}" class="${cls}"/>`;
  const C = (cx, cy, r, cls, extra = '') => `<circle cx="${f(cx, 2)}" cy="${f(cy, 2)}" r="${f(Math.max(0, r), 2)}" class="${cls}"${extra}/>`;
  const tw = (s, fs) => String(s).length * fs * CW; // text width (mono)

  /* Linear dimension: arrows on both ends, label centred on the line (above by default).
     o: red, below (label under line), lx/ly (label override), fs, out (force arrows outside), cls */
  function dim(id, x1, y1, x2, y2, label, o = {}) {
    const red = !!o.red, mk = `url(#${id}${red ? 'r' : 'a'})`, lc = red ? 'wd-dl wd-red' : 'wd-dl';
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
    let a = Math.atan2(dy, dx) * 180 / Math.PI; if (a > 90) a -= 180; if (a <= -90) a += 180;
    const fs = o.fs || 12.5;
    let s = '';
    if (len < 20 || o.out) {
      s += `<line x1="${f(x1 - ux * 11, 2)}" y1="${f(y1 - uy * 11, 2)}" x2="${f(x1, 2)}" y2="${f(y1, 2)}" class="${lc}" marker-end="${mk}"/><line x1="${f(x2 + ux * 11, 2)}" y1="${f(y2 + uy * 11, 2)}" x2="${f(x2, 2)}" y2="${f(y2, 2)}" class="${lc}" marker-end="${mk}"/>` + L(x1, y1, x2, y2, lc);
    } else s += `<line x1="${f(x1, 2)}" y1="${f(y1, 2)}" x2="${f(x2, 2)}" y2="${f(y2, 2)}" class="${lc}" marker-start="${mk}" marker-end="${mk}"/>`;
    if (label) {
      const rad = a * Math.PI / 180, nx = Math.sin(rad), ny = -Math.cos(rad);
      const off = o.below ? -(fs * 0.95 + 3) : 4;
      const at = o.at == null ? 0.5 : o.at;
      let mx = x1 + (x2 - x1) * at + nx * off, my = y1 + (y2 - y1) * at + ny * off;
      if (o.lx != null) { mx = o.lx; my = o.ly; }
      s += `<text x="${f(mx, 2)}" y="${f(my, 2)}" class="wd-dt${red ? ' wd-tr' : ''}" text-anchor="${o.anchor || 'middle'}" style="font-size:${fs}px"${Math.abs(a) > 0.5 && o.lx == null ? ` transform="rotate(${f(a, 2)} ${f(mx, 2)} ${f(my, 2)})"` : ''}>${label}</text>`;
    }
    return `<g class="wd-dim">${s}</g>`;
  }

  /* ---------- tyre & rim section profiles (mm, x across, y up from bead seat) ---------- */
  function tyrePath(tyreW, H, A, P, o = {}) {
    const W2 = tyreW / 2, T2 = Math.min(W2 * 0.84, W2 - 6), toe = Math.max(A - 16, 8);
    const S = [A + 6, FLANGE + 3.5], yM = Math.max(FLANGE + 8, H * 0.45);
    const tread = o.tread == null ? 8 : o.tread, crown = Math.min(18, H * 0.3), wall = Math.min(9, H * 0.12);
    const right = (sgn) => {
      const p = (x, y) => P(sgn * x, y);
      return { heel: p(A - 0.6, 0), up: p(A - 0.6, FLANGE - 3), S: p(S[0], S[1]), q: p(A + 1, FLANGE + 3),
        c1: p(S[0] + (W2 - S[0]) * 0.75, S[1] + 2), c2: p(W2, yM - (yM - S[1]) * 0.45), M: p(W2, yM),
        c3: p(W2, yM + (H - yM) * 0.72), c4: p(T2 + (W2 - T2) * 0.55, H), Cr: p(T2, H), toe: p(toe, 0),
        iToe: p(toe, 6), iM: p(W2 - wall, yM), ic1: p(W2 - wall - 2, S[1] + 4), ic2: p(W2 - wall, yM - 10),
        ic3: p(W2 - wall, yM + (H - crown - yM) * 0.7), ic4: p(T2 - 4, H - crown), iCr: p(T2 - 10, H - crown), iS: p(A - 6, 9) };
    };
    const R = right(1), Lf = right(-1), pt = q => `${f(q[0], 2)} ${f(q[1], 2)}`;
    const grooves = (tyreW >= 225 ? [-0.3, -0.1, 0.1, 0.3] : tyreW >= 175 ? [-0.25, 0, 0.25] : [-0.2, 0.2]).map(k => k * T2 * 2).sort((a, b) => b - a);
    const gw = Math.max(5, tyreW * 0.04);
    let crownPath = '';
    grooves.forEach(gx => { crownPath += ` L${pt(P(gx + gw / 2, H))} L${pt(P(gx + gw / 2, H - tread))} L${pt(P(gx - gw / 2, H - tread))} L${pt(P(gx - gw / 2, H))}`; });
    return `M${pt(R.toe)} L${pt(R.heel)} L${pt(R.up)} Q${pt(R.q)} ${pt(R.S)} C${pt(R.c1)} ${pt(R.c2)} ${pt(R.M)} C${pt(R.c3)} ${pt(R.c4)} ${pt(R.Cr)}${crownPath} L${pt(Lf.Cr)} C${pt(Lf.c4)} ${pt(Lf.c3)} ${pt(Lf.M)} C${pt(Lf.c2)} ${pt(Lf.c1)} ${pt(Lf.S)} Q${pt(Lf.q)} ${pt(Lf.up)} L${pt(Lf.heel)} L${pt(Lf.toe)} L${pt(Lf.iToe)} L${pt(Lf.iS)} C${pt(Lf.ic1)} ${pt(Lf.ic2)} ${pt(Lf.iM)} C${pt(Lf.ic3)} ${pt(Lf.ic4)} ${pt(Lf.iCr)} L${pt(R.iCr)} C${pt(R.ic4)} ${pt(R.ic3)} ${pt(R.iM)} C${pt(R.ic2)} ${pt(R.ic1)} ${pt(R.iS)} L${pt(R.iToe)} Z`;
  }
  function rimPath(A, P) { // J-contour rim section, symmetric drop centre, 6 mm barrel
    const w = Math.max(6, A - 34), pt = (x, y) => { const q = P(x, y); return `${f(q[0], 2)} ${f(q[1], 2)}`; };
    return `M${pt(A + 7, 14)} Q${pt(A + 7, 19.5)} ${pt(A + 3, 19.5)} Q${pt(A, 19.5)} ${pt(A, 16)} L${pt(A, 0)} L${pt(A - 24, 0)} L${pt(w + 2, -17)} L${pt(-w - 2, -17)} L${pt(-A + 24, 0)} L${pt(-A, 0)} L${pt(-A, 16)} Q${pt(-A, 19.5)} ${pt(-A - 3, 19.5)} Q${pt(-A - 7, 19.5)} ${pt(-A - 7, 14)} L${pt(-A - 6, -6)} L${pt(-A + 26, -6)} L${pt(-w + 2, -23)} L${pt(w - 2, -23)} L${pt(A - 26, -6)} L${pt(A + 6, -6)} Z`;
  }

  /* =========================================================
     1. TYRE — side view + section A–A, dimensioned; optional sidewall decoder
     t = {w,p,d} (or size string); o = {rimW (J inches), raw (full marking), compact, title}
     ========================================================= */
  function tyre(t0, o = {}) {
    const t = toTyre(t0);
    if (!t) { const s = open(400, 120, 'Tyre size not recognised', 'Type a size like 255/35 R19.'); return s.head + T(200, 64, 'Size not recognised — e.g. 255/35 R19', 'wd-tb', 'middle') + '</svg>'; }
    const g = geo(t), J = o.rimW || measRim(t), A = J * IN / 2, raw = o.raw ? parseMarking(o.raw) : null;
    const size = `${t.w}/${t.p} R${t.d}`;
    const desc = `${size}: section width ${t.w} mm, sidewall ${f(g.sw, 2)} mm (${t.p}% of width), rim ${t.d} in = ${f(g.rim, 1)} mm, overall diameter ${f(g.od, 1)} mm, circumference ${Math.round(g.circ)} mm, ${Math.round(g.rev)} revolutions per km.`;
    if (o.compact) return tyreCompact(t, g, size, desc, o);
    const W = 400, mainH = 262, decH = raw ? 230 : 0;
    const s = open(W, mainH + decH, `${size} tyre, drawn to scale`, desc + (raw ? ' ' + markingDesc(raw) : ''), 'wd-tyre');
    const id = s.id;
    let b = s.head;
    // ---- side view
    const s1 = 176 / g.od, R = g.od / 2 * s1, rR = g.rim / 2 * s1, fR = (g.rim / 2 + FLANGE) * s1, cx = 128, cy = 122;
    b += T(10, 16, esc(size), 'wd-tl') + T(W - 10, 16, 'TO SCALE · mm', 'wd-tm', 'end');
    b += C(cx, cy, R, 'wd-rb') + C(cx, cy, R - 8 * s1, 'wd-th wd-mu', ' stroke-dasharray="2 3"') + C(cx, cy, fR, 'wd-mt') + C(cx, cy, rR, 'wd-th', ' stroke-dasharray="5 3"');
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; b += `<path d="M${f(cx + Math.cos(a - 0.12) * rR * 0.3, 2)} ${f(cy + Math.sin(a - 0.12) * rR * 0.3, 2)} L${f(cx + Math.cos(a - 0.2) * rR * 0.92, 2)} ${f(cy + Math.sin(a - 0.2) * rR * 0.92, 2)} A${f(rR * 0.92, 2)} ${f(rR * 0.92, 2)} 0 0 1 ${f(cx + Math.cos(a + 0.2) * rR * 0.92, 2)} ${f(cy + Math.sin(a + 0.2) * rR * 0.92, 2)} L${f(cx + Math.cos(a + 0.12) * rR * 0.3, 2)} ${f(cy + Math.sin(a + 0.12) * rR * 0.3, 2)} Z" class="wd-mt2"/>`; }
    b += C(cx, cy, rR * 0.3, 'wd-mt2') + L(cx - R - 7, cy, cx + R + 7, cy, 'wd-cl') + L(cx, cy - R - 7, cx, cy + R + 7, 'wd-cl');
    // OD (left), rim Ø (through centre), sidewall (right, red)
    const xo = cx - R - 16;
    b += L(cx - 4, cy - R, xo - 4, cy - R, 'wd-ex') + L(cx - 4, cy + R, xo - 4, cy + R, 'wd-ex');
    b += dim(id, xo, cy + R, xo, cy - R, `Ø ${f(g.od)}`);
    b += dim(id, cx - rR, cy + rR * 0.42, cx + rR, cy + rR * 0.42, `${t.d}″ ${f(g.rim)}`, { fs: 11.5 });
    b += L(cx - rR, cy, cx - rR, cy + rR * 0.42 + 4, 'wd-ex') + L(cx + rR, cy, cx + rR, cy + rR * 0.42 + 4, 'wd-ex');
    const xs = cx + R + 15;
    b += L(cx + 4, cy - R, xs + 4, cy - R, 'wd-ex') + L(cx + 4, cy - rR, xs + 4, cy - rR, 'wd-ex');
    b += dim(id, xs, cy - rR, xs, cy - R, f(g.sw, 2), { red: true, fs: 12 });
    b += T(cx, cy + R + 22, 'SIDE VIEW', 'wd-cap', 'middle');
    // ---- section A–A
    const s2 = Math.min(118 / Math.max(t.w, J * IN + 16), 150 / (g.sw + 45)), x2 = 322, yb = 176;
    const P = (x, y) => [x2 + x * s2, yb - y * s2];
    b += `<path d="${tyrePath(t.w, g.sw, A, P)}" class="wd-rb" fill-rule="evenodd"/>`;
    b += `<path d="${rimPath(A, P)}" class="wd-mt" fill="url(#${id}h)"/>`;
    b += L(x2, yb - g.sw * s2 - 10, x2, yb + 30 * s2, 'wd-cl');
    const top = yb - g.sw * s2, wy = top - 13;
    b += L(x2 - t.w / 2 * s2, yb - Math.max(FLANGE + 8, g.sw * 0.45) * s2, x2 - t.w / 2 * s2, wy - 4, 'wd-ex') + L(x2 + t.w / 2 * s2, yb - Math.max(FLANGE + 8, g.sw * 0.45) * s2, x2 + t.w / 2 * s2, wy - 4, 'wd-ex');
    b += dim(id, x2 - t.w / 2 * s2, wy, x2 + t.w / 2 * s2, wy, `${t.w}`, { fs: 12.5 });
    const xh = x2 + Math.max(t.w / 2, A + 8) * s2 + 12;
    b += L(x2 + (A + 8) * s2, yb, xh + 4, yb, 'wd-ex') + L(x2 + t.w * 0.3 * s2, top, xh + 4, top, 'wd-ex');
    b += dim(id, xh, yb, xh, top, `${t.p}%`, { red: true, fs: 12 });
    const ry = yb + 23 * s2 + 12;
    b += L(x2 - A * s2, yb, x2 - A * s2, ry + 4, 'wd-ex') + L(x2 + A * s2, yb, x2 + A * s2, ry + 4, 'wd-ex');
    b += dim(id, x2 - A * s2, ry, x2 + A * s2, ry, `${o.rimW ? '' : '≈'}${f(J)}J`, { below: true, fs: 11.5 });
    b += T(x2, 236, `SECTION A–A ×${f(s2 / s1)}`, 'wd-cap', 'middle');
    // readout
    b += L(10, 245, W - 10, 245, 'wd-th wd-mu');
    b += T(10, 259, `C ${Math.round(g.circ)} mm · ${Math.round(g.rev)} rev/km · sidewall ${f(g.sw, 2)} = ${t.p}% × ${t.w}`, 'wd-tm');
    if (raw) b += marking(raw, { id, y: mainH + 8, w: W, inner: true });
    return b + '</svg>';
  }
  function tyreCompact(t, g, size, desc, o) {
    const W = 240, H = 214, s = open(W, H, `${size} tyre, drawn to scale`, desc, 'wd-tyre wd-compact'), id = s.id;
    const sc = (o.scale || 170) / g.od, R = g.od / 2 * sc, rR = g.rim / 2 * sc, fR = (g.rim / 2 + FLANGE) * sc, cx = 118, cy = 104;
    let b = s.head + C(cx, cy, R, 'wd-rb') + C(cx, cy, fR, 'wd-mt') + C(cx, cy, rR, 'wd-th', ' stroke-dasharray="5 3"') + C(cx, cy, rR * 0.28, 'wd-mt2');
    b += L(cx - R - 6, cy, cx + R + 6, cy, 'wd-cl') + L(cx, cy - R - 6, cx, cy + R + 6, 'wd-cl');
    const xo = cx - R - 14, xs = cx + R + 13;
    b += L(cx - 4, cy - R, xo - 4, cy - R, 'wd-ex') + L(cx - 4, cy + R, xo - 4, cy + R, 'wd-ex') + dim(id, xo, cy + R, xo, cy - R, `Ø ${f(g.od)}`, { fs: 12 });
    b += L(cx + 4, cy - R, xs + 4, cy - R, 'wd-ex') + L(cx + 4, cy - rR, xs + 4, cy - rR, 'wd-ex') + dim(id, xs, cy - rR, xs, cy - R, f(g.sw, 1), { red: true, fs: 12 });
    b += T(cx, cy + 4, `${t.d}″`, 'wd-tb', 'middle');
    return b + T(cx, H - 4, `C ${Math.round(g.circ)} · ${Math.round(g.rev)} rev/km`, 'wd-tm', 'middle') + '</svg>';
  }

  /* Sidewall marking decoder (group or standalone svg) */
  function markingDesc(m) {
    const g = geo(m);
    return `Marking ${m.w}/${m.p} ${m.c}${m.d}${m.li ? ' ' + m.li + (m.li2 ? '/' + m.li2 : '') + (m.sr || '') : ''}: width ${m.w} mm; aspect ${m.p}% so sidewall ${f(g.sw, 2)} mm; ${CONSTR[m.c] || 'Radial'}; rim ${m.d} in (${f(g.rim)} mm)` + (m.li ? `; load index ${m.li} = ${LOAD[m.li] || '?'} kg per tyre` : '') + (m.sr ? `; speed ${m.sr} = ${m.srOver ? 'over 300' : SPEED[m.sr] || '?'} km/h` : '') + '. DOT date code 2324 = week 23 of 2024.';
  }
  function marking(raw, o = {}) {
    const m = typeof raw === 'string' ? parseMarking(raw) : raw; if (!m) return '';
    const W = o.w || 400, y0 = o.inner ? o.y : 4, g = geo(m);
    const tokens = [{ s: String(m.w), n: 1 }, { s: '/' }, { s: String(m.p), n: 2 }, { s: ' ' }, { s: m.c, n: 3 }, { s: String(m.d), n: 4 }];
    if (m.li) { tokens.push({ s: ' ' }, { s: String(m.li) + (m.li2 ? '/' + m.li2 : ''), n: 5 }); if (m.sr) tokens.push({ s: (m.srOver ? '(Y)' : m.sr), n: 6 }); }
    const str = tokens.map(x => x.s).join(''), fs = Math.min(30, (W - 40) / (str.length * CW));
    let x = W / 2 - tw(str, fs) / 2, b = '';
    b += `<rect x="6" y="${y0}" width="${W - 12}" height="62" rx="12" class="wd-wall"/>`;
    b += `<path d="M14 ${y0 + 10} Q${W / 2} ${y0 + 2} ${W - 14} ${y0 + 10}" class="wd-wallhl"/>`;
    const badge = [];
    tokens.forEach(k => { const w = tw(k.s, fs); if (k.n) badge.push({ n: k.n, x: x + w / 2 }); b += T(x, y0 + 40, esc(k.s), 'wd-mark' + (k.n ? '' : ' wd-mark-sep'), 'start', ` style="font-size:${f(fs, 2)}px"`); x += w; });
    badge.forEach(q => { b += C(q.x, y0 + 53, 6.5, 'wd-badge') + T(q.x, y0 + 56.5, q.n, 'wd-badge-t', 'middle'); });
    const sp = m.sr ? (m.srOver ? 'over 300 km/h' : (SPEED[m.sr] ? SPEED[m.sr] + ' km/h' : '—')) : null;
    const boxes = [
      [1, 'WIDTH', `${m.w} mm`], [2, 'ASPECT', `${m.p}% → ${f(g.sw, 2)} mm`], [3, 'CONSTRUCTION', m.c === 'ZR' ? 'Radial · >240 km/h' : (CONSTR[m.c] || 'Radial')],
      [4, 'RIM Ø', `${m.d}″ = ${f(g.rim)} mm`],
      m.li ? [5, 'LOAD INDEX', `${m.li} = ${LOAD[m.li] ? LOAD[m.li] + ' kg' : '—'}`] : [5, 'LOAD INDEX', 'match the placard'],
      m.sr ? [6, 'SPEED', `${m.srOver ? '(Y)' : m.sr} = ${sp}`] : [6, 'SPEED', 'match the placard'],
    ];
    const bw = (W - 12 - 8) / 3, by = y0 + 72;
    boxes.forEach(([n, k, v], i) => {
      const bx = 6 + (i % 3) * (bw + 4), yy = by + Math.floor(i / 3) * 46, dimmed = (n === 5 && !m.li) || (n === 6 && !m.sr);
      b += `<rect x="${f(bx, 2)}" y="${yy}" width="${f(bw, 2)}" height="42" rx="8" class="wd-box${dimmed ? ' wd-box-off' : ''}"/>`;
      b += C(bx + 12, yy + 13, 6.5, dimmed ? 'wd-badge wd-badge-off' : 'wd-badge') + T(bx + 12, yy + 16.5, n, 'wd-badge-t', 'middle');
      b += T(bx + 23, yy + 17, k, 'wd-bk') + T(bx + 8, yy + 34, esc(v), dimmed ? 'wd-bv wd-off' : 'wd-bv', 'start', tw(v, 12) > bw - 14 ? ` textLength="${f(bw - 14, 2)}" lengthAdjust="spacingAndGlyphs"` : '');
    });
    const dy = by + 98;
    b += `<rect x="6" y="${dy}" width="${W - 12}" height="34" rx="8" class="wd-wall"/>`;
    b += T(16, dy + 22, 'DOT', 'wd-mark wd-mark-sm') + T(58, dy + 22, 'XXXX XXXX', 'wd-mark wd-mark-sm wd-mark-sep') + T(160, dy + 22, '2324', 'wd-mark wd-mark-sm wd-mark-hot');
    b += T(W - 14, dy + 15, 'date code: week 23', 'wd-dot', 'end') + T(W - 14, dy + 28, 'of 2024 (WWYY)', 'wd-dot', 'end');
    if (o.inner) return `<g class="wd-decode">${b}</g>`;
    const s = open(W, dy + 40, `Sidewall marking ${str}`, markingDesc(m), 'wd-marking');
    return s.head + b + '</svg>';
  }

  /* =========================================================
     2. PCD — hub face to scale. n studs, d PCD mm, cb bore mm
     o = {thread:'M14x1.25', fastener:'bolt'|'nut', make, compact}
     ========================================================= */
  function threadDia(th, n, d) { const m = /M(\d+)/i.exec(th || ''); if (m) return +m[1]; if (/1\/2/.test(th || '')) return 12.7; return n >= 6 || n === 4 ? 12 : 14; }
  function seatFor(make, fastener) {
    const m = String(make || '').toLowerCase();
    if (/volkswagen|audi|skoda|seat|cupra|porsche|bentley|lamborghini|mercedes|smart|honda/.test(m)) return 'radius (ball) seat';
    if (/toyota|lexus/.test(m) && fastener === 'nut') return 'flat seat with washer (OEM alloys)';
    return '60° cone seat';
  }
  function pcdInfo(n, d, th) {
    const r = threadDia(th, n, d) / 2, adj = d * Math.sin(Math.PI / n);
    if (n % 2 === 0) return { adj, method: 'opposite', cc: d, approx: d };
    const k = Math.floor(n / 2), cc = d * Math.sin(Math.PI * k / n); // 5-lug: stud 1 → stud 3
    return { adj, method: 'skip', cc, approx: cc + r, factor: Math.sin(Math.PI * k / n) };
  }
  function pcd(n, d, cb, o = {}) {
    n = +n || 5; d = +d || 112;
    const th = o.thread || null, td = threadDia(th, n, d), fast = o.fastener || null;
    const cbv = cb || null, cbDraw = cbv || Math.min(d * 0.6, d - td - 26);
    const info = pcdInfo(n, d, th), seat = fast ? seatFor(o.make, fast) : null;
    const compact = !!o.compact, W = 400, Hd = compact ? 400 : 404, H = compact ? 400 : 512;
    const desc = `${n}×${d} bolt pattern: ${n} ${fast ? fast + 's' : 'studs'} on a ${d} mm pitch circle${cbv ? ', centre bore ' + cbv + ' mm' : ''}${th ? ', thread ' + th.replace('x', '×') : ''}${seat ? ', typical ' + seat : ''}. ${info.method === 'skip' ? `Measure centre of one stud to the far edge of the third stud: ${f(info.approx)} mm, close to the PCD; exactly, PCD = ${f(info.cc)} ÷ ${f(info.factor, 3)}.` : `Opposite stud centres are exactly ${d} mm apart.`} Adjacent studs ${f(info.adj)} mm apart.`;
    const s = open(W, H, `${n}×${d} bolt pattern, drawn to scale`, desc, 'wd-pcd' + (compact ? ' wd-compact' : '')), id = s.id;
    const Rf = d / 2 + Math.max(20, td * 1.7), sc = (compact ? 168 : 146) / Rf, cx = 200, cy = compact ? 200 : 196;
    const Rp = d / 2 * sc, rb = cbDraw / 2 * sc, rt = td / 2 * sc;
    let b = s.head;
    b += C(cx, cy, Rf * sc, 'wd-mt') + C(cx, cy, Rf * sc - 5, 'wd-th wd-mu');
    b += C(cx, cy, rb + 7 * sc, 'wd-mt2') + C(cx, cy, rb, 'wd-mt3') + C(cx, cy, rb * 0.62, 'wd-hole');
    b += C(cx, cy, Rp, 'wd-cl wd-cl-r');
    b += L(cx - Rf * sc - 8, cy, cx + Rf * sc + 8, cy, 'wd-cl') + L(cx, cy - Rf * sc - 8, cx, cy + Rf * sc + 8, 'wd-cl');
    const a0 = n % 2 ? -90 : 0, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (a0 + i * 360 / n) * Math.PI / 180, x = cx + Math.cos(a) * Rp, y = cy + Math.sin(a) * Rp; pts.push([x, y]);
      const isNut = fast === 'nut';
      b += `<g class="d-bolt" style="--i:${i}">`;
      if (isNut) b += C(x, y, rt, 'wd-stud') + `<path d="M${f(x + rt * 0.8, 2)} ${f(y, 2)} A${f(rt * 0.8, 2)} ${f(rt * 0.8, 2)} 0 1 0 ${f(x, 2)} ${f(y + rt * 0.8, 2)}" class="wd-thr"/>`;
      else b += C(x, y, rt * 0.86, 'wd-hole') + `<path d="M${f(x + rt, 2)} ${f(y, 2)} A${f(rt, 2)} ${f(rt, 2)} 0 1 0 ${f(x, 2)} ${f(y + rt, 2)}" class="wd-thr"/>`;
      b += L(x - rt - 3, y, x + rt + 3, y, 'wd-cl wd-cl-s') + L(x, y - rt - 3, x, y + rt + 3, 'wd-cl wd-cl-s') + '</g>';
      if (!compact) b += T(cx + Math.cos(a) * (Rp + rt + 13), cy + Math.sin(a) * (Rp + rt + 13) + 4, i + 1, 'wd-num', 'middle');
    }
    if (compact) {
      b += T(cx, cy - 6, `${n}×${d}`, 'wd-hero', 'middle');
      if (cbv) b += T(cx, cy + 16, `CB ${cbv}`, 'wd-tb', 'middle');
      return b + '</svg>';
    }
    // PCD dimension (horizontal diameter of the pitch circle)
    const dy = cy + Rf * sc + 20;
    b += L(cx - Rp, cy, cx - Rp, dy + 4, 'wd-ex') + L(cx + Rp, cy, cx + Rp, dy + 4, 'wd-ex');
    b += dim(id, cx - Rp, dy, cx + Rp, dy, `PCD Ø ${d}`, { red: true, below: false, fs: 13 });
    // centre bore diameter (diametral, at -35°)
    if (cbv) { const a = -35 * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a); b += dim(id, cx - ux * rb, cy - uy * rb, cx + ux * rb, cy + uy * rb, `Ø${cbv}`, { fs: 12 }); }
    else b += T(cx, cy + 4, 'CB varies', 'wd-tm', 'middle');
    // measuring overlay
    if (info.method === 'skip') {
      const A = pts[0], Cc = pts[Math.floor(n / 2)], ux = (Cc[0] - A[0]) / info.cc / sc, uy = (Cc[1] - A[1]) / info.cc / sc;
      const E = [Cc[0] + ux * rt, Cc[1] + uy * rt];
      b += `<g class="wd-meas">${dim(id, A[0], A[1], E[0], E[1], `≈${f(info.approx)}`, { red: true, fs: 12, at: 0.24 })}</g>`;
    } else {
      const i1 = n === 4 ? 1 : 1, i2 = i1 + n / 2, A = pts[i1], B = pts[i2];
      b += `<g class="wd-meas">${dim(id, A[0], A[1], B[0], B[1], `= ${d}`, { red: true, fs: 12, at: 0.22 })}</g>`;
    }
    // scale bar (top right) + title
    const bar = 50 * sc, bx = W - 14 - bar;
    b += `<path d="M${f(bx, 2)} 26 v-6 h${f(bar, 2)} v6" class="wd-th"/>` + L(bx + bar / 2, 20, bx + bar / 2, 24) + T(bx + bar / 2, 36, '50 mm', 'wd-tm', 'middle');
    b += T(12, 24, `${n}×${d}`, 'wd-tl') + T(12, 40, compact ? '' : 'HUB FACE · TO SCALE', 'wd-tm');
    // info block
    const iy = Hd + 8, thS = th ? th.replace('x', '×') : 'M12/M14 (varies)';
    b += L(10, iy - 6, W - 10, iy - 6, 'wd-th wd-mu');
    b += T(10, iy + 10, `${n} × ${esc(thS)} ${fast ? fast.toUpperCase() + 'S' : 'STUDS/BOLTS'}`, 'wd-tb') + (seat ? T(10, iy + 26, `seat: ${seat} · typical, check`, 'wd-tm') : T(10, iy + 26, 'thread & seat depend on the car', 'wd-tm'));
    b += T(10, iy + 46, `HOW TO MEASURE (${n}-LUG)`, 'wd-bk wd-tr');
    if (info.method === 'skip') {
      b += T(10, iy + 62, `centre of stud 1 → far edge of stud ${Math.floor(n / 2) + 1}`, 'wd-tm') + T(10, iy + 77, `${f(info.cc)} + ${f(td / 2)} = ${f(info.approx)} mm ≈ PCD (quick check)`, 'wd-tm');
      b += T(10, iy + 92, `exact: ${f(info.cc)} ÷ ${f(info.factor, 3)} (sin ${f(180 * Math.floor(n / 2) / n, 0)}°) = ${f(info.cc / info.factor)}`, 'wd-tm');
    } else {
      b += T(10, iy + 62, `centre of stud to centre of the opposite stud`, 'wd-tm') + T(10, iy + 77, `= ${d} mm exactly (or near edge → far edge)`, 'wd-tm');
      b += T(10, iy + 92, `adjacent studs: ${f(info.adj)} mm (PCD × sin ${f(180 / n, 0)}°)`, 'wd-tm');
    }
    return b + '</svg>';
  }

  /* =========================================================
     3. OFFSET — half-section through wheel + tyre, to scale
     et mm, w J inches; o = {ref:{et,w}, tyre:'255/35 R19'|{w,p,d}, d (rim in), cb, pcd (mm), thread, fastener, env, arch, strut}
     Convention: overall width = J + 25.4 mm (12.7 mm flange each side).
       backspacing BS = J/2 + ET + 12.7   frontspacing FS = J/2 − ET + 12.7   (mm; inches = /25.4)
     ========================================================= */
  function spacing(et, w) { const J = w * IN; return { J, ow: J + 2 * LIP, bs: J / 2 + et + LIP, fs: J / 2 - et + LIP }; }
  function offset(et, w, o = {}) {
    et = +et; w = +w;
    const ref = o.ref && (o.ref.et !== et || o.ref.w !== w) ? o.ref : null, refAny = o.ref || null;
    let ty = toTyre(o.tyre);
    const assumed = !ty;
    if (!ty) { const d = o.d || 18, tw0 = Math.round((w * IN + 20) / 5) * 5; ty = { w: tw0, p: d >= 19 ? 35 : d >= 18 ? 40 : 45, d }; }
    const g = geo(ty), rimR = g.rim / 2, A = w * IN / 2, sp = spacing(et, w), sr = refAny ? spacing(refAny.et, refAny.w) : null;
    const P0 = o.pcd || 112, cbv = o.cb || 66.6, td = threadDia(o.thread, 5, P0);
    const poke = sr ? sp.fs - sr.fs : 0, inner = sr ? sp.bs - sr.bs : 0;
    const arch = o.arch == null ? 17 : o.arch, strut = o.strut == null ? 13 : o.strut;
    const archGap = sr ? Math.round(arch - poke) : arch, strutGap = sr ? Math.round(strut - inner) : strut;
    // extents in mm (x: 0 = mounting face, + outboard)
    const xs = [-sp.bs, sp.fs, -et - ty.w / 2, -et + ty.w / 2, -70];
    if (sr) xs.push(-sr.bs, sr.fs, -refAny.et - ty.w / 2, -refAny.et + ty.w / 2);
    if (o.env && sr) xs.push(sr.fs + arch + 4, -sr.bs - strut - 10);
    const xmin = Math.min(...xs) - 12, xmax = Math.max(...xs) + 12;
    const W = 400, k = Math.min(370 / (xmax - xmin), 250 / (g.od / 2 + 18)), x0 = W / 2 - k * (xmin + xmax) / 2;
    const yAx = 34 + k * (g.od / 2 + 16), X = x => x0 + k * x, Y = r => yAx - k * r;
    const rows = 4 + (ref ? 1 : 0), H = Math.round(yAx + 26 + rows * 22 + (ref ? 26 : 14));
    const desc = `Wheel ${w}J ${etS(et)}${assumed ? '' : ' with ' + ty.w + '/' + ty.p + ' R' + ty.d}: mounting face ${Math.abs(et)} mm ${et >= 0 ? 'outboard' : 'inboard'} of the wheel centreline. Backspacing ${f(sp.bs)} mm (${f(sp.bs / IN, 2)} in), frontspacing ${f(sp.fs)} mm (${f(sp.fs / IN, 2)} in), overall width ${f(sp.ow)} mm.` + (ref ? ` Versus ${ref.w}J ${etS(ref.et)}: outer lip ${sg(poke)} mm, inner lip ${sg(inner)} mm.` : '');
    const s = open(W, H, `Offset ${etS(et)} on a ${w}J wheel, drawn to scale`, desc, 'wd-off'), id = s.id;
    let b = s.head;
    b += T(10, 16, '◀ INBOARD', 'wd-tm') + T(W - 10, 16, 'OUTBOARD ▶', 'wd-tm', 'end');
    // environment (guide only)
    if (o.env && sr) {
      const xa = X(sr.fs + arch), xst = X(-sr.bs - strut);
      b += L(xa, Y(g.od / 2 + 14), xa, Y(rimR - 10), 'wd-env') + T(xa - 3, Y(g.od / 2 + 14) - 4, 'ARCH*', 'wd-tm wd-sm', 'end');
      b += `<rect x="${f(xst - 14, 2)}" y="${f(Y(rimR - 12), 2)}" width="14" height="${f(k * (rimR * 0.62), 2)}" rx="4" class="wd-envfill"/>` + T(xst - 7, Y(rimR - 12) - 5, 'STRUT*', 'wd-tm wd-sm', 'middle');
    }
    // ghost reference
    const wheelAt = (e, wJ, cls, fillTyre) => {
      const a = wJ * IN / 2, xc = -e, P = (x, y) => [X(xc + x), Y(rimR + y)];
      return `<path d="${tyrePath(ty.w, g.sw, a, P)}" class="${fillTyre ? 'wd-rb' : cls}" fill-rule="evenodd"/><path d="${rimPath(a, P)}" class="${fillTyre ? 'wd-mt' : cls}"${fillTyre ? ` fill="url(#${id}h)"` : ''}/>`;
    };
    // hub (inboard of face)
    const Rh = P0 / 2 + 18;
    b += `<path d="M${f(X(-14), 2)} ${f(Y(0), 2)} V${f(Y(Rh), 2)} H${f(X(0), 2)} V${f(Y(cbv / 2), 2)} H${f(X(9), 2)} V${f(Y(cbv / 2 - 4), 2)} H${f(X(4), 2)} V${f(Y(0), 2)} Z" class="wd-mt2"/>`;
    b += `<path d="M${f(X(-14), 2)} ${f(Y(0), 2)} V${f(Y(cbv / 2 + 8), 2)} H${f(X(-62), 2)} V${f(Y(0), 2)} Z" class="wd-mt2"/>`;
    b += T(X(-38), Y(cbv / 4) + 4, 'HUB', 'wd-tm wd-sm', 'middle');
    // the wheel: tyre + rim + disc
    if (ref) b += `<g class="wd-ghost">${wheelAt(ref.et, ref.w, 'wd-ghostp', false)}</g>`;
    b += `<g class="wd-wheel">${wheelAt(et, w, '', true)}`;
    const xo = -et + A, pad = 20, Rp = P0 / 2 + 22;
    b += `<path d="M${f(X(0), 2)} ${f(Y(cbv / 2 + 0.3), 2)} V${f(Y(Rp), 2)} L${f(X(Math.max(pad + 4, xo - 38)), 2)} ${f(Y(rimR - 23), 2)} L${f(X(Math.max(pad + 24, xo + 5)), 2)} ${f(Y(rimR - 6), 2)} L${f(X(pad), 2)} ${f(Y(Rp - 30), 2)} V${f(Y(cbv / 2 + 0.3), 2)} Z" class="wd-mt" fill="url(#${id}h)"/>`;
    // fastener through pad
    const fr = P0 / 2, isNut = o.fastener === 'nut';
    b += `<rect x="${f(X(-12), 2)}" y="${f(Y(fr + td / 2), 2)}" width="${f(k * (pad + 12 + (isNut ? 8 : 0)), 2)}" height="${f(k * td, 2)}" class="wd-stud"/>`;
    b += `<rect x="${f(X(pad), 2)}" y="${f(Y(fr + td * 0.95), 2)}" width="${f(k * 13, 2)}" height="${f(k * td * 1.9, 2)}" rx="1.5" class="wd-stud"/>`;
    b += '</g>';
    // centrelines & mounting face
    const xc = X(-et), topY = Y(g.od / 2) - 10;
    b += L(18, yAx, W - 18, yAx, 'wd-cl') + T(W - 18, yAx - 4, 'AXLE ℄', 'wd-tm wd-sm', 'end');
    b += L(xc, topY, xc, yAx + 8, 'wd-cl') + T(xc, topY - 3, 'WHEEL ℄', 'wd-tm wd-sm', 'middle');
    b += L(X(0), Y(Rh + 30), X(0), yAx + 10, 'wd-face') + T(X(0) + 4, Y(Rh + 30) + 2, 'MOUNTING FACE', 'wd-tr wd-sm', 'start');
    // dimensions below the axle
    const lipIn = X(-sp.bs), lipOut = X(sp.fs), fl1 = X(-et - A), fl2 = X(-et + A);
    let ry = yAx + 26;
    const ext = (xx, r0) => L(xx, Y(r0), xx, ry + 4 + 3 * 22, 'wd-ex');
    b += ext(lipIn, rimR + 14) + ext(lipOut, rimR + 14) + ext(X(0), 0);
    b += Math.abs(et) > 0.4 ? dim(id, xc, ry, X(0), ry, etS(et), { red: true, fs: 12.5 }) + L(xc, yAx + 8, xc, ry + 4, 'wd-ex') : T(X(0), ry + 4, 'ET0 · face on ℄', 'wd-dt wd-tr', 'middle');
    ry += 22; b += dim(id, lipIn, ry, X(0), ry, `BS ${f(sp.bs)} · ${f(sp.bs / IN, 2)}″`, { fs: 11.5 });
    ry += 22; b += dim(id, X(0), ry, lipOut, ry, `FS ${f(sp.fs)} · ${f(sp.fs / IN, 2)}″`, { fs: 11.5 });
    ry += 22; b += dim(id, lipIn, ry, lipOut, ry, `${w}J ${f(sp.J)} + 25.4 = ${f(sp.ow)}`, { fs: 11.5 });
    b += L(fl1, Y(rimR), fl1, Y(rimR) + 6, 'wd-ex') + L(fl2, Y(rimR), fl2, Y(rimR) + 6, 'wd-ex');
    if (sr && ref) {
      ry += 22;
      const rIn = X(-sr.bs), rOut = X(sr.fs);
      b += L(rIn, Y(rimR + 14), rIn, ry + 4, 'wd-ex wd-ghostp') + L(rOut, Y(rimR + 14), rOut, ry + 4, 'wd-ex wd-ghostp');
      b += Math.abs(inner) >= 0.5 ? dim(id, Math.min(rIn, lipIn), ry, Math.max(rIn, lipIn), ry, `${sg(inner, 0)}`, { red: true, fs: 11.5 }) : '';
      b += Math.abs(poke) >= 0.5 ? dim(id, Math.min(rOut, lipOut), ry, Math.max(rOut, lipOut), ry, `${sg(poke, 0)}`, { red: true, fs: 11.5 }) : '';
      b += T(W / 2, ry + 18, `vs ${ref.w}J ${etS(ref.et)} (dashed): inner ${sg(inner, 0)} · outer ${sg(poke, 0)} mm`, 'wd-tm', 'middle');
    }
    b += T(10, H - 6, `${assumed ? 'tyre ≈' + ty.w + '/' + ty.p + ' R' + ty.d + ' · ' : ''}BS/FS to lip (½″ flange)${o.env ? ' · *example' : ''}`, 'wd-tm wd-sm');
    return { svg: b + '</svg>', poke: Math.round(poke), inner: Math.round(inner), strutGap, archGap, bs: sp.bs, fs: sp.fs, ow: sp.ow, ref: sr };
  }

  /* =========================================================
     4. CENTRE BORE — hub spigot vs wheel bore, to scale
     ========================================================= */
  function bore(hub, wheel) {
    hub = +hub; wheel = +wheel;
    const ok = wheel + 0.05 >= hub, ring = ok && wheel > hub + 0.05, gap = (wheel - hub) / 2;
    const W = 400, H = 400, Ro = Math.max(hub, wheel) / 2 + 34, sc = 150 / Ro, cx = 200, cy = 186;
    const desc = `Hub spigot ${hub} mm, wheel centre bore ${wheel} mm: ${!ok ? `bore is ${f(hub - wheel, 2)} mm too small — will not fit` : ring ? `a ${wheel}→${hub} mm hub-centric ring fills a ${f(gap, 2)} mm radial gap` : 'exact hub-centric match'}.`;
    const s = open(W, H, `Centre bore ${wheel} mm on a ${hub} mm hub, to scale`, desc, 'wd-bore'), id = s.id;
    const Rh = hub / 2 * sc, Rw = wheel / 2 * sc;
    let b = s.head + T(12, 22, 'CENTRE BORE · TO SCALE', 'wd-tm');
    b += C(cx, cy, Ro * sc, 'wd-mt') + C(cx, cy, Rw, 'wd-hole');
    if (ring) b += `<circle cx="${cx}" cy="${cy}" r="${f((Rh + Rw) / 2, 2)}" class="wd-ring d-ring" style="stroke-width:${f(Math.max(1.2, Rw - Rh), 2)}px"/>`;
    b += C(cx, cy, Rh, ok ? 'wd-mt2' : 'wd-bad');
    if (!ok) b += `<path d="M${cx - Rh} ${cy} A${f(Rh, 2)} ${f(Rh, 2)} 0 1 0 ${cx + Rh} ${cy} A${f(Rh, 2)} ${f(Rh, 2)} 0 1 0 ${cx - Rh} ${cy} M${cx - Rw} ${cy} A${f(Rw, 2)} ${f(Rw, 2)} 0 1 1 ${cx + Rw} ${cy} A${f(Rw, 2)} ${f(Rw, 2)} 0 1 1 ${cx - Rw} ${cy}" fill="url(#${id}h)" class="wd-badfill" fill-rule="evenodd"/>`;
    b += L(cx - Ro * sc - 6, cy, cx + Ro * sc + 6, cy, 'wd-cl') + L(cx, cy - Ro * sc - 6, cx, cy + Ro * sc + 6, 'wd-cl');
    b += dim(id, cx - Rh, cy - Rh * 0.35, cx + Rh, cy - Rh * 0.35, `HUB Ø${hub}`, { fs: 12 });
    const dy = cy + Ro * sc + 18;
    b += L(cx - Rw, cy, cx - Rw, dy + 4, 'wd-ex') + L(cx + Rw, cy, cx + Rw, dy + 4, 'wd-ex');
    b += dim(id, cx - Rw, dy, cx + Rw, dy, `BORE Ø${wheel}`, { fs: 12.5, red: !ok });
    if (ring) {
      const a = Math.PI / 4, x1 = cx + Math.cos(a) * Rh, y1 = cy + Math.sin(a) * Rh, x2 = cx + Math.cos(a) * Rw, y2 = cy + Math.sin(a) * Rw;
      b += dim(id, x1, y1, x2, y2, '', { red: true, out: true }) + L(x2 + 9, y2 + 9, x2 + 22, y2 + 22, 'wd-ex') + T(x2 + 20, y2 + 36, `ring wall ${f(gap, 2)}`, 'wd-dt wd-tr');
    }
    b += T(W / 2, H - 8, !ok ? `✕ ${f(hub - wheel, 2)} mm interference — will not fit` : ring ? `radial gap ${f(gap, 2)} mm → hub-centric ring` : 'exact match — no ring needed', ok ? 'wd-tb' : 'wd-tb wd-tr', 'middle');
    return b + '</svg>';
  }

  /* =========================================================
     5. PLUS-SIZING — side-by-side, common scale and ground line
     rows = [{step, str}] (first = factory). o = {limit:3}
     ========================================================= */
  function plus(rows, o = {}) {
    const list = (rows || []).map(r => ({ ...r, t: toTyre(r.str) })).filter(r => r.t);
    if (!list.length) return '';
    const lim = o.limit || 3, base = geo(list[0].t), n = list.length, W = 400, colW = (W - 16) / n;
    const maxOD = Math.max(...list.map(r => geo(r.t).od)), sc = Math.min(colW * 0.8 / maxOD, 190 / maxOD);
    const ground = 30 + maxOD * sc, H = Math.round(ground + 128);
    const desc = list.map((r, i) => { const g = geo(r.t), d = (g.od / base.od - 1) * 100; return `${r.step || (i ? '' : 'Factory')} ${r.t.w}/${r.t.p} R${r.t.d}: overall ${f(g.od)} mm, sidewall ${f(g.sw, 1)} mm, ${i ? sg(d, 2) + '% diameter, speedo 100 = ' + f(100 * g.od / base.od) + ' km/h actual' + (Math.abs(d) > lim ? ' (beyond ±' + lim + '%)' : '') : 'reference'}`; }).join('; ') + '.';
    const s = open(W, H, 'Plus-size comparison, to scale', desc, 'wd-plus'), id = s.id;
    let b = s.head + T(10, 16, 'SAME SCALE · SAME GROUND', 'wd-tm');
    const topRef = ground - base.od * sc;
    b += L(8, ground, W - 8, ground, 'wd-o') + L(8, topRef, W - 8, topRef, 'wd-ref') + T(W - 8, 16, `- - factory Ø ${f(base.od)}`, 'wd-tr wd-sm', 'end');
    list.forEach((r, i) => {
      const g = geo(r.t), cx = 8 + colW * (i + 0.5), R = g.od / 2 * sc, cy = ground - R, rR = g.rim / 2 * sc, fR = (g.rim / 2 + FLANGE) * sc;
      const d = (g.od / base.od - 1) * 100, out = i > 0 && Math.abs(d) > lim;
      b += `<g class="wd-pcol${out ? ' wd-out' : ''}">` + C(cx, cy, R, 'wd-rb') + C(cx, cy, fR, 'wd-mt') + C(cx, cy, rR, 'wd-th', ' stroke-dasharray="4 3"') + C(cx, cy, rR * 0.28, 'wd-mt2');
      b += L(cx, cy - R - 4, cx, ground + 3, 'wd-cl');
      const xs = cx + R + 8;
      b += L(cx + 2, cy - R, xs + 3, cy - R, 'wd-ex') + L(cx + 2, cy - rR, xs + 3, cy - rR, 'wd-ex') + dim(id, xs, cy - rR, xs, cy - R, f(g.sw, 0), { red: true, fs: 11 });
      b += T(cx, cy + 4, `${r.t.d}″`, 'wd-tb', 'middle');
      let y = ground + 20;
      b += T(cx, y, esc(r.step || (i ? '' : 'Factory')), 'wd-step', 'middle'); y += 17;
      b += T(cx, y, `${r.t.w}/${r.t.p} R${r.t.d}`, 'wd-tb', 'middle'); y += 16;
      b += T(cx, y, `Ø ${f(g.od)}`, 'wd-tm', 'middle'); y += 16;
      b += T(cx, y, i ? `${sg(d, 2)}%` : 'reference', out ? 'wd-tm wd-tr wd-b' : 'wd-tm', 'middle'); y += 16;
      b += T(cx, y, i ? `100 → ${f(100 * g.od / base.od)} km/h` : 'speedo true', out ? 'wd-tm wd-tr' : 'wd-tm', 'middle'); y += 14;
      const bw = r.t.w * sc * 0.9; b += `<rect x="${f(cx - bw / 2, 2)}" y="${y}" width="${f(bw, 2)}" height="8" rx="3" class="wd-rb"/>` + T(cx + bw / 2 + 4, y + 8, r.t.w, 'wd-tm wd-sm');
      if (out) b += `<rect x="${f(cx - colW / 2 + 3, 2)}" y="${f(ground + 6, 2)}" width="${f(colW - 6, 2)}" height="${H - ground - 10}" rx="10" class="wd-flag"/>` + T(cx, ground - 2 * R - 6, `⚠ beyond ±${lim}%`, 'wd-tr wd-b wd-sm', 'middle');
      b += '</g>';
    });
    return b + '</svg>';
  }

  /* =========================================================
     6. TYRE WEAR — tread cross-section (new dashed vs worn) + footprint / circumference
     ========================================================= */
  const WEAR = {
    centre: { name: 'Centre wear', short: 'Over-inflated', cause: 'Over-inflation. Too much pressure crowns the tread so only the centre ribs carry the load and wear first.', fix: 'Set cold pressures to the placard on the driver’s door pillar (not the max on the sidewall) and check monthly.', svc: 'tyre-fitment' },
    edge: { name: 'Both shoulders', short: 'Under-inflated', cause: 'Under-inflation or overloading. The tread caves in the middle, both shoulders carry the load and the tyre runs hot.', fix: 'Correct the pressures for the load you carry; check for a slow puncture or leaking valve.', svc: 'puncture' },
    camber: { name: 'One shoulder', short: 'Camber / toe', cause: 'Camber out of spec. Inner-shoulder wear means too much negative camber (very common on lowered cars) or toe-out; outer-shoulder wear means positive camber or toe-in.', fix: 'Four-wheel alignment with camber correction; adjustable top mounts or camber bolts on lowered cars. Check bushes and ball joints.', svc: 'suspension' },
    toe: { name: 'Feathering', short: 'Toe', cause: 'Toe out of spec. The tyre scrubs sideways as it rolls, so each rib wears to a ramp: smooth stroking one way, sharp the other. Worn tie-rod ends or bushes cause the same.', fix: 'Four-wheel alignment (set toe); inspect tie-rod ends and control-arm bushes.', svc: 'suspension' },
    cup: { name: 'Cupping', short: 'Suspension / balance', cause: 'The tyre is bouncing: worn shock absorbers or struts, worn ball joints or bushes, or a badly out-of-balance wheel leave scalloped dips around the tread.', fix: 'Replace worn shocks, check suspension joints, and balance the wheels. Cupped tyres stay noisy.', svc: 'shocks' },
    patch: { name: 'Flat spot', short: 'Lock-up / balance', cause: 'A locked wheel skidding under hard braking scrubs one patch flat; an out-of-balance wheel wears patches too.', fix: 'Balance the wheels and check brakes / ABS. A deep flat spot means the tyre must be replaced.', svc: 'balancing' },
  };
  const NEW = 8, TWI = 1.6, LEGAL = 1.0; // mm — new tread, wear bars, SA legal minimum
  const GROOVES = [0.2, 0.4, 0.6, 0.8], GW = 0.055;
  function depth(type, x) {
    const gx = Math.exp, ribIdx = GROOVES.filter(g => g < x).length, ribs = [0].concat(GROOVES).concat([1]);
    switch (type) {
      case 'centre': return NEW - 5.6 * gx(-Math.pow((x - 0.5) / 0.2, 2));
      case 'edge': return NEW - 5.6 * (gx(-Math.pow(x / 0.15, 2)) + gx(-Math.pow((1 - x) / 0.15, 2)));
      case 'camber': return NEW - 6.4 * Math.pow(Math.max(0, 1 - x / 0.5), 1.4);
      case 'toe': { const a = ribs[ribIdx], c = ribs[ribIdx + 1], u = (x - a) / (c - a || 1); return 6.6 - 3.4 * (1 - u); }
      case 'cup': return 6.2 - 0.6 * Math.sin(x * 9);
      case 'patch': return 2.4;
      default: return NEW;
    }
  }
  function wear(type, o = {}) {
    const Wt = WEAR[type] || WEAR.centre, big = !!o.large;
    const W = big ? 400 : 200, H = big ? 300 : 196, m = big ? 70 : 12, tw0 = W - 2 * m, k = big ? 9 : 5.4;
    const base = big ? 132 : 66, P = x => m + x * tw0, Yd = d => base - d * k;
    const s = open(W, H, `${Wt.name} — tread cross-section${type === 'cup' || type === 'patch' ? ' and circumference' : ' and footprint'}`, `${Wt.name} (${Wt.short}). ${Wt.cause} New tread about ${NEW} mm; wear bars at ${TWI} mm; South African legal minimum ${LEGAL} mm.`, 'wd-wear' + (big ? ' wd-wear-lg' : '')), id = s.id;
    let b = s.head;
    // carcass/belts
    b += `<rect x="${P(0) - 4}" y="${base}" width="${tw0 + 8}" height="${big ? 16 : 10}" rx="4" class="wd-rb"/>` + L(P(0), base + (big ? 6 : 4), P(1), base + (big ? 6 : 4), 'wd-belt');
    // worn rubber profile
    const N = 120; let path = `M${f(P(0), 2)} ${base}`;
    for (let i = 0; i <= N; i++) { const x = i / N; path += ` L${f(P(x), 2)} ${f(Yd(depth(type, x)), 2)}`; }
    path += ` L${f(P(1), 2)} ${base} Z`;
    b += `<path d="${path}" class="wd-rb"/>`;
    GROOVES.forEach(gc => { b += `<rect x="${f(P(gc - GW / 2), 2)}" y="${f(Yd(NEW) - 2, 2)}" width="${f(tw0 * GW, 2)}" height="${f(NEW * k + 2, 2)}" class="wd-groove"/>`; });
    // worn-area highlight (red) between new surface and worn surface
    let wpath = `M${f(P(0), 2)} ${f(Yd(NEW), 2)}`;
    for (let i = 0; i <= N; i++) { const x = i / N; wpath += ` L${f(P(x), 2)} ${f(Yd(NEW), 2)}`; }
    for (let i = N; i >= 0; i--) { const x = i / N; wpath += ` L${f(P(x), 2)} ${f(Yd(depth(type, x)), 2)}`; }
    b += `<path d="${wpath} Z" class="wd-worn d-wear"/>`;
    b += L(P(0), Yd(NEW), P(1), Yd(NEW), 'wd-new') + L(P(0), Yd(TWI), P(1), Yd(TWI), 'wd-twi');
    if (big) {
      b += T(P(0) - 8, Yd(NEW) + 4, `new ${NEW}`, 'wd-tm wd-sm', 'end') + T(P(0) - 8, Yd(TWI) + 4, `TWI ${TWI}`, 'wd-tr wd-sm', 'end') + T(P(1) + 8, Yd(LEGAL) + 4, `legal ${LEGAL}`, 'wd-tm wd-sm');
      b += L(P(1), Yd(LEGAL), P(1) + 6, Yd(LEGAL), 'wd-th');
      const xi = type === 'camber' ? 0.04 : 0.5, dd = depth(type, xi);
      b += dim(id, P(xi) + (type === 'camber' ? 14 : 18), Yd(0), P(xi) + (type === 'camber' ? 14 : 18), Yd(dd), `${f(dd)} mm`, { red: true, fs: 11, out: dd * k < 20 });
      b += T(m, 18, `TREAD SECTION · depth ×${f(k / (tw0 / 230), 0)} exaggerated`, 'wd-tm');
    }
    b += T(P(0), (big ? base + 32 : base + 22), type === 'camber' || type === 'toe' ? 'IN' : '', 'wd-tm wd-sm', 'start') + T(P(1), (big ? base + 32 : base + 22), type === 'camber' || type === 'toe' ? 'OUT' : '', 'wd-tm wd-sm', 'end');
    // lower panel
    const y1 = big ? base + 44 : base + 30, h1 = H - y1 - (big ? 12 : 6);
    if (type === 'cup' || type === 'patch') {
      // side view of the whole tyre: scalloped (cupping) or one flat spot
      const R = h1 / 2 - 2, cx = W / 2, cy = y1 + h1 / 2, dip = R * (type === 'cup' ? 0.07 : 0.14), N = 240, cups = 9, th0 = Math.PI / 2;
      const rOf = th => {
        if (type === 'cup') return R - dip * Math.pow(Math.max(0, Math.sin(th * cups)), 2);
        const d = R - dip, a = th - th0; return Math.cos(a) > 0 && R * Math.cos(a) > d ? d / Math.cos(a) : R;
      };
      let outer = '';
      for (let i = 0; i <= N; i++) { const th = i / N * Math.PI * 2, r = rOf(th); outer += (i ? ' L' : 'M') + `${f(cx + Math.cos(th) * r, 2)} ${f(cy + Math.sin(th) * r, 2)}`; }
      b += C(cx, cy, R, 'wd-wornf d-wear') + `<path d="${outer} Z" class="wd-rb"/>` + C(cx, cy, R * 0.68, 'wd-mt') + C(cx, cy, R * 0.2, 'wd-mt2') + C(cx, cy, R, 'wd-new', ' fill="none"');
      if (big) b += T(cx + R + 10, cy - R + 10, 'dashed = round tyre', 'wd-tm wd-sm') + T(W / 2, H - 4, type === 'cup' ? 'SIDE VIEW — scalloped dips around the tread' : 'SIDE VIEW — one patch scrubbed flat', 'wd-tm wd-sm', 'middle');
    } else {
      // footprint, red intensity = wear
      b += `<rect x="${P(0)}" y="${y1}" width="${tw0}" height="${h1}" rx="${big ? 14 : 9}" class="wd-rb"/>`;
      const strips = 48;
      for (let i = 0; i < strips; i++) { const x = (i + 0.5) / strips, wv = Math.max(0, (NEW - depth(type, x)) / 6.4); if (wv > 0.08) b += `<rect x="${f(P(i / strips), 2)}" y="${y1}" width="${f(tw0 / strips + 0.4, 2)}" height="${h1}" class="wd-heat d-wear" style="opacity:${f(Math.min(0.9, wv), 2)}"/>`; }
      GROOVES.forEach(gc => { b += `<rect x="${f(P(gc - GW / 2), 2)}" y="${y1}" width="${f(tw0 * GW, 2)}" height="${h1}" class="wd-groove"/>`; });
      const sipes = big ? 9 : 6;
      for (let j = 1; j < sipes; j++) { const yy = y1 + j * h1 / sipes; [0, ...GROOVES].forEach((gl, gi) => { const gr = gi < GROOVES.length ? GROOVES[gi] : 1; b += L(P(gl + GW / 2 + 0.01), yy + 3, P(gr - GW / 2 - 0.01), yy - 3, 'wd-sipe'); }); }
      if (type === 'toe') { [0.1, 0.3, 0.5, 0.7, 0.9].forEach(xc => { b += `<path d="M${f(P(xc - 0.06), 2)} ${f(y1 + h1 / 2, 2)} h${f(tw0 * 0.1, 2)}" class="wd-dl wd-red" marker-end="url(#${id}r)"/>`; }); }
      if (big) b += T(W / 2, H - 4, 'FOOTPRINT — red = most wear', 'wd-tm wd-sm', 'middle');
    }
    return b + '</svg>';
  }

  window.WFD = { tyre, pcd, offset, bore, plus, wear, WEAR, LOAD, SPEED, CONSTR, marking, parseMarking, geo, spacing, pcdInfo, seatFor, measRim, dim };
})();
