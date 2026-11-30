/* Wheel Freakz — interaction layer for content pages (fork E)
   [data-tilt] 3D hover tilt · click sparks on buttons/chips · [data-drag] drag-to-scroll
   [data-spin-on-scroll] rotates with scroll · [data-hover-wheel] spin on hover */
(function () {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;

  // tilt
  function tilt(root = document) {
    if (reduce || coarse) return;
    root.querySelectorAll('[data-tilt]').forEach(el => {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      const max = +el.dataset.tilt || 8;
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transition = 'transform .12s';
        el.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-4px)`;
        el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%');
      });
      el.addEventListener('mouseleave', () => { el.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; });
    });
  }

  // click sparks (tread-shaped burst) on buttons & chips
  if (!reduce) document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .chip, .icon-btn, .opt, .br-tile, .bw-item');
    if (!b) return;
    const n = 7, cx = e.clientX, cy = e.clientY;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.style.cssText = `position:fixed;left:${cx}px;top:${cy}px;width:9px;height:4px;background:#E10600;z-index:3000;pointer-events:none;border-radius:1px;transform:translate(-50%,-50%) skewX(-24deg)`;
      document.body.appendChild(s);
      const a = (i / n) * Math.PI * 2 + Math.random() * .4, d = 26 + Math.random() * 22;
      s.animate([{ transform: `translate(-50%,-50%) rotate(${a}rad) translateX(0) skewX(-24deg)`, opacity: 1 }, { transform: `translate(-50%,-50%) rotate(${a}rad) translateX(${d}px) skewX(-24deg)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    }
  });

  // drag to scroll (horizontal tracks)
  function drag(root = document) {
    root.querySelectorAll('[data-drag]').forEach(el => {
      if (el.dataset.dragOn) return; el.dataset.dragOn = 1;
      let down = false, sx = 0, sl = 0, moved = false;
      el.style.cursor = 'grab';
      el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = el.scrollLeft; el.style.cursor = 'grabbing'; el.style.scrollSnapType = 'none'; });
      window.addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; el.scrollLeft = sl - dx; });
      window.addEventListener('pointerup', () => { if (!down) return; down = false; el.style.cursor = 'grab'; el.style.scrollSnapType = ''; });
      el.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    });
  }

  // elements that rotate with scroll position
  function spinOnScroll() {
    const els = [...document.querySelectorAll('[data-spin-on-scroll]')];
    if (!els.length || reduce) return;
    let raf = 0;
    const f = () => { raf = 0; const y = window.scrollY; els.forEach(el => { el.style.transform = `rotate(${y * (+el.dataset.spinOnScroll || .2)}deg)`; }); };
    window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(f); }, { passive: true }); f();
  }

  function all(root) { tilt(root); drag(root); }
  window.WFFX = { tilt, drag, all };
  document.addEventListener('DOMContentLoaded', () => { all(document); spinOnScroll(); });
})();
