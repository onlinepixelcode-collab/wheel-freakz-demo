/* =========================================================
   WHEEL FREAKZ — Find My Fitment panel (5 tabs)
   WFFinder.mount(el, { compact, onCar })
   ========================================================= */
(function () {
  const W = () => window.WF, F = () => window.WFFit, D = () => window.WF_DATA;
  const esc = s => W().esc(s);
  const POP_W = [205, 215, 225, 235, 245, 255, 265, 275], ALL_W = [155, 165, 175, 185, 195, 205, 215, 225, 235, 245, 255, 265, 275, 285, 295, 305, 315, 325, 335];
  const POP_P = [35, 40, 45, 55, 65], ALL_P = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85];
  const POP_R = [17, 18, 19, 16], ALL_R = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24];
  const opts = (pop, all, sel, suf = '') => `<optgroup label="Most popular">${pop.map(v => `<option value="${v}" ${v == sel ? 'selected' : ''}>${v}${suf}</option>`).join('')}</optgroup><optgroup label="All">${all.map(v => `<option value="${v}">${v}${suf}</option>`).join('')}</optgroup>`;
  const TIPS = {
    w: n => `${n} — section width in millimetres, sidewall to sidewall.`,
    p: n => `${n} — the sidewall is ${n}% as tall as the tyre is wide. Lower = sportier, firmer.`,
    r: n => `R${n} — radial construction, fits a ${n}-inch wheel.`,
  };
  const BASE = () => W().BASE;

  function carLink(car) { return `${BASE()}car.html?car=${encodeURIComponent([car.make, car.model, car.year, car.gen, car.variantIdx || 0].join('|'))}`; }

  function mount(el, o = {}) {
    const uid = 'f' + Math.random().toString(36).slice(2, 7);
    const brands = D().brands.filter(b => b.type === 'wheel' || b.type === 'tyre').sort((a, b) => a.name.localeCompare(b.name));
    const count = b => b.type === 'wheel' ? D().allWheels.filter(w => w.brand === b.name).length : D().tyres.filter(t => t.brand === b.name).length;
    el.classList.add('finder', 'glass');
    el.innerHTML = `
      <div class="tabs" role="tablist" aria-label="Find my fitment">
        <button class="tab" role="tab" aria-selected="true" aria-controls="${uid}-v" id="${uid}-tv"><span class="n">01</span>Vehicle</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-s" id="${uid}-ts" tabindex="-1"><span class="n">02</span>Tyre size</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-w" id="${uid}-tw" tabindex="-1"><span class="n">03</span>Wheel specs</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-b" id="${uid}-tb" tabindex="-1"><span class="n">04</span>Brand</button>
        <button class="tab" role="tab" aria-selected="false" aria-controls="${uid}-r" id="${uid}-tr" tabindex="-1"><span class="n">05</span>VIN</button>
      </div>
      <div role="tabpanel" id="${uid}-v" aria-labelledby="${uid}-tv">
        <div class="finder-row" id="${uid}-vp"></div>
        <div class="finder-free"><input class="input" id="${uid}-free" placeholder="Or just type it: “2026 BMW M5”, “Golf 7 R”, “F80 M3”" aria-label="Type your car" autocomplete="off"><button class="btn btn-primary" id="${uid}-go" data-magnetic>Find fitment</button></div>
        <div class="fit-result" id="${uid}-res" aria-live="polite"></div>
      </div>
      <div role="tabpanel" id="${uid}-s" aria-labelledby="${uid}-ts" hidden>
        <div class="sidewall">
          <div class="sw-arc" aria-hidden="true"></div>
          <div class="sw-row">
            <select aria-label="Tyre width" data-sw="w">${opts(POP_W, ALL_W, 225)}</select><span class="sw-sep">/</span>
            <select aria-label="Tyre profile" data-sw="p">${opts(POP_P, ALL_P, 40)}</select><span class="sw-sep">R</span>
            <select aria-label="Rim diameter" data-sw="r">${opts(POP_R, ALL_R, 18)}</select>
          </div>
          <div class="sw-tip" data-sw-tip>Hover or change a number to see what it means.</div>
        </div>
        <div class="flex flex-wrap mt-2" style="justify-content:space-between">
          <div class="flex flex-wrap">
            <select class="select" style="width:auto" data-sw="type" aria-label="Tyre type"><option value="">Any type</option><option value="performance">Performance</option><option value="touring">Comfort / touring</option><option value="all-season">All-season</option><option value="all-terrain">All-terrain</option><option value="mud-terrain">Mud-terrain</option><option value="run-flat">Run-flat</option></select>
            <label class="check" style="align-items:center"><input type="checkbox" data-sw="rft"> Run-flat only</label>
          </div>
          <button class="btn btn-primary" data-sw-go>Show tyres</button>
        </div>
      </div>
      <div role="tabpanel" id="${uid}-w" aria-labelledby="${uid}-tw" hidden>
        <div class="finder-row" style="grid-template-columns:repeat(4,minmax(0,1fr))">
          <div class="field"><label>Diameter</label><select class="select" data-ws="d"><option value="">Any</option>${[15, 16, 17, 18, 19, 20, 21, 22, 23].map(d => `<option value="${d}">${d}"</option>`).join('')}</select></div>
          <div class="field"><label>Width</label><select class="select" data-ws="w"><option value="">Any</option>${[7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11].map(d => `<option value="${d}">${d}J</option>`).join('')}</select></div>
          <div class="field"><label>PCD</label><select class="select" data-ws="pcd"><option value="">Any</option><optgroup label="Most popular"><option>5x112</option><option>5x120</option><option>5x100</option><option>4x100</option><option>6x139.7</option></optgroup><optgroup label="All"><option>4x100</option><option>4x108</option><option>4x114.3</option><option>5x100</option><option>5x108</option><option>5x112</option><option>5x114.3</option><option>5x120</option><option>5x130</option><option>6x114.3</option><option>6x139.7</option></optgroup></select></div>
          <div class="field"><label>Offset (ET)</label><select class="select" data-ws="et"><option value="">Any</option>${['15–25', '26–35', '36–45', '46–55'].map(x => `<option>${x}</option>`).join('')}</select></div>
          <div class="field"><label>Centre bore</label><select class="select" data-ws="cb"><option value="">Any</option><option>57.1</option><option>66.6</option><option>72.6</option><option>73.1</option></select></div>
          <div class="field"><label>Finish</label><select class="select" data-ws="colour"><option value="">Any</option><option>Black</option><option>Silver</option><option>Bronze</option><option>Gold</option><option>Gunmetal</option><option>Polished lip</option></select></div>
          <div class="field"><label>Construction</label><select class="select" data-ws="build"><option value="">Any</option><option>Cast</option><option>Flow-formed</option><option>Forged</option><option>Multi-piece</option></select></div>
          <div class="field"><label>Style</label><select class="select" data-ws="look"><option value="">Any</option><option>Mesh</option><option>Multi-spoke</option><option>5-spoke</option><option>6-spoke</option><option>Concave</option><option>Deep dish</option><option>Turbine</option></select></div>
        </div>
        <div class="flex mt-2" style="justify-content:flex-end"><button class="btn btn-primary" data-ws-go>Show wheels</button></div>
      </div>
      <div role="tabpanel" id="${uid}-b" aria-labelledby="${uid}-tb" hidden>
        <div class="flex flex-wrap" style="gap:8px">${brands.map(b => `<a class="chip" href="${BASE()}brand.html?b=${b.slug}">${esc(b.name)} <span class="count">${count(b)}</span></a>`).join('')}</div>
        <p class="small mt-2 mb-0">Suspension too: <a class="text-link" href="${BASE()}brand.html?b=h-r">H&amp;R</a>, <a class="text-link" href="${BASE()}brand.html?b=kw">KW</a>, <a class="text-link" href="${BASE()}brand.html?b=jom">JOM</a>, <a class="text-link" href="${BASE()}brand.html?b=fk">FK</a> · <a class="text-link" href="${BASE()}brands.html">All brands A–Z</a></p>
      </div>
      <div role="tabpanel" id="${uid}-r" aria-labelledby="${uid}-tr" hidden>
        <div class="finder-free" style="margin-top:0"><input class="input mono" id="${uid}-vin" maxlength="17" placeholder="17-character VIN (on your licence disc)" aria-label="VIN number" autocomplete="off" style="text-transform:uppercase"><button class="btn btn-primary" id="${uid}-vgo">Decode VIN</button></div>
        <p class="small mt-2 mb-0">We read the manufacturer and model year from your VIN, then you pick the model. Licence-plate lookup needs a licensed SA vehicle-data provider and is switched on when the store goes live.</p>
        <div class="fit-result" id="${uid}-vres" aria-live="polite"></div>
      </div>`;

    // init tabs on this element (core motion() may have already run)
    const tl = el.querySelector('[role=tablist]'); const tabs = [...tl.querySelectorAll('[role=tab]')];
    tabs.forEach(t => t.addEventListener('click', () => { tabs.forEach(x => { x.setAttribute('aria-selected', x === t); x.tabIndex = x === t ? 0 : -1; el.querySelector('#' + x.getAttribute('aria-controls')).hidden = x !== t; }); }));

    const res = el.querySelector(`#${uid}-res`);
    const showCar = car => {
      const n = F().wheelsForCar(car).length; const tsz = F().carTyreSizes(car);
      const nt = F().tyresForSize(car.front.tyre).length;
      res.innerHTML = `<div class="flex between flex-wrap mb-2"><div><div class="wall" style="color:var(--red-ink)">Your car</div><div class="h4">${esc(car.label)} <span class="muted" style="font-weight:600">· ${esc(car.gen)} · ${esc(car.variant)}</span></div></div><button class="btn btn-ghost btn-sm" data-save-car>${W().icon('check')} Saved to Garage</button></div>
        ${W().carSpecHTML(car)}
        <div class="flex flex-wrap mt-3">
          <a class="btn btn-primary" href="${BASE()}wheels.html">${n} wheels that fit</a>
          <a class="btn btn-dark" href="${BASE()}tyres.html?size=${encodeURIComponent(tsz[0].str)}${tsz[1] ? '&rear=' + encodeURIComponent(tsz[1].str) : ''}">${nt} tyres in ${esc(tsz[0].str)}</a>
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
      else { res.innerHTML = `<p class="mb-0" style="color:var(--text)">${r && r.make ? `Found <b>${esc(r.make)}</b> — which model? Pick it above.` : `I couldn’t match that. Try “2019 VW Golf 7 GTI” or use the dropdowns.`} <button class="text-link" data-open-ai="${esc(free.value)}">Ask Freakz instead</button></p>`; res.classList.add('show'); if (r && r.make) { const mk = el.querySelector(`#${uid}-vp [data-vp=make]`); mk.value = r.make; mk.dispatchEvent(new Event('change')); } }
    };
    el.querySelector(`#${uid}-go`).addEventListener('click', () => { if (free.value.trim()) runFree(); else { const car = W().garage.get(); if (car) showCar(car); else free.focus(); } });
    free.addEventListener('keydown', e => { if (e.key === 'Enter') runFree(); });

    // sidewall
    const tip = el.querySelector('[data-sw-tip]');
    el.querySelectorAll('.sidewall select').forEach(s => {
      const k = s.dataset.sw; const say = () => tip.textContent = TIPS[k](s.value);
      s.addEventListener('mouseenter', say); s.addEventListener('focus', say); s.addEventListener('change', say);
    });
    el.querySelector('[data-sw-go]').addEventListener('click', () => {
      const g = k => el.querySelector(`[data-sw=${k}]`);
      const size = `${g('w').value}/${g('p').value} R${g('r').value}`;
      const q = new URLSearchParams({ size }); if (g('type').value) q.set('type', g('type').value); if (g('rft').checked) q.set('rft', '1');
      location.href = `${BASE()}tyres.html?${q}`;
    });
    // wheel specs
    el.querySelector('[data-ws-go]').addEventListener('click', () => {
      const q = new URLSearchParams(); el.querySelectorAll('[data-ws]').forEach(s => { if (s.value) q.set(s.dataset.ws, s.value); });
      location.href = `${BASE()}wheels.html?${q}#results`;
    });
    // VIN
    const vin = el.querySelector(`#${uid}-vin`), vres = el.querySelector(`#${uid}-vres`);
    const runVin = () => {
      const r = decodeVIN(vin.value);
      if (!r.ok) { vres.innerHTML = `<p class="mb-0 text-red-ink">${esc(r.msg)}</p>`; vres.classList.add('show'); return; }
      vres.innerHTML = `<p style="color:var(--text)"><b>${esc(r.make || 'Unknown maker')}</b>${r.country ? ' · built in ' + esc(r.country) : ''}${r.year ? ` · model year <b>${r.year}</b>` : ''}. Now pick the model:</p><div class="finder-row" id="${uid}-vinp"></div>`;
      vres.classList.add('show');
      const vp = W().vehiclePicker(vres.querySelector(`#${uid}-vinp`), { onCar: car => { tabs[0].click(); showCar(car); } , initial: null});
      if (r.make && vp) { vp.make.value = r.make; vp.make.dispatchEvent(new Event('change')); }
    };
    el.querySelector(`#${uid}-vgo`).addEventListener('click', runVin);
    vin.addEventListener('keydown', e => { if (e.key === 'Enter') runVin(); });
    return { showCar };
  }

  /* VIN: WMI (first 3 chars) -> maker; 10th char -> model year */
  const WMI = { WBA: 'BMW', WBS: 'BMW', WBY: 'BMW', WMW: 'MINI', WVW: 'Volkswagen', WVG: 'Volkswagen', WV1: 'Volkswagen', WV2: 'Volkswagen', AAV: 'Volkswagen', WAU: 'Audi', WUA: 'Audi', WDD: 'Mercedes-Benz', WDC: 'Mercedes-Benz', WDB: 'Mercedes-Benz', W1K: 'Mercedes-Benz', W1N: 'Mercedes-Benz', WMX: 'Mercedes-Benz', ADD: 'Mercedes-Benz', WP0: 'Porsche', WP1: 'Porsche', JTD: 'Toyota', JTE: 'Toyota', JTN: 'Toyota', JT2: 'Toyota', AHT: 'Toyota', MR0: 'Toyota', JN1: 'Nissan', JN8: 'Nissan', ADN: 'Nissan', JHM: 'Honda', SHH: 'Honda', KMH: 'Hyundai', KNA: 'Kia', KND: 'Kia', SAL: 'Land Rover', SAJ: 'Jaguar', AFA: 'Ford', WF0: 'Ford', '1FA': 'Ford', MNA: 'Ford', JS2: 'Suzuki', JSA: 'Suzuki', MA3: 'Suzuki', ZFA: 'Fiat', ZAR: 'Alfa Romeo', VF1: 'Renault', VF3: 'Peugeot', VF7: 'Citroën', YV1: 'Volvo', JM1: 'Mazda', JF1: 'Subaru', JMB: 'Mitsubishi', MPA: 'Isuzu', LGW: 'GWM', LVS: 'Ford', LSV: 'Volkswagen', LC0: 'BYD', LVV: 'Chery', TMB: 'Skoda', VSS: 'Seat', ZHW: 'Lamborghini', ZFF: 'Ferrari', SCF: 'Aston Martin', SBM: 'McLaren', '5YJ': 'Tesla', LRW: 'Tesla' };
  const CTRY = { A: 'South Africa', J: 'Japan', K: 'South Korea', L: 'China', M: 'India / Thailand', S: 'United Kingdom', T: 'Czech Republic / Switzerland', V: 'France / Spain', W: 'Germany', Y: 'Sweden / Finland', Z: 'Italy', 1: 'USA', 4: 'USA', 5: 'USA' };
  const YR = 'ABCDEFGHJKLMNPRSTVWXY123456789';
  function decodeVIN(v) {
    v = (v || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (v.length !== 17) return { ok: false, msg: 'A VIN has exactly 17 characters — check your licence disc.' };
    if (/[IOQ]/.test(v)) return { ok: false, msg: 'VINs never use the letters I, O or Q — check for a 1 or 0.' };
    const make = WMI[v.slice(0, 3)] || null;
    const yc = v[9]; const i = YR.indexOf(yc);
    let year = null;
    if (i >= 0) { const a = 1980 + i, b = a + 30; year = b <= new Date().getFullYear() + 1 ? b : a; }
    return { ok: true, make, year, country: CTRY[v[0]] || null };
  }

  window.WFFinder = { mount, decodeVIN, carLink };
})();
