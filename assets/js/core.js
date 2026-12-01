/* =========================================================
   WHEEL FREAKZ — Core site engine
   Header / footer / theme / garage / cart / search / motion / cursor
   ========================================================= */
(function () {
  const doc = document.documentElement;
  const BASE = document.querySelector('meta[name="wf-base"]')?.content || '';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Safe storage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('wf_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('wf_' + k, JSON.stringify(v)); } catch (e) { } emit('store:' + k, v); },
  };
  const ss = { get(k) { try { return sessionStorage.getItem('wf_' + k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem('wf_' + k, v); } catch (e) { } } };
  const listeners = {};
  function on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); }
  function emit(ev, d) { (listeners[ev] || []).forEach(f => { try { f(d); } catch (e) { console.error(e); } }); document.dispatchEvent(new CustomEvent('wf:' + ev, { detail: d })); }

  /* ---------- Theme (light default, remembered) ---------- */
  /* Auto theme by time of day: dark 18:00–06:00, light 06:00–18:00.
     A manual toggle overrides it only until the next switch time. */
  const autoTheme = () => { const h = new Date().getHours(); return (h >= 18 || h < 6) ? 'dark' : 'light'; };
  const nextSwitch = () => { const d = new Date(), n = new Date(d); const h = d.getHours(); if (h < 6) n.setHours(6, 0, 0, 0); else if (h < 18) n.setHours(18, 0, 0, 0); else { n.setDate(n.getDate() + 1); n.setHours(6, 0, 0, 0); } return n.getTime(); };
  const themeOverride = () => { const o = store.get('themeOverride', null); return o && o.until > Date.now() && (o.t === 'dark' || o.t === 'light') ? o.t : null; };
  const currentAutoTheme = () => themeOverride() || autoTheme();
  doc.setAttribute('data-theme', currentAutoTheme());
  setInterval(() => { if (!themeOverride() && doc.getAttribute('data-theme') !== autoTheme() && typeof setTheme === 'function') setTheme(autoTheme(), true); }, 60000);
  doc.classList.remove('no-js');

  /* ---------- Icons ---------- */
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
    heart: '<path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20z"/>',
    car: '<path d="M3 16v-3.5l2-5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.4l2 5V16"/><path d="M3 16h18v2.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5V18H6v.5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1-.5-.5z"/><circle cx="7" cy="13.5" r="1"/><circle cx="17" cy="13.5" r="1"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    whatsapp: '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.3 3.2 6.5 6.5 6.5l1-1.6-2-1-1 .9a5 5 0 0 1-2.8-2.8l.9-1-1-2z"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
    facebook: '<path d="M14 21v-8h3l.5-3.5H14V7.6c0-1 .3-1.7 1.8-1.7H18V2.8A26 26 0 0 0 15.3 2.6C12.7 2.6 11 4.2 11 7.1v2.4H8V13h3v8"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9 5 3-5 3z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    compare: '<path d="M8 3v18M16 3v18M3 8h5M16 16h5M3 16h5M16 8h5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/>',
    save: '<path d="M5 3h11l3 3v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
    expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    ar: '<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="m12 7 4 2.3v4.6L12 16l-4-2.1V9.3z"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    filter: '<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
    bolt: '<path d="M13 3 5 13h6l-1 8 8-10h-6z"/>',
    dashboard: '<rect x="3" y="3" width="8" height="10" rx="1.5"/><rect x="13" y="3" width="8" height="6" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="15" width="8" height="6" rx="1.5"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    rotate: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    // wheel-world icons
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3.4 9.2l6.2 2M14.4 12.8l6.2 2M6.7 19.3l3.8-5.2M13.5 9.9l3.8-5.2M17.3 19.3l-3.8-5.2M10.5 9.9 6.7 4.7"/>',
    tyre: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
    spring: '<path d="M7 3h10M7 21h10M8 6l8 2-8 2 8 2-8 2 8 2-8 2"/>',
    shock: '<path d="M12 2v4M9 6h6v6H9zM10 12v6h4v-6M12 18v4M7 21h10"/>',
    brake: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M5 7.5a8.5 8.5 0 0 1 4.5-4"/><path d="M4 12h3M12 4v3"/><circle cx="8.5" cy="15.5" r=".6" fill="currentColor"/><circle cx="15.5" cy="15.5" r=".6" fill="currentColor"/><circle cx="15.5" cy="8.5" r=".6" fill="currentColor"/>',
    spacer: '<rect x="7" y="3" width="10" height="18" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M12 5.5v.5M12 18v.5M9 8.5v.5M15 15v.5M9 15v.5M15 8.5v.5"/>',
    balance: '<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8"/>',
    puncture: '<circle cx="12" cy="12" r="9"/><path d="m8 8 8 8M14 6l4 4"/>',
    service: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-.6-.6-2.6z"/>',
    build: '<path d="M4 20h16M6 20V9l6-5 6 5v11"/><path d="M10 20v-6h4v6"/>',
    package: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z"/>',
    gauge: '<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-6"/>',
    ruler: '<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    quote: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 2.5h6v3H9z"/><path d="m8.8 13.2 2.2 2.2 4.4-4.6"/>',
    garage: '<path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M7 20v-7h10v7M7 15.5h10M7 18h10"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5.5h4V20"/>',
    // wheel face: 5-stud bolt pattern + brake caliper behind the spokes
    fitment: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M14.07 4.27A8 8 0 0 1 19.73 9.93L17.7 10.47A5.9 5.9 0 0 0 13.53 6.3Z"/><circle cx="12" cy="7.4" r=".9" fill="currentColor"/><circle cx="16.37" cy="10.58" r=".9" fill="currentColor"/><circle cx="14.7" cy="15.72" r=".9" fill="currentColor"/><circle cx="9.3" cy="15.72" r=".9" fill="currentColor"/><circle cx="7.63" cy="10.58" r=".9" fill="currentColor"/>',
  };
  function icon(name, cls = '') { return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.info}</svg>`; }

  /* Rim SVG (used by preloader, theme toggle, cursor, spinners) */
  function rimSVG(spokes = 5, cls = '') {
    let s = '';
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * 360;
      s += `<path transform="rotate(${a} 50 50)" d="M46 40 L42.5 12 Q50 9 57.5 12 L54 40 Z" fill="currentColor"/>`;
    }
    return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/>${s}<circle cx="50" cy="50" r="10" fill="currentColor"/><circle cx="50" cy="50" r="4" fill="var(--bg,#fff)"/></svg>`;
  }
  /* realistic directional tyre-track imprint (shoulder blocks, V grooves, sipes, centre rib) */
  function treadSeg(x) {
    return `<path d="M${x} 0h9l-2 5h-9z"/><path d="M${x + 12} 0h9l-2 5h-9z"/>` +                  /* top shoulder blocks */
      `<path d="M${x} 26h9l-2-5h-9z"/><path d="M${x + 12} 26h9l-2-5h-9z"/>` +                       /* bottom shoulder blocks */
      `<path d="M${x + 1} 6.5h4.2l7.3 5.3h-4.2z"/><path d="M${x + 13} 6.5h4.2l7.3 5.3h-4.2z"/>` +   /* upper V arms */
      `<path d="M${x + 1} 19.5h4.2l7.3-5.3h-4.2z"/><path d="M${x + 13} 19.5h4.2l7.3-5.3h-4.2z"/>` + /* lower V arms */
      `<rect x="${x + 2}" y="12.4" width="6.5" height="1.2" rx=".6"/><rect x="${x + 14}" y="12.4" width="6.5" height="1.2" rx=".6"/>`; /* centre rib sipes */
  }
  function treadSVG(n = 40, cls = 'tread-strip') {
    let p = '';
    for (let i = 0; i < n; i++) p += treadSeg(i * 24);
    return `<svg class="${cls}" viewBox="0 0 ${n * 24} 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${p}</svg>`;
  }
  /* tyre track that prints down the page edge as you scroll (desktop) */
  function trackProgress() {
    if (reduce || innerWidth < 1181 || document.querySelector('.track-progress')) return;
    const seg = treadSeg(0).replace(/"/g, "'");
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 24' fill='black'><g transform='translate(26 0) rotate(90)'>${seg}</g></svg>`;
    const el = document.createElement('div'); el.className = 'track-progress'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<i></i>';
    el.style.setProperty('--tread', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
    document.body.appendChild(el);
    const bar = el.firstChild; let raf = 0;
    const upd = () => { raf = 0; const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleY(${h > 0 ? Math.min(1, scrollY / h) : 0})`; };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); upd();
  }

  /* ---------- Formatting ---------- */
  const money = n => 'R ' + Math.round(n).toLocaleString('en-ZA').replace(/,/g, ' ');
  const fmtDate = d => new Date(d).toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  /* ---------- Garage (selected car) ---------- */
  const garage = {
    get() { return store.get('car', null); },
    set(car) {
      store.set('car', car);
      if (car) {
        const saved = store.get('cars', []);
        if (!saved.find(c => c.id === car.id)) { saved.unshift(car); store.set('cars', saved.slice(0, 8)); }
      }
      emit('car', car); renderGarageChip();
    },
    saved() { return store.get('cars', []); },
    remove(id) { store.set('cars', store.get('cars', []).filter(c => c.id !== id)); const cur = garage.get(); if (cur && cur.id === id) garage.set(null); emit('car', garage.get()); },
  };

  /* ---------- Cart / quote / compare / wishlist ---------- */
  function listStore(key) {
    return {
      all: () => store.get(key, []),
      add(item) { const a = store.get(key, []); const ex = a.find(x => x.key === item.key); if (ex) ex.qty = (ex.qty || 1) + (item.qty || 1); else a.push({ qty: 1, ...item }); store.set(key, a); emit(key, a); updateCounts(); return a; },
      set(a) { store.set(key, a); emit(key, a); updateCounts(); },
      remove(k) { const a = store.get(key, []).filter(x => x.key !== k); store.set(key, a); emit(key, a); updateCounts(); },
      qty(k, q) { const a = store.get(key, []); const ex = a.find(x => x.key === k); if (ex) ex.qty = Math.max(1, q); store.set(key, a); emit(key, a); updateCounts(); },
      clear() { store.set(key, []); emit(key, []); updateCounts(); },
      total() { return store.get(key, []).reduce((s, x) => s + (x.price || 0) * (x.qty || 1), 0); },
      count() { return store.get(key, []).reduce((s, x) => s + (x.qty || 1), 0); },
      has: k => !!store.get(key, []).find(x => x.key === k),
    };
  }
  const quote = listStore('quote'), wish = listStore('wish');
  /* No online cart — quotation system only. Legacy `cart` is an alias of the quote list,
     and any items left in an old browser cart are migrated into the quote once. */
  const cart = quote;
  try {
    const oldCart = store.get('cart', null);
    if (Array.isArray(oldCart)) {
      if (oldCart.length) { const q = store.get('quote', []); oldCart.forEach(it => { if (!it || !it.key) return; const ex = q.find(x => x.key === it.key); if (ex) ex.qty = Math.max(ex.qty || 1, it.qty || 1); else q.push({ qty: 1, ...it }); }); store.set('quote', q); }
      localStorage.removeItem('wf_cart');
    }
  } catch (e) { }
  const compare = {
    all: () => store.get('compare', []),
    toggle(item) {
      let a = store.get('compare', []);
      if (a.find(x => x.key === item.key)) a = a.filter(x => x.key !== item.key);
      else { if (a.length >= 4) { toast('Compare holds up to 4 — remove one first'); return a; } if (a[0] && a[0].type !== item.type) { a = []; } a.push(item); }
      store.set('compare', a); emit('compare', a); renderCompareTray(); return a;
    },
    clear() { store.set('compare', []); emit('compare', []); renderCompareTray(); },
    has: k => !!store.get('compare', []).find(x => x.key === k),
  };

  /* ---------- Header ---------- */
  const NAV = {
    /* parts & extras that used to live in the "Showroom" menu; now linked from the Wheels / Tyres panels and the mobile "Parts & deals" section */
    shop: [
      ['packages.html', 'package', 'Wheel & Tyre Packages', 'Pre-matched, fitted & balanced'],
      ['suspension.html', 'spring', 'Suspension', 'Springs, coilovers, shocks'],
      ['brakes.html', 'brake', 'Brakes', 'Big brake kits, pads, discs'],
      ['accessories.html', 'spacer', 'Spacers & Accessories', 'Hub-centric spacers, TPMS, nuts'],
      ['brands.html', 'tag', 'Brands we stock', 'Rotiform, BBS, Work, Vossen…'],
      ['deals.html', 'bolt', 'Deals', 'Limited offers & countdowns'],
      ['promotions.html', 'tag', 'Promotions', 'Was/now demo prices on selected items'],
    ],
    tools: [
      ['wheels.html#finder', 'fitment', 'Find My Fitment', 'Search by vehicle, size, specs or brand'],
      ['visualise.html', 'camera', 'Visualise On My Car', 'Try rims on a photo of your own car'],
      ['brands.html', 'tag', 'Brands We Stock', 'Wheel, tyre & suspension brands with logos'],
      ['build.html', 'wheel', 'Build Your Set', '3D configurator: spin, colour, size'],
      ['fitment-guide.html', 'ruler', 'Fitment Guide', 'PCD, offset and tyre sizes decoded'],
      ['compare.html', 'compare', 'Compare', 'Up to 4 wheels or tyres side by side'],
      ['cars.html', 'car', 'Cars A–Z', 'OEM wheel & tyre specs by model'],
      ['quote.html', 'tag', 'Get a Quote', 'Wheels, tyres & fitting in one quote'],
      ['#ai', 'sparkle', 'Ask Freakz', 'Fitment answers in seconds'],
    ],
  };
  const here = location.pathname.split('/').pop() || 'index.html';
  const MOBILE_NAV = '(max-width: 1180px)';
  const hrefOf = h => h.startsWith('#') ? h : BASE + h;
  const navAttrs = h => `href="${hrefOf(h)}"${h === '#ai' ? ' data-open-ai' : ''}${here === h.split('#')[0] && !h.includes('#') ? ' aria-current="page"' : ''}`;
  const uniq = a => [...new Set(a)];
  const durStr = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`;
  const countBy = (arr, f) => Object.entries(arr.reduce((o, x) => (o[f(x)] = (o[f(x)] || 0) + 1, o), {})).sort((a, b) => b[1] - a[1]);

  /* Live open/closed status from business hours (Johannesburg time) */
  function openStatus() {
    const H = (D.business && D.business.hours) || [];
    const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let day, h;
    try {
      const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Johannesburg', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const g = t => (p.find(x => x.type === t) || {}).value;
      day = DOW.indexOf(g('weekday')); h = +g('hour') + (+g('minute')) / 60;
    } catch (e) { const d = new Date(); day = d.getDay(); h = d.getHours() + d.getMinutes() / 60; }
    const rowFor = d => H.find(r => r.days && r.days.includes(d) && r.open != null);
    const hh = n => String(n).padStart(2, '0') + ':00';
    const today = rowFor(day);
    if (today && h >= today.open && h < today.close) return { open: true, text: `Open now · until ${hh(today.close)}` };
    for (let i = 0; i < 8; i++) {
      const d = (day + i) % 7, r = rowFor(d);
      if (!r || (i === 0 && h >= r.open)) continue;
      return { open: false, text: `Closed · opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : DOW[d]} ${hh(r.open)}` };
    }
    return { open: false, text: 'Closed' };
  }
  function hoursLine() { return ((D.business && D.business.hours) || []).map(r => `${r.d.replace('Monday – Friday', 'Mon–Fri').replace('Saturday', 'Sat').replace('Sunday', 'Sun')} ${r.h.replace(/ – /g, '–')}`).join(' · '); }
  function statusHTML(cls = '') { const s = openStatus(); return `<span class="open-pill ${s.open ? 'is-open' : ''} ${cls}" data-open-status><i aria-hidden="true"></i><span>${s.text}</span></span>`; }
  setInterval(() => { const s = openStatus(); $$('[data-open-status]').forEach(el => { el.classList.toggle('is-open', s.open); el.querySelector('span').textContent = s.text; }); }, 60000);

  function logoHTML(cls = '') {
    return `<a class="brand-logo ${cls}" href="${BASE}index.html" aria-label="Wheel Freakz — home"><img class="logo-on-light" src="${BASE}assets/brand/logo-dark-text.png?v=3" alt="Wheel Freakz" width="1000" height="56"><img class="logo-on-dark" src="${BASE}assets/brand/logo-light-text.png?v=3" alt="Wheel Freakz" width="1000" height="56"></a>`;
  }

  /* ----- Mega menu content (v2: big category column(s) + feature area, aligned to the header container) ----- */
  const mgRow = (h, i, t, s, cls = '') => `<li><a class="mg-row ${cls}" ${navAttrs(h)}><span class="mi">${icon(i)}</span><span><strong>${t}</strong><span>${s}</span></span></a></li>`;
  const mgBig = (h, t, s, extra = '', cls = '') => `<li><a class="mg-big ${cls}" ${navAttrs(h)}><strong>${t}${extra}</strong><span>${s}</span>${icon('arrow', 'mg-go')}</a></li>`;
  const mgHead = t => `<p class="mg-label">${t}</p>`;
  let featPick = null;
  function featuredWheel() {
    const real = (D.wheels || []).filter(w => w.real);
    if (!real.length) return null;
    const car = garage.get();
    const fits = car ? real.filter(w => fitInfo(w).status === 'fits') : [];
    const pool = fits.length ? fits : real;
    if (!featPick || !pool.includes(featPick)) featPick = pool[Math.floor(Math.random() * pool.length)];
    return { w: featPick, forCar: !!fits.length };
  }
  function fitLineHTML(w) {
    const f = fitInfo(w);
    return f.status === 'fits' ? `<span class="mg-fit is-ok">${icon('check')} Fits your ${esc(f.car.short || f.car.label)}</span>`
      : f.status === 'unknown' ? `<button type="button" class="mg-fit" data-open-garage>${icon('garage')} Add your car to check fit</button>`
        : `<a class="mg-fit" href="${BASE}wheels.html#results">${icon('info')} Not for your ${esc(f.car.short || f.car.label)} · see what fits</a>`;
  }
  function vehicleBarHTML(id = 'mg-veh') {
    const car = garage.get();
    return `<form class="mg-bar" data-mi data-veh-form role="search" aria-label="Find wheels and tyres for your car">
      <label class="mg-bar-k" for="${id}">${icon('fitment')} Find by vehicle</label>
      <input class="mg-bar-in" id="${id}" name="car" type="text" placeholder="Type your car, e.g. 2018 Golf 7 GTI" autocomplete="off" enterkeyhint="go">
      <button class="btn btn-primary btn-sm" type="submit">Find fitment ${icon('arrow')}</button>
      ${car ? `<span class="mg-bar-car">Your car: <button type="button" class="text-link" data-open-garage>${esc(car.label)}</button></span>` : ''}
    </form>`;
  }

  const WHEEL_LOGOS = [['rotiform', 'Rotiform', 'svg'], ['bbs', 'BBS', 'svg'], ['vossen', 'Vossen', 'svg'], ['work-wheels', 'Work Wheels', 'svg'], ['avant-garde', 'Avant Garde', 'png']];
  /* Wheels panel: shop links · size & look · wheel brands + "complete the set" · featured wheel · vehicle bar */
  function megaWheels() {
    const all = D.allWheels || [], pk = D.packages || [];
    const dias = uniq(all.flatMap(w => w.sizes.map(s => s.d))).filter(d => d >= 15 && d <= 22).sort((a, b) => a - b);
    const looks = countBy(all, w => w.look).slice(0, 6);
    const live = (D.deals || []).filter(d => !d.ends || d.ends > Date.now()).length;
    const pkFrom = pk.length ? Math.min(...pk.map(p => p.price)) : 0;
    const naAll = D.newArrivals || [], na = naAll.slice(0, 3);
    const wb = (D.brands || []).filter(b => b.type === 'wheel');
    const fw = featuredWheel();
    const feat = fw ? (() => {
      const w = fw.w, sizes = uniq(w.sizes.map(s => s.d)).sort((a, b) => a - b).join('/') + '"';
      return `<aside class="mg-feat" data-mi>
        <a class="mg-feat-card" href="${BASE}wheel.html?id=${w.id}">
          <div class="mg-feat-media">${studio(w.render, `${w.brand} ${w.name} in ${w.colour}`, w.img || '')}<span class="mg-feat-k">${fw.forCar ? 'Picked for your car' : 'Featured · in store'}</span></div>
          <div class="mg-feat-body"><strong>${esc(w.name)}</strong><span class="mg-sub">${esc(w.look)} · ${sizes} · ${esc(w.colour)}</span><span class="mg-price"><small>Set of 4 from</small> ${money(minPrice(w) * 4)}</span></div>
        </a>
        ${fitLineHTML(w)}
        ${na.length ? `<a class="mg-new" href="${BASE}index.html#new-in"><span class="mg-new-k">Just landed</span><span class="mg-new-th">${na.map(n => `<img src="${BASE}${n.img}" alt="" loading="lazy" decoding="async">`).join('')}</span>${icon('arrow', 'mg-go')}</a>` : ''}
      </aside>`;
    })() : '';
    return `<div class="mg2">
      <div class="mg2-main">
        <div class="mg2-col" data-mi>
          ${mgHead('Shop wheels')}
          <ul class="mg-bigs">
            ${mgBig('wheels.html', 'All wheels', `${all.length} styles, fitment-checked`)}
            ${mgBig('index.html#new-in', 'New arrivals', naAll.length ? `${naAll.length} sets just landed in Randburg` : 'Just landed in the Randburg showroom')}
            ${mgBig('promotions.html?type=wheel', 'Wheel promotions', 'Was/now demo prices on selected sets', '', 'is-promo')}
            ${mgBig('deals.html', 'Deals', live ? `${live} live offers with countdowns` : 'Limited offers &amp; countdowns', live ? `<em class="mg-pill">${live}</em>` : '')}
            ${mgBig('packages.html', 'Wheel &amp; tyre packages', pk.length ? `${pk.length} packages from ${money(pkFrom)}` : 'Pre-matched, fitted &amp; balanced')}
          </ul>
        </div>
        <div class="mg2-col" data-mi>
          ${mgHead('Wheels by size')}
          <div class="mg-sizes">${dias.map(d => `<a href="${BASE}wheels.html?d=${d}#results" aria-label="${d} inch wheels">${d}"</a>`).join('')}</div>
          ${mgHead('Wheels by look')}
          <ul class="mg-list">${looks.map(([l, n]) => `<li><a href="${BASE}wheels.html?look=${encodeURIComponent(l)}#results">${esc(l)} <em>${n}</em></a></li>`).join('')}</ul>
        </div>
        <div class="mg2-col" data-mi>
          ${mgHead('Wheel brands')}
          <div class="mg-logos">${WHEEL_LOGOS.filter(x => wb.some(b => b.slug === x[0])).map(([s, n, ext]) => `<a href="${BASE}brand.html?b=${s}" aria-label="${n}"><img src="${BASE}assets/img/brands/${s}.${ext}" alt="${n}" loading="lazy" decoding="async"></a>`).join('')}<a class="mg-logo-all" href="${BASE}brands.html" aria-label="All ${wb.length} wheel brands">All brands ${icon('arrow')}</a></div>
          ${mgHead('Complete the set')}
          <ul class="mg-list">
            <li><a href="${BASE}accessories.html">Spacers &amp; accessories ${icon('arrow', 'mg-li-go')}</a></li>
            <li><a href="${BASE}suspension.html">Suspension ${icon('arrow', 'mg-li-go')}</a></li>
            <li><a href="${BASE}brakes.html">Brakes ${icon('arrow', 'mg-li-go')}</a></li>
          </ul>
        </div>
      </div>
      ${feat}
    </div>${vehicleBarHTML('mg-veh-w')}`;
  }

  /* Tyres panel: shop links · by brand (counts) · by type (counts) · featured tyre / your size · tyre-size bar */
  const TYRE_TYPES = [['performance', 'Performance', 'Grip for sports cars &amp; hot hatches'], ['touring', 'Touring', 'Quiet, comfortable, long-lasting'], ['all-terrain', 'All-terrain', 'Bakkies &amp; SUVs, on and off road'], ['run-flat', 'Run-flat', 'Keep driving after a puncture'], ['mud-terrain', 'Mud-terrain', 'Serious off-road traction'], ['track', 'Track', 'Road-legal track-day rubber'], ['all-season', 'All-season', 'One tyre for every weather']];
  const POP_SIZES = ['195/65 R15', '205/55 R16', '225/45 R17', '225/40 R18', '245/35 R19', '255/35 R20'];
  function megaTyres() {
    const tyres = D.tyres || [], F = window.WFFit, pk = D.packages || [];
    const tb = countBy(tyres, t => t.brand);
    const nType = k => k === 'run-flat' ? tyres.filter(t => t.type === 'run-flat' || t.rft).length : tyres.filter(t => t.type === k).length;
    const types = TYRE_TYPES.map(([k, l, s]) => [k, l, s, nType(k)]).filter(x => x[3]).slice(0, 6);
    const typeHref = k => k === 'run-flat' ? 'tyres.html?rft=1#results' : `tyres.html?type=${k}#results`;
    const car = garage.get(), carSize = car && car.front && car.front.tyre;
    const ft = tyres.find(t => t.id === 'michelin-ps4s') || tyres[0];
    let feat = '';
    if (ft) {
      const size = carSize && F && F.tyreAvail && F.tyreAvail(ft, carSize) ? carSize : '225/40 R18';
      const price = F && F.tyrePrice ? F.tyrePrice(ft, size) : ft.base;
      feat = `<aside class="mg-feat" data-mi>
        <a class="mg-feat-card" href="${BASE}tyre.html?id=${ft.id}&amp;size=${encodeURIComponent(size)}">
          <div class="mg-feat-media mg-feat-tyre">${studio(`assets/img/renders/tyre-${ft.id}.png`, `${ft.brand} ${ft.name} tyre`, 'assets/img/renders/tyre-generic.png', 'is-tyre')}<span class="mg-feat-k">Most quoted</span></div>
          <div class="mg-feat-body"><strong>${esc(ft.brand)} ${esc(ft.name)}</strong><span class="mg-sub">${esc(ft.type.replace('-', ' '))} · ${size}</span><span class="mg-price"><small>Per tyre, fitted · from</small> ${money(price)}</span></div>
        </a>
        ${carSize ? `<a class="mg-fit is-ok" href="${BASE}tyres.html?size=${encodeURIComponent(carSize)}#results">${icon('check')} Your ${esc(car.short || car.label)}: ${esc(carSize)} · see tyres</a>` : `<button type="button" class="mg-fit" data-open-garage>${icon('garage')} Add your car to see your size</button>`}
      </aside>`;
    }
    return `<div class="mg2">
      <div class="mg2-main">
        <div class="mg2-col" data-mi>
          ${mgHead('Shop tyres')}
          <ul class="mg-bigs">
            ${mgBig('tyres.html', 'All tyres', `${tyres.length} ranges, fitted &amp; balanced`)}
            ${mgBig('tyres.html#ty-search', 'Find by tyre size', 'Read it off your sidewall, e.g. 225/40 R18')}
            ${mgBig('promotions.html?type=tyre', 'Tyre promotions', 'Was/now demo prices on selected tyres', '', 'is-promo')}
            ${mgBig('packages.html', 'Wheel &amp; tyre packages', pk.length ? `${pk.length} pre-matched packages` : 'Pre-matched, fitted &amp; balanced')}
          </ul>
          <p class="mg-also">Also fitted here: <a href="${BASE}suspension.html">Suspension</a><a href="${BASE}brakes.html">Brakes</a><a href="${BASE}deals.html">Deals</a></p>
        </div>
        <div class="mg2-col" data-mi>
          ${mgHead('Tyres by brand')}
          <ul class="mg-list mg-list-2">${tb.map(([b, n]) => `<li><a href="${BASE}tyres.html?brand=${encodeURIComponent(b)}#results">${esc(b)} <em>${n}</em></a></li>`).join('')}</ul>
        </div>
        <div class="mg2-col" data-mi>
          ${mgHead('Tyres by type')}
          <ul class="mg-types">${types.map(([k, l, s, n]) => `<li><a href="${BASE}${typeHref(k)}"><strong>${l} <em>${n}</em></strong><span>${s}</span></a></li>`).join('')}</ul>
        </div>
      </div>
      ${feat}
    </div>
    <form class="mg-bar" data-mi data-size-form role="search" aria-label="Find tyres by size">
      <label class="mg-bar-k" for="mg-size">${icon('tyre')} Find by tyre size</label>
      <input class="mg-bar-in mg-size-in" id="mg-size" name="size" type="text" placeholder="e.g. 225/40 R18" autocomplete="off" enterkeyhint="go" inputmode="text">
      <button class="btn btn-primary btn-sm" type="submit">Show tyres ${icon('arrow')}</button>
      <span class="mg-pop"><span>Popular:</span>${POP_SIZES.map(s => `<a href="${BASE}tyres.html?size=${encodeURIComponent(s)}#results">${s}</a>`).join('')}</span>
    </form>`;
  }

  function megaTools() {
    const V = window.WF_VEHICLES || [];
    const gens = V.reduce((s, m) => s + m.models.reduce((a, md) => a + md.gens.length, 0), 0);
    const cmp = compare.all().length;
    const desc = { 'cars.html': V.length ? `${V.length} makes · ${gens.toLocaleString('en-ZA').replace(/,/g, ' ')} generations` : '', 'compare.html': cmp ? `${cmp} in your compare tray` : '' };
    const T = NAV.tools, hero = T.slice(0, 3), rest = T.slice(3);
    const car = garage.get();
    const feat = `<aside class="mg-feat mg-garage" data-mi>
      <div class="mg-photo"><img src="${BASE}assets/img/builds/f80-blue-sm.jpg" alt="" loading="lazy" decoding="async"><span class="mg-feat-k">Your Garage</span></div>
      <div class="mg-feat-body">
        ${car ? `<strong>${esc(car.label)}</strong>
          <dl class="mg-spec"><div><dt>PCD</dt><dd>${esc(car.pcd)}</dd></div><div><dt>Centre bore</dt><dd>${esc(car.cb)} mm</dd></div><div><dt>OEM tyre</dt><dd>${esc(car.front.tyre)}</dd></div><div><dt>Offset</dt><dd>ET${car.et[0]}–${car.et[1]}</dd></div></dl>
          <div class="mg-gacts"><a class="btn btn-primary btn-sm" href="${BASE}wheels.html#results">Wheels that fit</a><button type="button" class="btn btn-ghost btn-sm" data-open-garage>Change car</button></div>`
        : `<strong>Add your car once</strong><span class="mg-sub">Then every wheel and tyre shows if it fits: PCD, centre bore and offset checked.</span>
          <div class="mg-gacts"><button type="button" class="btn btn-primary btn-sm" data-open-garage>${icon('garage')} Add your car</button></div>`}
      </div>
    </aside>`;
    return `<div class="mg2">
      <div class="mg2-main mg2-stack">
        <div class="mg2-col" data-mi>
          ${mgHead('Fitment tools')}
          <ul class="mg-cards">${hero.map(([h, i, t, s]) => `<li><a class="mg-card" ${navAttrs(h)}><span class="mi">${icon(i)}</span><strong>${t}</strong><span>${desc[h] || s}</span>${icon('arrow', 'mg-go')}</a></li>`).join('')}</ul>
        </div>
        <div class="mg2-col" data-mi>
          ${mgHead('Plan &amp; compare')}
          <ul class="mg-rows mg-rows-grid">${rest.map(([h, i, t, s]) => mgRow(h, i, t, desc[h] || s)).join('')}</ul>
        </div>
      </div>
      ${feat}
    </div>`;
  }

  function megaBuilds() {
    const all = D.builds || [], bs = all.filter(b => b.img).slice(0, 5);
    const looks = countBy(all, b => b.look || 'Other').filter(([l]) => l && l !== 'Other').slice(0, 5);
    const makes = countBy(all, b => b.make || '').filter(([m]) => m).slice(0, 4).map(([m, n]) => `${esc(m)} ${n}`).join(' · ');
    return `<div class="mg2 mg2-builds">
      <div class="mg2-col" data-mi>
        ${mgHead('Portfolio')}
        <ul class="mg-bigs">
          ${mgBig('portfolio.html', 'All builds', `${all.length} real cars fitted in our bays`)}
          ${looks.map(([l, n]) => mgBig(`wheels.html?look=${encodeURIComponent(l)}#results`, `Get the ${esc(l.toLowerCase())} look`, `${n} build${n === 1 ? '' : 's'} in our portfolio · shop ${esc(l.toLowerCase())} wheels`)).join('')}
        </ul>
        ${makes ? `<p class="mg-also">In our portfolio: ${makes}</p>` : ''}
      </div>
      <ul class="mg-mosaic">${bs.map((b, i) => `<li data-mi class="${i === 0 ? 'is-lead' : ''}"><a href="${BASE}portfolio.html?b=${b.id}"><img src="${BASE}assets/img/builds/${b.img}${i === 0 ? '' : '-sm'}.jpg" alt="${esc(b.car)} on ${esc(b.wheel)}" loading="lazy" decoding="async"><span><strong>${esc(b.car)}</strong><em>${esc(b.wheel)}${b.size ? ' · ' + esc(b.size) : ''}</em></span></a></li>`).join('')}</ul>
    </div>`;
  }

  function megaServices() {
    const b = D.business || {}, sv = D.services || [];
    const half = Math.ceil(sv.length / 2);
    const col = list => `<ul class="mg-bigs mg-svcs">${list.map(s => `<li><a class="mg-big has-ic" href="${BASE}services.html#${s.id}"><span class="mi">${icon(s.icon)}</span><strong>${esc(s.name)}</strong><span>${durStr(s.mins)} · ${s.fromLabel ? esc(s.fromLabel) : 'from ' + money(s.from)}</span>${icon('arrow', 'mg-go')}</a></li>`).join('')}</ul>`;
    return `<div class="mg2">
      <div class="mg2-main mg2-two">
        <div class="mg2-col" data-mi>${mgHead('Fitment &amp; tyres')}${col(sv.slice(0, half))}</div>
        <div class="mg2-col" data-mi>${mgHead('Performance &amp; care')}${col(sv.slice(half))}<a class="mg-more" href="${BASE}services.html">All services, step by step ${icon('arrow')}</a></div>
      </div>
      <aside class="mg-feat mg-book" data-mi>
        <div class="mg-photo"><img src="${BASE}assets/img/store/store-8.jpg" alt="Inside the Wheel Freakz workshop" loading="lazy" decoding="async">${statusHTML('mg-status')}</div>
        <div class="mg-feat-body">
          <strong>Book a fitment</strong>
          <span class="mg-sub">Choose your car, the service and a time slot online.</span>
          <a class="btn btn-primary mg-book-btn" href="${BASE}book.html">${icon('calendar')} Book a fitment</a>
          <div class="mg-visit"><a href="${b.mapsUrl}" target="_blank" rel="noopener">${icon('pin')} ${esc(b.addressShort)}</a><span>${icon('clock')} ${hoursLine()}</span></div>
          <div class="mg-gacts"><a class="btn btn-ghost btn-sm" href="tel:${b.phone1Intl}">${icon('phone')} Call</a><a class="btn btn-ghost btn-sm" href="${b.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div>
        </div>
      </aside>
    </div>`;
  }
  const MEGAS = { wheels: megaWheels, tyres: megaTyres, tools: megaTools, builds: megaBuilds, services: megaServices };
  function fillMega(id) {
    const p = document.getElementById('mega-' + id); if (!p) return;
    const inner = p.querySelector('.mega-in');
    if (p.contains(document.activeElement)) return; // don't yank content from under keyboard focus
    inner.innerHTML = MEGAS[id]();
    $$('[data-mi]', inner).forEach((el, i) => el.style.setProperty('--i', i));
  }

  /* ----- Mobile side menu content ----- */
  const mRow = (h, i, t, s) => `<a class="m-row" ${navAttrs(h)}><span class="mi">${icon(i)}</span><span><strong>${t}</strong>${s ? `<span>${s}</span>` : ''}</span>${icon('arrow', 'm-go')}</a>`;
  const mSec = (id, label, count, body) => `<div class="m-sec" data-mstag><button class="m-sec-btn" type="button" aria-expanded="false" aria-controls="m-sec-${id}"><span>${label}</span>${count ? `<em>${count}</em>` : ''}${icon('plus')}</button><div class="m-sec-body" id="m-sec-${id}" inert><div class="m-sec-in">${body}</div></div></div>`;
  /* big top-level section (Wheels / Tyres): icon tile + title + count, same accordion behaviour as mSec */
  const mSecX = (id, ic, label, sub, body) => `<div class="m-sec m-sec-x" data-mstag><button class="m-sec-btn" type="button" aria-expanded="false" aria-controls="m-sec-${id}"><span class="mi">${icon(ic)}</span><span class="m-sec-t"><span>${label}</span><small>${sub}</small></span>${icon('plus')}</button><div class="m-sec-body" id="m-sec-${id}" inert><div class="m-sec-in">${body}</div></div></div>`;
  function mobileMenuHTML() {
    const b = D.business || {}, all = D.allWheels || [];
    const dias = uniq(all.flatMap(w => w.sizes.map(s => s.d))).filter(d => d >= 15 && d <= 22).sort((a, b) => a - b);
    const bs = (D.builds || []).filter(x => x.img).slice(0, 4);
    return `
    <div class="m-menu" id="m-menu" aria-hidden="true" inert>
      <div class="m-panel" role="dialog" aria-modal="true" aria-label="Menu" data-search-root>
        <div class="m-head" data-mstag>
          <span class="m-title">Menu</span>
          <button class="m-theme" type="button" data-theme-toggle aria-label="Switch theme">${THEME_SVG}<span class="m-theme-l" aria-hidden="true"></span></button>
          <button class="hdr-btn m-close" type="button" data-close-menu aria-label="Close menu">${icon('x')}</button>
        </div>
        <div class="m-search" data-mstag>
          <div class="m-s-field">${icon('search')}<input id="m-search-input" type="search" data-search-input placeholder="Search wheels, tyres, sizes, cars" aria-label="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="m-s-clear" type="button" aria-label="Clear search" hidden>${icon('x')}</button></div>
          <button class="m-s-cancel" type="button">Cancel</button>
        </div>
        <div class="m-scroll" data-lenis-prevent>
          <div class="m-results s-results" data-search-box aria-live="polite"></div>
          <div class="m-body">
            ${mSecX('wheels', 'wheel', 'Wheels', `${all.length} styles`, `${mRow('wheels.html', 'wheel', 'All wheels', 'Fitment-checked for your car')}<p class="m-label">Wheels by size</p><div class="m-sizes">${dias.map(d => `<a href="${BASE}wheels.html?d=${d}#results" aria-label="${d} inch wheels">${d}"</a>`).join('')}</div><p class="m-label">By look</p><div class="m-chips">${countBy(all, w => w.look).slice(0, 6).map(([l]) => `<a href="${BASE}wheels.html?look=${encodeURIComponent(l)}#results">${esc(l)}</a>`).join('')}</div>${mRow('index.html#new-in', 'sparkle', 'New arrivals', 'Just landed in the showroom')}${mRow('brands.html', 'tag', 'Wheel brands', 'Rotiform, BBS, Work, Vossen…')}${mRow('promotions.html?type=wheel', 'tag', 'Wheel promotions', 'Was/now demo prices')}`)}
            ${mSecX('tyres', 'tyre', 'Tyres', `${(D.tyres || []).length} ranges`, `${mRow('tyres.html', 'tyre', 'All tyres', 'Fitted &amp; balanced in our bays')}${mRow('tyres.html#ty-search', 'ruler', 'Find by tyre size', 'Read it off your sidewall')}<p class="m-label">Popular sizes</p><div class="m-sizes m-sizes-3">${POP_SIZES.map(s => `<a href="${BASE}tyres.html?size=${encodeURIComponent(s)}#results">${s}</a>`).join('')}</div><p class="m-label">By type</p><div class="m-chips">${TYRE_TYPES.slice(0, 4).map(([k, l]) => `<a href="${BASE}${k === 'run-flat' ? 'tyres.html?rft=1#results' : `tyres.html?type=${k}#results`}">${l}</a>`).join('')}</div><p class="m-label">By brand</p><div class="m-chips">${countBy(D.tyres || [], t => t.brand).map(([b, n]) => `<a href="${BASE}tyres.html?brand=${encodeURIComponent(b)}#results">${esc(b)} <em>${n}</em></a>`).join('')}</div>${mRow('promotions.html?type=tyre', 'tag', 'Tyre promotions', 'Was/now demo prices')}`)}
            <button class="m-car" type="button" data-open-garage data-mstag><span class="gi">${icon('garage')}</span><span><span class="m-car-t">Add your car</span><span class="m-car-s">See what fits on every wheel & tyre</span></span>${icon('arrow')}</button>
            <div class="m-mine" data-mstag><a href="${BASE}quote.html">${icon('quote')}<span>My quote</span><span class="m-count dot" data-count="quote"></span></a><a href="${BASE}garage.html#wishlist">${icon('heart')}<span>Wishlist</span><span class="m-count dot" data-count="wish"></span></a></div>
            <div class="m-quick" data-mstag>
              <a href="${BASE}wheels.html#finder">${icon('fitment')}<strong>Find my fitment</strong></a>
              <a href="${BASE}visualise.html">${icon('camera')}<strong>Visualise on my car</strong></a>
              <a href="${BASE}promotions.html">${icon('tag')}<strong>Promotions</strong></a>
              <a href="${BASE}deals.html">${icon('bolt')}<strong>Deals</strong></a>
              <a href="${BASE}brands.html" class="m-quick-wide">${icon('tag')}<strong>Brands we stock</strong></a>
            </div>
            ${mSec('shop', 'Parts &amp; deals', NAV.shop.length, NAV.shop.map(([h, i, t, s]) => mRow(h, i, t, s)).join(''))}
            ${mSec('tools', 'Find &amp; Fit', NAV.tools.length, NAV.tools.map(([h, i, t, s]) => mRow(h, i, t, s)).join(''))}
            ${mSec('builds', 'Portfolio', (D.builds || []).length, `<div class="m-shots">${bs.map(x => `<a href="${BASE}portfolio.html?b=${x.id}"><img src="${BASE}assets/img/builds/${x.img}-sm.jpg" alt="" loading="lazy" decoding="async"><span>${esc(x.car)}</span></a>`).join('')}</div>${mRow('portfolio.html', 'grid', 'See all builds', 'Real cars, fitted in our bays')}`)}
            ${mSec('services', 'Services', (D.services || []).length, (D.services || []).map(s => mRow(`services.html#${s.id}`, s.icon, esc(s.name), `${durStr(s.mins)} · ${s.fromLabel ? esc(s.fromLabel) : 'from ' + money(s.from)}`)).join('') + mRow('services.html', 'service', 'All services', 'Step by step, with bay times'))}
            ${mSec('company', 'Company', 0, `<div class="m-links2"><a href="${BASE}about.html">About</a><a href="${BASE}contact.html">Contact & directions</a><a href="${BASE}faq.html">FAQ</a><a href="${BASE}garage.html">My Garage</a><a href="${BASE}quote.html">My quote <span class="m-count dot" data-count="quote"></span></a><a href="${BASE}login.html">Log in</a></div>`)}
            <div class="m-visit" data-mstag><a href="${b.mapsUrl}" target="_blank" rel="noopener">${icon('pin')} ${esc(b.address)}</a><span>${icon('clock')} ${hoursLine()}</span></div>
          </div>
        </div>
        <div class="m-foot">
          <div class="m-foot-status">${statusHTML()}<a href="tel:${b.phone1Intl}">${esc(b.phone1)}</a></div>
          <a class="btn btn-primary" href="${BASE}book.html">${icon('calendar')} Book a fitment</a>
          <div class="m-foot-row"><a class="btn btn-ghost btn-sm" href="tel:${b.phone1Intl}">${icon('phone')} Call</a><a class="btn btn-ghost btn-sm" href="${b.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div>
        </div>
      </div>
    </div>`;
  }

  /* bottom bar uses its own minimal line icons (one stroke weight, 24px grid) */
  const TBI = {
    home: '<path d="M4 10.5 12 4l8 6.5V20h-5v-5.5h-6V20H4z"/>',
    fit: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.3-.4-.4-2.3z"/>',
    ask: '<path d="M4.5 18.5V7a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2H8z"/><path d="M12 8.3v4.4M9.8 10.5h4.4"/>',
    car: '<path d="M4.5 17v-4.4L6.7 7.6a1.8 1.8 0 0 1 1.7-1.1h7.2a1.8 1.8 0 0 1 1.7 1.1l2.2 5V17z"/><path d="M4.5 12.6h15M7.5 17v2M16.5 17v2"/>',
    garage: '<path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M7 20v-7h10v7M7 15.5h10M7 18h10"/>',
    cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  };
  const tbIcon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TBI[k]}</svg>`;
  const THEME_SVG = `<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/></svg><svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
  function thumbBarHTML() {
    const cur = h => here === h ? ' aria-current="page"' : '';
    return `<nav class="thumb-bar" aria-label="Quick actions">
      <a href="${BASE}index.html"${cur('index.html')}>${tbIcon('home')}<span>Home</span></a>
      <a href="${BASE}wheels.html#finder"${cur('wheels.html')}>${tbIcon('fit')}<span>Fitment</span></a>
      <button type="button" class="tb-ai" data-open-ai aria-label="Ask Freakz: fitment answers for your car"><span class="tb-orb" aria-hidden="true">${rimSVG(5)}</span><span>Ask Freakz</span></button>
      <a href="${BASE}garage.html" class="tb-garage"${cur('garage.html')}><span class="tb-ic">${tbIcon('garage')}<i class="tb-dot" aria-hidden="true"></i></span><span class="tb-gl">My Garage</span></a>
      <a href="${BASE}book.html"${cur('book.html')}>${tbIcon('cal')}<span>Book</span></a>
    </nav>`;
  }

  /* hamburger: three lines that fold into an X when the menu is open (aria-expanded) */
  const BURGER_SVG = '<span class="bg-lines" aria-hidden="true"><i></i><i></i><i></i></span>';

  function renderHeader() {
    const el = $('#wf-header'); if (!el) return;
    const trig = (id, label) => `<button class="nav-top" type="button" aria-expanded="false" aria-controls="mega-${id}">${label}${icon('chevron')}</button>`;
    const split = (id, label, h) => `<a class="nav-top nav-split" href="${BASE}${h}"${here === h ? ' aria-current="page"' : ''}>${label}</a><button class="nav-chev" type="button" aria-expanded="false" aria-controls="mega-${id}" aria-label="${label} menu">${icon('chevron')}</button>`;
    const panel = (id, label) => `<div class="mega" id="mega-${id}" role="region" aria-label="${label}"><div class="mega-in"></div></div>`;
    const isCur = h => here === h ? 'aria-current="page"' : '';
    const b = D.business || {};
    /* brand.html is a Wheels or Tyres page depending on the brand's type */
    const brandType = here === 'brand.html' ? ((D.brands || []).find(x => x.slug === new URLSearchParams(location.search).get('b')) || {}).type : '';
    const TOOL_PAGES = ['visualise.html', 'build.html', 'fitment-guide.html', 'compare.html', 'cars.html', 'car.html', 'quote.html'];
    const grpCur = id => ({ wheels: ['wheels.html', 'wheel.html'].includes(here) || brandType === 'wheel', tyres: ['tyres.html', 'tyre.html'].includes(here) || brandType === 'tyre', tools: TOOL_PAGES.includes(here), builds: here === 'portfolio.html', services: here === 'services.html' })[id] ? ' is-current' : '';
    el.outerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header ${el.dataset.solid ? 'is-solid' : ''}" id="site-header">
      <div class="container container-wide bar">
        <div class="hdr-l">${logoHTML()}</div>
        <button type="button" class="hdr-search" data-open-search aria-label="Search wheels, tyres, brands or your car (press /)">${icon('search')}<span>Search wheels, tyres, brands or your car…</span><kbd>/</kbd></button>
        <nav class="main-nav" aria-label="Main">
          <div class="has-menu${grpCur('wheels')}" data-menu="wheels">${split('wheels', 'Wheels', 'wheels.html')}${panel('wheels', 'Wheels')}</div>
          <div class="has-menu${grpCur('tyres')}" data-menu="tyres">${split('tyres', 'Tyres', 'tyres.html')}${panel('tyres', 'Tyres')}</div>
          <div class="has-menu${grpCur('tools')}" data-menu="tools">${trig('tools', 'Find &amp; Fit')}${panel('tools', 'Find &amp; Fit')}</div>
          <div class="has-menu${grpCur('builds')}" data-menu="builds">${split('builds', 'Portfolio', 'portfolio.html')}${panel('builds', 'Portfolio')}</div>
          <div class="has-menu${grpCur('services')}" data-menu="services">${split('services', 'Services', 'services.html')}${panel('services', 'Services')}</div>
          <a class="nav-hot" href="${BASE}promotions.html" ${isCur('promotions.html')}><span>Promotions</span></a>
          <a class="nav-hot" href="${BASE}deals.html" ${isCur('deals.html')}><span>Deals</span></a>
          <a href="${BASE}brands.html" ${isCur('brands.html')}>Brands</a>
          <a href="${BASE}about.html" ${isCur('about.html')}>About</a>
          <a href="${BASE}contact.html" ${isCur('contact.html')}>Contact</a>
        </nav>
        <div class="hdr-actions">
          <div class="hdr-utils">
            <button class="hdr-btn" data-open-search aria-label="Search (press /)" data-tip="Search  /">${icon('search')}</button>
            <button class="garage-chip" data-open-garage aria-label="Your Garage" data-tip="Your Garage"><span class="gi">${icon('garage')}</span><span class="gt">Add your car</span></button>
            <a class="hdr-btn hdr-wish" href="${BASE}garage.html#wishlist" aria-label="Wishlist" data-tip="Wishlist">${icon('heart')}<span class="dot" data-count="wish"></span></a>
            <a class="hdr-btn hdr-quote" href="${BASE}quote.html" aria-label="My quote" data-tip="My quote"${here === 'quote.html' ? ' aria-current="page"' : ''}>${icon('quote')}<span class="dot" data-count="quote"></span></a>
            <button class="theme-wheel" data-theme-toggle aria-label="Switch to dark theme" data-tip="Theme">${THEME_SVG}</button>
          </div>
          <span class="hdr-div" aria-hidden="true"></span>
          <a class="btn btn-primary btn-sm book-cta" href="${BASE}book.html">${icon('calendar')}<span>Book<span class="bk-x"> a fitment</span></span></a>
          <button class="hdr-btn burger" data-open-menu aria-label="Open menu" aria-expanded="false" aria-controls="m-menu">${BURGER_SVG}</button>
        </div>
      </div>
    </header>
    ${mobileMenuHTML()}
    ${thumbBarHTML()}`;
    Object.keys(MEGAS).forEach(fillMega);
    bindHeader();
  }

  /* Desktop mega menus: hover intent, click/keyboard disclosure, outside click / scroll / Esc to close */
  function bindMega(header) {
    const menus = $$('.has-menu', header); if (!menus.length) return;
    let cur = null, tOpen, tClose, openY = 0, openedAt = 0;
    let scrim = $('.mega-scrim'); if (!scrim) { scrim = document.createElement('div'); scrim.className = 'mega-scrim'; scrim.setAttribute('aria-hidden', 'true'); document.body.appendChild(scrim); }
    const trigOf = m => m.querySelector('[aria-controls]');
    const focusables = m => $$('.mega a[href], .mega button, .mega input', m).filter(x => x.getClientRects().length);
    function show(m, focus) {
      clearTimeout(tOpen); clearTimeout(tClose);
      if (cur !== m) {
        if (cur) hide(cur, true);
        fillMega(m.dataset.menu);
        m.classList.add('open'); trigOf(m).setAttribute('aria-expanded', 'true');
        header.classList.add('mega-on'); scrim.classList.add('on');
        cur = m; openY = scrollY; openedAt = performance.now();
      }
      if (focus) requestAnimationFrame(() => { const f = focusables(m); (focus === 'last' ? f[f.length - 1] : f[0])?.focus({ preventScroll: true }); });
    }
    function hide(m, swap) {
      clearTimeout(tOpen); clearTimeout(tClose);
      m.classList.remove('open'); trigOf(m).setAttribute('aria-expanded', 'false');
      if (cur === m) cur = null;
      if (!swap) { header.classList.remove('mega-on'); scrim.classList.remove('on'); }
    }
    menus.forEach(m => {
      const trig = trigOf(m), link = m.querySelector('.nav-split');
      m.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse') return; clearTimeout(tClose); clearTimeout(tOpen); tOpen = setTimeout(() => show(m), cur ? 30 : 130); });
      m.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(tOpen); tClose = setTimeout(() => { if (cur === m) hide(m); }, 280); });
      trig.addEventListener('click', () => { if (cur === m) { if (performance.now() - openedAt > 450) hide(m); } else show(m); });
      trig.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') { e.preventDefault(); show(m, 'first'); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); show(m, 'last'); }
      });
      link && link.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); show(m, 'first'); } });
      m.addEventListener('keydown', e => {
        if (e.key === 'Escape' && cur === m) { e.stopPropagation(); hide(m); trig.focus(); return; }
        if (!e.target.closest('.mega') || e.target.matches('input')) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          const f = focusables(m), i = f.indexOf(document.activeElement);
          f[(i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length]?.focus({ preventScroll: true });
        }
      });
      m.addEventListener('focusout', e => { if (cur === m && e.relatedTarget && !m.contains(e.relatedTarget)) hide(m); });
    });
    document.addEventListener('click', e => { if (cur && !e.target.closest('.has-menu')) hide(cur); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const m = cur, inside = m.contains(document.activeElement); hide(m); if (inside) trigOf(m).focus(); } });
    window.addEventListener('scroll', () => { if (cur && Math.abs(scrollY - openY) > 60) hide(cur); }, { passive: true });
    window.addEventListener('resize', () => { if (cur && window.matchMedia(MOBILE_NAV).matches) hide(cur); });
    on('car', () => { ['wheels', 'tyres', 'tools'].forEach(fillMega); });
    on('compare', () => fillMega('tools'));
  }

  /* Mobile side menu: full-height panel, accordions, built-in search, swipe / back / Esc to close */
  let menuApi = null;
  function bindMobileMenu() {
    const mm = $('#m-menu'); if (!mm) return;
    const panel = $('.m-panel', mm), input = $('#m-search-input'), box = $('.m-results', mm), clr = $('.m-s-clear', mm);
    let lastFocus = null, pushed = false;
    const isOpen = () => mm.classList.contains('open');
    $$('[data-mstag]', mm).forEach((el, i) => el.style.setProperty('--i', i));
    const setVVH = () => { if (window.visualViewport) mm.style.setProperty('--vvh', Math.round(visualViewport.height) + 'px'); };
    if (window.visualViewport) { visualViewport.addEventListener('resize', setVVH); }

    function open({ search, focusSearch } = {}) {
      if (!isOpen()) {
        lastFocus = document.activeElement;
        mm.removeAttribute('inert'); mm.setAttribute('aria-hidden', 'false');
        setVVH(); void mm.offsetWidth; mm.classList.add('open');
        doc.classList.add('wf-lock'); lenis && lenis.stop();
        $$('[data-open-menu]').forEach(b => b.setAttribute('aria-expanded', 'true'));
        try { history.pushState({ wfMenu: 1 }, ''); pushed = true; } catch (e) { }
      }
      if (search != null || focusSearch) {
        input.value = search || ''; enterSearch(); render();
        setTimeout(() => input.focus({ preventScroll: true }), 60);
      } else setTimeout(() => $('.m-close', mm).focus({ preventScroll: true }), 80);
    }
    function close({ fromPop, nav } = {}) {
      if (!isOpen()) return;
      mm.classList.remove('open'); mm.setAttribute('aria-hidden', 'true'); mm.setAttribute('inert', '');
      doc.classList.remove('wf-lock'); lenis && lenis.start();
      $$('[data-open-menu]').forEach(b => b.setAttribute('aria-expanded', 'false'));
      if (pushed && !fromPop && !nav) history.back();
      pushed = false;
      setTimeout(exitSearch, 450);
      if (!nav) { const t = lastFocus && document.contains(lastFocus) && lastFocus !== document.body ? lastFocus : $('[data-open-menu]'); t && t.focus({ preventScroll: true }); }
    }
    menuApi = { open, close, isOpen };

    // search inside the menu
    function render() { clr.hidden = !input.value; renderSearch(box, input.value); }
    function enterSearch() { mm.classList.add('is-searching'); }
    function exitSearch() { mm.classList.remove('is-searching'); input.value = ''; clr.hidden = true; box.innerHTML = ''; }
    input.addEventListener('focus', () => { if (!mm.classList.contains('is-searching')) { enterSearch(); render(); } });
    input.addEventListener('input', render);
    bindSearchKeys(input, box);
    clr.addEventListener('click', () => { input.value = ''; render(); input.focus(); });
    $('.m-s-cancel', mm).addEventListener('click', () => { exitSearch(); input.blur(); });

    // accordions (one open at a time)
    $$('.m-sec-btn', mm).forEach(b => b.addEventListener('click', () => {
      const sec = b.closest('.m-sec'), willOpen = !sec.classList.contains('open');
      $$('.m-sec.open', mm).forEach(s => { if (s !== sec) { s.classList.remove('open'); s.querySelector('.m-sec-btn').setAttribute('aria-expanded', 'false'); s.querySelector('.m-sec-body').setAttribute('inert', ''); } });
      sec.classList.toggle('open', willOpen); b.setAttribute('aria-expanded', willOpen);
      sec.querySelector('.m-sec-body').toggleAttribute('inert', !willOpen);
    }));

    $$('[data-open-menu]').forEach(b => b.addEventListener('click', () => open()));
    mm.addEventListener('click', e => {
      if (e.target === mm || e.target.closest('[data-close-menu]')) { close(); return; }
      const a = e.target.closest('a[href]'); if (!a) return;
      const h = a.getAttribute('href');
      if (a.target === '_blank' || /^(tel|mailto):/.test(h)) return;
      if (a.hasAttribute('data-open-ai') || h.startsWith('#')) { close(); return; }
      const url = new URL(a.href, location.href);
      if (url.pathname === location.pathname && url.hash) { e.preventDefault(); close({ nav: true }); setTimeout(() => { location.hash = url.hash; const t = document.querySelector(url.hash); if (t) lenis ? lenis.scrollTo(t, { offset: -90 }) : t.scrollIntoView(); }, 80); return; }
      close({ nav: true });
    });
    window.addEventListener('popstate', () => { if (isOpen()) { pushed = false; close({ fromPop: true }); } });
    // Esc (runs before the global layer handler; a modal on top closes first)
    window.addEventListener('keydown', e => {
      if (!isOpen() || openStack.length) return;
      if (e.key === 'Escape') { e.preventDefault(); if (mm.classList.contains('is-searching') && input.value) { input.value = ''; render(); } else close(); }
      if (e.key === 'Tab') {
        const f = $$('a[href], button, input', panel).filter(x => x.getClientRects().length && !x.closest('[inert]') && !x.hidden);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }, true);
    // swipe right to close
    let sx = 0, sy = 0, dx = 0, drag = null;
    panel.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; dx = 0; drag = null; }, { passive: true });
    panel.addEventListener('touchmove', e => {
      const t = e.touches[0], x = t.clientX - sx, y = t.clientY - sy;
      if (drag === null && (Math.abs(x) > 10 || Math.abs(y) > 10)) drag = Math.abs(x) > Math.abs(y) * 1.2 && x > 0;
      if (drag) { dx = Math.max(0, x); panel.style.transition = 'none'; panel.style.transform = `translateX(${dx}px)`; }
    }, { passive: true });
    const endDrag = () => { if (drag) { panel.style.transition = ''; panel.style.transform = ''; if (dx > 90) close(); } drag = null; };
    panel.addEventListener('touchend', endDrag); panel.addEventListener('touchcancel', endDrag);
    window.addEventListener('resize', () => { if (isOpen() && !window.matchMedia(MOBILE_NAV).matches) close(); });
  }

  function bindHeader() {
    const header = $('#site-header');
    bindMega(header);
    bindMobileMenu();
    const tb = $('.thumb-bar');
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 20);
      /* header stays sticky (client request) — never hides on scroll */
      if (y < lastY - 4) header.classList.remove('is-hidden');
      if (tb) { if (y > 300 && y > lastY + 6) tb.classList.add('is-tucked'); else if (y < lastY - 6 || y < 300) tb.classList.remove('is-tucked'); }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    renderGarageChip(); updateCounts();
  }

  // saving or switching the car re-draws the page so every list shows only that car's parts
  document.addEventListener('wf:car', () => {
    const page = (location.pathname.split('/').pop() || 'index.html');
    if (/^(book|visualise|garage|quote|admin|login)\.html$/.test(page)) return;
    clearTimeout(window.__wfCarReload); window.__wfCarReload = setTimeout(() => location.reload(), 700);
  });
  function renderGarageChip() {
    const car = garage.get();
    $$('.garage-chip').forEach(c => {
      c.classList.toggle('has-car', !!car);
      c.querySelector('.gt').textContent = car ? car.label : 'Add your car';
      c.setAttribute('aria-label', car ? `Your Garage: ${car.label}. Change car` : 'Add your car to Your Garage');
      c.dataset.tip = car ? car.label : 'Add your car';
    });
    $$('.m-car').forEach(c => {
      c.classList.toggle('has-car', !!car);
      c.querySelector('.m-car-t').textContent = car ? car.label : 'Add your car';
      c.querySelector('.m-car-s').textContent = car ? `${car.pcd} · CB ${car.cb} mm · ${car.front.tyre} · Change` : 'See what fits on every wheel & tyre';
      c.setAttribute('aria-label', car ? `Your Garage: ${car.label}. Change car` : 'Add your car to Your Garage');
    });
    $$('.tb-garage').forEach(a => {
      a.classList.toggle('has-car', !!car);
      a.setAttribute('aria-label', car ? `My Garage: ${car.label} saved` : 'My Garage');
    });
  }
  function updateCounts() {
    $$('[data-count="cart"]').forEach(d => { const n = cart.count(); d.textContent = n || ''; d.dataset.n = n; });
    $$('[data-count="quote"]').forEach(d => { const n = quote.count(); d.textContent = n || ''; d.dataset.n = n; const a = d.closest('.hdr-btn'); if (a) a.setAttribute('aria-label', n ? `My quote (${n} item${n === 1 ? '' : 's'})` : 'My quote'); });
    $$('[data-count="wish"]').forEach(d => { const n = wish.count(); d.textContent = n || ''; d.dataset.n = n; });
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const el = $('#wf-footer'); if (!el) return;
    const b = D.business;
    const A = (h, t, extra = '') => `<li><a href="${BASE}${h}"${extra}>${t}</a></li>`;
    const cols = [
      ['Showroom', [A('wheels.html', 'Mag wheels'), A('tyres.html', 'Tyres'), A('packages.html', 'Wheel &amp; tyre packages'), A('deals.html', 'Deals'), A('promotions.html', 'Promotions'), A('brands.html', 'Brands we stock'), A('accessories.html', 'Accessories')]],
      ['Find &amp; Fit', [A('wheels.html#finder', 'Find my fitment'), A('visualise.html', 'Visualise on my car'), A('build.html', 'Build your set'), A('fitment-guide.html', 'Fitment guide'), A('compare.html', 'Compare'), A('cars.html', 'Shop by car'), `<li><a href="#ai" data-open-ai>Ask Freakz</a></li>`]],
      ['Services', [A('services.html', 'All services'), A('suspension.html', 'Suspension &amp; lowering'), A('brakes.html', 'Brakes'), A('book.html', 'Book a fitment')]],
      ['Company', [A('about.html', 'About us'), A('portfolio.html', 'Portfolio'), A('contact.html', 'Contact'), A('garage.html', 'My Garage')]],
      ['Help', [A('faq.html', 'FAQ'), A('warranty.html', 'Warranty &amp; returns'), A('terms.html', 'Terms'), A('privacy.html', 'Privacy (POPIA)')]],
    ];
    // today in Johannesburg, for the hours table
    let dow = new Date().getDay();
    try { dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Johannesburg', weekday: 'short' }).format(new Date())); } catch (e) {}
    const DN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const hh = n => String(n).padStart(2, '0') + ':00';
    const hoursRows = [1, 2, 3, 4, 5, 6, 0].map(d => {
      const r = (b.hours || []).find(x => x.days && x.days.includes(d));
      const open = r && r.open != null;
      return `<li class="${open ? '' : 'is-off'}${d === dow ? ' is-today' : ''}"><span class="fh-d">${DN[d].slice(0, 3)}<span class="fh-full">${DN[d].slice(3)}</span>${d === dow ? '<em>Today</em>' : ''}</span><span class="fh-t">${open ? `${hh(r.open)} – ${hh(r.close)}` : 'Closed'}</span></li>`;
    }).join('');
    const skipCta = document.body.matches('.page-home, .page-book'); // those pages already end on a booking band
    const stars = '★★★★★';
    el.outerHTML = `
    <footer class="site-footer on-ink${skipCta ? ' no-cta' : ''}">
      ${skipCta ? '' : `
      <section class="f-cta" aria-labelledby="f-cta-h">
        <div class="f-cta-tread" aria-hidden="true">${treadSVG(60, 'f-tread-svg')}</div>
        <div class="container container-wide f-cta-in">
          <div>
            <p class="f-kicker">Book a fitment · ${b.addressShort}</p>
            <h2 class="f-cta-h split" id="f-cta-h">Ready to change <span class="f-cta-em">your stance?</span></h2>
          </div>
          <div class="f-cta-side">
            ${statusHTML('f-status')}
            <div class="f-cta-btns">
              <a class="btn btn-lg f-btn-ink" href="${BASE}book.html" data-magnetic>Book a fitment ${icon('arrow')}</a>
              <a class="btn btn-lg btn-light" href="${b.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a>
              <a class="btn btn-lg f-btn-line" href="tel:${b.phone1Intl}">${icon('phone')} ${b.phone1}</a>
            </div>
          </div>
        </div>
      </section>`}
      <div class="container container-wide f-body">
        <div class="f-main">
          <div class="f-brand">
            ${logoHTML()}
            <p>${b.tagline}. Owner-run fitment centre in Randburg since ${b.since}.</p>
            <a class="f-rating" href="${b.googleUrl}" target="_blank" rel="noopener"><span class="f-rate-n">${b.googleRating.toFixed(1)}</span><span><span class="f-stars" aria-hidden="true">${stars}</span><span class="f-rate-c">${b.googleCount} Google reviews</span></span></a>
            <div class="f-social">
              <a class="f-ig" href="${b.instagram}" target="_blank" rel="noopener">${icon('instagram')}<span><strong>${b.igHandle}</strong><span>${b.igFollowers} followers on Instagram</span></span></a>
              <div class="f-soc-row">
                <a href="${b.facebook}" target="_blank" rel="noopener" aria-label="Wheel Freakz on Facebook">${icon('facebook')}</a>
                <a href="${b.youtube}" target="_blank" rel="noopener" aria-label="Wheel Freakz on YouTube">${icon('youtube')}</a>
                <a href="${b.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp Wheel Freakz">${icon('whatsapp')}</a>
              </div>
            </div>
          </div>
          <nav class="f-links" aria-label="Footer">
            ${cols.map(([t, items]) => `<details class="f-col" open><summary><span>${t}</span>${icon('plus', 'f-col-ic')}</summary><ul>${items.join('')}</ul></details>`).join('')}
          </nav>
        </div>

        <div class="f-visit">
          <div class="f-card f-find">
            <p class="f-label">${icon('pin')} Find us</p>
            <a class="f-addr" href="${b.mapsUrl}" target="_blank" rel="noopener">65 Beyers Naudé Drive<span>Franklin Roosevelt Park, Randburg, 2195</span></a>
            <a class="f-mini" href="${b.mapsUrl}" target="_blank" rel="noopener">Get directions ${icon('arrow')}</a>
          </div>
          <div class="f-card f-call">
            <p class="f-label">${icon('phone')} Call the workshop</p>
            <a class="f-phone" href="tel:${b.phone1Intl}">${b.phone1}</a>
            <a class="f-phone f-phone-2" href="tel:${b.phone2Intl}">${b.phone2}</a>
            <form class="f-wa" data-f-wa>
              <label for="f-wa-q">Quick quote on WhatsApp</label>
              <div class="f-wa-row"><input id="f-wa-q" name="q" maxlength="300" autocomplete="off" placeholder="e.g. 19-inch wheels for a Golf 7 GTI"><button type="submit" aria-label="Open WhatsApp with this message">${icon('whatsapp')}</button></div>
              <p class="f-wa-note">Opens WhatsApp with your message. Nothing is stored here.</p>
            </form>
          </div>
          <div class="f-card f-hours">
            <div class="f-hours-head"><p class="f-label">${icon('clock')} Workshop hours</p>${statusHTML('f-status f-status-sm')}</div>
            <ul class="f-hours-list">${hoursRows}</ul>
          </div>
        </div>
      </div>

      <div class="f-word" data-f-word aria-hidden="true">
        <div class="f-word-in"><span class="fw-out">Wheel Freakz</span><span class="fw-fill">Wheel Freakz</span></div>
        <div class="f-word-meta"><span>Est. ${b.since}</span><span>Randburg · Johannesburg</span><span>Dynamic Wheel Solutions</span></div>
        <div class="f-word-tread">${treadSVG(90, 'f-tread-svg')}</div>
      </div>

      <div class="container container-wide f-bottom">
        <span class="f-copy">© ${new Date().getFullYear()} Wheel Freakz. All rights reserved.<small class="f-credit">Fitment data cross-checked with the <a href="https://ankusiwheels.com/wheel-fitment-dataset/" target="_blank" rel="noopener">ANKUSI Wheel Fitment Dataset</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>).</small></span>
        <div class="f-made">Made with <span class="f-heart" aria-label="love">❤️</span> by <a href="https://pixelcode.co.za" target="_blank" rel="noopener">Pixel Code</a></div>
        <div class="f-legal">
          <nav aria-label="Legal"><a href="${BASE}terms.html">Terms</a><a href="${BASE}privacy.html">Privacy</a><a href="${BASE}warranty.html">Warranty</a><a href="${BASE}admin.html">Staff</a></nav>
          <button type="button" class="f-top" data-f-top aria-label="Back to top">${icon('arrow')}</button>
        </div>
      </div>
    </footer>`;
    footerBind();
  }

  function footerBind() {
    const f = $('.site-footer'); if (!f) return;
    // link columns: always open on desktop, accordions on phones
    const mq = window.matchMedia('(max-width: 720px)');
    const cols = $$('.f-col', f);
    const sync = () => cols.forEach(d => { d.open = !mq.matches; });
    sync(); mq.addEventListener ? mq.addEventListener('change', sync) : mq.addListener(sync);
    cols.forEach(d => d.querySelector('summary').addEventListener('click', e => { if (!mq.matches) e.preventDefault(); }));
    // honest quick-quote: opens WhatsApp with the typed message, stores nothing
    const wa = $('[data-f-wa]', f);
    wa && wa.addEventListener('submit', e => {
      e.preventDefault();
      const q = wa.q.value.trim();
      const msg = 'Hi Wheel Freakz, ' + (q ? 'I would like a quote for: ' + q : 'I would like a quote please.');
      window.open(D.business.whatsapp + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
    // back to top
    $('[data-f-top]', f).addEventListener('click', () => { if (lenis) lenis.scrollTo(0, { duration: 1.6 }); else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
    // giant wordmark: silver fill wipes in with scroll, tread rolls
    const word = $('[data-f-word]', f);
    if (reduce) { word.style.setProperty('--fw', 1); return; }
    document.addEventListener('wf:ready', () => {
      const G = window.gsap;
      if (G && window.ScrollTrigger) {
        G.fromTo(word, { '--fw': 0 }, { '--fw': 1, ease: 'none', scrollTrigger: { trigger: word, start: 'top 95%', end: () => Math.min(window.ScrollTrigger.maxScroll(window), word.getBoundingClientRect().bottom + window.scrollY - innerHeight * 0.8), scrub: 0.6, invalidateOnRefresh: true } });
        G.fromTo($('.f-word-tread svg', word), { xPercent: 0 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: word, start: 'top bottom', end: 'bottom top', scrub: true } });
        const t = $('.f-cta-tread svg', f);
        t && G.fromTo(t, { xPercent: -14 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'top 30%', scrub: true } });
      } else {
        const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { word.classList.add('is-in'); io.disconnect(); } }, { threshold: 0.3 }); io.observe(word);
      }
    }, { once: true });
  }

  /* ---------- Overlay utilities ---------- */
  let overlayEl;
  function ensureOverlay() { if (!overlayEl) { overlayEl = document.createElement('div'); overlayEl.className = 'overlay'; document.body.appendChild(overlayEl); overlayEl.addEventListener('click', closeAll); } return overlayEl; }
  const openStack = [];
  function openLayer(el) { ensureOverlay().classList.add('open'); el.classList.add('open'); el.setAttribute('aria-hidden', 'false'); openStack.push(el); lenis && lenis.stop(); setTimeout(() => (el.querySelector('[autofocus], input, select, button') || el).focus({ preventScroll: true }), 60); }
  function closeLayer(el) { el.classList.remove('open'); el.setAttribute('aria-hidden', 'true'); const i = openStack.indexOf(el); if (i > -1) openStack.splice(i, 1); if (!openStack.length) { overlayEl && overlayEl.classList.remove('open'); lenis && lenis.start(); } }
  function closeAll() { openStack.slice().forEach(closeLayer); }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openStack.length) closeLayer(openStack[openStack.length - 1]); });

  function modal(html, { wide = false, id } = {}) {
    let m = id && document.getElementById(id);
    if (!m) { m = document.createElement('div'); m.className = 'modal' + (wide ? ' modal-wide' : '') + ' sheet-mobile'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); if (id) m.id = id; document.body.appendChild(m); }
    m.innerHTML = `<button class="icon-btn x" aria-label="Close" data-close>${icon('x')}</button>${html}`;
    m.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => closeLayer(m)));
    openLayer(m); return m;
  }

  function toast(msg, opts = {}) {
    let t = $('.toasts'); if (!t) { t = document.createElement('div'); t.className = 'toasts'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    const el = document.createElement('div'); el.className = 'toast';
    el.innerHTML = `${icon(opts.icon || 'check')}<span>${msg}</span>${opts.link ? `<a href="${opts.link}">${opts.linkText || 'View'}</a>` : ''}`;
    t.appendChild(el); setTimeout(() => { el.style.transition = 'opacity .4s, transform .4s'; el.style.opacity = '0'; el.style.transform = 'translateY(10px)'; setTimeout(() => el.remove(), 400); }, opts.ms || 3200);
  }

  /* ---------- Vehicle picker (Make → Model → Year → Variant) ---------- */
  const POPULAR = ['Volkswagen', 'BMW', 'Toyota', 'Audi', 'Mercedes-Benz', 'Ford', 'Nissan', 'Hyundai', 'Suzuki', 'Kia', 'Honda', 'Land Rover'];
  function vehiclePicker(root, { onCar, compact = false, initial } = {}) {
    if (!window.WFFit) return;
    const F = window.WFFit;
    root.innerHTML = `
      <div class="field"><label for="${root.id || 'vp'}-make">Make</label><select class="select" id="${root.id || 'vp'}-make" data-vp="make"><option value="">Select make</option></select></div>
      <div class="field"><label for="${root.id || 'vp'}-model">Model</label><select class="select" id="${root.id || 'vp'}-model" data-vp="model" disabled><option value="">Select model</option></select></div>
      <div class="field"><label for="${root.id || 'vp'}-year">Year</label><select class="select" id="${root.id || 'vp'}-year" data-vp="year" disabled><option value="">Year</option></select></div>
      <div class="field"><label for="${root.id || 'vp'}-var">Variant / Engine</label><select class="select" id="${root.id || 'vp'}-var" data-vp="var" disabled><option value="">Variant / Engine</option></select></div>`;
    const mk = root.querySelector('[data-vp=make]'), md = root.querySelector('[data-vp=model]'), yr = root.querySelector('[data-vp=year]'), vr = root.querySelector('[data-vp=var]');
    const all = F.makes().slice().sort((a, b) => a.localeCompare(b));
    const pop = POPULAR.filter(p => all.includes(p));
    mk.insertAdjacentHTML('beforeend', `<optgroup label="Most popular">${pop.map(m => `<option>${esc(m)}</option>`).join('')}</optgroup><optgroup label="All makes A–Z">${all.map(m => `<option>${esc(m)}</option>`).join('')}</optgroup>`);
    const fill = (sel, items, ph) => { sel.innerHTML = `<option value="">${ph}</option>` + items.map(i => typeof i === 'object' ? `<option value="${esc(i.v)}">${esc(i.t)}</option>` : `<option>${esc(i)}</option>`).join(''); sel.disabled = !items.length; };
    const emitCar = () => {
      if (!mk.value || !md.value || !yr.value) return;
      const gens = F.gensFor(mk.value, md.value, +yr.value);
      const [gc, vi] = (vr.value || `${gens[0] && gens[0].code}|0`).split('|');
      const car = F.makeCar(mk.value, md.value, +yr.value, gc, +vi || 0);
      if (car && onCar) onCar(car);
    };
    mk.addEventListener('change', e => { fill(md, mk.value ? F.models(mk.value).slice().sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : [], 'Select model'); fill(yr, [], 'Year'); fill(vr, [], 'Variant / Engine'); if (mk.value && e.isTrusted) md.focus({ preventScroll: true }); });
    md.addEventListener('change', e => { fill(yr, md.value ? F.years(mk.value, md.value) : [], 'Year'); fill(vr, [], 'Variant / Engine'); if (md.value && e.isTrusted) yr.focus({ preventScroll: true }); });
    yr.addEventListener('change', () => {
      const gens = yr.value ? F.gensFor(mk.value, md.value, +yr.value) : [];
      const opts = []; gens.forEach(g => g.oem.forEach((o, i) => opts.push({ v: `${g.code}|${i}`, t: `${g.code} · ${o.name}` })));
      fill(vr, opts, 'Variant / Engine'); if (opts.length) vr.value = opts[0].v; emitCar();
    });
    vr.addEventListener('change', emitCar);
    const init = initial || garage.get();
    if (init && F.getModel(init.make, init.model)) {
      mk.value = init.make; mk.dispatchEvent(new Event('change'));
      md.value = init.model; md.dispatchEvent(new Event('change'));
      yr.value = String(init.year);
      const gens = F.gensFor(init.make, init.model, init.year); const opts = []; gens.forEach(g => g.oem.forEach((o, i) => opts.push({ v: `${g.code}|${i}`, t: `${g.code} · ${o.name}` })));
      fill(vr, opts, 'Variant / Engine'); vr.value = `${init.gen}|${init.variantIdx || 0}`;
    }
    return { make: mk, model: md, year: yr, variant: vr };
  }

  /* Car spec block (OEM fitment) */
  function carSpecHTML(car, { plus = true } = {}) {
    if (!car) return '';
    const F = window.WFFit;
    const st = car.staggered;
    const tyreLine = st ? `<span class="ss-fr"><i>F</i>${car.front.tyre}</span><span class="ss-fr"><i>R</i>${car.rear.tyre}</span>` : car.front.tyre;
    const wheelLine = st ? `<span class="ss-fr"><i>F</i>${car.front.w}J × ${car.front.d}" ET${car.front.et}</span><span class="ss-fr"><i>R</i>${car.rear.w}J × ${car.rear.d}" ET${car.rear.et}</span>` : `${car.front.w}J × ${car.front.d}" ET${car.front.et}`;
    const ps = plus && F ? F.plusSizes(car.front.tyre) : [];
    const row = (k, v) => `<div class="ss-row"><dt>${k}</dt><dd>${v}</dd></div>`;
    const group = (t, rows) => `<div class="ss-group"><div class="ss-title">${t}</div><dl>${rows.join('')}</dl></div>`;
    return `<div class="spec-sheet"><div class="ss-groups">
      ${group('Factory fitment', [row('Tyres', tyreLine), row('Wheels', wheelLine), row('Setup', st ? 'Staggered' : 'Square')])}
      ${group('Hub &amp; fixings', [row('PCD', car.pcd), row('Centre bore', `${car.cb} mm`), row('Thread', `${car.thread} ${car.fastener}`)])}
      ${group('Upgrade range', [row('Diameter', `${car.dia[0]}–${car.dia[1]}"`), row('Width', `${car.w[0]}–${car.w[1]}J`), row('Offset', `ET${car.et[0]}–${car.et[1]}`)])}
    </div>${ps.length ? `<div class="ss-plus"><span class="ss-plus-k">Plus sizes${st ? ' (front)' : ''}</span>${ps.map(p => `<span class="ss-chip" title="Overall diameter ${p.diff > 0 ? '+' : ''}${p.diff}% vs factory"><b>${p.step}</b>${p.str}<em>${p.diff > 0 ? '+' : ''}${p.diff}%</em></span>`).join('')}<span class="ss-plus-note">Same rolling diameter as factory</span></div>` : ''}</div>${car.chk ? `<p class="ss-chk">${icon('info', '')}Our sources differ on this car’s PCD or centre bore. Our team will confirm the exact fitment before any wheel is fitted.</p>` : ''}${car.notes ? `<p class="small mt-2" style="color:var(--text)">${icon('info', '')}${esc(car.notes)}</p>` : ''}`;
  }

  /* ---------- My Garage: once a car is saved, the site only shows parts that fit it ---------- */
  function wheelFitsCar(w) { const c = garage.get(); return !c || fitInfo(w).status === 'fits'; }
  function tyreFitsCar(t) {
    const c = garage.get(), F = window.WFFit; if (!c || !F) return true;
    const sz = F.carTyreSizes(c); return sz.length > 0 && sz.every(s => F.parseTyre(s.str) && F.tyreAvail(t, s.str));
  }
  const carOnly = (list, kind) => (list || []).filter(kind === 'tyre' ? tyreFitsCar : wheelFitsCar);
  function noFitHTML(kind) {
    const c = garage.get(); if (!c) return '';
    return `<div class="empty nofit"><h3 class="h4">Nothing here fits your ${esc(c.short)}</h3><p class="small">We only show ${kind === 'tyre' ? 'tyres in your car’s size' : 'wheels that fit your car'}. We can source the right ${kind === 'tyre' ? 'tyres' : 'wheels'} for your ${esc(c.short)} to order.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-primary" href="${BASE}quote.html">Get a quote</a><button class="btn btn-ghost" data-open-garage>Change car</button></div></div>`;
  }

  /* ---------- Booking schedule: 10 start times a day inside opening hours ----------
     Last start is one hour before closing; the gap between slots is rounded down to 15 min,
     e.g. Mon–Fri 09:00–17:00 → 09:00, 09:45 … 15:45 · Sat 09:00–15:00 → 09:00, 09:30 … 13:30. */
  const SLOTS_PER_DAY = 10;
  const slotHash = x => { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  function dayHoursOf(date) { const B = (window.WF_DATA || {}).business || {}; const h = (B.hours || []).find(x => x.days.includes(date.getDay())); return h && h.open != null ? h : null; }
  function daySlots(date) {
    const h = dayHoursOf(date); if (!h) return [];
    const ds = isoDay(date), open = h.open * 60, close = h.close * 60, lastStart = close - 60;
    const step = Math.max(15, Math.floor((lastStart - open) / (SLOTS_PER_DAY - 1) / 15) * 15);
    const mine = new Set(store.get('bookings', []).filter(b => b.date === ds && b.time && !/cancel/i.test(b.status || '')).map(b => b.time));
    return Array.from({ length: SLOTS_PER_DAY }, (_, i) => {
      const m = open + i * step, t = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const demo = slotHash(ds + t) % 10 < 3;   // demo workshop load: about 3 in 10 already taken
      return { i, t, start: m, open, close, taken: demo || mine.has(t), yours: mine.has(t) };
    });
  }

  /* ---------- Garage modal ---------- */
  function openGarage(cb) {
    const saved = garage.saved();
    const cur = garage.get();
    const m = modal(`
      <span class="eyebrow">Your Garage</span>
      <h2 class="h3 mb-2">${cur ? 'Change your car' : 'What are you driving?'}</h2>
      <p class="small mb-3">Pick your car once — every wheel and tyre on the site then shows if it fits.</p>
      <div class="field mb-2"><label for="g-free">Type it</label><div class="flex"><input class="input" id="g-free" placeholder="e.g. 2026 BMW M5 or Golf 7 R 2018" autocomplete="off"><button class="btn btn-dark" id="g-go">Find</button></div><div id="g-free-msg" class="small mt-1"></div></div>
      <div class="form-grid" id="g-picker"></div>
      <div id="g-spec" class="mt-3"></div>
      <div class="flex flex-wrap mt-3"><button class="btn btn-primary" id="g-save" disabled>${icon('check')} Save to Garage</button>${cur ? '<button class="btn btn-ghost" id="g-clear">Remove car</button>' : ''}</div>
      ${saved.length ? `<hr class="divider"><div class="label mb-2">Saved cars</div><div class="flex flex-wrap">${saved.map(c => `<button class="chip ${cur && cur.id === c.id ? 'is-active' : ''}" data-saved="${esc(c.id)}">${icon('car')} ${esc(c.label)}</button>`).join('')}</div>` : ''}
    `, { id: 'garage-modal' });
    let pick = null;
    const show = car => { pick = car; m.querySelector('#g-spec').innerHTML = car ? `<div class="flex between mb-2"><strong style="color:var(--text)">${esc(car.label)} <span class="muted">· ${esc(car.gen)} · ${esc(car.variant)}</span></strong></div>${carSpecHTML(car)}` : ''; m.querySelector('#g-save').disabled = !car; };
    vehiclePicker(m.querySelector('#g-picker'), { onCar: show });
    const free = () => {
      const r = window.WFFit && window.WFFit.parse(m.querySelector('#g-free').value);
      const msg = m.querySelector('#g-free-msg');
      if (r && !r.partial) { show(r); vehiclePicker(m.querySelector('#g-picker'), { onCar: show, initial: r }); msg.textContent = ''; }
      else msg.innerHTML = `<span class="text-red-ink">Couldn’t pin that down${r && r.make ? ` — found ${esc(r.make)}, which model?` : ''}. Try “2019 VW Golf 7 GTI”.</span>`;
    };
    m.querySelector('#g-go').addEventListener('click', free);
    m.querySelector('#g-free').addEventListener('keydown', e => { if (e.key === 'Enter') free(); });
    m.querySelector('#g-save').addEventListener('click', () => { garage.set(pick); closeLayer(m); toast(`${pick.label} saved — fit badges updated`, { icon: 'car' }); cb && cb(pick); });
    m.querySelector('#g-clear')?.addEventListener('click', () => { garage.set(null); closeLayer(m); toast('Car removed from Garage'); });
    m.querySelectorAll('[data-saved]').forEach(b => b.addEventListener('click', () => { const c = saved.find(x => x.id === b.dataset.saved); garage.set(c); closeLayer(m); toast(`Switched to ${c.label}`, { icon: 'car' }); cb && cb(c); }));
    if (cur) show(cur);
  }

  /* ---------- Product helpers ---------- */
  function fitInfo(wheel) {
    const car = garage.get(); const F = window.WFFit;
    if (!car || !F) return { status: 'unknown', car: null };
    return { ...F.wheelFits(wheel, car), car };
  }
  function fitBadge(wheel) {
    const f = fitInfo(wheel);
    if (f.status === 'unknown') return '';
    return f.status === 'fits'
      ? `<span class="badge badge-fit">${icon('check')} Fits your ${esc(f.car.short)}</span>`
      : `<span class="badge badge-nofit" title="${esc(f.reason || '')}">${icon('x')} Doesn’t fit</span>`;
  }
  function minPrice(w) { return Math.min(...w.sizes.map(s => s.p)); }
  function studio(imgSrc, alt, fallback, extra = '') {
    return `<div class="studio ${extra}"><div class="ped" aria-hidden="true"><i></i></div><img src="${BASE}${imgSrc}" alt="${esc(alt)}" loading="lazy" decoding="async" ${fallback ? `onerror="this.onerror=null;this.src='${BASE}${fallback}';this.classList.add('is-photo')"` : ''}></div>`;
  }
  function typeStudio(w) {
    return `<div class="studio studio-type" role="img" aria-label="${esc(w.brand)} ${esc(w.name)} — special order, made to your fitment"><div class="ped" aria-hidden="true"><i></i></div><div class="st-brand">${esc(w.brand)}</div><div class="st-model">${esc(w.name)}</div><div class="st-meta">${esc(w.look)} · ${esc(w.build)} · ${[...new Set(w.sizes.map(s => s.d))].join('/')}"</div></div>`;
  }
  /* Promotions (demo): one list for the sale page and the promo glow on every wheel/tyre card. The team sets items + %. */
  const PROMO = { wheel: {'lm-mesh': 15, 'rally-mesh': 12, 'turbine-20-hyper': 18, 'arrow-ff': 10, 'bronze-10': 20, 'split-y': 10}, tyre: {'michelin-ps4s': [10, '225/40 R18'], 'pirelli-pzero-pz4': [12, '245/35 R19'], 'conti-sc7': [10, '225/40 R18'], 'hankook-s1-evo3': [15, '215/45 R17'], 'yokohama-v107': [12, '225/45 R18'], 'bfg-ko2': [10, '265/65 R17']} };
  const promoRing = '<span class="promo-ring" aria-hidden="true"></span>';
  const FINISH_SW = { red: 'linear-gradient(135deg,#e2343a,#7a0c10)', green: 'linear-gradient(135deg,#c8e04a,#6f8a12)', 'matte-black': '#1d1e21', 'gloss-black': 'linear-gradient(135deg,#3a3c40,#050505 60%)', 'machined-black': 'linear-gradient(135deg,#111 0 48%,#c9ccd1 52%)', gold: 'linear-gradient(135deg,#e9cf86,#a8812f)', 'hyper-silver': 'linear-gradient(135deg,#eef0f3,#9ea4ad)', 'brushed-silver': 'linear-gradient(135deg,#dfe2e6,#a9afb7)', gunmetal: 'linear-gradient(135deg,#6b7078,#2c2f34)', 'satin-bronze': 'linear-gradient(135deg,#b48a55,#6b4a26)', white: '#f4f5f6', chrome: 'linear-gradient(135deg,#fff,#8d939b 55%,#f2f3f5)' };
  function wheelCard(w, opts = {}) {
    const key = 'wheel:' + w.id;
    const dias = [...new Set(w.sizes.map(s => s.d))].sort((a, b) => a - b);
    const pcds = [...new Set(w.sizes.flatMap(s => s.pcd))];
    const pcdTxt = pcds.some(p => /custom/i.test(p)) ? 'Drilled to order' : pcds.slice(0, 3).join(' · ') + (pcds.length > 3 ? ` +${pcds.length - 3}` : '');
    const from = minPrice(w);
    const fb = fitBadge(w);
    const label = `${w.brand} ${w.name}`;
    const sw = FINISH_SW[w.finish] || 'var(--line-2)';
    const pp = PROMO.wheel[w.id];
    return `<article class="p-card wc${pp ? ' is-promo' : ''}" data-id="${w.id}" data-tilt="4">${pp ? promoRing : ''}
      <div class="p-media wc-media">${w.real ? studio(w.render, `${label} in ${w.colour}`, w.img || '') : typeStudio(w)}
        <div class="p-tags">${w.isNew ? '<span class="badge badge-new">New in</span>' : ''}${pp ? `<span class="badge badge-promo">Promo -${pp}%</span>` : ''}${w.range === 'order' ? '<span class="badge badge-ink">Special order</span>' : '<span class="badge">In store</span>'}${w.build !== 'Cast' ? `<span class="badge">${esc(w.build)}</span>` : ''}</div>
        <div class="wc-quick" role="group" aria-label="Quick actions for ${esc(label)}">
          <button class="icon-btn ${compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'wheel', id: w.id }))}' aria-label="Compare ${esc(label)}" title="Compare">${icon('compare')}</button>
          <button class="icon-btn ${wish.has(key) ? 'is-on' : ''}" data-wish='${esc(JSON.stringify({ key, type: 'wheel', id: w.id, name: label, price: from * 4, img: w.render }))}' aria-label="Save ${esc(label)} to wishlist" title="Wishlist">${icon('heart')}</button>
          ${w.real ? `<a class="icon-btn" href="${BASE}visualise.html?wheel=${w.id}" aria-label="Visualise ${esc(label)} on my car" title="Visualise on my car">${icon('camera')}</a>` : ''}
        </div>
        ${fb ? `<div class="wc-fit">${fb}</div>` : ''}
      </div>
      <div class="p-body wc-body">
        <div class="wc-top"><span class="p-brand">${esc(w.brand)}</span><span class="wc-look">${esc(w.look)}</span></div>
        <a class="p-name wc-name stretched" href="${BASE}wheel.html?id=${w.id}">${esc(w.name)}</a>
        <span class="wc-finish"><i style="background:${sw}" aria-hidden="true"></i>${esc(w.colour)}</span>
        ${w.desc ? `<p class="wc-desc">${esc(w.desc)}</p>` : ''}
        <ul class="wc-sizes" aria-label="Diameters">${dias.map(d => `<li>${d}"</li>`).join('')}</ul>
        <div class="wc-pcd"><span>PCD</span>${esc(pcdTxt)}</div>
        <div class="p-foot wc-foot">
          <div class="p-price wc-price"><small>Set of 4 from</small>${money(from * 4)}<span class="wc-demo" title="Demo pricing — final quote confirmed by the team">Demo price · confirmed on quote</span></div>
          <span class="p-view" aria-hidden="true">View sizes${icon('arrow')}</span>
        </div>
      </div>
    </article>`;
  }
  function tyreCard(t, sizeStr, opts = {}) {
    const F = window.WFFit;
    const size = sizeStr || (opts.car && opts.car.front.tyre) || `${Math.max(t.widths[0], 225)}/${Math.min(Math.max(t.profiles[0], 40), t.profiles[1])} R${Math.max(t.rims[0], 18)}`;
    const ps = F.parseTyre(size); const lisr = F.typicalLiSr(ps, t);
    const price = F.tyrePrice(t, size); const stock = F.tyreStock(t, size);
    const key = `tyre:${t.id}:${ps.str}`;
    const bars = ['Mileage', 'Dry', 'Wet', 'Low noise', 'Comfort'].map((k, i) => `<div class="rbar"><span>${k}</span><span class="track"><span class="fill" style="width:${t.r[i] * 10}%"></span></span><span class="val">${t.r[i]}</span></div>`).join('');
    const tp = PROMO.tyre[t.id] && PROMO.tyre[t.id][0];
    return `<article class="p-card tc${tp ? ' is-promo' : ''}" data-id="${t.id}">${tp ? promoRing : ''}
      <div class="p-media">${studio(`assets/img/renders/tyre-${t.id}.png`, `${t.brand} ${t.name} tyre`, 'assets/img/renders/tyre-generic.png', 'is-tyre')}
        <div class="p-tags">${tp ? `<span class="badge badge-promo">Promo -${tp}%</span>` : ''}<span class="badge ${stock.k === 'today' ? 'badge-fit' : stock.k === 'low' ? 'badge-warn' : ''}">${stock.t}</span>${t.type === 'run-flat' ? '<span class="badge badge-rft">Run-flat</span>' : t.rft ? '<span class="badge badge-rft">Run-flat available</span>' : ''}${opts.deal ? `<span class="badge badge-red">${esc(opts.deal)}</span>` : ''}</div>
      </div>
      <div class="p-body">
        <span class="p-brand">${esc(t.brand)}</span>
        <a class="p-name red stretched" href="${BASE}tyre.html?id=${t.id}&size=${encodeURIComponent(ps.str)}">${esc(t.name)}</a>
        <span class="p-spec">${ps.str} ${lisr.li}${lisr.sr}${lisr.lt ? ' LT' : ''} · ${esc(t.type.replace('-', ' '))}</span>
        <div class="rbars mt-1">${bars}</div>
        <div class="p-foot">
          <div class="p-price"><small>Per tyre, fitted · from</small>${money(price)}<span class="wc-demo" title="Demo pricing — final quote confirmed by the team">Demo price</span></div>
          <div class="p-actions">
            <button class="icon-btn ${compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, size: ps.str }))}' aria-label="Compare ${esc(t.name)}">${icon('compare')}</button>
            <span class="p-view p-view-ico" aria-hidden="true" title="View details">${icon('arrow')}</span>
          </div>
        </div>
      </div>
    </article>`;
  }

  // delegated product actions
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-compare]');
    if (c) { e.preventDefault(); const it = JSON.parse(c.dataset.compare); compare.toggle(it); c.classList.toggle('is-on', compare.has(it.key)); return; }
    const w = e.target.closest('[data-wish]');
    if (w) { e.preventDefault(); const it = JSON.parse(w.dataset.wish); if (wish.has(it.key)) { wish.remove(it.key); w.classList.remove('is-on'); toast('Removed from wishlist', { icon: 'heart' }); } else { wish.add(it); w.classList.add('is-on'); toast('Saved to wishlist', { icon: 'heart', link: BASE + 'garage.html#wishlist' }); } return; }
    const q = e.target.closest('[data-add-quote], [data-add-cart]');
    if (q) { e.preventDefault(); const it = JSON.parse(q.dataset.addQuote || q.dataset.addCart); quote.add(it); toast(`${esc(it.name || 'Item')} added to your quote`, { icon: 'quote', link: BASE + 'quote.html', linkText: 'View quote' }); q.classList.add('is-added'); setTimeout(() => q.classList.remove('is-added'), 1600); return; }
    if (e.target.closest('[data-open-garage]')) { e.preventDefault(); openGarage(); return; }
    if (e.target.closest('[data-open-search]')) { e.preventDefault(); openSearch(); return; }
    if (e.target.closest('[data-theme-toggle]')) { e.preventDefault(); toggleTheme(e.target.closest('[data-theme-toggle]')); return; }
    if (e.target.closest('[data-open-ai]')) { e.preventDefault(); if (window.WFAI) window.WFAI.open(e.target.closest('[data-open-ai]').dataset.openAi || ''); return; }
  });

  /* Compare tray */
  function renderCompareTray() {
    let t = $('.compare-tray');
    const a = compare.all();
    if (!t) { t = document.createElement('div'); t.className = 'compare-tray'; t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    const imgOf = it => { if (it.type === 'wheel') { const w = D.allWheels.find(x => x.id === it.id); return w ? BASE + w.render : ''; } return BASE + `assets/img/renders/tyre-${it.id}.png`; };
    t.innerHTML = `<span class="wall" style="color:#fff">Compare ${a.length}/4</span><div class="thumbs">${a.map(it => `<img src="${imgOf(it)}" alt="" onerror="this.style.visibility='hidden'">`).join('')}</div><a class="btn btn-primary btn-sm" href="${BASE}compare.html">Compare</a><button class="icon-btn" style="background:#222;border-color:#333;color:#fff" aria-label="Clear compare" data-clear-compare>${icon('x')}</button>`;
    t.classList.toggle('show', a.length > 0);
    t.querySelector('[data-clear-compare]').onclick = () => { compare.clear(); $$('[data-compare].is-on').forEach(b => b.classList.remove('is-on')); };
  }

  /* ---------- Search (desktop overlay + mobile side-menu share one engine) ---------- */
  const PAGES = [
    ['Wheels', 'wheels.html', 'wheel'], ['Tyres', 'tyres.html', 'tyre'], ['Book a fitment', 'book.html', 'calendar'], ['Visualise On My Car', 'visualise.html', 'camera'],
    ['Build Your Set (3D)', 'build.html', 'wheel'], ['Fitment Guide — PCD, offset, tyre sizes', 'fitment-guide.html', 'ruler'], ['Portfolio', 'portfolio.html', 'grid'],
    ['Services', 'services.html', 'service'], ['Suspension — springs & coilovers', 'suspension.html', 'spring'], ['Brakes — big brake kits', 'brakes.html', 'brake'],
    ['Spacers & accessories', 'accessories.html', 'spacer'], ['Wheel & tyre packages', 'packages.html', 'package'], ['Deals', 'deals.html', 'bolt'], ['Promotions — was/now prices', 'promotions.html', 'tag'], ['Brands', 'brands.html', 'tag'],
    ['About — since 2001', 'about.html', 'info'], ['Contact & directions', 'contact.html', 'pin'], ['FAQ', 'faq.html', 'info'], ['My Garage', 'garage.html', 'car'], ['Get a quote', 'quote.html', 'tag'],
    ['Cars A–Z — OEM specs', 'cars.html', 'car'], ['Compare', 'compare.html', 'compare'],
  ];
  const POPULAR_Q = ['255/35 R19', 'Golf 7 R', '2026 BMW M5', 'Mesh', 'Michelin', 'Coilovers', 'Hilux all-terrain', '5x112'];
  const recentSearches = () => store.get('recentSearches', []);
  function saveRecent(q) { q = String(q || '').trim(); if (q.length < 2) return; store.set('recentSearches', [q].concat(recentSearches().filter(x => x.toLowerCase() !== q.toLowerCase())).slice(0, 6)); }

  function item(t, h, i, s, extra = '') { return `<a class="s-item" href="${h}"><span class="si">${icon(i)}</span><span class="s-txt"><strong>${esc(t)}</strong>${s ? `<span>${esc(s)}</span>` : ''}</span>${extra}</a>`; }
  function wheelItem(w) {
    const f = fitInfo(w), sizes = uniq(w.sizes.map(s => s.d)).sort((a, b) => a - b).join('/') + '"';
    const thumb = w.real ? `<span class="s-thumb"><img src="${BASE}${w.render}" alt="" loading="lazy" decoding="async"${w.img ? ` onerror="this.onerror=null;this.src='${BASE}${w.img}'"` : ''}></span>` : `<span class="si">${icon('wheel')}</span>`;
    return `<a class="s-item" href="${BASE}wheel.html?id=${w.id}">${thumb}<span class="s-txt"><strong>${esc(w.brand)} ${esc(w.name)}</strong><span>${esc(w.look)} · ${sizes} · from ${money(minPrice(w) * 4)}/set</span></span>${f.status === 'fits' ? '<em class="s-fit">Fits</em>' : ''}</a>`;
  }
  function tyreItem(t) {
    return `<a class="s-item" href="${BASE}tyre.html?id=${t.id}"><span class="s-thumb is-tyre"><img src="${BASE}assets/img/renders/tyre-${t.id}.png" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${BASE}assets/img/renders/tyre-generic.png'"></span><span class="s-txt"><strong>${esc(t.brand)} ${esc(t.name)}</strong><span>${esc(t.type.replace('-', ' '))} · ${t.rims[0]}–${t.rims[1]}"</span></span></a>`;
  }
  const carItem = (q, title, sub) => `<a class="s-item" href="#" data-car="${esc(q)}"><span class="si">${icon('car')}</span><span class="s-txt"><strong>${esc(title)}</strong><span>${esc(sub)}</span></span></a>`;

  function searchGroups(q) {
    const F = window.WFFit, n = q.trim().toLowerCase(), toks = n.split(/\s+/).filter(Boolean);
    const hit = s => { s = s.toLowerCase(); return toks.every(t => s.includes(t)); };
    const groups = [], fit = [], ty = [];
    const ts = F && F.parseTyre(q);
    const pcd = q.match(/\b([456])\s*[x×]\s*(\d{3}(?:\.\d)?)\b/i);
    const car = F && F.parse(q);
    if (car && !car.partial) fit.push(carItem(q, `${car.label} · ${car.gen}`, `${car.pcd} · CB ${car.cb} · ${car.front.tyre} · set as my car`));
    else if (F && !ts && !pcd) F.searchVehicles(q, 4).forEach(v => fit.push(carItem(`${v.years[1]} ${v.make} ${v.model}`, `${v.make} ${v.model}`, `${v.years[0]}–${v.years[1]} · set as my car`)));
    if (pcd) fit.push(item(`Wheels in ${pcd[1]}x${pcd[2]}`, `${BASE}wheels.html?pcd=${pcd[1]}x${pcd[2]}#results`, 'fitment', 'Filtered by bolt pattern (PCD)'));
    if (ts) fit.push(item(`Decode ${ts.str}`, `${BASE}fitment-guide.html?size=${encodeURIComponent(ts.str)}#decoder`, 'ruler', 'What every number means'));
    if (fit.length) groups.push(['Cars & fitment', fit]);
    const ws = (D.allWheels || []).filter(wheelFitsCar).filter(w => hit(`${w.brand} ${w.name} ${w.look} ${w.colour} ${w.build} ${(w.tags || []).join(' ')} ${w.sizes.map(s => s.d + '"').join(' ')}`)).slice(0, 6);
    if (ws.length && !ts) groups.push(['Wheels', ws.map(wheelItem)]);
    if (ts && F) ty.push(item(`Tyres in ${ts.str}`, `${BASE}tyres.html?size=${encodeURIComponent(ts.str)}`, 'tyre', `${F.tyresForSize(ts.str).length} options · ${Math.round(F.tyreDiameter(ts))} mm tall`));
    (D.tyres || []).filter(tyreFitsCar).filter(t => hit(`${t.brand} ${t.name} ${t.type}`)).slice(0, 5).forEach(t => ty.push(tyreItem(t)));
    if (ty.length) groups.push(['Tyres', ty]);
    const bs = (D.brands || []).filter(b => hit(b.name)).slice(0, 4);
    if (bs.length) groups.push(['Brands', bs.map(b => item(b.name, `${BASE}brand.html?b=${b.slug}`, 'tag', b.type))]);
    const sv = (D.services || []).filter(s => hit(`${s.name} ${s.short}`)).slice(0, 4);
    const pg = PAGES.filter(([t]) => hit(t)).slice(0, 4);
    if (sv.length || pg.length) groups.push(['Pages & services', sv.map(s => item(s.name, `${BASE}services.html#${s.id}`, s.icon, s.short)).concat(pg.map(([t, h, i]) => item(t, BASE + h, i, '')))]);
    return groups;
  }
  function renderSearch(box, q) {
    if (!box) return;
    q = String(q || '');
    if (!q.trim()) {
      const rec = recentSearches(), car = garage.get();
      box.innerHTML = `${car ? `<div class="s-group"><h5>Your car</h5>${item(`Wheels that fit your ${car.short || car.label}`, `${BASE}wheels.html#results`, 'car', `${car.label} · ${car.pcd}`)}${item(`Tyres for your ${car.short || car.label}`, `${BASE}tyres.html`, 'tyre', car.front.tyre)}</div>` : ''}
        ${rec.length ? `<div class="s-group"><div class="s-gh"><h5>Recent</h5><button type="button" class="s-clear-recent">Clear</button></div><div class="s-chips">${rec.map(r => `<button type="button" class="chip" data-s="${esc(r)}">${icon('clock')}${esc(r)}</button>`).join('')}</div></div>` : ''}
        <div class="s-group"><h5>Popular searches</h5><div class="s-chips">${POPULAR_Q.map(s => `<button type="button" class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
        <div class="s-group"><h5>Jump to</h5>${PAGES.slice(0, 6).map(([t, h, i]) => item(t, BASE + h, i, '')).join('')}</div>`;
      return;
    }
    const groups = searchGroups(q);
    box.innerHTML = groups.length ? groups.map(([h, items]) => `<div class="s-group"><h5>${h} <span>${items.length}</span></h5>${items.join('')}</div>`).join('')
      : `<div class="s-group s-none"><h5>No matches</h5><p class="small">Try a tyre size like <b>225/40 R18</b>, a car like <b>Golf 7 GTI</b>, or <button type="button" class="text-link" data-open-ai="${esc(q)}">ask Freakz</button>.</p></div>`;
  }
  function bindSearchKeys(input, box) {
    input.addEventListener('keydown', e => {
      const items = $$('.s-item', box); let i = items.findIndex(x => x.classList.contains('is-hl'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!items.length) return;
        e.preventDefault(); items[i]?.classList.remove('is-hl');
        i = e.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1);
        items[i].classList.add('is-hl'); items[i].scrollIntoView({ block: 'nearest' });
      }
      if (e.key === 'Enter') { e.preventDefault(); saveRecent(input.value); const t = items[Math.max(0, i)]; if (t && input.value.trim()) t.click(); }
    });
  }
  // shared delegated behaviour for both search surfaces
  document.addEventListener('click', e => {
    const root = e.target.closest('[data-search-root]'); if (!root) return;
    const input = $('[data-search-input]', root), box = $('[data-search-box]', root);
    const chip = e.target.closest('[data-s]');
    if (chip) { e.preventDefault(); input.value = chip.dataset.s; input.dispatchEvent(new Event('input')); input.focus(); return; }
    if (e.target.closest('.s-clear-recent')) { e.preventDefault(); store.set('recentSearches', []); renderSearch(box, input.value); return; }
    const it = e.target.closest('.s-item'); if (!it) return;
    saveRecent(input.value);
    if (it.dataset.car != null) {
      e.preventDefault();
      const F = window.WFFit, car = F && F.parse(it.dataset.car);
      if (car && !car.partial) { garage.set(car); toast(`${car.label} added to Garage`, { icon: 'car' }); location.href = BASE + 'wheels.html#results'; }
      else location.href = BASE + 'cars.html?q=' + encodeURIComponent(it.dataset.car);
    }
  });
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-veh-form]'); if (!f) return;
    e.preventDefault();
    const v = (f.elements.car.value || '').trim(), F = window.WFFit;
    if (!v) { location.href = BASE + 'wheels.html#finder'; return; }
    const car = F && F.parse(v);
    if (car && !car.partial) { garage.set(car); toast(`${car.label} saved. Showing what fits`, { icon: 'car' }); location.href = BASE + 'wheels.html#results'; }
    else location.href = BASE + 'cars.html?q=' + encodeURIComponent(v);
  });
  /* Tyres mega menu: "Find by tyre size" bar */
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-size-form]'); if (!f) return;
    e.preventDefault();
    const v = (f.elements.size.value || '').trim(), F = window.WFFit;
    const ps = v && F && F.parseTyre ? F.parseTyre(v) : null;
    location.href = BASE + (ps && ps.str ? `tyres.html?size=${encodeURIComponent(ps.str)}#results` : 'tyres.html#ty-search');
  });

  let searchEl;
  function openSearch(initial = '') {
    if (menuApi && window.matchMedia(MOBILE_NAV).matches) { menuApi.open({ search: initial, focusSearch: true }); return; }
    if (!searchEl) {
      searchEl = document.createElement('div'); searchEl.className = 'search-pop'; searchEl.setAttribute('role', 'dialog'); searchEl.setAttribute('aria-label', 'Search'); searchEl.setAttribute('aria-modal', 'true');
      searchEl.setAttribute('data-search-root', ''); searchEl.setAttribute('data-lenis-prevent', '');
      searchEl.innerHTML = `<div class="container"><div class="s-input">${icon('search')}<input type="search" data-search-input placeholder="Search wheels, sizes, cars, brands…" aria-label="Search" autocomplete="off" spellcheck="false"><kbd class="s-kbd">Esc</kbd><button class="icon-btn" data-s-close aria-label="Close search">${icon('x')}</button></div><div class="s-results" data-search-box aria-live="polite"></div></div>`;
      document.body.appendChild(searchEl);
      const input = searchEl.querySelector('input'), box = searchEl.querySelector('.s-results');
      input.addEventListener('input', () => renderSearch(box, input.value));
      bindSearchKeys(input, box);
      searchEl.querySelector('[data-s-close]').addEventListener('click', () => closeLayer(searchEl));
    }
    openLayer(searchEl);
    const input = searchEl.querySelector('input'); input.value = initial; renderSearch(searchEl.querySelector('.s-results'), initial); setTimeout(() => input.focus(), 50);
  }
  document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); openSearch(); } });

  /* ---------- Theme toggle with tyre-roll wipe ---------- */
  function setTheme(t, auto) { doc.setAttribute('data-theme', t); if (auto) store.set('themeOverride', null); else store.set('themeOverride', { t, until: nextSwitch() }); $$('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')); emit('theme', t); }
  function toggleTheme(btn) {
    const next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    if (btn && btn.currentTarget) btn = btn.currentTarget; // accept an event too
    btn && btn.classList && (btn.classList.remove('spin'), void btn.offsetWidth, btn.classList.add('spin'));
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !instant) {
      // the sweep is centred on the toggle that was clicked (or the viewport centre)
      const r = btn && btn.getBoundingClientRect ? btn.getBoundingClientRect() : null;
      doc.style.setProperty('--vt-x', r && r.width ? r.left + r.width / 2 + 'px' : '50%');
      doc.style.setProperty('--vt-y', r && r.height ? r.top + r.height / 2 + 'px' : '50%');
      doc.classList.add('vt-theme');
      const vt = document.startViewTransition(() => setTheme(next));
      const vtDone = () => doc.classList.remove('vt-theme');
      vt.ready.catch(vtDone); vt.finished.then(vtDone, vtDone); if (vt.updateCallbackDone) vt.updateCallbackDone.catch(() => { });
    } else setTheme(next);
    setTimeout(() => btn && btn.classList.remove('spin'), 950);
  }

  /* ---------- Cookie banner (POPIA) ---------- */
  function cookieBanner() {
    if (store.get('cookies', null)) return;
    const c = document.createElement('div'); c.className = 'cookie'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Cookie preferences');
    c.innerHTML = `<h4>Cookies & your privacy</h4><p>We use essential cookies to remember your car, quote list and theme. With your OK we’d also use analytics cookies to improve the site. See our <a class="text-link" href="${BASE}privacy.html">POPIA privacy notice</a>.</p><div class="flex flex-wrap"><button class="btn btn-dark btn-sm" data-c="all">Accept all</button><button class="btn btn-ghost btn-sm" data-c="essential">Essential only</button></div>`;
    document.body.appendChild(c); setTimeout(() => c.classList.add('show'), 1600);
    c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; store.set('cookies', { level: b.dataset.c, at: Date.now() }); c.classList.remove('show'); setTimeout(() => c.remove(), 700); });
  }

  /* ---------- Preloader & page transitions ---------- */
  /* Torque-sequence loader: 5 lug nuts tightened in star order (1-3-5-2-4) while the
     torque readout climbs to 120 Nm; the last lug only clicks once the page is ready,
     then the wheel spins off and the panel wipes away. */
  function preloader() {
    if (ss.get('loaded')) return;
    const G = window.gsap, still = reduce || !G;
    const NM = 120, R = 52, SEQ = [0, 2, 4, 1, 3];
    const pt = i => { const a = (-90 + i * 72) * Math.PI / 180; return [100 + R * Math.cos(a), 100 + R * Math.sin(a)]; };
    const hex = Array.from({ length: 6 }, (_, k) => { const a = k * Math.PI / 3; return `${(7.6 * Math.cos(a)).toFixed(2)},${(7.6 * Math.sin(a)).toFixed(2)}`; }).join(' ');
    let lugs = '', ticks = '';
    for (let i = 0; i < 5; i++) {
      const [x, y] = pt(i), a = (-90 + i * 72) * Math.PI / 180, n = SEQ.indexOf(i) + 1;
      lugs += `<g class="pl-lug" data-i="${i}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><circle class="pl-sock" r="11.5"/><g class="pl-nut"><polygon points="${hex}"/><circle r="3.4" class="pl-stud"/></g></g><text class="pl-num" data-i="${i}" x="${(100 + 67 * Math.cos(a)).toFixed(2)}" y="${(100 + 67 * Math.sin(a)).toFixed(2)}">${n}</text>`;
    }
    for (let i = 0; i < 60; i++) ticks += `<line transform="rotate(${i * 6} 100 100)" x1="100" y1="${i % 5 ? 21.5 : 20}" x2="100" y2="24"/>`;
    const star = 'M' + [...SEQ, SEQ[0]].map(i => pt(i).map(v => v.toFixed(2)).join(' ')).join(' L');
    const side = 'WHEEL FREAKZ • DYNAMIC WHEEL SOLUTIONS • EST. 2001 • RANDBURG ZA • 255/35 ZR19 • TORQUE 120 NM •';
    const p = document.createElement('div'); p.className = 'preloader' + (still ? ' pl-still' : ''); p.setAttribute('aria-hidden', 'true');
    p.innerHTML = `<div class="pl-stage">
      <div class="pl-wheel">
        <svg class="pl-svg" viewBox="0 0 200 200" aria-hidden="true">
          <defs><radialGradient id="plFace" cx="50%" cy="42%" r="60%"><stop offset="0" stop-color="#26292e"/><stop offset="1" stop-color="#0f1012"/></radialGradient>
          <path id="plSide" d="M100 8 A92 92 0 1 1 100 192 A92 92 0 1 1 100 8"/></defs>
          <circle class="pl-tyre" cx="100" cy="100" r="92"/>
          <g class="pl-sidewall"><text><textPath href="#plSide" textLength="572" lengthAdjust="spacing">${side}</textPath></text></g>
          <circle class="pl-arc-bg" cx="100" cy="100" r="83"/>
          <circle class="pl-arc" cx="100" cy="100" r="83" pathLength="1" transform="rotate(-90 100 100)"/>
          <circle class="pl-face" cx="100" cy="100" r="78"/>
          <g class="pl-ticks">${ticks}</g>
          <circle class="pl-hub" cx="100" cy="100" r="31"/>
          <path class="pl-star-bg" d="${star}"/><path class="pl-star" d="${star}" pathLength="1"/><circle class="pl-cap-bg" cx="100" cy="100" r="23"/>
          ${lugs}
        </svg>
        <div class="pl-cap"><img src="${BASE}assets/brand/logo-light-text.png?v=3" alt=""></div>
      </div>
      <div class="pl-read">
        <div class="pl-col"><span class="pl-k">Torque</span><span class="pl-nm"><b>000</b><i>Nm</i></span></div>
        <div class="pl-col pl-r"><span class="pl-k">Star sequence</span><span class="pl-lugct">Lug <b>0</b>/5</span></div>
      </div>
      <img class="pl-word" src="${BASE}assets/brand/logo-light-text.png?v=3" alt="" width="1000" height="56">
      <p class="pl-tag">Only the best Dynamic Wheel Solutions</p>
    </div>`;
    document.body.appendChild(p);
    const $p = s => p.querySelector(s), $$p = s => [...p.querySelectorAll(s)];
    const arc = $p('.pl-arc'), starP = $p('.pl-star'), nmEl = $p('.pl-nm b'), ctEl = $p('.pl-lugct b');
    const lugEls = $$p('.pl-lug'), numEls = $$p('.pl-num');
    const st = { p: 0 }; let tight = 0, finished = false, prog = null;
    const torque = k => {
      const i = SEQ[k], g = lugEls[i]; g.classList.add('on'); numEls[i].classList.add('on'); ctEl.textContent = k + 1;
      if (still) return;
      const sock = g.querySelector('.pl-sock'), nut = g.querySelector('.pl-nut');
      G.timeline().fromTo(sock, { opacity: 1, scale: 1.5, transformOrigin: '50% 50%' }, { scale: 1, duration: .16, ease: 'power3.out' })
        .fromTo(nut, { rotation: -75, transformOrigin: '50% 50%' }, { rotation: 0, duration: .24, ease: 'back.out(2.4)' }, '<.04')
        .to(sock, { opacity: 0, duration: .25 }, '>-.02');
    };
    const render = () => {
      const v = st.p; arc.style.strokeDashoffset = 1 - v; starP.style.strokeDashoffset = 1 - v;
      nmEl.textContent = String(Math.round(v * NM)).padStart(3, '0');
      while (tight < 5 && v >= (tight + 1) / 5 - 0.001) torque(tight++);
    };
    const remove = () => { ss.set('loaded', '1'); p.remove(); };
    const exit = () => {
      if (still) { p.classList.add('done'); setTimeout(remove, 400); return; }
      G.timeline({ onComplete: remove })
        .to($p('.pl-wheel'), { x: () => window.innerWidth * .75, rotation: 540, duration: .7, ease: 'power3.in' }, 0)
        .to([$p('.pl-read'), $p('.pl-word'), $p('.pl-tag')], { y: 14, opacity: 0, duration: .3, stagger: .04, ease: 'power2.in' }, 0)
        .fromTo(p, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: .55, ease: 'power3.inOut' }, .3);
    };
    const done = () => {
      if (finished) return; finished = true;
      if (still) { st.p = 1; render(); setTimeout(exit, 150); return; }
      if (prog) prog.kill();
      G.to(st, { p: 1, duration: .3, ease: 'power2.inOut', onUpdate: render, onComplete: () => G.delayedCall(.14, exit) });
    };
    if (still) { st.p = .8; render(); }
    else {
      G.from($p('.pl-wheel'), { scale: .86, opacity: 0, rotation: -40, duration: .55, ease: 'power3.out' });
      G.from([$p('.pl-read'), $p('.pl-word'), $p('.pl-tag')], { y: 12, opacity: 0, duration: .45, stagger: .06, delay: .15, ease: 'power2.out' });
      G.to($p('.pl-sidewall'), { rotation: 360, svgOrigin: '100 100', duration: 14, ease: 'none', repeat: -1 });
      prog = G.to(st, { p: .8, duration: 2.6, ease: 'power2.out', onUpdate: render });
    }
    const t0 = performance.now(), minT = still ? 250 : 1100;
    const ready = () => setTimeout(done, Math.max(0, minT - (performance.now() - t0)));
    if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
    setTimeout(done, 4500);
    setTimeout(() => { if (p.isConnected) remove(); }, 7000); // hard safety net
  }
  /* Page transition: cinematic black curtain (red light-sweep edge, tyre-track trailing edge, spinning WF mark).
     Cross-document View Transitions where supported (CSS in main.css drives it); otherwise a JS curtain
     (≈300ms out, ≈360ms in). Reduced motion: the browser's quick cross-fade only. All promises are caught
     so rapid clicks / aborted transitions never throw. */
  const CROSS_DOC_VT = !!window.CSSViewTransitionRule;
  const quiet = vt => { if (!vt) return; ['ready', 'finished', 'updateCallbackDone'].forEach(k => vt[k] && vt[k].catch(() => { })); };
  function wipeEl() {
    let w = document.querySelector('.page-wipe'); if (w) return w;
    let seg = ''; for (let i = 0; i < 70; i++) seg += treadSeg(i * 24);
    w = document.createElement('div'); w.className = 'page-wipe'; w.setAttribute('aria-hidden', 'true');
    /* vertical tyre-track tile (shoulders left/right, tread running top -> bottom) for the two tracks on the curtain */
    const tile = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 24' fill='black'><g transform='translate(26 0) rotate(90)'>${treadSeg(0).replace(/"/g, "'")}</g></svg>`;
    w.innerHTML = `<div class="pw-panel" style="--trk:url(&quot;data:image/svg+xml,${encodeURIComponent(tile)}&quot;)"><i class="pw-track pw-track-l"></i><i class="pw-track pw-track-r"></i><div class="pw-edge"><svg viewBox="0 0 ${70 * 24} 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${seg}</svg></div></div><img class="pw-mark" src="${BASE}assets/brand/mark.png" alt="" width="72" height="72" decoding="sync">`;
    (document.body || doc).appendChild(w);
    return w;
  }
  function enterContent(delay) {
    const h = document.querySelector('main h1'); if (!h) return;
    const els = [h]; let n = h.nextElementSibling;
    while (n && els.length < 4) { els.push(n); n = n.nextElementSibling; }
    if (h.previousElementSibling) els.unshift(h.previousElementSibling);
    doc.style.setProperty('--pt-d', delay + 'ms');
    els.forEach((el, i) => { el.style.setProperty('--pt-i', i); el.classList.add('pt-in'); });
    setTimeout(() => els.forEach(el => el.classList.remove('pt-in')), delay + 1400);
  }
  window.addEventListener('pageswap', e => quiet(e.viewTransition));
  if (CROSS_DOC_VT && !reduce) {
    window.addEventListener('pagereveal', e => {
      const vt = e.viewTransition; if (!vt) return;
      quiet(vt);
      wipeEl(); doc.classList.add('vt-page'); enterContent(380);
      const done = () => doc.classList.remove('vt-page');
      vt.finished.then(done, done);
    });
  }
  function pageTransitions() {
    if (reduce) return;
    const w = wipeEl(), panel = w.querySelector('.pw-panel'), mark = w.querySelector('.pw-mark');
    const EASE = 'cubic-bezier(.77,0,.18,1)';
    let navigating = false;
    const reset = () => { w.getAnimations({ subtree: true }).forEach(a => a.cancel()); w.classList.remove('is-on'); doc.classList.remove('vt-page'); navigating = false; };
    window.addEventListener('pageshow', e => { if (e.persisted) reset(); });
    if (CROSS_DOC_VT) return; // the browser runs the transition from the CSS
    if (ss.get('wipe')) {
      ss.set('wipe', ''); w.classList.add('is-on'); enterContent(120);
      mark.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40vh) scale(.8) rotate(420deg)' }], { duration: 360, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' });
      const a = panel.animate([{ transform: 'none' }, { transform: 'translateY(calc(101% + 30px))' }], { duration: 380, easing: EASE, fill: 'forwards' });
      a.finished.then(reset, () => { });
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('#') || /^(mailto|tel|sms|javascript):/i.test(href) || (a.target && a.target !== '_self') || a.hasAttribute('download') || a.hasAttribute('data-no-transition')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      e.preventDefault();
      if (navigating) { location.href = url.href; return; } // second rapid click: just go
      navigating = true; ss.set('wipe', '1'); w.classList.add('is-on');
      mark.animate([{ opacity: 0, transform: 'scale(.55) rotate(-300deg)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      const go = () => { location.href = url.href; };
      panel.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: 320, easing: EASE, fill: 'forwards' }).finished.then(go, go);
    });
  }

  /* ---------- Cursor with burnout tread trail ---------- */
  function cursor() {
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches || reduce) return;
    const c = document.createElement('div'); c.className = 'cursor'; c.innerHTML = rimSVG(5); document.body.appendChild(c);
    const cv = document.createElement('canvas'); cv.className = 'cursor-trail'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); let W, H; const dpr = Math.min(2, devicePixelRatio || 1);
    const size = () => { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }; size(); addEventListener('resize', size);
    let x = -100, y = -100, px = x, py = y; const pts = [];
    addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; c.style.transform = `translate(${x}px,${y}px)`; const dx = x - px, dy = y - py; const d = Math.hypot(dx, dy); if (d > 9) { pts.push({ x, y, a: Math.atan2(dy, dx), t: performance.now() }); px = x; py = y; } }, { passive: true });
    document.addEventListener('mouseover', e => { c.classList.toggle('is-hover', !!e.target.closest('a, button, [role=button], select, label, .chip, .opt, input[type=range], .swatch')); });
    (function loop() {
      ctx.clearRect(0, 0, W, H); const now = performance.now();
      while (pts.length && now - pts[0].t > 650) pts.shift();
      const red = getComputedStyle(doc).getPropertyValue('--text').trim() || '#000';
      pts.forEach(p => {
        const life = 1 - (now - p.t) / 650; ctx.save(); ctx.translate(p.x * dpr, p.y * dpr); ctx.rotate(p.a);
        ctx.globalAlpha = life * 0.16; ctx.fillStyle = red;
        [-6, 6].forEach(off => { ctx.beginPath(); ctx.moveTo(-3 * dpr, (off - 2) * dpr); ctx.lineTo(2 * dpr, (off - 2) * dpr); ctx.lineTo(4 * dpr, off * dpr); ctx.lineTo(2 * dpr, (off + 2) * dpr); ctx.lineTo(-3 * dpr, (off + 2) * dpr); ctx.lineTo(-1 * dpr, off * dpr); ctx.closePath(); ctx.fill(); });
        ctx.restore();
      });
      requestAnimationFrame(loop);
    })();
  }

  function bindMotion(root) {
    // split headlines into masked words
    $$('.split', root).forEach(el => {
      if (el.dataset.splitDone) return; el.dataset.splitDone = 1;
      const walk = node => {
        [...node.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => { if (!part) return; if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part)); else { const o = document.createElement('span'); o.className = 'wo'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.06em;margin-bottom:-.06em'; const i = document.createElement('span'); i.className = 'wi'; i.style.display = 'inline-block'; i.textContent = part; o.appendChild(i); frag.appendChild(o); } });
            n.replaceWith(frag);
          } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
        });
      };
      walk(el);
      const words = el.querySelectorAll('.wi');
      if (reduce) return;
      words.forEach(w => { w.style.transform = 'translateY(105%)'; w.style.transition = 'transform 1s cubic-bezier(.22,1,.36,1)'; });
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { words.forEach((w, i) => { w.style.transitionDelay = (i * 0.045 + (+el.dataset.delay || 0)) + 's'; w.style.transform = 'none'; }); io.disconnect(); } }, { threshold: 0.2 });
      io.observe(el);
    });
    // reveals
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const el = e.target; el.style.transitionDelay = (el.dataset.delay || 0) + 's'; el.classList.add('is-in'); rio.unobserve(el); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('[data-reveal]', root).forEach(el => { if (!el.classList.contains('is-in')) rio.observe(el); });
    // stagger children
    $$('[data-stagger]', root).forEach(p => [...p.children].forEach((c, i) => { if (!c.hasAttribute('data-reveal')) { c.setAttribute('data-reveal', ''); c.dataset.delay = (i % 8) * 0.07; rio.observe(c); } }));
    // counters
    const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; cio.unobserve(el); const to = +el.dataset.count, plain = el.dataset.plain, suf = el.dataset.suffix || ''; if (reduce) { el.textContent = (plain ? to : to.toLocaleString('en-ZA')) + suf; return; } const t0 = performance.now(), dur = 1600; const from = plain ? Math.max(0, to - 40) : 0; (function f(t) { const k = Math.min(1, (t - t0) / dur), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); el.textContent = (plain ? v : v.toLocaleString('en-ZA').replace(/,/g, ' ')) + suf; if (k < 1) requestAnimationFrame(f); })(t0); }), { threshold: 0.4 });
    $$('[data-count]', root).forEach(el => { if (el.classList.contains('dot')) return; cio.observe(el); });
    // tread dividers that roll in
    $$('[data-tread]', root).forEach(el => {
      if (el.dataset.treadDone) return; el.dataset.treadDone = 1;
      el.classList.add('tread-divider'); el.innerHTML = treadSVG(80);
      const svg = el.querySelector('svg'); svg.style.transformOrigin = 'left center'; svg.style.transform = 'scaleX(0)'; svg.style.transition = 'transform 1.4s cubic-bezier(.22,1,.36,1)';
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { svg.style.transform = 'scaleX(1)'; io.disconnect(); } }, { threshold: 0.3 }); io.observe(el);
    });
  }

  /* ---------- Motion: Lenis + reveals + split + counters + tread + parallax + magnetic ---------- */
  let lenis = null;
  function motion() {
    const hasG = !!window.gsap;
    if (window.Lenis && !reduce) {
      /* let any inner scrollable area (lists, pickers, chat, menus, sliders) scroll natively instead of the page */
      const innerScroller = node => {
        for (let el = node; el && el !== document.body && el !== doc; el = el.parentElement) {
          if (el.hasAttribute && el.hasAttribute('data-lenis-prevent')) return true;
          const cs = getComputedStyle(el), oy = cs.overflowY, ox = cs.overflowX;
          if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) return true;
          if ((ox === 'auto' || ox === 'scroll') && el.scrollWidth > el.clientWidth + 1 && cs.position !== 'fixed') return true;
        }
        return false;
      };
      lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4, prevent: innerScroller });
      if (hasG && window.ScrollTrigger) { lenis.on('scroll', window.ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
      else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
      document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1 && !a.dataset.openAi) { const t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); } } });
      window.WF.lenis = lenis;
    }
    if (hasG && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      // keep pinned/scrubbed sections correct when content above changes height
      let rt, lastH = 0;
      const ro = new ResizeObserver(() => { const h = document.body.scrollHeight; if (Math.abs(h - lastH) < 4) return; lastH = h; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 220); });
      ro.observe(document.body);
      window.addEventListener('load', () => ScrollTrigger.refresh());
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    bindMotion(document);
    // parallax
    if (hasG && window.ScrollTrigger && !reduce) {
      $$('[data-parallax]').forEach(el => { const s = +el.dataset.parallax || 0.15; gsap.fromTo(el, { yPercent: -s * 50 }, { yPercent: s * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    }
    // magnetic
    if (!window.matchMedia('(pointer: coarse)').matches && !reduce) {
      $$('[data-magnetic]').forEach(b => {
        b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`; });
        b.addEventListener('mouseleave', () => { b.style.transform = ''; });
      });
    }
    // accordions
    $$('.acc-item > button').forEach(b => b.addEventListener('click', () => {
      const body = b.nextElementSibling, open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      body.style.height = open ? body.scrollHeight + 'px' : '0px';
      requestAnimationFrame(() => { body.style.height = open ? '0px' : body.scrollHeight + 'px'; });
      if (!open) body.addEventListener('transitionend', function te() { if (b.getAttribute('aria-expanded') === 'true') body.style.height = 'auto'; body.removeEventListener('transitionend', te); });
    }));
    // tabs (generic: [role=tablist] with aria-controls)
    $$('[role=tablist]').forEach(tl => {
      const tabs = $$('[role=tab]', tl);
      tabs.forEach(t => t.addEventListener('click', () => {
        tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = x !== t; });
        tl.dispatchEvent(new CustomEvent('tabchange', { detail: t }));
      }));
      tl.addEventListener('keydown', e => { const i = tabs.indexOf(document.activeElement); if (i < 0) return; if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; n.focus(); n.click(); } });
    });
  }

  /* ---------- Public API ---------- */
  const D = window.WF_DATA || {};
  window.WF = { PROMO, wheelFitsCar, tyreFitsCar, carOnly, noFitHTML, daySlots, SLOTS_PER_DAY, BASE, store, on, emit, icon, rimSVG, treadSVG, money, fmtDate, esc, garage, cart, quote, wish, compare, modal, openLayer, closeLayer, closeAll, toast, vehiclePicker, carSpecHTML, openGarage, fitInfo, fitBadge, wheelCard, tyreCard, studio, typeStudio, minPrice, openSearch, setTheme, toggleTheme, lenis: null, reduce, $, $$, reveal: r => bindMotion(r || document) };

  function boot() {
    renderHeader(); renderFooter(); trackProgress(); preloader(); pageTransitions(); cursor(); motion(); cookieBanner(); renderCompareTray();
    on('car', () => { $$('.p-card[data-id]').length && document.dispatchEvent(new CustomEvent('wf:refit')); });
    document.dispatchEvent(new CustomEvent('wf:ready'));
  }
  if (document.readyState === 'complete') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
