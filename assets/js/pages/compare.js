(function () {
  const W = window.WF, D = window.WF_DATA, F = window.WFFit, C = window.WFC;
  const esc = W.esc, B = W.BASE, money = W.money;
  const arena = document.getElementById('arena');
  const dial = document.getElementById('dial'), styleIn = document.getElementById('style'), budget = document.getElementById('budget'), same = document.getElementById('same');
  const read = document.getElementById('dial-read');

  const DUELS = [
    { t: 'The UHP showdown', s: 'Michelin PS4S vs Pirelli P Zero vs Conti SportContact 7', type: 'tyre', ids: ['michelin-ps4s', 'pirelli-pzero-pz4', 'conti-sc7'], size: '255/35 R19' },
    { t: 'Bakkie all-terrain', s: 'BFGoodrich KO2 vs Toyo A/T III vs General Grabber AT3', type: 'tyre', ids: ['bfg-ko2', 'toyo-at3', 'general-at3'], size: '265/65 R17' },
    { t: 'Hot-hatch value', s: 'Hankook evo3 vs Falken FK520 vs Kumho PS71', type: 'tyre', ids: ['hankook-s1-evo3', 'falken-fk520', 'kumho-ps71'], size: '225/40 R18' },
    { t: 'Mesh vs mesh', s: 'Rally Mesh vs LM Mesh vs Cross-Lace', type: 'wheel', ids: ['rally-mesh', 'lm-mesh', 'cross-lace'] },
    { t: 'Flow-formed five', s: 'Arrow FF vs Split Y vs Bruiser Twin-5', type: 'wheel', ids: ['arrow-ff', 'split-y', 'bruiser-twin-5'] },
    { t: 'Forged heavyweights', s: "69 Wheels FF3 vs Forged SA Edition '26 vs BBS FI-R", type: 'wheel', ids: ['69-ff3', 'forged-sa-ed26', 'bbs-fi-r'] },
  ];

  function load(d) {
    W.compare.clear();
    d.ids.forEach(id => W.compare.toggle(d.type === 'tyre' ? { key: `tyre:${id}:${d.size}`, type: 'tyre', id, size: d.size } : { key: 'wheel:' + id, type: 'wheel', id }));
    render();
    window.scrollTo({ top: 0, behavior: W.reduce ? 'auto' : 'smooth' });
  }

  function empty() {
    dial.hidden = true;
    arena.innerHTML = `<div class="cm-empty">${W.rimSVG(5, 'roller')}<h2 class="h3">Nothing in the ring yet</h2>
      <p class="lead" style="margin:12px auto 0">Tap the ${W.icon('compare', '')} compare icon on any wheel or tyre, or start with one of these popular duels.</p></div>
      <div class="duels" data-stagger>${DUELS.map((d, i) => `<button class="duel-pick" data-duel="${i}" data-tilt="6"><span class="badge">${d.type === 'tyre' ? 'Tyres' : 'Wheels'}</span><strong>${esc(d.t)}</strong><span>${esc(d.s)}</span><span class="link-arrow">Load duel ${W.icon('arrow')}</span></button>`).join('')}</div>
      <div class="flex flex-wrap center mt-4" style="justify-content:center"><a class="btn btn-dark" href="${B}wheels.html">Browse wheels</a><a class="btn btn-ghost" href="${B}tyres.html">Browse tyres</a></div>`;
    arena.querySelectorAll('[data-duel]').forEach(b => b.addEventListener('click', () => load(DUELS[+b.dataset.duel])));
    W.reveal(arena); C.tilt(arena);
  }

  function tyreScore(t, k, price) {
    const w = [(1 - k) * 1.2 + 0.4, 0.4 + k * 1.6, 1, (1 - k) * 1.4 + 0.2, (1 - k) * 1.4 + 0.2];
    let s = t.r.reduce((a, v, i) => a + v * w[i], 0) / (10 * w.reduce((a, b) => a + b, 0)) * 100;
    if (budget.checked) s -= (price - 1500) / 120;
    return Math.max(0, Math.min(100, Math.round(s)));
  }
  const BUILD = { Forged: 96, 'Multi-piece': 90, 'Flow-formed': 80, Cast: 62 };
  function wheelScore(w, k, minP, maxP, car) {
    const p = Math.min(...w.sizes.map(s => s.p));
    const value = 100 - ((p - minP) / Math.max(1, maxP - minP)) * 60;
    const perf = BUILD[w.build] || 60;
    let s = (1 - k) * value + k * perf;
    if (budget.checked) s = s * 0.6 + value * 0.4;
    if (car && F.wheelFits(w, car).status !== 'fits') s -= 25;
    return Math.max(0, Math.min(100, Math.round(s)));
  }

  function render() {
    const items = W.compare.all();
    if (!items.length) return empty();
    dial.hidden = false;
    const type = items[0].type;
    const k = styleIn.value / 100;
    document.getElementById('dial-l').textContent = type === 'tyre' ? 'Comfort' : 'Value';
    document.getElementById('dial-r').textContent = type === 'tyre' ? 'Track' : 'Performance';
    read.textContent = type === 'tyre' ? (k < .25 ? 'Quiet long-distance cruiser' : k < .45 ? 'Comfort-biased daily' : k < .6 ? 'Balanced all-rounder' : k < .8 ? 'Spirited weekend driver' : 'Track-day hero')
      : (k < .3 ? 'Best bang for buck' : k < .7 ? 'Balanced build' : 'Lightest, strongest construction');
    const car = W.garage.get();
    let cols;
    if (type === 'tyre') {
      cols = items.map(it => { const t = C.findTyre(it.id); if (!t) return null; const size = it.size || (it.key || '').split(':')[2] || '225/40 R18'; const ps = F.parseTyre(size); const avail = F.tyreAvail(t, size); const price = F.tyrePrice(t, size); const lisr = F.typicalLiSr(ps, t); return { it, t, size: ps.str, avail, price, lisr, score: tyreScore(t, k, price) }; }).filter(Boolean);
    } else {
      const ws = items.map(it => C.findWheel(it.id)).filter(Boolean);
      const ps = ws.map(w => Math.min(...w.sizes.map(s => s.p)));
      const minP = Math.min(...ps), maxP = Math.max(...ps);
      cols = items.map(it => { const w = C.findWheel(it.id); if (!w) return null; return { it, w, score: wheelScore(w, k, minP, maxP, car), fit: car ? F.wheelFits(w, car) : null }; }).filter(Boolean);
    }
    const best = Math.max(...cols.map(c => c.score));
    const prevDuel = arena.querySelector('.duel');
    if (prevDuel && prevDuel.dataset.sig === items.map(i => i.key).join('|')) return update(cols, best, type);

    const fighter = c => {
      const name = type === 'tyre' ? `${c.t.brand} ${c.t.name}` : `${c.w.brand} ${c.w.name}`;
      const href = type === 'tyre' ? `${B}tyre.html?id=${c.t.id}&size=${encodeURIComponent(c.size)}` : `${B}wheel.html?id=${c.w.id}`;
      const price = type === 'tyre' ? c.price : Math.min(...c.w.sizes.map(s => s.p));
      const fitHTML = type === 'wheel' && c.fit ? `<span class="cm-fit ${c.fit.status === 'fits' ? 'ok' : 'no'}">${W.icon(c.fit.status === 'fits' ? 'check' : 'x')}${c.fit.status === 'fits' ? `Fits your ${esc(car.short)}` : esc(c.fit.reason || 'Doesn’t fit')}</span>` : '';
      const cartItem = type === 'tyre'
        ? { key: `tyre:${c.t.id}:${c.size}`, type: 'tyre', id: c.t.id, name: `${c.t.brand} ${c.t.name} ${c.size}`, price: c.price, qty: 4, img: `assets/img/renders/tyre-${c.t.id}.png`, meta: `${c.lisr.li}${c.lisr.sr} · fitted & balanced` }
        : { key: `wheel:${c.w.id}:${c.w.sizes[0].d}x${c.w.sizes[0].w}`, type: 'wheel', id: c.w.id, name: `${c.w.brand} ${c.w.name} ${c.w.sizes[0].d}×${c.w.sizes[0].w}J ET${c.w.sizes[0].et}`, price: c.w.sizes[0].p, qty: 4, img: c.w.render, meta: `${c.w.colour} · set of 4` };
      return `<article class="fighter" data-key="${esc(c.it.key)}" data-tilt="5">
        <span class="badge badge-red crown">${W.icon('star')} Best for you</span>
        <button class="icon-btn rm" data-rm="${esc(c.it.key)}" aria-label="Remove ${esc(name)}">${W.icon('x')}</button>
        <div class="media">${C.thumb(c.it, '').replace('cm-thumb', 'cm-thumb-fill')}</div>
        <div class="body">
          <span class="p-brand">${esc(type === 'tyre' ? c.t.brand : c.w.brand)}</span>
          <a class="p-name ${type === 'tyre' ? 'red' : ''}" href="${href}">${esc(type === 'tyre' ? c.t.name : c.w.name)}</a>
          <span class="p-spec">${type === 'tyre' ? `${esc(c.size)} ${c.lisr.li}${c.lisr.sr}` : esc(c.w.look + ' · ' + c.w.build)}</span>
          ${fitHTML}
          <div class="flex between mt-2" style="align-items:center">
            <div class="ring" data-ring><svg viewBox="0 0 84 84"><circle class="bg" cx="42" cy="42" r="36"/><circle class="fg" cx="42" cy="42" r="36" stroke-dasharray="226.2" stroke-dashoffset="226.2"/></svg><b>0</b><small>Score</small></div>
            <div style="text-align:right"><div class="price" style="font-size:1.25rem">${type === 'tyre' && !c.avail ? '—' : money(price)}</div><div class="tiny muted">${type === 'tyre' ? (c.avail ? 'per tyre, fitted' : 'not made in this size') : 'per wheel from'}</div></div>
          </div>
          <button class="btn btn-primary btn-sm btn-block mt-3" data-add-quote='${esc(JSON.stringify(cartItem))}' ${type === 'tyre' && !c.avail ? 'disabled' : ''}>${W.icon('quote')} Add set of 4 to quote</button>
        </div>
      </article>`;
    };

    const bar = v => `<div class="mini"><span class="track"><span class="fill" style="transform:scaleX(${v / 10})"></span></span><span class="mono">${v}</span></div>`;
    let rows;
    if (type === 'tyre') {
      const R = ['Mileage', 'Dry grip', 'Wet grip', 'Low noise', 'Comfort'];
      rows = [
        ['Size', cols.map(c => `<span class="mono">${esc(c.size)}</span>`)],
        ['Load / speed', cols.map(c => `<span class="mono">${c.lisr.li}${c.lisr.sr}${c.lisr.lt ? ' LT' : ''}</span>`)],
        ['Category', cols.map(c => esc(c.t.type.replace('-', ' ')))],
        ['Tier', cols.map(c => esc(c.t.tier))],
        ...R.map((r, i) => [r, cols.map(c => bar(c.t.r[i])), cols.map(c => c.t.r[i])]),
        ['Run-flat options', cols.map(c => c.t.rft ? 'Yes' : 'No')],
        ['Per tyre*', cols.map(c => c.avail ? `<span class="mono">${money(c.price)}</span>` : 'n/a'), cols.map(c => c.avail ? -c.price : -1e9)],
        ['Set of 4*', cols.map(c => c.avail ? `<span class="mono">${money(c.price * 4)}</span>` : 'n/a'), cols.map(c => c.avail ? -c.price : -1e9)],
        ['Availability', cols.map(c => esc(F.tyreStock(c.t, c.size).t))],
        ['Warranty', cols.map(c => esc(c.t.warranty))],
      ];
    } else {
      rows = [
        ['Brand', cols.map(c => esc(c.w.brand))],
        ['Style', cols.map(c => esc(c.w.look))],
        ['Construction', cols.map(c => esc(c.w.build)), cols.map(c => BUILD[c.w.build] || 0)],
        ['Finish', cols.map(c => esc(c.w.colour))],
        ['Diameters', cols.map(c => `<span class="mono">${[...new Set(c.w.sizes.map(s => s.d))].join(' / ')}"</span>`)],
        ['Widths', cols.map(c => `<span class="mono">${[...new Set(c.w.sizes.map(s => s.w + 'J'))].join(' / ')}</span>`)],
        ['Offsets', cols.map(c => `<span class="mono">${[...new Set(c.w.sizes.map(s => 'ET' + s.et))].join(' / ')}</span>`)],
        ['PCD', cols.map(c => `<span class="mono">${c.w.sizes[0].pcd.includes('custom') ? 'Drilled to order' : [...new Set(c.w.sizes.flatMap(s => s.pcd))].join(', ')}</span>`)],
        ['Centre bore', cols.map(c => `<span class="mono">${c.w.sizes[0].cb === 'custom' ? 'Machined to fit' : c.w.sizes[0].cb + ' mm + rings'}</span>`)],
        ['Availability', cols.map(c => c.w.range === 'order' ? 'Special order' : 'In store, Randburg')],
        ['Set from*', cols.map(c => `<span class="mono">${money(Math.min(...c.w.sizes.map(s => s.p)) * 4)}</span>`), cols.map(c => -Math.min(...c.w.sizes.map(s => s.p)))],
      ];
      if (car) rows.push([`Your ${esc(car.short)}`, cols.map(c => c.fit.status === 'fits' ? `<span class="cm-fit ok">${W.icon('check')}Fits</span>` : `<span class="cm-fit no">${W.icon('x')}${esc(c.fit.reason || 'No')}</span>`), cols.map(c => c.fit.status === 'fits' ? 1 : 0)]);
    }
    const rowHTML = ([label, cells, scores]) => {
      const plain = cells.map(x => x.replace(/<[^>]+>/g, ''));
      const isSame = plain.every(p => p === plain[0]);
      let bestIdx = -1;
      if (scores && !isSame) { const m = Math.max(...scores); if (scores.filter(s => s === m).length === 1) bestIdx = scores.indexOf(m); }
      return `<tr class="${isSame ? 'same' : ''}"><td>${label}</td>${cells.map((c, i) => `<td class="${i === bestIdx ? 'best' : ''}">${c}</td>`).join('')}</tr>`;
    };

    arena.innerHTML = `<div class="flex between flex-wrap"><p class="mb-0" style="color:var(--text);font-weight:700">${cols.length} ${type === 'tyre' ? 'tyres' : 'wheels'} in the ring${cols.length < 4 ? ` · <a class="text-link" href="${B}${type === 'tyre' ? 'tyres' : 'wheels'}.html">add up to ${4 - cols.length} more</a>` : ''}</p><button class="btn btn-ghost btn-sm" id="clear-all">${W.icon('trash')} Clear all</button></div>
      <div class="duel" style="--n:${cols.length}" data-sig="${esc(items.map(i => i.key).join('|'))}">${cols.map(fighter).join('')}</div>
      <div class="specs ${same.checked ? 'show-same' : ''}" id="specs"><div class="sec-head" style="margin-bottom:20px"><h2 class="h3">Spec sheet</h2><span class="demo-note">*Demo pricing · ratings are the Wheel Freakz team’s guide out of 10</span></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Spec</th>${cols.map(c => `<th>${esc(type === 'tyre' ? c.t.name : c.w.name)}</th>`).join('')}</tr></thead><tbody>${rows.map(rowHTML).join('')}</tbody></table></div></div>`;
    arena.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => {
      const card = b.closest('.fighter');
      const go = () => { W.compare.toggle(items.find(i => i.key === b.dataset.rm)); render(); };
      if (W.reduce || !card.animate) return go();
      card.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(30px) rotate(-6deg) scale(.9)', opacity: 0 }], { duration: 380, easing: 'cubic-bezier(.7,0,.84,0)' }).onfinish = go;
    }));
    document.getElementById('clear-all').addEventListener('click', () => { W.compare.clear(); render(); });
    if (window.gsap && !W.reduce) gsap.from(arena.querySelectorAll('.fighter'), { y: 40, opacity: 0, stagger: .08, duration: .8, ease: 'expo.out' });
    C.tilt(arena);
    update(cols, best, type);
  }

  function update(cols, best, type) {
    arena.querySelectorAll('.fighter').forEach((el, i) => {
      const c = cols[i]; if (!c) return;
      el.classList.toggle('is-winner', c.score === best && cols.length > 1);
      const fg = el.querySelector('.fg'), b = el.querySelector('[data-ring] b');
      fg.style.strokeDashoffset = 226.2 * (1 - c.score / 100);
      C.roll(b, c.score, v => String(v));
    });
  }

  styleIn.addEventListener('input', render);
  budget.addEventListener('change', render);
  same.addEventListener('change', () => { const s = document.getElementById('specs'); if (s) s.classList.toggle('show-same', same.checked); });
  const qd = new URLSearchParams(location.search).get('duel');
  if (qd != null && DUELS[+qd]) { W.compare.clear(); DUELS[+qd].ids.forEach(id => W.compare.toggle(DUELS[+qd].type === 'tyre' ? { key: `tyre:${id}:${DUELS[+qd].size}`, type: 'tyre', id, size: DUELS[+qd].size } : { key: 'wheel:' + id, type: 'wheel', id })); }
  render();
})();
