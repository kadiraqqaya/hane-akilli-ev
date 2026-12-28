// şaHANE'nin 3B evi. Model ve ışık Blender'da hazırlanır (araclar/blender/ev.py):
// sabit parçaların ışığı dokuya pişirilmiştir, burada günün saatine ve lambalara göre karıştırılır.
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color, DirectionalLight, DoubleSide, Group, HemisphereLight,
  LinearSRGBColorSpace, Mesh, MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PointLight, Points,
  Raycaster, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ROOMS, MODES, evKur, petek } from './home-state.js';
import olcek from '../assets/ev3b/olcek.json';
import glb from '../assets/ev3b/ev.glb?url';
const dokular = import.meta.glob('../assets/ev3b/*.webp', { query: '?url', import: 'default', eager: true });

export const VIEWS = {
  hero: { pos: [11.2, 9.4, 33], at: [1.7, 2.3, 0], fov: 31 },
  salon: { pos: [-1.9, 2.35, 7.7], at: [-3.55, 1.28, -0.6], fov: 34 },
  mutfak: { pos: [2.0, 2.35, 7.2], at: [0.72, 1.25, -0.6], fov: 33 },
  banyo: { pos: [4.35, 2.35, 6.2], at: [3.82, 1.2, -0.6], fov: 32 },
  yatak: { pos: [-2.8, 5.35, 7.4], at: [-3.95, 4.18, -0.6], fov: 32 },
  calisma: { pos: [0.4, 5.35, 6.9], at: [-0.42, 4.2, -0.6], fov: 31 },
  cati: { pos: [6.4, 12.2, 12.2], at: [-1.7, 5.7, 0], fov: 33 },
  garaj: { pos: [13.4, 3.6, 10.6], at: [7.2, 1.1, 0.2], fov: 32 },
};
// Cihaz düğmelerinin evdeki yeri
export const NOKTALAR = {
  'salon.isik': [-3.5, 2.0, 0.35], 'salon.petek': [-4.2, 0.62, -2.0], 'salon.perde': [-5.72, 2.15, -1.9], 'salon.pencere': [-4.75, 1.62, -2.1], 'salon.klima': [-2.55, 2.42, -1.9], 'salon.tv': [-1.92, 1.02, -2.0], 'salon.robot': [-2.6, 0.25, 1.75],
  'mutfak.isik': [0.15, 2.0, 0.75], 'mutfak.petek': [-0.88, 1.3, -2.0], 'mutfak.perde': [0.78, 1.62, -1.95], 'mutfak.pencere': [0.05, 1.78, -2.1], 'mutfak.buzdolabi': [2.4, 1.95, -1.4], 'mutfak.firin': [1.42, 0.44, -1.5], 'mutfak.ocak': [1.3, 1.12, -1.8], 'mutfak.bulasik': [-0.2, 0.62, -1.5], 'mutfak.kahve': [-0.42, 1.24, -1.8],
  'banyo.isik': [3.75, 2.6, 0.2], 'banyo.petek': [4.5, 1.8, -2.0], 'banyo.pencere': [3.05, 1.95, -2.1], 'banyo.camasir': [4.8, 0.3, -1.5],
  'yatak.isik': [-4.0, 4.95, 0.5], 'yatak.petek': [-2.6, 3.42, -2.0], 'yatak.perde': [-2.05, 4.9, -1.9], 'yatak.pencere': [-2.95, 4.6, -2.1], 'yatak.klima': [-5.05, 5.3, -1.9],
  'calisma.isik': [-0.4, 4.95, 0.3], 'calisma.petek': [0.78, 3.5, -2.0], 'calisma.perde': [0.62, 4.75, -1.9], 'calisma.pencere': [-0.1, 4.85, -2.1], 'calisma.monitor': [-0.78, 4.02, -1.8],
};
const LOOK = {
  sabah: { sun: '#fff0d8', sunI: 1.5, pos: [9, 11, 12], sky: '#eef5fa', ground: '#b5a48e', hemi: 2.1, cam: '#d6e9f4', exp: 1.02 },
  aksam: { sun: '#ff9d66', sunI: 1.1, pos: [-13, 6, 11], sky: '#e8c3c4', ground: '#8d6d63', hemi: 1.45, cam: '#f6c3a6', exp: 1.0 },
  gece: { sun: '#8fb0ff', sunI: 0.25, pos: [7, 12, 10], sky: '#6f88c4', ground: '#26314f', hemi: 0.95, cam: '#22345f', exp: 1.15 },
};
const KANAL = { salon: ['alt', 0], mutfak: ['alt', 1], banyo: ['alt', 2], yatak: ['ust', 0], calisma: ['ust', 1], tv: ['ust', 2] };
const ISIK_YER = { salon: [-3.5, 1.7, 0.45, 9], mutfak: [0.65, 1.7, 0.4, 9], banyo: [3.75, 2.2, 0.3, 7], yatak: [-4, 4.6, 0.5, 8], calisma: [-0.4, 4.6, 0.3, 7] };
const MODLAR = ['sabah', 'aksam', 'gece'];

const kose = `varying vec2 vI; varying vec3 vN; varying vec3 vV; void main(){ vI=uv; vec4 p=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-p.xyz); gl_Position=projectionMatrix*p; }`;
const piksel = `uniform vec3 renk; uniform float parlak; uniform sampler2D tS,tA,tG,tAlt,tUst; uniform vec3 mod,olcek; uniform vec2 olcekL; uniform vec3 alt,ust; uniform vec3 gok; varying vec2 vI; varying vec3 vN; varying vec3 vV;
vec3 oku(sampler2D t,float s){ vec3 c=texture2D(t,vI).rgb; return c*c*s; }
void main(){ vec3 g=vec3(0.);
 if(mod.x>.001) g+=oku(tS,olcek.x)*mod.x; if(mod.y>.001) g+=oku(tA,olcek.y)*mod.y; if(mod.z>.001) g+=oku(tG,olcek.z)*mod.z;
 vec3 a=oku(tAlt,olcekL.x)*alt, u=oku(tUst,olcekL.y)*ust; vec3 sicak=vec3(1.,.69,.36), tv=vec3(.45,.68,1.);
 g+=sicak*(a.r+a.g+a.b+u.r+u.g)+tv*u.b;
 float f=pow(1.-clamp(dot(normalize(vN),normalize(vV)),0.,1.),4.)*parlak; float ust1=.5+.5*normalize(vN).y;
 gl_FragColor=vec4(renk*g+gok*g*f*.6*ust1,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.;
}`;

const sekilDokusu = (ciz, w = 512, h = 288) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  return { t, ciz: (s) => { ciz(g, w, h, s); t.needsUpdate = true; } };
};
// Televizyon: kırda gün batımı ve geçen tren
const tvCiz = (g, w, h, s) => {
  const gk = g.createLinearGradient(0, 0, 0, h); gk.addColorStop(0, '#25407c'); gk.addColorStop(0.55, '#e58a78'); gk.addColorStop(0.75, '#ffcf77');
  g.fillStyle = gk; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff1c4'; g.beginPath(); g.arc(w * 0.66, h * 0.56, 34, 0, 7); g.fill();
  [['#6d5a8c', 0.6, 26, 6], ['#3f5180', 0.7, 22, 14], ['#1f3a52', 0.82, 16, 30]].forEach(([r, y, a, v], i) => {
    g.fillStyle = r; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, h * y + Math.sin((x + s * v) / (70 - i * 14)) * a * 0.6 + Math.sin((x + s * v) / 31) * a * 0.25);
    g.lineTo(w, h); g.fill();
  });
  const x = ((s * 90) % (w + 340)) - 300;
  g.fillStyle = '#f4f0e4'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(x + i * 70, h * 0.83, 66, 26, 6); g.fill(); }
  g.fillStyle = '#ffb92e'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(x + 8 + i * 70 + j * 14, h * 0.83 + 7, 9, 8);
};
// Monitör: şaHANE'nin kendi enerji ekranı
const monCiz = (g, w, h, s) => {
  g.fillStyle = '#16243f'; g.fillRect(0, 0, w, h); g.fillStyle = '#22355a'; g.fillRect(0, 0, 90, h);
  g.fillStyle = '#ffb92e'; g.beginPath(); g.roundRect(24, 24, 42, 42, 10); g.fill();
  g.fillStyle = '#4a6190'; for (let i = 0; i < 4; i++) { g.beginPath(); g.roundRect(24, 96 + i * 44, 42, 20, 6); g.fill(); }
  g.fillStyle = '#e8eef5'; g.fillRect(120, 30, 150, 16); g.fillStyle = '#7f93b8'; g.fillRect(120, 56, 90, 9);
  for (let i = 0; i < 16; i++) { const b = 40 + 60 * (1 + Math.sin(i * 0.7 + s * 0.8)) * (0.6 + 0.4 * Math.sin(i * 1.9)); g.fillStyle = i % 4 === 1 ? '#ffb92e' : '#5fa3d6'; g.beginPath(); g.roundRect(122 + i * 23, h - 34 - b, 14, b, 4); g.fill(); }
};
// Yumuşak hava akımı: klima ve petek
const havaGolge = `varying vec2 vU; uniform float s,guc; uniform vec3 renk; float n(vec2 p){ return sin(p.x)*sin(p.y); }
void main(){ float y=vU.y; float x=vU.x+sin(y*4.-s*1.3)*.05*y; float q=.45+.35*n(vec2(x*13.,y*3.5-s*2.4+1.))+.3*n(vec2(x*23.+2.,y*5.-s*3.1)); float k=smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x)*smoothstep(0.,.1,y)*pow(1.-y,1.3); gl_FragColor=vec4(renk,max(q,0.)*k*guc); }`;

export async function createHouse(canvas, { view = 'hero', durum = evKur('sabah'), reduced = false, interactive = true, pixelRatio, onNokta, onOda, onKare, kucuk = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !interactive });
  renderer.toneMapping = NeutralToneMapping; renderer.outputColorSpace = SRGBColorSpace;
  renderer.setPixelRatio(pixelRatio ?? Math.min(devicePixelRatio, kucuk ? 1.75 : 2));
  const scene = new Scene(), camera = new PerspectiveCamera(32, 1, 0.3, 90), ev3b = new Group(); scene.add(ev3b);
  const yukleyici = new TextureLoader(), ek = kucuk ? '-k' : '';
  const ortak = { mod: { value: new Vector3(1, 0, 0) }, alt: { value: new Vector3() }, ust: { value: new Vector3() }, gok: { value: new Color() } };
  const bos = new CanvasTexture(document.createElement('canvas'));
  const dokuAl = async (ad) => { const t = await yukleyici.loadAsync(dokular[`../assets/ev3b/${ad}${ek}.webp`]); t.flipY = false; t.colorSpace = LinearSRGBColorSpace; t.anisotropy = 4; return t; };
  const set = {}; // kabuk ve eşya için ortak doku yuvaları
  for (const p of ['kabuk', 'esya']) set[p] = { tS: { value: bos }, tA: { value: bos }, tG: { value: bos }, tAlt: { value: bos }, tUst: { value: bos }, olcek: { value: new Vector3(...MODLAR.map((m) => olcek[`${m}_${p}`] * (m === 'gece' ? 2.5 : 1.08))) }, olcekL: { value: new Vector2(olcek[`alt_${p}`], olcek[`ust_${p}`]) } };
  const yuva = { sabah: 'tS', aksam: 'tA', gece: 'tG', alt: 'tAlt', ust: 'tUst' }, bekleyen = {};
  const dokuYukle = (k) => (bekleyen[k] ??= Promise.all(['kabuk', 'esya'].map(async (p) => { set[p][yuva[k]].value = await dokuAl(`${k}_${p}`); })).then(() => { hazir[k] = true; iste(); }));
  const hazir = {}; let kareNo = 0, gorunur = false, son = 0;

  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [model] = await Promise.all([gltf.loadAsync(glb), dokuYukle(durum.mod), dokuYukle('alt'), dokuYukle('ust')]);
  const N = {}; model.scene.traverse((o) => { if (o.name) N[o.name] = o; }); ev3b.add(model.scene);
  const boya = (o, m) => { o?.traverse((x) => { if (x.isMesh) x.material = m; }); return m; };
  const PARLAK = { metal: 1, karo: 0.7, karo2: 0.7, beyaz: 0.35, araba: 1, camkoyu: 1.2, panel: 1.2, siyah: 0.5, su: 1 };
  const oncek = {};
  for (const p of ['kabuk', 'esya']) N[p].traverse((o) => { if (o.isMesh) { const m = o.material; o.material = oncek[p + m.name] ??= new ShaderMaterial({ vertexShader: kose, fragmentShader: piksel, uniforms: { ...ortak, ...set[p], renk: { value: m.color }, parlak: { value: PARLAK[m.name] ?? 0.08 } } }); } });
  model.scene.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial) { o.material = o.material.clone(); o.material.metalness = 0; } });

  // Hareketli parçaların malzemeleri
  const PM = {}, AM = {};
  const cam = new MeshStandardMaterial({ color: '#d6e9f4', roughness: 0.08, transparent: true, opacity: 0.42, depthWrite: false });
  for (const o of ROOMS) {
    PM[o] = boya(N[`${o}_petek`], new MeshStandardMaterial({ color: '#fbfbf9', roughness: 0.45, emissive: '#ff5a1f', emissiveIntensity: 0 }));
    AM[o] = boya(N[`${o}_ampul`], new MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
    for (const n of 'lr') { boya(N[`${o}_cam_${n}`], cam); if (N[`${o}_perde_${n}`]) N[`${o}_perde_${n}`].position.z += 0.07; N[`${o}_perde_${n}`]?.traverse((x) => { if (x.isMesh) x.material.side = DoubleSide; }); }
  }
  const yuzey = (ad, tex) => { // ekran yüzeyi: modeldeki plakanın önüne düzlem
    const b = N[ad]; b.traverse((x) => x.geometry?.computeBoundingBox()); let bb; b.traverse((x) => { if (x.geometry) bb = x.geometry.boundingBox; });
    const p = new Mesh(new PlaneGeometry(bb.max.x - bb.min.x, bb.max.y - bb.min.y), new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, toneMapped: false })); p.position.set(0, (bb.max.y + bb.min.y) / 2, bb.max.z + 0.004); b.add(p); return p.material;
  };
  const tv = sekilDokusu(tvCiz), mon = sekilDokusu(monCiz); tv.ciz(0); mon.ciz(0);
  const tvM = yuzey('salon_tv', tv.t), monM = yuzey('calisma_monitor', mon.t);
  const duz = (ad, c) => boya(N[ad], new MeshBasicMaterial({ color: c, toneMapped: false }));
  const firinM = duz('mutfak_firin_ic', '#1b2234'), dolapM = duz('mutfak_dolap_ic', '#dfe9ee'), ocakM = duz('mutfak_ocak', '#2a3040'), ekranM = duz('banyo_ekran', '#1b2234'), sarjM = duz('garaj_sarj', '#ffb92e');
  const klimaI = { salon: duz('salon_klima_isik', '#c9d2da'), yatak: duz('yatak_klima_isik', '#c9d2da') };
  const kapakM = boya(N.banyo_kapak, new MeshStandardMaterial({ color: '#9fc3cf', roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }));
  boya(N.banyo_ayna, new MeshStandardMaterial({ color: '#c9e2ea', roughness: 0.05, emissive: '#7fa9b5', emissiveIntensity: 0.18 }));

  { const g = new Mesh(new CircleGeometry(0.2, 32), new MeshBasicMaterial({ color: '#101c36', transparent: true, opacity: 0.28, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.y = 0.012; N.salon_robot.add(g); }

  const hava = [];
  const havaEkle = (ad, w, h, x, y, z, rx, renk) => { const m = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: havaGolge, uniforms: { s: { value: 0 }, guc: { value: 0 }, renk: { value: new Color(renk) } } }); const p = new Mesh(new PlaneGeometry(w, h, 1, 1), m); p.position.set(x, y, z); p.rotation.x = rx; ev3b.add(p); hava.push(m); return m; };
  const KH = { salon: havaEkle('k', 0.95, 1.5, -2.55, 1.66, -1.36, -0.72, '#ffffff'), yatak: havaEkle('k', 0.95, 1.4, -4.75, 4.62, -1.38, -0.72, '#ffffff') };
  const PH = {}; for (const [o, w, h, x, y] of [['salon', 1.4, 0.8, -4.75, 1.1, 0], ['mutfak', 0.42, 0.6, -0.88, 2.2], ['banyo', 0.5, 0.5, 4.5, 2.4], ['yatak', 1.1, 0.8, -2.95, 4.05], ['calisma', 0.6, 0.8, 0.78, 4.1]]) { PH[o] = havaEkle('p', w, h, x, y, -1.86, 0, '#ff9b5e'); PH[o].fragmentShader = havaGolge.replace('float y=vU.y', 'float y=1.-vU.y'); }
  const buhar = havaEkle('b', 0.16, 0.42, -0.42, 1.2, -1.66, 0, '#ffffff'); buhar.fragmentShader = havaGolge.replace('float y=vU.y', 'float y=1.-vU.y');

  const sun = new DirectionalLight('#fff', 1), hemi = new HemisphereLight('#fff', '#999', 1); scene.add(sun, hemi);
  const PL = {}; for (const o of ROOMS) { const [x, y, z, r] = ISIK_YER[o]; PL[o] = new PointLight('#ffbf73', 0, r * 0.55, 1.6); PL[o].position.set(x, y, z); scene.add(PL[o]); }
  const firinL = new PointLight('#ff9a3d', 0, 2.2, 1.6); firinL.position.set(1.27, 0.5, -1.2); scene.add(firinL);

  // Yumuşak taban gölgesi
  const gl = document.createElement('canvas'); gl.width = gl.height = 256; const g2 = gl.getContext('2d'); g2.filter = 'blur(16px)'; g2.fillStyle = 'rgba(16,28,54,.5)'; g2.fillRect(38, 48, 180, 160);
  const golge = new Mesh(new PlaneGeometry(29, 15.5), new MeshBasicMaterial({ map: new CanvasTexture(gl), transparent: true, depthWrite: false })); golge.rotation.x = -Math.PI / 2; golge.position.set(1.6, -0.72, 1.3); scene.add(golge);

  // Yumuşatılmış durum: her değer hedefe doğru akar
  const V = {}, H = {}; let ilk = true, canli = false;
  let sonMod = durum.mod; // ışığı inmemiş mod gösterilmez, inince geçilir
  const hedefle = () => {
    if (hazir[durum.mod]) sonMod = durum.mod;
    MODLAR.forEach((m) => { H['m' + m] = +(sonMod === m); });
    for (const o of ROOMS) {
      const d = durum.odalar[o], c = d.cihaz;
      H[o + 'i'] = d.isik / 100; H[o + 'p'] = d.perde / 100; H[o + 'k'] = +!!c.pencere; H[o + 'h'] = petek(d);
      for (const [k, a] of Object.entries(c)) if (k !== 'pencere') H[`${o}.${k}`] = +a;
    }
    canli = !reduced && ROOMS.some((o) => { const c = durum.odalar[o].cihaz; return c.klima || c.tv || c.robot || c.kahve || c.camasir || c.monitor || H[o + 'h'] > 0.3 || (c.pencere && 'perde' in durum.odalar[o]); });
  };
  const HIZ = { p: 0.045, k: 0.06, h: 0.04 };
  const R = new Color(), kapali = new Color(), acik = new Color(), P = new Vector3(), simdi = { sun: new Color(), sky: new Color(), ground: new Color(), cam: new Color() };
  const kar = (hed, alan) => { hed.setRGB(0, 0, 0); MODLAR.forEach((m) => { R.set(LOOK[m][alan]); hed.r += R.r * V['m' + m]; hed.g += R.g * V['m' + m]; hed.b += R.b * V['m' + m]; }); return hed; };
  const sayi = (alan) => MODLAR.reduce((t, m) => t + LOOK[m][alan] * V['m' + m], 0);
  const renkle = (m, a, b, k) => m.color.copy(kapali.set(a)).lerp(acik.set(b), k);
  const yurut = (dt, s) => {
    let fark = 0; const kare = dt * 60;
    for (const k in H) { const h = ilk || reduced ? 1 : 1 - (1 - (HIZ[k.at(-1)] && !k.includes('.') ? HIZ[k.at(-1)] : 0.085)) ** kare; V[k] = (V[k] ?? H[k]) + (H[k] - (V[k] ?? H[k])) * h; if (Math.abs(H[k] - V[k]) < 0.0015) V[k] = H[k]; fark += Math.abs(H[k] - V[k]); }
    ortak.mod.value.set(V.msabah, V.maksam, V.mgece); P.set(0, 0, 0); MODLAR.forEach((m) => { P.x += LOOK[m].pos[0] * V['m' + m]; P.y += LOOK[m].pos[1] * V['m' + m]; P.z += LOOK[m].pos[2] * V['m' + m]; });
    sun.position.copy(P); kar(sun.color, 'sun'); sun.intensity = sayi('sunI'); kar(hemi.color, 'sky'); kar(hemi.groundColor, 'ground'); hemi.intensity = sayi('hemi'); kar(cam.color, 'cam'); kar(ortak.gok.value, 'sky'); renderer.toneMappingExposure = sayi('exp');
    const gz = 0.5 + 0.5 * V.mgece, titre = V['salon.tv'] ? 0.86 + 0.14 * Math.sin(s * 2.3) * Math.sin(s * 5.1) : 0;
    for (const o of ROOMS) {
      const i = V[o + 'i'], [u, ch] = KANAL[o]; ortak[u].value.setComponent(ch, i * (0.75 + 0.3 * V.mgece)); PL[o].intensity = i * 7; renkle(AM[o], '#cfd3d8', '#ffe7b8', i);
      const ph = V[o + 'h']; PM[o].emissiveIntensity = Math.max(0, ph - 0.3) * 0.75; PH[o].uniforms.guc.value = Math.max(0, ph - 0.25) * 0.5 * gz;
      const k = V[o + 'k'], es = k && !reduced ? Math.sin(s * 1.7 + ch) * 0.05 * k : 0;
      for (const [n, y] of [['l', 1], ['r', -1]]) { const a = y * (k * 1.25 + es * 0.6); N[`${o}_kanat_${n}`].rotation.y = a; N[`${o}_cam_${n}`].rotation.y = a; const p = N[`${o}_perde_${n}`]; if (p) { p.scale.x = 1 - V[o + 'p'] * 0.76 + es * 0.4; p.scale.z = 1 + V[o + 'p'] * 0.6; p.rotation.x = es * 1.6 + k * 0.04; } }
    }
    ortak.ust.value.z = V['salon.tv'] * titre * (0.5 + 0.5 * V.mgece + 0.2 * V.maksam);
    for (const o of ['salon', 'yatak']) { const k = V[`${o}.klima`]; N[`${o}_klima_kanat`].rotation.x = k * (0.75 + (reduced ? 0 : Math.sin(s * 0.9) * 0.22)); KH[o].uniforms.guc.value = k * 0.42; renkle(klimaI[o], '#c9d2da', '#35d07f', k); KH[o].uniforms.renk.value.set(durum.odalar[o].hedef >= durum.odalar[o].derece - 0.2 ? '#ffd0a8' : '#d3efff'); }
    tvM.opacity = V['salon.tv']; monM.opacity = V['calisma.monitor']; if (V['salon.tv'] && !reduced) tv.ciz(s); if (V['calisma.monitor'] && !reduced) mon.ciz(s);
    N.mutfak_buzdolabi_kapi.rotation.y = V['mutfak.buzdolabi'] * 1.38; renkle(dolapM, '#56636c', '#f6fcff', V['mutfak.buzdolabi']);
    renkle(firinM, '#1b2234', '#ff9d3c', V['mutfak.firin']); firinL.intensity = V['mutfak.firin'] * 1.6; renkle(ocakM, '#2a3040', '#ff4b1f', V['mutfak.ocak']);
    N.mutfak_bulasik_kapi.rotation.x = 0; duzBulasik.opacity = V['mutfak.bulasik']; buhar.uniforms.guc.value = V['mutfak.kahve'] * 0.55;
    if (!reduced) N.banyo_tambur.rotation.z -= V['banyo.camasir'] * dt * 5.5; renkle(ekranM, '#1b2234', '#6fe0b0', V['banyo.camasir']);
    const r = V['salon.robot']; if (N.salon_robot && !reduced) { yolR += r * dt * 0.55; const t = yolR; N.salon_robot.position.set(-3.35 + Math.cos(t) * 0.75 + Math.cos(t * 2) * 0.12, N.salon_robot.position.y, 1.78 + Math.sin(t * 2) * 0.16); N.salon_robot.rotation.y = -t; NOKTALAR['salon.robot'] = [N.salon_robot.position.x, 0.42, N.salon_robot.position.z]; }
    renkle(sarjM, '#ffb92e', '#ffe3a6', 0.5 + 0.5 * Math.sin(s * 2)); for (const m of hava) m.uniforms.s.value = s;
    ilk = false; return fark;
  };
  let yolR = Math.PI / 2;
  const duzBulasik = new MeshBasicMaterial({ color: '#6fe0b0', transparent: true, opacity: 0, toneMapped: false }); { const p = new Mesh(new BoxGeometry(0.07, 0.018, 0.004), duzBulasik); p.position.set(0.21, 0.82, -1.52); ev3b.add(p); }

  // Kamera: odalar arasında yumuşak uçuş
  const kam = { pos: new Vector3(), at: new Vector3(), fov: 32 }, bas = { pos: new Vector3(), at: new Vector3(), fov: 32 }; let gor = VIEWS[view], ad = view, ucus = 1, sure = 1.5;
  let yaw = 0, pitch = 0, yawH = 0, pitchH = 0, kayma = 0, kaymaH = 0, fareX = 0, fareY = 0;
  // Parmakla yakınlaştırma: z büyütme, x ve y piksel cinsinden kayma, taban sahnenin kendi büyütmesi
  const yakin = { z: 1, x: 0, y: 0, taban: 1 }, yakinH = { z: 1, x: 0, y: 0, taban: 1 }, EN_YAKIN = 4;
  const yakinKur = (z, x, y) => { const w = canvas.clientWidth, h = canvas.clientHeight, s = (v, u) => Math.max(-u, Math.min(u, v)); yakinH.z = Math.max(1, Math.min(EN_YAKIN, z)); yakinH.x = s(x, ((yakinH.z - 1) * w) / 2); yakinH.y = s(y, ((yakinH.z - 1) * h) / 2); iste(); };
  const goster = (v) => { kam.pos.set(...v.pos); kam.at.set(...v.at); kam.fov = v.fov; }; goster(gor);
  const e3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const yerles = (dt) => {
    if (ucus < 1) { ucus = Math.min(1, ucus + dt / sure); const q = e3(ucus); kam.pos.set(...gor.pos).lerp(bas.pos, 1 - q); kam.at.set(...gor.at).lerp(bas.at, 1 - q); kam.fov = bas.fov + (gor.fov - bas.fov) * q; kam.pos.z += Math.sin(q * Math.PI) * 1.2; }
    const k = reduced ? 1 : 1 - 0.88 ** (dt * 60); yaw += (yawH - yaw) * k; pitch += (pitchH - pitch) * k; kayma += (kaymaH - kayma) * k;
    const off = kam.pos.clone().sub(kam.at), hero = ad === 'hero' || ad === 'cati' || ad === 'garaj'; const en = camera.aspect;
    off.multiplyScalar(hero ? Math.max(1, 1.5 / en) : Math.max(1, 1.18 / en)).applyAxisAngle(new Vector3(0, 1, 0), yaw + fareX * (hero ? 0.03 : 0.05)); off.y += pitch * (hero ? 6 : 1.4) - fareY * (hero ? 0.25 : 0.12);
    camera.position.copy(kam.at).add(off); camera.fov = kam.fov; camera.lookAt(kam.at);
    const w = canvas.clientWidth, h = canvas.clientHeight; const ky = hero || kayma < 1 ? 0 : 42 * Math.min(1, kayma / 200); const ky2 = reduced ? 1 : 1 - 0.7 ** (dt * 60); let yf = 0; for (const a in yakin) { const f = yakinH[a] - yakin[a]; yakin[a] = Math.abs(f) < 0.001 ? yakinH[a] : yakin[a] + f * ky2; yf += Math.abs(f) * (a === 'x' || a === 'y' ? 0.01 : 1); }
    camera.zoom = yakin.z * yakin.taban; const ox = kayma + yakin.x, oy = ky + yakin.y; if (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5) camera.setViewOffset(w, h, ox, oy, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
    return (1 - ucus) + Math.abs(yawH - yaw) + Math.abs(pitchH - pitch) + Math.abs(kaymaH - kayma) * 0.01 + yf;
  };
  gorunur = true;
  const ciz = (z) => {
    kareNo = 0; const dt = Math.min(0.05, son ? (z - son) / 1000 : 0.016); son = z; hedefle();
    const f = yurut(dt, z / 1000) + yerles(dt); renderer.render(scene, camera); onKare?.(ad, izdusum);
    if ((f > 0.002 || canli) && gorunur) iste(); else son = 0;
  };
  function iste() { if (!kareNo && gorunur) kareNo = requestAnimationFrame(ciz); }
  const izdusum = (p) => { const v = new Vector3(...p).project(camera); return [((v.x + 1) / 2) * canvas.clientWidth, ((1 - v.y) / 2) * canvas.clientHeight]; };
  const boyutla = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; if (kareNo) cancelAnimationFrame(kareNo); ciz(performance.now()); };
  new ResizeObserver(boyutla).observe(canvas); new IntersectionObserver(([x]) => { gorunur = x.isIntersecting; son = 0; iste(); }).observe(canvas); boyutla();

  // Dokunma: odaya veya cihaza en yakın nokta
  let b = null; const buyuk = () => yakinH.z > 1.02;
  if (interactive) {
    const isin = new Raycaster();
    const oda = (p) => (p.z < -2.4 || p.z > 2.6 || p.x < -6.2 || p.x > 5.1 ? null : p.y > 2.92 ? (p.y > 5.7 ? null : p.x < -2 ? 'yatak' : p.x < 1.3 ? 'calisma' : null) : p.x < -1.2 ? 'salon' : p.x < 2.6 ? 'mutfak' : 'banyo');
    const vur = (e) => { const k = canvas.getBoundingClientRect(); isin.setFromCamera(new Vector2(((e.clientX - k.left) / k.width) * 2 - 1, 1 - ((e.clientY - k.top) / k.height) * 2), camera); const h = isin.intersectObject(ev3b, true).find((x) => !x.object.material.uniforms?.guc); return h && oda(h.point); };
    canvas.addEventListener('pointerdown', (e) => { b = { x: e.clientX, y: e.clientY, yaw: yawH, pitch: pitchH, git: false }; });
    addEventListener('pointermove', (e) => {
      if (!b) { if (e.pointerType === 'mouse' && !reduced && gorunur) { fareX = e.clientX / innerWidth - 0.5; fareY = e.clientY / innerHeight - 0.5; iste(); } return; }
      const dx = e.clientX - b.x, dy = e.clientY - b.y; if (Math.abs(dx) + Math.abs(dy) > 6) b.git = true; if (!b.git || (e.pointerType === 'touch' && canvas.dataset.kaydir)) return;
      const s = ad === 'hero' ? 0.75 : 0.32; yawH = Math.max(-s, Math.min(s * 0.6, b.yaw - dx * 0.0035)); if (e.pointerType === 'mouse') pitchH = Math.max(-0.8, Math.min(1, b.pitch + dy * 0.004)); iste();
    });
    let bakilan = null; canvas.addEventListener('pointermove', (e) => { if (b || ad !== 'hero' || e.pointerType !== 'mouse') return; const o = vur(e); if (o !== bakilan) { bakilan = o; canvas.style.cursor = o ? 'pointer' : 'grab'; } });
    addEventListener('pointercancel', () => { b = null; });
    addEventListener('pointerup', (e) => { if (b && !b.git && ad === 'hero') { const o = vur(e); if (o) onOda?.(o); } b = null; });
  }
  // İki parmak yakınlaştırır ve kaydırır. Yakınken tek parmak evi kaydırır, uzakken sayfa kayar.
  const bagli = new WeakSet();
  const dokun = (kok, { tekParmak = true } = {}) => {
    if (bagli.has(kok)) return; bagli.add(kok); let iki = null, tek = null;
    const yer = (t) => { const k = canvas.getBoundingClientRect(); return [t.clientX - k.left - k.width / 2, t.clientY - k.top - k.height / 2]; };
    const olc = ([p, q]) => { const [a, c] = yer(p), [d, f] = yer(q); return { u: Math.max(20, Math.hypot(a - d, c - f)), x: (a + d) / 2, y: (c + f) / 2 }; };
    const kilit = () => { const k = tekParmak && buyuk(); kok.style.touchAction = k ? 'none' : ''; if (k) canvas.dataset.kaydir = '1'; else delete canvas.dataset.kaydir; };
    const dur = (e) => e.cancelable && e.preventDefault();
    const basla = (e) => {
      const L = [...e.touches]; tek = iki = null; kilit();
      if (L.length === 2 && L.every((t) => kok.contains(t.target))) { dur(e); b = null; const o = olc(L); iki = { u: o.u, z: yakinH.z, nx: (o.x + kaymaH + yakinH.x) / yakinH.z, ny: (o.y + yakinH.y) / yakinH.z }; }
      else if (L.length === 1 && tekParmak && buyuk()) tek = { x: L[0].clientX, y: L[0].clientY, px: yakinH.x, py: yakinH.y };
    };
    kok.addEventListener('touchstart', basla, { passive: false });
    kok.addEventListener('touchmove', (e) => {
      if (iki && e.touches.length === 2) { dur(e); const o = olc([...e.touches]), z = Math.max(1, Math.min(EN_YAKIN, (iki.z * o.u) / iki.u)); yakinKur(z, iki.nx * z - o.x - kaymaH, iki.ny * z - o.y); kilit(); }
      else if (tek && e.touches.length === 1) { dur(e); const t = e.touches[0]; yakinKur(yakinH.z, tek.px - t.clientX + tek.x, tek.py - t.clientY + tek.y); }
    }, { passive: false });
    for (const n of ['touchend', 'touchcancel']) kok.addEventListener(n, (e) => { if (yakinH.z < 1.06) yakinKur(1, 0, 0); basla(e); });
    kok.addEventListener('gesturestart', (e) => e.preventDefault()); // iOS sayfa yakınlaştırması
    kok.addEventListener('ev-git', kilit);
  };
  const git = (v, { kay, aninda, taban = 1 } = {}) => { yakinKur(1, 0, 0); yakinH.taban = taban; if (aninda) Object.assign(yakin, yakinH); canvas.dispatchEvent(new Event('ev-git', { bubbles: true })); bas.pos.copy(kam.pos); bas.at.copy(kam.at); bas.fov = kam.fov; gor = VIEWS[v]; ad = v; ucus = reduced || aninda ? 1 : 0; if (ucus) goster(gor); yawH = pitchH = 0; if (kay !== undefined) kaymaH = kay; if (aninda) { yaw = pitch = 0; kayma = kaymaH; } canvas.style.cursor = 'grab'; iste(); };
  if (!kucuk || !interactive) setTimeout(() => MODLAR.forEach(dokuYukle), interactive ? 1500 : 0);
  return {
    git, iste, dokun, kaydir: (k) => { kaymaH = k; iste(); },
    async guncelle(d) { durum = d; await dokuYukle(d.mod); iste(); },
    async snap(v, d) { durum = d; await dokuYukle(d.mod); git(v, { aninda: true, kay: 0 }); hedefle(); ilk = true; boyutla(); },
  };
}
