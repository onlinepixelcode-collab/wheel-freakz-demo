/* Shared helpers for compare / cart / checkout / quote (fork A pages) */
(function () {
  const W = window.WF, D = window.WF_DATA, F = window.WFFit;
  const esc = W.esc, B = W.BASE;

  function findWheel(id) { return D.allWheels.find(w => w.id === id); }
  function findTyre(id) { return D.tyres.find(t => t.id === id); }

  /* Thumbnail for any cart/quote/compare item */
  function thumb(it, cls = '') {
    if (it.type === 'wheel' || (it.key || '').startsWith('wheel:')) {
      const w = findWheel(it.id);
      if (w && !w.real) return `<div class="cm-thumb ${cls}">${W.typeStudio(w)}</div>`;
      const src = (w && w.render) || it.img;
      return `<div class="cm-thumb ${cls}">${W.studio(src, it.name || (w && w.name) || 'Wheel', w && w.img)}</div>`;
    }
    if (it.type === 'tyre' || (it.key || '').startsWith('tyre:')) {
      return `<div class="cm-thumb ${cls}">${W.studio(`assets/img/renders/tyre-${it.id}.png`, it.name || 'Tyre', 'assets/img/renders/tyre-generic.png', 'is-tyre')}</div>`;
    }
    const ico = { fitment: 'calendar', suspension: 'spring', brakes: 'brake', accessory: 'spacer', service: 'service', package: 'package' }[it.type] || 'tag';
    return `<div class="cm-thumb cm-thumb-ico ${cls}">${W.icon(ico)}</div>`;
  }

  /* Fit status for an item against the Garage car */
  function fitFor(it) {
    const car = W.garage.get(); if (!car) return null;
    if (it.type === 'wheel') { const w = findWheel(it.id); if (!w) return null; const f = F.wheelFits(w, car); return { ok: f.status === 'fits', text: f.status === 'fits' ? `Fits your ${car.short}` : (f.reason || 'Doesn’t fit') }; }
    if (it.type === 'tyre') {
      const t = findTyre(it.id); const sz = (it.key || '').split(':')[2] || it.size; if (!t || !sz) return null;
      const oem = F.carTyreSizes(car).map(s => F.parseTyre(s.str).str);
      const plus = F.plusSizes(car.front.tyre, [1, 2]).map(p => p.str);
      const ok = oem.includes(F.parseTyre(sz).str) || plus.includes(F.parseTyre(sz).str);
      return { ok, text: ok ? `Right size for your ${car.short}` : `Not your ${car.short}’s size (${oem.join(' / ')})` };
    }
    return null;
  }

  /* VAT: SA prices shown incl. 15% VAT */
  const vatOf = gross => gross - gross / 1.15;

  /* Rolling number */
  function roll(el, to, fmt = W.money) {
    const from = +(el.dataset.v || 0); el.dataset.v = to;
    if (W.reduce || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 600;
    (function f(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(f); })(t0);
  }

  /* Tilt on hover */
  function tilt(root = document) {
    if (window.matchMedia('(pointer: coarse)').matches || W.reduce) return;
    root.querySelectorAll('[data-tilt]').forEach(el => {
      if (el.dataset.tiltOn) return; el.dataset.tiltOn = 1;
      const max = +el.dataset.tilt || 8;
      el.style.transformStyle = 'preserve-3d'; el.style.transition = 'transform .35s cubic-bezier(.22,1,.36,1)';
      el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`; el.style.setProperty('--mx', (x + .5) * 100 + '%'); el.style.setProperty('--my', (y + .5) * 100 + '%'); });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  /* Click ripple + spark on buttons and chips */
  document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn, .chip, .opt, .cm-step-btn, .icon-btn'); if (!b || W.reduce) return;
    const r = b.getBoundingClientRect(); const s = document.createElement('span'); s.className = 'cm-ripple';
    const d = Math.max(r.width, r.height) * 2; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(() => s.remove(), 650);
  });

  /* Wheel-stop confirmation animation */
  function wheelStop(el) {
    el.innerHTML = `<div class="cm-stop">${W.rimSVG(5, 'cm-stop-rim')}<svg class="cm-stop-check" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" fill="var(--red)"/><path d="M15 27l7 7 15-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
  }

  /* Next open days / slots (same rules as the AI + booking page: Mon–Sat, Sat closes 15:00) */
  function openDays(n = 10) { const out = []; const d = new Date(); d.setHours(0, 0, 0, 0); while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); } return out; }
  function slots(date, mins = 90) {
    const close = date.getDay() === 6 ? 15 : 17; const out = [];
    for (let h = 9; h * 60 + mins <= close * 60; h++) for (const m of [0, 30]) { if (h * 60 + m + mins > close * 60) continue; const key = date.toDateString() + h + m; let x = 0; for (const c of key) x = (x * 31 + c.charCodeAt(0)) | 0; out.push({ t: `${String(h).padStart(2, '0')}:${m ? '30' : '00'}`, full: Math.abs(x) % 4 === 0 }); }
    return out;
  }
  const dayLabel = d => d.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
  const ref = p => p + '-' + (Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 4)).toUpperCase();
  const wa = msg => `${D.business.whatsapp}?text=${encodeURIComponent(msg)}`;

  window.WFC = { findWheel, findTyre, thumb, fitFor, vatOf, roll, tilt, wheelStop, openDays, slots, dayLabel, ref, wa };
})();
