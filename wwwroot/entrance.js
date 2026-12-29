import * as T from 'three';
import { poster } from './art.js';

// The vestibule faces away from the auditorium. Local +Z points into the foyer.
export function buildEntrance({ scene, plane, cube, texture, noise, basic, standard, glowTex, movie, show }) {
  const portal = new T.Group();
  portal.position.set(-10.56, -0.066, -1.25);
  scene.add(portal);
  const foyer = new T.Group(),
    inner = new T.Group();
  portal.add(foyer, inner);
  const brass = standard(0xc5945a, { metalness: 0.46, roughness: 0.32 });
  const bronze = standard(0x70462d, { metalness: 0.36, roughness: 0.47 });
  const ink = basic(0x100d0d),
    gold = basic(0xffdaa0),
    dark = basic(0x1f1716);
  function object(g, geom, mat, x, y, z, w, h, d = 1) {
    const a = new T.Mesh(geom, mat);
    a.position.set(x, y, z);
    a.scale.set(w, h, d);
    g.add(a);
    return a;
  }
  const board = (g, m, ...args) => object(g, plane, m, ...args);
  const box = (g, m, ...args) => object(g, cube, m, ...args);
  const lit = (map) => basic(0xffffff, { map });
  const halo = (g, x, y, z, w, h, alpha) =>
    board(
      g,
      basic(0xffffff, {
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        opacity: alpha,
      }),
      x,
      y,
      z,
      w,
      h,
    );
  const number = show.hall.slice(-2);
  const panel = lit(
    texture(768, 1024, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(384, 366, 36, 384, 393, 672);
      grad.addColorStop(0, '#875131');
      grad.addColorStop(0.47, '#3c251d');
      grad.addColorStop(1, '#0e0a0b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let u = 0; u < w; u += 16) {
        ctx.fillStyle = '#090608b0';
        ctx.fillRect(u, 0, 6, h);
        ctx.fillStyle = '#ffd79d60';
        ctx.fillRect(u + 6, 0, 1, h);
      }
      noise(ctx, w, h, 14);
    }),
  );
  const stone = lit(
    texture(1024, 1024, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#120f0f');
      grad.addColorStop(0.47, '#4e362a');
      grad.addColorStop(1, '#191314');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 350; i++) {
        let x = Math.random() * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        for (let j = 0; j < 40; j++) {
          x += (Math.random() - 0.67) * 85;
          ctx.lineTo(x, j * 29);
        }
        ctx.strokeStyle = i % 9 ? '#ffdec508' : '#0e0a0912';
        ctx.stroke();
      }
      noise(ctx, w, h, 13);
    }),
  );
  const sconceHalos = [];
  // Deep brass jamb, recessed light strips and ridged walnut wall panels.
  for (const sign of [-1, 1]) {
    board(foyer, panel, 3.96 * sign, 2.1, 0.38, 6, 4.2);
    board(foyer, stone, 2.61 * sign, 2.04, 0.42, 1.72, 4.08);
    box(foyer, ink, 1.037 * sign, 1.37, 0.23, 0.18, 2.74, 0.6);
    box(foyer, bronze, 1.016 * sign, 1.37, 0.536, 0.115, 2.74, 0.09);
    box(foyer, gold, 0.97 * sign, 1.33, 0.584, 0.012, 2.66, 0.01);
    box(foyer, brass, 1.125 * sign, 1.39, 0.536, 0.022, 2.78, 0.061);
    box(foyer, brass, 3.96 * sign, 0.073, 0.475, 5.76, 0.14, 0.055);
    for (const dx of [1.748, 3.485, 4.19]) {
      box(foyer, brass, sign * dx, 2.07, 0.447, 0.025, 4.14, 0.055);
    }
    // Long diffused sconces cast warm vertical pools down the wall.
    for (const dx of [1.436, 3.825]) {
      const x = dx * sign;
      sconceHalos.push({ mesh: halo(foyer, x, 1.67, 0.49, 1.12, 3.4, 0.39), base: 0.39, phase: x });
      box(foyer, ink, x, 1.69, 0.54, 0.127, 1.07, 0.13);
      box(foyer, brass, x, 1.69, 0.628, 0.108, 1.12, 0.092);
      box(foyer, basic(0xffebce), x, 1.69, 0.683, 0.06, 0.999, 0.04);
      sconceHalos.push({ mesh: halo(foyer, x, 1.69, 0.724, 0.36, 1.99, 0.8), base: 0.8, phase: x * 1.7 });
    }
  }
  board(foyer, panel, 0, 3.44, 0.38, 2.12, 1.62);
  box(foyer, ink, 0, 2.957, 0.49, 2.21, 0.61, 0.14);
  box(foyer, brass, 0, 2.704, 0.561, 2.14, 0.086, 0.05);
  box(foyer, gold, 0, 2.659, 0.586, 1.952, 0.014, 0.014);
  const marquee = lit(
    texture(1024, 192, (c, w, h) => {
      c.fillStyle = '#171111';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffdfaa';
      c.shadowBlur = 19;
      c.shadowColor = '#ffb95d';
      c.textAlign = 'center';
      c.font = '500 92px Georgia';
      c.fillText('S A L O N   ' + number, 512, 130);
      for (let i of [100, 924]) {
        c.fillRect(i - 53, 93, 106, 2);
      }
    }),
  );
  board(foyer, marquee, 0, 2.99, 0.566, 2.12, 0.3975);
  // Poster and show information are generated from the active MVC show.
  const info = texture(600, 900, (c, w, h) => {
    c.fillStyle = '#181517';
    c.fillRect(0, 0, w, h);
    noise(c, w, h, 10);
    c.strokeStyle = '#b08b56';
    c.lineWidth = 2;
    c.strokeRect(21, 21, w - 42, h - 42);
    c.textAlign = 'center';
    c.fillStyle = '#c7a578';
    c.font = '24px Arial';
    c.fillText('L U M I È R E', 300, 112);
    c.font = '22px Arial';
    c.fillText('S E A N S', 300, 261);
    c.fillStyle = '#ffe2ab';
    c.font = '122px Georgia';
    c.fillText(show.time, 300, 406);
    c.fillRect(209, 479, 182, 2);
    c.font = '48px Georgia';
    c.fillText(movie.title, 300, 585, 502);
    c.font = '24px Arial';
    c.fillText(movie.minutes + ' dk   /   ' + movie.rating, 300, 660);
    c.font = '20px Arial';
    c.fillText('D O L B Y    A T M O S', 300, 803);
  });
  const art = new T.TextureLoader().load(poster(movie));
  art.colorSpace = T.SRGBColorSpace;
  for (let side of [-1, 1]) {
    let x = side * 2.61;
    box(foyer, ink, x, 1.59, 0.492, 1.225, 1.77, 0.12);
    box(foyer, brass, x, 1.59, 0.557, 1.177, 1.724, 0.017);
    box(foyer, ink, x, 1.59, 0.575, 1.144, 1.69, 0.018);
    board(foyer, lit(side < 0 ? art : info), x, 1.59, 0.593, 1.078, 1.617);
    box(foyer, brass, x, 2.59, 0.602, 0.64, 0.047, 0.195);
    box(foyer, gold, x, 2.566, 0.675, 0.589, 0.01, 0.04);
    halo(foyer, x, 2.51, 0.704, 1.45, 0.48, 0.3);
  }
  // Custom red velvet double leaves, book-matched fan inlays and brass pulls.
  const leafMap = texture(512, 1472, (c, w, h) => {
    const g = c.createRadialGradient(462, 464, 16, 465, 472, 966);
    g.addColorStop(0, '#812e20');
    g.addColorStop(0.48, '#561a15');
    g.addColorStop(1, '#200e10');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 2) {
      c.fillStyle = 'rgba(16,3,2,' + Math.random() * 0.26 + ')';
      c.fillRect(i, 0, 1, h);
    }
    c.strokeStyle = '#d8a568';
    c.lineWidth = 2;
    for (let i = 0; i < 3; i++) c.strokeRect(25 + i * 9, 25 + i * 9, 465 - i * 18, 1422 - i * 18);
    c.save();
    c.beginPath();
    c.rect(46, 46, 418, 1380);
    c.clip();
    for (let j = 0; j < 35; j++) {
      c.beginPath();
      c.moveTo(518, 621);
      c.lineTo(500 - j * 51, -140);
      c.strokeStyle = j % 4 ? '#c99a5b64' : '#cc995d';
      c.stroke();
      c.beginPath();
      c.moveTo(518, 635);
      c.lineTo(500 - j * 51, 1620);
      c.stroke();
    }
    c.restore();
    noise(c, w, h, 17);
  });
  const leaves = [];
  for (let side of [-1, 1]) {
    const leaf = new T.Group();
    portal.add(leaf);
    leaves.push(leaf);
    box(leaf, dark, 0, 1.33, 0.076, 0.94, 2.65, 0.115);
    const face = board(leaf, lit(leafMap), 0, 1.33, 0.139, 0.94, 2.643);
    face.scale.x *= -side;
    face.material.side = T.DoubleSide;
    const innerFace = board(leaf, dark, 0, 1.33, 0.01, 0.94, 2.643);
    innerFace.rotation.y = Math.PI;
    innerFace.scale.x *= -side;
    box(leaf, brass, -side * 0.462, 1.33, 0.08, 0.016, 2.64, 0.16);
    for (let z of [-0.06, 0.215]) {
      for (let y of [0.883, 1.447]) box(leaf, bronze, -side * 0.335, y, z, 0.096, 0.078, 0.175);
      const bar = object(
        leaf,
        new T.CylinderGeometry(0.022, 0.022, 1, 24),
        brass,
        -side * 0.335,
        1.16,
        z + (z < 0 ? -0.092 : 0.092),
        1,
        0.78,
        1,
      );
      bar.material = standard(0xfada94, { metalness: 0.27, roughness: 0.25 });
    }
  }
  // Soft reflections on the floor and a woven crimson runner.
  const floor = texture(1536, 768, (c, w, h) => {
    c.fillStyle = '#161315';
    c.fillRect(0, 0, w, h);
    for (let i = -4; i <= 4; i++) {
      c.fillStyle = '#030204';
      c.fillRect(768 + 192 * i, 0, 2, h);
      c.fillRect(0, 192 * i, w, 2);
    }
    for (let side of [-1, 1])
      for (let d of [1.436, 3.825, 2.61]) {
        c.save();
        c.translate(768 + side * d * 128, 630);
        c.scale(d === 2.61 ? 0.66 : 0.38, 1.8);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 194);
        g.addColorStop(0, d === 2.61 ? '#a6412180' : '#ffb568ca');
        g.addColorStop(0.14, '#ffab5670');
        g.addColorStop(0.55, '#af62312a');
        g.addColorStop(1, '#5a211100');
        c.fillStyle = g;
        c.fillRect(-220, -400, 440, 800);
        c.restore();
      }
    c.fillStyle = '#601713';
    c.fillRect(636, 0, 264, h);
    c.fillStyle = '#d49f60';
    for (const u of [641, 647, 888, 894]) c.fillRect(u, 0, 2, h);
    noise(c, w, h, 28);
  });
  board(foyer, lit(floor), 0, 0.001, 4.8, 12, 9.6).rotation.x = -Math.PI / 2;
  box(foyer, ink, 0, 4.1, 5, 14, 0.15, 10);
  for (const side of [-1, 1]) box(foyer, gold, side * 1.42, 4.01, 5, 0.026, 0.03, 10);
  // The auditorium sees the opposite side of the same doors.
  for (const side of [-1, 1]) {
    box(inner, bronze, 0.965 * side, 1.34, -0.06, 0.084, 2.72, 0.18);
    box(inner, gold, 0.932 * side, 1.34, -0.161, 0.017, 2.67, 0.045);
  }
  box(inner, brass, 0, 2.703, -0.08, 2.02, 0.084, 0.17);
  const exitSign = texture(512, 156, (c, w, h) => {
    c.fillStyle = '#193d31';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#dbffe4';
    c.lineWidth = 5;
    c.strokeRect(5, 5, w - 10, h - 10);
    c.fillStyle = '#ecfff3';
    c.textAlign = 'center';
    c.font = 'bold 88px Arial';
    c.fillText('ÇIKIŞ', 256, 104);
  });
  // Locate the exit marker on the lintel, clear of the low passage ceiling.
  board(inner, lit(exitSign), 0, 3.006, -2.578, 0.98, 0.3).rotation.y = Math.PI;
  halo(inner, 0, 3.006, -2.59, 1.9, 0.72, 0.15).rotation.y = Math.PI;
  const threshold = halo(inner, 0, 0.008, -0.9, 2.54, 3.36, 0.29);
  threshold.rotation.x = -Math.PI / 2;
  // Warm inviting glow seam that appears when the doors slightly part on hover.
  const seamGlow = halo(foyer, 0, 1.34, 0.18, 0.42, 2.75, 0);
  const hit = box(inner, basic(0, { visible: false }), 0, 1.51, -0.18, 2, 3.05, 0.18);
  const foyerHit = box(foyer, basic(0, { visible: false }), 0, 1.4, 0.25, 2.1, 2.8, 0.3);
  function open(t) {
    leaves.forEach((leaf, i) => (leaf.position.x = (i ? 1 : -1) * (0.471 + t * 0.99)));
  }
  function peek(t) {
    open(t * 0.115);
    seamGlow.material.opacity = t * 0.72;
    seamGlow.scale.x = 0.25 + t * 0.65;
    threshold.material.opacity = 0.29 + t * 0.35;
  }
  function pulse(now, isReduced) {
    const s = isReduced ? 0 : now * 0.0014;
    for (const h of sconceHalos) {
      h.mesh.material.opacity = h.base * (0.93 + 0.07 * Math.sin(s + h.phase));
    }
  }
  open(0);
  return { foyer, portal, open, peek, pulse, hit, foyerHit, x: portal.position.x, z: portal.position.z };
}
