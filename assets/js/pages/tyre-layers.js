/* Tyres page: "Inside the tyre" construction diagram.
   The SVG markup ships in its exploded (separated) state with labels showing, so no-JS and
   reduced-motion visitors get the full static view. With motion allowed, it starts assembled
   and ScrollTrigger scrubs the layers apart while the number labels draw in. */
(function () {
  const fig = document.getElementById('tl-fig');
  const svg = document.getElementById('tl-svg');
  const list = document.getElementById('tl-list');
  if (!fig || !svg || !list) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layers = [...svg.querySelectorAll('.tl-layer')];
  const marks = [...svg.querySelectorAll('.tl-mark')];
  const items = [...list.querySelectorAll('.tl-item')];
  const ro = document.getElementById('tl-readout');
  const roN = ro.querySelector('.tl-ro-n'), roT = ro.querySelector('.tl-ro-t'), roD = ro.querySelector('.tl-ro-d');
  const roDefault = { t: roT.textContent, d: roD.textContent };
  const info = {};
  items.forEach(b => {
    const n = b.dataset.layer;
    info[n] = { name: b.querySelector('.tl-name').textContent, desc: list.querySelector(`[data-desc="${n}"]`).textContent.trim() };
  });

  /* ---------- highlight state ---------- */
  let sel = null, hov = null;
  function apply() {
    const a = hov || sel;
    fig.classList.toggle('has-active', !!a);
    layers.forEach(g => g.classList.toggle('on', g.dataset.layer === a));
    marks.forEach(g => g.classList.toggle('on', g.dataset.layer === a));
    items.forEach(b => {
      const n = b.dataset.layer;
      b.classList.toggle('is-hot', n === a);
      b.setAttribute('aria-pressed', String(n === sel));
      b.parentElement.classList.toggle('open', n === sel);
    });
    ro.classList.toggle('is-on', !!a);
    roN.textContent = a ? '0' + a : '00';
    roT.textContent = a ? info[a].name : roDefault.t;
    roD.textContent = a ? info[a].desc : roDefault.d;
  }
  const toggle = n => { sel = sel === n ? null : n; apply(); };

  items.forEach(b => {
    const n = b.dataset.layer;
    b.addEventListener('mouseenter', () => { hov = n; apply(); });
    b.addEventListener('mouseleave', () => { hov = null; apply(); });
    b.addEventListener('focus', () => { hov = n; apply(); });
    b.addEventListener('blur', () => { hov = null; apply(); });
    b.addEventListener('click', () => toggle(n));
  });
  const mobile = window.matchMedia('(max-width: 900px)');
  layers.forEach(g => {
    const n = g.dataset.layer;
    g.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hov = n; apply(); } });
    g.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hov = null; apply(); } });
    g.addEventListener('click', () => {
      toggle(n);
      // on phones the description opens in the list below the drawing: bring it into view
      if (mobile.matches && sel === n) {
        const li = list.querySelector(`.tl-item[data-layer="${n}"]`).parentElement;
        const r = li.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) li.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    });
  });
  svg.addEventListener('click', e => { if (!e.target.closest('.tl-layer') && sel) { sel = null; apply(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sel && fig.closest('section').contains(document.activeElement)) { sel = null; apply(); } });

  /* ---------- scroll explode ---------- */
  const gsap = window.gsap, ST = window.ScrollTrigger;
  if (reduce || !gsap || !ST) return; // keep the static separated view
  gsap.registerPlugin(ST);

  const pieces = [...svg.querySelectorAll('.tl-piece')].map(el => {
    const [x, y, s] = el.dataset.ex.split(',').map(Number);
    return { el, x, y, s };
  });
  const lbl = marks.map(m => {
    const lead = m.querySelector('.tl-lead'), dot = m.querySelector('.tl-dot'), badge = m.querySelector('.tl-badge');
    const len = lead.getTotalLength();
    lead.style.strokeDasharray = len;
    return { lead, dot, badge, len, base: badge.getAttribute('transform') };
  });
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  function render(p) {
    const e = ease(clamp(p / 0.7));
    pieces.forEach(({ el, x, y, s }) => {
      const k = 1 + (s - 1) * e;
      el.setAttribute('transform', k === 1
        ? `translate(${(x * e).toFixed(2)} ${(y * e).toFixed(2)})`
        : `translate(${(x * e).toFixed(2)} ${(y * e).toFixed(2)}) translate(360 330) scale(${k.toFixed(4)}) translate(-360 -330)`);
    });
    // labels draw in one after another once the layers are mostly apart
    lbl.forEach((l, i) => {
      const q = clamp((p - 0.4 - i * 0.045) / 0.18);
      l.lead.style.strokeDashoffset = (l.len * (1 - q)).toFixed(1);
      l.dot.style.opacity = q > 0 ? 1 : 0;
      const b = clamp((q - 0.6) / 0.4);
      l.badge.style.opacity = b;
      l.badge.setAttribute('transform', `${l.base} scale(${(0.6 + 0.4 * ease(b)).toFixed(3)})`);
    });
  }

  const state = { p: 0 };
  render(0);
  gsap.to(state, {
    p: 1, ease: 'none',
    onUpdate: () => render(state.p),
    scrollTrigger: { trigger: '#tl-grid', start: 'top 78%', end: 'top 8%', scrub: 0.6, invalidateOnRefresh: true }
  });
  // the product grid above renders and grows after load, which shifts this section down: re-measure when the page height changes
  if ('ResizeObserver' in window) {
    let t, h = document.body.offsetHeight;
    new ResizeObserver(() => {
      const nh = document.body.offsetHeight; if (Math.abs(nh - h) < 2) return; h = nh;
      clearTimeout(t); t = setTimeout(() => ST.refresh(), 250);
    }).observe(document.body);
  }
})();
