// 第5部 第1章 第2幕「草の海」の 中ボスと ボス（第151回）
//   c15b_wing  … 風切りの オオツバサ: 大きな 翼竜。羽の さきが 風を 切る 長い 羽根。~dive 急降下（上に いるので 地面に 大きな 影）／~tired 地面に 下りて へとへと
//   c15b_dosun … 草山の ドスン: 背中が 花の さく 草山に なった よろいの 竜。しっぽの さきは 岩。頭の 上の 巣に 小鳥。~ball 丸まる・転がる／~dizzy 目が 回る／~sleep ねむる
//   ※ 12/24 に 消えた 絵を、合格した 画像を 見本に 描き直した もの
import { M6, TAU } from './mon-fine-kit.js';
import { soft, scaled, scaledFx } from './mon-fine-d3.js';
import { feet } from './mon-fine-c14a.js';
import { stand, E, C15M } from './mon-fine-c15a.js';
import { CREAM, CORAL, GRASS, LEAF, STRAW, PETALS, flower, blade, tuft, butterfly } from './mon-fine-c15b.js';

const LINE = '#2a2038', mix = (a, b, t) => a + (b - a) * t;
const SKY = soft(['#2c4478', '#41619e', '#5f84c2', '#8cb0e0', '#c2dcf6', '#f4faff'], '#1a2648'), SKYL = soft(['#5a80b8', '#86acd8', '#b4d4f0', '#d8ecfa', '#f4fbff', '#ffffff'], '#2c4470'), GOLD = soft(['#8a5418', '#ba7c2a', '#e6a844', '#fbca70', '#ffe8b0', '#ffffff'], '#4e2c10');
const MEM = soft(['#a4c4e4', '#b4d2ec', '#c4e0f4', '#d0e8f8', '#e0f2fc', '#f4fbff'], '#2c4068'), BAR = M6(['#e0d2bc', '#eadcc6', '#f6ecd8', '#fbf4e6', '#fffaf0', '#ffffff'], '#5a4a40'), TIP = soft(['#b8503e', '#dc6c50', '#fa9070', '#ffb092', '#ffd2ba', '#fff0e4'], '#5c2024');
// 風切り羽: 青 → 白い おび → さんご色の さき
function feather(K, b, t, w) {
  const dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy), nx = -dy / L * w, ny = dx / L * w, P = (u, v) => [b[0] + dx * u + nx * v, b[1] + dy * u + ny * v], q = (a, c, m) => K.poly([P(a, -0.7), P(c, -0.7), P(c, 0.7), P(a, 0.7)], m, { ol: 'none', clip: id, cast: false, n: 'sphere' }, 0);
  const id = K.poly([P(0, -0.16), P(0.36, -0.4), P(0.68, -0.52), P(0.86, -0.34), [...P(1, 0), 1], P(0.86, 0.32), P(0.68, 0.48), P(0.36, 0.38), P(0, 0.16)], SKY, { cast: false }, 4);
  K.crease([P(0.1, 0), P(0.7, 0)], 0.5, -0.14, [id]); q(0.6, 0.67, BAR); q(0.72, 1.1, TIP);
}
const clawFan = (K, x, y, l, w = 3.6) => { for (const [a, b] of l) blade(K, [x, y], [x + a, y + b], w, GOLD, { cast: false }); };

// 頭（まん中が もと）。op … 口の あき、mood … tired／dive
function wingHead(H, S, o) {
  const op = Math.max(o.op || 0, S.open * 0.9);
  const cr = H.poly([[-0.8, -16.2], [12.3, -29.2], [26.2, -38.5], [50.5, -48, 1], [44.6, -33.1], [32.3, -14.6], [17.7, 1.5], [7.7, -4.6]], CORAL, { sph: [20, -30.8, 32, 34] }, 4); H.crease([[13.9, -12.3], [32.3, -29.2], [47.7, -45.4]], 0.7, -0.14, [cr]);
  for (const l of [[[8.9, -21.5], [13.5, -16.9], [16.3, -5.8]], [[20.6, -33.1], [26.5, -24.6], [27.7, -12]], [[32.9, -38.5], [36.9, -32.3], [37.2, -23.8]]]) H.tube(l, 1.5, STRAWG, { ol: 'none', clip: cr, cast: false });
  if (op > 0.05) { const J = H.sub(-9.2, 10, -op * 0.34), z = [-9.2, 10], q = (l) => l.map(([x, y, c]) => [x - z[0], y - z[1], c]); H.poly([[[-9.2, 6.2]][0], [[-43.1, 11.5]][0], ...[[-34, op * 11], [-4, 4]].map(([x, y]) => [z[0] + x, z[1] + y])], C15M.MAW, { cast: false }, 2); J.poly(q([[-50.8, 14.5, 1], [-38.5, 15.1], [-23.1, 13.8], [-7.7, 11.5], [-9.2, 16.2], [-23.1, 19.4], [-38.5, 18.2]]), GOLD, { cast: false }, 4); if (o.tongue) H.poly([[z[0] - 14, z[1] + 1], [z[0] - 22, z[1] + 3], [z[0] - 27, z[1] + 11], [z[0] - 25, z[1] + 20], [z[0] - 18, z[1] + 20], [z[0] - 13, z[1] + 12]], C15M.TON, { cast: false }, 4); }
  const hd = H.poly([[-16.5, -3.1], [-13.8, -12.3], [-6.1, -16.2], [1.5, -16.9], [10.8, -13.5], [16.6, -5.4], [17.2, 3.8], [11.1, 12.6], [-1.5, 15.7], [-10, 13.5], [-14.6, 6.2]], SKY, { sph: [-4.6, -6.2, 21, 20] }, 5); H.poly([[-16.9, 6.8], [-7.7, 6.5], [1.5, 6.5], [10.8, 5.5], [20, 2.8], [20, 20], [-16.9, 20]], CREAM, { ol: 'none', clip: hd, cast: false }, 4);
  const bk = H.poly([[-58.5, 15.8, 1], [-47.7, 4.9], [-33.8, -1.8], [-21.5, -4.3], [-13.1, -4.6], [-7.7, 0.9], [-8.3, 10.8], [-16.9, 12.3], [-38.5, 13.1]], GOLD, { sph: [-23.1, 0, 40, 14] }, 4); H.crease([[-50.8, 14.2], [-29.2, 10.8], [-9.2, 6.8]], 0.8, -0.32, [bk]); H.dot(-23.5, 2, 1.4, 1, '#3a2418');
  const t = o.mood === 'tired'; for (const [x, y, d] of [[-8.9, -3.1, 1], [5.7, -3.7, -1]]) E(H, S, x, y, 8.9, 10.2, d, { iris: ['#5a2c10', '#c07828', '#ffe49a'], lid: t ? 0.42 : 0.14, tilt: t ? -0.12 : 0.2, pr: 0.56, ir: 0.88, look: [-0.06, 0.04] });
  if (!t) { for (const l of [[[-17.8, -13.8], [-10.1, -11.1], [-1.8, -6.8]], [[13.5, -15.5], [6.5, -12.6], [-2.1, -7.1]]]) H.tube(l, [0.7, 1.7, 2], CORAL, { cast: false }); } else { H.glow(-13.8, 7.7, 3.4, 2, '#ff7a7a', 0.7); H.glow(10, 7.7, 3.4, 2, '#ff7a7a', 0.7); }
}
const STRAWG = soft(['#c8842c', '#e09c3c', '#f8bc58', '#ffd27c', '#ffe6ac', '#fff6dc'], '#7a4a18');
// 体（まん中が もと）。legs … [こし, ひざ, 足]、tail … しっぽの ふし、flat … 足を 地面に つける
function torso(B, S, o) {
  const T = o.tail || [[14.1, 21.5], [17.7, 35.4], [18.6, 47.7]], e = T[T.length - 1], p = T[T.length - 2], a = Math.atan2(e[1] - p[1], e[0] - p[0]), U = B.sub(e[0], e[1], a + S.sway * 0.12);
  B.tube(T, [7.4, 5.5, 4.3], SKY, { root: true }); blade(U, [0, -1.6], [14, -7], 9.6, CORAL, { vein: -0.14, cast: false }); blade(U, [0, 1.6], [14, 7], 9.6, CORAL, { vein: -0.14, cast: false }); blade(U, [-1, 0], [23, 0], 10.6, SKY, { vein: -0.2, cast: false });
  const legs = o.legs || [[[-14.3, 16.1], [-14.9, 27.7], [-10.3, 38.5]], [[8, 19.2], [9.5, 28.5], [15.5, 36.6]]]; for (const l of legs) { B.tube(l, [8, 6.2, 4], SKY, { root: true }); const f = l[2]; if (o.flat) for (const [x, w] of [[-4.6, 4.8], [3.4, 5]]) B.poly([[f[0] + x - w, f[1] + 4.4], [f[0] + x - w * 0.6, f[1] - 0.4], [f[0] + x, f[1] - 2.2], [f[0] + x + w * 0.7, f[1]], [f[0] + x + w, f[1] + 4.4]], GOLD, { cast: false }, 4); else for (const [x, y] of [[-8.6, 13], [-0.6, 12.6], [7.4, 12.4]]) blade(B, [f[0], f[1] - 1], [f[0] + x, f[1] + y], 5.4, GOLD, { cast: false }); }
  const id = B.poly([[-14.3, -24.6], [1.1, -28.9], [14.1, -25.4], [19.8, -15.4], [19.8, 0], [14.9, 16.1], [1.1, 22.5], [-12.5, 15.4], [-19.2, 0], [-19.9, -15.4]], SKY, { sph: [-3.6, -9.2, 24, 30] }, 5); B.poly([[-15.9, -21.5], [1.1, -21.5], [14.1, -18.5], [13.4, 0], [8, 16.9], [1.1, 23.1], [-6.6, 17.7], [-13.6, 4.6], [-17.1, -9.2]], CREAM, { ol: 'none', clip: id, cast: false, sph: [-5.1, -6.2, 18, 26] }, 5);
  for (const [b, t, w] of [[[[-12.5, -12.3]], [[-11.6, 1.8]], 7.7], [[[-0.8, -9.2]], [[0.3, 4]], 8.6], [[[6.4, -10.8]], [[12.4, -0.9]], 8.3]]) blade(B, b[0], t[0], w, CREAM, { cast: false });
}
const shoulders = (B) => { for (const [b, t, w] of [[[[-19.2, -24.6]], [[-22.3, -4.9]], 10.2], [[[12.6, -26.8]], [[20.8, -9.1]], 13.2]]) blade(B, b[0], t[0], w, CREAM, { cast: false }); };
// つばさ 1まい（肩 s が もと）: まく → うで → 羽 → 手
function wingOf(B, s, o, rot) {
  const W = B.sub(s[0], s[1], rot), q = (l) => l.map(([x, y, c]) => [x - s[0], y - s[1], c]);
  const m = W.poly(q(o.mem), MEM, {}, 0); for (const l of o.vein) W.crease(q(l), 1.1, -0.14, [m]); if (o.glow) W.glow(...q([o.glow])[0].slice(0, 2), 12, 9, '#e8c8d0', 0.4);
  for (const l of o.fold || []) W.tube(q(l), 1.3, SKY, { cast: false });
  W.tube(q(o.arm), o.r || [8.6, 7.4, 5.2], SKY, { root: true }); const h = q([o.arm[o.arm.length - 1]])[0]; for (let i = o.tips.length - 1; i >= 0; i--) feather(W, h, q([o.tips[i]])[0], [14, 11.4, 10.6, 9.6, 8.6, 7.6][i]);
  W.ball(h[0], h[1], 6, 5.8, SKY, {}); clawFan(W, h[0], h[1] - 1, o.claw || [[-6, -12], [-0.6, -12.6], [6, -12]]);
}
const FLY = { R: { s: [[20.4, -117.6]][0], arm: [[20.4, -117.6], [41.2, -136.1], [70.4, -152.7]], tips: [[118.1, -190.9], [120.6, -176.1], [119.5, -162.6], [113.8, -150.7], [107.1, -142], [98.1, -136]], mem: [[22.7, -108.4], [70.4, -150], [84.3, -140.7], [46.6, -96.1], [37.4, -94.6], [28.9, -81], [23.5, -85.6]], vein: [[[42.7, -130], [46.6, -111.5], [46.1, -96.1]], [[39.7, -126.9], [35.1, -102.3], [29.2, -82.3]]], fold: [[[62.7, -134.3], [53.5, -122.3], [36.6, -115.2]], [[56.3, -118.4], [45.8, -106.1], [32.9, -100.7]]], glow: [[34.3, -110]][0] }, L: { s: [[-12.6, -113]][0], arm: [[-12.6, -113], [-35.7, -128.4], [-65.4, -143.2]], tips: [[-118.2, -173.3], [-118.5, -158.7], [-114.9, -145.5], [-108.5, -134.1], [-100.6, -126.4], [-90.8, -122.3]], mem: [[-12.6, -105.3], [-65.4, -142.3], [-77.3, -128.4], [-36.9, -90], [-26.5, -88.7], [-16, -77.6], [-9.3, -81.3]], vein: [[[-35.7, -122.3], [-37.9, -105.3], [-37.3, -90.3]], [[-31.1, -117.6], [-23.4, -97.6], [-16.5, -79.2]]], fold: [[[-54.2, -123.8], [-43.4, -113.8], [-27.1, -110.9]], [[-48.3, -110.6], [-37.3, -100.7], [-22.2, -97]]], glow: [[-24.9, -106.9]][0] }, T: [[6.3, -96.1]][0], H: [[-15.7, -137.6]][0], N: [[-8, -126.9], [2.4, -113]], sh: [0, 56, 0.3] };
const TIRED = { R: { s: [[25.3, -56.3]][0], arm: [[25.3, -56.3], [46.8, -57.1], [71.7, -46]], tips: [[125.8, -23], [115.8, -17], [106.3, -13.8], [97.1, -12.5], [88.8, -13.8], [81.4, -16.7]], mem: [[26.1, -51.6], [71.7, -48.4], [73, -27.8], [46.8, -19.5], [37.6, -25.2], [29.3, -21.7], [25.3, -26.2]], vein: [[[43.6, -51.6], [47.6, -38.9], [47.1, -20.2]], [[42, -50], [35.7, -35.7], [29.3, -23]]], fold: [[[38.5, -44.9], [48.4, -37], [64.2, -37.3]], [[33.8, -34.4], [45.2, -27.8], [57.3, -29.7]]], glow: [[37.3, -40.5]][0] }, L: { s: [[-10.4, -53.2]][0], arm: [[-10.4, -53.2], [-35.8, -54.8], [-62.7, -46]], tips: [[-113.9, -24.3], [-104.3, -18.6], [-94.8, -14.8], [-85.3, -13.8], [-76.7, -14.8], [-69.9, -17.9]], mem: [[-8.8, -51.6], [-62.7, -48.4], [-61.2, -27.8], [-35, -19.8], [-25.4, -25.4], [-16.7, -21.7], [-8.8, -26.2]], vein: [[[-31.8, -51.6], [-35.8, -38.9], [-35.1, -20.6]], [[-29.4, -50], [-23.1, -35.7], [-17.3, -23]]], fold: [[[-26.2, -44.9], [-35.8, -37], [-52, -37.9]], [[-21.5, -35.1], [-32.6, -27.8], [-45, -30]]], glow: [[-23.1, -40.5]][0] }, T: [[6.3, -42.1]][0], H: [[-21.5, -65.6]][0], N: [[-8.8, -60.3], [4.7, -56.3]], sh: [0, 92, 0.42] };
const DIVE = { R: { s: [[11.4, -127.8]][0], arm: [[11.4, -124.8], [-9.5, -121.1], [-8.6, -143.2]], tips: [[27.4, -206.8], [32, -197], [35.4, -186.8], [36, -175.5], [36, -164.1], [33.5, -153.9]], mem: [[-5.5, -134], [11.4, -144.7], [24.3, -138.6], [31.4, -127.8], [11.4, -115.5], [-4, -118.6]], vein: [[[11.4, -143.2], [14.5, -121.7]]], fold: [], r: [8, 8, 5.4] }, L: { s: [[14.5, -89.4]][0], arm: [[14.5, -89.4], [15.1, -68.8], [33.8, -64.2]], tips: [[107.2, -57.8], [101.4, -66.4], [95, -74.7], [86.4, -81.8], [79, -86.7], [71.6, -88.8]], mem: [[14.5, -87.9], [41.5, -105.7], [37.8, -72.5], [20.6, -75.6]], vein: [[[20.6, -84.8], [29.8, -72.5]], [[39, -91], [23.7, -75.6]]], fold: [], r: [8, 8, 5.4] }, T: [[26.8, -113.7]][0], H: [[-13.2, -84.8]][0], N: [[-1.5, -91], [11.4, -99.6]], sh: [-26, 82, 0.5] };
const FLAT = [[[-13, 18], [-24, 26], [-21, 37.6]], [[8, 18], [20, 26], [15.6, 37.6]]], TT = [[14, 20], [26, 26], [41, 33.4]];
const wingD = (o) => (cv, S) => {
  const tired = o.k === 'tired', dive = o.k === 'dive', D = tired ? TIRED : dive ? DIVE : FLY, K = stand(cv, S, { go: tired ? 5 : 9, rot: 0.6 }), dn = S.down, fl = S.idle ? S.flap : S.wind ? -0.6 : S.hit ? 1 : 0;
  const by = tired ? -S.breath * 0.8 + dn * 3 : dive ? -S.breath * 2 - S.wind * 5 + S.hit * 14 + dn * 20 : -S.breath * 3 - S.wind * 2 + S.hit * 8 + dn * 18, B = K.sub(dive ? -S.hit * 6 : 0, by), a = tired ? 0.04 : 0.1;
  const rot = tired ? 0 : dive ? -2.1 : 0, T = () => B.sub(D.T[0], D.T[1], rot);
  if (dive) { wingOf(B, D.R.s, D.R, fl * 0.06); }
  else { wingOf(B, D.L.s, D.L, fl * a + dn * (tired ? 0 : -0.5)); wingOf(B, D.R.s, D.R, -fl * a + dn * (tired ? 0 : 0.5)); }
  torso(T(), S, { flat: tired, legs: tired ? FLAT.map((l) => [l[0], l[1], [l[2][0], l[2][1] - by]]) : null, tail: tired ? TT : dive ? [[2, 18], [2, 36], [-0.8, 52]] : null });
  if (dive) wingOf(B, D.L.s, D.L, -fl * 0.06);
  shoulders(T()); B.tube(D.N, [11, 11.4], SKY, { cast: true });
  wingHead(B.sub(D.H[0], D.H[1], (tired ? 0.17 : dive ? -0.46 : 0) + S.hit * -0.12 + S.wind * 0.1 + S.sway * 0.02 + dn * 0.1), S, tired ? { op: 0.7, tongue: true, mood: 'tired' } : { op: dive ? 0.55 : 0 });
};
const wingFx = (o) => (g, S) => {
  if (o.k === 'dive') { for (const [x, y, l, p] of [[-11, -204, 15, 0], [46, -211, 21, 0.3], [70, -196, 26, 0.6], [97, -170, 30, 0.2], [100, -128, 24, 0.8]]) { const q = S.idle ? (S.t + p) % 1 * 8 : 3; g.line([[x + q, y - q + 4], [x - l * 0.7 + q, y + l * 0.85 - q + 4]], '#ffffff', 0.9, 4); } return; }
  if (o.k === 'tired') { if (!S.down) for (const [x, y, p] of [[-46, -92, 0], [-32, -101, 0.4], [-10, -99, 0.7]]) { const q = S.idle ? (S.t + p) % 1 : 0.2; g.ell(x, y - q * 5, 2, 2.9, '#a4e4ff', 1 - q * 0.6); } const q = S.idle ? S.t : 0.3; g.ell(-81 - q * 8, -38 - q * 3, 3 + q * 3, 2.6 + q * 2.4, '#ffffff', 0.55 * (1 - q)); return; }
  const q = Math.max(0, S.sway); g.star(113, -158, 2.6 + q * 2.4, '#ffffff', 0.95); g.star(-116, -150, 1.4 + (1 - q) * 2, '#ffffff', 0.8); if (S.hit) for (const y of [-120, -96, -72]) g.line([[-60, y], [-104, y + 20]], '#ffffff', 0.8, 4);
};

// ═════════════ 草山の ドスン ═════════════
const TAN = soft(['#5e5030', '#7e7048', '#a09464', '#c0b688', '#e0d8b4', '#f8f4de'], '#3a3020'), TAND = soft(['#54472c', '#6e6240', '#8c8058', '#a89c72', '#c8be98', '#e8e0c4'], '#342a1c'), PLATE = soft(['#8a7462', '#b09a84', '#d4c2ac', '#ece0d0', '#fbf5ec', '#ffffff'], '#4a3c34'), STONE = soft(['#5e667a', '#808a9e', '#a8b1c4', '#ccd4e0', '#eaeff6', '#ffffff'], '#363c4e'), HILL = soft(['#1f7038', '#348c40', '#54ae4c', '#80cc62', '#b4e88c', '#e4facc'], '#184a28'), MOSS = soft(['#2f8a38', '#46a044', '#6cc058', '#98dc78', '#c8f4a4', '#f4ffe0'], '#1c4e28'), WOOD = soft(['#5a3a26', '#7a5038', '#9c6c4c', '#bc8e6a', '#dcb894', '#f6e4cc'], '#36221a'), NEST = soft(['#8a5c28', '#b07c3c', '#d6a058', '#ecc282', '#fce2b4', '#fff6e0'], '#4e3216'), BIRD = soft(['#3c7cb8', '#5a9cd8', '#84c0f0', '#b0dcfc', '#dcf2ff', '#ffffff'], '#1c3c60');
const leafDrop = (K, x, y, w, h, m = MOSS) => K.poly([[x - w, y - h * 0.4], [x, y - h * 0.5], [x + w, y - h * 0.4], [x + w * 0.9, y + h * 0.05], [x, y + h * 0.5, 1], [x - w * 0.9, y + h * 0.05]], m, { cast: false }, 3);
const onion = (K, x, y, w, h, a = 0, moss = [[-0.3, 0.5], [0.5, 0.55]]) => { const T = K.sub(x, y, a), id = T.poly([[-w * 0.46, h * 0.44], [-w * 0.5, h * 0.12], [-w * 0.3, -h * 0.26], [0, -h * 0.5, 1], [w * 0.3, -h * 0.26], [w * 0.5, h * 0.12], [w * 0.46, h * 0.44], [0, h * 0.5]], PLATE, { cast: false }, 4); T.crease([[0, -h * 0.36], [w * 0.03, 0], [0, h * 0.4]], 0.6, -0.16, [id]); for (const [u, v] of moss) T.ball(w * u, h * v, w * 0.2, h * 0.15, MOSS, { ol: 'soft', cast: false }); };
const fir = (K, x, y, h, k = 3) => { K.tube([[x + h * 0.02, y - h * 0.34], [x, y]], [h * 0.055, h * 0.08], WOOD, { cast: false }); for (let i = k - 1; i >= 0; i--) { const t = y - h + i * h * 0.23, w = h * (0.17 + i * 0.045), b = t + h * 0.3; K.poly([[x, t, 1], [x + w * 0.5, t + h * 0.16], [x + w, b - h * 0.02, 1], [x + w * 0.4, b + h * 0.02], [x, b - h * 0.005], [x - w * 0.4, b + h * 0.02], [x - w, b - h * 0.02, 1], [x - w * 0.5, t + h * 0.16]], LEAF, { cast: false }, 3); } };
const TREEG = soft(['#2c8040', '#429a48', '#62b856', '#8cd270', '#bcec98', '#ecfcd4'], '#184a28');
function roundTree(K, x, y, s, lean = 0) { K.tube([[x + lean, y - 21 * s], [x, y - 1 * s]], [3 * s, 3.9 * s], WOOD, { cast: false }); for (const [a, b, r] of [[-11, -28, 9.6], [12, -27, 10], [-6, -42, 10.6], [6, -42, 11], [0, -30, 12.6]]) K.ball(x + lean + a * s, y + b * s, r * s, r * 0.94 * s, TREEG, { ol: 'line', cast: false }); K.ball(x + lean, y - 36 * s, 12.5 * s, 11 * s, TREEG, { ol: 'none', cast: false }); K.ball(x + lean - 1 * s, y - 28 * s, 12 * s, 8.6 * s, TREEG, { ol: 'none', cast: false }); for (const [a, b] of [[-3, -43], [-4, -29]]) K.ink([[x + lean + (a - 4) * s, y + (b + 3) * s], [x + lean + a * s, y + (b - 0.6) * s], [x + lean + (a + 4) * s, y + (b + 2.4) * s]], 5, '#c4f09c'); for (const [a, b] of [[-1, -39], [5, -34], [-9.4, -24]]) K.ball(x + lean + a * s, y + b * s, 1.9 * s, 1.9 * s, CORAL, { ol: 'none', cast: false }); }
// 小鳥（むきは 左）: m … shut・x
function bird(K, x, y, s, m) {
  const T = K.sub(x, y, 0, s); blade(T, [6, 0], [17, -5], 3.4, BIRD, { cast: false }); blade(T, [6, 2], [17, 0], 3.4, BIRD, { cast: false }); T.poly([[-9, -5], [-7, -11], [-1, -13.4], [4, -10], [8, -2], [9, 5], [3, 9.4], [-4, 9], [-8.6, 4]], BIRD, { sph: [-2, -4, 14, 14] }, 5); const id = T.cv.cur; T.ball(-5, 4.6, 5, 5, CREAM, { ol: 'none', clip: id, cast: false }); T.poly([[-9, -6.4], [-14.4, -4.6, 1], [-9, -3]], STRAW, { cast: false }, 0); blade(T, [-3, -12], [3.4, -18.4], 3.6, CORAL, { cast: false }); T.poly([[0, -2], [5, -3.6], [9.6, 0], [8, 4], [3, 4.4], [0, 2]], BIRD, { cast: false }, 4);
  if (m === 'shut') T.ink([[-7.6, -6.4], [-5.4, -5], [-3, -6.8]], 4, LINE); else if (m === 'x') { T.ink([[-7.4, -8.4], [-3.4, -4.6]], 3, LINE, 0); T.ink([[-3.4, -8.4], [-7.4, -4.6]], 3, LINE, 0); } else { T.dot(-5.2, -6.6, 1.5, 1.8, '#182034'); T.dot(-5.8, -7.3, 0.6, 0.6, '#ffffff'); }
}
const swirl = (K, x, y, r, a) => { K.ball(x, y, r, r, M6(['#d8d0c8', '#ece6de', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], LINE), { cast: false }); const l = []; for (let i = 0; i <= 26; i++) { const q = a + i / 26 * TAU * 1.9, d = r * 0.8 * i / 26; l.push([x + Math.cos(q) * d, y + Math.sin(q) * d]); } K.ink(l, 5, '#2a2018', 0); };
function dhead(H, S, o) {
  for (const [b, t, w] of [[[[-19.4, -10.8]], [[-36, -22.4]], 15.1], [[[18.3, -10.8]], [[34.8, -23.1]], 15.1], [[[-17.6, 9]], [[-36.7, 14.7]], 10], [[[18.3, 7.2]], [[36.4, 13.4]], 10]]) { blade(H, b[0], [t[0][0] + (t[0][0] < 0 ? -1 : 1) * S.ear * 0.5, t[0][1] - S.ear * 0.8], w, PLATE); }
  const op = o.k === 'dizzy' ? 1 : S.open * 0.9, hd = H.poly([[-24.2, 0], [-21.7, -12.9], [-9.5, -21.2], [10.2, -21.2], [21.7, -12.9], [24.6, 0], [22, 12.9], [12, 21.5], [-0.5, 23.5], [-13.1, 20.8], [-21.3, 11.8]], TAN, { sph: [-5.9, -9, 30, 28] }, 5), z = (l) => H.poly(l, CREAM, { ol: 'none', clip: hd, cast: false }, 4); z([[-27.4, 5], [-11.3, 5.7], [0, 4.7], [12, 5.7], [28.1, 4.7], [28.1, 26.9], [-27.4, 26.9]]);
  const p = H.poly([[-20.1, -8.6], [-16.3, -17.6], [-7.7, -22.2], [0.4, -23.1], [10.2, -22], [17.7, -16.5], [20.3, -7.2], [10.2, -10.2], [0, -7.5], [-9.5, -10.2]], PLATE, { cast: false }, 2); H.crease([[-7.7, -21.5], [-6.8, -14.3], [-8.1, -10.4]], 0.6, -0.14, [p]); H.crease([[5.9, -22.2], [6.6, -16.1], [6.3, -10.8]], 0.6, -0.14, [p]);
  tuft(H, 0, -20.8, 13, LEAF, [[-0.95, 0.5], [0.95, 0.5], [-0.5, 0.96], [0.5, 0.92], [0, 1.02]]); flower(H, -11.3, -22.4, 6.5, PETALS.pink);
  for (const [x, d] of [[48.9 - 61.47, 1], [70.4 - 61.47, -1]]) { const y = 114.2 - 114.7; if (o.k === 'dizzy' && !S.shut) { swirl(H, x + 0.4, y - 1, 7, d > 0 ? S.t * TAU : 3 + S.t * TAU); continue; } if (o.k === 'sleep' || S.shut) { H.ink([[x - 5.6, y + 3], [x - 0.6, y + 7], [x + 5.8, y + 3]], 6, '#3a2c1c'); continue; } E(H, S, x, y, 10.4, 9.7, d, { iris: ['#2c3410', '#8a963a', '#ecf0a0'], lid: 0.32, tilt: 0.04, pr: 0.6, ir: 0.9, look: [0, 0.02] }); if (!S.hurt) H.ink([[x - 6 * 1, y - 3 + d * 0.4], [x + 5.6, y - 3 - d * 0.4]], 6, '#2a2018', 0); }
  for (const x of [54.1 - 61.47, 61.5 - 61.47]) H.dot(x, 121.7 - 114.7, 1.3, 1, '#4a3824');
  if (op > 0.2) { const id = H.poly([[-9, 11.6], [0, 13], [9, 11.4], [7, 11.8 + op * 6], [0, 13 + op * 9], [-7, 12 + op * 6]], C15M.MAW, { cast: false }, 4); if (o.k === 'dizzy') H.poly([[-3.6, 15], [4, 14.6], [5, 21], [2, 27], [-2.4, 25.6], [-4.4, 20]], C15M.TON, { cast: false }, 4); void id; } else H.ink(o.k === 'sleep' ? [[-9.5, 11.8], [-0.5, 16.8], [9.3, 11.8]] : [[-12, 14.7], [-1.4, 12.4], [9.1, 14.7]], 9, '#3a2c1c');
  H.glow(-17.4, 9, 3.6, 2.2, '#ff8a86', 0.65); H.glow(15.2, 8.6, 3.6, 2.2, '#ff8a86', 0.65); for (const [x, y] of [[-16.3, 14.7], [13.8, 13.3], [17, 8.6]]) H.dot(x, y, 0.8, 0.8, '#a08a68');
}
const club = (K, x, y, s = 1) => { K.ball(x - 10 * s, y + 9.6 * s, 9 * s, 8.6 * s, STONE); K.ball(x + 7 * s, y + 11 * s, 10 * s, 10 * s, STONE); const id = K.ball(x, y, 14.6 * s, 14.4 * s, STONE); K.crease([[x - 3 * s, y - 5 * s], [x + 0.6 * s, y - 2 * s], [x - 5 * s, y + 3 * s]], 0.7, -0.4, [id]); for (const [a, b] of [[-5.6, -10.6], [8.4, -8.6], [1.6, -12.4]]) K.ball(x + a * s, y + b * s, 5.8 * s, 3.8 * s, MOSS, { ol: 'soft', cast: false }); };
const dosunD = (o) => (cv, S) => {
  const sl = o.k === 'sleep' || (S.down && o.k !== 'dizzy'), dz = o.k === 'dizzy', K = stand(cv, S, { go: 7, rot: 0.4, fall: 0 }), dn = S.down, by = (sl ? 10.4 : dn * 8) - S.breath * (sl ? 1.2 : 0.8) + S.wind * 3 - S.hit * 3, B = K.sub(0, by, S.wind * 0.015 - S.hit * 0.015), w = S.sway;
  // しっぽと 岩の こぶ
  const tl = B.sub(74.6, -34.9, S.wind * -0.34 + S.hit * 0.1 + w * 0.02 - (sl ? 0.0 : 0)), tq = [74.6, -34.9], q = (l) => l.map(([x, y, c]) => [x - tq[0], y - tq[1], c]);
  tl.tube(q([[67.4, -39.4], [88.9, -31], [108.6, -25.1]]), [17.6, 12.5, 8.2], TAN, { root: true }); for (const l of [[[85.4, -26], [83.9, -34.9], [87.1, -42.1]], [[95.2, -23.8], [94, -30.5], [97.5, -36.7]]]) tl.crease(q(l), 0.7, -0.18, [cv.cur]); for (const [b, t, k] of [[[[83.2, -47.5]], [[87.3, -57.9]], 7.2], [[[92.5, -38.2]], [[98.6, -51.6]], 9.3], [[[101.5, -31]], [[108.6, -45.7]], 10]]) blade(tl, q(b)[0], q(t)[0], k, PLATE, { cast: false }); club(tl, ...q([[120.7, -30.5]])[0].slice(0, 2));
  // おくの 足
  for (const [x, h] of [[133.5 - 153, 1], [202.5 - 153, 0.9]]) K.poly([[x - 16, 0], [x - 16, -8], [x - 13, -20 + by], [x + 11, -20 + by], [x + 14 * h, -8], [x + 16.4 * h, 0]], TAND, { cast: false }, 3);
  // 体
  const bd = B.poly([[-68.8, -58.2], [-34.7, -58.2], [26.2, -58.2], [73.2, -51.1], [75.5, -33.2], [62.1, -23.8], [26.2, -20.2], [-9.6, -18.5], [-38.3, -18.8], [-59.8, -26]], TAN, { sph: [-9.6, -47.5, 100, 40] }, 4); for (const l of [[[-24.3, -34.9], [-22.2, -27.8], [-23.6, -19.7]], [[26.2, -34.9], [28.4, -27.8], [26.6, -20.6]]]) B.crease(l, 0.8, -0.18, [bd]); B.poly([[-38.3, -19.4], [1.1, -19.4], [26.2, -20.6], [44.1, -22.4], [44.1, -14.3], [26.2, -12], [1.1, -10.9], [-36.5, -12.5]], CREAM, { cast: false }, 3);
  // 草山
  const hl = B.poly([[-77, -61.8], [-68.8, -78], [-55.3, -91.9], [-38.3, -100.9], [-16.8, -106.6], [4.7, -108.6], [26.2, -107.2], [44.1, -100.4], [62.1, -88.7], [74.2, -74.4], [81.1, -58.2], [83.2, -43.9], [62.1, -34.9], [8.3, -33.2], [-38.3, -34.9], [-67, -51.1]], HILL, { sph: [-13.2, -86.9, 96, 74] }, 5);
  for (const [x, y, n] of [[655, 365, 9], [600, 460, 4], [960, 455, 5], [690, 570, 3], [880, 560, 4], [1080, 560, 4]]) { const l = []; for (let i = 0; i <= n * 2; i++) l.push([(x + i * 24) / 5.58 - 153, (y + (i % 2 ? 40 : 0) + Math.sin(i * 1.7 + x) * 6) / 5.58 - 158.6]); for (let i = 0; i < l.length - 1; i++) B.crease([l[i], l[i + 1]], 0.7, -0.16, [hl]); }
  for (let i = 0; i < 26; i++) { const x = 84.2 - 153 + i * 5.7, y = 59.1 - 158.6 + ((i * 37) % 50); B.crease([[x, y], [x + 0.6, y + 13]], 1.4, i % 2 ? 0.07 : -0.07, [hl]); }
  fir(B, -45.8, -86, 46); blade(B, [[-59.8, -84.2]][0], [[-60.2, -98.6]][0], 6.5, LEAF, { cast: false }); blade(B, [[-59.5, -84.2]][0], [[-53.4, -93]][0], 5.4, LEAF, { cast: false }); fir(B, -65.7, -70.1, 28);
  for (const [x, y, h] of [[-28.1, -103.4, 15], [19.9, -105.9, 17], [69.8, -74, 13]]) tuft(B, x, y, h, LEAF, [[-0.8, 0.66], [0.8, 0.66], [-0.34, 1], [0.24, 0.9]]);
  roundTree(B, 36.1, -92.7, 1, 2); { const r = B.poly([[45.6, -82.6], [47.4, -90.5], [53.1, -95.9], [60.3, -96.8], [66.7, -92.3], [70.3, -83.7], [62.1, -81.4], [53.1, -81.4]], STONE, { cast: false }, 4); void r; B.ball(55.8, -96.1, 4.8, 2.6, MOSS, { ol: 'soft', cast: false }); }
  // 巣と 小鳥
  B.ball(-2.5, -111.6, 16.4, 5, WOOD, { cast: false }); bird(B, 151.4 - 153, 36.7 - 158.6 - (S.idle ? Math.max(0, S.sway2) * 0.9 : 0), 0.98, dz || S.hurt ? 'x' : sl || S.shut ? 'shut' : ''); for (const x of [794, 888]) B.ball(x / 5.58 - 153, 43.5 - 158.6, 3.6, 4.2, CREAM, { cast: false });
  { const n = B.poly([[-18.9, -112.7], [-11.4, -111.3], [-2.5, -110.8], [6.5, -111.5], [13.7, -113.8], [11, -104.8], [4.7, -101.3], [-4.3, -100.5], [-13.2, -102.3]], NEST, {}, 3); for (let i = 0; i < 7; i++) B.crease([[(765 + i * 22) / 5.58 - 153, 48.7 - 158.6], [(780 + i * 22) / 5.58 - 153, 53.8 - 158.6]], 0.7, 0.24, [n]); for (const [a, b] of [[[[-15.4, -110.6]], [[-24.7, -115.6]]], [[[9.2, -107.7]], [[18.1, -113.1]]], [[[6.1, -104.5]], [[14.7, -100.4]]]]) B.tube([a[0], b[0]], [1.6, 1.1], NEST, { cast: false }); }
  // 背中の 板
  for (const [x, y, k, h, a] of [[545, 500, 92, 60, 0.1], [712, 432, 112, 86, 0], [910, 430, 116, 88, 0], [1100, 482, 112, 92, 0.4], [798, 556, 98, 80, 0.04], [1002, 566, 98, 78, 0.04], [1222, 580, 90, 64, 0]]) onion(B, x / 5.58 - 153, y / 5.58 - 158.6, k / 5.58, h / 5.58, a);
  for (const [x, y, r, m] of [[741, 329, 42, PETALS.pink], [965, 372, 35, PETALS.blue], [606, 450, 38, PETALS.white], [832, 484, 37, PETALS.yellow], [1143, 461, 38, PETALS.yellow], [665, 539, 33, PETALS.blue], [1066, 540, 34, PETALS.pink], [1222, 527, 31, PETALS.white]]) flower(B, x / 5.58 - 153, y / 5.58 - 158.6, r / 5.58, m, m === PETALS.blue ? CREAM : null);
  for (const x of [660, 775, 908, 1043, 1165, 1282]) B.ball(x / 5.58 - 153, 109 - 158.6, 8.8, 6.6, PLATE, { cast: false });
  for (const [x, y] of [[765, 690], [922, 690], [1072, 680], [1330, 662]]) B.poly([[x / 5.58 - 159, y / 5.58 - 163], [x / 5.58 - 147, y / 5.58 - 163], [x / 5.58 - (x > 1300 ? 147 : 153), y / 5.58 - 152.4, 1]], PLATE, { cast: false }, 0);
  for (const [x, y, h] of [[688, 660, 66], [740, 663, 78], [797, 668, 84], [850, 660, 62], [908, 666, 80], [966, 663, 76], [1018, 666, 82], [1068, 656, 64], [1122, 650, 62], [1180, 646, 70], [1244, 640, 74], [1300, 634, 66]]) leafDrop(B, x / 5.58 - 153, y / 5.58 - 158.6, 5, h / 5.58);
  // 手前の うしろ足
  const leg = (x, back) => { if (sl) { K.poly([[x - 24, 0], [x - 23, -7], [x - 14, -14], [x + 4, -15.4], [x + 18, -11], [x + 24, -4], [x + 23.6, 0]], TAN, { sph: [x - 4, -12, 26, 14] }, 4); for (let i = 0; i < 3; i++) K.ball(x - 15 + i * 7.6, -4, 4.4, 4, PLATE, { cast: false }); return; } const f = back ? 0 : -S.hit * 4, id = K.poly([[x - 17, -34 + by], [x - 12, -44 + by], [x, -47.4 + by], [x + 13, -44 + by], [x + 17.4, -33 + by], [x + 17, -12 + by * 0.3], [x + 20 + f, 0], [x - 17 + f, 0], [x - 14 + f, -12]], TAN, { sph: [x - 3, -34, 22, 32] }, 4); for (const y of [-19, -15]) K.crease([[x - 11, y + by * 0.4], [x, y + 1.4 + by * 0.4], [x + 13, y + by * 0.4]], 0.7, -0.17, [id]); K.crease([[x - 15 + f, -10.6], [x + 1 + f, -12], [x + 17 + f, -10.6]], 0.8, -0.24, [id]); for (let i = 0; i < 3; i++) K.ball(x - 9.4 + f + i * 9, -4, 4.8, 4.4, PLATE, { cast: false }); };
  leg(209.7 - 153, true);
  // 首・肩・頭
  const hy = (sl ? 21 : dz ? -10 : dn * 6) + by * (sl ? 0.2 : 0.8) + S.wind * -6, hx = -S.hit * 7 + S.hurt * 3; const hc = [-91.5, -43.9];
  if (sl) leg(105.7 - 153, false); B.tube([[hc[0] + 13 + hx, hc[1] + 5 + hy * 0.8], [[-56.2, -39.4]][0]], [16, 19], TAN, { cast: false }); if (!sl) leg(101.8 - 153, false); const sb = B.ball(-54.8, -43.9, 20.4, 22.4, TAN); B.glow(-59.8, -52, 9, 8, '#e8e0bc', 0.16); void sb;
  dhead(K.sub(hc[0] + hx, hc[1] + hy, S.hit * -0.1 + S.wind * 0.1 + w * 0.015 + (dz ? -0.05 + w * 0.05 : 0)), S, o.k === 'dizzy' ? o : sl ? { k: 'sleep' } : o);
};
const dosunFx = (o) => (g, S) => {
  const f = S.idle ? 0.5 + 0.5 * Math.abs(Math.cos(S.t * TAU * 1.5)) : 0.8;
  if (o.k === 'dizzy') { if (!S.down) for (let i = 0; i < 4; i++) { const a = (S.t + i / 4) * TAU, x = -88 + Math.cos(a) * 32, y = -96 + Math.sin(a) * 8; g.star(x, y, 5.6, i % 2 ? '#ffffff' : '#ffd24a', 0.95); g.star(x, y, 3, '#fff6c8', 0.95); } return; }
  if (o.k === 'sleep' || S.down) { const q = S.idle ? S.breath : 0, r = 7.6 + q * 1.2; g.ell(-110, -26, r, r * 0.96, '#b8e0f4', 0.55); g.ell(-112, -29.6, 2, 1.8, '#ffffff', 0.95); for (const p of [0, 0.5]) { const u = S.idle ? (S.t + p) % 1 : 0.3 + p * 0.6, x = -70 + u * 14, y = -78 - u * 34, s = 3 + u * 3; g.line([[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], '#ffffff', 0.95 * Math.sin(u * Math.PI), 6); } return; }
  butterfly(g, -61, -127 - S.breath * 2, 6.4, '#ffd24a', f); butterfly(g, 26, -146 + S.sway * 2, 5.4, '#ffffff', 0.4 + (1 - f) * 0.6);
};
const ballD = (cv, S) => {
  const K = stand(cv, S, { go: 14, rot: 0, fall: 0 }), a = S.idle ? S.sway * 0.05 : S.wind ? 0.5 : S.hit ? -1.1 : S.hurt ? 0.2 : S.down ? 0.3 : 0, by = -S.wind * 5 - S.hit * 3 - S.breath * 0.4, c = [[0.1, -75.1]][0], C = K.sub(c[0], c[1] + by, a), B = K.sub(c[0], c[1] + by), rnd = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
  for (const x of [-26, 8]) K.poly([[x - 8, 0], [x - 9, -10], [x + 9, -10], [x + 8, 0]], PLATE, { cast: false }, 0);
  // まわりの とげと 木
  const SP = [[-1.8, 1], [-1.29, 1], [-0.58, 1.06], [-0.36, 0.94], [0.08, 1.06], [0.62, 1.05], [0.96, 1], [2.33, 1], [2.72, 1], [3.23, 1.02], [3.72, 1.02], [4.1, 1.02]]; for (const [q, k] of SP) { const u = [Math.cos(q), Math.sin(q)]; blade(C, [u[0] * 64, u[1] * 64], [u[0] * 89 * k, u[1] * 89 * k], 22, PLATE, { vein: -0.1 }); }
  { const T = C.sub(Math.cos(-1.93) * 72, Math.sin(-1.93) * 72, -0.36 + 0.5); fir(T, 0, 3, 24, 2); const U = C.sub(Math.cos(-0.9) * 73, Math.sin(-0.9) * 73, 0.7); roundTree(U, 0, 5, 0.6); const V = C.sub(Math.cos(3.46) * 74, Math.sin(3.46) * 74, -1.3); roundTree(V, 0, 3, 0.46); const Q = C.sub(Math.cos(0.5) * 74, Math.sin(0.5) * 74, 1.9); fir(Q, 0, 3, 16, 2); }
  const id = B.ball(0, 0, 74, 73.6, HILL); for (let i = 0; i < 46; i++) { const q = i * 2.4, r = 10 + 62 * Math.sqrt((i + 0.5) / 46), x = Math.cos(q) * r, y = Math.sin(q) * r; B.crease([[x, y - 6], [x + 0.6, y + 7]], 1.6, i % 2 ? 0.08 : -0.08, [id]); }
  // 板 3まわり と こけの すじ
  for (const pass of [0, 1]) for (const [n, r, w, h, o0, g0] of [[14, 57, 22.6, 20.4, -1.72, 46], [11, 38, 20.6, 18.6, -1.55, 28.6], [8, 22.6, 17, 14.6, -1.36, 15.6]]) { if (!pass) for (let i = 0; i < n; i++) { const q = o0 + i / n * TAU, R = r + (rnd(i + n) - 0.5) * 3 - i * 0.16, T = C.sub(Math.cos(q) * R, Math.sin(q) * R, q + Math.PI / 2), p = T.poly([[-w * 0.36, h * 0.44], [-w * 0.5, h * 0.02], [-w * 0.38, -h * 0.36], [0, -h * 0.5], [w * 0.38, -h * 0.36], [w * 0.5, h * 0.02], [w * 0.36, h * 0.44], [0, h * 0.5]], PLATE, { cast: false, bias: -0.16 }, 4); T.crease([[0, -h * 0.16], [w * 0.03, h * 0.3]], 0.6, -0.16, [p]); } const m = Math.round(g0 * 0.86); if (pass) for (let i = 0; i < m; i++) { if (rnd(i * 3 + n) < 0.26) continue; const q = o0 + i / m * TAU; const [x, y] = [Math.cos(q) * g0, Math.sin(q) * g0]; C.sub(x, y, -a).ball(0, 0, 3.9, 2.6, MOSS, { ol: 'soft', cast: false }); } }
  for (const [x, y, r, m] of [[975, 456, 42, PETALS.pink], [571, 546, 36, PETALS.blue], [1043, 644, 32, PETALS.blue], [709, 769, 32, PETALS.yellow], [1249, 743, 38, PETALS.yellow], [883, 897, 34, PETALS.white], [1028, 1056, 36, PETALS.pink]]) flower(C, (x - 882) / 5.58, (y - 718) / 5.58, r / 5.58, m, m === PETALS.blue ? CREAM : null);
  { const T = C.sub(108.8 - 158 - c[0], 168.5 - 203.8 - c[1], -a); club(T, 0, 0, 0.84); }
  // まん中から のぞく 目
  B.ball(3, 1.4, 14.6, 14, TAN, { cast: false }); if (S.shut || S.hurt) B.ink([[-4, 2], [3, S.hurt ? -2 : 6], [10, 2]], 8, LINE); else { B.ball(3, 1.2, 8.2, 8.4, M6(['#d8d0c8', '#ece6de', '#ffffff', '#ffffff', '#ffffff', '#ffffff'], LINE), { cast: false }); B.cv.part({ ol: 'none', cast: false }); B.dot(1.4, 1.4, 3.7, 4.4, '#20280c'); B.dot(1.6, 3.4, 2.5, 1.9, '#8a963a'); B.dot(0.2, -0.4, 1.5, 1.6, '#ffffff'); }
  // 小鳥は 上を とぶ
  bird(K, 187.8 - 158 + S.sway * 1.6 + S.hit * 14, 21.9 - 203.8 + S.breath * 1.4 - S.hurt * 1, 0.94, '');
};
const ballFx = (g, S) => { if (S.wind || S.hit) for (const [x, y, r] of [[70, -6, 9], [86, -10, 7], [98, -5, 5]]) g.ell(x, y, r, r * 0.7, '#d8d0b0', 0.7); if (S.hit) for (const y of [-120, -78, -36]) g.line([[82, y], [112, y]], '#ffffff', 0.85, 5); };

const K = 0.72, W = [132, 100], D = [140, 98];
const fit = (size, paint, over, under, kind) => ({ size, u: 2 * K, pad: [9, 6], kind, paint: scaled(K, feet(paint)), under: scaledFx(K, under), over: scaledFx(K, over) });
const sh = (w, a) => (g) => { for (const k of [1, 0.78, 0.55]) g.ell(0, -1.6, w * k, 3.2 * (0.6 + 0.4 * k), '#141a26', a * 0.6, true); };
export const C15B_BOSS = {
  c15b_wing: fit(W, wingD({ k: 'fly' }), wingFx({ k: 'fly' }), sh(56, 0.3), 'dash'),
  'c15b_wing~dive': fit(W, wingD({ k: 'dive' }), wingFx({ k: 'dive' }), (g, S) => { const k = 1 + S.hit * 0.3 + S.breath * 0.04; g.ell(-26, -3, 82 * k, 10 * k, '#101820', 0.5, true); g.ell(-26, -3, 60 * k, 7 * k, '#101820', 0.5, true); }, 'dash'),
  'c15b_wing~tired': fit(W, wingD({ k: 'tired' }), wingFx({ k: 'tired' }), sh(92, 0.4), 'dash'),
  c15b_dosun: fit(D, dosunD({}), dosunFx({}), sh(108, 0.4), 'swing'),
  'c15b_dosun~ball': fit(D, ballD, ballFx, sh(58, 0.4), 'swing'),
  'c15b_dosun~dizzy': fit(D, dosunD({ k: 'dizzy' }), dosunFx({ k: 'dizzy' }), sh(108, 0.4), 'swing'),
  'c15b_dosun~sleep': fit(D, dosunD({ k: 'sleep' }), dosunFx({ k: 'sleep' }), sh(112, 0.4), 'swing'),
};
