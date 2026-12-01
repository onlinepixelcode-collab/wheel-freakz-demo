/* Packages page */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, FX = window.ShopFX;
  const $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money, reduce = WF.reduce;
  const PK = D.packages;
  const ADDS = [{ k: 'tpms', label: 'TPMS sensors', p: 3450 }, { k: 'locks', label: 'Locking nuts', p: 650 }, { k: 'paint', label: 'Caliper paint', p: 2450 }];
  const chosen = {};   // pkg id -> Set of addon keys
  let make = 'All';

  const makes = ['All', ...new Set(PK.map(p => p.make))];
  $('#make-filter').innerHTML = makes.map(m => `<button class="chip ${m === make ? 'is-active' : ''}" aria-pressed="${m === make}" data-make="${esc(m)}">${esc(m)} <span class="count">${m === 'All' ? PK.length : PK.filter(p => p.make === m).length}</span></button>`).join('');
  $('#make-filter').addEventListener('click', e => { const b = e.target.closest('[data-make]'); if (!b) return; make = b.dataset.make; document.querySelectorAll('[data-make]').forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); }); render(); });

  function fit(p) {
    const car = WF.garage.get(); if (!car) return null;
    const w = p.wheel && D.allWheels.find(x => x.id === p.wheel);
    const sameModel = car.make === p.make && p.car.toLowerCase().includes(car.model.toLowerCase().split(' ')[0]);
    if (w) { const f = WF.fitInfo(w); return { ok: f.status === 'fits', why: f.status === 'fits' ? `Wheel fits your ${car.short}` : (f.reason || 'Wheel doesn’t fit your car') }; }
    const ts = F.parseTyre(p.tyreSize);
    const tyreOK = ts && F.parseTyre(car.front.tyre)?.d === ts.d;
    return { ok: sameModel || tyreOK, why: sameModel || tyreOK ? `Tyres suit your ${car.short}` : `Built for the ${p.car}` };
  }
  function price(p) { return p.price + [...(chosen[p.id] || [])].reduce((a, k) => a + ADDS.find(x => x.k === k).p, 0); }

  function render() {
    const car = WF.garage.get();
    $('#pk-car').textContent = car ? `Checking: ${car.label}` : 'Add your car';
    $('#pk-title').textContent = car ? `Packages vs your ${car.short}` : 'Pick your car';
    let list = PK.filter(p => make === 'All' || p.make === make);
    if (car) list = list.filter(p => (fit(p) || {}).ok);
    if (car && !list.length) { $('#pk-list').innerHTML = `<div class="empty nofit"><h3 class="h4">No ready-made package for your ${esc(car.short)} yet</h3><p class="small">We build wheel and tyre packages to order for your exact fitment.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-primary" href="quote.html">Get a package quote</a><button class="btn btn-ghost" data-open-garage>Change car</button></div></div>`; return; }
    $('#pk-list').innerHTML = list.map((p, i) => {
      const w = p.wheel && D.allWheels.find(x => x.id === p.wheel);
      const t = D.tyres.find(x => x.id === p.tyre);
      const f = fit(p);
      const media = w ? (w.real ? WF.studio(w.render, `${w.name} wheel`, w.img) : WF.typeStudio(w)) : WF.studio(`assets/img/renders/tyre-${t.id}.png`, `${t.brand} ${t.name}`, 'assets/img/renders/tyre-generic.png', 'is-tyre');
      return `<article class="pk" data-reveal>
        <div class="pk-media">${media}${w ? `<img class="pk-tyre" src="assets/img/renders/tyre-${t.id}.png" alt="" onerror="this.remove()">` : ''}</div>
        <div class="pk-body">
          <span class="pk-num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
          <span class="wall" style="color:var(--red-ink)">${esc(p.car)}</span>
          <h3 class="h3">${esc(p.title)}</h3>
          ${f ? `<span class="badge ${f.ok ? 'badge-fit' : 'badge-nofit'}" style="align-self:flex-start">${f.ok ? icon('check') : icon('info')} ${esc(f.why)}</span>` : ''}
          <div class="pk-items">
            <div><div class="k">Wheels</div><div class="v">${w ? `<a class="text-link" href="wheel.html?id=${w.id}">${esc(w.brand === 'Wheel Freakz Select' ? w.name : w.brand + ' ' + w.name)}</a> ${p.size}"` : esc(p.wheelNote)}</div></div>
            <div><div class="k">Tyres</div><div class="v"><a class="text-link" href="tyre.html?id=${t.id}">${esc(t.brand)} ${esc(t.name)}</a></div></div>
            <div><div class="k">Size</div><div class="v mono">${esc(p.tyreSize)}</div></div>
          </div>
          <div class="pk-includes">${['Mounted', 'Balanced', 'Hub rings', 'Fitted', 'Torque check'].map(x => `<span class="badge">${icon('check')} ${x}</span>`).join('')}</div>
          <div class="f-chips" role="group" aria-label="Add-ons">${ADDS.map(a => { const on = (chosen[p.id] || new Set()).has(a.k); return `<button class="chip ${on ? 'is-active' : ''}" aria-pressed="${on}" data-add="${a.k}" data-pk="${p.id}">${on ? '✓' : '+'} ${a.label} <span class="count">${money(a.p)}</span></button>`; }).join('')}</div>
          <div class="pk-price"><span class="price" data-pk-price="${p.id}" data-v="${price(p)}">${money(price(p))}</span><span class="strike">${money(p.was + (price(p) - p.price))}</span><span class="pk-save">Save ${money(p.was - p.price)}</span></div>
          <div class="flex flex-wrap"><button class="btn btn-primary" data-buy="${p.id}">${icon('quote')} Add package to quote</button><a class="btn btn-dark" href="book.html?package=${p.id}">${icon('calendar')} Book fitment</a>${w ? `<a class="btn btn-ghost" href="visualise.html?wheel=${w.id}">${icon('camera')} Try on my car</a>` : ''}</div>
        </div>
      </article>`;
    }).join('') || `<div class="empty">No packages for that make yet — <a class="text-link" href="quote.html">ask for one</a>.</div>`;
    WF.reveal($('#pk-list'));
  }
  $('#pk-list').addEventListener('click', e => {
    const a = e.target.closest('[data-add]');
    if (a) {
      const s = chosen[a.dataset.pk] = chosen[a.dataset.pk] || new Set();
      s.has(a.dataset.add) ? s.delete(a.dataset.add) : s.add(a.dataset.add);
      const on = s.has(a.dataset.add); a.classList.toggle('is-active', on); a.setAttribute('aria-pressed', on);
      a.firstChild.textContent = (on ? '✓' : '+') + ' ' + ADDS.find(x => x.k === a.dataset.add).label + ' ';
      const p = PK.find(x => x.id === a.dataset.pk);
      FX.tween(document.querySelector(`[data-pk-price="${p.id}"]`), price(p), money);
      document.querySelector(`[data-pk-price="${p.id}"]`).nextElementSibling.textContent = money(p.was + (price(p) - p.price));
      return;
    }
    const b = e.target.closest('[data-buy]');
    if (b) {
      const p = PK.find(x => x.id === b.dataset.buy);
      const extras = [...(chosen[p.id] || [])].map(k => ADDS.find(x => x.k === k).label);
      WF.quote.add({ key: 'pkg:' + p.id + ':' + extras.join(','), type: 'package', id: p.id, name: `${p.title} package`, price: price(p), qty: 1, img: p.wheel ? (D.allWheels.find(x => x.id === p.wheel) || {}).render : `assets/img/renders/tyre-${p.tyre}.png`, meta: `${p.tyreSize} · fitted & balanced${extras.length ? ' · ' + extras.join(', ') : ''} · demo pricing` });
      WF.toast(`${esc(p.title)} package added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' });
    }
  });

  render();
  document.addEventListener('wf:car', render);
  // hero wheel spins with scroll + drag
  const hw = $('#pk-hero-wheel');
  hw.style.pointerEvents = 'auto'; hw.style.cursor = 'grab'; hw.draggable = false;
  const sp = FX.spin(hw);
  window.addEventListener('DOMContentLoaded', () => {
    if (!window.gsap || !window.ScrollTrigger || reduce) return;
    ScrollTrigger.create({ trigger: '.pk-hero', start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => sp.set(s.progress * 240) });
    gsap.from('#pk-hero-wheel', { x: 300, opacity: 0, duration: 1.6, ease: 'expo.out' });
  });
})();
