// Procedural poster series. No photos or remote artwork.
const cache = [];
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function grain(x, w, h) {
  const a = x.getImageData(0, 0, w, h);
  for (let i = 0; i < a.data.length; i += 4) {
    const n = Math.random() * 48 - 24;
    for (let j = 0; j < 3; j++) a.data[i + j] += n;
  }
  x.putImageData(a, 0, 0);
}
const film = canvas(150, 150);
film.getContext('2d').fillRect(0, 0, 150, 150);
grain(film.getContext('2d'), 150, 150);
document.querySelector('#grain').style.backgroundImage = 'url(' + film.toDataURL() + ')';
export function poster(m) {
  return `/posters/${m.id}.jpg?v=1`;
}

// QR version 1-L, byte mode, fixed mask 0. The 15 ASCII characters fit in 19 data words.
function qr(text) {
  const bits = [];
  const write = (value, n) => {
    for (let i = n - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  write(4, 4);
  write(text.length, 8);
  for (let c of text) write(c.charCodeAt(0), 8);
  write(0, 4);
  for (let i = 0; bits.length < 152; i++) write(i % 2 ? 17 : 236, 8);
  const words = Array.from({ length: 19 }, (_, i) =>
    bits.slice(i * 8, i * 8 + 8).reduce((a, b) => a * 2 + b, 0),
  );
  // Reed-Solomon error correction for the seven check words.
  function product(a, b) {
    let p = 0;
    while (b) {
      if (b & 1) p ^= a;
      b >>= 1;
      a <<= 1;
      if (a & 256) a ^= 0x11d;
    }
    return p;
  }
  const rem = Array(7).fill(0);
  for (let word of words) {
    const lead = word ^ rem.shift();
    rem.push(0);
    [127, 122, 154, 164, 11, 68, 117].forEach((v, i) => (rem[i] ^= product(v, lead)));
  }
  rem.forEach((v) => write(v, 8));
  const q = Array.from({ length: 21 }, () => Array(21).fill(null));
  for (let [x, y] of [
    [3, 3],
    [17, 3],
    [3, 17],
  ]) {
    for (let j = -4; j <= 4; j++)
      for (let i = -4; i <= 4; i++) {
        const r = Math.max(Math.abs(i), Math.abs(j));
        if (q[y + j]?.[x + i] === null) q[y + j][x + i] = +(r !== 2 && r !== 4);
      }
  }
  for (let i = 8; i < 13; i++) q[i][6] = q[6][i] = 1 - (i % 2);
  const format = (i) => (0x77c4 >> i) & 1;
  for (let i = 0; i < 15; i++) {
    if (i < 8) q[i < 6 ? i : i + 1][8] = format(i);
    else q[8][i === 8 ? 7 : 14 - i] = format(i);
    if (i < 8) q[8][20 - i] = format(i);
    else q[6 + i][8] = format(i);
  }
  q[13][8] = 1;
  let k = 0,
    dir = -1;
  for (let right = 20; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let j = 0; j < 21; j++)
      for (let col = right; col >= right - 1; col--) {
        const row = dir === -1 ? 20 - j : j;
        if (q[row][col] === null) q[row][col] = bits[k++] ^ +((row + col) % 2 === 0);
      }
    dir = -dir;
  }
  return q;
}
export function generateTicket(c, t, date, total) {
  c.width = 900;
  c.height = 950;
  const x = c.getContext('2d');
  x.fillStyle = '#f5ecdc';
  x.fillRect(0, 0, 900, 950);
  const text = (v, a, b, font, color = '#251817', maxW) => {
    x.fillStyle = color;
    x.font = font;
    if (maxW) x.fillText(v, a, b, maxW);
    else x.fillText(v, a, b);
  };
  const g = x.createLinearGradient(0, 0, 900, 260);
  g.addColorStop(0, '#211119');
  g.addColorStop(1, '#922d1e');
  x.fillStyle = g;
  x.fillRect(0, 0, 900, 245);
  x.strokeStyle = '#ffdc9733';
  x.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    x.beginPath();
    x.arc(850, 245, 48 + i * 13, 0, Math.PI * 2);
    x.stroke();
  }
  text('Lumière', 55, 75, '44px Georgia', '#eed4a5');
  text(t.title, 55, 183, t.title.length > 20 ? 'bold 50px Georgia' : 'bold 70px Georgia', '#fff4df', 790);
  text('TARİH VE SAAT', 55, 320, 'bold 23px Arial');
  text(date, 55, 375, 'bold 38px Arial');
  text('SALON', 628, 320, 'bold 23px Arial');
  text(t.show.hall, 628, 375, 'bold 38px Arial');
  text('KOLTUKLAR', 55, 461, 'bold 23px Arial');
  text(t.seats.join('  '), 55, 518, 'bold 34px Arial');
  text('TOPLAM', 628, 461, 'bold 23px Arial');
  text(total, 628, 518, 'bold 34px Arial');
  x.strokeStyle = '#9c8679';
  x.setLineDash([13, 13]);
  x.beginPath();
  x.moveTo(0, 590);
  x.lineTo(900, 590);
  x.stroke();
  text('REZERVASYON KODU', 55, 705, 'bold 23px Arial');
  text(t.code, 55, 773, 'bold 40px monospace');
  text('DEMO BİLET · GİRİŞ İÇİN GEÇERSİZDİR', 55, 858, '21px Arial');
  x.fillStyle = 'white';
  x.fillRect(568, 625, 290, 290);
  x.fillStyle = '#110e10';
  qr(t.code).forEach((row, j) =>
    row.forEach((v, i) => {
      if (v) x.fillRect(608 + 10 * i, 665 + 10 * j, 10, 10);
    }),
  );
}
