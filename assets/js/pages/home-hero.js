/* HOME HERO — real-photo 3D wheel, scroll explode, drag to spin */
import { WheelStage, webglOK } from '../wheel3d.js';

const el = document.getElementById('hero-stage');
const labelsEl = document.getElementById('hero-labels');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sizeIn = document.getElementById('hc-size'), sizeOut = document.getElementById('hc-size-out'), sizeTyre = document.getElementById('hc-size-tyre');
const steps = [...document.querySelectorAll('.hero-steps li')];

function tyreFor(d) {
  const w = d <= 17 ? 235 : d === 18 ? 245 : d === 19 ? 255 : d <= 21 ? 265 : 275;
  const sideMM = Math.max(58, (Math.max(26.6, d + 4.6) - d) / 2 * 25.4);
  const p = Math.max(25, Math.min(50, Math.round(sideMM / w * 100 / 5) * 5));
  return { str: `${w}/${p} R${d}`, side: Math.round(w * p / 100) };
}

async function init() {
  if (!webglOK()) return;   // poster image stays
  const stage = await WheelStage.create(el, {
    faceImage: 'assets/img/wheels/face/w08.png', size: 19, width: 9.5, pedestal: true,
    controls: true, zoom: false, spin: reduce ? 0 : 0.35, view: 'hero', maxDPR: 1.75,
    tyreSize: '255/35 ZR19  ·  96Y  ·  EXTRA LOAD',
  });
  window.WFHeroStage = stage;

  /* labels */
  const keys = ['tyre', 'barrel', 'face', 'disc', 'caliper'];
  labelsEl.innerHTML = keys.map(k => `<div class="wheel-label" data-k="${k}"><i></i><span></span></div>`).join('');
  stage.onFrame = s => {
    if (!labelsEl.classList.contains('show')) return;
    const a = s.getAnchors();
    const rect = el.getBoundingClientRect(), lr = labelsEl.getBoundingClientRect();
    a.forEach(p => { const n = labelsEl.querySelector(`[data-k="${p.key}"]`); if (!n) return; n.querySelector('span').textContent = p.label; n.style.left = (p.x + rect.left - lr.left) + 'px'; n.style.top = (p.y + rect.top - lr.top) + 'px'; });
  };

  /* finish (real wheels) */
  const names = { w08: ['Arrow FF · Matte black', 'arrow-ff'], w18: ['Bronze 10 · Bronze / gold lip', 'bronze-10'], w30: ['Split Y · Brushed silver', 'split-y'], w12: ['LM Mesh · Polished lip', 'lm-mesh'], w07: ['Turbine 20 Dark · Gunmetal', 'turbine-20-dark'] };
  document.querySelectorAll('.hc-sw').forEach(b => b.addEventListener('click', async () => {
    document.querySelectorAll('.hc-sw').forEach(x => x.setAttribute('aria-checked', x === b));
    const n = b.dataset.face;
    await stage.set({ faceImage: `assets/img/wheels/face/${n}.png` });
    document.getElementById('hero-wheel-name').textContent = names[n][0];
    document.getElementById('hero-wheel-link').href = 'wheel.html?id=' + names[n][1];
    if (!reduce) { const s0 = stage.spinSpeed; stage.spinSpeed = 9; setTimeout(() => stage.spinSpeed = s0, 450); }
  }));

  /* size */
  const onSize = async () => {
    const d = +sizeIn.value; const t = tyreFor(d);
    sizeOut.textContent = d + '"'; sizeTyre.textContent = `${t.str} · sidewall ${t.side} mm`;
    await stage.set({ size: d, tyreSize: `${t.str.replace(' R', ' ZR')}  ·  ${d >= 21 ? '103' : '96'}Y  ·  EXTRA LOAD` });
  };
  let st; sizeIn.addEventListener('input', () => { clearTimeout(st); st = setTimeout(onSize, 120); sizeOut.textContent = sizeIn.value + '"'; });

  /* scroll choreography (CSS sticky pin; ScrollTrigger reads progress) */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const apply = p => {
    const e1 = ease(seg(p, .1, .45)), e2 = ease(seg(p, .72, .95));
    const ex = e1 * (1 - e2);
    stage.setExplode(ex);
    stage.userInteracted = false;
    stage.setView({ az: -18 - 44 * e1 + 44 * e2 - (1 - e1) * 0, el: 6 + 8 * e1 - 8 * e2, dist: 0.98 + 0.5 * ex });
    labelsEl.classList.toggle('show', ex > .55);
    const idx = p < .3 ? 0 : p < .78 ? 1 : 2; steps.forEach((s, i) => s.classList.toggle('is-on', i === idx));
    if (!reduce) stage.spinSpeed = 0.35 + 2.2 * Math.sin(Math.min(1, p * 1.4) * Math.PI);
  };
  const bind = () => {
    if (!window.ScrollTrigger) { setTimeout(bind, 120); return; }
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', onUpdate: s => apply(s.progress) });
  };
  bind();
}
init();
