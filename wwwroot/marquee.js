// Original landscape artwork for the five films. Every frame is painted locally.
const covers = [];
export function landscape(id) {
  if (covers[id]) return covers[id];
  const el = document.createElement('canvas'),
    w = 1800,
    h = 980;
  el.width = w;
  el.height = h;
  const c = el.getContext('2d', { willReadFrequently: true });
  let seed = 19407 + id * 503;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const noise = Float32Array.from({ length: 65536 }, () => rand());
  function sample(x, y) {
    let i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j;
    u *= u * (3 - 2 * u);
    v *= v * (3 - 2 * v);
    const a = (i + j * 256) & 65535;
    return (
      (noise[a] * (1 - u) + noise[(a + 1) & 65535] * u) * (1 - v) +
      (noise[(a + 256) & 65535] * (1 - u) + noise[(a + 257) & 65535] * u) * v
    );
  }
  const palette = [
    ['#0b0b17', '#381528', '#ee4722', '#ffb057', '#4d151d'],
    ['#081c26', '#345460', '#88aeb1', '#fae8ba', '#184452'],
    ['#241932', '#624867', '#ee805a', '#ffe099', '#6b3553'],
    ['#0a091c', '#301262', '#ff2171', '#ff7e7d', '#30134c'],
    ['#041e28', '#096364', '#58bea1', '#ffe4a0', '#104650'],
  ][id];
  const [night, dusk, sky, light, peak] = palette;
  const disc = (x, y, r, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const ramp = (g, stops) => {
    stops.forEach(([k, v]) => g.addColorStop(k, v));
    return g;
  };
  const X = 1280,
    Y = 369,
    R = [293, 121, 144, 219, 184][id];
  c.fillStyle = ramp(c.createLinearGradient(0, 0, 0, h), [
    [0, night],
    [0.29, dusk],
    [0.57, sky],
    [0.69, light],
    [1, night],
  ]);
  c.fillRect(0, 0, w, h);
  c.fillStyle = ramp(c.createRadialGradient(X, Y + 111, R * 0.5, X, Y, 775), [
    [0, light],
    [0.28, sky + 'ec'],
    [0.6, sky + '48'],
    [1, 'transparent'],
  ]);
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 1850; i++) {
    const x = rand() * w,
      y = rand() * 543,
      r = rand() ** 6;
    c.globalAlpha = rand() * 0.94;
    disc(x, y, 0.32 + r * 1.15, '#fff4d5');
    if (r > 0.985) {
      c.fillRect(x - 4, y - 0.35, 8, 0.7);
      c.fillRect(x - 0.35, y - 4, 0.7, 8);
    }
  }
  c.globalAlpha = 1;
  c.shadowBlur = 65;
  c.shadowColor = light;
  disc(X, Y, R, light);
  c.shadowBlur = 0;
  if (id === 0) {
    const p = ramp(c.createRadialGradient(X - 52, Y - 105, 116, X - 43, Y - 66, 389), [
      [0, '#130f1a'],
      [0.53, '#21101c'],
      [0.81, '#601521'],
      [1, '#fa4615'],
    ]);
    disc(X - 3, Y - 5, R - 1, p);
    const flare = ramp(c.createRadialGradient(X + 261, Y + 128, 3, X + 261, Y + 128, 206), [
      [0, '#fffbe5'],
      [0.08, '#ffbe56'],
      [0.28, '#ff562378'],
      [1, 'transparent'],
    ]);
    disc(X + 261, Y + 128, 206, flare);
    c.save();
    c.translate(X, Y + 36);
    c.rotate(-0.23);
    for (let j = 0; j < 118; j++) {
      c.beginPath();
      c.ellipse(0, 0, 534 + rand() * 74, 43 + j * 0.119, 0, 0, Math.PI);
      c.strokeStyle = 'rgba(255,171,91,' + (0.021 + rand() * 0.053) + ')';
      c.stroke();
    }
    c.restore();
  }
  if (id === 4) disc(X + 56, Y - 44, R - 3, '#12404a');
  if (id === 3)
    for (let i = 0; i < 21; i++) {
      c.fillStyle = dusk;
      c.fillRect(X - R, 295 + i * 15, R * 2, 1 + i * 0.39);
    }
  // Ridged noise produces wisps of dusty atmosphere across the horizon.
  const pixels = c.getImageData(0, 0, w, 690),
    buf = pixels.data;
  for (let y = 0; y < 690; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      let u = x * 0.004,
        v = y * 0.012 + 0.5 * sample(x * 0.007, y * 0.009),
        b = 0;
      for (let f = 1; f <= 32; f *= 2) b += (sample(u * f, v * f) - 0.5) / f ** 0.73;
      let inside = id === 0 && (x - X) ** 2 + (y - Y) ** 2 < (R - 6) ** 2;
      const k = (inside ? 14 : 46) + Math.max(0, y - 390) * 0.25;
      const s = b * k + 18 * (rand() - 0.5);
      buf[i] += s;
      buf[i + 1] += s * 0.76;
      buf[i + 2] += s * 0.64;
    }
  c.putImageData(pixels, 0, 0);
  const pine = (x, y, size) => {
    c.beginPath();
    c.moveTo(x, y - size);
    for (let sign of [1, -1]) {
      for (let j = 1; j < 12; j++) {
        const a = sign === 1 ? j : 12 - j;
        c.lineTo(x + sign * (a + rand() * 3) * size * 0.014, y - size + (a * size) / 11);
        c.lineTo(x + sign * a * size * 0.005, y - size + ((a - 0.65) * size) / 11);
      }
      if (sign === 1) c.lineTo(x, y + 4);
    }
    c.fill();
  };
  if (id === 2 || id === 3) {
    for (let j = 0; j < 4; j++) {
      c.fillStyle = j === 3 ? night : peak;
      c.globalAlpha = 0.44 + 0.16 * j;
      for (let x = 0; x < w; ) {
        let bw = 12 + rand() * 53,
          bh = 58 + rand() * (id === 3 ? 298 : 132) + Math.abs(1280 - x) * 0.23 - 35 * j;
        c.fillRect(x, 674 - bh, bw, bh);
        for (let k = 0; k < bh; k += 12)
          if (rand() < 0.75) {
            c.fillStyle = rand() < 0.4 ? light : sky;
            c.fillRect(x + 4, 676 - bh + k, rand() * (bw - 5), 2);
            c.fillStyle = j === 3 ? night : peak;
          }
        if (id === 2 && rand() > 0.83) {
          disc(x + bw * 0.5, 674 - bh, bw * 0.44, peak);
          c.fillRect(x + bw, 612 - bh, 4, 76);
        }
        x += bw + 1;
      }
    }
    c.globalAlpha = 1;
    if (id === 2) {
      c.fillStyle = night;
      c.fillRect(1112, 591, 308, 47);
      c.fillRect(1147, 552, 226, 34);
      c.fillRect(1222, 500, 24, 57);
      for (let k = 0; k < 11; k++) {
        c.fillStyle = light;
        c.fillRect(1153 + 20 * k, 562, 14, 10);
      }
      for (let j = 0; j < 42; j++) {
        const x = 1030 + rand() * 525,
          y = 175 + rand() * 186;
        c.strokeStyle = night;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(x - 10, y - 5);
        c.lineTo(x, y);
        c.lineTo(x + 9, y - 7);
        c.stroke();
      }
    }
  } else {
    for (let layer = 0; layer < 6; layer++) {
      c.fillStyle = layer < 3 ? peak : night;
      c.globalAlpha = 0.35 + layer * 0.12;
      for (let x = 0; x < w; x++) {
        const edge = Math.abs(x - X) / 600;
        let y = 536 + layer * 43 - edge * 138;
        for (let j = 1; j < 256; j *= 2) y += ((sample((x * j) / 245, layer * 4.2) - 0.5) * 139) / j ** 0.84;
        if (layer === 5) y = 671 + Math.abs(x - X) * 0.26 + sample(x * 0.03, 41) * 22 + rand() * 7;
        c.fillRect(x, y, 1, h - y + 1);
        if ((id === 1 || id === 4) && x % 7 === 0 && layer > 0)
          pine(x, y + 15, 22 + rand() * (layer * 31 + 36));
      }
    }
    c.globalAlpha = 1;
    if (id === 0) {
      // Lone explorer with helmet, pack, boots and a warm rim on the suit.
      c.save();
      c.translate(1284, 689);
      c.rotate(0.025);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      function stroke(a, b, x, y, r, tone) {
        c.strokeStyle = tone;
        c.lineWidth = r;
        c.beginPath();
        c.moveTo(a, b);
        c.lineTo(x, y);
        c.stroke();
      }
      for (const side of [-1, 1]) {
        stroke(6 * side, -29, 9 * side, -5, 8, night);
        stroke(9 * side, -6, 12 * side, -4, 7, night);
        stroke(10 * side, -56, 16 * side, -31, 7, night);
        stroke(15 * side, -39, 16 * side, -32, 8, night);
      }
      stroke(0, -53, 0, -28, 22, night);
      disc(0, -69, 10, night);
      stroke(-11, -60, 10, -60, 5, night);
      c.fillStyle = '#2b1a26';
      c.fillRect(-9, -58, 18, 23);
      c.fillStyle = '#cf6844';
      c.fillRect(7, -56, 1, 17);
      c.fillRect(3, -74, 4, 1);
      stroke(-8, -57, -9, -83, 1, night);
      stroke(14, -55, 17, -41, 1.4, light);
      c.restore();
      for (let j = 0; j < 190; j++) disc(920 + rand() * 720, 515 + rand() * 231, rand() * 1.8, '#ff7e3866');
    }
    if (id === 4)
      for (let j = 0; j < 108; j++) {
        c.shadowBlur = 15;
        c.shadowColor = light;
        disc(887 + rand() * 860, 325 + rand() * 421, rand() * 4, light);
      }
  }
  c.shadowBlur = 0;
  return (covers[id] = el.toDataURL('image/jpeg', 0.93));
}
