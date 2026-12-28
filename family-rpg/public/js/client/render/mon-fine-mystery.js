// 謎解きの扉「脱出ゲーム」の 番人 5体（はじめから こまかい 絵 res 8。前むき）。登録は mon-fine.js
//   ざひょう … 1ドット = 2マス。x = 0 が まんなか、y = 0 が 足もと（上が マイナス）
//   mys_g1 … 古い洋館: 頭が 大きな 錠前の 執事（鍵の 剣と 燭台）   mys_g2 … 海の底の研究所: 潜水服の 巨人（胸の 水槽に 光る くらげ）
//   mys_g3 … 止まった時計塔: 目が 止まった 時計の 真ちゅうの ふくろう   mys_g4 … 王の墓: 金の 棺（てんびんと 砂の 腕）
//   mys_g5 … 空の牢獄: 胸が 鳥かごの 看守（くさりと 灯）
import { boss, M6, shape, curve, at, ink, dot, mix, ouch, body, lump, limb, slab, rnd, crack, grain, folds } from './mon-fine-mystery-kit.js';
import { scaledFx, ball, sheen, rivet, fist, DARK } from './mon-fine-d2-kit.js';
import { gear, clock } from './mon-fine-d1-kit.js';
import { soft } from './mon-fine-d3.js';

const TAU = Math.PI * 2;
export const rad = (n, l) => Array.from({ length: n }, (_, i) => { const q = Math.min(0.9999, i / (n - 1)) * (l.length - 1), k = Math.floor(q); return mix(l[k], l[k + 1], q - k); });
export const tubeOf = (cv, l, r, m, o) => { const Q = curve(l, 6); return limb(cv, Q, rad(Q.length, r), m, o); };
export const GOLD = M6(['#5a3a10', '#8a5f1c', '#b8872c', '#dcb04a', '#f8e08a', '#fffbe4'], '#341f08', [-0.36, -0.02, 0.34, 0.68, 0.92]);
export const BRASS = M6(['#3c260e', '#644218', '#8c6026', '#b48236', '#dcb062', '#fff0c0'], '#241406', [-0.36, -0.02, 0.34, 0.68, 0.92]);
export const IRON = M6(['#1c2028', '#2e343e', '#444c58', '#606a78', '#8c98a8', '#d8e2ec'], '#101318', [-0.36, -0.02, 0.34, 0.7, 0.93]);
export const GLOVE = soft(['#8a8698', '#b4b0c0', '#d8d5e0', '#f0eef4', '#ffffff', '#ffffff'], '#3a3448');
export const INKY = M6(['#040308', '#07060e', '#0b0a16', '#121020', '#1c1a2e', '#34304e'], '#020104');
export const flat = (c) => M6([c, c, c, c, c, c], c);
export const glowDot = (cv, p, rx, ry, c0, c1, c2) => { dot(cv, p[0], p[1], rx, ry, c0); dot(cv, p[0], p[1], rx * 0.7, ry * 0.72, c1); dot(cv, p[0] - rx * 0.1, p[1] - ry * 0.12, rx * 0.36, ry * 0.4, c2); };
// ひじを まげた 腕: 肩 a → 手 b。bend … ひじの でっぱり
export const elbow = (a, b, bend) => { const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / L * bend, y + (b[0] - a[0]) / L * bend]; };
export const sw3 = (S, a, b, c) => { const t = S.swing < 0 ? b : c, k = Math.abs(S.swing); return a.map((v, i) => mix(v, t[i], k)); };

// ───── ★1 錠前の 執事 ─────
const COAT = soft(['#100c18', '#1a1424', '#271f36', '#382e4c', '#54486c', '#8c80a8'], '#07050c'), COATD = soft(['#0b0812', '#120e1a', '#1b1628', '#282038', '#3c3352', '#605678'], '#050409');
const VEST = soft(['#380c18', '#561424', '#7a1e32', '#9e2e44', '#c84e60', '#f0909a'], '#1c060c'), SHIRT = soft(['#8c8694', '#b8b2bc', '#dcd8dc', '#f4f1f0', '#ffffff', '#ffffff'], '#443c4c');
const FLAME = ['#ff9a2c', '#ffd45a', '#fff8d8'];
function key(cv, T, m) { // 大きな 鍵（T(0,0) … にぎり。上が さき）
  limb(cv, T.all([[0, 8], [0, -96]]), 3.6, m); const s = cv.cur; crack(cv, s, T.all([[1, 4], [1, -92]]), 0.5, 0.3);
  for (const [y, w, h] of [[-90, 25, 10], [-74, 18, 9], [-60, 22, 8]]) slab(cv, T.all([[2, y - h / 2], [w, y - h / 2], [w, y + h / 2], [2, y + h / 2]]), m, { r: 1, bw: 2.4 });
  slab(cv, T.all([[12, -88], [18, -88], [18, -80], [12, -80]]), DARK, { r: 1, bw: 1, cast: false });
  ball(cv, T([0, -98]), 5.4, 5.4, m); for (const y of [-52, -46, -12]) limb(cv, T.all([[-6, y], [6, y]]), 2.4, m, { cast: false });
  for (const [x, y] of [[0, 28], [-10, 15], [10, 15]]) { ball(cv, T([x, y]), 9.6, 9.6, m); ball(cv, T([x, y]), 4.6, 4.6, INKY, { cast: false, ol: 'soft' }); }
}
function lockButler(cv, S) {
  const U = body(S, { dn: 34, y1: 90, wd: 6, br: 1, y0: 20 }), A = (l) => U.all(l), up = Math.max(0, -S.swing), hit = Math.max(0, S.swing);
  // 燕尾（うしろの すそ）
  for (const s of [-1, 1]) { const w = S.sway * 3 * s; const i = lump(cv, [...A([[s * 6, -112], [s * 30, -108]]), [s * 36 + w, -62], [s * 34 + w * 1.6, -26], [s * 25 + w * 1.8, -14], [s * 12 + w, -34]], COATD, { k: 4 }); folds(cv, i, [[[s * 22, -96], [s * 26 + w * 0.6, -60], [s * 25 + w, -24]]], 0.9); }
  // 足
  for (const s of [-1, 1]) { const f = s * (17 + S.down * 9) + (s < 0 ? -S.hit * 9 : S.hit * 7), k = [s * (15 + S.down * 14) - S.hit * 2, U(0, -46)[1]]; const L = tubeOf(cv, [U(s * 11, -92), k, [f, -10]], [11, 8.4, 6.6], COATD); crack(cv, L, [[k[0] + 2, k[1] - 20], [k[0] + 1, k[1]], [f + 1, -14]], 0.6, 0.3); lump(cv, [[f - 11 + s * 3, 0], [f - 11 + s * 3, -7], [f - 4, -13], [f + 6, -13], [f + 11 + s * 3, -6], [f + 12 + s * 3, 0]], DARK); crack(cv, cv.cur, [[f - 9 + s * 3, -3], [f + 10 + s * 3, -3]], 0.5, 0.4); }
  const armR = () => { // 右手（みぎがわ）… 燭台
    const sh = U(27, -146), h = sw3(S, [54, -112], [50, -126], [60, -104]), H = U(...h), e = elbow(sh, H, -9); tubeOf(cv, [sh, e, H], [12, 9.4, 7.4], COAT); crack(cv, cv.cur, [sh, e, H], 0.6, 0.3);
    const T = at(H[0], H[1], 0.06 + S.sway * 0.02 + S.hurt * 0.2 + S.down * 0.3, 1); limb(cv, T.all([[0, 14], [0, -26]]), 2.6, GOLD); limb(cv, T.all([[-7, 14], [7, 14]]), 2.4, GOLD);
    limb(cv, curve(T.all([[-20, -34], [-17, -22], [0, -18], [17, -22], [20, -34]]), 6), 2, GOLD);
    for (const [x, y] of [[-20, -34], [0, -30], [20, -34]]) { limb(cv, T.all([[x - 5, y], [x + 5, y]]), 2, GOLD, { cast: false }); slab(cv, T.all([[x - 3.4, y - 13], [x + 3.4, y - 13], [x + 3.4, y - 1], [x - 3.4, y - 1]]), SHIRT, { r: 1.2, bw: 1.8, cast: false }); if (!S.down) flameAt(cv, T([x, y - 20]), S.sway2 * 1.4 + (x ? Math.sign(x) * S.sway * 0.8 : 0), 1); }
    limb(cv, [[mix(e[0], H[0], 0.72), mix(e[1], H[1], 0.72)], H], 8.6, SHIRT, { cast: false }); fist(cv, H, 7.6, GLOVE);
  };
  const armL = () => { // 左手（ひだりがわ）… 鍵の 剣
    const sh = U(-27, -146), [hx, hy, a] = sw3(S, [-55, -100, -0.24], [-48, -160, 0.7], [-66, -92, -1.5]), H = U(hx, hy + S.down * 26), e = elbow(sh, H, up ? 13 : 9); tubeOf(cv, [sh, e, H], [12, 9.4, 7.4], COAT); crack(cv, cv.cur, [sh, e, H], 0.6, 0.3); key(cv, at(H[0], H[1], a - S.down * 0.6 + S.sway * 0.015, 1, 1), GOLD); limb(cv, [[mix(e[0], H[0], 0.72), mix(e[1], H[1], 0.72)], H], 8.6, SHIRT, { cast: false }); fist(cv, H, 7.8, GLOVE, { d: -1 });
  };
  if (!hit) armL(); armR();
  // 胴
  { const b = lump(cv, A([[0, -160], [22, -157], [33, -146], [31, -124], [24, -104], [27, -88], [14, -78], [0, -84], [-14, -78], [-27, -88], [-24, -104], [-31, -124], [-33, -146], [-22, -157]]), COAT, { k: 4, sph: [...U(-6, -128), 42, 50] }); folds(cv, b, [A([[25, -150], [22, -124], [20, -100]]), A([[-25, -148], [-23, -124], [-20, -98]])], 0.7);
    slab(cv, A([[-14, -157], [14, -157], [15, -120], [9, -92], [0, -86], [-9, -92], [-15, -120]]), VEST, { r: 3, bw: 3, clip: b }); const v = cv.cur; crack(cv, v, A([[0, -134], [0, -88]]), 0.6, 0.5); slab(cv, A([[-10, -160], [10, -160], [0, -128]]), SHIRT, { r: 1, bw: 1.6, cast: false }); for (const y of [-120, -109, -98]) rivet(cv, U(0, y), 2, GOLD);
    for (const s of [-1, 1]) { slab(cv, A([[s * 8, -161], [s * 21, -156], [s * 20, -136], [s * 9, -112], [s * 13, -134]]), COATD, { r: 1.4, bw: 2 }); lump(cv, A([[0, -153], [s * 11, -159], [s * 13, -152], [s * 10, -146]]), VEST, { k: 3, cast: false }); } ball(cv, U(0, -152.6), 3, 3, GOLD, { cast: false });
    tubeOf(cv, A([[3, -109], [12, -103], [21, -110]]), [0.9, 0.9], GOLD, { cast: false, ol: 'soft' }); ball(cv, U(22, -111), 3, 3, GOLD, { cast: false }); }
  // 腰の 鍵たば
  { const o = U(-20, -88), k = S.sway * 0.18; limb(cv, Array.from({ length: 17 }, (_, i) => [o[0] + Math.cos(i / 16 * TAU) * 7, o[1] + 7 + Math.sin(i / 16 * TAU) * 7]), 1.2, IRON, { cast: false }); for (const [a, c] of [[0.5, GOLD], [0.1, IRON], [-0.34, BRASS]]) { const T = at(o[0], o[1] + 13, a + k, 0.8); limb(cv, T.all([[0, 0], [0, 20]]), 1.5, c, { cast: false }); ball(cv, T([0, 2]), 3.6, 3.6, c, { cast: false }); limb(cv, T.all([[0, 18], [5, 18]]), 1.4, c, { cast: false }); limb(cv, T.all([[0, 14], [4, 14]]), 1.2, c, { cast: false }); } }
  if (hit) armL();
  // 頭（錠前）
  { const H = at(...U(0, -160 + S.down * 7), S.hurt * 0.16 - S.hit * 0.08 + S.wind * 0.07 + S.down * 0.22, 1), op = S.raise * 2 + up * 3; slab(cv, H.all([[-10, -6], [10, -6], [12, 4], [-12, 4]]), SHIRT, { r: 2, bw: 2 });
    const g = tubeOf(cv, H.all([[-18, -44 - op], [-19, -60 - op], [-12, -73 - op], [0, -77 - op], [12, -73 - op], [19, -60 - op], [18, -44 - op]]), [5.4, 5.4], IRON); sheen(cv, g, H.all([[-15.6, -52 - op], [-14, -64 - op], [-6, -72 - op]]), M6(['#a8b4c4', '#c8d4e0', '#e4ecf4', '#ffffff', '#ffffff', '#ffffff']), 1.1);
    slab(cv, H.all([[-30, -50], [30, -50], [34, -30], [27, -6], [0, -1], [-27, -6], [-34, -30]]), BRASS, { r: 7, bw: 6 }); const f = slab(cv, H.all([[-23, -44], [23, -44], [26, -29], [20, -11], [0, -7], [-20, -11], [-26, -29]]), GOLD, { r: 5, bw: 2.4, cast: false });
    for (const s of [-1, 1]) { rivet(cv, H([s * 27, -44]), 2, IRON); rivet(cv, H([s * 24, -9]), 2, IRON); crack(cv, f, curve(H.all([[s * 21, -39], [s * 15, -36], [s * 19, -29], [s * 13, -25]]), 5), 0.6, 0.4); crack(cv, f, curve(H.all([[s * 19, -17], [s * 13, -16], [s * 9, -11]]), 5), 0.6, 0.4); }
    // 鍵穴の 顔: 奥で 光る 目
    const hole = [...Array.from({ length: 13 }, (_, i) => { const a = Math.PI * 0.82 + i / 12 * Math.PI * 1.36; return [Math.cos(a) * 10, -30 + Math.sin(a) * 10]; }), [7.4, -11.6], [-7.4, -11.6]]; lump(cv, H.all(hole), INKY, { raw: true, cast: false }); const ey = H([0, -30]);
    if (S.shut) ink(cv, curve([[ey[0] - 6, ey[1]], [ey[0], ey[1] + 2.4], [ey[0] + 6, ey[1]]], 5), '#ffb040', 3); else if (S.hurt) ouch(cv, ey[0], ey[1], 5.4, 1, '#ffd060', 3); else { const q = 1 + S.hit * 0.24 + S.wind * 0.1; glowDot(cv, ey, 6.6 * q, 5.6 * q, '#c8501a', '#ffa830', '#fff4c0'); dot(cv, ey[0], ey[1], 1.3, 4.8 * q, '#2a0a06'); } }
}
export function flameAt(cv, f, w, s) { for (const [k0, c] of [[1, FLAME[0]], [0.68, FLAME[1]], [0.36, FLAME[2]]]) { const k = k0 * s; cv.part({ ol: 'none', cast: false }); cv.poly(shape([[f[0] - 4 * k, f[1] + 3 * s], [f[0] - 2.6 * k + w * 0.4, f[1] - 4 * k], [f[0] + w, f[1] - 11 * k], [f[0] + 3 * k, f[1] - 3 * k], [f[0] + 4 * k, f[1] + 3 * s], [f[0], f[1] + 6 * k]], 4), flat(c), { n: [0, 0] }); } }
const butlerFx = (g, S) => { const y = S.wind * 6 + S.down * 40; g.ell(0, -190 + y, 24, 22, '#ffb040', S.down ? 0.04 : 0.13 + S.wind * 0.14 + S.hit * 0.14, true); if (!S.down) for (const [x, q] of [[36, -166], [56, -164], [76, -168]]) g.ell(x, q + y, 15, 15, '#ffc860', 0.2 + S.sway * 0.05, true); if (S.hit) g.line(curve([[-40, -196], [-104, -168], [-122, -96], [-104, -44]], 8), '#fff0b0', 0.7 * S.hit, 5); };

// ───── ★2 潜水服の 巨人 ─────
const COP = M6(['#3e1c12', '#6a321e', '#98502e', '#c47844', '#eeb07a', '#fff0d4'], '#220e08', [-0.36, -0.02, 0.34, 0.68, 0.92]), CANV = soft(['#2a3028', '#3e463a', '#585f4c', '#777e64', '#a0a684', '#d4d8b8'], '#161a14'), RUB = soft(['#0c1418', '#16222a', '#22333e', '#334956', '#507080', '#8cb0bc'], '#060a0c');
const WATER = soft(['#06283a', '#0a3e54', '#10586e', '#1c7a8c', '#3caab0', '#a4f0e8'], '#041820'), GREEN = M6(['#1a3c2c', '#285a3e', '#3e7c54', '#5ca070', '#8cc894', '#c8f0c4'], '#0e2218');
function diver(cv, S) {
  const U = body(S, { dn: 30, y1: 90, wd: 6, br: 1.4, y0: 22 }), A = (l) => U.all(l), hit = Math.max(0, S.swing), up = Math.max(0, -S.swing);
  // せなかの ボンベと くだ
  for (const s of [-1, 1]) { slab(cv, A([[s * 20, -178], [s * 42, -178], [s * 44, -104], [s * 20, -104]]), IRON, { r: 9, bw: 7 }); for (const y of [-160, -124]) limb(cv, A([[s * 20, y], [s * 43.4, y]]), 2.4, COP, { cast: false }); ball(cv, U(s * 32, -182), 5, 5, COP); }
  // 足
  for (const s of [-1, 1]) { const f = s * (27 + S.down * 5) + (s < 0 ? -S.hit * 9 : S.hit * 6), k = U(s * 28, -46); const l = tubeOf(cv, [U(s * 20, -84), k, [f, -18]], [19, 17, 15], CANV); for (const q of [0.35, 0.62, 0.86]) crack(cv, l, curve([[mix(k[0], f, q) - 15, mix(k[1], -18, q) - 6], [mix(k[0], f, q), mix(k[1], -18, q)], [mix(k[0], f, q) + 15, mix(k[1], -18, q) - 5]], 4), 0.8, 0.36); limb(cv, [[f - 15, -21], [f + 15, -21]], 3.4, COP); slab(cv, [[f - 19 + s * 2, 0], [f - 19 + s * 2, -11], [f - 11, -18], [f + 11, -18], [f + 19 + s * 2, -11], [f + 19 + s * 2, 0]], IRON, { r: 4, bw: 4 }); for (const x of [-11, 0, 11]) rivet(cv, [f + x + s * 2, -5], 1.6, COP); }
  // もりの 腕（左）・大きな 手（右）
  const arm = (s) => {
    const sh = U(s * 41, -148), h = s < 0 ? sw3(S, [-70, -88], [-66, -138], [-86, -92]) : sw3(S, [70, -86], [74, -104], [60, -98]), H = U(h[0], h[1] + S.down * 22), e = elbow(sh, H, s < 0 ? 15 : -15), l = tubeOf(cv, [sh, e, H], [17, 15.4, 12], CANV);
    for (const q of [0.3, 0.55, 0.8]) { const p = [mix(sh[0], H[0], q) + s * 6, mix(sh[1], H[1], q)]; crack(cv, l, curve([[p[0] - 13, p[1] + 3], [p[0], p[1] + 6], [p[0] + 13, p[1] + 1]], 4), 0.8, 0.34); }
    const w = [mix(e[0], H[0], 0.72), mix(e[1], H[1], 0.72)];
    { const T = at(w[0], w[1], Math.atan2(H[1] - w[1], H[0] - w[0]) + Math.PI / 2, 1); limb(cv, T.all([[-13, 0], [13, 0]]), 3.6, COP, { cast: false }); }
    if (s < 0) { const T = at(H[0], H[1], sw3(S, [-0.34], [0.5], [-1.5])[0] - S.down * 0.6, 1); ball(cv, H, 13, 12, RUB); slab(cv, T.all([[-10, 6], [10, 6], [14, -8], [7, -16], [-7, -16], [-14, -8]]), COP, { r: 4, bw: 4 }); for (const [x, L] of [[-9, 38], [0, 50], [9, 38]]) { limb(cv, T.all([[x * 0.7, -12], [x, -L]]), 2.6, IRON); slab(cv, T.all([[x, -L - 15], [x + 5.4, -L + 1], [x, -L - 3], [x - 5.4, -L + 1]]), IRON, { r: 0.4, bw: 2 }); } limb(cv, T.all([[-10, -30], [10, -30]]), 2.2, COP, { cast: false }); }
    else { ball(cv, H, 14, 13, RUB); for (const [x, y, a] of [[-9, 7, 0.24], [0, 10, 0], [9, 7, -0.24]]) { const T = at(H[0] + x, H[1] + y, a + up * 0.3, 1); limb(cv, curve(T.all([[0, 0], [2, 9], [-1, 17]]), 4), rad(9, [5.4, 5, 3.4]), RUB, { cast: false }); } limb(cv, curve([[H[0] - 10, H[1] - 3], [H[0] - 19, H[1] + 3], [H[0] - 18, H[1] + 12]], 4), rad(9, [5, 4.6, 3.2]), RUB, { cast: false }); }
  };
  arm(1); if (!hit) arm(-1);
  // 胴
  { const b = lump(cv, A([[0, -172], [30, -169], [46, -152], [48, -120], [41, -88], [28, -72], [0, -68], [-28, -72], [-41, -88], [-48, -120], [-46, -152], [-30, -169]]), CANV, { k: 4, sph: [...U(-10, -128), 60, 62], tex: grain(4, 0.07, 5, U, 0.6) }); folds(cv, b, [A([[40, -140], [42, -112], [34, -86]]), A([[-40, -142], [-43, -112], [-35, -86]])], 0.9);
    // 重りの 帯
    limb(cv, curve(A([[-42, -86], [0, -76], [42, -86]]), 6), 5.4, RUB); for (const x of [-30, -11, 11, 30]) slab(cv, A([[x - 7, -90 + Math.abs(x) * -0.06], [x + 7, -90 + Math.abs(x) * -0.06], [x + 7, -72 - Math.abs(x) * 0.1], [x - 7, -72 - Math.abs(x) * 0.1]]), IRON, { r: 1.6, bw: 2.4 });
    // 胸の 水槽（光る くらげ）
    const c = U(0, -122); ball(cv, c, 27, 27, COP); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3; rivet(cv, [c[0] + Math.cos(a) * 23.6, c[1] + Math.sin(a) * 23.6], 1.8, GOLD); } const w = ball(cv, c, 20, 20, WATER, { cast: false }), jy = c[1] - 4 + S.breath * 1.4, bl = 1 + S.flap * 0.06;
    for (let i = -2; i <= 2; i++) { cv.part({ ol: 'none', clip: w, cast: false }); const X = c[0] + i * 3.6; cv.stroke(curve([[X, jy + 2], [X + S.sway * 2 + i, jy + 9], [X - S.sway2 * 2.4 + i * 1.4, jy + 17]], 5), rad(11, [1.5, 1.2, 0.5]), flat(i % 2 ? '#8cf4e4' : '#d8fff4'), { n: [0, 0] }); }
    cv.part({ ol: 'soft', clip: w, cast: false }); cv.poly(shape([[c[0] - 11 * bl, jy + 3], [c[0] - 9 * bl, jy - 7], [c[0], jy - 11.6], [c[0] + 9 * bl, jy - 7], [c[0] + 11 * bl, jy + 3], [c[0] + 5, jy + 1.4], [c[0], jy + 4], [c[0] - 5, jy + 1.4]], 4), soft(['#2ca0a0', '#48c8bc', '#80ecd8', '#c0fff0', '#ffffff', '#ffffff'], '#167070'), { n: 'sphere' });
    cv.part({ ol: 'none', clip: w, cast: false }); cv.poly(shape([[c[0] - 15, c[1] - 6], [c[0] - 9, c[1] - 15], [c[0] - 5, c[1] - 15.6], [c[0] - 11, c[1] - 6], [c[0] - 13, c[1] + 2]], 3), flat('#c8f8f4'), { n: [0, 0] }); }
  // くだ（胸 → かぶと）
  for (const s of [-1, 1]) { const Q = A([[s * 24, -132], [s * 42, -146], [s * 45, -172], [s * 28, -186]]), h = tubeOf(cv, Q, [4.4, 4.4], RUB), C = curve(Q, 6); for (let i = 2; i < C.length - 1; i += 2) crack(cv, h, [[C[i][0] - 4, C[i][1] - 2], [C[i][0] + 4, C[i][1] + 2]], 0.6, 0.4); }
  if (hit) arm(-1);
  // かぶと
  { const H = at(...U(0, -166 + S.down * 8), S.hurt * 0.12 - S.hit * 0.06 + S.down * 0.16, 1); slab(cv, H.all([[-34, -4], [34, -4], [38, 8], [-38, 8]]), COP, { r: 4, bw: 4 }); for (const x of [-28, -14, 0, 14, 28]) rivet(cv, H([x, 2]), 2, GOLD); const h = ball(cv, H([0, -30]), 33, 32, COP, { bulge: 1 }); sheen(cv, h, H.all([[-24, -34], [-19, -48], [-8, -57]]), M6(['#f8d0a4', '#ffe0c0', '#fff0dc', '#ffffff', '#ffffff', '#ffffff']), 2); limb(cv, H.all([[0, -61], [0, -66]]), 5, IRON); ball(cv, H([0, -68]), 6.4, 4, COP);
    for (const s of [-1, 1]) { ball(cv, H([s * 29.4, -30]), 5.4, 10, COP); ball(cv, H([s * 30.6, -30]), 3.2, 7, WATER, { cast: false }); }
    const m = H([0, -28]); ball(cv, m, 21, 19, IRON); ball(cv, m, 17, 15.4, INKY, { cast: false }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39; rivet(cv, [m[0] + Math.cos(a) * 19, m[1] + Math.sin(a) * 17.2], 1.5, GOLD); }
    // 奥の 光る 目
    for (const [x, y, r] of [[-7, -1, 4.6], [7, -1, 4.6], [0, 7, 2.6]]) { const p = H([x, -28 + y]); if (S.shut) ink(cv, [[p[0] - r, p[1]], [p[0] + r, p[1]]], '#4adcc8', 2); else if (S.hurt) { if (y < 0) ouch(cv, p[0], p[1], r, Math.sign(x), '#7af4e0', 3); } else { const q = 1 + S.hit * 0.2 + S.wind * 0.1; glowDot(cv, p, r * q, r * q, '#0e7a80', '#4ae8d0', '#f0fffc'); } }
    limb(cv, H.all([[0, -44], [0, -12]]), 1.3, IRON, { cast: false });
    // ふじつぼ・海そう
    for (const [x, y, r] of [[21, -50, 4.4], [26, -43, 3], [15, -56, 2.8]]) { ball(cv, H([x, y]), r, r * 0.9, CANV, { cast: false }); ball(cv, H([x, y - 0.6]), r * 0.4, r * 0.36, INKY, { cast: false, ol: 'none' }); }
    for (const [x, L, k] of [[-27, 22, 1], [-31, 15, 0.7]]) tubeOf(cv, [H([x, -16]), H([x - 4 + S.sway * 2 * k, -16 + L * 0.5]), H([x - 1 + S.sway2 * 3 * k, -16 + L])], [2.6, 2.4, 0.6], GREEN, { cast: false }); }
}
const diverFx = (g, S) => { const y = S.wind * 6 + S.down * 32; g.ell(0, -122 + y, 32, 32, '#4af0dc', 0.12 + S.sway * 0.04 + S.wind * 0.12, true); g.ell(0, -196 + y, 24, 21, '#4af0dc', S.down ? 0.03 : 0.1, true); for (const [x, p, r] of [[42, 0, 3], [46, 0.3, 2.2], [39, 0.55, 3.6], [-42, 0.15, 2.6], [-46, 0.7, 3.2]]) { const q = (S.t + p) % 1; if (S.down) break; const X = x + Math.sin((q + p) * 9) * 4, Y = -188 - q * 40, a = 0.8 * Math.sin(q * Math.PI); g.ell(X, Y, r, r, '#c8fff8', a * 0.4); g.ell(X - r * 0.3, Y - r * 0.3, r * 0.34, r * 0.34, '#ffffff', a); } if (S.hit) for (let i = 0; i < 3; i++) g.line([[-92 - i * 4, -108 + i * 15], [-126, -108 + i * 15]], '#d0fff8', 0.6 * S.hit, 4); };

// ───── ★3 時計の 目の ふくろう ─────
const SLT = soft(['#141a2a', '#1e283e', '#2c3a56', '#40516f', '#627694', '#a4b8cc'], '#0a0e18'), BRW = M6(['#2c1a0c', '#4a2e14', '#6c4820', '#906632', '#bc9050', '#f0d090'], '#180e06', [-0.36, -0.02, 0.34, 0.68, 0.92]), FACEW = M6(['#a89c84', '#c8bca0', '#e4dac0', '#f6f0de', '#ffffff', '#ffffff'], '#5a4a34');
export const plume = (cv, p, a, L, w, m, rim) => { const T = at(p[0], p[1], a, 1), i = slab(cv, T.all([[-w * 0.7, 0], [w * 0.7, 0], [w, L * 0.6], [w * 0.5, L * 0.92], [0, L], [-w * 0.5, L * 0.92], [-w, L * 0.6]]), m, { r: 1.4, bw: 2.2 }); crack(cv, i, T.all([[0, 3], [0, L - 3]]), 0.5, 0.4); if (rim) rivet(cv, T([0, L * 0.72]), w * 0.2, rim); return i; };
function clockOwl(cv, S) {
  const U = body(S, { dn: 26, y1: 80, wd: 6, br: 1.2, y0: 40 }), A = (l) => U.all(l), rot = S.t * TAU / 12 + S.wind * 0.3 + S.hit * 0.6, sp = S.wind * 0.5 + S.hit * 0.9 + S.flap * 0.045 - S.down * 0.3;
  // つばさ（針の 羽。広げる）
  for (const s of [-1, 1]) {
    const sh = U(s * 40, -140), arm = 0.42 - sp * 0.62 + S.hurt * 0.1, e = [sh[0] + s * Math.cos(arm) * 38, sh[1] + Math.sin(arm) * 38 - 4];
    for (let i = 6; i >= 0; i--) { const u = i / 6, p = [mix(e[0], sh[0], u), mix(e[1], sh[1], u) + 2], a = s * (-(1.02 + sp * 0.75) * (1 - u) - 0.16); plume(cv, p, a, mix(84, 56, u), mix(8, 9.6, u), i % 2 ? SLT : BRW, i % 2 ? BRASS : GOLD); }
    for (let i = 4; i >= 0; i--) { const u = i / 4, p = [mix(e[0], sh[0], u), mix(e[1], sh[1], u) + 1]; plume(cv, p, s * (-(0.9 + sp * 0.7) * (1 - u) - 0.1), mix(40, 32, u), 8.4, SLT); }
    limb(cv, [sh, [mix(sh[0], e[0], 0.5), mix(sh[1], e[1], 0.5) - 3], e], [11, 9.4, 7.4], BRASS); for (const u of [0.24, 0.5, 0.76]) rivet(cv, [mix(sh[0], e[0], u), mix(sh[1], e[1], u) - 2.6 * Math.sin(u * 3.1)], 2.2, IRON); gear(cv, e, 11, { n: 9, m: GOLD, hub: IRON, rot: rot * s, depth: 0.22 });
  }
  // 尾羽
  for (const x of [-18, 18, -9, 9, 0]) plume(cv, U(x * 0.8, -52), -x * 0.012, 38, 8, Math.abs(x) === 9 ? BRW : SLT);
  // とまり木（止まった 大歯車）
  slab(cv, [[-52, -1], [52, -1], [47, -11], [-47, -11]], IRON, { r: 1.6, bw: 2.6 }); for (const x of [-42, 42]) rivet(cv, [x, -6], 2, BRASS);
  for (const [x, r, n, m, h] of [[-27, 16, 11, IRON, BRASS], [27, 16, 11, IRON, BRASS], [0, 17, 12, GOLD, IRON]]) gear(cv, [x, -20], r, { n, m, hub: h, hole: '#2e343e', rot: 0.13, depth: 0.16 });
  limb(cv, [[-46, -37], [46, -37]], 4.4, BRASS); for (const x of [-46, 46]) ball(cv, [x, -37], 6, 6, GOLD);
  // 胴
  { lump(cv, A([[0, -170], [30, -162], [47, -134], [49, -100], [40, -66], [22, -48], [0, -43], [-22, -48], [-40, -66], [-49, -100], [-47, -134], [-30, -162]]), SLT, { k: 5, sph: [...U(-12, -118), 62, 70] });
    for (let r = 0; r < 6; r++) { const y = -146 + r * 15, hw = [36, 42, 45, 43, 36, 25][r], n = [6, 7, 8, 7, 6, 4][r]; for (let i = 0; i < n; i++) { const x = mix(-hw, hw, (i + 0.5) / n); if (Math.abs(x) < 23 && y > -128 && y < -62) continue; slab(cv, A([[x - 5.4, y - 6], [x + 5.4, y - 6], [x + 5.6, y + 4], [x, y + 11], [x - 5.6, y + 4]]), (i + r) % 3 ? SLT : BRW, { r: 2, bw: 2, cast: false }); } }
    // 腹の 窓（止まった 振り子）
    slab(cv, A([[-22, -126], [0, -136], [22, -126], [23, -68], [0, -60], [-23, -68]]), BRASS, { r: 6, bw: 4 }); slab(cv, A([[-15, -121], [0, -128], [15, -121], [16, -73], [0, -67], [-16, -73]]), INKY, { r: 5, bw: 2, cast: false }); gear(cv, U(7, -112), 10, { n: 9, m: BRW, hub: IRON, rot, depth: 0.2, cast: false }); gear(cv, U(-8, -103), 7.4, { n: 8, m: BRASS, hub: IRON, rot: -rot * 1.3, depth: 0.22, cast: false }); const a = 0.36 + S.hurt * 0.2 - S.hit * 0.6, o = U(0, -120), q = [o[0] + Math.sin(a) * 40, o[1] + Math.cos(a) * 40]; limb(cv, [o, q], 1.4, GOLD, { cast: false }); ball(cv, q, 7, 7, GOLD, { cast: false }); ball(cv, q, 3.8, 3.8, BRASS, { cast: false, ol: 'soft' }); }
  // 足と つめ
  for (const s of [-1, 1]) { const f = [s * 19, -37]; tubeOf(cv, [U(s * 18, -62), [s * 19, -48], f], [9, 7.4, 6], BRW); for (const x of [-10, 0, 10]) tubeOf(cv, [f, [f[0] + x * 0.9, -40], [f[0] + x * 1.25, -30], [f[0] + x * 1.2, -22]], [5, 4.6, 3.4, 0.7], x ? BRASS : GOLD, { cast: false }); }
  // 頭
  { const H = at(...U(0, -160 + S.down * 9), S.hurt * 0.2 + S.sway * 0.03 - S.hit * 0.06 + S.wind * 0.12 + S.down * 0.2, 1); lump(cv, H.all([[0, -56], [26, -56], [44, -42], [48, -20], [38, 2], [18, 13], [0, 16], [-18, 13], [-38, 2], [-48, -20], [-44, -42], [-26, -56]]), SLT, { k: 5, sph: [...H([-12, -28]), 56, 46] });
    // 耳 … 時計の 針
    for (const s of [-1, 1]) { const T = at(...H([s * 29, -48]), H.rot + s * (0.5 + S.ear * 0.05 + S.wind * 0.16), 1); slab(cv, T.all([[-5, 6], [5, 6], [8, -14], [0, -42], [-8, -14]]), s < 0 ? GOLD : BRASS, { r: 1, bw: 3 }); crack(cv, cv.cur, T.all([[0, 2], [0, -34]]), 0.6, 0.5); ball(cv, T([0, -10]), 3, 3, DARK, { cast: false, ol: 'soft' }); }
    for (const x of [-16, 16, -8, 8, 0]) plume(cv, H([x, -58]), -x * 0.016, 21, 6, Math.abs(x) === 8 ? BRW : SLT);
    // 目 … 止まった 時計（左右で ちがう 時刻）
    for (const s of [-1, 1]) {
      const p = H([s * 21, -21]), r = 21.6, q = 1 + S.hit * 0.3 + S.wind * 0.2; ball(cv, p, r + 2.4, r + 2.4, BRW);
      if (S.shut) { ball(cv, p, r, r, BRASS); crack(cv, cv.cur, curve([[p[0] - r * 0.7, p[1] + 2], [p[0], p[1] + 8], [p[0] + r * 0.7, p[1] + 2]], 6), 1, 0.7); } else { clock(cv, p, r, { rim: GOLD, face: FACEW, h: s < 0 ? -1.05 : 0.9, m: s < 0 ? 0.35 : -2.2, cast: false }); if (S.hurt) ouch(cv, p[0], p[1], 8, s, '#a83a10', 4); else glowDot(cv, p, 6 * q, 6 * q, '#a83a10', '#ff9a30', '#fff4c8'); }
      const by = -5 - S.wind * 3 - S.hit * 2; slab(cv, H.all([[s * 3, -28 - by * 0.4], [s * 24, -43 - by * 0.2], [s * 45, -47], [s * 46, -38], [s * 24, -34 - by * 0.4], [s * 6, -21 - by * 0.4]]), BRW, { r: 2, bw: 2.4 });
    }
    // くちばし
    const o = S.open * 8; if (o > 1) lump(cv, H.all([[-6, -8], [6, -8], [5, 6 + o * 0.7], [0, 11 + o], [-5, 6 + o * 0.7]]), BRW, { k: 3 }); slab(cv, H.all([[0, -19], [8, -8], [5, 4], [0, 14], [-5, 4], [-8, -8]]), GOLD, { r: 1.6, bw: 3.4 }); crack(cv, cv.cur, H.all([[0, -16], [0, 9]]), 0.5, 0.3); }
}
const owlFx = (g, S) => { const y = S.wind * 6 + S.down * 32; for (const s of [-1, 1]) g.ell(s * 21, -181 + y, 13, 13, '#ffb040', S.shut ? 0 : 0.2 + S.wind * 0.2 + S.hit * 0.2, true); const n = 12; if (S.hit || S.wind) { const k = S.hit || S.wind * 0.7; for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.2, r = S.hit ? 96 : 78; g.star(Math.cos(a) * r, -120 + Math.sin(a) * r * 0.9, i % 3 ? 4 : 7, '#ffe08a', 0.9 * k); } } else for (const [x, q, p] of [[-70, -30, 0], [64, -44, 0.4], [-54, -196, 0.7], [72, -182, 0.2]]) g.star(x, q, 4.4 * Math.sin(((S.t + p) % 1) * Math.PI) + 0.4, '#ffe6a0', 0.9); };

// ───── ★4 金の 棺 ─────
const LAP = M6(['#0c1c4a', '#142c6e', '#1e4496', '#2f66bc', '#5c9ae0', '#c0e4ff'], '#060e28', [-0.36, -0.02, 0.34, 0.68, 0.92]), CARN = M6(['#5a1410', '#8a241a', '#b83c28', '#dc6040', '#f8a080', '#ffe4d4'], '#300806'), SAND = soft(['#7a5a30', '#a07a42', '#c49c5a', '#e0bf7c', '#f6e0aa', '#fff8e0'], '#46301a'), TURQ = M6(['#0c4a4a', '#14706c', '#20988c', '#40c0ac', '#8ce8d4', '#e8fff8'], '#062826');
function coffin(cv, S) {
  const U = body(S, { dn: 30, y1: 110, wd: 5, br: 0.9, y0: 24 }), A = (l) => U.all(l), up = Math.max(0, -S.swing), R = rnd(5);
  // 砂の 腕（うしろから。上の 2本）
  for (const s of [-1, 1]) {
    const sh = U(s * 40, -128), e = [s * (76 + S.wind * 5 - S.hit * 4) + S.sway * 2 * s, -150 - S.wind * 24 + S.hit * 26 + S.sway2 * 3 + S.down * 60], h = [s * (92 - S.wind * 8 - S.hit * 10) + S.sway2 * 3, -190 - S.wind * 22 + S.hit * 66 + S.sway * 4 + S.down * 110]; tubeOf(cv, [sh, e, h], [15, 11, 9], SAND, { tex: grain(3 + s, 0.12, 5) });
    for (const [a, L] of [[-0.7, 15], [-0.2, 20], [0.3, 19], [0.8, 14]]) { const T = at(h[0], h[1], s * (a * (1 - S.hit * 0.3) + 0.24 + S.hit * 2.3) + S.sway * 0.04, 1); tubeOf(cv, T.all([[0, 2], [s * a * 3, -L * 0.5], [0, -L]]), [5, 4.2, 1.2], SAND, { cast: false, tex: grain(8, 0.1, 4) }); } ball(cv, h, 9.6, 9, SAND, { cast: false, tex: grain(6, 0.12, 4) });
  }
  // 砂の 山
  { const q = []; for (let i = 0; i <= 24; i++) { const u = i / 24; q.push([mix(-88, 88, u), -4 - Math.max(0, Math.sin(u * Math.PI)) ** 0.7 * 20 - Math.abs(Math.sin(u * 13)) * 2]); } lump(cv, [...q, [84, 0], [-84, 0]], SAND, { raw: true, tex: grain(3, 0.12, 5) }); }
  // 棺
  const out = [[0, -196], [26, -193], [38, -176], [40, -156], [54, -142], [58, -118], [50, -72], [38, -26], [30, -12], [0, -9], [-30, -12], [-38, -26], [-50, -72], [-58, -118], [-54, -142], [-40, -156], [-38, -176], [-26, -193]];
  lump(cv, A(out.map(([x, y]) => [x * 1.1, y * 1.012])), BRW, { k: 3 }); const b = lump(cv, A(out), GOLD, { k: 3, sph: [...U(-14, -120), 74, 104] });
  // 下半身の 帯（るり・赤・みどりの 石）
  for (let i = 0; i < 6; i++) { const y = -84 + i * 12.6, w = mix(45, 32, i / 5); slab(cv, A([[-w, y], [w, y], [w - 2, y + 7.4], [-w + 2, y + 7.4]]), [LAP, CARN, TURQ][i % 3], { r: 1.4, bw: 1.8, cast: false, clip: b }); for (const x of [-0.66, -0.33, 0, 0.33, 0.66]) limb(cv, A([[x * w, y - 1], [x * w, y + 8]]), 1.5, GOLD, { cast: false }); }
  slab(cv, A([[-8, -90], [8, -90], [7, -16], [-7, -16]]), GOLD, { r: 1.4, bw: 2, cast: false }); for (let i = 0; i < 4; i++) { const T = at(...U(0, -78 + i * 17), 0, 1); if (i % 2) { ball(cv, T([0, 0]), 3.4, 3.4, CARN, { cast: false }); limb(cv, T.all([[-4.6, 6], [4.6, 6]]), 1, BRW, { cast: false }); } else slab(cv, T.all([[0, -5], [4, 0], [0, 5], [-4, 0]]), LAP, { r: 0.6, bw: 1.4, cast: false }); }
  // えりかざり
  for (const [r, m] of [[48, LAP], [40, GOLD], [34, TURQ], [27, GOLD], [21, CARN]]) { const c = U(0, -150); cv.part({ ol: 'soft', cast: false }); cv.poly(Array.from({ length: 21 }, (_, i) => { const a = 0.12 + i / 20 * (Math.PI - 0.24); return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.92]; }), m, { n: 'sphere' }); }
  { const T = at(...U(0, -103), 0, 1.02); for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) plume(cv, T([s * 5, 0]), -s * (1.42 - i * 0.2), 32 - i * 4.4, 3.8, [TURQ, LAP, GOLD, CARN][i]); ball(cv, T([0, -3]), 8.4, 9.6, LAP); crack(cv, cv.cur, T.all([[0, -8], [0, 6]]), 0.6, 0.6); ball(cv, T([0, -14]), 5, 5, CARN); }
  // 下の 腕（金の 手。つえと てんびん）
  const arm = (s) => {
    const sh = U(s * 48, -132), [hx, hy] = s < 0 ? sw3(S, [-40, -88], [-62, -126], [-84, -96]) : sw3(S, [44, -92], [58, -112], [62, -102]), H = U(hx, hy + S.down * 14), e = elbow(sh, H, s < 0 ? 16 : -18);
    if (s < 0) { const T = at(H[0], H[1], mix(-0.14, up ? 0.5 : -0.86, Math.abs(S.swing)) - S.down * 0.5, 1); limb(cv, T.all([[0, Math.min(64, (-4 - H[1]) * 0.9)], [0, -78]]), 3, LAP); for (const y of [-64, -40, -16, 20, 40]) if (H[1] + y < -10) limb(cv, T.all([[-3.4, y], [3.4, y]]), 2, GOLD, { cast: false }); tubeOf(cv, T.all([[0, -76], [-2, -92], [-14, -99], [-22, -90], [-18, -80]]), [3.8, 4.2, 4, 3.4, 1.6], GOLD); ball(cv, T([-11, -89]), 5, 5, CARN, { cast: false }); }
    tubeOf(cv, [sh, e, H], [12, 9, 7.4], GOLD); for (const u of [0.35, 0.8]) { const p = [mix(e[0], H[0], u), mix(e[1], H[1], u)], T = at(p[0], p[1], Math.atan2(H[1] - e[1], H[0] - e[0]) + Math.PI / 2, 1); limb(cv, T.all([[-8.4, 0], [8.4, 0]]), 2.6, u < 0.5 ? LAP : CARN, { cast: false }); }
    if (s > 0) {
      const a = S.sway * 0.09 + S.hurt * 0.4 + S.wind * 0.2 - S.hit * 0.25, T = at(H[0] + 5, H[1] - 26, a, 1); limb(cv, [H, [H[0] + 5, H[1] - 30]], 2.2, GOLD, { cast: false }); limb(cv, T.all([[-30, 0], [30, 0]]), 2.2, GOLD); ball(cv, T([0, -3]), 5, 5, CARN);
      for (const q of [-1, 1]) { const o = T([q * 29, 0]), y = o[1] + 30; for (const x of [-9, 9]) limb(cv, [o, [o[0] + x, y]], 0.7, GOLD, { cast: false, ol: 'soft' }); lump(cv, [[o[0] - 12, y - 1], [o[0] + 12, y - 1], [o[0] + 8, y + 6], [o[0], y + 8], [o[0] - 8, y + 6]], GOLD, { k: 3 }); if (q < 0) ball(cv, [o[0], y - 5], 5.4, 5, CARN, { cast: false }); else tubeOf(cv, [[o[0] - 5, y - 2], [o[0] + 1, y - 9], [o[0] + 8, y - 12]], [2.2, 3, 0.6], TURQ, { cast: false }); }
    }
    fist(cv, H, 7.6, GOLD, { d: s });
  };
  arm(1); arm(-1);
  // 顔（面）と ずきん
  { const H = at(...U(0, -160 + S.down * 3), S.hurt * 0.1 - S.hit * 0.04, 1), n = lump(cv, H.all([[0, -46], [22, -45], [36, -30], [44, 4], [42, 26], [27, 28], [22, 8], [-22, 8], [-27, 28], [-42, 26], [-44, 4], [-36, -30], [-22, -45]]), LAP, { k: 3 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -30 + i * 10; cv.part({ ol: 'none', clip: n, cast: false }); cv.stroke(curve(H.all([[s * 18, y - 6], [s * 34, y - 2], [s * 46, y + 7]]), 4), 2, GOLD); }
    const f = lump(cv, H.all([[0, -36], [19, -34], [25, -16], [22, 4], [12, 16], [0, 20], [-12, 16], [-22, 4], [-25, -16], [-19, -34]]), GOLD, { k: 4, sph: [...H([-6, -12]), 28, 32] }); slab(cv, H.all([[-26, -36], [26, -36], [27, -28], [-27, -28]]), GOLD, { r: 2, bw: 2.4 }); for (const x of [-18, -9, 9, 18]) rivet(cv, H([x, -32]), 2, x % 2 ? CARN : TURQ);
    for (const s of [-1, 1]) { const p = H([s * 11, -11]); limb(cv, curve(H.all([[s * 3, -20], [s * 11, -24], [s * 21, -19]]), 5), rad(11, [1.6, 1.8, 0.8]), LAP, { cast: false, ol: 'none' }); lump(cv, H.all([[s * 3, -10], [s * 10, -16], [s * 19, -13], [s * 24, -10], [s * 17, -6], [s * 9, -6]]), INKY, { k: 3, cast: false }); limb(cv, curve(H.all([[s * 9, -5], [s * 10, 3], [s * 14, 6]]), 4), 1.2, LAP, { cast: false, ol: 'none' }); if (S.shut) ink(cv, [[p[0] - 6, p[1]], [p[0] + 6, p[1]]], '#40e8d0', 2); else if (S.hurt) ouch(cv, p[0], p[1], 4.6, s, '#7afce8', 3); else glowDot(cv, p, 4.8 * (1 + S.hit * 0.3), 3.6 * (1 + S.hit * 0.3), '#0e8a80', '#4af0dc', '#ffffff'); }
    crack(cv, f, H.all([[-2.6, -12], [-3, -1], [0, 1], [3, -1]]), 0.5, 0.4); const o = S.open * 5; if (o > 1.2) lump(cv, H.all([[-7, 7], [0, 6], [7, 7], [5, 9 + o], [0, 11 + o], [-5, 9 + o]]), INKY, { k: 3, cast: false }); else limb(cv, curve(H.all([[-6, 8], [0, 9.4], [6, 8]]), 4), 1.2, BRW, { cast: false, ol: 'none' });
    slab(cv, H.all([[-4.4, 18], [4.4, 18], [5.4, 40], [0, 44], [-5.4, 40]]), LAP, { r: 1.6, bw: 2 }); for (const y of [24, 30, 36]) limb(cv, H.all([[-4.8, y], [4.8, y]]), 1, GOLD, { cast: false, ol: 'none' });
    // ひたいの へび
    tubeOf(cv, H.all([[0, -34], [-1, -42], [5, -48], [2, -57 - S.ear * 1.4]]), [3, 4.6, 4.4, 2.6], TURQ); for (const s of [-1, 1]) dot(cv, ...H([2 + s * 1.8, -57.4 - S.ear * 1.4]), 0.8, 0.8, '#ffe860'); }
  for (let i = 0; i < 10; i++) { const x = (R() - 0.5) * 120, y = -6 - R() * 10; ball(cv, [x, y], 1.6 + R(), 1.2, i % 4 ? SAND : GOLD, { cast: false, ol: 'soft' }); }
}
const coffinFx = (g, S) => { const y = S.wind * 5 + S.down * 32; for (const s of [-1, 1]) g.ell(s * 11, -171 + y, 12, 9, '#4af0dc', S.shut ? 0.03 : 0.2 + S.wind * 0.2 + S.hit * 0.2, true); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const k = (S.t + i / 4 + (s > 0 ? 0.12 : 0)) % 1; if (S.down) break; g.ell(s * (80 + (i - 1.5) * 4), -150 + k * 118, 1.6, 2.4, '#f4d894', 0.9 * (1 - k * 0.8)); } if (S.hit) for (let i = 0; i < 12; i++) g.ell(-96 + i * 17, -12 - (i % 3) * 8, 13, 9, '#e8c887', 0.4 * S.hit, true); };

// ───── ★5 牢獄の 看守 ─────
const RAG = soft(['#0e1220', '#182034', '#26304a', '#384566', '#566894', '#96aed4'], '#070a14'), RAGD = soft(['#0a0d18', '#121828', '#1c243a', '#2a3450', '#3e4c70', '#6a7ea8'], '#05070e'), BONEW = soft(['#6e7488', '#969cb0', '#c0c6d4', '#e2e6ee', '#ffffff', '#ffffff'], '#2a3044');
export const chain = (cv, l, r, m) => { const Q = curve(l, 8); let d = 0, k = 0; for (let i = 1; i < Q.length; i++) { const [a, b] = [Q[i - 1], Q[i]]; d += Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < r * 1.7) continue; d = 0; const t = Math.atan2(b[1] - a[1], b[0] - a[0]); if (k++ % 2) limb(cv, [[b[0] - Math.cos(t) * r, b[1] - Math.sin(t) * r], [b[0] + Math.cos(t) * r, b[1] + Math.sin(t) * r]], r * 0.36, m, { cast: false }); else { ball(cv, b, r * 1.12, r * 0.76, m, { cast: false, rot: t }); ball(cv, b, r * 0.55, r * 0.28, INKY, { cast: false, rot: t, ol: 'none' }); } } };
function jailer(cv, S) {
  const fl = -8 - S.breath * 3 + S.wind * 5 - S.hit * 3 + S.down * 26, U = (x, y) => [x + (S.hurt * 4 - S.hit * 3) * Math.min(1, -y / 120), y + fl], A = (l) => l.map(([x, y]) => U(x, y)), hit = Math.max(0, S.swing), up = Math.max(0, -S.swing);
  // ぼろの マント（下は ちぎれて 雲へ）
  { const w = S.sway * 5, n = 11, q = []; for (let i = 0; i <= n; i++) { const u = i / n; q.push([mix(62, -62, u) + w * (0.6 + 0.4 * Math.sin(i)), -16 - (i % 2 ? 26 : 0) + Math.sin(u * 3.14) * 6 + S.sway2 * (i % 3) * 1.6]); } const b = slab(cv, [...A([[-30, -178], [30, -178], [52, -150], [60, -92]]), ...q.map(([x, y]) => [x, Math.min(-2, y + fl)]), ...A([[-60, -92], [-52, -150]])], RAGD, { r: 2, bw: 5 }); folds(cv, b, [-46, -30, -14, 14, 30, 46].map((x) => [U(x * 0.7, -150), U(x * 0.95, -96), [x * 1.06 + w, -30 + fl]]), 1.1); }
  // 腕と くさり
  const arm = (s) => {
    const sh = U(s * 43, -156), h = s < 0 ? sw3(S, [-74, -96], [-70, -178], [-92, -88]) : sw3(S, [72, -104], [82, -120], [70, -118]), H = [U(...h)[0], U(...h)[1] + S.down * 18], e = elbow(sh, H, s < 0 ? 17 : -17), l = tubeOf(cv, [sh, e, H], [15, 11.6, 9], RAG); folds(cv, l, [[sh, e, H]], 0.8); const w = [mix(e[0], H[0], 0.55), mix(e[1], H[1], 0.55)]; limb(cv, [w, H], [13, 11], IRON); { const T = at(w[0], w[1], Math.atan2(H[1] - w[1], H[0] - w[0]) + Math.PI / 2, 1); limb(cv, T.all([[-13.4, 0], [13.4, 0]]), 2.8, BRASS, { cast: false }); }
    if (s < 0) {
      const b = hit ? [-112, -30 + fl * 0.3] : up ? [-34, -214] : [-80 + S.sway * 5, -30 + S.sway2], B = [b[0], Math.min(-19, b[1] + S.down * 14)], R = 19; chain(cv, [H, [mix(H[0], B[0], 0.5) - 8, mix(H[1], B[1], 0.5) + (up ? -14 : 4)], B], 5, IRON);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, T = at(B[0] + Math.cos(a) * R * 0.86, B[1] + Math.sin(a) * R * 0.86, a + Math.PI / 2, 1); slab(cv, T.all([[-4.4, 2], [0, -9], [4.4, 2]]), IRON, { r: 0.4, bw: 1.8 }); } ball(cv, B, R, R, IRON); crack(cv, cv.cur, curve([[B[0] - 14, B[1] - 4], [B[0], B[1] + 3], [B[0] + 14, B[1] - 6]], 5), 0.7, 0.5); for (const [x, y] of [[-6, -8], [7, 3], [-5, 8]]) rivet(cv, [B[0] + x, B[1] + y], 2.4, BRASS);
    } else {
      const L = [H[0] + 4 + S.sway * 3, H[1] + 25]; chain(cv, [H, [H[0] + 3, H[1] + 12], [L[0], L[1] - 6]], 3, BRASS); slab(cv, [[L[0] - 6, L[1] - 7], [L[0] + 6, L[1] - 7], [L[0] + 13, L[1]], [L[0] - 13, L[1]]], IRON, { r: 1.4, bw: 2 }); slab(cv, [[L[0] - 10, L[1]], [L[0] + 10, L[1]], [L[0] + 12, L[1] + 24], [L[0] - 12, L[1] + 24]], M6(['#3a6ac0', '#5a90dc', '#8cc0f4', '#c0e8ff', '#ffffff', '#ffffff'], '#1c3a74'), { r: 1, bw: 5 }); glowDot(cv, [L[0], L[1] + 13], 6, 8, '#a8dcff', '#e8f8ff', '#ffffff'); for (const x of [-10.6, 0, 10.6]) limb(cv, [[L[0] + x, L[1]], [L[0] + x * 1.12, L[1] + 24]], 1.4, IRON, { cast: false }); slab(cv, [[L[0] - 14, L[1] + 24], [L[0] + 14, L[1] + 24], [L[0] + 11, L[1] + 30], [L[0] - 11, L[1] + 30]], IRON, { r: 1.4, bw: 2 });
    }
    fist(cv, H, 11.4, IRON, { d: s });
  };
  arm(1); if (!hit) arm(-1);
  // 胸の 鳥かご
  { const c = U(0, -116), w = 36, h = 46, bk = lump(cv, shape([[c[0] - w, c[1] + h * 0.66], [c[0] - w, c[1] - h * 0.3], [c[0] - w * 0.62, c[1] - h * 0.86], [c[0], c[1] - h], [c[0] + w * 0.62, c[1] - h * 0.86], [c[0] + w, c[1] - h * 0.3], [c[0] + w, c[1] + h * 0.66], [c[0], c[1] + h * 0.8]], 4), M6(['#060a18', '#0a1428', '#10203e', '#18305a', '#2a5088', '#5a90d0'], '#03050c'), { raw: true, cast: false });
    // かごの 中の 光（とらわれた 小鳥の ような 火）
    const q = [c[0] + S.sway * 4, c[1] + 4 - S.breath * 4]; for (const [k, col] of [[1, '#3a86e0'], [0.72, '#8cd0ff'], [0.4, '#ffffff']]) { cv.part({ ol: 'none', clip: bk, cast: false }); cv.poly(shape([[q[0] - 12 * k, q[1] + 6 * k], [q[0] - 9 * k + S.sway2 * 2, q[1] - 8 * k], [q[0] + S.sway2 * 4, q[1] - 24 * k], [q[0] + 8 * k, q[1] - 8 * k], [q[0] + 12 * k, q[1] + 5 * k], [q[0], q[1] + 13 * k]], 4), flat(col), { n: [0, 0] }); }
    for (const u of [-1, -0.66, -0.3, 0.3, 0.66, 1]) limb(cv, curve([[c[0] + u * w * 0.2, c[1] - h], [c[0] + u * w * 0.86, c[1] - h * 0.7], [c[0] + u * w, c[1] - h * 0.1], [c[0] + u * w, c[1] + h * 0.72]], 5), 2.3, IRON, { cast: false }); for (const [y, k] of [[-0.42, 0.95], [0.16, 1], [0.7, 1.04]]) limb(cv, curve([[c[0] - w * k, c[1] + h * y], [c[0], c[1] + h * y + 6], [c[0] + w * k, c[1] + h * y]], 6), 3.2, y > 0.5 ? BRASS : IRON, { cast: false }); slab(cv, [[c[0] - 8, c[1] + 6], [c[0] + 8, c[1] + 6], [c[0] + 8, c[1] + 22], [c[0] - 8, c[1] + 22]], BRASS, { r: 2, bw: 2.4 }); ball(cv, [c[0], c[1] + 12], 2.4, 2.4, INKY, { cast: false, ol: 'none' }); limb(cv, [[c[0], c[1] + 12], [c[0], c[1] + 18]], 1.2, INKY, { cast: false, ol: 'none' }); }
  // かた
  for (const s of [-1, 1]) { for (const [x, y, a] of [[36, -177, 0.1], [50, -172, 0.6]]) { const T = at(...U(s * x, y), s * a, 1); slab(cv, T.all([[-6, 4], [0, -18], [6, 4]]), IRON, { r: 0.4, bw: 2.4 }); } lump(cv, A([[s * 12, -172], [s * 34, -181], [s * 58, -170], [s * 63, -148], [s * 46, -141], [s * 26, -150]]), IRON, { k: 3 }); crack(cv, cv.cur, curve(A([[s * 20, -160], [s * 42, -160], [s * 58, -152]]), 5), 0.8, 0.5); rivet(cv, U(s * 40, -168), 2.4, BRASS); }
  if (hit) arm(-1);
  // 頭（ずきんと 鉄格子の 面）
  { const H = at(...U(0, -172 + S.down * 6), S.hurt * 0.14 - S.hit * 0.07 + S.wind * 0.05 + S.down * 0.2, 1); lump(cv, H.all([[0, -52], [18, -46], [31, -26], [33, 0], [24, 17], [0, 24], [-24, 17], [-33, 0], [-31, -26], [-18, -46]]), RAG, { k: 4 }); folds(cv, cv.cur, [H.all([[14, -42], [26, -20], [26, 6]]), H.all([[-14, -42], [-26, -20], [-26, 6]])], 0.8); lump(cv, H.all([[0, -38], [16, -32], [24, -14], [22, 4], [12, 15], [0, 18], [-12, 15], [-22, 4], [-24, -14], [-16, -32]]), INKY, { k: 4, cast: false });
    const f = lump(cv, H.all([[0, -28], [13, -25], [19, -12], [16, 4], [8, 14], [0, 17], [-8, 14], [-16, 4], [-19, -12], [-13, -25]]), BONEW, { k: 4 }); for (const s of [-1, 1]) { const p = H([s * 8, -9]); lump(cv, H.all([[s * 2, -7], [s * 7, -15], [s * 15, -14], [s * 15, -6], [s * 8, -2]]), INKY, { k: 3, cast: false }); if (S.shut) ink(cv, [[p[0] - 4, p[1]], [p[0] + 4, p[1]]], '#6ac0ff', 2); else if (S.hurt) ouch(cv, p[0], p[1], 4, s, '#9ad8ff', 3); else glowDot(cv, p, 3.8 * (1 + S.hit * 0.3), 3.4 * (1 + S.hit * 0.3), '#2c6ac8', '#7ad0ff', '#ffffff'); crack(cv, f, H.all([[s * 9, 0], [s * 8, 9]]), 0.6, 0.4); }
    for (const x of [-9.6, -3.2, 3.2, 9.6]) limb(cv, H.all([[x * 1.1, 1], [x, 14 - Math.abs(x) * 0.4]]), 1.3, IRON, { cast: false }); limb(cv, curve(H.all([[-17, 1], [0, 4], [17, 1]]), 5), 2, IRON, { cast: false }); limb(cv, curve(H.all([[-18, -20], [0, -26], [18, -20]]), 5), 2.8, IRON, { cast: false }); limb(cv, H.all([[0, -28], [0, 2]]), 2, IRON, { cast: false }); for (const x of [-12, 0, 12]) rivet(cv, H([x, -23.6 - (x ? 0 : 2)]), 1.7, BRASS); }
}
const jailUn = (g, S) => { for (const [x, y, r, p] of [[-54, -10, 30, 0], [0, -7, 40, 0.3], [54, -11, 30, 0.6], [-28, -20, 26, 0.45], [30, -20, 26, 0.15]]) g.ell(x + Math.sin((S.t + p) * TAU) * 3, y, r, r * 0.36, '#8ea6cc', 0.5, true); };
const jailFx = (g, S) => { const y = -8 - S.breath * 3 + S.wind * 5 + S.down * 26; g.ell(0, -112 + y, 34, 38, '#6ac0ff', 0.13 + S.sway * 0.04 + S.wind * 0.12, true); g.ell(78 + S.sway * 3, -66 + y, 30, 30, '#a0dcff', 0.2 + S.sway2 * 0.04, true); for (const [x, q, r, p] of [[-66, -6, 26, 0.2], [-22, -3, 30, 0.5], [26, -4, 30, 0.8], [68, -7, 26, 0]]) g.ell(x + Math.sin((S.t + p) * TAU) * 4, q, r, r * 0.34, '#c4d4ec', 0.62, true); if (S.hit) g.line(curve([[-60, -200], [-118, -150], [-128, -70]], 8), '#d0ecff', 0.7 * S.hit, 5); };

// 地面の 線で 切れない ように 少し 持ち上げる
export const up = (n, fn) => (cv, S) => { cv.T.ay = -n; fn(cv, S); };
// 戦いの 画面の 上の「だれの 技」の 札に 頭が かくれない ように、まるごと k ばいに 縮める（足もとは そのまま）
export const fit = (k, size, u, kind, pad, paint, fx, un) => boss(size, u, kind, pad, (cv, S) => { cv.T.sx *= k; cv.T.sy *= k; cv.T.r *= k; paint(cv, S); }, fx && scaledFx(fx, k), un && scaledFx(un, k));
export const MYS_GUARD = {
  mys_g1: fit(0.92, [100, 114], 1.34, 'swing', [34, 14], lockButler, butlerFx),
  mys_g2: fit(0.93, [112, 114], 1.3, 'swing', [24, 12], diver, diverFx),
  mys_g3: fit(0.91, [142, 114], 1.28, 'cast', [14, 12], clockOwl, owlFx),
  mys_g4: fit(0.95, [110, 114], 1.3, 'swing', [32, 12], coffin, coffinFx),
  mys_g5: fit(0.92, [116, 114], 1.28, 'swing', [18, 12], up(4, jailer), jailFx, jailUn),
};
