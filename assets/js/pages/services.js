/* Services page */
(function () {
  const WF = window.WF, D = window.WF_DATA, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;
  const IMG = {
    'tyre-fitment': 'assets/img/store/store-2.jpg', 'wheel-fitment': 'assets/img/builds/golf7-red-side.jpg', shocks: 'assets/img/builds/jetta3-white-side.jpg',
    suspension: 'assets/img/builds/golf2-white-side.jpg', brakes: 'assets/img/builds/panamera-silver.jpg', spacers: 'assets/img/builds/m4-orange-close.jpg',
    balancing: 'assets/img/store/store-8.jpg', puncture: 'assets/img/builds/golf7-grey.jpg', service: 'assets/img/builds/m2-white.jpg', custom: 'assets/img/store/store-3.jpg',
  };
  const fmt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}`;
  const priceLbl = s => s.fromLabel || 'from ' + money(s.from);

  /* index + preview */
  const list = $('#sv-list'), prev = $('#sv-preview');
  list.innerHTML = D.services.map((s, i) => `<li><button role="tab" aria-selected="${i === 0}" data-i="${i}" id="svt-${s.id}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span class="t">${esc(s.name)}</span><span class="m">${fmt(s.mins)}</span></button></li>`).join('');
  function show(i) {
    const s = D.services[i];
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', +b.dataset.i === i));
    prev.innerHTML = `<div class="pv-img"><img src="${IMG[s.id]}" alt="${esc(s.name)} at Wheel Freakz"><span class="pv-icon">${icon(s.icon)}</span></div>
      <div class="pv-body"><h3>${esc(s.name)}</h3><p class="mb-0">${esc(s.short)}</p>
        <div class="pv-meta"><div><span>Bay time</span>${fmt(s.mins)}</div><div><span>Labour</span>${esc(priceLbl(s))}</div></div>
        <ol>${s.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
        <div class="pv-actions"><a class="btn btn-primary btn-sm" href="book.html?service=${s.id}">Book ${esc(s.name)}</a><button class="btn btn-ghost btn-sm" style="color:#fff;border-color:#3a3e45" data-open-ai="${esc('Tell me about ' + s.name.toLowerCase() + ' for my car')}">Ask Freakz</button></div>
      </div>`;
  }
  list.addEventListener('mouseover', e => { const b = e.target.closest('[data-i]'); if (b && matchMedia('(hover: hover)').matches) show(+b.dataset.i); });
  list.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); });
  list.addEventListener('keydown', e => { const bs = [...list.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement); if (i < 0) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = bs[(i + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length]; n.focus(); show(+n.dataset.i); } });
  show(0);

  /* process step icons */
  const procIcons = ['calendar', 'ruler', 'wheel', 'gauge', 'check'];
  document.querySelectorAll('.sv-step .ic').forEach((el, i) => el.innerHTML = icon(procIcons[i]));

  /* estimator */
  const chips = $('#sv-chips'), sel = new Set(['wheel-fitment', 'balancing']);
  chips.innerHTML = D.services.map(s => `<button class="chip" aria-pressed="${sel.has(s.id)}" data-s="${s.id}">${icon(s.icon)} ${esc(s.name)}</button>`).join('');
  const ticks = $('#sv-ticks'); let t = '';
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, r1 = i % 4 ? 80 : 74; t += `<line x1="${110 + Math.cos(a) * r1}" y1="${110 + Math.sin(a) * r1}" x2="${110 + Math.cos(a) * 84}" y2="${110 + Math.sin(a) * 84}"/>`; }
  ticks.innerHTML = t;
  let shownT = 0, shownP = 0;
  function est() {
    const ss = D.services.filter(s => sel.has(s.id));
    const m = ss.reduce((a, s) => a + s.mins, 0), p = ss.reduce((a, s) => a + (s.from || 0), 0);
    const frac = Math.min(1, m / 480); $('#sv-arc').style.strokeDashoffset = 603 * (1 - frac);
    tween(shownT, m, v => $('#sv-est-time').textContent = v ? fmt(Math.round(v / 5) * 5 || 5) : '0 min'); shownT = m;
    tween(shownP, p, v => $('#sv-est-price').textContent = money(v)); shownP = p;
    const b = $('#sv-est-book'); b.href = ss.length ? `book.html?service=${ss.map(s => s.id).join(',')}` : 'book.html';
    b.textContent = ss.length ? `Book ${ss.length} service${ss.length > 1 ? 's' : ''}` : 'Book a fitment';
  }
  function tween(a, b, f) { if (WF.reduce) return f(b); const t0 = performance.now(); (function s(t) { const k = Math.min(1, (t - t0) / 600); f(a + (b - a) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0); }
  chips.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; const id = b.dataset.s; sel.has(id) ? sel.delete(id) : sel.add(id); b.setAttribute('aria-pressed', sel.has(id)); est(); });
  est();

  /* detail cards */
  $('#sv-details').innerHTML = D.services.map(s => `
    <article class="sv-card" id="${s.id}" data-tilt="4">
      <div class="sc-img"><img src="${IMG[s.id]}" alt="${esc(s.name)}" loading="lazy"><span class="badge">${icon(s.icon)} ${fmt(s.mins)}</span></div>
      <div class="sc-b"><h3>${esc(s.name)}</h3><p class="mb-0">${esc(s.short)}</p>
        <div class="steps">${s.steps.map((x, i) => `<span>${i + 1}. ${esc(x)}</span>`).join('')}</div>
        <div class="sc-foot"><div><small>Labour · demo pricing</small><span class="price">${esc(priceLbl(s))}</span></div><a class="btn btn-dark btn-sm" href="book.html?service=${s.id}">Book</a></div>
      </div>
    </article>`).join('');

  /* rail of real photos */
  const rail = [['store-1', 'The wheel wall', 'Randburg store'], ['gtr-front', 'Nissan GT-R', 'Wheel fitment'], ['store-8', 'Racks of stock', '300+ styles'], ['m2-white', 'BMW M2', 'Service & fitment'], ['store-5', 'Showroom', 'Wheels on display'], ['e30-red', 'BMW E30', 'Lowered on mesh'], ['store-9', 'Fresh stock', 'Ready to fit'], ['supra-a90-ramp', 'GR Supra', 'On the ramp'], ['store-6', 'The wall', 'Every size'], ['golf2-white-side', 'VW Golf 2', 'Deep dish & drop']];
  $('#sv-rail').innerHTML = rail.map(([f, t, s]) => `<figure><img src="assets/img/${f.startsWith('store') ? 'store/' + f : 'builds/' + f + '-sm'}.jpg" alt="${esc(t)}" loading="lazy"><figcaption>${esc(t)}<span>${esc(s)}</span></figcaption></figure>`).join('');

  /* deep link flash */
  const flash = () => { const id = location.hash.slice(1); const c = id && document.getElementById(id); if (c && c.classList.contains('sv-card')) { c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1700); } };
  addEventListener('hashchange', flash); setTimeout(flash, 900);

  /* pinned horizontal process (desktop) */
  document.addEventListener('DOMContentLoaded', () => {
    const sec = $('.sv-process'), track = $('#sv-track'), fill = $('#sv-proc-fill');
    if (!window.gsap || !window.ScrollTrigger || WF.reduce || innerWidth < 900) {
      track.addEventListener('scroll', () => { fill.style.width = (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth) * 100) + '%'; }, { passive: true });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    sec.classList.add('is-pinned');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth + 80);
    gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.6, invalidateOnRefresh: true, onUpdate: s => fill.style.width = (s.progress * 100) + '%' } });
    gsap.from('.sv-step', { y: 60, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 70%' } });
    gsap.utils.toArray('.sv-ph').forEach((el, i) => gsap.to(el, { yPercent: (i % 2 ? -12 : 10), ease: 'none', scrollTrigger: { trigger: '.sv-hero', start: 'top top', end: 'bottom top', scrub: true } }));
  });
})();
