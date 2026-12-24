// 第148回 第4部 第3章 第4幕「わけあう日」の 魔物 4ひき（谷の いちばん下。はじめから こまかい 絵）
//   c14d_m_plate … 重なった お皿の タワー。よろよろ ゆれる。スプーンと フォークの うで
//   c14d_m_page  … 帳面の ページが 鳥みたいに とぶ。しおりの リボンが しっぽ
//   c14d_m_chair … だれも すわらない いす。4つ足で 走る
//   c14d_m_mist  … 霧の 底の もやの 子。おなかに 小さな 灯り
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { M6, shape, at, curve, ink, dot, lock, blush, mix } from './mon-fine-kit.js';
import { gold, soft, crisp, pose, glow, eyes, twinkle, maw, rise } from './mon-fine-d3.js';
import { slab, lump, limb, ball, crack, folds } from './mon-fine-d2-kit.js';
import { big } from './mon-fine-bd.js';
import { texture } from './mon-fine-nushi-kit.js';
import { feet, CHINA, CHIN2, BLUE } from './mon-fine-c14a.js';

const TAU = Math.PI * 2, TH = [-0.44, -0.1, 0.26, 0.64, 0.92], calm = (S) => !S.wind && !S.hit;
const SILVER = soft(['#565c78', '#7c849e', '#a6aec4', '#d0d6e4', '#f2f6ff', '#ffffff'], '#262a40', TH), RED = M6(['#7a1c24', '#a02c30', '#c84840', '#e87058', '#ffb098', '#ffe4d8'], '#40101a'), GREEN = M6(['#1c5a3c', '#287a4c', '#40a060', '#6cc480', '#a8eab0', '#e4ffe4'], '#103020'), HONEY = M6(['#a8681c', '#cc8a2c', '#ecb048', '#ffd074', '#fff0b4', '#ffffff'], '#5a3410');
const PAPER = soft(['#a88c68', '#cab08a', '#e8d4ae', '#f8ecd0', '#fffaec', '#ffffff'], '#54402c', [-0.5, -0.18, 0.16, 0.5, 0.86]), PAPER2 = soft(['#8c7050', '#ac9070', '#ccb492', '#e4d2b2', '#f4e8d0', '#ffffff'], '#44321f', TH), HIDE = soft(['#4a2430', '#6a3240', '#8c4650', '#b0626a', '#d8909a', '#f8ccd0'], '#28101a', TH), RIBBON = soft(['#7a1a30', '#a02a40', '#cc4456', '#ec7078', '#ffb0b0', '#ffe4e0'], '#3c0c1a', TH);
const OAK = soft(['#4a2a20', '#6c402c', '#925c3c', '#b87e52', '#dcaa7c', '#fbdcb4'], '#26120e', TH), OAKD = soft(['#321c1a', '#4a2a24', '#663c30', '#845440', '#a8745a', '#d0a488'], '#1c0e0e', TH), VELVET = soft(['#2c3a68', '#3c4e88', '#5468ac', '#788cd0', '#aabaf0', '#e0e8ff'], '#141c3c', TH), PAW = soft(['#6c402c', '#925c3c', '#b87e52', '#dcaa7c', '#fbdcb4', '#fff4dc'], '#2c160e', TH);
const MIST = soft(['#5a6a94', '#7a8cb4', '#a0b2d2', '#c6d4ea', '#e6eefa', '#ffffff'], '#38446a', [-0.5, -0.16, 0.2, 0.56, 0.88]), MIST2 = soft(['#4a5882', '#64769e', '#8496bc', '#a6b8d6', '#ccdaee', '#f0f6ff'], '#2c3658', TH), FLAME = M6(['#e8761c', '#f89a2c', '#ffc04c', '#ffe07c', '#fff6c4', '#ffffff'], '#a8480c');

// ───── お皿の タワー
const STACK = [[24, 3.6, BLUE], [21, 3.2, RED], [23, 3.4, HONEY], [19.6, 3, BLUE], [21.4, 3.2, GREEN], [18.6, 3, RED]];
function plate(cv, S) {
  const dn = S.down, w = S.sway, lean = S.wind * 9 - S.hit * 15 + S.hurt * 8;
  const off = (y) => { const k = -y / 60; return [Math.sin(S.t * TAU + k * 3) * 3.4 * k + lean * k * k + dn * 10 * k, y * (1 - dn * 0.24) - S.breath * 0.8 * k]; };
  // 小さな 足（さかさの 湯のみ）
  for (const d of [-1, 1]) { const x = d * (10 + dn * 3) - (d < 0 ? S.hit * 5 : 0); lump(cv, [[x - 6, 0], [x - 6.6, -3.4], [x - 4, -7], [x + 4, -7], [x + 6.6, -3.4], [x + 6, 0]], CHINA, { k: 3 }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(curve([[x - 6.4, -3.2], [x, -2], [x + 6.4, -3.2]], 4), 0.7, BLUE); }
  // お皿を 下から 1まいずつ
  let y = -8; STACK.forEach(([r, h, col], i) => {
    const [ox, oy] = off(y), jog = [0, 1.6, -1.8, 1.2, -1, 1.6][i] + (S.hit ? -i * 0.5 : 0), a = Math.sin(S.t * TAU + i * 0.9) * 0.05 + lean * 0.004 * i + [0, 0.03, -0.05, 0.05, -0.03, 0.04][i], T = at(ox + jog, oy, a, 1);
    slab(cv, T.all([[-r * 0.46, 0.6], [r * 0.46, 0.6], [r * 0.5, -2], [-r * 0.5, -2]]), CHIN2, { r: 0.8, bw: 0.8 });
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-r, -h - 1.6, 1], [-r * 0.6, -h - 2.6], [0, -h - 3], [r * 0.6, -h - 2.6], [r, -h - 1.6, 1], [r * 0.7, -1], [r * 0.4, 0], [-r * 0.4, 0], [-r * 0.7, -1]].map(([x, Y, c]) => [...T([x, Y]), c]), 4), CHINA, { n: 'sphere' });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(T.all([[-r * 0.92, -h - 0.4], [-r * 0.5, -h + 0.9], [0, -h + 1.3], [r * 0.5, -h + 0.9], [r * 0.92, -h - 0.4]]), 5), 0.62, col);
    if (i % 2) for (const k of [-0.56, -0.28, 0, 0.28, 0.56]) dot(cv, ...T([r * k, -1.5 + Math.abs(k) * -0.8]), 0.8, 0.6, col === RED ? '#c84840' : '#3c70c8');
    if (i === 2) { crack(cv, id, T.all([[8, -5.8], [9.6, -3.6], [8.4, -2.4], [10.4, -0.8]]), 0.4, 0.6); }
    y -= h + 1.9;
  });
  // いちばん上: ふかい どんぶりの 顔
  const [hx, hy] = off(-38), H = at(hx + 0.6, hy - 1.6, w * 0.03 + S.wind * 0.16 - S.hit * 0.2 + S.hurt * 0.16 + dn * 0.12, 1);
  { const arm = (d, tool) => { const s = H([d * 17, -11]), r = S.raise + S.wind * 0.2, h = [s[0] + d * (9 + S.breath) - S.hit * (d < 0 ? 5 : 0), mix(s[1] + 13, s[1] - 9, r)], P = curve([s, [s[0] + d * 7, mix(s[1] + 7, s[1] - 1, r)], h], 5); limb(cv, P, P.map(() => 1.7), SILVER, { cast: false });
      const R = at(h[0], h[1], d * mix(0.5, 0.2, r) + w * 0.06, 1); limb(cv, R.all([[0, 5], [0, -6]]), [1.7, 1.3], SILVER); if (tool) { ball(cv, R([0, -11]), 4.4, 6, SILVER); glow(cv, cv.cur)(R([0.6, -10.4]), 2.4, 3.6, '#565c78', 0.5); dot(cv, ...R([-1.6, -13]), 1, 1.6, '#ffffff'); } else { lump(cv, R.all([[-4, -9], [-3, -6], [0, -5], [3, -6], [4, -9], [3.4, -11], [-3.4, -11]]), SILVER, { k: 3 }); for (const x of [-3, 0, 3]) limb(cv, R.all([[x, -10], [x * 1.1, -17]]), [1.05, 0.8], SILVER, { cast: false }); } }; arm(1, true); arm(-1, false); }
  { const inner = cv.part({ ol: 'line' }); cv.ell(...H([0, -21]), 21.4, 5.4, CHIN2, { rot: H.rot, bulge: -0.5, bias: -0.16 }); glow(cv, inner)(H([4, -20]), 12, 3, '#565c84', 0.5, H.rot); }
  // ゆげの かわりに 空っぽの けむり: なし。どんぶりの 中に おちた スプーンの え
  limb(cv, H.all([[9, -20], [17, -33]]), [1.5, 1.9], SILVER);
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-7, -12]); cv.poly(crisp([[-22, -21, 1], [-12, -17.8], [0, -16.6], [12, -17.8], [22, -21, 1], [20, -9], [13, -1], [0, 2], [-13, -1], [-20, -9]].map(([x, Y, k]) => [...H([x, Y]), k]), 5), CHINA, { n: 'sphere', sph: [c[0], c[1], 27, 20] });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(H.all([[-21, -18.6], [-12, -15.4], [0, -14.2], [12, -15.4], [21, -18.6]]), 5), 0.9, BLUE); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(H.all([[-14, -0.6], [0, 0.2], [14, -0.6]]), 5), 0.8, BLUE);
    crack(cv, id, H.all([[16.6, -18], [14.4, -15], [16.4, -12.6], [14.8, -10]]), 0.42, 0.6); glow(cv, id)(H([-13, -10]), 4, 6, '#ffffff', 0.6, 0.3); }
  eyes(cv, S, H, 6.8, -8.4, 6.6, 7.6, { iris: ['#1c3a80', '#4c86d8', '#cfe6ff'], lid: calm(S) ? 0.14 : 0.04, tilt: calm(S) ? -0.16 : 0.18 });
  for (const d of [-1, 1]) { blush(cv, ...H([d * 12.8, -3.4]), 2.6, 1.6, '#ff8a9a', 0.65); lock(cv, H([d * 4, -13]), H([d * 7, calm(S) ? -14.6 : -13]), H([d * 11, calm(S) ? -12.4 : -15]), 0.9, BLUE, { ol: 'none', tip: 0.4, root: false }); }
  if (S.open > 0.25 || S.hit) maw(cv, H, 0, -3.4, 3, 3.8); else ink(cv, curve(H.all([[-2.4, -2.6], [-0.8, -3.4], [0.8, -2.4], [2.6, -3.2]]), 4), '#28407c', 4);
}
const plateFx = (g, S) => { const k = Math.sin(S.t * TAU); for (const [x, y, d] of [[-27, -38, -1], [29, -44, 1], [-28, -20, -1]]) if (S.idle && k * d > 0.3) g.line([[x, y - 3], [x + d * 2.4, y], [x, y + 3]], '#ffffff', 0.7, 3); twinkle([[-18, -64, 2.6, 0.1, '#ffffff'], [24, -30, 2.2, 0.6, '#d4e8ff']])(g, S); if (S.hit) { for (const [x, y, a] of [[-36, -40, 0.4], [-40, -26, -0.5], [-33, -52, 0.9]]) { g.ell(x, y, 5, 2.4, '#ffffff', 1, false, a); g.ell(x, y, 3.2, 1.3, '#9cc0ee', 1, false, a); g.line([[x + 7, y], [x + 14, y - 1]], '#ffffff', 0.8, 3); } } };

// ───── 帳面の ページの 鳥
function page(cv, S) {
  const dn = S.down, f = S.idle ? S.flap : S.wind ? 1.2 : S.hit ? -1.1 : 0.2, w = S.sway, bx = -S.hit * 12 + S.wind * 5 + S.hurt * 6, by = -29 - f * 2 + dn * 18 - S.wind * 5 + S.hit * 2, a = w * 0.03 + S.wind * 0.14 - S.hit * 0.26 + S.hurt * 0.2 + dn * 0.2, T = at(bx, by, a, 1);
  // しっぽ: しおりの リボン 2本
  for (const [d, m, L] of [[-0.5, HONEY, 0.72], [1, RIBBON, 1]]) { const P = curve(T.all([[3, 7], [9 + d * 4 + w, 16 * L], [15 + d * 5 - w * 2, 17 * L + 3], [21 + d * 7 + w, 14 * L + 6], [28 + d * 9 + w * 2, 20 * L + w * 2]]), 6), n = P.length - 1; limb(cv, P, P.map((_, i) => mix(1.4, 2, i / n)), m, { cast: false }); const e = P[n], q = P[n - 3], b = Math.atan2(e[1] - q[1], e[0] - q[0]), E = at(e[0], e[1], b, 1); cv.part({ ol: 'line', cast: false }); cv.poly(E.all([[-1, -2], [5, -2.6], [2.8, 0], [5, 2.6], [-1, 2]]), m, { n: [0, -0.2] }); }
  // つばさ: ページ 3まいずつ（うしろの ページから）。字の 行が ならぶ
  const wing = (d, k) => { const up = f * 11 * (1 - k * 0.16) + (d < 0 ? 0 : 1), X = 35 - k * 4.6, W = (x, y) => T([d * x, y - up * (x / 35) ** 1.25 + Math.sin(x * 0.13 + 0.6) * 2.4 - k * 2.6 + 3]), m = k === 0 ? PAPER2 : PAPER, L = [], dz = -k * 1.4;
    for (let i = 0; i <= 8; i++) L.push([...W(1 + (X - 1) * i / 8, -11 - i * 0.4 + dz), i === 8 ? 1 : 0]); L.push([...W(X + 1.6, -2 + dz), 0]); const E = [[X + 0.6, 7], [X * 0.8, 9.6], [X * 0.6, 7.4], [X * 0.4, 10], [X * 0.2, 8], [1, 9]]; for (const [x, y] of E) L.push([...W(x, y + dz), y > 9 && x > 2 ? 1 : 0]);
    const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp(L, 3), m, { n: [d * 0.12 - f * 0.08 * d, -0.1 - f * 0.1], bias: k === 2 ? 0.08 : k ? -0.06 : -0.2 }); glow(cv, id)(W(5, 0), 8, 12, '#8c6c48', 0.34); glow(cv, id)(W(X * 0.72, -6), 9, 4, '#ffffff', 0.5, -d * 0.2);
    if (k === 2) { for (let r = 0; r < 5; r++) { const y = -7.6 + r * 3.1, n = r === 4 ? 0.52 : 0.92 - (r % 2) * 0.08, P = []; for (let i = 0; i <= 14; i++) P.push(W(6 + (X * n - 6) * i / 14, y + dz + (i % 2 ? 0.34 : -0.3))); ink(cv, P, r === 4 ? '#a05a48' : '#7c5c48', 2.6); } cv.crease([W(5, -9), W(5, 7)].map((p) => p), 0.4, 0.3, { parts: [id] });
      { const p = W(X * 0.86, 3); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 2.6, 2.4, RED, { bulge: 0.1 }); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 1.6, 1.4, PAPER, { bulge: 0 }); } }
    // ページの かどが めくれる
    if (k === 2) { cv.part({ ol: 'line', cast: true }); cv.poly([W(X, -11 - 3.2 + dz), W(X - 6.4, -13.6 + dz), W(X - 4.6, -8 + dz)], PAPER2, { n: [d * 0.3, -0.4] }); } };
  for (const k of [0, 1, 2]) for (const d of [1, -1]) wing(d, k);
  // 背表紙の からだ
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape(T.all([[0, -12], [5.6, -9], [7, 0], [5, 9], [0, 13], [-5, 9], [-7, 0], [-5.6, -9]]), 5), HIDE, { n: 'sphere' }); texture(cv, id, 'fur', 0.1, { s: 1.4 }); for (const y of [-3, 2.4, 7.4]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve(T.all([[-7, y - 1], [0, y + 1], [7, y - 1]]), 4), 0.75, gold); } }
  // 折り紙の 頭: くちばしは 左むき
  const H = at(...T([-3, -16]), a * 0.7 + S.hurt * 0.12 - S.hit * 0.1, 1);
  { const cr = (x, y, X, Y, r) => { cv.part({ ol: 'line', cast: false }); cv.poly(H.all([[x - r, y], [X, Y], [x + r, y + 1]]), PAPER2, { n: [-0.2, -0.3] }); }; cr(4, -9, 11 - w, -20 - S.ear, 3); cr(0, -10, 3 - w, -22 - S.ear, 3); }
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-4, -5]); cv.poly(crisp([[-11, -5], [-7, -12], [1, -14, 1], [9, -10], [13, -2, 1], [9, 7], [0, 10], [-8, 7]].map(([x, y, k]) => [...H([x, y]), k]), 4), PAPER, { n: 'sphere', sph: [c[0], c[1], 17, 16] }); cv.crease(H.all([[1, -14], [2, -6]]), 0.4, -0.24, { parts: [id] }); cv.crease(H.all([[13, -2], [7, 1], [3, 8]]), 0.4, -0.2, { parts: [id] }); for (const y of [-11, -9]) cv.crease(H.all([[4 + (y + 11), y + 1.6], [9 + (y + 11) * 0.5, y + 3.6]]), 0.36, -0.44, { parts: [id] }); }
  eyes(cv, S, at(...H([-2.6, -2]), H.rot, 1), 5.4, 0, 6, 7.4, { iris: ['#4a2430', '#a85a5c', '#ffd8c8'], lid: calm(S) ? 0.1 : 0.02, tilt: calm(S) ? 0 : 0.2 }); for (const d of [-1, 1]) blush(cv, ...H([-2.6 + d * 9, 3.4]), 2.2, 1.3, '#ff8a7a', 0.6);
  { const o = S.open * 3.4; if (o > 0.8) { cv.part({ ol: 'line', cast: false }); cv.poly(H.all([[-5.4, 3.4], [-12, 5.4 + o], [0.4, 5.2]]), HONEY, { n: [0, 0.3], bias: -0.2 }); } const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-6.6, 1.6], [-2.6, 0.2], [1.6, 2.2], [0.2, 5.4], [-15, 5.2 - o * 0.4, 1]].map(([x, y, k]) => [...H([x, y]), k]), 4), HONEY, { n: 'sphere' }); cv.crease(H.all([[-2.6, 0.6], [-14, 5]]), 0.36, 0.3, { parts: [id] }); }
}
const leafP = (g, x, y, a, k = 1) => { const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]; for (let i = -3; i <= 3; i++) g.line([q(-3.4, i * 0.8), q(3.4, i * 0.8)], '#fff4d8', 1, 3); for (const v of [-1.4, 0.2, 1.8]) g.line([q(-2.2, v), q(2, v)], '#8c7050', 0.9, 1.4); };
const pageFx = (g, S) => { if (S.hit) for (const [x, y, a] of [[-44, -26, 0.5], [-40, -44, -0.6], [-48, -36, 1.1], [-36, -14, 0.2]]) leafP(g, x, y, a, 1.1); else if (!S.down) for (const [x, y, p] of [[-31, -8, 0], [32, -4, 0.5]]) { const q = (S.t + p) % 1; leafP(g, x + Math.sin(q * TAU) * 3, y - 6 + q * 6, Math.sin(q * TAU) * 0.6, 0.7); } if (S.wind) for (const d of [-1, 1]) for (const k of [0, 5]) g.line(curve([[d * (18 + k), -6 + k * 0.6], [d * (27 + k), -9 + k * 0.6], [d * (34 + k), -14 + k * 0.6]], 5), '#ffffff', 0.7, 3); };

// ───── だれも すわらない いす: 4つ足で 走る
function chair(cv, S) {
  const dn = S.down, r = S.idle ? S.sway : 0, bx = -S.hit * 13 + S.wind * 6 + S.hurt * 5, up = S.breath * 1.2 + S.hit * 6 - S.wind * 3 - dn * 9, a = r * 0.02 + S.wind * 0.12 - S.hit * 0.16 + S.hurt * 0.12 + dn * 0.12, T = at(bx, -21 - up, a, 1);
  // 足: 走る 時は 前と うしろに のびる
  const leg = (x, back, k) => { const h = T([x, 3]), d = x < 0 ? -1 : 1, run = S.hit ? (d < 0 ? -11 : 10) * (back ? 0.7 : 1) : S.wind ? d * -2 : 0, lift = S.idle ? Math.max(0, Math.sin((S.t + k) * TAU)) * 2.4 : S.hit ? (back ? 6 : 2) : 0, f = [x * 1.12 + bx * 0.5 + run + dn * d * 7, -3 - lift - (back ? 2.4 : 0)], m = back ? OAKD : OAK, kn = [mix(h[0], f[0], 0.5) + d * (2.6 + S.hit), mix(h[1], f[1], 0.42)], P = curve([h, kn, [f[0], f[1] - 2]], 6), n = P.length - 1;
    limb(cv, P, P.map((_, i) => mix(4.2, 2.3, i / n) + Math.exp(-(((i / n) - 0.46) ** 2) * 60) * 0.9), m); cv.crease([[kn[0] - 3, kn[1] + 0.6], [kn[0] + 3, kn[1] - 0.2]], 0.5, -0.34, { parts: [cv.cur] });
    lump(cv, [[f[0] - 5.4, f[1] + 3], [f[0] - 5.8, f[1]], [f[0] - 2, f[1] - 3], [f[0] + 3, f[1] - 2.6], [f[0] + 5, f[1] + 0.4], [f[0] + 4.6, f[1] + 3]], back ? OAK : PAW, { k: 3 }); for (const q of [-2.4, 0.6]) cv.crease([[f[0] + q, f[1] + 0.8], [f[0] + q - 0.2, f[1] + 3]], 0.4, -0.5, { parts: [cv.cur] }); };
  leg(-11, true, 0.5); leg(12, true, 0);
  // しっぽ（クッションの ふさ）
  { const s = T([17, -2]), P = curve([s, [s[0] + 6, s[1] - 2 - S.sway2], [s[0] + 10, s[1] - 9 - S.sway2 * 2]], 5); limb(cv, P, 1.1 && P.map(() => 1.1), gold); const e = P[P.length - 1], E = at(e[0], e[1], 0.4 + S.sway2 * 0.2, 1); lump(cv, E.all([[-2, -1], [-3.4, -5], [-4.2, -9], [-1.6, -10], [0, -9.4], [1.8, -10], [4.2, -9], [3.4, -5], [2, -1]]), HONEY, { k: 3 }); for (const x of [-1.6, 0, 1.6]) cv.crease(E.all([[x * 0.6, -3], [x * 1.3, -9]]), 0.4, -0.4, { parts: [cv.cur] }); ball(cv, e, 2.2, null, gold); }
  // 背もたれ = 顔。すこし うしろへ たおれる
  const H = at(...T([1 + S.wind * 2, -17]), a * 0.8 + r * 0.02 + S.hurt * 0.06, 1);
  for (const d of [-1, 1]) { const P = H.all([[d * 15, 15], [d * 16.4, 0], [d * 17.4, -18]]); limb(cv, curve(P, 5), curve(P, 5).map((_, i, L) => mix(2.8, 2.3, i / (L.length - 1))), OAK); ball(cv, H([d * 17.6, -20.6 - S.ear * 0.8]), 3.4, 3.6, gold); dot(cv, ...H([d * 17.6 - 1, -21.8 - S.ear * 0.8]), 0.9, 0.9, '#fffbe0'); }
  { const id = cv.part({ ol: 'line', cast: true }), c = H([-6, -10]); cv.poly(crisp([[-16, 9, 1], [-17, -5], [-15.6, -15, 1], [-9, -16.4], [-4.6, -21], [0, -22.6], [4.6, -21], [9, -16.4], [15.6, -15, 1], [17, -5], [16, 9, 1], [8, 10.6], [-8, 10.6]].map(([x, y, k]) => [...H([x, y]), k]), 5), OAK, { n: 'sphere', sph: [c[0], c[1], 30, 30] }); texture(cv, id, 'fur', 0.16, { s: 1.4, a: 1.55 });
    const pad = cv.part({ ol: 'line', cast: false }), q = H([-5, -7]); cv.poly(shape(H.all([[-12.6, 6], [-13.4, -5], [-11, -12], [0, -14.6], [11, -12], [13.4, -5], [12.6, 6], [0, 7.6]]), 5), VELVET, { n: 'sphere', sph: [q[0], q[1], 21, 18] }); texture(cv, pad, 'fur', 0.08, { s: 1.1 });
    cv.part({ ol: 'soft', cast: false }); for (const [x, y] of [[-12.6, -9], [12.6, -9], [-13.6, 2], [13.6, 2], [0, -16.6]]) dot(cv, ...H([x, y]), 0.8, 0.8, '#ffe08a');
    // 背の かざり: 小さな ハートの すかし
    { const h = cv.part({ ol: 'soft', cast: false }); cv.poly(shape(H.all([[0, -16.4], [-2.6, -18.6], [-1.4, -20.2], [0, -19], [1.4, -20.2], [2.6, -18.6]]), 3), M6(['#1c0e0e', '#2a1614', '#3a201c', '#4a2a24', '#663c30', '#845440']), { n: [0, 0.3] }); void h; } }
  eyes(cv, S, H, 6, -4, 6.8, 8, { iris: ['#6a3a10', '#c8842c', '#fff0b0'], lid: calm(S) ? 0.2 : 0.04, tilt: calm(S) ? -0.2 : 0.2 }); for (const d of [-1, 1]) { blush(cv, ...H([d * 10, 1.6]), 2.4, 1.4, '#ff8ab0', 0.6); }
  if (S.open > 0.25 || S.hit) maw(cv, H, 0, 1.6, 3.2, 4); else ink(cv, curve(H.all([[-2.4, 4], [0, 2.8], [2.4, 4]]), 4), '#1a2248', 4);
  // すわる ところ（だれの あとも ない ふかふかの クッション）
  { const id = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[-19, -1, 1], [-16, -7], [16, -7], [19, -1, 1], [20, 3.4, 1], [-20, 3.4, 1]].map(([x, y, k]) => [...T([x, y]), k]), 4), OAK, { n: [0, -0.4] }); texture(cv, id, 'fur', 0.12, { s: 1.4, a: 0 });
    const c = lump(cv, T.all([[-17, -2.6], [-15, -8.4], [-6, -10.4], [6, -10.4], [15, -8.4], [17, -2.6], [9, -0.4], [-9, -0.4]]), VELVET, { k: 5 }); glow(cv, c)(T([-6, -8]), 8, 1.8, '#c8d4ff', 0.5); for (const [x, y] of [[-7, -5.4], [7, -5.4], [0, -3.4]]) { cv.crease(curve(T.all([[x - 3, y - 0.6], [x, y + 0.5], [x + 3, y - 0.6]]), 4), 0.5, -0.34, { parts: [c] }); dot(cv, ...T([x, y]), 0.9, 0.7, '#ffe08a'); }
    slab(cv, T.all([[-20.6, -1], [20.6, -1], [19.4, 4.4], [8, 3.6], [0, 5.6], [-8, 3.6], [-19.4, 4.4]]), OAK, { r: 1, bw: 1.3 }); for (const x of [-12, -4, 4, 12]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...T([x, 1.2]), 1, 1, gold); } }
  leg(-17, false, 0); leg(17, false, 0.5);
}
const chairFx = (g, S) => { if (S.hit) { for (const [x, y, r] of [[20, -4, 4.6], [28, -3, 3.6], [34, -5, 2.6]]) g.ell(x, y, r, r * 0.8, '#cdbfae', 0.7, true); for (const y of [-34, -26, -16]) g.line([[22, y], [38, y - 1]], '#ffffff', 0.75, 3); } if (S.wind) for (const x of [-20, 24]) g.ell(x, -2, 4, 2.4, '#cdbfae', 0.6, true); twinkle([[-24, -48, 2.4, 0.2, '#fff0b0'], [25, -52, 2, 0.7, '#ffffff']])(g, S); };

// ───── もやの 子: おなかに 小さな 灯り
function mist(cv, S) {
  const dn = S.down, w = S.sway, w2 = S.sway2, U = pose(S, { h: 54, go: 8, fly: 0 }), sq = 1 - dn * 0.3, fl = S.breath * 2, P = (x, y) => U(x, y * sq - fl * Math.min(1, -y / 20));
  // 足もとに たまる もや
  for (const [x, y, r, q] of [[-20 + w, -4, 9, 4.6], [19 - w, -4, 10, 4.6], [-8, -3, 9, 4], [9 + w, -3, 9, 4]]) ball(cv, [x + U(0, 0)[0], y], r, q, MIST2, { ol: 'soft' });
  // しっぽ・うしろの もくもく
  lock(cv, P(10, -10), P(25 + w, -8), P(29 + w2 * 2, -20 - w), 5, MIST2, { ol: 'line', tip: 0.16, root: false });
  // からだ: しずくを さかさに した 形。ふちは もくもく
  { const id = cv.part({ ol: 'line' }), c = P(-6, -30), L = [[-17, -3], [-22, -9], [-19, -15], [-23, -22], [-21, -30], [-24, -37], [-18, -45], [-12, -48], [-7, -54], [1, -55], [8, -52], [14, -48], [20, -43], [22, -35], [20, -28], [23, -21], [19, -14], [22, -8], [16, -3], [8, -1], [0, -3], [-8, -1]].map(([x, y], i) => P(x + Math.sin(S.t * TAU + i) * 0.8, y)); cv.poly(shape(L, 4), MIST, { n: 'sphere', sph: [c[0], c[1], 34, 38] });
    glow(cv, id)(P(0, -17), 17, 14, '#ffc868', 0.42); glow(cv, id)(P(0, -17), 10, 9, '#ffe8a0', 0.6);
    for (const [x, y, r, d] of [[-16, -42, 5, 1], [15, -40, 5, -1], [-17, -26, 4, 1], [17, -24, 4, -1], [-3, -49, 4, 1], [-14, -10, 4, 1], [14, -9, 4, -1]]) { const l = []; for (let i = 0; i <= 8; i++) { const an = (d > 0 ? 0.3 : Math.PI - 0.3) + d * i * 0.34; l.push(P(x + Math.cos(an) * r, y + Math.sin(an) * r)); } cv.crease(l, 0.7, -0.24, { parts: [id] }); }
    glow(cv, id)(P(-10, -46), 7, 4, '#ffffff', 0.7, -0.6); }
  // 頭の くるんと した もや
  { const s = P(2, -53), L = []; for (let i = 0; i <= 14; i++) { const q = i / 14, an = -1.4 + q * 5, r = 6.4 * (1 - q * 0.66); L.push([s[0] + 1 + w * q + Math.cos(an) * r - 1, s[1] - 7 + Math.sin(an) * r + 1]); } limb(cv, L.reverse(), L.map((_, i) => mix(1.1, 2.5, i / 14)), MIST, { cast: false }); }
  // 灯り: 小さな ともしび
  { const p = P(0, -17 + S.hit * -2), k = 1 + S.breath * 0.1 + S.wind * 0.3 + S.hit * 0.5 - dn * 0.4, T = at(p[0], p[1], w * 0.08, k); cv.part({ ol: 'soft', cast: false }); cv.poly(crisp([[0, -7.4, 1], [3, -3], [4, 1], [2.4, 4.4], [0, 5], [-2.4, 4.4], [-4, 1], [-3, -3]].map(([x, y, c]) => [...T([x, y]), c]), 4), FLAME, { n: 'sphere' }); dot(cv, ...T([0, 1.6]), 1.7 * k, 2.3 * k, '#ffffff'); }
  // 顔
  const H = at(...P(-2, -36), a0(S), 1); eyes(cv, S, H, 7, 0, 6.6, 8, { iris: ['#283a78', '#5a78c8', '#ffe8a8'], lid: calm(S) ? 0.16 : 0.02, tilt: calm(S) ? -0.14 : 0.1 }); for (const d of [-1, 1]) blush(cv, ...H([d * 12.4, 5]), 2.8, 1.6, '#ff9ab0', 0.65);
  if (S.open > 0.25 || S.hit) maw(cv, H, 0, 5.4, 2.8, 3.6); else ink(cv, curve(H.all([[-1.8, 6.4], [0, 7.4], [1.8, 6.4]]), 4), '#38446a', 4);
  // 灯りを だく 手
  for (const d of [-1, 1]) { const r = S.raise + S.wind * 0.2, s = P(d * 18, -26), h = P(mix(d * 7, d * 23, r) - S.hit * 4, mix(-11, -40, r)), Q = curve([s, [mix(s[0], h[0], 0.5) + d * 5, mix(s[1], h[1], 0.5) + 3], h], 5); limb(cv, Q, Q.map((_, i) => mix(3.6, 3.3, i / (Q.length - 1))), MIST); ball(cv, h, 3.9, 3.7, MIST, { cast: false }); if (r < 0.2) glow(cv, cv.cur)([h[0] - d * 1.4, h[1] - 1.6], 2.6, 2.2, '#ffdc90', 0.7); }
}
const a0 = (S) => S.sway * 0.03 + S.wind * 0.1 - S.hit * 0.12 + S.hurt * 0.14 + S.down * 0.12;
const mistFx = (g, S) => { const x = -S.hit * 8 + S.wind * 4; if (!S.down) { g.ell(x, -18 - S.breath, 20, 17, '#ffcf70', 0.16 + S.breath * 0.05 + S.wind * 0.1 + S.hit * 0.14, true); g.ell(x, -18 - S.breath, 9, 8, '#fff0b0', 0.22 + S.hit * 0.2, true); } for (const [X, y, r, p] of [[-28, -6, 9, 0], [27, -7, 10, 0.4], [-30, -24, 5, 0.7], [30, -30, 5, 0.2]]) g.ell(X + Math.sin((S.t + p) * TAU) * 2, y, r, r * 0.5, '#dce8fa', 0.32, true); rise(g, S, [[-18, -22, 0.1], [16, -26, 0.5], [2, -50, 0.8]], ['#ffe08a', '#fff4c8'], 16, 1.5); if (S.hit) for (const [X, y, r] of [[-34, -34, 7], [-40, -22, 5.6], [-35, -46, 5]]) { g.ell(X, y, r, r * 0.76, '#e8f0ff', 0.8, true); g.ell(X, y, r * 0.3, r * 0.3, '#ffe08a', 1); } };

const sh = (w, a = 0.36) => (g) => g.ell(0, 0.2, w, 2, '#141022', a, true);
export const C14D = {
  c14d_m_plate: big([40, 38], 1, { pad: [9, 5], kind: 'cast', paint: feet(plate), under: sh(18), over: plateFx }),
  c14d_m_page: big([46, 34], 1, { pad: [7, 3], kind: 'dash', paint: feet(page), under: sh(16, 0.26), over: pageFx }),
  c14d_m_chair: big([38, 34], 1, { pad: [8, 4], kind: 'dash', paint: feet(chair), under: (g, S) => g.ell(-S.hit * 6, 0.2, 22 + S.hit * 6, 2, '#141022', 0.36, true), over: chairFx }),
  c14d_m_mist: big([40, 34], 1, { pad: [7, 4], kind: 'cast', paint: feet(mist), under: sh(22, 0.24), over: mistFx }),
};
