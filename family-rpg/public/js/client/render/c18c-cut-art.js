// 第6部 第1章 第3幕の 大写し（画面 いっぱいの 絵）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ: (W, H) → { base, tick(g, 秒) }。短い 辺が 100たんい・原点は まん中・大事な 物は まん中の 90たんい
//   c_hari 握りが 指の 形に すりへった、三本の 針（11）・c_hitohari 一針 もどって いない ぬい目（12）・c_mado 全部 開いた 窓（7の おわり）
import { scene, fine, glow, vig, tone, weave, so, mix, sm, cl, rnd, holdHand, rr, THR, IRON, FELT, SAIL } from './c18a-cut-art.js';
import { backStitch } from './c18a-stitch.js';
import { AI } from './c18c-towa-art.js';

const { sin, cos, min, PI } = Math, TAU = PI * 2;
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const box = (g, f, c) => { g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); };
const full = (g, c) => g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
const pg = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const circ = (x, y, r, n = 18, b = r) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * r, y + sin(i / n * TAU) * b]);
// 画面を よこぎる 長い しわ（crease の 点の 上限に かからない ように、わくの 中だけを ほそく かく）
const across = (K, f, L, ids) => { for (const [ys, w = 1] of L) { const P = ys.map((y, i) => [mix(f.x0 - 6, f.x1 + 15, i / (ys.length - 1)), y]); K.crease(P.map(([x, y]) => [x, y + 1.6]), 1.5 * w, -0.1, ids); K.crease(P, 0.8 * w, -0.24, ids); K.crease(P.map(([x, y]) => [x, y - 1.3]), 0.5 * w, 0.16, ids); } };
const SKN = so(['#855040', '#a86e58', '#c8907a', '#deae96', '#f0ceb8', '#ffe8d8'], '#46261f');
const SKNN = so(['#a06a56', '#c08a74', '#d8a892', '#e8c2ac', '#f4d6c4', '#ffeee2'], '#5a3026');
const cuff = (K) => { K.tube([[84, 88], [66, 67], [55, 53]], [17, 16, 14.6], AI); K.tube([[45, 60], [54, 53.4], [63, 44]], [3.8, 4.2, 3.8], AI, { cast: true, bias: 0.12 }); K.crease([[70, 62], [66, 70], [68, 78]], 1.6, -0.3); };

// ═════ 一針（12）═════  左から もどって 重なる ぬい目。さいごの 1つだけ、間を あけて、真っ直ぐ 先へ
function hitohari(W, H) {
  return scene(W, H, (f) => {
    const A = -0.07, st = fine(f.w, f.h, (K) => {
      const T = K.sub(f.wide ? 0 : -9, -4, A), lo = T.poly([[-150, -4], [150, -4], [150, 160], [-150, 160]], SAIL, { n: [-0.08, -0.16], cast: true }, 0);
      weave(T, lo, -124, 5, 126, 126, 0, 2.6);
      const e = []; for (let x = 150; x >= -150; x -= 10) e.push([x, 5.4 + sin(x * 0.11) * 0.5 + (x > -3 ? min(1.6, (x + 3) * 0.12) : 0)]);
      const up = T.poly([[-150, -160], [150, -160], ...e], SAIL, { n: [-0.16, -0.3], bias: 0.05, cast: true }, 2); weave(T, up, -124, -126, 126, 4, 0, 2.6);
      T.crease([[-150, 3.6], [-60, 3.4], [0, 3.8], [60, 5], [150, 5]], 1.2, -0.22, [up]);
      across(T, f, [[[-33, -27, -36, -30], 1.1], [[-72, -64, -76]]], [up]); across(T, f, [[[46, 52, 45, 50], 1.1], [[84, 78, 88]]], [lo]);
      // もどる ぬい目（引かれて、布が よる）
      const n = f.wide ? 13 : 8, L = 11.6, x1 = -5; backStitch(T, [[x1 - n * L, 0.2], [x1 - n * L * 0.5, -0.1], [x1, 0]], n, { big: 3.1, m: THR, pucker: 1 });
      for (let i = 0; i < n; i++) { const x = x1 - i * L; T.crease([[x - 1.6, -3.4], [x - 2.6, -8.4 - rnd(i, 1) * 3]], 1.1, -0.26, [up]); T.crease([[x - 0.2, -3.6], [x - 0.8, -8 - rnd(i, 2) * 3]], 0.7, 0.16, [up]); T.crease([[x - 1.2, 4], [x - 2, 9 + rnd(i, 3) * 2]], 0.9, -0.24); }
      // 先へ 行った 一針: 重ならない・よらない・長い
      const a = 6.4, b = 30; for (const x of [a, b]) { T.dot(x, 0.1, 1.9, 1.5, '#37353d'); T.crease([[x - 2.6, 1.7], [x, 2.3], [x + 2.6, 1.7]], 0.7, 0.2); }
      T.tube([[a, 0], [mix(a, b, 0.5), -0.7], [b, 0]], [1.35, 1.6, 1.35], THR, { cast: true, ol: 'soft' }); for (let i = 1; i < 10; i++) { const x = mix(a, b, i / 10); T.ink([[x - 0.9, 0.7], [x + 0.6, -1.7]], 2, '#2e4864', 0); }
      T.crease([[-4, 4.4], [1, 5.4], [7, 5]], 1.4, -0.34, [up, lo]);
      // 針は、その 先に さした まま
      T.tube([[b, 0.2], [b + 2.6, 4.6], [b - 2, 11.6], [b + 1.4, 17.4], [b + 7, 20]], [1, 0.95, 0.95, 0.95, 0.8], THR, { cast: true, ol: 'soft' });
      { const N = T.sub(b + 5.4, 20.6, -0.42); N.poly([[0, -1.3], [22, -1.4], [24, 0], [22, 1.4], [0, 1.3], [-1.6, 0]], IRON, { cast: true, n: 'row' }, 2); N.poly(rr(0.4, -0.45, 4.4, 0.45, 0.45), FELT, { cast: false, ol: 'none' }, 0); N.ink([[5, -0.6], [21, -0.7]], 2, '#ffffff', 0); N.crease([[23, -4], [25, 0], [23, 4]], 1.4, -0.34); N.crease([[25, -4], [27, 0], [25, 4]], 1, 0.2); N.ink([[32, -0.4], [40, -0.2]], 3, '#c8d0d4', 0); }
      holdHand(K, { x: f.wide ? -20 : -12, y: 30, a: 0.3, k: 0.84, skin: SKN, nails: SKNN, pose: 'lay', sleeve: cuff });
    });
    return { paint(g) { full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.6, f.y0, f.x1 * 0.7, f.y1, [0, '#fff0d2'], [0.42, '#f2d4b4'], [1, '#8088ac'])); g.restore(); vig(g, f, '26,24,48', 0.5); },
      tick(g, s) { // 朝の 光が ぬい目を たどって、先へ 行った 一針で 止まる
        const u = cl((s - 0.8) / 4.2), x = mix(-60, 18, sm(0, 1, u)); g.save(); g.translate(0, -4); g.rotate(A); g.globalCompositeOperation = 'screen'; glow(g, x - (f.wide ? 0 : 9), 0, 22, '255,226,170', 0.34 * sm(0, 0.12, u), 10); g.restore(); } };
  });
}

// ═════ 三本の 針（11）═════  人さし指と 中指の くぼみが 上、親指の くぼみが 下。長く 使った 所だけ、細く 光って いる
const DARKI = so(['#22252e', '#343944', '#4a515e', '#666f7c', '#8a949e', '#c4ccd2'], '#14161e'), POL = so(['#6a737e', '#8e98a2', '#b4bdc4', '#d6dde0', '#f2f6f6', '#ffffff'], '#3a404c');
function worn(K, x0, y, r, L, W, z = 0) {
  const X1 = x0 + L, U = [[x0 + 21 + z, 4.6, W], [x0 + 31.4 + z, 4.8, W * 0.9]], D = [[x0 + 26 + z, 6.8, W * 1.1]], dip = (x, l) => l.reduce((a, [c, w, d]) => a + d * Math.exp(-(((x - c) / w) ** 2)), 0), P = [], Q = [];
  const ta = (x) => cl((X1 - x) / 30) ** 0.62; for (let x = x0 + 2; x < X1 - 0.6; x += 1.8) { P.push([x, y - (r - dip(x, U)) * ta(x)]); Q.unshift([x, y + (r - dip(x, D)) * ta(x)]); }
  const id = K.poly([[x0 - 1.4, y - r * 0.44], [x0 + 0.2, y - r * 0.84], ...P, [X1, y, 1], ...Q, [x0 + 0.2, y + r * 0.84], [x0 - 1.4, y + r * 0.44]], DARKI, { cast: true, n: 'row' }, 2);
  // 長く にぎった 所だけ、黒い さびどめが はげて、銀色に みがかれて いる（人さし指・中指は 上、親指は 下）
  const pad = (c, cy, a, b) => { K.poly(circ(c, cy, a + 1.1, 18, b + 0.7), POL, { clip: id, cast: false, ol: 'none', bias: -0.42 }, 0); K.poly(circ(c + 0.2, cy, a, 18, b), POL, { clip: id, cast: false, ol: 'none', bias: -0.04, n: [-0.1, -0.2] }, 0); K.crease([[c - a * 0.8, cy + b * 0.2], [c, cy + b * 0.7], [c + a * 0.8, cy + b * 0.2]], 0.7, 0.34, [id]); K.crease([[c - a * 0.8, cy - b * 0.5], [c, cy - b * 0.85], [c + a * 0.8, cy - b * 0.5]], 0.7, -0.3, [id]); };
  pad(D[0][0], y + r * 0.26, 5.4, r * 0.32); for (const [c] of U) pad(c, y - r * 0.42, 3.4, r * 0.2);
  for (const l of [P.filter(([x]) => x > x0 + 14 && x < x0 + 40 + z), Q.filter(([x]) => x > x0 + 14 && x < x0 + 40 + z)]) K.ink(l, 3, '#23252e', 0);
  K.poly(rr(x0 + 2, y - r * 0.3, x0 + 10, y + r * 0.3, r * 0.3), FELT, { cast: false, bias: -0.4, ol: 'soft' }, 0); K.ink([[x0 + 3, y + r * 0.42], [x0 + 9.4, y + r * 0.42]], 2, '#c8d0d6', 0);
  for (let i = 0; i < 7; i++) { const x = x0 + 40 + rnd(i, r * 9) * (L - 66), q = y + (rnd(i, 3 + y) - 0.5) * r * 0.9; K.crease([[x, q], [x + 2 + rnd(i, 4) * 4, q + 0.2]], 0.35, rnd(i, 5) < 0.5 ? -0.24 : 0.24, [id]); }
  K.ink([[x0 + 40 + z, y - r * 0.52], [X1 - 14, y - r * 0.36]], 3, '#dfe6ea', 0); K.ink([[X1 - 9, y], [X1 - 1.4, y]], 3, '#ffffff', 0);
}
const NEED = [[-49, -17, 4.3, 98, 1, 0], [-50, 0.4, 4.7, 101, 1.35, 1], [-47, 17.6, 4.2, 95, 1.1, 0]], NA = (f) => (f.wide ? -0.42 : -0.66);
const CROSS = [[[-44, -47, -41, -48, -42], 1.2], [[44, 40, 48, 43, 50], 1.2], [[-84, -78, -88]], [[82, 90, 84]]];
function hari(W, H) {
  return scene(W, H, (f) => {
    const a = NA(f), st = fine(f.w, f.h, (K0) => {
      const c = K0.poly([[-160, -160], [160, -160], [160, 160], [-160, 160]], SAIL, { n: [-0.1, -0.2], bias: -0.1 }, 0); weave(K0, c, f.x0 - 4, f.y0 - 4, f.x1 + 4, f.y1 + 4, 0, 2.8); across(K0, f, CROSS, [c]);
      const K = K0.sub(0, 0, a); for (const n of NEED) worn(K, ...n);
      // まん中の 1本の 穴に、あいぞめの 糸が のこって いる
      K.tube([[-43, 0.4], [-48, 4], [-55, 3], [-60, 7.4], [-68, 6]], [0.8, 0.8, 0.8, 0.7, 0.4], THR, { cast: true, ol: 'soft' }); K.tube([[-43, 0], [-49, -3.4], [-57, -2.6], [-63, -5]], [0.8, 0.8, 0.7, 0.4], THR, { cast: true, ol: 'soft' });
    });
    return { paint(g) { full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.5, f.y0, f.x1 * 0.6, f.y1, [0, '#ffeccc'], [0.5, '#ead0ba'], [1, '#8088ac'])); g.restore(); vig(g, f, '24,22,46', 0.5); },
      tick(g, s) { const u = (s % 7) / 2.6; g.save(); g.rotate(a); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const [x, y] = NEED[i]; glow(g, x + 26, y, 12, '255,236,200', 0.26 + 0.05 * sin(s * 1.1 + i), 4); if (u < 1) { const t = cl(u * 1.24 - i * 0.1), q = sin(t * PI); if (q > 0) glow(g, mix(x, x + 96, t), y - 0.6, 11, '255,250,236', 0.75 * q, 3); } } g.restore(); } };
  });
}

// ═════ 全部 開いた 窓（7）═════  帆の 下の 夜。ほかの 家の 窓は しめて あって、すき間から だいだいの 灯が もれる だけ
const PLK = so(['#4a3028', '#664638', '#866048', '#a67e5e', '#c8a07a', '#eccca0'], '#241618'), HUL = so(['#3c2c30', '#54403f', '#705750', '#8e7264', '#ae927e', '#d6bea4'], '#1f1519'), ROF = so(['#5a4238', '#765a48', '#94755c', '#b29274', '#d0b292', '#f0d8b6'], '#2a1c1c'), RP = so(['#5c4a34', '#7a6444', '#9a8258', '#b8a074', '#d6c098', '#f2e4c0'], '#2a2018'), INS = so(['#e89c4c', '#f4b45c', '#fccc78', '#ffe09c', '#fff0c4', '#fffbe8'], '#6a3c20'), CUR = so(['#b8a488', '#d0be9e', '#e4d6b8', '#f2e8d0', '#fcf6e6', '#ffffff'], '#5a4638'), CUP = so(['#4c6470', '#66808a', '#86a0a6', '#a8bec0', '#cadada', '#ffffff'], '#28363e');
const planks = (K, id, x0, x1, y0, y1, n) => { for (let i = 1; i < n; i++) { const y = mix(y0, y1, i / n); K.crease([[x0, y], [(x0 + x1) / 2, y + 0.8], [x1, y]], 0.7, -0.4, [id]); for (let j = 0; j < 4; j++) { const x = mix(x0, x1, rnd(i, j + y0)); K.crease([[x, y + 1.2], [x + 4, y + 1.3]], 0.4, 0.14, [id]); } } };
const rope2 = (K, a, b, r = 0.8) => K.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], r, RP, { cast: false });
const pulley = (K, x, y, r = 3) => { K.ball(x, y, r, r, PLK, { cast: true }); K.ball(x, y, r * 0.42, r * 0.42, IRON, { cast: false }); K.crease([[x - r * 0.7, y], [x, y - r * 0.7], [x + r * 0.7, y]], 0.5, -0.3); };
// ほかの 家: しめた 窓。t 0 船室・1 たる・2 ひっくり返した 小舟
function shutHouse(K, x, y, k, t) {
  const T = K.sub(x, y, 0, k); rope2(T, [-9, -14], [-4, -340], 0.6); rope2(T, [9, -14], [4, -340], 0.6); const win = [];
  if (t === 1) { const b = T.poly([[-9, -13], [9, -13], [12, 0], [9, 14], [-9, 14], [-12, 0]], HUL, { sph: [-4, -2, 16, 18] }, 5); for (const q of [-7, -2.4, 2.4, 7]) T.crease([[q * 0.8, -13], [q * 1.2, 0], [q * 0.8, 14]], 0.7, -0.36, [b]); for (const q of [-8.6, 8.6]) T.tube([[-10.6, q], [0, q + 1], [10.6, q]], 0.8, IRON, { cast: false }); win.push([0, -1, 4, 1]); }
  else { const b = T.poly(t ? [[-13, -6], [13, -6], [12, 12], [-12, 12]] : [[-13, -8], [13, -8], [12.4, 9], [8, 14], [-8, 14], [-12.4, 9]], HUL, { n: [-0.1, -0.1] }, t ? 0 : 2); planks(T, b, -12.6, 12.6, -7, 13, 6); T.poly(t ? [[-16, -5, 1], [-12, -13], [0, -16.6], [12, -13], [16, -5, 1]] : [[-15.6, -7, 1], [-11, -15], [11, -15], [15.6, -7, 1]], ROF, { cast: true }, t ? 4 : 0); win.push([-6, 2, 2.9, 0], [6, 2, 2.9, 1]); }
  for (const [a, b, r, round] of win) { if (round) { T.ball(a, b, r + 1.1, r + 1.1, PLK, { cast: false }); T.ball(a, b, r, r, HUL, { cast: false, bias: -0.3 }); T.ink([[a - r * 0.7, b], [a + r * 0.7, b]], 2, '#f0a050', 0); } else { T.poly([[a - r - 1, b - r - 1.4], [a + r + 1, b - r - 1.4], [a + r + 1, b + r + 1.4], [a - r - 1, b + r + 1.4]], PLK, { cast: false }, 0); T.ink([[a, b - r], [a, b + r]], 3, '#f0a050', 0); for (const q of [-1.6, 0, 1.6]) { T.ink([[a - r, b + q], [a - 0.8, b + q]], 2, '#3a2622', 0); T.ink([[a + 0.8, b + q], [a + r, b + q]], 2, '#3a2622', 0); } } }
}
const FAR = [[-46, -29, 0.62, 0], [46, -34, 0.6, 1], [-76, -22, 0.7, 2], [78, -26, 0.72, 0], [-104, -34, 0.66, 1], [106, -30, 0.66, 2], [-18, -47, 0.42, 2], [22, -48, 0.42, 0], [-40, -62, 0.4, 1], [44, -68, 0.42, 2], [0, -74, 0.4, 0]];
const NEAR = [[-47, 24, 0.95, 1], [48, 18, 0.95, 2], [-82, 30, 1.05, 0], [84, 34, 1.05, 1], [-114, 14, 1, 2], [114, 12, 1, 0], [-22, 66, 0.9, 2], [26, 72, 0.92, 0], [-46, 88, 0.95, 1], [48, 98, 0.95, 2]];
// しめた 窓の すき間（家の 形ごと。w … よこの すき間の 半分、0 は たて）
const SLIT = [[[-6, 2, 0], [6, 2, 1.9]], [[0, -1, 2.8]], [[-6, 2, 0], [6, 2, 1.9]]];
// 開いた 窓 [x, y, はば/2, 高さ/2, 丸い, 戸の むき]
const WIN = [[-13.6, -3, 6.2, 7.4, 0], [13.6, -3, 6.2, 7.4, 0], [0, -22.4, 4.4, 4.4, 1], [-10, 18, 3.6, 3.6, 1], [10, 18, 3.6, 3.6, 1]];
function openHouse(K) {
  for (const d of [-1, 1]) { rope2(K, [d * 21, -14], [d * 6, -47], 0.9); rope2(K, [d * 6, -47], [d * 7, -130], 0.9); } rope2(K, [0, -28], [0, -47], 0.7); K.tube([[-9, -47], [9, -47]], 1.7, PLK, { cast: true }); pulley(K, -6, -47, 3.1); pulley(K, 6, -47, 3.1); rope2(K, [23, 12], [27, 130], 0.7);
  const hu = K.poly([[-27, 9], [27, 9], [23.4, 21], [13, 28.6], [-13, 28.6], [-23.4, 21]], HUL, { sph: [-8, 8, 36, 26] }, 3); planks(K, hu, -25, 25, 9, 29, 5); K.tube([[-27.6, 9.4], [0, 10.4], [27.6, 9.4]], 1.3, PLK, { cast: true });
  const w = K.poly([[-24, -16], [24, -16], [25, 9], [-25, 9]], PLK, { cast: false, n: [-0.1, -0.16] }, 0); planks(K, w, -24, 24, -16, 9, 6); for (const x of [-22.8, 0, 22.8]) K.tube([[x, -15], [x * 1.03, 9]], 1.2, PLK, { cast: true, bias: 0.06 });
  const r = K.poly([[-30, -13.4, 1], [-25, -22], [-13, -29.6], [0, -32], [13, -29.6], [25, -22], [30, -13.4, 1], [0, -15.4]], ROF, { cast: true, sph: [-9, -22, 34, 22] }, 4); for (const q of [-1, 1]) { K.crease([[q * 26, -17], [q * 14, -24], [0, -26.4]], 0.7, -0.34, [r]); K.crease([[q * 20, -15.4], [q * 11, -18.6], [q * 6, -19.6]], 0.7, -0.34, [r]); } K.tube([[0, -33.4], [0, -30]], 1.2, PLK);
  for (const [x, y, a, b, c] of WIN) {
    if (c) { K.ball(x, y, a + 1.7, a + 1.7, PLK, { cast: true, bias: 0.1 }); const id = K.ball(x, y, a, a, INS, { cast: false, n: 'flat' }); if (y < 0) K.poly([[x - 5, y - 5], [x - 1.4, y - 5], [x - 2.4, y], [x - 4.2, y + 4]], CUR, { clip: id, cast: false, ol: 'soft' }, 3); // 丸窓の ふたが 外へ 開いて いる
      const d = x > 0 ? 1 : -1, X = x + d * (a + 3.2); K.poly(circ(X, y, 1.9, 14, a), PLK, { cast: true }, 0); K.poly(circ(X, y, 1.1, 14, a * 0.7), INS, { cast: false, ol: 'soft', bias: -0.14, n: 'flat' }, 0);
    } else {
      K.poly([[x - a - 1.4, y - b - 1.4], [x + a + 1.4, y - b - 1.4], [x + a + 1.4, y + b + 1.4], [x - a - 1.4, y + b + 1.4]], PLK, { cast: true, bias: 0.12 }, 0); const id = K.poly([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], INS, { cast: false, n: 'flat' }, 0);
      K.poly([[x - 6, y - 7.4], [x + 6, y - 7.4], [x + 6, y - 5.6], [x - 6, y - 5.6]], INS, { clip: id, cast: false, ol: 'none', bias: -0.5 }, 0); if (x < 0) { K.poly([[x + 1, y + 1.6], [x + 6, y + 1.6], [x + 6, y + 7.4], [x + 1, y + 7.4]], INS, { clip: id, cast: false, ol: 'none', bias: -0.62 }, 0); K.ball(x + 3.4, y - 0.4, 1.5, 2, INS, { clip: id, cast: false, ol: 'none', bias: -0.4 }); }
      for (const d of [-1, 1]) { const s = K.poly([[x + d * (a + 1), y - b - 0.6], [x + d * (a + 5), y - b + 0.8], [x + d * (a + 5), y + b + 1.8], [x + d * (a + 1), y + b + 0.6]], PLK, { cast: true, bias: d < 0 ? 0.16 : -0.06 }, 0); for (let i = 1; i < 6; i++) { const q = mix(y - b, y + b, i / 6); K.crease([[x + d * (a + 1.6), q], [x + d * (a + 4.4), q + 0.9]], 0.6, -0.4, [s]); } }
      K.poly([[x - a - 2.4, y + b + 0.4], [x + a + 2.4, y + b + 0.4], [x + a + 2, y + b + 2.6], [x - a - 2, y + b + 2.6]], ROF, { cast: true, bias: 0.12 }, 0);
      if (x > 0) for (const q of [-2.2, 2]) { K.poly([[x + q - 1.5, y + b - 2.8], [x + q + 1.5, y + b - 2.8], [x + q + 1.1, y + b + 0.6], [x + q - 1.1, y + b + 0.6]], CUP, { cast: true }, 0); } // 湯飲みが 二つ
    }
  }
}
function mado(W, H) {
  return scene(W, H, (f) => {
    const far = fine(f.w, f.h, (K) => FAR.forEach(([x, y, k, t], i) => shutHouse(K, x, y, k, t))), near = fine(f.w, f.h, (K) => NEAR.forEach(([x, y, k, t], i) => shutHouse(K, x, y, k, t))), me = fine(f.w, f.h, openHouse);
    const curt = fine(30, 30, (K) => { K.poly([[-6, -7], [-1, -7], [-2, -1], [-5, 4], [-11, 7.6], [-9, 1]], CUR, { cast: false }, 4); K.crease([[-4, -6], [-5, 0], [-8, 5]], 0.7, -0.24); K.crease([[-2.6, -6], [-3.4, -1]], 0.6, -0.2); });
    const slits = (g, L, s) => L.forEach(([x, y, k, T], i) => { for (const [a, b, w] of SLIT[T]) { glow(g, x + a * k, y + b * k, 9 * k, '255,140,50', 0.34 + 0.03 * sin(s * 1.3 + i * 2 + a)); g.fillStyle = 'rgba(255,170,80,0.85)'; if (w) g.fillRect(x + (a - w) * k, y + (b - 0.25) * k, w * 2 * k, 0.55 * k); else g.fillRect(x + (a - 0.25) * k, y + (b - 2.9) * k, 0.55 * k, 5.8 * k); } });
    return {
      paint(g) {
        // 帆の 空: 布の 丸みと、つぎ目の 線
        box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#b07a52'], [0.34, '#cc8850'], [0.62, '#a0603e'], [1, '#4a2c34']));
        const seam = (P, w, a) => { g.save(); g.lineCap = 'round'; for (const [c, d, W2] of [['rgba(50,30,34,', 0.5, w], ['rgba(236,190,140,', -0.5, w * 0.5]]) { g.strokeStyle = `${c}${a})`; g.lineWidth = W2 * 1.3; g.beginPath(); g.moveTo(P[0], P[1] + d); g.bezierCurveTo(P[2], P[3] + d, P[4], P[5] + d, P[6], P[7] + d); g.stroke(); } g.restore(); };
        for (const P of [[-130, -30, -60, -64, 40, -40, 130, -66], [-130, -70, -40, -50, 20, -96, 130, -92], [-60, f.y0, -40, -80, -66, -50, -52, -8], [40, f.y0, 66, -70, 30, -46, 60, -10], [-130, -110, 0, -84, 60, -128, 130, -112]]) seam(P, 1.1, 0.7);
        for (let i = 0; i < 40; i++) { const x = mix(f.x0, f.x1, rnd(i, 1)), y = mix(f.y0, 0, rnd(i, 2)); glow(g, x, y, 14 + rnd(i, 3) * 16, rnd(i, 4) < 0.5 ? '60,36,36' : '200,140,96', 0.1); }
        full(g, far); g.save(); g.globalCompositeOperation = 'source-atop'; box(g, f, 'rgba(178,110,68,0.4)'); g.restore();
        full(g, near); tone(g, f, 'rgba(176,130,130,1)', 'multiply');
      },
      tick(g, s) {
        const q = 1 + 0.025 * sin(s * 2.1) + 0.015 * sin(s * 5.3); g.save(); g.globalCompositeOperation = 'screen'; slits(g, FAR, s); slits(g, NEAR, s);
        glow(g, 0, -2, 78, '255,170,84', 0.5 * q, 62); g.restore();
        g.save(); g.drawImage(me, -me.width / 8, -me.height / 8, me.width / 4, me.height / 4); g.restore();
        for (const [x, y] of [[-13.6, -3], [13.6, -3]]) { g.save(); g.translate(x + (x < 0 ? -1 : 1), y + 1); g.scale(x < 0 ? 1 : -1, 1); g.transform(1, 0, 0.05 * sin(s * 1.1 + x), 1, 0, 0); g.drawImage(curt, -curt.width / 8, -curt.height / 8, curt.width / 4, curt.height / 4); g.restore(); }
        // 灯が 外へ こぼれる
        g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, a, b, c] of WIN) { glow(g, x, y, a * 3.6, '255,206,130', 0.62 * q); glow(g, x, y, a * 1.5, '255,246,214', 0.6 * q, b * 1.4); const X = x * 1.9, L = c ? 34 : 56; pg(g, [[x - a, y + b * 0.6], [x + a, y + b * 0.6], [X + a * 2.8, y + L], [X - a * 2.8, y + L]], lin(g, 0, y, 0, y + L, [0, `rgba(255,214,140,${0.4 * q})`], [1, 'rgba(255,190,110,0)'])); } g.restore();
        for (const x of [11.4, 15.6]) for (let i = 0; i < 5; i++) { const t = (s * 0.3 + i / 5 + x) % 1; glow(g, x + sin(t * 5 + s * 0.6 + x) * 1.2, 1 - t * 9, 1.6 + t, '255,250,236', 0.34 * sin(t * PI)); }
        vig(g, f, '22,12,28', 0.62, 0.6);
      },
    };
  });
}
const CUTS = { c_hari: hari, c_hitohari: hitohari, c_mado: mado };
export const CUTS18C = Object.keys(CUTS);
export const paintCut18c = (id, W, H) => CUTS[id]?.(W, H) || null;
