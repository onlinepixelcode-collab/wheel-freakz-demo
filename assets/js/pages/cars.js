/* Cars A–Z index */
(function () {
  const WF = window.WF, F = window.WFFit, V = window.WF_VEHICLES || [], esc = WF.esc;
  const $ = s => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const makes = V.slice().sort((a, b) => a.make.localeCompare(b.make));
  let gTotal = 0; makes.forEach(m => m.models.forEach(md => gTotal += md.gens.length));
  $('#czCount').textContent = gTotal.toLocaleString('en-ZA');
  const letters = [...new Set(makes.map(m => m.make[0].toUpperCase()))];
  $('#czLetters').innerHTML = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => `<button type="button" data-l="${l}" ${letters.includes(l) ? '' : 'disabled'}>${l}</button>`).join('');
  const link = (mk, md, g) => `car.html?car=${encodeURIComponent([mk, md, g.years[1], g.code, 0].join('|'))}`;

  function render(query) {
    const n = F.norm(query || '');
    const yr = (n.match(/\b(19|20)\d{2}\b/) || [])[0];
    const words = n.replace(/\b(19|20)\d{2}\b/, '').split(' ').filter(Boolean);
    let shown = 0;
    const html = makes.map(mk => {
      const models = mk.models.map(md => {
        const gens = md.gens.filter(g => {
          if (yr && (+yr < g.years[0] || +yr > g.years[1])) return false;
          if (!words.length) return true;
          const hay = F.norm(`${mk.make} ${md.model} ${g.code} ${g.oem.map(o => o.name).join(' ')}`);
          return words.every(w => hay.includes(w));
        });
        if (!gens.length) return '';
        shown += gens.length;
        const latest = gens[gens.length - 1];
        return `<a class="cz-model" href="${link(mk.make, md.model, latest)}" data-tilt="5"><b>${esc(md.model)}</b><span>${gens[0].years[0]}–${latest.years[1]} · ${gens.length} gen${gens.length > 1 ? 's' : ''}</span><span>${esc(latest.pcd)} · ${esc(latest.oem[0].f[0])}</span><em>${gens.map(g => esc(g.code)).slice(-4).join(' · ')}</em></a>`;
      }).join('');
      if (!models) return '';
      return `<section class="cz-make" id="mk-${F.slug(mk.make)}" data-letter="${mk.make[0].toUpperCase()}"><h2>${esc(mk.make)}<small>${mk.models.length} models</small></h2><div class="cz-models">${models}</div></section>`;
    }).join('');
    $('#czList').innerHTML = html || `<div class="empty"><h3 class="h4">No car matches “${esc(query)}”</h3><p>Try just the model name, or <button class="text-link" data-open-ai="${esc(query)}">try Ask Freakz</button>.</p></div>`;
    $('#czShown').textContent = `${shown} result${shown === 1 ? '' : 's'}`;
    window.WFX && WFX.tilt($('#czList'));
  }
  let t; $('#czQ').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => render(e.target.value), 120); });
  $('#czLetters').addEventListener('click', e => {
    const b = e.target.closest('[data-l]'); if (!b) return;
    if ($('#czQ').value) { $('#czQ').value = ''; render(''); }
    const s = document.querySelector(`.cz-make[data-letter="${b.dataset.l}"]`);
    document.querySelectorAll('#czLetters button').forEach(x => x.classList.toggle('is-active', x === b));
    if (s) { if (WF.lenis) WF.lenis.scrollTo(s, { offset: -170 }); else s.scrollIntoView({ behavior: 'smooth' }); }
  });
  const initial = q.get('q') || '';
  $('#czQ').value = initial;
  render(initial);
  if (q.get('make')) { const s = document.getElementById('mk-' + F.slug(q.get('make'))); if (s) setTimeout(() => s.scrollIntoView(), 300); }
})();
