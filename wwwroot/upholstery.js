import * as T from 'three';

// A subdivided box with a rounded profile and extra padding near the bolsters.
// Edge normals are shared across UV seams to keep reflections continuous.
export function upholstered(width, height, depth, radius, kind) {
  const seat = kind === 'seat',
    head = kind === 'head',
    back = kind === 'back';
  const geo = new T.BoxGeometry(2, 2, 2, 16, seat ? 4 : 9, seat ? 11 : 5);
  const p = geo.attributes.position;
  const groups = new Map(),
    colors = [];
  const soft = (v) => Math.sign(v) * Math.pow(Math.abs(v), 5);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i),
      v = p.getY(i),
      w = p.getZ(i);
    const key = [u, v, w].join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
    const round = new T.Vector3(soft(u), soft(v), soft(w)).normalize().multiplyScalar(radius);
    let x = u * (width / 2 - radius) + round.x,
      y = v * (height / 2 - radius) + round.y,
      z = w * (depth / 2 - radius) + round.z;
    const a = Math.abs(u),
      b = 1 - v * v,
      edge = 1 - u * u;
    let ao = 1,
      flute = Math.exp(-Math.pow((a - 0.625) * 17, 2));
    if (head || back) {
      const push = head ? 0.038 : 0.047;
      z += w * push * edge * b;
      z -= u * u * (head ? 0.044 : 0.092);
      y += edge * (head ? 0.012 : 0.022) * v;
      x *= 1 + (head ? 0.022 : -0.033) * v;
      if (w < 0) {
        const tuck = flute * (head ? 0.017 : 0.022);
        z -= w * tuck * b;
        ao -= flute * 0.29;
        if (back) z -= 0.033 * (1 - v) * edge;
      }
      ao *= head ? 0.76 + 0.24 * v : 0.64 + 0.36 * v;
    } else {
      y += 0.041 * v * (1 - w * w) * edge + 0.03 * u * u;
      y -= 0.012 * flute * (1 - w * w);
      ao = (0.84 + 0.16 * v) * (1 - 0.22 * flute) * (1 - 0.44 * Math.max(w, 0) ** 2);
    }
    ao *= 1 - 0.24 * a ** 6;
    colors.push(ao, ao, ao);
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  const normals = geo.attributes.normal,
    n = new T.Vector3(),
    a = new T.Vector3();
  for (const group of groups.values()) {
    if (group.length === 1) continue;
    n.set(0, 0, 0);
    for (let i of group) n.add(a.fromBufferAttribute(normals, i));
    n.normalize();
    for (let i of group) normals.setXYZ(i, n.x, n.y, n.z);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return geo;
}

// Approximate the screen and ceiling strip reflections as soft area sources.
// The reflected vector is evaluated in world space after the leather bump map.
export function leatherFinish(material, strength = { value: 1 }) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.houseLight = strength;
    shader.fragmentShader =
      'uniform float houseLight;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 viewRay = normalize(vViewPosition);
      vec3 ray = inverseTransformDirection(reflect(-viewRay,normal), viewMatrix);
      float grazing=pow(1.0-clamp(dot(normal,viewRay),0.,1.),3.);
      float strip=exp(-pow(abs(ray.y-.71)*6.8,2.));
      float softbox=exp(-pow(abs(ray.y-.36)*3.6,2.))*smoothstep(.60,.98,-ray.z);
      float edgeLight=pow(abs(ray.x),9.)*smoothstep(-.1,.55,ray.y);
      vec3 shine=vec3(1.,.81,.72)*(strip*.060 + edgeLight*.091 + softbox*.084);
      outgoingLight+=houseLight*(shine*(.48+grazing*3.2)+vec3(.105,.066,.052)*grazing);
      #include <opaque_fragment>
    `,
      );
  };
  return strength;
}

// Continuous leather shell from the base to the crown. A separate inset pad
// is fitted to the front only, so the next row sees an unbroken back.
export function backShell() {
  const geo = new T.BoxGeometry(2, 2, 2, 20, 18, 6);
  const pos = geo.attributes.position,
    uv = geo.attributes.uv;
  const groups = new Map(),
    colors = [];
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i),
      v = pos.getY(i),
      w = pos.getZ(i);
    const key = [u, v, w].join();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
    // Map extra subdivisions toward the edges for a smooth shoulder silhouette.
    const X = 0.474 * Math.sin(u * Math.PI * 0.5),
      Y = 0.514 * Math.sin(v * Math.PI * 0.5),
      Z = 0.122 * w;
    const x = T.MathUtils.clamp(X, -0.387, 0.387),
      y = T.MathUtils.clamp(Y, -0.427, 0.427),
      z = T.MathUtils.clamp(Z, -0.035, 0.035);
    const n = new T.Vector3(X - x, Y - y, Z - z).normalize().multiplyScalar(0.087);
    const sx = (x + n.x) / 0.474,
      sy = (y + n.y) / 0.514;
    const shoulders = 1 - 0.057 * sy ** 2 + 0.028 * sy;
    const xx = (x + n.x) * shoulders;
    const yy = y + n.y - 0.034 * sx * sx * Math.max(0, sy);
    let zz = z + n.z - 0.042 * sx * sx;
    if (w < 0) {
      const side = Math.exp(-((Math.abs(sx) - 0.76) ** 2) * 33);
      zz -= 0.047 * (1 - sy * sy) + 0.057 * side * (1 - Math.abs(sy) ** 3);
    } else {
      zz += 0.022 * (1 - sx * sx) * (1 - sy * sy);
      zz += 0.0027 * Math.sin(sx * 17 + sy * 5) * Math.max(0, sy) ** 3;
    }
    pos.setXYZ(i, xx, yy, zz);
    uv.setXY(i, 0.5 + sx * 0.495, 0.5 + sy * 0.495);
    const ao = (0.69 + 0.31 * sy) * (1 - 0.27 * sx ** 6) * (w > 0 ? 0.78 : 1);
    colors.push(ao, ao, ao);
  }
  geo.computeVertexNormals();
  const norm = geo.attributes.normal;
  for (const points of groups.values()) {
    if (points.length === 1) continue;
    const n = new T.Vector3();
    for (const i of points) n.add(new T.Vector3().fromBufferAttribute(norm, i));
    n.normalize();
    for (const i of points) norm.setXYZ(i, n.x, n.y, n.z);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  return geo;
}

export function stitchedLeather(texture, noise) {
  return texture(1024, 1024, (c, w, h) => {
    c.fillStyle = '#e9e6e3';
    c.fillRect(0, 0, w, h);
    // Soft pressed channels, stitched twice around the top and side edges.
    function seam(t, color, line, dash = []) {
      c.strokeStyle = color;
      c.lineWidth = line;
      c.setLineDash(dash);
      c.beginPath();
      c.moveTo(70 + t, 1000);
      c.lineTo(70 + t, 161);
      c.quadraticCurveTo(70 + t, 72 + t, 160, 72 + t);
      c.lineTo(864, 72 + t);
      c.quadraticCurveTo(954 - t, 72 + t, 954 - t, 161);
      c.lineTo(954 - t, 1000);
      c.stroke();
    }
    seam(0, '#21151a30', 15);
    seam(1, '#241118b5', 4);
    seam(-6, '#fff6ec', 2, [8, 5]);
    seam(9, '#fff6ec', 2.3, [8, 5]);
    seam(11, '#321c2475', 1.45, [8, 5]);
    c.setLineDash([]);
    // A subtle debossed cinema fan, matching the foyer without bright lettering.
    for (let i = -2; i <= 2; i++) {
      c.save();
      c.translate(512, 246);
      c.rotate(i * 0.252);
      c.fillStyle = '#43292a84';
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-4, -49 + Math.abs(i) * 5);
      c.lineTo(4, -49 + Math.abs(i) * 5);
      c.fill();
      c.restore();
    }
    noise(c, w, h, 19);
  });
}
