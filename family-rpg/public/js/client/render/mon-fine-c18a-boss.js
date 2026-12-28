// 第6部 第1章 第1幕の 中ボスと ボス ※ ネタバレ注意
//   c18a_ikari 錨鳴らし（素 … いかりを 肩に／~drop … 突き立てて 後ろに 構える／~lift … くさりを 引いて 胸が 開く／~down … ひざを つく）
//   c18a_funanomi 船呑み（素 … 口は 半分／~inhale … 最大に 開け、えらの 帆が 後ろへ／~hold … のどが ふくらむ／~spit … のけぞる／~down … 風が ぬける）
import { stand } from './c15d-kit.js';
import { M6, curve, mix } from './mon-fine-kit.js';
import { C18M, L, gp, thin, rope, chain, barnacle, grain, nail, rnd } from './mon-fine-c18a.js';

const TAU = Math.PI * 2, { sin, cos } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
const { ROPE, WOOD, WOODG, SAIL, IRON, RUST, SHELL, WEED, VOID } = C18M;
const WET = so(['#0b131a', '#111e29', '#1a2c38', '#27404c', '#426470', '#8ab4b8'], '#05090d'), BRZ = so(['#1a2a2a', '#283f3c', '#3d5850', '#587566', '#839c86', '#ccdcc0'], '#0c1616'), BRZR = so(['#321d14', '#4c2e1c', '#6c4528', '#8c6238', '#b48a58', '#e8cc98'], '#1c100c'), KELP = so(['#121c16', '#1b2b1e', '#283e28', '#3c5636', '#5c784a', '#94ae74'], '#0a100c');

// ═════ 錨鳴らし ═════ いかりを 引きずる、背の 曲がった 水夫の 大きな 影。頭の かわりに、さびた 船の 鐘
//   P … 形ごとの 骨: b 腰、t 胸（鐘の つけね）、a 体の かたむき、h 鐘の かたむき、n 手前の 手、f おくの 手、k いかり [x, y, かたむき]、c 胸の 開き、l 足 [手前, おく]
const IK = {
  '': { b: [16, -52], t: [-14, -94], h: -0.34, n: [-54, -78], e: [-34, -50], f: [-44, -66], k: [8, -118, -1.86], c: 0, l: [[-18, 0], [40, 0]] },
  drop: { b: [34, -44], t: [8, -84], h: -0.12, n: [-38, -84], e: [-10, -48], f: [-30, -66], k: [-46, -44, 0.1], c: 0, l: [[0, 0], [58, 0]] },
  lift: { b: [14, -56], t: [20, -108], h: 0.24, n: [-46, -136], e: [-36, -110], f: [-22, -146], k: [-64, -48, 0.42], c: 1, l: [[-16, 0], [42, 0]] },
  wind: { b: [18, -54], t: [6, -98], h: 0.06, n: [-18, -138], e: [-40, -108], f: [10, -142], k: [48, -132, -1.3], c: 0.4, l: [[-20, 0], [44, 0]] },
  hit: { b: [2, -48], t: [-34, -80], h: -0.5, n: [-70, -50], e: [-50, -40], f: [-58, -40], k: [-102, -40, 2.0], c: 0, l: [[-34, 0], [38, 0]] },
  down: { b: [28, -26], t: [-2, -62], h: -0.6, n: [-38, -18], e: [-34, -40], f: [24, -20], k: [-74, -45, -1.62], c: 0, l: [[2, 0], [54, -2]], kn: 1 },
};
const ikari = (pose = '') => (cv, S) => {
  const Q = IK[S.down ? 'down' : S.hit ? 'hit' : S.wind ? 'wind' : pose], K = stand(cv, S, { go: 0, rot: 0.3, fall: 0 }), w = S.sway, br = S.breath * (Q.kn ? 0.6 : 1), T = S.idle ? S.t * TAU : 1, rg = pose === 'lift' ? sin(T * 2) * 0.05 : 0;
  const [bx, by] = Q.b, tx = Q.t[0] + w * 0.6, ty = Q.t[1] - br * 1.8, ax = Q.k[0] + w * 0.4, ay = Q.k[1], X = [-(ty - by), tx - bx].map((v) => v / Math.hypot(tx - bx, ty - by)); // X … 体の よこむき
  const U = (u, v) => [mix(bx, tx, u) + X[0] * v, mix(by, ty, u) + X[1] * v];
  // うしろの くさり（腰から 何十本も。床を はう）
  for (let i = 0; i < 6; i++) { const x = bx + 8 + i * 5, e = bx + 26 + i * 8.6; chain(K, [[x - 6, by - 2 + i * 2], [x + 6 + i * 2, by + 18 + w], [e - 6, -9], [e + 6, -5 + i % 2]], 3.1, i % 2 ? RUST : IRON, { bias: -0.16 }); }
  // いかり: 十字の うで・つめ・輪
  const anchor = () => { const A = K.sub(ax, ay, Q.k[2]);
    A.tube([[0, -40], [0, 0], [0, 26]], [4.4, 5.2, 6.4], IRON, { cast: true }); A.tube([[-20, -32], [0, -33.4], [20, -32]], [3.4, 4.4, 3.4], WOOD, { cast: true }); for (const x of [-13, 13]) A.tube([[x, -36], [x, -28.6]], 1.4, RUST, { cast: false }); A.ball(-21, -32, 4.2, 4.2, WOOD, { cast: false }); A.ball(21, -32, 4.2, 4.2, WOOD, { cast: false });
    const R = Array.from({ length: 17 }, (_, i) => [cos(i / 16 * TAU) * 6.6, -47 + sin(i / 16 * TAU) * 6.6]); A.tube(R, 2, RUST, { cast: false });
    const arm = A.poly([[-5, 18], [-15, 16], [-24, 8], [-28, -3], [-33, 0], [-30, 13], [-20, 25], [-7, 32], [0, 37, 1], [7, 32], [20, 25], [30, 13], [33, 0], [28, -3], [24, 8], [15, 16], [5, 18]], IRON, { cast: true, n: [-0.1, -0.3] }, 3);
    for (const d of [-1, 1]) A.poly([[d * 20, 1], [d * 25, -7], [d * 33, -18, 1], [d * 38, -2], [d * 39, 10], [d * 32, 7], [d * 27, 3]], IRON, { cast: true, bias: d > 0 ? -0.08 : 0.08 }, 0);
    for (const [x, y, r] of [[-18, 20, 4.4], [14, 24, 5], [2, 28, 4], [0, -12, 3.4], [-28, 4, 3], [30, 2, 3.6]]) A.poly([[x - r, y - r * 0.3], [x, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.5, y + r * 0.7], [x - r * 0.7, y + r * 0.5]], RUST, L(A, x || y > 0 ? (y > 6 ? arm : cv.cur) : cv.cur, { bias: -0.04 }), 3);
    A.crease([[-2, -28], [-2.4, 0], [-2.6, 20]], 1, 0.4); A.crease([[-26, 6], [-16, 20], [0, 29]], 1.2, 0.3, gp(cv, arm)); barnacle(A, [[10, 21, 2.8], [15, 18.6, 2], [-9, 26, 2.4], [3, 6, 1.8]]); for (const [x, y, l] of [[-22, 18, 12], [6, 32, 9], [24, 16, 11]]) weed(A, x, y, l); return A; };
  const weed = (G, x, y, l, q = 0) => { const o = G.F([0, 0]), e = G.F([1, 0]), a = -Math.atan2(e[1] - o[1], e[0] - o[0]), c = cos(a), n = sin(a), D = (p, r, z) => [x + (p * c - r * n), y + (p * n + r * c), z], W2 = (r) => sin(r * 0.26 + x) * 1.6 + w * r * 0.05; G.poly([D(-1.8, -1), D(-2.2 + W2(l * 0.4), l * 0.4), D(-1.6 + W2(l * 0.8), l * 0.8), D(W2(l * 1.25), l * 1.25, 1), D(1.4 + W2(l * 0.8), l * 0.8), D(1.8 + W2(l * 0.4), l * 0.4), D(1.8, -1)], KELP, { cast: false, bias: q }, 3); };
  const onBack = !pose && !S.hit && !S.down && !S.wind || S.wind; if (onBack) anchor();
  // おくの 足・手前の 足: 影の 太い ズボン、すその ぼろ、水の しずく
  const leg = (h, f, far) => { const kx = Q.kn ? mix(h[0], f[0], 0.5) - 20 : mix(h[0], f[0], 0.45) - 9, ky = Q.kn ? -14 : -26, id = K.tube([h, [kx, ky], [f[0] + 2, f[1] - 9]], [15, 12.6, 9.4], WET, { cast: !far, bias: far ? -0.3 : -0.04 }); K.crease([[h[0] - 4, h[1] + 8], [kx + 5, ky], [f[0] + 4, -10]], 2, -0.3, gp(cv, id)); K.crease([[h[0] - 9, h[1] + 8], [kx - 6, ky], [f[0] - 3, -10]], 1.4, 0.3, gp(cv, id));
    K.poly([[f[0] - 9, f[1] - 14], [f[0] + 11, f[1] - 14], [f[0] + 13, f[1] - 6, 1], [f[0] + 7, f[1] - 9], [f[0] + 3, f[1] - 3, 1], [f[0] - 3, f[1] - 9], [f[0] - 8, f[1] - 3, 1]], WET, { cast: false, bias: far ? -0.24 : 0.08 }, 2); K.poly([[f[0] - 18, f[1] - 1], [f[0] - 17, f[1] - 7], [f[0] - 8, f[1] - 11], [f[0] + 8, f[1] - 10], [f[0] + 10, f[1] - 1]], VOID, { cast: false, bias: far ? 0 : 0.3 }, 3); };
  leg([bx + 10, by], Q.l[1], 1); leg([bx - 6, by + 2], Q.l[0], 0);
  // おくの うで
  const arm = (sh, h, far, el) => { const dx = h[0] - sh[0], dy = h[1] - sh[1], d = Math.hypot(dx, dy) || 1, bend = Math.max(4, 24 - d * 0.24), sg = far ? 1 : (pose === 'lift' || S.wind) ? 1 : 1, e = el || [mix(sh[0], h[0], 0.5) + dy / d * -bend * sg * (h[1] < sh[1] ? -1 : 1) * 0.7, mix(sh[1], h[1], 0.5) + Math.abs(dx / d) * bend * 0.8 + 3]; const id = K.tube([sh, e, h], [14.5, 12, 8.6], WET, { cast: !far, bias: far ? -0.26 : 0.02 }); K.crease([[sh[0] + 2, sh[1] + 6], [e[0] + 3, e[1] + 4], h], 1.8, -0.3, gp(cv, id)); K.crease([[sh[0] - 4, sh[1] - 4], [e[0] - 4, e[1] - 3], [h[0] - 2, h[1] - 3]], 1.2, 0.3, gp(cv, id));
    const a = Math.atan2(h[1] - e[1], h[0] - e[0]), H = K.sub(h[0], h[1], a); H.tube([[-9, -9], [-7.6, 0], [-9, 9]], 2.6, IRON, { cast: false, bias: far ? -0.2 : 0 }); H.ball(3, 0, 9, 8, WET, { cast: !far, bias: far ? -0.1 : 0.1 }); for (const q of [-5.2, -1.7, 1.8, 5]) H.tube([[5, q], [12, q * 1.04], [12.6, q * 0.8 + 3.4]], [2.5, 2.3, 1.7], WET, { cast: false, bias: far ? 0 : 0.18 }); H.tube([[0, -5], [6, -9], [10, -7]], [2.6, 2.3, 1.6], WET, { cast: false, bias: 0.2 }); if (Q.kn || S.hit) for (const q of [-7, 7]) H.tube([[-12, q], [-18, q * 1.2]], 0.8, WEED, { cast: false }); };
  const fr = pose === 'drop' && !S.hit && !S.wind && !S.down, li = pose === 'lift' && !S.hit && !S.wind && !S.down;
  if (fr) { anchor(); chain(K, [[-46, -84], [-60, -58], [-72, -10], [-40, -5], [6, -6], [bx + 6, by + 6]], 3.6, IRON); }
  arm(U(0.86, 16), Q.f, 1);
  for (const [x0, x1, l, q] of [[4, 25, 34, -0.24], [-14, 16, 26, -0.1]]) { const P = [[bx + x0, by - 6], [bx + x1 - 6, by - 6], [bx + x1 + 3, by + 6]], n = 5; for (let i = 0; i <= n; i++) { const x = mix(bx + x1 + 7, bx + x0 - 5, i / n); P.push([x + w * 1.2, Math.min(-3, by + l * (i % 2 ? 0.62 : 1)), i % 2 ? 0 : 1]); if (i < n) P.push([x - 3 + w, Math.min(-6, by + l * 0.55)]); } thin(cv, K.poly(P, WET, { cast: true, bias: q }, 2), (X, Y) => Math.max(0.35, Math.min(1, (by + l + 4 - Y) / 16))); }
  // 胴: 背の 曲がった 大きな 影。ぬれた 水夫服
  const bd = K.poly([U(-0.14, -17), U(0.2, -21), U(0.6, -26 - Q.c * 5 - br), U(0.92, -22 - Q.c * 6), U(1.08, -8), U(1.16, 12), U(1.06, 27), U(0.76, 33 + br), U(0.36, 28), U(0.02, 24), U(-0.16, 14)], WET, { sph: [mix(bx, tx, 0.62) - 6, mix(by, ty, 0.62) - 8, 40, 44], cast: true }, 4);
  for (const [l, q, r] of [[[U(1, 10), U(0.6, 16), U(0.1, 10)], -0.3, 2.4], [[U(0.94, 22), U(0.6, 26), U(0.2, 19)], -0.26, 2], [[U(0.9, -14), U(0.5, -12), U(0.1, -10)], -0.3, 2], [[U(1.04, 16), U(0.7, 22), U(0.3, 18)], 0.26, 1.4], [[U(0.86, -19), U(0.5, -18), U(0.16, -15)], 0.3, 1.6]]) K.crease(l, r, q, gp(cv, bd));
  if (Q.c > 0.5) { // 開いた 胸: 影の おくに、鐘の 舌の ように 光る 芯（ねらう 所）
    const id = K.poly([U(0.92, -20), U(0.8, -6), U(0.62, 1), U(0.42, -3), U(0.26, -15), U(0.4, -25), U(0.7, -31)], VOID, { cast: false }, 3); void id; for (const u of [0.8, 0.66, 0.52, 0.38]) K.tube([U(u + 0.02, -29 + Math.abs(u - 0.6) * 20), U(u - 0.02, -14), U(u + 0.03, -2 - Math.abs(u - 0.6) * 14)], [2, 2.4, 1.6], WOODG, { cast: false }); const [cx, cy] = U(0.58, -15); K.ball(cx, cy, 6.4, 7.4, BRZR, { cast: false, bias: 0.5 }); K.dot(cx - 1.6, cy - 2, 2.2, 2.6, '#fff4cc');
  } else { K.poly([U(1.02, -10), U(0.7, -20), U(0.62, -26), U(0.78, -29), U(1.0, -20)], WET, L(K, bd, { bias: 0.24 }), 2); for (const u of [0.56, 0.38, 0.2]) K.ball(...U(u, -13), 2.2, 2.2, RUST, { cast: false }); }
  if (Q.c < 0.5) rope(K, [U(1.06, 25), U(0.7, 6), U(0.3, -21)], 2.6); // たすきの 綱
  for (const [u, v, l, q] of [[1.06, 26, 44, 0], [0.98, 32, 34, -0.1], [1.04, 10, 26, 0.06], [0.72, 34, 30, 0], [1.0, 18, 40, 0.1], [0.9, -18, 24, 0], [0.86, 34, 26, 0.1]]) weed(K, ...U(u, v), l, q);
  barnacle(K, [[...U(0.86, 18), 3.2], [...U(0.78, 23), 2.4], [...U(0.92, 13), 2.2]]);
  // 腰の 輪と、前へ たれる くさり
  K.tube([U(0.02, -20), U(-0.08, 2), U(0.04, 25)], [4.4, 5, 4.4], IRON, { cast: true }); for (let i = 0; i < 6; i++) { const [x, y] = U(-0.04, -17 + i * 7.4), e = x - 12 + i * 4 + (i % 2) * 4, g = Math.min(-5, y + 28 + (i * 7) % 16); chain(K, [[x, y + 2], [mix(x, e, 0.5) + w * 1.4, mix(y, g, 0.55) + 3], [e + w * 2, g]], 2.7, i % 2 ? IRON : RUST); }
  // 頭の かわりの、さびた 船の 鐘。深く かぶる
  K.tube([U(0.9, 2), [tx - 8, ty + 4], [tx - 12, ty - 2]], [17, 14, 12], VOID, { cast: false }); const H = K.sub(tx - 13, ty - 12, Q.h + w * 0.03 + rg + S.hurt * 0.2, 1.12), sw = sin(T + 0.6) * (S.idle ? 3 : 0) - S.hit * 7;
  H.ball(0, 17.6, 26, 8, VOID, { cast: false }); H.tube([[0, 6], [sw * 0.6, 17], [sw, 24]], [2, 2.4, 2.6], RUST, { cast: false }); H.ball(sw, 26, 5.4, 5.2, RUST, { cast: false }); // 舌
  H.tube(Array.from({ length: 17 }, (_, i) => [cos(i / 16 * TAU) * 6, -39 + sin(i / 16 * TAU) * 6]), 2.4, RUST, { cast: false });
  const bl = H.poly([[-12, -29], [0, -33.6], [12, -29], [17.6, -19], [19, -4], [22, 7], [30, 15], [26, 19.6], [12, 16.6], [0, 15.8], [-12, 16.6], [-26, 19.6], [-30, 15], [-22, 7], [-19, -4], [-17.6, -19]], BRZ, { sph: [-7, -10, 29, 35], cast: true }, 3);
  for (const [x, y, r] of [[10, -14, 7], [-9, 8, 7.6], [17, 12, 6.4], [-3, -27, 6], [4, 4, 5]]) H.poly([[x - r, y - r * 0.2], [x - r * 0.2, y - r * 0.7], [x + r, y - r * 0.3], [x + r * 0.7, y + r * 0.6], [x - r * 0.6, y + r * 0.7]], BRZR, L(H, bl, { bias: -0.06 }), 3); for (const [x, y, l] of [[8, -10, 18], [-12, 10, 7], [14, 2, 12], [-1, -22, 14]]) H.crease([[x, y], [x + 0.6, y + l]], 1.2, -0.28, gp(cv, bl)); // さび
  H.tube([[-19, -10], [0, -6.4], [19, -10]], 1.7, BRZR, { cast: false }); H.tube([[-21, 5.4], [0, 9.6], [21, 5.4]], 1.4, BRZ, { cast: false, bias: 0.3 }); H.tube([[-29, 17], [-12, 15.4], [0, 14.8], [12, 15.4], [29, 17]], [2.2, 2.6, 2.2], BRZ, { cast: false, bias: 0.24 }); H.poly([[-13, -25], [-8, -28], [-11, -8], [-14, 2], [-17.6, 4], [-15.6, -10]], BRZ, L(H, bl, { bias: 0.8 }), 4); H.ink([[5, -24], [7.6, -17], [4.4, -12], [8, -4], [6.4, 1]], 5, '#0c1414'); H.crease([[6.4, -24], [9, -17], [5.8, -12], [9.4, -4]], 0.8, 0.4, gp(cv, bl)); // ひび
  if (!S.down && !Q.kn) for (const x of [-9, -1.4]) { H.dot(x - 3, 20.6, 2.6, 1.3, '#4f9a98'); H.dot(x - 3.3, 20.5, 1.4, 0.8, '#e0fff4'); } // 鐘の ふちの 下の、深い 光
  weed(H, -25, 18, 20); weed(H, 16, 16, 30, -0.1); weed(H, 25, 17, 24); weed(H, 21, 17, 15);
  // いかり（手に もつ 形）と 手前の うで
  if (li) { anchor(); chain(K, [Q.n, [-44, -108], [ax + 21, ay - 46]], 4.2, IRON); chain(K, [Q.n, [-60, -128 + w], [-66, -112 + w * 2], [-60, -100 + w * 2]], 3.6, IRON); } if (S.hit || S.down) { anchor(); if (S.hit) chain(K, [[-70, -50], [-60, -12], [-20, -6], [bx + 6, by + 4]], 3.6, IRON); if (S.down) chain(K, [[-28, -12], [-22, -7], [2, -7], [bx, by + 14]], 3.4, IRON); }
  
  arm(U(Q.c > 0.5 ? 1.04 : Q.c ? 0.82 : 0.6, Q.c ? -16 : -13), Q.n, 0, Q.e);
  if (onBack && !S.wind) chain(K, [[Q.n[0] - 2, Q.n[1] + 8], [Q.n[0] - 6 + w, Q.n[1] + 40], [Q.n[0] + 4 + w * 2, -7], [Q.n[0] + 24, -5]], 3.8, IRON);
};
const ikariFx = (pose = '') => (g, S) => {
  const T = S.idle ? S.t : 0.3; for (const [x, y, p] of [[-16, -60, 0], [30, -44, 0.35], [2, -34, 0.7], [44, -66, 0.5]]) { const q = (T + p) % 1; g.ell(x, y + q * 34, 1, 2.2, '#9fd0d4', 0.7 * (1 - q) * Math.min(1, q * 6)); } // しずく
  if (pose === 'lift' && !S.hit && !S.wind && !S.down) { g.ell(3, -86, 24, 26, '#ffdc8c', 0.2 + S.breath * 0.08, true); g.ell(3, -86, 10, 11, '#fff4cc', 0.3, true); }
  if (S.hit) g.line(curve([[10, -150], [-66, -140], [-112, -84], [-116, -40]], 8), '#e8f4f4', 0.6, 8);
};
const BOX = [150, 90], P = [16, 8], I = (v) => ({ size: BOX, u: 2, pad: P, kind: 'swing', paint: ikari(v), over: ikariFx(v) });

// ═════ 船呑み ═════ 嵐の 口に 住みついた 大昔の 深海の 大魚。まんなかは 口。歯は、のみこんだ 船の 帆柱と ろっ骨。えらは 破れた 帆
//   床の 輪・味方の しるし・吸う 風は 戦いの 画面が かく（この 絵には 入れない）
const DEEP = so(['#10141f', '#19202e', '#263140', '#384656', '#566876', '#93a8ae'], '#080a12'), PALE = so(['#3a3e44', '#535a5c', '#747c78', '#959c90', '#b8bcaa', '#e4e4d2'], '#1e2026'), SKY = so(['#2c333c', '#434c56', '#626d77', '#87929a', '#aeb8bc', '#e2e8e8'], '#1a1e26'), LIP = so(['#262c34', '#39424a', '#505b60', '#6c7877', '#8f9a92', '#c4ccbc'], '#11151b'), OLDS = so(['#4e4a46', '#6a645c', '#888174', '#a59d8c', '#c4bca8', '#e8e2ce'], '#26222a');
//   P: c 口の まんなか、a・b 口の はんぶんの 大きさ、d 口の はしの 下がり、r かたむき、g えらの 帆 [ひらき, はり]、th のどの ふくらみ、tp 頭の あつみ
const FU = {
  '': { c: [-4, -64], a: 62, b: 23, d: 6, r: 0, g: [0, 0.5], th: 0, tp: 74 },
  inhale: { c: [-4, -84], a: 71, b: 53, d: 2, r: 0, g: [-0.42, 1], th: 0, tp: 62 },
  wind: { c: [-4, -88], a: 68, b: 44, d: 4, r: 0.04, g: [-0.3, 0.9], th: 0, tp: 64 },
  bite: { c: [-8, -56], a: 68, b: 5, d: 5, r: -0.04, g: [0.2, 0.2], th: 0, tp: 76 },
  hold: { c: [-4, -92], a: 56, b: 3.4, d: 9, r: 0, g: [-0.14, 0.9], th: 1, tp: 70 },
  spit: { c: [4, -112], a: 56, b: 41, d: -4, r: 0.2, g: [0.36, 0.3], th: 0.25, tp: 52 },
  down: { c: [-6, -44], a: 64, b: 15, d: 7, r: -0.07, g: [0.26, 0], th: 0, tp: 62 },
};
// 歯 1本（帆柱・ろっ骨・板。(0,0) から 下へ l）。物語の 大きな 絵（c18-maw.js）も おなじ 物を つかう
export function shipTooth(G, i, l, big = 1, bi = 0, s = 1) {
  const k = i % 3;
    if (k === 0) { G.tube([[0, -3], [0, l * 0.6], [0.6, l]], [5, 4, 2.6], WOOD, { cast: true, bias: bi }); G.poly([[-2.8, l - 2], [-2.4, l + 5, 1], [-0.6, l + 1], [1.4, l + 14, 1], [3.4, l - 2]], WOOD, { cast: false, bias: bi + 0.14 }, 0); G.tube([[-4.6, l * 0.3], [0, l * 0.36], [4.6, l * 0.3]], 1.7, IRON, { cast: false }); G.crease([[-1.6, 0], [-1.2, l]], 0.8, 0.3); if (big > 0.9) { for (const q of [0.56, 0.68]) G.tube([[-4.2, l * q], [4.2, l * q + 2]], 1.1, ROPE, { cast: false }); G.poly([[3, l * 0.6], [11, l * 0.64], [9, l * 0.86, 1], [6, l * 0.76], [4, l * 0.94, 1]], SAIL, { cast: false, bias: -0.2 }, 2); } }
    else if (k === 1) { G.tube([[0, -3], [s * -3.4, l * 0.5], [s * 2.4, l * 1.08]], [4.4, 3.5, 1.1], WOODG, { cast: true, bias: bi + 0.06 }); G.crease([[-1, 0], [s * -4, l * 0.5], [s * 1, l * 0.9]], 0.8, 0.3); nail(G, s * -2.6, l * 0.36, 1.3); }
    else { G.poly([[-5, -3], [5, -3], [4, l * 0.66], [2.6, l * 1.22, 1], [0.4, l * 0.8], [-2, l * 0.98, 1], [-4.2, l * 0.56]], WOOD, { cast: true, bias: bi + 0.1 }, 0); G.crease([[0.4, 0], [0.8, l * 0.7]], 0.8, -0.3); nail(G, -1.6, l * 0.2, 1.2); }
}
export const FUNA18 = { DEEP, PALE, SKY, OLDS, LIP };
const wall = (x) => Math.max(0, Math.min(1, (166 - Math.abs(x)) / 34));
const funanomi = (pose = '') => (cv, S) => {
  const Q = FU[S.down ? 'down' : S.hit ? 'bite' : S.wind ? 'wind' : pose], K = stand(cv, S, { go: 5, rot: 0.06, fall: 0 }), w = S.sway, br = S.breath * (Q === FU.down ? 0.4 : 1), T = S.idle ? S.t : 0.2, a = Q.a + br * (Q.b > 30 ? 1.6 : 0.6), b = Math.max(2, Q.b + br * (Q.b > 10 ? 2 : 0));
  // ── 体: うつぼの ように 長い 体を、船の 山に 巻く。終わりは 雲の 中
  const coil = (P, R, o = {}) => { const id = K.tube(P, R, DEEP, { bias: o.bias || 0, cast: true }); thin(cv, id, (X, Y) => (o.fade ? o.fade(X, Y) : wall(X))); const C = curve(P, 8), n = C.length - 1, at = (u) => { const i = Math.min(n - 1, Math.floor(u * n)), p = C[i], q = C[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return { x: p[0], y: p[1], nx: (q[1] - p[1]) / l, ny: -(q[0] - p[0]) / l, r: mix(R[0], R[R.length - 1], u) }; };
    const line = (k, r, d, u0 = 0, u1 = 1) => K.crease(Array.from({ length: 9 }, (_, i) => { const v = at(mix(u0, u1, i / 8) * 0.99); return [v.x + v.nx * v.r * k, v.y + v.ny * v.r * k]; }), r, d, gp(cv, id)); for (const [k, r, d] of [[-0.62, 3, 0.3], [-0.44, 1.2, -0.2], [0.5, 1.6, -0.2]]) { line(k, r, d, 0, 0.48); line(k, r, d, 0.5, 1); } // 腹の 色・体の 線
    for (let i = 1; i < (o.n || 12); i++) { const v = at(i / (o.n || 12)), s = v.r; K.crease([[v.x + v.nx * s * 0.86, v.y + v.ny * s * 0.86], [v.x - v.ny * 3, v.y + v.nx * 3], [v.x - v.nx * s * 0.8, v.y - v.ny * s * 0.8]], 1.2, i % 2 ? -0.22 : 0.14, gp(cv, id)); if (o.dots) { K.dot(v.x - v.nx * s * 0.2, v.y - v.ny * s * 0.2, 1.7, 1.4, '#6fb0b0'); K.dot(v.x - v.nx * s * 0.2, v.y - v.ny * s * 0.2, 0.8, 0.7, '#d8fff4'); } }
    return at; };
  // 背びれ: 折れた 帆柱と、のこった 帆
  const fins = (at, l) => { for (let i = 0; i < l.length; i++) { const [u, h] = l[i], v = at(u), p = [v.x - v.nx * v.r * 0.7, v.y - v.ny * v.r * 0.7], q = [v.x - v.nx * (v.r + h) - v.ny * h * 0.4, v.y - v.ny * (v.r + h) + v.nx * h * 0.4 + w]; const nx = l[i + 1] && at(l[i + 1][0]); const f = (X) => wall(X); if (nx) { const p2 = [nx.x - nx.nx * nx.r * 0.7, nx.y - nx.ny * nx.r * 0.7], h2 = l[i + 1][1], q2 = [nx.x - nx.nx * (nx.r + h2) - nx.ny * h2 * 0.4, nx.y - nx.ny * (nx.r + h2) + nx.nx * h2 * 0.4 + w]; thin(cv, K.poly([p, [mix(p[0], q[0], 0.9), mix(p[1], q[1], 0.9), 1], [mix(q[0], q2[0], 0.4), mix(q[1], q2[1], 0.4) + 7], [mix(q[0], q2[0], 0.55), mix(q[1], q2[1], 0.55) + 2, 1], [mix(p2[0], q2[0], 0.7), mix(p2[1], q2[1], 0.7), 1], p2], OLDS, { bias: -0.32, cast: false }, 3), f); const sl = cv.cur; for (const k of [0.36, 0.7]) K.crease([[mix(p[0], p2[0], k), mix(p[1], p2[1], k)], [mix(p[0], q2[0], k * 0.9 + 0.05), mix(p[1], q2[1], k * 0.9 + 0.05)], [mix(q[0], q2[0], k), mix(q[1], q2[1], k) + 5]], 1.3, k < 0.5 ? -0.26 : 0.18, gp(cv, sl)); } thin(cv, K.tube([p, q], [2.6, 1.7], WOODG, { bias: -0.2, cast: false }), f); } };
  const lo = Q === FU.down ? 34 : 0;
  { const at = coil([[132, -44], [160, -80], [136, -138 + lo], [68, -176 + lo - br], [-24, -184 + lo - br], [-108, -164 + lo], [-170, -114 + lo]], [33, 32, 29, 26, 24, 22, 18], { bias: -0.34, n: 20, dots: 1 }); fins(at, [[0.2, 22], [0.3, 30], [0.4, 26], [0.5, 32], [0.6, 24], [0.7, 28], [0.8, 18]]); }
  // のみこまれた 船の 山（左右の 足もと）
  const hull = (x, y, r, k, m) => { const H = K.sub(x, y, r, k), id = H.poly([[-46, -22, 1], [-20, -12], [16, -12], [40, -26, 1], [46, -20], [30, 8], [10, 18], [-22, 16], [-38, 2]], m, { sph: [-8, -8, 48, 26], cast: true }, 3); thin(cv, id, wall); grain(H, id, [[[-42, -12], [-10, -3], [38, -14]], [[-38, -4], [-8, 5], [34, -4]], [[-30, 6], [0, 12], [26, 5]]], 0.9); H.tube([[-46, -22], [-20, -12], [16, -12], [40, -26]], 2.2, WOOD, { cast: false }); for (const [p, q, v] of [[-14, 2, 7], [14, 0, 5]]) H.poly([[p - v, q - v * 0.4], [p - v * 0.2, q - v, 1], [p + v, q - v * 0.2], [p + v * 0.3, q + v, 1]], VOID, L(H, id, { ol: 'line' }), 0); for (const q of [-30, -6, 24]) nail(H, q, -8, 1.8); };
  for (const [x0, y0, x1, y1, r] of [[-118, -12, -142, -100, 4], [-98, -10, -88, -70, 3], [126, -10, 112, -92, 3.6], [146, -14, 160, -74, 3]]) { thin(cv, K.tube([[x0, y0], [x1, y1]], [r, r * 0.7], WOOD, { cast: true, bias: -0.14 }), wall); K.tube([[mix(x0, x1, 0.66) - 17, mix(y0, y1, 0.66) - 2], [mix(x0, x1, 0.66) + 17, mix(y0, y1, 0.66) + 4]], r * 0.5, WOOD, { cast: false, bias: -0.1 }); }
  hull(-122, -34, 0.16, 1.05, WOODG); hull(128, -32, -0.2, 1, WOOD); coil([[172, -40], [126, -26], [60, -21], [-20, -20], [-96, -22], [-170, -34]], [22, 23, 21, 20, 19, 15], { bias: -0.1, n: 17 });
  // ── 頭
  const H = K.sub(Q.c[0] - S.hit * 4, Q.c[1] + br * 0.8, Q.r + w * 0.008), top = -b - Q.tp - br, bot = Math.min(-Q.c[1] - 5, b + 40 + Q.th * 32), tv = Q.th * (17 + br * 3), M = (t, k = 1, e = 0) => { const c = cos(t), s = sin(t); return [Math.sign(c) * Math.pow(Math.abs(c), 0.86) * (a * k + e), Math.sign(s) * Math.pow(Math.abs(s), 0.9) * (b * k + e) + c * c * Q.d * k]; };
  // えらの 帆: 息の たびに ふくらむ
  const [gs, gt] = Q.g; for (const d of [1, -1]) { const B = [[-46, -0.98, 74], [-24, -0.52, 88], [2, -0.1, 84], [24, 0.3, 64]].map(([y, an, l], i) => { const A = an + gs * (1 - i * 0.12) + w * 0.03 + br * 0.03, L2 = l * (d > 0 ? 1 : 0.94) * (0.86 + gt * 0.14), x = d * (a + 16), yy = y - (b > 30 ? 8 : 0) - Q.th * 6; const lim = (v) => Math.min(v, -Q.c[1] - 9 - (d < 0 ? Math.max(0, -Q.r) * 150 : 0) + i - 3); return { p: [x, lim(yy)], m: [x + d * cos(A + 0.16) * L2 * 0.52, lim(yy + sin(A + 0.16) * L2 * 0.52)], q: [x + d * cos(A) * L2, lim(yy + sin(A) * L2)] }; }), ln = (p, q, u, bl = 0) => [mix(p[0], q[0], u), mix(p[1], q[1], u) + bl];
    for (let i = 0; i < 3; i++) { const u = B[i], v = B[i + 1], sag = (1 - gt) * 14 + 3 - br * 3, tear = [0.42, 0.62, 0.34][(i + (d < 0 ? 1 : 0)) % 3]; const id = H.poly([u.p, u.m, ln(u.p, u.q, 0.97), [...ln(u.q, v.q, 0.26, sag * 0.6), 1], ln(ln(u.q, v.q, tear), u.p, 0.36 + i * 0.05), [...ln(u.q, v.q, 0.62, sag * 0.5), 1], ln(ln(u.q, v.q, 0.76), v.p, 0.14), [...ln(v.p, v.q, 0.93), 1], v.m, v.p], OLDS, { cast: true, bias: (d > 0 ? -0.16 : 0.02) - i * 0.05, n: [d * -0.2 - br * 0.05, -0.2] }, 3); for (const k of [0.3, 0.6]) H.crease([ln(u.p, v.p, k), ln(ln(u.m, v.m, k), u.p, -0.02 * sag), ln(ln(u.q, v.q, k), u.p, 0.2)], 1.6, k < 0.5 ? -0.28 : 0.2, gp(cv, id)); H.crease([ln(u.p, u.q, 0.5), ln(ln(u.p, u.q, 0.5), ln(v.p, v.q, 0.5), 0.5).map((z, j) => z + (j ? 3 : 0)), ln(v.p, v.q, 0.5)], 0.9, -0.3, gp(cv, id)); thin(cv, id, (X) => wall(X) * 0.95 + 0.05); }
    for (const u of B) { const id = H.tube([u.p, u.m, u.q], [3.6, 2.9, 1.7], WOOD, { cast: true, bias: d > 0 ? -0.1 : 0.04 }); thin(cv, id, (X) => wall(X) * 0.9 + 0.1); for (const k of [0.34, 0.62]) { const [x, y] = ln(u.p, u.q, k); H.tube([[x - 1.4, y - 3.4], [x + 1.4, y + 3.6]], 1.1, ROPE, { cast: false }); } } }
  // のど・下あご
  const crest = [[-40, 24, -0.5, 26], [-17, 6, -0.2, 40], [8, 4, 0.12, 44], [33, 13, 0.44, 32]].map(([x, y, an, l]) => { const A = an + w * 0.03 - gs * 0.2 * Math.sign(an), k = l * (S.down ? 0.7 : b > 30 ? 0.62 : 0.9 + gt * 0.16); return [[x, top + y + 8], [x + sin(A) * k, top + y - cos(A) * k]]; });
  for (let i = 0; i < 3; i++) { const [p, q] = crest[i], [p2, q2] = crest[i + 1]; const id = H.poly([p, [mix(p[0], q[0], 0.92), mix(p[1], q[1], 0.92), 1], [mix(q[0], q2[0], 0.36), mix(q[1], q2[1], 0.36) + 9], [mix(q[0], q2[0], 0.6), mix(q[1], q2[1], 0.6) + 3, 1], [mix(q[0], q2[0], 0.72), mix(q[1], q2[1], 0.72) + 15], [mix(p2[0], q2[0], 0.86), mix(p2[1], q2[1], 0.86), 1], p2], OLDS, { bias: -0.22 + i * 0.05, cast: true }, 3); H.crease([[mix(p[0], p2[0], 0.4), p[1]], [mix(q[0], q2[0], 0.4), mix(q[1], q2[1], 0.4) + 14]], 1.4, -0.28, gp(cv, id)); } for (const l of crest) H.tube(l, [3.2, 1.7], WOOD, { cast: true }); // 頭の 帆の ひれ
  const hd = H.poly([[-26, top + 1], [0, top - 5], [28, top], [47, top + 14], [57, -b - Q.tp * 0.5 - 10], [66, -b - Q.tp * 0.32], [a + 14, -b * 0.6 - 14], [a + 30 + tv * 0.7, 2], [a + 26 + tv * 1.6, b * 0.6 + 20], [a * 0.82 + tv, bot - 8], [a * 0.36, bot], [-a * 0.36, bot], [-a * 0.84 - tv, bot - 8], [-a - 28 - tv * 1.6, b * 0.6 + 20], [-a - 32 - tv * 0.7, 2], [-a - 16, -b * 0.6 - 14], [-70, -b - Q.tp * 0.32], [-61, -b - Q.tp * 0.5 - 10], [-48, top + 15]], DEEP, { sph: [-22, -b * 0.4 - 24, a + 52, b + 84], cast: true }, 4);
  H.poly([[-a - 14, 14 + b * 0.5], [-a * 0.5, b + 22], [0, b + 26], [a * 0.5, b + 22], [a + 12, 14 + b * 0.5], [a + 16 + tv * 1.4, b * 0.6 + 30], [a * 0.7 + tv, bot + 4], [0, bot + 8], [-a * 0.7 - tv, bot + 4], [-a - 18 - tv * 1.4, b * 0.6 + 30]], PALE, L(H, hd, { sph: [-20, bot * 0.5, a + 40, 46], bias: -0.24 }), 4); // 腹の 色の のど
  const fold = Q.th ? 9 : 7; for (let i = 0; i < fold; i++) { const x = mix(-a * 0.86 - tv, a * 0.86 + tv, i / (fold - 1)), k = x / (a + tv); H.crease([[x * 0.82, b + 16 + (1 - k * k) * 5 + Math.abs(k) * Q.d * 0.7], [x * 0.98 * (1 + Q.th * 0.1), mix(b + 20, bot, 0.6)], [x * 0.9, bot]], Q.th ? 1.5 : 2, i % 2 ? -0.3 : -0.18, gp(cv, hd)); H.crease([[x * 0.82 + 3, b + 18 + (1 - k * k) * 5], [x + 3.4, mix(b + 20, bot, 0.6)], [x * 0.9 + 3, bot]], 1, 0.22, gp(cv, hd)); }
  if (Q.th) { H.crease([[-a * 0.7, b + 34], [-a * 0.2, b + 26], [a * 0.3, b + 28]], 5, 0.3, gp(cv, hd)); }
  // 頭の すじ・ほね・まだら
  for (const [l, r, d] of [[[[-10, top + 4], [-13, top + 24], [-9, -b - 16]], 2.4, 0.26], [[[-3, top + 2], [-3, top + 24], [0, -b - 16]], 2, -0.3], [[[-50, top + 18], [-58, -b - 30], [-a * 0.78, -b * 0.6 - 10]], 2, -0.3], [[[52, top + 14], [60, -b - 30], [a * 0.8, -b * 0.6 - 10]], 2, -0.32], [[[-70, top + 30], [-a - 6, -b * 0.6 - 18], [-a - 16, 2]], 1.8, -0.28], [[[72, top + 28], [a + 8, -b * 0.6 - 18], [a + 18, 2]], 1.8, -0.3], [[[-30, top + 8], [-32, -b - 34], [-24, -b - 16]], 1.4, 0.2], [[[26, top + 8], [30, -b - 34], [24, -b - 16]], 1.6, -0.26], [[[-46, top + 20], [-54, -b - 30], [-a * 0.7, -b * 0.6 - 12]], 1.2, 0.24]]) H.crease(l, r, d, gp(cv, hd));
  for (let i = 0; i < 15; i++) { const x = (rnd(i, 1) - 0.5) * (a * 1.8), y = mix(top + 10, -b - 14, rnd(i, 2)), r = 2.4 + rnd(i, 3) * 4.4; H.poly([[x - r, y], [x - r * 0.2, y - r * 0.6], [x + r, y - r * 0.1], [x + r * 0.2, y + r * 0.6]], DEEP, L(H, hd, { bias: i % 3 ? -0.16 : 0.12 }), 3); }
  for (const [x0, y0, x1, y1] of [[14, top + 12, 46, top + 32], [20, top + 8, 50, top + 26], [-62, -b - 26, -50, -b - 12]]) { H.crease([[x0, y0], [mix(x0, x1, 0.5) + 2, mix(y0, y1, 0.5) - 2], [x1, y1]], 1.4, 0.5, gp(cv, hd)); } // 古い 傷
  { const y = top + 6; H.tube([[42, y + 18], [56, y - 4], [66, y - 22]], [1.8, 1.7, 1.4], WOOD, { cast: true }); H.ball(66, y - 22, 2.6, 2.6, IRON, { cast: false }); rope(H, [[58, y - 8], [70, y + 4 + w], [84, y + 30 + w * 2]], 1.3); } barnacle(H, [[-22, top + 8, 4.4], [-14, top + 5, 3.2], [-27, top + 14, 3], [a * 0.7, -b * 0.7 - 24, 4], [a * 0.8, -b * 0.7 - 17, 3], [-a - 16, 12, 3.8], [-a - 10, 19, 2.8]]); // ささった もり・ふじつぼ
  for (const d of [-1, 1]) { H.poly([[d * 9 - 3, -b - 21], [d * 9, -b - 25], [d * 9 + 4, -b - 21], [d * 9 + 1, -b - 17]], VOID, L(H, hd, { ol: 'soft' }), 3); H.crease([[d * 20, -b - 15], [d * 19, -b - 27], [d * 26, -b - 40]], 2, d < 0 ? 0.24 : -0.28, gp(cv, hd)); H.crease([[d * 34, -b - 14], [d * 46, -b - 22], [d * (a - 6), -b * 0.7 - 12]], 1.8, -0.3, gp(cv, hd)); } // 鼻の あな・しわ
  // 目: 小さく、深い 所で 光るだけ
  for (const [x, d] of [[-43, -1], [39, 1]]) { const y = -b - Q.tp * 0.5 - 3; H.poly([[x - 11, y + 2], [x - 5, y - 7], [x + 6, y - 7], [x + 12, y + 3], [x + 4, y + 7], [x - 6, y + 7]], DEEP, L(H, hd, { bias: -0.4 }), 4); H.ball(x, y + 0.8, 5.4, 3.2, VOID, { cast: false }); H.tube([[x - 11, y - (d < 0 ? 6.6 : -2.6)], [x - d * 1, y - 4.2], [x + 11, y - (d > 0 ? 6.6 : -2.6)]], [1.6, 4, 1.6], DEEP, { cast: true, ol: 'soft', bias: 0.02 }); if (!S.shut && !S.down) { const o = S.hurt ? 0.6 : 1; H.dot(x - 0.6, y + 1.6, 2.2 * o, 1.5 * o, '#5f9c9a'); H.dot(x - 0.8, y + 1.5, 1.1 * o, 0.8 * o, '#e8fff0'); } }
  // ── 口: おくは 渦を 巻く 灰色の 空
  const ring = (k, e) => Array.from({ length: 36 }, (_, i) => M(i / 36 * TAU, k, e)), mo = H.poly(ring(1, 0), VOID, { cast: false }, 0);
  if (b > 8) { H.poly(ring(0.93, 0), SKY, L(H, mo, { bias: -0.52, n: [0, 0] }), 0); const n = 5; for (let k = 0; k < n; k++) for (const [e, r, bi] of [[0, 9.4, -0.02], [0.5, 5.4, -0.3], [0.24, 3, 0.4]]) { const P = [], R = []; for (let i = 0; i <= 12; i++) { const u = i / 12, q = mix(1, 0.1, Math.pow(u, 0.8)), an = (k + e + T) * TAU / n + u * 3.5; P.push([cos(an) * a * q * 0.96, sin(an) * b * q * 0.96 + (1 - u) * cos(an) ** 2 * Q.d]); R.push(r * (0.3 + q) * Math.min(1, b / 40) * (i === 0 ? 0.6 : 1)); } H.tube(P, R, SKY, L(H, mo, { bias: bi - 0.12 })); }
    H.ball(0, 0, a * 0.13, b * 0.15, SKY, L(H, mo, { bias: 0.62 })); H.tube(ring(1, -1.5).concat([M(0, 1, -1.5)]), Math.min(7, b * 0.3), VOID, L(H, mo)); }
  // くちびる
  const lip = (s0, s1, r, bi) => { const P = Array.from({ length: 17 }, (_, i) => M(mix(s0, s1, i / 16), 1, 5)); const id = H.tube(P, [r * 0.6, r * 0.9, r * 1.1, r * 0.86, r * 1.06, r * 0.92, r * 0.6], LIP, { cast: true, bias: bi }); for (let i = 1; i < 16; i++) { const [x, y] = P[i], [cx, cy] = M(mix(s0, s1, i / 16), 1, 5 + r); H.crease([[mix(x, cx, -0.9), mix(y, cy, -0.9)], [mix(x, cx, i % 3 ? 0.2 : 1), mix(y, cy, i % 3 ? 0.2 : 1)]], 1 + (i % 3) * 0.4, i % 2 ? -0.32 : 0.2, gp(cv, id)); } return id; };
  // 歯: 帆柱・ろっ骨・板
  const tooth = (t, up, i) => { const [x, y] = M(t, 1, 3), sg = up ? 1 : -1, big = [1, 0.62, 0.86, 0.5, 1.08, 0.7, 0.94, 0.56][i % 8], l = Math.max(up ? 26 : 20, Math.min(up ? 52 : 42, b * 0.7 + 20)) * big, ln = -x / a * 0.3, G = H.sub(x, y + sg * 2, up ? ln : Math.PI - ln); shipTooth(G, i, l, big, up ? 0 : -0.06, x > 0 ? -1 : 1); };
  for (let i = 0; i < 9; i++) tooth(Math.PI - 0.3 - i * (Math.PI - 0.6) / 8, false, i + 2); lip(0.02, Math.PI - 0.02, 5.8, -0.1); for (let i = 0; i < 10; i++) tooth(Math.PI + 0.24 + i * (Math.PI - 0.48) / 9, true, i); lip(Math.PI + 0.02, TAU - 0.02, 6.6, 0.02); // 歯の ねもとは くちびるの うら
  { const [x, y] = M(Math.PI + 0.9, 1, 4), [p, q] = M(TAU - 1.1, 1, 4); rope(H, [[x, y], [mix(x, p, 0.3), y + 8 + b * 0.16 + w], [mix(x, p, 0.7), q + 7 + b * 0.14 - w], [p, q]], 1.3); } // 歯に からんだ 綱
};
const funaFx = (pose = '') => (g, S) => {
  const T = S.idle ? S.t : 0.3, Q = FU[S.down ? 'down' : S.hit ? 'bite' : S.wind ? 'wind' : pose];
  for (const [x, y, r, p] of [[-156, -138, 30, 0], [-140, -112, 22, 0.4], [-168, -100, 24, 0.7], [160, -40, 24, 0.2], [172, -80, 26, 0.6]]) { const o = sin((T + p) * TAU) * 3; g.ell(x + o, y, r, r * 0.6, '#a3aeb8', 0.16, true); g.ell(x + o * 1.6, y + 8, r * 1.2, r * 0.5, '#a3aeb8', 0.12, true); g.ell(x + o - 4, y - 5, r * 0.7, r * 0.36, '#c8d2d8', 0.13, true); } // 体の 終わりの 雲
  if (!S.down && !S.shut) for (const x of [-44, 38]) g.ell(x + Q.c[0] - Q.r * -70, Q.c[1] - Q.b - Q.tp * 0.5 - 2 + (x > 0 ? Q.r * 40 : -Q.r * 40), 11, 8, '#a8f0e0', 0.2, true);
  if (S.down) for (const [x, y, r] of [[-30, -62, 26], [-46, -88, 20], [-34, -112, 15], [-50, -132, 11]]) g.ell(x, y, r, r * 0.62, '#c8d2d8', 0.12, true); // ぬけて いく 風
};
const FBOX = { size: [172, 116], u: 2, pad: [4, 4], kind: 'bite' }, U2 = (v) => ({ ...FBOX, paint: funanomi(v), over: funaFx(v) }), DN = (f) => (cv, S) => f(cv, { ...S, down: 1, wind: 0, hit: 0 });

export const C18A_BOSS = {
  c18a_ikari: I(''), 'c18a_ikari~drop': I('drop'), 'c18a_ikari~lift': I('lift'), 'c18a_ikari~down': { ...I(''), paint: DN(ikari('')) },
  c18a_funanomi: U2(''), 'c18a_funanomi~inhale': U2('inhale'), 'c18a_funanomi~hold': U2('hold'), 'c18a_funanomi~spit': U2('spit'), 'c18a_funanomi~down': { ...U2(''), paint: DN(funanomi('')), over: DN(funaFx('')) },
};
