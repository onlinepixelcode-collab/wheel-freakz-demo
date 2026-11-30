(function () {
  const W = window.WF, D = window.WF_DATA, C = window.WFC;
  const esc = W.esc, B = W.BASE, money = W.money;
  const root = document.getElementById('cart-root');
  const EXTRAS = ['locknuts', 'tpms', 'valves'].map(id => D.accessories.find(a => a.id === id)).filter(Boolean);
  const getExtras = () => W.store.get('cart_extras', []);
  const getMode = () => W.store.get('cart_mode', 'fit');

  function finishCards() {
    const picks = ['spacer-hc-15', 'locknuts', 'tpms', 'centre-caps'].map(id => D.accessories.find(a => a.id === id)).filter(Boolean);
    const ico = { spacers: 'spacer', locking: 'lock', tpms: 'gauge', caps: 'wheel' };
    return `<section class="finish"><div class="sec-head"><div><span class="eyebrow"><span class="num">02</span> Finish the job</span><h2 class="h2 split">Little things, big difference</h2></div><a class="link-arrow" href="${B}accessories.html">All accessories ${W.icon('arrow')}</a></div>
      <div class="grid" data-stagger>${picks.map(a => `<div class="acc" data-tilt="6"><span class="oi">${W.icon(ico[a.cat] || 'tag')}</span><span class="p-brand">${esc(a.brand)}</span><strong>${esc(a.name)}</strong><span class="small">${esc(a.desc)}</span><div class="flex between mt-1"><span class="price">${money(a.price)}</span><button class="btn btn-dark btn-sm" data-add-cart='${esc(JSON.stringify({ key: 'acc:' + a.id, type: 'accessory', id: a.id, name: a.name, price: a.price, qty: 1, meta: a.desc }))}'>Add</button></div></div>`).join('')}</div></section>`;
  }

  function render() {
    const items = W.cart.all();
    const car = W.garage.get();
    document.getElementById('cart-lead').textContent = items.length ? `${W.cart.count()} item${W.cart.count() > 1 ? 's' : ''} in the pit lane, fit-checked${car ? ` against your ${car.label}` : ''}. Fitting and balancing are on us.` : 'Nothing in the pit lane yet.';
    if (!items.length) {
      root.innerHTML = `<div class="cm-empty">${W.rimSVG(5, 'roller')}<h2 class="h3">Your cart is rolling empty</h2><p class="lead" style="margin:12px auto 24px">Pick your car and we’ll show only wheels and tyres that bolt straight on.</p>
        <div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-primary" href="${B}wheels.html">Shop wheels</a><a class="btn btn-dark" href="${B}tyres.html">Shop tyres</a><a class="btn btn-ghost" href="${B}packages.html">Packages</a></div></div>${finishCards()}`;
      W.reveal(root); C.tilt(root); return;
    }
    const extras = getExtras(), mode = getMode();
    root.innerHTML = `<div class="pit">
      <div>
        <div class="garage-bar">${car ? `<span>${W.icon('car', 'cm-inline-ico')} Checking fit against <strong>${esc(car.label)}</strong> <span class="muted">· ${esc(car.pcd)} · ${esc(car.front.tyre)}</span></span><button class="text-link" data-open-garage>Change car</button>` : `<span>${W.icon('car', 'cm-inline-ico')} Add your car and we’ll check every item fits before you pay.</span><button class="btn btn-dark btn-sm" data-open-garage>Add my car</button>`}</div>
        <div class="lane" id="lane">${items.map(itemHTML).join('')}</div>
        <p class="demo-note mt-3">Demo pricing · prices include 15% VAT</p>
      </div>
      <aside class="sticky-side">
        <div class="cm-receipt" id="receipt">
          <div class="wall mb-2">Job card</div>
          <div class="seg mb-3" role="group" aria-label="Fit or collect">
            <button type="button" data-mode="fit" aria-pressed="${mode === 'fit'}">Fit in our bays</button>
            <button type="button" data-mode="collect" aria-pressed="${mode === 'collect'}">Collect</button>
          </div>
          <div class="cm-line"><span>Items (<span id="r-n">${W.cart.count()}</span>)</span><b id="r-sub">${money(W.cart.total())}</b></div>
          <div class="cm-line"><span>Fitting &amp; balancing</span><b style="color:var(--ok)">${mode === 'fit' ? 'Included' : '—'}</b></div>
          <div class="cm-line"><span>Hub-centric rings</span><b style="color:var(--ok)">Free</b></div>
          <div class="mt-2 mb-2">${EXTRAS.map(x => `<div class="extra"><span><strong style="color:var(--text)">${esc(x.name)}</strong><small>${money(x.price)}</small></span><label class="cm-switch"><input type="checkbox" data-extra="${x.id}" ${extras.includes(x.id) ? 'checked' : ''} aria-label="Add ${esc(x.name)}"><span class="tr"></span></label></div>`).join('')}</div>
          <div class="cm-line"><span>VAT included</span><b id="r-vat">${money(C.vatOf(total()))}</b></div>
          <div class="cm-total"><span class="wall">Total</span><span class="price" id="r-total" data-v="${total()}">${money(total())}</span></div>
          <a class="btn btn-primary btn-lg btn-block mt-3" href="${B}checkout.html" data-magnetic>Checkout ${W.icon('arrow')}</a>
          <a class="btn btn-ghost btn-block mt-2" href="${B}quote.html" id="to-quote">Rather get a quote</a>
          <p class="small mt-3 mb-0">${W.icon('shield', 'cm-inline-ico')} Every set is test-fitted before balancing. Something not right? See <a class="text-link" href="${B}warranty.html">warranty &amp; returns</a>.</p>
        </div>
      </aside>
    </div>${finishCards()}`;
    bind();
    W.reveal(root); C.tilt(root);
    if (window.gsap && !W.reduce) gsap.from('#lane .item', { x: -30, opacity: 0, stagger: .07, duration: .7, ease: 'expo.out' });
  }

  function total() { const ex = getExtras().reduce((s, id) => s + ((EXTRAS.find(x => x.id === id) || {}).price || 0), 0); return W.cart.total() + ex; }

  function itemHTML(it) {
    const fit = C.fitFor(it);
    const href = it.type === 'wheel' ? `${B}wheel.html?id=${it.id}` : it.type === 'tyre' ? `${B}tyre.html?id=${it.id}` : null;
    return `<article class="item" data-key="${esc(it.key)}">
      ${C.thumb(it)}
      <div>
        ${href ? `<a class="name" href="${href}">${esc(it.name)}</a>` : `<span class="name">${esc(it.name)}</span>`}
        <div class="meta">${esc(it.meta || '')} · ${money(it.price)} each</div>
        ${fit ? `<div class="cm-fit ${fit.ok ? 'ok' : 'no'} mt-1">${W.icon(fit.ok ? 'check' : 'alert')}${esc(fit.text)}</div>` : ''}
        <div class="tools"><button data-later>${W.icon('heart')} Save for later</button><button data-del>${W.icon('trash')} Remove</button></div>
      </div>
      <div class="right">
        <div class="cm-qty"><button data-q="-1" aria-label="One less">${W.icon('minus')}</button><output aria-live="polite">${it.qty}</output><button data-q="1" aria-label="One more">${W.icon('plus')}</button></div>
        <span class="lp" data-lp>${money(it.price * it.qty)}</span>
      </div>
    </article>`;
  }

  function refreshTotals() {
    const sub = document.getElementById('r-sub'), tot = document.getElementById('r-total');
    if (!sub) return;
    C.roll(sub, W.cart.total()); C.roll(tot, total());
    document.getElementById('r-vat').textContent = money(C.vatOf(total()));
    document.getElementById('r-n').textContent = W.cart.count();
    const r = document.getElementById('receipt'); r.classList.remove('bump'); void r.offsetWidth; r.classList.add('bump');
  }

  function bind() {
    root.querySelectorAll('.item').forEach(el => {
      const key = el.dataset.key;
      el.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
        const it = W.cart.all().find(x => x.key === key); if (!it) return;
        const q = Math.max(1, it.qty + +b.dataset.q); W.cart.qty(key, q);
        el.querySelector('output').textContent = q;
        C.roll(el.querySelector('[data-lp]'), it.price * q);
        refreshTotals();
      }));
      const removeAnim = done => { if (W.reduce || !el.animate) return done(); el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(60px) rotate(2deg)', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.7,0,.84,0)' }).onfinish = done; };
      el.querySelector('[data-del]').addEventListener('click', () => removeAnim(() => { W.cart.remove(key); W.toast('Removed from cart', { icon: 'trash' }); render(); }));
      el.querySelector('[data-later]').addEventListener('click', () => removeAnim(() => { const it = W.cart.all().find(x => x.key === key); if (it) W.wish.add({ ...it, qty: 1 }); W.cart.remove(key); W.toast('Saved to your wishlist', { icon: 'heart', link: B + 'garage.html#wishlist' }); render(); }));
    });
    root.querySelectorAll('[data-extra]').forEach(c => c.addEventListener('change', () => {
      let ex = getExtras(); ex = c.checked ? [...new Set(ex.concat(c.dataset.extra))] : ex.filter(x => x !== c.dataset.extra);
      W.store.set('cart_extras', ex); refreshTotals();
    }));
    root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { W.store.set('cart_mode', b.dataset.mode); render(); }));
    document.getElementById('to-quote').addEventListener('click', () => { W.cart.all().forEach(it => W.quote.add({ ...it, key: 'q:' + it.key })); });
  }

  document.addEventListener('wf:car', render);
  document.addEventListener('wf:cart', () => { if (!root.querySelector('.item') || W.cart.all().length !== root.querySelectorAll('.item').length) render(); else refreshTotals(); });
  render();
})();
