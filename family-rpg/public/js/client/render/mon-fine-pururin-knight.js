// ぷるりん騎士: 青い ぷるりんに 小さな 騎士が またがる（前の 絵 rare-art.js と おなじ 組みあわせ）
//   ぷるりんは 家族の 体と 顔（blob）。騎士は 銀の よろい・赤い 羽根かざりと マント・剣・しずくの もんの 丸い たて・くらやみに 光る 金の 目
//   もんは「ぷるりんの しずく」。かぶとの おでこ・たて・くらに おなじ しるし
import { mirror, lock } from './mon-fine-kit.js';
import { blob, SKINS, floor } from './mon-fine-pururin.js';
import { M6, shape, curve, at, ink, dot, mix, gold, silver, leather, DARK, WHITE, slab, lump, ball, limb, rivet, crack, sheen, blade, lamps, swing3, folds, facet } from './mon-fine-d2-kit.js';

const RED = M6(['#5a1226', '#8c1f34', '#c4343f', '#e65a50', '#fa8e76', '#ffd4bc'], '#3e0c1e'), REDD = M6(['#420c1c', '#6a1628', '#982634', '#bc4040', '#dc6c5c', '#f8b4a0'], '#2c0814'), STD = M6(['#3c425e', '#5c6482', '#828aa8', '#a4acc6', '#ccd3e4', '#f6f8ff'], '#24283e'), NAVY = M6(['#141c4a', '#22306e', '#324a98', '#4a6cc0', '#7a9ee0', '#c8dcff'], '#0e1236'), DROP = M6(['#a86c14', '#d8982a', '#f8c43a', '#ffde74', '#fff4b8', '#ffffff'], '#5a360c');
// ぷるりんの しずくの もん（とがりが すこし まがる）
const drop = (cv, T, r, m = DROP, o = {}) => { cv.part({ ol: o.ol || 'line', cast: false }); cv.poly(shape(T.all([[0.3 * r, -1.75 * r], [0.72 * r, -1.3 * r], [0.42 * r, -0.86 * r], [0.96 * r, -0.2 * r], [0.86 * r, 0.52 * r], [0, 0.94 * r], [-0.86 * r, 0.52 * r], [-0.96 * r, -0.2 * r], [-0.42 * r, -0.86 * r], [-0.24 * r, -1.3 * r]]), 4), m, { n: 'sphere' }); if (r > 2) { const p = T([-0.36 * r, -0.1 * r]); dot(cv, p[0], p[1], r * 0.2, r * 0.27, '#ffffff'); } };

function knight(cv, S) {
  const C = SKINS.sky, dn = S.down, w = S.sway;
  // くらいちと 体の むき: ぷるりんの てっぺんに のる
  const s = 1.46, fl = 0.77, sy = 1 + (0.035 * S.breath - 0.16 * S.wind + 0.1 * S.hit - 0.12 * S.hurt - 0.5 * dn), topY = -40.2 * sy * s * fl;
  const seat = [S.lean * 1.9 + S.hurt * 1, topY + 3.4 - S.breath * 0.3], K = at(seat[0], seat[1], S.wind * 0.09 - S.hit * 0.13 + S.hurt * 0.1 + dn * 0.2, 1), P = (l) => K.all(l), H = at(...K([0, -29.4 + dn * 2 + S.hurt]), K.rot * 0.7 + S.hurt * 0.1 + dn * 0.16 + w * 0.015, 1);
  // マント（うしろ。ぷるりんの せなかへ かかる）
  { const f = w * 1.8, id = lump(cv, P([[-9, -19], [9, -19], [16, -10], [21 + f * 0.5, 2], [25 + f, 11], [19 + f, 9], [13 + f, 13], [0, 8], [-13 + f, 13], [-19 + f, 9], [-25 + f, 11], [-21 + f * 0.5, 2], [-16, -10]]), RED, { k: 3 }); folds(cv, id, [P([[12, -12], [17, 0], [20 + f, 9]]), P([[-12, -12], [-17, 0], [-20 + f, 9]])], 0.6); }
  // ぷるりん
  const B = blob(cv, S, { C, s, flat: fl, tip: false, faceY: 3.4 });
  cv.glaze(...B.P(0, -38), 21, 4, C.deep, 0.34, { parts: [B.id] });
  // くら: 赤い 布・金の ふち・しずく
  { const q = (x, y) => [seat[0] * 0.9 + x + S.lean * 0, topY + y], pts = (k, y) => [[-15 * k, 1.4], [0, -1.4], [15 * k, 1.4], [19 * k, 9 + y], [10 * k, 11.4 + y], [0, 12.4 + y], [-10 * k, 11.4 + y], [-19 * k, 9 + y]].map((p) => q(...p)); lump(cv, pts(1.06, 1.6), gold, { k: 3 }); const id = lump(cv, pts(0.98, -0.6), RED, { k: 3, ol: 'soft', cast: false }); for (const d of [-1, 1]) cv.crease(curve([q(d * 8, 1), q(d * 10, 6), q(d * 11.4, 10)], 4), 0.5, -0.28, { parts: [id] }); drop(cv, at(...q(0, 8.6), 0, 1), 2.7); }
  // 足: ぷるりんを はさむ
  for (const d of [-1, 1]) { const a = K([d * 5, -2.4]), k = [seat[0] + d * (15.4 + dn * 2), topY + 0.6], b = [seat[0] * 0.8 + d * (21.6 + dn * 5), topY + 11.6 - dn * 3]; limb(cv, [a, k], [4.8, 4.2], STD); limb(cv, [k, b], [4, 3.2], silver); sheen(cv, cv.cur, [[k[0] - 1, k[1] + 3], [b[0] - 1, b[1] - 1]], WHITE, 0.5); ball(cv, k, 4, 3.7, gold); rivet(cv, [k[0] - 0.4, k[1] - 0.4], 1.1, silver);
    const t = at(b[0], b[1] + 1, d * 0.1); lump(cv, t.all([[-d * 3.6, -3.4], [d * 1, -4], [d * 5.4, -1.4], [d * 7, 2], [d * 2, 3.2], [-d * 3.8, 2.4]]), STD, { k: 3 }); limb(cv, t.all([[-4.4, 3.4], [6 * d > 0 ? 6 : 4, 3.6]]), 0.9, gold, { cast: false }); }
  // 剣の うで（みぎ）
  const arm = () => { const [hx, hy, r] = swing3({ swing: S.swing > 0 ? S.swing ** 0.3 : S.swing }, [21, -22, 0.42], [21, -28, 0.95], [1, -11, -1.36]), sh = K([9.6, -17]), h = K([hx - dn * 1, hy + dn * 10 + S.breath * -0.4]), T = at(h[0], h[1], r + K.rot * 0.4 + dn * 0.75);
    blade(cv, T, { L: 33, w: 3.1, m: silver, core: M6(['#3c78c8', '#5c9ce8', '#84c0ff', '#b4dcff', '#e8f8ff', '#ffffff']), grip: leather, guardPaint(c, t) { lump(c, t.all([[-7.4, -5], [-5, -2], [0, -1.4], [5, -2], [7.4, -5], [4, -5], [0, -6], [-4, -5]]), gold, { k: 3 }); ball(c, t([0, -3.4]), 1.6, 1.6, NAVY, { cast: false }); } });
    const e = [mix(sh[0], h[0], 0.5) + (S.swing > 0 ? 4 : 2), mix(sh[1], h[1], 0.5) + 3.4]; limb(cv, [sh, e], [3.8, 3.4], STD); limb(cv, [e, h], [3.4, 3], silver); ball(cv, h, 3.7, 3.5, silver); for (const k of [-1, 1]) crack(cv, cv.cur, [[h[0] - 2.6, h[1] + k], [h[0] + 2.6, h[1] + k]], 0.34, 0.4); };
  if (S.swing <= 0) arm();
  // どう: よろい
  { const c = K([-1, -11]), b = lump(cv, P(mirror([[0, -21], [7, -20.4], [11.4, -17], [10.8, -9], [8.8, -2], [0, 0]])), silver, { sph: [c[0], c[1], 13, 14] }); crack(cv, b, P([[0, -19], [0, -4]]), 0.5, 0.32); for (const d of [-1, 1]) crack(cv, b, curve(P([[d * 9.6, -11], [d * 5, -8.6], [d * 0.6, -8.4]]), 4), 0.45, 0.4); sheen(cv, b, P([[-7.4, -17.4], [-7.6, -11], [-6, -5]]), WHITE, 1); slab(cv, P([[-5, -17.6], [5, -17.6], [0, -9.6]]), gold, { r: 0.8, bw: 1.3 }); limb(cv, curve(P([[-9, -3.4], [0, -1.6], [9, -3.4]]), 5), 1.9, gold); slab(cv, P([[-2.6, -5], [2.6, -5], [2.6, 0.4], [-2.6, 0.4]]), DROP, { r: 0.8, bw: 0.9 }); }
  // たて（ひだり）: 金の ふち・こん色・しずく
  { const sh = K([-9.6, -17]), h = K([-23 - S.hit * 1 + S.wind * 1.4, -12 + dn * 8 + S.hit * 5 - S.breath * 0.3]); limb(cv, [sh, [mix(sh[0], h[0], 0.5) - 1, mix(sh[1], h[1], 0.5) + 2], h], [3.8, 3.4, 3], STD); const r = 12; ball(cv, h, r, r, gold); ball(cv, h, r - 2.6, r - 2.6, NAVY, { ol: 'soft', cast: false, bulge: 0.55 }); for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39; dot(cv, h[0] + Math.cos(a) * (r - 1.3), h[1] + Math.sin(a) * (r - 1.3), 0.7, 0.7, '#fffbe0'); } drop(cv, at(h[0], h[1] + 1.8, K.rot * 0.6, 1), 5.2); cv.glaze(h[0] - 5, h[1] - 5.4, 3, 1.5, '#ffffff', 0.5, { rot: -0.7 }); }
  // かたあて
  for (const d of [-1, 1]) { const p = K([d * 11.4, -17.4]), T = at(p[0], p[1], K.rot + d * 0.22), g = lump(cv, T.all([[-6.4, 2.2], [-5.6, -3], [0, -5.6], [5.6, -3], [6.4, 2.2], [0, 4]]), silver, { k: 3 }); sheen(cv, g, T.all([[-4, -1.6], [-1, -4]]), WHITE, 0.7); limb(cv, curve(T.all([[-6.4, 2.4], [0, 4.2], [6.4, 2.4]]), 5), 1.1, gold, { cast: false }); }
  // えり（赤い スカーフ）
  limb(cv, curve(P([[-7, -20], [0, -17.8], [7, -20]]), 5), 2.5, RED);
  // 羽根かざり（ひとすじ、うしろへ ながれる）
  { const Q = curve([H([0, -9]), H([1 + w * 0.3, -18]), H([7 + w * 0.8, -25]), H([16 + w * 1.5, -25.6 + S.flap * 0.6])], 8), n = Q.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(Q, Q.map((_, i) => 1.6 + 3.3 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.84 + 0.12))), RED, { lw: 0.95 }); cv.crease(Q.slice(1, -2), 0.5, -0.36, { parts: [id] }); for (let i = 4; i < n - 2; i += 3) { const a = Q[i], b = Q[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (const k of [-1, 1]) cv.crease([a, [a[0] + ux * 2.4 - uy * k * 4, a[1] + uy * 2.4 + ux * k * 4]], 0.4, -0.26, { parts: [id] }); } }
  if (S.swing > 0) arm();
  // かぶと: まるい はち・ほおあて・くらやみの 中の 金の 目
  { const c = H([-1, -1.6]), D = lump(cv, H.all(mirror([[0, -9], [9, -7], [10.8, 1], [9, 8], [4.6, 11], [0, 11.6]])), DARK, { k: 4 }); void D;
    lamps(cv, S, [[...H([-4.1, 1.2]), -1], [...H([4.1, 1.2]), 1]], { rx: 2.7, ry: 3, cols: ['#c8841c', '#ffd66b', '#fffbe0'] });
    for (const d of [-1, 1]) lump(cv, H.all([[d * 11.8, -2.6], [d * 8.6, -1.4], [d * 8, 3.4], [d * 4.6, 6.6], [0, 7.4], [0, 12.6], [d * 5.4, 11.8], [d * 10.6, 8], [d * 12.4, 2]]), silver, { k: 3, cast: false }); for (const x of [-4.4, 0, 4.4]) crack(cv, cv.cur - (x < 0 ? 1 : 0), H.all([[x, 8.2], [x * 0.94, 11]]), 0.5, 0.5);
    const b = lump(cv, H.all([[-12.4, -1.4], [-11.8, -8], [-6.6, -13], [0, -14.4], [6.6, -13], [11.8, -8], [12.4, -1.4], [7, -3], [0, -3.6], [-7, -3]]), silver, { k: 4, sph: [c[0], c[1] - 3, 15, 13] }); sheen(cv, b, H.all([[-9, -5.4], [-7, -9.6], [-3, -11.8]]), WHITE, 1.4); limb(cv, curve(H.all([[-12.6, -1], [-7, -2.8], [0, -3.4], [7, -2.8], [12.6, -1]]), 5), 1.4, gold); drop(cv, at(...H([0, -6]), H.rot, 1), 2.7); for (const d of [-1, 1]) { ball(cv, H([d * 12.2, 0.6]), 2.4, 2.8, gold); rivet(cv, H([d * 12.2, 0.6]), 0.9, silver); } ball(cv, H([0, -14]), 2.2, 1.6, gold); }
}
void lock; void facet; void ink; void REDD;
const shine = (g, S) => { if (S.swing <= 0 && !S.down) { const k = Math.sin(((S.t + 0.1) % 1) * Math.PI); g.star(39 + S.lean * 2, topStar(S), 3.4 * k + 0.3, '#ffffff', 0.95); } if (S.hit > 0.5) for (const [r, a] of [[37, 0.75], [41, 0.4]]) g.line(Array.from({ length: 13 }, (_, i) => { const t = -2.0 - i * 0.12; return [-2 + Math.cos(t) * r * 1.06, -50 + Math.sin(t) * r]; }), '#ffffff', a, r < 40 ? 5 : 3); };
const topStar = (S) => (S.wind ? -72 : -92) - S.breath * 0.6;

export const PURURIN_KNIGHT = { pururin_knight: { size: [46, 50], u: 2, pad: [4, 5], kind: 'swing', paint: knight, under: floor(SKINS.sky, 1.46), over: shine } };
