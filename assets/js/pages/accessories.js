/* Spacers & accessories */
(function () {
  const WF = window.WF, D = window.WF_DATA, $ = s => document.querySelector(s), esc = WF.esc, icon = WF.icon, money = WF.money;

  /* ---------- flush calculator ---------- */
  const sp = $('#ac-sp'), et = $('#ac-et'), wSel = $('#ac-w'), gap = $('#ac-gap');
  wSel.innerHTML = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11].map(w => `<option value="${w}" ${w === 8 ? 'selected' : ''}>${w}J</option>`).join('');
  const car = WF.garage.get();
  if (car && car.front) { et.value = car.front.et; wSel.value = String(car.front.w); }
  const K = 1.2, HUB = 236, MID = 230;
  function viz(spacer, ET, W, g) {
    const tyreW = W * 25.4 + 22;
    const cl0 = HUB - ET * K;                 // wheel centreline today
    const fender = cl0 + tyreW / 2 * K + g * K;
    const mount = HUB + spacer * K, cl = mount - ET * K;
    const tL = cl - tyreW / 2 * K, tR = cl + tyreW / 2 * K;
    const rimL = cl - W * 25.4 / 2 * K, rimR = cl + W * 25.4 / 2 * K;
    const bolts = [270, 310].map(y => `<rect x="${HUB - 46}" y="${y - 4}" width="${46 + spacer * K + 40}" height="8" rx="3" fill="#8a8d91"/>`).join('');
    return `
      <defs><pattern id="acTread" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="14" height="14" fill="#141416"/><rect width="5" height="14" fill="#232428"/></pattern></defs>
      <line x1="0" y1="430" x2="560" y2="430" stroke="var(--line-2)" stroke-width="2" stroke-dasharray="6 6"/>
      <text class="lbl" x="18" y="452">ROAD</text>
      <path d="M${fender + 70} 0 L${fender + 70} 40 Q${fender + 10} 46 ${fender} 78 L${fender - 6} 86 L${fender - 16} 78 Q${fender - 6} 40 ${fender + 20} 30 L${fender + 20} 0 Z" fill="var(--text)" opacity=".9"/>
      <text class="lbl" x="${Math.min(500, fender + 26)}" y="70" text-anchor="start">FENDER</text>
      <line x1="${fender}" y1="86" x2="${fender}" y2="430" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 5" opacity=".7"/>
      <g class="move">
        <rect x="${tL}" y="100" width="${tR - tL}" height="330" rx="${(tR - tL) * 0.22}" fill="url(#acTread)" stroke="#000" stroke-width="2"/>
        <rect x="${rimL}" y="200" width="${rimR - rimL}" height="180" rx="10" fill="var(--bg-3)" stroke="var(--text)" stroke-width="3" opacity=".92"/>
      </g>
      <rect x="${HUB - 120}" y="230" width="120" height="120" rx="6" fill="var(--text-3)"/>
      <rect x="${HUB - 20}" y="250" width="20" height="80" fill="var(--text-2)"/>
      <text class="lbl" x="${HUB - 112}" y="222" style="fill:var(--text)">HUB</text>
      <g class="move">
        <rect x="${HUB}" y="244" width="${spacer * K}" height="92" rx="3" fill="var(--red)" opacity="${spacer ? 1 : 0}"/>
        ${bolts}
        <rect x="${mount}" y="236" width="12" height="108" fill="var(--text)"/>
        <line x1="${cl}" y1="96" x2="${cl}" y2="436" stroke="var(--text)" stroke-width="1.5" stroke-dasharray="3 5"/>
        <text class="lbl" x="${cl}" y="92" text-anchor="middle">WHEEL CENTRE</text>
      </g>
      ${spacer ? `<text class="lbl" x="${HUB + spacer * K / 2}" y="364" text-anchor="middle" fill="var(--red)" style="fill:var(--red)">${spacer} MM</text>` : ''}`;
  }
  let last = null;
  function calc() {
    const s = +sp.value, E = +et.value || 0, W = +wSel.value, g = +gap.value;
    $('#ac-sp-o').textContent = s + ' mm'; $('#ac-gap-o').textContent = g + ' mm';
    const left = g - s;
    $('#ac-new-et').textContent = 'ET' + (E - s);
    $('#ac-out').textContent = s + ' mm';
    $('#ac-left').textContent = left >= 0 ? left + ' mm' : `${-left} mm poke`;
    const st = $('#ac-status');
    const state = left < 0 ? 'poke' : left <= 5 ? 'flush' : 'tuck';
    st.className = 'ac-status ' + state;
    st.textContent = state === 'poke' ? 'Poke — will rub' : state === 'flush' ? 'Flush' : left > 12 ? 'Sunk in — room to go' : 'Nearly flush';
    $('#ac-advice').innerHTML = state === 'poke' ? `${icon('alert')} The tyre would sit ${-left} mm past the fender lip — expect rubbing and a licence-disc fine. Try ${Math.max(0, g - 2)} mm or less.`
      : state === 'flush' ? `${icon('check')} ${s ? `A ${s} mm hub-centric spacer` : 'Your current setup'} puts the tyre right at the lip. We fit with matching extended bolts.`
      : `${icon('info')} You still have ${left} mm. A ${Math.min(25, Math.max(5, Math.round((g - 3) / 5) * 5))} mm spacer gets you close to flush.`;
    $('#ac-advice').querySelectorAll('svg').forEach(v => { v.style.cssText = 'width:18px;height:18px;display:inline;vertical-align:-3px;color:var(--red);margin-right:4px'; });
    document.querySelectorAll('#ac-presets .chip').forEach(c => c.classList.toggle('is-active', +c.dataset.v === s));
    $('#ac-viz').innerHTML = viz(s, E, W, g);
    if (last && last !== state && state === 'flush' && window.SVCFX) { const r = st.getBoundingClientRect(); SVCFX.burst(r.left + r.width / 2, r.top + r.height / 2, 'var(--ok)'); }
    last = state;
  }
  [sp, et, wSel, gap].forEach(i => i.addEventListener('input', calc));
  $('#ac-presets').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { sp.value = b.dataset.v; calc(); } });
  calc();

  /* ---------- hub-centric explainer ---------- */
  const HC = {
    hub: { good: ['Centres on the hub lip, just like the factory', 'Bolts only clamp — they don’t carry the weight', 'Smooth at highway speed, no vibration'], bad: [] },
    lug: { good: ['Cheaper'], bad: ['Wheel centres on the bolts alone', 'Small misalignment = vibration at speed', 'Extra stress on bolts and studs'] },
  };
  function hcviz(mode) {
    const hub = mode === 'hub';
    return `
      <rect x="60" y="130" width="120" height="160" rx="8" fill="#3a3d42"/><text x="70" y="120" fill="#8C9098" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="16" letter-spacing="2">HUB</text>
      <rect x="180" y="180" width="24" height="60" fill="#5a5e65"/>
      <rect x="180" y="140" width="56" height="140" rx="4" fill="#E10600"/>
      ${hub ? `<rect x="236" y="182" width="22" height="56" fill="#E10600"/><text x="186" y="310" fill="#FF1F1A" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="15" letter-spacing="2">SPIGOT LIP</text>` : `<text x="186" y="310" fill="#FF1F1A" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="15" letter-spacing="2">NO LIP</text>`}
      <g class="ac-wob ${hub ? '' : 'on'}">
        <rect x="236" y="70" width="40" height="280" rx="6" fill="#C0C4CA"/>
        <rect x="276" y="40" width="190" height="340" rx="40" fill="#1d1f23" stroke="#3a3e45" stroke-width="2"/>
        <rect x="244" y="${hub ? 182 : 176}" width="${hub ? 14 : 22}" height="${hub ? 56 : 68}" fill="#141518"/>
        ${[160, 260].map(y => `<rect x="150" y="${y - 5}" width="140" height="10" rx="3" fill="#8a8d91"/>`).join('')}
      </g>
      ${hub ? '' : `<circle cx="252" cy="210" r="30" fill="none" stroke="#FF1F1A" stroke-width="3" stroke-dasharray="5 5"/><text x="290" y="410" fill="#FF1F1A" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="16" letter-spacing="2">GAP → WOBBLE</text>`}
      <text x="290" y="30" fill="#8C9098" font-family="Barlow Condensed" font-style="italic" font-weight="700" font-size="16" letter-spacing="2">WHEEL</text>`;
  }
  function hc(mode) {
    $('#ac-hcviz').innerHTML = hcviz(mode);
    const L = HC[mode];
    $('#ac-hc-list').innerHTML = L.good.map(t => `<li class="good">${icon('check')}${esc(t)}</li>`).join('') + L.bad.map(t => `<li class="bad">${icon('x')}${esc(t)}</li>`).join('');
    document.querySelectorAll('.ac-seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  }
  document.querySelector('.ac-seg').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) hc(b.dataset.m); });
  hc('hub');

  /* ---------- accessories grid ---------- */
  const CAT = { spacers: 'Spacers', locking: 'Locking nuts', bolts: 'Bolts', rings: 'Hub rings', caps: 'Centre caps', tpms: 'TPMS', valves: 'Valves', tuning: 'Tuning' };
  const ART = {
    spacers: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="var(--red)"/><circle cx="50" cy="50" r="18" fill="var(--bg-2)"/>${[0, 1, 2, 3, 4].map(i => { const a = i / 5 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${50 + Math.cos(a) * 31}" cy="${50 + Math.sin(a) * 31}" r="5" fill="var(--bg-2)"/>`; }).join('')}</svg>`,
    locking: `<svg viewBox="0 0 100 100"><path d="M30 20 h40 l12 20 v20 l-12 20 h-40 l-12 -20 v-20 z" fill="currentColor"/><path d="M50 30 a20 20 0 1 1 -0.1 0" fill="none" stroke="var(--red)" stroke-width="5" stroke-dasharray="10 6"/></svg>`,
    bolts: `<svg viewBox="0 0 100 100"><rect x="34" y="6" width="32" height="24" rx="3" fill="currentColor"/><path d="M34 30 h32 l-8 12 h-16 z" fill="var(--red)"/><rect x="44" y="42" width="12" height="52" fill="var(--text-3)"/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="44" y1="${48 + i * 8}" x2="56" y2="${52 + i * 8}" stroke="var(--bg-2)" stroke-width="2"/>`).join('')}</svg>`,
    rings: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="none" stroke="currentColor" stroke-width="12"/><circle cx="50" cy="50" r="22" fill="none" stroke="var(--red)" stroke-width="5"/></svg>`,
    caps: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="#0B0B0C" stroke="#C0C4CA" stroke-width="4"/><image href="assets/brand/mark.png" x="22" y="38" width="56" height="24"/></svg>`,
    tpms: `<svg viewBox="0 0 100 100"><rect x="22" y="36" width="44" height="30" rx="8" fill="currentColor"/><rect x="62" y="44" width="28" height="12" rx="4" fill="var(--text-3)"/><path d="M30 24 q14 -12 28 0 M36 16 q8 -6 16 0" stroke="var(--red)" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    valves: `<svg viewBox="0 0 100 100"><rect x="42" y="10" width="16" height="20" rx="3" fill="var(--red)"/><rect x="44" y="30" width="12" height="40" fill="currentColor"/><ellipse cx="50" cy="78" rx="18" ry="8" fill="var(--text-3)"/></svg>`,
    tuning: `<svg viewBox="0 0 100 100"><rect x="18" y="26" width="64" height="48" rx="8" fill="currentColor"/><path d="M30 60 l12 -14 l10 8 l16 -20" stroke="var(--red)" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  };
  const cats = [...new Set(D.accessories.map(a => a.cat))];
  $('#ac-cats').innerHTML = `<button class="chip is-active" data-c="all">All</button>` + cats.map(c => `<button class="chip" data-c="${c}">${CAT[c] || c}</button>`).join('');
  const qty = {};
  $('#ac-grid').innerHTML = D.accessories.map(a => { qty[a.id] = 1; return `
    <article class="ac-item" data-cat="${a.cat}" data-tilt="5">
      <div class="art">${ART[a.cat] || ART.rings}</div>
      <span class="brand">${esc(a.brand)} · ${esc(CAT[a.cat] || a.cat)}</span>
      <h3>${esc(a.name)}</h3><p class="small mb-0">${esc(a.desc)}</p>
      <div class="foot"><div class="price"><small>Demo pricing</small>${money(a.price)}</div>
        <div class="flex" style="gap:6px"><span class="qty"><button aria-label="Fewer" data-q="-1" data-id="${a.id}">${icon('minus')}</button><span data-qv="${a.id}">1</span><button aria-label="More" data-q="1" data-id="${a.id}">${icon('plus')}</button></span>
        <button class="icon-btn" data-add="${a.id}" aria-label="Add ${esc(a.name)} to quote" title="Add to quote">${icon('quote')}</button></div></div>
    </article>`; }).join('');
  $('#ac-cats').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; document.querySelectorAll('#ac-cats .chip').forEach(x => x.classList.toggle('is-active', x === b)); document.querySelectorAll('.ac-item').forEach(c => c.classList.toggle('hide', b.dataset.c !== 'all' && c.dataset.cat !== b.dataset.c)); });
  $('#ac-grid').addEventListener('click', e => {
    const q = e.target.closest('[data-q]');
    if (q) { const id = q.dataset.id; qty[id] = Math.max(1, Math.min(10, qty[id] + +q.dataset.q)); document.querySelector(`[data-qv="${id}"]`).textContent = qty[id]; return; }
    const a = e.target.closest('[data-add]');
    if (a) { const it = D.accessories.find(x => x.id === a.dataset.add); WF.quote.add({ key: 'acc:' + it.id, type: 'accessory', id: it.id, name: it.name, price: it.price, qty: qty[it.id], img: 'assets/brand/mark.png' }); WF.toast(`${qty[it.id]} × ${esc(it.name)} added to your quote`, { icon: 'quote', link: 'quote.html', linkText: 'View quote' }); a.classList.add('is-on'); setTimeout(() => a.classList.remove('is-on'), 900); }
  });
})();
