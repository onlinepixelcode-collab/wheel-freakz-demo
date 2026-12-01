/* the homepage always opens at the top on the banner (browsers otherwise restore the old scroll position) */
if (!location.hash) { const top = () => { try { history.scrollRestoration = 'manual'; window.ScrollTrigger && ScrollTrigger.clearScrollMemory('manual'); } catch (e) {} window.scrollTo(0, 0); window.WF && WF.lenis && WF.lenis.scrollTo(0, { immediate: true, force: true }); }; top(); addEventListener('load', () => { top(); setTimeout(top, 60); setTimeout(top, 400); }); addEventListener('pageshow', e => { if (e.persisted) top(); }); }
/* HOME — page interactions (classic script, runs before core boot) */
(function () {
  const D = window.WF_DATA, WF = window.WF, $ = s => document.querySelector(s), esc = WF.esc;
  const reduce = WF.reduce;
  const webp = p => String(p || '').replace(/(wheels\/cut\/w\d+)\.png$/, '$1.webp');

  /* ---------- Infinite loop slider (auto + drag/swipe + optional scroll drive) ----------
     Pauses on hover / focus / touch. Reduced motion = native horizontal scroll row. */
  function loopSlider(root, o = {}) {
    if (!root) return null;
    const track = root.querySelector('.loop-track');
    const items = [...track.children];
    if (!items.length) return null;
    const stepW = () => { const a = items[0], b = items[1]; return b ? b.offsetLeft - a.offsetLeft : a.offsetWidth; };
    if (reduce) {
      root.classList.add('is-static');
      return { step: d => root.scrollBy({ left: d * stepW(), behavior: 'auto' }), static: true };
    }
    const speed = o.tileEvery ? 0 : (o.speed ?? 30), dir = o.dir ?? 1, scrollK = o.scrollK || 0;
    const S = { pos: 0, cur: 0, vel: 0, nudge: 0, w: 1, hover: false, focus: false, hold: 0, drag: null, vis: false, last: 0, sy: scrollY, suppress: false, sets: 0 };
    const addSet = () => {
      items.forEach(n => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a, button, [tabindex]').forEach(a => a.setAttribute('tabindex', '-1')); track.appendChild(c); });
      S.sets++;
    };
    const measure = () => {
      if (!S.sets) addSet();
      S.w = Math.max(1, track.children[items.length].offsetLeft - items[0].offsetLeft);
      let guard = 0; while (S.w * S.sets < root.clientWidth + S.w && guard++ < 6) addSet();
    };
    measure();
    root.classList.add('is-looping');
    let raf = 0;
    const render = () => {
      S.pos = ((S.pos % S.w) + S.w) % S.w;
      track.style.transform = `translate3d(${(-S.pos).toFixed(2)}px,0,0)`;
      o.onUpdate && o.onUpdate(S.pos / S.w);
    };
    const frame = t => {
      raf = S.vis ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, ((t - S.last) || 16) / 1000); S.last = t;
      if (!S.drag) {
        const paused = S.hover || S.focus || t < S.hold || document.hidden;
        S.cur += ((paused ? 0 : speed * dir) - S.cur) * Math.min(1, dt * 2.5);
        S.pos += (S.cur + S.vel) * dt; S.vel *= Math.pow(0.03, dt);
        if (S.nudge) { const d = S.nudge * Math.min(1, dt * 7); S.pos += d; S.nudge -= d; if (Math.abs(S.nudge) < 0.5) S.nudge = 0; }
      }
      if (scrollK) { const y = scrollY; if (!S.drag) S.pos += (y - S.sy) * scrollK; S.sy = y; }
      render();
    };
    new IntersectionObserver(es => { S.vis = es[0].isIntersecting; if (S.vis && !raf) { S.sy = scrollY; S.last = performance.now(); raf = requestAnimationFrame(frame); } }, { rootMargin: '80px' }).observe(root);
    /* hover / focus */
    if (o.pauseOnHover !== false) {
      root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') S.hover = true; });
      root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') S.hover = false; });
    }
    root.addEventListener('focusin', e => {
      S.focus = true;
      const it = e.target.closest('.loop-track > *'); if (!it) return;
      root.scrollLeft = 0;
      S.nudge = 0; S.pos = it.offsetLeft - Math.max(0, (root.clientWidth - it.offsetWidth) / 2); render();
    });
    root.addEventListener('focusout', e => { S.focus = root.contains(e.relatedTarget); });
    root.addEventListener('scroll', () => { if (root.scrollLeft) root.scrollLeft = 0; });
    /* drag / swipe */
    root.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      S.drag = { x: e.clientX, y: e.clientY, pos: S.pos, lx: e.clientX, lt: e.timeStamp, v: 0, moved: false, id: e.pointerId, touch: e.pointerType !== 'mouse' };
      if (S.drag.touch) S.hold = Infinity;
      S.vel = 0; S.nudge = 0;
    });
    const move = e => {
      const g = S.drag; if (!g || e.pointerId !== g.id) return;
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.moved) {
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { g.moved = true; root.classList.add('is-dragging'); try { root.setPointerCapture(e.pointerId); } catch (_) {} }
        else if (Math.abs(dy) > 10) { end(e); return; }
        else return;
      }
      const dt = Math.max(1, e.timeStamp - g.lt);
      g.v = g.v * 0.6 + (-(e.clientX - g.lx) / dt * 1000) * 0.4; g.lx = e.clientX; g.lt = e.timeStamp;
      S.pos = g.pos - dx; render();
    };
    const end = e => {
      const g = S.drag; if (!g || (e && e.pointerId !== g.id)) return;
      if (g.moved) { S.vel = Math.max(-2600, Math.min(2600, g.v)); S.suppress = true; setTimeout(() => S.suppress = false, 60); }
      S.hold = performance.now() + (g.touch ? 2600 : 900);
      root.classList.remove('is-dragging'); S.drag = null;
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    root.addEventListener('click', e => { if (S.suppress) { e.preventDefault(); e.stopPropagation(); S.suppress = false; } }, true);
    root.addEventListener('dragstart', e => e.preventDefault());
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { measure(); render(); }, 150); });
    root.querySelectorAll('img').forEach(im => !im.complete && im.addEventListener('load', () => { measure(); }, { once: true }));
    // tile-by-tile mode (phones): glide one card every few seconds and stop on a card edge
    if (o.tileEvery) setInterval(() => {
      if (!S.vis || S.drag || S.hover || S.focus || document.hidden || performance.now() < S.hold) return;
      const w = stepW(), at = S.pos + S.nudge, target = (Math.floor(at / w + 0.02) + 1) * w;
      S.vel = 0; S.nudge += target - at;
    }, o.tileEvery);
    return { step: d => { S.nudge += d * stepW(); S.hold = performance.now() + 2500; }, static: false };
  }
  WF.loopSlider = WF.loopSlider || loopSlider;

  /* Finder */
  window.WFFinder && WFFinder.mount($('#home-finder'));

  /* ---------- Hero dock (minimal floating customiser) ---------- */
  const dock = $('#hero-dock'), dockBtn = $('#hd-toggle'), dockPanel = $('#hd-panel');
  if (dock) {
    const setOpen = open => { dockPanel.hidden = !open; dockBtn.setAttribute('aria-expanded', open); dock.classList.toggle('is-open', open); };
    dockBtn.addEventListener('click', () => setOpen(dockPanel.hidden));
    document.addEventListener('click', e => { if (!dockPanel.hidden && !dock.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dockPanel.hidden) { setOpen(false); dockBtn.focus(); } });
    const names = { 'wf-forged': ['Custom forged · Hyper silver', null, 'brand.html?b=forged-sa'], w08: ['Arrow FF · Gloss black', 'arrow-ff'], w18: ['Bronze 10 · Bronze', 'bronze-10'], w30: ['Split Y · Brushed silver', 'split-y'], w12: ['LM Mesh · Polished lip', 'lm-mesh'], w07: ['Turbine 20 · Gunmetal', 'turbine-20-dark'] };
    const sws = [...document.querySelectorAll('.hc-sw')];
    sws.forEach((b, i) => {
      b.addEventListener('click', () => {
        sws.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; });
        const n = b.dataset.face, nm = names[n];
        $('#hero-wheel-name').textContent = nm[0];
        $('#hero-wheel-link').href = nm[2] || ('wheel.html?id=' + nm[1]);
        $('#hd-dot').style.setProperty('--sw', b.style.getPropertyValue('--sw'));
        const poster = $('#hero-poster'); if (poster) poster.src = `assets/img/wheels/cut/${n}.webp`;
      });
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('keydown', e => { const k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0; if (!k) return; e.preventDefault(); const nx = sws[(i + k + sws.length) % sws.length]; nx.focus(); nx.click(); });
    });
  }

  /* Brand marquees (typographic) */
  const wheelBrands = ['Rotiform', 'BBS', 'Work Wheels', 'Vossen', '69 Wheels', 'Forged SA', 'Avant Garde', 'Giovanna'];
  const other = ['H&R', 'KW Suspension', 'JOM', 'FK', 'RaceChip', 'Michelin', 'Pirelli', 'Continental', 'BFGoodrich', 'Toyo'];
  const slug = n => D.brands.find(b => b.name === n)?.slug;
  const row = (arr, alt) => { const h = arr.map(n => `<a class="brand-word ${alt ? 'alt' : ''}" href="brand.html?b=${slug(n) || ''}">${esc(n)}</a><span class="brand-word brand-star" aria-hidden="true">✦</span>`).join(''); return h + h; };
  $('#mq1').innerHTML = row(wheelBrands); $('#mq2').innerHTML = row(other, true);

  /* ---------- 02 Categories slider ---------- */
  const catN = document.querySelectorAll('#cat-loop .cat-card').length;
  const cat = loopSlider($('#cat-loop'), {
    speed: 34, scrollK: 0,   // steady continuous motion, not tied to page scroll
    tileEvery: 3000,   // every screen: auto-advance one tile at a time, stopping on a card edge
    onUpdate: p => { $('#cat-bar').style.transform = `scaleX(${Math.max(0.06, p)})`; $('#cat-count').textContent = String(Math.min(catN, Math.floor(p * catN + 0.5) % catN + 1)).padStart(2, '0') + ' / ' + String(catN).padStart(2, '0'); },
  });
  document.querySelectorAll('[data-sl="cat"]').forEach(b => b.addEventListener('click', () => cat && cat.step(+b.dataset.dir)));

  /* ---------- 07 New arrivals (WF_DATA.newArrivals) — same pinned horizontal layout as Featured ---------- */
  const newList = (D.newArrivals || []).filter(a => a && a.img);
  if (newList.length) {
    $('#new-in').hidden = false;
    $('#new-count').textContent = '01 / ' + String(newList.length).padStart(2, '0');
    $('#new-track').innerHTML = newList.map((a, i) => `<article class="feat-card new-card">
        <div class="studio-lg">${WF.studio(a.img, `${a.title} — new arrival`)}<span class="fc-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span class="new-badge">New</span></div>
        <div class="fc-body"><div><h3 class="fc-name">${esc(a.title)}</h3>${a.desc ? `<p class="fc-meta new-desc">${esc(a.desc)}</p>` : ''}</div></div>
        <div class="new-foot"><span class="new-por">Price on request</span>
          <span class="new-acts"><button type="button" class="btn btn-primary btn-sm" data-new-quote="${i}">Ask for a quote</button><button type="button" class="btn btn-ghost btn-sm" data-open-ai="${esc(`I'm interested in the new arrival "${a.title}". Will it fit my car, and can you quote me a set?`)}">Ask Freakz</button></span></div>
      </article>`).join('');
    $('#new-track').addEventListener('click', e => {
      const b = e.target.closest('[data-new-quote]'); if (!b) return;
      const a = newList[+b.dataset.newQuote];
      WF.quote.add({ key: 'new-' + a.id, type: 'wheel', id: a.id, name: a.title, price: 0, qty: 1, img: a.img, meta: 'New arrival — price on request' });
      WF.toast(`${esc(a.title)} added to your quote`, { icon: 'tag', link: WF.BASE + 'quote.html', linkText: 'Quote' });
      b.textContent = 'Added to quote ✓';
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
    demo.querySelectorAll('.vd-wheel').forEach(w => { w.style.opacity = 0; setTimeout(() => { w.src = `assets/img/wheels/cut/${b.dataset.w}.webp`; w.style.opacity = 1; }, 180); w.animate([{ transform: 'translate(-50%,-50%) scaleX(.94) rotate(0)' }, { transform: 'translate(-50%,-50%) scaleX(.94) rotate(360deg)' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    demo.querySelector('.vd-tag-r').textContent = names[b.dataset.w];
    setPos(30);
  }));

  /* Featured wheels */
  const feat = ['arrow-ff', 'lm-mesh', 'six-bronze', 'rally-mesh', 'bronze-10', 'vortex', 'honeycomb-classic', 'split-y'].map(id => D.wheels.find(w => w.id === id)).filter(Boolean);
  if (WF.garage.get()) { const ok = WF.carOnly(feat); feat.length = 0; feat.push(...(ok.length ? ok : []), ...WF.carOnly(D.wheels).filter(w => !ok.includes(w)).slice(0, Math.max(0, 8 - ok.length))); }
  $('#feat-track').innerHTML = feat.map((w, i) => `<a class="feat-card" href="wheel.html?id=${w.id}">
      <div class="studio-lg">${WF.studio(webp(w.render), `${w.name} — ${w.colour}`)}<span class="fc-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span></div>
      <div class="fc-body"><div><div class="fc-name">${esc(w.name)}</div><div class="fc-meta">${[...new Set(w.sizes.map(s => s.d))].join('" · ')}" · ${esc(w.colour)}</div></div><div class="price">${WF.money(WF.minPrice(w) * 4)}<div class="tiny muted" style="font-family:var(--f-body)">set of 4 · demo pricing</div></div></div>
    </a>`).join('');

  /* ---------- 06 Portfolio: two infinite rows of real builds ---------- */
  const builds = D.builds.filter(b => b.sm);
  const half = Math.ceil(builds.length / 2);
  const bwItem = b => `<li class="bw-item"><a href="portfolio.html#${esc(b.id)}"><img src="${esc(b.sm)}" alt="${esc(b.car)} on ${esc(b.wheel)} wheels at Wheel Freakz" loading="lazy" width="640" height="480" draggable="false"><span class="bw-cap"><strong>${esc(b.car)}</strong><span>${esc(b.wheel)}${b.size ? ' · ' + esc(b.size) : ''}</span></span></a></li>`;
  $('#bw-row-1').innerHTML = builds.slice(0, half).map(bwItem).join('');
  $('#bw-row-2').innerHTML = builds.slice(half).map(bwItem).join('');
  loopSlider($('#bw-loop-1'), { speed: 34 });
  loopSlider($('#bw-loop-2'), { speed: 34, dir: -1 });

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

  /* Stats (red band) with sidewall-lettered rings */
  const ring = (label, i) => `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="sr${i}" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"/></defs><circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" stroke-opacity=".18" stroke-width="10"/><circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" stroke-opacity=".7" stroke-width="2" stroke-dasharray="4 7"/><text fill="currentColor"><textPath href="#sr${i}" startOffset="0">${(label + ' · WHEEL FREAKZ · ').repeat(2).toUpperCase()}</textPath></text></svg>`;
  $('#stats').innerHTML = D.business.stats.map((s, i) => `<div class="stat" data-reveal data-delay="${i * .1}"><div class="stat-ring">${ring(s.k, i)}<span class="num" data-count="${s.n}" data-suffix="${s.suf}" ${s.plain ? 'data-plain="1"' : ''}>0</span></div><div class="k">${esc(s.k)}</div></div>`).join('');
  if (!reduce) document.querySelectorAll('.stat-ring svg').forEach((s, i) => s.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${i % 2 ? -360 : 360}deg)` }], { duration: 40000, iterations: Infinity }));

  /* ---------- 08 Reviews (real Google reviews) — auto-sliding ---------- */
  $('#rev-track').innerHTML = D.reviews.map(r => `<article class="rev-card"><div class="stars" aria-label="${r.stars} stars">${'★'.repeat(r.stars)}</div><q>${esc(r.text)}</q><div class="who"><span class="av" aria-hidden="true">${esc(r.name[0])}</span><span><strong>${esc(r.name)}</strong><span>${esc(r.meta)} · ${esc(r.when)}</span></span><span class="g">Google</span></div></article>`).join('');
  loopSlider($('#rev-loop'), { speed: 38 });

  /* ---------- 09 Instagram — cars & wheels only (each image checked: no people) ---------- */
  const IG = 'https://www.instagram.com/wheel_freakz/';
  const igPosts = [
    ['ig/ig3.jpg', 'Silver BMW F30 on black wheels on the ramp', 'BMW F30'],
    ['builds/rs3-blue.jpg', 'Blue Audi RS3 on black wheels with red calipers', 'Audi RS3'],
    ['builds/supra-a80-studio.jpg', 'Red Toyota Supra A80 on silver mesh wheels in the studio', 'Supra A80'],
    ['ig/ig6.jpg', 'Black BMW E46 M3 convertible on chrome wheels', 'BMW E46'],
    ['builds/g20-lime.jpg', 'Lime BMW G20 on silver six-spoke wheels', 'BMW G20'],
    ['builds/m2-road.jpg', 'White BMW M2 on bronze wheels on an open road', 'BMW M2'],
    ['builds/m-black-rear.jpg', 'Black BMW M rear wheel close-up', 'BMW M'],
    ['builds/f80-blue.jpg', 'Blue BMW F80 M3 on polished mesh wheels', 'BMW M3'],
    ['builds/golf7-red-side.jpg', 'Red VW Golf 7 GTI on silver wheels in the bay', 'Golf 7 GTI'],
    ['builds/gtr-rear.jpg', 'Red Nissan GT-R on gold-lip wheels in the workshop', 'Nissan GT-R'],
    ['builds/supra-a90-red.jpg', 'Red Toyota Supra A90 on black wheels', 'Supra A90'],
  ];
  const igIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  $('#ig-track').innerHTML = igPosts.map(([src, alt, tag], i) => `<li class="ig-tile"><a href="${IG}" target="_blank" rel="noopener" aria-label="${esc(tag)} on Instagram (opens in a new tab)"><img src="assets/img/${src}" alt="${esc(alt)}" loading="lazy" draggable="false" style="animation-delay:${-(i * 2.3).toFixed(1)}s"><span class="ig-meta">${igIcon}<span>${esc(tag)}</span></span></a></li>`).join('');
  loopSlider($('#ig-loop'), { speed: 42 });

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
    off += reduce ? 0 : 1.2; if (!reduce) requestAnimationFrame(draw);
  }

  /* Featured horizontal scroll (needs GSAP; set up after core boot) */
  document.addEventListener('wf:ready', () => {
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    if (matchMedia('(min-width: 761px)').matches) {
      const hscroll = (sec, trackSel, barSel, countSel, n) => {
        const track = $(trackSel); if (!track || !n) return;
        const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
        gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: sec + ' .feat-pin', scrub: .6, invalidateOnRefresh: true, onUpdate: s => { $(barSel).style.width = (12 + s.progress * 88) + '%'; $(countSel).textContent = String(Math.min(n, 1 + Math.floor(s.progress * n))).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'); } } });
      };
      hscroll('#feat', '#feat-track', '#feat-bar', '#feat-count', feat.length);
      hscroll('#new-in', '#new-track', '#new-bar', '#new-count', newList.length);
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

/* Shop by vehicle type — roving-tab selector + crossfading photo stage.
   Data + honest filters live in assets/js/vehicle-types.js (shared with wheels.js / tyres.js). */
(function () {
  const VT = window.WF_VT, WF = window.WF, root = document.getElementById('vt');
  if (!VT || !root) return;
  const esc = WF.esc, reduce = WF.reduce;
  const tabsEl = document.getElementById('vt-tabs'), photo = document.getElementById('vt-photo'), info = document.getElementById('vt-info');
  const cap = document.getElementById('vt-cap'), big = document.getElementById('vt-big'), idx = document.getElementById('vt-idx'), panel = document.getElementById('vt-panel');
  // side-profile line silhouettes (viewBox 0 0 64 30, front of the car on the left)
  const W = (x, r) => `<circle cx="${x}" cy="23" r="${r}"/><circle cx="${x}" cy="23" r="${(r * .45).toFixed(1)}"/>`;
  const A = (x, r) => `M${x - r - 1} 23 A${r + 1} ${r + 1} 0 0 1 ${x + r + 1} 23`;
  const SIL = {
    hatch: `<path d="M5 23 V19 Q5 16 9 15.5 L23 14 L30 8.5 Q32 7 35 7 H51 Q54 7 55 9.5 L58 15 V23 M5 23 H11 M21 23 H43 M53 23 H58 ${A(16, 4)} ${A(48, 4)} M26 14 H56 M41 7.5 V14"/>${W(16, 3.6)}${W(48, 3.6)}`,
    sedan: `<path d="M3 23 V19 Q3 16.5 7 16 L19 14.5 L27 8.5 Q29 7.2 32 7.2 H41 Q44 7.2 46 9 L51 14 L59 15 Q61 15.5 61 18 V23 M3 23 H10 M20 23 H44 M54 23 H61 ${A(15, 4)} ${A(49, 4)} M24 14.3 H50 M37 7.6 V14.3"/>${W(15, 3.6)}${W(49, 3.6)}`,
    suv: `<path d="M3 23 V17 Q3 14.5 7 14 L16 13 L22 6 Q23 5 25 5 H54 Q57 5 58 7.5 L60 13 Q61 14 61 16 V23 M3 23 H8 M20 23 H44 M56 23 H61 ${A(14, 5)} ${A(50, 5)} M20 12.8 H59.5 M38 5.5 V12.8 M27 3 H52"/>${W(14, 4.4)}${W(50, 4.4)}`,
    bakkie: `<path d="M3 23 V17 Q3 14.5 7 14 L15 13 L21 6 Q22 5 24 5 H35 Q37 5 37 7 V14 H61 V23 M3 23 H8 M20 23 H45 M57 23 H61 ${A(14, 5)} ${A(51, 5)} M19 12.8 H37 M37 14 V23 M40 14 V11 H61 V14"/>${W(14, 4.4)}${W(51, 4.4)}`,
    performance: `<path d="M2 23 V20 Q2 17.6 6 17 L20 15.5 L29 10.2 Q31 9 34 9 H40 Q44 9 48 12 L54 15.5 L60 16.5 Q62 17 62 19.5 V23 M2 23 H10 M21 23 H44 M55 23 H62 ${A(15.5, 4.5)} ${A(49.5, 4.5)} M26 15 H52 M55 14.2 L61 13.4 V15.8"/>${W(15.5, 4)}${W(49.5, 4)}`,
    passenger: `<path d="M3 23 V19 Q3 16.5 7 16 L19 14.5 L27 8.5 Q29 7.2 32 7.2 H41 Q44 7.2 46 9 L51 14 L59 15 Q61 15.5 61 18 V23 M3 23 H10 M20 23 H44 M54 23 H61 ${A(15, 4)} ${A(49, 4)} M24 14.3 H50 M37 7.6 V14.3"/>${W(15, 3.6)}${W(49, 3.6)}`,
    commercial: `<path d="M3 23 V9 Q3 5 7 5 H43 Q46 5 48 7 L57 14 Q61 15 61 18 V23 M3 23 H8 M20 23 H44 M56 23 H61 ${A(14, 5)} ${A(50, 5)} M44 6.5 V14 H57.5 M30 5 V23"/>${W(14, 4.4)}${W(50, 4.4)}`,
    classic: `<path d="M3 23 V17.5 Q3 16 5 16 L19 15 L25 8.5 Q26 8 28 8 H42 Q44 8 45 9 L50 15 L59 15.5 Q61 16 61 17.5 V23 M3 23 H10 M20 23 H44 M54 23 H61 ${A(15, 4)} ${A(49, 4)} M23 15 H49 M35 8.4 V15 M1.5 19.5 H5 M59 19.5 H62.5"/>${W(15, 3.4)}${W(49, 3.4)}`,
  };
  const svg = id => `<svg viewBox="0 0 64 30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SIL[id].replace(/<(path|circle) /g, '<$1 pathLength="1" ')}</svg>`;
  const L = VT.list, N = L.length, pad = n => String(n).padStart(2, '0');
  const C = L.map(t => VT.counts(t));

  tabsEl.innerHTML = L.map((t, i) => `<button type="button" class="vt-tab" role="tab" id="vt-tab-${t.id}" aria-controls="vt-panel" aria-selected="false" tabindex="-1" data-i="${i}">
    <span class="vt-ico" aria-hidden="true" style="${((u) => `-webkit-mask-image:url(${u});mask-image:url(${u})`)(`assets/img/vt/${t.id === 'commercial' ? 'van' : t.id}.svg?v=2`)}"></span><span class="vt-tl"><span class="vt-name">${esc(t.label)}</span><span class="vt-ex">${esc(t.examples)}</span></span></button>`).join('');
  const tabs = [...tabsEl.children];
  const art = document.createElement('div'); art.className = 'vt-art'; photo.prepend(art);
  const load = () => {};

  let cur = -1;
  const tween = (el, to) => {
    const from = +el.textContent || 0;
    if (reduce || from === to) { el.textContent = to; return; }
    const t0 = performance.now(), d = 520;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  function select(i, focus) {
    i = (i + N) % N; if (i === cur) { if (focus) tabs[i].focus(); return; }
    const t = L[i], c = C[i], first = cur < 0; cur = i;
    tabs.forEach((b, k) => { const on = k === i; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; b.classList.toggle('is-on', on); });
    if (focus) tabs[i].focus();
    panel.setAttribute('aria-labelledby', tabs[i].id);
    load(i); load((i + 1) % N);
    art.innerHTML = svg(t.id).replace('stroke-width="1.6"', 'stroke-width="0.34"');
    big.textContent = t.short; idx.textContent = `${pad(i + 1)} / ${pad(N)}`; cap.textContent = t.examples;
    if (!first && !reduce) big.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' });
    const prev = info.querySelector('[data-c="w"]') ? [+info.querySelector('[data-c="w"]').textContent, +info.querySelector('[data-c="t"]').textContent] : [0, 0];
    info.innerHTML = `<div class="vt-info-in">
      <span class="wall vt-kicker">Recommended for</span>
      <h3 class="vt-title">${esc(t.label)}</h3>
      <p class="vt-line">${esc(t.line)}</p>
      <dl class="vt-specs">
        <div><dt>Typical wheels</dt><dd class="mono">${VT.diaText(t)}</dd></div>
        <div><dt>Bolt patterns</dt><dd class="mono">${esc(VT.pcdText(t))}</dd></div>
        <div><dt>Tyre type</dt><dd>${esc(t.tyreText)}</dd></div>
        <div><dt>Typical tyre</dt><dd class="mono">${esc(t.size)}</dd></div>
      </dl>
      ${t.quoteOnly ? `<p class="vt-quote">Sourced to order for your exact van. Tell us the make, model and year and we’ll quote wheels and tyres.</p>` : ''}<div class="vt-stats"${t.quoteOnly ? ' hidden' : ''} aria-live="polite"><div><b data-c="w">${prev[0]}</b><span>wheels</span></div><div><b data-c="t">${prev[1]}</b><span>tyres</span></div><p class="vt-demo"><span class="vt-pulse" aria-hidden="true"></span>in our catalogue suit this type</p></div>
      <div class="vt-ctas">${t.quoteOnly ? `<a class="btn btn-primary" href="quote.html">Request a quote</a><a class="btn btn-ghost" href="book.html">Book a fitment</a>` : `<a class="btn btn-primary" href="wheels.html?vt=${t.id}">Shop wheels</a><a class="btn btn-ghost" href="tyres.html?vt=${t.id}">Shop tyres</a>`}</div>
      <a class="vt-exact" href="#finder" data-vt-finder><span class="vt-exact-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 17h14M6 17l1.5-5h9L18 17M8.5 12l1-3h5l1 3"/><circle cx="8" cy="17.5" r="1.6"/><circle cx="16" cy="17.5" r="1.6"/></svg></span><span><b>Want an exact fit?</b><small>Pick your make, model and year</small></span><svg class="vt-exact-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      ${t.note ? `<p class="vt-note">${esc(t.note)}</p>` : ''}
    </div>`;
    tween(info.querySelector('[data-c="w"]'), c.wheels); tween(info.querySelector('[data-c="t"]'), c.tyres);
    if (!first && !reduce) info.firstElementChild.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
    // keep the active tab in view on the mobile scroll row without moving the page
    if (tabsEl.scrollWidth > tabsEl.clientWidth + 2) { const b = tabs[i]; tabsEl.scrollTo({ left: b.offsetLeft - (tabsEl.clientWidth - b.offsetWidth) / 2, behavior: reduce || first ? 'auto' : 'smooth' }); }
  }
  // core.js wires every [role=tablist] generically (one panel per tab); all our tabs share one panel, so undo its hide here
  tabsEl.addEventListener('click', e => { const b = e.target.closest('.vt-tab'); panel.hidden = false; if (b) select(+b.dataset.i); });
  tabsEl.addEventListener('pointerover', e => { const b = e.target.closest('.vt-tab'); if (b) load(+b.dataset.i); });
  tabsEl.addEventListener('keydown', e => {
    const k = e.key, m = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
    if (k in m || k === 'Home' || k === 'End') e.stopImmediatePropagation();   // registered before core.js, so its generic tab keys don't double-step
    if (k in m) { e.preventDefault(); select(cur + m[k], true); }
    else if (k === 'Home') { e.preventDefault(); select(0, true); }
    else if (k === 'End') { e.preventDefault(); select(N - 1, true); }
  });
  const mq = matchMedia('(max-width: 900px)');
  const orient = () => tabsEl.setAttribute('aria-orientation', 'horizontal');
  orient(); mq.addEventListener ? mq.addEventListener('change', orient) : mq.addListener(orient);
  // swipe the photo on touch to step through types
  let sx = null, sy = 0;
  photo.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  photo.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) select(cur + (dx < 0 ? 1 : -1)); });
  photo.addEventListener('pointercancel', () => { sx = null; });
  // gentle parallax on mouse move
  if (!reduce) {
    photo.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = photo.getBoundingClientRect(); photo.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * -16 + 'px'); photo.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * -10 + 'px'); });
    photo.addEventListener('pointerleave', () => { photo.style.setProperty('--px', '0px'); photo.style.setProperty('--py', '0px'); });
  }
  // "find by exact car" → smooth scroll to the finder and focus its first control
  info.addEventListener('click', e => {
    if (!e.target.closest('[data-vt-finder]')) return;
    const f = document.getElementById('finder'); if (!f) return;
    e.preventDefault();
    WF.lenis ? WF.lenis.scrollTo(f, { offset: -80 }) : f.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    setTimeout(() => { const el = f.querySelector('input, select, button'); el && el.focus({ preventScroll: true }); }, 800);
  });
  select(0);
})();
