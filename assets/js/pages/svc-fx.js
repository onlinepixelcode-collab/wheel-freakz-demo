/* Wheel Freakz — interaction FX shared by services-group pages
   [data-tilt] 3D hover tilt with glare · click burst on buttons/options · [data-drag-x] drag-to-scroll rails */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  function bindTilt(root) {
    if (reduce || coarse) return;
    (root || document).querySelectorAll('[data-tilt]').forEach(el => {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      const max = +el.dataset.tilt || 8;
      let glare = el.querySelector('.fx-glare');
      if (!glare) { glare = document.createElement('span'); glare.className = 'fx-glare'; el.appendChild(glare); }
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateY(-4px)`;
        glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,.35), transparent 55%)`;
        glare.style.opacity = 1;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; glare.style.opacity = 0; });
    });
  }

  // click burst: tiny tread blocks spray from click point
  function burst(x, y, color) {
    if (reduce) return;
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('i'); p.className = 'fx-spark';
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.5, d = 26 + Math.random() * 30;
      p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.background = color || 'var(--red)';
      p.style.setProperty('--dx', Math.cos(a) * d + 'px'); p.style.setProperty('--dy', Math.sin(a) * d + 'px');
      p.style.setProperty('--r', (a * 57 + 90) + 'deg');
      document.body.appendChild(p); setTimeout(() => p.remove(), 650);
    }
  }
  document.addEventListener('pointerdown', e => {
    const t = e.target.closest('.btn, .opt, .chip, .fx-press, .swatch, .slot, .cal-day');
    if (!t || t.disabled) return;
    t.classList.remove('fx-pop'); void t.offsetWidth; t.classList.add('fx-pop');
    if (t.matches('.btn-primary, .opt, .swatch, .slot')) burst(e.clientX, e.clientY);
  });

  // drag-to-scroll horizontal rails
  function bindDrag(root) {
    (root || document).querySelectorAll('[data-drag-x]').forEach(el => {
      if (el.dataset.dragOn) return; el.dataset.dragOn = 1;
      let down = false, sx = 0, sl = 0, moved = false;
      el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-dragging'); });
      window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; });
      window.addEventListener('pointerup', () => { down = false; el.classList.remove('is-dragging'); });
      el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    });
  }

  const style = document.createElement('style');
  style.textContent = `
  [data-tilt]{position:relative;transition:transform .5s cubic-bezier(.22,1,.36,1);transform-style:preserve-3d;will-change:transform}
  .fx-glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .4s;mix-blend-mode:soft-light;z-index:5}
  .fx-spark{position:fixed;z-index:3000;width:9px;height:5px;margin:-2px 0 0 -4px;pointer-events:none;clip-path:polygon(0 0,70% 0,100% 50%,70% 100%,0 100%,30% 50%);animation:fxSpark .6s cubic-bezier(.22,1,.36,1) forwards}
  @keyframes fxSpark{from{transform:translate(0,0) rotate(var(--r)) scale(1);opacity:1}to{transform:translate(var(--dx),var(--dy)) rotate(var(--r)) scale(.4);opacity:0}}
  .fx-pop{animation:fxPop .38s cubic-bezier(.22,1,.36,1)}
  @keyframes fxPop{0%{transform:scale(1)}35%{transform:scale(.94)}100%{transform:scale(1)}}
  [data-drag-x]{cursor:grab}[data-drag-x].is-dragging{cursor:grabbing;scroll-snap-type:none}[data-drag-x].is-dragging *{pointer-events:none}
  @media (prefers-reduced-motion: reduce){.fx-pop{animation:none}}`;
  document.head.appendChild(style);

  window.SVCFX = { bindTilt, bindDrag, burst, refresh(root) { bindTilt(root); bindDrag(root); } };
  const go = () => { bindTilt(); bindDrag(); };
  if (document.readyState === 'complete') go(); else document.addEventListener('DOMContentLoaded', go);
})();
