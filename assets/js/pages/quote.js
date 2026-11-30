/* My quote — the site's only "commerce" flow. Quote requests, never orders: no payment is taken. */
(function () {
  const W = window.WF, D = window.WF_DATA, C = window.WFC;
  const esc = W.esc, B = W.BASE, money = W.money;
  const $ = s => document.querySelector(s);
  const NEEDS = [['Wheels', 'wheel'], ['Tyres', 'tyre'], ['Wheel & tyre package', 'package'], ['Coilovers', 'spring'], ['Lowering springs', 'spring'], ['Shocks', 'shock'], ['Big brakes', 'brake'], ['Spacers', 'spacer'], ['Service', 'service'], ['Custom build', 'build']];
  const FIT = [
    { k: 'fitted', label: 'Fitted & balanced', note: 'Mounted, balanced and torqued in our bays', on: true },
    { k: 'alignment', label: 'Wheel alignment', note: 'Recommended with new tyres or lowered cars' },
    { k: 'tpms', label: 'TPMS sensors', note: 'Transfer your sensors or fit new ones' },
  ];
  const prof = W.store.get('profile', {});
  const replyOf = c => ({ email: 'Email', call: 'Call', whatsapp: 'WhatsApp' })[c] || 'WhatsApp';
  const st = { car: W.garage.get(), needs: new Set(), fit: new Set(FIT.filter(f => f.on).map(f => f.k)), when: 'Flexible', reply: replyOf(prof.contact), photos: [] };
  const q = new URLSearchParams(location.search);
  if (q.get('need')) q.get('need').split(',').forEach(n => { const m = NEEDS.find(x => x[0].toLowerCase().startsWith(n.toLowerCase())); if (m) st.needs.add(m[0]); });
  ['name', 'phone', 'email'].forEach(k => { if (prof[k]) $('#q-' + k).value = prof[k]; });
  document.querySelectorAll('#reply [data-reply]').forEach(b => b.setAttribute('aria-pressed', b.dataset.reply === st.reply));
  $('#drop-ico').innerHTML = W.icon('camera');
  $('#t-tread').innerHTML = W.treadSVG(30);

  /* ---------- car ---------- */
  function carChip() {
    if (!$('#q-car-chip')) return;
    $('#q-car-chip').innerHTML = st.car ? `<div class="qi">${W.icon('car', 'cm-inline-ico')}<span><strong>${esc(st.car.label)}</strong><span class="small">${esc(st.car.gen)} · ${esc(st.car.pcd)} · ${esc(st.car.front.tyre)}</span></span><button type="button" class="text-link" data-open-garage>Change</button></div>` : '';
  }
  W.vehiclePicker($('#q-picker'), { onCar: car => { st.car = car; carChip(); items(); live(); } });
  carChip();
  document.addEventListener('wf:car', e => { st.car = e.detail; carChip(); items(); live(); });
  $('#q-free').addEventListener('input', live);

  /* ---------- extra needs ---------- */
  $('#needs').innerHTML = NEEDS.map(([n, i]) => `<button type="button" class="chip" data-need="${esc(n)}" aria-pressed="${st.needs.has(n)}">${W.icon(i)} ${esc(n)}</button>`).join('');
  $('#needs').addEventListener('click', e => { const b = e.target.closest('[data-need]'); if (!b) return; const n = b.dataset.need; st.needs.has(n) ? st.needs.delete(n) : st.needs.add(n); b.setAttribute('aria-pressed', st.needs.has(n)); live(); });

  /* ---------- quote list (qty, remove, fit, demo estimate) ---------- */
  const lineFrom = it => (it.price || 0) * (it.qty || 1);
  const estimate = () => W.quote.all().reduce((s, it) => s + lineFrom(it), 0);
  function items() {
    if (!$('#q-items')) return;
    const list = W.quote.all();
    if (!list.length) {
      $('#q-items').innerHTML = `<div class="ql-empty"><p class="mb-2" style="color:var(--text);font-weight:800">Your quote is empty.</p><p class="small">Tap “Add to quote” on any wheel, tyre, package or part — or just tick what you need below and describe it.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-dark btn-sm" href="${B}wheels.html">Browse wheels</a><a class="btn btn-ghost btn-sm" href="${B}tyres.html">Find tyres</a><a class="btn btn-ghost btn-sm" href="${B}packages.html">Packages</a></div></div>`;
      return;
    }
    $('#q-items').innerHTML = `<div class="ql">${list.map(it => {
      const f = C.fitFor(it);
      return `<div class="ql-row" data-k="${esc(it.key)}">${C.thumb(it)}<div><strong>${esc(it.name || it.key)}</strong><span class="small">${esc(it.meta || '')}</span>${f ? `<span class="ql-fit ${f.ok ? 'ok' : 'no'}">${W.icon(f.ok ? 'check' : 'alert')}${esc(f.text)}</span>` : ''}</div>
        <div class="ql-right"><div class="qty" role="group" aria-label="Quantity for ${esc(it.name || 'item')}"><button type="button" data-q="-1" aria-label="Fewer">${W.icon('minus')}</button><output aria-live="polite">${it.qty || 1}</output><button type="button" data-q="1" aria-label="More">${W.icon('plus')}</button></div>
        <span class="ql-price">${it.price ? `from ${money(lineFrom(it))}<br><span class="muted">${it.qty || 1} × ${money(it.price)} · demo</span>` : 'Price on request'}</span><button type="button" class="ql-rm" data-rm>Remove</button></div></div>`;
    }).join('')}</div>
    <div class="ql-est"><div><span class="label">Estimate · from</span><div class="demo-note mt-1 mb-0">Demo pricing — final quote confirmed by the team</div></div><span class="price" id="ql-est" data-v="0">${money(estimate())}</span></div>`;
  }
  $('#q-items').addEventListener('click', e => {
    const row = e.target.closest('[data-k]'); if (!row) return;
    const k = row.dataset.k, it = W.quote.all().find(x => x.key === k); if (!it) return;
    const b = e.target.closest('[data-q]');
    if (b) { W.quote.qty(k, Math.min(12, (it.qty || 1) + +b.dataset.q)); items(); live(); row.isConnected || $(`[data-k="${CSS.escape(k)}"] [data-q="${b.dataset.q}"]`)?.focus(); return; }
    if (e.target.closest('[data-rm]')) { W.quote.remove(k); items(); live(); W.toast(`${esc(it.name || 'Item')} removed from your quote`, { icon: 'trash' }); }
  });
  items();

  /* ---------- fitment options ---------- */
  $('#fit-opts').innerHTML = FIT.map(f => `<button type="button" class="opt" data-fit="${f.k}" aria-pressed="${st.fit.has(f.k)}"><strong>${esc(f.label)}</strong><span class="small">${esc(f.note)}</span></button>`).join('');
  $('#fit-opts').addEventListener('click', e => { const b = e.target.closest('[data-fit]'); if (!b) return; const k = b.dataset.fit; st.fit.has(k) ? st.fit.delete(k) : st.fit.add(k); b.setAttribute('aria-pressed', st.fit.has(k)); live(); });

  /* ---------- date / time / budget / contact ---------- */
  const dateEl = $('#q-date');
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const tmr = new Date(); tmr.setDate(tmr.getDate() + 1); dateEl.min = iso(tmr);
  const mx = new Date(); mx.setDate(mx.getDate() + 120); dateEl.max = iso(mx);
  const dateLabel = () => { if (!dateEl.value) return ''; const d = new Date(dateEl.value + 'T00:00'); return C.dayLabel(d); };
  dateEl.addEventListener('change', () => { const d = dateEl.value ? new Date(dateEl.value + 'T00:00') : null; $('#q-date-msg').innerHTML = d && d.getDay() === 0 ? '<span class="text-red-ink">We’re closed on Sundays — pick another day.</span>' : d && d.getDay() === 6 ? 'Saturdays close at 15:00.' : ''; live(); });
  const budget = $('#budget');
  const fmtB = v => +v <= 0 ? 'Not sure' : +v >= 150000 ? 'R 150 000+' : money(+v);
  budget.addEventListener('input', () => { $('#budget-out').textContent = fmtB(budget.value); live(); });
  $('#budget-out').textContent = fmtB(budget.value);
  const seg = (sel, key) => document.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => { st[key] = b.dataset[key]; document.querySelectorAll(sel).forEach(x => x.setAttribute('aria-pressed', x === b)); live(); }));
  seg('#when [data-when]', 'when'); seg('#reply [data-reply]', 'reply');
  ['#q-notes', '#q-name', '#q-phone', '#q-email'].forEach(s => $(s).addEventListener('input', live));

  /* ---------- photos (kept in the page only; sent by the customer on WhatsApp) ---------- */
  const drop = $('#drop'), file = $('#q-photos');
  const addFiles = fs => [...fs].filter(f => /^image\//.test(f.type)).slice(0, 4 - st.photos.length).forEach(f => { const r = new FileReader(); r.onload = () => { st.photos.push(r.result); thumbs(); live(); }; r.readAsDataURL(f); });
  file.addEventListener('change', () => addFiles(file.files));
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); if (ev === 'drop') addFiles(e.dataTransfer.files); }));
  function thumbs() { $('#thumbs').innerHTML = st.photos.map((p, i) => `<button type="button" data-ph="${i}" aria-label="Remove photo ${i + 1}" style="position:relative"><img src="${p}" alt="Photo ${i + 1}"></button>`).join(''); $('#thumbs').querySelectorAll('[data-ph]').forEach(b => b.addEventListener('click', () => { st.photos.splice(+b.dataset.ph, 1); thumbs(); live(); })); }

  /* ---------- live ticket ---------- */
  const fitLabels = () => FIT.filter(f => st.fit.has(f.k)).map(f => f.label);
  const whenText = () => [dateLabel(), st.when].filter(Boolean).join(' · ');
  function live() {
    if (!$('#q-free')) return;
    const free = $('#q-free').value.trim();
    $('#t-car').textContent = st.car ? `${st.car.year} ${st.car.make} ${st.car.model}` : (free || 'Your car');
    $('#t-sub').textContent = st.car ? `${st.car.gen} · ${st.car.pcd} · CB ${st.car.cb} · ${st.car.front.tyre}${st.car.staggered ? ' / ' + st.car.rear.tyre : ''}` : (free ? 'Described by you' : 'Pick your car to see its fitment');
    const prevNeeds = [...$('#t-needs').children].map(x => x.textContent);
    $('#t-needs').innerHTML = [...st.needs].map(n => `<span style="${prevNeeds.includes(n) ? 'animation:none' : ''}">${esc(n)}</span>`).join('');
    const li = W.quote.all(), n = W.quote.count();
    $('#t-items').textContent = li.length ? `${n} item${n === 1 ? '' : 's'} · ${li.map(x => x.name).join(' · ')}` : '—';
    const est = estimate();
    $('#t-est').textContent = est ? `from ${money(est)} (demo)` : 'Price on request';
    $('#t-fit').textContent = fitLabels().join(' · ') || '—';
    $('#t-when').textContent = whenText() || 'Flexible';
    const name = $('#q-name').value.trim(), phone = $('#q-phone').value.trim();
    $('#t-contact').textContent = name || phone ? `${name || '—'} · ${st.reply}${phone ? ' · ' + phone : ''}` : '—';
    const estEl = $('#ql-est'); if (estEl) C.roll(estEl, est);
    const parts = [!!(st.car || free), st.needs.size > 0 || li.length > 0, !!dateEl.value || st.when !== 'Flexible', name.length > 1, /^(\+27|0)\d{9}$/.test(phone.replace(/[^\d+]/g, ''))];
    const pct = Math.round(parts.filter(Boolean).length / parts.length * 100);
    $('#t-bar').style.width = pct + '%';
    C.roll($('#t-pct'), pct, v => v + '%');
  }
  live();

  /* ---------- submit ---------- */
  $('#qform').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#q-name').value.trim(), phone = $('#q-phone').value.replace(/[^\d+]/g, ''), email = $('#q-email').value.trim();
    const list = W.quote.all();
    const errs = [];
    if (!st.car && !$('#q-free').value.trim()) errs.push('your car');
    if (!st.needs.size && !list.length) errs.push('at least one item or need');
    if (dateEl.value && new Date(dateEl.value + 'T00:00').getDay() === 0) errs.push('a date that isn’t a Sunday');
    if (name.length < 2) errs.push('your name');
    if (!/^(\+27|0)\d{9}$/.test(phone)) errs.push('a valid SA mobile');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('a valid email');
    if (st.reply === 'Email' && !email) errs.push('an email (you chose email)');
    if (!$('#q-popia').checked) errs.push('your OK to contact you');
    $('#q-err').textContent = errs.length ? 'Please add ' + errs.join(', ') + '.' : '';
    if (errs.length) { const t = $('#ticket'); t.animate && t.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 360 }); return; }

    const ref = C.ref('WFQ');
    const carLabel = st.car ? `${st.car.label} (${st.car.gen}, ${st.car.pcd}, ${st.car.front.tyre})` : $('#q-free').value.trim();
    const est = estimate();
    // shape mirrors bookings (ref, date, name, phone, email, contact, status, source, created) so admin can list both
    const rec = {
      ref, type: 'quote', source: 'quote', status: 'New', created: new Date().toISOString(),
      date: dateEl.value || '', time: st.when, car: carLabel, carObj: st.car || null,
      items: list.map(it => ({ key: it.key, type: it.type, id: it.id, name: it.name, qty: it.qty || 1, price: it.price || 0, meta: it.meta || '' })),
      needs: [...st.needs], fitment: fitLabels(), budget: +budget.value || 0, estimate: est,
      notes: $('#q-notes').value.trim(), photos: st.photos.length, name, phone, email, contact: st.reply.toLowerCase(),
    };
    const all = W.store.get('quotes', []); all.unshift(rec); W.store.set('quotes', all.slice(0, 50));
    W.store.set('profile', { ...W.store.get('profile', {}), name, phone, email, contact: st.reply.toLowerCase() });

    const lines = [
      `Hi Wheel Freakz, quote request ${ref}`,
      `Car: ${carLabel}`,
      rec.items.length ? 'Items:\n' + rec.items.map(i => `• ${i.qty} × ${i.name}${i.price ? ` (from ${money(i.price)} each, demo price)` : ''}`).join('\n') : '',
      rec.needs.length ? `Also need: ${rec.needs.join(', ')}` : '',
      `Fitment: ${rec.fitment.join(', ') || 'None selected'}`,
      `Preferred date: ${whenText() || 'Flexible'}`,
      rec.budget ? `Budget: ${fmtB(rec.budget)}` : '',
      est ? `Website estimate: from ${money(est)} (demo pricing, please confirm)` : '',
      rec.notes ? `Notes: ${rec.notes}` : '',
      st.photos.length ? `(I have ${st.photos.length} photo(s) to send)` : '',
      `Contact: ${name}, ${phone}${email ? ', ' + email : ''} · prefers ${st.reply}`,
    ].filter(Boolean);
    const msg = lines.join('\n');
    const mail = `mailto:${email ? encodeURIComponent(email) : ''}?subject=${encodeURIComponent(`Wheel Freakz quote request ${ref}`)}&body=${encodeURIComponent(msg + `\n\nWheel Freakz · ${D.business.phone1} · ${D.business.addressShort}`)}`;
    $('#t-ref').textContent = ref;
    const form = $('#qform');
    form.innerHTML = `<div class="q-done"><div id="stop"></div><h2 class="h2 mt-3">Quote request saved</h2><p class="lead" style="margin:10px auto">Thanks ${esc(name.split(' ')[0])}. Your reference:</p><div class="ref">${ref}</div>
      <p class="mt-2">Tap <b>Send on WhatsApp</b> so the team gets the itemised request straight away — they reply by ${st.reply === 'Call' ? 'phone' : st.reply === 'Email' ? 'email' : 'WhatsApp'} during trading hours (Mon–Fri 09:00–17:00, Sat 09:00–15:00). No payment is taken on the website.</p>
      <div class="flex flex-wrap mt-3 q-actions-done"><a class="btn btn-primary" href="${esc(C.wa(msg))}" target="_blank" rel="noopener">${W.icon('whatsapp')} Send on WhatsApp</a><a class="btn btn-dark" href="${esc(mail)}">${W.icon('mail')} Email ${email ? 'me a copy' : 'this quote'}</a><a class="btn btn-ghost" href="tel:${esc(D.business.phone1Intl)}">${W.icon('phone')} Call ${esc(D.business.phone1)}</a></div>
      <div class="flex flex-wrap mt-2 q-actions-done"><button class="btn btn-ghost btn-sm" type="button" id="q-clear">Start a new quote</button><a class="btn btn-ghost btn-sm" href="${B}garage.html#quotes">My Garage</a></div></div>`;
    C.wheelStop(form.querySelector('#stop'));
    form.querySelector('#q-clear').addEventListener('click', e2 => { W.quote.clear(); e2.target.textContent = 'Quote list cleared'; e2.target.disabled = true; });
    (W.lenis ? W.lenis.scrollTo(form, { offset: -120 }) : form.scrollIntoView({ behavior: 'smooth' }));
    W.toast(`Quote request ${ref} saved`, { icon: 'quote' });
  });
  C.tilt(document);
})();
