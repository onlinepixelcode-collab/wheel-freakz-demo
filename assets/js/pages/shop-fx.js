/* Shop interaction kit: card tilt, click bursts, drag-to-spin, swipe. Used by wheels/wheel/tyres/tyre/packages. */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const FX = {};

  /* 3D tilt + glare on product cards (delegated, works for re-rendered grids) */
  if (fine && !reduce) {
    let cur = null;
    document.addEventListener('pointermove', e => {
      const card = e.target.closest('.p-card, [data-tilt]');
      if (cur && cur !== card) { cur.style.transform = ''; cur = null; }
      if (!card) return;
      cur = card;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      const k = +(card.dataset.tilt || 7);
      card.style.transform = `perspective(900px) rotateY(${x * k}deg) rotateX(${-y * k}deg) translateY(-6px)`;
      card.style.setProperty('--gx', (x + 0.5) * 100 + '%'); card.style.setProperty('--gy', (y + 0.5) * 100 + '%');
    }, { passive: true });
    const st = document.createElement('style');
    st.textContent = `.p-card,[data-tilt]{transform-style:preserve-3d;will-change:transform}.p-card::after,[data-tilt]::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:radial-gradient(420px circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,.18),transparent 45%);opacity:0;transition:opacity .3s;z-index:4}.p-card:hover::after,[data-tilt]:hover::after{opacity:1}
    .fx-burst{position:fixed;pointer-events:none;z-index:3000;width:8px;height:8px;margin:-4px 0 0 -4px}
    .fx-burst i{position:absolute;left:0;top:0;width:8px;height:4px;background:var(--red);border-radius:2px;transform:skewX(-24deg)}
    .fx-pop{animation:fxPop .45s cubic-bezier(.22,1,.36,1)}@keyframes fxPop{40%{transform:scale(.86)}100%{transform:scale(1)}}`;
    document.head.appendChild(st);
  } else {
    const st = document.createElement('style');
    st.textContent = `.fx-burst{display:none}.fx-pop{animation:none}`;
    document.head.appendChild(st);
  }

  /* Tread-mark burst on key clicks */
  FX.burst = (x, y, n = 10) => {
    if (reduce) return;
    const b = document.createElement('div'); b.className = 'fx-burst'; b.style.left = x + 'px'; b.style.top = y + 'px';
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); const a = (i / n) * Math.PI * 2; const d = 28 + Math.random() * 26;
      s.style.transform = `rotate(${a}rad) skewX(-24deg)`;
      s.animate([{ transform: `rotate(${a}rad) translateX(0) skewX(-24deg)`, opacity: 1 }, { transform: `rotate(${a}rad) translateX(${d}px) skewX(-24deg)`, opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      b.appendChild(s);
    }
    document.body.appendChild(b); setTimeout(() => b.remove(), 650);
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('.btn, .icon-btn, .chip, [data-burst]');
    if (!t) return;
    t.classList.remove('fx-pop'); void t.offsetWidth; t.classList.add('fx-pop');
    if (t.matches('[data-add-cart], [data-add-quote], [data-wish], [data-compare], .btn-primary, [data-burst]')) FX.burst(e.clientX, e.clientY, t.matches('.btn-primary, [data-add-cart]') ? 14 : 8);
  });

  /* Drag-to-spin an element (rotation follows horizontal drag, with inertia) */
  FX.spin = (el, { onSpin } = {}) => {
    let down = false, lx = 0, rot = 0, v = 0, raf;
    const apply = () => { el.style.setProperty('--spin', rot + 'deg'); onSpin && onSpin(rot); };
    const loop = () => { if (down) return; v *= 0.95; rot += v; apply(); if (Math.abs(v) > 0.05) raf = requestAnimationFrame(loop); };
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', e => { down = true; lx = e.clientX; v = 0; cancelAnimationFrame(raf); el.setPointerCapture(e.pointerId); el.classList.add('is-grabbing'); });
    el.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - lx; lx = e.clientX; v = dx * 0.6; rot += v; apply(); });
    const up = () => { if (!down) return; down = false; el.classList.remove('is-grabbing'); raf = requestAnimationFrame(loop); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return { set: r => { rot = r; apply(); }, get: () => rot };
  };

  /* Horizontal swipe detection */
  FX.swipe = (el, onLeft, onRight) => {
    let x0 = null, y0 = 0;
    el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) (dx < 0 ? onLeft : onRight)(); });
  };

  /* Animated number change */
  FX.tween = (el, to, fmt = v => Math.round(v)) => {
    const from = +(el.dataset.v || 0); el.dataset.v = to;
    if (reduce) { el.textContent = fmt(to); return; }
    const t0 = performance.now(); const d = 500;
    (function f(t) { const k = Math.min(1, (t - t0) / d); el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  };

  window.ShopFX = FX;
})();
