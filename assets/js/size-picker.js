/* Wheel Freakz — premium size picker (enhances a <select>; the select stays the source of truth) */
  /* ---- premium tyre-size picker (replaces the native dropdown UI; the <select> stays as the source of truth) ---- */
window.WFSizePicker = function sizePicker(sel, onSay) {
  const field = sel.closest('.sw-field, .field'); if (!field || field.querySelector('.sw-btn')) return;
  const title = (field.querySelector('.sw-cap, label') || {}).textContent || sel.getAttribute('aria-label') || '';
  const light = !sel.closest('.sidewall');
  const getGroups = () => { const gs = [...sel.querySelectorAll('optgroup')]; if (gs.length) return gs.map(g => ({ label: g.label, vals: [...g.querySelectorAll('option')].map(o => ({ v: o.value, t: o.textContent })) })); return [{ label: 'All sizes', vals: [...sel.options].map(o => ({ v: o.value, t: o.textContent })) }]; };
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sw-btn' + (light ? ' sw-btn--light' : '');
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
  const paint = () => { btn.innerHTML = `<span class="sw-btn-v">${(sel.options[sel.selectedIndex] || {}).textContent || sel.value}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`; };
  paint();
  sel.classList.add('sw-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  sel.after(btn);
  let pop = null, typed = '', typedT;
  const close = (refocus) => { if (!pop) return; pop.remove(); pop = null; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', outside, true); removeEventListener('resize', place); removeEventListener('scroll', onScroll, true); if (refocus) btn.focus(); };
  const outside = e => { if (pop && !pop.contains(e.target) && e.target !== btn && !btn.contains(e.target)) close(false); };
  const onScroll = e => { if (pop && !pop.contains(e.target)) close(false); };
  const choose = v => { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); paint(); onSay && onSay(); close(true); };
  const place = () => {
    if (!pop) return;
    if (innerWidth <= 640) { pop.classList.add('is-sheet'); pop.style.cssText = ''; return; }
    pop.classList.remove('is-sheet');
    const r = btn.getBoundingClientRect(), w = Math.min(380, innerWidth - 24);
    let left = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12);
    const below = innerHeight - r.bottom, top = below > 340 ? r.bottom + 10 : Math.max(12, r.top - 10 - Math.min(420, pop.offsetHeight || 380));
    pop.style.cssText = `left:${left}px;top:${top}px;width:${w}px`;
  };
  const open = () => {
    if (pop) return close(true);
    pop = document.createElement('div'); pop.className = 'sw-pop'; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', title.trim());
    const cur = sel.value, groups = getGroups(), wide = groups.some(g => g.vals.some(o => o.t.length > 5));   // e.g. PCDs: fewer, wider chips
    pop.innerHTML = `<div class="sw-pop-head"><span class="sw-pop-t">${title.trim()}</span><span class="sw-pop-hint">Type to jump</span><button type="button" class="sw-pop-x" aria-label="Close">×</button></div>` +
      groups.map((g, gi) => `<div class="sw-pop-g"><div class="sw-pop-l">${gi === 0 && groups.length > 1 ? '★ ' : ''}${g.label}</div><div class="sw-pop-grid${wide ? ' sw-pop-grid--wide' : ''}">${g.vals.map(o => `<button type="button" role="option" class="sw-opt${gi === 0 && groups.length > 1 ? ' is-pop' : ''}" aria-selected="${o.v === cur}" data-v="${o.v}">${o.t}</button>`).join('')}</div></div>`).join('');
    document.body.appendChild(pop);
    btn.setAttribute('aria-expanded', 'true');
    place();
    const opts = [...pop.querySelectorAll('.sw-opt')];
    const curEl = opts.find(o => o.getAttribute('aria-selected') === 'true') || opts[0];
    requestAnimationFrame(() => { curEl.focus({ preventScroll: true }); curEl.scrollIntoView({ block: 'nearest' }); pop && pop.classList.add('is-open'); });
    pop.addEventListener('click', e => { const o = e.target.closest('.sw-opt'); if (o) choose(o.dataset.v); if (e.target.closest('.sw-pop-x')) close(true); });
    pop.addEventListener('keydown', e => {
      const i = opts.indexOf(document.activeElement); const grid = document.activeElement.closest('.sw-pop-grid');
      const cols = grid ? Math.max(1, Math.round(grid.clientWidth / (document.activeElement.offsetWidth + 6))) : 4;
      let n = null;
      if (e.key === 'ArrowRight') n = i + 1; else if (e.key === 'ArrowLeft') n = i - 1; else if (e.key === 'ArrowDown') n = i + cols; else if (e.key === 'ArrowUp') n = i - cols;
      else if (e.key === 'Home') n = 0; else if (e.key === 'End') n = opts.length - 1;
      else if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      else if (e.key === 'Tab') { close(false); return; }
      else if (/^[0-9x.]$/i.test(e.key)) { clearTimeout(typedT); typed += e.key.toLowerCase(); typedT = setTimeout(() => typed = '', 900); const m = opts.find(o => o.dataset.v.toLowerCase().startsWith(typed)); if (m) { m.focus(); m.scrollIntoView({ block: 'nearest' }); } e.preventDefault(); return; }
      if (n !== null) { e.preventDefault(); const t = opts[Math.max(0, Math.min(opts.length - 1, n))]; t.focus(); t.scrollIntoView({ block: 'nearest' }); }
    });
    setTimeout(() => { document.addEventListener('pointerdown', outside, true); addEventListener('resize', place); addEventListener('scroll', onScroll, true); }, 0);
  };
  btn.addEventListener('click', open);
  btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  btn.addEventListener('mouseenter', () => onSay && onSay()); btn.addEventListener('focus', () => onSay && onSay());
  sel.addEventListener('change', paint);
  new MutationObserver(paint).observe(sel, { childList: true, subtree: true });
  return btn;
};
