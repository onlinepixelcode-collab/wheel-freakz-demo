(function () {
  const W = window.WF, D = window.WF_DATA, C = window.WFC;
  const esc = W.esc, B = W.BASE, money = W.money;
  const $ = s => document.querySelector(s);
  const NEEDS = [['Wheels', 'wheel'], ['Tyres', 'tyre'], ['Wheel & tyre package', 'package'], ['Coilovers', 'spring'], ['Lowering springs', 'spring'], ['Shocks', 'shock'], ['Big brakes', 'brake'], ['Spacers', 'spacer'], ['Service', 'service'], ['Custom build', 'build']];
  const prof = W.store.get('profile', {});
  const st = { car: W.garage.get(), needs: new Set(), when: 'ASAP', reply: prof.contact === 'email' ? 'Email' : 'WhatsApp', photos: [] };
  const q = new URLSearchParams(location.search);
  if (q.get('need')) q.get('need').split(',').forEach(n => { const m = NEEDS.find(x => x[0].toLowerCase().startsWith(n.toLowerCase())); if (m) st.needs.add(m[0]); });
  ['name', 'phone', 'email'].forEach(k => { if (prof[k]) $('#q-' + k).value = prof[k]; });
  document.querySelectorAll('#reply [data-reply]').forEach(b => b.setAttribute('aria-pressed', b.dataset.reply === st.reply));
  $('#drop-ico').innerHTML = W.icon('camera');
  $('#t-tread').innerHTML = W.treadSVG(30);

  // car
  function carChip() {
    $('#q-car-chip').innerHTML = st.car ? `<div class="qi">${W.icon('car', 'cm-inline-ico')}<span><strong>${esc(st.car.label)}</strong><span class="small">${esc(st.car.gen)} · ${esc(st.car.pcd)} · ${esc(st.car.front.tyre)}</span></span><button type="button" class="text-link" data-open-garage>Change</button></div>` : '';
  }
  W.vehiclePicker($('#q-picker'), { onCar: car => { st.car = car; carChip(); live(); } });
  carChip();
  document.addEventListener('wf:car', e => { st.car = e.detail; carChip(); live(); });
  $('#q-free').addEventListener('input', live);

  // needs
  $('#needs').innerHTML = NEEDS.map(([n, i]) => `<button type="button" class="chip" data-need="${esc(n)}" aria-pressed="${st.needs.has(n)}">${W.icon(i)} ${esc(n)}</button>`).join('');
  $('#needs').addEventListener('click', e => { const b = e.target.closest('[data-need]'); if (!b) return; const n = b.dataset.need; st.needs.has(n) ? st.needs.delete(n) : st.needs.add(n); b.setAttribute('aria-pressed', st.needs.has(n)); live(); });

  // quote list items
  function items() {
    const list = W.quote.all();
    $('#q-items').innerHTML = list.length ? `<div class="label mb-2">From your quote list</div><div style="display:grid;gap:8px">${list.map(it => `<div class="qi" data-k="${esc(it.key)}">${C.thumb(it)}<span><strong>${esc(it.name)}</strong><span class="small">${esc(it.meta || '')}${it.price ? ` · ${it.qty || 1} × ${money(it.price)}` : ''}</span></span><button type="button" class="icon-btn" aria-label="Remove ${esc(it.name)}">${W.icon('x')}</button></div>`).join('')}</div>`
      : `<p class="small mb-0">Tip: tap “Add to quote” on any wheel, tyre or Ask Freakz recommendation and it lands here.</p>`;
    $('#q-items').querySelectorAll('[data-k] button').forEach(b => b.addEventListener('click', () => { W.quote.remove(b.closest('[data-k]').dataset.k); items(); live(); }));
  }
  items();

  // budget / when / reply
  const budget = $('#budget');
  const fmtB = v => +v >= 150000 ? 'R 150 000+' : money(+v);
  budget.addEventListener('input', () => { $('#budget-out').textContent = fmtB(budget.value); live(); });
  $('#budget-out').textContent = fmtB(budget.value);
  const seg = (sel, key) => document.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => { st[key] = b.dataset[key]; document.querySelectorAll(sel).forEach(x => x.setAttribute('aria-pressed', x === b)); live(); }));
  seg('#when [data-when]', 'when'); seg('#reply [data-reply]', 'reply');
  ['#q-notes', '#q-name', '#q-phone', '#q-email'].forEach(s => $(s).addEventListener('input', live));

  // photos
  const drop = $('#drop'), file = $('#q-photos');
  const addFiles = fs => [...fs].filter(f => /^image\//.test(f.type)).slice(0, 4 - st.photos.length).forEach(f => { const r = new FileReader(); r.onload = () => { st.photos.push(r.result); thumbs(); live(); }; r.readAsDataURL(f); });
  file.addEventListener('change', () => addFiles(file.files));
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); if (ev === 'drop') addFiles(e.dataTransfer.files); }));
  function thumbs() { $('#thumbs').innerHTML = st.photos.map((p, i) => `<button type="button" data-ph="${i}" aria-label="Remove photo ${i + 1}" style="position:relative"><img src="${p}" alt="Photo ${i + 1}"></button>`).join(''); $('#thumbs').querySelectorAll('[data-ph]').forEach(b => b.addEventListener('click', () => { st.photos.splice(+b.dataset.ph, 1); thumbs(); live(); })); }

  // live job card
  function live() {
    const free = $('#q-free').value.trim();
    $('#t-car').textContent = st.car ? `${st.car.year} ${st.car.make} ${st.car.model}` : (free || 'Your car');
    $('#t-sub').textContent = st.car ? `${st.car.gen} · ${st.car.pcd} · CB ${st.car.cb} · ${st.car.front.tyre}${st.car.staggered ? ' / ' + st.car.rear.tyre : ''}` : (free ? 'Described by you' : 'Pick your car to see its fitment');
    const prevNeeds = [...$('#t-needs').children].map(x => x.textContent);
    $('#t-needs').innerHTML = [...st.needs].map(n => `<span style="${prevNeeds.includes(n) ? 'animation:none' : ''}">${esc(n)}</span>`).join('');
    $('#t-budget').textContent = fmtB(budget.value);
    $('#t-when').textContent = st.when;
    const li = W.quote.all();
    $('#t-items').textContent = li.length ? li.map(x => x.name).join(' · ') : (st.photos.length ? `${st.photos.length} photo${st.photos.length > 1 ? 's' : ''} attached` : '—');
    const name = $('#q-name').value.trim(), phone = $('#q-phone').value.trim();
    $('#t-contact').textContent = name || phone ? `${name || '—'} · ${st.reply}${phone ? ' · ' + phone : ''}` : '—';
    const notes = $('#q-notes').value.trim();
    $('#t-notes').textContent = notes ? (notes.length > 120 ? notes.slice(0, 120) + '…' : notes) : '—';
    const parts = [!!(st.car || free), st.needs.size > 0 || li.length > 0, !!notes || st.photos.length > 0, name.length > 1, /^(\+27|0)\d{9}$/.test(phone.replace(/[^\d+]/g, ''))];
    const pct = Math.round(parts.filter(Boolean).length / parts.length * 100);
    $('#t-bar').style.width = pct + '%';
    C.roll($('#t-pct'), pct, v => v + '%');
  }
  live();

  // submit
  $('#qform').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#q-name').value.trim(), phone = $('#q-phone').value.replace(/[^\d+]/g, ''), email = $('#q-email').value.trim();
    const errs = [];
    if (!st.car && !$('#q-free').value.trim()) errs.push('your car');
    if (!st.needs.size && !W.quote.all().length) errs.push('what you need');
    if (name.length < 2) errs.push('your name');
    if (!/^(\+27|0)\d{9}$/.test(phone)) errs.push('a valid SA mobile');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.push('a valid email');
    if (st.reply === 'Email' && !email) errs.push('an email (you chose email replies)');
    if (!$('#q-popia').checked) errs.push('your OK to contact you');
    $('#q-err').textContent = errs.length ? 'Please add ' + errs.join(', ') + '.' : '';
    if (errs.length) { const t = $('#ticket'); t.animate && t.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 360 }); return; }
    const ref = C.ref('WFQ');
    const carLabel = st.car ? `${st.car.label} (${st.car.gen}, ${st.car.pcd}, ${st.car.front.tyre})` : $('#q-free').value.trim();
    const rec = { ref, car: st.car, carText: $('#q-free').value.trim(), needs: [...st.needs], items: W.quote.all(), budget: +budget.value, when: st.when, notes: $('#q-notes').value.trim(), photos: st.photos.length, name, phone, email, reply: st.reply, status: 'Sent', created: Date.now() };
    const all = W.store.get('quotes', []); all.push(rec); W.store.set('quotes', all);
    W.store.set('profile', { ...W.store.get('profile', {}), name, phone, email, contact: st.reply === 'Email' ? 'email' : 'whatsapp' });
    const msg = `Hi Wheel Freakz, quote request ${ref}.\nCar: ${carLabel}\nNeed: ${[...st.needs].concat(rec.items.map(i => i.name)).join(', ')}\nBudget: ${fmtB(budget.value)} · ${st.when}\n${rec.notes ? 'Notes: ' + rec.notes + '\n' : ''}${st.photos.length ? `(I have ${st.photos.length} photo(s) to send)\n` : ''}Name: ${name}, ${phone}`;
    $('#t-ref').textContent = ref;
    const form = $('#qform');
    form.innerHTML = `<div class="q-done"><div id="stop"></div><h2 class="h2 mt-3">Quote request sent</h2><p class="lead" style="margin:10px auto">Thanks ${esc(name.split(' ')[0])}. Reference:</p><div class="ref">${ref}</div>
      <p class="mt-2">The team replies by ${esc(st.reply.toLowerCase())} during trading hours (Mon–Fri 09:00–17:00, Sat 09:00–15:00). ${st.photos.length ? 'Tap below to send your photos on WhatsApp too.' : ''}</p>
      <div class="flex flex-wrap mt-3" style="justify-content:center"><a class="btn btn-primary" href="${esc(C.wa(msg))}" target="_blank" rel="noopener">${W.icon('whatsapp')} Send on WhatsApp now</a><a class="btn btn-dark" href="${B}garage.html#quotes">My quotes</a><button class="btn btn-ghost" type="button" id="q-clear">Clear quote list</button></div></div>`;
    C.wheelStop(form.querySelector('#stop'));
    form.querySelector('#q-clear').addEventListener('click', e2 => { W.quote.clear(); e2.target.textContent = 'Quote list cleared'; e2.target.disabled = true; });
    (W.lenis ? W.lenis.scrollTo(form, { offset: -120 }) : form.scrollIntoView({ behavior: 'smooth' }));
    W.toast(`Quote ${ref} sent`, { icon: 'tag' });
  });
  C.tilt(document);
})();
