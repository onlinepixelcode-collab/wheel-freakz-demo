(function () {
  const D = window.WF_DATA, B = D.business, W = window.WF, $ = s => document.querySelector(s);
  $('#ct-map').src = B.mapsEmbed;
  $('#ct-dir').href = B.mapsUrl;
  // status + hours grid
  const now = new Date(), day = now.getDay(), h = now.getHours() + now.getMinutes() / 60;
  const rowFor = d => B.hours.find(x => x.days.includes(d));
  const r = rowFor(day), open = r && r.open != null && h >= r.open && h < r.close;
  const st = $('#ct-status');
  if (open) { const left = Math.round((r.close - h) * 60); st.querySelector('span:last-child').textContent = left <= 60 ? `Open — closes in ${left} min` : `Open now · until ${r.close}:00`; }
  else {
    st.classList.add('closed');
    let nd = day, add = 0; do { nd = (nd + 1) % 7; add++; } while (!rowFor(nd).open && add < 7);
    const sameDayLater = r && r.open != null && h < r.open;
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    st.querySelector('span:last-child').textContent = sameDayLater ? `Closed · opens ${String(r.open).padStart(2, '0')}:00 today` : `Closed · opens ${names[nd]} ${String(rowFor(nd).open).padStart(2, '0')}:00`;
  }
  const short = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  $('#ct-hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => { const x = rowFor(d); return `<div class="d ${d === day ? 'today' : ''} ${x.open == null ? 'off' : ''}"><b>${short[d]}</b><span>${x.open == null ? 'Closed' : `${x.open}–${x.close}`}</span></div>`; }).join('');

  // drive time estimator (rough off-peak estimates, labelled)
  const from = [['Sandton', 15], ['Fordsburg', 20], ['Soweto', 30], ['Midrand', 25], ['Pretoria', 50], ['East Rand', 40]];
  const seg = $('#ct-from');
  seg.innerHTML = from.map(([n], i) => `<button type="button" aria-pressed="${i === 0}">${n}</button>`).join('');
  const eta = $('#ct-eta');
  const show = i => { const [n, m] = from[i]; let c = 0; const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 600); c = Math.round(m * k); eta.textContent = `≈ ${c} min from ${n}`; if (k < 1) requestAnimationFrame(f); })(t0); };
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [...seg.children].forEach(x => x.setAttribute('aria-pressed', x === b)); show([...seg.children].indexOf(b)); });
  show(0);

  // segmented controls
  ['#cf-topic', '#cf-pref'].forEach(id => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [...$(id).children].forEach(x => x.setAttribute('aria-pressed', x === b)); }));
  const car = W.garage.get(); if (car) $('#cf-car').value = car.label;
  const msg = $('#cf-msg'); msg.addEventListener('input', () => { $('#cf-count').textContent = `${msg.value.length} / 800`; });

  // form
  const form = $('#ct-form');
  const setErr = (k, t) => { const e = form.querySelector(`[data-err="${k}"]`); if (e) e.textContent = t || ''; const inp = form.querySelector(`[name="${k}"]`); if (inp) inp.setAttribute('aria-invalid', t ? 'true' : 'false'); };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = k => (form.querySelector(`[name="${k}"]`).value || '').trim();
    let ok = true;
    const chk = (k, cond, t) => { setErr(k, cond ? '' : t); if (!cond) ok = false; };
    chk('name', v('name').length > 1, 'Please add your name.');
    chk('phone', /^[+0-9 ()-]{9,}$/.test(v('phone')), 'Enter a valid SA mobile number.');
    chk('email', !v('email') || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v('email')), 'That email doesn’t look right.');
    chk('msg', v('msg').length > 4, 'Tell us a little more.');
    const pop = $('#cf-popia').checked; form.querySelector('[data-err="popia"]').textContent = pop ? '' : 'Please tick to agree so we can reply.'; if (!pop) ok = false;
    if (!ok) { form.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 300 }); form.querySelector('[aria-invalid="true"]')?.focus(); return; }
    const lead = { id: 'L' + Date.now().toString(36).toUpperCase(), at: Date.now(), source: 'Contact form', name: v('name'), phone: v('phone'), email: v('email'), car: v('car'), msg: v('msg'),
      topic: $('#cf-topic [aria-pressed=true]').textContent, pref: $('#cf-pref [aria-pressed=true]').textContent };
    const leads = W.store.get('leads', []); leads.unshift(lead); W.store.set('leads', leads);
    const wa = `${B.whatsapp}?text=${encodeURIComponent(`Hi Wheel Freakz, it's ${lead.name}. ${lead.topic}: ${lead.msg}${lead.car ? ' (Car: ' + lead.car + ')' : ''}`)}`;
    form.innerHTML = `<div class="sent">${W.rimSVG(5, 'rim')}<h3 class="h3">Message received.</h3><p>Thanks ${W.esc(lead.name.split(' ')[0])} — reference <b class="mono">${lead.id}</b>. The team will reply by ${W.esc(lead.pref)} during trading hours.</p><div class="flex flex-wrap" style="justify-content:center"><a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener">Also send on WhatsApp</a><a class="btn btn-ghost" href="book.html">Book a fitment</a></div></div>`;
    W.toast('Message saved — we’ll be in touch', { icon: 'mail' });
  });
})();
