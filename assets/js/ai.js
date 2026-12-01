/* =========================================================
   WHEEL FREAKZ — Ask Freakz
   Local reasoning engine over the vehicle fitment database (WFFit),
   product catalogue and booking store (WF_DATA / WF.store).
   Optional LLM: set window.WF_AI_ENDPOINT to a POST endpoint that
   accepts {messages, car, context} and returns {reply}.
   ========================================================= */
(function () {
  const W = () => window.WF, F = () => window.WFFit, D = () => window.WF_DATA || {};
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ic = (n, c = '') => (W() ? W().icon(n, c) : '');
  const money = n => W().money(n);
  const BASE = () => (W() ? W().BASE : '');
  const SS = {
    get(k, d) { try { const v = sessionStorage.getItem('wf_ai_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { sessionStorage.setItem('wf_ai_' + k, JSON.stringify(v)); } catch (e) { } },
  };
  const state = { log: SS.get('log', []), car: SS.get('car', null), flow: SS.get('flow', null), last: SS.get('last', {}) };
  const save = () => { SS.set('log', state.log.slice(-60)); SS.set('car', state.car); SS.set('flow', state.flow); SS.set('last', state.last); };
  let panel, logEl, carEl, quickEl, input, fab, busy = false;

  /* ---------- UI ---------- */
  function build() {
    if (panel) return;
    fab = document.createElement('button');
    fab.className = 'ai-fab'; fab.setAttribute('aria-label', 'Ask Freakz — fitment answers for your car');
    fab.innerHTML = `<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><defs><path id="aiRingPath" d="M50,50 m-41,0 a41,41 0 1,1 82,0 a41,41 0 1,1 -82,0"/></defs><text><textPath href="#aiRingPath" textLength="252" lengthAdjust="spacing">ASK FREAKZ • ASK FREAKZ •</textPath></text></svg><span class="core">${W().rimSVG(5)}</span>`;
    fab.addEventListener('click', () => open());
    document.body.appendChild(fab);

    panel = document.createElement('section');
    panel.className = 'ai-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask Freakz chat'); panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = `
      <header class="ai-head">
        <span class="av">${W().rimSVG(5)}</span>
        <div><strong>Ask Freakz</strong><span>● Online · ${countGens()} car generations loaded</span></div>
        <div class="acts">
          <button class="icon-btn" data-ai="handover" aria-label="Hand over to the team on WhatsApp" title="Hand over to the team">${ic('whatsapp')}</button>
          <button class="icon-btn hide-mobile" data-ai="expand" aria-label="Expand chat" title="Expand">${ic('expand')}</button>
          <button class="icon-btn" data-ai="clear" aria-label="Start a new chat" title="New chat">${ic('rotate')}</button>
          <button class="icon-btn" data-ai="close" aria-label="Close chat">${ic('x')}</button>
        </div>
      </header>
      <div class="ai-car" aria-live="polite"></div>
      <div class="ai-log" role="log" aria-live="polite" data-lenis-prevent></div>
      <div class="ai-quick" role="group" aria-label="Suggested questions"></div>
      <form class="ai-input" autocomplete="off">
        <label class="icon-btn" title="Upload a photo of a tyre sidewall or your car" style="cursor:pointer">${ic('camera')}<input type="file" accept="image/*" hidden data-ai-file><span class="sr-only">Upload photo</span></label>
        <textarea rows="1" placeholder="Tell me your car, a tyre size, or ask anything…" aria-label="Message Ask Freakz"></textarea>
        <button class="mic" type="button" aria-label="Speak your question" aria-pressed="false" title="Speak your question"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/></svg><i class="mic-wave" aria-hidden="true"></i></button>
        <button class="send" type="submit" aria-label="Send">${ic('send')}</button>
      </form>`;
    document.body.appendChild(panel);
    if (!document.getElementById('ai-inline-css')) { const st = document.createElement('style'); st.id = 'ai-inline-css'; st.textContent = '.ai-panel .bubble p svg,.ai-panel .bubble li svg,.ai-car>svg{width:1.05em;height:1.05em;display:inline-block;vertical-align:-.16em;margin-right:4px;color:var(--red)}.ai-panel .ai-card-media{width:100%;aspect-ratio:4/3}.ai-panel .ai-card .studio-type .st-model{font-size:1.5rem}.ai-panel .ai-card .studio-type{padding:6% 6% 24%}.msg .table-wrap{margin:8px 0}.msg .tbl{font-size:.84rem}.msg .tbl th,.msg .tbl td{padding:8px 10px}.ai-head .acts .icon-btn{width:38px;height:38px}'; document.head.appendChild(st); }
    logEl = panel.querySelector('.ai-log'); carEl = panel.querySelector('.ai-car'); quickEl = panel.querySelector('.ai-quick'); input = panel.querySelector('textarea');
    const form = panel.querySelector('form');
    form.addEventListener('submit', e => { e.preventDefault(); const v = input.value.trim(); if (v) { input.value = ''; autosize(); ask(v); } });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
    input.addEventListener('input', autosize);
    setupVoice(form);
    panel.querySelector('[data-ai-file]').addEventListener('change', e => { const f = e.target.files[0]; if (f) onPhoto(f); e.target.value = ''; });
    panel.addEventListener('click', onPanelClick);
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    quickEl.addEventListener('click', e => { const b = e.target.closest('button[data-say]'); if (b) { bump(b); ask(b.dataset.say); } });
    // restore
    if (state.log.length) { state.log.forEach(m => renderMsg(m, false)); } else welcome();
    renderCar();
    if (!state.log.length || !quickEl.children.length) setChips(defaultChips());
  }
  /* ---- voice: speech-to-text in, optional spoken reply out ---- */
  let rec = null, listening = false, speakNext = false;
  function setupVoice(form) {
    const btn = panel.querySelector('.mic');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { btn.addEventListener('click', () => W().toast('Voice input isn’t supported in this browser — try Chrome, Edge or Safari.', { icon: 'chat' })); return; }
    rec = new SR(); rec.lang = 'en-ZA'; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    let finalText = '';
    const stop = () => { listening = false; btn.classList.remove('on'); btn.setAttribute('aria-pressed', 'false'); input.placeholder = 'Tell me your car, a tyre size, or ask anything…'; };
    rec.onresult = e => {
      let interim = ''; finalText = '';
      for (const r of e.results) { if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript; }
      input.value = (finalText || interim).trim(); autosize();
    };
    rec.onend = () => { const had = listening; stop(); if (had && input.value.trim()) { speakNext = true; form.requestSubmit(); } };
    rec.onerror = e => { stop(); if (e.error === 'not-allowed' || e.error === 'service-not-allowed') W().toast('Allow microphone access to talk to Ask Freakz.', { icon: 'chat' }); };
    btn.addEventListener('click', () => {
      if (listening) { rec.stop(); return; }
      try { window.speechSynthesis && speechSynthesis.cancel(); input.value = ''; autosize(); rec.start(); listening = true; btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true'); input.placeholder = 'Listening… speak now'; } catch (err) { stop(); }
    });
  }
  function speak(html) {
    if (!speakNext || !window.speechSynthesis) return; speakNext = false;
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    tmp.querySelectorAll('.ai-actions, button, .spec').forEach(n => n.remove());
    const text = tmp.textContent.replace(/\s+/g, ' ').trim().slice(0, 600); if (!text) return;
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-ZA'; u.rate = 1.03;
    const v = speechSynthesis.getVoices().find(v => /en[-_]ZA/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang)); if (v) u.voice = v;
    speechSynthesis.speak(u);
  }
  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(140, input.scrollHeight) + 'px'; }
  function bump(el) { if (!el.animate || W().reduce) return; el.animate([{ transform: 'scale(1)' }, { transform: 'scale(.92)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }); }
  function countGens() { let g = 0; (window.WF_VEHICLES || []).forEach(m => m.models.forEach(x => g += x.gens.length)); return g; }

  function open(prefill) {
    build();
    panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); fab.style.visibility = 'hidden';
    if (W().lenis) W().lenis.stop();
    setTimeout(() => { input.focus({ preventScroll: true }); scrollEnd(); }, 80);
    if (prefill && typeof prefill === 'string' && prefill.trim()) ask(prefill.trim());
  }
  function close() {
    if (!panel) return;
    panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); fab.style.visibility = '';
    if (W().lenis) W().lenis.start();
    fab.focus({ preventScroll: true });
  }
  function scrollEnd() { logEl.scrollTop = logEl.scrollHeight; }

  function renderMsg(m, persist = true) {
    const el = document.createElement('div');
    el.className = 'msg ' + (m.who === 'user' ? 'user' : 'bot');
    el.innerHTML = `<div class="bubble">${m.html}</div>`;
    if (m.who !== 'user' && persist) speak(m.html);
    logEl.appendChild(el);
    if (persist && !W().reduce && el.animate) el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    if (persist) { state.log.push(m); save(); }
    scrollEnd();
    return el;
  }
  const bot = html => renderMsg({ who: 'bot', html });
  const user = text => renderMsg({ who: 'user', html: esc(text).replace(/\n/g, '<br>'), text });

  function setChips(list) { quickEl.innerHTML = list.map(t => `<button type="button" data-say="${esc(t)}">${esc(t)}</button>`).join(''); }
  function defaultChips() {
    const c = state.car;
    return c ? [`Tyres for my ${c.model}`, `Wheels that fit`, 'Plus-size options', 'Lowering: springs or coilovers?', 'Book a fitment', 'Hours & directions']
      : ['I drive a 2026 BMW M5', 'Golf 7 R 2018', 'What does 255/35 R19 96Y mean?', 'Compare PS4S vs P Zero', 'Book a fitment', 'Hours & directions'];
  }
  function renderCar() {
    if (!carEl) return;
    const c = state.car;
    carEl.innerHTML = c ? `${ic('car')}<span>${esc(c.label)} · ${esc(c.gen)} · ${esc(c.pcd)}</span><button class="text-link" data-ai="change-car" style="margin-left:auto">Change</button>` : '';
  }

  function welcome() {
    const g = W().garage.get();
    if (g && !state.car) { state.car = g; save(); }
    bot(`<p><strong>What are you driving?</strong> Tell me your car and I'll find what fits.</p>
      <p class="small mb-0">I check every answer against our fitment database — PCD, centre bore, offset, sizes and load ratings — and our live catalogue. ${g ? `I see your Garage has a <strong>${esc(g.label)}</strong>. Want me to start with that?` : 'Try “I’ve got a 2019 Polo GTI” or “F80 M3”.'}</p>
      ${g ? `<div class="ai-actions"><button class="btn btn-primary btn-sm" data-say="Show me what fits my ${esc(g.label)}">Yes — ${esc(g.short)}</button><button class="btn btn-ghost btn-sm" data-ai="change-car">Different car</button></div>` : ''}`);
  }

  /* ---------- Main entry ---------- */
  async function ask(text) {
    build();
    if (busy) return;
    if (!panel.classList.contains('open')) open();
    user(text);
    busy = true;
    const typing = document.createElement('div');
    typing.className = 'msg bot';
    typing.innerHTML = `<div class="typing">${W().rimSVG(5)}<span>${thinkingLine(text)}</span></div>`;
    logEl.appendChild(typing); scrollEnd();
    let handled = false;
    if (window.WF_AI_ENDPOINT && !state.flow) {
      try {
        const r = await fetch(window.WF_AI_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: state.log.slice(-16).map(m => ({ role: m.who === 'user' ? 'user' : 'assistant', content: m.text || strip(m.html) })), car: state.car, context: { page: location.pathname } }) });
        if (r.ok) { const j = await r.json(); if (j && j.reply) { typing.remove(); bot(String(j.reply).split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('')); handled = true; } }
      } catch (e) { /* fall back to the local engine */ }
    }
    if (!handled) {
      await wait(450 + Math.min(900, text.length * 12));
      typing.remove();
      try { respond(text); } catch (e) { console.error(e); bot(`<p>Eish, I tripped over that one. Try rephrasing, or <a class="text-link" href="${esc(waLink(summary()))}" target="_blank" rel="noopener">ask the team on WhatsApp</a>.</p>`); }
    }
    busy = false;
  }
  const wait = ms => new Promise(r => setTimeout(r, W().reduce ? 0 : ms));
  const strip = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  function thinkingLine(t) {
    const n = t.toLowerCase();
    if (/\d{3}\s*\/\s*\d{2}/.test(n)) return 'Reading the sidewall numbers…';
    if (/book|appoint/.test(n)) return 'Checking the bay calendar…';
    if (/compare|vs|versus/.test(n)) return 'Lining them up side by side…';
    return 'Checking fitment data…';
  }

  /* ---------- Intent router ---------- */
  function respond(raw) {
    const text = raw.trim(); const n = text.toLowerCase();
    if (state.flow) return flowStep(text);
    if (/^(hi|hey|hello|howzit|sawubona|molo|heita|yo|good (morning|afternoon|evening))\b/.test(n) && n.length < 30) return greet();
    if (/^(thanks|thank you|cheers|shot|sharp|nice one|awesome)\b/.test(n)) { bot('<p>Pleasure! Shout if you need anything else — I’m here all day.</p>'); return setChips(defaultChips()); }
    const ref = text.match(/\bWF-?[A-Z0-9]{4,8}\b/i);
    if (ref || /\b(track|status|where('| i)s) .*booking|my booking\b/.test(n)) return track(ref && ref[0]);
    if (/\b(whatsapp|human|real person|agent|speak to|talk to|call me|someone|hand ?over|the team)\b/.test(n)) return handover();
    if (/\b(hours|open|close|closing|directions|address|where are you|location|located|phone|contact|number)\b/.test(n) && !/\bopen(ing)? (country|to)\b/.test(n)) return hours();
    if (/\b(compare|vs\.?|versus|better|or the)\b/.test(n) && findProducts(n).length >= 2) return compare(n);
    if (/\b(book|booking|appointment|fit (it|them)|bring (it|my car) in|schedule)\b/.test(n)) return startBooking();
    if (/\bquote\b/.test(n)) return quoteInfo();
    const tsz = F().parseTyre(text);
    const carCand = detectCar(text);
    if (tsz && !carCand) return decode(text, tsz);
    if (carCand && !carCand.partial) {
      setCar(carCand, text);
      if (/\btyres?\b|\btires?\b/.test(n) && !/\bwheels?|rims?|mags?\b/.test(n)) return tyreAdvice(true);
      if (/\b(wheels?|rims?|mags?)\b/.test(n) && !/\btyres?\b/.test(n)) return wheelAdvice(true);
      if (/\b(lower|spring|coilover|stance|slam|suspension|shock)/.test(n)) return suspension(n);
      return fullFitment(text);
    }
    if (carCand && carCand.partial && carCand.make) return askModel(carCand.make);
    if (/\b(spring|coilover|lower|stance|slam|ride height|suspension|shock|bagged|air ride)/.test(n)) return suspension(n);
    if (/\b(brake|caliper|disc|rotor|pads?\b|bbk)/.test(n)) return brakes();
    if (/\b(spacer|flush|poke)/.test(n)) return spacers();
    if (/\b(pcd|bolt pattern|stud pattern)\b/.test(n)) return explain('pcd');
    if (/\b(offset|et ?\d|\bet\b)/.test(n)) return explain('offset');
    if (/\b(centre bore|center bore|hub ring|hub-centric|hubcentric|bore)\b/.test(n)) return explain('bore');
    if (/\b(load index|speed rating|load rating)\b/.test(n)) return explain('load');
    if (/\b(run.?flat|rft|rsc|zp)\b/.test(n)) return explain('runflat');
    if (/\bstagger/.test(n)) return explain('stagger');
    if (/\b(plus.?siz|bigger wheels|go bigger|upsize|\+1|\+2|20 ?inch|19 ?inch|21 ?inch|22 ?inch)\b/.test(n)) return state.car ? plusAdvice() : needCar('plus-size options');
    if (/\b(save|garage)/.test(n) && state.car) return saveCar();
    if (/\btyres?\b|\btires?\b/.test(n)) return state.car ? tyreAdvice(true) : needCar('tyre recommendations', 'tyres');
    if (/\b(wheels?|rims?|mags?)\b/.test(n)) return state.car ? wheelAdvice(true) : needCar('wheels that fit', 'wheels');
    if (/\b(price|cost|how much|cheap|budget)\b/.test(n)) return prices();
    if (/\b(fit|fits|fitment|what fits)\b/.test(n) && state.car) return fullFitment('');
    if (/\b(visuali[sz]e|try on|preview|photo)\b/.test(n)) return bot(`<p>Upload a side-on photo of your car (tap the camera button below) and I’ll open <strong>Visualise On My Car</strong> with only wheels that fit${state.car ? ` your ${esc(state.car.short)}` : ''}.</p><div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}visualise.html">${ic('camera')} Open Visualise</a></div>`);
    return fallback(text);
  }

  /* ---------- Car handling ---------- */
  const ALIAS = /\b(vw|volksie|merc|benz|beemer|bimmer|chevy|lambo|landy|amg)\b/i;
  function detectCar(text) {
    const r = F().parse(text); if (!r) return null;
    const t = ' ' + text.toLowerCase() + ' ';
    if (r.partial) return r.make && (t.includes(r.make.toLowerCase().split(/[- ]/)[0]) || ALIAS.test(t)) ? r : null;
    const mk = r.make.toLowerCase().split(/[- ]/)[0];
    const md = r.model.toLowerCase().split(/[ /(]/)[0];
    const ok = t.includes(mk) || ALIAS.test(t) || (md.length >= 2 && new RegExp(`\\b${md.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t)) || (r.gen && r.gen.length >= 3 && t.includes(r.gen.toLowerCase()));
    return ok ? r : null;
  }
  function setCar(car, text) {
    const yearGiven = /\b(19[5-9]\d|20[0-3]\d)\b/.test(text || '');
    state.car = { ...car, yearAssumed: !yearGiven }; save(); renderCar();
  }
  function askModel(make) {
    const models = F().models(make).slice(0, 8);
    bot(`<p>Lekker, a <strong>${esc(make)}</strong>. Which model — and the year if you know it?</p>`);
    setChips(models.map(m => `${make} ${m}`));
  }
  function needCar(what, kind) {
    bot(`<p>Happy to help with ${what}. What are you driving? Give me the make, model and year — e.g. “2018 Golf 7 GTI”.</p>${W().garage.get() ? `<div class="ai-actions"><button class="btn btn-dark btn-sm" data-ai="use-garage">Use my ${esc(W().garage.get().label)}</button></div>` : ''}`);
    state.last.pending = kind || null; save();
    setChips(['2026 BMW M5', 'VW Polo GTI 2020', 'Toyota Hilux 2021', 'Golf 7 R']);
  }
  function saveCar() {
    W().garage.set(state.car);
    bot(`<p>${ic('check')} Saved <strong>${esc(state.car.label)}</strong> to your Garage. Every wheel and tyre on the site now shows a “Fits” or “Doesn’t fit” badge for it.</p>`);
  }
  function greet() {
    bot(`<p>Howzit! I’m Ask Freakz, the Wheel Freakz fitment assistant. Tell me your car and I’ll pull up its factory fitment, tyres in three price tiers and the wheels on our wall that bolt straight on.</p>`);
    setChips(defaultChips());
  }

  /* ---------- Full fitment answer ---------- */
  function warnings(car) {
    const w = [];
    if (car.staggered) w.push(`<b>Staggered setup</b> — front ${esc(car.front.tyre)}, rear ${esc(car.rear.tyre)}. You can’t rotate tyres front-to-rear, so the rears usually wear first.`);
    const notes = car.notes || '';
    if (/run.?flat/i.test(notes) || (car.make === 'BMW' && car.year >= 2005 && !/^M\d/.test(car.model))) w.push(`<b>Run-flats</b> — many ${esc(car.make)}s leave the factory on run-flat tyres (look for RSC, RFT or ZP on the sidewall). If you switch to normal tyres, carry a puncture kit.`);
    const minD = (notes.match(/min(?:imum)?\.?\s*(\d{2})/i) || [])[1];
    if (minD) w.push(`<b>Brake clearance</b> — this car needs ${minD}" or bigger wheels to clear the brakes.`);
    w.push(`<b>Offset</b> — keep wheels between ET${car.et[0]} and ET${car.et[1]}. Lower than that and you risk rubbing the arches; higher and the wheel can foul the suspension.`);
    if (car.yearAssumed) w.push(`I assumed a <b>${car.year}</b> (${esc(car.gen)}). Tell me the year if yours is different — sizes can change between generations.`);
    return w.map(x => `<div class="warn">${ic('alert')}<span>${x}</span></div>`).join('');
  }
  function fullFitment(text) {
    const car = state.car;
    bot(`<p>Nice — a <strong>${esc(car.label)}</strong> (${esc(car.gen)} · ${esc(car.variant)}). Here’s the factory fitment:</p>
      ${W().carSpecHTML(car)}
      ${warnings(car)}
      <div class="ai-actions"><a class="btn btn-ghost btn-sm" href="${esc(window.WFFinder ? window.WFFinder.carLink(car) : BASE() + 'car.html')}">Full fitment page</a>${W().garage.get() && W().garage.get().id === car.id ? '' : `<button class="btn btn-dark btn-sm" data-ai="save-car">${ic('car')} Save to Garage</button>`}</div>`);
    tyreAdvice(false);
    wheelAdvice(false);
    bot(`<p>Want me to book it in? I can see open bays this week.</p>${actions(true)}`);
    setChips([`Plus-size options`, 'Lowering: springs or coilovers?', 'Compare the top two tyres', 'Book a fitment', 'Hand over to the team']);
  }
  function actions(withBook) {
    const c = state.car;
    const q = c ? JSON.stringify({ key: 'quote:car:' + c.id, type: 'fitment', id: c.id, name: `Fitment quote — ${c.label}`, price: 0, meta: `${c.front.tyre}${c.staggered ? ' / ' + c.rear.tyre : ''} · ${c.pcd}` }) : null;
    return `<div class="ai-actions">
      <a class="btn btn-primary btn-sm" href="${BASE()}visualise.html">${ic('camera')} Try these on my car</a>
      <button class="btn btn-ghost btn-sm" data-ai="compare-top">${ic('compare')} Compare</button>
      ${q ? `<button class="btn btn-ghost btn-sm" data-add-quote='${esc(q)}'>${ic('tag')} Add to quote</button>` : ''}
      ${withBook ? `<button class="btn btn-dark btn-sm" data-ai="book">${ic('calendar')} Book fitment</button>` : ''}
    </div>`;
  }

  /* ---------- Tyres ---------- */
  function pickTyres(car) {
    const sizes = [car.front.tyre].concat(car.staggered ? [car.rear.tyre] : []);
    const p = F().parseTyre(car.front.tyre);
    const avail = (D().tyres || []).filter(t => sizes.every(s => F().tyreAvail(t, s)));
    const offroad = /bakkie|pickup|suv|4x4/i.test(car.body || '') && p && p.p >= 55;
    const prefs = offroad ? ['all-terrain', 'touring', 'all-season'] : (p && p.p <= 45 ? ['performance', 'run-flat', 'touring'] : ['touring', 'all-season', 'performance']);
    const rank = t => { const i = prefs.indexOf(t.type); return i < 0 ? 9 : i; };
    const out = [];
    [['premium', 'Premium'], ['performance', 'Performance'], ['value', 'Value']].forEach(([tier, label]) => {
      const cands = avail.filter(t => t.tier === tier && rank(t) < 9 && !out.find(o => o.t.id === t.id)).sort((a, b) => rank(a) - rank(b));
      const pick = cands[0] || avail.filter(t => !out.find(o => o.t.id === t.id) && rank(t) < 9).sort((a, b) => rank(a) - rank(b))[out.length];
      if (pick) out.push({ label, t: pick });
    });
    return { list: out, sizes, availCount: avail.length };
  }
  function tyreCardHTML(label, t, car) {
    const size = car.front.tyre; const ps = F().parseTyre(size); const li = F().typicalLiSr(ps, t);
    const price = F().tyrePrice(t, size) + (car.staggered ? F().tyrePrice(t, car.rear.tyre) : F().tyrePrice(t, size));
    const set4 = price * 2;
    const stock = F().tyreStock(t, size);
    const key = `tyre:${t.id}:${ps.str}`;
    const cart = JSON.stringify({ key, type: 'tyre', id: t.id, name: `${t.brand} ${t.name} ${ps.str}${car.staggered ? ' + ' + car.rear.tyre : ''}`, price: Math.round(set4 / 4), qty: 4, img: `assets/img/renders/tyre-${t.id}.png`, meta: `${li.li}${li.sr} · fitted & balanced` });
    return `<div class="ai-card">
      <img class="ai-card-media light" src="${BASE()}assets/img/renders/tyre-${t.id}.png" alt="${esc(t.brand + ' ' + t.name)} tyre" loading="lazy" onerror="this.onerror=null;this.src='${BASE()}assets/img/renders/tyre-generic.png'">
      <div class="b"><span class="tier">${label}</span><strong>${esc(t.brand)} ${esc(t.name)}</strong>
      <span class="mono small">${esc(ps.str)} ${li.li}${li.sr}${car.staggered ? '<br>+ ' + esc(car.rear.tyre) : ''}</span>
      <span class="badge badge-fit" style="justify-self:start">${ic('check')} Fits</span>
      <span class="small">${esc(stock.t)}</span>
      <span class="pr">${money(set4)} <span class="small muted" style="font-family:var(--f-body);font-weight:600">set of 4</span></span>
      <div class="flex" style="gap:6px"><button class="btn btn-primary btn-sm" style="--bh:34px;padding:0 12px;font-size:.78rem" data-add-quote='${esc(cart)}'>Add to quote</button><a class="btn btn-ghost btn-sm" style="--bh:34px;padding:0 12px;font-size:.78rem" href="${BASE()}tyre.html?id=${t.id}&size=${encodeURIComponent(ps.str)}">View</a></div></div>
    </div>`;
  }
  function tyreAdvice(standalone) {
    const car = state.car; const r = pickTyres(car);
    state.last.tyres = r.list.map(x => x.t.id); save();
    if (!r.list.length) {
      bot(`<p>I don’t have a tyre in the catalogue that I can confirm in <strong>${esc(r.sizes.join(' / '))}</strong> right now. The team can source most sizes within a few days — <a class="text-link" href="${esc(waLink(`Hi Wheel Freakz, I need tyres for my ${car.label}: ${r.sizes.join(' / ')}`))}" target="_blank" rel="noopener">ask on WhatsApp</a>.</p>`);
      return;
    }
    bot(`<h5>Tyres — three tiers</h5><p>${r.availCount} tyres in our catalogue come in <strong class="mono">${esc(r.sizes.join(' + '))}</strong>. My picks for a ${esc(car.short)}:</p>
      <div class="ai-cards">${r.list.map(x => tyreCardHTML(x.label, x.t, car)).join('')}</div>
      <p class="small muted mb-0">Prices are demo pricing, per set of 4 fitted &amp; balanced. <a class="text-link" href="${BASE()}tyres.html?size=${encodeURIComponent(r.sizes[0])}${r.sizes[1] ? '&rear=' + encodeURIComponent(r.sizes[1]) : ''}">See all ${r.availCount}</a></p>
      ${standalone ? actions(true) : ''}`);
    if (standalone) setChips(['Compare the top two tyres', 'Wheels that fit', 'Book a fitment']);
  }

  /* ---------- Wheels ---------- */
  function sizeLabel(s) { return `${s.d}×${s.w}J ET${s.et}`; }
  function wheelAdvice(standalone) {
    const car = state.car; const list = F().wheelsForCar(car).filter(x => !(car.lugs >= 6 && x.w.range === 'order'));
    state.last.wheels = list.slice(0, 4).map(x => x.w.id); save();
    if (!list.length) {
      bot(`<h5>Wheels</h5><p>Nothing on our wall is drilled for <strong>${esc(car.pcd)}</strong> with a ${esc(car.cb)} mm bore inside your ET${car.et[0]}–${car.et[1]} range right now. Special-order brands (Rotiform, Work, Forged SA and more) can be made to your exact fitment — the team will quote it.</p><div class="ai-actions"><a class="btn btn-dark btn-sm" href="${BASE()}brands.html">Browse brands</a><button class="btn btn-ghost btn-sm" data-ai="handover">Ask the team</button></div>`);
      return;
    }
    const groups = {}; list.forEach(x => { (groups[x.w.look] = groups[x.w.look] || []).push(x); });
    const order = Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length).slice(0, 4);
    const cards = order.map(look => {
      const x = groups[look].sort((a, b) => (a.w.range === 'instore' ? -1 : 1) - (b.w.range === 'instore' ? -1 : 1))[0];
      const sz = x.fit.stagger ? `F ${sizeLabel(x.fit.stagger.front)}<br>R ${sizeLabel(x.fit.stagger.rear)}` : x.fit.okSizes.map(s => sizeLabel(s.size)).slice(0, 2).join('<br>');
      const from = Math.min(...x.fit.okSizes.map(s => s.size.p)) * 4;
      return `<div class="ai-card">
        ${x.w.real ? `<img class="ai-card-media light" src="${BASE()}${x.w.render}" alt="${esc(x.w.brand + ' ' + x.w.name)}" loading="lazy" style="object-fit:contain;padding:10px" onerror="this.onerror=null;this.src='${BASE()}${x.w.img}'">` : `<div class="ai-card-media" style="position:relative;overflow:hidden">${W().typeStudio(x.w)}</div>`}
        <div class="b"><span class="tier">${esc(look)} · ${groups[look].length} fit</span><strong>${esc(x.w.brand)} ${esc(x.w.name)}</strong>
        <span class="mono small">${sz}</span><span class="badge badge-fit" style="justify-self:start">${ic('check')} Fits your ${esc(car.short)}</span>
        <span class="pr">${money(from)} <span class="small muted" style="font-family:var(--f-body);font-weight:600">set from</span></span>
        <a class="btn btn-ghost btn-sm" style="--bh:34px;padding:0 12px;font-size:.78rem" href="${BASE()}wheel.html?id=${x.w.id}">View wheel</a></div>
      </div>`;
    }).join('');
    const bigger = list.some(x => x.fit.okSizes.some(s => s.size.d > car.front.d));
    bot(`<h5>Wheels that bolt on</h5><p><strong>${list.length}</strong> wheels match your ${esc(car.pcd)} bolt pattern, ${esc(car.cb)} mm hub and ET${car.et[0]}–${car.et[1]} offset window. Best of each style:</p>
      <div class="ai-cards">${cards}</div>
      ${bigger ? plusNote(car) : ''}
      <p class="small muted mb-0">Hub-centric rings and the right ${esc(car.thread)} ${esc(car.fastener)}s are included with every set. <a class="text-link" href="${BASE()}wheels.html">See all ${list.length}</a></p>
      ${standalone ? actions(true) : ''}`);
    if (standalone) setChips(['Plus-size options', 'Tyres for these', 'Book a fitment']);
  }
  function plusNote(car) {
    const ps = F().plusSizes(car.front.tyre, [1, 2, 3]).filter(p => +p.str.split('R')[1] <= car.dia[1]);
    if (!ps.length) return '';
    return `<h5>Going bigger — what changes</h5><ul>${ps.map(p => `<li><b>${p.step} (${p.str.split('R')[1]}")</b> on <span class="mono">${p.str}</span>: ${Math.abs(p.diff) < 0.3 ? 'speedo stays spot-on' : `speedo reads ${Math.abs(p.diff)}% ${p.diff > 0 ? 'low (you’re going slightly faster than shown)' : 'high'}`}; sharper look and steering, firmer ride, check arch clearance on full lock.</li>`).join('')}</ul>`;
  }
  function plusAdvice() {
    const car = state.car; const ps = F().plusSizes(car.front.tyre, [1, 2, 3]).filter(p => +p.str.split('R')[1] <= car.dia[1]);
    bot(`<p>Factory is <span class="mono">${esc(car.front.tyre)}</span>${car.staggered ? ` / <span class="mono">${esc(car.rear.tyre)}</span>` : ''} on ${car.front.d}". Your car takes ${car.dia[0]}–${car.dia[1]}" wheels. Keeping the overall diameter the same:</p>
      <div class="spec-grid">${ps.map(p => `<div class="spec"><div class="k">Plus ${p.step}</div><div class="v">${p.str}<br><span class="muted">${p.diff > 0 ? '+' : ''}${p.diff}% diameter</span></div></div>`).join('') || '<div class="spec"><div class="k">Plus sizes</div><div class="v">None within ±2.5%</div></div>'}</div>
      <ul><li><b>Look</b> — more wheel, less sidewall; the car looks lower and wider.</li><li><b>Ride</b> — every inch up takes away cushioning; potholes hit harder and rims are easier to bend.</li><li><b>Speedo</b> — stays within about 2%, which is legal and barely noticeable.</li><li><b>Clearance</b> — wider tyres need checking on full lock and with passengers; ${car.staggered ? 'keep the stagger the same front-to-rear.' : 'we test-fit before we balance.'}</li></ul>
      ${car.dia[1] > car.front.d ? '' : '<p>You’re already at the biggest size I’d recommend for this car.</p>'}`);
    setChips(['Wheels that fit', 'Tyres for my car', 'Book a fitment']);
  }

  /* ---------- Decode ---------- */
  function decode(text, t) {
    const d = F().decode(text);
    const n = F().tyresForSize(t.str).length;
    bot(`<p>Here’s <strong class="mono">${esc(t.str + (t.li ? ' ' + t.li + (t.sr || '') : ''))}</strong> in plain language:</p>
      <ul>${d.parts.map(p => `<li><b class="mono">${esc(p.k)}</b> — ${esc(p.label)}: ${esc(p.text)}</li>`).join('')}</ul>
      <p>Overall the tyre stands about <strong>${d.diameter} mm</strong> tall with a <strong>${d.sidewall} mm</strong> sidewall.${d.speedKmh && d.speedKmh >= 270 ? ' That speed rating is for serious performance cars — never fit a lower rating than your car’s placard.' : ''}${d.loadKg ? ` Load index must match or beat your car’s requirement.` : ''}</p>
      <div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}tyres.html?size=${encodeURIComponent(t.str)}">${n} tyres in ${esc(t.str)}</a><a class="btn btn-ghost btn-sm" href="${BASE()}fitment-guide.html?size=${encodeURIComponent(t.str)}#decoder">Open the decoder</a></div>`);
    setChips(['Which tyre is best for me?', 'What does XL mean?', 'Run-flat vs normal']);
  }

  /* ---------- Compare ---------- */
  const TALIAS = { ps4s: 'michelin-ps4s', 'pilot sport 4s': 'michelin-ps4s', 'pzero': 'pirelli-pzero-pz4', 'p zero': 'pirelli-pzero-pz4', pz4: 'pirelli-pzero-pz4', sc7: 'conti-sc7', sportcontact: 'conti-sc7', 'potenza sport': 'bridgestone-potenza-sport', 'f1 asym': 'goodyear-f1-asym6', 'eagle f1': 'goodyear-f1-asym6', rt2: 'dunlop-rt2', 'sport maxx': 'dunlop-rt2', evo3: 'hankook-s1-evo3', 'ventus': 'hankook-s1-evo3', v107: 'yokohama-v107', fk520: 'falken-fk520', ps71: 'kumho-ps71', 'cup 2': 'michelin-cup2', cup2: 'michelin-cup2', primacy: 'michelin-primacy4p', pc7: 'conti-pc7', premiumcontact: 'conti-pc7', turanza: 'bridgestone-t6', crossclimate: 'michelin-cc2', 'ps4 suv': 'michelin-ps4-suv', ko2: 'bfg-ko2', km3: 'bfg-km3', 'open country a/t': 'toyo-at3', 'grabber': 'general-at3', 'open country m/t': 'toyo-mt', s001: 'bridgestone-s001-rft' };
  function findProducts(n) {
    const found = [];
    const add = (type, id) => { if (!found.find(f => f.id === id)) found.push({ type, id }); };
    Object.keys(TALIAS).sort((a, b) => b.length - a.length).forEach(k => { if (n.includes(k)) add('tyre', TALIAS[k]); });
    (D().tyres || []).forEach(t => { if (n.includes(t.name.toLowerCase())) add('tyre', t.id); });
    (D().allWheels || []).forEach(w => { const nm = w.name.toLowerCase(); if (nm.length > 3 && n.includes(nm)) add('wheel', w.id); });
    return found;
  }
  function styleOf(n) {
    if (/track|circuit|spirited|fast|grip|performance/.test(n)) return { k: 'performance', w: [0.5, 2, 1.5, 0.3, 0.3] };
    if (/wet|rain/.test(n)) return { k: 'wet grip', w: [0.5, 1, 2.5, 0.3, 0.5] };
    if (/quiet|comfort|family|long distance|highway/.test(n)) return { k: 'comfort', w: [1, 0.6, 1, 2, 2] };
    if (/budget|cheap|value|price/.test(n)) return { k: 'value', w: [1, 1, 1, 1, 1], price: true };
    return { k: 'everyday all-round', w: [1.4, 1, 1.4, 1, 1] };
  }
  function compare(n) {
    const items = findProducts(n).slice(0, 3);
    const style = styleOf(n);
    const tyres = items.filter(i => i.type === 'tyre').map(i => D().tyres.find(t => t.id === i.id)).filter(Boolean);
    const wheels = items.filter(i => i.type === 'wheel').map(i => D().allWheels.find(w => w.id === i.id)).filter(Boolean);
    state.last.compare = items; save();
    if (tyres.length >= 2) {
      const size = state.car ? state.car.front.tyre : '235/35 R19';
      const score = t => t.r.reduce((s, v, i) => s + v * style.w[i], 0) - (style.price ? F().tyrePrice(t, size) / 400 : 0);
      const best = tyres.slice().sort((a, b) => score(b) - score(a))[0];
      const rows = ['Mileage', 'Dry grip', 'Wet grip', 'Low noise', 'Comfort'];
      bot(`<p>Side by side${state.car ? ` in your size <span class="mono">${esc(size)}</span>` : ` (priced in <span class="mono">${esc(size)}</span>)`}:</p>
        <div class="table-wrap"><table class="tbl" style="min-width:0"><thead><tr><th></th>${tyres.map(t => `<th>${esc(t.brand)}<br>${esc(t.name)}</th>`).join('')}</tr></thead><tbody>
        ${rows.map((r, i) => `<tr><td>${r}</td>${tyres.map(t => `<td class="mono">${t.r[i]}/10</td>`).join('')}</tr>`).join('')}
        <tr><td>Type</td>${tyres.map(t => `<td>${esc(t.type)}</td>`).join('')}</tr>
        <tr><td>Per tyre*</td>${tyres.map(t => `<td class="mono">${F().tyreAvail(t, size) ? money(F().tyrePrice(t, size)) : 'n/a in size'}</td>`).join('')}</tr></tbody></table></div>
        <p>For <b>${style.k}</b> driving I’d go <strong>${esc(best.brand)} ${esc(best.name)}</strong> — ${esc(best.desc.split('.')[0].toLowerCase())}.</p>
        <p class="small muted">*Demo pricing. Ratings are our team’s guide out of 10. Tell me how you drive (daily, track, wet, budget) and I’ll re-rank.</p>
        <div class="ai-actions"><button class="btn btn-primary btn-sm" data-ai="compare-open">${ic('compare')} Open side-by-side</button></div>`);
      setChips(['Mostly highway driving', 'I do track days', 'Cheapest good option']);
      return;
    }
    if (wheels.length >= 2) {
      const car = state.car;
      bot(`<p>Wheel vs wheel:</p><div class="table-wrap"><table class="tbl" style="min-width:0"><thead><tr><th></th>${wheels.map(w => `<th>${esc(w.brand)}<br>${esc(w.name)}</th>`).join('')}</tr></thead><tbody>
        <tr><td>Style</td>${wheels.map(w => `<td>${esc(w.look)}</td>`).join('')}</tr>
        <tr><td>Construction</td>${wheels.map(w => `<td>${esc(w.build)}</td>`).join('')}</tr>
        <tr><td>Sizes</td>${wheels.map(w => `<td class="mono">${[...new Set(w.sizes.map(s => s.d))].join('/')}"</td>`).join('')}</tr>
        <tr><td>Set from*</td>${wheels.map(w => `<td class="mono">${money(Math.min(...w.sizes.map(s => s.p)) * 4)}</td>`).join('')}</tr>
        ${car ? `<tr><td>Your ${esc(car.short)}</td>${wheels.map(w => `<td>${F().wheelFits(w, car).status === 'fits' ? '✓ Fits' : '✗ ' + esc(F().wheelFits(w, car).reason || 'No fit')}</td>`).join('')}</tr>` : ''}</tbody></table></div>
        <p>Flow-formed and forged wheels are lighter and stronger than cast — you feel it in steering and ride. ${car ? '' : 'Tell me your car and I’ll check which one fits.'}</p>
        <p class="small muted">*Demo pricing.</p><div class="ai-actions"><button class="btn btn-primary btn-sm" data-ai="compare-open">${ic('compare')} Open side-by-side</button></div>`);
      return;
    }
    bot('<p>Give me two tyres or two wheels to compare — e.g. “PS4S vs P Zero” or “Rally Mesh vs LM Mesh”.</p>');
  }

  /* ---------- Suspension / brakes / spacers ---------- */
  function suspension(n) {
    const S = D().suspension || [];
    let goal = 'balanced', pick = ['hr-springs', 'jom-coilover', 'kw-v1'];
    if (/slam|stance|low as|really low|adjust|coilover/.test(n)) { goal = 'stance'; pick = ['jom-coilover', 'fk-coilover', 'kw-v1']; }
    if (/comfort|daily|pothole|family|ride/.test(n)) { goal = 'comfort'; pick = ['hr-springs', 'hr-shocks', 'kw-v1']; }
    if (/track|circuit|handling/.test(n)) { goal = 'track'; pick = ['kw-v3', 'kw-v1', 'fk-coilover']; }
    const prods = pick.map(id => S.find(s => s.id === id)).filter(Boolean);
    bot(`<p>For a <b>${goal}</b> setup${state.car ? ` on your ${esc(state.car.short)}` : ''}, here’s how the options stack up:</p>
      <div class="table-wrap"><table class="tbl" style="min-width:0"><thead><tr><th></th><th>Springs</th><th>Coilovers</th><th>Shocks</th></tr></thead><tbody>
      <tr><td>Drop</td><td>Fixed 30–40 mm</td><td>Adjustable</td><td>None</td></tr>
      <tr><td>Comfort</td><td>Close to stock</td><td>Firmer</td><td>Restores feel</td></tr>
      <tr><td>Best for</td><td>Daily drivers</td><td>Stance &amp; tuning</td><td>Worn suspension</td></tr>
      <tr><td>Cost*</td><td>From ${money(2950)}</td><td>From ${money(8950)}</td><td>From ${money(5950)}</td></tr></tbody></table></div>
      <h5>My picks</h5><ul>${prods.map(p => `<li><b>${esc(p.brand)} ${esc(p.name)}</b> — ${esc(p.desc)} <span class="mono">${money(p.price)}*</span></li>`).join('')}</ul>
      <div class="warn">${ic('alert')}<span>Lowering changes your camber and toe, so budget for an alignment, and re-check wheel offset — a lower car has less arch clearance for wide wheels.</span></div>
      <p class="small muted">*Demo pricing, parts only. Fitment from ${money(1450)}.</p>
      <div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}suspension.html">See the stance guide</a><button class="btn btn-dark btn-sm" data-ai="book">${ic('calendar')} Book suspension fitment</button></div>`);
    setChips(['I want it slammed', 'Comfort for potholes', 'Track handling']);
  }
  function brakes() {
    const kits = (D().brakes || []).filter(b => b.kind === 'kit');
    const car = state.car;
    bot(`<p>Brake upgrades we fit: performance pads, slotted &amp; drilled discs, caliper painting and big brake kits.</p>
      <ul>${kits.map(k => `<li><b>${esc(k.name)}</b> — ${k.disc} mm discs, needs <b>${k.minWheel}"+</b> wheels${car ? (car.front.d >= k.minWheel ? ` · <span style="color:var(--ok)">your ${car.front.d}" wheels clear it</span>` : ` · <span class="text-red-ink">your ${car.front.d}" wheels are too small — you’d need ${k.minWheel}"</span>`) : ''}. <span class="mono">${money(k.price)}*</span></li>`).join('')}</ul>
      <p class="small muted">*Demo pricing. The brakes page has a clearance checker for any wheel + kit combo.</p>
      <div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}brakes.html">Clearance checker</a><button class="btn btn-ghost btn-sm" data-ai="book">Book brakes</button></div>`);
  }
  function spacers() {
    const c = state.car;
    bot(`<p>Spacers push the wheel out for a flush look. We only fit <b>hub-centric</b> spacers — they centre on the hub, not the bolts, so no vibration.</p>
      ${c ? `<p>Your ${esc(c.short)}: hub <span class="mono">${c.cb} mm</span>, <span class="mono">${esc(c.thread)}</span> ${esc(c.fastener)}s, PCD <span class="mono">${esc(c.pcd)}</span>. Every 5 mm of spacer is like dropping 5 mm of offset — stay above ET${c.et[0]} total.</p>` : ''}
      <ul><li>10 mm pair — ${money(1450)}*</li><li>15 mm pair — ${money(1650)}*</li><li>20 mm pair — ${money(1850)}*</li></ul>
      <p class="small muted">*Demo pricing, extended bolts included.</p><div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}accessories.html">Spacers &amp; accessories</a></div>`);
  }
  const EXPL = {
    pcd: c => `<p><b>PCD (pitch circle diameter)</b> is your bolt pattern: number of studs × the diameter of the circle they sit on, e.g. 5x112. It must match <b>exactly</b> — “close enough” wobble bolts aren’t safe.</p>${c ? `<p>Your ${esc(c.short)} is <span class="mono">${esc(c.pcd)}</span>.</p>` : ''}`,
    offset: c => `<p><b>Offset (ET)</b> is the distance in mm from the wheel’s centreline to its mounting face. Lower ET pushes the wheel outwards (more “poke”), higher ET tucks it in.</p>${c ? `<p>Your ${esc(c.short)} is happy between <span class="mono">ET${c.et[0]}–ET${c.et[1]}</span>; factory is <span class="mono">ET${c.front.et}</span>.</p>` : ''}`,
    bore: c => `<p><b>Centre bore</b> is the hole in the middle that locates on your hub. Aftermarket wheels usually have a bigger bore, so we fit <b>hub-centric rings</b> to take up the gap — that’s what stops vibration at speed.</p>${c ? `<p>Your hub is <span class="mono">${c.cb} mm</span>.</p>` : ''}`,
    load: () => `<p>The <b>load index</b> is how much weight each tyre carries (e.g. 96 = 710 kg). The <b>speed rating</b> is its maximum safe speed (V 240, W 270, Y 300 km/h). Always match or beat what’s on your car’s placard.</p>`,
    runflat: () => `<p><b>Run-flats</b> (RSC, RFT, ZP) have stiff sidewalls so you can drive about 80 km at 80 km/h after a puncture. They ride firmer and cost more. Swapping to normal tyres is legal — just carry a repair kit or space saver.</p>`,
    stagger: c => `<p><b>Staggered</b> means wider wheels and tyres on the rear axle — more traction and a meaner stance. The catch: no front-to-rear rotation.</p>${c ? `<p>Your ${esc(c.short)} is <b>${c.staggered ? 'staggered from the factory' : 'square from the factory'}</b>.</p>` : ''}`,
  };
  function explain(k) { bot(EXPL[k](state.car) + `<div class="ai-actions"><a class="btn btn-ghost btn-sm" href="${BASE()}fitment-guide.html">Open the Fitment Guide</a></div>`); }
  function prices() {
    const ws = D().wheels || []; const minW = Math.min(...ws.map(w => Math.min(...w.sizes.map(s => s.p)))) * 4;
    bot(`<p>Ballpark (demo pricing): wheel sets from <b>${money(minW)}</b>, tyres from about <b>${money(1199)}</b> each fitted, coilovers from <b>${money(8950)}</b>. Tell me your car for exact options and prices.</p>`);
  }
  function hours() {
    const B = D().business; const now = saNow();
    const today = B.hours.find(h => h.days.includes(now.day));
    const isOpen = today && today.open != null && now.h >= today.open && now.h < today.close;
    bot(`<p>${isOpen ? `<b style="color:var(--ok)">We’re open now</b> until ${today.close}:00.` : '<b>We’re closed right now.</b>'}</p>
      <ul>${B.hours.map(h => `<li><b>${esc(h.d)}</b> ${esc(h.h)}</li>`).join('')}</ul>
      <p>${ic('pin')} <b>${esc(B.address)}</b></p>
      <p>${ic('phone')} <a class="text-link" href="tel:${B.phone1Intl}">${B.phone1}</a> · <a class="text-link" href="tel:${B.phone2Intl}">${B.phone2}</a></p>
      <div class="ai-actions"><a class="btn btn-primary btn-sm" href="${esc(B.mapsUrl)}" target="_blank" rel="noopener">${ic('pin')} Directions</a><a class="btn btn-ghost btn-sm" href="${esc(B.whatsapp)}" target="_blank" rel="noopener">${ic('whatsapp')} WhatsApp</a></div>`);
  }
  function saNow() {
    try {
      const p = new Intl.DateTimeFormat('en-ZA', { timeZone: 'Africa/Johannesburg', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
      const wd = p.find(x => x.type === 'weekday').value; const h = +p.find(x => x.type === 'hour').value;
      return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd.slice(0, 3)), h };
    } catch (e) { const d = new Date(); return { day: d.getDay(), h: d.getHours() }; }
  }
  function quoteInfo() {
    const q = W().quote.all();
    bot(`<p>${q.length ? `Your quote list has <b>${q.length}</b> item${q.length > 1 ? 's' : ''}: ${q.map(i => esc(i.name)).join(', ')}.` : 'Your quote list is empty — tap “Add to quote” on any product or recommendation.'} Send it from the quote page and the team replies on WhatsApp or email.</p><div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}quote.html">${ic('tag')} Open quote</a></div>`);
  }

  /* ---------- Booking flow ---------- */
  function startBooking() {
    state.flow = { step: state.car ? 'service' : 'car', data: {} }; save();
    if (!state.car) { bot(`<p>Let’s book you in. First — what car are we working on?</p>`); setChips(W().garage.get() ? [W().garage.get().label, 'Skip — I’ll tell you in store'] : ['Skip — I’ll tell you in store']); return; }
    askService();
  }
  function askService() {
    bot(`<p>Booking for <b>${state.car ? esc(state.car.label) : 'your car'}</b>. What do you need done?</p>`);
    setChips(D().services.map(s => s.name).concat(['Cancel booking']));
  }
  function openDays() {
    const out = []; const d = new Date(); d.setHours(0, 0, 0, 0);
    while (out.length < 6) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); }
    return out;
  }
  function slots(date, mins) {
    const now = new Date(), today = now.toDateString() === date.toDateString(), nowM = now.getHours() * 60 + now.getMinutes();
    return W().daySlots(date).filter(x => !x.taken && x.start + mins <= x.close && !(today && x.start <= nowM + 60)).map(x => x.t);
  }
  const localDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayLabel = d => d.toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' });
  function flowStep(text) {
    const f = state.flow; const n = text.toLowerCase();
    if (/^cancel/.test(n)) { state.flow = null; save(); bot('<p>No stress — booking cancelled. Anything else?</p>'); return setChips(defaultChips()); }
    if (f.step === 'car') {
      if (!/skip/.test(n)) { const c = detectCar(text) || (W().garage.get() && text === W().garage.get().label ? W().garage.get() : null); if (c && !c.partial) setCar(c, text); else { bot('<p>I didn’t catch the model — try “2017 Polo GTI”, or tap Skip.</p>'); return; } }
      f.step = 'service'; save(); return askService();
    }
    if (f.step === 'service') {
      const s = D().services.find(x => n.includes(x.name.toLowerCase()) || n.includes(x.id)) || D().services.find(x => x.name.toLowerCase().split(' ').some(w => w.length > 4 && n.includes(w)));
      if (!s) { bot('<p>Pick one of the services below so I can estimate bay time.</p>'); return; }
      f.data.service = s.id; f.step = 'date'; save();
      const days = openDays(); f.days = days.map(d => d.toISOString()); save();
      bot(`<p><b>${esc(s.name)}</b> — about ${Math.round(s.mins / 60 * 10) / 10} h in the bay. Which day suits you?</p>`);
      return setChips(days.map(dayLabel).concat(['Cancel booking']));
    }
    if (f.step === 'date') {
      const days = (f.days || []).map(x => new Date(x));
      const d = days.find(x => { const l = dayLabel(x).toLowerCase(), wd = l.slice(0, 3); return n.includes(l) || n === wd || n.startsWith(wd + ' ') || n.startsWith(wd + ',') || n.includes(x.toLocaleDateString('en-ZA', { weekday: 'long' }).toLowerCase()) || (/tomorrow/.test(n) && x.getTime() === days[0].getTime() && new Date(Date.now() + 864e5).getDay() !== 0); });
      if (!d) { bot('<p>Tap one of the days below (we’re closed on Sundays).</p>'); return; }
      f.data.date = d.toISOString(); f.step = 'time'; save();
      const s = D().services.find(x => x.id === f.data.service);
      const sl = slots(d, s.mins);
      bot(`<p>Open bays on <b>${esc(dayLabel(d))}</b>:</p>`);
      return setChips(sl.concat(['Cancel booking']));
    }
    if (f.step === 'time') {
      const m = text.match(/\b(\d{1,2})[:h](\d{2})\b/);
      if (!m) { bot('<p>Pick a time slot below.</p>'); return; }
      f.data.time = `${m[1].padStart(2, '0')}:${m[2]}`; f.step = 'name'; save();
      bot('<p>Great. What’s your name?</p>'); return setChips(['Cancel booking']);
    }
    if (f.step === 'name') { if (text.length < 2) return bot('<p>Just your first name is fine.</p>'); f.data.name = text.slice(0, 60); f.step = 'phone'; save(); bot(`<p>Thanks ${esc(text.split(' ')[0])}. Best mobile number for WhatsApp updates?</p>`); return setChips(['Cancel booking']); }
    if (f.step === 'phone') {
      const digits = text.replace(/[^\d+]/g, '');
      if (!/^(\+27|0)\d{9}$/.test(digits)) return bot('<p>That doesn’t look like an SA number — try 082 123 4567 or +27 82 123 4567.</p>');
      f.data.phone = digits; f.step = 'email'; save(); bot('<p>And an email for the confirmation? (or tap Skip)</p>'); return setChips(['Skip', 'Cancel booking']);
    }
    if (f.step === 'email') {
      if (!/skip/.test(n)) { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) return bot('<p>That email doesn’t look right — try again or tap Skip.</p>'); f.data.email = text; }
      f.step = 'confirm'; save();
      const s = D().services.find(x => x.id === f.data.service); const d = new Date(f.data.date);
      bot(`<p>Here’s your booking — all good?</p><div class="spec-grid">
        <div class="spec"><div class="k">Car</div><div class="v">${esc(state.car ? state.car.label : 'Tell us in store')}</div></div>
        <div class="spec"><div class="k">Service</div><div class="v">${esc(s.name)}</div></div>
        <div class="spec"><div class="k">When</div><div class="v">${esc(dayLabel(d))} · ${esc(f.data.time)}</div></div>
        <div class="spec"><div class="k">Est. bay time</div><div class="v">${Math.round(s.mins / 60 * 10) / 10} h</div></div>
        <div class="spec"><div class="k">Name</div><div class="v">${esc(f.data.name)}</div></div>
        <div class="spec"><div class="k">Mobile</div><div class="v">${esc(f.data.phone)}</div></div></div>`);
      return setChips(['Confirm booking', 'Cancel booking']);
    }
    if (f.step === 'confirm') {
      if (!/confirm|yes|yep|ja|sure|book it/.test(n)) return bot('<p>Tap “Confirm booking” to lock it in, or cancel.</p>');
      const s = D().services.find(x => x.id === f.data.service);
      const ref = 'WF-' + Date.now().toString(36).toUpperCase().slice(-6);
      const b = { status: 'Pending confirmation', ref, car: state.car || null, services: [s.id], serviceNames: [s.name], date: localDate(new Date(f.data.date)), time: f.data.time, name: f.data.name, phone: f.data.phone, email: f.data.email || '', notes: 'Booked via Ask Freakz', contact: 'whatsapp', total: s.from || 0, deposit: 0, mins: s.mins, status: 'Confirmed', source: 'ai', created: Date.now() };
      const all = W().store.get('bookings', []); all.push(b); W().store.set('bookings', all);
      state.flow = null; save();
      const d = new Date(b.date + 'T' + b.time + ':00');
      const msg = `Hi Wheel Freakz, booking ${ref}: ${s.name} for ${b.car ? b.car.label : 'my car'} on ${dayLabel(d)} at ${b.time}. Name: ${b.name}, ${b.phone}.`;
      bot(`<p><span class="badge badge-warn">Pending confirmation</span></p><p>Booking request sent. Reference <strong class="mono">${ref}</strong>. <b>Our team will contact you on ${esc(b.phone)} to confirm your booking.</b> Once confirmed, we’ll remind you 24 hours and 2 hours before.</p>
        <div class="ai-actions"><a class="btn btn-primary btn-sm" href="${esc(waLink(msg))}" target="_blank" rel="noopener">${ic('whatsapp')} Send to WhatsApp</a><a class="btn btn-ghost btn-sm" href="${icsLink(b, s, d)}" download="wheel-freakz-${ref}.ics">${ic('calendar')} Add to calendar</a><a class="btn btn-ghost btn-sm" href="${BASE()}garage.html#bookings">My bookings</a></div>`);
      W().toast(`Booking ${ref} received · we’ll contact you to confirm`, { icon: 'calendar', link: BASE() + 'garage.html#bookings', linkText: 'View' });
      return setChips(['Hours & directions', 'Track my booking ' + ref]);
    }
  }
  function icsLink(b, s, d) {
    const pad = x => String(x).padStart(2, '0');
    const fmt = dt => `${dt.getFullYear()}${pad(dt.getMonth() + 1)}${pad(dt.getDate())}T${pad(dt.getHours())}${pad(dt.getMinutes())}00`;
    const end = new Date(d.getTime() + s.mins * 60000);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wheel Freakz//Booking//EN', 'BEGIN:VEVENT', `UID:${b.ref}@wheelfreakz`, `DTSTART:${fmt(d)}`, `DTEND:${fmt(end)}`, `SUMMARY:Wheel Freakz — ${s.name} (${b.ref})`, `LOCATION:${D().business.address}`, `DESCRIPTION:${b.car ? b.car.label : ''} · Ref ${b.ref}`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Wheel Freakz in 2 hours', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }
  function track(ref) {
    const all = W().store.get('bookings', []);
    const b = ref ? all.find(x => x.ref.replace('-', '').toUpperCase() === ref.replace('-', '').toUpperCase()) : all[all.length - 1];
    if (!b) return bot(`<p>I can’t find ${ref ? `booking <span class="mono">${esc(ref.toUpperCase())}</span>` : 'a booking'} on this device. Bookings made by phone live with the team — <a class="text-link" href="${esc(waLink('Hi Wheel Freakz, can you check my booking' + (ref ? ' ' + ref : '') + '?'))}" target="_blank" rel="noopener">ask on WhatsApp</a>.</p>`);
    const names = b.serviceNames || (b.services || []).map(id => (D().services.find(s => s.id === id) || {}).name || id);
    bot(`<p>Booking <strong class="mono">${esc(b.ref)}</strong> — <span class="badge badge-fit">${esc(b.status || 'Pending confirmation')}</span></p><div class="spec-grid">
      <div class="spec"><div class="k">Service</div><div class="v">${esc(names.join(', '))}</div></div>
      <div class="spec"><div class="k">When</div><div class="v">${esc(b.date)} · ${esc(b.time)}</div></div>
      <div class="spec"><div class="k">Car</div><div class="v">${esc(b.car ? (b.car.label || b.car) : '—')}</div></div>
      <div class="spec"><div class="k">Name</div><div class="v">${esc(b.name || '—')}</div></div></div>
      <div class="ai-actions"><a class="btn btn-ghost btn-sm" href="${BASE()}garage.html#bookings">All bookings</a><a class="btn btn-ghost btn-sm" href="${esc(D().business.mapsUrl)}" target="_blank" rel="noopener">Directions</a></div>`);
  }

  /* ---------- Hand-over ---------- */
  function summary() {
    const c = state.car; const lines = ['Hi Wheel Freakz, handing over from Ask Freakz on the website.'];
    if (c) lines.push(`Car: ${c.label} (${c.gen}, ${c.variant}) — ${c.pcd}, CB ${c.cb}, OEM ${c.front.tyre}${c.staggered ? ' / ' + c.rear.tyre : ''}.`);
    if (state.last.tyres && state.last.tyres.length) lines.push('Tyres suggested: ' + state.last.tyres.map(id => { const t = D().tyres.find(x => x.id === id); return t ? `${t.brand} ${t.name}` : id; }).join(', ') + '.');
    if (state.last.wheels && state.last.wheels.length) lines.push('Wheels suggested: ' + state.last.wheels.map(id => { const w = D().allWheels.find(x => x.id === id); return w ? `${w.brand} ${w.name}` : id; }).join(', ') + '.');
    const asked = state.log.filter(m => m.who === 'user').slice(-4).map(m => m.text).filter(Boolean);
    if (asked.length) lines.push('I asked: ' + asked.join(' | '));
    return lines.join('\n');
  }
  const waLink = msg => `${D().business.whatsapp}?text=${encodeURIComponent(msg)}`;
  function handover() {
    const s = summary();
    bot(`<p>No problem — here’s a summary for the team. Tap send and Shaheed’s crew picks it up on WhatsApp (Mon–Fri 09:00–17:00, Sat 09:00–15:00).</p><div class="spec" style="white-space:pre-wrap;font-size:.85rem">${esc(s)}</div><div class="ai-actions"><a class="btn btn-primary btn-sm" href="${esc(waLink(s))}" target="_blank" rel="noopener">${ic('whatsapp')} Send on WhatsApp</a><a class="btn btn-ghost btn-sm" href="tel:${D().business.phone1Intl}">${ic('phone')} Call ${D().business.phone1}</a></div>`);
  }

  /* ---------- Photos ---------- */
  function onPhoto(file) {
    if (!/^image\//.test(file.type)) return;
    const r = new FileReader();
    r.onload = () => {
      downscale(r.result, 1600).then(url => {
        state.last.photo = true; save();
        try { sessionStorage.setItem('wf_vis_photo', url); } catch (e) { /* too large */ }
        renderMsg({ who: 'user', html: `<img src="${url}" alt="Uploaded photo" style="max-width:220px;border-radius:12px;display:block">`, text: '[photo]' }, false);
        state.log.push({ who: 'user', html: '📷 Photo uploaded', text: '[photo]' }); save();
        bot('<p>Got it. Is that a <b>tyre sidewall</b> or <b>your car</b>?</p><div class="ai-actions"><button class="btn btn-dark btn-sm" data-ai="photo-tyre">Tyre sidewall</button><button class="btn btn-primary btn-sm" data-ai="photo-car">My car</button></div>');
      });
    };
    r.readAsDataURL(file);
  }
  function downscale(url, max) {
    return new Promise(res => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.85)); }; img.onerror = () => res(url); img.src = url; });
  }

  /* ---------- Panel actions ---------- */
  function onPanelClick(e) {
    const say = e.target.closest('[data-say]'); if (say && !say.closest('.ai-quick')) { bump(say); ask(say.dataset.say); return; }
    const a = e.target.closest('[data-ai]'); if (!a) return;
    bump(a);
    const k = a.dataset.ai;
    if (k === 'close') return close();
    if (k === 'expand') { panel.classList.toggle('expanded'); return; }
    if (k === 'clear') { state.log = []; state.flow = null; state.last = {}; save(); logEl.innerHTML = ''; welcome(); setChips(defaultChips()); return; }
    if (k === 'handover') return handover();
    if (k === 'change-car') { W().openGarage(car => { state.car = car; save(); renderCar(); bot(`<p>Switched to <b>${esc(car.label)}</b>.</p>`); fullFitment(''); }); return; }
    if (k === 'use-garage') { const g = W().garage.get(); setCar(g, String(g.year)); const p = state.last.pending; state.last.pending = null; save(); return p === 'tyres' ? tyreAdvice(true) : p === 'wheels' ? wheelAdvice(true) : fullFitment(''); }
    if (k === 'save-car') { saveCar(); a.remove(); return; }
    if (k === 'book') return startBooking();
    if (k === 'compare-top') {
      const ids = (state.last.tyres || []).slice(0, 2);
      if (ids.length < 2 && state.car) { const r = pickTyres(state.car); ids.splice(0, 2, ...r.list.slice(0, 2).map(x => x.t.id)); }
      if (ids.length < 2) return bot('<p>Tell me your car first and I’ll line up the best two tyres.</p>');
      const names = ids.map(id => D().tyres.find(t => t.id === id)).map(t => t.name.toLowerCase());
      return ask(`compare ${names[0]} vs ${names[1]}`);
    }
    if (k === 'compare-open') {
      const items = state.last.compare || []; W().compare.clear();
      const size = state.car ? F().parseTyre(state.car.front.tyre).str : '235/35 R19';
      items.forEach(i => W().compare.toggle(i.type === 'tyre' ? { key: `tyre:${i.id}:${size}`, type: 'tyre', id: i.id, size } : { key: 'wheel:' + i.id, type: 'wheel', id: i.id }));
      location.href = BASE() + 'compare.html'; return;
    }
    if (k === 'photo-tyre') return bot('<p>I read sidewalls best when the size is clearly visible. Type the size you can see — it looks like <span class="mono">255/35 R19 96Y</span> — and I’ll decode it and find matching tyres.</p>');
    if (k === 'photo-car') return bot(`<p>Perfect. I’ve loaded your photo into <b>Visualise On My Car</b>${state.car ? ` with your ${esc(state.car.short)} selected, so only wheels that fit will show` : ''}.</p><div class="ai-actions"><a class="btn btn-primary btn-sm" href="${BASE()}visualise.html?from=ai">${ic('camera')} Open Visualise</a></div>`);
  }

  function fallback(text) {
    bot(`<p>I’m best with fitment: tell me your car (e.g. “2020 Polo GTI”), a tyre size (“225/40 R18”), or ask about offset, spacers, lowering, brakes, bookings or our hours.</p><p class="small">If it’s something else, the team can help — <button class="text-link" data-ai="handover">hand over on WhatsApp</button>.</p>`);
    setChips(defaultChips());
  }

  window.WFAI = { open, close, ask };
  const boot = () => { if (window.WF) build(); };
  if (document.readyState === 'complete') boot(); else document.addEventListener('DOMContentLoaded', () => setTimeout(boot, 0));
})();
