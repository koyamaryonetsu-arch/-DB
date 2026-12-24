// 第4部 第3章 第1幕「霧の向こう」の 戦いの 背景（c9b-bg.js の drawC9bBg から よぶ。BW×BH の ざひょうで かく。hor … 地面の たかさ）
//   hi: 3 … 3ばいの こまかさで かく（battlefx.js の battleBackground。はじめから こまかい 魔物の 絵と そろえる）
// ・c14a_road  … 谷の 道: 朝の 霧と かさなる 山・とおくの 村の 屋根・のびた 麦・古い 石の 道
// ・c14a_store … 空っぽの大倉: 太い はしらと はり・空の たなと 木箱・つるした ランプ・高い まどの 光
// ・c14a_attic … 大倉の 屋根うら: 三角の 屋根・大きな 丸い まど・月明かりの すじ・つみ上げた 荷物
//   どれも 夜（'…_night'）が ある: d.night を 見て 色と 明かりを かえる
const BW = 256, BH = 144;
export const C14A_BG = {
  c14a_road: { hi: 3, sky: ['#b8d4e8', '#cfe2ee', '#e4eef2', '#f6f2e6'], far: '#b4c4cc', near: '#8aa67c', ground: ['#94b07e', '#7e9a6a'], deco: 'c14a_road' },
  c14a_store: { hi: 3, sky: ['#4a3626', '#54402e', '#5e4834', '#6a523c'], far: '#4a3626', near: '#3e2c1e', ground: ['#9c7a56', '#7e5f40'], deco: 'c14a_store' },
  c14a_attic: { hi: 3, sky: ['#3c3040', '#463848', '#524250', '#5e4c58'], far: '#3c3040', near: '#30263a', ground: ['#7a6474', '#5e4c5e'], deco: 'c14a_attic' },
};
export const C14A_DECOS = new Set(Object.keys(C14A_BG));

const rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 * s + 311.7) * 43758.5453; return v - Math.floor(v); };
const disc = (x, cx, cy, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); };
const oval = (x, cx, cy, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); };
const poly = (x, pts, c) => { x.fillStyle = c; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };
const box = (x, a, b, w, h, c) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
const grad = (x, y0, y1, ...cs) => { const g = x.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
const glow = (x, cx, cy, r, c, a = 0.5) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.4, `rgba(${c},${a * 0.4})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };

// ── 谷の 道 ──
function mistBand(x, y, h, c, a, s) { for (let i = 0; i < 11; i++) { x.globalAlpha = a * (0.6 + rnd(i, s) * 0.4); oval(x, rnd(i, s * 1.7) * BW, y + (rnd(i, s * 2.3) - 0.5) * h, 26 + rnd(i, s * 3.1) * 34, h * (0.35 + rnd(i, s * 0.9) * 0.3), c); } x.globalAlpha = 1; }
function hills(x, hor, base, amp, f, ph, c) { x.fillStyle = c; x.beginPath(); x.moveTo(0, hor); for (let px = 0; px <= BW; px += 3) x.lineTo(px, hor - base - Math.sin(px * f + ph) * amp - Math.sin(px * f * 2.3 + ph * 2) * amp * 0.36); x.lineTo(BW, hor); x.closePath(); x.fill(); }
function drawRoad(x, hor, n) {
  if (!n) { glow(x, 190, 22, 60, '255,246,214', 0.95); disc(x, 190, 22, 10, '#fffdf0'); }
  const H = n ? ['#26325c', '#222c50', '#1e2844', '#1c2a3a'] : ['#b6c8d8', '#a2b8c4', '#8faca8', '#86a886'], M = n ? '#8494c4' : '#ffffff';
  hills(x, hor, 34, 11, 0.027, 0.6, H[0]); mistBand(x, hor - 24, 11, M, n ? 0.12 : 0.42, 1.3); hills(x, hor, 21, 8, 0.036, 2.4, H[1]); mistBand(x, hor - 15, 9, M, n ? 0.14 : 0.46, 2.1);
  // とおくの 村（屋根だけ 霧の 上に）
  for (const [cx, w, h, r] of [[98, 13, 7, '#7c8fa8'], [113, 17, 10, '#a08a84'], [131, 13, 8, '#86a08c'], [147, 15, 9, '#8f86a4'], [84, 10, 6, '#a0988a']]) { const y = hor - 11; box(x, cx - w / 2 + 1.4, y - h * 0.5, w - 2.8, h * 0.6, n ? '#2c3656' : '#dcdde0'); poly(x, [[cx - w / 2, y - h * 0.5], [cx - w * 0.32, y - h], [cx + w * 0.32, y - h], [cx + w / 2, y - h * 0.5]], n ? '#343f64' : r); box(x, cx - 1, y - h * 0.34, 1.6, 2, n ? '#1c2440' : '#8a98ac'); }
  mistBand(x, hor - 8, 7, M, n ? 0.18 : 0.6, 3.3); hills(x, hor, 5, 3, 0.05, 1.2, H[3]); mistBand(x, hor - 1, 6, M, n ? 0.16 : 0.5, 4.7);
  // 左右の 岩かべ
  for (const d of [0, 1]) { const X = (v) => (d ? BW - v : v), R = n ? ['#2e3448', '#3c4460', '#232838'] : ['#8a8e98', '#a6abb4', '#6c7079']; poly(x, [[X(0), 14], [X(12), 18], [X(18), 30], [X(29), 36], [X(31), 52], [X(43), 60], [X(46), hor + 2], [X(0), hor + 2]], R[0]); for (const l of [[[0, 14], [12, 18], [10, 32], [0, 30]], [[18, 30], [29, 36], [27, 50], [16, 46]], [[31, 52], [43, 60], [42, 70], [29, 66]], [[0, 44], [13, 50], [12, 62], [0, 60]]]) poly(x, l.map(([a, b]) => [X(a), b]), R[1]); for (const l of [[[12, 18], [18, 30], [16, 46], [10, 32]], [[29, 36], [31, 52], [29, 66], [27, 50]]]) poly(x, l.map(([a, b]) => [X(a), b]), R[2]); for (let i = 0; i < 9; i++) oval(x, X(3 + rnd(i, 1.9) * 38), 22 + i * 6, 5, 2, n ? '#26402e' : '#7fa06a'); }
}
function wheat(x, px, y, s, n, i) { const lean = (rnd(i, 7.7) - 0.5) * 3, a = n ? '#4c5058' : '#b09a50', b = n ? '#767660' : '#e0c878'; x.strokeStyle = a; x.lineWidth = 0.5 * s; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px, y - 6 * s, px + lean * s, y - 11 * s); x.stroke(); for (let k = 0; k < 4; k++) oval(x, px + lean * s + (k % 2 ? 0.7 : -0.7) * s, y - (11 + k * 1.2) * s, 0.65 * s, 1.1 * s, b); }
function roadFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, n ? '#2c4440' : '#a8c094', n ? '#1c2e30' : '#789a62'); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 150; i++) { const t = rnd(i, 3.7), y = hor + 2 + t * t * (BH - hor - 3), k = 0.5 + (y - hor) / (BH - hor); x.strokeStyle = i % 3 ? (n ? 'rgba(80,120,100,0.5)' : 'rgba(96,132,78,0.6)') : (n ? 'rgba(120,150,150,0.4)' : 'rgba(206,224,178,0.8)'); x.lineWidth = 0.5; const px = rnd(i, 2.1) * BW; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 0.7 * k, y - 2.6 * k); x.moveTo(px + 1.2, y); x.lineTo(px + 2 * k, y - 2 * k); x.stroke(); }
  // 石の 道（むこうへ ほそく）
  const Y = (t) => hor + t * t * (BH - hor), mid = (t) => 128 + Math.sin(t * 2.4 + 0.4) * 9 * (1 - t) - 3, wd = (t) => 7 + t * t * 74; const rows = 13;
  { const L = [], Q = []; for (let i = 0; i <= 14; i++) { const t = i / 14; L.push([mid(t) - wd(t) * 1.1, Y(t)]); Q.unshift([mid(t) + wd(t) * 1.1, Y(t)]); } poly(x, [...L, ...Q], n ? '#2c3a42' : '#a3a582'); }
  for (let r = 0; r < rows; r++) { const a = r / rows, b = (r + 1) / rows, c = 5; for (let i = 0; i < c; i++) { const o = r % 2 ? 0.5 : 0, u0 = (i - o) / c, u1 = (i + 1 - o) / c, p = (t, u) => [mid(t) + (Math.max(-0.04, Math.min(1.04, u)) - 0.5) * wd(t) * 2, Y(t)], v = rnd(r * 9 + i, 5.3); if (v > 0.93) continue; const q = 0.05, L = [p(a, u0 + q), p(a, u1 - q), p(b - 0.012, u1 - q), p(b - 0.012, u0 + q)]; poly(x, L.map(([X, y]) => [X, y + 0.8]), n ? '#1c2434' : '#7c7565'); poly(x, L, n ? ['#4a5268', '#545c74', '#424a60'][Math.floor(v * 3.2)] : ['#c2b9a8', '#d2cabb', '#b4ab9a'][Math.floor(v * 3.2)]); x.globalAlpha = 0.45; poly(x, [L[0], L[1], [L[1][0], L[1][1] + 0.7 + a * 0.8], [L[0][0], L[0][1] + 0.7 + a * 0.8]], n ? '#8a94b4' : '#f4efe4'); x.globalAlpha = 1; } }
  for (let i = 0; i < 46; i++) { const left = i % 2, t = 0.1 + rnd(i, 4.1) * 0.9, y = Y(t), e = mid(t) + (left ? -1 : 1) * (wd(t) + 6 + rnd(i, 6.1) * 90); if (e > 0 && e < BW) wheat(x, e, y, 0.45 + t * 0.75, n, i); }
  for (let i = 0; i < 26; i++) { const y = hor + 6 + rnd(i, 8.3) * (BH - hor - 8), px = rnd(i, 9.7) * BW, k = 0.5 + (y - hor) / 90; if (Math.abs(px - 128) < 60 * ((y - hor) / (BH - hor)) + 8) continue; for (let j = 0; j < 5; j++) disc(x, px + Math.cos(j * 1.257) * 1.1 * k, y + Math.sin(j * 1.257) * 0.8 * k, 0.75 * k, n ? '#a8b4d8' : '#ffffff'); disc(x, px, y, 0.6 * k, n ? '#b0a870' : '#f0c848'); }
  mistBand(x, hor + 5, 7, n ? '#8494c4' : '#ffffff', n ? 0.12 : 0.4, 5.9);
}
// ── 空っぽの大倉 ──
function planks(x, y0, y1, w, a, b, c) { for (let i = 0; i * w < BW; i++) { box(x, i * w, y0, w, y1 - y0, i % 3 === 1 ? b : a); box(x, i * w, y0, 0.7, y1 - y0, c); } for (let i = 0; i < 60; i++) { x.globalAlpha = 0.3; box(x, rnd(i, 1.3) * BW, y0 + rnd(i, 2.9) * (y1 - y0), 0.5, 4 + rnd(i, 3.1) * 9, c); } x.globalAlpha = 1; }
function crate(x, a, b, w, h, n, open) { const C = n ? ['#6a5648', '#85705c', '#4a3a30', '#9a846c'] : ['#b48a54', '#d8b078', '#80603a', '#f0d0a0']; box(x, a + 1, b + 1, w, h, 'rgba(0,0,0,0.3)'); box(x, a, b, w, h, C[0]); for (let y = b + 3.4; y < b + h - 2; y += 3.6) box(x, a, y, w, 0.6, C[2]); poly(x, [[a + 2, b + h - 1.6], [a + w - 3.4, b + 1.8], [a + w - 1.6, b + 1.8], [a + 3.8, b + h - 1.6]], C[1]); for (const q of [[a, b, w, 1.7], [a, b + h - 1.7, w, 1.7], [a, b, 1.7, h], [a + w - 1.7, b, 1.7, h]]) box(x, ...q, C[1]); box(x, a, b, w, 0.5, C[3]); box(x, a, b + h - 0.5, w, 0.5, C[2]); if (open) { poly(x, [[a, b], [a + 2, b - 3], [a + w - 2, b - 3], [a + w, b]], C[2]); poly(x, [[a + 2, b - 0.2], [a + 3, b - 2.4], [a + w - 3, b - 2.4], [a + w - 2, b - 0.2]], '#1a100c'); } }
function flatSack(x, cx, y, s, n) { const C = n ? ['#5e5048', '#7c6c5c', '#9a8a74'] : ['#a8834f', '#cfab74', '#ecd2a0']; oval(x, cx, y + 1.4 * s, 13 * s, 2.4 * s, 'rgba(0,0,0,0.28)'); x.lineJoin = 'round';
  const path = (P) => { x.beginPath(); P.forEach(([a, b, c, d, e, f], k) => (k ? x.bezierCurveTo(cx + a * s, y + b * s, cx + c * s, y + d * s, cx + e * s, y + f * s) : x.moveTo(cx + a * s, y + b * s))); x.closePath(); x.fill(); };
  x.fillStyle = C[0]; path([[-13, 1], [-15, -4, -8, -6, -4, -4.6], [0, -5.4, 4, -4.4, 8, -4.6], [13, -5, 13, 2.4, 8, 2], [2, 2.6, -8, 2.6, -13, 1]]); x.fillStyle = C[1]; path([[-11.6, 0], [-13, -3.4, -7, -5, -4, -3.8], [0, -4.6, 4, -3.8, 7, -3.8], [10, -3, 9, 0, 7, 0.6], [0, 0.6, -8, 1.4, -11.6, 0]]); oval(x, cx - 6 * s, y - 2.6 * s, 3.4 * s, 0.7 * s, C[2]);
  x.strokeStyle = n ? '#46587c' : '#5a86c0'; x.lineWidth = 0.9 * s; for (const a of [-1.6, 0.6]) { x.beginPath(); x.moveTo(cx + a * s, y - 4.6 * s); x.quadraticCurveTo(cx + (a + 1.4) * s, y - 2 * s, cx + (a + 0.4) * s, y + 1.8 * s); x.stroke(); }
  x.fillStyle = C[2]; path([[7, -4.8], [9, -6.4, 11, -4.4, 12.6, -5.4], [13.4, -3, 11.6, -1, 13, 1.6], [11, 1.2, 9.4, 3, 7, 1.8], [6, 0, 6, -3, 7, -4.8]]); x.fillStyle = '#22140c'; path([[8.4, -3.4], [9.8, -4.4, 11, -3.4, 11.6, -3.8], [11.8, -2, 10.8, -0.6, 11.6, 0.4], [10, 0.4, 9, 1.2, 8.2, 0.6], [7.6, -0.6, 7.6, -2.4, 8.4, -3.4]]); // 開いた 口（中は 空っぽ）
  x.strokeStyle = C[0]; x.lineWidth = 0.6 * s; for (const [a, b] of [[-1, 0.6], [3, 1.2], [-8, -0.6]]) { x.beginPath(); x.moveTo(cx + a * s, y - 3.4 * s); x.quadraticCurveTo(cx + (a + 1.6) * s, y - 1.6 * s, cx + (a + b) * s, y + 0.4 * s); x.stroke(); } }
function lampAt(x, cx, y, n) { box(x, cx - 0.4, 0, 0.8, y, '#2a1e16'); poly(x, [[cx - 4, y], [cx + 4, y], [cx + 2, y - 2.6], [cx - 2, y - 2.6]], '#4a3a2c'); box(x, cx - 3, y, 6, 6.6, '#3a2c20'); box(x, cx - 2.2, y + 0.7, 4.4, 5.2, '#ffd76a'); oval(x, cx, y + 3.6, 1.2, 1.9, '#fffbe6'); box(x, cx - 3.6, y + 6.6, 7.2, 1.2, '#4a3a2c'); glow(x, cx, y + 3.4, n ? 46 : 34, '255,206,110', n ? 0.75 : 0.5); }
function drawStore(x, hor, n) {
  planks(x, 0, hor, 11, ...(n ? ['#33271f', '#2d221b', '#1e1611'] : ['#6e543c', '#644b35', '#48341f']));
  // 高い まどの 光
  for (const cx of [66, 190]) { box(x, cx - 9, 13, 18, 13, n ? '#1e1610' : '#3e2c1c'); box(x, cx - 7.6, 14.4, 15.2, 10.2, n ? '#24305c' : '#e8f0e4'); box(x, cx - 0.5, 14.4, 1, 10.2, n ? '#1e1610' : '#5a4430'); box(x, cx - 7.6, 19, 15.2, 0.9, n ? '#1e1610' : '#5a4430'); if (n) { disc(x, cx + 3.6, 16.8, 0.5, '#ffffff'); disc(x, cx - 4, 22, 0.4, '#ffffff'); } }
  // たな（空の おき台・からの つぼ）
  for (const [a, w] of [[22, 66], [168, 66]]) for (const y of [38, 54]) { for (let i = 0; i < 4; i++) { const q = rnd(i + a + y, 2.2), px = a + 6 + i * 15.4; if (q < 0.42) { crate(x, px, y - 9, 12, 9, n, q < 0.24); } else if (q < 0.62) { oval(x, px + 5, y - 4, 4, 4.2, n ? '#4c3e38' : '#a86a48'); oval(x, px + 4, y - 5, 1.6, 2, n ? '#645248' : '#d09870'); oval(x, px + 5, y - 8, 2.4, 0.9, '#1e120c'); } } box(x, a, y, w, 2, n ? '#4c3b2e' : '#94704a'); box(x, a, y, w, 0.6, n ? '#6c5644' : '#c09a6a'); box(x, a, y + 2, w, 1.4, 'rgba(0,0,0,0.3)'); for (const k of [2, w - 5]) box(x, a + k, y - 15, 2.4, 32, n ? '#3a2c22' : '#7a5a3a'); }
  // はりと はしら
  for (const cx of [9, 128, 247]) { box(x, cx - 7, 0, 14, hor + 2, n ? '#41322a' : '#86643f'); box(x, cx - 7, 0, 2, hor + 2, n ? '#5c4a3c' : '#b48c5e'); box(x, cx + 5, 0, 2, hor + 2, n ? '#281d16' : '#5c4226'); for (const y of [20, 50]) box(x, cx - 7, y, 14, 1.4, n ? '#565c6e' : '#6a7082'); }
  box(x, 0, 3, BW, 8, n ? '#4a392e' : '#94704a'); box(x, 0, 3, BW, 1.2, n ? '#6a5442' : '#c49c6c'); box(x, 0, 10, BW, 1.2, n ? '#281d16' : '#5a4024'); for (const cx of [9, 128, 247]) poly(x, [[cx - 22, 11], [cx - 7, 28], [cx - 7, 34], [cx - 28, 11]], n ? '#3c2e25' : '#7c5c3a'), poly(x, [[cx + 22, 11], [cx + 7, 28], [cx + 7, 34], [cx + 28, 11]], n ? '#34271f' : '#6e5032');
  crate(x, 20, hor - 15, 22, 17, n, true); crate(x, 44, hor - 11, 17, 13, n); crate(x, 198, hor - 17, 24, 19, n); crate(x, 204, hor - 30, 16, 13, n, true); crate(x, 180, hor - 11, 16, 13, n, true);
  if (!n) for (const cx of [66, 190]) { const g = x.createLinearGradient(cx, 20, cx + 40, BH); g.addColorStop(0, 'rgba(255,246,214,0.5)'); g.addColorStop(1, 'rgba(255,246,214,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - 7, 14); x.lineTo(cx + 8, 14); x.lineTo(cx + 62, BH); x.lineTo(cx + 18, BH); x.closePath(); x.fill(); }
  lampAt(x, 97, 24, n); lampAt(x, 159, 24, n);
}
function boards(x, hor, C) { const T = 9; for (let r = 0; r < T; r++) { const a = hor + (BH - hor) * (r / T) ** 1.7, b = hor + (BH - hor) * ((r + 1) / T) ** 1.7; box(x, 0, a, BW, b - a, C[r % 2]); box(x, 0, a, BW, 0.5 + r * 0.06, C[2]); box(x, 0, b - 0.8, BW, 0.8, C[3]); for (let i = 0; i < 6; i++) box(x, rnd(r * 7 + i, 1.9) * BW, a, 0.8, b - a, C[3]); for (let i = 0; i < 9; i++) { x.globalAlpha = 0.35; box(x, rnd(r * 11 + i, 2.7) * BW, a + rnd(r + i, 4.9) * (b - a), 8 + r * 2, 0.5, C[3]); x.globalAlpha = 1; } } }
function storeFloor(x, hor, n) {
  boards(x, hor, n ? ['#4a3a2e', '#433428', '#64503e', '#2a1f17'] : ['#a37f59', '#967350', '#c09b70', '#6c5036']); box(x, 0, hor, BW, 3, 'rgba(0,0,0,0.3)');
  if (!n) { glow(x, 118, 128, 52, '255,246,214', 0.35); glow(x, 236, 128, 46, '255,246,214', 0.35); } else { glow(x, 97, hor + 20, 60, '255,206,110', 0.26); glow(x, 159, hor + 20, 60, '255,206,110', 0.26); }
  flatSack(x, 30, 98, 1.05, n); flatSack(x, 226, 104, 1.2, n); flatSack(x, 62, 88, 0.7, n); flatSack(x, 190, 89, 0.75, n); flatSack(x, 238, 134, 1.6, n);
  for (let i = 0; i < 46; i++) { const px = rnd(i, 5.1) * BW, y = hor + 4 + rnd(i, 6.7) * (BH - hor - 6), k = 0.5 + (y - hor) / 80, a = rnd(i, 3.3) * 3; x.strokeStyle = n ? 'rgba(170,150,100,0.5)' : ['#e8d08a', '#caa858', '#f6e6b0'][i % 3]; x.lineWidth = 0.6; x.beginPath(); x.moveTo(px, y); x.lineTo(px + Math.cos(a) * 5 * k, y + Math.sin(a) * 1.6 * k); x.stroke(); }
}
// ── 屋根うら ──
function drawAttic(x, hor, n) {
  // おくの かべ → 三角の 屋根
  planks(x, 0, hor, 9, ...(n ? ['#2c2540', '#272138', '#1a1628'] : ['#6c5450', '#624b48', '#443230'])); const W = n ? ['#1c1830', '#241f3a', '#322b4c'] : ['#4a3634', '#58423e', '#745a52'];
  for (const d of [0, 1]) { const X = (v) => (d ? BW - v : v); poly(x, [[X(0), 0], [X(98), 0], [X(0), hor + 2]], W[0]); for (let i = 0; i < 8; i++) poly(x, [[X(98 - i * 13), 0], [X(94 - i * 13), 0], [X(0), hor - i * 10.6 - 3], [X(0), hor - i * 10.6 + 1]], W[i % 2 ? 1 : 2]); poly(x, [[X(104), 0], [X(95), 0], [X(0), hor - 2], [X(0), hor + 8]], n ? '#4a4060' : '#8a6a58'); poly(x, [[X(104), 0], [X(102), 0], [X(0), hor + 5], [X(0), hor + 8]], n ? '#151124' : '#4a3230'); }
  // 大きな 丸い まど
  const cx = 128, cy = 39, r = 27; disc(x, cx, cy, r + 4.4, n ? '#171326' : '#4a3230'); disc(x, cx, cy, r + 3, n ? '#5a4c6c' : '#a07e64'); disc(x, cx, cy, r + 0.8, n ? '#171326' : '#4a3230'); x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip(); x.fillStyle = n ? grad(x, cy - r, cy + r, '#0e1640', '#1e2c68', '#40509a') : grad(x, cy - r, cy + r, '#8a9ac8', '#c8b4cc', '#f4d0a8'); x.fillRect(cx - r, cy - r, r * 2, r * 2); // 夕方 か 夜の 空
  for (let i = 0; i < 26; i++) disc(x, cx - r + rnd(i, 2.2) * r * 2, cy - r + rnd(i, 3.9) * r * 1.5, 0.3 + rnd(i, 5.1) * 0.5, n ? '#ffffff' : 'rgba(255,255,255,0.45)');
  glow(x, cx + 7, cy - 5, 28, n ? '255,246,206' : '255,250,232', 0.8); disc(x, cx + 7, cy - 5, 11.5, n ? '#fff4c4' : '#fff8e4'); for (const [a, b, q] of [[3, -8, 2.2], [11, -3, 2.8], [5, 0, 1.5]]) disc(x, cx + a, cy + b, q, n ? 'rgba(226,206,144,0.75)' : 'rgba(236,220,196,0.8)'); hills(x, cy + r, 7, 3, 0.09, 0.8, n ? '#1a2450' : '#a08aa4'); mistBand(x, cy + r - 6, 5, n ? '#8494c8' : '#ffffff', 0.3, 2.9); x.restore();
  x.strokeStyle = n ? '#171326' : '#5a4038'; x.lineWidth = 1.7; for (const a of [0, Math.PI / 2]) { x.beginPath(); x.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
  // はり・荷物
  for (const [a, b, w, h, o] of [[6, 16, 26, 18, 1], [34, 12, 18, 14, 0], [204, 15, 22, 17, 0], [228, 24, 24, 26, 0], [209, 27, 14, 12, 1]]) crate(x, a, hor - b, w, h, n, o); for (const px of [58, 194]) { oval(x, px, hor - 5, 8, 7, n ? '#54465c' : '#b08c60'); oval(x, px - 2, hor - 7, 4, 3.6, n ? '#6e5e74' : '#d8b684'); poly(x, [[px - 3, hor - 11], [px + 3, hor - 11], [px + 5, hor - 16], [px - 5, hor - 16]], n ? '#4a3e54' : '#a07e54'); box(x, px - 3.4, hor - 12, 6.8, 1.2, n ? '#8a7a80' : '#e0c890'); }
  // 月の 光の すじ
  const y0 = cy + r * 0.62, g = x.createLinearGradient(cx, y0, cx, BH); g.addColorStop(0, n ? 'rgba(210,222,255,0.05)' : 'rgba(255,232,200,0.05)'); g.addColorStop(0.16, n ? 'rgba(210,222,255,0.34)' : 'rgba(255,232,200,0.36)'); g.addColorStop(1, 'rgba(210,222,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(cx - r * 0.78, y0); x.lineTo(cx + r * 0.78, y0); x.lineTo(cx + 74, BH); x.lineTo(cx - 74, BH); x.closePath(); x.fill();
  for (let i = 0; i < 40; i++) disc(x, cx + (rnd(i, 1.7) - 0.5) * 92, 30 + rnd(i, 4.3) * 60, 0.35 + rnd(i, 2.9) * 0.4, n ? 'rgba(226,234,255,0.7)' : 'rgba(255,244,220,0.7)');
}
function atticFloor(x, hor, n) {
  boards(x, hor, n ? ['#3e364e', '#383046', '#544a66', '#221c30'] : ['#8a6c60', '#7e6256', '#aa8a78', '#583f38']); box(x, 0, hor, BW, 3, 'rgba(0,0,0,0.35)');
  // ゆかに うつる まど
  x.save(); x.beginPath(); x.ellipse(128, hor + 32, 62, 22, 0, 0, Math.PI * 2); x.clip(); x.fillStyle = n ? 'rgba(178,194,255,0.34)' : 'rgba(255,226,186,0.38)'; x.fillRect(60, hor, 140, 70); x.strokeStyle = n ? 'rgba(30,24,50,0.4)' : 'rgba(80,54,48,0.35)'; x.lineWidth = 3; x.beginPath(); x.moveTo(128, hor + 6); x.lineTo(128, hor + 60); x.moveTo(60, hor + 32); x.lineTo(196, hor + 32); x.stroke(); x.restore(); glow(x, 128, hor + 32, 70, n ? '190,204,255' : '255,232,200', 0.24);
  flatSack(x, 28, 102, 1.1, n); flatSack(x, 230, 112, 1.3, n); for (let i = 0; i < 26; i++) { const px = rnd(i, 5.1) * BW, y = hor + 4 + rnd(i, 6.7) * (BH - hor - 6), a = rnd(i, 3.3) * 3; x.strokeStyle = n ? 'rgba(196,186,150,0.5)' : '#e4cc94'; x.lineWidth = 0.6; x.beginPath(); x.moveTo(px, y); x.lineTo(px + Math.cos(a) * 5, y + Math.sin(a) * 1.6); x.stroke(); }
}
export function drawC14aBg(x, d, hor) { ({ c14a_road: drawRoad, c14a_store: drawStore, c14a_attic: drawAttic })[d.deco](x, hor, !!d.night); }
export function drawC14aFloorBg(x, d, hor) { ({ c14a_road: roadFloor, c14a_store: storeFloor, c14a_attic: atticFloor })[d.deco](x, hor, !!d.night); }
export { rnd, disc, oval, poly, box, grad, glow, hills, mistBand, boards }; // 第2幕（c14b-bg.js）も おなじ どうぐで かく
