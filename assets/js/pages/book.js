/* Book a Fitment — 6-step booking flow */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, B = D.business;
  const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;
  const q = new URLSearchParams(location.search);
  const LABELS = ['Car', 'Service', 'Products', 'Date & time', 'Details', 'Confirm'];
  const EXTRAS = [
    { id: 'balancing', name: 'Balancing ×4', price: 320, mins: 20, note: 'Computer spin balance' },
    { id: 'valves', name: 'New valves ×4', price: 280, mins: 0, note: 'Alloy or rubber' },
    { id: 'tpms', name: 'TPMS sensors', price: 3450, mins: 20, note: 'Programmed to your car' },
    { id: 'locknuts', name: 'Locking nuts', price: 650, mins: 0, note: 'Set of 4 + key' },
    { id: 'alignment', name: 'Alignment check', price: 450, mins: 30, note: 'Toe & camber read-out' },
  ];
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const draft = WF.store.get('bookingDraft', {});

  const S = {
    step: 1, dir: 1,
    car: WF.garage.get(),
    services: new Set(draft.services || []),
    products: [], own: !!draft.own, extras: new Set(draft.extras || []),
    date: null, time: null, bay: null,
    name: draft.name || '', phone: draft.phone || '', email: draft.email || '', notes: draft.notes || '', contact: draft.contact || 'whatsapp', photos: [],
    deposit: false, monthOffset: 0,
  };
  if (q.get('car')) { const c = F.parse(q.get('car')); if (c && !c.partial) { S.car = c; WF.garage.set(c); } }
  if (q.get('service')) q.get('service').split(',').forEach(s => D.services.find(x => x.id === s) && S.services.add(s));

  // available products: quote list + URL params
  const pool = [];
  WF.quote.all().forEach(i => { if (!pool.find(p => p.key === i.key)) pool.push({ ...i, src: 'Quote' }); });
  if (q.get('wheel')) {
    const w = D.allWheels.find(x => x.id === q.get('wheel'));
    if (w) { const key = 'wheel:' + w.id; if (!pool.find(p => p.key === key)) pool.unshift({ key, type: 'wheel', id: w.id, name: `${w.brand} ${w.name} — set of 4`, price: WF.minPrice(w) * 4, qty: 1, img: w.render, src: 'Selected', order: w.range === 'order' }); S.services.add('wheel-fitment'); }
  }
  if (q.get('tyre')) {
    const t = D.tyres.find(x => x.id === q.get('tyre'));
    if (t) { const size = q.get('size') || (S.car && S.car.front.tyre) || '225/40 R18'; const key = `tyre:${t.id}:${size}`; if (!pool.find(p => p.key === key)) pool.unshift({ key, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${size}`, price: F.tyrePrice(t, size), qty: 4, img: `assets/img/renders/tyre-${t.id}.png`, src: 'Selected' }); S.services.add('tyre-fitment'); }
  }
  pool.forEach(p => { if (p.type === 'wheel' && !p.order) { const w = D.allWheels.find(x => x.id === p.id); if (w && w.range === 'order') p.order = true; } });
  const fitOf = p => {
    if (p.type !== 'wheel' || !S.car) return null;
    const w = D.allWheels.find(x => x.id === p.id); if (!w) return null;
    const m = String(p.name || '').match(/(\d{2})\s*[×x]\s*(\d+(?:\.\d)?)J\s*ET\s*(-?\d+)/i);
    const sz = m && w.sizes.find(z => z.d === +m[1] && z.w === +m[2] && z.et === +m[3]);
    if (sz) { const r = F.wheelSizeFit(sz, S.car); return { ok: r.ok, why: r.ok ? '' : ((r.reasons || []).find(x => !x.ok) || {}).t || 'Not a fit for this car' }; }
    const r = F.wheelFits(w, S.car); return { ok: r.status === 'fits', why: r.reason || '' };
  };
  pool.forEach(p => { p.fit = fitOf(p); });
  S.products = pool.filter(p => p.src === 'Selected').map(p => p.key);
  // only pre-select items that fit the booked car (never a wheel that doesn't fit)
  if (!S.products.length && pool.length && !S.own) S.products = pool.filter(p => !p.fit || p.fit.ok).map(p => p.key);

  /* ---------- computations ---------- */
  const selServices = () => D.services.filter(s => S.services.has(s.id));
  const selProducts = () => pool.filter(p => S.products.includes(p.key));
  const selExtras = () => EXTRAS.filter(e => S.extras.has(e.id));
  const mins = () => selServices().reduce((a, s) => a + s.mins, 0) + selExtras().reduce((a, e) => a + e.mins, 0);
  const total = () => selServices().reduce((a, s) => a + (s.from || 0), 0) + (S.own ? 0 : selProducts().reduce((a, p) => a + p.price * (p.qty || 1), 0)) + selExtras().reduce((a, e) => a + e.price, 0);
  const needsDeposit = () => !S.own && selProducts().some(p => p.order);
  const depositAmt = () => Math.round(selProducts().filter(p => p.order).reduce((a, p) => a + p.price * (p.qty || 1), 0) * 0.2);
  const fmtMins = m => !m ? '—' : m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? ' ' + (m % 60) + 'm' : ''}`;
  const dayHours = d => { const h = B.hours.find(x => x.days.includes(d.getDay())); return h && h.open != null ? h : null; };

  /* ---------- open/closed status ---------- */
  (function openNow() {
    const n = new Date(), h = dayHours(n), el = $('#bk-open');
    const t = n.getHours() + n.getMinutes() / 60;
    if (h && t >= h.open && t < h.close) el.innerHTML = `<i></i> Open now · until ${pad(h.close)}:00`;
    else { el.classList.add('closed'); el.innerHTML = `<i></i> Closed now · book for the next open slot`; }
  })();
  $('#bk-ticket-no').textContent = 'WF-' + String(new Date().getFullYear()).slice(2) + '-' + (hash(String(Date.now())) % 90000 + 10000);

  /* ---------- steps ---------- */
  const valid = {
    1: () => !!S.car,
    2: () => S.services.size > 0,
    3: () => true,
    4: () => !!(S.date && S.time),
    5: () => validateDetails(false),
    6: () => true,
  };

  function render() {
    const st = $('#bk-stage');
    st.innerHTML = `<div class="bk-anim ${S.dir < 0 ? 'back' : ''}">${STEPS[S.step]()}</div>`;
    BIND[S.step] && BIND[S.step](st);
    $('#bk-count').innerHTML = `Step <b>${S.step}</b> of <b>6</b> · ${LABELS[S.step - 1]}`;
    $('#bk-bar').style.width = (S.step / 6 * 100) + '%';
    $('#bk-under').style.width = (Math.min(6, S.step + 1) / 6 * 100) + '%';
    $('#bk-labels').innerHTML = LABELS.map((l, i) => `<button ${i + 1 > maxReachable() ? 'disabled' : ''} class="${i + 1 === S.step ? 'cur' : i + 1 < S.step ? 'done' : ''}" data-goto="${i + 1}">${i + 1}. ${l}</button>`).join('');
    $('#bk-back').hidden = S.step === 1;
    $('#bk-next').innerHTML = S.step === 6 ? `${icon('check')} Confirm booking` : `Continue ${icon('arrow')}`;
    updateNext(); summary(); saveDraft();
    window.SVCFX && SVCFX.refresh(st);
  }
  function maxReachable() { let m = 1; for (let i = 1; i < 6; i++) { if (valid[i]()) m = i + 1; else break; } return m; }
  function updateNext() { $('#bk-next').disabled = !valid[S.step](); }
  function go(n) {
    if (n > S.step && !valid[S.step]()) { if (S.step === 5) validateDetails(true); return; }
    S.dir = n > S.step ? 1 : -1; S.step = Math.max(1, Math.min(6, n)); render();
    const top = $('.bk-main').getBoundingClientRect().top + scrollY - 100;
    if (scrollY > top) (WF.lenis ? WF.lenis.scrollTo(top) : scrollTo({ top, behavior: 'smooth' }));
    $('#bk-stage').focus({ preventScroll: true });
  }
  $('#bk-back').addEventListener('click', () => go(S.step - 1));
  $('#bk-next').addEventListener('click', () => { if (S.step === 6) confirmBooking(); else go(S.step + 1); });
  $('#bk-labels').addEventListener('click', e => { const b = e.target.closest('[data-goto]'); if (b && !b.disabled) go(+b.dataset.goto); });
  $('#bk-sheet-toggle').addEventListener('click', () => { const s = $('#bk-side'); const o = s.classList.toggle('open'); $('#bk-sheet-toggle').setAttribute('aria-expanded', o); });

  const STEPS = {
    1: () => `
      <h2 class="bk-step-title">Your car</h2>
      <p class="bk-step-sub">We use it to pull the right tyre sizes, bolts and torque specs before you arrive.</p>
      ${S.car ? `<div class="bk-car-current"><span class="gi">${icon('car')}</span><div style="flex:1;min-width:180px"><strong>${esc(S.car.label)}</strong><span class="small">${esc(S.car.gen)} · ${esc(S.car.variant)} · ${esc(S.car.pcd)} · ${esc(S.car.front.tyre)}</span></div><button class="btn btn-ghost btn-sm" data-change-car>Change</button></div>` : ''}
      <div class="field mb-2"><label for="bk-free">Type your car</label><div class="flex"><input class="input" id="bk-free" placeholder="e.g. 2021 Toyota Hilux or Golf 7 GTI" autocomplete="off"><button class="btn btn-dark" id="bk-free-go">Find</button></div><div class="small mt-1" id="bk-free-msg"></div></div>
      <div class="bk-or">or pick it</div>
      <div class="bk-car-picker" id="bk-vp"></div>`,
    2: () => `
      <h2 class="bk-step-title">What are we doing?</h2>
      <p class="bk-step-sub">Pick one or more. Job time and the estimate update as you go.</p>
      <div class="bk-services">${D.services.map(s => `
        <button class="opt" aria-pressed="${S.services.has(s.id)}" data-svc="${s.id}" data-tilt="5">
          <span class="oi">${icon(s.icon)}</span><strong>${esc(s.name)}</strong><span class="desc">${esc(s.short)}</span>
          <span class="row"><span class="meta">${fmtMins(s.mins)}</span><span class="price-s">${s.fromLabel ? esc(s.fromLabel) : 'from ' + money(s.from)}</span></span>
        </button>`).join('')}</div>`,
    3: () => `
      <h2 class="bk-step-title">Products & extras</h2>
      <p class="bk-step-sub">Attach what you’ve picked on the site, or bring your own.</p>
      ${pool.length ? pool.map(p => `<label class="bk-prod"><img src="${esc(p.img || 'assets/brand/mark.png')}" alt="" onerror="this.src='assets/brand/mark.png'"><span><strong>${esc(p.name)}</strong><span class="small muted">${esc(p.src)} · ${p.qty > 1 ? p.qty + ' × ' + money(p.price) : money(p.price)}${p.order ? ' · special order' : ''}</span>${p.fit ? (p.fit.ok ? `<span class="bk-fit ok">✓ Fits your ${esc(S.car.short || S.car.model || 'car')}</span>` : `<span class="bk-fit no">✕ Doesn’t fit your ${esc(S.car.short || S.car.model || 'car')}${p.fit.why ? ' — ' + esc(p.fit.why) : ''}</span>`) : ''}</span><input type="checkbox" data-prod="${esc(p.key)}" ${S.products.includes(p.key) && !S.own ? 'checked' : ''} ${S.own ? 'disabled' : ''} aria-label="Attach ${esc(p.name)}"></label>`).join('')
        : `<div class="empty" style="padding:26px"><p class="mb-2" style="color:var(--text)">Nothing in your quote yet.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-ghost btn-sm" href="wheels.html">Browse wheels</a><a class="btn btn-ghost btn-sm" href="tyres.html">Browse tyres</a></div></div>`}
      <label class="bk-own"><input type="checkbox" id="bk-own" ${S.own ? 'checked' : ''}><span><strong style="color:var(--text)">I’m bringing my own</strong><br><span class="small">We’ll inspect your wheels or tyres for damage and fitment before we fit.</span></span></label>
      <div class="label mt-3">Extras</div>
      <div class="bk-extras">${EXTRAS.map(e => `<label class="bk-extra"><input type="checkbox" data-extra="${e.id}" ${S.extras.has(e.id) ? 'checked' : ''}><span><strong>${esc(e.name)}</strong><span>${esc(e.note)} · ${money(e.price)}</span></span></label>`).join('')}</div>`,
    4: () => `
      <h2 class="bk-step-title">Pick a day & bay</h2>
      <p class="bk-step-sub">Mon–Fri 09:00–17:00 · Sat 09:00–15:00 · Sun closed. Estimated job time: <b style="color:var(--text)">${fmtMins(mins())}</b>.</p>
      <div class="bk-cal-wrap"><div id="bk-cal"></div><div><div class="label mb-2" id="bk-slot-h">${S.date ? 'Start times' : 'Pick a day first'}</div><div class="slots" id="bk-slots"></div><div class="bk-bays" id="bk-bays"></div></div></div>`,
    5: () => `
      <h2 class="bk-step-title">Your details</h2>
      <p class="bk-step-sub">So we can confirm and remind you 24 hours and 2 hours before.</p>
      <div class="form-grid">
        <div class="field"><label for="bk-name">Full name</label><input class="input" id="bk-name" autocomplete="name" value="${esc(S.name)}"><span class="err" data-err="name"></span></div>
        <div class="field"><label for="bk-phone">Mobile</label><input class="input" id="bk-phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="082 123 4567" value="${esc(S.phone)}"><span class="err" data-err="phone"></span></div>
        <div class="field full"><label for="bk-email">Email</label><input class="input" id="bk-email" type="email" autocomplete="email" value="${esc(S.email)}"><span class="err" data-err="email"></span></div>
        <div class="field full"><label for="bk-notes">Notes for the team <span class="muted">(optional)</span></label><textarea class="textarea" id="bk-notes" placeholder="Rubbing on full lock, want it lower, kerbed rim…">${esc(S.notes)}</textarea></div>
        <div class="field full"><span class="label">Photos <span class="muted">(optional)</span></span><div class="bk-photo"><label class="drop" for="bk-file">${icon('camera')} Add photos of your car or damage</label><input type="file" id="bk-file" accept="image/*" multiple hidden><div class="thumbs" id="bk-thumbs">${S.photos.map(p => `<img src="${p}" alt="Uploaded photo">`).join('')}</div></div></div>
        <div class="field full"><span class="label">Confirm by</span><div class="seg" role="group" aria-label="Preferred contact">${['whatsapp', 'email'].map(c => `<button type="button" aria-pressed="${S.contact === c}" data-contact="${c}">${c === 'whatsapp' ? icon('whatsapp') + ' WhatsApp' : icon('mail') + ' Email'}</button>`).join('')}</div></div>
      </div>`,
    6: () => {
      const d = new Date(S.date + 'T00:00');
      return `
      <h2 class="bk-step-title">Check & confirm</h2>
      <p class="bk-step-sub">Tap “edit” on anything to change it.</p>
      <div class="bk-review">
        <div class="row"><span class="k">Car</span><span class="v">${esc(S.car.label)} <span class="muted">· ${esc(S.car.gen)}</span></span><button data-goto2="1">Edit</button></div>
        <div class="row"><span class="k">Services</span><span class="v">${selServices().map(s => esc(s.name)).join(', ')}</span><button data-goto2="2">Edit</button></div>
        <div class="row"><span class="k">Products</span><span class="v">${S.own ? 'Bringing my own' : selProducts().length ? selProducts().map(p => esc(p.name)).join('<br>') : 'None'}${selExtras().length ? '<br><span class="muted">+ ' + selExtras().map(e => esc(e.name)).join(', ') + '</span>' : ''}</span><button data-goto2="3">Edit</button></div>
        <div class="row"><span class="k">When</span><span class="v">${WF.fmtDate(d)} · ${S.time} · Bay ${S.bay}<br><span class="muted">About ${fmtMins(mins())}</span></span><button data-goto2="4">Edit</button></div>
        <div class="row"><span class="k">You</span><span class="v">${esc(S.name)}<br><span class="muted">${esc(S.phone)} · ${esc(S.email)} · by ${S.contact === 'whatsapp' ? 'WhatsApp' : 'email'}</span></span><button data-goto2="5">Edit</button></div>
      </div>
      ${needsDeposit() ? `<div class="bk-deposit"><div><strong style="color:var(--text)">Special-order wheels need a 20% deposit</strong><div class="small">About ${money(depositAmt())} (demo pricing). The team confirms it on your written quote and arranges payment with you — nothing is paid on the website.</div></div></div>` : ''}
      <p class="small mt-3 mb-0">By confirming you agree to our <a class="text-link" href="terms.html">terms</a>. We handle your details under our <a class="text-link" href="privacy.html">POPIA privacy notice</a>.</p>`;
    },
  };

  const BIND = {
    1: st => {
      const show = car => { S.car = car; WF.garage.set(car); render(); };
      WF.vehiclePicker(st.querySelector('#bk-vp'), { initial: S.car, onCar: car => { S.car = car; WF.garage.set(car); updateNext(); summary(); const cur = st.querySelector('.bk-car-current'); if (!cur) render(); else render(); } });
      const run = () => { const r = F.parse(st.querySelector('#bk-free').value); const m = st.querySelector('#bk-free-msg'); if (r && !r.partial) show(r); else m.innerHTML = `<span class="text-red-ink">Couldn’t match that${r && r.make ? ` — found ${esc(r.make)}, pick the model below` : ''}.</span>`; };
      st.querySelector('#bk-free-go').addEventListener('click', run);
      st.querySelector('#bk-free').addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
      st.querySelector('[data-change-car]')?.addEventListener('click', () => WF.openGarage(c => { S.car = c; render(); }));
    },
    2: st => st.querySelectorAll('[data-svc]').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.svc; S.services.has(id) ? S.services.delete(id) : S.services.add(id);
      b.setAttribute('aria-pressed', S.services.has(id)); S.date = S.time = null; updateNext(); summary(); saveDraft();
    })),
    3: st => {
      st.querySelectorAll('[data-prod]').forEach(c => c.addEventListener('change', () => { const k = c.dataset.prod; S.products = c.checked ? [...new Set([...S.products, k])] : S.products.filter(x => x !== k); summary(); }));
      st.querySelector('#bk-own').addEventListener('change', e => { S.own = e.target.checked; render(); });
      st.querySelectorAll('[data-extra]').forEach(c => c.addEventListener('change', () => { c.checked ? S.extras.add(c.dataset.extra) : S.extras.delete(c.dataset.extra); S.date = S.date; summary(); saveDraft(); }));
    },
    4: st => { calendar(st); slots(st); },
    5: st => {
      ['name', 'phone', 'email', 'notes'].forEach(k => { const el = st.querySelector('#bk-' + k); el.addEventListener('input', () => { S[k] = el.value; updateNext(); saveDraft(); if (el.classList.contains('invalid')) validateDetails(true); }); el.addEventListener('blur', () => validateDetails(true, k)); });
      st.querySelectorAll('[data-contact]').forEach(b => b.addEventListener('click', () => { S.contact = b.dataset.contact; st.querySelectorAll('[data-contact]').forEach(x => x.setAttribute('aria-pressed', x === b)); saveDraft(); }));
      st.querySelector('#bk-file').addEventListener('change', e => {
        [...e.target.files].slice(0, 4).forEach(f => { const r = new FileReader(); r.onload = () => { S.photos.push(r.result); st.querySelector('#bk-thumbs').insertAdjacentHTML('beforeend', `<img src="${r.result}" alt="Uploaded photo">`); }; r.readAsDataURL(f); });
      });
    },
    6: st => {
      st.querySelectorAll('[data-goto2]').forEach(b => b.addEventListener('click', () => go(+b.dataset.goto2)));
      st.querySelector('#bk-dep')?.addEventListener('change', e => { S.deposit = e.target.checked; summary(); });
    },
  };

  function validateDetails(show, only) {
    const v = {
      name: S.name.trim().length >= 2 ? '' : 'Please enter your name.',
      phone: /^(\+27|0)[6-8]\d{8}$/.test(S.phone.replace(/[\s-]/g, '')) ? '' : 'Enter a valid SA mobile, e.g. 082 123 4567.',
      email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(S.email.trim()) ? '' : 'Enter a valid email address.',
    };
    if (show) Object.keys(v).forEach(k => { if (only && only !== k && !document.querySelector('#bk-' + k)?.classList.contains('invalid')) return; const el = document.querySelector('#bk-' + k), er = document.querySelector(`[data-err=${k}]`); if (!el) return; el.classList.toggle('invalid', !!v[k]); el.setAttribute('aria-invalid', !!v[k]); er.textContent = v[k]; });
    return !v.name && !v.phone && !v.email;
  }

  /* ---------- calendar & slots ---------- */
  function slotInfo(dateStr, hh, mm) {
    const h = hash(dateStr + hh + ':' + mm);
    const busy = h % 7 === 0 ? 3 : h % 3; // 0..3 bays busy (demo workshop load)
    let bays = [1, 2, 3].filter(b => (hash(dateStr + hh + mm + b) % 4) !== 0 || busy === 0).slice(0, 3 - busy);
    // real bookings made on this device (booking page, Ask Freakz) block their bay & time window
    const t = hh * 60 + mm, need = Math.max(30, mins());
    WF.store.get('bookings', []).forEach(b => {
      if (b.date !== dateStr || !b.time || b.status === 'Cancelled') return;
      const [bh, bm] = b.time.split(':').map(Number), bs = bh * 60 + bm, be = bs + Math.max(30, +b.mins || 60);
      if (t < be && t + need > bs) bays = b.bay ? bays.filter(x => x !== +b.bay) : bays.slice(0, -1);
    });
    return { free: bays.length, bays };
  }
  function calendar(st, keep) {
    const host = st.querySelector('#bk-cal');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (S.date && !keep) { const sd = new Date(S.date + 'T00:00'); S.monthOffset = Math.max(0, (sd.getFullYear() - today.getFullYear()) * 12 + sd.getMonth() - today.getMonth()); }
    const base = new Date(today.getFullYear(), today.getMonth() + S.monthOffset, 1);
    const days = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
    const startDow = (base.getDay() + 6) % 7; // Monday first
    const limit = new Date(today); limit.setDate(limit.getDate() + 60);
    let cells = '';
    for (let i = 0; i < startDow; i++) cells += '<span class="cal-day blank" aria-hidden="true"></span>';
    for (let d = 1; d <= days; d++) {
      const dt = new Date(base.getFullYear(), base.getMonth(), d), ds = iso(dt), hrs = dayHours(dt);
      const past = dt < today, far = dt > limit;
      let freeSlots = 0;
      if (hrs && !past && !far) { for (let t = hrs.open; t < hrs.close; t += 0.5) { const s = slotInfo(ds, Math.floor(t), t % 1 ? 30 : 0); if (s.free) freeSlots++; } }
      const dis = !hrs || past || far || !freeSlots || (dt.getTime() === today.getTime() && new Date().getHours() >= hrs.close - 1);
      cells += `<button class="cal-day ${S.date === ds ? 'is-sel' : ''}" data-date="${ds}" ${dis ? 'disabled' : ''} aria-label="${dt.toDateString()}${!hrs ? ', closed' : dis ? ', unavailable' : `, ${freeSlots} slots`}">${d}<small>${!hrs ? 'closed' : dis ? '' : freeSlots + ' free'}</small></button>`;
    }
    host.innerHTML = `<div class="cal-head"><button class="icon-btn" data-m="-1" ${S.monthOffset <= 0 ? 'disabled' : ''} aria-label="Previous month">${icon('arrowL')}</button><strong>${base.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' })}</strong><button class="icon-btn" data-m="1" ${S.monthOffset >= 1 ? 'disabled' : ''} aria-label="Next month">${icon('arrow')}</button></div>
      <div class="cal-grid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="cal-dow">${x}</span>`).join('')}${cells}</div>`;
    host.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { S.monthOffset += +b.dataset.m; calendar(st, true); }));
    host.querySelectorAll('[data-date]').forEach(b => b.addEventListener('click', () => { S.date = b.dataset.date; S.time = null; S.bay = null; host.querySelectorAll('.cal-day').forEach(x => x.classList.toggle('is-sel', x === b)); slots(st); if (innerWidth < 860) st.querySelector('#bk-slots').scrollIntoView({ behavior: 'smooth', block: 'center' }); updateNext(); summary(); }));
  }
  function slots(st) {
    const host = st.querySelector('#bk-slots'), bays = st.querySelector('#bk-bays');
    if (!S.date) { host.innerHTML = `<p class="small">Days show how many start times are still free.</p>`; bays.innerHTML = ''; return; }
    st.querySelector('#bk-slot-h').textContent = 'Start times · ' + WF.fmtDate(new Date(S.date + 'T00:00'));
    const dt = new Date(S.date + 'T00:00'), hrs = dayHours(dt), m = Math.max(30, mins());
    const now = new Date(), isToday = iso(now) === S.date;
    const lastStart = Math.max(hrs.open, hrs.close - m / 60);
    let html = '';
    for (let t = hrs.open; t <= lastStart + 0.001; t += 0.5) {
      const hh = Math.floor(t), mm = t % 1 ? 30 : 0, s = slotInfo(S.date, hh, mm);
      const past = isToday && (hh + mm / 60) <= now.getHours() + now.getMinutes() / 60 + 1;
      const label = `${pad(hh)}:${pad(mm)}`;
      const longJob = m / 60 > hrs.close - hrs.open;
      html += `<button class="slot ${S.time === label ? 'is-sel' : ''}" data-t="${label}" ${!s.free || past ? 'disabled' : ''} aria-label="${label}${!s.free || past ? ' unavailable' : `, ${s.free} bays free`}">${label}<small>${!s.free || past ? 'full' : longJob ? 'drop-off' : s.free + ' bay' + (s.free > 1 ? 's' : '')}</small></button>`;
    }
    host.innerHTML = html;
    const drawBays = () => {
      if (!S.time) { bays.innerHTML = ''; return; }
      const [hh, mm] = S.time.split(':').map(Number), s = slotInfo(S.date, hh, mm);
      bays.innerHTML = [1, 2, 3].map(b => `<div class="bk-bay ${s.bays.includes(b) ? 'free' : ''} ${S.bay === b ? 'mine' : ''}">Bay ${b}<br><span class="tiny">${S.bay === b ? 'Yours' : s.bays.includes(b) ? 'Free' : 'Booked'}</span></div>`).join('');
    };
    host.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => {
      S.time = b.dataset.t; const [hh, mm] = S.time.split(':').map(Number); S.bay = slotInfo(S.date, hh, mm).bays[0] || 1;
      host.querySelectorAll('.slot').forEach(x => x.classList.toggle('is-sel', x === b)); drawBays(); updateNext(); summary();
    }));
    drawBays();
  }

  /* ---------- summary ---------- */
  function summary() {
    const rows = [];
    rows.push(S.car ? `<div class="bk-sum-row"><span class="k">Car</span><span class="v">${esc(S.car.label)}</span></div>` : `<div class="bk-sum-row"><span class="k">Car</span><span class="bk-sum-empty">Not chosen yet</span></div>`);
    const ss = selServices();
    rows.push(`<div class="bk-sum-row"><span class="k">Services</span>${ss.length ? ss.map(s => `<span class="v">${esc(s.name)}</span><span class="p">${s.from ? money(s.from) : 'Free'}</span>`).join('') : '<span class="bk-sum-empty">Pick at least one</span>'}</div>`);
    if (S.own) rows.push(`<div class="bk-sum-row"><span class="k">Products</span><span class="v">Bringing my own</span><span class="p">—</span></div>`);
    else if (selProducts().length) rows.push(`<div class="bk-sum-row"><span class="k">Products</span>${selProducts().map(p => `<span class="v">${esc(p.name)}${p.qty > 1 ? ' ×' + p.qty : ''}</span><span class="p">${money(p.price * (p.qty || 1))}</span>`).join('')}</div>`);
    if (selExtras().length) rows.push(`<div class="bk-sum-row"><span class="k">Extras</span>${selExtras().map(e => `<span class="v">${esc(e.name)}</span><span class="p">${money(e.price)}</span>`).join('')}</div>`);
    if (S.date) rows.push(`<div class="bk-sum-row"><span class="k">When</span><span class="v">${WF.fmtDate(new Date(S.date + 'T00:00'))}${S.time ? ' · ' + S.time : ''}${S.bay ? ' · Bay ' + S.bay : ''}</span></div>`);
    if (needsDeposit()) rows.push(`<div class="bk-sum-row"><span class="k">Deposit</span><span class="v">20% special order · arranged by the team</span><span class="p">${money(depositAmt())}</span></div>`);
    $('#bk-summary').innerHTML = rows.join('');
    const t = money(total()), mm = fmtMins(mins());
    animateNum($('#bk-total'), total());
    $('#bk-mins').textContent = mm; $('#bk-mtotal').textContent = t; $('#bk-mmins').textContent = mm;
  }
  let lastTotal = 0;
  function animateNum(el, to) {
    const from = lastTotal; lastTotal = to; if (WF.reduce || from === to) { el.textContent = money(to); return; }
    const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 500); el.textContent = money(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0);
  }
  function saveDraft() { WF.store.set('bookingDraft', { services: [...S.services], extras: [...S.extras], own: S.own, name: S.name, phone: S.phone, email: S.email, notes: S.notes, contact: S.contact }); }

  /* ---------- confirm ---------- */
  function confirmBooking() {
    const ref = 'WF-' + String(new Date().getFullYear()).slice(2) + '-' + (Date.now().toString(36).slice(-5)).toUpperCase();
    const bk = {
      ref, car: S.car, services: selServices().map(s => s.id), serviceNames: selServices().map(s => s.name), products: S.own ? ['Bringing my own'] : selProducts().map(p => p.name), extras: selExtras().map(e => e.name),
      date: S.date, time: S.time, bay: S.bay, mins: mins(), name: S.name.trim(), phone: S.phone.trim(), email: S.email.trim(), notes: S.notes.trim(), contact: S.contact,
      deposit: needsDeposit() ? depositAmt() : 0, total: total(), status: 'Confirmed', source: 'book', created: new Date().toISOString(),
    };
    const all = WF.store.get('bookings', []); all.unshift(bk); WF.store.set('bookings', all);
    WF.store.set('bookingDraft', {});
    const d = new Date(`${S.date}T${S.time}:00`);
    const end = new Date(d.getTime() + Math.max(30, bk.mins) * 60000);
    const summaryTxt = `Booking ${ref}\n${bk.car.label}\n${bk.serviceNames.join(', ')}\n${WF.fmtDate(d)} at ${S.time}, Bay ${S.bay}\nName: ${bk.name}`;
    const wa = `${B.whatsapp}?text=${encodeURIComponent('Hi Wheel Freakz! Confirming my booking:\n' + summaryTxt)}`;
    const gfmt = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Wheel Freakz — ' + bk.serviceNames.join(', '))}&dates=${gfmt(d)}/${gfmt(end)}&details=${encodeURIComponent(summaryTxt)}&location=${encodeURIComponent(B.address)}`;
    document.querySelector('.bk-nav').style.display = 'none';
    $('#bk-labels').innerHTML = ''; $('#bk-count').innerHTML = 'Booked <b>✓</b>'; $('#bk-bar').style.width = '100%';
    $('#bk-stage').innerHTML = `<div class="bk-done bk-anim">
      <div class="bk-done-wheel">${WF.rimSVG(5, 'rimw')}<div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg></div></div>
      <h2 class="bk-step-title">You’re booked in</h2>
      <p class="bk-step-sub mb-0">${WF.fmtDate(d)} at <b style="color:var(--text)">${S.time}</b> · Bay ${S.bay} · ${esc(B.addressShort)}</p>
      <button class="bk-ref" id="bk-ref" title="Copy reference">${icon('tag')} ${ref}</button>
      <p class="small">We’ll remind you <b>24 hours</b> and <b>2 hours</b> before by ${S.contact === 'whatsapp' ? 'WhatsApp' : 'email'}.</p>
      <div class="bk-done-actions">
        <a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener">${icon('whatsapp')} Send to WhatsApp</a>
        <button class="btn btn-dark" id="bk-ics">${icon('calendar')} Add to calendar (.ics)</button>
        <a class="btn btn-ghost" href="${gcal}" target="_blank" rel="noopener">Google Calendar</a>
        <a class="btn btn-ghost" href="garage.html#bookings">View in My Garage</a>
      </div>
      <div class="bk-email" aria-label="Email confirmation preview">
        <div class="eh"><img src="assets/brand/logo-light-text.png?v=3" alt="Wheel Freakz"><span>Booking confirmation</span></div>
        <div class="eb"><h4>See you soon, ${esc(bk.name.split(' ')[0])}</h4>
          <table><tbody>
            <tr><td>Reference</td><td class="mono">${ref}</td></tr>
            <tr><td>Car</td><td>${esc(bk.car.label)}</td></tr>
            <tr><td>Services</td><td>${bk.serviceNames.map(esc).join('<br>')}</td></tr>
            <tr><td>When</td><td>${WF.fmtDate(d)}, ${S.time}</td></tr>
            <tr><td>Bay</td><td>${S.bay}</td></tr>
            <tr><td>Estimate</td><td>${money(bk.total)}</td></tr>
            ${bk.deposit ? `<tr><td>Deposit</td><td>${money(bk.deposit)}</td></tr>` : ''}
          </tbody></table></div>
        <div class="ef">${esc(B.address)} · ${B.phone1} · ${B.phone2}. Demo pricing — your final quote is confirmed on the day.</div>
      </div></div>`;
    $('#bk-ref').addEventListener('click', () => { navigator.clipboard && navigator.clipboard.writeText(ref); WF.toast('Reference copied'); });
    $('#bk-ics').addEventListener('click', () => {
      const f = x => x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wheel Freakz//Booking//EN', 'BEGIN:VEVENT', `UID:${ref}@wheelfreakz`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(d)}`, `DTEND:${f(end)}`, `SUMMARY:Wheel Freakz — ${bk.serviceNames.join(', ')}`, `LOCATION:${B.address.replace(/,/g, '\\,')}`, `DESCRIPTION:${summaryTxt.replace(/\n/g, '\\n').replace(/,/g, '\\,')}`, 'BEGIN:VALARM', 'TRIGGER:-PT24H', 'ACTION:DISPLAY', 'DESCRIPTION:Wheel Freakz tomorrow', 'END:VALARM', 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Wheel Freakz in 2 hours', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `wheel-freakz-${ref}.ics`; a.click();
    });
    if (!WF.reduce) setTimeout(() => { for (let i = 0; i < 60; i++) { const c = document.createElement('i'); c.className = 'confetti-wf'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = ['#E10600', '#C0C4CA', '#0B0B0C', '#FFFFFF'][i % 4]; c.style.animationDuration = 1.6 + Math.random() * 1.8 + 's'; c.style.animationDelay = Math.random() * 0.4 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 4000); } }, 1500);
    summary(); WF.toast(`Booking ${ref} confirmed`, { icon: 'calendar' });
    $('.bk-main').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ?preview=N jumps to a step with sample choices (used for QA screenshots)
  const pv = +q.get('preview');
  if (pv > 1) {
    if (!S.services.size) S.services.add('wheel-fitment');
    if (pv > 3) { const d = new Date(); do { d.setDate(d.getDate() + 1); } while (!dayHours(d)); S.date = iso(d); if (pv > 4) { S.time = '10:00'; S.bay = 1; } }
    if (pv > 5) { S.name = 'Sample Customer'; S.phone = '082 123 4567'; S.email = 'sample@example.com'; }
    S.step = pv;
  }
  render();
  WF.on('car', c => { if (c && S.step === 1) { S.car = c; render(); } });
})();
