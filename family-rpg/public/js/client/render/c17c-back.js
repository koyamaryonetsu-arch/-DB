// 第5部 第3章 第3幕「友だちの 背中の 道」（第159回 土地の 絵の 係）※ ネタバレ注意
//   地図 c17c_back（m.back17）だけの 絵。マスの 絵では なく、友だちの 体を 1ぴき 1まいの 絵で かく（第1章の 首長の 背中 c15b-view.js の bodyCanvas と おなじ しくみ）。
//   形の もとは maps/c17c-rows.js の マス（歩ける 所は かならず 体の 上・ふちは まるく 落ちる かげ）。上から 見て、みんな 北へ 走って いる
//   1まいは ふるい スマホでも 出せる 大きさ（どの 辺も 2048 まで）
import { makeCanvas } from './pixel.js';
import { paleCopy } from './c17c-pale.js';

export const U17 = 24; // 1マスの ドット
const TAU = Math.PI * 2, LINE = '#241c34', rnd = (i) => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };
const neckX = (y) => 15.5 + 5 * Math.sin((y - 112) / 5.6);
// ───── 道具（1マス = 1 の ざひょう）─────
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const glow = (g, x, y, a, b, c, k) => { g.save(); g.translate(x, y); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, `rgba(${c},${k})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); g.restore(); };
const curve = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) { const [a, b] = P[i], [d, e] = P[i + 1]; g.quadraticCurveTo(a, b, i === P.length - 2 ? d : (a + d) / 2, i === P.length - 2 ? e : (b + e) / 2); } g.stroke(); };
const tuft = (g, x, y, dx, dy, w, c, ol) => { const l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; for (const [k, q] of ol ? [[0.055, ol], [0, c]] : [[0, c]]) { const u = 1 + k / w; g.fillStyle = q; g.beginPath(); g.moveTo(x - nx * u, y - ny * u); g.quadraticCurveTo(x + dx * 0.55 - nx, y + dy * 0.55 - ny, x + dx * (1 + k / l), y + dy * (1 + k / l)); g.quadraticCurveTo(x + dx * 0.55 + nx * 0.6, y + dy * 0.55 + ny * 0.6, x + nx * u, y + ny * u); g.fill(); } };
// 体: 形を かいて（ふちの 線 → 肌 → 中の もよう → まるい かげ）
function solid(g, path, skin, inside, dark = '30,20,60') {
  g.lineJoin = 'round'; path(g); g.strokeStyle = LINE; g.lineWidth = 0.26; g.stroke(); g.fillStyle = skin; g.fill();
  g.save(); path(g); g.clip(); inside?.(g);
  for (const [w, a] of [[2.6, 0.1], [1.7, 0.12], [0.9, 0.15]]) { path(g); g.strokeStyle = `rgba(${dark},${a})`; g.lineWidth = w; g.stroke(); }
  g.translate(-0.12, -0.12); path(g); g.restore();
}
// 目（上から 見た、体の よこの 目。まぶた・きらり）
const eye = (g, x, y, d, iris, lid) => { oval(g, x, y, 0.62, 0.82, LINE); oval(g, x, y, 0.52, 0.72, '#fffdf4'); oval(g, x + d * 0.08, y - 0.2, 0.36, 0.44, iris); oval(g, x + d * 0.08, y - 0.24, 0.2, 0.27, '#1c1630'); oval(g, x + d * 0.08 - 0.12, y - 0.4, 0.11, 0.12, '#ffffff'); g.save(); g.beginPath(); g.ellipse(x, y, 0.62, 0.82, 0, 0, TAU); g.clip(); g.fillStyle = lid; g.fillRect(d > 0 ? x - 0.7 : x + 0.34, y - 1, 0.36, 2); g.restore(); };

// ═════ 首長の 首と 頭 ═════
function neck(g) {
  const HEAD = [neckX(114), 113.6];
  const path = (c) => { c.beginPath(); const W = (y) => 3.55 + Math.max(0, y - 152) ** 1.55 * 0.34; for (let y = 174; y >= 115; y -= 0.5) c.lineTo(neckX(Math.min(y, 158)) - W(y), y); c.bezierCurveTo(HEAD[0] - 4.6, 113, HEAD[0] - 3.4, 109.4, HEAD[0], 109.3); c.bezierCurveTo(HEAD[0] + 3.4, 109.4, HEAD[0] + 4.6, 113, neckX(115) + W(115), 115); for (let y = 115; y <= 174; y += 0.5) c.lineTo(neckX(Math.min(y, 158)) + W(y), y); c.closePath(); };
  const sk = g.createLinearGradient(8, 0, 23, 0); sk.addColorStop(0, '#5cb4b6'); sk.addColorStop(0.5, '#4ca2ac'); sk.addColorStop(1, '#38889a');
  // 背びれ（さんご色。首の 左の ふちに ならぶ。歩く 所には 出ない）
  for (let i = 0; i < 17; i++) { const y = 117.4 + i * 2.35, x = neckX(y) - 3.35, s = 0.95 + 0.25 * Math.sin(i * 1.3); for (const [k, c] of [[1.22, '#5c2420'], [1, '#e0684e'], [0.6, '#f49070']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + 0.25, y - 0.75 * k * s); g.quadraticCurveTo(x - 0.9 * k * s, y - 0.7 * k * s, x - 1.25 * k * s, y + 0.75 * k * s); g.quadraticCurveTo(x - 0.4 * k * s, y + 0.5 * k * s, x + 0.25, y + 0.7 * k * s); g.fill(); } }
  solid(g, path, sk, () => {
    for (let y = 116; y < 168; y += 3.1) { const x = neckX(Math.min(y, 158)); for (const [d, c, w] of [[0, 'rgba(18,66,80,0.3)', 0.11], [0.15, 'rgba(188,236,222,0.34)', 0.08]]) curve(g, [[x - 5, y - 0.7 + d], [x, y + 0.75 + d], [x + 5, y - 0.7 + d]], w, c); } // しわ
    for (let i = 0; i < 92; i++) { const y = 115.5 + i * 0.56, s = i & 1 ? 1 : -1, x = neckX(Math.min(y, 158)) + s * (1.7 + rnd(i + 3) * 1.6), r = 0.24 + rnd(i + 40) * 0.42; oval(g, x, y, r, r * 0.8, 'rgba(30,104,120,0.74)', rnd(i) * 3); oval(g, x - r * 0.1, y - r * 0.12, r * 0.5, r * 0.34, 'rgba(96,178,178,0.24)', rnd(i) * 3); } // まだら
    for (let i = 0; i < 460; i++) { const y = 110 + rnd(i + 700) * 57, x = neckX(Math.max(113, Math.min(y, 158))) + (rnd(i + 1200) - 0.5) * 7, r = 0.13 + rnd(i + 1700) * 0.1; g.strokeStyle = i % 3 ? 'rgba(20,74,88,0.28)' : 'rgba(190,238,224,0.36)'; g.lineWidth = 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, 0.35, 2.8); g.stroke(); } // うろこ
    for (let y = 113; y < 166; y += 1) glow(g, neckX(Math.min(y, 158)) - 0.4, y, 1.9, 1.5, '214,246,232', 0.09); // まん中が 明るい
    glow(g, HEAD[0], 112.6, 3, 2.6, '214,246,232', 0.3);
  }, '14,52,72');
  for (const d of [-1, 1]) { eye(g, HEAD[0] + d * 3.25, 113.2, d, '#7a4a20', '#3f8f9c'); oval(g, HEAD[0] + d * 0.8, 110.1, 0.24, 0.15, '#1f5a68', d * 0.4); }
  curve(g, [[HEAD[0] - 1.7, 109.95], [HEAD[0], 109.72], [HEAD[0] + 1.7, 109.95]], 0.09, 'rgba(210,246,236,0.7)');
}

// ═════ 大あごの王の 頭 ═════
function king(g) {
  const X = 15.5, path = (c) => { c.beginPath(); c.moveTo(X, 86.7); c.bezierCurveTo(X + 4.6, 86.6, X + 6.6, 89.4, X + 7.8, 93.4); c.bezierCurveTo(X + 9.6, 96.4, X + 9.5, 101.8, X + 8.1, 104.8); c.bezierCurveTo(X + 6.8, 108, X + 3.6, 109.5, X, 109.5); c.bezierCurveTo(X - 3.6, 109.5, X - 6.8, 108, X - 8.1, 104.8); c.bezierCurveTo(X - 9.5, 101.8, X - 9.6, 96.4, X - 7.8, 93.4); c.bezierCurveTo(X - 6.6, 89.4, X - 4.6, 86.6, X, 86.7); c.closePath(); };
  // 上あごの 牙の 先が、はな先の よこに 少しだけ のぞく
  for (const d of [-1, 1]) for (const [y, k] of [[88.4, 5], [90.2, 6.35], [92, 7.2]]) tuft(g, X + d * k, y, d * 1.05, -0.2, 0.34, '#fbf6e2', LINE);
  // 王の 背びれ: 首の つけねから 南へ
  for (const [x, y, s] of [[-5.2, 107.6, 0.9], [5.2, 107.6, 0.9], [-2.9, 109, 1.15], [2.9, 109, 1.15], [0, 109.5, 1.4]]) for (const [k, c] of [[1.2, '#5a2418'], [1, '#e66c36'], [0.62, '#ffb066']]) { g.fillStyle = c; g.beginPath(); g.moveTo(X + x - 0.8 * s * k, y - 0.3); g.quadraticCurveTo(X + x - 0.3 * s * k, y + 1.1 * s * k, X + x + x * 0.05, y + 1.7 * s * k); g.quadraticCurveTo(X + x + 0.5 * s * k, y + 0.9 * s * k, X + x + 0.8 * s * k, y - 0.3); g.fill(); }
  const sk = g.createLinearGradient(X - 9, 88, X + 9, 108); sk.addColorStop(0, '#9288cc'); sk.addColorStop(0.45, '#7a6eb8'); sk.addColorStop(1, '#5c529a');
  solid(g, path, sk, () => {
    for (const d of [-1, 1]) for (const [y, a, w] of [[98, 7.6, 0.9], [100.8, 8, 0.8], [103.6, 7.4, 0.7]]) curve(g, [[X + d * 9.6, y - 0.6], [X + d * a, y], [X + d * (a - 2.4), y + 1.1]], w, 'rgba(70,61,128,0.7)'); // しま
    for (let i = 0; i < 300; i++) { const a = rnd(i + 9) * TAU, r = Math.sqrt(rnd(i + 330)), x = X + Math.cos(a) * r * 9, y = 98.4 + Math.sin(a) * r * 11, q = 0.16 + 0.2 * r + rnd(i) * 0.1; oval(g, x, y, q, q * 0.8, i % 3 ? 'rgba(74,64,136,0.26)' : 'rgba(186,176,232,0.3)'); }
    curve(g, [[X - 2.7, 87.6], [X - 2.3, 91.5], [X - 3.4, 95.4]], 0.16, 'rgba(58,50,104,0.45)'); curve(g, [[X + 2.7, 87.6], [X + 2.3, 91.5], [X + 3.4, 95.4]], 0.16, 'rgba(58,50,104,0.45)'); // はなすじ
    glow(g, X - 0.6, 99, 6, 6.6, '226,220,255', 0.34); glow(g, X, 90.6, 2.6, 3, '226,220,255', 0.26);
    curve(g, [[X + 2.2, 101.6], [X + 3.5, 103.4], [X + 5.6, 104.6]], 0.17, 'rgba(230,224,250,0.85)'); curve(g, [[X + 3, 100.9], [X + 4.4, 102.4], [X + 6, 103.2]], 0.12, 'rgba(230,224,250,0.7)'); // 古い きず
  }, '24,16,70');
  for (const d of [-1, 1]) { // まゆの 骨・白い まゆの もよう（片ほうだけ）・目・はなの あな
    eye(g, X + d * 7.6, 94.7, d, '#f0a41c', '#6a5ea8'); curve(g, [[X + d * 5.5, 92.9], [X + d * 6.7, 93.6], [X + d * 7, 96.2]], 0.85, '#8a7ec6'); curve(g, [[X + d * 5.6, 92.8], [X + d * 6.6, 93.4], [X + d * 6.9, 95.4]], 0.22, '#b8aee4');
    oval(g, X + d * 1.35, 88, 0.42, 0.26, '#332c60', -d * 0.5);
  }
  curve(g, [[X - 5, 92.4], [X - 6.2, 93.2], [X - 6.5, 95.6]], 0.36, '#f6f2ff');
}

// ═════ ドロドンの こうら ═════
function doro(g) {
  const X = 15.5, Y = 74, skin = (path) => solid(g, path, '#d47c58', () => { for (let i = 0; i < 260; i++) oval(g, X + (rnd(i) - 0.5) * 30, 58 + rnd(i + 80) * 34, 0.24, 0.18, i & 1 ? 'rgba(168,86,68,0.4)' : 'rgba(255,208,164,0.45)'); }, '90,30,40');
  for (const [dx, y, r] of [[-1, 65.6, -0.62], [1, 65.6, 0.62], [-1, 83.2, -2.3], [1, 83.2, 2.3]]) { const x = X + dx * 9.9; skin((c) => { c.beginPath(); c.ellipse(x, y, 2.3, 3.4, r, 0, TAU); }); for (const k of [-0.5, 0, 0.5]) { const a = r - Math.PI / 2 + k; oval(g, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 0.46, 0.36, LINE, a); oval(g, x + Math.cos(a) * 3.2, y + Math.sin(a) * 3.2, 0.36, 0.26, '#ecd4c4', a); } }
  skin((c) => { c.beginPath(); c.moveTo(X - 1.5, 85.6); c.quadraticCurveTo(X - 0.6, 88, X + 0.7, 88.9); c.quadraticCurveTo(X + 1.6, 87.4, X + 1.5, 85.6); c.closePath(); });
  skin((c) => { c.beginPath(); c.ellipse(X, 61.4, 3.6, 3.3, 0, 0, TAU); }); for (const d of [-1, 1]) { eye(g, X + d * 2.75, 60.5, d, '#e8702c', '#d47c58'); oval(g, X + d * 0.6, 58.8, 0.18, 0.12, '#6a2430'); oval(g, X + d * 1.9, 59.1, 0.5, 0.3, 'rgba(255,120,96,0.6)'); }
  // こうら: ふちの 板 ＋ 六角の 板。すきまは あたたかい 灯りの 色（熱くない）
  const path = (c) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, k = 1 + 0.018 * Math.cos(a * 18); c.lineTo(X + Math.cos(a) * 11.75 * k, Y + Math.sin(a) * 12.7 * k); } c.closePath(); };
  solid(g, path, '#f0a04c', () => {
    const plate = (P, base, i) => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, draw = (k, c, ox = 0, oy = 0) => { g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 0.3; g.lineJoin = 'round'; g.beginPath(); P.forEach(([x, y]) => g.lineTo(cx + (x - cx) * k + ox, cy + (y - cy) * k + oy)); g.closePath(); g.fill(); g.stroke(); }; draw(0.86, '#3a2c40'); draw(0.8, base[2], -0.05, -0.07); draw(0.76, base[0], 0.05, 0.07); draw(0.5, base[1], -0.06, -0.08); for (let j = 0; j < 7; j++) oval(g, cx + (rnd(i * 9 + j) - 0.5) * 2.4, cy + (rnd(i * 9 + j + 50) - 0.5) * 2.4, 0.12, 0.08, j & 1 ? 'rgba(255,240,240,0.24)' : 'rgba(40,28,50,0.28)'); };
    const C = [['#6c5c78', '#7c6c88', '#a294b0'], ['#645470', '#746480', '#9a8ca8'], ['#74647c', '#84748c', '#aa9cb4']];
    let n = 0; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, b = (i + 1) / 26 * TAU, q = (t, k) => [X + Math.cos(t) * 11.7 * k, Y + Math.sin(t) * 12.6 * k]; plate([q(a, 1.02), q(b, 1.02), q(b, 0.86), q(a, 0.86)], C[i % 3], 200 + i); }
    g.save(); g.beginPath(); g.ellipse(X, Y, 11.7 * 0.87, 12.6 * 0.87, 0, 0, TAU); g.clip(); g.fillStyle = '#f0a04c'; g.fill(); const R = 2.3; for (let r = -4; r <= 4; r++) for (let c = -4; c <= 4; c++) { const x = X + c * R * 1.732 + (r & 1 ? R * 0.866 : 0), y = Y + r * R * 1.5; plate(Array.from({ length: 6 }, (_, k) => [x + Math.sin(k * TAU / 6) * R, y + Math.cos(k * TAU / 6) * R]), C[(((r * 2 + c) % 3) + 3) % 3], n++); } g.restore();
    glow(g, X - 1.5, Y - 2.4, 8, 8.6, '255,236,214', 0.26);
  }, '36,18,48');
}

// ═════ モフ大王の 背中 ═════
function mofu(g) {
  const X = 15.5, Y = 46.5, D = '#7a5444';
  for (const d of [-1, 1]) { curve(g, [[X + d * 5, 38], [X + d * 9.4, 36.6], [X + d * 9.8, 32.8]], 1.9, D); curve(g, [[X + d * 5, 38], [X + d * 9.4, 36.6], [X + d * 9.8, 32.8]], 1.5, '#d8c4d4'); curve(g, [[X + d * 5, 37.6], [X + d * 9, 36.3], [X + d * 9.6, 33.2]], 0.42, '#fbf4f8'); } // 角
  for (const [d, y] of [[-1, 40.4], [1, 40.4], [-1, 53.6], [1, 53.6]]) { const x = X + d * 9.4; for (const [k, c] of [[0.13, D], [0, '#e2bb92']]) oval(g, x, y, 2.5 + k, 2 + k, c, -d * 0.5); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; curve(g, [[x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.1], [x + Math.cos(a) * 2.2, y + Math.sin(a) * 1.6 + 0.2]], 0.2, i & 1 ? '#f2d6b0' : '#cfa078'); } for (const j of [-0.6, 0, 0.6]) { oval(g, x + d * 2, y - 1.1 + j * 1.4, 0.42, 0.36, D); oval(g, x + d * 2, y - 1.1 + j * 1.4, 0.3, 0.25, '#e8aaa4'); } } // 足
  for (const [k, m, c] of [[1, 88, '#d2a880'], [0.94, 80, '#e6c29a'], [0.86, 70, '#f0d2ae']]) for (let i = 0; i < m; i++) { const a = i / m * TAU + rnd(i + 5) * 0.06, s = Math.sin(a), l = 0.9 + rnd(i + 60) * 0.7; tuft(g, X + Math.cos(a) * 9.1 * k, Y + s * 10.6 * k, Math.cos(a) * l, s * l * 0.7 + 0.55, 0.5, c, k === 1 ? D : null); }
  oval(g, X, Y, 8.6, 10, '#f3d9b8');
  g.save(); g.beginPath(); g.ellipse(X, Y, 8.9, 10.3, 0, 0, TAU); g.clip();
  const L = []; for (let i = 0; i < 900; i++) { const a = rnd(i + 11) * TAU, r = Math.sqrt(rnd(i + 900)); L.push([X + Math.cos(a) * r * 8.8, Y + Math.sin(a) * r * 10.2, i]); } L.sort((p, q) => p[1] - q[1]);
  for (const [x, y, i] of L) { const k = (x - X) / 9, l = 0.55 + rnd(i + 40) * 0.6, b = k * 0.5 + (rnd(i + 2) - 0.5) * 0.3; curve(g, [[x, y], [x + b * 0.2, y + l * 0.6], [x + b, y + l]], 0.1 + rnd(i + 7) * 0.09, ['rgba(255,248,232,0.75)', 'rgba(224,186,144,0.5)', 'rgba(250,232,204,0.8)', 'rgba(210,168,124,0.36)'][i & 3]); } // 毛は 南へ ながれる
  for (const [x, y, r] of [[-4.6, -3, 1.2], [4.9, 0.6, 1.4], [-4.2, 5.4, 1.3], [3, 7, 1], [1.6, -6.6, 0.9]]) { oval(g, X + x + 0.1, Y + y + 0.2, r, r * 0.7, 'rgba(150,130,170,0.35)'); oval(g, X + x, Y + y, r, r * 0.68, '#e6f0fc'); oval(g, X + x - 0.16, Y + y - 0.14, r * 0.72, r * 0.42, '#ffffff'); } // のこった 雪
  glow(g, X - 1, Y - 2, 6.4, 7, '255,252,240', 0.4); for (const [w, a] of [[3.6, 0.05], [2.4, 0.06], [1.4, 0.07], [0.6, 0.07]]) { g.strokeStyle = `rgba(110,64,50,${a})`; g.lineWidth = w; g.beginPath(); g.ellipse(X, Y, 8.9, 10.3, 0, 0, TAU); g.stroke(); } g.restore();
  // 頭（北）: はな先・耳・目
  for (const d of [-1, 1]) { oval(g, X + d * 4.1, 36.2, 1.3, 0.9, D, d * 0.5); oval(g, X + d * 4.1, 36.2, 1.1, 0.7, '#ecca9f', d * 0.5); oval(g, X + d * 4.2, 36.3, 0.66, 0.36, '#e8aaa4', d * 0.5); }
  for (let i = 0; i < 26; i++) { const a = -Math.PI * (i / 25); tuft(g, X + Math.cos(a) * 3.4, 36 + Math.sin(a) * 2.6, Math.cos(a) * 0.8, Math.sin(a) * 0.6 + 0.1, 0.46, i & 1 ? '#f6deba' : '#ecca9f', D); } oval(g, X, 36.3, 3.6, 2.9, '#f6deba');
  for (let i = 0; i < 110; i++) { const a = rnd(i + 70) * TAU, r = Math.sqrt(rnd(i + 170)), x = X + Math.cos(a) * r * 3.1, y = 36.3 + Math.sin(a) * r * 2.3; curve(g, [[x, y], [x + Math.cos(a) * 0.1, y + 0.3], [x + Math.cos(a) * 0.24, y + 0.55]], 0.13, ['rgba(255,248,232,0.8)', 'rgba(214,170,126,0.5)', 'rgba(250,232,204,0.8)'][i % 3]); }
  oval(g, X, 33.9, 1.7, 1.2, '#fff6e6'); oval(g, X, 33.1, 0.72, 0.44, '#7a3a4c'); oval(g, X - 0.2, 32.98, 0.2, 0.1, '#f0b0b4'); for (const d of [-1, 1]) eye(g, X + d * 2.55, 34.8, d, '#3c78a8', '#f6deba');
}

// ═════ ツマミーアの 手 ═════
function hand(g) {
  const X = 15.5, Y = 21, D = '#2a3a4c', plate = (path, a, b, c) => { path(); g.strokeStyle = D; g.lineWidth = 0.28; g.lineJoin = 'round'; g.stroke(); const q = g.createLinearGradient(X - 8, Y - 8, X + 8, Y + 8); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(1, c); g.fillStyle = q; g.fill(); };
  // うで: 南へ のびて、下の 方へ かくれる
  curve(g, [[X, 27], [X + 1, 30], [X + 1.4, 36]], 4.6, '#64301c'); curve(g, [[X, 27], [X + 1, 30], [X + 1.4, 36]], 4.1, '#e4904c'); curve(g, [[X - 1.2, 27], [X - 0.3, 30.4], [X + 0.1, 36]], 0.6, '#ffd494'); for (const [x, y, r] of [[X + 0.6, 29.6, -0.1], [X + 0.9, 31.2, -0.06]]) { g.save(); g.translate(x, y); g.rotate(r); oval(g, 0, 0, 2.5, 0.62, '#64301c'); oval(g, 0, -0.06, 2.3, 0.44, '#fcecd0'); g.restore(); }
  { const q = g.createLinearGradient(0, 30.6, 0, 34.6); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = q; g.fillRect(X - 6, 30.6, 12, 5); g.globalCompositeOperation = 'source-over'; } // うでは 下の 方へ うすく とける
  // つめ 3本（北へ ひらく。先は まるい）
  for (const [x0, y0, x1, y1, x2, y2] of [[-6, 16.6, -9.6, 11.6, -5.6, 7.6], [6, 16.6, 9.6, 11.6, 5.6, 7.6], [0, 15, 0, 11.4, 0, 8.4]]) { const P = [[X + x0, y0], [X + x1, y1], [X + x2, y2]]; curve(g, P, 2.7, D); curve(g, P, 2.25, '#a4bcc8'); curve(g, P.map(([x, y]) => [x - 0.42, y]), 0.6, '#e8f2f4'); oval(g, X + x2, y2, 1.42, 1.42, D); oval(g, X + x2, y2, 1.2, 1.2, '#ff9484'); oval(g, X + x2 - 0.34, y2 - 0.36, 0.46, 0.36, '#ffe4dc'); oval(g, X + x0, y0, 1.7, 1.7, D); oval(g, X + x0, y0, 1.46, 1.46, '#f8d064'); oval(g, X + x0 - 0.36, y0 - 0.4, 0.6, 0.44, '#fff4c8'); }
  // 手の ひら: 金の ふち・鉄の わ・水色の 布の ざぶとん（みんなが 立つ 所）
  plate(() => { g.beginPath(); g.ellipse(X, Y, 8.6, 7.6, 0, 0, TAU); }, '#e4f0f2', '#a4bcc8', '#6c8498'); plate(() => { g.beginPath(); g.ellipse(X, Y, 7.7, 6.75, 0, 0, TAU); }, '#ffe8a0', '#f0c050', '#c08830');
  for (let i = 0; i < 16; i++) { const a = (i + 0.5) / 16 * TAU; oval(g, X + Math.cos(a) * 8.15, Y + Math.sin(a) * 7.18, 0.2, 0.18, '#4c6078'); oval(g, X + Math.cos(a) * 8.1, Y + Math.sin(a) * 7.12, 0.12, 0.1, '#f0f8fa'); }
  g.save(); g.beginPath(); g.ellipse(X, Y, 7.25, 6.3, 0, 0, TAU); g.fillStyle = '#8accd4'; g.fill(); g.clip();
  for (let i = -8; i <= 8; i++) for (const s of [-1, 1]) curve(g, [[X + i * 2 - 8 * s, Y - 8], [X + i * 2, Y], [X + i * 2 + 8 * s, Y + 8]], 0.09, 'rgba(60,136,156,0.45)');
  for (let r = -8; r <= 8; r++) for (let c = -8; c <= 8; c++) { if ((r + c) & 1) continue; oval(g, X + c - 0.1, Y + r - 0.12, 0.5, 0.42, 'rgba(226,255,250,0.3)'); oval(g, X + c, Y + r + 1, 0.12, 0.1, '#f8d8ac'); }
  for (const [w, a] of [[2, 0.12], [1, 0.16]]) { g.strokeStyle = `rgba(24,64,96,${a})`; g.lineWidth = w; g.beginPath(); g.ellipse(X, Y, 7.25, 6.3, 0, 0, TAU); g.stroke(); } glow(g, X - 1, Y - 1.4, 5, 4.4, '255,255,255', 0.3); g.restore();
}
// [名前, 左, 上, 右, 下, かく（南の 友だちが 手まえ）]
export const BACKS17 = [['hand', 3, 5, 28, 35, hand], ['mofu', 3, 30, 28, 60, mofu], ['doro', 1, 57, 30, 90, doro], ['king', 4, 85, 27, 113, king], ['neck', -1, 108, 32, 168, neck]];
const memo = new Map();
export function backSheet17(k) {
  if (memo.has(k)) return memo.get(k); const [, x0, y0, x1, y1, draw] = BACKS17.find(([n]) => n === k), c = makeCanvas((x1 - x0) * U17, (y1 - y0) * U17), g = c.getContext('2d');
  g.scale(U17, U17); g.translate(-x0, -y0); draw(g); memo.set(k, c); return c;
}
export function backs2D(ctx, camX, camY, vw, vh, TS) { for (const [k, x0, y0, x1, y1] of BACKS17) { const x = x0 * TS - camX, y = y0 * TS - camY, w = (x1 - x0) * TS, h = (y1 - y0) * TS; if (x < vw && y < vh && x + w > 0 && y + h > 0) ctx.drawImage(backSheet17(k), x, y, w, h); } }
// 下の 大地: 白い 紙の 上に、よんだ 所だけ 色が ある（家の 灯りの ように、ぽつぽつ）
let far = null;
export function farPale17(src) {
  if (far) return far; const N = src.width, c = makeCanvas(N, N), g = c.getContext('2d'); g.drawImage(paleCopy(src, 'far17'), 0, 0);
  for (const [x, y, r] of [[92, 120, 46], [236, 338, 58], [400, 90, 40], [430, 262, 52], [120, 440, 38]]) { const t = makeCanvas(r * 2, r * 2), q = t.getContext('2d'), m = q.createRadialGradient(r, r, r * 0.5, r, r, r); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = m; q.fillRect(0, 0, r * 2, r * 2); q.globalCompositeOperation = 'source-in'; q.drawImage(src, -(x - r), -(y - r)); g.drawImage(t, x - r, y - r); }
  return (far = c);
}
