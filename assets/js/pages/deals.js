/* Deals */
(function () {
  const WF = window.WF, D = window.WF_DATA, F = window.WFFit, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;
  const KIND = { tyre: ['Tyres', 'tyre'], wheel: ['Wheels', 'wheel'], suspension: ['Suspension', 'spring'], brakes: ['Brakes', 'brake'], accessory: ['Accessories', 'spacer'] };
  const H = 3600e3;
  function resolve(d) {
    const car = WF.garage.get();
    if (d.kind === 'tyre') { const t = D.tyres.find(x => x.id === d.ref); const size = car ? car.front.tyre : '225/40 R18'; return t && { name: `${t.brand} ${t.name}`, sub: `From ${money(F.tyrePrice(t, size))} per tyre in ${size}`, link: `tyre.html?id=${t.id}&size=${encodeURIComponent(size)}`, media: WF.studio(`assets/img/renders/tyre-${t.id}.png`, `${t.brand} ${t.name}`, 'assets/img/renders/tyre-generic.png', 'is-tyre') }; }
    if (d.kind === 'wheel') { const w = D.allWheels.find(x => x.id === d.ref); return w && { name: `${w.brand} ${w.name}`, sub: `Set of 4 from ${money(WF.minPrice(w) * 4)}`, link: `wheel.html?id=${w.id}`, media: WF.studio(w.render, `${w.brand} ${w.name}`, w.img || '') }; }
    const src = d.kind === 'suspension' ? D.suspension : d.kind === 'brakes' ? D.brakes : D.accessories;
    const p = src.find(x => x.id === d.ref);
    const page = d.kind === 'suspension' ? 'suspension.html' : d.kind === 'brakes' ? 'brakes.html' : 'accessories.html';
    return p && { name: `${p.brand ? p.brand + ' ' : ''}${p.name}`, sub: `${money(p.price)} · ${p.desc}`, link: page, media: `<div class="ico">${icon(KIND[d.kind][1])}</div>` };
  }
  const fitsDeal = d => d.kind === 'wheel' ? WF.wheelFitsCar(D.allWheels.find(x => x.id === d.ref) || { sizes: [] }) : d.kind === 'tyre' ? WF.tyreFitsCar(D.tyres.find(x => x.id === d.ref) || {}) : true;
  const deals = D.deals.filter(fitsDeal).map(d => ({ ...d, p: resolve(d) })).filter(d => d.p).sort((a, b) => a.ends - b.ends);
  const parts = ms => { ms = Math.max(0, ms); return { d: Math.floor(ms / 864e5), h: Math.floor(ms / H) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 }; };
  const pad = n => String(n).padStart(2, '0');
  const reminders = new Set(WF.store.get('dealReminders', []));

  /* featured */
  const f = deals[0];
  $('#dl-feature').innerHTML = `
    <div class="dl-f-media">${f.p.media}<div class="dl-f-tag">Ends<br>soonest</div></div>
    <div class="dl-f-copy">
      <span class="badge badge-red">${esc(f.badge)}</span>
      <h1 class="mt-2">${esc(f.title)}</h1>
      <p class="lead mt-2">${esc(f.p.name)} — ${esc(f.p.sub)}</p>
      <div class="dl-count" aria-live="off" aria-label="Time left">${['d', 'h', 'm', 's'].map(k => `<div class="dl-unit"><div class="dl-flip" data-u="${k}"><b>00</b></div><span>${{ d: 'Days', h: 'Hours', m: 'Min', s: 'Sec' }[k]}</span></div>`).join('')}</div>
      <div class="dl-f-actions"><a class="btn btn-primary btn-lg" href="${f.p.link}" data-magnetic>Claim the deal</a><button class="btn btn-ghost btn-lg" data-remind="${f.id}">${icon('clock')} ${reminders.has(f.id) ? 'Reminder set' : 'Remind me'}</button></div>
      <p class="demo-note mt-2">Demo offer — confirm in store</p>
      <p class="small mt-2 mb-0"><a class="text-link" href="promotions.html">Looking for promotion prices? Browse Promotions →</a></p>
    </div>`;

  /* filter + list */
  const kinds = [...new Set(deals.map(d => d.kind))];
  $('#dl-filter').innerHTML = `<button aria-pressed="true" data-k="all">All</button>` + kinds.map(k => `<button aria-pressed="false" data-k="${k}">${KIND[k][0]}</button>`).join('');
  $('#dl-list').innerHTML = deals.map(d => `
    <article class="dl-row" data-kind="${d.kind}" data-id="${d.id}">
      <div class="thumb">${d.p.media}</div>
      <div><span class="badge">${esc(d.badge)}</span><h3>${esc(d.title)}</h3><div class="ref">${esc(d.p.name)}</div></div>
      <div class="tmini" data-t="${d.id}"><small>Ends in</small><span>—</span></div>
      <div class="acts"><button class="icon-btn ${reminders.has(d.id) ? 'is-on' : ''}" data-remind="${d.id}" aria-label="Remind me about this deal">${icon('clock')}</button><a class="btn btn-dark btn-sm" href="${d.p.link}">View deal</a></div>
      <i class="bar" data-bar="${d.id}"></i>
    </article>`).join('');
  $('#dl-filter').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; document.querySelectorAll('#dl-filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); document.querySelectorAll('.dl-row').forEach(r => r.classList.toggle('hide', b.dataset.k !== 'all' && r.dataset.kind !== b.dataset.k)); });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-remind]'); if (!b) return;
    const id = b.dataset.remind; const d = deals.find(x => x.id === id);
    if (reminders.has(id)) { reminders.delete(id); WF.toast('Reminder removed', { icon: 'clock' }); } else { reminders.add(id); WF.toast(`We’ll remind you before “${esc(d.badge)}” ends`, { icon: 'clock' }); }
    WF.store.set('dealReminders', [...reminders]);
    document.querySelectorAll(`[data-remind="${id}"]`).forEach(x => { x.classList.toggle('is-on', reminders.has(id)); if (x.classList.contains('btn')) x.innerHTML = `${icon('clock')} ${reminders.has(id) ? 'Reminder set' : 'Remind me'}`; });
  });

  /* ticking */
  const prev = {};
  function tick() {
    const now = Date.now(), p = parts(f.ends - now);
    ['d', 'h', 'm', 's'].forEach(k => { const el = document.querySelector(`.dl-flip[data-u="${k}"]`); const v = pad(p[k]); if (prev[k] !== v) { el.innerHTML = `<b>${v}</b>`; if (prev[k] !== undefined && !WF.reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } prev[k] = v; } });
    deals.forEach(d => {
      const left = d.ends - now, q = parts(left);
      const el = document.querySelector(`[data-t="${d.id}"]`);
      el.classList.toggle('urgent', left < 72 * H);
      el.querySelector('span').textContent = left <= 0 ? 'Ended' : q.d ? `${q.d}d ${pad(q.h)}h ${pad(q.m)}m` : `${pad(q.h)}:${pad(q.m)}:${pad(q.s)}`;
      const span = 14 * 24 * H; document.querySelector(`[data-bar="${d.id}"]`).style.width = Math.max(2, Math.min(100, left / span * 100)) + '%';
    });
  }
  tick(); setInterval(tick, 1000);
})();
