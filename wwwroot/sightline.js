// Real 3D sightline geometry analysis.
// Coordinates match hall.js exactly: rise = 0.4m, rowZ = -5.65 + row * 1.66,
// colX = (col - 5.5) * 1.19, eyeHeight = rowY + 1.295, screen center = (0, 4.63, -12.5), width = 14m.

const RISE = 0.4;
const SCREEN_Y = 4.63;
const SCREEN_Z = -12.5;
const SCREEN_HALF_W = 7.0;

function eyePosition(seat) {
  return {
    x: (seat.col - 5.5) * 1.19,
    y: seat.row * RISE + 1.295,
    z: -5.65 + seat.row * 1.66 - 0.066,
  };
}

export function analyzeSeat(seat) {
  const eye = eyePosition(seat);
  const dx = -eye.x;
  const dy = SCREEN_Y - eye.y;
  const dz = SCREEN_Z - eye.z;
  const planarDist = Math.hypot(dx, dz);
  const distance = Math.hypot(dx, dy, dz);

  // Vertical neck tilt angle toward screen center (degrees).
  const neckAngle = Math.round((Math.atan2(dy, planarDist) * 180) / Math.PI);

  // Horizontal viewing angle (FOV) subtended by the 14m screen from this seat.
  const lx = -SCREEN_HALF_W - eye.x;
  const rx = SCREEN_HALF_W - eye.x;
  const dot = lx * rx + dz * dz;
  const denom = Math.hypot(lx, dz) * Math.hypot(rx, dz);
  const horizontalFov = Math.round((Math.acos(Math.max(-1, Math.min(1, dot / denom))) * 180) / Math.PI);

  // Off-axis deviation from center line (degrees).
  const offsetAngle = Math.round((Math.atan2(Math.abs(eye.x), Math.abs(dz)) * 180) / Math.PI);

  // Comfort score (0-100): THX/SMPTE ideal ~38-46 deg HFOV, gentle vertical angle (<10 deg), low offset.
  const fovPenalty = Math.abs(horizontalFov - 42) * 0.95;
  const neckPenalty = Math.max(0, Math.abs(neckAngle) - 6) * 1.85;
  const offsetPenalty = offsetAngle * 1.25;
  const score = Math.round(Math.max(48, Math.min(99, 100 - fovPenalty - neckPenalty - offsetPenalty)));

  let label = 'Dengeli Görüş';
  let tone = 'good';
  if (score >= 91) {
    label = 'İdeal Merkez';
    tone = 'ideal';
  } else if (seat.row <= 1) {
    label = offsetAngle > 16 ? 'Ön Yan Açı' : 'Yakın ve Geniş';
    tone = 'close';
  } else if (seat.row === 8) {
    label = offsetAngle > 12 ? 'VIP Yan Panoramik' : 'VIP Panoramik';
    tone = 'vip';
  } else if (offsetAngle >= 17) {
    label = 'Yan Açı';
    tone = 'side';
  } else if (seat.row >= 6) {
    label = 'Geniş Panoramik';
    tone = 'good';
  } else {
    label = 'Sinematik Odak';
    tone = 'ideal';
  }

  let acoustic = 'Dengeli Çevre';
  if (seat.row >= 3 && seat.row <= 6 && offsetAngle <= 12) acoustic = 'Atmos Odak';
  else if (seat.row <= 2) acoustic = 'Ön Sahne';
  else if (seat.row >= 7) acoustic = 'Arka Çevre';

  return {
    distance: distance.toFixed(1),
    neckAngle,
    horizontalFov,
    offsetAngle,
    score,
    label,
    tone,
    acoustic,
  };
}
