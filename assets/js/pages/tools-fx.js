/* Wheel Freakz — interaction layer for tool pages (tilt, click bursts, scrub numbers) */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  /* 3D tilt on hover: [data-tilt] (optional data-tilt="8" max degrees) */
  function tilt(root = document) {
    if (reduce || coarse) return;
    root.querySelectorAll('[data-tilt]').forEach(el => {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      const max = +el.dataset.tilt || 7;
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateZ(0)`;
        el.style.setProperty('--gx', (x + 0.5) * 100 + '%'); el.style.setProperty('--gy', (y + 0.5) * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 600); });
    });
  }

  /* Click burst: little tread-block particles flying out of buttons/chips/options */
  function burst(x, y, color) {
    if (reduce) return;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 26 + Math.random() * 26;
      p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:7px;height:4px;border-radius:1px;background:${color || 'var(--red)'};pointer-events:none;z-index:2500;transform:translate(-50%,-50%) rotate(${a}rad) skewX(-24deg)`;
      document.body.appendChild(p);
      p.animate([{ transform: `translate(-50%,-50%) rotate(${a}rad) skewX(-24deg)`, opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) rotate(${a}rad) skewX(-24deg) scale(.4)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => p.remove();
    }
  }
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest('.btn, .chip, .opt, .swatch, .seg button, [data-burst]');
    if (t) burst(e.clientX, e.clientY);
  });

  /* Drag-to-scrub numeric inputs: <span data-scrub data-min data-max data-step data-target="#input"> */
  function scrub(root = document) {
    root.querySelectorAll('[data-scrub]').forEach(el => {
      if (el.dataset.scrubOn) return; el.dataset.scrubOn = 1;
      const inp = document.querySelector(el.dataset.target); if (!inp) return;
      el.style.cursor = 'ew-resize'; el.style.touchAction = 'none';
      let sx = 0, sv = 0;
      el.addEventListener('pointerdown', e => { sx = e.clientX; sv = +inp.value; el.setPointerCapture(e.pointerId); el.classList.add('is-scrub'); });
      el.addEventListener('pointermove', e => {
        if (!el.hasPointerCapture(e.pointerId)) return;
        const step = +(inp.step || 1), min = +inp.min, max = +inp.max;
        let v = sv + Math.round((e.clientX - sx) / 6) * step; v = Math.max(min, Math.min(max, v));
        if (v !== +inp.value) { inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); }
      });
      el.addEventListener('pointerup', () => el.classList.remove('is-scrub'));
    });
  }

  /* Pop number change animation */
  function pop(el) { if (!el || reduce) return; el.animate([{ transform: 'scale(1.14)', color: 'var(--red)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }); }

  window.WFX = { tilt, burst, scrub, pop };
  document.addEventListener('DOMContentLoaded', () => { tilt(); scrub(); });
})();
