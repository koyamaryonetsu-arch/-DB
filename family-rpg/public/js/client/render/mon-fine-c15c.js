// 第5部 第1章 第3幕「ドンドコ村」の 魔物 6ぴき（第153回。はじめから こまかい 絵 res 8）
//   タイコガエル（おなかが 太鼓）・ツルツルヅル（枝から ぶら下がる つる）・パックンカサ（雨の 日に 傘の ように 開く 花。青むらさきと 水玉）
//   マネシドリュウ（声と 太鼓を まねる、くちばしの 大きな 小さい 飛ぶ竜）・コノハガクレ（木の 葉 そっくりの 大きな 虫）・タキスベリ（滝を すべって 遊ぶ 長い 竜）
//   書き方は 第1幕（mon-fine-c15a.js）と おなじ。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { curve } from './mon-fine-kit.js';
import { C15M, stand, E, spots } from './mon-fine-c15a.js';

const { IV, MAW, TON, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
const mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const WOOD = so(['#5a3826', '#7c5236', '#a4744c', '#cc9c6a', '#ecc898', '#fff0d0'], '#341e18'), LF = so(['#1e5a38', '#2f7c48', '#4ca458', '#7cc868', '#b8ec90', '#f0ffd0'], '#123a2a'), LFD = so(['#1a4a38', '#266648', '#3a8658', '#5eaa6a', '#94d090', '#d8f4c8'], '#10302a'), LFY = so(['#8a7a24', '#b4a034', '#dcc850', '#f4e880', '#fffac0', '#ffffff'], '#4a4014');
const RED = so(['#8a2c38', '#b43e44', '#dc5c50', '#f48a70', '#ffbca0', '#fff0e0'], '#4c1626'), GOLD = so(['#9a6420', '#c88c2c', '#f0b844', '#ffd878', '#fff0b4', '#ffffff'], '#553410'), PNK = so(['#a03c60', '#cc5878', '#f08098', '#ffb0b8', '#ffd8d4', '#ffffff'], '#5a2038');
const leafAt = (K, x, y, a, L, w, m, o = {}) => { const T = K.sub(x, y, a), id = T.poly([[0, 0], [w * 0.8, -L * 0.24], [w, -L * 0.52], [w * 0.5, -L * 0.84], [0, -L], [-w * 0.5, -L * 0.84], [-w, -L * 0.52], [-w * 0.8, -L * 0.24]], m, o); T.crease([[0, -L * 0.04], [0, -L * 0.9]], 0.6, 0.28, [id]); for (const k of [0.3, 0.55]) for (const d of [-1, 1]) T.crease([[0, -L * k], [d * w * 0.7, -L * (k + 0.16)]], 0.4, 0.2, [id]); return id; };

// ═════ タイコガエル ═════
const FR = so(['#1c5a74', '#2a7e94', '#44a8ae', '#76cec2', '#b4eed8', '#f0fff4'], '#123848'), FRD = so(['#194c62', '#246a7e', '#38909a', '#60b4ae', '#98d8c8', '#d8f6e8'], '#102e3e'), SKIN = so(['#b48a64', '#d8b084', '#f6dcac', '#fff0cc', '#fffae8', '#ffffff'], '#6a4838'), SKIN2 = so(['#c89a68', '#e4bc86', '#f8d8a4', '#ffe8c0', '#fff4dc', '#ffffff'], '#7a5438');
function frog(cv, S) {
  const K = stand(cv, S, { go: 3, rot: 0.5 }), dn = S.down, by = -S.breath * 0.9 + S.wind * 2 + S.hit * 2 + dn * 1.4, B = K.sub(0, by, 0), beat = S.idle ? Math.sin(S.t * TAU) : 0, sac = 3.6 + S.hit * 6 + Math.max(0, S.breath) * 1.6;
  for (const d of [-1, 1]) { // うしろ足
    K.ball(d * (25 + dn * 3), -13 + by * 0.5, 13, 12, FRD, { rot: d * 0.4 }); K.poly([[d * 14, -1], [d * 17, -6], [d * 24, -7], [d * 32, -5], [d * 41, -0.6], [d * 34, -0.2], [d * 31, -1.6], [d * 27, 1], [d * 22, -0.8], [d * 17, 1]], FR); for (const [x, y] of [[40, -1.4], [27, -0.2], [17, -0.4]]) K.ball(d * x, y, 2.2, 1.8, GOLD, { cast: false }); }
  const id = B.poly(mirr([[0, -52], [14, -51], [25, -43], [30, -28], [27, -13], [17, -5], [0, -3.4]]), FR, { sph: [-4, -30, 31, 27] }, 5); spots(B, id, [[-24, -38, 3], [25, -36, 3.4], [-27, -24, 2.4], [27.4, -22, 2.2]], GOLD);
  // おなかの 太鼓: ふち・びょう・皮（たたくと へこむ）
  B.ball(0, -25, 22, 19.4, RED); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.22; B.ball(Math.cos(a) * 20, -25 + Math.sin(a) * 17.4, 1.7, 1.6, IV, { cast: false }); }
  const sk = B.ball(0, -25, 17.6 - S.hit * 0.6, 15.2 - S.hit * 0.6, SKIN); B.ball(0, -25, 9, 7.6, SKIN2, { ol: 'none', clip: sk, cast: false, bias: S.hit * -0.2 });
  // 頭
  const H = B.sub(0, -48 + S.wind * -1 + dn * 8, S.sway * 0.02);
  for (const d of [-1, 1]) H.ball(d * 24, 3, sac * 1.1, sac, PNK, { cast: false });
  const hd = H.poly(mirr([[0, -17], [9, -16.4], [21, -14], [28, -5], [27, 3], [18, 8.6], [0, 10]]), FR, { sph: [-3, -6, 29, 16] }, 5); H.poly([[-30, 4], [-14, 3], [0, 4.4], [14, 3], [30, 4], [18, 14], [-18, 14]], SKIN, { ol: 'none', clip: hd, cast: false }); spots(H, hd, [[0, -12, 3.2], [-8, -8.6, 1.8], [8.4, -9, 2]], GOLD);
  for (const d of [-1, 1]) { H.ball(d * 14.6, -16, 9.4, 9, FR); E(H, S, d * 14.6, -16.4, 11, 11.4, d, { iris: ['#6a3410', '#f0a02c', '#fff0a0'], look: [0, 0.06], lid: 0.14 }); H.dot(d * 2.4, -4.6, 0.8, 0.6, LINE); H.glow(d * 20, -2, 3, 1.8, '#ff8a8a', 0.5); }
  if (S.open > 0.2 || S.hit) { const w = 9 + S.hit * 5; H.poly([[-w, 1.4], [0, 2.6], [w, 1.4], [w * 0.6, 7 + S.open * 3], [-w * 0.6, 7 + S.open * 3]], MAW); H.ball(0, 6 + S.open * 2, w * 0.5, 2.4, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-17, 0], [-9, 3.4], [0, 4], [9, 3.4], [17, 0]], 4, LINE);
  // うで: かわりばんこに ポン・ポン
  for (const d of [-1, 1]) { const k = Math.max(0, beat * d), w = S.wind ? [d * 38, -60] : S.hit ? [d * 9, -27] : dn ? [d * 35, -13] : [d * (17 + k * 7), -29 - k * 10]; B.tube([[d * 25, -40], [d * (S.wind ? 38 : 35), S.wind ? -46 : -33], w], [5, 4, 3.4], FR, { root: true }); for (const q of [-1, 0, 1]) { const a = Math.atan2(w[1] + 33, w[0] - d * 35) + q * 0.6; B.tube([w, [w[0] + Math.cos(a) * 5, w[1] + Math.sin(a) * 5]], [1.8, 1.4], FR); B.ball(w[0] + Math.cos(a) * 6, w[1] + Math.sin(a) * 6, 2.1, 2, GOLD, { cast: false }); } }
}
const frogFx = (g, S) => { if (S.hit) for (const d of [-1, 1]) for (const r of [9, 15]) g.line(curve([[d * (30 + r * 0.6), -25 - r], [d * (36 + r), -25], [d * (30 + r * 0.6), -25 + r]], 6), '#ffe48a', 1.1, 4); };

// ═════ ツルツルヅル ═════
const VN = so(['#3a6a24', '#548c30', '#7cb444', '#aad868', '#d8f4a0', '#fbffe0'], '#23441c'), POD = so(['#a85a1c', '#d07e28', '#f4a83c', '#ffcc6c', '#ffe8a8', '#fffbe4'], '#5c2f10');
function curlAt(K, x, y, d, s) { K.tube([[x, y], [x + d * 3 * s, y - 5 * s], [x + d * 9 * s, y - 5 * s], [x + d * 10 * s, y + 1 * s], [x + d * 5.6 * s, y + 2.4 * s], [x + d * 5 * s, y - 1 * s]], [2.2 * s, 1.8 * s, 1.5 * s, 1.2 * s, 0.9 * s, 0.7 * s], VN); }
function vine(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 9, rot: 0.4 }), sw = S.sway * 3 + S.wind * 8 - S.hit * 10 + S.hurt * 7, hx = sw, hy = -34 + S.breath * 1.4 + S.hit * 4 - S.wind * 6 + dn * 14, B0 = K.sub(-(S.wind * 4 - S.hit * 9 + S.hurt * 5), 0, 0);
  // 枝（わくの 上）と、まきついた つる
  if (!dn) { B0.tube([[-36, -83], [-14, -86], [12, -84], [36, -87]], [4, 4.6, 4.4, 3.4], WOOD); B0.crease([[-32, -83], [-8, -86], [20, -84]], 0.8, -0.24, [cv.cur]); B0.tube([[24, -86], [29, -80]], [1.8, 1.2], WOOD); leafAt(B0, 29, -80, 2.6, 13, 5, LF); leafAt(B0, -30, -86, -0.7, 11, 4.4, LFD); leafAt(B0, -34, -84, -2.2, 12, 4.6, LF); leafAt(B0, 34, -88, 0.8, 10, 4, LFD); }
  const top = dn ? [[26, -4], [32, -10], [24, -17], [6, -13], [-10, -7], [0, -14]] : Array.from({ length: 15 }, (_, i) => { const u = i / 14; return [Math.sin(u * 11) * 7.4 * Math.sin(Math.PI * Math.min(1, u * 1.04)) - 2 * (1 - u) + sw * u, -84 + (hy - 14 + 84) * u]; });
  K.tube(top, [3.6, 4.2], VN, { root: true }); for (const [x, y, a, m] of dn ? [[30, -9, 0.6, LF], [14, -14, -0.4, LFD]] : [[7 + sw * 0.2, -78, 1.2, LF], [-7 + sw * 0.45, -66, -1.4, LFD], [8 + sw * 0.75, -57, 1.1, LF]]) leafAt(K, x, y, a + S.sway * 0.08, 10, 4, m);
  if (!dn) for (const x of [-10, -5, 0]) B0.tube([[x - 2.4, -80.4], [x - 1.6, -86], [x + 2, -90.4]], [2.6, 2.8, 2.4], VN, { root: true });
  const H = K.sub(hx, hy, S.sway * 0.08 - S.hit * 0.2 + S.wind * 0.12);
  // うで（つる）: 1本は 取って きた 木の 実
  const L = S.hit ? [[-12, 2], [-20, 6], [-27, 2]] : S.wind ? [[-13, 0], [-24, -10], [-22, -24]] : [[-12, 4], [-23, 10 + S.flap], [-28, 1 + S.flap * 2]], R = dn ? [[12, 6], [22, 14], [30, 14]] : S.hit ? [[12, 4], [20, 12], [27, 7]] : [[12, 4], [22, 12 - S.flap], [29, 4 - S.flap * 2]];
  H.tube(L, [3, 2.6, 2.2], VN, { root: true }); curlAt(H, L[2][0], L[2][1], -1, 0.72); H.tube(R, [3, 2.6, 2.2], VN, { root: true }); { const [x, y] = R[2]; H.ball(x + 2, y - 7, 6, 5.8, RED); H.dot(x, y - 9.4, 1.4, 1, '#fff0e0'); leafAt(H, x + 2.4, y - 12, 0.7, 7, 2.8, LF); H.tube([[x - 4, y - 2], [x - 1, y + 0.6], [x + 6, y - 1], [x + 7.4, y - 6]], [2, 1.2], VN); }
  // さやの 顔
  H.tube([[3, 12], [6, 20], [1 + S.sway * 2 - dn * 6, 27 - dn * 11], [8 + S.sway * 3 - dn * 20, 30 - dn * 14]], [3.4, 2.4, 1.6, 0.9], VN, { root: true });
  const id = H.poly(mirr([[0, -15], [8, -14], [15, -7], [16.4, 2], [12, 10.6], [5, 14.6], [0, 15.4]]), POD, { sph: [-3, -2, 17, 16] }, 5); for (const x of [-9, 9]) H.crease([[x * 0.4, -14], [x * 1.4, -2], [x * 0.7, 13]], 1, -0.2, [id]);
  for (const [a, l, m] of [[-1.7, 15, LFD], [1.7, 15, LFD], [-0.95, 17, LF], [0.95, 17, LF], [-0.3, 13, LF], [0.36, 14, LFD]]) leafAt(H, a * 1.6, -11.4, a + S.sway * 0.05, l, 5, m);
  for (const d of [-1, 1]) { E(H, S, d * 6.2, -1.4, 7.6, 8.4, d, { iris: ['#1e5a2a', '#58b83c', '#e4ffa0'], tilt: 0.22, look: [S.hit ? -0.1 : 0.14, 0.06], lid: 0.2 }); H.glow(d * 11, 4.6, 2.6, 1.6, '#ff6a4a', 0.5); }
  if (S.open > 0.2) { H.poly([[-6, 5], [0, 6.4], [6, 4.4], [4, 10.6 + S.open], [-3, 10.8 + S.open]], MAW); H.ball(0, 10, 2.8, 1.5, TON, { ol: 'none', clip: cv.cur, cast: false }); } else { H.ink([[-6.4, 5], [-2, 8], [3, 7.6], [7.4, 3.4]], 4, LINE); H.poly([[1.6, 7.4], [4.4, 6.2], [3.8, 9.6]], IV, { cast: false }, 0); }
}

// ═════ パックンカサ ═════
const UM = so(['#3a3a94', '#5254bc', '#7678e0', '#a4a4f8', '#d2d0ff', '#f8f6ff'], '#24205c'), UMD = so(['#2e2c74', '#403e96', '#5c5ab8', '#8480d4', '#b0acec', '#e4e0ff'], '#1c184a'), DOTS = so(['#7ab4d8', '#a4d8ec', '#d0f4fa', '#f0ffff', '#ffffff', '#ffffff'], '#4a7aa4'), BULB = so(['#8a6a9c', '#b08cc0', '#d8b8e0', '#f0d8f0', '#fff0fa', '#ffffff'], '#503a62');
function parasol(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 5, rot: 0.7 }), by = -S.breath * 0.9 + S.wind * 3 + dn * 3, o = S.wind ? 0.5 : S.hit ? 1.12 : dn ? 0.72 : 1 + S.breath * 0.03, B = K.sub(0, by, S.sway * 0.03 + dn * 0.1);
  for (const [x, e, m] of [[-5, -15, LFD], [5, 15, LFD], [-2, -7, LF], [2, 8, LF]]) K.tube([[x * 0.6, -9 + by * 0.6], [x + (e - x) * 0.5, -6], [e, -1.4]], [3.4, 2.8, 1.6], m, { root: true }); // 根の 足
  for (const d of [-1, 1]) { const a = d * (1.32 - S.hit * 0.5 + S.wind * 0.5 + S.flap * 0.07 + dn * 0.12); leafAt(B, d * 5, -15, a, 27, 8.4, d < 0 ? LF : LFD); } // 葉の うで
  B.tube([[0, -8], [S.sway * 0.8, -22], [0, -44]], [4.6, 3.8, 3.6], LF, { root: true });
  // 傘の うら（くらい）→ 顔 → 傘の おもて
  const C = B.sub(0, -48, S.sway * 0.03 - S.hit * 0.06), W = 37 * o, y0 = 4 + (1 - o) * 22, rim = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; rim.push([u * W, y0 + (1 - u * u) * 5 + (i % 2 ? -2.4 : 2.6) - Math.abs(u) * (o - 1) * 10]); }
  C.poly([...rim, [W * 0.6, -6], [0, -10], [-W * 0.6, -6]], UMD, { bias: -0.16 }, 3);
  const H = B.sub(0, -36 + S.wind * 1.4, 0); H.poly(mirr([[0, -13], [9, -11.6], [14.6, -4], [14, 4.6], [8, 10.4], [0, 12]]), BULB, { sph: [-3, -3, 15, 13] }, 5);
  for (const d of [-1, 1]) { E(H, S, d * 6, -2.4, 7, 7.8, d, { iris: ['#1e3a7a', '#3a86d8', '#c4f0ff'], lid: 0.3, tilt: -0.08 }); H.glow(d * 10.4, 3.4, 2.6, 1.6, '#ff7aa8', 0.55); }
  if (S.open > 0.2) { H.poly([[-7, 3], [0, 4.4], [7, 3], [5, 9 + S.open * 2], [0, 10.4 + S.open * 2], [-5, 9 + S.open * 2]], MAW); H.ball(0, 9.4 + S.open, 3.4, 1.8, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-4, 4], [0, 6], [4, 4]], 4, LINE);
  const up = [], N = 12; for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1; up.push([u * W, y0 - 1 - (1 - u * u) * 3.4 + (i % 2 ? -2.6 : 2.4) - Math.abs(u) * (o - 1) * 10]); }
  const cap = C.poly([...up, [W * 0.88, -9], [W * 0.62, -20 - (1 - o) * 8], [W * 0.28, -27 - (1 - o) * 14], [0, -29.6 - (1 - o) * 16], [-W * 0.28, -27 - (1 - o) * 14], [-W * 0.62, -20 - (1 - o) * 8], [-W * 0.88, -9]], UM, { sph: [-8, -10, 40 * o, 25] }, 3);
  for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) C.crease([[k * 6, -28 - (1 - o) * 14], [k * W * 0.86, -15], [k * W * 1.02, y0 - 4]], 1, -0.22, [cap]);
  for (const [x, y, r] of [[-0.62, -6, 3.6], [-0.24, -9, 4.4], [0.18, -8, 3.8], [0.56, -7, 4], [-0.42, -17, 3.4], [0.02, -20, 3.6], [0.4, -17, 3.2], [0.84, -3, 2.4], [-0.88, -3, 2.4]]) C.ball(x * W, y, r * Math.min(1, o), r * 0.84, DOTS, { ol: 'none', clip: cap, cast: false, bulge: 0.5 });
  { const y = -29 - (1 - o) * 15; for (const a of [-0.9, 0, 0.9]) leafAt(C, 0, y + 2, a + S.sway * 0.1, 8, 2.8, LF); C.ball(0, y - 1.4, 2.8, 2.6, GOLD); }
}
const rain = (g, S) => { if (S.idle) for (const [x, p] of [[-34, 0], [-18, 0.42], [20, 0.2], [35, 0.7]]) { const q = (S.t + p) % 1; g.ell(x, -42 + q * 36, 0.9, 2.2, '#c8f4ff', 0.9 * (1 - q)); g.ell(x, -43 + q * 36, 0.5, 1, '#ffffff', 0.9 * (1 - q)); } if (S.hit) for (let i = 0; i < 12; i++) { const a = -Math.PI + i / 11 * Math.PI, r = 40 + (i % 3) * 5; g.ell(Math.cos(a) * r, -52 + Math.sin(a) * r * 0.62, 1.4, 2.2, '#c8f4ff', 0.95); } };

// ═════ マネシドリュウ ═════
const TB = so(['#7a2c5c', '#a43e78', '#d05c98', '#f088b4', '#ffbcd2', '#fff0f4'], '#451836'), WG = so(['#1e5a9a', '#2e80c4', '#4eaae4', '#86d2f8', '#c4f0ff', '#ffffff'], '#143a66'), BK = so(['#b06014', '#d88a1c', '#f8b830', '#ffdc68', '#fff4b0', '#ffffff'], '#5e300c'), BKT = so(['#a03424', '#cc4c30', '#f07044', '#ff9e70', '#ffd0a8', '#fff4e4'], '#561814'), CY = so(['#1e7a80', '#30a0a0', '#54c8bc', '#90e8d4', '#ccfaec', '#ffffff'], '#124a50'), TIP = so(['#3a2440', '#503458', '#6c4a74', '#8c6a94', '#b498b8', '#e4d4e4'], '#201028');
function toucan(cv, S) {
  const fl = S.flap, dn = S.down, K = stand(cv, S, { go: 9 }).sub(3, -10 - S.breath * 2 - S.wind * 3 + S.hit * 5 + dn * 6, S.hit * 0.16 - S.wind * 0.12 + dn * 0.08), up = dn ? -1.1 : fl * 0.8 + 0.1;
  // まくの 羽（空色）。うしろの 羽は 頭の 向こう、手前の 羽は せなかの 上へ
  const wing = (d, b) => { const A = K.sub(d < 0 ? -1 : 6, -32, 0), q = up * 0.5, e = [d * 9, -11 - q * 8], w = [d * 17, -25 - q * 12], t = [d * (35 - q * 3), -33 - q * 22], m1 = [d * (36 - q * 2), -18 - q * 14], m2 = [d * (29 - q), -6 - q * 9]; A.poly([[0, -3], e, w, t, [d * 29, -21 - q * 15], m1, [d * 23, -11 - q * 9], m2, [d * 14, 0 - q * 3], [d * 3, 7]], WG, { bias: b }, 4); const id = cv.cur; A.poly([[0, 0], [e[0], e[1] + 6], [w[0], w[1] + 10], [d * 22, -12 - q * 9], [d * 13, -1 - q * 3], [d * 3, 6]], CY, { ol: 'none', clip: id, cast: false, bias: b }); for (const p of [m1, m2]) A.crease([w, [(w[0] + p[0]) / 2 + d, (w[1] + p[1]) / 2 + 1], p], 0.9, -0.24, [id]); A.tube([[0, 0], e, w, t], [3.6, 2.9, 2.1, 0.9], TB, { bias: b }); A.lock([w[0], w[1]], [w[0] - d * 1.4, w[1] - 3], [w[0] - d * 0.4, w[1] - 6], 1.1, IV); };
  wing(-1, -0.12);
  // 竜の しっぽ（先は 葉の 形の ひれ）と 足
  { const P = [[9, -15], [18, -8], [29, -7 + S.sway * 2], [37, -13 + S.sway * 3]]; const Q = K.sub(37, -13 + S.sway * 3, 0.75); Q.poly([[0, 2], [-5, -3], [-4.4, -9], [0, -15], [4.4, -9], [5, -3]], CY); Q.crease([[0, 0], [0, -12]], 0.7, 0.26, [cv.cur]); K.tube(P, [6, 4.4, 2.8, 1.5], TB, { root: true }); for (const [x, y] of [[17, -12.4], [24, -10.6]]) K.poly([[x - 2, y + 1], [x + 1.4, y - 3.6], [x + 2.6, y + 1.4]], BKT, { cast: false }, 0); }
  for (const x of [-2, 5]) { K.tube([[x, -11], [x + 1, -6], [x + S.sway, -2.4]], [2.6, 1.8, 1.4], GOLD, { root: true }); for (const k of [-2.4, 0, 2.4]) K.lock([x + S.sway, -3], [x + k + S.sway, -1], [x + k * 1.5 + S.sway, 1], 1, GOLD); }
  const id = K.poly([[-12, -30], [-7, -38], [4, -37], [13, -28], [14, -17], [6, -9], [-5, -10], [-12, -19]], TB, { sph: [0, -25, 15, 15] }, 5); K.poly([[-17, -30], [-7, -30], [-1, -20], [2, -8], [-14, -6]], IV, { ol: 'none', clip: id, cast: false }); for (const y of [-25, -20, -15]) K.crease([[-10, y], [-6, y + 2], [-2, y + 1]], 0.6, -0.16, [id]);
  wing(1, 0.02);
  // 頭と 大きな くちばし（3色）
  const H = K.sub(-7, -45 + S.wind * 1, S.hit * 0.1 - S.wind * 0.12 + S.sway * 0.03 + dn * 0.16), op = 1 + S.open * 9 + (S.idle ? Math.max(0, Math.sin(S.t * TAU * 2)) * 2.4 : 0);
  { const k = S.ear * 1.6; H.poly([[1, -10], [2, -20 - k], [7, -16 - k], [11, -21 - k], [13, -13], [19, -13 - k * 0.6], [15, -5], [18, -1], [9, 3]], CY); const c = cv.cur; for (const p of [[2.4, -18 - k], [11, -19 - k], [17, -12]]) H.crease([[7, -5], [(7 + p[0]) / 2 + 0.6, (p[1] - 5) / 2], p], 0.8, -0.26, [c]); } // とさかの まく
  H.poly([[-5, 4], [-14, 5], [-24, 6 + op * 0.5], [-14, 8 + op], [-5, 8 + op * 0.6]], MAW); H.ball(-14, 7 + op * 0.7, 5, 1.6, TON, { ol: 'none', cast: false }); H.poly([[-2, 5], [-12, 6 + op * 0.8], [-25, 5.6 + op], [-31, 6.4 + op], [-24, 11.4 + op], [-10, 12.6 + op * 0.7], [0, 9]], BKT);
  const hd = H.poly([[-9, 6], [-10, -4], [-5, -11], [3, -12.6], [10, -7], [11, 2], [6, 9], [-2, 10]], TB, { sph: [0, -2, 12, 12] }, 5); H.poly([[-14, -5], [-5, -6], [2, -1], [2, 6], [-6, 12], [-14, 10]], IV, { ol: 'none', clip: hd, cast: false });
  const bk = H.poly([[-6, 6], [-6, -5], [-14, -9.4], [-25, -8], [-34, -1], [-37, 8], [-33, 7], [-25, 4.8], [-14, 5]], BK, { sph: [-20, -4, 18, 11] }, 5); H.poly([[-24, -12], [-20, 8], [-40, 12], [-42, -8]], BKT, { ol: 'none', clip: bk, cast: false }); H.poly([[-32, -12], [-30.6, 10], [-42, 14], [-42, -8]], TIP, { ol: 'none', clip: bk, cast: false }); H.lock([5, -10], [8, -14], [13, -16], 2, IV); for (const [x, y] of [[-12, -3], [-17, -1], [-12, 1.6]]) H.ball(x, y, 1.5, 1.3, CY, { ol: 'none', clip: bk, cast: false }); H.dot(-8.4, -4, 0.7, 0.6, LINE);
  E(H, S, -1, -2.8, 8.4, 9, 1, { iris: ['#1a5a4a', '#38b48a', '#d0ffd8'], tilt: 0.04, lid: 0.08 }); H.glow(1, 4.4, 2.6, 1.6, '#ff7a8a', 0.5);
}
const notes = (g, S) => { for (const [x, y, p] of [[-46, -58, 0], [-40, -72, 0.5], [30, -70, 0.25]]) { if (!S.idle && !S.hit) break; const q = S.hit ? 0.3 : (S.t + p) % 1, Y = y - q * 6, k = S.hit ? 1 : 1 - q; g.ell(x, Y, 1.9, 1.5, '#ffd048', k); g.line([[x + 1.5, Y], [x + 1.5, Y - 7], [x + 4.6, Y - 5.4]], '#ffd048', 0.7, 3); } };

// ═════ コノハガクレ ═════
const LB = so(['#2e6a2c', '#468c36', '#6cb246', '#9cd66a', '#d0f4a0', '#f8ffe0'], '#1c401e'), LBD = so(['#28562c', '#3a7238', '#569448', '#7eb666', '#aed696', '#e4f4d0'], '#183620'), AUT = so(['#a8541c', '#d07a28', '#f0a63c', '#ffd070', '#fff0b0', '#ffffff'], '#5c2c10');
function leafbug(cv, S) {
  const K = stand(cv, S, { go: 1 }), dn = S.down, st = S.idle ? S.sway : 0, by = -S.breath * 0.7 + S.wind * 3 + dn * 6, B = K.sub(0, by, S.wind * -0.05 + S.hit * 0.05 + st * 0.015), leg = (x0, x1, m, b, up = 0) => { const kx = mix(x0, x1, 0.62) + (x1 - x0) * 0.12, ky = -23 + by * 0.5 + dn * 9; K.tube([[x0, -17 + by], [kx, ky]], [2, 1.7], m, { root: true, bias: b }); K.tube([[kx, ky], [x1, -1.4 - up]], [1.7, 1.2], m, { root: true, ol: 'soft', bias: b }); leafAt(K, mix(x0, kx, 0.9), ky + 1.4, (x1 > x0 ? 1 : -1) * 2.2, 8.4, 3, m); leafAt(K, mix(kx, x1, 0.3), mix(ky, 0, 0.3), (x1 > x0 ? 1 : -1) * 1.25, 7, 2.6, m); K.ball(x1 - 1, -1 - up, 2.6, 1.3, m, { cast: false }); };
  for (const [a, b] of [[-14, -24], [2, 6], [18, 36]]) leg(a, b, LBD, -0.1);
  // からだ ＝ 大きな 葉（虫くい・紅葉の ふち）
  const id = B.poly([[-20, -23], [-15, -31], [-2, -39], [16, -40], [32, -33], [44, -22 + S.sway], [51, -20 + S.sway * 1.6], [44, -16 + S.sway], [30, -10], [12, -8], [-6, -10], [-18, -16]], LB, { sph: [6, -26, 34, 19] }, 5);
  B.poly([[34, -36], [31, -27], [37, -23], [34, -16], [38, -8], [60, -10], [60, -34]], AUT, { ol: 'none', clip: id, cast: false }); for (const [x, y, r] of [[25, -34.6, 2.6], [29, -13, 2.2]]) B.ball(x, y, r, r * 0.8, AUT, { ol: 'none', clip: id, cast: false });
  B.tube([[-19, -21], [6, -24], [30, -22], [50, -20 + S.sway * 1.6]], [1.8, 1.5, 1.1, 0.6], LFY, { ol: 'soft', clip: id, cast: false }); for (const [x, u, v] of [[-8, -36, -11], [5, -39, -9], [18, -38, -9.6], [30, -32, -12]]) { B.crease([[x, -23], [x + 5, (u - 23) / 2 - 1], [x + 10, u + 2]], 0.9, 0.24, [id]); B.crease([[x, -23], [x + 5, (v - 23) / 2], [x + 9, v - 1]], 0.9, -0.2, [id]); }
  for (const [x, y] of [[13, -31], [23, -17]]) { B.dot(x, y, 2, 1.6, '#23441f'); B.dot(x + 0.4, y + 0.4, 1.4, 1, '#3a6a30'); }
  leafAt(B, 4, -37, 0.5 + S.flap * 0.12, 15, 5.4, LBD); leafAt(B, 9, -38, 1.05 + S.flap * 0.14, 14, 5, LB); // せなかの 小さな 葉（はね）
  for (const [a, b] of [[-10, -32], [6, 0], [22, 26]]) leg(a, b, LB, 0, a === -10 ? S.hit * 9 + S.wind * 5 : 0);
  // 頭: 枝の しょっかく・手に 小枝（枝の ふり）
  const H = B.sub(-26 - S.hit * 1.4, -25 - S.wind * 2 + dn * 4, S.hit * 0.12 + S.sway * 0.03);
  for (const [a, L] of [[-0.5, 17], [0.05, 18]]) { const T = H.sub(0, -7, a + S.ear * 0.12 - 0.1); T.tube([[0, 0], [0.6, -L * 0.5], [-1.6, -L]], [1.2, 1, 0.8], WOOD, { root: true }); leafAt(T, 0.4, -L * 0.5, 1.1, 5.4, 2, LF); leafAt(T, -1.6, -L, -0.3, 7, 2.6, LF); }
  const hd = H.poly([[-10, 2], [-9, -5], [-3, -9.6], [5, -8.6], [10, -2], [8, 6], [1, 9], [-6, 7.6]], LB, { sph: [-2, -2, 11, 10] }, 5); H.crease([[-1, -9], [0, -4]], 0.7, 0.24, [hd]);
  E(H, S, -3.6, -0.8, 8, 9, 1, { iris: ['#5a3a10', '#d89a2c', '#fff0a0'], look: [-0.2, 0], lid: 0.1 }); H.glow(0.4, 5, 2.4, 1.5, '#ff8a5a', 0.55); if (S.open > 0.2) H.ball(-6, 5.4, 2.2, 1.4 + S.open, MAW, { cast: false }); else H.ink([[-8, 4], [-6, 5.4], [-3.6, 5]], 3, LINE);
  { const u = S.wind ? [-11, -20] : S.hit ? [-15, 5] : [-14, 2 + S.flap * 1.4]; H.tube([[2, 9], [-7, 9 - S.wind * 8], u], [2, 1.7, 1.4], LB, { root: true }); const T = H.sub(u[0], u[1], S.wind ? 0.3 : S.hit ? -1.5 : -0.5); T.tube([[0, 4], [0, -13]], [1.1, 0.8], WOOD); leafAt(T, 0, -12, -0.5, 8, 3, LF); leafAt(T, 0, -9, 0.7, 7.4, 2.8, AUT); }
}
const fall = (g, S) => { if (S.idle) for (const [x, p, c] of [[-40, 0.1, '#f0a63c'], [38, 0.55, '#9cd66a'], [14, 0.8, '#ffd070']]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 7) * 3, -56 + q * 48, 2, 1.1, c, 0.9 * Math.min(1, (1 - q) * 3)); } };

// ═════ タキスベリ ═════
const OT = so(['#2a4e8a', '#3a74b4', '#5aa2d8', '#8accf0', '#c6f0fe', '#ffffff'], '#1c2f5c'), OTD = so(['#24406e', '#305e94', '#4684b4', '#70aacc', '#a8d4e6', '#e4f6fc'], '#182848'), FIN = so(['#a8486c', '#d0688a', '#f494a8', '#ffc0c4', '#ffe4e0', '#ffffff'], '#5c2440'), WAT = so(['#2a86b8', '#46aad4', '#74d0ea', '#a8ecf6', '#dcfcff', '#ffffff'], '#246a98'), NOSE = so(['#2a2040', '#3c3058', '#544474', '#786898', '#a898c0', '#e0d8f0'], '#1a1228');
function slider(cv, S) {
  const dn = S.down, K0 = stand(cv, S, { go: 7, rot: 0.6 }), y0 = -S.breath * 0.6 + dn * 2, K = K0.sub(0, y0, 0), w = S.sway * 1.6, hy = S.wind * -3 + S.hit * 11 + dn * 14;
  K0.poly([[-44, -1], [-30, -7], [-8, -5], [14, -8], [38, -6], [54, -1], [30, 1.4], [-20, 1.6]], WAT, { ol: 'soft', cast: false }, 5); // すべる 水（うしろ）
  // しっぽ（ひれ）
  const T = [[22, -12], [36, -17], [46, -28 + w], [44, -40 + w * 1.6]]; K.poly([[43, -38 + w * 1.6], [53, -46 + w * 2], [56, -57 + w * 2], [47, -52 + w * 2], [41, -60 + w * 2], [36, -51 + w * 2], [40, -40 + w * 1.6]], FIN, { sph: [46, -48, 11, 12] }, 4); const tf = cv.cur; for (const x of [40, 46, 52]) K.crease([[44, -40 + w * 1.6], [(x + 44) / 2, -48 + w * 2], [x, -55 + w * 2]], 0.7, -0.2, [tf]); K.tube(T, [9.6, 7.4, 5, 3.6], OT, { root: true });
  for (const x of [22, -14]) { K.tube([[x, -9], [x + 7, -4], [x + 13, -3]], [4.4, 3.4, 2.4], OTD, { root: true }); K.poly([[x + 10, -6], [x + 20, -6.4], [x + 23, -2], [x + 18, 0.4], [x + 10, -0.6]], FIN, { cast: false }); }
  // からだ
  const id = K.poly([[-24, -16], [-14, -22], [2, -19], [16, -21], [28, -18], [32, -10], [24, -3.4], [4, -2.6], [-14, -3], [-24, -8]], OT, { sph: [2, -15, 32, 11] }, 5); K.poly([[-28, -10], [-10, -8], [10, -7], [30, -7], [30, 2], [-28, 2]], IV, { ol: 'none', clip: id, cast: false }); K.poly([[-10, -22.6], [2, -19.4], [16, -21.4], [8, -17], [-4, -17]], WAT, { ol: 'none', clip: id, cast: false }); spots(K, id, [[10, -16, 2.2], [18, -17, 2.6], [25, -14, 2], [0, -14.6, 1.8]], OTD);
  for (const [x, h] of [[2, 6], [11, 8], [20, 6.6]]) K.poly([[x - 4, -19], [x + 2, -20 - h], [x + 5, -19.6 - h * 0.5], [x + 5, -19]], FIN, { cast: false }, 3);
  // くび → 頭
  const hx = -30 - S.hit * 3 + S.wind * 5, H = K.sub(hx, -40 + hy, S.hit * 0.16 - S.wind * 0.14 + w * 0.02); K.tube([[-10, -13], [-21, -17], [-27 + S.wind * 3, -26 + hy * 0.4], [hx + 3, -35 + hy]], [9.4, 9, 7.8, 7], OT, { root: true }); K.tube([[-21, -9], [-28, -16], [-32 + S.wind * 3, -25 + hy * 0.4], [hx - 1.6, -32 + hy]], [3.4, 3.8, 3.4, 3], IV, { ol: 'none', cast: false });
  for (const [x, y, a, L] of [[8, -3, 1.5, 12], [7, 0.6, 2, 9]]) { const Q = H.sub(x, y, a + S.ear * 0.14); Q.poly([[-3, 0], [-3.4, -L * 0.6], [0, -L], [3.4, -L * 0.6], [3, 0]], FIN); } // ひれの 耳
  const op = Math.max(0.12, S.open) * 5; H.poly([[-13, 3.4], [-4, 4], [4, 4], [2, 7 + op], [-8, 7.4 + op]], MAW); H.ball(-5, 6.6 + op * 0.8, 3.4, 1.6, TON, { ol: 'none', cast: false }); H.poly([[-13, 5 + op * 0.8], [-6, 7.6 + op], [3, 7.4 + op * 0.7], [8, 3], [0, 5.4 + op * 0.6]], IV);
  const hd = H.poly([[-17, 3.4], [-17.6, -1.6], [-12, -5], [-6, -10], [3, -11.4], [10, -7], [12, 0], [7, 6], [-2, 6.4], [-11, 5.4]], OT, { sph: [-2, -3, 14, 10] }, 5); H.poly([[-20, 1], [-12, 0.4], [-4, 2.4], [6, 4], [2, 10], [-18, 9]], IV, { ol: 'none', clip: hd, cast: false }); spots(H, hd, [[4, -7.6, 1.8], [8, -3.6, 1.5]], OTD); H.poly([[-18.6, -1.8], [-15.6, -3.8], [-13.4, -1.6], [-15.6, 0.6]], NOSE, { cast: false });
  for (const [a, b, c] of [[2, 4.4, 1], [2.8, 7.4, 3.4]]) H.ink([[-11, a], [-17, b - 1], [-22, b + c * 0.4 + w * 0.6]], 3, '#5a7aa8'); E(H, S, -3.6, -2.8, 8.2, 8.8, 1, { iris: ['#1a4a5a', '#30a8b0', '#c8fff4'], lid: 0.08 }); H.glow(0, 3.4, 2.8, 1.6, '#ff7a94', 0.55);
  // 前の ひれ足・水しぶき
  { const u = S.hit ? [-37, -10] : S.wind ? [-20, -24] : [-31, -6 + S.flap]; K.tube([[-14, -12], [-22, -6 - S.wind * 8], u], [5, 4, 2.8], OT, { root: true }); K.poly([[u[0] + 2, u[1] - 3], [u[0] - 6, u[1] - 3.6], [u[0] - 11, u[1] + 1], [u[0] - 6, u[1] + 3.4], [u[0] + 2, u[1] + 2.4]], FIN); }
  K0.poly([[-50, 1.4], [-46, -4], [-38, -7 - S.hit * 6], [-36, -2.4], [-26, -5 - S.hit * 4], [-20, -1.4], [-4, -4], [8, -1], [26, -4], [34, -0.4], [50, 1], [20, 3], [-30, 3]], WAT, { ol: 'soft', cast: false, bias: 0.06 }, 4);
}
const splash = (g, S) => { const n = S.hit ? 12 : 6; for (let i = 0; i < n; i++) { const q = ((S.idle ? S.t : 0.4) + i / n) % 1, x = -46 + i * (S.hit ? 5 : 16) + q * 8; g.ell(x, -6 - Math.sin(q * Math.PI) * (S.hit ? 22 : 9), 1.3, 1.6, '#e4fcff', 0.95 * (1 - q * 0.6)); } };

export const C15C = {
  c15c_frog: { size: [44, 38], u: 2, pad: [6, 3], kind: 'swing', paint: frog, over: frogFx },
  c15c_vine: { size: [42, 46], u: 2, pad: [6, 2], kind: 'swing', paint: vine },
  c15c_flower: { size: [44, 42], u: 2, pad: [5, 4], kind: 'bite', paint: parasol, over: rain },
  c15c_toucan: { size: [48, 42], u: 2, pad: [6, 5], kind: 'bite', paint: toucan, over: notes },
  c15c_leaf: { size: [54, 30], u: 2, pad: [5, 3], kind: 'swing', paint: leafbug, over: fall },
  c15c_otter: { size: [58, 32], u: 2, pad: [6, 3], kind: 'dash', paint: slider, over: splash },
};
