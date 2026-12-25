// Hane'nin kesit halindeki 3B evi. Sahne yalnızca bir şey değiştiğinde çizilir.
import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, CircleGeometry, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, Group, HemisphereLight, IcosahedronGeometry, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  PointLight, Raycaster, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { MODES, ROOMS } from './home-state.js';

const LOOK = {
  sabah: { sun: '#fff1d6', sunI: 3.4, pos: [9, 11, 9], sky: '#eaf4fa', ground: '#9fb09a', hemi: 1.5, window: '#cfe8f6', winI: 0.9, exposure: 1.0 },
  aksam: { sun: '#ffa574', sunI: 2.3, pos: [-12, 5, 9], sky: '#e8c3c4', ground: '#6d6078', hemi: 0.95, window: '#ffb48a', winI: 0.75, exposure: 1.0 },
  gece: { sun: '#8fb0ff', sunI: 0.65, pos: [7, 12, 6], sky: '#5872ad', ground: '#1a2440', hemi: 0.5, window: '#1c2f5c', winI: 0.5, exposure: 1.05 },
};

export const VIEWS = {
  hero: { pos: [7.6, 7.4, 23.5], at: [1.35, 2.3, 0], fov: 32 },
  salon: { pos: [-0.2, 2.5, 9.6], at: [-2.0, 1.25, -0.6], fov: 32 },
  mutfak: { pos: [4.4, 2.6, 9], at: [2.7, 1.2, -0.6], fov: 30 },
  yatak: { pos: [-1.4, 5.0, 8.6], at: [-2.75, 4.1, -0.6], fov: 29 },
  cati: { pos: [7.6, 11.4, 11.5], at: [-0.7, 5.1, 0], fov: 30 },
  garaj: { pos: [12.6, 3.3, 10.6], at: [6, 1.1, 0], fov: 30 },
};

const mat = (color, roughness = 0.85, extra = {}) => new MeshStandardMaterial({ color, roughness, ...extra });

export function createHouse(canvas, { view = 'hero', mode = 'sabah', rooms, reduced = false, interactive = true, pixelRatio, onRoom } = {}) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: !interactive });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(pixelRatio ?? Math.min(devicePixelRatio, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera(31, 1, 0.5, 80);
  const home = new Group();
  scene.add(home);

  const M = {
    wall: mat('#f4f3ef'), slab: mat('#e3e4e2'), dark: mat('#22355a', 0.6), wood: mat('#b98a5e', 0.7), woodLight: mat('#d8b48a', 0.75),
    tile: mat('#cfd9dc', 0.5), petrol: mat('#1c7479', 0.8), petrolLight: mat('#8fbcbc', 0.9), dusk: mat('#d79a8f', 0.9), cream: mat('#f0e7d8', 0.95),
    white: mat('#ffffff', 0.6), grass: mat('#8fae84', 1), grassDark: mat('#5f8a68', 1), stone: mat('#c9ccca', 1), metal: mat('#9aa7b4', 0.35, { metalness: 0.7 }),
    screen: mat('#101a30', 0.25), panel: mat('#1a3566', 0.22, { metalness: 0.45 }), car: mat('#e9edf0', 0.25, { metalness: 0.2 }), glassDark: mat('#25364f', 0.15),
    rail: mat('#bfe0ea', 0.1, { transparent: true, opacity: 0.32 }), rug: mat('#e9c46a', 1), plant: mat('#4b8a5f', 1),
  };

  const add = (geo, material, x, y, z, opt = {}) => {
    const m = new Mesh(geo, material);
    m.position.set(x, y, z);
    if (opt.r) m.rotation.set(...opt.r);
    m.castShadow = opt.cast !== false;
    m.receiveShadow = opt.receive !== false;
    if (opt.room) m.userData.room = opt.room;
    (opt.parent ?? home).add(m);
    return m;
  };
  const box = (w, h, d, material, x, y, z, opt) => add(new BoxGeometry(w, h, d), material, x, y, z, opt);
  const soft = (w, h, d, material, x, y, z, opt = {}) =>
    add(new RoundedBoxGeometry(w, h, d, 3, Math.min(opt.radius ?? 0.08, w / 2.01, h / 2.01, d / 2.01)), material, x, y, z, opt);
  const cyl = (rt, rb, h, material, x, y, z, opt) => add(new CylinderGeometry(rt, rb, h, 28), material, x, y, z, opt);

  // Maket tabanı ve bahçe
  soft(17.4, 0.5, 8.4, M.slab, 1.4, -0.4, 0.5, { radius: 0.22 });
  soft(17.0, 0.12, 8.0, M.grass, 1.4, -0.12, 0.5, { radius: 0.05 });
  soft(4.2, 0.06, 7.2, M.stone, 6.9, -0.05, 0.75, { radius: 0.02 });
  for (let i = 0; i < 5; i++) soft(0.95, 0.06, 0.62, M.stone, -3.6 + i * 1.2, -0.05, 3.3 + (i % 2) * 0.16, { radius: 0.03 });

  // Taşıyıcı kabuk: x -4.5..4.5, üst kat -4.5..1.5
  const D = 4.4;
  box(9.3, 0.14, D + 0.2, M.wall, 0, 0, 0);
  box(9.3, 0.24, D + 0.2, M.wall, 0, 2.84, 0);
  box(6.3, 0.22, D + 0.5, M.wall, -1.5, 5.7, 0.05);
  const back = -D / 2;
  const backWall = (x0, x1, y0, y1, material, win, room) => {
    const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
    if (!win) return box(w, h, 0.14, material, cx, y0 + h / 2, back, { room });
    const [wx, wy, ww, wh] = win;
    const l = wx - ww / 2 - x0, r = x1 - wx - ww / 2, b = wy - wh / 2, t = h - wy - wh / 2;
    if (l > 0) box(l, h, 0.14, material, x0 + l / 2, y0 + h / 2, back, { room });
    if (r > 0) box(r, h, 0.14, material, x1 - r / 2, y0 + h / 2, back, { room });
    if (b > 0) box(ww, b, 0.14, material, wx, y0 + b / 2, back, { room });
    if (t > 0) box(ww, t, 0.14, material, wx, y1 - t / 2, back, { room });
  };
  const windowMat = new MeshBasicMaterial({ color: '#cfe8f6' });
  const curtains = [];
  const windowAt = (x, y, w, h, curtainMat, sleeping) => {
    add(new PlaneGeometry(w, h), windowMat, x, y, back - 0.05, { cast: false, receive: false });
    for (const s of [-1, 1]) box(0.06, h, 0.1, M.dark, x + (s * w) / 2, y, back + 0.04);
    for (const s of [-1, 1]) box(w + 0.06, 0.06, 0.1, M.dark, x, y + (s * h) / 2, back + 0.04);
    box(0.04, h, 0.06, M.dark, x, y, back + 0.03);
    for (const s of [-1, 1]) {
      const c = box(w / 2 + 0.1, h + 0.25, 0.08, curtainMat, x, y, back + 0.16);
      c.userData = { s, x, w, sleeping };
      curtains.push(c);
    }
  };
  backWall(-4.5, 0.8, 0.07, 2.72, M.petrolLight, [-2.35, 1.5, 2.5, 1.5], 'salon');
  backWall(0.8, 4.5, 0.07, 2.72, M.cream, [2.8, 1.72, 1.5, 0.85], 'mutfak');
  backWall(-4.5, -1, 2.96, 5.6, M.dusk, [-2.75, 1.45, 1.7, 1.3], 'yatak');
  backWall(-1, 1.5, 2.96, 5.6, M.cream, [0.3, 1.5, 1.3, 1.1], 'calisma');
  windowAt(-2.35, 1.57, 2.5, 1.5, M.white, false);
  windowAt(2.8, 1.79, 1.5, 0.85, M.white, false);
  windowAt(-2.75, 4.41, 1.7, 1.3, M.cream, true);
  windowAt(0.3, 4.46, 1.3, 1.1, M.white, false);
  box(0.16, 5.75, D + 0.2, M.wall, -4.58, 2.88, 0);
  box(0.16, 2.8, D + 0.2, M.wall, 4.58, 1.4, 0);
  box(0.16, 2.9, D + 0.2, M.wall, 1.58, 4.2, 0);
  box(0.12, 2.65, D - 1.5, M.wall, 0.8, 1.4, -0.75);
  box(0.12, 2.65, D - 0.4, M.wall, -1, 4.28, -0.2);
  box(5.2, 0.04, D, M.wood, -1.85, 0.09, 0, { room: 'salon' });
  box(3.7, 0.04, D, M.tile, 2.68, 0.09, 0, { room: 'mutfak' });
  box(3.45, 0.04, D, M.woodLight, -2.76, 2.98, 0, { room: 'yatak' });
  box(2.45, 0.04, D, M.woodLight, 0.28, 2.98, 0, { room: 'calisma' });

  // Salon
  const R = { room: 'salon' };
  soft(3.1, 0.03, 2.1, M.rug, -2.3, 0.13, 0.5, { ...R, radius: 0.015 });
  soft(2.5, 0.42, 0.95, M.dark, -2.4, 0.36, -0.95, { ...R, radius: 0.12 });
  soft(2.5, 0.7, 0.28, M.dark, -2.4, 0.72, -1.36, { ...R, radius: 0.12 });
  for (const s of [-1, 1]) soft(0.26, 0.6, 0.95, M.dark, -2.4 + s * 1.25, 0.46, -0.95, { ...R, radius: 0.1 });
  soft(0.5, 0.42, 0.16, M.dusk, -3.1, 0.8, -1.08, { r: [-0.25, 0, 0.1], radius: 0.07 });
  soft(0.5, 0.42, 0.16, M.cream, -1.75, 0.8, -1.08, { r: [-0.25, 0, -0.08], radius: 0.07 });
  cyl(0.55, 0.55, 0.06, M.woodLight, -2.3, 0.5, 0.55, R);
  cyl(0.05, 0.22, 0.38, M.dark, -2.3, 0.3, 0.55);
  cyl(0.07, 0.06, 0.12, M.white, -2.12, 0.59, 0.6);
  soft(0.95, 0.4, 0.9, M.petrol, -0.25, 0.36, 0.45, { r: [0, -0.7, 0], radius: 0.14, room: 'salon' });
  soft(0.95, 0.7, 0.24, M.petrol, -0.02, 0.68, 0.18, { r: [0, -0.7, 0], radius: 0.11 });
  soft(0.05, 0.85, 1.5, M.screen, -4.44, 1.5, 0.4, { radius: 0.02 });
  soft(0.42, 0.4, 2.0, M.woodLight, -4.25, 0.32, 0.4, { radius: 0.03 });
  const plant = (x, y, z, k = 1) => {
    cyl(0.17 * k, 0.12 * k, 0.32 * k, M.white, x, y + 0.16 * k, z);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = add(new SphereGeometry(0.17 * k, 12, 8), M.plant, x + Math.cos(a) * 0.15 * k, y + (0.55 + (i % 3) * 0.15) * k, z + Math.sin(a) * 0.15 * k);
      leaf.scale.set(0.55, 1.5, 0.55);
      leaf.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
    }
  };
  plant(-4.05, 0.1, -1.7, 1.25);
  soft(0.26, 0.4, 0.05, M.white, 0.45, 1.5, back + 0.12, { radius: 0.03 }); // termostat
  const dial = add(new TorusGeometry(0.075, 0.016, 10, 28), new MeshBasicMaterial({ color: '#ffb92e' }), 0.45, 1.53, back + 0.16, { cast: false });

  // Mutfak
  const K = { room: 'mutfak' };
  soft(3.3, 0.85, 0.62, M.petrol, 2.72, 0.53, -1.82, { ...K, radius: 0.03 });
  soft(3.36, 0.06, 0.68, M.white, 2.72, 0.98, -1.82, { ...K, radius: 0.02 });
  soft(0.8, 2.1, 0.68, M.metal, 4.06, 1.16, -1.8, { ...K, radius: 0.05 });
  soft(0.03, 1.2, 0.04, M.dark, 3.75, 1.45, -1.44, { radius: 0.01 });
  soft(0.7, 0.03, 0.42, M.screen, 1.6, 1.02, -1.8, { radius: 0.01 });
  cyl(0.13, 0.12, 0.17, M.dusk, 1.45, 1.12, -1.84);
  soft(1.8, 0.8, 0.75, M.white, 2.55, 0.5, 0.35, { ...K, radius: 0.04 });
  soft(2.05, 0.07, 0.95, M.wood, 2.55, 0.94, 0.35, { ...K, radius: 0.03 });
  for (const x of [2.05, 3.05]) {
    cyl(0.2, 0.2, 0.07, M.dark, x, 0.68, 1.2);
    cyl(0.025, 0.025, 0.55, M.metal, x, 0.4, 1.2);
    cyl(0.17, 0.17, 0.03, M.metal, x, 0.12, 1.2);
  }
  cyl(0.2, 0.12, 0.1, M.petrolLight, 2.9, 1.03, 0.3);
  for (const [x, z] of [[2.86, 0.27], [2.95, 0.34], [2.92, 0.24]]) add(new SphereGeometry(0.065, 14, 10), M.rug, x, 1.09, z);

  // Yatak odası
  const Y = { room: 'yatak' };
  soft(1.9, 0.3, 2.2, M.wood, -2.75, 3.18, -0.75, { ...Y, radius: 0.05 });
  soft(1.8, 0.28, 2.1, M.white, -2.75, 3.44, -0.75, { ...Y, radius: 0.1 });
  soft(1.86, 0.2, 1.4, M.petrol, -2.75, 3.56, -0.36, { ...Y, radius: 0.09 });
  soft(2.1, 0.75, 0.12, M.wood, -2.75, 3.55, -1.9, { ...Y, radius: 0.05 });
  for (const s of [-1, 1]) soft(0.72, 0.18, 0.42, M.cream, -2.75 + s * 0.43, 3.65, -1.45, { r: [0.15, 0, 0], radius: 0.08 });
  for (const s of [-1, 1]) soft(0.42, 0.42, 0.42, M.woodLight, -2.75 + s * 1.25, 3.21, -1.75, { radius: 0.03 });
  soft(2.4, 0.03, 0.9, M.cream, -2.75, 3.02, 1.1, { radius: 0.015 });

  // Çalışma odası
  const C = { room: 'calisma' };
  soft(1.7, 0.06, 0.75, M.wood, 0.35, 3.75, -1.65, { ...C, radius: 0.02 });
  for (const s of [-1, 1]) box(0.05, 0.75, 0.65, M.dark, 0.35 + s * 0.78, 3.37, -1.65);
  soft(0.85, 0.5, 0.04, M.screen, 0.3, 4.1, -1.8, { radius: 0.02 });
  box(0.05, 0.2, 0.05, M.metal, 0.3, 3.86, -1.8);
  soft(0.56, 0.1, 0.54, M.dusk, 0.3, 3.45, -0.85, { ...C, radius: 0.05 });
  soft(0.54, 0.6, 0.09, M.dusk, 0.3, 3.82, -0.58, { radius: 0.05 });
  cyl(0.03, 0.03, 0.4, M.metal, 0.3, 3.22, -0.85);
  cyl(0.24, 0.24, 0.04, M.metal, 0.3, 3.03, -0.85);
  plant(1.15, 3.0, 0.9, 0.95);

  // Teras
  box(3.0, 0.05, D, M.woodLight, 3.1, 2.99, 0);
  box(2.95, 0.75, 0.04, M.rail, 3.12, 3.4, 2.18, { cast: false });
  box(0.04, 0.75, D, M.rail, 4.58, 3.4, 0, { cast: false });
  box(2.95, 0.05, 0.07, M.dark, 3.12, 3.8, 2.18);
  box(0.07, 0.05, D, M.dark, 4.58, 3.8, 0);
  soft(0.75, 0.3, 1.5, M.cream, 3.1, 3.2, -0.6, { radius: 0.1 });
  soft(0.75, 0.6, 0.18, M.cream, 3.1, 3.5, -1.35, { r: [-0.4, 0, 0], radius: 0.08 });
  plant(4.1, 3.0, -1.6, 1.15);

  // Çatı panelleri
  for (let i = 0; i < 4; i++) {
    const g = new Group();
    g.position.set(-3.75 + i * 1.48, 6.18, -0.1);
    g.rotation.x = 0.38;
    home.add(g);
    soft(1.36, 0.07, 2.5, M.metal, 0, 0, 0, { parent: g, radius: 0.02 });
    for (let a = 0; a < 3; a++) for (let b = 0; b < 5; b++) box(0.4, 0.02, 0.45, M.panel, -0.43 + a * 0.43, 0.045, -0.96 + b * 0.48, { parent: g, cast: false });
    box(0.05, 0.75, 0.05, M.metal, -3.75 + i * 1.48, 6.1, -1.1);
  }

  // Araç, şarj ünitesi, saçak
  box(4.0, 0.14, 5, M.wall, 6.66, 2.84, 0);
  for (const z of [-2.2, 2.2]) box(0.13, 2.85, 0.13, M.dark, 8.5, 1.38, z);
  const car = new Group();
  car.position.set(6.6, 0, 0.35);
  home.add(car);
  soft(1.75, 0.62, 3.7, M.car, 0, 0.58, 0, { parent: car, radius: 0.26 });
  soft(1.5, 0.62, 2.0, M.glassDark, 0, 1.08, -0.2, { parent: car, radius: 0.28 });
  soft(1.36, 0.08, 1.5, M.car, 0, 1.39, -0.2, { parent: car, radius: 0.04 });
  for (const sx of [-0.8, 0.8]) for (const sz of [-1.15, 1.15]) {
    cyl(0.34, 0.34, 0.22, M.screen, sx, 0.34, sz, { parent: car, r: [0, 0, Math.PI / 2] });
    cyl(0.18, 0.18, 0.24, M.metal, sx, 0.34, sz, { parent: car, r: [0, 0, Math.PI / 2] });
  }
  const headMat = new MeshBasicMaterial({ color: '#fff7df' });
  for (const s of [-1, 1]) soft(0.36, 0.1, 0.06, headMat, s * 0.57, 0.68, 1.84, { parent: car, radius: 0.03, cast: false });
  soft(0.3, 0.6, 0.16, M.white, 4.78, 1.35, 1.2, { radius: 0.05, r: [0, Math.PI / 2, 0] });
  const chargeMat = new MeshBasicMaterial({ color: '#ffb92e' });
  soft(0.02, 0.05, 0.16, chargeMat, 4.88, 1.5, 1.2, { radius: 0.01, cast: false });

  // Ağaçlar
  const tree = (x, z, k) => {
    cyl(0.07 * k, 0.11 * k, 1.3 * k, M.wood, x, 0.6 * k, z);
    for (const [dx, dy, dz, r] of [[0, 1.9, 0, 0.72], [0.4, 1.55, 0.15, 0.5], [-0.42, 1.6, -0.1, 0.52], [0.05, 2.4, -0.05, 0.48]])
      add(new IcosahedronGeometry(r * k, 2), M.grassDark, x + dx * k, dy * k, z + dz * k);
  };
  tree(-6.1, -0.9, 1.35);
  tree(-5.9, 2.7, 0.72);
  tree(9.2, -2.4, 1.15);
  for (const [x, z, r] of [[-5.2, 1.6, 0.3], [-5.5, 1.1, 0.4], [9.2, 2.9, 0.42], [9.3, 3.5, 0.28], [4.75, 3.2, 0.3]]) add(new IcosahedronGeometry(r, 2), M.grassDark, x, r * 0.55, z);

  // Tabanın altındaki yumuşak gölge
  const shade = document.createElement('canvas');
  shade.width = shade.height = 256;
  const g2 = shade.getContext('2d');
  const grad = g2.createRadialGradient(128, 128, 20, 128, 128, 126);
  grad.addColorStop(0, 'rgba(16,28,54,.55)');
  grad.addColorStop(0.62, 'rgba(16,28,54,.28)');
  grad.addColorStop(1, 'rgba(16,28,54,0)');
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 256, 256);
  add(new PlaneGeometry(23, 12.5), new MeshBasicMaterial({ map: new CanvasTexture(shade), transparent: true, depthWrite: false }), 1.4, -0.68, 0.8, { r: [-Math.PI / 2, 0, 0], cast: false, receive: false });

  // Lambalar
  const lamps = {};
  const lampAt = (room, x, y, z, ceiling, power, reach) => {
    const bulb = new MeshBasicMaterial({ color: '#ffffff' });
    cyl(0.012, 0.012, ceiling - y, M.dark, x, (ceiling + y) / 2, z, { cast: false });
    add(new ConeGeometry(0.3, 0.26, 32, 1, true), M.dark, x, y + 0.02, z, { cast: false, room });
    add(new SphereGeometry(0.12, 20, 14), bulb, x, y - 0.1, z, { cast: false, receive: false, room });
    const light = new PointLight('#ffc065', 0, reach, 1.7);
    light.position.set(x, y - 0.35, z + 0.25);
    home.add(light);
    lamps[room] = { bulb, light, power, level: 0, target: 0 };
  };
  lampAt('salon', -2.3, 2.05, 0.5, 2.72, 15, 7);
  lampAt('mutfak', 2.55, 2.05, 0.35, 2.72, 12, 6);
  lampAt('yatak', -2.75, 4.95, 0.3, 5.6, 10, 5.5);
  lampAt('calisma', 0.3, 4.95, 0.1, 5.6, 9, 5);

  const sun = new DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 11, bottom: -9, near: 1, far: 45 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 4;
  const hemi = new HemisphereLight('#fff', '#999', 1);
  scene.add(sun, hemi);

  // Durum
  const now = { sun: new Color(), sky: new Color(), ground: new Color(), window: new Color(), pos: new Vector3(), sunI: 0, hemi: 0, exposure: 1, curtain: 0, sleep: 0, winI: 1 };
  let goal;
  const bulbOff = new Color('#8b93a3'), bulbOn = new Color('#ffe3a6');
  const aim = (m) => { goal = { ...LOOK[m], ...MODES[m] }; };
  const step = (k) => {
    const c = new Color();
    now.sun.lerp(c.set(goal.sun), k); now.sky.lerp(c.set(goal.sky), k);
    now.ground.lerp(c.set(goal.ground), k); now.window.lerp(c.set(goal.window), k);
    now.pos.lerp(new Vector3(...goal.pos), k);
    for (const p of ['sunI', 'hemi', 'exposure', 'winI']) now[p] += (goal[p] - now[p]) * k;
    now.curtain += (goal.curtain / 100 - now.curtain) * k;
    let rest = Math.abs(goal.sunI - now.sunI) + Math.abs(goal.curtain / 100 - now.curtain) + now.pos.distanceTo(new Vector3(...goal.pos)) * 0.1;
    sun.color.copy(now.sun); sun.intensity = now.sunI; sun.position.copy(now.pos);
    hemi.color.copy(now.sky); hemi.groundColor.copy(now.ground); hemi.intensity = now.hemi;
    windowMat.color.copy(now.window); renderer.toneMappingExposure = now.exposure;
    for (const c2 of curtains) {
      const { s, x, w } = c2.userData;
      const open = now.curtain, full = w / 2 + 0.1, width = full * (1 - open * 0.78);
      c2.scale.x = width / full;
      c2.position.x = x + s * (full - width / 2);
    }
    for (const l of Object.values(lamps)) {
      l.level += (l.target - l.level) * Math.min(1, k * 1.6);
      rest += Math.abs(l.target - l.level);
      l.light.intensity = l.level * l.power;
      l.bulb.color.copy(bulbOff).lerp(bulbOn, l.level);
    }
    return rest;
  };

  let yaw = 0, pitch = 0, yawGoal = 0, pitchGoal = 0, cam = VIEWS[view], frame = 0, visible = true, first = true;
  const place = () => {
    const at = new Vector3(...cam.at), off = new Vector3(...cam.pos).sub(at);
    // Dar tuvalde evin tamamı görünsün
    const fit = cam === VIEWS.hero ? Math.max(1, 1.32 / camera.aspect) : 1;
    off.multiplyScalar(fit).applyAxisAngle(new Vector3(0, 1, 0), yaw);
    off.y += pitch * 6;
    camera.position.copy(at).add(off);
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(at);
  };
  const draw = () => {
    frame = 0;
    const k = reduced || first ? 1 : 0.075;
    first = false;
    let rest = step(k);
    yaw += (yawGoal - yaw) * (reduced ? 1 : 0.14); pitch += (pitchGoal - pitch) * (reduced ? 1 : 0.14);
    rest += Math.abs(yawGoal - yaw) + Math.abs(pitchGoal - pitch);
    place();
    renderer.render(scene, camera);
    if (rest > 0.004 && visible) request();
  };
  const request = () => { if (!frame && visible) frame = requestAnimationFrame(draw); };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (frame) cancelAnimationFrame(frame);
    draw();
  };

  const setRooms = (on) => { for (const r of ROOMS) lamps[r].target = on.includes(r) ? 1 : 0; request(); };
  aim(mode);
  setRooms(rooms ?? MODES[mode].rooms);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; request(); }).observe(canvas);
  resize();

  if (interactive) {
    let start = null;
    const ray = new Raycaster();
    canvas.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY, yaw: yawGoal, pitch: pitchGoal, moved: false }; });
    addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) start.moved = true;
      if (!start.moved) return;
      yawGoal = Math.max(-0.75, Math.min(0.45, start.yaw - dx * 0.004));
      if (e.pointerType === 'mouse') pitchGoal = Math.max(-0.7, Math.min(0.9, start.pitch + dy * 0.004));
      request();
    });
    addEventListener('pointercancel', () => { start = null; });
    addEventListener('pointerup', (e) => {
      if (start && !start.moved) {
        const b = canvas.getBoundingClientRect();
        ray.setFromCamera(new Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), camera);
        const hit = ray.intersectObjects(home.children, true).find((h) => h.object.userData.room);
        if (hit) onRoom?.(hit.object.userData.room);
      }
      start = null;
    });
  }

  return {
    setMode(m) { aim(m); request(); },
    setRooms,
    snap(v, m, on) { cam = VIEWS[v]; aim(m); setRooms(on ?? MODES[m].rooms); first = true; step(1); for (const l of Object.values(lamps)) l.level = l.target; resize(); },
  };
}
