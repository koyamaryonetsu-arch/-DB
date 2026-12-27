// 段の 高い 職業の 技の、少し ごうかな 見た目（data/job-tier.js の glow: 1 上級 … 金の ふちの 輪・2 超級 … 光の すじも・3 伝説と 幻 … 金の 星も）。数は 少しだけ（重く しない）
import { save, star } from './famact-art.js';

const TAU = Math.PI * 2, out = (u) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;
export const EDGE = [null, ['#ffffff', '#dfe9ff'], ['#fffbe0', '#ffd84a'], ['#fff6d8', '#ffb43a']]; // 名前の 帯の ふち [明るい 色, おもな 色]
// 使った 人の 足もと（はじめの 0.7秒）
export function tierGlow(x, q, u) {
  const n = q.T.glow, k = u / 700, C = EDGE[n]; if (k >= 1) return;
  const a = 1 - k, X = q.x, Y = q.y;
  x.lineWidth = 0.12; for (let i = 0; i < n; i++) { const e = out(k * 1.5 - i * 0.16); if (e <= 0) continue; x.globalAlpha = a * 0.95; x.strokeStyle = C[i % 2]; x.beginPath(); x.ellipse(X, Y - 0.05, 0.6 + (2.6 + i * 0.5) * e, 0.18 + 0.6 * e, 0, 0, TAU); x.stroke(); }
  if (n > 1) for (let i = 0, m = save.q > 1 ? 5 : 9; i < m; i++) { const r = Math.PI * (1.08 + (0.84 * i) / (m - 1)), l = (2.4 + (i % 2) * 1.1) * out(k * 1.8), w = 0.05 + 0.05 * a; x.globalAlpha = a * 0.55; x.fillStyle = C[i % 2]; const c = Math.cos(r), s = Math.sin(r); x.beginPath(); x.moveTo(X + c * 0.7, Y - 0.9 + s * 0.7); x.lineTo(X + Math.cos(r - w) * l * 1.5, Y - 0.9 + Math.sin(r - w) * l * 1.5); x.lineTo(X + Math.cos(r + w) * l * 1.5, Y - 0.9 + Math.sin(r + w) * l * 1.5); x.fill(); }
  if (n > 2) for (let i = 0; i < 6; i++) { const r = (i / 6) * TAU + u / 420, d = 0.9 + 1.5 * out(k * 1.4); x.globalAlpha = a; star(x, X + Math.cos(r) * d, Y - 1 + Math.sin(r) * d * 0.7, 0.24 * (0.5 + a * 0.5), u / 130 + i, C[i % 2], 5, 0.5); }
  x.globalAlpha = 1;
}
