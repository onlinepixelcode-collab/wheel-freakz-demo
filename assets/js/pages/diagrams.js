/* Wheel Freakz — SVG fitment diagrams (shared by fitment-guide.html and car.html) */
(function () {
  const f1 = n => (Math.round(n * 10) / 10).toString();
  const C = { line: 'var(--text)', mut: 'var(--text-3)', red: 'var(--red)', rubber: 'var(--d-rubber, #17181b)', rim: 'var(--d-rim, #c0c4ca)', bg: 'var(--bg-2)' };
  const dim = (x1, y1, x2, y2, label, o = {}) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = Math.abs(x2 - x1) < Math.abs(y2 - y1);
    return `<g class="d-dim" style="color:${o.color || C.red}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor" stroke-width="1.6" marker-start="url(#ar)" marker-end="url(#ar)"/>
      <g transform="translate(${mx + (vert ? (o.side || 14) : 0)},${my + (vert ? 0 : (o.side || -10))})${vert && o.rot !== false ? ' rotate(-90)' : ''}"><rect x="${-(label.length * 4.4 + 8)}" y="-11" width="${label.length * 8.8 + 16}" height="20" rx="10" fill="var(--card)" stroke="currentColor" stroke-width="1"/><text text-anchor="middle" y="4" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="700" fill="currentColor">${label}</text></g></g>`;
  };
  const defs = `<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="currentColor"/></marker>
    <pattern id="tread" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="10" height="10" fill="${C.rubber}"/><rect width="3" height="10" fill="#2a2c30"/></pattern>
    <linearGradient id="rimG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#b9bec5"/><stop offset="1" stop-color="#8d939b"/></linearGradient></defs>`;

  /* Tyre: side view (left) + cross-section (right), to scale. t = {w, p, d} */
  function tyre(t, o = {}) {
    const side = t.w * t.p / 100, rimMM = t.d * 25.4, od = rimMM + 2 * side;
    const s = 300 / od; // px per mm
    const cx = 170, cy = 180, R = od / 2 * s, r = rimMM / 2 * s;
    const sw = side * s;
    // cross-section
    const csW = t.w * s * (o.zoom || 1.6), x0 = 360, top = cy - R, csH = sw * (o.zoom || 1.6) * 0 + sw;
    const k = o.zoom || 1;
    const cw = t.w * s, chH = sw;
    const bx = 445 - cw / 2, by = cy - R + 44;
    return `<svg viewBox="0 0 520 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t.w}/${t.p} R${t.d}: ${Math.round(od)} mm overall">${defs}
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#tread)" stroke="${C.line}" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${R - sw * 0.12}" fill="${C.rubber}"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#rimG)" stroke="${C.line}" stroke-width="1"/>
      ${spokes(cx, cy, r * 0.92, o.spokes || 10)}
      <circle cx="${cx}" cy="${cy}" r="${r * 0.18}" fill="#222"/>
      ${dim(cx - R, cy + R + 22, cx + R, cy + R + 22, `Ø ${Math.round(od)} mm`, { side: 0 })}
      ${dim(cx - r, cy, cx + r, cy, `${t.d}" rim`, { side: -14, color: 'var(--text)' })}
      ${dim(cx + R + 18, cy - R, cx + R + 18, cy - r, `${Math.round(side)}`, { side: 18 })}
      <g>
        <rect x="${bx}" y="${by}" width="${cw}" height="${chH}" rx="${Math.min(14, chH * 0.35)}" fill="url(#tread)" stroke="${C.line}"/>
        <rect x="${bx + cw * 0.06}" y="${by + chH - 6}" width="${cw * 0.88}" height="16" rx="3" fill="url(#rimG)" stroke="${C.line}"/>
        ${dim(bx, by - 18, bx + cw, by - 18, `${t.w} mm`, { side: -12 })}
        ${dim(bx + cw + 18, by, bx + cw + 18, by + chH, `${t.p}%`, { side: 18 })}
        <text x="445" y="${by + chH + 40}" text-anchor="middle" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="14" letter-spacing="2" fill="${C.mut}">CROSS-SECTION</text>
      </g>
    </svg>`;
  }
  function spokes(cx, cy, r, n) { let s = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; s += `<line x1="${cx + Math.cos(a) * r * 0.22}" y1="${cy + Math.sin(a) * r * 0.22}" x2="${cx + Math.cos(a) * r}" y2="${cy + Math.sin(a) * r}" stroke="#7d838b" stroke-width="${Math.max(2, r * 0.07)}" stroke-linecap="round"/>`; } return s; }

  /* PCD bolt circle. n bolts, d mm circle, cb mm bore */
  function pcd(n, d, cb, o = {}) {
    const cx = 180, cy = 180, s = 2.3 * (112 / Math.max(100, Math.min(140, d))) * (d / 112);
    const R = d / 2 * 1.9, hub = (cb || 66.6) / 2 * 1.9, boltR = 7;
    let bolts = '';
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * Math.PI * 2; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; bolts += `<g class="d-bolt" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${boltR + 5}" fill="var(--card)" stroke="${C.line}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${boltR}" fill="${C.line}"/><path d="M${x - 4} ${y - 2.3}l4-2.3 4 2.3v4.6l-4 2.3-4-2.3z" fill="var(--card)" opacity=".5"/></g>`; }
    const a0 = -Math.PI / 2, x1 = cx + Math.cos(a0) * R, y1 = cy + Math.sin(a0) * R;
    const opp = n % 2 === 0 ? { x: cx - Math.cos(a0) * R, y: cy - Math.sin(a0) * R } : { x: cx, y: cy + R };
    return `<svg viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${n}x${d} bolt pattern${cb ? ', ' + cb + ' mm centre bore' : ''}">${defs}
      <circle cx="${cx}" cy="${cy}" r="${R + 46}" fill="url(#rimG)" opacity=".45" stroke="${C.line}" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.red}" stroke-width="1.6" stroke-dasharray="5 6" class="d-spin"/>
      <circle cx="${cx}" cy="${cy}" r="${hub}" fill="var(--bg)" stroke="${C.line}" stroke-width="1.5"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="JetBrains Mono" font-size="12" font-weight="700" fill="${C.line}">${cb ? 'CB ' + cb : ''}</text>
      ${bolts}
      ${n % 2 === 0 ? dim(x1, y1 + 14, opp.x, opp.y - 14, `${d} mm`, { side: 26 }) : `<line x1="${cx - R}" y1="${cy + R + 26}" x2="${cx + R}" y2="${cy + R + 26}" stroke="${C.red}" stroke-width="1.6" marker-start="url(#ar)" marker-end="url(#ar)" style="color:${C.red}"/><text x="${cx}" y="${cy + R + 46}" text-anchor="middle" font-family="JetBrains Mono" font-size="12.5" font-weight="700" fill="${C.red}">Ø ${d} mm circle</text>`}
      <text x="${cx}" y="26" text-anchor="middle" font-family="Unbounded" font-weight="800" font-size="20" fill="${C.line}">${n}x${d}</text>
    </svg>`;
  }

  /* Offset: top-down cross-section. et mm, w inches; ref = {et, w} factory ghost; range [min,max] */
  function offset(et, w, o = {}) {
    const k = 1.4, cx = 320, wmm = w * 25.4 + 25, half = wmm / 2 * k;
    const face = cx + et * k;           // mounting face (positive ET = towards outside/right)
    const hubX = face;                  // hub sits at mounting face
    const ref = o.ref, refHalf = ref ? (ref.w * 25.4 + 25) / 2 * k : 0, refFace = ref ? cx + ref.et * k : 0;
    // keep the hub fixed in place: shift so hub face is at constant x = 330
    const shift = 330 - hubX, refShift = ref ? 330 - refFace : 0;
    const L = cx - half + shift, Rr = cx + half + shift;
    const rL = ref ? cx - refHalf + refShift : 0, rR = ref ? cx + refHalf + refShift : 0;
    const poke = ref ? Math.round(((Rr - rR) / k)) : 0, inner = ref ? Math.round(((rL - L) / k)) : 0;
    const top = 60, h = 200;
    const fen = ref ? rR + 24 : (o.fender || 520), sx = ref ? rL - 52 : 120;
    const strutGap = Math.round((L - (sx + 34)) / k), archGap = Math.round((fen - Rr) / k);
    return { poke, inner, strutGap, archGap, svg: `<svg viewBox="0 0 640 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Offset ET${et}, ${w}J">${defs}
      <text x="40" y="34" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="14" letter-spacing="2" fill="${C.mut}">INBOARD · STRUT</text>
      <text x="600" y="34" text-anchor="end" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="14" letter-spacing="2" fill="${C.mut}">OUTBOARD · FENDER</text>
      <rect x="${sx}" y="${top - 10}" width="34" height="${h + 20}" rx="10" fill="var(--bg-3)" stroke="${C.line}" stroke-width="1"/><text x="${sx + 17}" y="${top + h + 32}" text-anchor="middle" font-size="11" font-weight="700" fill="${C.mut}">STRUT</text>
      <line x1="${fen}" y1="${top - 26}" x2="${fen}" y2="${top + h + 18}" stroke="${C.line}" stroke-width="2" stroke-dasharray="4 5"/><text x="${fen - 6}" y="${top - 32}" text-anchor="end" font-size="11" font-weight="700" fill="${C.mut}">ARCH LINE</text>
      ${ref ? `<rect x="${rL}" y="${top}" width="${rR - rL}" height="${h}" rx="18" fill="none" stroke="${C.mut}" stroke-width="1.5" stroke-dasharray="6 6"/><text x="${rL + 8}" y="${top + h - 10}" font-size="11" font-weight="700" fill="${C.mut}">factory</text>` : ''}
      <rect x="${L}" y="${top}" width="${Rr - L}" height="${h}" rx="18" fill="url(#tread)" opacity=".9" stroke="${C.line}" stroke-width="1.5" class="d-wheel"/>
      <rect x="${L + 10}" y="${top + 36}" width="${Rr - L - 20}" height="${h - 72}" rx="8" fill="url(#rimG)" stroke="${C.line}"/>
      <line x1="${(L + Rr) / 2}" y1="${top - 14}" x2="${(L + Rr) / 2}" y2="${top + h + 14}" stroke="${C.line}" stroke-width="1" stroke-dasharray="2 4"/><text x="${(L + Rr) / 2}" y="${top + h + 30}" text-anchor="middle" font-size="11" font-weight="700" fill="${C.line}">CENTRELINE</text>
      <rect x="330" y="${top + 66}" width="8" height="${h - 132}" fill="${C.red}"/><rect x="250" y="${top + 86}" width="80" height="${h - 172}" rx="3" fill="var(--bg-3)" stroke="${C.line}"/><text x="290" y="${top + h / 2 + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="${C.line}">HUB</text>
      ${Math.abs(et) > 0.5 ? dim((L + Rr) / 2, top + h + 48, 334, top + h + 48, `ET${et}`, { side: 14 }) : `<text x="334" y="${top + h + 56}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="12" fill="${C.red}">ET0</text>`}
    </svg>` };
  }

  /* Centre bore + hub ring */
  function bore(hub, wheel) {
    const cx = 180, cy = 180, k = 2.2, H = hub / 2 * k, Wb = wheel / 2 * k;
    const ok = wheel + 0.05 >= hub, ring = ok && wheel > hub + 0.05;
    return `<svg viewBox="0 0 360 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Hub ${hub} mm, wheel bore ${wheel} mm">${defs}
      <circle cx="${cx}" cy="${cy}" r="160" fill="url(#rimG)" opacity=".5" stroke="${C.line}"/>
      <circle cx="${cx}" cy="${cy}" r="${Wb}" fill="var(--bg)" stroke="${C.line}" stroke-width="2"/>
      ${ring ? `<circle cx="${cx}" cy="${cy}" r="${(H + Wb) / 2}" fill="none" stroke="${C.red}" stroke-width="${Wb - H}" opacity=".85" class="d-ring"/>` : ''}
      <circle cx="${cx}" cy="${cy}" r="${H}" fill="${ok ? 'var(--bg-3)' : 'none'}" stroke="${ok ? C.line : C.red}" stroke-width="2" ${ok ? '' : 'stroke-dasharray="6 5"'}/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="13" fill="${C.line}">HUB ${hub}</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-family="JetBrains Mono" font-weight="700" font-size="11" fill="${C.mut}">BORE ${wheel}</text>
    </svg>`;
  }

  /* Tyre wear tread illustrations */
  const WEAR = {
    toe: { name: 'Toe wear', zones: [['edge-l', 0.0, 0.22]], cause: 'Wheel alignment (toe) out of spec — the tyre scrubs sideways as it rolls. Often feathered edges.', fix: 'Four-wheel alignment check; inspect tie-rod ends and bushes.', svc: 'suspension' },
    camber: { name: 'Camber wear', zones: [['edge-r', 0.74, 1.0]], cause: 'Too much negative or positive camber — the tyre leans and wears one shoulder. Common on lowered cars.', fix: 'Alignment with camber correction; adjustable top mounts or camber bolts on lowered cars.', svc: 'suspension' },
    centre: { name: 'Centre wear', zones: [['mid', 0.32, 0.68]], cause: 'Over-inflation — the centre bulges and carries all the load.', fix: 'Set pressures to the placard on the driver’s door pillar and check monthly.', svc: 'tyre-fitment' },
    edge: { name: 'Edge wear', zones: [['edge-l', 0, 0.2], ['edge-r', 0.8, 1]], cause: 'Under-inflation — the shoulders take the load and the tyre runs hot.', fix: 'Correct pressures; check for slow punctures and leaking valves.', svc: 'puncture' },
    patch: { name: 'Patch wear', patches: true, cause: 'Out-of-balance wheel or flat-spots from hard braking or long parking.', fix: 'Computer balance, check for bent rims; replace tyres with flat spots.', svc: 'balancing' },
    cup: { name: 'Cup wear', cups: true, cause: 'Bent or worn-out suspension parts — shocks letting the tyre bounce, leaving diagonal scallops.', fix: 'Replace worn shocks and inspect bushes and ball joints.', svc: 'shocks' },
  };
  function wear(type) {
    const W = WEAR[type], x = 38, w = 84, y = 14, h = 232;
    let ribs = '';
    for (let i = 0; i < 4; i++) ribs += `<rect x="${x + 6 + i * 19}" y="${y}" width="14" height="${h}" rx="3" fill="#2b2d31"/>`;
    for (let j = 0; j < 22; j++) ribs += `<line x1="${x}" y1="${y + 6 + j * 10.5}" x2="${x + w}" y2="${y + 2 + j * 10.5}" stroke="#141518" stroke-width="2"/>`;
    let red = '';
    (W.zones || []).forEach(([, a, b]) => { red += `<rect x="${x + a * w}" y="${y}" width="${(b - a) * w}" height="${h}" fill="var(--red)" opacity=".75" class="d-wear"/>`; });
    if (W.patches) [[0.3, 0.2], [0.6, 0.55], [0.35, 0.85]].forEach(([a, b]) => red += `<ellipse cx="${x + a * w}" cy="${y + b * h}" rx="22" ry="14" fill="var(--red)" opacity=".75" class="d-wear"/>`);
    if (W.cups) [0.25, 0.48, 0.71].forEach(b => red += `<path d="M${x + 14} ${y + b * h + 14} Q${x + w / 2} ${y + b * h - 18} ${x + w - 10} ${y + b * h - 6}" stroke="var(--red)" stroke-width="12" fill="none" opacity=".75" stroke-linecap="round" class="d-wear"/>`);
    return `<svg viewBox="0 0 160 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${W.name} tread pattern"><rect x="${x - 4}" y="${y - 6}" width="${w + 8}" height="${h + 12}" rx="20" fill="#1b1c1f"/><clipPath id="cl-${type}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/></clipPath><g clip-path="url(#cl-${type})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#222428"/>${ribs}${red}</g></svg>`;
  }

  window.WFD = { tyre, pcd, offset, bore, wear, WEAR, dim };
})();
