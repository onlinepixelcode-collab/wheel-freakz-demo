/* =========================================================
   WHEEL FREAKZ — Real-time 3D wheel engine (Three.js r160)
   Procedural PBR wheel: tyre w/ sidewall lettering + tread, rim barrel,
   face (spoke styles), centre cap, lug nuts, drilled brake disc, caliper,
   studio pedestal with light ring. Explode / reassemble, drag to spin.
   Units: inches.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

/* ---------- Style presets ---------- */
export const STYLES = {
  'split-5':    { label: 'Split 5-Spoke',      spokes: 5,  pair: 8,  w0: 1.9,  w1: 1.35, twist: 0,   concave: 2.4, depth: 1.8 },
  '5-spoke':    { label: 'Concave 5-Spoke',    spokes: 5,  pair: 0,  w0: 2.6,  w1: 1.7, twist: 0,   concave: 2.0, depth: 1.6 },
  '6-spoke':    { label: 'Motorsport 6-Spoke', spokes: 6,  pair: 0,  w0: 2.2,  w1: 1.5, twist: 0,   concave: 1.4, depth: 1.5 },
  'y-spoke':    { label: 'Twin 7-Spoke',       spokes: 7,  pair: 7,  w0: 1.35, w1: 0.95, twist: 0,   concave: 1.6, depth: 1.5 },
  'multi-10':   { label: '10-Spoke',           spokes: 10, pair: 0,  w0: 1.4,  w1: 0.95, twist: 0,   concave: 1.2, depth: 1.2 },
  'flow':       { label: 'Directional 10',     spokes: 10, pair: 0,  w0: 1.1,  w1: 0.7, twist: 22,  concave: 1.4, depth: 1.2 },
  'turbine':    { label: 'Turbine 20',         spokes: 20, pair: 0,  w0: 0.62, w1: 0.42, twist: 28, concave: 0.8, depth: 1.0 },
  'multi-20':   { label: 'Multi-Spoke 20',     spokes: 20, pair: 0,  w0: 0.62, w1: 0.5, twist: 0,  concave: 0.9, depth: 1.0 },
  'mesh':       { label: 'Cross-Spoke Mesh',   spokes: 10, pair: 0,  w0: 0.85, w1: 0.62, twist: 26, concave: 1.0, depth: 1.0, mesh: true },
  'mesh-lm':    { label: 'Deep Mesh',          spokes: 10, pair: 0,  w0: 0.9,  w1: 0.7, twist: 22, concave: 0.6, depth: 1.0, mesh: true, dish: 2.2 },
  'deep-5':     { label: 'Deep-Dish 5',        spokes: 5,  pair: 0,  w0: 2.4,  w1: 1.6, twist: 0,   concave: 0.4, depth: 1.4, dish: 3.0 },
  'deep-3':     { label: 'Deep-Dish 3',        spokes: 3,  pair: 0,  w0: 3.4,  w1: 2.0, twist: 12,  concave: 0.3, depth: 1.4, dish: 3.4 },
  'star-5':     { label: 'Star 5 Deep-Lip',    spokes: 5,  pair: 0,  w0: 1.9,  w1: 0.9, twist: 10,  concave: 0.6, depth: 1.3, dish: 2.4 },
  'forged-mono':{ label: 'Forged Monoblock',   spokes: 6,  pair: 9,  w0: 1.6,  w1: 1.1, twist: 0,   concave: 3.2, depth: 1.8 },
};

export const FINISHES = {
  'gloss-black':    { label: 'Gloss Black',     color: 0x0e0f11, metalness: 0.55, roughness: 0.16, clearcoat: 1 },
  'matte-black':    { label: 'Matte Black',     color: 0x18191b, metalness: 0.35, roughness: 0.62, clearcoat: 0 },
  'satin-bronze':   { label: 'Satin Bronze',    color: 0x8c6a3f, metalness: 1.0,  roughness: 0.34, clearcoat: 0.4 },
  'brushed-silver': { label: 'Brushed Silver',  color: 0xc9cdd3, metalness: 1.0,  roughness: 0.27, clearcoat: 0.3, anisotropy: 0.8 },
  'hyper-silver':   { label: 'Hyper Silver',    color: 0x9aa0a8, metalness: 1.0,  roughness: 0.2,  clearcoat: 0.6 },
  'chrome':         { label: 'Chrome',          color: 0xffffff, metalness: 1.0,  roughness: 0.035, clearcoat: 1 },
  'gunmetal':       { label: 'Gunmetal',        color: 0x4b4f56, metalness: 1.0,  roughness: 0.3,  clearcoat: 0.5 },
  'gold':           { label: 'Gold',            color: 0xc9a14b, metalness: 1.0,  roughness: 0.22, clearcoat: 0.6 },
  'white':          { label: 'Gloss White',     color: 0xf3f3f3, metalness: 0.1,  roughness: 0.22, clearcoat: 1 },
  'freakz-red':     { label: 'Freakz Red',      color: 0xc80500, metalness: 0.3,  roughness: 0.25, clearcoat: 1 },
  'machined-black': { label: 'Black Machined',  color: 0x101113, metalness: 0.6,  roughness: 0.2,  clearcoat: 1, machined: true },
};

export const CALIPERS = { red: '#E10600', yellow: '#F2B705', black: '#141414', silver: '#BFC3C9', blue: '#1F4FD8', green: '#2E7D32' };

const DEFAULTS = {
  style: 'split-5', finish: 'gloss-black', lip: null, size: 20, width: 9.5,
  caliper: CALIPERS.red, caliperText: 'FREAKZ', lugs: 5, rivets: false,
  tyreBrand: 'WHEEL FREAKZ', tyreModel: 'SPORT', tyreSize: null,
  pedestal: true, controls: true, zoom: true, autoRotate: 0, spin: 0,
  theme: 'auto', capture: false, view: 'front', exposure: 1.05, maxDPR: 2,
  faceImage: null, faceTint: null,
};

/* ---------- Helpers ---------- */
const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

let fontsReady = null;
function ensureFonts() {
  if (!fontsReady) {
    fontsReady = (document.fonts && document.fonts.load)
      ? Promise.all([
          document.fonts.load('italic 700 64px "Barlow Condensed"'),
          document.fonts.load('800 64px "Unbounded"'),
        ]).catch(() => {})
      : Promise.resolve();
  }
  return fontsReady;
}

function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function arcText(ctx, text, cx, cy, radius, centerAngle, { font, spacing = 0, inward = false, color = '#fff' }) {
  ctx.save();
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map(ch => ctx.measureText(ch).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const totalAng = total / radius;
  let ang = inward ? centerAngle + totalAng / 2 : centerAngle - totalAng / 2;
  chars.forEach((ch, i) => {
    const a = widths[i] / radius;
    const mid = inward ? ang - a / 2 : ang + a / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(mid) * radius, cy + Math.sin(mid) * radius);
    ctx.rotate(inward ? mid - Math.PI / 2 : mid + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    ang += inward ? -a : a;
  });
  ctx.restore();
}

/* ---------- Textures ---------- */
/* Sidewall lettering: white-on-black MASK (used as alphaMap + blurred bumpMap),
   so the letters render as raised black-on-black rubber that only catches light. */
function sidewallTexture(o, innerFrac) {
  const S = 2048, c = makeCanvas(S, S), ctx = c.getContext('2d');
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S);
  const cx = S / 2, cy = S / 2;
  const rOut = S / 2, rIn = rOut * innerFrac;
  const band = rOut - rIn;
  const mid = rIn + band * 0.5;
  const big = Math.round(band * 0.34);
  const small = Math.round(band * 0.1);
  const col = '#fff';
  // big brand lettering top & bottom (canvas angle 0 = right, -90° = top)
  arcText(ctx, o.tyreBrand, cx, cy, mid + big * 0.05, -Math.PI / 2, { font: `800 ${big}px Unbounded, "Arial Black", sans-serif`, spacing: big * 0.06, color: col });
  arcText(ctx, o.tyreBrand, cx, cy, mid - big * 0.05, Math.PI / 2, { font: `800 ${big}px Unbounded, "Arial Black", sans-serif`, spacing: big * 0.06, inward: true, color: col });
  // model name (right side) and size (left side, bottom-ish)
  arcText(ctx, o.tyreModel, cx, cy, mid, -Math.PI * 0.08, { font: `italic 700 ${Math.round(big * 0.6)}px "Barlow Condensed", "Arial Narrow", sans-serif`, spacing: big * 0.1, color: col });
  arcText(ctx, o.tyreSizeText, cx, cy, rIn + band * 0.24, Math.PI * 0.82, { font: `italic 700 ${Math.round(small * 1.25)}px "Barlow Condensed", "Arial Narrow", sans-serif`, spacing: small * 0.12, inward: true, color: col });
  // fine print rings
  const fine = `italic 700 ${small}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  arcText(ctx, 'RADIAL  TUBELESS  ·  MAX LOAD 750 KG  ·  MAX PRESS 340 KPA', cx, cy, rOut - band * 0.13, -Math.PI * 0.18, { font: fine, spacing: small * 0.18, color: col });
  arcText(ctx, 'FITTED & BALANCED BY WHEEL FREAKZ  ·  JOHANNESBURG', cx, cy, rIn + band * 0.12, -Math.PI * 0.8, { font: fine, spacing: small * 0.18, color: col });
  arcText(ctx, 'OUTSIDE', cx, cy, rIn + band * 0.13, Math.PI * 0.35, { font: fine, spacing: small * 0.3, inward: true, color: col });
  // moulded wear-indicator triangles + thin rim-protector ring
  ctx.save(); ctx.translate(cx, cy); ctx.fillStyle = col;
  for (let k = 0; k < 6; k++) { ctx.save(); ctx.rotate(k * Math.PI / 3 + 0.3); ctx.beginPath(); ctx.moveTo(rOut - band * 0.05, 0); ctx.lineTo(rOut - band * 0.12, -band * 0.03); ctx.lineTo(rOut - band * 0.12, band * 0.03); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = col; ctx.lineWidth = band * 0.018;
  ctx.beginPath(); ctx.arc(0, 0, rIn + band * 0.03, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  const mask = new THREE.CanvasTexture(c);
  mask.colorSpace = THREE.NoColorSpace; mask.anisotropy = 8;
  // soft-edged copy for the emboss height (rounded letter shoulders)
  const b = makeCanvas(1024, 1024), bx = b.getContext('2d');
  bx.filter = 'blur(2.5px)'; bx.drawImage(c, 0, 0, 1024, 1024);
  const bump = new THREE.CanvasTexture(b); bump.colorSpace = THREE.NoColorSpace; bump.anisotropy = 8;
  return { mask, bump };
}

/* Rubber height map in tyre-lathe UV space (u = around, v = along profile arc).
   4 circumferential grooves, angled sipes, shoulder blocks + micro-grain noise.
   p: { vTread, vShoulder } — arc fractions (0..0.5) from the outer bead to tread/shoulder edge. */
function tyreSurfaceTexture(p) {
  const W = 4096, H = 1024, c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#c4c4c4'; ctx.fillRect(0, 0, W, H);
  const yc = H / 2, tH = (0.5 - p.vTread) * H, sH = (0.5 - p.vShoulder) * H;
  // circumferential grooves (2 outer + 2 inner)
  ctx.fillStyle = '#0c0c0c';
  [[-0.6, 0.12], [-0.19, 0.1], [0.19, 0.1], [0.6, 0.12]].forEach(([f, w]) => ctx.fillRect(0, yc + f * tH - w * tH / 2, W, w * tH));
  const P = 68, pw = W / P;
  ctx.lineCap = 'round';
  for (let k = -1; k <= P; k++) {
    const x = k * pw;
    for (const s of [-1, 1]) {
      // shoulder lateral grooves running out over the shoulder
      const y0 = yc + s * 0.6 * tH, y1 = yc + s * (tH + (sH - tH) * 0.35);
      ctx.strokeStyle = '#141414'; ctx.lineWidth = pw * 0.15;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + pw * 0.06, (y0 + y1) / 2, x + pw * 0.22, y1); ctx.stroke();
      // shoulder block sipe
      ctx.strokeStyle = '#5a5a5a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + pw * 0.52, y0 + s * tH * 0.1); ctx.lineTo(x + pw * 0.6, yc + s * (tH * 1.02)); ctx.stroke();
      // intermediate rib: angled part-depth slots
      const yA = yc + s * 0.19 * tH, yB = yc + s * 0.6 * tH;
      ctx.strokeStyle = '#2a2a2a'; ctx.lineWidth = pw * 0.08;
      ctx.beginPath(); ctx.moveTo(x + pw * 0.1, yB); ctx.lineTo(x + pw * 0.5, yA + (yB - yA) * 0.4); ctx.stroke();
      ctx.strokeStyle = '#626262'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(x + pw * 0.62, yB); ctx.lineTo(x + pw * 0.95, yA + (yB - yA) * 0.2); ctx.stroke();
    }
    // centre rib micro sipes
    ctx.strokeStyle = '#6c6c6c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + pw * 0.25, yc - 0.1 * tH); ctx.lineTo(x + pw * 0.36, yc + 0.1 * tH); ctx.stroke();
  }
  // sidewall: fine concentric rim-protector ridges near both beads
  ctx.fillStyle = '#d6d6d6';
  [0.035, 0.05].forEach(v => { ctx.fillRect(0, (1 - v) * H - 2, W, 4); ctx.fillRect(0, v * H - 2, W, 4); });
  // soften + micro grain
  const o = makeCanvas(W, H), ox = o.getContext('2d');
  ox.filter = 'blur(1.4px)'; ox.drawImage(c, 0, 0);
  const id = ox.getImageData(0, 0, W, H), d = id.data;
  let seed = 1337; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) { const n = (rnd() - 0.5) * 22; const v = Math.max(0, Math.min(255, d[i] + n)); d[i] = d[i + 1] = d[i + 2] = v; }
  ox.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(o);
  t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8;
  return t;
}

/* Smooth tyre cross-section (r, z): bulging sidewall, rounded shoulders, slightly crowned tread.
   Sampled evenly by arc length so lathe v == arc fraction. */
function tyreProfile(Rr, R, hw, rhw, sh) {
  const rb = Rr + 0.62, span = Math.max(0.8, sh - 0.62);
  const r = t => rb + span * t;
  const half = [
    [Rr + 0.38, rhw - 0.45],
    [rb, rhw + 0.1],
    [r(0.1), hw * 0.95],
    [r(0.42), hw * 1.0],
    [r(0.72), hw * 0.965],
    [R - span * 0.09, hw * 0.87],
    [R - 0.1, hw * 0.73],
    [R - 0.012, hw * 0.6],
    [R + 0.02, hw * 0.3],
    [R + 0.03, 0],
  ];
  const ctrl = half.concat(half.slice(0, -1).reverse().map(([a, b]) => [a, -b])).map(([a, b]) => new THREE.Vector2(a, b));
  const N = 110;
  const pts = new THREE.SplineCurve(ctrl).getSpacedPoints(N * 2);
  const vAt = zLim => { for (let i = 0; i <= N; i++) if (pts[i].y < zLim) return i / (N * 2); return 0.45; };
  return { pts, N, vTread: vAt(hw * 0.6), vShoulder: vAt(hw * 0.86) };
}

function discTexture() {
  const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, S * 0.2, S / 2, S / 2, S / 2);
  g.addColorStop(0, '#5d6064'); g.addColorStop(1, '#7a7d81');
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  // machining rings
  for (let r = S * 0.3; r < S * 0.5; r += 3) { ctx.strokeStyle = `rgba(0,0,0,${Math.random() * 0.08})`; ctx.beginPath(); ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2); ctx.stroke(); }
  // drilled holes in spiral rows
  ctx.fillStyle = '#16171a';
  const rows = 4, per = 36;
  for (let i = 0; i < per; i++) for (let j = 0; j < rows; j++) {
    const a = (i / per) * Math.PI * 2 + j * 0.05;
    const r = S * (0.33 + j * 0.04);
    ctx.beginPath(); ctx.arc(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r, S * 0.008, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function textTexture(text, { w = 512, h = 128, color = '#ffffff', font } = {}) {
  const c = makeCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font || `italic 700 ${Math.round(h * 0.7)}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  ctx.fillText(text, w / 2, h / 2 + 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

let capTexPromise = null;
function capTexture(base) {
  if (!capTexPromise) {
    capTexPromise = new Promise(res => {
      const img = new Image();
      img.onload = () => {
        const S = 512, c = makeCanvas(S, S), ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(S * 0.4, S * 0.35, 10, S / 2, S / 2, S / 2);
        g.addColorStop(0, '#2a2c30'); g.addColorStop(1, '#0b0b0c');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#c0c4ca'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(S / 2, S / 2, S / 2 - 12, 0, Math.PI * 2); ctx.stroke();
        const w = S * 0.62, h = w * img.height / img.width;
        ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t._shared = true; res(t);
      };
      img.onerror = () => res(null);
      img.src = base + 'assets/brand/mark.png';
    });
  }
  return capTexPromise;
}

/* ---------- Materials ---------- */
function finishMaterial(key, extra = {}) {
  const f = FINISHES[key] || FINISHES['gloss-black'];
  const m = new THREE.MeshPhysicalMaterial({
    color: f.color, metalness: f.metalness, roughness: f.roughness,
    clearcoat: f.clearcoat || 0, clearcoatRoughness: 0.08, envMapIntensity: 1.25, side: THREE.DoubleSide, ...extra,
  });
  if (f.anisotropy) { m.anisotropy = f.anisotropy; }
  return m;
}

/* ---------- Geometry builders ---------- */
function spokeGeometry(r0, r1, w0, w1, depth, a0 = 0, a1 = 0, seg = 12) {
  // straight spoke from polar (r0,a0) to (r1,a1); width tapers w0 -> w1
  const p0 = new THREE.Vector2(Math.cos(a0) * r0, Math.sin(a0) * r0), p1 = new THREE.Vector2(Math.cos(a1) * r1, Math.sin(a1) * r1);
  const dir = p1.clone().sub(p0).normalize(), nrm = new THREE.Vector2(-dir.y, dir.x);
  const L = [], R = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = p0.clone().lerp(p1, t), hw = lerp(w0, w1, Math.pow(t, 0.85)) / 2;
    L.push(c.clone().addScaledVector(nrm, hw)); R.push(c.clone().addScaledVector(nrm, -hw));
  }
  const s = new THREE.Shape();
  s.moveTo(R[0].x, R[0].y); R.forEach(p => s.lineTo(p.x, p.y)); L.slice().reverse().forEach(p => s.lineTo(p.x, p.y)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 4, curveSegments: 4, steps: 1 });
  g.translate(0, 0, -depth);
  return g;
}

function bendSpoke(g, r0, r1, twistDeg, concave) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const r = Math.hypot(v.x, v.y);
    const t = clamp((r - r0) / (r1 - r0), 0, 1);
    p.setZ(i, v.z - concave * Math.pow(1 - t, 1.6));
  }
  p.needsUpdate = true; g.computeVertexNormals();
  return g;
}

function annulus(rIn, rOut, depth, seg = 96, bevel = 0.08) {
  const s = new THREE.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: seg });
  g.translate(0, 0, -depth);
  return g;
}

function lathe(points, segs = 160) {
  const g = new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), segs);
  g.rotateX(Math.PI / 2);   // lathe Y axis -> Z axis (axle)
  return g;
}

const _texCache = new Map();
function loadTex(url) {
  if (!_texCache.has(url)) _texCache.set(url, new Promise(res => new THREE.TextureLoader().load(url, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t._shared = true; res(t); }, undefined, () => res(null))));
  return _texCache.get(url);
}

/* ---------- Wheel assembly ---------- */
async function buildWheel(o, base) {
  await ensureFonts();
  const st = { ...STYLES['split-5'], ...(STYLES[o.style] || {}) };
  const D = o.size, Rr = D / 2;                 // rim (bead seat) radius
  const OD = Math.max(26.6, D + 4.6), R = OD / 2;
  const rimW = o.width, W = rimW + 1.1;          // tyre section (in)
  const hw = W / 2, rhw = rimW / 2;
  const sh = R - Rr;

  const root = new THREE.Group(); root.name = 'wheel';
  const spin = new THREE.Group(); spin.name = 'spin'; root.add(spin);
  const parts = {};
  const reg = (key, obj, label, explode) => { obj.userData.explode = explode; obj.userData.label = label; obj.userData.basePos = obj.position.clone(); parts[key] = obj; return obj; };

  /* Tyre */
  const tyreG = new THREE.Group();
  const tp = tyreProfile(Rr, R, hw, rhw, sh);
  const tyreGeo = lathe(tp.pts.map(p => [p.x, p.y]), 240);
  const surf = tyreSurfaceTexture(tp);
  const rubber = new THREE.MeshPhysicalMaterial({
    color: 0x101012, roughness: 0.9, metalness: 0, envMapIntensity: 0.85,
    bumpMap: surf, bumpScale: 1.6, aoMap: surf, aoMapIntensity: 0.9,
    sheen: 0.35, sheenRoughness: 0.75, sheenColor: 0x2b2e33, side: THREE.DoubleSide,
  });
  tyreG.add(new THREE.Mesh(tyreGeo, rubber));
  // raised sidewall lettering: thin skin lathed on the same bulging profile, planar-projected UVs
  const swIn = Rr + 0.62 + (sh - 0.62) * 0.1, swOut = R - sh * 0.11;
  o.tyreSizeText = o.tyreSize || `${Math.round(W * 25.4 / 5) * 5}/${Math.max(25, Math.min(55, Math.round((sh / (W)) * 100 / 5) * 5))} ZR${D}  ·  97Y  ·  EXTRA LOAD`;
  const sw = sidewallTexture(o, swIn / swOut);
  const skin = [];
  for (let i = 1; i < tp.N; i++) {
    const p = tp.pts[i]; if (p.x < swIn - 0.05 || p.x > swOut + 0.05) continue;
    const t = tp.pts[i + 1].clone().sub(tp.pts[i - 1]).normalize();
    skin.push([p.x - t.y * 0.035, p.y + t.x * 0.035]);   // offset along outward normal
  }
  if (skin.length > 2) {
    const skinGeo = lathe(skin, 240);
    { const uv = skinGeo.attributes.uv, pp = skinGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / (swOut * 2) + 0.5, pp.getY(i) / (swOut * 2) + 0.5); uv.needsUpdate = true; }
    const swMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c1d20, roughness: 0.62, metalness: 0, envMapIntensity: 1,
      alphaMap: sw.mask, alphaTest: 0.5, bumpMap: sw.bump, bumpScale: 3.5,
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1,
    });
    tyreG.add(new THREE.Mesh(skinGeo, swMat));
  }
  spin.add(reg('tyre', tyreG, 'Tyre', -10));

  /* Rim barrel + lip */
  const dish = st.dish || 0.55;
  const faceZ = rhw - dish;
  const lipMatKey = o.lip || (st.dish ? 'chrome' : o.finish);
  const lipMat = finishMaterial(lipMatKey);
  const barrelMat = finishMaterial(o.finish, { color: new THREE.Color(FINISHES[o.finish]?.color ?? 0x111111).multiplyScalar(0.7) });
  const faceMat = finishMaterial(o.finish);
  const barrelG = new THREE.Group();
  const flange = Rr + 0.55;
  const lipPts = [[flange, rhw + 0.05], [flange + 0.05, rhw - 0.12], [Rr + 0.1, rhw - 0.35], [Rr - 0.25, rhw - 0.5], [Rr - 0.42, faceZ + 0.2], [Rr - 0.5, faceZ]];
  barrelG.add(new THREE.Mesh(lathe(lipPts, 160), lipMat));
  const barPts = [[Rr - 0.5, faceZ], [Rr - 0.62, faceZ - 0.6], [Rr - 1.1, faceZ - 1.4], [Rr - 1.1, -rhw + 1.2], [Rr - 0.4, -rhw + 0.5], [Rr + 0.1, -rhw + 0.3], [flange, -rhw - 0.05]];
  barrelG.add(new THREE.Mesh(lathe(barPts, 120), barrelMat));
  if (o.rivets || st.dish) {
    const rv = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 10, 8), finishMaterial('gold'), 36);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2; m.makeTranslation(Math.cos(a) * (Rr - 0.55), Math.sin(a) * (Rr - 0.55), faceZ + 0.08); rv.setMatrixAt(i, m); }
    barrelG.add(rv);
  }
  spin.add(reg('barrel', barrelG, 'Rim barrel', 0));

  const photoTex = o.faceImage ? await loadTex(base + o.faceImage) : null;
  let faceZ_ = faceZ, conc = 0, hubZ;
  if (photoTex) {
    barrelG.children[0].visible = false;     // the photo carries its own lip
    const faceG = new THREE.Group();
    const fm = new THREE.MeshBasicMaterial({ map: photoTex, transparent: true, alphaTest: 0.04, toneMapped: false, side: THREE.DoubleSide });
    if (o.faceTint) fm.color = new THREE.Color(o.faceTint);
    const plate = new THREE.Mesh(new THREE.CircleGeometry(flange + 0.08, 128), fm);
    plate.position.z = rhw - 0.15; faceG.add(plate);
    // thin depth shell behind the face so it never looks paper-thin from an angle
    const shell = new THREE.Mesh(new THREE.CircleGeometry(flange * 0.995, 128), new THREE.MeshBasicMaterial({ map: photoTex, transparent: true, alphaTest: 0.04, color: 0x2a2a2a, toneMapped: false }));
    shell.position.z = rhw - 0.75; faceG.add(shell);
    spin.add(reg('face', faceG, 'Wheel face', 9));
    hubZ = rhw - 1.2;
  } else {
  /* Face: outer ring + spokes + hub */
  const faceG = new THREE.Group();
  const faceR = Rr - 0.5, ringIn = faceR - 0.9;
  const fr = new THREE.Mesh(annulus(ringIn, faceR, 0.9, 120, 0.1), faceMat);
  fr.position.z = faceZ; faceG.add(fr);
  const hubR = Math.max(3.1, D * 0.17);
  conc = st.concave * (o.width / 9.5);
  const spokeR0 = hubR * 0.8, spokeR1 = ringIn + 0.35;
  const sets = st.mesh ? [st.twist, -st.twist] : [st.twist];
  sets.forEach((tw, si) => {
    for (let i = 0; i < st.spokes; i++) {
      const baseA = (i / st.spokes) * Math.PI * 2 + (si ? Math.PI / st.spokes : 0);
      const offs = st.pair ? [-st.pair / 2, st.pair / 2] : [0];
      offs.forEach(off => {
        const a0 = baseA + off * DEG * 0.25, a1 = baseA + (off + tw) * DEG;
        const g = bendSpoke(spokeGeometry(spokeR0, spokeR1, st.w0, st.w1, st.depth, a0, a1), spokeR0, spokeR1, 0, conc);
        const mesh = new THREE.Mesh(g, faceMat);
        mesh.position.z = faceZ + 0.05 - si * 0.2;
        faceG.add(mesh);
      });
    }
  });
  // machined face highlight for "machined" finishes: thin bright layer on spoke tops
  if (FINISHES[o.finish]?.machined) {
    const mm = finishMaterial('brushed-silver');
    sets.forEach((tw) => {
      for (let i = 0; i < st.spokes; i++) {
        const a = (i / st.spokes) * Math.PI * 2;
        const g = bendSpoke(spokeGeometry(spokeR0 + 0.6, spokeR1, st.w0 * 0.5, st.w1 * 0.5, 0.05, a, a + tw * DEG), spokeR0 + 0.6, spokeR1, 0, conc);
        const mesh = new THREE.Mesh(g, mm); mesh.position.z = faceZ + 0.24; faceG.add(mesh);
      }
    });
  }
  hubZ = faceZ - conc;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR * 1.05, 1.4, 64), faceMat);
  hub.rotation.x = Math.PI / 2; hub.position.z = hubZ - 0.6; faceG.add(hub);
  spin.add(reg('face', faceG, 'Wheel face', 8));

  /* Lug nuts */
  const lugG = new THREE.Group();
  const lugMat = finishMaterial('chrome');
  const pcdR = hubR * 0.58;
  for (let i = 0; i < o.lugs; i++) {
    const a = (i / o.lugs) * Math.PI * 2 + Math.PI / 2;
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.7, 6), lugMat);
    n.rotation.x = Math.PI / 2; n.position.set(Math.cos(a) * pcdR, Math.sin(a) * pcdR, hubZ + 0.45); lugG.add(n);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), lugMat);
    tip.rotation.x = Math.PI / 2; tip.position.set(Math.cos(a) * pcdR, Math.sin(a) * pcdR, hubZ + 0.8); lugG.add(tip);
  }
  spin.add(reg('lugs', lugG, 'Lug nuts', 13));

  /* Centre cap */
  const capG = new THREE.Group();
  const capR = hubR * 0.36;
  const capTex = await capTexture(base);
  const capSide = new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 0.8, roughness: 0.25 });
  const capFront = new THREE.MeshPhysicalMaterial({ map: capTex, metalness: 0.3, roughness: 0.3, clearcoat: 1 });
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(capR, capR, 0.5, 48), [capSide, capFront, capSide]);
  cap.rotation.x = Math.PI / 2; cap.position.z = hubZ + 0.4;
  capG.add(cap);
  spin.add(reg('cap', capG, 'Centre cap', 18));
  }

  /* Brake disc (spins) */
  const discG = new THREE.Group();
  const discR = Math.min(Rr - 1.6, 7.6 + (D - 17) * 0.45);
  const discIn = Math.max(3.1, D * 0.17) * 0.95;
  const dTex = discTexture();
  const discMat = new THREE.MeshPhysicalMaterial({ map: dTex, metalness: 0.7, roughness: 0.55 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(discR, discR, 1.1, 96, 1, true), new THREE.MeshStandardMaterial({ color: 0x6b6e72, metalness: 0.9, roughness: 0.5, side: THREE.DoubleSide }));
  disc.rotation.x = Math.PI / 2; discG.add(disc);
  const discFace = new THREE.Mesh(new THREE.RingGeometry(discIn, discR, 96, 1), discMat);
  { const uv = discFace.geometry.attributes.uv, p = discFace.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (discR * 2) + 0.5, p.getY(i) / (discR * 2) + 0.5); }
  discFace.position.z = 0.56; discG.add(discFace);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(discIn, discIn, 2.2, 48), new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.8, roughness: 0.4 }));
  hat.rotation.x = Math.PI / 2; hat.position.z = 1.1; discG.add(hat);
  const discZ = photoTex ? rhw - 3.6 : Math.min(hubZ - 2.6, faceZ - st.depth - conc - 1.2);
  discG.position.z = discZ;
  spin.add(reg('disc', discG, 'Brake disc', -18));

  /* Caliper (static) */
  const calG = new THREE.Group();
  const cs = new THREE.Shape();
  const a0 = 148 * DEG, a1 = 212 * DEG, ci = discR - 2.4, co = discR + 0.55;
  cs.absarc(0, 0, co, a0, a1, false); cs.absarc(0, 0, ci, a1, a0, true); cs.closePath();
  const calMat = new THREE.MeshPhysicalMaterial({ color: o.caliper, metalness: 0.15, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.05 });
  const calGeo = new THREE.ExtrudeGeometry(cs, { depth: 2.6, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.35, bevelSegments: 4, curveSegments: 24 });
  calGeo.translate(0, 0, -1.3);
  calG.add(new THREE.Mesh(calGeo, calMat));
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.0), new THREE.MeshBasicMaterial({ map: textTexture(o.caliperText, { color: o.caliper === CALIPERS.black ? '#c0c4ca' : '#111111' }), transparent: true, toneMapped: false }));
  const ma = 180 * DEG, mr = (ci + co) / 2;
  lbl.position.set(Math.cos(ma) * mr, Math.sin(ma) * mr, 1.72); lbl.rotation.z = ma + Math.PI / 2;
  calG.add(lbl);
  calG.position.z = discZ + 0.2;
  root.add(reg('caliper', calG, 'Caliper', -24));

  root.userData = { R, Rr, W, OD, parts, faceZ, discZ };
  return root;
}

/* ---------- Pedestal ---------- */
function buildPedestal(R, dark, W) {
  const g = new THREE.Group(); g.name = 'pedestal';
  const pr = R * 1.02;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, R * 0.9, 96), new THREE.MeshPhysicalMaterial({ color: dark ? 0x070708 : 0xf4f5f7, metalness: dark ? 0.25 : 0.05, roughness: dark ? 0.35 : 0.3, clearcoat: 1, clearcoatRoughness: 0.12 }));
  body.position.y = -R - R * 0.45; g.add(body);
  const ringMat = new THREE.MeshBasicMaterial({ color: dark ? 0xffffff : 0xffffff, toneMapped: false });
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(pr * 0.86, 0.09, 8, 160), ringMat);
  ringM.rotation.x = Math.PI / 2; ringM.position.y = -R + 0.02; g.add(ringM);
  // glow halo
  const c = makeCanvas(512, 512), ctx = c.getContext('2d');
  const gr = ctx.createRadialGradient(256, 256, 160, 256, 256, 256);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.62, dark ? 'rgba(255,255,255,0.55)' : 'rgba(225,6,0,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 512, 512);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(pr * 2.3, pr * 2.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -R + 0.03; g.add(halo);
  // contact shadow: soft ambient pool + tight dark contact patch (plane height axis = tyre width / z)
  const shadowTex = (a0, a1, soft) => {
    const sc = makeCanvas(256, 256), sx = sc.getContext('2d');
    const sg = sx.createRadialGradient(128, 128, 0, 128, 128, 128);
    sg.addColorStop(0, `rgba(0,0,0,${a0})`); sg.addColorStop(soft, `rgba(0,0,0,${a1})`); sg.addColorStop(1, 'rgba(0,0,0,0)');
    sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(sc);
  };
  const tw = W || R * 0.8;
  [[R * 2.3, tw * 2.6, dark ? 0.55 : 0.32, dark ? 0.2 : 0.12, 0.45, 0.04], [R * 0.95, tw * 1.25, 0.92, 0.5, 0.35, 0.06]].forEach(([sx_, sz, a0, a1, soft, y]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx_, sz), new THREE.MeshBasicMaterial({ map: shadowTex(a0, a1, soft), transparent: true, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -R + y; g.add(m);
  });
  g.userData.dark = dark;
  return g;
}

/* ---------- Stage ---------- */
export class WheelStage {
  static async create(container, opts = {}) { const s = new WheelStage(container, opts); await s.init(); return s; }

  constructor(container, opts) {
    this.el = container;
    this.o = { ...DEFAULTS, ...opts };
    this.base = opts.base ?? (document.querySelector('meta[name="wf-base"]')?.content || '');
    this.explode = 0; this._explodeTarget = 0;
    this.spinAngle = 0; this.spinSpeed = this.o.spin;
    this.visible = true; this.disposed = false;
    this.view = { az: 0, el: 4, dist: 1 };
    this.viewTarget = { ...this.view };
  }

  get dark() {
    if (this.o.theme === 'dark') return true;
    if (this.o.theme === 'light') return false;
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  async init() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!this.o.capture, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.o.maxDPR));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = this.o.exposure;
    r.setClearColor(0x000000, 0);
    r.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;';
    this.el.appendChild(r.domElement);

    const scene = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    this.envTex = pm.fromScene(new RoomEnvironment(r), 0.03).texture;
    scene.environment = this.envTex;
    if (this.o.hdri !== false) {
      new RGBELoader().load(this.base + 'assets/hdri/studio.hdr', tex => {
        if (this.disposed) { tex.dispose(); return; }
        tex.mapping = THREE.EquirectangularReflectionMapping;
        const env = pm.fromEquirectangular(tex).texture; tex.dispose();
        this.envTex?.dispose(); this.envTex = env; scene.environment = env;
        this.el.classList.add('is-hdr'); this.el.dispatchEvent(new CustomEvent('wheel:hdr', { bubbles: true }));
      }, undefined, () => {});
    }
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-20, 30, 40); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffffff, 1.4); rim.position.set(30, 10, -30); scene.add(rim);
    const fill = new THREE.HemisphereLight(0xffffff, 0x222222, 0.5); scene.add(fill);

    this.camera = new THREE.PerspectiveCamera(28, 1, 1, 1000);
    if (this.o.controls) {
      const c = this.controls = new OrbitControls(this.camera, r.domElement);
      c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false;
      c.enableZoom = !!this.o.zoom; c.minDistance = 40; c.maxDistance = 140;
      c.minPolarAngle = 40 * DEG; c.maxPolarAngle = 100 * DEG;
      c.autoRotate = !!this.o.autoRotate; c.autoRotateSpeed = this.o.autoRotate || 0;
      c.addEventListener('start', () => { this.userInteracted = true; this.el.classList.add('is-grabbing'); });
      c.addEventListener('end', () => this.el.classList.remove('is-grabbing'));
    }
    await this.rebuild();
    this.resize();
    this._ro = new ResizeObserver(() => this.resize()); this._ro.observe(this.el);
    this._io = new IntersectionObserver(es => { this.visible = es[0].isIntersecting; }, { rootMargin: '100px' }); this._io.observe(this.el);
    this._themeObs = new MutationObserver(() => this.applyTheme()); this._themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.clock = new THREE.Clock();
    const loop = () => { if (this.disposed) return; this._raf = requestAnimationFrame(loop); if (this.visible && !document.hidden) this.tick(); };
    loop();
    this.el.classList.add('is-ready');
    this.el.dispatchEvent(new CustomEvent('wheel:ready', { bubbles: true }));
    return this;
  }

  async rebuild() {
    const token = (this._buildToken = (this._buildToken || 0) + 1);
    const wheel = await buildWheel({ ...this.o }, this.base);
    if (token !== this._buildToken || this.disposed) return;
    if (this.wheel) { this.scene.remove(this.wheel); disposeTree(this.wheel); }
    this.wheel = wheel; this.scene.add(wheel);
    this.applyTheme(true);
    this.setView(this.o.view, true);
    this.applyExplode(this.explode);
  }

  applyTheme(force) {
    const dark = this.dark;
    if (!this.o.pedestal) return;
    if (!force && this.pedestal && this.pedestal.userData.dark === dark) return;
    if (this.pedestal) { this.scene.remove(this.pedestal); disposeTree(this.pedestal); }
    this.pedestal = buildPedestal(this.wheel.userData.R, dark, this.wheel.userData.W);
    this.scene.add(this.pedestal);
  }

  async set(patch) {
    const geomKeys = ['style', 'finish', 'lip', 'size', 'width', 'caliper', 'caliperText', 'lugs', 'rivets', 'tyreBrand', 'tyreModel', 'tyreSize', 'faceImage', 'faceTint'];
    const needs = geomKeys.some(k => k in patch && patch[k] !== this.o[k]);
    Object.assign(this.o, patch);
    if ('spin' in patch) this.spinSpeed = patch.spin;
    if ('autoRotate' in patch && this.controls) { this.controls.autoRotate = !!patch.autoRotate; this.controls.autoRotateSpeed = patch.autoRotate || 0; }
    if (needs) await this.rebuild();
  }

  /* views: front | three-quarter | side | rear | top */
  setView(name, instant) {
    const V = { front: { az: 0, el: 7, dist: 1.08 }, 'three-quarter': { az: -38, el: 10, dist: 1.05 }, side: { az: -82, el: 6, dist: 1.1 }, rear: { az: 160, el: 8, dist: 1.05 }, hero: { az: -18, el: 6, dist: 0.98 } };
    const v = typeof name === 'object' ? name : (V[name] || V.front);
    this.viewTarget = { ...this.viewTarget, ...v };
    if (instant) { this.view = { ...this.viewTarget }; this.placeCamera(); }
  }

  placeCamera() {
    if (!this.wheel) return;
    const R = this.wheel.userData.R;
    const base = R / Math.tan(this.camera.fov * DEG / 2) * (this.aspect < 1 ? 1.35 / Math.max(this.aspect, 0.55) : 1.32);
    const d = base * this.view.dist;
    const az = this.view.az * DEG, el = this.view.el * DEG;
    this.camera.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
    const target = new THREE.Vector3(0, this.o.pedestal ? -R * 0.22 : 0, 0);
    this.camera.lookAt(target);
    if (this.controls) { this.controls.target.copy(target); this.controls.update(); }
  }

  setExplode(t) { this._explodeTarget = clamp(t, 0, 1); }

  applyExplode(t) {
    if (!this.wheel) return;
    const parts = this.wheel.userData.parts;
    const ev = Object.values(parts).map(p => p.userData.explode);
    this.wheel.position.z = -((Math.min(...ev) + Math.max(...ev)) / 2) * 1.05 * t;
    for (const k in parts) {
      const p = parts[k];
      p.position.z = p.userData.basePos.z + p.userData.explode * t * 1.05;
      if (k === 'caliper') p.position.x = p.userData.basePos.x - 6 * t;
      if (k === 'tyre') p.scale.setScalar(1 + 0.02 * t);
    }
  }

  getAnchors() {
    if (!this.wheel) return [];
    const parts = this.wheel.userData.parts, R = this.wheel.userData.R, Rr = this.wheel.userData.Rr;
    const pts = { tyre: [R * 0.72, R * 0.72, 0], barrel: [Rr * 0.95, -Rr * 0.4, 0], face: [Rr * 0.4, Rr * 0.45, 0], cap: [0, 0, 0], lugs: [0, Rr * 0.18, 0], disc: [-Rr * 0.2, -Rr * 0.55, 0], caliper: [-Rr * 0.72, 0, 0] };
    const rect = this.renderer.domElement.getBoundingClientRect();
    return Object.keys(pts).map(k => {
      const v = new THREE.Vector3(...pts[k]);
      const obj = parts[k]; if (!obj) return null;
      v.z = obj.position.z;
      if (k !== 'caliper') v.applyAxisAngle(new THREE.Vector3(0, 0, 1), 0);
      v.applyMatrix4(this.wheel.matrixWorld);
      v.project(this.camera);
      return { key: k, label: obj.userData.label, x: (v.x + 1) / 2 * rect.width, y: (1 - v.y) / 2 * rect.height };
    }).filter(Boolean);
  }

  resize() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
    this.aspect = w / h;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = this.aspect; this.camera.updateProjectionMatrix();
    if (!this.userInteracted) this.placeCamera();
  }

  tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    // explode easing
    if (Math.abs(this._explodeTarget - this.explode) > 0.0005) { this.explode = lerp(this.explode, this._explodeTarget, 1 - Math.pow(0.0015, dt)); this.applyExplode(this.explode); }
    // view easing (only when user hasn't grabbed controls recently)
    const vt = this.viewTarget, v = this.view;
    if (!this.userInteracted && (Math.abs(vt.az - v.az) > 0.01 || Math.abs(vt.el - v.el) > 0.01 || Math.abs(vt.dist - v.dist) > 0.001)) {
      const k = 1 - Math.pow(0.002, dt);
      v.az = lerp(v.az, vt.az, k); v.el = lerp(v.el, vt.el, k); v.dist = lerp(v.dist, vt.dist, k);
      this.placeCamera();
    }
    if (this.wheel && this.spinSpeed) {
      this.spinAngle += this.spinSpeed * dt;
      this.wheel.getObjectByName('spin').rotation.z = this.spinAngle;
    }
    if (this.controls) this.controls.update();
    this.renderer.render(this.scene, this.camera);
    if (this.onFrame) this.onFrame(this);
  }

  setSpinAngle(a) { this.spinAngle = a; if (this.wheel) this.wheel.getObjectByName('spin').rotation.z = a; }
  resetView() { this.userInteracted = false; this.setView(this.o.view); }

  snapshot(type = 'image/png') { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL(type); }

  dispose() {
    this.disposed = true; cancelAnimationFrame(this._raf);
    this._ro?.disconnect(); this._io?.disconnect(); this._themeObs?.disconnect();
    this.controls?.dispose();
    if (this.wheel) disposeTree(this.wheel);
    if (this.pedestal) disposeTree(this.pedestal);
    this.envTex?.dispose(); this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

function disposeTree(obj) {
  obj.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { for (const k in m) { if (m[k] && m[k].isTexture && !m[k]._shared) m[k].dispose(); } m.dispose(); });
  });
}

/* WebGL availability check (for poster fallback) */
export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

window.WFWheel3D = { WheelStage, STYLES, FINISHES, CALIPERS, webglOK };
