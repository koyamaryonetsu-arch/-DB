// 第5部 第3章 第4幕「星の甲板」（第159回 土地の 絵の 係）※ ネタバレ注意
//   地図 c17d_deck（m.deck17）だけの 絵。マスの 絵では なく、船の 甲板を 1まいの 絵で かく（形は maps/c17d-rows.js の half17d）。c15b-view.js の Drift3D・drift2D から よぶ
//   おくから: 星の 空 → 下の 丸い 大地（白い 中に、よんだ 所だけ 家の 灯りの ように 色）→ 流れる 星 → 甲板（ふちの 手すりと 灯りも 絵の 中）。2.5D でも 4まいだけ
//   丸い 大地は、いつも カメラへ まっすぐ 向いた 板（まるく 見える）。ずっと 下に あるので、歩くと ゆっくり ずれる
import { makeCanvas } from './pixel.js';
import { DECK_C17D, half17d } from '../../shared/maps/c17d-rows.js';

export const U17D = 40, BOX17D = [4, 10, 27, 43]; // 1マスの ドット・絵の 左 上 右 下（マス）
const TAU = Math.PI * 2, LINE = '#2c2440', rnd = (i, s = 0) => { const v = Math.sin(i * 91.7 + s * 37.3 + 4.3) * 43758.5453; return v - Math.floor(v); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const glow = (g, x, y, a, b, c, k) => { g.save(); g.translate(x, y); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, `rgba(${c},${k})`); q.addColorStop(0.5, `rgba(${c},${k * 0.36})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); g.restore(); };
const curve = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); if (P.length === 2) g.lineTo(...P[1]); for (let i = 1; i < P.length - 1; i++) { const [a, b] = P[i], [d, e] = P[i + 1], z = i === P.length - 2; g.quadraticCurveTo(a, b, z ? d : (a + d) / 2, z ? e : (b + e) / 2); } g.stroke(); };
const star = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i & 1 ? r * 0.3 : r, a = i * TAU / 8; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.closePath(); g.fill(); };

// ═════ 甲板 ═════
const X = DECK_C17D.x, { y0: Y0, y1: Y1 } = DECK_C17D;
const EDGE = (() => { const l = []; for (let i = 0; i <= 160; i++) { const u = i / 160, y = Y0 + (Y1 - Y0) * (0.5 - 0.5 * Math.cos(u * Math.PI)); l.push([half17d(y), y]); } return l; })();
const hull = (g, d = 0, dy = 0) => { g.beginPath(); for (const [h, y] of EDGE) g.lineTo(X + Math.max(0, h + d), y + dy + (y < Y0 + 4 ? -d * 0.8 : y > Y1 - 2 ? d * 0.8 : 0)); for (const [h, y] of [...EDGE].reverse()) g.lineTo(X - Math.max(0, h + d), y + dy + (y < Y0 + 4 ? -d * 0.8 : y > Y1 - 2 ? d * 0.8 : 0)); g.closePath(); };
const moss = (g, x, y, r, i = 0) => { for (const [k, c] of [[1.1, '#2c4c40'], [1, '#54804c'], [0.8, '#74a45c'], [0.5, '#98c474']]) for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + rnd(i, j) * 0.7, q = r * (0.42 + rnd(i + j, 3) * 0.2); oval(g, x + Math.cos(a) * r * 0.52 - (1 - k) * r * 0.3, y + Math.sin(a) * r * 0.36 - (1 - k) * r * 0.34, q * k, q * k * 0.72, c); } for (let j = 0; j < 10; j++) oval(g, x + (rnd(i, j + 20) - 0.6) * r * 1.2, y + (rnd(i, j + 40) - 0.7) * r * 0.8, 0.045, 0.035, '#d4ecac'); };
const bloom = (g, x, y, r, c = '#ffffff') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; oval(g, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86, r * 0.72, r * 0.64, c); } oval(g, x, y, r * 0.6, r * 0.52, '#ffd04c'); };
let deck = null;
export function deckSheet17() {
  if (deck) return deck; const [x0, y0, x1, y1] = BOX17D, c = makeCanvas((x1 - x0) * U17D, (y1 - y0) * U17D), g = c.getContext('2d'); g.scale(U17D, U17D); g.translate(-x0, -y0); g.lineJoin = 'round';
  // 船の よこばら（甲板の 下に 見える 所）: にぶい 緑と クリーム色の 金ぞく・丸い まど・たれた こけ
  hull(g, 0.55, 2.7); g.strokeStyle = LINE; g.lineWidth = 0.2; g.stroke(); const b = g.createLinearGradient(0, 30, 0, 40.5); b.addColorStop(0, '#6c8878'); b.addColorStop(0.7, '#54706c'); b.addColorStop(1, '#3c5060'); g.fillStyle = b;
  for (let d = 2.7; d >= 0; d -= 0.15) { hull(g, 0.55, d); g.fill(); }
  g.save(); g.beginPath(); for (let d = 0; d <= 2.7; d += 0.3) for (const s of [1]) { void s; } hull(g, 0.55, 2.7); g.clip(); for (const [d, w, q] of [[0.85, 0.34, '#e4d8b4'], [0.98, 0.08, '#a89870'], [2.1, 0.1, 'rgba(200,220,196,0.4)']]) { hull(g, 0.55, d); g.strokeStyle = q; g.lineWidth = w; g.stroke(); }
  for (let i = -3; i <= 3; i++) { const x = X + i * 1.55, y = Y1 + 1.86 - Math.abs(i) ** 2.4 * 0.055; oval(g, x, y, 0.42, 0.36, LINE); oval(g, x, y, 0.35, 0.3, '#c8b488'); oval(g, x, y, 0.25, 0.21, '#ffd98c'); glow(g, x, y, 1.1, 0.9, '255,206,120', 0.55); } g.restore();
  // ふち（クリーム色の 金ぞくの わく）
  hull(g, 0.6); g.strokeStyle = LINE; g.lineWidth = 0.16; g.stroke(); g.fillStyle = '#c8bc98'; g.fill(); hull(g, 0.5); g.strokeStyle = '#f4ecd0'; g.lineWidth = 0.1; g.stroke(); hull(g, 0.22); g.strokeStyle = '#8c8468'; g.lineWidth = 0.1; g.stroke();
  for (let i = 0; i < EDGE.length; i += 5) { const [h, y] = EDGE[i]; for (const s of [-1, 1]) if (h > 1) { oval(g, X + s * (h + 0.38), y, 0.07, 0.06, '#7c745c'); oval(g, X + s * (h + 0.37), y - 0.015, 0.045, 0.04, '#fffbe8'); } }
  // 木の 板
  g.save(); hull(g, 0.12); g.clip(); const w = g.createLinearGradient(X - 7, Y0, X + 7, Y1); w.addColorStop(0, '#d8bc8c'); w.addColorStop(0.5, '#c8a878'); w.addColorStop(1, '#b08c68'); g.fillStyle = w; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  const P = 0.78; for (let i = -9; i < 9; i++) { const x = X + (i + 0.5) * P - P / 2; let y = Y0 - 1 - rnd(i + 20) * 3, n = 0; while (y < Y1 + 1) { const L = 3.2 + rnd(i * 7 + n, 5) * 2.4, v = rnd(i * 13 + n, 9); g.fillStyle = v > 0.72 ? 'rgba(255,238,200,0.3)' : v > 0.44 ? 'rgba(255,226,176,0.12)' : v > 0.2 ? 'rgba(116,76,64,0.1)' : 'rgba(96,60,64,0.2)'; g.fillRect(x, y, P, L);
      for (let j = 0; j < 4; j++) { const q = x + P * (0.16 + rnd(i * 5 + n, j + 11) * 0.68), t = y + 0.3 + rnd(i + n * 3, j + 15) * (L - 1.4); curve(g, [[q, t], [q + (rnd(j, i + 60) - 0.5) * 0.12, t + 0.5], [q, t + 0.7 + rnd(j + n, 17) * 0.7]], 0.026, 'rgba(120,80,60,0.38)'); }
      if (rnd(i * 3 + n, 21) > 0.7) { const q = x + P * 0.5, t = y + L * 0.5; oval(g, q, t, 0.1, 0.15, 'rgba(120,78,58,0.55)'); oval(g, q, t, 0.05, 0.08, 'rgba(90,54,48,0.6)'); }
      curve(g, [[x, y + L], [x + P, y + L]], 0.05, '#6c4c44'); curve(g, [[x + 0.03, y + L + 0.045], [x + P - 0.03, y + L + 0.045]], 0.026, 'rgba(255,240,206,0.7)'); for (const [a, e] of [[0.18, 0.16], [0.82, 0.16], [0.18, -0.16], [0.82, -0.16]]) { oval(g, x + P * a, y + L + e, 0.04, 0.034, '#7c5c48'); oval(g, x + P * a - 0.008, y + L + e - 0.01, 0.022, 0.018, '#f4e0b0'); } y += L; n++; }
    curve(g, [[x, Y0 - 1], [x, Y1 + 1]], 0.05, '#6c4c44'); curve(g, [[x + 0.045, Y0 - 1], [x + 0.045, Y1 + 1]], 0.026, 'rgba(255,240,206,0.55)'); }
  // ゆりかごの 下の 丸い 台: 星の もようと、金の 線。まわりに あたたかい 灯り
  const cy = 21.4; oval(g, X, cy, 3.56, 2.94, LINE); oval(g, X, cy, 3.48, 2.86, '#e8dcb8'); oval(g, X, cy, 3.3, 2.7, '#a8906c'); oval(g, X, cy, 3.22, 2.62, '#7c9c8c'); oval(g, X, cy, 2.9, 2.32, '#8cac98');
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; oval(g, X + Math.cos(a) * 3.08, cy + Math.sin(a) * 2.48, 0.055, 0.05, '#ffe8a8'); } for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; star(g, X + Math.cos(a) * 2.52, cy + Math.sin(a) * 1.98, 0.17, '#f8ecc0'); }
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; oval(g, X + Math.cos(a) * 3.39, cy + Math.sin(a) * 2.78, 0.12, 0.1, '#7c5434'); oval(g, X + Math.cos(a) * 3.39, cy + Math.sin(a) * 2.78, 0.085, 0.07, '#ffe0a0'); } glow(g, X, cy + 0.4, 5.4, 4.4, '255,206,130', 0.34);
  // のぼって きた 所: 丸い ふたと、小さな 敷物
  { const y = 33.6; oval(g, X, y, 1.5, 1.16, LINE); oval(g, X, y, 1.42, 1.08, '#e4d8b4'); oval(g, X, y, 1.22, 0.92, '#6c8878'); oval(g, X, y, 1.14, 0.85, '#7c9c88'); for (let i = -2; i <= 2; i++) curve(g, [[X - Math.sqrt(1 - (i / 3.2) ** 2) * 1, y + i * 0.28], [X + Math.sqrt(1 - (i / 3.2) ** 2) * 1, y + i * 0.28]], 0.06, i & 1 ? '#5c7868' : '#a8c4ac'); glow(g, X, y, 2.2, 1.7, '255,214,150', 0.26); }
  // ふちの うちがわの かげ・まん中の 明るさ
  for (const [q, a] of [[2.6, 0.07], [1.5, 0.09], [0.7, 0.13]]) { hull(g, 0.1); g.strokeStyle = `rgba(44,28,72,${a})`; g.lineWidth = q; g.stroke(); } glow(g, X - 0.6, 26, 5.6, 7, '255,240,206', 0.22);
  // こけ: ふちに そって。右の 船ばただけ とくに 厚い（字の かくれた 所）
  for (const [s, y, r, i] of [[-1, 17.6, 0.62, 1], [-1, 18.5, 0.44, 2], [1, 19, 0.5, 3], [-1, 22.4, 0.56, 4], [-1, 29.6, 0.8, 5], [-1, 30.8, 0.66, 6], [-1, 31.9, 0.9, 7], [1, 31.8, 0.72, 8], [1, 33, 0.6, 9], [-1, 33.4, 0.6, 10]]) moss(g, X + s * (half17d(y) - r * 0.3), y, r, i);
  g.restore(); for (let i = 0; i < 9; i++) moss(g, X + half17d(23.6 + i * 0.52) + 0.1 - rnd(i, 71) * 0.5, 23.4 + i * 0.5, 0.62 + rnd(i, 72) * 0.24, 20 + i);
  for (const [x, y, r] of [[-1, 17.2, 0.09], [-1, 30.2, 0.12], [-1, 31.4, 0.1], [-1, 32.2, 0.11], [1, 24, 0.1], [1, 25.6, 0.12], [1, 26.8, 0.1], [1, 31.6, 0.1]]) bloom(g, X + x * (half17d(y) - 0.45), y - 0.1, r, r > 0.11 ? '#ffe4ee' : '#ffffff');
  // 手すり（上から ななめに 見た 高さだけ 北へ ずらす）と、柱の 上の 丸い 灯り。うしろの まん中は あいて いる（船の 外から 見える 所）
  const H = 0.78, side = EDGE.filter(([, y]) => y <= Y1 - 0.9), rim = ([h, y], z) => [X + z * (h ? h + 0.34 : 0), y - (y < Y0 + 3 ? 0.2 : 0)], line17 = [...[...side].reverse().map((e) => rim(e, -1)), ...side.map((e) => rim(e, 1))];
  const rail = (dy, q, col) => { g.beginPath(); for (const [x, y] of line17) g.lineTo(x, y - dy); g.strokeStyle = col; g.lineWidth = q; g.stroke(); };
  g.lineCap = 'round'; for (const [dy, q] of [[H * 0.45, 0.1], [H, 0.17]]) { rail(dy, q + 0.11, LINE); rail(dy, q, '#b89468'); rail(dy + q * 0.22, q * 0.34, '#fce8bc'); }
  const posts = [[X, Y0 - 0.2]]; { let acc = 0; for (let i = 1; i < side.length; i++) { const [x, y] = rim(side[i], 1), [a, e] = rim(side[i - 1], 1); acc += Math.hypot(x - a, y - e); if (acc >= 2.05) { acc = 0; posts.push([x, y], [2 * X - x, y]); } } }
  for (const [x, Y] of posts.sort((a, e) => a[1] - e[1])) { for (const [q, col] of [[0.3, LINE], [0.2, '#c49c6c']]) curve(g, [[x, Y + 0.02], [x, Y - H - 0.12]], q, col); curve(g, [[x - 0.05, Y - 0.02], [x - 0.05, Y - H - 0.08]], 0.05, '#fce8bc'); glow(g, x, Y - H - 0.32, 0.95, 0.95, '255,214,138', 0.75); oval(g, x, Y - H - 0.32, 0.27, 0.27, '#7c5434'); oval(g, x, Y - H - 0.32, 0.215, 0.215, '#ffd98c'); oval(g, x - 0.05, Y - H - 0.38, 0.1, 0.09, '#fffbe4'); }
  return (deck = c);
}

// ═════ 下の 丸い 大地 ═════
//   k … 色の もどった ぶん（0 第4幕の はじめ: よんだ 所だけ 〜 1 ぜんぶ）。海岸（下の 左）から 順に ひろがる
export const PLACES17D = [[-0.36, 0.5, 'beach'], [-0.12, 0.3, 'camp'], [0.2, 0.36, 'river'], [0.52, 0.18, 'hill1'], [-0.56, 0.12, 'cave'], [-0.2, -0.12, 'valley1'], [0.24, -0.26, 'mt']];
const N = 640, C = N / 2, R = 268;
const COAST = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * TAU; return [a, 0.82 + Math.sin(a * 3 + 1.1) * 0.055 + Math.sin(a * 5 + 0.3) * 0.045 + Math.sin(a * 9 + 2) * 0.024 + (Math.abs(a - 2.3) < 0.36 ? -0.17 * (1 - Math.abs(a - 2.3) / 0.36) : 0)]; });
const land = (g, k = 1) => { g.beginPath(); COAST.forEach(([a, r], i) => { const [b, q] = COAST[(i + 1) % 60], x = Math.cos(a) * r * R * k, y = Math.sin(a) * r * R * k * 0.96, x2 = Math.cos(b) * q * R * k, y2 = Math.sin(b) * q * R * k * 0.96; if (!i) g.moveTo((x + x2) / 2, (y + y2) / 2); else g.quadraticCurveTo(x, y, (x + x2) / 2, (y + y2) / 2); }); g.closePath(); };
// 大地の 上の 物。col … 色つき / でなければ 紙と 線
function world(g, col) {
  const L = col ? '#3c5c54' : '#9caab4', L2 = col ? '#5c8c54' : '#bcc6cc', P = (c, p = '#f8f6ee') => (col ? c : p), at = (u, v) => [u * R, v * R];
  const s = g.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.1, 0, 0, R * 1.05); s.addColorStop(0, P('#8cd8ec', '#eef2f4')); s.addColorStop(0.6, P('#54b0dc', '#dfe7ee')); s.addColorStop(1, P('#3c80c4', '#c4d2e4')); g.fillStyle = s; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
  land(g, 1.05); g.fillStyle = P('#a8e4ec', '#e8eef2'); g.fill(); land(g); g.fillStyle = P('#8ccc70', '#f8f6ee'); g.fill(); g.strokeStyle = L; g.lineWidth = 3; g.stroke();
  g.save(); land(g); g.clip();
  if (col) { for (let i = 0; i < 70; i++) { const a = rnd(i, 81) * TAU, q = Math.sqrt(rnd(i, 82)) * 0.86; oval(g, Math.cos(a) * q * R, Math.sin(a) * q * R, 16 + rnd(i, 83) * 26, 10 + rnd(i, 84) * 14, i % 3 ? 'rgba(168,220,116,0.5)' : 'rgba(92,164,92,0.36)'); } glow(g, ...at(-0.36, 0.62), 120, 62, '252,232,180', 1); glow(g, ...at(-0.3, 0.6), 90, 44, '252,232,180', 0.9); glow(g, ...at(0.42, -0.36), 96, 76, '240,250,255', 1); glow(g, ...at(0.34, -0.24), 70, 56, '240,250,255', 0.8); }
  const riv = [at(0.3, -0.2), at(0.12, 0.02), at(0.28, 0.2), at(0.1, 0.44), at(0.24, 0.7), at(0.2, 0.9)]; curve(g, riv, 13, L); curve(g, riv, 9, P('#6cc4e8', '#eaf0f4')); if (col) curve(g, riv, 2.4, '#e0f8fc');
  const tree = (x, y, r, c) => { curve(g, [[x, y], [x, y - r]], r * 0.34, col ? '#8c5c3c' : L); oval(g, x, y - r * 1.5, r + 1.8, r + 1.6, L); oval(g, x, y - r * 1.5, r, r * 0.96, P(c)); if (col) oval(g, x - r * 0.3, y - r * 1.85, r * 0.42, r * 0.34, '#d4f0a0'); };
  const mt = (x, y, w, h, c, top) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.4, y - h * 0.5, x - w * 0.2, y - h); g.lineTo(x + w * 0.2, y - h); g.quadraticCurveTo(x + w * 0.4, y - h * 0.5, x + w, y); g.closePath(); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.62); g.lineTo(x - w * 0.2, y - h); g.lineTo(x + w * 0.2, y - h); g.lineTo(x + w * 0.42, y - h * 0.62); g.lineTo(x + w * 0.16, y - h * 0.72); g.lineTo(x, y - h * 0.56); g.lineTo(x - w * 0.18, y - h * 0.72); g.closePath(); g.fillStyle = P(top, '#ffffff'); g.fill(); g.lineWidth = 1.6; g.stroke(); };
  const hill = (x, y, w, h, c) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * 2, x + w, y); g.closePath(); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.2; g.stroke(); };
  { const [x, y] = at(0.13, -0.16); mt(x, y, 46, 74, '#e07c5c', '#ffc45c'); mt(x + 66, y + 4, 48, 80, '#84b8e4', '#ffffff'); }
  { const [x, y] = at(0.55, 0.24); hill(x - 22, y - 3, 34, 24, '#78bc5c'); hill(x + 14, y + 4, 40, 28, '#98d068'); }
  { const [x, y] = at(-0.58, 0.2); oval(g, x, y - 18, 29, 25, L); oval(g, x, y - 18, 26, 22.4, P('#e0a8c8')); curve(g, Array.from({ length: 22 }, (_, i) => { const a = i * 0.62, q = 22 - i; return [x + Math.cos(a) * q, y - 18 + Math.sin(a) * q * 0.86]; }), 2.4, L); }
  { const [x, y] = at(-0.2, -0.06); for (const [d, c] of [[-1, '#a4d868'], [1, '#e4f2fc']]) { g.beginPath(); g.ellipse(x + d * 20, y - 6, 26, 15, d * 0.3, 0, TAU); g.fillStyle = P(c); g.fill(); g.strokeStyle = L; g.lineWidth = 2.2; g.stroke(); } oval(g, x, y - 8, 11, 7, L2); oval(g, x, y - 8, 8, 5, P('#84dce0', '#ffffff')); }
  { const [x, y] = at(-0.12, 0.36); g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x, y - 34); g.lineTo(x + 20, y); g.closePath(); g.fillStyle = P('#f8b46c'); g.fill(); g.strokeStyle = L; g.lineWidth = 2.4; g.stroke(); g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x, y - 17); g.lineTo(x + 6, y); g.closePath(); g.fillStyle = col ? '#7c4c3c' : L2; g.fill(); }
  for (const [u, v, r, c] of [[-0.42, -0.42, 9, '#5cac5c'], [-0.34, -0.38, 11, '#6cb85c'], [-0.5, -0.32, 9, '#78c064'], [-0.1, -0.52, 9, '#5cac5c'], [0, -0.48, 11, '#6cb85c'], [-0.26, -0.58, 9, '#78c064'], [0.5, -0.02, 9, '#5cac5c'], [0.6, 0.02, 8, '#78c064'], [0, 0.6, 9, '#6cb85c'], [0.42, 0.54, 10, '#5cac5c'], [0.52, 0.48, 9, '#78c064'], [-0.44, 0.34, 9, '#f0a060'], [0, 0.16, 8, '#6cb85c'], [-0.4, 0, 8, '#5cac5c'], [0.32, -0.6, 8, '#a8d4e4']]) tree(...at(u, v), r, c);
  g.restore();
}
let W0 = null, W1 = null; const paint = (col) => { const c = makeCanvas(N, N), g = c.getContext('2d'); g.translate(C, C); world(g, col); return c; };
let earth = null;
export function earthSheet17(k = 0) {
  if (!earth) { earth = { c: makeCanvas(N, N), k: -1 }; W0 = paint(false); W1 = paint(true); } if (earth.k === k) return earth.c; earth.k = k;
  const g = earth.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.translate(C, C);
  { const q = g.createRadialGradient(0, 0, R * 0.92, 0, 0, R * 1.19); q.addColorStop(0, 'rgba(200,226,255,0.75)'); q.addColorStop(0.35, 'rgba(150,190,255,0.34)'); q.addColorStop(1, 'rgba(130,170,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, R * 1.19, 0, TAU); g.fill(); }
  g.drawImage(W0, -C, -C);
  const t = makeCanvas(N, N), h = t.getContext('2d'); h.translate(C, C); const soft = (x, y, r, i = 0.55) => { const q = h.createRadialGradient(x, y, r * i, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); h.fillStyle = q; h.beginPath(); h.arc(x, y, r, 0, TAU); h.fill(); };
  for (const [u, v, id] of PLACES17D) soft(u * R, v * R, id === 'mt' ? 74 : 50); if (k > 0) soft(-0.36 * R, 0.5 * R, 60 + k * R * 2.4, 0.8); h.globalCompositeOperation = 'source-in'; h.drawImage(W1, -C, -C); g.drawImage(t, -C, -C);
  if (k < 1) for (const [u, v] of PLACES17D) { glow(g, u * R, v * R + 8, 62, 54, '255,206,110', 0.6 * (1 - k)); glow(g, u * R, v * R + 14, 19, 18, '255,226,150', 0.95 * (1 - k)); g.globalAlpha = 1 - k; oval(g, u * R, v * R + 14, 6, 5.6, '#ffb84c'); oval(g, u * R, v * R + 13.6, 3.8, 3.5, '#fffbe0'); g.globalAlpha = 1; }
  // まるみ: 右下の かげ・左上の 光・ふち
  g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); const s = g.createRadialGradient(-R * 0.42, -R * 0.5, R * 0.5, -R * 0.2, -R * 0.24, R * 1.36); s.addColorStop(0, 'rgba(60,72,150,0)'); s.addColorStop(0.55, 'rgba(60,72,150,0.12)'); s.addColorStop(1, 'rgba(44,48,120,0.62)'); g.fillStyle = s; g.fillRect(-R, -R, R * 2, R * 2); const q = g.createRadialGradient(0, 0, R * 0.86, 0, 0, R); q.addColorStop(0, 'rgba(220,238,255,0)'); q.addColorStop(1, 'rgba(220,238,255,0.7)'); g.fillStyle = q; g.fillRect(-R, -R, R * 2, R * 2); g.restore();
  return earth.c;
}

// ═════ 星の 空・流れる 星 ═════
let sky = null, flow = null;
export function skySheet17() { // くりかえせる 正方形
  if (sky) return sky; const S = 512, g = (sky = makeCanvas(S, S)).getContext('2d'); g.fillStyle = '#1e2a66'; g.fillRect(0, 0, S, S); const wrap = (x, y, r, fn) => { for (const a of [0, -S, S]) for (const b of [0, -S, S]) if (x + a > -r && x + a < S + r && y + b > -r && y + b < S + r) fn(x + a, y + b); };
  for (const [x, y, r, c, k] of [[120, 130, 190, '92,84,190', 0.5], [390, 330, 210, '120,92,190', 0.42], [420, 90, 150, '60,110,190', 0.42], [150, 400, 170, '70,96,190', 0.42], [270, 240, 120, '190,130,190', 0.2]]) wrap(x, y, r, (a, b) => glow(g, a, b, r, r, c, k));
  for (let i = 0; i < 260; i++) { const x = rnd(i, 91) * S, y = rnd(i, 92) * S, r = 0.5 + rnd(i, 93) ** 3 * 1.6; oval(g, x, y, r, r, ['#ffffff', '#ffeec8', '#d4e4ff', '#f0dcff'][i & 3].replace('#', '#') + ['ff', 'c0', '90', 'e0'][(i >> 2) & 3]); }
  for (let i = 0; i < 12; i++) { const x = 20 + rnd(i, 94) * 472, y = 20 + rnd(i, 95) * 472, r = 4 + rnd(i, 96) * 4; glow(g, x, y, r * 2.4, r * 2.4, '255,240,200', 0.6); star(g, x, y, r, '#fff8dc'); } return sky;
}
export function flowSheet17() { // 上（北）から 下へ 流れる 星。しっぽは 北へ
  if (flow) return flow; const S = 512, g = (flow = makeCanvas(S, S)).getContext('2d'); for (let i = 0; i < 13; i++) { const x = 24 + ((i * 197 + 40) % 464), y = 150 + rnd(i, 97) * 340, r = 3.4 + rnd(i, 98) * 4.6, L = r * (12 + rnd(i, 99) * 8), c = ['255,236,170', '190,220,255', '255,206,220'][i % 3], q = g.createLinearGradient(0, y, 0, y - L); q.addColorStop(0, `rgba(${c},0.8)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.moveTo(x - r * 0.62, y); g.lineTo(x, Math.max(2, y - L)); g.lineTo(x + r * 0.62, y); g.fill(); glow(g, x, y, r * 3, r * 3, c, 0.7); star(g, x, y, r * 1.5, '#fffbe4'); } return flow;
}

// ═════ 2.5D ═════
const NN = [0, Math.sin(55 * Math.PI / 180), Math.cos(55 * Math.PI / 180)], UPV = [0, NN[2], -NN[1]]; // カメラの 方・画面の 上（field3d.js の PITCH）
const EARTH = { x: X, y: -14.8, z: -6.2, r: 6.9 }, SPEED = 1.5; // 丸い 大地の まん中（せかい）
const clock = (f) => (f.game?.sky?.now?.() ?? f.time ?? 0) / 1000;
export class Deck3D {
  constructor(THREE) { this.THREE = THREE; }
  build(f, group, materials) {
    const { THREE } = this, tx = (c, rep) => { const x = new THREE.CanvasTexture(c); x.magFilter = x.minFilter = 1006; x.generateMipmaps = false; x.colorSpace = THREE.SRGBColorSpace; if (rep) x.wrapS = x.wrapT = 1000; return x; };
    const quad = (pos, uv, map, order, alpha = true) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const mat = new THREE.MeshBasicMaterial({ map, transparent: alpha, depthWrite: false, fog: false }), me = new THREE.Mesh(g, mat); me.renderOrder = order; me.frustumCulled = false; group.add(me); materials.push(mat); return me; };
    const face = (cx, cy, cz, a, b = a) => [[-1, 1], [-1, -1], [1, -1], [1, 1]].map(([s, t]) => [cx + s * a, cy + UPV[1] * t * b, cz + UPV[2] * t * b]), UV = [0, 1, 0, 0, 1, 0, 1, 1];
    quad(face(X, -52, -14, 90), [0, 6, 0, 0, 6, 0, 6, 6], tx(skySheet17(), true), -9, false);
    this.et = tx(earthSheet17(0)); quad(face(EARTH.x, EARTH.y, EARTH.z, EARTH.r * C / R), UV, this.et, -8);
    this.fl = tx(flowSheet17(), true); const A = 48, q = A * 2 / 16; quad([[X - A, -3, 24 - A], [X - A, -3, 24 + A], [X + A, -3, 24 + A], [X + A, -3, 24 - A]], [0, q, 0, 0, q, 0, q, q], this.fl, -7);
    const [x0, y0, x1, y1] = BOX17D; quad([[x0, 0.004, y0], [x0, 0.004, y1], [x1, 0.004, y1], [x1, 0.004, y0]], UV, tx(deckSheet17()), -6);
  }
  update(f) { if (this.fl) this.fl.offset.y = (clock(f) * SPEED / 16) % 1; }
}
// ═════ 2D ═════
export function deck2D(f, ctx, camX, camY, vw, vh, TS) {
  const tile = (c, S, ox, oy) => { for (let x = -(((ox % S) + S) % S); x < vw; x += S) for (let y = -(((oy % S) + S) % S); y < vh; y += S) ctx.drawImage(c, x, y, S, S); }, [x0, y0, x1, y1] = BOX17D; ctx.imageSmoothingEnabled = true;
  tile(skySheet17(), 256, camX * 0.3, camY * 0.3); const r = 5 * TS, S = r * C / R; ctx.drawImage(earthSheet17(0), X * TS - camX - S, (10.6 * TS - camY) * 0.6 - S + 2.2 * TS, S * 2, S * 2);
  tile(flowSheet17(), 256, camX, camY - clock(f) * SPEED * TS); ctx.drawImage(deckSheet17(), x0 * TS - camX, y0 * TS - camY, (x1 - x0) * TS, (y1 - y0) * TS); ctx.imageSmoothingEnabled = false;
}
