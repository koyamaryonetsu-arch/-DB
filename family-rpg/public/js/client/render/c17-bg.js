// 第5部 第3章（第159回）の 戦いの 背景 6まい（c9b-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）
// ・c17a_iron … 鉄の森: 赤茶の 幹・うす緑の 金物の 葉（風鈴）・こけと 古い 鉄の 板の 地面
// ・c17b_cradle … ゆりかごの 間（卵番の 部屋）: 青緑の 布の かべ・船の あばら・布団の 床・奥まで ならぶ、からの 入った ゆりかご
// ・c17b_garden … 船の 庭: うその 夜空・二つの 月・紫の 草。空の つぎ目が うっすら 見える
// ・c17c_land … 番号の 大地: 白い 紙に、うすい 線だけ（ぬり絵の、ぬる 前）。1か所だけ、色の ついた 花
// ・c17c_sky … 白い 空の 上: 雲の 海と、下に 丸い 大地
// ・c17d_deck … 星の 甲板: 流れる 星・下に 丸い 大地と 家の ような 灯り・こけの 生えた 板
// まん中（x 70〜190）は 静かに。色は 土地の 絵（tiles-c17a.js・c17a-scene-parts.js・c17b-air.js）と おなじ。歯車・けむりは かかない
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth } from './c15d-bg-kit.js';
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C17_BG = {
  c17a_iron: { hi: 3, sky: ['#3c6460', '#6c9c8c', '#acd0ac', '#eef4cc'], far: '#7ca894', near: '#4c7868', ground: ['#a0ae78', '#5c6c50'], deco: 'c17a_iron', foot: ['40,52,40', 0.3] },
  c17b_cradle: { hi: 3, sky: ['#222e3a', '#465a66', '#7c9298', '#ecdcb4'], far: '#566c78', near: '#2c3a48', ground: ['#5e7c84', '#435c68'], deco: 'c17b_cradle', foot: ['36,32,60', 0.3] },
  c17b_garden: { hi: 3, sky: ['#120f3c', '#2a2468', '#5c4494', '#c8a4cc'], far: '#6c549c', near: '#343468', ground: ['#7c5cac', '#3c3070'], deco: 'c17b_garden', foot: ['32,20,72', 0.34] },
  c17c_land: { hi: 3, sky: ['#eceeea', '#f2f2ec', '#f6f5ee', '#faf8f0'], far: '#e4e6e2', near: '#d8dcdc', ground: ['#f6f4ea', '#e6e6de'], deco: 'c17c_land', foot: ['96,112,130', 0.3] },
  c17c_sky: { hi: 3, sky: ['#d4e0ea', '#e0e8ee', '#ecf0f0', '#f8f6ee'], far: '#c8d4dc', near: '#b4c4d0', ground: ['#f4f6f4', '#ccdae4'], deco: 'c17c_sky', foot: ['104,132,160', 0.32] },
  c17d_deck: { hi: 3, sky: ['#141c4c', '#28367c', '#5464ac', '#a89cd0'], far: '#5464ac', near: '#28367c', ground: ['#a8906c', '#5c4c50'], deco: 'c17d_deck', foot: ['44,28,40', 0.32] },
};
export const C17_DECOS = new Set(Object.keys(C17_BG));
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor); // 奥（0）→ 手前（1）

// ───── 鉄の森 ─────
const RU = ['#5c3230', '#a05a44', '#d08c64', '#ffdcb4'], LFS = [['#66907e', '#b0d6b4', '#eefce0'], ['#4c7468', '#88b498', '#dcf4d4'], ['#b08c58', '#ecd8a0', '#fff4d0']];
const chime = (x, a, y, L, z, t, C) => { line(x, [[a, y], [a, y + L]], 0.3 * z, C[0]); x.save(); x.translate(a, y + L); x.rotate(t); x.scale(z, z); poly(x, [[0, 0], [2.6, 1.6], [4.6, 6], [0, 13.6], [-4.6, 6], [-2.6, 1.6]], C[0]); poly(x, [[0, 0.7], [2, 1.9], [3.9, 6], [0, 12.4]], C[1]); poly(x, [[0, 0.7], [-2, 1.9], [-3.9, 6], [0, 12.4]], C[2]); x.restore(); };
const ironTree = (x, a, y, w, C, far, s) => { // 鉄の 幹: 板を 巻いた つつ。わの つぎ目と びょう
  const g = x.createLinearGradient(a - w, 0, a + w, 0); if (!far) { g.addColorStop(0, C[2]); g.addColorStop(0.28, C[3]); g.addColorStop(0.5, C[2]); g.addColorStop(0.78, C[1]); g.addColorStop(1, C[0]); }
  smooth(x, [[a - w * 2, y + 2], [a - w * 1.1, y - 5], [a - w * 0.86, y - 40], [a - w * 0.8, -20], [a + w * 0.8, -20], [a + w * 0.86, y - 40], [a + w * 1.1, y - 5], [a + w * 2, y + 2]], far || C[0]); if (far) return;
  smooth(x, [[a - w * 1.8, y + 1.4], [a - w, y - 5], [a - w * 0.76, y - 40], [a - w * 0.7, -20], [a + w * 0.7, -20], [a + w * 0.76, y - 40], [a + w, y - 5], [a + w * 1.8, y + 1.4]], g);
  for (let i = 0, b = y - 10; b > -4; i++, b -= 11 + rnd(i, s) * 7) { const q = w * 0.82; line(x, [[a - q, b - 1], [a, b + 1], [a + q, b - 1]], 0.7, RU[0]); line(x, [[a - q, b + 0.1], [a, b + 2], [a + q, b + 0.1]], 0.4, '#e8b890'); for (const d of [-0.62, -0.2, 0.24, 0.64]) { disc(x, a + d * w + 0.3, b - 2.2, 0.75, RU[0]); disc(x, a + d * w, b - 2.5, 0.6, '#ffecc8'); } }
  for (const [d, q] of [[-1.3, 0.8], [-0.2, 1], [1, 0.8]]) mossBall(x, a + d * w, y + 0.6, w * q * 0.62);
};
const mossBall = (x, a, y, r) => { oval(x, a, y, r, r * 0.6, '#4c7c44'); oval(x, a - r * 0.05, y - r * 0.08, r * 0.92, r * 0.5, '#7cac54'); oval(x, a - r * 0.24, y - r * 0.24, r * 0.5, r * 0.22, '#b4d878'); };
function ironBack(x, hor, n) {
  sky(x, hor, n ? ['#142c3c', '#24484c', '#3c6860', '#6c9484'] : C17_BG.c17a_iron.sky); glow(x, 128, hor - 34, 78, n ? '180,230,210' : '255,250,210', n ? 0.4 : 0.7);
  const F = n ? ['#345c5c', '#284c50'] : ['#94b8a0', '#789c88'];
  for (const [a, w] of [[18, 3], [47, 2.6], [70, 2.2], [92, 1.8], [118, 1.6], [143, 1.6], [167, 2], [190, 2.4], [214, 2.8], [240, 3]]) ironTree(x, a, hor + 1, w, RU, F[0]); for (let i = 0; i < 90; i++) { const a = rnd(i, 3.1) * BW, y = rnd(i, 4.7) * 26 - 4; oval(x, a, y, 5, 3.4, F[0]); }
  for (const [a, w] of [[30, 4.2], [62, 3.4], [194, 3.4], [226, 4.2]]) ironTree(x, a, hor + 1, w, RU, F[1]); for (let i = 0; i < 60; i++) { const a = rnd(i, 5.3) * BW, y = rnd(i, 6.1) * 14 - 5; oval(x, a, y, 6, 3.6, F[1]); }
  smooth(x, [[-10, hor + 4], [20, hor - 5], [60, hor - 1], [100, hor - 4], [150, hor - 1], [200, hor - 5], [266, hor - 1], [266, hor + 6], [-10, hor + 6]], n ? '#30584c' : '#7ca468');
  // 左右の 太い 幹・枝・葉の 風鈴（まん中は あける）
  for (const [a, w, s] of [[8, 11, 1.3], [250, 12, 2.1], [48, 5.4, 3.3], [210, 5.4, 4.7]]) { const y = hor + (w > 8 ? 9 : 3); ironTree(x, a, y, w, RU, 0, s); }
  for (const P of [[[10, 26], [32, 14], [58, 13], [82, 5]], [[246, 24], [224, 13], [198, 12], [174, 4]], [[48, 38], [62, 28], [76, 26]], [[210, 38], [196, 28], [182, 26]]]) { line(x, P, 2.6, RU[0]); line(x, P, 1.8, RU[1]); line(x, P.map(([a, b]) => [a - 0.2, b - 0.5]), 0.6, RU[2]); }
  for (let i = 0; i < 46; i++) { const l = i % 2, u = rnd(i, 8.3), a = l ? 14 + u * 74 : 242 - u * 74, y = -3 + rnd(i, 9.1) * 8 + (1 - u) * 8, z = 0.6 + rnd(i, 2.3) * 0.45; chime(x, a, y, 2 + rnd(i, 7.1) * 13 * (1.1 - u * 0.6), z, (rnd(i, 1.9) - 0.5) * 0.5, LFS[i % 7 === 3 ? 2 : i % 3 ? 0 : 1]); }
  for (let i = 0; i < 16; i++) { const a = 90 + rnd(i, 4.4) * 76; chime(x, a, -8, 3 + rnd(i, 3.9) * 6, 0.62, (rnd(i, 1.3) - 0.5) * 0.4, LFS[1]); }
  if (n) { x.fillStyle = 'rgba(20,36,72,0.42)'; x.fillRect(0, 0, BW, hor + 1); } for (let i = 0; i < 14; i++) { const a = rnd(i, 61) * BW, b = 16 + rnd(i, 62) * (hor - 20); glow(x, a, b, 3.4, '255,250,210', 0.5); disc(x, a, b, 0.5, '#fffff0'); }
}
function ironFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, '#94ac70', '#6c7c58'); x.fillRect(0, hor, BW, BH - hor);
  // 古い 鉄の 板（奥ほど 細かい）
  const Y = [0, 0.16, 0.34, 0.55, 0.78, 1.02].map((k) => near(hor, k)); for (let r = 0; r < 5; r++) for (let c = -5; c < 5; c++) { const o = r % 2 ? 0.5 : 0, X = (u, y) => 128 + (u + o) * 38 * (0.42 + ((y - hor) / (BH - hor)) * 0.9), y0 = Y[r], y1 = Y[r + 1], q = [[X(c, y0), y0], [X(c + 1, y0), y0], [X(c + 1, y1), y1], [X(c, y1), y1]], v = rnd(r * 11 + c + 6, 3.7); poly(x, q, v > 0.78 ? '#a8967a' : v > 0.4 ? '#a09c80' : '#98967a'); line(x, [q[0], q[1]], 0.5, '#c4c0a0'); line(x, [q[3], q[0]], 0.5, '#6c6a58'); line(x, [q[3], q[2]], 0.7, '#6c6a58'); const z = 0.4 + r * 0.16; for (const [i, d] of [[0, 1], [1, -1]]) disc(x, q[i][0] + d * 3.4 * z, q[i][1] + 1.6 * z, 0.75 * z, '#d8d4b4'); }
  // こけ（はしに 多く、まん中は 平ら）
  for (let i = 0; i < 90; i++) { const k = rnd(i, 21), y = near(hor, k), a = rnd(i, 22) * BW, m = Math.abs(a - 128) / 128; if (rnd(i, 23) > 0.16 + m * 1.1) continue; mossBall(x, a, y, 2 + k * 6 * (0.5 + m)); }
  for (const [a, y, z, t] of [[36, BH - 14, 0.8, 1.2], [60, BH - 5, 0.9, -0.8], [214, BH - 12, 0.8, 2], [196, BH - 4, 0.7, 0.6], [84, hor + 9, 0.5, 1.6]]) { x.save(); x.translate(a, y); x.scale(1, 0.6); chime(x, 0, 0, 0, z, t, LFS[0]); x.restore(); }
  if (n) { x.fillStyle = 'rgba(20,36,72,0.42)'; x.fillRect(0, hor, BW, BH - hor); }
}

// ───── ゆりかごの 間（卵番の 部屋）─────
// 色は tiles-c17b.js と おなじ: 夜の 青緑の 布の かべ・クリーム色の 船の あばら・つぎはぎの 布団の 床・足もとの 灯り
const EGGS = [['#ffb4d0', '#a4e4f8'], ['#ffeca0', '#ccb4ff'], ['#a4e4f8', '#ffeca0']];
const cradle = (x, a, y, z, i) => { // クリーム色の ゆりかご。中に、われた 卵の から（内がわが 虹色）
  x.save(); x.translate(a, y); x.scale(z, z); oval(x, 0, 6.6, 11.6, 2, 'rgba(20,28,40,0.4)'); line(x, [[-10.4, 3], [-5, 6.4], [0, 7], [5, 6.4], [10.4, 3]], 1.7, '#5c3230'); line(x, [[-10, 2.8], [-5, 5.9], [0, 6.5], [5, 5.9], [10, 2.8]], 0.8, '#c07a58');
  oval(x, 0, -2, 11, 3.9, '#5c4a40'); oval(x, 0, -2, 10.3, 3.3, '#fff6e4'); oval(x, 0, -1.7, 9, 2.5, '#6c8478');
  // 半分に われた から: 丸い おわんの 形で、口が ななめに 見える（内がわが 虹色）＋ となりに かけら
  const C = EGGS[i % 3]; x.rotate(i % 2 ? 0.14 : -0.14); disc(x, -1, -3.2, 5.9, '#6c6458'); disc(x, -1, -3.2, 5.3, '#fffaf0'); disc(x, -3.6, -1.6, 0.7, '#a8d8c4'); disc(x, 2, -1.2, 0.6, '#f4c0b4');
  const e = [[-6.9, -4.4], [-6, -7.2], [-4.6, -6.4], [-3, -8.8], [-1.2, -7.4], [0.6, -8.4], [2.4, -6.4], [4, -6.6], [4.9, -4], [2, -2.7], [-1, -2.4], [-4, -2.8]]; poly(x, e, '#6c6458'); poly(x, e.map(([u, v]) => [(u + 1) * 0.88 - 1, (v + 5) * 0.84 - 5]), C[0]); oval(x, 0.6, -4.8, 2.7, 1.4, C[1]); oval(x, -2.6, -5.4, 1.4, 0.8, '#ffffff'); x.rotate(i % 2 ? -0.14 : 0.14);
  poly(x, [[5, -1.6], [5.6, -4.2], [7.4, -3.4], [8.8, -1.6]], '#6c6458'); poly(x, [[5.6, -1.6], [6, -3.4], [7.2, -2.8], [8, -1.6]], '#fffaf0');
  smooth(x, [[-11.2, -1.6], [-9.6, 3], [-5, 5.4], [5, 5.4], [9.6, 3], [11.2, -1.6], [6, 0.9], [0, 1.7], [-6, 0.9]], '#5c4a40'); smooth(x, [[-10.4, -0.8], [-9, 2.6], [-4.8, 4.7], [4.8, 4.7], [9, 2.6], [10.4, -0.8], [6, 1.6], [0, 2.4], [-6, 1.6]], '#f0dcb8'); poly(x, [[-2.4, 2.4], [2.4, 2.4], [2.4, 5], [-2.4, 5]], '#8c7458'); poly(x, [[-2, 2.7], [2, 2.7], [2, 4.7], [-2, 4.7]], '#fffaf0'); line(x, [[-1.1, 3.7], [1.1, 3.7]], 0.5, '#6c6458'); x.restore(); };
const footLamp = (x, a, y, r) => { glow(x, a, y, r * 8, '255,206,130', 0.6); oval(x, a, y + r * 0.7, r * 1.5, r * 0.6, '#5c5850'); disc(x, a, y, r * 1.12, '#a88c60'); disc(x, a, y, r, '#ffe0a0'); disc(x, a - r * 0.25, y - r * 0.3, r * 0.5, '#fffaec'); };
const vault = (x, w, h, hor) => { x.moveTo(128 - w, hor + 2); x.bezierCurveTo(128 - w, hor - h * 1.3, 128 + w, hor - h * 1.3, 128 + w, hor + 2); };
function cradleBack(x, hor) {
  sky(x, hor, C17_BG.c17b_cradle.sky); glow(x, 128, hor - 2, 90, '255,214,150', 0.62);
  // 布ばりの かべと、船の あばら（奥へ 5本）
  for (let r = 0; r < 5; r++) { const w = 44 + r * 25, h = 32 + r * 14, C = ['#71878e', '#5e7682', '#4e6470', '#3e525e', '#30424e'][r], b = 1.7 + r * 0.8; x.fillStyle = C; x.beginPath(); x.rect(0, -10, BW, hor + 12); vault(x, w, h, hor); x.closePath(); x.fill('evenodd'); for (const [k, c] of [[1.5, '#4a4a48'], [1, '#c4baa0'], [0.36, '#ece2c4']]) { x.strokeStyle = c; x.lineWidth = b * k; x.beginPath(); vault(x, w, h, hor); x.stroke(); } x.strokeStyle = 'rgba(232,200,136,0.55)'; x.lineWidth = 0.6; x.beginPath(); vault(x, w + 7 + r, h + 4 + r * 0.6, hor); x.stroke(); }
  let q = 0; for (const [y, z, d0, gap, n] of [[hor - 13, 0.18, 15, 5.4, 6], [hor - 8.5, 0.27, 17, 8, 8], [hor - 3, 0.4, 25, 12, 9]]) for (const s of [-1, 1]) { const u = 128 + s * (d0 - gap * 0.6), v = 128 + s * (d0 + (n - 0.4) * gap), k = y + z * 6; poly(x, [[u, k], [v, k], [v, hor + 1], [u, hor + 1]], '#7c7464'); line(x, [[u, k], [v, k]], 1, '#dcd2b4'); for (let i = 0; i < n; i++) cradle(x, 128 + s * (d0 + i * gap), y, z, q++); } // 段の 上に、奥まで ならぶ ゆりかご
}
function cradleFloor(x, hor) {
  x.fillStyle = '#4e6068'; x.fillRect(0, hor, BW, BH - hor); const Q = [['#54707a', '#6a8a90'], ['#5a7668', '#72907e'], ['#586a86', '#7084a0'], ['#607078', '#788a92']], Y = [0, 0.1, 0.24, 0.42, 0.64, 0.9, 1.2].map((k) => near(hor, k)), X = (u, y) => 128 + u * 26 * (0.42 + ((y - hor) / (BH - hor)) * 0.9);
  // つぎはぎの 布団の 床（まん中が ふっくら 明るい）
  for (let r = 0; r < 6; r++) for (let c = -13; c < 13; c++) { const y0 = Y[r], y1 = Y[r + 1], m = (y0 + y1) / 2, C = Q[(rnd(r * 29 + c + 14, 4.1) * 4) | 0], g = 0.7; poly(x, [[X(c, y0) + g, y0 + 0.4], [X(c + 1, y0) - g, y0 + 0.4], [X(c + 1, y1) - g, y1 - 0.4], [X(c, y1) + g, y1 - 0.4]], C[0]); oval(x, X(c + 0.46, m), m - (y1 - y0) * 0.1, X(1, m) * 0.34 - 43.5, (y1 - y0) * 0.26, `${C[1]}70`); }
  // まん中の 丸い 敷物（夜の むらさき・金の ふち）
  oval(x, 128, hor + 29, 92, 17.6, '#4c4868'); oval(x, 128, hor + 28.4, 90, 16.4, '#d8c49c'); oval(x, 128, hor + 28.4, 87.4, 15.4, '#746c92'); oval(x, 128, hor + 28, 78, 13, '#8078a0'); for (let i = 0; i < 26; i++) { const t = i * TAU / 26; disc(x, 128 + Math.cos(t) * 82.6, hor + 28.3 + Math.sin(t) * 14.2, 0.6, '#fff0c0'); } glow(x, 128, hor + 14, 84, '255,220,160', 0.3);
  let q = 0; for (const [a, y, z] of [[42, hor + 6, 0.72], [17, hor + 12, 0.92], [214, hor + 6, 0.72], [239, hor + 12, 0.92], [15, hor + 35, 1.4], [241, hor + 35, 1.4]]) cradle(x, a, y, z, q++); for (const [a, y, r] of [[70, hor + 6, 1.4], [186, hor + 6, 1.4], [92, hor + 3, 1], [164, hor + 3, 1], [27, hor + 21, 2], [229, hor + 21, 2], [44, BH - 6, 2.6], [212, BH - 6, 2.6]]) footLamp(x, a, y, r);
}

// ───── 船の 庭（うその 空）─────
const MOON = (x, a, b, r, c, l) => { glow(x, a, b, r * 3, '255,240,220', 0.5); disc(x, a, b, r, c); x.save(); x.beginPath(); x.arc(a, b, r, 0, TAU); x.clip(); for (const [u, v, w] of [[-0.35, 0.1, 0.26], [0.3, -0.35, 0.2], [0.2, 0.45, 0.3]]) disc(x, a + u * r, b + v * r, w * r, l); x.restore(); };
const blades = (x, a, y, s, C, n = 5, i0 = 0) => { for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 0.32 + (rnd(i + i0, 5.1) - 0.5) * 0.2 + 0.16, h = s * (0.8 + rnd(i + i0, 6.7) * 0.4), w = s * 0.1, X = a + (i - (n - 1) / 2) * s * 0.16, tx = X + Math.sin(t) * h * 1.1, ty = y - Math.cos(t) * h; x.fillStyle = C[i % C.length]; x.beginPath(); x.moveTo(X - w, y); x.quadraticCurveTo(X - w * 0.4 + Math.sin(t) * h * 0.3, y - h * 0.6, tx, ty); x.quadraticCurveTo(X + w * 1.4 + Math.sin(t) * h * 0.4, y - h * 0.5, X + w, y); x.fill(); } };
const PU = ['#5c4494', '#7c5cb4', '#a07cd0', '#c4a0e4'], PF = ['#54409a', '#6c50ac', '#8464c0'];
const bloom = (x, a, y, s, c) => { line(x, [[a, y], [a + s * 0.1, y - s * 1.6]], s * 0.14, '#5c4494'); const b = y - s * 1.7; glow(x, a, b, s * 2, '255,230,250', 0.3); for (let i = 0; i < 5; i++) { const t = i * TAU / 5 - 1.57; oval(x, a + Math.cos(t) * s * 0.42, b + Math.sin(t) * s * 0.36, s * 0.32, s * 0.28, c); } disc(x, a, b, s * 0.2, '#fff0a8'); };
function gardenBack(x, hor) {
  sky(x, hor, C17_BG.c17b_garden.sky); for (let i = 0; i < 110; i++) { const r = rnd(i, 3.3); disc(x, rnd(i, 1.7) * BW, rnd(i, 2.9) ** 1.3 * (hor - 16), 0.25 + r * 0.45, `rgba(255,${(240 - r * 20) | 0},${(236 - r * 16) | 0},${(0.4 + r * 0.55).toFixed(2)})`); }
  // うその 空の つぎ目（丸い 天じょうの 板）と、小さな へこみ
  x.strokeStyle = 'rgba(210,196,255,0.17)'; x.lineWidth = 0.7; for (const w of [-150, -92, -34, 34, 92, 150]) { x.beginPath(); x.moveTo(128 + w * 0.16, -4); x.quadraticCurveTo(128 + w * 0.84, hor * 0.4, 128 + w, hor); x.stroke(); } for (const y of [24, 52]) { x.beginPath(); x.moveTo(-4, y + 12); x.quadraticCurveTo(128, y - 12, 260, y + 12); x.stroke(); }
  MOON(x, 50, 27, 12, '#f8e8c8', '#e0c498'); MOON(x, 207, 19, 7.6, '#c8dcf4', '#98b4dc');
  ['#7c62ac', '#5c4c94', '#443c7c'].forEach((c, i) => { const P = [[-8, hor + 4]]; for (let a = -8; a <= 264; a += 4) P.push([a, hor - 13 + i * 5 - Math.sin(a / (25 - i * 4) + i * 2) * 3 - Math.sin(a / 51 + i) * 4]); P.push([264, hor + 4]); poly(x, P, c); });
  // 丸く かりこんだ 木（左右だけ）と 遠い 草
  for (const [a, y, r] of [[18, hor + 2, 14], [44, hor + 1, 8], [214, hor + 1, 8], [240, hor + 2, 14]]) { poly(x, [[a - r * 0.12, y], [a + r * 0.12, y], [a + r * 0.1, y - r], [a - r * 0.1, y - r]], '#54406c'); disc(x, a, y - r * 1.5, r, '#3c4c84'); disc(x, a - r * 0.08, y - r * 1.56, r * 0.9, '#4c6c9c'); oval(x, a - r * 0.3, y - r * 1.9, r * 0.5, r * 0.34, '#7ca4c0'); for (let i = 0; i < 5; i++) disc(x, a + (rnd(i, a) - 0.5) * r * 1.3, y - r * 1.5 + (rnd(i, a + 1) - 0.5) * r * 1.3, r * 0.07 + 0.3, '#ffe0f0'); }
  for (let i = 0; i < 60; i++) blades(x, i * 4.4 - 2, hor + 2, 4.4 + rnd(i, 8) * 1.8, PF, 3, i);
}
function gardenFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#7c5cb0', '#463880'); x.fillRect(0, hor, BW, BH - hor); for (let i = 0; i < 110; i++) { const k = rnd(i, 41), y = near(hor, k); oval(x, rnd(i, 42) * BW, y, 5 + k * 12, 1 + k * 1.8, i % 2 ? 'rgba(160,124,212,0.24)' : 'rgba(64,48,120,0.24)'); }
  oval(x, 128, hor + 27, 88, 14, 'rgba(188,160,224,0.34)');
  const L = Array.from({ length: 130 }, (_, i) => [rnd(i, 43) * BW, rnd(i, 44), i]).sort((a, b) => a[1] - b[1]); for (const [a, k, i] of L) { const m = Math.abs(a - 128); if (m < 78 && k < 0.86 && rnd(i, 45) > 0.14) continue; const y = near(hor, k); blades(x, a, y, 3.4 + k * 7.5 + (m > 92 ? 2.5 : 0), PU, 4, i); if (i % 9 === 0) bloom(x, a + 3, y, 1.6 + k * 2.2, ['#ffd0e4', '#fff0f8', '#c8e4ff'][i % 3]); }
}

// ───── 番号の 大地（白い 紙に 線だけ）─────
const INK = '#a4b0bc', INK2 = '#c0c8ce', PAP = '#f8f6ee';
const sketch = (x, P, w = 0.8, c = INK, f = null) => { if (f) smooth(x, P, f); x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; const n = P.length; x.beginPath(); x.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); P.forEach((p, i) => { const q = P[(i + 1) % n]; x.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); x.closePath(); x.stroke(); };
const curl = (x, P, w = 0.8, c = INK) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) x.quadraticCurveTo(P[i][0], P[i][1], i === P.length - 2 ? P[i + 1][0] : (P[i][0] + P[i + 1][0]) / 2, i === P.length - 2 ? P[i + 1][1] : (P[i][1] + P[i + 1][1]) / 2); x.stroke(); };
const cloudP = (a, y, s) => [[a - 13 * s, y + 3 * s], [a - 14 * s, y - 3 * s], [a - 7 * s, y - 4 * s], [a - 5 * s, y - 10 * s], [a + 4 * s, y - 9 * s], [a + 6 * s, y - 4 * s], [a + 13 * s, y - 4 * s], [a + 14 * s, y + 3 * s]];
const drawTree = (x, a, y, s) => { curl(x, [[a - 2 * s, y], [a - 1.4 * s, y - 8 * s], [a - 2 * s, y - 13 * s]], 0.8); curl(x, [[a + 2 * s, y], [a + 1.4 * s, y - 8 * s], [a + 2 * s, y - 13 * s]], 0.8); sketch(x, [[a - 10 * s, y - 13 * s], [a - 11 * s, y - 21 * s], [a - 5 * s, y - 27 * s], [a + 3 * s, y - 28 * s], [a + 10 * s, y - 23 * s], [a + 11 * s, y - 15 * s], [a + 4 * s, y - 11 * s], [a - 4 * s, y - 11 * s]], 0.9, INK, PAP); curl(x, [[a - 5 * s, y - 20 * s], [a - 2 * s, y - 23 * s], [a + 1 * s, y - 21 * s]], 0.6, INK2); curl(x, [[a + 1 * s, y - 16 * s], [a + 4 * s, y - 18 * s], [a + 7 * s, y - 16 * s]], 0.6, INK2); };
const flowerL = (x, a, y, s, c = null) => { curl(x, [[a, y], [a + s * 0.4, y - s * 3], [a, y - s * 5]], 0.7, c ? '#6cac58' : INK); for (let i = 0; i < 5; i++) { const t = i * TAU / 5 - 1.57, p = a + Math.cos(t) * s * 1.3, q = y - s * 5.8 + Math.sin(t) * s * 1.2; if (c) oval(x, p, q, s, s * 0.9, c); x.strokeStyle = c ? '#c8607c' : INK; x.lineWidth = 0.6; x.beginPath(); x.ellipse(p, q, s, s * 0.9, 0, 0, TAU); x.stroke(); } disc(x, a, y - s * 5.8, s * 0.7, c ? '#ffdc64' : PAP); if (!c) { x.beginPath(); x.arc(a, y - s * 5.8, s * 0.7, 0, TAU); x.stroke(); } };
function landBack(x, hor) {
  sky(x, hor, C17_BG.c17c_land.sky); for (const [a, y, s] of [[34, 22, 1], [92, 12, 0.6], [178, 16, 0.7], [226, 28, 1.05]]) sketch(x, cloudP(a, y, s), 0.8, INK2, '#fcfbf6');
  const hill = (y0, A, f, p, c, w, fill) => { const P = []; for (let a = -8; a <= 264; a += 4) P.push([a, y0 - Math.sin(a * f + p) * A - Math.sin(a * f * 2.3 + p) * A * 0.4]); poly(x, [...P, [264, hor + 3], [-8, hor + 3]], fill); line(x, P, w, c); };
  hill(hor - 24, 9, 0.026, 1.1, INK2, 0.8, '#f3f3ee'); hill(hor - 13, 6, 0.034, 3.4, INK2, 0.9, '#f6f5ee'); hill(hor - 4, 3, 0.045, 0.6, INK, 1, PAP); drawTree(x, 20, hor + 3, 1.25); drawTree(x, 50, hor, 0.7); drawTree(x, 237, hor + 3, 1.25); drawTree(x, 205, hor, 0.7);
}
function landFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#f8f6ec', '#e8e8e0'); x.fillRect(0, hor, BW, BH - hor); curl(x, [[128 - 14, hor + 1], [96, hor + 14], [70, hor + 24], [46, BH]], 0.9, INK2); curl(x, [[128 + 14, hor + 1], [160, hor + 14], [186, hor + 24], [210, BH]], 0.9, INK2);
  for (let i = 0; i < 26; i++) { const k = rnd(i, 51), y = near(hor, k * 0.94), a = rnd(i, 52) * BW, s = 0.5 + k; if (Math.abs(a - 128) < 82) continue; for (const d of [-1.6, 0, 1.6]) curl(x, [[a + d * s, y], [a + d * s * 1.2, y - 2 * s], [a + d * s * 1.8, y - 3.8 * s]], 0.7, INK2); } for (const [a, y, s] of [[26, BH - 10, 1.9], [44, hor + 16, 1.1], [212, hor + 15, 1.1], [190, BH - 5, 1.6]]) flowerL(x, a, y, s); for (const [a, y, s] of [[70, BH - 5, 1], [168, hor + 9, 0.6]]) sketch(x, [[a - 7 * s, y], [a - 5 * s, y - 4 * s], [a, y - 5 * s], [a + 6 * s, y - 3 * s], [a + 7 * s, y]], 0.8, INK, '#f2f1ea');
  glow(x, 230, BH - 14, 30, '255,226,170', 0.55); oval(x, 230, BH - 8, 15, 3.6, 'rgba(140,200,110,0.55)'); flowerL(x, 224, BH - 8, 2, '#ffa8bc'); flowerL(x, 236, BH - 6, 1.6, '#ffc890'); // 名前を よんだ 所から、色が もどる
}

// ───── 白い 空の 上 ─────
const heap = (x, y, amp, s, C, dy) => { for (let a = -14; a < BW + 20; a += 11 * s) { const r = (8 + rnd(a, s) * 6) * s; oval(x, a, y + rnd(a, s + 1) * amp + dy, r, r * 0.66, C[0]); } for (let a = -14; a < BW + 20; a += 11 * s) { const r = (8 + rnd(a, s) * 6) * s; oval(x, a - r * 0.08, y + rnd(a, s + 1) * amp + dy + r * 0.12, r * 0.94, r * 0.62, C[1]); } };
const WORLD = (x, cx, cy, r, sq, day) => { // 下に 見える 丸い 大地
  x.save(); x.beginPath(); x.ellipse(cx, cy, r, r * sq, 0, 0, TAU); x.clip(); x.fillStyle = grad(x, cy - r * sq, cy, ...(day ? ['#eef2f0', '#dde6ea'] : ['#dce4f0', '#a8b8dc'])); x.fillRect(cx - r, cy - r, r * 2, r * 2);
  for (const [u, v, w, h] of [[-0.42, -0.62, 0.2, 0.1], [-0.1, -0.78, 0.24, 0.07], [0.26, -0.66, 0.22, 0.1], [0.52, -0.5, 0.16, 0.08], [-0.66, -0.4, 0.14, 0.08], [0.06, -0.5, 0.18, 0.08]]) { oval(x, cx + u * r, cy + v * r * sq, w * r, h * r, day ? '#f8f8f0' : '#eef0f4'); x.strokeStyle = 'rgba(150,166,184,0.7)'; x.lineWidth = 0.6; x.beginPath(); x.ellipse(cx + u * r, cy + v * r * sq, w * r, h * r, 0, 0, TAU); x.stroke(); } x.restore(); };
function skyBack(x, hor) {
  sky(x, hor, C17_BG.c17c_sky.sky); glow(x, 128, 30, 100, '255,255,250', 0.6); for (const [a, y, s] of [[30, 22, 1.1], [222, 18, 1.2], [84, 9, 0.6], [176, 8, 0.55]]) { sketch(x, cloudP(a, y, s), 0.7, '#c4d0da', '#fbfcfa'); }
  WORLD(x, 128, hor + 40, 150, 0.36, 1); x.strokeStyle = '#b4c4d0'; x.lineWidth = 0.8; x.beginPath(); x.ellipse(128, hor + 40, 150, 54, 0, Math.PI, TAU); x.stroke(); for (const [a, y, c] of [[70, hor - 6, '#8cc474'], [176, hor - 8, '#8cc474'], [118, hor - 11, '#74b8d8']]) { glow(x, a, y, 7, '255,236,170', 0.6); oval(x, a, y, 3.4, 1.4, c); } // 名前を よんで、色の もどった 所
  // 遠くの 小包（ふわふわ）
  for (const [a, y, s, t] of [[52, 46, 3, 0.2], [204, 42, 3.4, -0.24], [226, 56, 2.2, 0.3], [24, 57, 2.2, -0.1]]) { x.save(); x.translate(a, y); x.rotate(t); x.fillStyle = '#a88460'; x.fillRect(-s - 0.4, -s - 0.4, s * 2 + 0.8, s * 2 + 0.8); x.fillStyle = '#e4bc88'; x.fillRect(-s, -s, s * 2, s * 2); x.fillStyle = '#f07c74'; x.fillRect(-s * 0.2, -s, s * 0.4, s * 2); x.restore(); line(x, [[a - 2, y - s - 1], [a - 2.6, y - s - 5]], 0.4, '#b4c4d0'); line(x, [[a + 2, y - s - 1], [a + 1.4, y - s - 5]], 0.4, '#b4c4d0'); }
  heap(x, hor + 3, 3, 0.7, ['#c8d6e2', '#eef4f8'], 0);
}
function skyFloor(x, hor) { // 乗れる 雲
  x.fillStyle = grad(x, hor, BH, '#eef4f8', '#d4e2ec'); x.fillRect(0, hor + 2, BW, BH - hor); heap(x, hor + 8, 2, 0.9, ['#c4d4e2', '#f2f7fa'], 0); heap(x, hor + 17, 2, 1.2, ['#c4d4e2', '#f4f8fb'], 0);
  for (const [l, y, s] of [[[[-8, 0], [8, 6], [28, 11], [46, 15]], hor + 46, 1.2], [[[264, 0], [248, 6], [228, 11], [210, 15]], hor + 46, 1.2]]) { for (const [a, d] of l) oval(x, a, y + d, 13 * s, 8 * s, '#c0d0e0'); for (const [a, d] of l) oval(x, a - 1, y + d + 1, 12.2 * s, 7.4 * s, '#fafcfd'); }
}

// ───── 星の 甲板 ─────
const spark = (x, a, y, r, c) => { poly(x, [[a, y - r], [a + r * 0.24, y - r * 0.24], [a + r, y], [a + r * 0.24, y + r * 0.24], [a, y + r], [a - r * 0.24, y + r * 0.24], [a - r, y], [a - r * 0.24, y - r * 0.24]], c); };
function deckBack(x, hor) {
  sky(x, hor, C17_BG.c17d_deck.sky); for (let i = 0; i < 130; i++) disc(x, rnd(i, 1.9) * BW, rnd(i, 3.1) * (hor - 8), 0.25 + rnd(i, 4.3) * 0.45, `rgba(255,255,${(220 + rnd(i, 5) * 35) | 0},${(0.45 + rnd(i, 6) * 0.5).toFixed(2)})`);
  // すぐ 横を 流れる 星（しっぽは 長く、うすく）
  for (const [a, y, L, r] of [[30, 16, 34, 3], [72, 38, 20, 1.8], [218, 12, 30, 2.6], [190, 34, 18, 1.7], [246, 46, 24, 2.4], [16, 52, 20, 2], [108, 9, 16, 1.4], [160, 13, 14, 1.3]]) { const g = x.createLinearGradient(a, y, a + L, y - L * 0.36); g.addColorStop(0, 'rgba(255,240,180,0.75)'); g.addColorStop(1, 'rgba(255,240,180,0)'); poly(x, [[a, y - r * 0.5], [a + L, y - L * 0.36], [a, y + r * 0.5]], g); glow(x, a, y, r * 3.4, '255,240,190', 0.7); spark(x, a, y, r * 1.3, '#fff8d8'); }
  // 下の 丸い 大地: 白い 中に、家の 灯りの ような 色
  glow(x, 128, hor + 4, 128, '190,206,255', 0.5); WORLD(x, 128, hor + 46, 168, 0.4, 0); x.strokeStyle = '#eef4ff'; x.lineWidth = 1.1; x.beginPath(); x.ellipse(128, hor + 46, 168, 67.2, 0, Math.PI, TAU); x.stroke(); for (const [a, y, c] of [[44, hor - 6, '#8cd080'], [80, hor - 12, '#ffb870'], [112, hor - 8, '#74c8ec'], [150, hor - 14, '#a4d870'], [178, hor - 7, '#ff9c84'], [212, hor - 8, '#8cd080']]) { glow(x, a, y, 8, '255,220,140', 0.85); oval(x, a, y, 2.8, 1.2, c); disc(x, a, y - 0.3, 0.7, '#fffbe0'); }
}
function deckFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#bca47c', '#6c5854'); x.fillRect(0, hor, BW, BH - hor); const X = (i, k) => 128 + i * (15 + k * 24);
  for (let i = -10; i < 10; i++) { const v = rnd(i + 12, 7.3); poly(x, [[X(i, 0), hor], [X(i + 1, 0), hor], [X(i + 1, 1), BH], [X(i, 1), BH]], v > 0.66 ? 'rgba(255,232,190,0.12)' : v < 0.33 ? 'rgba(60,40,56,0.14)' : 'rgba(0,0,0,0)'); line(x, [[X(i, 0), hor], [X(i, 1), BH]], 0.7, '#5c4848'); line(x, [[X(i, 0) + 0.7, hor], [X(i, 1) + 1.1, BH]], 0.35, 'rgba(255,232,190,0.4)'); for (const k of [rnd(i + 12, 8.1) * 0.5, 0.5 + rnd(i + 12, 9.7) * 0.5]) { const y = hor + k * (BH - hor); line(x, [[X(i, k), y], [X(i + 1, k), y]], 0.6, '#5c4848'); for (const d of [0.2, 0.8]) disc(x, X(i + d, k), y + 1.8, 0.5, '#ecd8ac'); } }
  // 手すり（奥。竜の 後ろは 低い）
  for (const [y, w] of [[hor - 9, 1.8], [hor - 4, 1]]) { line(x, [[-2, y], [258, y]], w + 0.9, '#4c3c48'); line(x, [[-2, y], [258, y]], w, '#b4946c'); line(x, [[-2, y - w * 0.3], [258, y - w * 0.3]], 0.4, '#f4dcac'); } for (let i = 0; i < 9; i++) { const a = i * 32; poly(x, [[a - 2, hor + 1.6], [a + 2, hor + 1.6], [a + 1.6, hor - 12], [a - 1.6, hor - 12]], '#4c3c48'); poly(x, [[a - 1.3, hor + 1], [a + 1.2, hor + 1], [a + 0.9, hor - 11.6], [a - 1, hor - 11.6]], '#c4a478'); disc(x, a, hor - 13.4, 2.2, '#4c3c48'); disc(x, a, hor - 13.4, 1.6, '#ffe0a0'); glow(x, a, hor - 13.4, 7, '255,220,150', 0.45); }
  // こけ・小さな 白い 花・足もとの 星
  for (const [a, y, r] of [[14, hor + 10, 6], [24, hor + 12, 4.6], [240, hor + 11, 6.4], [230, hor + 9, 4], [20, BH - 6, 11], [38, BH - 3, 7.4], [236, BH - 7, 10.6], [218, BH - 3, 7]]) mossBall(x, a, y, r); for (const [a, y] of [[17, hor + 7], [243, hor + 8], [24, BH - 11], [232, BH - 12], [40, BH - 6]]) { for (let i = 0; i < 5; i++) disc(x, a + Math.cos(i * TAU / 5) * 1.2, y + Math.sin(i * TAU / 5) * 1.1, 0.85, '#ffffff'); disc(x, a, y, 0.7, '#ffd040'); }
  for (const [a, y, r] of [[58, hor + 14, 2], [66, BH - 8, 2.6], [200, hor + 15, 2], [188, BH - 7, 2.4]]) { glow(x, a, y, r * 3, '255,240,180', 0.6); spark(x, a, y, r, '#fff4c0'); }
}

const BACK = { c17a_iron: ironBack, c17b_cradle: cradleBack, c17b_garden: gardenBack, c17c_land: landBack, c17c_sky: skyBack, c17d_deck: deckBack }, FLOOR = { c17a_iron: ironFloor, c17b_cradle: cradleFloor, c17b_garden: gardenFloor, c17c_land: landFloor, c17c_sky: skyFloor, c17d_deck: deckFloor };
export const drawC17Bg = (x, d, hor) => BACK[d.deco](x, hor, !!d.night);
// 白い 2まいは、まん中だけ うすい 水色の かげ（白い 文字・回復の 光・白い 魔物が 見えるように）
const CALM = { c17c_land: '120,150,182', c17c_sky: '104,142,184' };
export const drawC17FloorBg = (x, d, hor) => { FLOOR[d.deco](x, hor, !!d.night); if (!CALM[d.deco]) return; x.save(); x.translate(128, hor - 4); x.scale(1, 0.62); const g = x.createRadialGradient(0, 0, 20, 0, 0, 132); for (const [u, a] of [[0, 0.44], [0.5, 0.34], [1, 0]]) g.addColorStop(u, `rgba(${CALM[d.deco]},${a})`); x.fillStyle = g; x.fillRect(-132, -132, 264, 264); x.restore(); };
