(function () {
  const W = window.WF, $ = s => document.querySelector(s);
  const tabs = [...document.querySelectorAll('.lg-card [role=tab]')];
  const show = t => tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t; });
  tabs.forEach(t => t.addEventListener('click', () => show(t)));
  if (location.hash === '#register') show(tabs[1]);
  document.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => { const i = document.getElementById(b.dataset.show); const on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? 'Hide' : 'Show'; b.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); }));
  const shake = f => f.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], { duration: 300 });
  const okEmail = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  const done = (u, msg) => {
    W.store.set('user', u); // demo: password is never stored, only a flag
    W.toast(msg, { icon: 'user' });
    const back = new URLSearchParams(location.search).get('next') || 'garage.html';
    setTimeout(() => { location.href = back; }, 700);
  };
  // password meter
  const pw = $('#up-pass'), meter = $('#up-meter'), mt = $('#up-meter-t');
  pw.addEventListener('input', () => { const v = pw.value; let s = 0; if (v.length >= 6) s++; if (v.length >= 10) s++; if (/[A-Z]/.test(v) && /[a-z]/.test(v)) s++; if (/\d/.test(v)) s++; if (/[^A-Za-z0-9]/.test(v)) s++; meter.style.width = (s / 5 * 100) + '%'; mt.textContent = ['Too short', 'Weak', 'Okay', 'Good', 'Strong', 'Track-ready'][s]; });
  $('#f-in').addEventListener('submit', e => {
    e.preventDefault(); const em = $('#in-email').value.trim(), p = $('#in-pass').value;
    if (!okEmail(em) || p.length < 6) { $('#in-err').textContent = !okEmail(em) ? 'Enter a valid email.' : 'Password needs at least 6 characters.'; shake(e.target); return; }
    const ex = W.store.get('user', null);
    done({ ...(ex && ex.email === em ? ex : { name: em.split('@')[0], email: em }), hasPassword: true, at: Date.now() }, 'Welcome back');
  });
  $('#f-up').addEventListener('submit', e => {
    e.preventDefault(); const n = $('#up-name').value.trim(), em = $('#up-email').value.trim(), p = pw.value;
    let err = ''; if (n.length < 2) err = 'Add your name.'; else if (!okEmail(em)) err = 'Enter a valid email.'; else if (p.length < 6) err = 'Password needs at least 6 characters.'; else if (!$('#up-popia').checked) err = 'Please accept the terms and privacy notice.';
    if (err) { $('#up-err').textContent = err; shake(e.target); return; }
    done({ name: n, email: em, phone: $('#up-phone').value.trim(), hasPassword: true, at: Date.now() }, `Account created — welcome, ${n.split(' ')[0]}`);
  });
})();
