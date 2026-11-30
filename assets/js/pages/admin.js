(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s), esc = W.esc, icon = W.icon;
  const today = new Date(); const iso = d => d.toISOString().slice(0, 10);
  const dateEl = $('#ad-date'); dateEl.value = iso(today);
  // demo bookings (clearly labelled) — generated relative to the chosen day
  const DEMO = [
    { bay: 0, start: 9, dur: 1.5, svc: 'Wheel Fitment', car: 'VW Golf 7 R', who: 'Demo customer' },
    { bay: 1, start: 9.5, dur: 4, svc: 'Suspension — coilovers', car: 'Audi A3', who: 'Demo customer' },
    { bay: 2, start: 10, dur: 1, svc: 'Tyre Fitment', car: 'Toyota Hilux', who: 'Demo customer' },
    { bay: 0, start: 11.5, dur: 2, svc: 'Brakes', car: 'BMW F80 M3', who: 'Demo customer' },
    { bay: 2, start: 13, dur: .75, svc: 'Wheel Spacers', car: 'BMW M140i', who: 'Demo customer' },
    { bay: 0, start: 14.5, dur: 1.5, svc: 'Wheel Fitment', car: 'Toyota GR Supra', who: 'Demo customer' },
    { bay: 2, start: 15, dur: 1, svc: 'Balancing', car: 'VW Polo GTI', who: 'Demo customer' },
  ];
  const real = () => W.store.get('bookings', []);
  const tm = h => `${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? String(Math.round((h % 1) * 60)).padStart(2, '0') : '00'}`;
  const parseT = t => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? +m[1] + +m[2] / 60 : 9; };
  const svcName = b => Array.isArray(b.services) ? b.services.map(s => typeof s === 'string' ? s : s.name).join(', ') : (b.service || b.serviceName || 'Fitment');
  function jobsFor(day) {
    const r = real().filter(b => (b.date || '').slice(0, 10) === day && b.status !== 'cancelled').map((b, i) => ({ bay: (b.bay != null ? b.bay : i) % 3, start: parseT(b.time), dur: (b.mins || b.duration || 90) / 60, svc: svcName(b), car: typeof b.car === 'string' ? b.car : (b.car && b.car.label) || '', who: (b.details && b.details.name) || b.name || 'Online booking', ref: b.ref || b.id }));
    const dow = new Date(day).getDay();
    const demo = dow === 0 ? [] : DEMO.filter(j => dow !== 6 || j.start < 14).map(j => ({ ...j, demo: true }));
    return r.concat(demo);
  }
  function kpis() {
    const day = dateEl.value, jobs = jobsFor(day);
    const hrs = jobs.reduce((s, j) => s + j.dur, 0), cap = new Date(day).getDay() === 6 ? 18 : 24;
    const leads = W.store.get('leads', []).length + W.store.get('ai_leads', []).length;
    $('#ad-kpis').innerHTML = [
      ['Jobs today', jobs.length, `${jobs.filter(j => !j.demo).length} online · ${jobs.filter(j => j.demo).length} demo`],
      ['Bay utilisation', Math.min(100, Math.round(hrs / cap * 100)) + '%', `${hrs.toFixed(1)} of ${cap} bay-hours`],
      ['Open leads', leads, 'Contact form + Ask Freakz'],
      ['Quote requests', W.store.get('quotes', []).filter(x => (x.status || 'New') === 'New').length, `${W.store.get('quotes', []).length} total · this browser`],
    ].map(([k, v, s]) => `<div class="kpi" data-tilt="5"><div class="k">${k}</div><div class="v">${v}</div><div class="s">${s}</div></div>`).join('');
  }
  function cal() {
    const day = dateEl.value, jobs = jobsFor(day), open = new Date(day).getDay() === 0;
    const hours = []; for (let h = 9; h < 17; h++) hours.push(h);
    $('#p-cal').innerHTML = open ? `<div class="empty"><h3 class="h3">Closed on Sundays.</h3><p>Pick another day.</p></div>` : `
      <div class="flex between flex-wrap mb-2"><h2 class="h3">Bays · ${esc(W.fmtDate(day))}</h2><div class="flex flex-wrap"><span class="badge badge-red">Online booking</span><span class="badge badge-ink">Demo</span><a class="btn btn-primary btn-sm" href="book.html">${icon('plus')} New booking</a></div></div>
      <div style="overflow-x:auto" data-drag><div class="bays" style="grid-template-rows:auto repeat(${hours.length}, 54px)">
        <div class="h"></div><div class="h">Bay 1</div><div class="h">Bay 2</div><div class="h">Bay 3</div>
        ${hours.map((h, i) => `<div class="t" style="grid-row:${i + 2};grid-column:1">${tm(h)}</div>`).join('')}
        ${[0, 1, 2].map(b => `<div class="col" style="grid-row:2 / span ${hours.length};grid-column:${b + 2}">${jobs.filter(j => j.bay === b).map(j => `<div class="job ${j.demo ? 'demo' : ''}" style="top:${(j.start - 9) * 54 + 3}px;height:${Math.max(30, j.dur * 54 - 6)}px" title="${esc(j.svc)} — ${esc(j.car)}">${esc(j.svc)}<small>${tm(j.start)} · ${esc(j.car)}${j.demo ? ' · demo' : ''}</small></div>`).join('')}</div>`).join('')}
      </div></div>
      <h3 class="h4 mt-4 mb-2">All online bookings (this browser)</h3>
      ${real().length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Date</th><th>Time</th><th>Service</th><th>Car</th><th>Status</th></tr></thead><tbody>${real().map(b => `<tr><td class="mono">${esc(b.ref || b.id || '')}</td><td>${esc((b.date || '').slice(0, 10))}</td><td class="mono">${esc(b.time || '')}</td><td>${esc(svcName(b))}</td><td>${esc(typeof b.car === 'string' ? b.car : (b.car && b.car.label) || '')}</td><td>${esc(b.status || 'confirmed')}</td></tr>`).join('')}</tbody></table></div>` : `<p class="small">No online bookings yet in this browser — make one on <a class="text-link" href="book.html">Book a fitment</a> and it appears here and on the bay plan.</p>`}`;
    window.WFFX && WFFX.drag($('#p-cal'));
  }
  function prod() {
    const stock = W.store.get('admin_stock', {});
    const rows = D.allWheels.map(w => ({ id: w.id, name: `${w.brand} ${w.name}`, cat: 'Wheel', sizes: [...new Set(w.sizes.map(s => s.d))].join('/') + '"', price: W.minPrice(w), on: stock[w.id] != null ? stock[w.id] : w.stock === 'in' }))
      .concat(D.tyres.map(t => ({ id: t.id, name: `${t.brand} ${t.name}`, cat: 'Tyre', sizes: `${t.rims[0]}–${t.rims[1]}"`, price: t.base, on: stock[t.id] != null ? stock[t.id] : true })));
    $('#p-prod').innerHTML = `<div class="flex between flex-wrap mb-2"><h2 class="h3">Products &amp; stock</h2><div class="flex flex-wrap"><input class="input" id="pq" placeholder="Filter products…" style="width:260px" aria-label="Filter products"><span class="demo-note">Demo pricing</span></div></div>
      <div class="table-wrap"><table class="tbl"><thead><tr><th>Product</th><th>Type</th><th>Sizes</th><th>From</th><th>In stock</th></tr></thead><tbody id="ptb">${rows.map(r => `<tr data-n="${esc(r.name.toLowerCase())}"><td><strong style="color:var(--text)">${esc(r.name)}</strong></td><td>${r.cat}</td><td class="mono">${esc(r.sizes)}</td><td class="mono">${W.money(r.price)}</td><td><button class="switch" role="switch" aria-checked="${r.on}" data-sw="${r.id}" aria-label="In stock: ${esc(r.name)}"></button></td></tr>`).join('')}</tbody></table></div>`;
    $('#pq').addEventListener('input', e => { const q = e.target.value.toLowerCase(); document.querySelectorAll('#ptb tr').forEach(tr => { tr.hidden = !tr.dataset.n.includes(q); }); });
    $('#ptb').addEventListener('click', e => { const s = e.target.closest('[data-sw]'); if (!s) return; const v = s.getAttribute('aria-checked') !== 'true'; s.setAttribute('aria-checked', v); const st = W.store.get('admin_stock', {}); st[s.dataset.sw] = v; W.store.set('admin_stock', st); W.toast(v ? 'Marked in stock' : 'Marked out of stock'); });
  }
  function fit() {
    const V = window.WF_VEHICLES || [];
    const makes = V.map(m => m.make);
    let g = 0; V.forEach(m => m.models.forEach(x => g += x.gens.length));
    $('#p-fit').innerHTML = `<div class="flex between flex-wrap mb-2"><h2 class="h3">Fitment database</h2><span class="small">${V.length} makes · ${V.reduce((s, m) => s + m.models.length, 0)} models · ${g} generations</span></div>
      <div class="flex flex-wrap mb-2"><select class="select" id="fm" style="width:auto" aria-label="Make">${makes.map(m => `<option>${esc(m)}</option>`).join('')}</select><span class="demo-note">Compiled reference data — verify before fitting</span></div><div id="ftb"></div>`;
    const draw = () => { const mk = V.find(m => m.make === $('#fm').value); $('#ftb').innerHTML = `<div class="table-wrap"><table class="tbl"><thead><tr><th>Model</th><th>Gen</th><th>Years</th><th>PCD</th><th>CB</th><th>Thread</th><th>OEM front</th><th>ET range</th><th>Notes</th></tr></thead><tbody>${mk.models.flatMap(md => md.gens.map(x => `<tr><td><strong style="color:var(--text)">${esc(md.model)}</strong></td><td class="mono">${esc(x.code)}</td><td class="mono">${x.years.join('–')}</td><td class="mono">${esc(x.pcd)}</td><td class="mono">${x.cb}</td><td class="mono">${esc(x.thread)}</td><td class="mono">${esc(x.oem[0].f[0])}</td><td class="mono">${x.et.join('–')}</td><td class="small">${esc(x.notes || '')}</td></tr>`)).join('')}</tbody></table></div>`; };
    $('#fm').value = 'BMW'; $('#fm').addEventListener('change', draw); draw();
  }
  function quoteReqs() {
    const R = W.store.get('quotes', []);
    const carTxt = r => typeof r.car === 'string' ? r.car : (r.car && r.car.label) || r.carText || '';
    const itemsTxt = r => (r.items || []).map(i => `${i.qty || 1} × ${esc(i.name || i.key)}`).join('<br>') || '<span class="muted">No items</span>';
    const STAT = ['New', 'Quoted', 'Won', 'Lost'];
    return `<div class="flex between flex-wrap mb-2"><h2 class="h3">Quote requests</h2><span class="demo-note">Saved in this browser — connect a back end for live requests</span></div>
      ${R.length ? `<div class="table-wrap mb-4"><table class="tbl"><thead><tr><th>Ref</th><th>Received</th><th>Customer</th><th>Car</th><th>Items &amp; needs</th><th>Fitment</th><th>Preferred</th><th>Estimate</th><th>Status</th></tr></thead><tbody>${R.map((r, i) => `<tr><td class="mono">${esc(r.ref || '')}</td><td class="mono">${esc(String(r.created ? new Date(r.created).toISOString() : '').slice(0, 10))}</td><td><strong style="color:var(--text)">${esc(r.name || '—')}</strong><br><span class="small">${r.phone ? `<a class="text-link" href="tel:${esc(r.phone)}">${esc(r.phone)}</a>` : ''}${r.email ? ` · ${esc(r.email)}` : ''}<br>Prefers ${esc(({ whatsapp: 'WhatsApp', call: 'a call', email: 'email' })[String(r.contact || r.reply || 'whatsapp').toLowerCase()] || r.contact)}</span></td><td class="small">${esc(carTxt(r))}</td><td class="small">${itemsTxt(r)}${(r.needs || []).length ? `<br><span class="muted">+ ${esc(r.needs.join(', '))}</span>` : ''}${r.notes ? `<br><em>${esc(r.notes)}</em>` : ''}</td><td class="small">${esc((r.fitment || []).join(', ') || '—')}</td><td class="small">${esc([r.date, r.time || r.when].filter(Boolean).join(' · ') || 'Flexible')}</td><td class="mono" style="white-space:nowrap">${r.estimate ? W.money(r.estimate) : '—'}<br><span class="tiny muted">demo</span></td><td><select class="select" data-qstat="${i}" aria-label="Status of ${esc(r.ref || 'quote')}" style="min-height:38px;width:auto">${STAT.map(x => `<option ${x === (r.status === 'Sent' ? 'New' : r.status || 'New') ? 'selected' : ''}>${x}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>`
        : '<div class="empty mb-4"><p class="mb-0">No quote requests in this browser yet. Send one from <a class="text-link" href="quote.html">My quote</a> and it appears here.</p></div>'}`;
  }
  function leads() {
    const L = W.store.get('leads', []).map(l => ({ ...l, src: l.source || 'Contact form' })).concat(W.store.get('ai_leads', []).map(l => ({ ...l, src: 'Ask Freakz' })));
    const q = W.quote.all();
    $('#p-leads').innerHTML = quoteReqs() + `<div class="grid g-2"><div><h2 class="h3 mb-2">Leads</h2>${L.length ? L.map(l => `<div class="card mb-2"><div class="flex between"><strong style="color:var(--text)">${esc(l.name || 'Website visitor')}</strong><span class="badge">${esc(l.src)}</span></div><p class="small mt-1 mb-1">${esc(l.msg || l.summary || l.text || '')}</p><div class="flex flex-wrap small">${l.phone ? `<a class="text-link" href="tel:${esc(l.phone)}">${esc(l.phone)}</a>` : ''}${l.car ? `<span>${esc(l.car)}</span>` : ''}${l.at ? `<span class="muted">${esc(W.fmtDate(l.at))}</span>` : ''}</div></div>`).join('') : '<div class="empty"><p class="mb-0">No leads in this browser yet. Leads from the contact form and Ask Freakz hand-overs land here.</p></div>'}</div>
      <div><h2 class="h3 mb-2">Open quote list <span class="small muted" style="text-transform:none">(not yet sent)</span></h2>${q.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead><tbody>${q.map(x => `<tr><td>${esc(x.name || x.key)}</td><td class="mono">${x.qty || 1}</td><td class="mono">${x.price ? W.money(x.price) : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><p class="mb-0">No quote items yet.</p></div>'}</div></div>`;
  }
  function cust() {
    const u = W.store.get('user', null), bk = W.store.get('bookings', []);
    const people = new Map();
    if (u) people.set(u.email, { name: u.name, email: u.email, phone: u.phone || '', jobs: 0 });
    bk.forEach(b => { const d = b.details || b; const k = d.email || d.phone || d.name; if (!k) return; const p = people.get(k) || { name: d.name, email: d.email || '', phone: d.phone || '', jobs: 0 }; p.jobs++; people.set(k, p); });
    W.store.get('leads', []).forEach(l => { const k = l.email || l.phone; if (k && !people.has(k)) people.set(k, { name: l.name, email: l.email, phone: l.phone, jobs: 0 }); });
    const arr = [...people.values()];
    $('#p-cust').innerHTML = `<h2 class="h3 mb-2">Customers</h2>${arr.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Bookings</th></tr></thead><tbody>${arr.map(p => `<tr><td><strong style="color:var(--text)">${esc(p.name || '—')}</strong></td><td>${esc(p.email || '—')}</td><td class="mono">${esc(p.phone || '—')}</td><td class="mono">${p.jobs}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><p class="mb-0">Customers appear here from accounts, bookings and contact-form leads on this browser.</p></div>'}`;
  }
  function rep() {
    // demo weekly series (clearly labelled)
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], jobs = [9, 11, 8, 12, 14, 10];
    const max = Math.max(...jobs), w = 520, h = 220, pad = 30, step = (w - pad * 2) / (days.length - 1);
    const pts = jobs.map((v, i) => [pad + i * step, h - pad - (v / max) * (h - pad * 2)]);
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const svcs = D.services.slice(0, 6).map((s, i) => [s.name, [34, 22, 14, 12, 10, 8][i]]);
    $('#p-rep').innerHTML = `<div class="flex between flex-wrap mb-2"><h2 class="h3">Reports</h2><span class="badge badge-demo">Demo figures — connect the booking back end for live data</span></div>
      <div class="ad-charts"><div class="card chart"><div class="label mb-2">Jobs per day (demo week)</div><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Line chart of demo jobs per day">${[0, .5, 1].map(f => `<line x1="${pad}" x2="${w - pad}" y1="${h - pad - f * (h - pad * 2)}" y2="${h - pad - f * (h - pad * 2)}" stroke="var(--line)"/>`).join('')}<path d="${path} L${pts[pts.length - 1][0]} ${h - pad} L${pad} ${h - pad} Z" fill="var(--red-soft)"/><path d="${path}" fill="none" stroke="var(--red)" stroke-width="3" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:adDraw 1.6s cubic-bezier(.22,1,.36,1) forwards"/>${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--card)" stroke="var(--red)" stroke-width="3"><title>${days[i]}: ${jobs[i]} jobs</title></circle><text x="${p[0]}" y="${h - 8}" text-anchor="middle">${days[i]}</text><text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle">${jobs[i]}</text>`).join('')}</svg></div>
      <div class="card"><div class="label mb-2">Job mix (demo %)</div>${svcs.map(([n, v]) => `<div class="bar-row"><span>${esc(n)}</span><span class="tr"><i style="width:${v / 34 * 100}%"></i></span><span class="n">${v}%</span></div>`).join('')}</div></div>
      <style>@keyframes adDraw{to{stroke-dashoffset:0}}</style>`;
  }
  document.getElementById('p-leads').addEventListener('change', e => { const sel = e.target.closest('[data-qstat]'); if (!sel) return; const R = W.store.get('quotes', []); const r = R[+sel.dataset.qstat]; if (!r) return; r.status = sel.value; W.store.set('quotes', R); kpis(); W.toast(`${r.ref} marked ${sel.value}`); });
  const all = () => { kpis(); cal(); prod(); fit(); leads(); cust(); rep(); };
  dateEl.addEventListener('change', () => { kpis(); cal(); });
  const tl = document.querySelector('.ad-tabs'), tabs = [...tl.querySelectorAll('[role=tab]')];
  tabs.forEach(t => t.addEventListener('click', () => tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t; })));
  all();
})();
