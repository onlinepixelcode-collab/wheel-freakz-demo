/* Brakes page */
(function () {
  const WF = window.WF, D = window.WF_DATA, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;
  const COLOURS = [['Freakz Red', '#E10600'], ['Yellow', '#F2B705'], ['Gloss Black', '#141414'], ['Silver', '#BFC3C9'], ['Blue', '#1F4FD8'], ['Green', '#2E7D32']];
  let cal = WF.store.get('caliperColour', '#E10600');

  /* ---------- hero disc ---------- */
  function discSVG(R = 240, rIn = 96) {
    let holes = '', slots = '';
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r = rIn + 44 + (i % 3) * 26; holes += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="5.2" fill="#0B0B0C"/>`; }
    for (let i = 0; i < 6; i++) { const a = i / 6 * 360 + 15; slots += `<path transform="rotate(${a})" d="M${rIn + 30} -3 Q${(rIn + R) / 2} -26 ${R - 18} -6" stroke="#2a2c30" stroke-width="4" fill="none" stroke-linecap="round"/>`; }
    let bolts = ''; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; bolts += `<circle cx="${Math.cos(a) * (rIn - 12)}" cy="${Math.sin(a) * (rIn - 12)}" r="6" fill="#C0C4CA"/>`; }
    let lugs = ''; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - Math.PI / 2; lugs += `<circle cx="${Math.cos(a) * 34}" cy="${Math.sin(a) * 34}" r="9" fill="#0B0B0C" stroke="#8a8d91" stroke-width="2"/>`; }
    return `<defs><radialGradient id="brg" cx="35%" cy="30%"><stop offset="0" stop-color="#d9dbde"/><stop offset=".55" stop-color="#9a9ea4"/><stop offset="1" stop-color="#6b6f75"/></radialGradient>
      <linearGradient id="brh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3d42"/><stop offset="1" stop-color="#16171a"/></linearGradient></defs>
      <g class="rot" id="br-rot"><circle r="${R}" fill="url(#brg)"/>${Array.from({ length: 30 }, (_, i) => `<circle r="${rIn + 10 + i * 4.5}" fill="none" stroke="rgba(0,0,0,.05)"/>`).join('')}${holes}${slots}<circle r="${rIn}" fill="url(#brh)"/>${bolts}<circle r="54" fill="#202226"/>${lugs}<circle r="16" fill="#0B0B0C"/></g>
      <g class="calg"><path class="cal" fill="${cal}" d="M ${Math.cos(2.45) * (R + 22)} ${Math.sin(2.45) * (R + 22)} A ${R + 22} ${R + 22} 0 0 1 ${Math.cos(3.83) * (R + 22)} ${Math.sin(3.83) * (R + 22)} L ${Math.cos(3.83) * (R - 70)} ${Math.sin(3.83) * (R - 70)} A ${R - 70} ${R - 70} 0 0 0 ${Math.cos(2.45) * (R - 70)} ${Math.sin(2.45) * (R - 70)} Z" stroke="rgba(0,0,0,.25)" stroke-width="3" stroke-linejoin="round"/>
      <text x="${-(R - 22)}" y="0" fill="${cal === '#141414' ? '#C0C4CA' : '#0B0B0C'}" class="caltxt" font-family="Barlow Condensed, sans-serif" font-style="italic" font-weight="700" font-size="30" letter-spacing="5" text-anchor="middle" transform="rotate(-90 ${-(R - 22)} 0)">FREAKZ</text></g>`;
  }
  const disc = $('#br-disc'); disc.innerHTML = discSVG();
  const sw = $('#br-swatches');
  sw.innerHTML = COLOURS.map(([n, c]) => `<button class="swatch" role="radio" aria-checked="${c === cal}" aria-label="${n}" title="${n}" style="background:${c}" data-c="${c}"></button>`).join('');
  function setCal(c) {
    cal = c; WF.store.set('caliperColour', c);
    document.querySelectorAll('.cal').forEach(p => p.setAttribute('fill', c));
    document.querySelectorAll('.caltxt').forEach(t => t.setAttribute('fill', c === '#141414' ? '#C0C4CA' : '#0B0B0C'));
    document.documentElement.style.setProperty('--cal', c);
    sw.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-checked', b.dataset.c === c));
    clearance();
  }
  sw.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { setCal(b.dataset.c); WF.toast(`${b.getAttribute('aria-label')} calipers — we paint any colour`, { icon: 'brake' }); } });
  // rotate disc with scroll + idle spin; drag to spin
  let ang = 0, vel = 0.15, dragging = false, lastX = 0;
  const rot = () => $('#br-rot');
  addEventListener('scroll', () => { vel += 0.6; }, { passive: true });
  const wrap = $('.br-disc-wrap');
  wrap.style.cursor = 'grab'; wrap.removeAttribute('aria-hidden');
  wrap.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; wrap.setPointerCapture(e.pointerId); wrap.style.cursor = 'grabbing'; });
  wrap.addEventListener('pointermove', e => { if (!dragging) return; vel = (e.clientX - lastX) * 0.6; lastX = e.clientX; });
  wrap.addEventListener('pointerup', () => { dragging = false; wrap.style.cursor = 'grab'; });
  (function spin() { if (!WF.reduce) { ang += vel; vel = vel * 0.94 + (dragging ? 0 : 0.15 * 0.06); const r = rot(); r && r.setAttribute('transform', `rotate(${ang})`); } requestAnimationFrame(spin); })();

  /* ---------- clearance ---------- */
  const KITS = [{ id: 'stock', name: 'Standard brakes (~320 mm disc)', disc: 320, minWheel: 16 }].concat(D.brakes.filter(b => b.kind === 'kit').map(b => ({ id: b.id, name: `${b.name} (${b.disc} mm)`, disc: b.disc, minWheel: b.minWheel })));
  const kitSel = $('#br-kit'), wSel = $('#br-wheel'), dSel = $('#br-size');
  kitSel.innerHTML = KITS.map(k => `<option value="${k.id}">${esc(k.name)}</option>`).join('');
  kitSel.value = 'bbk-4pot';
  wSel.innerHTML = `<option value="">Any wheel (by diameter)</option><optgroup label="In store">${D.wheels.map(w => `<option value="${w.id}">${esc(w.name)}</option>`).join('')}</optgroup><optgroup label="Special order">${D.brandWheels.map(w => `<option value="${w.id}">${esc(w.brand + ' ' + w.name)}</option>`).join('')}</optgroup>`;
  const fillSizes = () => {
    const w = D.allWheels.find(x => x.id === wSel.value);
    const ds = w ? [...new Set(w.sizes.map(s => s.d))] : [15, 16, 17, 18, 19, 20, 21, 22, 23];
    const prev = +dSel.value || 18;
    dSel.innerHTML = ds.map(d => `<option value="${d}">${d}"</option>`).join('');
    dSel.value = ds.includes(prev) ? prev : ds[ds.length - 1];
  };
  fillSizes();
  const prm = new URLSearchParams(location.search);
  if (prm.get('wheel') && D.allWheels.find(x => x.id === prm.get('wheel'))) { wSel.value = prm.get('wheel'); fillSizes(); }
  wSel.addEventListener('change', () => { fillSizes(); clearance(); });
  [kitSel, dSel].forEach(s => s.addEventListener('change', clearance));
  function clearance() {
    const k = KITS.find(x => x.id === kitSel.value), d = +dSel.value, w = D.allWheels.find(x => x.id === wSel.value);
    const barrelR = d * 25.4 / 2 - 22, calR = k.disc / 2 + 26, gap = Math.round((barrelR - calR) * 10) / 10;
    const ok = gap >= 2 && d >= k.minWheel;
    const v = $('#br-verdict');
    v.className = 'br-verdict ' + (ok ? 'ok' : 'bad');
    v.innerHTML = `<h3>${icon(ok ? 'check' : 'x')} ${ok ? 'Clears' : 'Won’t clear'}</h3>
      <p class="mb-0" style="color:var(--text)">${ok ? `${esc(k.name.split(' (')[0])} fits inside ${w ? esc(w.name) + ' ' : 'a '}${d}" wheel with about ${gap} mm to spare at the barrel.` : `The caliper would hit the inside of a ${d}" barrel — you need at least ${Math.max(k.minWheel, d + 1)}" for this setup.`}</p>
      <div class="nums"><span>Barrel ≈ ${Math.round(barrelR * 2)} mm</span><span>Caliper tip ≈ ${Math.round(calR * 2)} mm</span><span>Min wheel ${k.minWheel}"</span></div>
      <p class="small mb-0">We also check spoke-face clearance with a template before fitting — some concave designs need a spacer.</p>
      <div class="flex flex-wrap mt-1"><a class="btn btn-${ok ? 'primary' : 'dark'} btn-sm" href="book.html?service=brakes${w ? '&wheel=' + w.id : ''}">${ok ? 'Book this setup' : 'Book a clearance check'}</a>${w ? `<a class="btn btn-ghost btn-sm" href="wheel.html?id=${w.id}">View wheel</a>` : ''}</div>`;
    drawViz(barrelR, k.disc / 2, calR, ok, d);
  }
  function drawViz(barrelR, discR, calR, ok, d) {
    const tyreR = barrelR + 22 + 110;
    let holes = ''; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = discR - 30 - (i % 2) * 22; holes += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r}" r="4" fill="var(--bg-2)"/>`; }
    const a0 = 2.5, a1 = 3.78;
    const p = (r, a) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    $('#br-viz').innerHTML = `
      <circle r="${tyreR}" fill="#151618"/><circle r="${tyreR - 18}" fill="none" stroke="#2a2c30" stroke-width="2"/>
      <circle r="${barrelR + 22}" fill="var(--card)"/><circle r="${barrelR}" fill="var(--bg-2)" stroke="var(--text)" stroke-width="4"/>
      <circle r="${discR}" fill="#8a8d91"/>${holes}<circle r="${discR * 0.42}" fill="#3a3d42"/>
      <path d="M${p(calR, a0)} A${calR} ${calR} 0 0 1 ${p(calR, a1)} L${p(discR - 58, a1)} A${discR - 58} ${discR - 58} 0 0 0 ${p(discR - 58, a0)} Z" fill="${cal}" stroke="${ok ? 'rgba(0,0,0,.25)' : '#E10600'}" stroke-width="${ok ? 2 : 6}"/>
      <line x1="${-calR}" y1="0" x2="${-barrelR}" y2="0" stroke="${ok ? 'var(--ok)' : 'var(--red)'}" stroke-width="4"/>
      <text x="0" y="${tyreR - 34}" text-anchor="middle" fill="#C0C4CA" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="34" letter-spacing="4">${d}" WHEEL</text>`;
  }
  setCal(cal);

  /* ---------- products ---------- */
  const art = {
    pads: `<svg viewBox="0 0 120 80" fill="currentColor"><path d="M10 20 Q60 0 110 20 L104 60 Q60 46 16 60 Z" opacity=".9"/><path d="M18 26 Q60 10 102 26 L98 52 Q60 40 22 52 Z" fill="var(--red)"/></svg>`,
    discs: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#9a9ea4"/>${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2; return `<circle cx="${60 + Math.cos(a) * 40}" cy="${60 + Math.sin(a) * 40}" r="3" fill="#0B0B0C"/>`; }).join('')}<circle cx="60" cy="60" r="22" fill="#2a2c30"/></svg>`,
    kit: `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#9a9ea4"/><circle cx="60" cy="60" r="22" fill="#2a2c30"/><path d="M8 40 A56 56 0 0 1 8 80 L30 74 A34 34 0 0 0 30 46 Z" fill="var(--red)" transform="translate(-4 0)"/></svg>`,
    paint: `<svg viewBox="0 0 120 120"><path d="M22 30 A52 52 0 0 1 22 90 L46 82 A28 28 0 0 0 46 38 Z" fill="var(--red)"/><path d="M60 20 l40 -10 4 16 -40 10z" fill="currentColor"/><path d="M64 36 l6 40" stroke="currentColor" stroke-width="6"/></svg>`,
    service: `<svg viewBox="0 0 120 120"><path d="M60 14 C80 44 92 60 92 76 a32 32 0 0 1 -64 0 C28 60 40 44 60 14z" fill="#C9A227"/><path d="M48 78 a12 12 0 0 0 12 12" stroke="#fff" stroke-width="5" fill="none"/></svg>`,
  };
  $('#br-prods').innerHTML = D.brakes.map(b => `
    <article class="br-prod" data-tilt="5">
      <div class="art">${art[b.kind] || art.discs}</div>
      <span class="badge">${esc(b.kind === 'kit' ? 'Big brake kit' : b.kind)}</span>
      <h3>${esc(b.name)}</h3><p class="mb-0">${esc(b.desc)}</p>
      ${b.minWheel ? `<p class="small mb-0" style="color:var(--text)">${icon('alert')} Needs ${b.minWheel}"+ wheels · <a class="text-link" href="#clearance" data-kit="${b.id}">check mine</a></p>` : ''}
      <div class="foot"><div class="price"><small>Demo pricing</small>${money(b.price)}</div>
        <div class="flex"><button class="icon-btn" data-add-quote='${esc(JSON.stringify({ key: 'brake:' + b.id, type: 'brakes', id: b.id, name: b.name, price: b.price, qty: 1, img: 'assets/brand/mark.png' }))}' aria-label="Add ${esc(b.name)} to quote">${icon('tag')}</button><a class="btn btn-dark btn-sm" href="book.html?service=brakes">Book</a></div></div>
    </article>`).join('');
  document.querySelectorAll('.br-prod .small svg').forEach(s => { s.style.width = '16px'; s.style.height = '16px'; s.style.display = 'inline'; s.style.verticalAlign = '-3px'; s.style.color = 'var(--red)'; });
  document.addEventListener('click', e => { const a = e.target.closest('[data-kit]'); if (a) { kitSel.value = a.dataset.kit; clearance(); } });

  /* ---------- exploded kit ---------- */
  const ex = $('#br-ex');
  const PARTS = [
    { k: 'bracket', label: 'Bracket', x: 0, svg: `<path d="M150 170 h60 l30 80 v120 l-30 40 h-60z" fill="var(--text-3)"/>` },
    { k: 'disc', label: 'Disc', x: 1, svg: `<ellipse cx="250" cy="260" rx="60" ry="200" fill="#9a9ea4"/><ellipse cx="236" cy="260" rx="50" ry="186" fill="#b8bbbf"/>${Array.from({ length: 14 }, (_, i) => `<ellipse cx="236" cy="${100 + i * 23}" rx="4" ry="3" fill="#0B0B0C"/>`).join('')}` },
    { k: 'hat', label: 'Hat', x: 2, svg: `<ellipse cx="300" cy="260" rx="30" ry="90" fill="#2a2c30"/><ellipse cx="292" cy="260" rx="22" ry="72" fill="#3a3d42"/>` },
    { k: 'pads', label: 'Pads', x: 3, svg: `<rect x="330" y="80" width="22" height="140" rx="8" fill="var(--text)"/><rect x="340" y="88" width="10" height="124" rx="4" fill="var(--red)"/>` },
    { k: 'caliper', label: 'Caliper', x: 4, svg: `<path class="cal" d="M380 60 q60 -10 80 40 v120 q-20 50 -80 40 z" fill="${cal}"/><circle cx="410" cy="110" r="10" fill="rgba(0,0,0,.25)"/><circle cx="410" cy="160" r="10" fill="rgba(0,0,0,.25)"/><circle cx="410" cy="210" r="10" fill="rgba(0,0,0,.25)"/>` },
  ];
  ex.innerHTML = PARTS.map(p => `<g class="part" data-k="${p.k}">${p.svg}<text class="lbl" x="${p.k === 'caliper' ? 420 : p.k === 'pads' ? 340 : p.k === 'hat' ? 300 : p.k === 'disc' ? 250 : 190}" y="500" text-anchor="middle">${p.label.toUpperCase()}</text></g>`).join('');
  const parts = [...ex.querySelectorAll('.part')], rangeEx = $('#br-ex-range'), items = [...document.querySelectorAll('#br-elist li')];
  function explode(t) {
    parts.forEach((g, i) => { const dx = (i - 2) * 46 * t; g.setAttribute('transform', `translate(${dx} 0)`); g.querySelector('.lbl').style.opacity = t > 0.4 ? 1 : 0; });
  }
  function focus(k) { parts.forEach(g => g.classList.toggle('dim', !!k && g.dataset.k !== k)); items.forEach(li => li.classList.toggle('on', li.dataset.k === k)); }
  rangeEx.addEventListener('input', () => explode(rangeEx.value / 100));
  items.forEach(li => { li.addEventListener('mouseenter', () => focus(li.dataset.k)); li.addEventListener('mouseleave', () => focus(null)); li.addEventListener('click', () => { focus(li.dataset.k); if (rangeEx.value < 60) { rangeEx.value = 100; explode(1); } }); });
  explode(0);
  document.addEventListener('DOMContentLoaded', () => {
    if (window.gsap && window.ScrollTrigger && !WF.reduce) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({ trigger: '#br-explode', start: 'top 70%', end: 'center 40%', scrub: true, onUpdate: s => { rangeEx.value = Math.round(s.progress * 100); explode(s.progress); } });
    } else explode(1);
  });

  /* ---------- stopping distance ---------- */
  const LANES = [['Fresh performance pads', 1.0], ['Healthy standard brakes', 0.85], ['Worn pads & old fluid', 0.62]];
  const carIcon = `<svg viewBox="0 0 46 28" fill="currentColor"><path d="M4 18 l4 -8 q2 -3 6 -3 h16 q4 0 7 4 l5 6 q3 1 3 4 v3 h-41 z"/><circle cx="12" cy="23" r="4.5" fill="var(--red)"/><circle cx="34" cy="23" r="4.5" fill="var(--red)"/></svg>`;
  const lanes = $('#br-lanes');
  lanes.innerHTML = LANES.map(([n], i) => `<div class="br-lane ${i === 2 ? 'worst' : ''}"><div class="h"><span>${n}</span><span class="mono" data-d="${i}">—</span></div><div class="br-road"><div class="skid" data-s="${i}"></div><div class="car" data-c="${i}">${carIcon}</div></div></div>`).join('');
  const sp = $('#br-speed');
  function stop() {
    const v = +sp.value / 3.6; $('#br-speed-o').textContent = sp.value + ' km/h';
    const ds = LANES.map(([, mu]) => v * v / (2 * mu * 9.81)), max = Math.max(...ds);
    ds.forEach((d, i) => {
      lanes.querySelector(`[data-d="${i}"]`).textContent = `${Math.round(d)} m`;
      const pct = d / max * 100;
      const road = lanes.querySelectorAll('.br-road')[i]; const w = road.clientWidth - 50;
      road.querySelector('.car').style.left = (pct / 100 * w) + 'px';
      road.querySelector('.skid').style.width = Math.max(0, pct / 100 * w - 10) + 'px';
    });
  }
  sp.addEventListener('input', stop); addEventListener('resize', stop);
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { stop(); o.disconnect(); } }, { threshold: 0.3 }).observe(lanes);
})();
