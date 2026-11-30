(function () {
  const D = window.WF_DATA, W = window.WF, $ = s => document.querySelector(s);
  const cats = ['All', ...new Set(D.faqs.map(f => f.c))];
  let cat = 'All', q = '';
  const params = new URLSearchParams(location.search); if (params.get('q')) q = params.get('q');
  $('#fq-q').value = q;
  const esc = W.esc;
  const hl = (t) => { const e = esc(t); if (!q.trim()) return e; const words = q.trim().split(/\s+/).filter(w => w.length > 2).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')); return words.length ? e.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>') : e; };
  const catsEl = $('#fq-cats');
  catsEl.innerHTML = cats.map(c => `<button class="chip ${c === cat ? 'is-active' : ''}" data-c="${c}" aria-pressed="${c === cat}">${c} <span class="count">${c === 'All' ? D.faqs.length : D.faqs.filter(f => f.c === c).length}</span></button>`).join('');
  catsEl.addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (!b) return; cat = b.dataset.c; [...catsEl.children].forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); }); render(); });
  function render() {
    const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const list = D.faqs.filter(f => (cat === 'All' || f.c === cat) && words.every(w => (f.q + ' ' + f.a).toLowerCase().includes(w)));
    const groups = [...new Set(list.map(f => f.c))];
    $('#fq-count').textContent = `${list.length} answer${list.length === 1 ? '' : 's'}${q ? ` for “${q}”` : ''}`;
    $('#fq-ask').dataset.openAi = q;
    if (!list.length) { $('#fq-list').innerHTML = `<div class="empty"><h3 class="h3">No answer yet for “${esc(q)}”.</h3><p>Ask Freakz can probably help — it knows the fitment for 700+ car generations.</p><button class="btn btn-primary" data-open-ai="${esc(q)}">Ask Freakz</button></div>`; return; }
    $('#fq-list').innerHTML = groups.map((g, gi) => `<div class="fq-group"><h2 class="h3"><span class="ce-num">0${gi + 1}</span>${esc(g)}</h2><div class="acc">${list.filter(f => f.c === g).map((f, i) => `<div class="acc-item"><button aria-expanded="false" class="fq-q" id="fq-${gi}-${i}"><span>${hl(f.q)}</span><span class="pm" aria-hidden="true">+</span></button><div class="acc-body" role="region" aria-labelledby="fq-${gi}-${i}"><div><p>${hl(f.a)}</p><button class="btn btn-ghost btn-sm" data-helpful>Helpful?</button></div></div></div>`).join('')}</div></div>`).join('');
    bindAcc(); if (words.length) { const first = $('#fq-list .acc-item > button'); first && first.click(); }
  }
  function bindAcc() {
    document.querySelectorAll('#fq-list .acc-item > button').forEach(b => b.addEventListener('click', () => {
      const body = b.nextElementSibling, open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      body.style.height = open ? body.scrollHeight + 'px' : '0px';
      requestAnimationFrame(() => { body.style.height = open ? '0px' : body.scrollHeight + 'px'; });
      if (!open) body.addEventListener('transitionend', function te() { if (b.getAttribute('aria-expanded') === 'true') body.style.height = 'auto'; body.removeEventListener('transitionend', te); });
    }));
  }
  document.addEventListener('click', e => { const h = e.target.closest('[data-helpful]'); if (h) { h.textContent = 'Thanks! 👍'; h.disabled = true; W.toast('Thanks for the feedback'); } });
  let t; $('#fq-q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value; render(); }, 160); });
  render();
})();
