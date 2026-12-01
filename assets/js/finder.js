/* =========================================================
   WHEEL FREAKZ — Find My Fitment panel (4 tabs: Vehicle · Tyre size · Wheel specs · Brand)
   WFFinder.mount(el, { compact, onCar })
   Every tab shows a one-line live summary of exactly what will be searched, and the
   counts come from the same rules the shop pages use (WFFit), so the numbers always agree.
   ========================================================= */
(function () {
  const W = () => window.WF, F = () => window.WFFit, D = () => window.WF_DATA;
  const esc = s => W().esc(s);
  const POP_W = [205, 215, 225, 235, 245, 255, 265, 275], ALL_W = [155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305, 315, 325, 335];
  const POP_P = [35, 40, 45, 55, 65], ALL_P = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85];
  const POP_R = [16, 17, 18, 19], ALL_R = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  // wheel specs
  const POP_D = [17, 18, 19, 20], ALL_D = [15, 16, 17, 18, 19, 20, 21, 22, 23];
  const POP_J = [7.5, 8, 8.5, 9], ALL_J = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11];
  const POP_PCD = ['5x112', '5x120', '5x114.3', '5x100', '4x100', '6x139.7'];
  const ALL_PCD = ['4x98', '4x100', '4x108', '4x114.3', '5x98', '5x100', '5x105', '5x108', '5x110', '5x112', '5x114.3', '5x115', '5x120', '5x127', '5x130', '5x139.7', '5x150', '6x114.3', '6x130', '6x139.7'];
  const opt = (v, sel, suf, any) => `<option value="${v}" ${String(v) === String(sel) ? 'selected' : ''}>${v === '' ? any : v + suf}</option>`;
  const opts = (pop, all, sel, suf = '', any) => `<optgroup label="Most popular">${any ? opt('', sel, suf, any) : ''}${pop.map(v => opt(v, sel, suf)).join('')}</optgroup><optgroup label="All">${all.map(v => `<option value="${v}">${v}${suf}</option>`).join('')}</optgroup>`;
  const TIPS = {
    w: n => `${n} — tyre width in millimetres, sidewall to sidewall.`,
    p: n => `${n} — profile: the sidewall is ${n}% as tall as the tyre is wide. Lower = sportier, firmer.`,
    r: n => `R${n} — radial tyre for a ${n}-inch wheel. Must match your rim size.`,
    d: n => n ? `${n}" — rim diameter in inches (the R${n} on your tyre).` : 'Any diameter.',
    pcd: n => n ? `${n} — ${parseInt(n, 10)} wheel bolts on a ${n.split('x')[1]} mm circle. Must match your hub exactly.` : 'Any bolt pattern.',
    j: n => n ? `${n}J — rim width in inches, measured between the bead seats.` : 'Any width — shows every width in that size.',
  };
  const BASE = () => W().BASE;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  function carLink(car) { return `${BASE()}car.html?car=${encodeURIComponent([car.make, car.model, car.year, car.gen, car.variantIdx || 0].join('|'))}`; }

  function mount(el, o = {}) {
    const uid = 'f' + Math.random().toString(36).slice(2, 7);
    const brands = D().brands.filter(b => b.type === 'wheel' || b.type === 'tyre').sort((a, b) => a.name.localeCompare(b.name));
    const count = b => b.type === 'wheel' ? D().allWheels.filter(w => w.brand === b.name).length : D().tyres.filter(t => t.brand === b.name).length;
    window.WFBrands.injectCSS();
    el.classList.add('finder', 'glass');
    el.innerHTML = `
      <div class="tabs" role="tablist" aria-label="Find my fitment">
        <button class="tab" role="tab" aria-selected="true" aria-controls="${uid}-v" id="${uid}-tv"><span class="n">01</span>Vehicle</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-s" id="${uid}-ts" tabindex="-1"><span class="n">02</span>Tyre size</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-w" id="${uid}-tw" tabindex="-1"><span class="n">03</span>Wheel specs</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-b" id="${uid}-tb" tabindex="-1"><span class="n">04</span>Brand</button>
      </div>
      <div role="tabpanel" id="${uid}-v" aria-labelledby="${uid}-tv">
        <p class="f-help">Pick your make, model, year and variant — we show the exact bolt pattern, bore, offsets and only the wheels and tyres that fit.</p>
        <div class="finder-row" id="${uid}-vp"></div>
        <div class="finder-free"><input class="input" id="${uid}-free" placeholder="Or just type it: “2026 BMW M5”, “Golf 7 R”, “F80 M3”" aria-label="Or type your car, for example 2026 BMW M5" autocomplete="off" enterkeyhint="search"><button class="btn btn-primary" id="${uid}-go" data-magnetic>Find fitment</button></div>
        <div class="fit-result" id="${uid}-res" aria-live="polite"></div>
      </div>
      <div role="tabpanel" id="${uid}-s" aria-labelledby="${uid}-ts" hidden>
        <div class="sidewall">
          <div class="sw-arc" aria-hidden="true"></div>
          <p class="sw-help">Find these three numbers on your tyre’s sidewall — e.g. <b class="mono">225/40 R18</b>.</p>
          <div class="sw-row">
            <label class="sw-field"><span class="sw-cap">Width <em>mm</em></span><select aria-label="Tyre width in millimetres" data-sw="w">${opts(POP_W, ALL_W, 225)}</select></label><span class="sw-sep" aria-hidden="true">/</span>
            <label class="sw-field"><span class="sw-cap">Profile <em>% of width</em></span><select aria-label="Tyre profile, sidewall height as a percentage of width" data-sw="p">${opts(POP_P, ALL_P, 40)}</select></label><span class="sw-sep" aria-hidden="true">R</span>
            <label class="sw-field"><span class="sw-cap">Rim size <em>inches</em></span><select aria-label="Rim diameter in inches" data-sw="r">${opts(POP_R, ALL_R, 18)}</select></label>
          </div>
          <div class="sw-tip" data-sw-tip aria-live="polite">Change a number to see what it means.</div>
        </div>
        <div class="sw-actions">
          <div class="sw-actions-l">
            <label class="sr-only" for="${uid}-type">Tyre type</label>
            <select class="select" id="${uid}-type" data-sw="type"><option value="">Any tyre type</option><option value="performance">Performance</option><option value="touring">Comfort / touring</option><option value="all-season">All-season</option><option value="all-terrain">All-terrain</option><option value="mud-terrain">Mud-terrain</option><option value="run-flat">Run-flat</option></select>
            <div class="rft-seg" role="radiogroup" aria-label="Tyre construction"><span class="rft-lbl">Construction</span><label><input type="radio" name="${uid}-rft" value="" checked><span>Either</span></label><label><input type="radio" name="${uid}-rft" value="std"><span>Standard</span></label><label><input type="radio" name="${uid}-rft" value="1"><span>Run-flat</span></label><button type="button" class="rft-help" aria-label="Run-flat or standard — which do I need?" data-rft-help>?</button></div>
          </div>
          <button class="btn btn-primary" data-sw-go>Show tyres</button>
        </div>
        <p class="f-sum" data-sw-sum role="status"></p>
      </div>
      <div role="tabpanel" id="${uid}-w" aria-labelledby="${uid}-tw" hidden>
        <div class="sidewall sidewall--wheel">
          <div class="sw-arc" aria-hidden="true"></div>
          <p class="sw-help">Find these stamped inside your wheel or on your car’s tyre placard — e.g. <b class="mono">18 × 8J · 5x112</b>.</p>
          <div class="sw-row">
            <label class="sw-field"><span class="sw-cap">Size <em>inches</em></span><select aria-label="Wheel size: rim diameter in inches" data-ws="d">${opts(POP_D, ALL_D, 18, '"', 'Any')}</select></label>
            <label class="sw-field"><span class="sw-cap">PCD <em>bolt pattern</em></span><select aria-label="PCD: number of wheel bolts by bolt circle in millimetres" data-ws="pcd">${opts(POP_PCD, ALL_PCD, '5x112', '', 'Any')}</select></label>
            <label class="sw-field"><span class="sw-cap">Width <em>J, inches</em></span><select aria-label="Wheel width in inches (J)" data-ws="w">${opts(POP_J, ALL_J, '', 'J', 'Any')}</select></label>
          </div>
          <div class="sw-tip" data-ws-tip aria-live="polite">Not sure of the width? Leave it on Any.</div>
        </div>
        <p class="f-sum" data-ws-sum role="status"></p>
        <div class="sw-actions sw-actions--one"><button class="btn btn-primary" data-ws-go>Show wheels</button></div>
      </div>
      <div role="tabpanel" id="${uid}-b" aria-labelledby="${uid}-tb" hidden>
        <p class="f-help">Choose a wheel or tyre brand to see its whole range — or tap a popular logo.</p>
        <div class="bp-finder"><div id="${uid}-bp"></div><a class="btn btn-primary" id="${uid}-bgo" href="${BASE()}brands.html">All brands</a></div>
        <div class="bp-tiles" aria-label="Popular brands">${['rotiform', 'bbs', 'work-wheels', 'vossen', 'avant-garde', 'michelin', 'pirelli', 'continental', 'bridgestone', 'yokohama', 'bfgoodrich', 'toyo'].map(s => brands.find(b => b.slug === s)).filter(Boolean).map(b => `<a class="bp-tile" href="${BASE()}brand.html?b=${b.slug}" aria-label="${esc(b.name)}, ${count(b)} ${b.type === 'wheel' ? 'styles' : 'tyre ranges'}">${window.WFBrands.logo(b)}<span class="ct">${count(b)} ${b.type === 'wheel' ? 'style' : 'range'}${count(b) === 1 ? '' : 's'}</span></a>`).join('')}</div>
        <p class="small mt-2 mb-0">Suspension too: <a class="text-link" href="${BASE()}brand.html?b=h-r">H&amp;R</a>, <a class="text-link" href="${BASE()}brand.html?b=kw">KW</a>, <a class="text-link" href="${BASE()}brand.html?b=jom">JOM</a>, <a class="text-link" href="${BASE()}brand.html?b=fk">FK</a> · <a class="text-link" href="${BASE()}brands.html">All brands A–Z</a></p>
      </div>`;

    // tabs: click + arrow keys (roving tabindex)
    const tl = el.querySelector('[role=tablist]'); const tabs = [...tl.querySelectorAll('[role=tab]')];
    const select = t => tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; el.querySelector('#' + x.getAttribute('aria-controls')).hidden = x !== t; });
    tabs.forEach(t => t.addEventListener('click', () => select(t)));

    // brand picker (logo combobox)
    const bgo = el.querySelector(`#${uid}-bgo`);
    window.WFBrands.picker(el.querySelector(`#${uid}-bp`), {
      groups: ['wheel', 'tyre'], count, label: 'Wheel or tyre brand', placeholder: 'Choose a brand',
      onSelect: b => { if (!b) return; const n = count(b); bgo.href = `${BASE()}brand.html?b=${b.slug}`; bgo.textContent = `Shop ${b.name}${n ? ` (${n})` : ''}`; },
    });

    /* ---------- Vehicle ---------- */
    const res = el.querySelector(`#${uid}-res`);
    const showCar = car => {
      const n = F().wheelsForCar(car).length; const tsz = F().carTyreSizes(car);
      const readable = tsz.every(s => F().parseTyre(s.str));
      const inSize = readable ? D().tyres.filter(t => tsz.every(s => F().tyreAvail(t, s.str))) : [];   // staggered: tyres made in BOTH sizes
      const rf = /run-?flat/i.test(car.notes || '') && inSize.some(t => t.rft);   // factory run-flats (no spare): lead with run-flat tyres
      const nt = inSize.filter(t => !rf || t.rft).length;
      const sizeTxt = tsz.map(s => s.str).join(' + ');
      const tyreBtn = !readable
        ? `<a class="btn btn-dark" href="${BASE()}quote.html">Quote ${esc(sizeTxt)} tyres</a>`
        : `<a class="btn btn-dark" href="${BASE()}tyres.html?size=${encodeURIComponent(tsz[0].str)}${tsz[1] ? '&rear=' + encodeURIComponent(tsz[1].str) : ''}${rf ? '&rft=1' : ''}">${nt ? `${plural(nt, rf ? 'run-flat tyre' : 'tyre', rf ? 'run-flat tyres' : 'tyres')} in ${esc(sizeTxt)}` : `Tyres in ${esc(sizeTxt)} (to order)`}</a>`;
      res.innerHTML = `<div class="fit-head"><div><div class="wall" style="color:var(--red-ink)">Your car</div><div class="h4">${esc(car.label)} <span class="muted" style="font-weight:600">· ${esc(car.gen)} · ${esc(car.variant)}</span></div></div><span class="badge">${W().icon('check')} Saved to Garage</span></div>
        ${W().carSpecHTML(car)}
        <div class="fit-line"><span class="fit-k">${W().icon('check')} Filtered to fit</span><span class="fit-tag">${esc(car.pcd)}</span><span class="fit-tag">Bore ${esc(car.cb)} mm</span><span class="fit-tag">${esc(car.thread)}</span><span class="fit-tag">${car.dia[0]}–${car.dia[1]}"</span><span class="fit-tag">ET${car.et[0]}–${car.et[1]}</span>${car.staggered ? '<span class="fit-tag">Staggered F/R</span>' : ''}${/run-?flat/i.test(car.notes || '') ? '<span class="fit-tag fit-tag--warn">Factory run-flats · no spare</span>' : ''}</div>
        <div class="fit-acts">
          <a class="btn btn-primary" href="${BASE()}wheels.html">${n ? `${plural(n, 'wheel', 'wheels')} that fit` : 'Wheels for this car (to order)'}</a>
          ${tyreBtn}
          <a class="btn btn-ghost" href="${carLink(car)}">Full fitment page</a>
          <a class="btn btn-ghost" href="${BASE()}visualise.html">${W().icon('camera')} Try on my car</a>
        </div>`;
      res.classList.add('show');
      W().garage.set(car);
      o.onCar && o.onCar(car);
    };
    W().vehiclePicker(el.querySelector(`#${uid}-vp`), { onCar: showCar });
    const free = el.querySelector(`#${uid}-free`);
    const runFree = () => {
      const r = F().parse(free.value);
      if (r && !r.partial) { showCar(r); W().vehiclePicker(el.querySelector(`#${uid}-vp`), { onCar: showCar, initial: r }); }
      else { res.innerHTML = `<p class="mb-0" style="color:var(--text)">${r && r.make ? `Found <b>${esc(r.make)}</b> — which model? Pick it in the boxes above.` : `I couldn’t match that. Try “2019 VW Golf 7 GTI” or use the boxes above.`} <button class="text-link" data-open-ai="${esc(free.value)}">Ask Freakz instead</button></p>`; res.classList.add('show'); if (r && r.make) { const mk = el.querySelector(`#${uid}-vp [data-vp=make]`); mk.value = r.make; mk.dispatchEvent(new Event('change')); } }
    };
    el.querySelector(`#${uid}-go`).addEventListener('click', () => {
      if (free.value.trim()) return runFree();
      const car = W().garage.get(); if (car) return showCar(car);
      const mk = el.querySelector(`#${uid}-vp [data-vp=make]`);
      res.innerHTML = '<p class="mb-0" style="color:var(--text)">Pick your make, model and year above — or type your car in the box.</p>'; res.classList.add('show');
      (mk && !mk.value ? mk : free).focus();
    });
    free.addEventListener('keydown', e => { if (e.key === 'Enter') runFree(); });

    /* ---------- Tyre size ---------- */
    const g = k => el.querySelector(`[data-sw=${k}]`);
    const tip = el.querySelector('[data-sw-tip]'), swSum = el.querySelector('[data-sw-sum]'), swGo = el.querySelector('[data-sw-go]');
    const rftVal = () => { const rv = el.querySelector(`input[name="${uid}-rft"]:checked`); return rv ? rv.value : ''; };
    const tyreSize = () => F().parseTyre(`${g('w').value}/${g('p').value} R${g('r').value}`);
    const setTyre = str => { const t = F().parseTyre(str); if (!t) return; g('w').value = t.w; g('p').value = t.p; g('r').value = t.d; ['w', 'p', 'r'].forEach(k => g(k).dispatchEvent(new Event('change', { bubbles: true }))); };
    const tyreList = t => D().tyres.filter(x => F().tyreAvail(x, t)
      && (!g('type').value || x.type === g('type').value || (g('type').value === 'run-flat' && x.rft))
      && (rftVal() !== '1' || x.rft) && (rftVal() !== 'std' || x.type !== 'run-flat'));
    const swSummary = () => {
      const t = tyreSize(); if (!t) return;
      const n = tyreList(t).length, any = D().tyres.some(x => F().tyreAvail(x, t));
      const near = () => F().closestSizes(t, 3).map(s => `<button type="button" class="chip" data-tyre-near="${s}"><b class="mono">${s}</b></button>`).join(' ');
      if (!F().sizeKnown(t)) swSum.innerHTML = `<span class="f-warn">${t.str} isn’t a tyre size that’s made.</span> Check your sidewall. Closest real sizes: ${near()}`;
      else if (!any) swSum.innerHTML = `<span class="f-warn">No tyres listed in ${t.str} online yet</span> — it’s a real size, we source it to order. <a class="text-link" href="${BASE()}quote.html">Request a quote</a>`;
      else if (!n) swSum.innerHTML = `<span class="f-warn">No ${esc(g('type').selectedOptions[0].textContent.toLowerCase())}${rftVal() === '1' ? ' run-flat' : ''} tyres in ${t.str}.</span> Try “Any tyre type” or “Either”.`;
      else swSum.innerHTML = `Showing <b>${plural(n, 'tyre', 'tyres')}</b> in <b class="mono">${t.str}</b>${g('type').value ? ` · ${esc(g('type').selectedOptions[0].textContent)}` : ''}${rftVal() === '1' ? ' · run-flat' : rftVal() === 'std' ? ' · standard' : ''}`;
      swGo.textContent = n ? `Show ${plural(n, 'tyre', 'tyres')}` : 'Show tyres';
    };
    swSum.addEventListener('click', e => { const b = e.target.closest('[data-tyre-near]'); if (b) { setTyre(b.dataset.tyreNear); swSummary(); } });
    el.querySelectorAll('[data-rft-help]').forEach(btn => btn.addEventListener('click', () => WF.modal ? WF.modal(`<h3 class="h4">Run-flat or standard?</h3><p><strong>Run-flat (RFT/RSC/ZP)</strong> tyres have stiff reinforced sidewalls so you can keep driving about 80 km at up to 80 km/h after a puncture. Many BMWs, MINIs and some Mercedes, Lexus and Audi models come with run-flats and <em>no spare wheel</em>.</p><p><strong>Standard</strong> tyres ride softer and quieter and cost less, but if your car has no spare you’ll want a tyre repair kit or space-saver in the boot.</p><p>Run-flats need a car with tyre-pressure monitoring (TPMS). Don’t mix run-flat and standard tyres on the same axle. Not sure what’s on your car now? The sidewall shows RFT, RSC, ZP, SSR or a ★/MOE marking — or ask us.</p>`) : null));
    el.querySelectorAll('.sidewall:not(.sidewall--wheel) select').forEach(s => {
      const k = s.dataset.sw; const say = () => tip.textContent = TIPS[k](s.value);
      s.addEventListener('change', () => { say(); swSummary(); });
      window.WFSizePicker && window.WFSizePicker(s, say);
    });
    g('type').addEventListener('change', swSummary);
    el.querySelectorAll(`input[name="${uid}-rft"]`).forEach(r => r.addEventListener('change', swSummary));
    swGo.addEventListener('click', () => {
      const t = tyreSize();
      const q = new URLSearchParams({ size: t.str }); if (g('type').value) q.set('type', g('type').value); if (rftVal()) q.set('rft', rftVal());
      location.href = `${BASE()}tyres.html?${q}`;
    });
    swSummary();

    /* ---------- Wheel specs: Size · PCD · Width ---------- */
    const ws = k => el.querySelector(`[data-ws=${k}]`);
    const wsTip = el.querySelector('[data-ws-tip]'), wsSum = el.querySelector('[data-ws-sum]'), wsGo = el.querySelector('[data-ws-go]');
    const spec = () => ({ d: ws('d').value, w: ws('w').value, pcd: ws('pcd').value });
    const specTxt = q => [q.d && `${q.d}"`, q.w && `${q.w}J`].filter(Boolean).join(' × ') + (q.pcd ? `${q.d || q.w ? ' · ' : ''}${q.pcd}` : '') || 'any size';
    const wsSummary = () => {
      const q = spec(), m = F().wheelsForSpec(q), drilled = m.filter(x => x.drilled).length;
      if (m.length) wsSum.innerHTML = `Showing <b>${plural(m.length, 'wheel', 'wheels')}</b> in <b class="mono">${esc(specTxt(q))}</b>${drilled ? ` <span class="muted">(${drilled} drilled to order)</span>` : ''}`;
      else {
        // offer the nearest searches that do have stock, never a different size silently
        const alts = [];
        if (q.w) alts.push([{ ...q, w: '' }, `${q.d ? q.d + '" · ' : ''}any width${q.pcd ? ' · ' + q.pcd : ''}`]);
        if (q.d) alts.push([{ ...q, d: '' }, `any size${q.w ? ' × ' + q.w + 'J' : ''}${q.pcd ? ' · ' + q.pcd : ''}`]);
        const ok = alts.filter(([a]) => F().wheelsForSpec(a).length);
        wsSum.innerHTML = q.pcd && parseInt(q.pcd, 10) >= 6
          ? `<span class="f-warn">No ${q.pcd} wheels in the online catalogue.</span> Six-stud wheels are sourced to your bakkie’s load rating — <a class="text-link" href="${BASE()}quote.html">request a quote</a>.`
          : `<span class="f-warn">No exact match for ${esc(specTxt(q))}.</span> ${ok.length ? 'Try ' + ok.map(([a, l]) => `<button type="button" class="chip" data-ws-alt='${JSON.stringify(a)}'>${esc(l)} <span class="count">${F().wheelsForSpec(a).length}</span></button>`).join(' ') : `<a class="text-link" href="${BASE()}quote.html">Ask us to source it</a>`}`;
      }
      wsGo.textContent = m.length ? `Show ${plural(m.length, 'wheel', 'wheels')}` : 'Show wheels';
      wsGo.disabled = !m.length; wsGo.setAttribute('aria-disabled', String(!m.length));
    };
    wsSum.addEventListener('click', e => { const b = e.target.closest('[data-ws-alt]'); if (!b) return; const a = JSON.parse(b.dataset.wsAlt); ['d', 'w', 'pcd'].forEach(k => { ws(k).value = a[k]; ws(k).dispatchEvent(new Event('change', { bubbles: true })); }); wsSummary(); });
    const WSTIP = { d: 'd', w: 'j', pcd: 'pcd' };
    el.querySelectorAll('.sidewall--wheel select').forEach(s => {
      const say = () => wsTip.textContent = TIPS[WSTIP[s.dataset.ws]](s.value);
      s.addEventListener('change', () => { say(); wsSummary(); });
      window.WFSizePicker && window.WFSizePicker(s, say);
    });
    wsGo.addEventListener('click', () => {
      const q = new URLSearchParams(); Object.entries(spec()).forEach(([k, v]) => { if (v) q.set(k, v); });
      location.href = `${BASE()}wheels.html?${q}#results`;
    });
    wsSummary();
    return { showCar };
  }

  window.WFFinder = { mount, carLink };

  /* =========================================================
     BRAND LOGOS + BRAND PICKER (searchable ARIA combobox)
     WFBrands.logo(brand, {size})  -> logo plate HTML (real logo or typographic wordmark)
     WFBrands.picker(el, { groups, onSelect, value, label, placeholder, count })
     Logo files: assets/img/brands/*  (sources in assets/img/brands/SOURCES.md)
     ========================================================= */
  // dark: true = logo is white artwork, shown on an ink plate. No entry = wordmark chip (no official file found).
  const LOGOS = {
    'rotiform': { f: 'rotiform.svg' }, 'bbs': { f: 'bbs.svg' }, 'work-wheels': { f: 'work-wheels.svg' }, 'vossen': { f: 'vossen.svg' },
    'avant-garde': { f: 'avant-garde.png' }, 'wheel-freakz-select': { src: 'assets/brand/logo-dark-text.png?v=3' },
    'kw': { f: 'kw.svg' }, 'racechip': { f: 'racechip.png', dark: true },
    'michelin': { f: 'michelin.svg' }, 'pirelli': { f: 'pirelli.svg' }, 'continental': { f: 'continental.svg' }, 'bridgestone': { f: 'bridgestone.svg' },
    'dunlop': { f: 'dunlop.svg' }, 'hankook': { f: 'hankook.svg' }, 'yokohama': { f: 'yokohama.svg' }, 'bfgoodrich': { f: 'bfgoodrich.svg' },
    'toyo': { f: 'toyo.svg' }, 'falken': { f: 'falken.svg' }, 'kumho': { f: 'kumho.svg' }, 'general': { f: 'general.svg' },
    'goodyear': { f: 'goodyear.svg' }, '69-wheels': { f: '69-wheels.svg' }, 'forged-sa': { f: 'forged-sa.svg' },
    'h-r': { f: 'h-r.svg', dark: true }, 'giovanna': { f: 'giovanna.png', dark: true }, 'jom': { f: 'jom.jpg' }, 'fk': { f: 'fk.png' },
  };
  const GROUPS = { wheel: 'Wheel brands', tyre: 'Tyre brands', suspension: 'Suspension & tuning' };
  const groupOf = b => b.type === 'tuning' ? 'suspension' : b.type;
  function logo(b, o = {}) {
    const L = LOGOS[b.slug];
    const cls = `bl-plate${o.size ? ' bl-' + o.size : ''}`;
    if (!L) return `<span class="${cls} is-type" aria-hidden="true"><span>${esc(b.name)}</span></span>`;
    const src = BASE() + (L.src || 'assets/img/brands/' + L.f);
    // if a file ever goes missing, swap to the wordmark chip instead of a broken image
    return `<span class="${cls}${L.dark ? ' is-dark' : ''}" aria-hidden="true"><img src="${src}" alt="" loading="lazy" decoding="async" onerror="var p=this.parentNode;p.className+=' is-type';p.innerHTML='<span>'+${JSON.stringify(esc(b.name)).replace(/"/g, '&quot;')}+'</span>'"></span>`;
  }
  const hasLogo = b => !!LOGOS[b.slug];

  const CSS = `
.bl-plate{--h:38px;flex:none;display:inline-grid;place-items:center;height:var(--h);width:calc(var(--h)*2.6);padding:6px 10px;border-radius:10px;background:#fff;border:1px solid rgba(11,11,12,.08);box-shadow:0 1px 2px rgba(11,11,12,.05);overflow:hidden}
.bl-plate img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block}
.bl-plate.is-dark{background:#0B0B0C;border-color:rgba(255,255,255,.14)}
.bl-plate.is-type span{font-family:var(--f-wall);font-style:italic;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#0B0B0C;font-size:calc(var(--h)*.36);line-height:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.bl-sm{--h:30px}.bl-lg{--h:64px;padding:10px 16px;border-radius:14px}.bl-xl{--h:96px;padding:14px 22px;border-radius:18px}
[data-theme=dark] .bl-plate:not(.is-dark){background:#F4F5F7;border-color:transparent}
.bp{position:relative;min-width:0}
.bp-label{display:block;font-size:.78rem;font-weight:800;color:var(--text);margin-bottom:6px}
.bp-trigger{width:100%;min-height:54px;display:flex;align-items:center;gap:12px;padding:6px 44px 6px 8px;border-radius:var(--r-sm);border:1.5px solid var(--line-2);background:var(--card);color:var(--text);font:inherit;font-weight:700;text-align:left;cursor:pointer;position:relative;transition:border-color .2s,box-shadow .2s}
.bp-trigger:hover{border-color:var(--text-3)}
.bp-trigger:focus-visible,.bp[data-open=true] .bp-trigger{outline:none;border-color:var(--red);box-shadow:0 0 0 4px var(--red-soft)}
.bp-trigger .bp-ph{color:var(--text-3);font-weight:600;padding-left:8px}
.bp-trigger .bp-val{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-trigger .bp-val small{display:block;font-size:.75rem;font-weight:600;color:var(--text-3)}
.bp-trigger>svg.bp-chev{position:absolute;right:16px;top:50%;width:16px;height:16px;margin-top:-8px;color:var(--red);transition:transform .3s var(--ease)}
.bp[data-open=true] .bp-chev{transform:rotate(180deg)}
.bp-panel{position:absolute;z-index:60;left:0;right:0;top:calc(100% + 8px);min-width:min(360px,calc(100vw - 32px));background:var(--card);border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--shadow-lg);overflow:hidden;transform-origin:top center;animation:bpIn .22s var(--ease)}
@keyframes bpIn{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
.bp-head{display:none}
.bp-search{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--line)}
.bp-search svg{width:18px;height:18px;color:var(--text-3);flex:none}
.bp-search input{flex:1;min-width:0;border:0;background:transparent;color:var(--text);font:inherit;font-weight:600;font-size:1rem;min-height:40px;outline:none}
.bp-search input::placeholder{color:var(--text-3)}
.bp-list{max-height:min(380px,55vh);overflow-y:auto;overscroll-behavior:contain;padding:6px;scrollbar-width:thin}
.bp-gh{position:sticky;top:-6px;z-index:1;display:flex;justify-content:space-between;align-items:center;padding:10px 10px 6px;background:var(--card);font-family:var(--f-wall);font-style:italic;font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:.8rem;color:var(--text-3)}
.bp-gh span{font-family:var(--f-mono);font-style:normal;letter-spacing:0}
.bp-opt{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:12px;padding:8px 10px;border-radius:12px;cursor:pointer;color:var(--text);transition:background .15s}
.bp-opt .nm{font-weight:800;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bp-opt .sub{display:block;font-size:.78rem;font-weight:600;color:var(--text-3)}
.bp-opt .ct{font-family:var(--f-mono);font-size:.78rem;color:var(--text-3);white-space:nowrap}
.bp-opt:hover{background:var(--bg-2)}
.bp-opt.is-active{background:var(--bg-2);box-shadow:inset 3px 0 0 var(--red)}
.bp-opt[aria-selected=true] .nm::after{content:"";display:inline-block;width:8px;height:8px;margin-left:8px;border-radius:50%;background:var(--red);vertical-align:middle}
.bp-opt mark{background:var(--red-soft);color:inherit;border-radius:3px}
.bp-empty{padding:18px 16px;margin:0;color:var(--text-2);font-size:.92rem}
.bp-foot{display:flex;justify-content:space-between;gap:10px;padding:8px 14px;border-top:1px solid var(--line);font-size:.75rem;color:var(--text-3)}
.bp-foot kbd{font-family:var(--f-mono);font-size:.7rem;padding:1px 5px;border:1px solid var(--line-2);border-radius:4px}
.bp-scrim{display:none}
.bp-panel[hidden],.bp-scrim[hidden],.bp-empty[hidden],.bp-opt[hidden],.bp-list [role=group][hidden]{display:none!important}
@media (max-width:640px){
  .bp-panel{position:fixed;z-index:1001;left:0;right:0;bottom:0;top:auto;min-width:0;max-height:88svh;display:flex;flex-direction:column;border-radius:24px 24px 0 0;border-bottom:0;animation:bpUp .32s var(--ease);padding-bottom:env(safe-area-inset-bottom)}
  @keyframes bpUp{from{transform:translateY(100%)}to{transform:none}}
  .bp-head{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 6px}
  .bp-head::before{content:"";position:absolute;left:50%;top:6px;width:40px;height:4px;margin-left:-20px;border-radius:4px;background:var(--line-2)}
  .bp-head strong{font-family:var(--f-display);font-size:1.05rem;text-transform:uppercase}
  .bp-x{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:var(--bg-2);color:var(--text)}
  .bp-x svg{width:18px;height:18px}
  .bp-search{margin:6px 16px 4px;border:1.5px solid var(--line-2);border-radius:14px;padding:4px 12px}
  .bp-list{max-height:none;flex:1;padding:4px 10px 16px}
  .bp-opt{min-height:64px;padding:10px 8px;gap:14px}
  .bp-opt .bl-plate{--h:44px}
  .bp-foot{display:none}
  .bp-scrim{display:block;position:fixed;inset:0;z-index:1000;background:var(--overlay);animation:bpFade .25s ease}
  @keyframes bpFade{from{opacity:0}}
}
@media (prefers-reduced-motion:reduce){.bp-panel,.bp-scrim{animation:none}}
.bp-finder{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end}
.bp-finder .btn{min-height:54px}
.bp-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px;margin-top:14px}
.bp-tile{display:grid;place-items:center;gap:6px;padding:12px 8px 10px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--text);font-size:.74rem;font-weight:800;text-align:center;transition:border-color .2s,transform .3s var(--ease),box-shadow .3s}
.bp-tile:hover,.bp-tile:focus-visible{border-color:var(--text);transform:translateY(-2px);box-shadow:var(--shadow)}
.bp-tile .bl-plate{width:100%}
.bp-tile .ct{font-family:var(--f-mono);font-weight:500;color:var(--text-3)}
@media (max-width:640px){.bp-finder{grid-template-columns:1fr}.bp-finder .btn{width:100%}.bp-tiles{grid-template-columns:repeat(3,minmax(0,1fr))}.bp-tiles>a:nth-child(n+7){display:none}}
`;
  function injectCSS() { if (document.getElementById('wf-bp-css')) return; const s = document.createElement('style'); s.id = 'wf-bp-css'; s.textContent = CSS; document.head.appendChild(s); }

  const CHEV = '<svg class="bp-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9&]/g, '');
  const defCount = b => { const d = D(); return b.type === 'wheel' ? d.allWheels.filter(w => w.brand === b.name).length : b.type === 'tyre' ? d.tyres.filter(t => t.brand === b.name).length : b.type === 'suspension' ? (d.suspension || []).filter(s => s.brand === b.name).length : (d.accessories || []).filter(a => a.brand === b.name).length; };

  function picker(root, o = {}) {
    injectCSS();
    const id = 'bp' + Math.random().toString(36).slice(2, 7);
    const groups = o.groups || ['wheel', 'tyre'];
    const count = o.count || defCount;
    const unit = (b, n) => (b.type === 'wheel' ? 'style' : b.type === 'tyre' ? 'range' : 'product') + (n === 1 ? '' : 's');
    const list = D().brands.filter(b => groups.includes(groupOf(b))).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    let value = o.value ? list.find(b => b.slug === o.value) || null : null;
    const fine = () => window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    root.innerHTML = `<div class="bp" data-open="false">
      <span class="bp-label" id="${id}-lab">${esc(o.label || 'Brand')}</span>
      <button type="button" class="bp-trigger" id="${id}-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-panel" aria-labelledby="${id}-lab ${id}-btn"></button>
      <div class="bp-scrim" hidden></div>
      <div class="bp-panel" id="${id}-panel" hidden>
        <div class="bp-head"><strong>${esc(o.sheetTitle || 'Choose a brand')}</strong><button type="button" class="bp-x" aria-label="Close brand list">${X}</button></div>
        <div class="bp-search">${SEARCH}<input type="text" role="combobox" aria-expanded="true" aria-controls="${id}-lb" aria-autocomplete="list" aria-activedescendant="" aria-label="Search brands" placeholder="Search ${list.length} brands" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"></div>
        <div class="bp-list" role="listbox" id="${id}-lb" aria-labelledby="${id}-lab" tabindex="-1" data-lenis-prevent>
          ${groups.map(g => { const items = list.filter(b => groupOf(b) === g); return items.length ? `<div role="group" aria-labelledby="${id}-g-${g}" data-g="${g}"><div class="bp-gh" id="${id}-g-${g}">${GROUPS[g]} <span aria-hidden="true">${items.length}</span></div>${items.map(b => { const n = count(b); return `<div class="bp-opt" role="option" id="${id}-o-${b.slug}" data-slug="${b.slug}" aria-selected="false">${logo(b)}<span><span class="nm">${esc(b.name)}</span><span class="sub">${esc(b.country && b.country !== '—' ? b.country : GROUPS[g].replace(' brands', ''))}</span></span><span class="ct">${n ? `${n} ${unit(b, n)}` : 'To order'}</span></div>`; }).join('')}</div>` : ''; }).join('')}
        </div>
        <p class="bp-empty" role="status" hidden></p>
        <div class="bp-foot" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> move · <kbd>Enter</kbd> select</span><span><kbd>Esc</kbd> close</span></div>
      </div>
    </div>`;
    const wrap = root.firstElementChild, btn = wrap.querySelector('.bp-trigger'), panel = wrap.querySelector('.bp-panel'), scrim = wrap.querySelector('.bp-scrim');
    const input = panel.querySelector('input'), lb = panel.querySelector('[role=listbox]'), empty = panel.querySelector('.bp-empty');
    const opts = [...lb.querySelectorAll('[role=option]')];
    let active = -1;
    const visible = () => opts.filter(x => !x.hidden);
    const paintBtn = () => {
      btn.innerHTML = value ? `${logo(value, { size: 'sm' })}<span class="bp-val">${esc(value.name)}<small>${esc(GROUPS[groupOf(value)])}</small></span>${CHEV}` : `<span class="bp-ph">${esc(o.placeholder || 'Choose a brand')}</span>${CHEV}`;
      opts.forEach(x => x.setAttribute('aria-selected', !!value && x.dataset.slug === value.slug));
    };
    const setActive = (el, scroll = true) => {
      opts.forEach(x => x.classList.remove('is-active'));
      active = el ? opts.indexOf(el) : -1;
      if (el) { el.classList.add('is-active'); input.setAttribute('aria-activedescendant', el.id); if (scroll) el.scrollIntoView({ block: 'nearest' }); }
      else input.setAttribute('aria-activedescendant', '');
    };
    const filter = q => {
      const nq = norm(q);
      opts.forEach(x => {
        const b = list.find(y => y.slug === x.dataset.slug);
        const hit = !nq || norm(b.name).includes(nq) || norm(b.country).startsWith(nq);
        x.hidden = !hit;
        const nm = x.querySelector('.nm');
        if (hit && q.trim()) { const i = b.name.toLowerCase().indexOf(q.trim().toLowerCase()); nm.innerHTML = i >= 0 ? `${esc(b.name.slice(0, i))}<mark>${esc(b.name.slice(i, i + q.trim().length))}</mark>${esc(b.name.slice(i + q.trim().length))}` : esc(b.name); }
        else nm.textContent = b.name;
      });
      lb.querySelectorAll('[role=group]').forEach(g => { g.hidden = !g.querySelector('[role=option]:not([hidden])'); });
      const v = visible();
      empty.hidden = !!v.length;
      if (!v.length) empty.innerHTML = `No brand matches “${esc(q)}”. <a class="text-link" href="${BASE()}brands.html">See all brands A–Z</a> or <a class="text-link" href="${BASE()}contact.html">ask us to source it</a>.`;
      setActive(v[0] || null);
    };
    const isOpen = () => wrap.dataset.open === 'true';
    const open = (seed = '') => {
      if (isOpen()) return;
      wrap.dataset.open = 'true'; btn.setAttribute('aria-expanded', 'true'); panel.hidden = false;
      const sheet = !window.matchMedia('(min-width: 641px)').matches;
      // sheet: portal to <body> so no transformed/blurred ancestor traps position:fixed
      if (sheet) { document.body.append(scrim, panel); scrim.hidden = false; document.documentElement.style.overflow = 'hidden'; W() && W().lenis && W().lenis.stop && W().lenis.stop(); }
      input.value = seed; filter(seed);
      if (!seed && value) setActive(opts.find(x => x.dataset.slug === value.slug));
      if (fine() || seed || !sheet) input.focus({ preventScroll: true }); else lb.focus({ preventScroll: true });
      document.addEventListener('pointerdown', outside, true);
    };
    const close = (refocus = true) => {
      if (!isOpen()) return;
      wrap.dataset.open = 'false'; btn.setAttribute('aria-expanded', 'false'); panel.hidden = true; scrim.hidden = true;
      document.documentElement.style.overflow = ''; W() && W().lenis && W().lenis.start && W().lenis.start();
      document.removeEventListener('pointerdown', outside, true);
      if (panel.parentNode !== wrap) wrap.append(scrim, panel);
      if (refocus) btn.focus({ preventScroll: true });
    };
    const outside = e => { if ((!wrap.contains(e.target) && !panel.contains(e.target)) || e.target === scrim) close(false); };
    const choose = el => {
      if (!el) return;
      value = list.find(b => b.slug === el.dataset.slug) || null;
      paintBtn(); close();
      o.onSelect && o.onSelect(value);
    };
    const move = d => { const v = visible(); if (!v.length) return; let i = v.indexOf(opts[active]); i = i < 0 ? (d > 0 ? 0 : v.length - 1) : Math.max(0, Math.min(v.length - 1, i + d)); setActive(v[i]); };
    btn.addEventListener('click', () => isOpen() ? close() : open());
    btn.addEventListener('keydown', e => {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); if (e.key === 'ArrowUp') move(-1); }
      else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(e.key); }
    });
    const keys = e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Home' && e.target !== input) { e.preventDefault(); setActive(visible()[0]); }
      else if (e.key === 'End' && e.target !== input) { e.preventDefault(); const v = visible(); setActive(v[v.length - 1]); }
      else if (e.key === 'PageDown') { e.preventDefault(); move(6); }
      else if (e.key === 'PageUp') { e.preventDefault(); move(-6); }
      else if (e.key === 'Enter') { e.preventDefault(); choose(opts[active]); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (input.value) { input.value = ''; filter(''); } else close(); }
      else if (e.key === 'Tab') close(false);
      else if (e.target === lb && e.key.length === 1 && /\S/.test(e.key)) { input.focus(); }
    };
    input.addEventListener('keydown', keys); lb.addEventListener('keydown', keys);
    input.addEventListener('input', () => filter(input.value));
    lb.addEventListener('click', e => choose(e.target.closest('[role=option]')));
    lb.addEventListener('pointermove', e => { const el = e.target.closest('[role=option]'); if (el && opts[active] !== el) setActive(el, false); });
    panel.querySelector('.bp-x').addEventListener('click', () => close());
    scrim.addEventListener('click', () => close());
    paintBtn();
    return { open, close, get value() { return value; }, set(slug) { value = list.find(b => b.slug === slug) || null; paintBtn(); } };
  }

  window.WFBrands = { logo, picker, hasLogo, LOGOS, injectCSS };
})();
