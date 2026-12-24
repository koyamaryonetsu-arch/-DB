// 第5部 第2章 第1幕の 中ボス（第156回）: 湯気の 竜「ノボセ」
//   白くて 長い 湯気の 体・のぼせた 赤い 顔・ふらふら。わるぎは ない
//   ~hot（赤い 湯気を ほっぺと おなかに ためる）・~cold（青い 湯気を ためる。ぶるぶる）・~calm（ちょうどよい 湯で 休む。目が とろん・頭に 湯おけ）。わくは おなじ
import { curve } from './mon-fine-kit.js';
import { C15M, stand, E } from './c15d-kit.js';
import { STM, STW, STC, HOT, COLD, wisp, flush, flame, snow } from './mon-fine-c16a.js';

const { MAW, TON, so } = C15M, LINE = '#2a1a30', TAU = Math.PI * 2;
const WOOD = so(['#8a5228', '#b0743c', '#d89c58', '#f4c484', '#ffe6b8', '#fffaec'], '#4c2a18'), HOOP = so(['#8a6a2c', '#b8923c', '#e4c058', '#ffe48c', '#fff8cc', '#ffffff'], '#4c3618');
const FACE = so(['#b4404c', '#d8605c', '#f48a78', '#ffb4a0', '#ffdcc8', '#fff6ee'], '#6a2038'), BATH = so(['#3a94a8', '#58b8c0', '#88dcd4', '#bcf4e4', '#ecfff6', '#ffffff'], '#246074');
const SOFT = so(['#f0983c', '#ffbc50', '#ffdc78', '#fff0a8', '#fffbe0', '#ffffff'], '#a05024'), ICE = so(['#3c78c4', '#5c9ee4', '#94ccf8', '#c8ecff', '#f2fcff', '#ffffff'], '#24487c');
// とぐろの だんの 色（りんかくは どれも おなじ むらさき。色の さかいに 線が のこらない）
const tint = (...c) => so([...c, c[4]], '#5c4e80'), BEL = tint('#c88c90', '#e2aca0', '#f4c8b4', '#fcdcc8', '#fff0e4'), BELH = tint('#c4502c', '#e47438', '#f89a4c', '#ffb870', '#ffdca8'), BELC = tint('#3c78c4', '#5c9ce0', '#84bef4', '#acd8fc', '#d6f0ff');
const nobose = (v = '') => (cv, S) => {
  const dn = S.down, calm = v === 'calm', hot = v === 'hot', cold = v === 'cold', K = stand(cv, S, { go: 10, rot: 0.4 }), br = S.breath, w = S.sway, puff = hot || cold ? 1 : 0, low = calm || dn, shiver = cold && S.idle ? (S.f % 2 ? 0.8 : -0.8) : 0, M = STM, B2 = hot ? BELH : cold ? BELC : BEL, HN = hot ? HOT : cold ? COLD : STC;
  const hx = (low ? -40 : -34) - S.hit * 14 + S.wind * 12 + w * (v ? 1 : 3) + shiver, hy = (calm ? -72 : dn ? -34 : -108) + br * 1.6 + S.wind * -3 + S.hit * 16;
  // 体 ＝ 1本の 長い くだ。うしろ → 前 → 首の じゅんに かく。おなかは 色の おび、せなかは もこもこ
  const seg = (P, R, side, o = {}) => { const C = curve(P, 8), n = C.length - 1, rr = (i) => { const u = i / n * (R.length - 1), k = Math.min(R.length - 2, Math.floor(u)); return R[k] + (R[k + 1] - R[k]) * (u - k); }, nm = (i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
    const M = o.m || STM, st = o.step || 5; for (let i = o.from ?? 2; i <= n - (o.to ?? 1); i += st) { const [nx, ny] = nm(i), r = rr(i); K.ball(C[i][0] + nx * side * r * 0.82, C[i][1] + ny * side * r * 0.82, r * 0.5, r * 0.46, M, { bias: o.bias || 0 }); }
    const id = K.tube(P, R, M, { root: !!o.root, bias: o.bias || 0 }); const l1 = [], l2 = []; for (let i = 0; i <= n; i++) { const [nx, ny] = nm(i), r = rr(i); l1.push([C[i][0] - nx * side * r * 0.3, C[i][1] - ny * side * r * 0.3]); l2.push([C[i][0] - nx * side * r * 1.4, C[i][1] - ny * side * r * 1.4]); }
    K.poly([...l1, ...l2.reverse()], B2, { ol: 'none', clip: id, cast: false, bias: (o.bias || 0) + 0.06 }, 0); for (let i = 3; i < n - 2; i += 4) { const [ax, ay] = nm(i), [tx, ty] = [-ay, ax], R0 = rr(i), at = (u, z) => [C[i][0] + ax * side * R0 * u + tx * z, C[i][1] + ay * side * R0 * u + ty * z]; for (const [u, z] of [[0.5, 0], [0.06, 4]]) K.crease([at(u + 0.2, z - 2.4), at(u + 0.06, z + 1), at(u - 0.12, z + 1.4), at(u - 0.24, z - 1.6)], 0.9, -0.16, [id]); } // うろこ
    for (let i = 4; i < n - 1; i += 3) K.crease([l1[i], [C[i][0] - nm(i)[0] * side * rr(i) * 0.95, C[i][1] - nm(i)[1] * side * rr(i) * 0.95]], 0.8, -0.18, [id]); return id; };
  // とぐろは 2だん + 首。下の だん ＝ うすい 水色、上の だん ＝ うすい 桃色、首 ＝ 白（だんの あいだに かげ）
  const LO = hot ? tint('#b0787c', '#cc9488', '#e8b49c', '#f8cfb4', '#ffe8d2') : cold ? tint('#5a80c4', '#7ca4de', '#a0c8f2', '#c2e0fa', '#e0f2ff') : tint('#6c80bc', '#88a4d4', '#a8c8ea', '#c6e0f6', '#e2f2fe'), UP = hot ? tint('#bc8480', '#dca48e', '#f4c4a4', '#fddcbe', '#fff0da') : cold ? tint('#7890cc', '#98b4e4', '#bcd6f6', '#d8eafc', '#eef8ff') : tint('#a07cb0', '#c49cc4', '#e2bcd4', '#f4d4e2', '#fdeaf0');
  const shade = (x, y, a, b, k) => { K.glow(x, y, a, b, '#7466a8', k * 0.5); K.glow(x, y - 1, a * 0.94, b * 0.62, '#5c4e94', k * 0.5); };
  // しっぽ（先は 湯気に なって ほどける）
  { const T = [[46, -20], [74, -19], [93, -34 + w], [90, -56 + w * 2], [76, -63 + w * 2.6]]; for (const [x, y, d, h] of [[75, -62, -1, 20], [81, -63, 1, 16]]) wisp(K, x, y + w * 2.4, h, d, 5, HN, w * 1.4, { root: true }); seg(T, [16, 14, 11.6, 8.4, 4], -1, { from: 6, step: 5, m: LO }); }
  // 下の だん（うしろ → 前）
  seg([[60, -34], [40, -48], [0, -52], [-40, -46], [-58, -32]], [15, 15, 15, 15, 15], -1, { bias: -0.2, from: 99, m: LO });
  seg([[-46, -46], [-61, -36], [-55, -23], [-28, -17.6], [6, -17], [38, -17.6], [60, -24], [64, -37], [50, -46]], [12, 14.4, 15.4, 16, 16.2, 16, 15.4, 14, 12], 1, { from: 3, step: 4, to: 3, m: LO });
  shade(0, -28, 50, 10, 0.8);
  // 上の だんの うしろ・首・上の だんの 前
  const ty = dn ? 6 : 0;
  seg([[42, -52 + ty], [22, -65 + ty], [-8, -66 + ty], [-34, -58 + ty], [-42, -50 + ty]], [12, 13, 13, 13, 12], -1, { bias: -0.2, from: 99, m: UP });
  shade(2, -52 + ty, 34, 8, 0.7);
  seg([[-30, -62 + ty], [-44, -53 + ty], [-38, -41 + ty], [-14, -35.6 + ty], [12, -35.6 + ty], [36, -40 + ty], [47, -52 + ty], [47, -62 + ty]], [10.4, 12.4, 13.6, 14, 14, 14, 14, 13.6], 1, { from: 3, step: 4, to: 6, m: UP });
  seg(low ? (dn ? [[47, -44], [42, -60], [12, -66], [hx + 12, hy + 6]] : [[47, -50], [43, -68], [16, -78], [hx + 12, hy + 10]]) : [[47, -50], [48, -72], [32, -89], [8, -93], [hx + 16, hy + 17]], [14, 15, 15, 14.4, 13.4], -1, { from: 5, step: 4, to: 6 });
  for (const [x, y, q] of [[59, -54, 6.4], [35, -50, 6], [53, -46, 7.4], [43, -44, 7.6]]) K.ball(x, y + ty, q, q * 0.88, M, { cast: false }); // 首の つけねの もこもこ
  if (hot && !dn) for (const [x, y, h, a] of [[52, -84, 26, 0.7], [64, -64, 22, 1.1], [90, -60, 30, 0.1]]) flame(K, x, y, h, a, HOT, SOFT, w * 2);
  if (cold && !dn) for (const [x, y, q] of [[58, -88, 12], [66, -64, 9], [84, -74, 13]]) snow(K, x + w * 0.6, y, q, 0.3 + w * 0.05, ICE);
  // 小さな 手
  for (const d of [1, -1]) { const s = low ? [hx + 22 + d * 13, hy + 26] : [hx + 38 + d * -11, hy + 33], a = S.wind ? [-14, -14] : S.hit ? [-22, 4] : hot || cold ? [-13, 1 + d * 2] : calm ? [-8, 5] : [-12, 9 + S.flap * d * 2]; if (dn) continue; K.tube([s, [s[0] + a[0] * 0.5 + 1, s[1] + a[1] * 0.5 + 3], [s[0] + a[0], s[1] + a[1]]], [5.6, 5, 4.6], M, { ol: 'soft', bias: d > 0 ? -0.08 : 0 }); K.ball(s[0] + 1, s[1] - 1, 7.4, 6.6, M, { ol: 'soft', cast: false }); for (const q of [-0.8, 0, 0.8]) K.ball(s[0] + a[0] - 4 + Math.abs(q), s[1] + a[1] + q * 4.4, 2.6, 2.2, B2, { cast: false }); }
  // ───── 頭 ─────
  const H = K.sub(hx, hy, (calm ? 0.04 : v ? 0 : w * 0.07) + S.hit * 0.12 - S.wind * 0.12 + dn * -0.05, 1.12), op = Math.max(S.open, 0);
  // たてがみ（もこもこ）・湯気の 角
  if (hot) for (const [x, y, h, a] of [[14, 18, 24, 2.3], [24, 12, 27, 1.8], [27, 0, 30, 1.3], [22, -10, 30, 0.85], [12, -17, 27, 0.45]]) flame(H, x, y, h, a, HOT, SOFT, w * 2);
  if (cold) for (const [x, y, q, a] of [[34, 14, 10, 0.2], [39, -5, 13, 0], [28, -23, 11, 0.4]]) snow(H, x + w * 0.4, y, q, a + w * 0.04, ICE);
  for (const [x, y, r] of [[14, 20, 8], [24, 15, 9.4], [31, 5, 9], [30, -7, 9.4], [22, -17, 9.4], [10, -22, 8]]) H.ball((x + w * 0.3) * (puff ? 0.8 : 1), y * (puff ? 0.86 : 1), r, r * 0.92, M);
  for (const [x, h, d, b] of [[14, 27, 1, 0], [-5, 24, -1, 0]]) { wisp(H, x, -13, calm ? h * 0.74 : h, d, 5, HN, w * 1.2, { root: true, bias: b }); }
  { const e = H.sub(20, -7, 0.5 + S.ear * 0.1 + (dn || S.hurt ? 0.5 : 0)); e.poly([[-4, 4], [-3, -6], [4, -15], [14, -19 - w], [12, -10], [8, 0], [3, 6]], M, { cast: false }); e.poly([[0, 2], [1, -6], [6, -12], [11, -15 - w], [9, -8], [5, 0]], B2, { ol: 'none', cast: false }); }
  const pf = puff * 3.4; // ためて ふくらむ ほっぺ
  const hd = H.poly([[-32, 7], [-33.6, 0], [-30, -6], [-23, -7.6], [-17, -10], [-10, -19], [2, -23], [14, -19], [21, -7], [20.6, 7 + pf * 0.4], [12, 15.4 + pf], [-4, 17.4 + pf], [-18, 16 + pf * 0.8], [-28, 12.6]], M, { sph: [-6, -4, 30, 24] }, 5);
  H.poly([[-36, 8], [-24, 7], [-12, 9], [2, 12], [18, 9], [16, 26], [-30, 26]], hot ? FACE : cold ? STC : STW, { ol: 'none', clip: hd, cast: false }); // あご
  const rc = cold ? '#7ab4ff' : '#ff5a52', rk = calm ? 0.8 : cold ? 0.8 : 1; flush(H, -9, -1, 25, 11, rk * 0.62, rc); flush(H, 9, 5.4 + pf * 0.4, 8.4 + pf, 6 + pf * 0.7, rk, cold ? '#ff8ab0' : rc); flush(H, -23, 5, 6, 4.4, rk * 0.8, cold ? '#ff8ab0' : rc); // のぼせた 赤い 顔
  for (const q of [-2.8, 0.4, 3.6]) H.ink([[10 + q, 3.6 + pf * 0.4], [8 + q, 8 + pf * 0.4]], 3, cold ? '#e0588c' : '#e0404a', 0);
  for (const [x, y, q] of [[-9, -20, 5], [-1, -23, 6.4], [7, -22, 5.4]]) H.ball(x + w * 0.2, y, q, q * 0.84, M, { cast: false }); // まえがみの もこもこ
  // 鼻・ひげ
  for (const [x, y] of [[-30, -1.8], [-25, -3.6]]) H.ball(x, y, 1.6, 1.2, MAW, { ol: 'none', cast: false }); H.tube([[-30.6, 2], [-37, 2], [-44 - w, -5], [-43 - w * 2, -14], [-37 - w * 2, -15]], [0.7, 1.9, 1.5, 1.1, 0.5], HN, { cast: false }); H.tube([[-22, 2.4], [-21.6, 12], [-14 + w, 22], [-3 + w * 2, 24], [1 + w * 2, 19]], [0.7, 1.9, 1.5, 1.1, 0.5], HN, { cast: false });
  // 口
  if (hot || cold) { if (S.hit || S.hurt) { H.ball(-20, 9, 5, 4.6 + op * 2, MAW); H.ball(-20, 11 + op, 3, 1.8, TON, { ol: 'none', clip: cv.cur, cast: false }); } else H.ink([[-24, 8], [-21, 6.6], [-18.6, 8.2], [-16, 7]], 4, LINE); }
  else if (op > 0.2) { H.poly([[-27, 5], [-18, 7.4], [-6, 7], [-8, 13 + op * 4], [-18, 15 + op * 4], [-25, 10 + op * 2]], MAW); H.ball(-15, 12 + op * 3, 5, 2.4, TON, { ol: 'none', clip: cv.cur, cast: false }); }
  else if (calm) H.ink([[-26, 5], [-22, 9], [-17, 7.6], [-12, 9.4], [-6, 5.4]], 4, LINE);
  else { H.ink([[-27, 5.6], [-22, 8], [-15, 8.4], [-7, 6]], 4, LINE); H.poly([[-19, 8], [-12, 7.8], [-11.6, 13 + br * 0.4], [-15, 15 + br * 0.4], [-18.6, 13.4 + br * 0.4]], TON, { cast: false }); H.crease([[-15.4, 9], [-15.2, 12.6]], 0.6, -0.2, [cv.cur]); }
  // 目: ふだんは のぼせて ぐるぐる・ためる 時は ぎゅっと 上目・~calm は とろん
  const eyes = [[-15.4, -5.4, 9, 10.4, -1], [2, -5.6, 11.6, 12.6, 1]];
  if (calm && !S.hurt) for (const [x, y, a, b] of eyes) { H.ink([[x - a * 0.52, y + 0.4], [x - a * 0.2, y + b * 0.2], [x + a * 0.2, y + b * 0.2], [x + a * 0.52, y + 0.4]], 5, LINE); H.ink([[x + a * 0.5, y + 0.2], [x + a * 0.72, y - 1.4]], 3, LINE, 0); }
  else for (const [x, y, a, b, d] of eyes) E(H, S, x, y, a, b, d, { iris: cold ? ['#1c3c7c', '#3c8ce0', '#c0f0ff'] : ['#6a1c30', '#e05a4a', '#ffd0a0'], lid: v ? 0.06 : 0.36, tilt: v ? 0.1 : -0.16, look: v ? [-0.2, -0.05] : [Math.sin(S.t * TAU) * 0.4, 0.1 + Math.cos(S.t * TAU) * 0.16] });
  if (!v || hot) for (const [x, y, d] of [[-15.6, -13.4, -1], [2.4, -14.6, 1]]) H.ink([[x - 4, y + (d < 0 ? 2 : -0.2)], [x, y - 0.4], [x + 4, y + (d < 0 ? -0.2 : 2)]], 4, '#b45a70');
  // 頭の 湯おけ
  if (calm && !dn) { const O = H.sub(6, -21, 0.1 + w * 0.02); const o = O.poly([[-12, -9], [12, -9], [10.4, 2], [-10.4, 2]], WOOD, { cx: 0.5, cy: 0.5 }, 0); for (const x of [-6.4, -1.4, 3.6, 8]) O.crease([[x * 1.1, -9], [x * 0.92, 2]], 0.6, -0.22, [o]); O.poly([[-12.2, -5], [12.2, -5], [11.6, -2.4], [-11.6, -2.4]], HOOP, { cast: false }, 0); O.ball(0, -9, 12, 2.6, WOOD, { cast: false, bias: 0.12 }); O.ball(0, -8.8, 10, 1.7, BATH, { ol: 'none', cast: false }); }
  // 足もと: もくもくの 湯気（~calm は ちょうどよい 湯）
  if (calm) { K.poly([[-95, -8], [-88, -14], [-60, -17 - br * 0.6], [-20, -15.6], [30, -17 + br * 0.6], [70, -15], [90, -12], [96, -7], [82, -3], [40, -1.4], [-40, -1.4], [-84, -3]], BATH, { cast: false, bias: 0.05 }, 5); for (const [p, q, y] of [[-70, -40, -10], [-22, 14, -8], [38, 70, -10], [-50, -30, -5.4], [20, 40, -5]]) K.ink([[p, y + br * 0.4], [(p + q) / 2, y - 1.6 + br * 0.4], [q, y + br * 0.4]], 3, '#f4fffa'); }
  const PF = calm ? [[-90, 6], [-79, 5], [92, 5.4], [83, 6.4], [-66, 3.4], [70, 3.6]] : [[-82, 7], [-24, 7], [32, 7.4], [90, 7], [-68, 12], [-46, 10], [-6, 9], [12, 7], [52, 10], [74, 12.4], [-57, 5], [-34, 5.4], [40, 5], [62, 5.4], [4, 4.4], [23, 6], [-15, 5.6]];
  for (const [x, r] of PF) K.ball(x + w * (x > 0 ? 0.8 : -0.8), -r * 0.74 - 1, r * 1.14, r * 0.74, hot ? STW : cold ? STC : M, { cast: false });
};
const vap = (c, n = 5) => (g, S) => { const T = S.idle ? S.t : 0.4; for (let i = 0; i < n; i++) { const q = (T + i / n) % 1, x = -72 + i * (140 / (n - 1)); g.ell(x + Math.sin(q * 6 + i) * 4, -20 - q * 80, 3 + q * 5, 2.4 + q * 4, c, 0.5 * (1 - q)); } };
const dizzy = (g, S) => { vap('#ffffff')(g, S); if (S.down || S.hit) return; for (let i = 0; i < 3; i++) { const a = (S.idle ? S.t : 0.2) * TAU + i * TAU / 3; g.star(-28 + Math.cos(a) * 24, -140 + Math.sin(a) * 5, 3, i ? '#ffd860' : '#ff9ab0', 0.95); } };
const heat = (g, S) => { vap('#ffb070', 7)(g, S); if (S.hit) for (const [x, y, r] of [[-78, -92, 10], [-90, -84, 8], [-84, -100, 7]]) g.ell(x, y, r, r * 0.8, '#ff9a50', 0.8, true); }, chill = (g, S) => { vap('#a8dcff', 6)(g, S); const T = S.idle ? S.t : 0.3; for (let i = 0; i < 8; i++) { const q = (T + i * 0.37) % 1; g.star(-76 + i * 23, -120 + q * 90, 1.8, '#e4f8ff', 0.9 * (1 - q)); } if (S.hit) for (const [x, y, r] of [[-78, -92, 10], [-90, -84, 8], [-84, -100, 7]]) g.ell(x, y, r, r * 0.8, '#90d0ff', 0.8, true); }, ease = (g, S) => { vap('#ffffff', 6)(g, S); const q = S.idle ? S.t : 0.3; for (const [x, p] of [[-70, 0], [-58, 0.5]]) { const k = (q + p) % 1; g.ell(x - k * 5, -84 - k * 22, 2 + k * 1.6, 2 + k * 1.6, '#ffc0c8', 0.8 * (1 - k)); } };
const box = { size: [104, 78], u: 2, pad: [6, 5], kind: 'bite' };
export const C16A_BOSS = { c16a_nobose: { ...box, paint: nobose(), over: dizzy }, 'c16a_nobose~hot': { ...box, paint: nobose('hot'), over: heat }, 'c16a_nobose~cold': { ...box, paint: nobose('cold'), over: chill }, 'c16a_nobose~calm': { ...box, paint: nobose('calm'), over: ease } };
