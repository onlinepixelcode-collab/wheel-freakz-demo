/* HOME HERO — real-photo 3D wheel, scroll explode, drag to spin.
   UI state of the dock (finish names, poster swap) lives in home.js; this module drives the 3D stage. */
import { WheelStage, webglOK } from '../wheel3d.js';

const el = document.getElementById('hero-stage');
const labelsEl = document.getElementById('hero-labels');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sizeIn = document.getElementById('hc-size'), sizeOut = document.getElementById('hc-size-out'), sizeTyre = document.getElementById('hc-size-tyre'), sizeTag = document.getElementById('hd-size');

function tyreFor(d) {
  const w = d <= 17 ? 235 : d === 18 ? 245 : d === 19 ? 255 : d <= 21 ? 265 : 275;
  const sideMM = Math.max(58, (Math.max(26.6, d + 4.6) - d) / 2 * 25.4);
  const p = Math.max(25, Math.min(50, Math.round(sideMM / w * 100 / 5) * 5));
  return { str: `${w}/${p} R${d}`, side: Math.round(w * p / 100) };
}

let stage = null;
/* size readout works even before / without WebGL */
const showSize = () => { const d = +sizeIn.value, t = tyreFor(d); sizeOut.textContent = sizeTag.textContent = d + '"'; sizeTyre.textContent = `${t.str} · sidewall ${t.side} mm`; return { d, t }; };
let st;
sizeIn.addEventListener('input', () => {
  const { d, t } = showSize();
  clearTimeout(st);
  st = setTimeout(() => stage && stage.set({ size: d, tyreSize: `${t.str.replace(' R', ' ZR')}  ·  ${d >= 21 ? '103' : '96'}Y  ·  EXTRA LOAD` }), 120);
});

async function init() {
  if (!webglOK()) return;   // poster image stays
  stage = await WheelStage.create(el, {
    faceImage: 'assets/img/wheels/face/wf-forged.png', size: 20, width: 10, pedestal: true,
    controls: true, zoom: false, spin: reduce ? 0 : 0.35, view: 'hero', maxDPR: 1.75,
    tyreSize: '265/30 ZR20  ·  94Y  ·  EXTRA LOAD',
  });
  window.WFHeroStage = stage;

  /* explode labels */
  const keys = ['tyre', 'barrel', 'face', 'disc', 'caliper'];
  labelsEl.innerHTML = keys.map(k => `<div class="wheel-label" data-k="${k}"><i></i><span></span></div>`).join('');
  stage.onFrame = s => {
    if (!labelsEl.classList.contains('show')) return;
    const a = s.getAnchors();
    const rect = el.getBoundingClientRect(), lr = labelsEl.getBoundingClientRect();
    a.forEach(p => { const n = labelsEl.querySelector(`[data-k="${p.key}"]`); if (!n) return; n.querySelector('span').textContent = p.label; n.style.left = (p.x + rect.left - lr.left) + 'px'; n.style.top = (p.y + rect.top - lr.top) + 'px'; });
  };

  /* finish (real wheel faces) */
  document.querySelectorAll('.hc-sw').forEach(b => b.addEventListener('click', async () => {
    await stage.set({ faceImage: `assets/img/wheels/face/${b.dataset.face}.png` });
    if (!reduce) { const s0 = stage.spinSpeed; stage.spinSpeed = 9; setTimeout(() => stage.spinSpeed = s0, 450); }
  }));

  /* scroll choreography (CSS sticky pin; ScrollTrigger reads progress) */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
  const apply = p => {
    const e1 = ease(seg(p, .1, .45)), e2 = ease(seg(p, .72, .95));
    const ex = e1 * (1 - e2);
    stage.setExplode(ex);
    stage.userInteracted = false;
    stage.setView({ az: -18 - 44 * e1 + 44 * e2, el: 6 + 8 * e1 - 8 * e2, dist: 0.98 + 0.5 * ex });
    labelsEl.classList.toggle('show', ex > .55);
    document.getElementById('hero').classList.toggle('is-exploded', ex > .2);
    if (!reduce) stage.spinSpeed = 0.35 + 2.2 * Math.sin(Math.min(1, p * 1.4) * Math.PI);
  };
  const bind = () => {
    if (!window.ScrollTrigger) { setTimeout(bind, 120); return; }
    ScrollTrigger.create({ trigger: '#hero', start: 'top top', end: 'bottom bottom', onUpdate: s => apply(s.progress) });
  };
  bind();
}
init();
