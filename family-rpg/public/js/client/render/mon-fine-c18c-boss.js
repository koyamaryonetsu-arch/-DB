// 第6部 第1章 第3幕の 中ボスと ボスの 絵 ※ ネタバレ注意
//   c18c_hikui 灯食い: 大きな 蛾。羽の 模様が、町の 窓の 灯に 見える（羽の すじは 家を つるす 綱）
//     ~tojiru 羽を 閉じる（ただの 暗い 布。灯は 1つも 見えない）
//   c18c_hokorobi ほころび: 破れ目から 入って 来る 風。裂けた 帆の ふちが 口に なった 大きな 横顔。体は 無く、うしろは 風に ほどけて 消える
//     ~n1〜~n8 ぬい目が 進んだ 数（奥から 前へ 口が ふさがる）・~half = ~n4・~shut = ~n8（目も とじる）
//   1たんい = 半ドット。原点は 足もと。左を 向く
import { stand } from './c15d-kit.js';
import { M6 } from './mon-fine-kit.js';
import { L, gp, thin, rnd } from './mon-fine-c18a.js';
import { backStitch } from './c18a-stitch.js';

let FUR, ABD, FRM;
const TAU = Math.PI * 2, { sin, cos, max, min, abs } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => max(a, min(b, v)), sm = (a, b, v) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const circ = (x, y, r, n = 20, b = r) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * r, y + sin(i / n * TAU) * b]);

// ═════ 灯食い ═════
const WNG = so(['#241a26', '#332532', '#47333e', '#5e464c', '#7e6260', '#aa8c80'], '#140d17'), WND = so(['#1a131e', '#251b28', '#332633', '#45343e', '#5c474c', '#7e665f'], '#0f0a13'), FURR = so(['#4c3e42', '#6a5856', '#8c786e', '#ae9a88', '#d0bea6', '#f0e4cc'], '#241a20'), ABDD = so(['#33262c', '#4a383a', '#66504a', '#866c5c', '#a88c74', '#ccb498'], '#1a1218'), LIT = so(['#e08838', '#f0a044', '#fabc5c', '#ffd680', '#ffecb0', '#fffbe4'], '#3c2018'), FRMM = so(['#120c14', '#1b131c', '#281c26', '#382832', '#4c383e', '#6a5250'], '#0b070d');
FUR = FURR; ABD = ABDD; FRM = FRMM;
// 羽の 上の 家 [x, y, 大きさ, 窓の ならび]。綱（羽の すじ）から つるされて 見える
const HFORE = [[40, -158, 0.86, 0], [70, -176, 1, 1], [104, -198, 0.84, 2], [84, -140, 0.8, 0], [116, -168, 0.74, 1], [54, -126, 0.6, 2]], HHIND = [[42, -84, 0.8, 1], [76, -84, 1.14, 3], [66, -44, 0.72, 0], [98, -58, 0.64, 2]];
const houseMark = (K, id, x, y, k, t, s, fx, on = 1) => {
  const X = (q) => (x + q * k) * s * fx, Y = (q) => y + q * k, o = (b = 0) => L(K, id, { ol: 'none', bias: b });
  K.poly([[X(-12), Y(-2)], [X(-8), Y(-10)], [X(0), Y(-13)], [X(8), Y(-10)], [X(12), Y(-2)], [X(9.4), Y(-1)], [X(8), Y(11)], [X(0), Y(13)], [X(-8), Y(11)], [X(-9.4), Y(-1)]], FRM, o(0.06), 2);
  const LIT1 = on ? LIT : FRM, IN1 = on ? '#5a2f1a' : '#2a1e26', pane = (a, b, w, h, rd) => { if (rd) { K.poly(circ(X(a), Y(b), w * k * fx, 16, w * k), LIT1, { ...o(on ? 0.3 : 0.24), n: 'flat' }, 0); K.ink([[X(a - w), Y(b)], [X(a + w), Y(b)]], 3, IN1, 0); } else K.poly([[X(a - w), Y(b - h)], [X(a + w), Y(b - h)], [X(a + w), Y(b + h)], [X(a - w), Y(b + h)]], LIT1, { ...o(on ? 0.3 : 0.24), n: 'flat' }, 0); K.ink([[X(a), Y(b - (rd ? w : h))], [X(a), Y(b + (rd ? w : h))]], 3, IN1, 0); };
  if (t === 0) { pane(-3.8, 3, 2.7, 3.6); pane(3.8, 3, 2.7, 3.6); } else if (t === 1) { pane(0, -5, 2.2, 2.2, 1); pane(-4, 4.6, 2.4, 3); pane(4, 4.6, 2.4, 3); } else if (t === 2) pane(0, 2.4, 4.8, 4.8, 1); else { pane(0, 1, 7.4, 7.4, 1); }
};
// 姿: fx 羽の 開き・ly 羽の 先の 上げ下げ・rot 体の かたむき・dx dy 位置・sq たての つぶれ（布の 上に おりた 時）・tw 左右の ずれ・lit いくつ 灯って いるか（20 まで）・head 頭の むき・sip のばした 口
const HP = { '': {}, oriru: { fx: 0.66, ly: 46, rot: -0.24, dx: -20, dy: 12, z: 0.87 }, kaji: { fx: 0.86, ly: 26, rot: -0.2, dx: -10, dy: 12, sip: 1, z: 0.88 }, mayou: { fx: 0.84, ly: -6, rot: 0.22, dx: 4, dy: -16, z: 0.92, tw: 26, turn: 1 }, kieru: { fx: 1.02, ly: -16, sq: 0.6, rot: 0, land: 1 }, shiro: { fx: 1.02, ly: -16, sq: 0.6, rot: 0, land: 1, white: 1, lit: 0 } };
const ORD = [5, 9, 2, 13, 7, 18, 0, 15, 11, 4, 16, 8, 1, 19, 12, 6, 3, 17, 10, 14]; // 消える 順（あちこちから）
const hpose = (v, S) => { const Q = { fx: 1, ly: 0, rot: -0.06, dx: 0, dy: 0, sq: 1, tw: 0, z: 1, lit: 20, ...HP[S.down ? 'kieru' : v] }; if (S.down) Q.lit = 7; else if (v === 'kieru') Q.lit = [20, 15, 11, 7, 3, 0][S.f] ?? 0; if (!Q.land) { Q.fx *= S.wind ? 0.8 : S.hit ? 1.06 : 1 - S.flap * 0.05; Q.ly += S.wind ? -10 : S.hit ? 10 : S.flap * 3; } Q.up = Q.land ? -27 : -29 - S.breath * 3; return Q; };
const HOUSES = [...HFORE, ...HHIND].map((h, i) => [...h, i < HFORE.length]), litAt = (Q, k, s) => ORD.indexOf(k + (s < 0 ? HOUSES.length : 0)) >= 20 - Q.lit;
const wy = (Q, s, x, y) => (y + (Q.land ? 118 : 0)) * Q.sq - (Q.land ? 82 : 0) - (Q.ly + Q.tw * s) * x / 130;
const KH = 0.86; // わくに おさまる 大きさ（ぬる 道具は、たて 1024ドット = 大きさ + よはくが 128 まで）
const hikui = (v) => (cv, S) => {
  const Q = hpose(v, S), K = stand(cv, S, { go: 14 * KH, rot: 0.6, fall: 0, k: KH }).sub(Q.dx, Q.up + Q.dy, Q.rot, Q.z), w = S.sway; if (v === 'tojiru' && !S.down) return hikuiShut(cv, S, K);
  const W = Q.white, m1 = W ? CLO : WNG, m2 = W ? CLB : WND, mf = W ? CLO : FUR;
  for (const s of [1, -1]) {
    const fx = Q.fx * (s < 0 ? 0.92 : 1), P = (l) => l.map(([x, y, c]) => { const q = [x * s * fx, wy(Q, s, x, y)]; if (c) q.push(1); return q; }), jag = (l) => { const o = []; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [c, d] = l[i + 1]; o.push([a, b, 1], [mix(a, c, 0.5) - (i % 2 ? 4 : 2.4), mix(b, d, 0.5) - 1]); } o.push(l[l.length - 1]); return o; };
    const marks = (id, fore) => HOUSES.forEach(([x, y, k, t, q], i) => { if (q === fore && !W) houseMark(K, id, x, wy(Q, s, x, y), k * (Q.land ? 0.86 : 1), t, s, fx, litAt(Q, i, s)); }), vein = (id, l, a, b) => { K.crease(P(l.map(([x, y]) => [x + 0.6, y + 1.7])), a, W ? -0.16 : -0.3, gp(cv, id)); K.crease(P(l), b, W ? 0.2 : 0.47, gp(cv, id)); };
    // うしろの 羽
    const h = K.poly(P([[6, -112], [50, -118], [92, -114], ...jag([[116, -96], [120, -80], [115, -62], [106, -46], [92, -32], [80, -24]]), [72, -20], [66, 0, 1], [56, -24], [40, -36], [24, -58], [8, -84]]), m2, { cast: true, n: [-0.12 * s, -0.2], bias: 0.02 }, 3);
    for (const l of [[[8, -106], [50, -100], [108, -92]], [[8, -102], [50, -72], [98, -44]], [[8, -98], [36, -62], [64, -16]]]) vein(h, l, 1.4, 0.9); marks(h, false);
    // まえの 羽
    const f = K.poly(P([[4, -122], [22, -156], [54, -196], [92, -226], [124, -236], [142, -230, 1], ...jag([[143, -218], [141, -200], [134, -182], [126, -164], [116, -148], [104, -136]]), [96, -130], [66, -114], [34, -104], [6, -102]]), m1, { cast: true, n: [-0.16 * s, -0.26], bias: 0.02 }, 3);
    for (const l of [[[6, -118], [56, -168], [136, -216]], [[6, -114], [60, -150], [132, -180]], [[6, -110], [56, -126], [112, -146]], [[6, -120], [40, -172], [104, -226]]]) vein(f, l, 1.6, 1); marks(f, true);
    if (W) { backStitch(K, P([[14, -128], [60, -156], [130, -188]]), 13, { t: 4, c: '#7c8ea0' }); backStitch(K, P([[16, -100], [54, -80], [96, -56]]), 11, { t: 4, c: '#7c8ea0' }); } // 帆の つぎ目と 見分けが つかない
    K.tube(P([[4, -122], [22, -156], [54, -196], [92, -226], [126, -236], [141, -230]]), [4.4, 4, 3.4, 2.8, 2.2, 1.2], mf, { cast: true, bias: s > 0 ? -0.2 : 0 }); // 前の ふち
  }
  moth(Q.land ? K.sub(0, 4, 0, 0.8) : K, S, w, Q);
};
// 体: 毛の むね・しまの 腹・くしの 形の 触角・丸めた 口
function moth(K, S, w, Q) {
  const W = Q.white, FUR = W ? CLO : FURR, ABD = W ? CLB : ABDD, FRM = W ? CLB : FRMM, T = Q.turn ? 1 : -1;
  const cv = K.cv, ab = K.poly([[-13, -112], [13, -112], [14, -84], [10, -56], [4 + w, -34], [-1 + w, -28, 1], [-6 + w, -36], [-12, -58], [-15, -84]], ABD, { cast: true, sph: [-4, -78, 20, 50] }, 4); for (let i = 0; i < 6; i++) { const y = -98 + i * 11, r = 14 - i * 1.7; K.crease([[-r, y - 2], [w * i * 0.1, y + 3], [r, y - 2]], 2, -0.36, gp(cv, ab)); K.crease([[-r, y - 5], [w * i * 0.1, y], [r, y - 5]], 0.9, 0.3, gp(cv, ab)); }
  for (const [s, x, y] of [[-1, -24, -70], [1, 22, -72], [-1, -30, -88], [1, 28, -90]]) { K.tube([[s * 8, -104], [x * 1.2, y - 14], [x * 0.94, y + 8]], [2.4, 1.8, 1], FRM, { cast: true, bias: 0.3 }); }
  for (const s of [1, -1]) { const A = [[s * 5, -152], [s * 16 - 3, -174], [s * 34 - 6 + w, -190], [s * 50 - 8 + w * 1.6, -192]]; for (let i = 0; i < 11; i++) { const t = 0.12 + i / 12.5, q = t * 3, j = min(2, Math.floor(q)), u = q - j, x = mix(A[j][0], A[j + 1][0], u), y = mix(A[j][1], A[j + 1][1], u), l = 11 * sin(PIf(t)) + 3; K.tube([[x, y], [x + s * l * 0.5, y + l * 0.62], [x + s * l * 0.66, y + l]], [1.1, 0.9, 0.4], FUR, { cast: false, bias: -0.16 }); K.tube([[x, y], [x - s * l * 0.2, y - l * 0.5], [x - s * l * 0.1, y - l * 0.8]], [1.1, 0.8, 0.4], FUR, { cast: false, bias: 0.1 }); } K.tube(A, [2, 1.8, 1.5, 0.8], FUR, { cast: true }); }
  const th = K.poly([[-20, -112], [-22, -126], [-14, -140], [0, -145], [14, -140], [22, -126], [20, -112], [10, -100], [-10, -100]], FUR, { cast: true, sph: [-6, -128, 28, 28] }, 5); for (let r = 0; r < 4; r++) for (let i = -4; i <= 4; i++) { const x = i * 5 + (r % 2) * 2.4, y = -136 + r * 10 + abs(i) * 1.2; if (abs(x) > 21 - r) continue; K.lock([x, y], [x * 1.08, y + 6], [x * 1.12 - 1 + w * 0.4, y + 12], 3.2, FUR, { bias: -0.1 + rnd(i + 9, r) * 0.24 - (x > 6 ? 0.2 : 0) }); } void th;
  // 頭: 目は 見えない（長い 毛に かくれて いる）。巻いた 口は、灯を かじる 時だけ のびる
  const H = K.sub(T * 4, -146, T * 0.06 + (Q.sip ? -0.2 : 0)); if (Q.sip) H.tube([[-3, 4], [-10, 20], [-26, 34], [-46, 40], [-58, 37]], [2.6, 2.2, 1.8, 1.5, 0.9], ABD, { cast: true }); else H.tube([[T, 7], [T * 3, 14], [T * 8, 17], [T * 11, 13], [T * 8, 10], [T * 5.6, 12.4]], [2, 1.7, 1.4, 1.2, 1, 0.6], ABD, { cast: true });
  H.ball(0, 0, 13, 11.4, FUR, { cast: true }); for (const x of [-10, -5, 0, 5, 10]) H.lock([x * 0.9, -6], [x * 1.1 + T, 2], [x * 0.94 + T * 1.6, 11 - abs(x) * 0.3], 3.4, FUR, { bias: -0.04 - abs(x) * 0.012 }); for (const x of [-7.6, -2.6, 2.6, 7.6]) H.lock([x * 0.8, -9], [x * 1.05 + T, -3], [x + T * 1.4, 4], 3, FUR, { bias: 0.1 });
}
const PIf = (t) => cl(t) * Math.PI;
// 閉じた 姿: 羽を 前で 合わせて、ぬのを かぶった かたまりに なる。灯は 見えない
function hikuiShut(cv, S, K) {
  const w = S.sway, d = S.down, Y = (y) => (d ? y * 0.62 : y), hem = [], n = 13; for (let i = 0; i <= n; i++) { const u = i / n; hem.push([mix(66, -64, u) + (d ? mix(16, -16, u) : 0), Y(-18) + (i % 2 ? 11 : 0) + sin(u * 7) * 3, 1]); }
  const b = K.poly([[-2, Y(-206)], [22, Y(-196)], [40, Y(-150)], [56, Y(-90)], [68 + w, Y(-44)], ...hem, [-64 + w, Y(-44)], [-52, Y(-92)], [-36, Y(-150)], [-20, Y(-196)]], WND, { cast: true, bias: -0.24, sph: [-14, Y(-120), 84, 130] }, 3);
  const f = K.poly([[-14, Y(-200)], [2, Y(-206)], [18, Y(-190)], [16, Y(-130)], [24, Y(-70)], [30 + w, Y(-16)], [18, Y(-4), 1], [10, Y(-18)], [0, Y(-2), 1], [-10, Y(-18)], [-22, Y(-4), 1], [-34, Y(-20)], [-48, Y(-8), 1], [-58 + w, Y(-34)], [-46, Y(-94)], [-32, Y(-150)]], WND, { cast: true, bias: -0.06, n: [-0.24, -0.18] }, 3);
  for (const [l, q, a] of [[[[-8, -192], [-22, -120], [-44, -30]], 2.4, -0.3], [[[-2, -194], [-8, -110], [-18, -18]], 2.2, -0.34], [[[6, -192], [6, -110], [8, -24]], 2.2, -0.34], [[[-12, -186], [-28, -116], [-50, -36]], 1, 0.3], [[[2, -186], [-3, -106], [-10, -24]], 1, 0.3]]) K.crease(l.map(([x, y]) => [x, Y(y)]), q, a, gp(cv, f)); for (const [l, q, a] of [[[[26, -176], [38, -100], [50, -30]], 2.2, -0.3], [[[30, -170], [44, -100], [58, -36]], 0.9, 0.24]]) K.crease(l.map(([x, y]) => [x, Y(y)]), q, a, gp(cv, b));
  backStitch(K, [[17, Y(-184)], [14, Y(-130)], [21, Y(-70)], [27, Y(-24)]], 13, { t: 4, c: '#5c4c50' });
  for (const s of [1, -1]) K.tube([[s * 7 - 2, Y(-196)], [s * 14, Y(-216)], [s * 30 + w, Y(-226)]], [1.8, 1.4, 0.7], FUR, { cast: true, bias: -0.3 });
  const h = K.poly([[-24, Y(-184)], [-18, Y(-204)], [0, Y(-212)], [18, Y(-202)], [24, Y(-182)], [12, Y(-176)], [0, Y(-170)], [-14, Y(-176)]], FUR, { cast: true, bias: -0.34, sph: [-6, Y(-196), 28, 24] }, 4); void h; for (const x of [-16, -8, 0, 8, 16]) K.lock([x, Y(-186)], [x * 1.05, Y(-178)], [x * 1.1 + w * 0.5, Y(-166)], 4, FUR, { bias: -0.3 });
}
const hikuiFx = (v) => (G, S) => {
  const g = { ell: (x, y, a, b, ...o) => G.ell(x * KH, y * KH, a * KH, b * KH, ...o), line: (P, ...o) => G.line(P.map(([x, y]) => [x * KH, y * KH]), ...o) };
  if (v === 'tojiru' && !S.down) return; const Q = hpose(v, S), T = S.idle ? S.t : 0.3, ro = Q.rot + 0.6 * (S.hurt * 0.05 - S.hit * 0.04), c = cos(ro), z = sin(ro), ox = S.wind * 4 - S.hit * 14 + S.hurt * 5 + Q.dx, oy = Q.up + Q.dy; if (Q.white) return;
  for (const s of [1, -1]) HOUSES.forEach(([x, y, k, t], i) => { const X = x * s * Q.fx * (s < 0 ? 0.92 : 1) * Q.z, Y = wy(Q, s, x, y) * Q.z, R = k * (t === 3 ? 1.2 : 1) * (Q.land ? 0.86 : 1), q = 0.5 + 0.12 * sin(T * TAU + x), on = litAt(Q, i, s), px = ox + X * c - Y * z, py = oy + X * z + Y * c + 2; if (on) g.ell(px, py, 17 * R, 16 * R, '#ff9c3c', q * 0.8, true); else if (v === 'kieru' && ORD.indexOf(i + (s < 0 ? HOUSES.length : 0)) >= 20 - Q.lit - 5) { g.ell(px, py + 16, 5, 7, '#ffb860', 0.55, true); g.line([[px, py + 2], [px, py + 13]], '#ffcf8c', 0.4, 3); } }); // 灯が、布の 下へ もどって 行く
  if (Q.sip && !S.down) { const a = cos(Q.rot - 0.26), b = sin(Q.rot - 0.26), x = ox + (-62 * a + 109 * b), y = oy + (-62 * b - 109 * a); g.ell(x, y, 13, 13, '#ffb050', 0.8, true); g.ell(x, y, 5, 5, '#fff2c8', 0.95, true); } // かじられる 灯
  if (Q.turn) for (const [x, y, r, q] of [[-104, -204, 9, 1], [108, -28, 9, -1]]) { g.ell(x, y, r * 1.8, r * 1.8, '#ffb050', 0.5 + 0.2 * sin(T * TAU * q), true); g.ell(x, y, 4, 4, '#fff2c8', 0.9, true); } // 灯が 2つ。どちらへ 行けば よいか 分からない
};

// ═════ ほころび ═════
const CLO = so(['#5e6070', '#7f818c', '#a3a4a8', '#c4c3c0', '#e0dcd2', '#fbf7ea'], '#282a3a'), CLB = so(['#52586e', '#70788c', '#9099a8', '#b0b8c0', '#d0d5d6', '#f2f5f2'], '#232838'), CLU = so(['#3c5470', '#50708e', '#6c8ea8', '#90aec0', '#b8ced8', '#e4f0f2'], '#1c2a3e'), INN = so(['#0c1226', '#141d38', '#1e2c4c', '#2c4064', '#466086', '#7c9cba'], '#070b18');
const THR = so(['#22364e', '#304c6a', '#426488', '#5c80a2', '#86a6c0', '#bcd2de'], '#16233a');
const X0 = 66, XF = -108, LIP = -92; // 口の 奥・前・高さ
const lipY = (x) => LIP - 4 * sin(cl((x - XF) / (X0 - XF)) * Math.PI) + 9 * cl((x - XF) / (X0 - XF));
const hoko = (n0, v) => (cv, S0) => {
  const S = v === 'suu' ? { ...S0, wind: S0.down || S0.hit ? S0.wind : 1 } : S0;
  const n = S.down ? 8 : n0, up = S.down ? -8 : -30 - S.breath * 2, K = stand(cv, S, { go: 22, rot: 0.5, fall: -0.1 }).sub(0, up, 0, 0.85), w = S.sway, W2 = S.sway2, sag = S.down ? 1 : 0;
  const xc = mix(X0, XF, n / 8), H = (n >= 8 ? 0 : 62 * (1 - n / 8) ** 0.7) * (S.wind ? 1.12 : S.hit ? 1.16 : 1 + S.breath * 0.03), dn = (x) => (x < xc ? H * cl((xc - x) / (xc - XF + 0.01), 0, 1.1) ** 0.8 : 0);
  const UP = 0.05, U = (x) => lipY(x) - dn(x) * UP, D = (x) => lipY(x) + dn(x) * (1 - UP), up2 = (x, y, c) => { const q = y - dn(x) * UP * sm(-196, -100, y); return c ? [x, q, 1] : [x, q]; }, lo2 = (x, y, c) => { const q = y + dn(x) * (1 - UP) * sm(120, 40, x) * (1 - 0.14 * sm(-80, -20, y)); return c ? [x, q, 1] : [x, q]; };
  // うしろへ ほどけて 流れる ふち（深い 切れこみと、長い はし切れ）。右へ 行くほど すけて 消える
  const fade = (x) => cl((152 - x) / 104) ** 0.9, strips = (L) => { const o = []; for (const [y, tx, r, ny, nx] of L) { const d = W2 * 7 * (tx / 140) + sag * (y + 240) * 0.1; o.push([mix(74, tx, 0.5), y - r + w * 3 + d * 0.4], [tx - 8, y - r * 0.5 + d], [tx + 2, y + d, 1], [tx - 13, y + r * 0.2 + d], [tx - 6, y + r * 0.9 + d, 1], [mix(74, tx, 0.5), y + r + w * 3 + d * 0.4]); if (nx) o.push([nx, ny, 1]); } return o; };
  const far = K.poly([[10, -214], ...strips([[-222, 140, 9, -206, 92], [-178, 148, 10, -160, 100], [-126, 150, 10, -104, 98], [-70, 146, 11, -52, 88], [-34, 128, 9]]), [30, -30], [0, -100]], CLB, { cast: true, bias: -0.3, n: [0.1, -0.2] }, 2); thin(cv, far, fade);
  // 口の 中: 夜の 風の 色。前へ 行くほど すけて 消える
  if (H > 4) { const P = []; for (let i = 0; i <= 10; i++) { const x = mix(xc + 8, -86, i / 10); P.push([x, U(x) - 9]); } for (let i = 10; i >= 0; i--) { const x = mix(xc + 8, -86, i / 10); P.push([x, D(x) + 9]); } const id = K.poly(P, INN, { cast: false, ol: 'none', n: [0.1, 0.1] }, 0); thin(cv, id, (x) => cl((x + 84) / 74, 0)); for (let i = 0; i < 5; i++) { const t = (i + 1) / 6, l = []; for (let k = 0; k <= 6; k++) { const x = mix(xc - 6, -76, k / 6); l.push([x, mix(U(x), D(x), t) + sin(k * 1.1 + i * 2 + S.t * TAU) * 3 * k / 6]); } K.crease(l, 1.2 + (i % 2) * 0.8, i % 2 ? 0.2 : 0.4, [id]); } }
  // 布の 歯（やぶれた ふち）
  const N = 13, tooth = (x, i) => (i % 2 ? 6 + rnd(i, 4) * 9 : -2) * cl(dn(x) / 26);
  const u1 = [], d1 = []; for (let i = 0; i <= N; i++) { const x = mix(X0, XF + 27, i / N); u1.unshift([x - (i % 2 ? 5 : 0), U(x) + tooth(x, i), 1]); d1.push([x - (i % 2 ? 5 : 0), D(x) - tooth(x, i + 5), 1]); }
  // 下の 顔: 下くちびる・あご。うしろは そのまま 布に つづく
  const j = K.poly([[X0 + 2, lipY(X0) - 8], ...d1, lo2(-96, -91), lo2(-107, -88), lo2(-112, -81), lo2(-100, -70), lo2(-103, -60), lo2(-112, -47), lo2(-104, -33), lo2(-82, -26), lo2(-48, -28), lo2(-6, -24), [38, -18 + dn(38) * 0.6], ...strips([[-82, 148, 11, -62, 92], [-48, 140, 11, -30, 72], [-16, 112, 9]]).reverse(), [92, -96]], CLO, { cast: true, bias: -0.08, sph: [-30, -66 + H * 0.4, 150, 74] }, 2); thin(cv, j, fade);
  // 上の 顔: 上くちびる・鼻・まゆ・ひたい
  const f = K.poly([...u1, [X0 + 6, lipY(X0) + 4], [92, -100], ...strips([[-220, 146, 11, -204, 84], [-188, 152, 12, -168, 96], [-150, 152, 12, -130, 92], [-112, 150, 12]]).reverse(), [34, -238], [-4, -243], [-40, -236], [-70, -218], [-90, -194], [-99, -176], [-96, -167], [-88, -160], [-93, -150], up2(-110, -132), up2(-131, -116), up2(-134, -109), up2(-126, -104), up2(-108, -105), up2(-105, -101), up2(-113, -96), up2(-114, -91), up2(-106, -88), up2(-92, -90)], CLO, { cast: true, sph: [-40, -170, 158, 108] }, 2); thin(cv, f, fade);
  const F = gp(cv, f), J = gp(cv, j);
  // 帆の つぎ目と つぎ布
  K.poly([[20, -250], [70, -244], [120, -214], [120, -176], [66, -196], [34, -216]], CLB, L(K, f, { bias: -0.06 }), 2); K.poly([[-46, -240], [-16, -248], [-8, -216], [-40, -206]], CLU, L(K, f, { bias: 0 }), 0);
  backStitch(K, [[20, -242], [34, -216], [66, -196], [112, -178]], 14, { t: 5 }); backStitch(K, [[-45, -230], [-40, -206], [-8, -216], [-14, -240]], 11, { t: 5 }); backStitch(K, [lo2(-40, -29), lo2(-26, -56), [-4, D(-4) + 12]], 6, { t: 5 });
  // 風に 引かれた しわ: 顔から うしろへ、髪の ように 流れる
  for (const [l, a, b] of [[[[-60, -204], [-10, -218], [60, -210], [120, -218]], 2, -0.18], [[[-84, -184], [-30, -200], [40, -190], [124, -186]], 2.6, -0.24], [[[-82, -188], [-28, -205], [42, -195], [120, -191]], 1.2, 0.26], [[[2, -172], [44, -172], [84, -160], [126, -148]], 2.4, -0.24], [[[4, -177], [46, -177], [86, -165], [124, -153]], 1.1, 0.26], [[[8, -146], [46, -140], [82, -124], [126, -114]], 2.2, -0.24], [[[10, -150], [48, -144], [84, -128], [120, -118]], 1, 0.24], [[[-112, -120], [-100, -128], [-92, -122], [-96, -112]].map(([x, y]) => up2(x, y)), 2, -0.36], [[[-86, -152], [-72, -140], [-62, -120]].map(([x, y]) => up2(x, y)), 2.4, -0.2], [[up2(-104, -126), up2(-84, -146)], 1.8, 0.3]]) K.crease(l, a, b, F);
  for (const [l, a, b] of [[[lo2(-104, -66), lo2(-90, -62), lo2(-80, -66)], 2.2, -0.3], [[lo2(-92, -40), lo2(-50, -46), lo2(0, -44), [60, -40]], 2.2, -0.2], [[[70, -78], [98, -66], [130, -50]], 2, -0.22], [[lo2(-60, -34), lo2(-10, -36), [50, -30]], 1, 0.22]]) K.crease(l, a, b, J);
  // 目: これも 細い 破れ目（ひとみは 無い。奥に 夜の 光）。ふさがると、ただの しわに なる
  const e = S.shut || S.down || n >= 8 ? 0 : (S.wind || S.hit ? 1.25 : 1) * mix(1, 0.5, n / 8);
  K.poly([[-88, -168], [-66, -178], [-34, -176], [-12, -162], [-34, -152], [-64, -150], [-84, -158]], CLO, L(K, f, { bias: -0.36 }), 4); K.crease([[-94, -172], [-68, -184], [-34, -182], [-6, -166]], 3, 0.34, F); K.crease([[-80, -148], [-54, -143], [-24, -152]], 1.6, -0.2, F);
  if (e) { K.poly([[-80, -161, 1], [-66, -165 - 2.4 * e], [-44, -167 - 1.6 * e], [-18, -160, 1], [-42, -159 + 2.4 * e], [-64, -158 + 3 * e]], INN, { cast: false, clip: F, ol: 'line' }, 3); K.crease([[-74, -160], [-56, -160 + e], [-30, -160]], 1.1, 0.8, [cv.parts.length - 1]); } else K.ink([[-78, -161], [-52, -154], [-20, -159]], 5, '#383c52');
  // ほつれた 糸（風で 前へ なびく）
  for (let i = 0; i < 12; i++) { const x = mix(xc - 12, XF + 12, (i + 0.4) / 12); if (dn(x) < 12) continue; const t = i % 2, y = t ? U(x) + 4 : D(x) - 4, l = 14 + rnd(i, 6) * 20; K.tube([[x, y], [x - l * 0.4, y + (t ? 4 : -2) + w * 2], [x - l * 0.75, y + (t ? 1 : -5) + W2 * 3], [x - l, y + (t ? 4 : -3) + W2 * 5]], [0.8, 0.7, 0.5, 0.3], CLO, { cast: false, ol: 'soft', bias: 0.2 }); }
  // ぬい目（奥から n こ。布が 引かれて よる）
  if (n) { const P = []; for (let i = 0; i <= 8; i++) { const x = mix(X0 - 1, xc + (n < 8 ? 2 : 5), i / 8); P.push([x, lipY(x)]); } for (let i = 0; i < n * 2; i++) { const x = mix(X0 - 6, xc + 6, i / (n * 2 - 1 || 1)); K.crease([[x, lipY(x) - 4], [x + (i % 3 - 1) * 4, lipY(x) - 10 - rnd(i, 7) * 8]], 1.3, -0.24, F); K.crease([[x, lipY(x) + 4], [x + ((i + 1) % 3 - 1) * 4, lipY(x) + 10 + rnd(i, 8) * 8]], 1.3, -0.24, J); } backStitch(K, P, n, { big: 4.8, m: THR }); }
};
const hokoFx = (n0, v) => (g, S) => {
  const n = S.down ? 8 : n0, T = S.idle ? S.t : 0.35, k = 1 - n / 8, c = '#cfe6f6', xc = mix(X0, XF, n / 8), H = 62 * k ** 0.7, e = S.shut || n >= 8 ? 0 : 1; if (S.down) return;
  if (v === 'suu' || S.wind) { for (let i = 0; i < 12; i++) { const t = (T + i * 0.31) % 1, a = -0.9 + ((i * 5) % 12) / 11 * 1.8, d = mix(76, 8, t), ox = -62, oy2 = -92; g.line([[ox - cos(a) * (d + 24), oy2 + sin(a) * (d + 24) * 0.8], [ox - cos(a) * (d + 12), oy2 + sin(a + 0.12) * (d + 12) * 0.8], [ox - cos(a) * d, oy2 + sin(a) * d * 0.7]], c, 0.6 * sin(t * Math.PI), i % 3 ? 3 : 5); } return; }
  // 口から 吹き出す 風（ふさがるほど へる）
  const m = Math.round(10 * k), dy = -16; for (let i = 0; i < m; i++) { const t = (T + i * 0.37) % 1, y = dy - 98 + (rnd(i, 1) - 0.3) * H * 0.9, x = mix(min(xc - 30, -10), -128, t), l = 26 + rnd(i, 2) * 30, P = []; for (let q = 0; q <= 5; q++) P.push([x + l * (1 - q / 2.5), y + sin(q * 0.9 + i) * 3 + (x < -60 ? (y + 80) * 0.1 : 0)]); g.line(P, c, (0.3 + 0.36 * k) * sin(t * Math.PI), i % 3 ? 3 : 5); }
  if (k > 0.3) for (const [y, r, q] of [[-52, 11, 1], [-142, 8, -1]]) { const l = []; for (let i = 0; i <= 18; i++) { const a = -0.4 + i / 18 * 5.4; l.push([-136 + cos(a) * r * (1 - i / 26), y + q * sin(a) * r * (1 - i / 26)]); } g.line([[-96, y + r * 0.7 * q], [-116, y + r * q], ...l.slice(4)], c, 0.4, 3); }
  for (let i = 0; i < 6; i++) { const t = (T + i * 0.23) % 1, y = -238 + i * 38; g.line([[mix(76, 116, t), y], [mix(92, 130, t), y + 2], [mix(112, 150, t), y - 1]], c, 0.42 * sin(t * Math.PI), 3); }
  if (e) g.ell(-50 + S.wind * 4 - S.hit * 22, -172, 26, 8, '#a8d4f4', 0.4 * mix(1, 0.4, n / 8), true);
};

const M = (size, pad, kind, paint, over) => ({ size, u: 2, pad, kind, paint, over }), A = (v) => M([134, 116], [10, 10], 'cast', hikui(v), hikuiFx(v)), B = (n, v) => M([148, 124], [6, 2], 'cast', hoko(n, v), hokoFx(n, v));
export const C18C_BOSS = {
  c18c_hikui: A(''), ...Object.fromEntries(['tojiru', 'oriru', 'kaji', 'mayou', 'kieru', 'shiro'].map((v) => [`c18c_hikui~${v}`, A(v)])),
  c18c_hokorobi: B(0), 'c18c_hokorobi~half': B(4), 'c18c_hokorobi~shut': B(8), 'c18c_hokorobi~suu': B(0, 'suu'), ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`c18c_hokorobi~n${n}`, B(n)])),
};
