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
const nobose = (v = '') => (cv, S) => {
  const dn = S.down, calm = v === 'calm', hot = v === 'hot', cold = v === 'cold', K = stand(cv, S, { go: 10, rot: 0.4 }), br = S.breath, w = S.sway, puff = hot || cold ? 1 : 0, low = calm || dn, shiver = cold && S.idle ? (S.f % 2 ? 0.8 : -0.8) : 0, M = STM, B2 = hot ? HOT : cold ? COLD : STW, HN = hot ? HOT : cold ? COLD : STC;
  const hx = (low ? -40 : -34) - S.hit * 14 + S.wind * 12 + w * (v ? 1 : 3) + shiver, hy = (calm ? -62 : dn ? -34 : -104) + br * 1.6 + S.wind * -3 + S.hit * 16;
  // 体 ＝ 1本の 長い くだ。うしろ → 前 → 首の じゅんに かく。おなかは 色の おび、せなかは もこもこ
  const seg = (P, R, side, o = {}) => { const C = curve(P, 8), n = C.length - 1, rr = (i) => { const u = i / n * (R.length - 1), k = Math.min(R.length - 2, Math.floor(u)); return R[k] + (R[k + 1] - R[k]) * (u - k); }, nm = (i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; };
    const st = o.step || 5; for (let i = o.from ?? 2; i <= n - (o.to ?? 1); i += st) { const [nx, ny] = nm(i), r = rr(i); K.ball(C[i][0] + nx * side * r * 0.82, C[i][1] + ny * side * r * 0.82, r * 0.5, r * 0.46, M, { bias: o.bias || 0 }); }
    const id = K.tube(P, R, M, { root: o.root !== false, bias: o.bias || 0 }); const l1 = [], l2 = []; for (let i = 0; i <= n; i++) { const [nx, ny] = nm(i), r = rr(i); l1.push([C[i][0] - nx * side * r * 0.3, C[i][1] - ny * side * r * 0.3]); l2.push([C[i][0] - nx * side * r * 1.4, C[i][1] - ny * side * r * 1.4]); }
    K.poly([...l1, ...l2.reverse()], B2, { ol: 'none', clip: id, cast: false, bias: (o.bias || 0) + 0.06 }, 0); for (let i = 5; i < n - 1; i += 5) K.crease([l1[i], [C[i][0] - nm(i)[0] * side * rr(i) * 0.95, C[i][1] - nm(i)[1] * side * rr(i) * 0.95]], 0.8, -0.18, [id]); return id; };
  // しっぽ（先は 湯気に なって ほどける）
  { const T = [[48, -14], [74, -17], [92, -34 + w], [88, -58 + w * 2], [74, -64 + w * 2.6]]; for (const [x, y, d, h] of [[74, -62, -1, 20], [80, -64, 1, 16]]) wisp(K, x, y + w * 2.4, h, d, 5, HN, w * 1.4, { root: true }); seg(T, [17, 14, 11.6, 8.4, 4], -1, { from: 6, step: 7 }); }
  // うしろの わ → 前の わ
  seg([[64, -26], [52, -42], [8, -50], [-38, -43], [-54, -26]], [16, 17.6, 18, 17, 16], -1, { bias: -0.08, from: 6, step: 5, to: 4 });
  if (!low) seg([[22, -16], [42, -48], [34, -78], [4, -84], [hx + 16, hy + 16]], [19, 18.4, 17, 15.6, 14], -1, { from: 4, step: 6, to: 5 });
  else seg([[32, -14], [30, -48 + (dn ? 14 : 0)], [-4, -58 + (dn ? 20 : 0)], [hx + 10, hy + 9]], [18, 17, 16, 14], -1, { from: 4, step: 6, to: 8 });
  { const F = K.tube([[-55, -31], [-51, -20], [-26, -16.4], [6, -15.6], [40, -17], [61, -22], [65, -32]], [15.4, 16.4, 17, 17.4, 17, 16.4, 15], M, {}); for (const [x, y] of [[-46, -29], [-22, -25], [4, -22], [30, -25], [54, -29], [-34, -14], [-8, -12], [18, -11], [44, -15]]) K.crease([[x - 5, y + 1], [x - 3, y - 3], [x + 1, y - 4], [x + 4, y - 1], [x + 7, y - 2.6], [x + 9, y + 0.6]], 0.9, -0.12, [F]); }
  if (hot && !dn) for (const [x, y, h, a] of [[52, -78, 26, 0.7], [62, -56, 22, 1.2], [90, -62, 30, 0.1]]) flame(K, x, y, h, a, HOT, SOFT, w * 2);
  if (cold && !dn) for (const [x, y, q] of [[58, -84, 12], [70, -56, 9], [84, -74, 13]]) snow(K, x + w * 0.6, y, q, 0.3 + w * 0.05, ICE);
  for (const [x, y, r] of [[-60, -38, 9], [-48, -44, 8.4], [66, -40, 9], [56, -45, 7.6]]) K.ball(x + w * 0.2, y, r, r * 0.88, M, { cast: false }); // かたの もこもこ
  // 小さな 手
  for (const d of [1, -1]) { const s = low ? [hx + 22 + d * 13, hy + 26 + (dn ? -2 : 0)] : [hx + 38 + d * -11, hy + 33], a = S.wind ? [-14, -14] : S.hit ? [-22, 4] : hot || cold ? [-13, 1 + d * 2] : calm ? [-8, 5] : [-12, 9 + S.flap * d * 2]; if (dn && d > 0) continue; K.tube([s, [s[0] + a[0] * 0.5 + 1, s[1] + a[1] * 0.5 + 3], [s[0] + a[0], s[1] + a[1]]], [5.6, 5, 4.6], M, { root: true, bias: d > 0 ? -0.08 : 0 }); for (const q of [-0.8, 0, 0.8]) K.ball(s[0] + a[0] - 4 + Math.abs(q), s[1] + a[1] + q * 4.4, 2.6, 2.2, B2, { cast: false }); }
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
  if (calm) { const y = -4; K.poly([[-94, y], [-86, -12], [-60, -15 - br * 0.6], [-20, -13.6], [30, -15 + br * 0.6], [70, -13], [95, y - 1], [80, 3], [-80, 3]], BATH, { cast: false, bias: 0.05 }, 5); for (const [a, b] of [[-66, -36], [-20, 16], [40, 72]]) K.ink([[a, -7.4 + br * 0.4], [(a + b) / 2, -9 + br * 0.4], [b, -7.4 + br * 0.4]], 3, '#f4fffa'); }
  else for (const [x, r] of [[-78, 6], [-30, 7], [42, 8], [88, 6], [-66, 12], [-48, 9], [-14, 9], [4, 6], [58, 9], [74, 12]]) K.ball(x + w * (x > 0 ? 1 : -1), -r * 0.42, r * 1.1, r * 0.72, hot ? STW : cold ? STC : M, { cast: false });
};
const vap = (c, n = 5) => (g, S) => { const T = S.idle ? S.t : 0.4; for (let i = 0; i < n; i++) { const q = (T + i / n) % 1, x = -72 + i * (140 / (n - 1)); g.ell(x + Math.sin(q * 6 + i) * 4, -20 - q * 80, 3 + q * 5, 2.4 + q * 4, c, 0.5 * (1 - q)); } };
const dizzy = (g, S) => { vap('#ffffff')(g, S); if (S.down || S.hit) return; for (let i = 0; i < 3; i++) { const a = (S.idle ? S.t : 0.2) * TAU + i * TAU / 3; g.star(-28 + Math.cos(a) * 24, -140 + Math.sin(a) * 5, 3, i ? '#ffd860' : '#ff9ab0', 0.95); } };
const heat = (g, S) => { vap('#ffb070', 7)(g, S); if (S.hit) for (const [x, y, r] of [[-78, -92, 10], [-90, -84, 8], [-84, -100, 7]]) g.ell(x, y, r, r * 0.8, '#ff9a50', 0.8, true); }, chill = (g, S) => { vap('#a8dcff', 6)(g, S); const T = S.idle ? S.t : 0.3; for (let i = 0; i < 8; i++) { const q = (T + i * 0.37) % 1; g.star(-76 + i * 23, -120 + q * 90, 1.8, '#e4f8ff', 0.9 * (1 - q)); } if (S.hit) for (const [x, y, r] of [[-78, -92, 10], [-90, -84, 8], [-84, -100, 7]]) g.ell(x, y, r, r * 0.8, '#90d0ff', 0.8, true); }, ease = (g, S) => { vap('#ffffff', 6)(g, S); const q = S.idle ? S.t : 0.3; for (const [x, p] of [[-70, 0], [-58, 0.5]]) { const k = (q + p) % 1; g.ell(x - k * 5, -84 - k * 22, 2 + k * 1.6, 2 + k * 1.6, '#ffc0c8', 0.8 * (1 - k)); } };
const box = { size: [104, 78], u: 2, pad: [6, 5], kind: 'bite' };
export const C16A_BOSS = { c16a_nobose: { ...box, paint: nobose(), over: dizzy }, 'c16a_nobose~hot': { ...box, paint: nobose('hot'), over: heat }, 'c16a_nobose~cold': { ...box, paint: nobose('cold'), over: chill }, 'c16a_nobose~calm': { ...box, paint: nobose('calm'), over: ease } };
