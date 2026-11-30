/* Suspension page */
(function () {
  const WF = window.WF, D = window.WF_DATA, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;

  /* ---------- Stance simulator (real photo) ---------- */
  const IMG_W = 1280, IMG_H = 960, FOCUS_Y = 470;
  const WHEELS = [{ cx: 318, cy: 558, r: 84 }, { cx: 1050, cy: 548, r: 85 }];
  const ARCH = 10, SILL = 580, CAR_X0 = 50, CAR_X1 = 1258;
  const MAX_RAISE_MM = 55, PX_PER_MM = 0.45;     // preview scale (slightly exaggerated for visibility)
  const cv = $('#su-canvas'), ctx = cv.getContext('2d'), stage = $('#su-stage'), range = $('#su-range');
  const photo = new Image(), car = new Image(); let holes = null, ready = 0;
  let target = 100, cur = 0; // start at stock, animate down on view
  photo.src = 'assets/img/builds/jetta3-white-side.jpg'; car.src = 'assets/img/stance/jetta3-car.png';
  [photo, car].forEach(i => i.onload = () => { if (++ready === 2) { buildHoles(); size(); draw(); } });
  function buildHoles() {
    holes = document.createElement('canvas'); holes.width = IMG_W; holes.height = IMG_H;
    const h = holes.getContext('2d'); h.drawImage(car, 0, 0);
    h.globalCompositeOperation = 'destination-out';
    WHEELS.forEach(w => { h.save(); h.beginPath(); h.rect(w.cx - w.r - ARCH - 2, 0, (w.r + ARCH + 2) * 2, w.cy + w.r * 0.35); h.clip(); h.beginPath(); h.arc(w.cx, w.cy, w.r + ARCH, 0, Math.PI * 2); h.fill(); h.restore(); });
  }
  let s = 1, ox = 0, oy = 0, dpr = 1;
  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const W = stage.clientWidth, H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    s = Math.max(W / IMG_W, H / IMG_H) * dpr;
    ox = (W * dpr - IMG_W * s) / 2;
    oy = Math.min(0, Math.max(H * dpr - IMG_H * s, H * dpr / 2 - FOCUS_Y * s));
  }
  function raiseMM(v) { return MAX_RAISE_MM * (1 - v / 100); }
  function draw() {
    if (ready < 2) return;
    const d = raiseMM(cur) * PX_PER_MM;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(s, 0, 0, s, ox, oy);
    ctx.drawImage(photo, 0, 0);
    if (d > 0.2) {
      // under-car shadow where the body lifted away
      ctx.save(); ctx.beginPath(); ctx.rect(CAR_X0 + 20, SILL - d - 6, CAR_X1 - CAR_X0 - 40, d + 10);
      WHEELS.forEach(w => { ctx.moveTo(w.cx + w.r, w.cy); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2, true); });
      const g = ctx.createLinearGradient(0, SILL - d - 6, 0, SILL + 4); g.addColorStop(0, 'rgba(12,12,13,.92)'); g.addColorStop(1, 'rgba(12,12,13,.55)');
      ctx.fillStyle = g; ctx.fill('evenodd'); ctx.restore();
    }
    ctx.drawImage(holes, 0, -d);
    WHEELS.forEach(w => {
      // dark wheel well inside the (moved) arch
      ctx.save(); ctx.beginPath(); ctx.rect(w.cx - w.r - ARCH - 4, 0, (w.r + ARCH + 4) * 2, w.cy + w.r * 0.35); ctx.clip();
      ctx.beginPath(); ctx.arc(w.cx, w.cy - d, w.r + ARCH, 0, Math.PI * 2); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2, true);
      const wg = ctx.createRadialGradient(w.cx, w.cy - d, w.r * 0.6, w.cx, w.cy - d, w.r + ARCH); wg.addColorStop(0, '#060607'); wg.addColorStop(1, '#1c1d20');
      ctx.fillStyle = wg; ctx.fill('evenodd'); ctx.restore();
      // the real wheel stays planted
      ctx.save(); ctx.beginPath(); ctx.arc(w.cx, w.cy, w.r, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(photo, 0, 0); ctx.restore();
    });
  }
  function readout() {
    const raise = raiseMM(cur), drop = Math.round(MAX_RAISE_MM - raise);
    const setup = target <= 15 ? 'Stock height' : target < 80 ? 'Lowering springs' : 'Coilovers';
    $('#su-setup').textContent = setup;
    $('#su-drop').textContent = drop ? `−${drop} mm` : '0 mm';
    const gap = Math.round(4 + raise * 1.1); $('#su-gap').textContent = gap < 9 ? 'tucked' : `${gap} mm`;
    $('#su-needle').style.transform = `rotate(${-60 + (cur / 100) * 120}deg)`;
    document.querySelectorAll('.su-ticks button').forEach(b => b.classList.toggle('on', Math.abs(+b.dataset.v - target) < 12));
    range.setAttribute('aria-valuetext', `${setup}, ${drop} mm lower than stock`);
  }
  let raf = 0;
  function animate() { cancelAnimationFrame(raf); const step = () => { cur += (target - cur) * (WF.reduce ? 1 : 0.14); if (Math.abs(target - cur) < 0.05) cur = target; draw(); readout(); if (cur !== target) raf = requestAnimationFrame(step); }; step(); }
  range.addEventListener('input', () => { target = +range.value; animate(); });
  document.querySelectorAll('.su-ticks button').forEach(b => b.addEventListener('click', () => { target = +b.dataset.v; range.value = target; animate(); }));
  // drag vertically on the photo
  let drag = null;
  cv.addEventListener('pointerdown', e => { drag = { y: e.clientY, v: target }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; target = Math.max(0, Math.min(100, drag.v + (e.clientY - drag.y) * 0.6)); range.value = target; animate(); });
  cv.addEventListener('pointerup', () => drag = null); cv.addEventListener('pointercancel', () => drag = null);
  new ResizeObserver(() => { size(); draw(); }).observe(stage);
  // first time in view: drop from stock to coilovers
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { target = 100; range.value = 100; animate(); }, 400); } }, { threshold: 0.4 });
  cur = 0; range.value = 0; io.observe(stage); readout();

  /* ---------- Kits ---------- */
  const coil = (turns, h = 110) => { let p = 'M35 8'; const step = (h - 16) / (turns * 2); for (let i = 0; i < turns * 2; i++) p += ` L${i % 2 ? 8 : 62} ${8 + step * (i + 1)}`; return `<svg class="coil" viewBox="0 0 70 ${h}" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="${p}"/><path d="M10 4h50M10 ${h - 4}h50" stroke-width="5"/></svg>`; };
  const kits = $('#su-kits');
  kits.innerHTML = D.suspension.map(k => `
    <article class="su-kit" data-kind="${k.kind}" data-tilt="5">
      <div class="top"><div><span class="brand">${esc(k.brand)}</span><h3>${esc(k.name)}</h3><span class="badge mt-1">${esc(k.kind)}</span></div>${coil(k.kind === 'springs' ? 6 : k.kind === 'coilovers' ? 5 : 4)}</div>
      <p class="mb-0">${esc(k.desc)}</p>
      <div class="su-meter">
        <div class="rbar"><span>Comfort</span><span class="track"><span class="fill" style="width:${k.comfort * 10}%"></span></span><span class="val">${k.comfort}/10</span></div>
        <div class="rbar"><span>Drop</span><span class="track"><span class="fill" style="width:${Math.max(4, k.drop[1] / 80 * 100)}%;margin-left:${k.drop[0] / 80 * 100 * 0}%"></span></span><span class="val">${k.drop[1] ? k.drop[0] + '–' + k.drop[1] : 'stock'}</span></div>
        <div class="rbar"><span>Adjust</span><span class="track"><span class="fill" style="width:${k.adjust.includes('bump') ? 100 : k.adjust.includes('damping') ? 75 : k.adjust.includes('Height') ? 50 : 15}%"></span></span><span class="val">${k.adjust.includes('bump') ? 'full' : k.adjust.includes('damping') ? 'H+D' : k.adjust.includes('Height') ? 'height' : 'fixed'}</span></div>
      </div>
      <div class="foot"><div class="price"><small>Kit · demo pricing</small>${money(k.price)}</div>
        <div class="flex"><button class="icon-btn" data-add-quote='${esc(JSON.stringify({ key: 'susp:' + k.id, type: 'suspension', id: k.id, name: k.brand + ' ' + k.name, price: k.price, qty: 1, img: 'assets/brand/mark.png' }))}' aria-label="Add ${esc(k.name)} to quote">${icon('tag')}</button><a class="btn btn-dark btn-sm" href="book.html?service=${k.kind === 'shocks' ? 'shocks' : 'suspension'}">Book fit</a></div></div>
    </article>`).join('');
  $('#su-filter').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; document.querySelectorAll('#su-filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); kits.querySelectorAll('.su-kit').forEach(c => c.classList.toggle('hide', b.dataset.k !== 'all' && c.dataset.kind !== b.dataset.k)); });

  /* ---------- Matcher ---------- */
  document.querySelectorAll('.su-type .ic').forEach(el => el.innerHTML = icon(el.dataset.icon));
  const LBL = { budget: v => v < 4 ? 'Tight' : v < 7 ? 'Mid' : 'Go big', comfort: v => v < 4 ? 'Firm is fine' : v < 7 ? 'Balanced' : 'High', low: v => v < 3 ? 'Stock-ish' : v < 7 ? 'Noticeable' : 'Slammed', adjust: v => v < 4 ? 'Set & forget' : v < 7 ? 'Some' : 'Full control' };
  const sliders = [...document.querySelectorAll('.su-sl input')];
  function match() {
    const v = {}; sliders.forEach(i => { v[i.dataset.f] = +i.value; document.querySelector(`[data-o=${i.dataset.f}]`).textContent = LBL[i.dataset.f](+i.value); });
    const c = x => Math.max(0, Math.min(100, Math.round(x)));
    const sc = {
      springs: c(92 - Math.abs(v.budget - 3) * 6 - Math.abs(v.low - 5) * 6 - v.adjust * 5 + (v.comfort - 5) * 2),
      coilovers: c(92 - Math.abs(v.budget - 7.5) * 6 - Math.abs(v.low - 8) * 5 - (10 - v.adjust) * 4 - Math.max(0, v.comfort - 7) * 3),
      shocks: c(92 - Math.abs(v.budget - 3) * 4 - v.low * 9 - v.adjust * 3 + (v.comfort - 5) * 3),
    };
    const best = Object.keys(sc).sort((a, b) => sc[b] - sc[a])[0];
    document.querySelectorAll('.su-type').forEach(t => t.classList.toggle('best', t.dataset.t === best));
    Object.keys(sc).forEach(k => document.querySelector(`[data-s=${k}]`).textContent = sc[k] + '%');
  }
  sliders.forEach(i => i.addEventListener('input', match)); match();

  /* ---------- Corner diagram ---------- */
  const PARTS = {
    mount: { t: 'Top mount', d: 'Bolts the strut to the body and lets it turn with the steering.', u: 'We replace worn mounts and can fit camber plates on coilovers.', at: [270, 92] },
    spring: { t: 'Coil spring', d: 'Holds the car up and sets ride height.', u: 'Lowering springs are shorter and stiffer — typically a 30–50 mm drop.', at: [352, 205] },
    damper: { t: 'Damper (shock)', d: 'Controls how fast the spring moves. Worn shocks mean bouncing, wallowing and cupped tyres.', u: 'Matched shocks for lowered or stock cars; coilovers combine spring + damper.', at: [270, 340] },
    arm: { t: 'Control arm', d: 'Locates the hub and sets suspension geometry.', u: 'Big drops may need adjustable arms to bring camber back in spec.', at: [140, 488] },
    knuckle: { t: 'Hub & knuckle', d: 'Carries the wheel bearing and the brake.', u: 'We check bearing play and torque everything when we fit.', at: [384, 430] },
    disc: { t: 'Brake disc', d: 'Spins with the wheel; pads clamp it to stop the car.', u: 'Bigger wheels make room for bigger discs — see Brakes.', at: [196, 400], link: 'brakes.html' },
    caliper: { t: 'Caliper', d: 'Squeezes the pads onto the disc.', u: 'Always check caliper clearance before going big on wheels or brakes.', at: [440, 330], link: 'brakes.html#clearance' },
  };
  const svg = $('#su-diag');
  let holesD = ''; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = 70 + (i % 3) * 14; holesD += `<circle cx="${300 + Math.cos(a) * r}" cy="${430 + Math.sin(a) * r}" r="3.4" class="dh"/>`; }
  let spring = 'M215 140'; for (let i = 0; i < 9; i++) spring += ` C ${i % 2 ? 210 : 330} ${150 + i * 21}, ${i % 2 ? 210 : 330} ${158 + i * 21}, ${i % 2 ? 330 : 210} ${161 + i * 21}`;
  svg.innerHTML = `
    <g class="pt" data-p="disc"><circle class="shape draw" cx="300" cy="430" r="125"/><circle cx="300" cy="430" r="52" class="shape dark"/><g fill="var(--bg)">${holesD}</g></g>
    <g class="pt" data-p="arm"><path class="shape draw" d="M40 500 L250 470 L330 482 L320 512 L250 505 L46 530 Z"/><circle cx="54" cy="515" r="16" class="shape dark"/></g>
    <g class="pt" data-p="knuckle"><path class="shape draw" d="M330 300 L372 296 L392 380 L400 500 L340 512 L318 420 Z"/><circle cx="300" cy="430" r="26" class="shape"/>${[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${300 + Math.cos(a) * 14}" cy="${430 + Math.sin(a) * 14}" r="4" class="shape dark"/>`; }).join('')}</g>
    <g class="pt" data-p="damper"><rect class="shape dark" x="254" y="250" width="32" height="200" rx="6"/><rect class="shape" x="262" y="110" width="16" height="150" rx="4"/></g>
    <g class="pt" data-p="spring"><path class="shape draw nofill" d="${spring}" stroke-width="7"/><rect class="shape" x="205" y="128" width="130" height="12" rx="4"/><rect class="shape" x="205" y="352" width="130" height="12" rx="4"/></g>
    <g class="pt" data-p="mount"><ellipse class="shape" cx="270" cy="98" rx="70" ry="20"/><ellipse class="shape dark" cx="270" cy="92" rx="26" ry="9"/></g>
    <g class="pt" data-p="caliper"><rect class="shape dark" x="408" y="330" width="56" height="170" rx="24" transform="rotate(8 436 415)"/><text x="430" y="420" fill="var(--bg)" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="16" letter-spacing="2" transform="rotate(98 430 420)">FREAKZ</text></g>
    ${Object.entries(PARTS).map(([k, p]) => `<g class="pt" data-p="${k}" role="button" tabindex="0" aria-label="${p.t}"><circle class="hot" cx="${p.at[0]}" cy="${p.at[1]}" r="9"/></g>`).join('')}`;
  svg.querySelectorAll('.draw').forEach(el => { try { el.style.setProperty('--len', Math.ceil(el.getTotalLength())); } catch (e) { } });
  const partBox = $('#su-part'), plist = $('#su-part-list');
  plist.innerHTML = Object.entries(PARTS).map(([k, p]) => `<button class="chip" data-p="${k}">${p.t}</button>`).join('');
  function pick(k) {
    const p = PARTS[k];
    svg.querySelectorAll('.pt').forEach(g => g.classList.toggle('on', g.dataset.p === k));
    plist.querySelectorAll('.chip').forEach(c => c.classList.toggle('is-active', c.dataset.p === k));
    partBox.innerHTML = `<h3>${p.t}</h3><p>${p.d}</p><p class="up">${icon('wheel')} ${p.u}</p>${p.link ? `<a class="link-arrow" href="${p.link}">Go to brakes ${icon('arrow')}</a>` : ''}`;
  }
  svg.addEventListener('click', e => { const g = e.target.closest('.pt'); if (g) pick(g.dataset.p); });
  svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.pt')) { e.preventDefault(); pick(e.target.closest('.pt').dataset.p); } });
  plist.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) pick(b.dataset.p); });
  pick('spring');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { svg.classList.add('drawn'); o.disconnect(); } }, { threshold: 0.3 }).observe(svg);

  /* ---------- Lowered builds ---------- */
  const B = ['golf2-white-side', 'e30-red', 'a5-white', 'golf7-blue', 'tiguan-white', 'jetta3-teal', 'w202-red', 'rs3-blue'];
  $('#su-builds').innerHTML = B.map(id => { const b = D.builds.find(x => x.id === id); return b ? `<figure><img src="${b.sm}" alt="${esc(b.car)} lowered at Wheel Freakz" loading="lazy"><figcaption>${esc(b.car)}<span>${esc(b.wheel)}</span></figcaption></figure>` : ''; }).join('');
})();
