(function () {
  const W = window.WF, D = window.WF_DATA, C = window.WFC;
  const esc = W.esc, B = W.BASE, money = W.money;
  const co = document.getElementById('co');
  const items = W.cart.all();
  const EXTRAS = W.store.get('cart_extras', []).map(id => D.accessories.find(a => a.id === id)).filter(Boolean);
  const mode0 = W.store.get('cart_mode', 'fit');
  const car = W.garage.get();
  const prev = W.store.get('profile', {});
  const st = { step: 0, d: { name: prev.name || '', phone: prev.phone || '', email: prev.email || '', notes: '', contact: prev.contact || 'whatsapp' }, mode: mode0, date: null, time: null, pay: 'card-fitment', deposit: false };
  const hasOrder = items.some(i => (C.findWheel(i.id) || {}).range === 'order');
  const sub = () => items.reduce((s, x) => s + x.price * x.qty, 0) + EXTRAS.reduce((s, x) => s + x.price, 0);
  const jobMins = () => 60 + (items.some(i => i.type === 'wheel') ? 30 : 0) + (items.some(i => i.type === 'tyre') ? 15 : 0);

  if (!items.length) {
    co.style.display = 'block';
    co.innerHTML = `<div class="panel cm-empty">${W.rimSVG(5, 'roller')}<h2 class="h3">Nothing to check out</h2><p class="lead" style="margin:12px auto 24px">Your cart is empty. Find wheels or tyres that fit your car first.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-primary" href="${B}wheels.html">Shop wheels</a><a class="btn btn-dark" href="${B}tyres.html">Shop tyres</a><a class="btn btn-ghost" href="${B}book.html">Just book a fitment</a></div></div>`;
    document.getElementById('track').style.display = 'none';
    return;
  }

  co.innerHTML = `
    <div class="panel" id="panel">
      <div class="step on" data-step="0">
        <h2 class="h3 mb-2">Who’s the driver?</h2>
        <p class="small mb-3">We use these only for this order — see our <a class="text-link" href="${B}privacy.html">POPIA notice</a>.</p>
        <div class="form-grid">
          <div class="field"><label for="c-name">Full name</label><input class="input" id="c-name" autocomplete="name" value="${esc(st.d.name)}"></div>
          <div class="field"><label for="c-phone">Mobile</label><input class="input" id="c-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="082 123 4567" value="${esc(st.d.phone)}"></div>
          <div class="field full"><label for="c-email">Email</label><input class="input" id="c-email" type="email" autocomplete="email" placeholder="you@example.co.za" value="${esc(st.d.email)}"></div>
          <div class="field full"><label>Send updates by</label><div class="seg" role="group"><button type="button" data-contact="whatsapp" aria-pressed="${st.d.contact === 'whatsapp'}">WhatsApp</button><button type="button" data-contact="email" aria-pressed="${st.d.contact === 'email'}">Email</button><button type="button" data-contact="call" aria-pressed="${st.d.contact === 'call'}">Phone call</button></div></div>
          <div class="field full"><label for="c-notes">Notes for the team <span class="muted" style="text-transform:none;letter-spacing:0;font-style:normal">(optional)</span></label><textarea class="textarea" id="c-notes" placeholder="e.g. car is lowered, please use the ramp"></textarea></div>
        </div>
        <div class="err" id="e0" role="alert"></div>
      </div>
      <div class="step" data-step="1">
        <h2 class="h3 mb-2">Fit in our bays, or collect?</h2>
        <div class="opt-grid mb-3">
          <button type="button" class="opt" data-mode="fit" aria-pressed="${st.mode === 'fit'}"><span class="oi">${W.icon('wheel')}</span><strong>Fit at Wheel Freakz</strong><span class="small">Fitted, balanced and torqued in Randburg. About ${Math.round(jobMins() / 6) / 10} h.</span><span class="meta">Included</span></button>
          <button type="button" class="opt" data-mode="collect" aria-pressed="${st.mode === 'collect'}"><span class="oi">${W.icon('package')}</span><strong>Collect in store</strong><span class="small">We’ll WhatsApp you when it’s ready at ${esc(D.business.addressShort)}.</span><span class="meta">Free</span></button>
        </div>
        <div id="when"></div>
        <div class="err" id="e1" role="alert"></div>
      </div>
      <div class="step" data-step="2">
        <h2 class="h3 mb-2">How would you like to pay?</h2>
        <p class="small mb-3">No card details are taken online in this demo — you pay the team directly.</p>
        <div class="pay">
          <button type="button" class="opt" data-pay="card-fitment" aria-pressed="true"><span class="oi">${W.icon('bolt')}</span><strong>Card at fitment</strong><span class="small">Tap or swipe in store when the job is done.</span></button>
          <button type="button" class="opt" data-pay="eft" aria-pressed="false"><span class="oi">${W.icon('shield')}</span><strong>EFT</strong><span class="small">We WhatsApp/email an invoice with the official bank details. Use your order ref as the reference.</span></button>
          <button type="button" class="opt" data-pay="instore" aria-pressed="false"><span class="oi">${W.icon('tag')}</span><strong>Pay in store</strong><span class="small">Cash or card at the counter on collection.</span></button>
        </div>
        <label class="cm-switch mt-3"><input type="checkbox" id="dep" ${hasOrder ? 'checked disabled' : ''}><span class="tr"></span><span>Pay a 30% deposit to secure ${hasOrder ? '<b>(required for special-order wheels)</b>' : 'stock'}</span></label>
      </div>
      <div class="step review" data-step="3">
        <h2 class="h3 mb-3">All good?</h2>
        <dl id="review"></dl>
        <label class="check mt-3"><input type="checkbox" id="terms"> <span>I agree to the <a class="text-link" href="${B}terms.html">terms</a> and <a class="text-link" href="${B}warranty.html">warranty &amp; returns policy</a>.</span></label>
        <div class="err" id="e3" role="alert"></div>
      </div>
      <div class="step" data-step="4"><div class="done-wrap" id="done"></div></div>
      <div class="nav" id="nav"><button class="btn btn-ghost" id="back">${W.icon('arrowL')} Back</button><button class="btn btn-primary" id="next" data-magnetic>Continue ${W.icon('arrow')}</button></div>
    </div>
    <aside class="sticky-side">
      <div class="cm-receipt">
        <div class="flex between mb-2"><span class="wall">Your order</span><a class="text-link small" href="${B}cart.html">Edit</a></div>
        <div class="mini-items" data-lenis-prevent>${items.map(it => `<div class="mini">${C.thumb(it)}<span><strong>${esc(it.name)}</strong>${it.qty} × ${money(it.price)}</span><b class="mono" style="color:var(--text)">${money(it.price * it.qty)}</b></div>`).join('')}${EXTRAS.map(x => `<div class="mini"><div class="cm-thumb cm-thumb-ico">${W.icon('plus')}</div><span><strong>${esc(x.name)}</strong>1 × ${money(x.price)}</span><b class="mono" style="color:var(--text)">${money(x.price)}</b></div>`).join('')}</div>
        <div class="cm-line mt-2"><span>Fitting &amp; balancing</span><b style="color:var(--ok)" id="r-fit">${st.mode === 'fit' ? 'Included' : 'Collect'}</b></div>
        ${car ? `<div class="cm-line"><span>Car</span><b style="font-family:var(--f-body)">${esc(car.label)}</b></div>` : ''}
        <div class="cm-line"><span>VAT included</span><b>${money(C.vatOf(sub()))}</b></div>
        <div class="cm-line" id="r-dep-line" hidden><span>Deposit today</span><b id="r-dep"></b></div>
        <div class="cm-total"><span class="wall">Total</span><span class="price">${money(sub())}</span></div>
        <p class="demo-note mt-2 mb-0">Demo pricing</p>
      </div>
    </aside>`;

  const $ = s => co.querySelector(s);
  const steps = [...co.querySelectorAll('.step')];
  const trackBtns = [...document.querySelectorAll('#track button')];

  function go(n) {
    st.step = n;
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    trackBtns.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('done', i < n); b.disabled = i > maxReached; });
    document.getElementById('pg').style.width = Math.min(100, (n + 1) / 4 * 100) + '%';
    document.getElementById('pg2').style.width = Math.min(100, (maxReached + 1) / 4 * 100) + '%';
    $('#back').style.visibility = n === 0 ? 'hidden' : '';
    $('#next').innerHTML = n === 3 ? `${W.icon('check')} Place order` : `Continue ${W.icon('arrow')}`;
    $('#nav').style.display = n === 4 ? 'none' : '';
    if (n === 1) renderWhen();
    if (n === 3) renderReview();
    const top = document.getElementById('track').getBoundingClientRect().top + scrollY - 120;
    if (scrollY > top) (W.lenis ? W.lenis.scrollTo(top) : scrollTo(0, top));
  }
  let maxReached = 0;
  trackBtns.forEach((b, i) => b.addEventListener('click', () => { if (i <= maxReached && st.step < 4) go(i); }));

  co.querySelectorAll('[data-contact]').forEach(b => b.addEventListener('click', () => { st.d.contact = b.dataset.contact; co.querySelectorAll('[data-contact]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  co.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { st.mode = b.dataset.mode; co.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#r-fit').textContent = st.mode === 'fit' ? 'Included' : 'Collect'; st.time = null; renderWhen(); }));
  co.querySelectorAll('[data-pay]').forEach(b => b.addEventListener('click', () => { st.pay = b.dataset.pay; co.querySelectorAll('[data-pay]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  const dep = $('#dep');
  const depSync = () => { st.deposit = dep.checked; $('#r-dep-line').hidden = !dep.checked; $('#r-dep').textContent = money(Math.round(sub() * 0.3)); };
  dep.addEventListener('change', depSync); depSync();

  function renderWhen() {
    const days = C.openDays(10);
    if (!st.date) st.date = days[0].toISOString();
    const d = new Date(st.date);
    const sl = st.mode === 'fit' ? C.slots(d, jobMins()) : C.slots(d, 30);
    $('#when').innerHTML = `<div class="label mb-2">${st.mode === 'fit' ? 'Pick a bay slot' : 'Collection day'}</div>
      <div class="cm-days" data-lenis-prevent>${days.map(x => `<button type="button" class="cm-day" data-day="${x.toISOString()}" aria-pressed="${x.toDateString() === d.toDateString()}"><span>${x.toLocaleDateString('en-ZA', { weekday: 'short' })}</span><b>${x.getDate()}</b><span>${x.toLocaleDateString('en-ZA', { month: 'short' })}</span></button>`).join('')}</div>
      <div class="cm-slots mt-2">${sl.map(s => `<button type="button" class="cm-slot" data-time="${s.t}" ${s.full ? 'disabled aria-label="' + s.t + ' fully booked"' : ''} aria-pressed="${st.time === s.t}">${s.t}</button>`).join('')}</div>
      <p class="small mt-2 mb-0">${st.mode === 'fit' ? `Estimated bay time ${Math.round(jobMins() / 6) / 10} h. Crossed-out slots are already booked.` : 'Collection 09:00–17:00 weekdays, 09:00–15:00 Saturdays.'}</p>`;
    co.querySelectorAll('[data-day]').forEach(b => b.addEventListener('click', () => { st.date = b.dataset.day; st.time = null; renderWhen(); }));
    co.querySelectorAll('[data-time]').forEach(b => b.addEventListener('click', () => { st.time = b.dataset.time; co.querySelectorAll('[data-time]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#e1').textContent = ''; }));
  }

  const payName = { 'card-fitment': 'Card at fitment', eft: 'EFT (invoice sent)', instore: 'Pay in store' };
  function renderReview() {
    const d = new Date(st.date);
    $('#review').innerHTML = `
      <dt>Name</dt><dd>${esc(st.d.name)}</dd><dt>Mobile</dt><dd>${esc(st.d.phone)}</dd>${st.d.email ? `<dt>Email</dt><dd>${esc(st.d.email)}</dd>` : ''}
      <dt>Updates</dt><dd>${esc(st.d.contact)}</dd>
      <dt>${st.mode === 'fit' ? 'Fitment' : 'Collect'}</dt><dd>${esc(C.dayLabel(d))}${st.time ? ' · ' + esc(st.time) : ''} at ${esc(D.business.addressShort)}</dd>
      ${car ? `<dt>Car</dt><dd>${esc(car.label)} · ${esc(car.gen)}</dd>` : ''}
      <dt>Payment</dt><dd>${esc(payName[st.pay])}${st.deposit ? ` · deposit ${money(Math.round(sub() * 0.3))}` : ''}</dd>
      <dt>Total</dt><dd class="price" style="font-size:1.3rem">${money(sub())}</dd>`;
  }

  function validate(n) {
    if (n === 0) {
      st.d.name = $('#c-name').value.trim(); st.d.phone = $('#c-phone').value.replace(/[^\d+]/g, ''); st.d.email = $('#c-email').value.trim(); st.d.notes = $('#c-notes').value.trim();
      const bad = [];
      $('#c-name').classList.toggle('bad', st.d.name.length < 2); if (st.d.name.length < 2) bad.push('your name');
      const okP = /^(\+27|0)\d{9}$/.test(st.d.phone); $('#c-phone').classList.toggle('bad', !okP); if (!okP) bad.push('a valid SA mobile');
      const okE = !st.d.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(st.d.email); $('#c-email').classList.toggle('bad', !okE); if (!okE) bad.push('a valid email');
      if (st.d.contact === 'email' && !st.d.email) bad.push('an email (you chose email updates)');
      $('#e0').textContent = bad.length ? 'Please add ' + bad.join(', ') + '.' : '';
      if (!bad.length) W.store.set('profile', { name: st.d.name, phone: st.d.phone, email: st.d.email, contact: st.d.contact });
      return !bad.length;
    }
    if (n === 1) { if (st.mode === 'fit' && !st.time) { $('#e1').textContent = 'Pick a time slot for your fitment.'; return false; } return true; }
    if (n === 3) { if (!$('#terms').checked) { $('#e3').textContent = 'Please accept the terms to place your order.'; return false; } $('#e3').textContent = ''; return true; }
    return true;
  }

  $('#back').addEventListener('click', () => go(Math.max(0, st.step - 1)));
  $('#next').addEventListener('click', () => {
    if (!validate(st.step)) { const p = $('#panel'); p.animate && p.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); return; }
    if (st.step === 3) return place();
    maxReached = Math.max(maxReached, st.step + 1); go(st.step + 1);
  });

  function place() {
    const ref = C.ref('WFO');
    const d = new Date(st.date);
    const date = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const order = { ref, items, extras: EXTRAS.map(x => x.id), total: sub(), deposit: st.deposit ? Math.round(sub() * 0.3) : 0, mode: st.mode, date, time: st.time, pay: st.pay, car, ...st.d, status: st.pay === 'eft' ? 'Awaiting payment' : 'Confirmed', created: Date.now() };
    const orders = W.store.get('orders', []); orders.push(order); W.store.set('orders', orders);
    let bref = null;
    if (st.mode === 'fit') {
      bref = C.ref('WF');
      const svc = items.some(i => i.type === 'wheel') ? 'wheel-fitment' : 'tyre-fitment';
      const s = D.services.find(x => x.id === svc);
      const b = { ref: bref, order: ref, car, services: [svc], serviceNames: [s.name], date, time: st.time, name: st.d.name, phone: st.d.phone, email: st.d.email, notes: st.d.notes, contact: st.d.contact, total: sub(), deposit: order.deposit, mins: jobMins(), status: 'Confirmed', source: 'checkout', created: Date.now() };
      const bs = W.store.get('bookings', []); bs.push(b); W.store.set('bookings', bs);
    }
    W.cart.clear(); W.store.set('cart_extras', []);
    const msg = `Hi Wheel Freakz, order ${ref}${bref ? ` (booking ${bref})` : ''}: ${items.map(i => `${i.qty}× ${i.name}`).join('; ')}. Total ${money(sub())}. ${st.mode === 'fit' ? `Fitment ${C.dayLabel(d)} ${st.time}` : `Collect ${C.dayLabel(d)}`}. Pay: ${payName[st.pay]}. Name: ${st.d.name}, ${st.d.phone}.`;
    const done = $('#done');
    done.innerHTML = `<div id="stop"></div><h2 class="h2 mt-3">Order placed</h2><p class="lead" style="margin:10px auto">Thanks ${esc(st.d.name.split(' ')[0])} — we’ve got it.</p><div class="ref mt-2">${ref}</div>
      ${bref ? `<p class="mt-2">Fitment booking <b class="mono">${bref}</b> · ${esc(C.dayLabel(d))} at ${esc(st.time)}. We remind you 24 h and 2 h before.</p>` : `<p class="mt-2">We’ll ${esc(st.d.contact === 'email' ? 'email' : 'WhatsApp')} you when it’s ready to collect.</p>`}
      ${st.pay === 'eft' ? '<p class="small">Your invoice with the official Wheel Freakz bank details will follow on WhatsApp/email. Please use your order ref as the payment reference.</p>' : ''}
      <div class="flex flex-wrap mt-3" style="justify-content:center"><a class="btn btn-primary" href="${esc(C.wa(msg))}" target="_blank" rel="noopener">${W.icon('whatsapp')} Send to WhatsApp</a><a class="btn btn-dark" href="${B}garage.html#bookings">My orders &amp; bookings</a><a class="btn btn-ghost" href="${esc(D.business.mapsUrl)}" target="_blank" rel="noopener">${W.icon('pin')} Directions</a></div>`;
    C.wheelStop(done.querySelector('#stop'));
    maxReached = 4; go(4);
    trackBtns.forEach(b => { b.disabled = true; b.classList.add('done'); });
    W.toast(`Order ${ref} placed`, { icon: 'check' });
  }

  go(0);
})();
