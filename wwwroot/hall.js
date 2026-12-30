import * as T from 'three';
import { upholstered, leatherFinish, backShell, stitchedLeather } from './upholstery.js?v=3';
import { buildEntrance } from './entrance.js?v=9';
import { dressRoom } from './auditorium.js?v=10';
import { buildAudience } from './audience.js?v=22';
import { trailerPlayer } from './trailer.js?v=10';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = T.Vector3,
  gold = 0xf5b301,
  up = new V(0, 1, 0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = T.MathUtils.clamp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function noise(x, w, h, amount) {
  const a = x.getImageData(0, 0, w, h);
  for (let i = 0; i < a.data.length; i += 4) {
    const n = amount * (Math.random() - 0.5);
    for (let c = 0; c < 3; c++) a.data[i + c] += n;
  }
  x.putImageData(a, 0, 0);
}
function halo(x, r, g, b) {
  const gradient = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [p, a] of [
    [0, 0.95],
    [0.18, 0.64],
    [0.52, 0.2],
    [1, 0],
  ])
    gradient.addColorStop(p, 'rgba(' + [r, g, b, a] + ')');
  x.fillStyle = gradient;
  x.fillRect(0, 0, 256, 256);
}

// A warm idle projector. The silent short uses parallax, grain and a rising planet.
export function createScreenTexture(movie) {
  const w = 1280,
    h = 520,
    t = texture(w, h, () => {}),
    x = t.image.getContext('2d');
  t.generateMipmaps = false;
  t.minFilter = T.LinearFilter;
  const stars = Array.from({ length: 300 }, () => [Math.random() * w, Math.random() * h, Math.random() * 2]);
  const palettes = [
    ['#ff7949', '#86263c'],
    ['#84ded9', '#204160'],
    ['#ffb46e', '#712841'],
    ['#ff5198', '#3833bb'],
    ['#ffe993', '#178e80'],
  ];
  function paint(sec) {
    x.fillStyle = '#100d17';
    x.fillRect(0, 0, w, h);
    if (sec < 0) {
      const g = x.createRadialGradient(640, 300, 20, 640, 300, 730);
      g.addColorStop(0, '#fff9ed');
      g.addColorStop(0.65, '#f3e7d8');
      g.addColorStop(1, '#cfbfae');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      const wash = x.createLinearGradient(0, 0, 0, h);
      wash.addColorStop(0, '#271315b3');
      wash.addColorStop(0.43, '#5c311a40');
      wash.addColorStop(1, '#d5a37553');
      x.fillStyle = wash;
      x.fillRect(0, 0, w, h);
      for (let i = 0; i < 5; i++) {
        const a = 128 + i * 256;
        const spot = x.createRadialGradient(a, 330, 18, a, 330, 246);
        spot.addColorStop(0, '#ffecd6a0');
        spot.addColorStop(1, '#ffe6c400');
        x.fillStyle = spot;
        x.fillRect(a - 246, 0, 492, h);
      }
      noise(x, w, h, 6);
    } else {
      const [a, b] = palettes[movie.id],
        phase = sec * 0.21;
      const cx = 780 + 250 * Math.cos(phase),
        cy = 630 + 85 * Math.sin(phase);
      const g = x.createRadialGradient(cx, cy, 290, cx, cy, 770);
      g.addColorStop(0, '#fff2c3');
      g.addColorStop(0.08, a);
      g.addColorStop(0.35, b);
      g.addColorStop(1, '#110e1e');
      x.fillStyle = g;
      x.fillRect(0, 0, w, h);
      x.fillStyle = '#fff9';
      for (const [sx, sy, r] of stars) x.fillRect((sx + sec * r * 5) % w, sy, r, r);
      x.fillStyle = '#0e0916';
      x.beginPath();
      x.arc(cx, cy, 292, 0, 7);
      x.fill();
      for (let j = 0; j < 6; j++) {
        x.fillStyle = 'rgba(10,7,22,' + (0.19 + j * 0.12) + ')';
        x.beginPath();
        x.moveTo(0, h);
        for (let i = 0; i <= w; i += 4) {
          let u = i + sec * 10 * (j + 1);
          x.lineTo(
            i,
            370 + j * 31 + 36 * Math.sin(0.008 * u + j) + 12 * Math.sin(0.033 * u) + 5 * Math.cos(0.09 * u),
          );
        }
        x.lineTo(w, h);
        x.fill();
      }
      x.save();
      x.globalCompositeOperation = 'lighter';
      let leak = x.createLinearGradient(0, 0, w, 0);
      leak.addColorStop(0, a + '77');
      leak.addColorStop(0.42, 'transparent');
      x.globalAlpha = 0.42 + 0.38 * Math.sin(phase * 4);
      x.fillStyle = leak;
      x.fillRect(0, 0, w, h);
      x.restore();
      x.globalAlpha = clamp(sec / 2, 0, 1);
      x.fillStyle = '#fff5df';
      x.shadowColor = '#17040a';
      x.shadowBlur = 22;
      x.textAlign = 'center';
      x.font = '22px Inter, Arial';
      x.fillText('L U M I È R E    S U N A R', 640, 177);
      x.font = '500 92px "Playfair Display", Georgia';
      x.fillText(movie.title, 640, 290 + 6 * Math.cos(phase));
      x.shadowBlur = 0;
      x.globalAlpha = 1;
    }
    t.needsUpdate = true;
  }
  paint(-1);
  return { texture: t, paint };
}

// Each strip has a baked two-sided cone, so adding fixtures costs no shadow passes.
function wallTexture() {
  return texture(512, 1024, (x, w, h) => {
    const velvet = x.createLinearGradient(0, 0, 0, h);
    velvet.addColorStop(0, '#100e14');
    velvet.addColorStop(0.4, '#211c24');
    velvet.addColorStop(0.65, '#635054');
    velvet.addColorStop(0.82, '#322830');
    velvet.addColorStop(1, '#100c12');
    x.fillStyle = velvet;
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) {
      x.fillStyle = '#0002';
      x.fillRect(i, 0, 1, h);
    }
    x.globalCompositeOperation = 'lighter';
    for (let j = 0; j < h; j++) {
      let d = j - 449,
        f = Math.abs(d),
        radius = 11 + f * (d > 0 ? 1.62 : 1.18);
      let g = x.createLinearGradient(256 - radius, j, 256 + radius, j);
      for (let [p, a] of [
        [0, 0],
        [0.13, 0.19],
        [0.31, 0.68],
        [0.5, 1],
        [0.69, 0.68],
        [0.87, 0.19],
        [1, 0],
      ])
        g.addColorStop(
          p,
          'rgba(255,208,166,' + a * Math.min(1, 1.65 * Math.exp(-f / (d > 0 ? 156 : 111))) + ')',
        );
      x.fillStyle = g;
      x.fillRect(0, j, w, 1);
    }
    x.globalCompositeOperation = 'source-over';
    // Fine recessed edges between fabric acoustic tiles.
    for (let y = 70; y < h; y += 128) {
      x.fillStyle = '#130e16a8';
      x.fillRect(0, y, w, 2);
      x.fillStyle = '#ffe4bb24';
      x.fillRect(0, y + 2, w, 1);
    }
    const edge = x.createLinearGradient(0, 0, 512, 0);
    for (const [p, c] of [
      [0, '#000a'],
      [0.04, '#0003'],
      [0.14, '#0000'],
      [0.86, '#0000'],
      [0.96, '#0003'],
      [1, '#000a'],
    ])
      edge.addColorStop(p, c);
    x.fillStyle = edge;
    x.fillRect(0, 0, w, h);
    noise(x, w, h, 8);
  });
}

export function buildHall({
  container,
  seats,
  movie,
  show,
  hover,
  choose,
  ready,
  onDoor,
  onEnter,
  onPause,
  onAudio,
  onCurtainOpen,
}) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(55, 1, 0.028, 110);
  scene.background = new T.Color(0x0e0b10);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  });
  const el = renderer.domElement;
  container.replaceChildren(el);
  const orbit = new OrbitControls(camera, el);
  orbit.enableDamping = true;
  orbit.dampingFactor = 0.09;
  orbit.enablePan = false;
  // Keep the overview within the room. Cross to the other side via the camera control.
  orbit.minPolarAngle = 0.22;
  orbit.maxPolarAngle = 1.02;
  function constrainView(front) {
    const span = 0.365;
    orbit.minAzimuthAngle = front ? Math.PI - span : -span;
    orbit.maxAzimuthAngle = front ? -Math.PI + span : span;
  }
  constrainView(false);
  orbit.minDistance = 10;
  orbit.maxDistance = 30;
  orbit.rotateSpeed = 0.5;
  orbit.zoomSpeed = 0.6;
  const plane = new T.PlaneGeometry(),
    cube = new T.BoxGeometry();
  const basic = (color, opts = {}) => new T.MeshBasicMaterial({ color, ...opts });
  const standard = (color, opts = {}) => new T.MeshStandardMaterial({ color, roughness: 0.56, ...opts });
  function mesh(geo, mat, x, y, z, w = 1, h = 1, d = 1) {
    const m = new T.Mesh(geo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    scene.add(m);
    return m;
  }
  // Render repeated hall parts and all seats in batches.
  const batches = [];
  function batch(geo, material, count) {
    const inst = new T.InstancedMesh(geo, material, count);
    inst.count = 0;
    scene.add(inst);
    batches.push(inst);
    const obj = new T.Object3D();
    function add(x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, color = null) {
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      obj.rotation.set(rx, ry, 0);
      obj.updateMatrix();
      if (color !== null) inst.setColorAt(inst.count, new T.Color(color));
      inst.setMatrixAt(inst.count++, obj.matrix);
    }
    return Object.assign(add, { inst });
  }
  const ambient = new T.HemisphereLight(0xffdfd0, 0x6e4a57, 1.05);
  const rim = new T.DirectionalLight(0xffead7, 2.1);
  rim.position.set(-2, 5, -7);
  const fill = new T.DirectionalLight(0xffd5c0, 0.74);
  fill.position.set(4, 6, 4);
  scene.add(ambient, rim, fill);
  // One baked directional shadow atlas for the static seats and steps.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  rim.position.set(-5, 17, -10);
  rim.castShadow = true;
  rim.shadow.mapSize.set(2048, 2048);
  Object.assign(rim.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.3, far: 45 });
  rim.shadow.camera.updateProjectionMatrix();
  rim.shadow.bias = -0.00035;
  rim.shadow.normalBias = 0.019;
  const glowTex = texture(256, 256, (x) => halo(x, 255, 179, 103));
  const glowMat = basic(0xffffff, {
    map: glowTex,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.52,
  });
  const rise = 0.4,
    rowZ = (i) => -5.65 + i * 1.66;
  const walls = basic(0xffffff, { map: wallTexture() }),
    trim = standard(0x986642, { metalness: 0.33 });
  const ribs = batch(cube, trim, 30),
    bulbs = batch(cube, basic(0xffe3af), 50),
    lights = batch(plane, glowMat, 80);
  const cases = batch(cube, standard(0x382823, { metalness: 0.64 }), 26);
  for (const side of [-1, 1]) {
    const offset = side < 0 ? -2.32 : 0;
    for (let k = 0; k < 7; k++) {
      const z = -11 + k * 3.62,
        y = 4.99 + 0.193 * z,
        a = (-side * Math.PI) / 2;
      mesh(plane, walls, offset + side * 9.4, y - 0.77, z, 3.62, 12).rotation.y = a;
      ribs(offset + side * 9.36, y, z - 1.8, 0.11, 14, 0.076);
      cases(offset + side * 9.23, y, z, 0.3, 0.54, 0.34);
      for (let s of [-1, 1]) {
        bulbs(offset + side * 9.225, y + s * 0.28, z, 0.29, 0.042, 0.26);
        lights(offset + side * 9.05, y + s * 0.3, z, 1.25, 1.15, 1, 0, a);
      }
    }
  }
  // Continuous sloped handrails and their brackets follow both aisles.
  const railMetal = standard(0xbf8957, { metalness: 0.24, roughness: 0.35 });
  const brackets = batch(cube, trim, 18);
  for (const side of [-1, 1]) {
    const bar = mesh(
      new T.CylinderGeometry(0.036, 0.036, 15.64, 16),
      railMetal,
      side * 9.125,
      0.94 + rise * 4.09,
      1.13,
    );
    bar.rotation.x = Math.PI / 2 - Math.atan(rise / 1.66);
    for (let i = 0; i < 9; i++) brackets(side * 9.25, 0.939 + rise * i, -5.65 + 1.66 * i, 0.29, 0.049, 0.065);
  }
  const black = basic(0x100e12);
  // The screen end is uninterrupted. Access is under the right landing when facing the seats.
  mesh(plane, black, -1.16, 5, -12.76, 21.3, 16);
  const entrance = buildEntrance({
    scene,
    plane,
    cube,
    basic,
    standard,
    glowTex,
    movie,
    show,
    texture,
    noise,
  });
  let aisle = false;
  let lobby = false,
    walk = 0;
  entrance.foyer.visible = false;
  const backWall = texture(1536, 600, (x, w, h) => {
    x.fillStyle = '#181218';
    x.fillRect(0, 0, w, h);
    for (let j = 0; j < 6; j++) {
      let g = x.createRadialGradient(j * 256 + 128, 367, 0, j * 256 + 128, 367, 223);
      g.addColorStop(0, '#c9915d69');
      g.addColorStop(1, '#48293200');
      x.fillStyle = g;
      x.fillRect(j * 256 - 100, 0, 456, h);
    }
    for (let i = 0; i < w; i += 5) {
      x.fillStyle = '#08070b58';
      x.fillRect(i, 0, 2, h);
    }
    // Recesses cut into the acoustic lining behind the top row.
    for (const column of [118, 328, 538, 830, 1040, 1250, 1460]) {
      const shade = x.createLinearGradient(column - 30, 0, column + 30, 0);
      shade.addColorStop(0, '#180b1000');
      shade.addColorStop(0.5, '#09070cc9');
      shade.addColorStop(1, '#180b1000');
      x.fillStyle = shade;
      x.fillRect(column - 30, 0, 60, h);
      x.fillStyle = '#75503a';
      x.fillRect(column, 0, 2, h);
      x.fillStyle = '#f7c18c';
      x.shadowColor = '#ff9e49';
      x.shadowBlur = 15;
      x.fillRect(column, 109, 2, 154);
      x.shadowBlur = 0;
    }
    noise(x, w, h, 7);
  });
  mesh(plane, basic(0xffffff, { map: backWall }), -1.16, 4.7, 10.3, 21.23, 9.5).rotation.y = Math.PI;
  mesh(plane, basic(0xae7652), -1.16, rise * 8 + 0.8, 10.285, 21.15, 0.033).rotation.y = Math.PI;
  const projection = createScreenTexture(movie);
  const roomLights = dressRoom({
    scene,
    mesh,
    batch,
    basic,
    standard,
    texture,
    noise,
    plane,
    cube,
    glowTex,
    movie,
  });
  const screenMat = basic(0xffffff, { map: projection.texture });
  const trailer = trailerPlayer(movie, screenMat, projection, reduced, onPause, onAudio);
  function syncVisibility() {
    trailer.suspend(document.hidden || !!document.querySelector('dialog[open]'));
  }
  document.addEventListener('visibilitychange', syncVisibility);
  const rearGlow = basic(0xffe4c3, {
    map: glowTex,
    transparent: true,
    opacity: 0.22,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  mesh(plane, rearGlow, 0, 4.62, -12.7, 27, 13);
  mesh(plane, basic(0x070608), 0, 4.63, -12.6, 14.7, 6.25);
  mesh(plane, screenMat, 0, 4.63, -12.5, 14, 5.69);
  const carpet = texture(256, 256, (x, w, h) => {
    x.fillStyle = '#4d4140';
    x.fillRect(0, 0, w, h);
    for (let j = 0; j < 256; j += 8) {
      x.fillStyle = '#1d101227';
      x.fillRect(0, j, w, 2);
      for (let i = 0; i < 256; i += 8) {
        x.fillRect(i + (j % 16 ? 2 : 0), j, 3, 5);
      }
    }
    noise(x, w, h, 46);
  });
  carpet.wrapS = carpet.wrapT = T.RepeatWrapping;
  carpet.repeat.set(10, 1);
  const deck = batch(cube, standard(0xffffff, { map: carpet, roughness: 1 }), 50);
  deck.inst.receiveShadow = true;
  const strips = batch(cube, basic(0xffdfb6), 40);
  const stepLight = batch(plane, glowMat, 40);
  const front = texture(768, 768, (x, w, h) => {
    const g = x.createRadialGradient(384, 36, 5, 384, 36, 241);
    g.addColorStop(0, '#393032');
    g.addColorStop(0.5, '#231d20');
    g.addColorStop(1, '#100d11');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    noise(x, w, h, 15);
  });
  const floor = standard(0xffffff, { map: front, roughness: 1 });
  mesh(cube, floor, -1.16, -0.23, 0, 21.2, 0.32, 26);

  // Stage, brass edge and rear projection port.
  mesh(cube, standard(0x121013, { roughness: 1 }), 0, 0.075, -11.76, 14.64, 0.3, 1.51);
  mesh(cube, basic(0x896249), 0, 0.16, -10.997, 14.54, 0.024, 0.018);
  mesh(plane, basic(0x342827), 0, 6.38, 10.26, 2.3, 0.88).rotation.y = Math.PI;
  mesh(plane, basic(0x060608), 0, 6.38, 10.24, 2.16, 0.74).rotation.y = Math.PI;
  mesh(plane, basic(0xffedd4), 0, 6.38, 10.21, 0.21, 0.15).rotation.y = Math.PI;
  mesh(plane, glowMat, 0, 6.38, 10.19, 1.88, 1.8).rotation.y = Math.PI;
  // A real landing fills the gap between the last row and projection wall.
  deck(0, rise * 8 - 1.5, 9.38, 18.8, 3, 1.84);
  // Recessed entry, lit skirting and a stepped divider beside the ascending stair.
  const graphite = standard(0x262329, { roughness: 0.85 });
  const coping = standard(0x121015, { roughness: 0.69 });
  const aisleGlow = basic(0xffdb8f),
    nose = basic(0xffeed5);
  const face = texture(512, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1b181d');
    g.addColorStop(0.6, '#40373a');
    g.addColorStop(1, '#251f20');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 15);
    c.fillStyle = '#120f12';
    c.fillRect(0, 0, w, 4);
    c.fillRect(0, 0, 4, h);
  });
  face.wrapS = face.wrapT = T.RepeatWrapping;
  face.repeat.set(4, 3);
  const sidePanels = basic(0xffffff, { map: face });
  // Walkable floor from the double doors to the clear space ahead of row A.
  mesh(
    cube,
    standard(0x5c4c43, { map: carpet, roughness: 1, color: 0xffe8ce }),
    -10.56,
    -0.112,
    -4.55,
    2.25,
    0.09,
    6.62,
  );
  mesh(cube, graphite, -10.56, 2.944, 3.25, 2.32, 0.512, 14.1);
  mesh(cube, graphite, -10.56, 1.32, 4.57, 2.32, 2.79, 11.43);
  mesh(cube, graphite, -10.56, 3.55, -3.69, 2.32, 0.81, 0.22);
  mesh(cube, coping, -10.56, 3.985, -3.69, 2.35, 0.07, 0.26);
  mesh(cube, coping, -10.56, 3.165, -3.815, 2.31, 0.026, 0.024);
  mesh(cube, coping, -10.56, 2.715, -3.815, 2.31, 0.042, 0.024);
  const divider = batch(cube, graphite, 12),
    caps = batch(cube, coping, 14);
  for (let i = 0; i < 9; i++) {
    const h = 1.05 + i * rise;
    divider(-9.46, h / 2 - 0.05, rowZ(i), 0.18, h + 0.1, 1.66);
    caps(-9.46, h + 0.02, rowZ(i), 0.216, 0.045, 1.67);
  }
  divider(-9.46, 2, 9.38, 0.18, 4.16, 1.84);
  // The divider rises to the underside of the landing, enclosing a short tunnel.
  mesh(cube, graphite, -9.47, 1.32, -2.53, 0.16, 2.76, 2.56);
  mesh(plane, sidePanels, -9.554, 1.32, -2.53, 2.58, 2.77).rotation.y = -Math.PI / 2;
  mesh(plane, sidePanels, -11.687, 1.32, -2.53, 2.58, 2.77).rotation.y = Math.PI / 2;
  for (const x of [-9.587, -11.59]) {
    mesh(cube, aisleGlow, x, -0.045, -3.86, 0.036, 0.026, 5.22);
    mesh(plane, glowMat, x, -0.054, -3.86, 0.54, 8.2).rotation.x = -Math.PI / 2;
  }
  mesh(cube, aisleGlow, -11.59, -0.047, -7.665, 0.036, 0.028, 2.43);
  for (const z of [-2.04, -3.33]) {
    mesh(new T.CylinderGeometry(0.088, 0.088, 0.024, 18), nose, -10.56, 2.68, z);
    mesh(plane, glowMat, -10.56, -0.055, z, 2.2, 2.4).rotation.x = -Math.PI / 2;
  }
  const risers = batch(cube, graphite, 36),
    edges = batch(cube, nose, 36);
  mesh(plane, black, -1.16, 13.45, 10.32, 21.2, 8.2).rotation.y = Math.PI;
  const marks = [];
  const stepMeta = [];
  for (let i = 0; i < 9; i++) {
    const z = rowZ(i),
      y = i * rise;
    deck(0, y - 1.5, z, 14.56, 3, 1.66);
    const label = texture(128, 128, (x) => {
      x.fillStyle = '#ffdd9c';
      x.font = '500 78px Arial';
      x.textAlign = 'center';
      x.fillText('ABCDEFGHI'[i], 64, 90);
    });
    const marking = basic(0xffffff, { map: label, transparent: true, depthWrite: false });
    for (let side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const h = y + ((j - 1) * rise) / 2,
          k = z - 0.415 + j * 0.83;
        deck(8.34 * side, h - 1.5, k, 2.12, 3, 0.83);
        risers(side * 8.33, h - 0.1, k - 0.417, 2.04, 0.2, 0.015);
        edges(side * 8.33, h - 0.016, k - 0.427, 1.97, 0.028, 0.022);
        strips(8.35 * side, h + 0.009, k - 0.404, 1.95, 0.017, 0.026, 0, 0, 0xffffff);
        stepLight(8.38 * side, h + 0.02, k - 0.31, 2.6, 0.31, 1, -Math.PI / 2, 0, 0xffffff);
        stepMeta.push({ idx: stepMeta.length, step: i * 2 + j, side });
      }
      const mark = mesh(plane, marking, 7.69 * side, y + 0.038, z + 0.38, 0.43, 0.59);
      mark.rotation.x = -Math.PI / 2;
      // A second label on each aisle console is readable at walking height.
      mesh(plane, marking, 7.14 * side, y + 0.41, z - 0.614, 0.176, 0.176).rotation.y = Math.PI;
      marks.push(mark);
    }
  }
  const coords = seats.map((s) => new V((s.col - 5.5) * 1.19, s.row * rise, rowZ(s.row)));
  const n = seats.length;
  let reflection;
  let pickMesh,
    seatMesh,
    cushionInst,
    leathers = [],
    glows;
  function buildSeats() {
    const leatherTex = texture(128, 128, (x, w, h) => {
      x.fillStyle = '#888';
      x.fillRect(0, 0, w, h);
      noise(x, w, h, 146);
    });
    leatherTex.colorSpace = T.NoColorSpace;
    leatherTex.wrapS = leatherTex.wrapT = T.RepeatWrapping;
    leatherTex.repeat.set(3, 3);
    const leather = standard(0xffffff, {
      roughness: 0.505,
      vertexColors: true,
      bumpMap: leatherTex,
      bumpScale: 0.0032,
    });
    reflection = leatherFinish(leather);
    const rearTex = stitchedLeather(texture, noise);
    rearTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const shellLeather = standard(0xffffff, {
      map: rearTex,
      roughness: 0.585,
      vertexColors: true,
      bumpMap: rearTex,
      bumpScale: 0.00195,
    });
    leatherFinish(shellLeather, reflection);
    const pillow = (w, h, d, r, kind) => {
      const part =
        kind === 'back'
          ? batch(backShell(), shellLeather, n)
          : batch(upholstered(w, h, d, r, kind), leather, n);
      part.inst.castShadow = part.inst.receiveShadow = true;
      leathers.push({ part: part.inst, k: 1, shade: 1 });
      return part;
    };
    const pad = (w, h, d, r, k = 1, shade = 1) => {
      const geo = new RoundedBoxGeometry(w, h, d, 2, r);
      // Fake ambient occlusion and shallow creases in the upholstered pads.
      const pos = geo.attributes.position,
        colors = [];
      for (let i = 0; i < pos.count; i++) {
        const u = (2 * pos.getX(i)) / w,
          v = (2 * pos.getY(i)) / h,
          z = (2 * pos.getZ(i)) / d;
        const edge = (1 - 0.24 * Math.pow(Math.abs(u), 5)) * (1 - 0.12 * Math.pow(Math.abs(v), 6));
        const light = edge * (0.69 + 0.31 * v) * (h > 0.5 ? 0.75 : 1);
        colors.push(light, light, light);
        if (w > 0.7 && d < 0.4) pos.setZ(i, pos.getZ(i) + 0.022 * z * (1 - u * u) * (1 - v * v));
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
      const part = batch(geo, leather, n * k);
      leathers.push({ part: part.inst, k, shade });
      return part;
    };
    const base = batch(new RoundedBoxGeometry(1.04, 0.26, 1, 1, 0.07), standard(0x150f14), n);
    const cushion = pillow(0.943, 0.204, 0.91, 0.081, 'seat'),
      back = pillow(0.948, 1.028, 0.244, 0.087, 'back'),
      head = pillow(0.879, 0.287, 0.195, 0.083, 'head');
    cushionInst = cushion.inst;

    const consoleBox = batch(new RoundedBoxGeometry(0.235, 0.61, 1.07, 2, 0.066), standard(0x201819), n + 10);
    consoleBox.inst.castShadow = consoleBox.inst.receiveShadow = true;
    const arm = pad(0.218, 0.119, 0.593, 0.052, 1, 0.5);
    const outerArm = batch(new RoundedBoxGeometry(0.218, 0.119, 0.593, 2, 0.052), standard(0x47151a), 9);
    const rim = batch(
      new T.CylinderGeometry(0.082, 0.081, 0.024, 20),
      standard(0xd0b492, { metalness: 0.35, roughness: 0.33 }),
      n * 3,
    );
    const hole = batch(new T.CylinderGeometry(0.068, 0.068, 0.025, 20), basic(0x070609), n * 3);
    const piping = batch(cube, standard(0xd7a760), 12);
    const shade = batch(
      plane,
      basic(0x000000, { map: glowTex, transparent: true, depthWrite: false, opacity: 0.94 }),
      n,
    );
    const proxy = batch(cube, basic(0, { visible: false }), n);
    pickMesh = proxy.inst;
    const seatProxy = batch(cube, proxy.inst.material, n);
    seatMesh = seatProxy.inst;
    glows = batch(
      plane,
      basic(0xffb000, {
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: 0.42,
      }),
      n,
    );
    coords.forEach(({ x, y, z }, i) => {
      base(x, y + 0.19, z);
      cushion(x, y + 0.425, z - 0.17, 1, 1, 1, -0.055);
      back(x, y + 0.878, z + 0.291, 1, 1, 1, 0.174);
      head(x, y + 1.211, z + 0.197, 1, 1, 1, 0.156);

      if (i % 12 === 11) outerArm(x + 0.595, y + 0.653, z + 0.13);
      if (seats[i].row == 8) piping(x, y + 1.084, z + 0.481, 0.49, 0.009, 0.015);
      for (let a of i % 12 === 11 ? [-1, 1] : [-1]) {
        const ax = x + a * 0.595;
        consoleBox(ax, y + 0.327, z - 0.075);
        for (let k = 0; k < 2; k++) {
          rim(ax, y + 0.64, z - 0.48 + k * 0.19);
          hole(ax, y + 0.641, z - 0.48 + k * 0.19);
        }
      }
      arm(x - 0.595, y + 0.653, z + 0.13);
      shade(x, y + 0.014, z, 2.15, 1.64, 1, -Math.PI / 2);
      // Two low-poly hit volumes keep the row behind from stealing clicks on the backrest.
      proxy(x, y + 0.925, z + 0.33, 1.05, 0.905, 0.292, 0.14);
      seatProxy(x, y + 0.294, z - 0.098, 1.12, 0.58, 1.074);
      glows(x, y + 1.32, z + 0.41, 1.94, 1.75, 1, -0.6, 0, 0x000000);
    });
  }
  buildSeats();
  // Cut away only the auditorium behind the foyer, preserving a continuous passage through the doors.
  renderer.localClippingEnabled = true;
  const cutoff = new T.Plane(new V(0, 0, -1), 60);
  for (const obj of scene.children)
    if (obj.isMesh && obj.material && !obj.material.isShaderMaterial) obj.material.clippingPlanes = [cutoff];
  const audience = buildAudience({ scene, seats, coords, movie, cutoff });
  ready(73);
  const color = new T.Color();
  const seatCurrent = Array.from({ length: n }, () => new T.Color(0x811c20));
  const seatTarget = Array.from({ length: n }, () => new T.Color(0x811c20));
  const seatHot = new Uint8Array(n);
  const seatFlip = new Float32Array(n);
  const seatFlipTarget = new Float32Array(n);
  const celebrateAt = new Float64Array(n);
  const cushionObj = new T.Object3D();
  const tmpColor = new T.Color();
  let seatInit = false;

  function applySeatColor(i, c) {
    for (const { part, k, shade } of leathers) {
      tmpColor.copy(c).multiplyScalar(shade);
      for (let j = 0; j < k; j++) part.setColorAt(i * k + j, tmpColor);
    }
  }

  function recolor(taken, chosen, focus) {
    audience.setTaken(taken, reduced.matches);
    seats.forEach((s, i) => {
      const hot = chosen.includes(s.id) || s.id === focus;
      seatHot[i] = hot ? 1 : 0;
      seatFlipTarget[i] = hot ? 1 : 0;
      color.set(
        hot
          ? gold
          : taken.has(s.id)
            ? 0x260f15
            : [0x761c20, 0x912224, 0x811c20][s.row === 8 ? 2 : s.row >= 3 ? 1 : 0],
      );
      if (hot) color.multiplyScalar(2.75);
      seatTarget[i].copy(color);
      if (!seatInit || reduced.matches) {
        seatCurrent[i].copy(color);
        applySeatColor(i, seatCurrent[i]);
        glows.inst.setColorAt(i, tmpColor.setHex(hot ? 0xffffff : 0));
      }
    });
    if (!seatInit || reduced.matches) {
      [...leathers.map((a) => a.part), glows.inst].forEach((m) => (m.instanceColor.needsUpdate = true));
      seatInit = true;
    }
  }

  function celebrate(indices) {
    const now = performance.now();
    indices.forEach((idx, order) => {
      if (idx >= 0 && idx < n) celebrateAt[idx] = now + order * 85;
    });
  }

  function animateSeats(now, dtSec) {
    if (!seatInit) return;
    let colorDirty = false;
    let glowDirty = false;
    let cushionDirty = false;
    const rate = reduced.matches ? 1 : 1 - Math.exp(-11 * dtSec);

    for (let i = 0; i < n; i++) {
      let flash = 0;
      if (celebrateAt[i] > 0) {
        const age = (now - celebrateAt[i]) / 780;
        if (age >= 0 && age <= 1) flash = Math.sin(Math.PI * age);
        else if (age > 1) celebrateAt[i] = 0;
      }

      const target = seatTarget[i];
      const curr = seatCurrent[i];
      const diff =
        Math.abs(curr.r - target.r) + Math.abs(curr.g - target.g) + Math.abs(curr.b - target.b);
      if (diff > 0.002 || flash > 0.001) {
        curr.lerp(target, rate);
        tmpColor.copy(curr);
        if (flash > 0.001) {
          tmpColor.lerp(new T.Color(0xffe7a0).multiplyScalar(3.3), flash * 0.65);
        }
        applySeatColor(i, tmpColor);
        colorDirty = true;
      }

      // Gently tilt/animate seat cushion on hover, selection, or celebration bounce.
      const desiredFlip = reduced.matches ? 0 : Math.min(1.25, seatFlipTarget[i] + flash * 0.55);
      if (Math.abs(seatFlip[i] - desiredFlip) > 0.003) {
        seatFlip[i] += (desiredFlip - seatFlip[i]) * rate;
        const { x, y, z } = coords[i];
        const f = seatFlip[i];
        cushionObj.position.set(x, y + 0.425 + f * 0.026, z - 0.17 - f * 0.028);
        cushionObj.rotation.set(-0.055 - f * 0.14, 0, 0);
        cushionObj.scale.set(1, 1, 1);
        cushionObj.updateMatrix();
        cushionInst.setMatrixAt(i, cushionObj.matrix);
        cushionDirty = true;
      }

      // Breathing golden halo on hovered/selected seats & flash burst on celebration.
      if (seatHot[i] || flash > 0.001) {
        const pulse = reduced.matches ? 1 : 0.78 + 0.22 * Math.sin(now * 0.0052 + i * 0.6);
        const strength = Math.min(1.6, (seatHot[i] ? pulse : 0) + flash * 1.45);
        glows.inst.setColorAt(i, tmpColor.setRGB(strength, strength * 0.86, strength * 0.45));
        glowDirty = true;
      } else if (diff > 0.002) {
        glows.inst.setColorAt(i, tmpColor.setHex(0));
        glowDirty = true;
      }
    }

    if (colorDirty) leathers.forEach(({ part }) => (part.instanceColor.needsUpdate = true));
    if (glowDirty) glows.inst.instanceColor.needsUpdate = true;
    if (cushionDirty) cushionInst.instanceMatrix.needsUpdate = true;
  }

  let stairWaveDirty = false;
  function animateStairs(now, walkProgress, climbProgress = -1) {
    if (reduced.matches) return;
    const walkingStairs = walk > 0 && walkProgress > 0.32;
    const climbing = climbProgress >= 0;
    if (!walkingStairs && !climbing && !aisle) {
      if (stairWaveDirty) {
        for (const s of stepMeta) {
          tmpColor.setHex(0xffffff);
          strips.inst.setColorAt(s.idx, tmpColor);
          stepLight.inst.setColorAt(s.idx, tmpColor);
        }
        strips.inst.instanceColor.needsUpdate = true;
        stepLight.inst.instanceColor.needsUpdate = true;
        stairWaveDirty = false;
      }
      return;
    }
    stairWaveDirty = true;
    // Sweep an illuminating LED wave sequentially from step 0 to step 17 during walk-in or stair climb.
    const head = climbing
      ? climbProgress * 18.5
      : walkingStairs
        ? ((walkProgress - 0.32) / 0.56) * 19
        : ((now * 0.0045) % 22) - 2;
    const progressive = climbing || walkingStairs;
    for (const s of stepMeta) {
      const dist = Math.abs(s.step - head);
      const boost = Math.exp(-dist * dist * 0.19);
      const base = progressive ? (s.step <= head ? 0.96 : 0.4) : 0.86;
      const intensity = base + boost * (progressive ? 1.05 : 0.42);
      tmpColor.setRGB(
        Math.min(1.85, intensity),
        Math.min(1.55, intensity * 0.89),
        Math.min(1.25, intensity * 0.66),
      );
      strips.inst.setColorAt(s.idx, tmpColor);
      stepLight.inst.setColorAt(s.idx, tmpColor);
    }
    strips.inst.instanceColor.needsUpdate = true;
    stepLight.inst.instanceColor.needsUpdate = true;
  }
  let house = 1,
    targetLight = 1,
    dimmerTime = 0,
    curtainStart = -1,
    curtainDuration = 2400;
  function resetCurtains() {
    curtainStart = -1;
  }
  function startTrailer(now = performance.now()) {
    if (playing) return;
    playing = now;
    trailer.begin(playing);
  }
  function openCurtains(now = performance.now(), duration = 2400) {
    if (curtainStart >= 0) return;
    curtainStart = now;
    curtainDuration = reduced.matches ? 1 : duration;
    startTrailer(now);
    onCurtainOpen?.();
  }
  const projectorTint = new T.Color([0x6ee7b7, 0xff6b72, 0x93d5ff, 0x5be3d4, 0xffa85c][movie.id]);
  const lampColor = rim.color.clone();
  function lighting(on) {
    targetLight = on ? 1 : 0;
  }
  function updateLights(now) {
    const dt = Math.max(0, now - dimmerTime);
    dimmerTime = now;
    house = reduced.matches ? targetLight : T.MathUtils.damp(house, targetLight, 5, dt / 1000);
    const sec = playing ? Math.max(0, (now - playing) / 1000) : 0;
    const film = playing && reduced.matches ? 1 : T.MathUtils.smoothstep(sec, 0, 0.95);
    const pulse = reduced.matches ? 0 : Math.sin(trailer.time * 0.84);
    const curtainReveal =
      curtainStart < 0 ? 0 : ease(clamp((now - curtainStart) / curtainDuration, 0, 1));
    const level = house * (1 - 0.16 * film);
    reflection.value = 0.31 + 0.55 * level;
    ambient.intensity = 0.36 + 0.48 * level;
    rim.intensity = 0.96 + 1.59 * level + film * (0.19 + 0.09 * pulse);
    rim.color.copy(lampColor).lerp(projectorTint, film * (0.36 + 0.08 * pulse));
    fill.intensity = 0.28 + 0.44 * level;
    walls.color.setScalar(0.19 + 0.81 * level);
    glowMat.opacity = 0.18 + 0.38 * level;
    rearGlow.opacity = (0.41 - 0.22 * level) * (0.15 + 0.85 * curtainReveal);
    rearGlow.color.copy(lampColor).lerp(projectorTint, film);
    bulbs.inst.material.color.setScalar(0.14 + 0.86 * level);
    screenMat.color.setScalar(1 - 0.11 * level * (1 - film));
    roomLights(house, film, pulse, now, reduced.matches, lobby, curtainReveal);
    audience.update(now, Math.min(0.05, dt / 1000), house, film, pulse, reduced.matches);
  }
  let pose = null,
    flight = null,
    stairClimb = 0,
    current = -1,
    playing = 0,
    drag = null,
    drift = true,
    disposed = false,
    doorPeek = 0,
    doorPeekPointer = false,
    doorPeekButton = false,
    lastFrame = 0;
  let yaw = 0,
    pitch = 0,
    fov = 55,
    fitWide = false,
    home,
    aim,
    viewFov = 55;
  const pointers = new Map(),
    ray = new T.Raycaster(),
    pointer = new T.Vector2();
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    camera.aspect = w / h;
    const narrow = w / h < 1,
      extra = Math.max(0, 1.42 - w / h);
    const inset = clamp((885 - h) / 265, 0, 1);
    const phone = Math.max(0, 0.55 - w / h);
    home = new V(0, 12.85 + extra * 5 + inset * 0.52, 16.15 + extra * 5.6 + inset * 0.63);
    aim = new V(0, narrow ? -1.3 - inset * 1.9 : 1.66 - inset * 0.74, narrow ? -2 : 0);
    viewFov = 55 + extra * 12 + phone * 100 + inset * 3;
    if (current >= 0 && pose) {
      aisle = false;
      pose = { pos: home, target: aim, fov: viewFov };
    }
    if (lobby && !walk) {
      setLobby();
    } else if (aisle && current < 0 && !flight) {
      const a = landingView();
      camera.position.copy(a.eye);
      camera.lookAt(a.target);
      camera.fov = a.fov;
      orbit.target.copy(a.target);
    } else if (!lobby && current < 0 && !flight) {
      camera.fov = viewFov;
      camera.position.copy(home);
      constrainView(false);
      orbit.target.copy(aim);
      orbit.update();
    }
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(2700000 / (w * h))));
    renderer.setSize(w, h);
  }
  resize();
  window.addEventListener('resize', resize);
  function setLobby() {
    flight = null;
    stairClimb = 0;
    walk = 0;
    aisle = false;
    lobby = true;
    current = -1;
    pose = null;
    playing = 0;
    drift = false;
    orbit.enabled = false;
    resetCurtains();
    entrance.foyer.visible = true;
    doorPeek = 0;
    doorPeekPointer = false;
    doorPeekButton = false;
    entrance.peek(0);
    trailer.stop();
    camera.fov = 48;
    cutoff.constant = entrance.z - 0.02;
    camera.position.set(entrance.x, 1.44, entrance.z + lobbyDistance());
    camera.lookAt(entrance.x, 1.48, entrance.z);
    camera.updateProjectionMatrix();
    el.style.cursor = 'pointer';
  }
  function lobbyDistance() {
    return Math.max(5.62, Math.min(7.65, 7.62 / camera.aspect + 0.5));
  }
  function enterHall() {
    if (!lobby || walk) return;
    walk = performance.now();
    el.style.cursor = 'default';
  }
  const frontAim = new V(-0.34, 0.79, 0.67);
  function frontPosition() {
    const scale = Math.min(1.35, Math.max(1, 0.64 / camera.aspect));
    return new V(-0.34, 15.7 * scale, -14.35 * scale);
  }
  // Floor-level view from the turn at the mouth of the passage.
  function landingView() {
    const narrow = camera.aspect < 1;
    return {
      eye: new V(narrow ? -8.14 : -7.64, 1.12, -10.67),
      target: new V(narrow ? -8.6 : -5.68, 2.41, 0.8),
      fov: narrow ? 82 : 64,
    };
  }
  function stairs() {
    if (flight || walk || lobby || stairClimb) return;
    drift = false;
    pose = null;
    if (!aisle) {
      // 1st press: fly down to the foot of the illuminated staircase.
      aisle = true;
      const { eye, target, fov } = landingView();
      constrainView(true);
      orbit.target.copy(target);
      flyCameraTo(
        eye,
        target,
        fov,
        1200,
        () => {
          orbit.enabled = false;
        },
        2.2,
      );
      return;
    }
    // 2nd press: animated climb up the glowing staircase into the rear overview.
    orbit.enabled = false;
    hover(-1);
    el.style.cursor = 'default';
    stairClimb = performance.now();
  }
  function climbStairs(now) {
    const dur = reduced.matches ? 230 : 3400;
    const t = clamp((now - stairClimb) / dur, 0, 1);
    const smooth = (a, b) => {
      const u = clamp((t - a) / (b - a), 0, 1);
      return u * u * (3 - 2 * u);
    };
    const { eye, target, fov } = landingView();
    if (!reduced.matches) {
      const stepIn = smooth(0, 0.16);
      const climb = smooth(0.14, 0.74);
      const lift = smooth(0.68, 1);

      // Step from the tunnel landing onto the center of the left staircase (x = -8.34),
      // ascend smoothly along all 9 rows with gentle footstep cadence, then glide into home.
      const baseX = eye.x + (-8.34 - eye.x) * stepIn;
      const baseY = eye.y + (1.48 - eye.y) * stepIn + climb * 3.35;
      const bob = climb > 0 && climb < 1 ? 0.038 * Math.abs(Math.sin(climb * Math.PI * 14)) * (1 - lift) : 0;
      const baseZ = eye.z + (-6.1 - eye.z) * stepIn + climb * 14.7;

      camera.position.set(baseX, baseY + bob, baseZ).lerp(home, lift);

      // Look up the illuminated steps while climbing, then turn smoothly toward the hall & screen.
      const lookUp = new V(
        target.x + (-8.25 - target.x) * stepIn + climb * 4.8,
        target.y + (4.25 - target.y) * stepIn - climb * 1.1,
        target.z + (9.6 - target.z) * stepIn - climb * 6.5,
      );
      lookUp.lerp(aim, lift);
      camera.lookAt(lookUp);
      camera.fov = fov + (58 - fov) * stepIn + (viewFov - 58) * lift;
      camera.updateProjectionMatrix();
      animateStairs(now, 0, climb);
    } else {
      fade.style.opacity = String(Math.sin(Math.PI * t));
    }
    if (t >= 1 || (reduced.matches && t >= 0.5)) {
      stairClimb = 0;
      aisle = false;
      camera.position.copy(home);
      camera.fov = viewFov;
      camera.lookAt(aim);
      camera.updateProjectionMatrix();
      constrainView(false);
      orbit.target.copy(aim);
      orbit.enabled = true;
      orbit.update();
      el.style.cursor = 'grab';
      fade.style.opacity = 0;
    }
  }
  // Walk straight through the double doors, turn left at the end of the passage,
  // ascend the illuminated stairs and sweep into the auditorium overview facing the screen
  // as the velvet curtains part dramatically.
  function walkIn(now) {
    const t = clamp((now - walk) / (reduced.matches ? 230 : 6600), 0, 1);
    const smooth = (a, b) => {
      const u = clamp((t - a) / (b - a), 0, 1);
      return u * u * (3 - 2 * u);
    };
    const { eye, target, fov } = landingView();
    if (!reduced.matches) {
      const step = smooth(0.05, 0.52),
        turn = smooth(0.32, 0.58),
        round = smooth(0.38, 0.58),
        climb = smooth(0.58, 0.82),
        lift = smooth(0.72, 1);
      const dist = lobbyDistance();
      const z = entrance.z + dist + (eye.z - entrance.z - dist) * step;
      const x = entrance.x + (eye.x - entrance.x) * round;
      entrance.open(Math.max(doorPeek * 0.115, smooth(0, 0.207)));
      if (z < entrance.z - 0.27) {
        cutoff.constant = 60;
        entrance.foyer.visible = false;
        entrance.open(0);
      }
      camera.position
        .set(
          x + (-8.32 - x) * climb,
          1.44 + (eye.y - 1.44) * turn + 2.85 * climb,
          z + 13.8 * climb,
        )
        .lerp(home, lift);
      // Always turn clockwise (right) into the hall toward the stairs — identical on mobile and desktop.
      const walkTargetX = -5.68;
      let turnAngle = Math.atan2(walkTargetX - eye.x, -(target.z - eye.z));
      if (turnAngle < 0) turnAngle += Math.PI * 2;
      const heading = turn * turnAngle;
      const look = camera.position
        .clone()
        .add(new V(Math.sin(heading) * 11, turn * 1.22, -Math.cos(heading) * 11));
      look.lerp(aim, lift);
      camera.lookAt(look);
      camera.fov = 48 + (fov - 48) * smooth(0.16, 0.52) + (viewFov - fov) * lift;
      camera.updateProjectionMatrix();
      // Begin parting the velvet screen curtains just as the camera sweeps to face the screen.
      if (t >= 0.84) openCurtains(now, 2400);
    } else fade.style.opacity = String(Math.sin(Math.PI * t));
    if (t >= 1 || (reduced.matches && t >= 0.5)) {
      cutoff.constant = 60;
      entrance.foyer.visible = false;
      entrance.open(0);
      camera.position.copy(home);
      camera.fov = viewFov;
      camera.lookAt(aim);
      camera.updateProjectionMatrix();
      constrainView(false);
      orbit.target.copy(aim);
      orbit.enabled = true;
      orbit.update();
      lobby = false;
      walk = 0;
      el.style.cursor = 'grab';
      fade.style.opacity = 0;
      openCurtains(now, 2400);
      onEnter();
    }
  }
  function pick(e) {
    pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
    ray.setFromCamera(pointer, camera);
    const seat = ray.intersectObjects([pickMesh, seatMesh], false)[0];
    const door = camera.position.z < -3 ? ray.intersectObject(entrance.hit, false)[0] : null;
    if (door && (!seat || door.distance < seat.distance)) return -2;
    return seat?.instanceId ?? -1;
  }
  orbit.addEventListener('start', () => {
    drift = false;
    hover(-1);
  });
  function pinch() {
    return Math.hypot(
      ...['clientX', 'clientY'].map((k) => [...pointers.values()][0][k] - [...pointers.values()][1][k]),
    );
  }
  el.onpointerdown = (e) => {
    if (flight || walk || stairClimb) return;
    el.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, e);
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      fov: camera.fov,
      d: pointers.size === 2 ? pinch() : 0,
      moved: pointers.size > 1,
    };
  };
  el.onpointermove = (e) => {
    if (lobby && drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) drag.moved = true;
    if (lobby && !walk) {
      if (e.pointerType === 'mouse') {
        pointer.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
        ray.setFromCamera(pointer, camera);
        doorPeekPointer = ray.intersectObject(entrance.foyerHit, false).length > 0;
      }
      return;
    }
    if (flight || lobby || stairClimb) return;
    if (!drag) {
      if (current < 0 && e.pointerType === 'mouse') hover(pick(e), e);
      return;
    }
    pointers.set(e.pointerId, e);
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (current < 0) return;
    if (pointers.size === 2 && drag.d) {
      camera.fov = clamp((drag.fov * drag.d) / pinch(), 36, 93);
      camera.updateProjectionMatrix();
      return;
    }
    yaw = clamp(drag.yaw + (dx * 4) / innerWidth, -3.12, 3.12);
    pitch = clamp(drag.pitch + (dy * 3) / innerHeight, -1.31, 1.04);
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
    camera.position.y = coords[current].y + 1.295 + 0.21 * Math.max(0, -Math.cos(yaw));
  };
  el.onpointerup = (e) => {
    if (drag && !drag.moved && current < 0 && !flight && !stairClimb && e.button === 0) {
      const i = pick(e);
      if (lobby || i === -2) onDoor();
      else if (i >= 0) choose(i);
    }
    pointers.delete(e.pointerId);
    drag = null;
  };
  el.onpointercancel = () => {
    drag = null;
    pointers.clear();
  };
  el.onpointerleave = () => {
    doorPeekPointer = false;
    if (current < 0 && !lobby) hover(-1);
  };
  el.addEventListener(
    'wheel',
    (e) => {
      if (current >= 0 && !flight) {
        camera.fov = clamp(camera.fov + e.deltaY * 0.03, 36, 93);
        camera.updateProjectionMatrix();
      }
    },
    { passive: true },
  );
  function flyCameraTo(end, target, toFov, duration, done, lift = 0) {
    orbit.enabled = false;
    const q = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(end, target, up));
    flight = {
      start: performance.now(),
      duration: reduced.matches ? 220 : duration,
      from: camera.position.clone(),
      end,
      q0: camera.quaternion.clone(),
      q,
      f0: camera.fov,
      toFov,
      done,
      lift,
    };
  }
  function enterSeatView(i) {
    const first = current < 0;
    if (first && !flight)
      pose = { pos: camera.position.clone(), target: orbit.target.clone(), fov: camera.fov };
    drift = false;
    fitWide = false;
    current = i;
    trailer.setInSeat(true);
    const end = coords[i].clone().add(new V(0, 1.295, -0.066));
    const target = new V(0, 4.23, -12.5);
    // Sliding to another seat keeps the same playhead and pause preference.
    fov = clamp(51 + Math.max(0, 1.35 - camera.aspect) * 36 + Math.max(0, 4 - seats[i].row) * 4, 50, 94);
    flyCameraTo(
      end,
      target,
      fov,
      first ? 1500 : 650,
      () => {
        camera.rotation.setFromQuaternion(camera.quaternion, 'YXZ');
        pitch = camera.rotation.x;
        yaw = camera.rotation.y;
        startTrailer(performance.now());
      },
      first ? 1.45 : 0.4,
    );
  }
  function exitSeatView(reset = false) {
    current = -1;
    fitWide = false;
    trailer.setInSeat(false);
    if (reset) aisle = false;
    el.style.cursor = 'grab';
    const p = !reset && pose ? pose : { pos: home, target: aim, fov: viewFov };
    const reversing = reset && camera.position.z < -5;
    constrainView(p.pos.z < 0);
    orbit.target.copy(p.target);
    flyCameraTo(
      p.pos,
      p.target,
      p.fov,
      reset ? 780 : 1450,
      () => {
        orbit.enabled = !aisle;
        drift = reset;
        pose = null;
      },
      reversing ? 6 : reset ? 0 : 1.35,
    );
    if (reversing) flight.orbitCenter = aim;
  }
  function reverse() {
    if (flight || stairClimb) return;
    drift = false;
    if (aisle) return stairs();
    if (camera.position.z < -6) return exitSeatView(true);
    const target = frontAim;
    constrainView(true);
    orbit.target.copy(target);

    flyCameraTo(frontPosition(), target, viewFov + 2, 1380, () => (orbit.enabled = true), 6);
    flight.orbitCenter = target;
  }
  function toggleFitScreen() {
    if (current < 0 || flight) return false;
    fitWide = !fitWide;
    const targetFov = fitWide ? clamp(fov + 22, 86, 108) : fov;
    camera.fov = targetFov;
    camera.updateProjectionMatrix();
    return fitWide;
  }
  function zoom(dir) {
    if (flight || stairClimb) return;
    if (aisle) {
      camera.fov = clamp(camera.fov - dir * 6, 37, 92);
      camera.updateProjectionMatrix();
      return;
    }
    const offset = camera.position.clone().sub(orbit.target);
    camera.position
      .copy(orbit.target)
      .add(offset.setLength(clamp(offset.length() * (dir > 0 ? 0.86 : 1.16), 10, 30)));
  }
  const fade = document.querySelector('#fade');
  function render(now) {
    if (disposed) return;
    const hidden = document.hidden || !!document.querySelector('dialog[open]');
    trailer.suspend(hidden);
    if (hidden) return;
    const dtSec = Math.min(0.05, Math.max(0.001, (now - (lastFrame || now)) / 1000));
    lastFrame = now;
    updateLights(now);
    if (lobby) {
      if (walk) {
        const walkProgress = clamp((now - walk) / (reduced.matches ? 230 : 6600), 0, 1);
        walkIn(now);
        animateStairs(now, walkProgress);
        if (playing) trailer.tick(now);
      } else {
        const wantPeek = doorPeekPointer || doorPeekButton ? 1 : 0;
        doorPeek = reduced.matches ? wantPeek : T.MathUtils.damp(doorPeek, wantPeek, 6, dtSec);
        entrance.peek(doorPeek);
        entrance.pulse(now, reduced.matches);
        if (!reduced.matches) {
          const baseZ = entrance.z + lobbyDistance();
          camera.position.set(
            entrance.x + 0.036 * Math.sin(now * 0.00055),
            1.44 + 0.018 * Math.cos(now * 0.00043),
            baseZ + 0.04 * Math.sin(now * 0.00037),
          );
          camera.lookAt(entrance.x, 1.48, entrance.z);
        }
      }
      renderer.render(scene, camera);
      return;
    }
    animateSeats(now, dtSec);
    if (playing) trailer.tick(now);
    if (stairClimb) {
      climbStairs(now);
      renderer.render(scene, camera);
      return;
    }
    animateStairs(now, 0);
    if (flight) {
      let { start, duration, from, end, q0, q, f0, toFov, done, lift } = flight;
      let a = clamp((now - start) / duration, 0, 1),
        u = reduced.matches ? +(a >= 0.5) : ease(a);
      if (reduced.matches) fade.style.opacity = String(1 - Math.abs(2 * a - 1));
      const kick = Math.sin(Math.PI * u);
      camera.position.lerpVectors(from, end, u);
      camera.position.y += lift * kick;
      camera.quaternion.slerpQuaternions(q0, q, u);
      if (flight.orbitCenter) {
        camera.position.x += kick * 6.8;
        camera.lookAt(flight.orbitCenter);
      }
      camera.fov = f0 + (toFov - f0) * u + kick * (flight.orbitCenter ? 0 : duration > 1000 ? 15 : 3);
      camera.updateProjectionMatrix();
      if (a === 1) {
        flight = null;
        done();
      }
    } else if (current < 0 && !aisle) {
      if (drift && !reduced.matches) camera.position.x = 0.105 * Math.sin(now * 0.00024);
      orbit.update();
    }
    // The camera can face either end of the hall. Turn the floor labels with it.
    const direction = camera.position.z < 0 ? Math.PI : 0;
    if (marks[0].rotation.z !== direction) {
      for (const mark of marks) mark.rotation.z = direction;
    }
    renderer.render(scene, camera);
  }
  // Keep the GPU resources for this show, but stop drawing while the map is open.
  function pause() {
    renderer.setAnimationLoop(null);
    flight = pose = drag = null;
    stairClimb = 0;
    pointers.clear();
    aisle = lobby = false;
    walk = playing = 0;
    current = -1;
    drift = true;
    orbit.enabled = true;
    cutoff.constant = 60;
    entrance.foyer.visible = false;
    entrance.open(0);
    fade.style.opacity = 0;
    el.style.cursor = 'grab';
    trailer.stop();
    resize();
  }
  function start(atEntrance, seatIndex = -1) {
    if (atEntrance) setLobby();
    else if (seatIndex >= 0) {
      openCurtains(performance.now(), 1800);
      enterSeatView(seatIndex);
    } else if (!reduced.matches) {
      resetCurtains();
      camera.position.y += 5;
      camera.position.z += 3;
      camera.lookAt(aim);
      flyCameraTo(home, aim, viewFov, 1550, () => (orbit.enabled = true));
      openCurtains(performance.now(), 2300);
    } else {
      openCurtains(performance.now(), 1);
    }
    renderer.setAnimationLoop(render);
  }
  function project(i) {
    const p = coords[i]
      .clone()
      .add(new V(0, 1.64, 0.36))
      .project(camera);
    return [((p.x + 1) * innerWidth) / 2, ((1 - p.y) * innerHeight) / 2, p.z < 1 && p.z > -1];
  }
  function dispose() {
    disposed = true;
    audience.dispose();
    document.removeEventListener('visibilitychange', syncVisibility);
    trailer.dispose();
    renderer.setAnimationLoop(null);
    orbit.dispose();
    window.removeEventListener('resize', resize);
    const resources = new Set();
    scene.traverse((o) => {
      if (o.isMesh || o.isPoints) {
        [o.geometry, o.material, o.material?.map, o.material?.bumpMap].forEach((r) => r && resources.add(r));
        if (o.isInstancedMesh) o.dispose();
      }
    });
    rim.shadow.dispose();
    resources.forEach((r) => r.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    el.remove();
    fade.style.opacity = 0;
  }
  return {
    showId: show.id,
    trailer,
    pause,
    setLobby,
    stairs,
    enterHall,
    recolor,
    celebrate,
    setDoorPeek: (active) => (doorPeekButton = !!active),
    lighting,
    enterSeatView,
    exitSeatView,
    toggleFitScreen,
    get fitWide() {
      return fitWide;
    },
    reverse,
    zoom,
    project,
    dispose,
    start,
    get moving() {
      return !!flight || !!stairClimb;
    },
    cursor: (v) => (el.style.cursor = v),
  };
}
