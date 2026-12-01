/* 3D car try-on: BMW M4 (G82) body + Wheel Freakz wheels at true size, width, offset and ride height.
   Model units are metres; wheel assemblies are built in inches by wheel3d.js and scaled in. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { createWheel } from './wheel3d.js?v=20261210';

const IN = 0.0254;
// Hub centres measured from the model's original tyres (metres, three.js axes: x = side, y = up, z = forward)
const HUBS = [
  { key: 'FL', x: 0.8108, z: 1.437, side: 1 }, { key: 'FR', x: -0.8143, z: 1.4611, side: -1 },
  { key: 'RL', x: 0.8108, z: -1.4426, side: 1 }, { key: 'RR', x: -0.8143, z: -1.4185, side: -1 },
];
const HUB_Y = 0.3536, TYRE_OD_IN = (0.3496 * 2) / IN;          // 27.5" overall diameter on the model
const OEM = { w: 9.5, et: 20 };
const M4_OD_IN = 675.1 / 25.4;                                  // factory 275/35 R19 overall diameter                                 // M4 Competition front: 19x9.5J ET20 (reference for poke)
export const PAINTS = { 'Isle of Man Green': 0x0f3d2e, 'Sao Paulo Yellow': 0xe8b90c, 'Brooklyn Grey': 0x8a8f94, 'Alpine White': 0xeef0f2, 'Black Sapphire': 0x0c0d10, 'Freakz Red': 0xb80500, 'Portimao Blue': 0x1c4fa8 };

export class CarStage {
  static async create(el, opts = {}) { const s = new CarStage(el, opts); await s.init(); return s; }
  constructor(el, opts) { this.el = el; this.o = { paint: 0x1c4fa8, dark: true, ...opts }; this.base = document.querySelector('meta[name="wf-base"]')?.content || ''; this.wheels = []; this.drop = 0; this.token = 0; }

  async init() {
    const el = this.el, w = el.clientWidth, h = el.clientHeight || Math.round(w * 0.6);
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setSize(w, h);
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(r.domElement); r.domElement.style.touchAction = 'pan-y';
    const sc = this.scene = new THREE.Scene();
    const cam = this.camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 100);
    cam.position.set(4.6, 1.35, 5.4);
    const c = this.controls = new OrbitControls(cam, r.domElement);
    c.target.set(0, 0.55, 0); c.enableDamping = true; c.dampingFactor = 0.08; c.enablePan = false;
    c.minDistance = 3.2; c.maxDistance = 11; c.minPolarAngle = 0.35; c.maxPolarAngle = Math.PI / 2 - 0.04;
    c.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; c.autoRotateSpeed = 0.5;
    c.addEventListener('start', () => { c.autoRotate = false; });
    // light: studio HDRI + key light for crisp shadows
    await new Promise(res => new RGBELoader().load(this.base + 'assets/hdri/studio.hdr', t => { t.mapping = THREE.EquirectangularReflectionMapping; sc.environment = t; res(); }, undefined, res));
    sc.environmentIntensity = 0.9;
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 7, 4); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); key.shadow.bias = -0.0004; key.shadow.radius = 4;
    sc.add(key);
    // floor: soft contact shadow + faint reflection disc
    const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 96), new THREE.ShadowMaterial({ opacity: this.o.dark ? 0.55 : 0.3 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(6, 96), new THREE.MeshStandardMaterial({ color: this.o.dark ? 0x1a1c20 : 0xd9dce1, roughness: 0.55, metalness: 0, transparent: true, alphaMap: fadeTexture(), depthWrite: false }));
    pad.rotation.x = -Math.PI / 2; pad.position.y = -0.003; sc.add(pad); this.pad = pad;
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 5.1), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.55, map: aoTexture(), depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.position.y = 0.001; sc.add(ao);

    // car body
    const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
    const gl = await new GLTFLoader().setDRACOLoader(draco).loadAsync(this.base + 'assets/models/m4.glb');
    const body = this.body = new THREE.Group(); body.add(gl.scene); sc.add(body);
    this.paintMat = new THREE.MeshPhysicalMaterial({ color: this.o.paint, metalness: 0.3, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.85 });
    const M = {
      glass: new THREE.MeshPhysicalMaterial({ color: 0x07090c, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.62, envMapIntensity: 1.6 }),
      lamp: new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.18, envMapIntensity: 2 }),
      black: new THREE.MeshPhysicalMaterial({ color: 0x050607, metalness: 0.15, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 }),
      satin: new THREE.MeshStandardMaterial({ color: 0x141518, metalness: 0.05, roughness: 0.8 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: 0.12 }),
      darkChrome: new THREE.MeshStandardMaterial({ color: 0x55595f, metalness: 1, roughness: 0.2 }),
      led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf2ff, emissiveIntensity: 1.6, roughness: 0.3 }),
      tail: new THREE.MeshStandardMaterial({ color: 0x5a0000, emissive: 0xff1a10, emissiveIntensity: 1.3, roughness: 0.35 }),
      tailGlass: new THREE.MeshPhysicalMaterial({ color: 0x7a0005, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 }),
      amber: new THREE.MeshStandardMaterial({ color: 0x3a2400, emissive: 0xff9a1a, emissiveIntensity: 0.4, roughness: 0.4 }),
      carbon: new THREE.MeshPhysicalMaterial({ color: 0x0c0d0f, metalness: 0.4, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 }),
    };
    this.M = M;
    gl.scene.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = true; o.receiveShadow = true;
      const swap = m => {
        const n = (m.name || '').toLowerCase().replace('m4_2024_', '');
        if (/badge|livery|^tc\d|lettering/.test(n) && m.map) return m;                       // keep textured badges
        if (n === 'paint') return this.paintMat;
        if (n === 'glass') return M.glass;
        if (n === 'glass_red') return M.tailGlass;
        if (/^(ls|rs)\d|taillight|fogred|reverse/.test(n)) return n === 'reverse' ? M.led : M.tail;
        if (/running(?!red|y)|lowhighbeam|intlowbeam|inthighbeam/.test(n)) return M.led;
        if (/runningred/.test(n)) return M.tail;
        if (/signal|runningy|intfog/.test(n)) return M.amber;
        if (/headlight_frame|^blue$|dark_silver/.test(n)) return M.darkChrome;
        if (/silver|mirror|^brake$|chrome/.test(n)) return M.chrome;
        if (/carbon|paint2/.test(n)) return M.carbon;
        if (/^black$|grille|^red$/.test(n)) return n === 'red' ? m : M.black;
        if (m.map) { m.envMapIntensity = 1; return m; }
        return M.satin;
      };
      o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
    });
    // headlight / taillight covers are the meshes named *headlightglass*: clear lens
    gl.scene.traverse(o => { if (o.isMesh && /headlightglass/i.test(o.name)) o.material = M.lamp; });
    this.resize = () => { const W = el.clientWidth, H = el.clientHeight || Math.round(W * 0.6); r.setSize(W, H); cam.aspect = W / H; cam.updateProjectionMatrix(); this.frame(); };
    this.ro = new ResizeObserver(this.resize); this.ro.observe(el);
    this.frame();
    const loop = () => { this.raf = requestAnimationFrame(loop); c.update(); r.render(sc, cam); };
    loop();
  }
  frame() { const a = this.camera.aspect; this.camera.position.setLength(a < 1 ? 11 : a < 1.4 ? 8.6 : 7.4); }

  setPaint(hex) { this.paintMat.color.set(hex); }
  view(name) {
    const V = { three: [[4.6, 1.35, 5.4], [0, 0.55, 0]], side: [[7.2, 0.75, 0], [0, 0.5, 0]], wheel: [[2.6, 0.55, 2.6], [0.8, 0.36, 1.44]], rear: [[-4.4, 1.3, -5.2], [0, 0.55, 0]] }[name] || null;
    if (!V) return; this.controls.autoRotate = false;
    const from = this.camera.position.clone(), to = new THREE.Vector3(...V[0]), t0 = this.controls.target.clone(), t1 = new THREE.Vector3(...V[1]);
    if (name !== 'wheel') { const k = this.camera.aspect < 1 ? 1.45 : this.camera.aspect < 1.4 ? 1.15 : 1; to.multiplyScalar(k); }
    const start = performance.now(), dur = 900;
    const step = now => { const p = Math.min(1, (now - start) / dur), e = 1 - Math.pow(1 - p, 3);
      this.camera.position.lerpVectors(from, to, e); this.controls.target.lerpVectors(t0, t1, e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* wheel: { render, ... } site wheel; size: { d, w, et } chosen size; caliper colour optional */
  async setWheel(wheel, size, opts = {}) {
    const my = ++this.token;
    // tyre keeps the M4's factory overall diameter (275/35 R19 ≈ 26.6"), like a real plus/minus-size fitment
    const target = opts.odIn || M4_OD_IN;
    const sidewall = Math.max(1.8, (target - size.d) / 2);
    const odIn = size.d + 2 * sidewall; this.settle = (TYRE_OD_IN - odIn) / 2 * IN;
    const asm = await createWheel({ faceImage: wheel.render, size: size.d, width: size.w, sidewall, lugs: 5, caliper: opts.caliper || '#E10600', caliperText: 'FREAKZ', pedestal: false }, this.base);
    if (my !== this.token) return;
    this.wheels.forEach(g => { this.scene.remove(g); dispose(g); }); this.wheels = [];
    // lateral position: outer face moves out by half the extra width minus the offset change (vs the M4's 9.5J ET20)
    const pokeMm = (size.w - OEM.w) * 25.4 / 2 - (size.et - OEM.et);
    this.pokeMm = Math.round(pokeMm);
    HUBS.forEach(hb => {
      const g = asm === null ? null : (hb.key === 'FL' ? asm : asm.clone(true));
      g.scale.setScalar(IN);
      g.rotation.y = hb.side > 0 ? Math.PI / 2 : -Math.PI / 2;
      g.position.set(hb.x + hb.side * (pokeMm / 1000), odIn / 2 * IN, hb.z);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.scene.add(g); this.wheels.push(g);
    });
    this.applyDrop();
    return { pokeMm: this.pokeMm };
  }
  setDrop(mm) { this.drop = mm; this.applyDrop(); }
  applyDrop() { if (this.body) this.body.position.y = -(this.settle || 0) - this.drop / 1000; }
  snapshot() { return this.renderer.domElement.toDataURL('image/jpeg', 0.9); }
  destroy() { cancelAnimationFrame(this.raf); this.ro && this.ro.disconnect(); this.renderer.dispose(); this.el.innerHTML = ''; }
}

function aoTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 128, 10, 64, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.6, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.save(); x.scale(1, 1); x.fillRect(0, 0, 128, 256); x.restore();
  const t = new THREE.CanvasTexture(c); return t;
}
function fadeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#bbb'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
}
function dispose(o) { o.traverse(n => { if (n.geometry) n.geometry.dispose(); }); }
