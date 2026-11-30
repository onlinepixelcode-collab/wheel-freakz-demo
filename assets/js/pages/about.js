(function () {
  const D = window.WF_DATA, B = D.business, W = window.WF, $ = s => document.querySelector(s);
  const icon = W.icon;
  // values
  const values = [
    ['user', 'Owner on the floor', 'Shaheed and the team work on the cars themselves. The person quoting you is the person torquing your wheels.'],
    ['ruler', 'Measure, then fit', 'PCD, centre bore, offset and brake clearance are checked before a wheel touches your hub.'],
    ['heart', 'A personal touch', 'Every car and every owner is different. We build the setup around how you actually drive.'],
    ['build', 'One stop', 'Wheels, tyres, suspension, brakes, spacers, services and diagnostics — under one roof.'],
  ];
  $('#values').innerHTML = values.map(([i, t, d]) => `<div class="ab-value"><div class="vi">${icon(i)}</div><h3 class="h4">${t}</h3><p class="mb-0">${d}</p></div>`).join('');

  // timeline (no invented dates beyond what's documented)
  const tl = [
    ['2001', 'Professional fitment centre opens', 'Wheel Freakz starts fitting wheels and tyres in Johannesburg.'],
    ['Fordsburg', 'Dolly Rathebe Rd years', 'The Fordsburg workshop at 15 Dolly Rathebe Road builds the name — stance, JDM, Euro and classics.'],
    ['300+', 'Styles on the wall', 'The showroom grows to over 300 wheel styles, 15" to 22".'],
    ['1,000+', 'Happy clients', 'More than 1,000 happy clients and 500+ vehicles repaired, as listed on our site.'],
    ['30K+', 'A community online', '@wheel_freakz passes 30K followers sharing builds straight from the bays.'],
    ['Now', 'Randburg', 'The new store at 65 Beyers Naudé Drive, Franklin Roosevelt Park.'],
  ];
  $('#timeline').innerHTML = tl.map(([y, t, d]) => `<div class="tl-item"><div class="yr">${y}</div><h3>${t}</h3><p class="small mb-0">${d}</p></div>`).join('');

  // years slider
  const yrs = $('#yrs'), out = $('#yrs-out'), now = new Date().getFullYear();
  yrs.max = now;
  const say = () => {
    const v = +yrs.value, n = v - 2001;
    out.textContent = v === 2001 ? '2001 — the first set of wheels goes on.' : v >= now ? `${now} — ${now - 2001} years of fitment, and counting.` : `${v} — ${n} year${n > 1 ? 's' : ''} of fitting wheels.`;
  };
  yrs.addEventListener('input', say); say();

  // stats
  const st = [...B.stats, { n: 30, suf: 'K+', k: 'Instagram followers' }].slice(0, 4);
  st[3] = { n: 30, suf: 'K+', k: 'Instagram followers' };
  const ring = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><path id="r-${k.replace(/\W/g, '')}" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"/></defs><text><textPath href="#r-${k.replace(/\W/g, '')}">${k.toUpperCase()} · WHEEL FREAKZ · ${k.toUpperCase()} ·</textPath></text></svg>`;
  $('#stats').innerHTML = st.map(s => `<div class="card center" data-tilt="8"><div class="stat-ring">${ring(s.k)}<span class="num" data-count="${s.n}" ${s.plain ? 'data-plain="1"' : ''} data-suffix="${s.suf}">0</span></div><p class="wall mt-2 mb-0">${s.k}</p></div>`).join('');

  // google
  $('#ab-stars').innerHTML = Array(5).fill(icon('star')).join('');
  let ri = 0;
  const showR = () => { const r = D.reviews[ri % D.reviews.length]; $('#ab-review').innerHTML = `“${W.esc(r.text)}” <span class="muted small">— ${W.esc(r.name)}, ${W.esc(r.when)}</span>`; };
  $('#ab-next').addEventListener('click', () => { ri++; const el = $('#ab-review'); el.animate([{ opacity: 0, transform: 'translateX(20px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' }); showR(); });
  showR();
  $('#ab-g').href = B.googleUrl;
  $('#ab-dir').href = B.mapsUrl;

  // open status
  const d = new Date(), day = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
  const row = B.hours.find(x => x.days.includes(day));
  const open = row && row.open != null && h >= row.open && h < row.close;
  $('#ab-open').textContent = open ? `Open now — closes ${row.close}:00 today.` : 'Closed right now — Mon–Fri 09:00–17:00, Sat 09:00–15:00.';

  // brands
  $('#ab-brands').innerHTML = B.brandsStocked.map(n => { const b = D.brands.find(x => x.name === n || x.name.startsWith(n.split(' ')[0])); return `<a href="${b ? 'brand.html?b=' + b.slug : 'brands.html'}">${W.esc(n)}</a>`; }).join('<span class="sep">/</span>');
})();
