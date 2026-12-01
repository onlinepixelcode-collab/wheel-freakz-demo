(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s), esc = W.esc, icon = W.icon;
  const main = $('#gg-main'), nav = $('#gg-nav');
  const fmt = d => { try { return W.fmtDate(d); } catch (e) { return String(d); } };
  const pick = (o, ...k) => { for (const x of k) if (o && o[x] != null && o[x] !== '') return o[x]; return ''; };

  function user() {
    const u = W.store.get('user', null);
    $('#gg-user').innerHTML = u ? `<span class="ce-pill"><span class="dot"></span>Signed in as ${esc(u.name || u.email)}</span><button class="btn btn-ghost btn-sm" id="gg-out">Log out</button>` : `<a class="btn btn-dark btn-sm" href="login.html">Log in</a><a class="btn btn-ghost btn-sm" href="login.html#register">Create account</a>`;
    $('#gg-title').textContent = u && u.name ? `${u.name.split(' ')[0]}’s Garage.` : 'My Garage.';
    $('#gg-out')?.addEventListener('click', () => { W.store.set('user', null); W.toast('Logged out'); user(); });
  }

  function render() {
    const car = W.garage.get(), cars = W.garage.saved();
    const tryons = W.store.get('tryons', []), quotes = W.quote.all(), wish = W.wish.all();
    const bookings = W.store.get('bookings', []);
    const secs = [['cars', 'Cars', cars.length], ['bookings', 'Bookings', bookings.length], ['tryons', 'Try-ons', tryons.length], ['quotes', 'Quote', quotes.length], ['wishlist', 'Wishlist', wish.length]];
    nav.innerHTML = secs.map(([id, t, n], i) => `<a href="#${id}" class="${i === 0 ? 'on' : ''}">${t}<span class="n">${n}</span></a>`).join('');
    const F = window.WFFit;
    const fitCount = car ? F.wheelsForCar(car).length : 0;

    main.innerHTML = `
    <section class="gg-sec" id="cars">
      ${car ? `<div class="gg-car-hero on-ink" data-reveal>
        <div class="ce-wheel-bg" data-spin-on-scroll="0.15">${W.rimSVG(5)}</div>
        <span class="eyebrow" style="color:#C9CCD1">Active car</span>
        <h2 class="h2">${esc(car.label)}</h2>
        <p class="mb-3">${esc(car.gen)} · ${esc(car.variant)}</p>
        ${W.carSpecHTML(car)}
        <div class="flex flex-wrap mt-3"><a class="btn btn-primary" href="wheels.html">${fitCount} wheels that fit</a><a class="btn btn-light" href="tyres.html?size=${encodeURIComponent(car.front.tyre)}${car.staggered ? '&rear=' + encodeURIComponent(car.rear.tyre) : ''}">Tyres in ${esc(car.front.tyre)}${car.staggered ? ' + ' + esc(car.rear.tyre) : ''}</a><a class="btn btn-ghost" style="color:#fff;border-color:#444" href="${window.WFFinder ? WFFinder.carLink(car) : 'car.html'}">Fitment page</a><button class="btn btn-ghost" style="color:#fff;border-color:#444" data-open-garage>Change car</button></div>
      </div>` : `<div class="empty" data-reveal><h3 class="h3">No car yet.</h3><p>Add your car once and every wheel and tyre shows if it fits.</p><button class="btn btn-primary" data-open-garage>Add your car</button></div>`}
      ${cars.length ? `<h3 class="h4 mt-4 mb-2">Saved cars</h3><div class="gg-cars">${cars.map(c => `<div class="gg-carcard ${car && car.id === c.id ? 'on' : ''}" data-tilt="5"><span class="wall" style="color:var(--text-3)">${esc(c.gen)}</span><strong style="color:var(--text);font-size:1.05rem">${esc(c.label)}</strong><span class="mono small">${esc(c.pcd)} · CB ${esc(c.cb)} · ${esc(c.front.tyre)}</span><div class="flex mt-1">${car && car.id === c.id ? '<span class="badge badge-fit">Active</span>' : `<button class="btn btn-dark btn-sm" data-use="${esc(c.id)}">Make active</button>`}<button class="icon-btn" data-del-car="${esc(c.id)}" aria-label="Remove ${esc(c.label)}">${icon('trash')}</button></div></div>`).join('')}</div>` : ''}
    </section>

    <section class="gg-sec" id="bookings">
      <div class="flex between flex-wrap mb-2"><h2 class="h3">Bookings &amp; history</h2><a class="btn btn-primary btn-sm" href="book.html">New booking</a></div>
      ${bookings.length ? bookings.map(bk => {
        const status = (pick(bk, 'status') || 'confirmed').toLowerCase();
        const when = pick(bk, 'date', 'when', 'slot');
        const time = pick(bk, 'time');
        const svc = Array.isArray(bk.services) ? bk.services.map(s => typeof s === 'string' ? s : s.name).join(', ') : pick(bk, 'service', 'serviceName');
        const past = when && new Date(when) < new Date(new Date().toDateString());
        const stage = status === 'cancelled' ? 0 : past ? 4 : 1;
        const ref = pick(bk, 'ref', 'id', 'reference');
        return `<div class="gg-row"><span class="ic">${icon('calendar')}</span><div><strong>${esc(svc || 'Fitment')}</strong><span class="small">${when ? esc(fmt(when)) : ''}${time ? ' · ' + esc(time) : ''}${bk.car ? ' · ' + esc(typeof bk.car === 'string' ? bk.car : bk.car.label) : ''}</span><div class="mt-1"><span class="status ${status === 'cancelled' ? 'cancelled' : past ? 'done' : ''}">${status === 'cancelled' ? 'Cancelled' : past ? 'Completed' : /pending/.test(status) ? 'Awaiting confirmation' : 'Confirmed'}</span> <span class="mono tiny muted">${esc(ref)}</span></div>
          ${status !== 'cancelled' ? `<div class="track" aria-label="Progress">${[1, 2, 3, 4].map(i => `<i class="${i <= stage ? 'on' : ''}"></i>`).join('')}</div><div class="track-l"><span>Booked</span><span>Checked in</span><span>In the bay</span><span>Done</span></div>` : ''}</div>
          <div class="flex">${status !== 'cancelled' && !past ? `<a class="btn btn-ghost btn-sm" href="book.html?reschedule=${encodeURIComponent(ref)}">Reschedule</a><button class="btn btn-ghost btn-sm" data-cancel="${esc(ref)}">Cancel</button>` : `<a class="btn btn-dark btn-sm" href="book.html">Book again</a>`}</div></div>`;
      }).join('') : `<div class="empty"><p class="mb-2">No bookings yet. A fitment takes under two minutes to book.</p><a class="btn btn-dark btn-sm" href="book.html">Book a fitment</a></div>`}
    </section>

    <section class="gg-sec" id="tryons">
      <div class="flex between flex-wrap mb-2"><h2 class="h3">Saved try-ons</h2><a class="btn btn-ghost btn-sm" href="visualise.html">${icon('camera')} New try-on</a></div>
      ${tryons.length ? `<div class="tryon-grid">${tryons.map((t, i) => `<figure data-tilt="5">${t.img ? `<img src="${esc(t.img)}" alt="Try-on: ${esc(t.wheel || 'wheels')} on ${esc(t.car || 'my car')}">` : ''}<figcaption>${esc(t.wheel || 'Wheel try-on')}${t.size ? ' · ' + esc(t.size) + '"' : ''}<br><span class="muted small">${esc(t.car || '')}${t.at ? ' · ' + esc(fmt(t.at)) : ''}</span><div class="flex mt-1"><a class="btn btn-dark btn-sm" href="book.html?service=wheel-fitment">Book this set</a><button class="icon-btn" data-del-try="${i}" aria-label="Delete try-on">${icon('trash')}</button></div></figcaption></figure>`).join('')}</div>` : `<div class="empty"><p class="mb-2">Upload a side photo of your car and try wheels that actually fit.</p><a class="btn btn-dark btn-sm" href="visualise.html">Visualise on my car</a></div>`}
    </section>

    <section class="gg-sec" id="quotes">
      <div class="flex between flex-wrap mb-2"><h2 class="h3">Quote list</h2>${quotes.length ? '<a class="btn btn-primary btn-sm" href="quote.html">Send quote request</a>' : ''}</div>
      ${quotes.length ? quotes.map(q => `<div class="gg-row"><span class="ic">${icon('tag')}</span><div><strong>${esc(q.name || q.key)}</strong><span class="small">${q.qty > 1 ? q.qty + ' × ' : ''}${q.price ? W.money(q.price) : 'Price on request'}</span></div><button class="icon-btn" data-del-q="${esc(q.key)}" aria-label="Remove">${icon('trash')}</button></div>`).join('') : `<div class="empty"><p class="mb-0">Add wheels, tyres or services to a quote from any product page.</p></div>`}
    </section>

    <section class="gg-sec" id="wishlist">
      <div class="flex between flex-wrap mb-2"><h2 class="h3">Wishlist</h2>${wish.length ? '<button class="btn btn-ghost btn-sm" id="gg-wish-clear">Clear all</button>' : ''}</div>
      ${wish.length ? wish.map(x => `<div class="gg-row">${x.img ? `<img src="${esc(x.img)}" alt="" onerror="this.style.visibility='hidden'">` : `<span class="ic">${icon('heart')}</span>`}<div><strong>${esc(x.name)}</strong><span class="small">${x.price ? 'Set of 4 from ' + W.money(x.price) : ''}</span></div><div class="flex">${x.type === 'wheel' ? `<a class="btn btn-dark btn-sm" href="wheel.html?id=${esc(x.id)}">View</a>` : ''}<button class="icon-btn" data-del-w="${esc(x.key)}" aria-label="Remove from wishlist">${icon('trash')}</button></div></div>`).join('') : `<div class="empty"><p class="mb-2">Tap the heart on any wheel to save it here.</p><a class="btn btn-dark btn-sm" href="wheels.html">Browse wheels</a></div>`}
    </section>`;
    W.reveal(main); window.WFFX && WFFX.tilt(main);
  }

  main.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.use) { const c = W.garage.saved().find(x => x.id === t.dataset.use); W.garage.set(c); W.toast(`${c.label} is now active`, { icon: 'car' }); render(); }
    if (t.dataset.delCar) { W.garage.remove(t.dataset.delCar); render(); }
    if (t.dataset.delTry) { const a = W.store.get('tryons', []); a.splice(+t.dataset.delTry, 1); W.store.set('tryons', a); render(); }
    if (t.dataset.delQ) { W.quote.remove(t.dataset.delQ); render(); }
    if (t.dataset.delW) { W.wish.remove(t.dataset.delW); render(); }
    if (t.id === 'gg-wish-clear') { W.wish.clear(); render(); }
    if (t.dataset.cancel) {
      const ref = t.dataset.cancel;
      const m = W.modal(`<span class="eyebrow">Cancel booking</span><h2 class="h3 mb-2">Cancel ${esc(ref)}?</h2><p>Your bay will be released. You can rebook any time.</p><div class="flex flex-wrap"><button class="btn btn-primary" id="cx-yes">Yes, cancel</button><button class="btn btn-ghost" data-close>Keep it</button></div>`);
      m.querySelector('#cx-yes').addEventListener('click', () => { const a = W.store.get('bookings', []); a.forEach(b => { if ((b.ref || b.id || b.reference) === ref) b.status = 'cancelled'; }); W.store.set('bookings', a); W.closeLayer(m); W.toast('Booking cancelled'); render(); });
    }
  });
  // scrollspy
  window.addEventListener('scroll', () => { let cur = 'cars'; document.querySelectorAll('.gg-sec').forEach(s => { if (s.getBoundingClientRect().top < 160) cur = s.id; }); nav.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur)); }, { passive: true });
  document.addEventListener('wf:car', render);
  user(); render();
})();
