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
  const savedTheme = store.get('theme', 'light');
  doc.setAttribute('data-theme', savedTheme === 'dark' ? 'dark' : 'light');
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
  function treadSVG(n = 40, cls = 'tread-strip') {
    let p = '';
    for (let i = 0; i < n; i++) { const x = i * 24; p += `<path d="M${x} 0h12l8 13-8 13h-12l8-13z"/>`; }
    return `<svg class="${cls}" viewBox="0 0 ${n * 24} 26" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">${p}</svg>`;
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
  const cart = listStore('cart'), quote = listStore('quote'), wish = listStore('wish');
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
    shop: [
      ['wheels.html', 'wheel', 'Wheels', '300+ styles, fitment-checked'],
      ['tyres.html', 'tyre', 'Tyres', 'By vehicle, size or brand'],
      ['packages.html', 'package', 'Wheel & Tyre Packages', 'Pre-matched, fitted & balanced'],
      ['suspension.html', 'spring', 'Suspension', 'Springs, coilovers, shocks'],
      ['brakes.html', 'brake', 'Brakes', 'Big brake kits, pads, discs'],
      ['accessories.html', 'spacer', 'Spacers & Accessories', 'Hub-centric spacers, TPMS, nuts'],
      ['brands.html', 'tag', 'Brands', 'Rotiform, BBS, Work, Vossen…'],
      ['deals.html', 'bolt', 'Deals', 'Limited offers & countdowns'],
    ],
    tools: [
      ['wheels.html#finder', 'search', 'Find My Fitment', 'Vehicle, size, specs, brand'],
      ['visualise.html', 'camera', 'Visualise On My Car', 'Try rims on your own photo'],
      ['build.html', 'wheel', 'Build Your Set', '3D wheel configurator'],
      ['fitment-guide.html', 'ruler', 'Fitment Guide', 'PCD, offset, tyre sizes decoded'],
      ['#ai', 'sparkle', 'Ask Freakz', 'Fitment answers in seconds'],
    ],
  };
  const here = location.pathname.split('/').pop() || 'index.html';

  function logoHTML(cls = '') {
    return `<a class="brand-logo ${cls}" href="${BASE}index.html" aria-label="Wheel Freakz — home"><img class="logo-on-light" src="${BASE}assets/brand/logo-dark-text.png" alt="Wheel Freakz" width="1000" height="56"><img class="logo-on-dark" src="${BASE}assets/brand/logo-light-text.png" alt="Wheel Freakz" width="1000" height="56"></a>`;
  }

  function renderHeader() {
    const el = $('#wf-header'); if (!el) return;
    const mega = (items, feature) => `<div class="mega" role="menu">${feature || ''}${items.map(([h, i, t, s]) => `<a role="menuitem" href="${h.startsWith('#') ? h : BASE + h}" ${h === '#ai' ? 'data-open-ai' : ''}><span class="mi">${icon(i)}</span><span><strong>${t}</strong><span>${s}</span></span></a>`).join('')}</div>`;
    const feat = `<a class="mega-feature" href="${BASE}build-wall.html"><img src="${BASE}assets/img/builds/f80-blue-sm.jpg" alt="" loading="lazy"><div><strong>The Build Wall</strong><span>Real cars, fitted in our bays</span></div></a>`;
    const isCur = h => here === h ? 'aria-current="page"' : '';
    el.outerHTML = `
    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header ${el.dataset.solid ? 'is-solid' : ''}" id="site-header">
      <div class="container container-wide bar">
        ${logoHTML()}
        <nav class="main-nav" aria-label="Main">
          <div class="has-menu"><button aria-expanded="false" aria-haspopup="true">Shop ${icon('chevron')}</button>${mega(NAV.shop.slice(0, 6).concat(NAV.shop.slice(6)), '')}</div>
          <div class="has-menu"><button aria-expanded="false" aria-haspopup="true">Tools ${icon('chevron')}</button>${mega(NAV.tools, feat)}</div>
          <a href="${BASE}build-wall.html" ${isCur('build-wall.html')}>Build Wall</a>
          <a href="${BASE}services.html" ${isCur('services.html')}>Services</a>
          <a href="${BASE}about.html" ${isCur('about.html')}>About</a>
          <a href="${BASE}contact.html" ${isCur('contact.html')}>Contact</a>
        </nav>
        <div class="hdr-actions">
          <button class="hdr-btn" data-open-search aria-label="Search (press /)">${icon('search')}</button>
          <button class="garage-chip" data-open-garage aria-label="Your Garage"><span class="gi">${icon('car')}</span><span class="gt">Add your car</span></button>
          <a class="hdr-btn hide-xs" href="${BASE}garage.html#wishlist" aria-label="Wishlist">${icon('heart')}<span class="dot" data-count="wish"></span></a>
          <a class="hdr-btn" href="${BASE}cart.html" aria-label="Cart">${icon('cart')}<span class="dot" data-count="cart"></span></a>
          <button class="theme-wheel" data-theme-toggle aria-label="Switch to dark theme">${rimSVG(5)}</button>
          <a class="btn btn-primary btn-sm book-cta" href="${BASE}book.html" data-magnetic>Book fitment</a>
          <button class="hdr-btn burger" data-open-menu aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
        </div>
      </div>
    </header>
    <div class="m-menu" id="m-menu" aria-hidden="true">
      <button class="hdr-btn m-close" data-close-menu aria-label="Close menu">${icon('x')}</button>
      <div class="m-group"><a class="big" href="${BASE}wheels.html">Wheels</a><a class="big" href="${BASE}tyres.html">Tyres</a><a class="big" href="${BASE}book.html">Book a fitment</a><a class="big" href="${BASE}visualise.html">Visualise</a></div>
      <div class="m-group"><h4>Shop</h4><div class="m-links">${NAV.shop.map(([h, , t]) => `<a href="${BASE}${h}">${t}</a>`).join('')}</div></div>
      <div class="m-group"><h4>Tools</h4><div class="m-links">${NAV.tools.map(([h, , t]) => `<a href="${h.startsWith('#') ? h : BASE + h}" ${h === '#ai' ? 'data-open-ai' : ''}>${t}</a>`).join('')}</div></div>
      <div class="m-group"><h4>Company</h4><div class="m-links"><a href="${BASE}build-wall.html">Build Wall</a><a href="${BASE}services.html">Services</a><a href="${BASE}about.html">About</a><a href="${BASE}contact.html">Contact</a><a href="${BASE}faq.html">FAQ</a><a href="${BASE}garage.html">My Garage</a><a href="${BASE}login.html">Log in</a><a href="${BASE}quote.html">Get a quote</a></div></div>
      <div class="m-group"><h4>Visit</h4><p class="small" style="color:var(--text)">${D.business.address}<br>Mon–Fri 09:00–17:00 · Sat 09:00–15:00</p><div class="flex flex-wrap"><a class="btn btn-dark btn-sm" href="tel:${D.business.phone1Intl}">${icon('phone')} Call</a><a class="btn btn-ghost btn-sm" href="${D.business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp</a></div></div>
    </div>
    <nav class="thumb-bar" aria-label="Quick actions">
      <a href="${BASE}wheels.html#finder">${icon('search')}<span>Fitment</span></a>
      <a href="${BASE}book.html" class="tb-primary">${icon('calendar')}<span>Book</span></a>
      <button data-open-ai>${icon('sparkle')}<span>Ask Freakz</span></button>
      <a href="${D.business.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}<span>WhatsApp</span></a>
    </nav>`;
    bindHeader();
  }

  function bindHeader() {
    const header = $('#site-header');
    $$('.has-menu').forEach(m => {
      const b = m.querySelector('button');
      let t;
      const open = v => { m.classList.toggle('open', v); b.setAttribute('aria-expanded', v); };
      m.addEventListener('mouseenter', () => { clearTimeout(t); open(true); });
      m.addEventListener('mouseleave', () => { t = setTimeout(() => open(false), 160); });
      b.addEventListener('click', () => open(!m.classList.contains('open')));
      m.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); b.focus(); } });
    });
    document.addEventListener('click', e => { if (!e.target.closest('.has-menu')) $$('.has-menu.open').forEach(m => { m.classList.remove('open'); m.querySelector('button').setAttribute('aria-expanded', 'false'); }); });
    const mm = $('#m-menu');
    $$('[data-open-menu]').forEach(b => b.addEventListener('click', () => { mm.classList.add('open'); mm.setAttribute('aria-hidden', 'false'); b.setAttribute('aria-expanded', 'true'); lenis && lenis.stop(); }));
    $$('[data-close-menu], #m-menu a').forEach(b => b.addEventListener('click', () => { mm.classList.remove('open'); mm.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }));
    let lastY = 0;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 20);
      header.classList.toggle('is-hidden', y > 400 && y > lastY + 4 && !document.querySelector('.has-menu.open'));
      if (y < lastY - 4) header.classList.remove('is-hidden');
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    renderGarageChip(); updateCounts();
  }

  function renderGarageChip() {
    const car = garage.get();
    $$('.garage-chip').forEach(c => {
      c.classList.toggle('has-car', !!car);
      c.querySelector('.gt').textContent = car ? car.label : 'Add your car';
      c.setAttribute('aria-label', car ? `Your Garage: ${car.label}. Change car` : 'Add your car to Your Garage');
    });
  }
  function updateCounts() {
    $$('[data-count="cart"]').forEach(d => { const n = cart.count(); d.textContent = n || ''; d.dataset.n = n; });
    $$('[data-count="wish"]').forEach(d => { const n = wish.count(); d.textContent = n || ''; d.dataset.n = n; });
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const el = $('#wf-footer'); if (!el) return;
    const b = D.business;
    el.outerHTML = `
    <footer class="site-footer on-ink">
      <div class="container container-wide">
        <div class="f-cols">
          <div>
            ${logoHTML()}
            <p class="mt-3" style="max-width:34ch">${b.tagline}. Owner-run, professional fitment centre since ${b.since}.</p>
            <div class="socials">
              <a href="${b.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${b.igHandle}">${icon('instagram')}</a>
              <a href="${b.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon('facebook')}</a>
              <a href="${b.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp')}</a>
            </div>
          </div>
          <div><h4>Shop</h4><ul><li><a href="${BASE}wheels.html">Wheels</a></li><li><a href="${BASE}tyres.html">Tyres</a></li><li><a href="${BASE}packages.html">Packages</a></li><li><a href="${BASE}suspension.html">Suspension</a></li><li><a href="${BASE}brakes.html">Brakes</a></li><li><a href="${BASE}accessories.html">Accessories</a></li></ul></div>
          <div><h4>Tools</h4><ul><li><a href="${BASE}wheels.html#finder">Find My Fitment</a></li><li><a href="${BASE}visualise.html">Visualise On My Car</a></li><li><a href="${BASE}build.html">Build Your Set</a></li><li><a href="${BASE}fitment-guide.html">Fitment Guide</a></li><li><a href="#ai" data-open-ai>Ask Freakz</a></li></ul></div>
          <div><h4>Company</h4><ul><li><a href="${BASE}about.html">About</a></li><li><a href="${BASE}build-wall.html">Build Wall</a></li><li><a href="${BASE}brands.html">Brands</a></li><li><a href="${BASE}services.html">Services</a></li><li><a href="${BASE}deals.html">Deals</a></li><li><a href="${BASE}faq.html">FAQ</a></li></ul></div>
          <div><h4>Visit</h4><ul>
            <li><a href="${b.mapsUrl}" target="_blank" rel="noopener">${b.address}</a></li>
            <li>Mon–Fri 09:00–17:00<br>Sat 09:00–15:00 · Sun closed</li>
            <li><a href="tel:${b.phone1Intl}">${b.phone1}</a> · <a href="tel:${b.phone2Intl}">${b.phone2}</a></li>
          </ul></div>
        </div>
        <div class="f-word" aria-hidden="true">Wheel Freakz<canvas class="roll" data-footer-roll></canvas></div>
        <div class="f-bottom"><span>© ${new Date().getFullYear()} Wheel Freakz. All rights reserved.</span><span><a href="${BASE}terms.html">Terms</a> · <a href="${BASE}privacy.html">Privacy (POPIA)</a> · <a href="${BASE}warranty.html">Warranty & Returns</a> · <a href="${BASE}admin.html">Staff</a></span></div>
        <div class="f-made">Made with <span aria-label="love">❤️</span> by <a href="https://pixelcode.co.za" target="_blank" rel="noopener">Pixel Code</a></div>
      </div>
    </footer>`;
    footerRoll();
  }

  function footerRoll() {
    const c = $('[data-footer-roll]'); if (!c) return;
    const ctx = c.getContext('2d');
    let w, h, x = -200, run = false;
    const size = () => { w = c.width = c.clientWidth * 2; h = c.height = c.clientHeight * 2; };
    size(); window.addEventListener('resize', size);
    const io = new IntersectionObserver(es => { run = es[0].isIntersecting; if (run) loop(); }); io.observe(c);
    function loop() {
      if (!run) return;
      ctx.clearRect(0, 0, w, h);
      const tw = 46, gap = 18;
      for (let px = -tw; px < x; px += tw + gap) {
        const a = Math.max(0, 1 - (x - px) / (w * 0.9));
        ctx.fillStyle = `rgba(225,6,0,${0.5 * a})`;
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px + tw, 0); ctx.lineTo(px + tw + 22, h / 2); ctx.lineTo(px + tw, h); ctx.lineTo(px, h); ctx.lineTo(px + 22, h / 2); ctx.closePath(); ctx.fill();
      }
      x += reduce ? w : 7; if (x > w * 1.6) x = -200;
      requestAnimationFrame(loop);
    }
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
      <div class="field"><label for="${root.id || 'vp'}-var">Variant</label><select class="select" id="${root.id || 'vp'}-var" data-vp="var" disabled><option value="">Variant</option></select></div>`;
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
    mk.addEventListener('change', () => { fill(md, mk.value ? F.models(mk.value).slice().sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : [], 'Select model'); fill(yr, [], 'Year'); fill(vr, [], 'Variant'); if (mk.value) md.focus(); });
    md.addEventListener('change', () => { fill(yr, md.value ? F.years(mk.value, md.value) : [], 'Year'); fill(vr, [], 'Variant'); if (md.value) yr.focus(); });
    yr.addEventListener('change', () => {
      const gens = yr.value ? F.gensFor(mk.value, md.value, +yr.value) : [];
      const opts = []; gens.forEach(g => g.oem.forEach((o, i) => opts.push({ v: `${g.code}|${i}`, t: `${g.code} · ${o.name}` })));
      fill(vr, opts, 'Variant'); if (opts.length) vr.value = opts[0].v; emitCar();
    });
    vr.addEventListener('change', emitCar);
    const init = initial || garage.get();
    if (init && F.getModel(init.make, init.model)) {
      mk.value = init.make; mk.dispatchEvent(new Event('change'));
      md.value = init.model; md.dispatchEvent(new Event('change'));
      yr.value = String(init.year);
      const gens = F.gensFor(init.make, init.model, init.year); const opts = []; gens.forEach(g => g.oem.forEach((o, i) => opts.push({ v: `${g.code}|${i}`, t: `${g.code} · ${o.name}` })));
      fill(vr, opts, 'Variant'); vr.value = `${init.gen}|${init.variantIdx || 0}`;
    }
    return { make: mk, model: md, year: yr, variant: vr };
  }

  /* Car spec block (OEM fitment) */
  function carSpecHTML(car, { plus = true } = {}) {
    if (!car) return '';
    const F = window.WFFit;
    const tyreLine = car.staggered ? `F ${car.front.tyre}<br>R ${car.rear.tyre}` : car.front.tyre;
    const wheelLine = car.staggered ? `F ${car.front.w}J×${car.front.d} ET${car.front.et}<br>R ${car.rear.w}J×${car.rear.d} ET${car.rear.et}` : `${car.front.w}J×${car.front.d} ET${car.front.et}`;
    const ps = plus && F ? F.plusSizes(car.front.tyre) : [];
    return `<div class="spec-grid">
      <div class="spec"><div class="k">OEM tyres</div><div class="v">${tyreLine}</div></div>
      <div class="spec"><div class="k">OEM wheels</div><div class="v">${wheelLine}</div></div>
      <div class="spec"><div class="k">PCD</div><div class="v">${car.pcd}</div></div>
      <div class="spec"><div class="k">Centre bore</div><div class="v">${car.cb} mm</div></div>
      <div class="spec"><div class="k">Offset range</div><div class="v">ET${car.et[0]}–${car.et[1]}</div></div>
      <div class="spec"><div class="k">Thread</div><div class="v">${car.thread} ${car.fastener}</div></div>
      <div class="spec"><div class="k">Setup</div><div class="v">${car.staggered ? 'Staggered' : 'Square'}</div></div>
      <div class="spec"><div class="k">Wheel sizes</div><div class="v">${car.dia[0]}–${car.dia[1]}" · ${car.w[0]}–${car.w[1]}J</div></div>
      ${ps.map(p => `<div class="spec"><div class="k">Plus ${p.step}</div><div class="v">${p.str}<br><span class="muted">${p.diff > 0 ? '+' : ''}${p.diff}% diameter</span></div></div>`).join('')}
    </div>${car.notes ? `<p class="small mt-2" style="color:var(--text)">${icon('info', '')}${esc(car.notes)}</p>` : ''}`;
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
  function wheelCard(w, opts = {}) {
    const key = 'wheel:' + w.id;
    const sizes = [...new Set(w.sizes.map(s => s.d))].join('" · ') + '"';
    const fb = fitBadge(w);
    return `<article class="p-card" data-id="${w.id}">
      <div class="p-media">${w.real ? studio(w.render, `${w.brand} ${w.name} in ${w.colour}`, w.img || '') : typeStudio(w)}
        <div class="p-tags">${w.range === 'order' ? '<span class="badge badge-ink">Special order</span>' : '<span class="badge">In store</span>'}${w.build !== 'Cast' ? `<span class="badge">${esc(w.build)}</span>` : ''}${fb}</div>
      </div>
      <div class="p-body">
        <span class="p-brand">${esc(w.brand)}</span>
        <a class="p-name stretched" href="${BASE}wheel.html?id=${w.id}">${esc(w.name)}</a>
        <span class="p-spec">${sizes} · ${esc(w.colour)}</span>
        <div class="p-foot">
          <div class="p-price"><small>Set of 4 from</small>${money(minPrice(w) * 4)}</div>
          <div class="p-actions">
            <button class="icon-btn ${compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'wheel', id: w.id }))}' aria-label="Compare ${esc(w.name)}">${icon('compare')}</button>
            <button class="icon-btn ${wish.has(key) ? 'is-on' : ''}" data-wish='${esc(JSON.stringify({ key, type: 'wheel', id: w.id, name: w.brand + ' ' + w.name, price: minPrice(w) * 4, img: w.render }))}' aria-label="Save ${esc(w.name)} to wishlist">${icon('heart')}</button>
          </div>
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
    return `<article class="p-card" data-id="${t.id}">
      <div class="p-media">${studio(`assets/img/renders/tyre-${t.id}.png`, `${t.brand} ${t.name} tyre`, 'assets/img/renders/tyre-generic.png', 'is-tyre')}
        <div class="p-tags"><span class="badge ${stock.k === 'today' ? 'badge-fit' : stock.k === 'low' ? 'badge-warn' : ''}">${stock.t}</span>${t.rft ? '<span class="badge">Run-flat options</span>' : ''}${opts.deal ? `<span class="badge badge-red">${esc(opts.deal)}</span>` : ''}</div>
      </div>
      <div class="p-body">
        <span class="p-brand">${esc(t.brand)}</span>
        <a class="p-name red stretched" href="${BASE}tyre.html?id=${t.id}&size=${encodeURIComponent(ps.str)}">${esc(t.name)}</a>
        <span class="p-spec">${ps.str} ${lisr.li}${lisr.sr}${lisr.lt ? ' LT' : ''} · ${esc(t.type.replace('-', ' '))}</span>
        <div class="rbars mt-1">${bars}</div>
        <div class="p-foot">
          <div class="p-price"><small>Per tyre, fitted</small>${money(price)}</div>
          <div class="p-actions">
            <button class="icon-btn ${compare.has(key) ? 'is-on' : ''}" data-compare='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, size: ps.str }))}' aria-label="Compare ${esc(t.name)}">${icon('compare')}</button>
            <button class="icon-btn" data-add-cart='${esc(JSON.stringify({ key, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${ps.str}`, price, qty: 4, img: `assets/img/renders/tyre-${t.id}.png`, meta: `${lisr.li}${lisr.sr} · fitted & balanced` }))}' aria-label="Add 4 × ${esc(t.name)} to cart">${icon('cart')}</button>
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
    const a = e.target.closest('[data-add-cart]');
    if (a) { e.preventDefault(); const it = JSON.parse(a.dataset.addCart); cart.add(it); toast(`${esc(it.name)} added to cart`, { icon: 'cart', link: BASE + 'cart.html', linkText: 'Cart' }); return; }
    const q = e.target.closest('[data-add-quote]');
    if (q) { e.preventDefault(); const it = JSON.parse(q.dataset.addQuote); quote.add(it); toast(`Added to your quote`, { icon: 'tag', link: BASE + 'quote.html', linkText: 'Quote' }); return; }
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

  /* ---------- Search ---------- */
  const PAGES = [
    ['Wheels', 'wheels.html', 'wheel'], ['Tyres', 'tyres.html', 'tyre'], ['Book a fitment', 'book.html', 'calendar'], ['Visualise On My Car', 'visualise.html', 'camera'],
    ['Build Your Set (3D)', 'build.html', 'wheel'], ['Fitment Guide — PCD, offset, tyre sizes', 'fitment-guide.html', 'ruler'], ['The Build Wall', 'build-wall.html', 'grid'],
    ['Services', 'services.html', 'service'], ['Suspension — springs & coilovers', 'suspension.html', 'spring'], ['Brakes — big brake kits', 'brakes.html', 'brake'],
    ['Spacers & accessories', 'accessories.html', 'spacer'], ['Wheel & tyre packages', 'packages.html', 'package'], ['Deals', 'deals.html', 'bolt'], ['Brands', 'brands.html', 'tag'],
    ['About — since 2001', 'about.html', 'info'], ['Contact & directions', 'contact.html', 'pin'], ['FAQ', 'faq.html', 'info'], ['My Garage', 'garage.html', 'car'], ['Get a quote', 'quote.html', 'tag'],
  ];
  let searchEl;
  function openSearch(initial = '') {
    if (!searchEl) {
      searchEl = document.createElement('div'); searchEl.className = 'search-pop'; searchEl.setAttribute('role', 'dialog'); searchEl.setAttribute('aria-label', 'Search');
      searchEl.innerHTML = `<div class="container"><div class="s-input">${icon('search')}<input type="search" placeholder="Search wheels, sizes, cars, brands…" aria-label="Search" autocomplete="off"><button class="icon-btn" data-s-close aria-label="Close search">${icon('x')}</button></div><div class="s-suggest"></div><div class="s-results"></div></div>`;
      document.body.appendChild(searchEl);
      const input = searchEl.querySelector('input');
      input.addEventListener('input', () => runSearch(input.value));
      input.addEventListener('keydown', e => {
        const items = $$('.s-item', searchEl); let i = items.findIndex(x => x.classList.contains('is-hl'));
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[i]?.classList.remove('is-hl'); i = e.key === 'ArrowDown' ? Math.min(items.length - 1, i + 1) : Math.max(0, i - 1); items[i]?.classList.add('is-hl'); items[i]?.scrollIntoView({ block: 'nearest' }); }
        if (e.key === 'Enter') { const t = items[Math.max(0, i)]; if (t) { e.preventDefault(); t.click(); } }
      });
      searchEl.querySelector('[data-s-close]').addEventListener('click', () => closeLayer(searchEl));
      searchEl.querySelector('.s-suggest').innerHTML = ['255/35 R19', '2026 BMW M5', 'Golf 7 R', 'Rotiform', 'Mesh', 'Coilovers', 'Hilux all-terrain', '5x112'].map(s => `<button class="chip" data-s="${s}">${s}</button>`).join('');
      searchEl.querySelector('.s-suggest').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { input.value = b.dataset.s; runSearch(b.dataset.s); input.focus(); } });
      searchEl.addEventListener('click', e => { const it = e.target.closest('.s-item[data-car]'); if (it) { e.preventDefault(); const F = window.WFFit; const car = F.parse(it.dataset.car); if (car && !car.partial) { garage.set(car); closeLayer(searchEl); toast(`${car.label} added to Garage`, { icon: 'car' }); location.href = BASE + 'wheels.html'; } } });
    }
    openLayer(searchEl);
    const input = searchEl.querySelector('input'); input.value = initial; runSearch(initial); setTimeout(() => input.focus(), 50);
  }
  function runSearch(q) {
    const box = searchEl.querySelector('.s-results'); const F = window.WFFit;
    const n = (q || '').trim().toLowerCase();
    if (!n) { box.innerHTML = `<div class="s-group"><h5>Popular</h5>${PAGES.slice(0, 6).map(([t, h, i]) => item(t, BASE + h, i, '')).join('')}</div>`; return; }
    const groups = [];
    const ts = F && F.parseTyre(q);
    if (ts) groups.push(['Tyre size', [item(`Tyres in ${ts.str}`, `${BASE}tyres.html?size=${encodeURIComponent(ts.str)}`, 'tyre', `${F.tyresForSize(ts.str).length} options · ${Math.round(F.tyreDiameter(ts))} mm tall`), item(`Decode ${ts.str}`, `${BASE}fitment-guide.html?size=${encodeURIComponent(ts.str)}#decoder`, 'ruler', 'What every number means')]]);
    const pcd = q.match(/\b([456])\s*[x×]\s*(\d{3}(?:\.\d)?)\b/i);
    if (pcd) groups.push(['Bolt pattern', [item(`Wheels in ${pcd[1]}x${pcd[2]}`, `${BASE}wheels.html?pcd=${pcd[1]}x${pcd[2]}`, 'wheel', 'Filtered by PCD')]]);
    const car = F && F.parse(q);
    if (car && !car.partial) groups.push(['Your car', [`<a class="s-item" href="#" data-car="${esc(q)}"><span class="si">${icon('car')}</span><span><strong>${esc(car.label)} · ${esc(car.gen)}</strong><span>${car.pcd} · CB ${car.cb} · ${esc(car.front.tyre)} — set as my car</span></span></a>`]]);
    else if (F) { const vs = F.searchVehicles(q, 5); if (vs.length) groups.push(['Cars', vs.map(v => `<a class="s-item" href="#" data-car="${esc(v.years[1] + ' ' + v.make + ' ' + v.model)}"><span class="si">${icon('car')}</span><span><strong>${esc(v.make)} ${esc(v.model)}</strong><span>${v.years[0]}–${v.years[1]} · set as my car</span></span></a>`)]); }
    const ws = D.allWheels.filter(w => `${w.brand} ${w.name} ${w.look} ${w.colour} ${w.build} ${w.tags ? w.tags.join(' ') : ''}`.toLowerCase().includes(n)).slice(0, 6);
    if (ws.length) groups.push(['Wheels', ws.map(w => `<a class="s-item" href="${BASE}wheel.html?id=${w.id}"><img src="${BASE}${w.img || w.render}" alt="" onerror="this.src='${BASE}${w.render}'"><span><strong>${esc(w.brand)} ${esc(w.name)}</strong><span>${esc(w.look)} · from ${money(minPrice(w) * 4)}/set</span></span></a>`)]);
    const tys = D.tyres.filter(t => `${t.brand} ${t.name} ${t.type}`.toLowerCase().includes(n)).slice(0, 5);
    if (tys.length) groups.push(['Tyres', tys.map(t => item(`${t.brand} ${t.name}`, `${BASE}tyre.html?id=${t.id}`, 'tyre', t.type.replace('-', ' ')))]);
    const bs = D.brands.filter(b => b.name.toLowerCase().includes(n)).slice(0, 4);
    if (bs.length) groups.push(['Brands', bs.map(b => item(b.name, `${BASE}brand.html?b=${b.slug}`, 'tag', b.type))]);
    const sv = D.services.filter(s => `${s.name} ${s.short}`.toLowerCase().includes(n)).slice(0, 4);
    const pg = PAGES.filter(([t]) => t.toLowerCase().includes(n)).slice(0, 4);
    if (sv.length || pg.length) groups.push(['Services & guides', sv.map(s => item(s.name, `${BASE}services.html#${s.id}`, s.icon, s.short)).concat(pg.map(([t, h, i]) => item(t, BASE + h, i, '')))]);
    box.innerHTML = groups.length ? groups.map(([h, items]) => `<div class="s-group"><h5>${h}</h5>${items.join('')}</div>`).join('') : `<div class="s-group"><h5>No matches</h5><p class="small">Try a tyre size like <b>225/40 R18</b>, a car like <b>Golf 7 GTI</b>, or <button class="text-link" data-open-ai="${esc(q)}">Ask Freakz</button>.</p></div>`;
  }
  function item(t, h, i, s) { return `<a class="s-item" href="${h}"><span class="si">${icon(i)}</span><span><strong>${esc(t)}</strong>${s ? `<span>${esc(s)}</span>` : ''}</span></a>`; }
  document.addEventListener('keydown', e => { if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); } });

  /* ---------- Theme toggle with tyre-roll wipe ---------- */
  function setTheme(t) { doc.setAttribute('data-theme', t); store.set('theme', t); $$('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')); emit('theme', t); }
  function toggleTheme(btn) {
    const next = doc.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    btn && (btn.classList.remove('spin'), void btn.offsetWidth, btn.classList.add('spin'));
    if (document.startViewTransition && !reduce) {
      const roller = document.createElement('div'); roller.className = 'theme-roller'; roller.innerHTML = rimSVG(5); document.body.appendChild(roller);
      roller.animate([{ transform: 'translateX(0) rotate(0deg)' }, { transform: `translateX(${innerWidth + 200}px) rotate(1080deg)` }], { duration: 850, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => roller.remove();
      document.startViewTransition(() => setTheme(next));
    } else setTheme(next);
    setTimeout(() => btn && btn.classList.remove('spin'), 950);
  }

  /* ---------- Cookie banner (POPIA) ---------- */
  function cookieBanner() {
    if (store.get('cookies', null)) return;
    const c = document.createElement('div'); c.className = 'cookie'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'Cookie preferences');
    c.innerHTML = `<h4>Cookies & your privacy</h4><p>We use essential cookies to remember your car, cart and theme. With your OK we’d also use analytics cookies to improve the site. See our <a class="text-link" href="${BASE}privacy.html">POPIA privacy notice</a>.</p><div class="flex flex-wrap"><button class="btn btn-dark btn-sm" data-c="all">Accept all</button><button class="btn btn-ghost btn-sm" data-c="essential">Essential only</button></div>`;
    document.body.appendChild(c); setTimeout(() => c.classList.add('show'), 1600);
    c.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; store.set('cookies', { level: b.dataset.c, at: Date.now() }); c.classList.remove('show'); setTimeout(() => c.remove(), 700); });
  }

  /* ---------- Preloader & page transitions ---------- */
  function preloader() {
    if (ss.get('loaded') || reduce) return;
    const p = document.createElement('div'); p.className = 'preloader';
    p.innerHTML = `<div class="pl-wheel">${rimSVG(5, 'rim')}<img src="${BASE}assets/brand/mark.png" alt=""></div><div class="pl-tread">${treadSVG(30)}</div><div class="pl-pct">0%</div>`;
    document.body.appendChild(p);
    const pct = p.querySelector('.pl-pct'); let v = 0;
    const iv = setInterval(() => { v = Math.min(99, v + Math.random() * 18); pct.textContent = Math.round(v) + '%'; }, 120);
    const done = () => { clearInterval(iv); pct.textContent = '100%'; setTimeout(() => { p.classList.add('done'); ss.set('loaded', '1'); setTimeout(() => p.remove(), 1000); }, 250); };
    const t0 = performance.now();
    window.addEventListener('load', () => setTimeout(done, Math.max(0, 1100 - (performance.now() - t0))));
    setTimeout(done, 4500);
  }
  function pageTransitions() {
    if (reduce) return;
    const w = document.createElement('div'); w.className = 'page-wipe'; w.innerHTML = `<div class="pw-wheel">${rimSVG(5)}</div>`; document.body.appendChild(w);
    if (ss.get('wipe')) {
      ss.set('wipe', '');
      w.style.clipPath = 'circle(150% at 0% 50%)';
      w.animate([{ clipPath: 'circle(150% at 0% 50%)' }, { clipPath: 'circle(0% at 100% 50%)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    }
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || a.target === '_blank' || a.hasAttribute('download') || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      e.preventDefault(); ss.set('wipe', '1');
      const wh = w.querySelector('.pw-wheel'); wh.style.opacity = 1;
      wh.animate([{ transform: 'translateX(-60vw) rotate(0)' }, { transform: 'translateX(0) rotate(720deg)' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
      w.animate([{ clipPath: 'circle(0% at 0% 50%)' }, { clipPath: 'circle(150% at 0% 50%)' }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = () => { location.href = url.href; };
    });
    window.addEventListener('pageshow', e => { if (e.persisted) { w.getAnimations().forEach(a => a.cancel()); w.style.clipPath = 'circle(0% at 0% 50%)'; } });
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
      lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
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
  window.WF = { BASE, store, on, emit, icon, rimSVG, treadSVG, money, fmtDate, esc, garage, cart, quote, wish, compare, modal, openLayer, closeLayer, closeAll, toast, vehiclePicker, carSpecHTML, openGarage, fitInfo, fitBadge, wheelCard, tyreCard, studio, typeStudio, minPrice, openSearch, setTheme, toggleTheme, lenis: null, reduce, $, $$, reveal: r => bindMotion(r || document) };

  function boot() {
    renderHeader(); renderFooter(); preloader(); pageTransitions(); cursor(); motion(); cookieBanner(); renderCompareTray();
    on('car', () => { $$('.p-card[data-id]').length && document.dispatchEvent(new CustomEvent('wf:refit')); });
    document.dispatchEvent(new CustomEvent('wf:ready'));
  }
  if (document.readyState === 'complete') boot(); else document.addEventListener('DOMContentLoaded', boot);
})();
