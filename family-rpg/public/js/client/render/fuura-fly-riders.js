// 「フウラと飛ぶ」の 背の 鞍と 家族（後ろ姿で 前後に ならんで 座る）
import { cl, mix } from './tennis-kit.js';
import { collarAt, tiltOf } from './fuura-fly-bird.js';

const { sin, cos } = Math, TAU = Math.PI * 2, DOT = 0.0272, CROP = 2.2; // 主人公の 1ドットは 何マスか・鞍に かくれる 足の 高さ（ドット）
// 席 [横, 高さ, 前]: 手綱の 人は いちばん 前。うしろは 2人ずつ
const ROWS = { 1: [[0, 0.44]], 2: [[0, 0.54], [0, -0.2]], 3: [[0, 0.56], [-0.215, -0.16], [0.215, -0.16]], 4: [[0, 0.6], [-0.215, -0.11], [0.215, -0.11], [0, -0.82]], 5: [[0, 0.6], [-0.215, -0.11], [0.215, -0.11], [-0.205, -0.82], [0.205, -0.82]] };
const top = (x, z) => 0.4 * Math.sqrt(Math.max(0.1, 1 - (x / 0.62) ** 2)) * (z < -0.3 ? 1 - (-0.3 - z) * 0.45 : 1) - 0.02; // 背の 高さ
export const seats = (n) => (ROWS[Math.min(5, Math.max(1, n))] || ROWS[5]).map(([x, z]) => [x, top(x, z) + 0.05, z]);

function saddle(c, P, S, U) { // 影 → 布（背に そう・角は まるい）→ 金の ふち → 縫い目
  const z0 = S[0][2] + 0.3, z1 = Math.min(...S.map((q) => q[2])) - 0.26, m = (z0 + z1) / 2, hz = (z0 - z1) / 2, side = (w, d) => { const l = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, q = 0.42, x = Math.sign(cos(a)) * Math.abs(cos(a)) ** q * (w - d), z = m + Math.sign(sin(a)) * Math.abs(sin(a)) ** q * (hz - d), k = 1 - 0.14 * cl((m - z) / hz) ; l.push(P([x * k, top(x * k, z) + 0.012, z])); } return l; };
  const fill = (l, col) => { c.fillStyle = col; c.beginPath(); for (const p of l) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); }, a = P([-0.44, 0.25, m]), b = P([0.44, 0.25, m]), g = (...q) => { const e = c.createLinearGradient(a[0], a[1], b[0], b[1]); q.forEach(([k, v]) => e.addColorStop(k, v)); return e; };
  c.save(); c.translate(U * 0.014, U * 0.034); fill(side(0.44, -0.01), 'rgba(34,42,86,.34)'); c.restore();
  fill(side(0.43, 0), g([0, '#ffdf9c'], [0.35, '#c4903f'], [1, '#6e5038'])); fill(side(0.43, 0.03), g([0, '#d9687a'], [0.16, '#b44c62'], [0.55, '#8a3a56'], [0.86, '#5c2a4c'], [1, '#43224a'])); c.lineWidth = Math.max(0.5, U * 0.006); c.strokeStyle = 'rgba(250,214,150,.5)'; c.beginPath(); for (const p of side(0.43, 0.068)) c.lineTo(p[0], p[1]); c.closePath(); c.stroke();
}
// l … [{ f 後ろ姿の コマ { cv, w, h, ax, ay }, sw 0〜1 打つ 動きの 進み（なければ なし）, id }]。はじめの 人が 手綱
export function drawRiders(c, U, P, l, { t = 0, roll = 0, ruf = 0, yaw = 0 } = {}) {
  if (!l.length) return; const S = seats(l.length); saddle(c, P, S, U); const list = l.map((o, k) => [o, S[k] || S[S.length - 1], k]).sort((a, b) => b[1][2] - a[1][2]);
  for (const [o, s, k] of list) {
    const p = P(s), d = p[2] * DOT, bob = sin(t / 260 + o.id * 2) * 0.22, f = o.f, oval = (x, y, w, h, col, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x * d, y * d, w * d, h * d, a, 0, TAU); c.fill(); };
    c.save(); c.translate(p[0], p[1]); c.rotate(tiltOf(roll));
    oval(0.9, 1.5, 7.2, 2.8, 'rgba(24,14,44,.42)'); for (const q of [-1, 1]) { oval(q * 4.4, 0.4, 2.5, 1.5, '#251a30', q * 0.7); oval(q * 4.2, 0, 2, 1.1, q < 0 ? '#7c5a4a' : '#4c3a46', q * 0.7); } // 左右へ ひらいた 足
    if (!k) { const y = -5.6; for (const [w, col] of [[1.1, '#2c1b22'], [0.6, '#c08450']]) { c.strokeStyle = col; c.lineWidth = Math.max(0.7, d * w); c.lineCap = 'round'; for (const q of [-1, 1]) { const e = P(collarAt(yaw, q)), a = -tiltOf(roll), ex = (e[0] - p[0]) * cos(a) - (e[1] - p[1]) * sin(a), ey = (e[0] - p[0]) * sin(a) + (e[1] - p[1]) * cos(a); c.beginPath(); c.moveTo(q * d * 5.2, y * d); c.quadraticCurveTo(q * d * 6.6 + ex * 0.3, mix(y * d, ey, 0.4), ex, ey); c.stroke(); } } }
    if (f?.cv) { // 横に 切って 貼る: 肩から 下の 服・髪が 風で ゆれる。足は 左右へ ひらいて 鞍に かくれる
      const H = f.ay - CROP, n = 22, kx = f.cv.width / f.w, ky = f.cv.height / f.h; c.save(); c.translate(0, bob * d); c.rotate(-roll * 0.12);
      for (let i = 0; i < n; i++) { const y0 = (H * i) / n, h = H / n, u = i / n, free = cl((u - 0.34) / 0.5), hem = free * free, w = (sin(t / 120 - u * 7 + o.id * 1.7) * 0.42 + sin(t / 53 - u * 11 + o.id) * 0.2) * (0.5 + ruf) * free, wide = 1 + hem * 0.1 + sin(t / 150 - u * 6 + o.id) * 0.03 * free; c.drawImage(f.cv, 0, y0 * ky, f.w * kx, h * ky + 1, (-f.ax * wide + w) * d, (y0 - H) * d, f.w * wide * d, h * d + 0.6); }
      c.restore();
    }
    oval(0, 1.5, 5.6, 1.9, k ? '#4a2342' : '#5e3f22'); oval(-0.5, 1.1, 5, 1.35, k ? '#a34a64' : '#c4933e'); oval(-1.2, 0.8, 3.2, 0.6, k ? 'rgba(240,150,150,.45)' : 'rgba(255,232,170,.6)');
    c.restore();
  }
}
