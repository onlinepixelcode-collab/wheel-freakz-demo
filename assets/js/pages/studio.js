/* Studio configurator (test): swaps pre-rendered studio images, like a manufacturer configurator.
   Images: assets/img/studio/m4_{paint}_{wheel}_{view}.webp (transparent car + shadow over the stage gradient). */
(function () {
  const $ = s => document.querySelector(s), esc = window.WF ? WF.esc : (s => s);
  const PAINTS = [
    { id: 'blue', name: 'Portimao Blue', sw: 'linear-gradient(135deg,#3f6fd1,#13317a)' },
    { id: 'grey', name: 'Brooklyn Grey', sw: 'linear-gradient(135deg,#a6abb1,#5b6066)' },
    { id: 'white', name: 'Alpine White', sw: 'linear-gradient(135deg,#ffffff,#cfd3d8)' },
    { id: 'black', name: 'Black Sapphire', sw: 'linear-gradient(135deg,#3a3d42,#0b0c0e)' },
    { id: 'red', name: 'Toronto Red', sw: 'linear-gradient(135deg,#d42a24,#7a0d0b)' },
    { id: 'green', name: 'Isle of Man Green', sw: 'linear-gradient(135deg,#1f7a4c,#0a3520)' },
    { id: 'yellow', name: 'São Paulo Yellow', sw: 'linear-gradient(135deg,#f6c437,#b9800a)' },
  ];
  const WHEELS = [
    { id: 'A', name: 'Custom Forged', sub: 'Chrome · 22×9.5J ET25', thumb: 'assets/img/studio/thumb_A.webp' },
    { id: 'B', name: 'Arrow FF', sub: 'Matte black · 20×9J ET35', thumb: 'assets/img/wheels/cut/w08.webp', note: 'Styling preview only: at 9J ET35 the Arrow FF is narrower and sits further in than the M4 factory range (9.5–11J, ET15–30), so we do not list it as a fit for the M4.' },
    { id: 'C', name: 'AV 53', sub: 'Black machined · 18×8J ET45', thumb: 'assets/img/wheels/cut/w188.webp', note: 'Styling preview only: the AV 53 is VW / Audi fitment (57.1 mm bore) and does not fit a BMW M4.' },
  ];
  const VIEWS = [{ id: 'front34', name: 'Front' }, { id: 'side', name: 'Side' }, { id: 'rear34', name: 'Rear' }, { id: 'wheel', name: 'Wheel' }];
  const st = { paint: 'blue', wheel: 'A', view: 0 };
  const src = (p = st.paint, w = st.wheel, v = VIEWS[st.view].id) => `assets/img/studio/m4_${p}_${w}_${v}.webp`;
  const cache = new Map();
  const preload = u => { if (!cache.has(u)) cache.set(u, new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(true); i.onerror = () => res(false); i.src = u; })); return cache.get(u); };

  let front = $('#st-a'), back = $('#st-b'), token = 0;
  async function show() {
    const t = ++token, v = VIEWS[st.view].id, other = 'blue';
    let u = null;   // fall back while a render is still being produced: other paint, then the front view
    for (const c of [src(), src(other, st.wheel, v), src(st.paint, st.wheel, 'front34'), src('blue', st.wheel, 'front34')]) { if (await preload(c)) { u = c; break; } }
    if (t !== token || !u) return;
    back.src = u; back.alt = `BMW M4 in ${PAINTS.find(p => p.id === st.paint).name} on ${WHEELS.find(w => w.id === st.wheel).name} wheels, ${VIEWS[st.view].name.toLowerCase()} view`;
    back.classList.add('is-on'); front.classList.remove('is-on'); [front, back] = [back, front];
    // warm the cache for the other views of this colour + wheel
    VIEWS.forEach((v, i) => i !== st.view && preload(src(st.paint, st.wheel, v.id)));
  }

  // paint swatches
  $('#st-paints').innerHTML = PAINTS.map(p => `<button type="button" role="radio" aria-checked="${p.id === st.paint}" data-p="${p.id}" aria-label="${esc(p.name)}" title="${esc(p.name)}" style="background:${p.sw}"></button>`).join('');
  const paintName = () => { $('#st-paint-name').textContent = PAINTS.find(p => p.id === st.paint).name; };
  $('#st-paints').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; st.paint = b.dataset.p; $('#st-paints').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); paintName(); show(); });
  // wheel cards
  $('#st-wheels').innerHTML = WHEELS.map(w => `<button type="button" role="radio" aria-checked="${w.id === st.wheel}" data-w="${w.id}"><img src="${w.thumb}" alt="" loading="lazy"><span><b>${esc(w.name)}</b><small>${esc(w.sub)}</small></span></button>`).join('');
  $('#st-wheels').addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (!b) return; st.wheel = b.dataset.w; $('#st-wheels').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); drawFit(); show(); });
  // views
  const setView = i => { st.view = (i + VIEWS.length) % VIEWS.length; $('#st-views').querySelectorAll('button').forEach((x, k) => x.setAttribute('aria-selected', k === st.view)); show(); };
  $('#st-views').innerHTML = VIEWS.map((v, i) => `<button type="button" role="tab" aria-selected="${i === st.view}" data-v="${i}">${v.name}</button>`).join('');
  $('#st-views').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) setView(+b.dataset.v); });
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => setView(st.view + +b.dataset.step)));
  addEventListener('keydown', e => { if (e.target.closest('input,textarea,select')) return; if (e.key === 'ArrowRight') setView(st.view + 1); if (e.key === 'ArrowLeft') setView(st.view - 1); });
  // swipe on touch
  let sx = null; const stage = $('#st-stage');
  stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') sx = e.clientX; });
  stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) setView(st.view + (dx < 0 ? 1 : -1)); });

  const FIT = {
    A: [['Wheel', '22 × 9.5J ET25'], ['PCD / bore', '5x112 · 66.6 mm'], ['Tyre', '265/25 R22 · XL'], ['Overall height', '691 mm (factory 675)'], ['Position', 'Flush with the arch']],
    B: [['Wheel', '20 × 9J ET35'], ['PCD / bore', '5x112 · 72.6 mm (hub ring)'], ['Tyre', '275/30 R20 · XL'], ['Overall height', '673 mm (factory 675)'], ['Position', '16 mm further in than the 22"'], ['Fits', 'Not listed for the M4']],
    C: [['Wheel', '18 × 8J ET45'], ['PCD / bore', '5x112 · 57.1 mm'], ['Tyre', '255/45 R18 · XL'], ['Overall height', '687 mm (factory 675)'], ['Position', '39 mm further in than the 22"'], ['Fits', 'VW / Audi only (not M4)']],
  };
  const drawFit = () => {
    const w = WHEELS.find(x => x.id === st.wheel);
    $('#st-fit').innerHTML = FIT[st.wheel].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('') + (w.note ? `<p class="st-warn">${esc(w.note)}</p>` : '');
  };
  paintName(); drawFit(); show();
})();
