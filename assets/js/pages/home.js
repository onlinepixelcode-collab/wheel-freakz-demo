/* HOME — page interactions (classic script, runs before core boot) */
(function () {
  const D = window.WF_DATA, WF = window.WF, $ = s => document.querySelector(s), esc = WF.esc;
  const reduce = WF.reduce;

  /* Finder */
  window.WFFinder && WFFinder.mount($('#home-finder'));

  /* Brand marquees (typographic) */
  const wheelBrands = ['Rotiform', 'BBS', 'Work Wheels', 'Vossen', '69 Wheels', 'Forged SA', 'Avant Garde', 'Giovanna'];
  const other = ['H&R', 'KW Suspension', 'JOM', 'FK', 'RaceChip', 'Michelin', 'Pirelli', 'Continental', 'BFGoodrich', 'Toyo'];
  const slug = n => D.brands.find(b => b.name === n)?.slug;
  const row = (arr, alt) => { const h = arr.map(n => `<a class="brand-word ${alt ? 'alt' : ''}" href="brand.html?b=${slug(n) || ''}">${esc(n)}</a><span class="brand-word" aria-hidden="true" style="color:var(--red)">✦</span>`).join(''); return h + h; };
  $('#mq1').innerHTML = row(wheelBrands); $('#mq2').innerHTML = row(other, true);

  /* Bento tilt */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('.tilt').forEach(t => {
      t.addEventListener('mousemove', e => { const r = t.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateZ(0)`; });
      t.addEventListener('mouseleave', () => { t.style.transform = ''; });
    });
  }

  /* Visualise before/after */
  const demo = $('#vis-demo'), after = $('#vd-after'), handle = $('#vd-handle');
  const setPos = p => { p = Math.max(4, Math.min(96, p)); after.style.clipPath = `inset(0 0 0 ${p}%)`; handle.style.left = p + '%'; handle.setAttribute('aria-valuenow', Math.round(p)); };
  let drag = false;
  const fromEv = e => { const r = demo.getBoundingClientRect(); const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left; setPos(x / r.width * 100); };
  handle.addEventListener('pointerdown', e => { drag = true; handle.setPointerCapture(e.pointerId); });
  demo.addEventListener('pointermove', e => { if (drag) fromEv(e); });
  window.addEventListener('pointerup', () => drag = false);
  demo.addEventListener('click', e => { if (!e.target.closest('.vd-picker')) fromEv(e); });
  handle.addEventListener('keydown', e => { const v = +handle.getAttribute('aria-valuenow'); if (e.key === 'ArrowLeft') setPos(v - 5); if (e.key === 'ArrowRight') setPos(v + 5); });
  // gentle intro sweep
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting && !reduce) { io.disconnect(); let t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1600); setPos(50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k)); if (k < 1) requestAnimationFrame(f); })(t0); } }, { threshold: .5 });
  io.observe(demo);
  const names = { w12: 'LM Mesh 17"', w21: 'Six Bronze 17"', w15: 'Cross-Lace 17"', w31: 'Star Twist 17"' };
  demo.querySelectorAll('.vd-picker button').forEach(b => b.addEventListener('click', () => {
    demo.querySelectorAll('.vd-picker button').forEach(x => x.setAttribute('aria-checked', x === b));
    demo.querySelectorAll('.vd-wheel').forEach(w => { w.style.opacity = 0; setTimeout(() => { w.src = `assets/img/wheels/cut/${b.dataset.w}.png`; w.style.opacity = 1; }, 180); w.animate([{ transform: 'translate(-50%,-50%) scaleX(.94) rotate(0)' }, { transform: 'translate(-50%,-50%) scaleX(.94) rotate(360deg)' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    demo.querySelector('.vd-tag-r').textContent = names[b.dataset.w];
    setPos(30);
  }));

  /* Featured wheels */
  const feat = ['arrow-ff', 'lm-mesh', 'six-bronze', 'rally-mesh', 'bronze-10', 'vortex', 'honeycomb-classic', 'split-y'].map(id => D.wheels.find(w => w.id === id)).filter(Boolean);
  $('#feat-track').innerHTML = feat.map((w, i) => `<a class="feat-card" href="wheel.html?id=${w.id}">
      <div class="studio-lg">${WF.studio(w.render, `${w.name} — ${w.colour}`)}<span class="fc-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div>
      <div class="fc-body"><div><div class="fc-name">${esc(w.name)}</div><div class="fc-meta">${[...new Set(w.sizes.map(s => s.d))].join('" · ')}" · ${esc(w.colour)}</div></div><div class="price">${WF.money(WF.minPrice(w) * 4)}<div class="tiny muted" style="font-family:var(--f-body)">set of 4 · demo pricing</div></div></div>
    </a>`).join('');

  /* Build wall teaser */
  const makes = ['All', 'BMW', 'Volkswagen', 'Audi', 'Toyota', 'Mercedes-Benz'];
  const bwF = document.querySelector('.bw-filters');
  bwF.innerHTML = makes.map((m, i) => `<button class="chip ${i ? '' : 'is-active'}" data-make="${m}" aria-pressed="${!i}">${m === 'Volkswagen' ? 'VW' : m === 'Mercedes-Benz' ? 'Mercedes' : m}</button>`).join('');
  const renderBW = make => {
    const list = D.builds.filter(b => make === 'All' || b.make === make).slice(0, 12);
    $('#bw-grid').innerHTML = list.map(b => `<a class="bw-item" href="build-wall.html#${b.id}" data-reveal><figure style="margin:0"><img src="${b.sm}" alt="${esc(b.car)} on ${esc(b.wheel)} wheels at Wheel Freakz" loading="lazy" width="640" height="480"><figcaption><strong>${esc(b.car)}</strong><span>${esc(b.wheel)}${b.size ? ' · ' + b.size : ''}</span></figcaption></figure></a>`).join('');
    WF.reveal($('#bw-grid'));
  };
  renderBW('All');
  bwF.addEventListener('click', e => { const b = e.target.closest('[data-make]'); if (!b) return; bwF.querySelectorAll('.chip').forEach(c => { c.classList.toggle('is-active', c === b); c.setAttribute('aria-pressed', c === b); }); renderBW(b.dataset.make); window.ScrollTrigger && ScrollTrigger.refresh(); });

  /* Services list + floating preview */
  const svcImg = { 'tyre-fitment': 'builds/gti-white-close-sm.jpg', 'wheel-fitment': 'builds/m4-orange-close-sm.jpg', shocks: 'builds/golf2-white-side-sm.jpg', suspension: 'builds/jetta3-teal-sm.jpg', brakes: 'builds/supra-a90-ramp-sm.jpg', spacers: 'builds/a3-silver-sm.jpg', balancing: 'store/store-8.jpg', puncture: 'builds/golf7-grey-sm.jpg', service: 'builds/m2-white-sm.jpg', custom: 'builds/a5-white-sm.jpg' };
  $('#svc-list').innerHTML = D.services.map((s, i) => `<li class="svc-row"><a href="services.html#${s.id}" data-img="assets/img/${svcImg[s.id]}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(s.name)}</span><span class="d">${esc(s.short)}</span><span class="p">${s.fromLabel ? esc(s.fromLabel) : 'From ' + WF.money(s.from)}</span><span class="arr" aria-hidden="true">→</span></a></li>`).join('');
  const fl = $('#svc-float'), flImg = fl.querySelector('img');
  let fx = 0, fy = 0, tx = 0, ty = 0, raf;
  document.querySelectorAll('.svc-row a').forEach(a => {
    a.addEventListener('mouseenter', () => { flImg.src = a.dataset.img; fl.classList.add('show'); });
    a.addEventListener('mouseleave', () => fl.classList.remove('show'));
  });
  $('#svc-list').addEventListener('mousemove', e => { tx = e.clientX + 170; ty = e.clientY; if (!raf) raf = requestAnimationFrame(function m() { fx += (tx - fx) * .18; fy += (ty - fy) * .18; fl.style.left = fx + 'px'; fl.style.top = fy + 'px'; raf = Math.abs(tx - fx) + Math.abs(ty - fy) > .5 ? requestAnimationFrame(m) : null; }); });

  /* Stats with sidewall-lettered rings */
  const ring = (label, i) => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="sr${i}" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs><circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="10"/><circle cx="100" cy="100" r="70" fill="none" stroke="var(--red)" stroke-width="2" stroke-dasharray="4 7"/><text><textPath href="#sr${i}" startOffset="0">${(label + ' · WHEEL FREAKZ · ').repeat(2).toUpperCase()}</textPath></text></svg>`;
  $('#stats').innerHTML = D.business.stats.map((s, i) => `<div class="stat" data-reveal data-delay="${i * .1}"><div class="stat-ring">${ring(s.k, i)}<span class="num" data-count="${s.n}" data-suffix="${s.suf}" ${s.plain ? 'data-plain="1"' : ''}>0</span></div><div class="k">${esc(s.k)}</div></div>`).join('');
  if (!reduce) document.querySelectorAll('.stat-ring svg').forEach((s, i) => s.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${i % 2 ? -360 : 360}deg)` }], { duration: 40000, iterations: Infinity }));

  /* Reviews (real Google reviews) */
  $('#rev-track').innerHTML = D.reviews.map(r => `<article class="rev-card"><div class="stars" aria-label="${r.stars} stars">${'★'.repeat(r.stars)}</div><q>${esc(r.text)}</q><div class="who"><span class="av" aria-hidden="true">${esc(r.name[0])}</span><span><strong>${esc(r.name)}</strong><span>${esc(r.meta)} · ${esc(r.when)}</span></span><span class="g">Google</span></div></article>`).join('');
  const rt = $('#rev-track'); let down = false, sx = 0, sl = 0;
  rt.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; sx = e.clientX; sl = rt.scrollLeft; rt.classList.add('dragging'); });
  window.addEventListener('pointermove', e => { if (down) rt.scrollLeft = sl - (e.clientX - sx); });
  window.addEventListener('pointerup', () => { down = false; rt.classList.remove('dragging'); });

  /* Open-now status */
  const now = new Date(), d = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const hrs = D.business.hours.find(x => x.days.includes(d));
  $('#open-now').textContent = hrs && hrs.open != null && h >= hrs.open && h < hrs.close ? `Open now · until ${hrs.close}:00` : 'Book a fitment';

  /* CTA tread canvas */
  const c = $('#cta-tread'), ctx = c.getContext('2d');
  let off = 0, vis = false;
  const size = () => { c.width = c.clientWidth; c.height = c.clientHeight; }; size(); addEventListener('resize', size);
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) draw(); }).observe(c);
  function draw() {
    if (!vis) return; ctx.clearRect(0, 0, c.width, c.height); ctx.fillStyle = '#000';
    [[c.height * .25, 1], [c.height * .7, -1]].forEach(([y, dir]) => {
      for (let x = -80 + ((off * dir) % 80 + 80) % 80; x < c.width + 80; x += 80) { ctx.beginPath(); ctx.moveTo(x, y - 40); ctx.lineTo(x + 40, y - 40); ctx.lineTo(x + 64, y); ctx.lineTo(x + 40, y + 40); ctx.lineTo(x, y + 40); ctx.lineTo(x + 24, y); ctx.closePath(); ctx.fill(); }
    });
    off += reduce ? 0 : 1.2; requestAnimationFrame(draw);
  }

  /* Featured horizontal scroll + hero bg word (needs GSAP; set up after core boot) */
  document.addEventListener('wf:ready', () => {
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    gsap.to('.hero-bgword span', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: true } });
    if (matchMedia('(min-width: 761px)').matches) {
      const track = $('#feat-track');
      const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
      gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#feat', start: 'top top', end: () => '+=' + dist(), pin: '.feat-pin', scrub: .6, invalidateOnRefresh: true, onUpdate: s => { $('#feat-bar').style.width = (12 + s.progress * 88) + '%'; $('#feat-count').textContent = String(Math.min(feat.length, 1 + Math.floor(s.progress * feat.length))).padStart(2, '0') + ' / ' + String(feat.length).padStart(2, '0'); } } });
    }
  });
})();

/* Find my tyre / wheel switch */
(function () {
  const sw = document.querySelector('.fm-switch'); if (!sw) return;
  const fin = document.getElementById('home-finder');
  const lead = document.getElementById('fm-lead');
  const copy = {
    wheel: 'Every make, model and year. Pick your car or type it — we show your factory sizes, PCD and centre bore, and every wheel that genuinely fits.',
    tyre: 'Search by car or straight off your sidewall. Pick width, profile and rim — most popular sizes first — and compare grip, wet braking, noise and price.',
  };
  const set = (mode, focus) => {
    sw.dataset.mode = mode;
    sw.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === mode));
    document.querySelectorAll('.fm-word').forEach(w => w.classList.toggle('is-on', w.dataset.mode === mode));
    lead.textContent = copy[mode];
    const tabs = fin.querySelectorAll('[role=tab]');
    if (tabs.length) (mode === 'tyre' ? tabs[1] : tabs[0]).click();
    if (focus) fin.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  sw.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(b.dataset.mode); });
  document.querySelectorAll('.fm-word').forEach(w => w.addEventListener('click', () => set(w.dataset.mode)));
  set('wheel');
})();
