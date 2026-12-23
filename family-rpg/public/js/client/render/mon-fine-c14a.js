// 第140回 第4部 第3章 第1幕「霧の向こう」の 魔物 6ぴき: おさらくん・きりわらべ・からぶくろ・つられネズミ・おさじ兵・ころがりダル
//   どれも「空っぽ」だけど、どこか 楽しい。ボスは mon-fine-c14a-boss.js。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { M6, tone, shape, at, curve, mirror, ink, dot, arc, lock, eye, ouch, blush, mix, claw, starPts } from './mon-fine-kit.js';
import { gold, soft, crisp, pose, glow, eyes, star, twinkle, fadeOut, maw, smile } from './mon-fine-d3.js';
import { slab, lump, limb, ball, crack, folds } from './mon-fine-d2-kit.js';
import { big } from './mon-fine-bd.js';
import { texture, trim } from './mon-fine-nushi-kit.js';

const TAU = Math.PI * 2;
export const CHINA = soft(['#8a90b4', '#b4bcd8', '#dce2f0', '#f6f8fc', '#ffffff', '#ffffff'], '#3c4468', [-0.5, -0.18, 0.16, 0.5, 0.84]), CHIN2 = soft(['#7a80a6', '#a2aacb', '#c8d0e4', '#e4eaf6', '#f8fbff', '#ffffff'], '#343c60'), BLUE = M6(['#1c3a80', '#2850a4', '#3c70c8', '#5c94e4', '#9cc4f8', '#e0f0ff'], '#142a58'), WHEAT = M6(['#a8741c', '#cc942c', '#ecb848', '#ffd674', '#fff0b4', '#ffffff'], '#5c3c10'), BURLAP = soft(['#6e4e2e', '#93703f', '#b99458', '#d9b878', '#f0d8a4', '#fff4d8'], '#402a16', [-0.42, -0.08, 0.28, 0.66, 0.92]), BURL2 = soft(['#57391f', '#775430', '#987244', '#b8925c', '#d8b684', '#f4e0b8'], '#33200f', [-0.42, -0.08, 0.28, 0.66, 0.92]), WOODL = soft(['#7a4a24', '#a06a38', '#c88e52', '#e8b478', '#fbd8a4', '#fff4dc'], '#44260f', [-0.44, -0.1, 0.26, 0.64, 0.92]), WOODD = soft(['#4a2a18', '#6a4024', '#8c5a34', '#b07a4a', '#d4a270', '#f4d4a8'], '#2a160c'), IRON = M6(['#2c3040', '#454b60', '#646c84', '#8a94ac', '#bcc6d8', '#f0f4fa'], '#161a26'), ROPE = M6(['#8a5e2c', '#b08242', '#d4a860', '#ecca88', '#fbe6b8', '#ffffff'], '#4c300f'), CLOTHR = M6(['#8a2430', '#b03a40', '#d85a54', '#f0807a', '#ffb4a8', '#ffe8e0'], '#4c0f1c'), LINEN = M6(['#a8a0b4', '#ccc6d4', '#ebe7ee', '#ffffff', '#ffffff', '#ffffff'], '#544c64');
const HOLE = M6(['#120a10', '#1c1018', '#281822', '#34202c', '#402a38', '#50384a'], '#0c060a');
const note = (g, x, y, r, c = '#ffffff', a = 0.95) => { g.ell(x, y, r, r * 0.76, c, a); g.line([[x + r * 0.9, y], [x + r * 0.9, y - r * 3], [x + r * 2.2, y - r * 2.4]], c, a, 3); };

// ───── おさらくん: ふちの 欠けた 白い お皿。青い 麦の もよう。だれかが のせて くれるのを、ずっと 待って いる
function plate(cv, S) {
  const U = pose(S, { h: 60, go: 8 }), dn = S.down, w = S.sway, tilt = w * 0.035 + S.wind * 0.22 - S.hit * 0.3 + S.hurt * 0.16 + dn * 0.1, c = U(0, -34 + dn * 13), R = 26, sy = 1 - dn * 0.36, T = at(c[0], c[1], tilt, 1), E = (x, y) => T([x, y * sy]);
  // 足
  for (const d of [-1, 1]) { const f = [d * (9 + dn * 7) - (d < 0 ? S.hit * 6 : 0), -2.6]; limb(cv, [E(d * 8, 20), f], [2.4, 2], CHIN2); lump(cv, [[f[0] - 5.6, 1.6], [f[0] - 5, -2.4], [f[0], -3.6], [f[0] + 5, -2.4], [f[0] + 5.6, 1.6]].map(([x, y]) => [x, Math.min(0, y + 0.6)]), BLUE, { k: 3 }); }
  // お皿（右上が 欠けて いる）
  const rim = []; for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; let r = R; const db = Math.abs(((a - 5.42 + Math.PI * 3) % TAU) - Math.PI); if (db < 0.34) r = R - 7.6 * (1 - db / 0.34) ** 0.7 - (i % 2) * 1.3; rim.push(E(Math.cos(a) * r, Math.sin(a) * r)); }
  const id = cv.part({ ol: 'line', cast: true }), sp = E(-3, -5); cv.poly(rim, CHINA, { n: 'sphere', sph: [sp[0], sp[1], R * 1.35, R * 1.35] });
  // ふちの 青い 線・麦の もよう
  for (const r of [R - 1.9, R - 8.6]) cv.crease(Array.from({ length: 45 }, (_, i) => E(Math.cos(i / 44 * TAU) * r, Math.sin(i / 44 * TAU) * r)), r > 20 ? 0.75 : 0.6, -0.3, { parts: [id] });
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + 0.12, r = R - 5.2, p = E(Math.cos(a) * r, Math.sin(a) * r); if (Math.abs(((a - 5.42 + Math.PI * 3) % TAU) - Math.PI) < 0.42) continue; if (i % 2) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(p[0], p[1], 2, 0.46, a), BLUE, { n: [-0.1, -0.1] }); } else for (const k of [-1, 0, 1]) { const q = a + k * 0.08 + tilt, e = [p[0] + Math.cos(a + 1.57) * k * 2, p[1] + Math.sin(a + 1.57) * k * 2]; cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(e[0], e[1], 1.7, 0.85, BLUE, { rot: q + 0.5 }); } }
  // まん中の くぼみ
  { const p = E(0, 0.6); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(p[0], p[1], 17.4, 17 * sy, CHIN2, { bulge: -0.5, bias: 0.1 }); }
  crack(cv, id, [E(16, -17.6), E(11.6, -14.6), E(13, -11), E(9.6, -9)], 0.45, 0.6); crack(cv, id, [E(19, -13.6), E(15.6, -10.8)], 0.4, 0.5);
  const G = glow(cv, cv.cur); G(E(-9.4, -9.6), 4.6, 2, '#ffffff', 0.8, -0.7); glow(cv, id)(E(-17.4, -14), 4.4, 1.5, '#ffffff', 0.85, -0.85);
  // 顔: まゆが 下がった、さびしそうな 目
  const H = at(...E(-0.6, 1), tilt, 1); eyes(cv, S, H, 7.2, -1.6, 7.6, 8.8, { iris: ['#1c3a80', '#4a80d8', '#c8e8ff'], lid: 0.06, tilt: S.wind || S.hit ? 0.1 : -0.18 });
  if (!S.hurt && !S.shut) for (const d of [-1, 1]) { const b = S.wind || S.hit; ink(cv, curve(H.all([[d * 3.4, b ? -7.4 : -10], [d * 7, -9], [d * 10.6, b ? -10 : -7.2]]), 4), '#2850a4', 5); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 11.4, 4.4]), 3, 1.8, '#ff9ab0', 0.6);
  if (S.open > 0.25) maw(cv, H, 0, 5.4, 3.4, 4.6); else ink(cv, curve(H.all([[-3.4, 7.6], [-1.2, 6.4], [1.2, 7.2], [3.4, 6.2]]), 4), '#24325c', 4);
  if (S.idle || S.hurt) { const p = H([-11, 2.4 + (S.t % 1) * 4]); cv.part({ ol: 'none', cast: false }); dot(cv, p[0], p[1], 1.2, 1.7, '#7cc4ff'); dot(cv, p[0] - 0.3, p[1] - 0.4, 0.5, 0.6, '#ffffff'); }
  // 手: ふきんと おさじ
  const hit = S.hit, L = E(-R + 1, 6), Rr = E(R - 1, 6), hl = [L[0] - 6 - hit * 5, L[1] + 5 - S.wind * 9 + w * 0.6 - hit * 6], hr = [Rr[0] + 5 + S.wind * 2, Rr[1] + 4 - S.wind * 12 - w * 0.6 + hit * 4]; limb(cv, [L, hl], [2, 1.8], CHIN2); limb(cv, [Rr, hr], [2, 1.8], CHIN2);
  { const q = Math.min(-1, hl[1] + 13) - hl[1], id = cv.part({ ol: 'line' }); cv.poly(shape([[hl[0] - 1, hl[1] - 1], [hl[0] - 7, hl[1] + 2], [hl[0] - 8 + w, hl[1] + q - 1], [hl[0] - 3 + w * 1.4, hl[1] + q], [hl[0] + 4 + w * 1.4, hl[1] + q - 1], [hl[0] + 3.4, hl[1] + 2]], 3), LINEN, { n: 'sphere' }); for (const y of [0.52, 0.74]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[hl[0] - 9, hl[1] + q * y], [hl[0] + 6, hl[1] + q * y]], 0.7, CLOTHR); } folds(cv, id, [[[hl[0] - 2, hl[1] + 2], [hl[0] - 3 + w, hl[1] + q - 2]]], 0.6); } ball(cv, hl, 2.8, null, CHINA); { const K = at(hr[0], hr[1], 0.24 - S.wind * 0.5 + hit * 0.5, 1); limb(cv, K.all([[0, 5], [0, -9]]), [1, 0.9], gold); ball(cv, K([0, -11.6]), 2.6, 3.6, gold); ball(cv, hr, 2.8, null, CHINA); }
}
const plateFx = (g, S) => { twinkle([[-22, -60, 3, 0, '#ffffff'], [27, -56, 2.6, 0.5, '#bfe0ff']])(g, S); if (S.hit) { g.star(-32, -34, 7, '#ffffff'); for (let i = 0; i < 5; i++) g.star(-30 + i * 3, -56 + i * 9, 2.6, i % 2 ? '#a8d4ff' : '#ffffff'); } };

// ───── きりわらべ: 白い 霧の 子。ふわふわの 霧の かみ、すそは けむりに とける。からの かごを さげて いる
const MISTH = soft(['#6e7cb0', '#94a4d2', '#bccaec', '#dee8fa', '#f8fcff', '#ffffff'], '#3e4a78', [-0.4, -0.04, 0.3, 0.64, 0.92]), MISTB = soft(['#5e74aa', '#8298c8', '#a8bce0', '#ccdcf2', '#f0f8ff', '#ffffff'], '#36487a'), MSKIN = soft(['#9aa8d0', '#bccae6', '#dce6f6', '#f4f8fe', '#ffffff', '#ffffff'], '#46527c');
function mist(cv, S) {
  const w = S.sway, w2 = S.sway2, dn = S.down, U = pose(S, { h: 60, fly: 1, go: 7, fall: 1 }), H = at(...U(0, -43), w * 0.03 + S.wind * 0.1 - S.hit * 0.12 + S.hurt * 0.12 + dn * 0.2, 1);
  // うしろの 霧の しっぽ
  { const P = curve([U(3, -20), U(13 + w * 2, -12), U(22 + w * 3, -15), U(24 + w * 4, -23), U(17 + w * 3, -25)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(8, 2, (i / n) ** 0.8)), MISTH); }
  // 体（着物の 形の 霧）
  { const id = cv.part({ ol: 'line' }); cv.poly(crisp([[-9, -32], [-14, -20], [-19 + w * 2, -8], [-15 + w * 2, -4], [-9 + w * 2, -8], [-4 + w * 2.4, -2, 1], [2 + w * 2, -8], [9 + w * 2.6, -3, 1], [13 + w * 2, -9], [18 + w * 2, -7], [14, -20], [9, -32]].map(([x, y, c]) => [...U(x, y), c]), 5), MISTB, { n: 'sphere' }); folds(cv, id, [[U(-7, -26), U(-9, -16), U(-11 + w, -7)], [U(7, -26), U(8, -16), U(10 + w, -7)]], 0.7); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(9, -34), U(1, -25), U(-7, -18)], 5), 2.6, MISTH); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(-9, -34), U(-1, -25), U(7, -18)], 5), 2.6, MISTH); }
  // そで・手・かご
  for (const d of [1, -1]) { const s = U(d * 9, -29), r = S.raise, h = U(d * (17 + r * 4) - S.hit * 6, mix(-19, -38, r) + w * d * 0.8 + dn * 4); lock(cv, s, [mix(s[0], h[0], 0.6), mix(s[1], h[1], 0.5) + 2], [h[0] + d * 2, h[1] + 5], 6, MISTH, { ol: 'line', tip: 0.95, root: false }); ball(cv, [h[0], h[1] + 1], 2.7, null, MSKIN); if (d > 0) { const b = [h[0] + 1.6 + w, h[1] + 12]; cv.part({ ol: 'line' }); cv.stroke(arc(b[0], b[1], 5, 9, 184, 356, 8), 0.8, WOODL); lump(cv, [[b[0] - 6, b[1] - 1.6], [b[0] + 6, b[1] - 1.6], [b[0] + 4.4, b[1] + 5.4], [b[0] - 4.4, b[1] + 5.4]], WOODL, { k: 3 }); const id = cv.cur; for (let i = -1; i <= 1; i++) { cv.crease([[b[0] + i * 3, b[1] - 1], [b[0] + i * 2.4, b[1] + 5]], 0.4, -0.3, { parts: [id] }); } cv.crease([[b[0] - 5, b[1] + 2], [b[0] + 5, b[1] + 2]], 0.4, -0.3, { parts: [id] }); cv.part({ ol: 'line', cast: false }); cv.ell(b[0], b[1] - 1.4, 5.6, 1.7, HOLE); } }
  // 頭・霧の かみ
  { const id = cv.part({ ol: 'line' }), c = H([-4, -4]); cv.poly(crisp([[0, -17], [9, -15.6], [15.6, -8], [17, 2], [18.6 + w, 10], [22 + w * 1.6, 13.6, 1], [13, 14], [0, 12], [-13, 14], [-22 + w * 1.6, 13.6, 1], [-18.6 + w, 10], [-17, 2], [-15.6, -8], [-9, -15.6]].map(([x, y, k]) => [...H([x, y]), k]), 5), MISTH, { n: 'sphere', sph: [c[0], c[1], 21, 20] }); texture(cv, id, 'fur', 0.22, { s: 1.1, a: 0.2 }); }
  { const id = cv.part({ ol: 'soft', cast: true }), c = H([-2, 0]); cv.poly(shape(H.all(mirror([[0, -11], [8, -9.6], [12.4, -3], [11.8, 4], [7.4, 9.6], [0, 11.6]])), 5), MSKIN, { n: 'sphere', sph: [c[0], c[1], 14, 13] }); void id; }
  eyes(cv, S, H, 5.2, 1.6, 6.2, 7.4, { iris: ['#4a5ab0', '#8a9af0', '#e8f0ff'], lid: 0.16, tilt: S.wind || S.hit ? 0.16 : -0.06 }); for (const d of [-1, 1]) blush(cv, ...H([d * 8.6, 6]), 2.6, 1.6, '#ffa8c8', 0.6); if (S.open > 0.25) maw(cv, H, 0, 5.8, 2.6, 3.6); else smile(cv, H([0, 6.6]), 2, '#46527c', 4);
  { const id = cv.part({ ol: 'soft', cast: true }); cv.poly(crisp([[0, -17], [9, -15.6], [15, -8], [15.4, 1], [12, 3, 1], [10.6, -4], [6, -7.4], [3.6, -3.6, 1], [0.6, -7.4], [-3, -3, 1], [-5.6, -7], [-9.6, -2, 1], [-11.4, -3], [-13, 4, 1], [-15.6, 0], [-15, -8], [-9, -15.6]].map(([x, y, k]) => [...H([x, y]), k]), 4), MISTH, { n: 'sphere', bias: 0.04 }); texture(cv, id, 'fur', 0.2, { s: 1.1, a: 0.2 }); }
  { const P = curve([H([1, -17]), H([-1, -23]), H([4 + w, -27]), H([8 + w * 1.4, -23.6]), H([5 + w, -21])], 5), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(4.6, 1.2, i / n)), MISTH); } // くるんと した 毛
  void w2;
}
const mistFx = (g, S) => { for (const [x, y, r, p] of [[-26, -10, 9, 0], [22, -6, 10, 0.4], [-20, -40, 6, 0.7], [27, -44, 6, 0.2], [0, -4, 13, 0.55]]) { const q = Math.sin((S.t + p) * TAU); g.ell(x + q * 3, y, r, r * 0.44, '#f0f6ff', 0.34, true); } twinkle([[-24, -60, 2.6, 0, '#ffffff'], [24, -62, 2.4, 0.5, '#cfe0ff']])(g, S); if (S.raise > 0.5) for (let i = 0; i < 9; i++) { const a = i * 0.7; g.ell(Math.cos(a) * 30 - S.hit * 6, -32 + Math.sin(a) * 24, 5, 3, '#ffffff', 0.5, true); } fadeOut(g, -14, 2, 0.35); };

// ───── からぶくろ: 空の 麦ぶくろ。しぼんで くたっと して いるけど、いきを すうと ふくらむ
function sack(cv, S) {
  const w = S.sway, dn = S.down, puff = 0.5 + 0.5 * S.breath, f = S.wind * 0.9 + puff * 0.16 - S.hit * 0.2 - dn * 0.9, W = 21 + f * 6 + dn * 4, hh = 34 + f * 9 - S.hurt * 3 - dn * 14, lx = S.hurt * 4 + S.wind * 4 - S.hit * 9, tl = -5 + w * 1.6 + S.wind * 6 - S.hit * 7 + dn * 6;
  const V = (x, y) => [x + lx * (-y / 40) + tl * Math.max(0, -y / 40) ** 2 * 0.5, y];
  // しぼった 口（上）: くたっと たれる
  { const n = V(0, -hh); for (const [a, b, r] of [[[-3, 1], [-9 + tl * 0.6, -9], 5], [[3, 1], [7 + tl * 0.8, -11], 5], [[0, 1], [-1 + tl, -14], 5.4]]) lock(cv, [n[0] + a[0], n[1] + a[1]], [n[0] + mix(a[0], b[0], 0.5) - 1, n[1] + b[1] * 0.6], [n[0] + b[0] + (tl > 0 ? 4 : -4), n[1] + b[1] + 3], r, BURL2, { ol: 'line', tip: 0.7, root: false }); }
  const id = cv.part({ ol: 'line' }), c = V(-4, -hh * 0.5); cv.poly(crisp([[-4, -hh], [-W * 0.72, -hh * 0.82], [-W * 0.98, -hh * 0.5], [-W * 1.08, -hh * 0.2], [-W - 5, -3, 0], [-W - 7, -0.6, 1], [-W * 0.7, -1.6], [-W * 0.2, -0.6], [W * 0.3, -1.6], [W * 0.72, -0.6], [W + 7, -0.6, 1], [W + 4, -4], [W * 1.02, -hh * 0.24], [W * 0.94, -hh * 0.55], [W * 0.66, -hh * 0.84], [4, -hh]].map(([x, y, k]) => [...V(x, y), k]), 5), BURLAP, { n: 'sphere', sph: [c[0], c[1], W * 1.3, hh * 0.72] });
  texture(cv, id, 'fur', 0.16, { s: 1.6, a: 0 }); texture(cv, id, 'fur', 0.16, { s: 1.6, a: 1.57 }); // あらい 布の 目
  // しわ（空っぽ なので 多い）
  folds(cv, id, [[V(-5, -hh + 2), V(-10, -hh * 0.72), V(-15, -hh * 0.5)], [V(4, -hh + 2), V(10, -hh * 0.74), V(15, -hh * 0.56)], [V(-19, -hh * 0.34), V(-13, -hh * 0.18), V(-17, -4)], [V(19, -hh * 0.36), V(13, -hh * 0.2), V(17, -4)], [V(-6, -4), V(0, -6.4), V(7, -4)]], 0.9);
  // 首の なわ
  { const n = V(0, -hh + 1); for (const k of [0, 1]) { cv.part({ ol: 'line', cast: true }); cv.stroke(curve([[n[0] - 6.4, n[1] - 0.6 + k * 2.4], [n[0], n[1] + 1.2 + k * 2.4], [n[0] + 6.4, n[1] - 0.6 + k * 2.4]], 5), 1.5, ROPE); } for (const [x, y] of [[7, 9], [3, 11]]) lock(cv, [n[0] + 5, n[1] + 2], [n[0] + 5 + x * 0.6, n[1] + 4], [n[0] + 4 + x + w, n[1] + y], 1.4, ROPE, { ol: 'line', tip: 0.6, root: false }); }
  // つぎはぎ・麦の しるし（うすれて いる）
  { const p = V(W * 0.62, -hh * 0.26), T = at(p[0], p[1], 0.2, 1), q = slab(cv, T.all([[-5.4, -4.6], [5.4, -4.6], [5.4, 4.6], [-5.4, 4.6]]), CLOTHR, { r: 1, bw: 0.9, clip: id, ol: 'soft', cast: false }); void q; for (const [x, y] of [[-5.4, -2], [-5.4, 2], [5.4, -2], [5.4, 2], [-2, -4.6], [2, -4.6], [-2, 4.6], [2, 4.6]]) ink(cv, [T([x * 0.8, y * 0.8]), T([x * 1.24, y * 1.24])], '#5c3a18', 3); }
  // 顔: ボタンの 目・ぬい目の 口
  const H = at(...V(-1.6, -hh * 0.54 - dn * 1), S.lean * 0.05, 1 + f * 0.08);
  for (const d of [-1, 1]) { const p = H([d * 8, -1]); if (S.hurt) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3.6, d, '#402a16', 5); continue; } if (S.shut) { ink(cv, curve([[p[0] - 4, p[1]], [p[0], p[1] + 1.8], [p[0] + 4, p[1]]], 4), '#402a16', 5); continue; } const r = d < 0 ? 4.4 : 3.8; ball(cv, p, r, null, d < 0 ? BLUE : CLOTHR, { bulge: 0.4 }); cv.crease(arc(p[0], p[1], r * 0.66, r * 0.66, 0, 360, 14), 0.4, -0.3, { parts: [cv.cur] }); for (const [x, y] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) dot(cv, p[0] + x, p[1] + y, 0.6, 0.6, '#1c1014'); dot(cv, p[0] - r * 0.4, p[1] - r * 0.46, 0.9, 0.8, '#ffffff'); }
  if (S.wind || S.hit) { const o = S.hit ? 1 : 0.5, m = H([0, 8]); cv.part({ ol: 'line', cast: false }); cv.ell(m[0], m[1], 4 + o * 3, 2.6 + o * 4, HOLE); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(m[0], m[1], 4 + o * 3, 2.6 + o * 4, 200, 340, 8), 1, BURLAP); } else if (!S.down) { const M = curve(H.all(S.down ? [[-6, 8.6], [0, 7.4], [6, 8.6]] : [[-7, 6.4], [-2, 8.8], [3, 8.4], [7, 5.8]]), 5); ink(cv, M, '#402a16', 4); for (let i = 1; i < M.length - 1; i += 3) ink(cv, [[M[i][0], M[i][1] - 1.8], [M[i][0] + 0.3, M[i][1] + 1.8]], '#402a16', 3); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 12, 4]), 3, 1.8, '#ff8a7a', 0.5);
  // すみっこの 手
  for (const d of [-1, 1]) { const s = V(d * W * 0.94, -hh * 0.46), h = [s[0] + d * (7 - S.hit * (d < 0 ? -6 : 2)), s[1] + 6 - S.wind * 10 - S.hit * 6 + w * d * 0.8]; lock(cv, s, [mix(s[0], h[0], 0.5), mix(s[1], h[1], 0.4) - 1], h, 4.4, BURLAP, { ol: 'line', tip: 0.6, root: false }); }
}
const sackFx = (g, S) => { for (const [x, p] of [[-20, 0], [12, 0.4], [-4, 0.7]]) { const q = (S.t + p) % 1; g.ell(x + q * 2, -4 + q * 3.4, 1.2, 0.8, '#ffdc80', 0.9 * (1 - q)); } if (S.wind) for (let i = 0; i < 6; i++) { const y = -52 + i * 8; g.line([[-40 + i % 2 * 5, y], [-28, y + (i - 2.5) * -1.2]], '#ffffff', 0.7, 3); } if (S.hit) for (let i = 0; i < 9; i++) { const a = 2.7 + i * 0.1; g.ell(-12 + Math.cos(a) * (18 + i * 2), -22 + Math.sin(a * 3) * 12, 3.4, 2.4, i % 3 ? '#fff6dc' : '#ffd870', 0.8); } };

// ───── つられネズミ: 笛の 音で おどって しまう ネズミ。目は うっとり、しっぽは 音符の 形
const RAT = soft(['#5c5468', '#7e7488', '#a296a8', '#c4bac6', '#e6e0e6', '#ffffff'], '#34283c', [-0.44, -0.1, 0.26, 0.64, 0.92]), RATB = soft(['#b89a94', '#d8bcb2', '#f0dccf', '#fff4ea', '#ffffff', '#ffffff'], '#5c4040'), PINKR = M6(['#a84a5c', '#cc6a78', '#ec929a', '#ffb4b4', '#ffd8d4', '#ffffff'], '#5c1c30'), VESTG = M6(['#1c5a4a', '#2a7c62', '#40a47e', '#64c89c', '#a4ecc8', '#ecfff4'], '#0e3228'), BREAD = M6(['#8a4e1c', '#b4722c', '#dc9a48', '#f4bc6c', '#ffdca0', '#fff6dc'], '#4c280c');
export function mouse(cv, S) {
  const dn = S.down, beat = S.idle ? Math.sin(S.t * TAU) : 0, up = S.idle ? Math.abs(Math.sin(S.t * TAU)) * 2.6 : 0, U = pose(S, { h: 60, go: 9 }), V = (x, y) => { const p = U(x + beat * 2.4 * Math.max(0, -y / 40), y - up); return [p[0], p[1] + dn * Math.max(0, (-y - 10) * 0.2)]; }, k = beat > 0 ? 1 : 0;
  // しっぽ（くるんと 音符）
  { const w = S.sway2, P = curve([V(8, -10), V(20, -6), V(28, -14 + w), V(27, -28 + w), V(28 + w, -40), V(33 + w, -37)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => mix(2.4, 1.1, i / n)), PINKR); ball(cv, V(24.6, -13), 3.8, 3, PINKR); }
  // 足（かわりばんこに 上がる）
  for (const d of [-1, 1]) { const lift = S.idle ? (d < 0 ? Math.max(0, beat) : Math.max(0, -beat)) * 7 : S.hit && d < 0 ? 8 : S.wind && d > 0 ? 7 : 0, h = V(d * 6.4, -13), f = [d * (9 + dn * 7) - (d < 0 ? S.hit * 9 : 0), -2.6 - lift]; limb(cv, [h, [mix(h[0], f[0], 0.6) + d * 2, mix(h[1], f[1], 0.5)], f], [5, 3.4, 2.4], RAT); lump(cv, [[f[0] - 8, f[1] + 2.4], [f[0] - 7.6, f[1] - 1], [f[0] - 1, f[1] - 2.8], [f[0] + 4.4, f[1] - 1], [f[0] + 4.6, f[1] + 2.4]], PINKR, { k: 3 }); for (const x of [-5, -2]) cv.crease([[f[0] + x, f[1] - 0.6], [f[0] + x - 0.6, f[1] + 2]], 0.35, -0.4, { parts: [cv.cur] }); }
  // 体・チョッキ
  { const id = cv.part({ ol: 'line' }), c = V(-2, -20); cv.poly(shape([V(-7, -34), V(-12, -24), V(-13, -14), V(-8, -8), V(0, -6.6), V(8, -8), V(13, -14), V(12, -24), V(7, -34)], 5), RAT, { n: 'sphere', sph: [c[0], c[1], 17, 18] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([V(-6, -30), V(-8, -16), V(-5, -8), V(3, -7), V(7, -15), V(5, -30)], 4), RATB, { n: 'sphere' }); for (const d of [-1, 1]) { cv.part({ ol: 'soft', clip: id, cast: true }); cv.poly(shape([V(d * 5, -34), V(d * 4.6, -24), V(d * 6, -14), V(d * 15, -14), V(d * 15, -34)], 3), VESTG, { n: 'sphere' }); } for (const y of [-25, -19]) dot(cv, ...V(-3.6, y), 1.1, 1.1, '#ffd84a'); }
  const H = at(...V(-1, -42), beat * 0.12 + S.wind * 0.16 - S.hit * 0.14 + S.hurt * 0.14 + dn * 0.2, 1);
  // 耳
  for (const d of [1, -1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.4, p = H([d * 12.6, -10.6 - e + S.hurt * 4]); ball(cv, p, 8.2, 9, RAT); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0] - d * 0.6, p[1] + 0.8, 5.4, 6.2, PINKR, { bulge: -0.4 }); }
  // 頭
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-3, -3]); cv.poly(shape(H.all([[-15, 3], [-13.6, -4], [-8, -11], [1, -13], [10, -9.6], [13, -1], [10.4, 7], [3, 10.6], [-6, 9.6], [-12.6, 7.4]]), 5), RAT, { n: 'sphere', sph: [c[0], c[1], 17, 14] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...H([-9, 5.6]), 8.4, 5.4, RATB); }
  { const op = S.open > 0.25; if (op) maw(cv, H, -7.6, 5.4, 4, 5); for (const d of [0, 1]) { const p = H([-9.8 + d * 2.7, 5.6]); cv.part({ ol: 'line', cast: false }); cv.poly([[p[0] - 1.2, p[1]], [p[0] + 1.2, p[1]], [p[0] + 1, p[1] + 3.4], [p[0] - 1, p[1] + 3.4]], LINEN, { n: [-0.2, -0.3] }); } if (!op) ink(cv, curve(H.all([[-13, 4.6], [-8.4, 6], [-3, 3.4]]), 4), '#34283c', 4); ball(cv, H([-15, 0.8]), 2.8, 2.3, PINKR); dot(cv, ...H([-15.8, 0]), 0.8, 0.6, '#ffffff'); }
  // 目: うっとり（とじて 笑う）。うつ 時だけ 開く
  for (const d of [-1, 1]) { const p = H([-3.4 + d * 5.4, -2.6]); if (S.hurt) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 2.8, d, '#34283c', 4); } else if (S.wind || S.hit) eye(cv, p[0], p[1], 6, 6.4, { side: d, iris: ['#a83a5c', '#f07a9c', '#ffd8e4'], lid: 0.16, tilt: 0.12, pupil: 'round', pr: 0.5, ir: 0.86, bold: true }); else ink(cv, curve([[p[0] - 3, p[1] + 0.8], [p[0], p[1] - (S.shut ? -1.8 : 1.8)], [p[0] + 3, p[1] + 0.8]], 5), '#34283c', 5); blush(cv, ...H([-3.4 + d * 8, 2.4]), 2.4, 1.5, '#ff8aa0', 0.65); } for (const k of [-1, 0, 1]) ink(cv, H.all([[-5, 4.6 + k], [4.6, 3.4 + k * 3.4]]), '#efe6ee', 2);
  // 手: からの チーズの さら? → パンの みみ
  for (const d of [1, -1]) { const s = V(d * 9, -30), h = V(d * (17 + (S.idle ? beat * d * 1.4 : 0)) - S.hit * (d < 0 ? 7 : 2), -33 - d * beat * 5 - S.wind * 7 + S.hit * 4 + dn * 9); limb(cv, [s, [mix(s[0], h[0], 0.5) + d, mix(s[1], h[1], 0.5) + 3], h], [3.6, 2.6, 2], RAT); if (d < 0) { const T = at(h[0] - 2, h[1] - 3, -0.4 + beat * 0.2, 1); slab(cv, T.all([[-6, -9], [5, -9], [4.4, 3], [-5.4, 3]]), BREAD, { r: 2.6, bw: 1.6 }); cv.part({ ol: 'soft', cast: false }); cv.poly(shape(T.all([[-4, -7], [3, -7], [2.6, 1.4], [-3.4, 1.4]]), 3), M6(['#d8b070', '#ecca90', '#fbe4b4', '#fff4d4', '#ffffff', '#ffffff']), { n: [-0.1, -0.1] }); } ball(cv, h, 2.5, null, PINKR); }
  void k;
}
const mouseFx = (g, S) => { for (const [x, y, p, c] of [[-24, -52, 0, '#ffe08a'], [20, -60, 0.4, '#ffb0c8'], [-30, -30, 0.7, '#a8f0d8']]) { const q = (S.t + p) % 1; note(g, x + Math.sin(q * 7) * 3, y - q * 9, 2.1, c, Math.sin(q * Math.PI)); } if (S.hit) { g.star(-31, -26, 7, '#fff6c0'); for (let i = 0; i < 4; i++) note(g, -34 + i * 5, -44 + i * 9, 2, i % 2 ? '#ffe08a' : '#ffffff'); } };

// ───── おさじ兵: おわんの かぶと、なべぶたの たて、木の おさじの やり。小さいけれど とても まじめ
const MOSS2 = M6(['#24406a', '#335a90', '#4a7cb8', '#6ca0d8', '#a8ccf4', '#eaf4ff'], '#14263f');
function spoon(cv, S) {
  const dn = S.down, w = S.sway, U = pose(S, { h: 70, go: 8 }), V = (x, y) => { const p = U(x, y); return [p[0], p[1] + dn * Math.max(0, (-y - 14) * 0.3)]; }, step = S.idle ? S.breath * 0.6 : 0;
  // ナプキンの マント
  { const id = cv.part({ ol: 'line' }); cv.poly(crisp([[-8, -38], [-14, -22], [-17 + w * 2, -9, 1], [-8 + w, -11], [0 + w, -7, 1], [9 + w, -11], [18 + w * 2, -9, 1], [14, -22], [8, -38]].map(([x, y, c]) => [...V(x, y), c]), 4), CLOTHR, { n: 'sphere' }); for (const y of [-14, -19]) cv.crease(curve([V(-15 + w, y), V(0 + w, y + 2), V(15 + w, y)], 4), 0.8, 0.3, { parts: [id] }); }
  // 足
  for (const d of [-1, 1]) { const f = [d * (6 + dn * 6) - (d < 0 ? S.hit * 7 : -S.hit * 3), -2.6]; limb(cv, [V(d * 5, -14), f], [3, 2.6], WOODL); lump(cv, [[f[0] - 5.6, 2.4], [f[0] - 5, -1.6], [f[0], -3.2], [f[0] + 4.4, -1.6], [f[0] + 4.8, 2.4]].map(([x, y]) => [x, Math.min(0, f[1] + y)]), WOODD, { k: 3 }); }
  // 体（木の こけし）
  { const id = cv.part({ ol: 'line' }), c = V(-2, -22); cv.poly(shape([V(-7, -36), V(-10.4, -26), V(-10.4, -14), V(-6, -9.6), V(6, -9.6), V(10.4, -14), V(10.4, -26), V(7, -36)], 5), WOODL, { n: 'sphere', sph: [c[0], c[1], 14, 17] }); texture(cv, id, 'fur', 0.18, { s: 1.2 }); for (const y of [-29, -17]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([V(-12, y), V(0, y + 1.8), V(12, y)], 4), 1.5, MOSS2); } star(cv, V(0, -22.4), 3.6, gold, { ol: 'soft' }); }
  const H = at(...V(0, -46), w * 0.02 + S.wind * 0.1 - S.hit * 0.1 + S.hurt * 0.12 + dn * 0.24, 1);
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-3, 0]); cv.poly(shape(H.all(mirror([[0, -10], [9, -8], [12.6, 0], [10.6, 7], [5, 11], [0, 11.6]])), 5), WOODL, { n: 'sphere', sph: [c[0], c[1], 14.4, 13] }); texture(cv, id, 'fur', 0.14, { s: 1.2 }); }
  eyes(cv, S, H, 5.2, 1.4, 5.4, 6.6, { iris: ['#4a2a18', '#a8683a', '#f4d0a0'], lid: 0.1, tilt: 0.1 }); if (!S.hurt && !S.shut) for (const d of [-1, 1]) ink(cv, H.all([[d * 2.2, -3.6 + (S.wind || S.hit ? 1.4 : 0)], [d * 8.4, -5]]), '#44260f', 6); for (const d of [-1, 1]) blush(cv, ...H([d * 8.6, 5.6]), 2.4, 1.5, '#ff8a6a', 0.7); if (S.open > 0.25) maw(cv, H, 0, 6, 2.6, 3.6); else ink(cv, H.all([[-2, 7], [2, 7]]), '#44260f', 5);
  // おわんの かぶと
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-4, -12]); cv.poly(shape(H.all([[-15, -4], [-14.4, -11], [-9, -17.6], [0, -19.8], [9, -17.6], [14.4, -11], [15, -4], [0, -1.6]]), 5), CLOTHR, { n: 'sphere', sph: [c[0], c[1], 17, 14] }); glow(cv, id)(H([-7, -13.6]), 3.6, 1.7, '#ffffff', 0.7, -0.6); cv.part({ ol: 'line', cast: true }); cv.stroke(curve(H.all([[-15.6, -4.4], [0, -1.4], [15.6, -4.4]]), 5), 1.7, gold); slab(cv, H.all([[-5, -22.4], [5, -22.4], [5.8, -18.6], [-5.8, -18.6]]), CLOTHR, { r: 1, bw: 0.9 }); }
  // たて（なべぶた）
  { const h = V(-14 - S.hit * 2 - S.wind * 2, -24 - S.wind * 5 + dn * 6), r = 9.6; ball(cv, h, r, null, IRON, { bulge: 0.6 }); cv.crease(arc(h[0], h[1], r * 0.74, r * 0.74, 0, 360, 20), 0.6, -0.34, { parts: [cv.cur] }); glow(cv, cv.cur)([h[0] - 4, h[1] - 4.4], 2.6, 1.2, '#ffffff', 0.8, -0.7); ball(cv, h, 2.8, null, WOODD); }
  // おさじの やり
  { const q = S.swing, h = q < 0 ? V(17, -36) : V(mix(15, -4, q), mix(-26, -30, q)), a = q < 0 ? mix(0.1, 0.62, -q) : mix(0.1, -1.36, q), T = at(h[0], h[1] + dn * 6, a - dn * 0.5, 1); limb(cv, T.all([[0, 23], [0, -20]]), [1.5, 1.7], WOODL); const b = T([0, -27]); ball(cv, b, 5.8, 8, WOODL, { rot: a }); cv.part({ ol: 'soft', cast: false }); cv.ell(b[0], b[1], 3.9, 5.8, WOODD, { rot: a, bulge: -0.6 }); cv.part({ ol: 'line', cast: true }); cv.stroke(T.all([[-2.2, -18], [2.2, -18]]), 1.5, CLOTHR); limb(cv, [V(9, -32), h], [3, 2.4], WOODL); ball(cv, [h[0], h[1] + dn * 6], 3, null, WOODL); }
}
const spoonFx = (g, S) => { twinkle([[-20, -62, 2.4, 0, '#ffffff'], [24, -66, 2.6, 0.5, '#ffe9a8']])(g, S); if (S.hit > 0.5) { for (const [k, c] of [[0, '#ffd070'], [4, '#ffffff']]) { const P = []; for (let i = 0; i <= 20; i++) { const a = -0.7 - i / 20 * 2.1; P.push([Math.cos(a) * (38 - k), -26 + Math.sin(a) * (38 - k)]); } g.line(P, c, 0.85, 4); } g.star(-34, -32, 8, '#fff4b8'); } };

// ───── ころがりダル: 空の たる。ふたが ぼうし。ころがるのが すきで、すぐ 目が 回る
function barrel(cv, S) {
  const dn = S.down, w = S.sway, rock = S.idle ? Math.sin(S.t * TAU) * 0.1 : 0, a = rock + S.wind * 0.34 - S.hit * 0.62 + S.hurt * 0.2 + dn * 1.42, lift = S.hit * 5, T = at(rock * 34 + S.wind * 5 - S.hit * 6 + S.hurt * 3 + dn * -2, -31 - lift + dn * 7, a, 1), R = 20.6, h = 25;
  // 足
  if (!dn) for (const d of [-1, 1]) { const k = T([d * 10, h - 3]), f = [k[0] + d * 1.6, Math.min(-2.4, k[1] + 6 - Math.max(0, d * rock * 30))]; limb(cv, [k, f], [3, 2.6], WOODD); lump(cv, [[f[0] - 6, f[1] + 2.4], [f[0] - 5, f[1] - 1.6], [f[0], f[1] - 3], [f[0] + 5, f[1] - 1.6], [f[0] + 5.6, f[1] + 2.4]], IRON, { k: 3 }); }
  // たる
  const id = cv.part({ ol: 'line' }), c = T([-6, -3]); cv.poly(shape(T.all([[-15.4, -h], [-19.4, -h * 0.5], [-R, 0], [-19.4, h * 0.5], [-15.4, h], [0, h + 3], [15.4, h], [19.4, h * 0.5], [R, 0], [19.4, -h * 0.5], [15.4, -h], [0, -h - 3]]), 5), WOODL, { n: 'sphere', sph: [c[0], c[1], R * 1.3, h * 1.7] }); texture(cv, id, 'fur', 0.26, { s: 1.3, a });
  for (const x of [-0.74, -0.44, -0.12, 0.2, 0.52, 0.8]) cv.crease(curve(T.all([[x * 15.4, -h], [x * R, 0], [x * 15.4, h]]), 6), 0.5, -0.4, { parts: [id] });
  for (const [y, r] of [[-16, 18.7], [16, 18.7]]) { cv.part({ ol: 'soft', clip: id, cast: true }); cv.stroke(curve(T.all([[-r - 1, y - 1], [0, y + 2.4], [r + 1, y - 1]]), 6), 2.1, IRON); for (const x of [-12, 0, 12]) dot(cv, ...T([x, y + 2 - Math.abs(x) * 0.08]), 0.8, 0.8, '#e8eef6'); }
  // 口（上の あな。中は 空っぽ）と ふた
  { const p = T([0, -h - 0.4]); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 15, 4.6, WOODD, { rot: a }); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1] + 0.3, 12.4, 3.2, HOLE, { rot: a }); const pop = S.hit * 10 + S.hurt * 5 + (S.idle ? Math.max(0, S.breath) * 1.6 : 0) + S.wind * -1, L = at(...T([2 + dn * 4, -h - 5 - pop]), a + 0.08 + S.hit * 0.4 + w * 0.02, 1); cv.part({ ol: 'line', cast: true }); cv.poly(shape(L.all([[-15, 0], [-15, 3], [0, 6.6], [15, 3], [15, 0], [0, 3.4]]), 4), WOODD, { n: 'sphere' }); ball(cv, L([0, 0]), 15, 4.4, WOODL, { rot: L.rot }); ball(cv, L([0, -3]), 2.8, 2.4, ROPE); }
  // 顔
  const H = at(...T([-3, 0]), a, 1); eyes(cv, S, H, 7, -3.6, 8, 8.8, { iris: ['#6a3a10', '#d8842c', '#ffe4a0'], lid: 0.1, tilt: S.wind || S.hit ? 0.14 : 0 }); for (const d of [-1, 1]) blush(cv, ...H([d * 11, 3.6]), 3, 1.9, '#ff8a6a', 0.65); if (S.open > 0.25) maw(cv, H, 0, 3.6, 5, 7); else if (S.down) ink(cv, curve(H.all([[-3, 6], [-1, 5], [1, 6.4], [3, 5.4]]), 3), '#44260f', 5); else maw(cv, H, 0, 3.4, 4.2, 4.4); { const p = H([4.2, 6.2]); void p; }
  // せん（コルク）
  ball(cv, T([13.6, 5.6]), 2.4, 2.8, ROPE); // よこの せん
  // 手
  for (const d of [-1, 1]) { const s = T([d * (R - 1), 1]), k = [s[0] + d * 6 - (d < 0 ? S.hit * 3 : 0), s[1] + 3 - S.wind * 10 - S.hit * 4 + w * d - dn * 2]; limb(cv, [s, k], [2.4, 2.2], WOODD); ball(cv, k, 3.2, null, WOODL); }
}
const barrelFx = (g, S) => { if (S.wind || S.hit) for (let i = 0; i < 5; i++) { g.line([[24 + (i % 2) * 5, -46 + i * 9], [34 + (i % 2) * 5, -46 + i * 9]], '#ffffff', 0.8, 3); } if (S.hit) { g.star(-32, -26, 8, '#fff2b0'); g.ell(20, -5, 9, 4, '#f0e4d0', 0.5, true); } if (S.down || S.hurt) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; g.star(Math.cos(a) * 17 - S.down * 14, (S.down ? -48 : -66) + Math.sin(a) * 4, 3.4, i % 2 ? '#ffe070' : '#ffffff'); } twinkle([[-26, -62, 2.4, 0.2, '#fff0c0']])(g, S); };

const sh = (w, c = '#141022') => (g) => g.ell(0, 0.2, w, 2, c, 0.36, true);
export const feet = (fn) => (cv, S) => { fn(cv, S); trim(cv, 0); }; // 地めんより 下は 出さない
export const C14A = {
  c14a_plate: big([36, 32], 1, { pad: [6, 3], kind: 'dash', paint: feet(plate), under: sh(18), over: plateFx }),
  c14a_mist: big([36, 34], 1, { pad: [4, 7], kind: 'cast', paint: feet(mist), over: mistFx }),
  c14a_sack: big([36, 34], 1, { pad: [5, 2], kind: 'cast', paint: feet(sack), under: sh(27), over: sackFx }),
  c14a_mouse: big([36, 34], 1, { pad: [4, 3], kind: 'dash', paint: feet(mouse), under: sh(17), over: mouseFx }),
  c14a_spoon: big([34, 38], 1, { pad: [4, 3], kind: 'swing', paint: feet(spoon), under: sh(17), over: spoonFx }),
  c14a_barrel: big([38, 36], 1, { pad: [4, 4], kind: 'dash', paint: feet(barrel), under: sh(20), over: barrelFx }),
};
export { note, HOLE, BREAD, RAT, RATB, PINKR };
void [tone, claw];
