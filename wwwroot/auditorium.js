import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The ceiling is visible only from below. Its recessed strips and downlights
// share a baked light map so the cutaway camera can pass above the room.
function ceiling(c, w, h) {
  c.fillStyle = '#110f14';
  c.fillRect(0, 0, w, h);
  const stroke = (inset, tone, width, blur = 0) => {
    c.shadowColor = tone;
    c.shadowBlur = blur;
    c.lineWidth = width;
    c.strokeStyle = tone;
    c.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
  };
  for (let i = 0; i < w; i += 128)
    for (let j = 0; j < h; j += 128) {
      c.fillStyle = '#1c181d';
      c.fillRect(i + 2, j + 2, 124, 124);
      c.fillStyle = '#ffe0bb0a';
      c.fillRect(i + 2, j + 2, 124, 1);
    }
  for (const inset of [60, 302]) {
    stroke(inset, '#08060a', 32);
    stroke(inset - 14, '#755445', 2);
    stroke(inset, '#f5934f', 11, 72);
    stroke(inset, '#ffae66', 7, 23);
    stroke(inset, '#ffe6bc', 3);
  }
  c.shadowBlur = 0;
  function spot(x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    const pool = c.createRadialGradient(0, 0, 1, 0, 0, 62);
    pool.addColorStop(0, '#ffd793ea');
    pool.addColorStop(0.2, '#de985f62');
    pool.addColorStop(1, '#ff9b4700');
    c.fillStyle = pool;
    c.fillRect(-63, -63, 126, 126);
    for (const [r, tone] of [
      [11, '#08070a'],
      [7, '#af8664'],
      [5, '#fff6dd'],
    ]) {
      c.fillStyle = tone;
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
  }
  for (let i = 192; i < w; i += 256)
    for (let j = 192; j < h; j += 256) spot(i, j, Math.min(i, j, w - i, h - j) < 285 ? 1.05 : 0.57);
}

// Model the folds in the masking curtains, including a wider hem at floor level.
// Vertices are expressed relative to the outer wall anchor (side * 9.39) so the drape
// can smoothly gather outward as the screening begins.
function curtain(side) {
  const geo = new T.PlaneGeometry(1, 1, 124, 36);
  const pos = geo.attributes.position,
    colors = [];
  const anchorX = side * 9.39;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5,
      v = pos.getY(i) + 0.5;
    const edge = side > 0 ? u : 1 - u;
    const a = edge * 12.7 * Math.PI + Math.sin(v * 3 + edge * 5) * (1 - v) * 0.69;
    const depth = Math.cos(a) * 0.135 + Math.sin(2 * a) * 0.032;
    const hem = Math.exp(-v * 40);
    const worldX = side * (7.37 + edge * 2.02 + 0.08 * Math.sin(v * Math.PI) * (1 - edge));
    pos.setXYZ(
      i,
      worldX - anchorX,
      0.022 + 9.4 * v + hem * 0.04 * Math.cos(a),
      -12.12 + depth * (1.15 - 0.4 * v + hem),
    );
    const sheen = Math.max(0, Math.cos(a - 0.68));
    const light =
      (0.2 + 0.76 * Math.sin(v * Math.PI) ** 0.6 + 0.58 * Math.exp(-((v - 0.12) ** 2) * 62)) *
      (0.12 + 0.52 * sheen + 0.28 * sheen ** 7 + 0.08 * Math.sin(a));
    colors.push(light, light, light);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

// Volumetric projector light frustum and GPU-animated floating dust motes
// spanning from the rear projection port (0, 6.38, 10.18) to the screen (0, 4.63, -12.46).
function buildProjectorBeam(scene, tint) {
  const z0 = 10.16,
    y0 = 6.38,
    w0 = 0.14,
    h0 = 0.1;
  const z1 = -12.42,
    y1 = 4.63,
    w1 = 6.75,
    h1 = 2.72;

  const corners0 = [
    [-w0, y0 - h0, z0],
    [w0, y0 - h0, z0],
    [w0, y0 + h0, z0],
    [-w0, y0 + h0, z0],
  ];
  const corners1 = [
    [-w1, y1 - h1, z1],
    [w1, y1 - h1, z1],
    [w1, y1 + h1, z1],
    [-w1, y1 + h1, z1],
  ];

  // Build 4 smooth trapezoidal beam walls + 2 subtle diagonal interior cross-sheets.
  const positions = [];
  const uvs = [];
  const addQuad = (a0, b0, b1, a1) => {
    positions.push(...a0, ...b0, ...b1, ...a0, ...b1, ...a1);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
  };
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    addQuad(corners0[i], corners0[j], corners1[j], corners1[i]);
  }
  addQuad(corners0[0], corners0[2], corners1[2], corners1[0]);
  addQuad(corners0[1], corners0[3], corners1[3], corners1[1]);

  const beamGeo = new T.BufferGeometry();
  beamGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  beamGeo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
  beamGeo.computeVertexNormals();

  const beamUniforms = {
    uColor: { value: tint.clone() },
    uOpacity: { value: 0 },
    uTime: { value: 0 },
  };
  const beamMat = new T.ShaderMaterial({
    uniforms: beamUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormalDir = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;
      void main() {
        float across = sin(vUv.x * 3.14159265);
        across = pow(max(0.0, across), 1.65);
        float along = pow(1.0 - vUv.y, 1.18) * smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.84, vUv.y);
        float angle = pow(abs(dot(normalize(vNormalDir), normalize(vViewDir))), 0.45);
        float shimmer = 0.88 + 0.12 * sin(vUv.y * 15.0 - uTime * 3.4 + vUv.x * 5.0);
        float alpha = across * along * (0.38 + 0.62 * angle) * shimmer * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
  const beamMesh = new T.Mesh(beamGeo, beamMat);
  beamMesh.frustumCulled = false;
  scene.add(beamMesh);

  // Floating dust motes strictly inside the projector light frustum.
  const count = 230;
  const dustPos = new Float32Array(count * 3);
  const dustSeed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const t = 0.06 + Math.random() * 0.9;
    const rx = (Math.random() - 0.5) * 1.85;
    const ry = (Math.random() - 0.5) * 1.85;
    const hw = w0 + (w1 - w0) * t;
    const hh = h0 + (h1 - h0) * t;
    const cy = y0 + (y1 - y0) * t;
    const cz = z0 + (z1 - z0) * t;
    dustPos[i * 3] = rx * hw;
    dustPos[i * 3 + 1] = cy + ry * hh;
    dustPos[i * 3 + 2] = cz;
    dustSeed[i * 3] = Math.random() * 6.283;
    dustSeed[i * 3 + 1] = 0.4 + Math.random() * 1.1;
    dustSeed[i * 3 + 2] = 0.6 + Math.random() * 1.4;
  }
  const dustGeo = new T.BufferGeometry();
  dustGeo.setAttribute('position', new T.BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('aSeed', new T.BufferAttribute(dustSeed, 3));
  const dustUniforms = {
    uColor: { value: tint.clone() },
    uOpacity: { value: 0 },
    uTime: { value: 0 },
  };
  const dustMat = new T.ShaderMaterial({
    uniforms: dustUniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec3 aSeed;
      uniform float uTime;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        float t = uTime * aSeed.y;
        p.x += sin(t * 0.42 + aSeed.x) * 0.24;
        p.y += cos(t * 0.31 + aSeed.x * 1.7) * 0.19;
        p.z += sin(t * 0.25 + aSeed.x * 0.6) * 0.18;
        vTwinkle = 0.45 + 0.55 * sin(uTime * 1.8 * aSeed.y + aSeed.x * 3.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp((24.0 * aSeed.z) / max(1.5, -mv.z), 1.6, 5.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float glow = smoothstep(1.0, 0.05, d);
        gl_FragColor = vec4(mix(vec3(1.0, 0.96, 0.88), uColor, 0.45), glow * glow * vTwinkle * uOpacity);
      }
    `,
  });
  const dust = new T.Points(dustGeo, dustMat);
  dust.frustumCulled = false;
  scene.add(dust);

  return { beamMesh, dust, beamUniforms, dustUniforms };
}

function grille(c, w, h) {
  c.fillStyle = '#211f23';
  c.fillRect(0, 0, w, h);
  for (let y = 4; y < h; y += 7) {
    for (let x = y % 2 ? 3 : 6; x < w; x += 7) {
      c.fillStyle = '#443d3e';
      c.fillRect(x, y + 1, 4, 4);
      c.fillStyle = '#07070a';
      c.fillRect(x, y, 4, 4);
    }
  }
  c.fillStyle = '#cdab70';
  c.fillRect(w / 2 - 12, h - 30, 24, 6);
}

export function dressRoom({ scene, mesh, batch, basic, standard, texture, noise, plane, cube, glowTex, movie }) {
  const lid = basic(0xffffff, {
    map: texture(2048, 2048, (c, w, h) => {
      ceiling(c, w, h);
      noise(c, w, h, 6);
    }),
  });
  lid.map.anisotropy = 4;
  mesh(plane, lid, -1.16, 9.4, -1.21, 21.18, 23.03).rotation.x = Math.PI / 2;
  const velvet = basic(0x831c2b, { vertexColors: true });
  const gold = basic(0xd2a16d);
  const band = basic(0x38262a);
  const acoustic = texture(256, 256, (c, w, h) => {
    c.fillStyle = '#201b1f';
    c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      c.fillStyle = '#0d0b10';
      c.fillRect(x, 0, 6, h);
      c.fillStyle = '#564137';
      c.fillRect(x + 6, 0, 1, h);
    }
    noise(c, w, h, 7);
  });
  acoustic.wrapS = T.RepeatWrapping;
  acoustic.repeat.x = 14;
  const slats = basic(0xffffff, { map: acoustic });
  const wash = basic(0xffffff, {
    map: glowTex,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const spill = basic(0xffffff, {
    map: texture(128, 128, (c, w, h) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
    }),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const grilleMat = basic(0xffffff, { map: texture(256, 384, grille) });
  const speakers = batch(new RoundedBoxGeometry(0.62, 0.91, 0.44, 2, 0.047), standard(0x17161b), 12);
  const covers = batch(plane, grilleMat, 12);
  const surround = batch(plane, band, 8);
  const line = batch(plane, gold, 14);
  mesh(plane, slats, 0, 0.74, -12.54, 14.71, 1.47);
  mesh(plane, slats, 0, 8.6, -12.54, 14.71, 1.62);
  // Keep all the trim one-sided, including the vertical jambs.
  const drapes = [];
  for (const s of [-1, 1]) {
    const drape = mesh(curtain(s), velvet, s * 9.39, 0, 0);
    drapes.push({ mesh: drape, side: s });
    surround(s * 7.33, 4.7, -11.91, 0.25, 9.38);
    line(s * 7.238, 4.7, -11.897, 0.021, 9.38);
    line(s * 7.409, 4.7, -11.897, 0.042, 9.38);
    for (const y of [1.43, 7.84]) {
      line(s * 3.59, y, -12.44, 7.18, 0.022);
      mesh(plane, wash, s * 3.59, y, -12.39, 13, 0.66);
    }
    // A shallow black frame closes the gap between the screen and the jamb.
    const wing = mesh(plane, basic(0x100d10), s * 7.18, 4.64, -12.22, 0.68, 6.41);
    wing.rotation.y = -s * 1.37;
    const wallX = s < 0 ? -11.72 : 9.4;
    const yaw = (-s * Math.PI) / 2;
    mesh(plane, basic(0x151318), wallX + s * 0.018, 8.1, -1.2, 23.1, 2.72).rotation.y = yaw;
    // Side surround arrays between the sconces, above the sightlines.
    for (let i = 0; i < 5; i++) {
      const z = -9.19 + 3.62 * i,
        y = 6.35 + 0.147 * z;
      speakers(wallX - s * 0.25, y, z, 1, 1, 1, 0, yaw);
      covers(wallX - s * 0.471, y, z, 0.542, 0.81, 1, 0, yaw);
    }
    mesh(plane, spill, s * 5.8, 2.8, -12.69, 9.4, 11);
  }
  line(0, 0.225, -10.988, 14.52, 0.018);
  mesh(plane, wash, 0, 0.231, -10.98, 25, 0.58);
  mesh(plane, spill, 0, 0.23, -11.76, 18, 2.5).rotation.x = -Math.PI / 2;
  mesh(plane, spill, 0, -0.062, -10.81, 19, 8.5).rotation.x = -Math.PI / 2;
  const tint = new T.Color([0xff7c55, 0x65cfea, 0xf09961, 0xd84fff, 0x65e4d2][movie.id]);
  const warm = new T.Color(0xffead1);
  const projector = buildProjectorBeam(scene, tint);
  let curtainOpen = 0;
  let screenBoost = 0;
  // Fade the house gradually as the projection begins, part the masking curtains
  // dramatically from center on hall entry, and illuminate the projector beam + dust motes.
  return (house, film, pulse, now = 0, isReduced = false, inLobby = false, curtainReveal = 1) => {
    const level = (0.18 + 0.82 * house) * (1 - 0.28 * film);
    lid.color.setScalar(level);
    gold.color.setHex(0xd2a16d).multiplyScalar(level);
    band.color.setScalar(level).multiplyScalar(0.047);
    velvet.color.setHex(0x921c2a).multiplyScalar(level);
    slats.color.setScalar(level);
    grilleMat.color.setScalar(level);
    wash.opacity = 0.32 * level;

    // Smoothly part velvet curtains from full screen closure (scale 4.86) to open framing (1.0),
    // and pull slightly wider (0.78) once a film screening begins in POV.
    const reveal = Math.max(0, Math.min(1, curtainReveal));
    const targetOpen = reveal;
    curtainOpen = isReduced ? targetOpen : curtainOpen + (targetOpen - curtainOpen) * 0.14;
    screenBoost = isReduced ? film : screenBoost + (film - screenBoost) * 0.08;
    const tSec = isReduced ? 0 : now * 0.001;
    // Closed scale = 4.86 (meets seamlessly at x=0); open scale = 1.0; POV wide = 0.78.
    const baseScale = 4.86 - 3.86 * curtainOpen - 0.22 * screenBoost * curtainOpen;
    const moving = Math.abs(targetOpen - curtainOpen);
    for (const { mesh: drape, side } of drapes) {
      const sway = isReduced
        ? 0
        : Math.sin(tSec * 1.15 + side) * (0.012 + moving * 0.09);
      drape.scale.x = Math.max(0.72, baseScale + sway);
      drape.position.x = side * (9.39 + 0.06 * screenBoost);
    }

    const revealLight = 0.2 + 0.8 * curtainOpen;
    spill.color.copy(warm).lerp(tint, film * 0.92);
    spill.opacity = (0.17 + film * (0.16 + 0.06 * pulse)) * revealLight;

    // Volumetric projector beam & floating dust motes.
    const beamStrength = inLobby
      ? 0
      : Math.max(film * (0.135 + 0.025 * pulse), (1 - house) * 0.045) * revealLight;
    const dustStrength = inLobby
      ? 0
      : Math.max(film * (0.68 + 0.14 * pulse), (1 - house) * 0.28) * revealLight;
    projector.beamMesh.visible = beamStrength > 0.002;
    projector.dust.visible = dustStrength > 0.005;
    projector.beamUniforms.uOpacity.value = beamStrength;
    projector.dustUniforms.uOpacity.value = dustStrength;
    projector.beamUniforms.uTime.value = tSec;
    projector.dustUniforms.uTime.value = tSec;
    projector.beamUniforms.uColor.value.copy(warm).lerp(tint, 0.35 + film * 0.55);
    projector.dustUniforms.uColor.value.copy(warm).lerp(tint, 0.3 + film * 0.5);
  };
}
