// 第6部 第2章 第1幕の 魔物 8ぴき ※ ネタバレ注意。ボスは mon-fine-c19a-boss.js
//   種の 島: c19a_jishi ひっつきジシ・c19a_hamaki 葉まき虫（足と 糸だけ）・c19a_korogari ころがり草・c19a_tamari たまりざや
//   雨の 島: c19a_kasa かさ忘れ・c19a_nagagutu 水長ぐつ・c19a_kagetori かげ水鳥（水面の 影だけ）・c19a_sekitome せきとめ
//   1たんい = 半ドット。原点は 足もと。左を 向く。葉まき虫・ころがり草・さや・かさ・長ぐつ・影には 目を 付けない
import { stand } from './c15d-kit.js';
import { M6, mix } from './mon-fine-kit.js';
import { L, gp, thin, rnd } from './mon-fine-c18a.js';
import { leaf, stick, SIL, TWB, WHI } from './mon-fine-c18d.js';

const TAU = Math.PI * 2, PI = Math.PI, { sin, cos, max, min, abs } = Math, so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), cl = (v, a = 0, b = 1) => max(a, min(b, v));
export const GR = so(['#25523a', '#357048', '#4f9258', '#78b468', '#a9d484', '#def0b2'], '#15301f'), GL = so(['#3c5c2c', '#547c3a', '#74a04c', '#9cc468', '#c8e294', '#f0fac8'], '#20341a'), DRYG = so(['#6a5426', '#8c7234', '#b0944a', '#cfb466', '#e8d490', '#fbf2c6'], '#3a2c12'), FUR = so(['#4a3626', '#684e36', '#886a4a', '#a88862', '#c8aa82', '#e8d0aa'], '#271a11'), SNT = so(['#6c4238', '#8e5a4a', '#b0765f', '#cc957a', '#e4b89c', '#f8dcc6'], '#3a1f1a'), BUR = so(['#5a3a20', '#7c542e', '#a0733f', '#c09558', '#dcb97e', '#f4dcb0'], '#2e1c0e'), PUFF = so(['#a4b49c', '#c2d0b8', '#dbe6d0', '#eef5e6', '#fafdf4', '#ffffff'], '#5c6c58'), HOR = so(['#8a8474', '#aca692', '#ccc6b0', '#e4dfcc', '#f6f3e6', '#ffffff'], '#4a4638');
export const PODG = so(['#5c6c24', '#7c8e32', '#a0b048', '#c0cc68', '#dce494', '#f6f8cc'], '#30390f'), SEED = so(['#8c4c1c', '#b26a28', '#d48c3c', '#ecb05c', '#f8d08c', '#fff0c8'], '#4a240c'), RT = so(['#4a3628', '#685040', '#8a6e58', '#ac9076', '#ccb498', '#ecdac0'], '#281b13'), PAPR = so(['#4a5a72', '#637690', '#8094ac', '#a2b4c6', '#c6d3de', '#ecf2f6'], '#262f40'), PAPR2 = so(['#5c4450', '#7c5e6a', '#9c7c86', '#baa0a6', '#d8c4c6', '#f4e8e8'], '#30222a'), BONE = so(['#4c3626', '#6c5038', '#8e6e4e', '#b08f6a', '#d0b28e', '#ecd8b8'], '#281a10'), RUB = so(['#2c4a3c', '#3e6450', '#548068', '#729e84', '#9cc0a6', '#d2e8d6'], '#162a20'), RUBS = so(['#5a4a30', '#7a6642', '#9c8658', '#bca674', '#d8c698', '#f2e6c4'], '#2e2414'), WATR = so(['#2e6076', '#437f96', '#64a2b4', '#92c4d0', '#c6e4ea', '#ffffff'], '#1d4152'), STN = so(['#3e4a50', '#566468', '#728084', '#929fa0', '#b6c0be', '#e0e6e2'], '#20282c'), MSS = so(['#2e4c34', '#446a44', '#608a56', '#82a86e', '#aac892', '#d8eabc'], '#182a1c'), SKN = so(['#46505a', '#5f6b74', '#7c8890', '#9ca7ac', '#c0c8c9', '#e8ecea'], '#252c34'), BEL = so(['#a08c7c', '#bca898', '#d6c4b2', '#e8dbcc', '#f6eee2', '#ffffff'], '#5a4a40'), INKB = so(['#0e2430', '#163442', '#224656', '#305a6a', '#467484', '#6e9aa6'], '#081720');
const ell = (x, y, a, b, n = 22) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * a, y + sin(i / n * TAU) * b]);

// とげの 実（毛に 付く）
const bur = (K, x, y, r, m = BUR) => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + x; K.lock([x + cos(a) * r * 0.4, y + sin(a) * r * 0.4], [x + cos(a) * r, y + sin(a) * r], [x + cos(a + 0.3) * r * 1.6, y + sin(a + 0.3) * r * 1.6], r * 0.34, m); } K.ball(x, y, r, r * 0.94, m, { cast: false }); K.dot(x - r * 0.3, y - r * 0.34, r * 0.26, r * 0.2, '#fff0c8'); };
const fluff = (K, x, y, a, l) => { const Q = K.sub(x, y, a); Q.tube([[0, 0], [l * 0.6, 0]], 0.6, BONE, { cast: false, ol: 'soft' }); for (let i = -3; i <= 3; i++) Q.tube([[l * 0.6, 0], [l * (0.94 - abs(i) * 0.03), i * l * 0.15]], [0.5, 0.35], PUFF, { cast: false, ol: 'soft' }); };
const sprout = (K, x, y, h, n, w, m = GL) => { K.tube([[x, y], [x + w * 0.4, y - h * 0.5], [x + w, y - h]], [2, 1.7, 1.2], m, { cast: true }); for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1, u = 1 - i * 0.24; leaf(K, x + w * u, y - h * u, -PI / 2 + d * (0.72 + i * 0.1) + w * 0.03, 17 - i * 1.6, m, { w: 1.24 }); } };

// ═════ ひっつきジシ ═════ 実や 種が びっしり 付いた イノシシ。せなかから、芽
function jishi(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 17, rot: 0.6, fall: 0.05 }), w = S.sway, y = dn * 24 - S.breath * 1.6 + S.wind * 5, run = S.hit * 10, st = S.idle ? sin(S.t * TAU) * 0.8 : 0;
  const leg = (x, far, a) => { const b = far ? -0.26 : -0.02; K.poly([[x - 10, -40 + y * 0.5], [x + 10, -40 + y * 0.5], [x + 7 + a * 0.6, -14 + dn * 6], [x + 5 + a, -5], [x - 6 + a, -5], [x - 7 + a * 0.6, -14 + dn * 6]], FUR, { bias: b, cast: !far }, 2); K.poly([[x - 8 + a, 0], [x - 7 + a, -7], [x + 5 + a, -7], [x + 6 + a, 0]], SIL, { bias: b - 0.5, cast: false }, 1); K.crease([[x - 1.6 + a, -7], [x - 2 + a, 0]], 1.4, -0.5); };
  leg(-22, 1, -run); leg(52, 1, run); leg(-36, 0, run * 1.2 - S.wind * 7); leg(42, 0, -run);
  K.tube([[84, -66 + y], [97, -62 + y + w * 3], [100, -48 + y + w * 4]], [3.4, 2.4, 1.4], FUR, { cast: true }); for (let i = 0; i < 5; i++) K.lock([99, -50 + y + w * 4], [102 + i - 2, -42 + y + w * 4], [104 + (i - 2) * 3, -34 + y + w * 5], 1.8, FUR);
  const B = K.poly([[-58, -56 + y], [-54, -84 + y], [-34, -106 + y], [0, -114 + y], [40, -106 + y], [72, -92 + y], [88, -68 + y], [82, -44 + y], [56, -30 + y], [10, -26 + y], [-34, -30 + y]], FUR, { cast: true, sph: [0, -76 + y, 92, 56] }, 4);
  for (let i = 0; i < 40; i++) { const u = rnd(i, 1), x = mix(-46, 78, u), q = rnd(i, 2), Y = mix(-36, -102 + abs(u - 0.4) * 30, q) + y; K.crease([[x, Y], [x + 6, Y + 2], [x + 11, Y + 6]], 1.4, i % 2 ? -0.26 : 0.2, gp(cv, B)); }
  for (let i = 0; i < 15; i++) { const u = i / 14, x = mix(-50, 70, u), Y = -102 - sin(u * PI * 0.86 + 0.4) * 12 + u * 14 + y; K.lock([x + 6, Y + 9], [x + 4 + S.wind * -3, Y - 6], [x + 14, Y - 16 - S.wind * 9 - (i % 3) * 3], 4.6, FUR); } // たてがみ
  // 頭: 低く 下げた 鼻先
  const H = K.sub(-52 - S.wind * -6, -66 + y + S.wind * 6, 0.1 - S.wind * 0.24 + S.hit * 0.2 + st * 0.01); H.poly([[14, -34], [26, -10], [20, 22], [-6, 28], [-26, 20], [-48, 16], [-56, 6], [-52, -6], [-32, -14], [-16, -32]], FUR, { cast: true, sph: [-8, -4, 40, 34], bias: 0.05 }, 4);
  for (const [x, a, b] of [[2, -1.9, -0.2], [16, -1.3, 0.05]]) { const E = H.sub(x, -26, a + 1.57 + w * 0.05 - S.hurt * 0.4); E.poly([[-8, 6], [-9, -10], [0, -24, 1], [9, -10], [8, 6]], FUR, { cast: true, bias: b }, 2); E.poly([[-4, 3], [-5, -8], [0, -17], [5, -8], [4, 3]], SNT, { cast: false, bias: b - 0.1 }, 2); }
  const sn = H.poly([[-44, -9], [-56, -10], [-64, -3], [-64, 9], [-57, 17], [-44, 16]], SNT, { cast: true }, 3); void sn; for (const Y of [-0.4, 8.4]) H.ball(-60.4, Y, 2, 2.9, BUR, { cast: false, bias: -0.6, ol: 'none' }); H.crease([[-44, -8], [-42, 3], [-44, 15]], 1.4, -0.3);
  H.poly([[-38, 15], [-46, 12], [-52, 0, 1], [-41, 3], [-32, 11]], HOR, { cast: true }, 2); H.crease([[-40, 17], [-26, 20], [-14, 15]], 1.8, -0.5);
  if (S.shut || S.hurt) H.ink([[-23, -9], [-18, -6.6], [-12, -8.6]], 5, '#24160e', 0); else { H.ball(-18, -8, 4.4, 4.2, BUR, { cast: false, bias: -0.7, ol: 'none' }); H.dot(-19.4, -9.6, 1.3, 1.2, '#fff6dc'); H.ink([[-26, -14 + S.wind * 3], [-18, -15], [-10, -11]], 5, '#2c1c12', 0); }
  // びっしりの 実・種・綿毛
  const P = [[-34, -92, 6.4], [-14, -84, 7.6], [8, -98, 6], [26, -80, 8.2], [48, -92, 6.4], [64, -70, 7], [-2, -58, 7], [22, -50, 6], [46, -48, 7.4], [-30, -56, 6.4], [70, -50, 5.4], [8, -74, 5], [38, -66, 5.4], [-44, -74, 5]]; P.forEach(([x, Y, r], i) => { const j = S.hit * (i % 3) * 2; bur(K, x + j, Y + y - j, r, i % 4 === 2 ? SEED : BUR); }); for (const [x, Y, a] of [[-22, -70, -0.9], [16, -112, -1.2], [58, -84, -0.6], [34, -36, 0.3], [-8, -40, 2.6]]) fluff(K, x, Y + y, a + w * 0.05, 17); for (const [x, Y, a] of [[-6, -98, 0.5], [40, -78, -0.3], [12, -44, 0.2], [60, -58, 0.8]]) K.poly([[x, Y + y], [x + cos(a) * 7 - sin(a) * 4, Y + y + sin(a) * 7 - 4], [x + cos(a) * 15, Y + y + sin(a) * 15], [x + cos(a) * 7, Y + y + sin(a) * 7 + 3]], DRYG, { cast: true }, 2);
  sprout(K, 4, -112 + y, 30, 4, w * 4 - S.hit * -8); sprout(K, 34, -106 + y, 21, 3, w * 3 + 3 + S.hit * 8); sprout(K, -22, -108 + y, 16, 2, w * 3 - 2 + S.hit * 6);
  for (const [x, Y] of [[-24, -78]]) sprout(H, 18, -30, 12, 2, w * 2 + x * 0 + Y * 0);
}
const jishiFx = (g, S) => { if (!S.hit && !S.wind) return; for (let i = 0; i < 9; i++) { const x = 60 + i * 8, y = -30 - rnd(i, 5) * 70 + S.hit * 20; g.line([[x, y], [x + 4, y + 3]], i % 2 ? '#dcb97e' : '#c8e294', 0.9, 5); } };

// ═════ 葉まき虫 ═════ 大きな 葉を 筒に 巻いて、中に いる。見えるのは 足と、糸だけ
function hamaki(cv, S) {
  const dn = S.down, K0 = stand(cv, S, { go: 14, rot: 1, fall: 0.3 }), w = S.sway, open = S.hit, K = K0.sub(4, -34 + dn * 16 - S.breath, 0.24 + w * 0.02 - S.wind * 0.16 + S.hit * 0.1), Lh = 128 - S.wind * 8;
  // 地面の 葉
  leaf(K0, 34, -9, 0.04, 44, GL, { bias: -0.2 }); leaf(K0, -12, -8, 3.1, 38, GR, { bias: -0.24 });
  // 足（下の 口から）: 細い、ふしの ある 足。右が うしろ
  const lg = (x, d, far, k) => { const a = S.idle ? sin(S.t * TAU + k * 1.7) * 2 : S.hit * -8 * (d < 0 ? 1 : 0.3), n = [x + d * 24 + a, -32 - k * 2 + dn * 14], e = [x + d * 35 + a * 1.4, 0]; K0.tube([[x, -34 + dn * 8], [(x + n[0]) / 2, -40 + dn * 10], n], [2.7, 2.2, 1.9], DRYG, { cast: false, bias: far ? -0.36 : -0.06 }); K0.tube([n, [mix(n[0], e[0], 0.5) + d * 2, mix(n[1], 0, 0.5)], e], [1.9, 1.5, 0.6], DRYG, { cast: false, bias: far ? -0.32 : 0 }); K0.ball(n[0], n[1], 2.5, 2.4, DRYG, { cast: false, bias: far ? -0.2 : 0.16 }); K0.tube([e, [e[0] + d * 5, -0.4]], [0.9, 0.3], DRYG, { cast: false }); };
  lg(-6, -1, 1, 1); lg(16, 1, 1, 2); lg(-12, -1, 0, 3); lg(4, 1, 0, 4); lg(-2, -1, 0, 5); lg(20, 1, 0, 0);
  // 筒: 奥の 口（下）→ 巻いた 面 → 上の 渦
  const R = 27, tb = (y, k = 1) => ell(0, y, R * k, R * 0.3 * k, 26); K.poly(tb(2, 0.96), GR, { cast: false, bias: -0.7 }, 0); K.poly(tb(1, 0.6), INKB, { cast: false, bias: -0.3, ol: 'none' }, 0);
  const id = K.poly([[-R, 0], [-R - 2, -Lh * 0.4], [-R + 1, -Lh], [R - 1, -Lh - 3], [R + 2, -Lh * 0.5], [R, 0], [R * 0.5, 7], [-R * 0.5, 7]], GR, { cast: true, n: 'row', bias: 0.02 }, 2); void id;
  // 巻いた 葉の ふち（ななめに まわる）・葉脈
  for (const [a, b] of [[0.04, 0.36], [0.4, 0.72], [0.74, 1.04]]) { const P = Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [u * R * 1.03, -Lh * mix(a, b, (u + 1) / 2) + Math.sqrt(1 - u * u) * 7]; }); K.poly([...P, ...[...P].reverse().map(([x, y]) => [x, y + 9 + sin(x * 0.4) * 1.6])], GL, L(K, id, { ol: 'line', bias: 0.12 }), 3); K.crease(P.map(([x, y]) => [x, y - 1.6]), 2, -0.44, gp(cv, id)); }
  K.tube([[5, 4], [7, -Lh * 0.5], [3, -Lh + 2]], [2.6, 2.2, 1.4], GL, { cast: false, bias: 0.2 }); for (let i = 0; i < 7; i++) for (const d of [-1, 1]) K.crease([[6, -10 - i * 17], [6 + d * 11, -17 - i * 17], [6 + d * 21, -20 - i * 17]], 1.3, d > 0 ? -0.3 : 0.26, gp(cv, id));
  for (const l of [[[-25, -76], [-19, -80], [-13, -75], [-15, -69], [-11, -64], [-18, -61], [-25, -66]], [[24, -40], [18, -43], [14, -37], [17, -31], [25, -30]]]) { K.poly(l, GR, { cast: false, bias: -0.62, ol: 'soft' }, 2); K.crease(l, 1.1, 0.4, gp(cv, id)); } // かじった 跡（ふちから。目に 見えない 形に）
  K.poly(tb(-Lh - 1), GL, { cast: true, bias: 0.16 }, 0); { const sp = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * TAU * 2.6 + 0.4, r = R * (1 - u * 0.92); sp.push([cos(a) * r, -Lh - 1 + sin(a) * r * 0.3]); } K.crease(sp, 2.2, -0.62); K.crease(sp.map(([x, y]) => [x + 0.6, y + 1.7]), 1, 0.4); }
  K.poly([[R * 0.7, -Lh - 5], [R * 1.4, -Lh - 16 + w * 2], [R * 1.9, -Lh - 12 + w * 3, 1], [R * 1.3, -Lh - 3], [R * 0.9, -Lh + 5]], GL, { cast: true }, 3); // 葉の 先
  // とじる 糸（ぬい目の ように）・下へ のばす 糸
  for (const u of [0.24, 0.52, 0.8]) for (let i = 0; i < 4; i++) { const x = -15 + i * 5, y = -Lh * u + 6 + i * -1.6; K.tube([[x, y], [x + 3.4, y - 6]], 0.9, WHI, { cast: false, ol: 'soft', bias: 0.3 }); }
  for (const [d, k] of [[-1, 0], [1, 1], [-0.4, 2]]) thin(cv, K0.tube([[d * 7, -30], [d * 24 - open * 20, -20 + k * 4], [d * 52 - 10 - open * 46, -6 + k * 2 - S.wind * 12]], [0.8, 0.7, 0.4], WHI, { cast: false, ol: 'soft', bias: 0.4 }), 0.92);
}
const hamakiFx = (g, S) => { if (S.hit) for (const [x, y, l] of [[-118, -26, 74], [-122, -16, 84], [-114, -8, 72]]) g.line([[x, y], [x + l * 0.5, y - 8], [x + l, y - 12]], '#fdfef6', 0.9, 6); };

// ═════ ころがり草 ═════ かれた 草の 丸い かたまり。自分で はずみを つける
function korogari(cv, S) {
  const dn = S.down, K0 = stand(cv, S, { go: 30, rot: 0.3, fall: 0 }), t = S.idle ? S.t * TAU : 0, sq = 1 - S.wind * 0.16 - dn * 0.36 + (S.idle ? sin(t) * 0.02 : 0), up = S.hit * 16, R = 62, K = K0.sub(0, -R * sq * 0.94 - up, -S.wind * 0.3 + S.hit * -1.1 + sin(t) * 0.04 + (S.shut ? 0.05 : 0)), Y = (y) => y * sq;
  K0.glow(0, -1, 48 - up, 6, '#2c2412', 0.4); K.ball(0, 0, R * 0.9, Y(R * 0.88), DRYG, { cast: true, bias: -0.46 });
  const arc = (i, b, r, m) => { const a = rnd(i, 1) * TAU, k = 0.35 + rnd(i, 2) * 0.62, tw = (rnd(i, 3) - 0.5) * 1.6, P = []; for (let q = 0; q <= 8; q++) { const u = q / 8 * 2 - 1, X = u * R * Math.sqrt(1 - (k * 0.7) ** 2), z = k * R * Math.sqrt(max(0, 1 - u * u)) * (rnd(i, 4) < 0.5 ? 1 : -1) + sin(u * 5 + i) * 3, x = X * cos(a) - z * sin(a) * cos(tw), y = X * sin(a) + z * cos(a) * cos(tw); P.push([x, Y(y)]); } K.tube(P, [r * 0.5, r, r * 0.9, r * 0.4], m, { cast: false, bias: b - (P[4][1] / R) * 0.14 - (P[4][0] / R) * 0.08 }); };
  for (let i = 0; i < 40; i++) arc(i, -0.3, 1.9, i % 3 ? DRYG : BONE); for (let i = 40; i < 92; i++) arc(i, 0.02 + (i - 40) * 0.003, 1.5 + rnd(i, 6) * 0.8, i % 5 === 1 ? BONE : i % 7 === 2 ? GL : DRYG);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rnd(i, 7), l = 9 + rnd(i, 8) * 15, x = cos(a) * R * 0.92, y = Y(sin(a) * R * 0.9); if (y > R * 0.7 * sq && !S.hit) continue; K.tube([[x, y], [x + cos(a + 0.5) * l * 0.5, y + sin(a + 0.5) * l * 0.5], [x + cos(a + 0.9) * l, y + sin(a + 0.9) * l]], [1.3, 1, 0.4], i % 4 ? DRYG : BONE, { cast: false }); if (i % 5 === 0) K.ball(x + cos(a + 0.9) * l, y + sin(a + 0.9) * l, 2.2, 2, SEED, { cast: false }); } // とび出た 先
  for (let i = 92; i < 112; i++) arc(i, 0.16, 1.7, i % 4 ? DRYG : BONE); for (const [x, y] of [[-22, -28], [-17, -25], [-20, -21], [26, 10], [31, 13], [-6, 30], [-1, 33], [-4, 35], [30, -32], [-40, 6]]) K.ball(x, Y(y), 2.7, 2.4, SEED, { cast: true }); // すき間の 種
  leaf(K, -34, Y(-40), S.shut ? -2.0 : -2.4, 18, DRYG, { bias: 0.1 }); leaf(K, 40, Y(34), 0.6, 16, GL); for (const [x, h] of [[62, 11], [84, 8]]) sprout(K0, x, 0, h, 2, sin(t + x) * 0.6); // 通った 跡に 芽
}
const koroFx = (g, S) => { if (S.hit) for (const [x, y, l] of [[70, -30, 34], [76, -58, 42], [70, -84, 32]]) g.line([[x, y], [x + l, y + 3]], '#f0dca0', 0.75, 5); if (S.wind) for (let i = 0; i < 5; i++) g.line([[-50 + i * 26, 0], [-54 + i * 27, 4]], '#cfb466', 0.7, 6); };

// ═════ たまりざや ═════ 人の 背ほどの 豆の さや。根の 足で 立つ。はじける 寸前
function tamari(cv, S) {
  const dn = S.down, K0 = stand(cv, S, { go: 8, rot: 1.2, fall: 0.5 }), w = S.sway, q = S.wind, sw = 1 + q * 0.12 + S.breath * 0.012, op = 15 + S.breath * 1.6 + q * 9 + S.hit * 16, K = K0.sub(2, -20 + dn * 8, 0.05 + w * 0.03 + (q ? 0.05 : 0) - S.hit * 0.1);
  for (const [x, e, r, far] of [[8, 40, 4.4, 1], [-6, -34, 4.4, 1], [12, 26, 5.2, 0], [-12, -22, 5.4, 0], [0, 2, 4.8, 0]]) { K0.tube([[x * 0.6, -26 + dn * 8], [mix(x, e, 0.55), -16 - (far ? 3 : 0)], [e, -1]], [r, r * 0.8, r * 0.34], RT, { cast: !far, bias: far ? -0.3 : 0 }); for (const d of [-1, 1]) K0.tube([[mix(x, e, 0.8), -7], [e + d * 9, -0.6]], [r * 0.4, 0.5], RT, { cast: false, bias: far ? -0.3 : 0 }); }
  const N = 5, Hh = 146, cx = (u) => sin(u * PI) * -13 + u * 10, by = (i) => -12 - (i + 0.5) / N * (Hh - 24), rr = [18, 23, 25, 23, 17], P = (d, k = 1) => Array.from({ length: 21 }, (_, i) => { const u = i / 20, y = -4 - u * Hh; let r = 9 + sin(u * PI) * 9; for (let j = 0; j < N; j++) r = max(r, rr[j] * sw * Math.sqrt(max(0, 1 - ((y - by(j)) / 17) ** 2))); return [cx(u) + d * r * k * Math.pow(sin(max(0.03, min(0.97, u)) * PI), 0.22), y]; });
  const slit = (d) => Array.from({ length: 21 }, (_, i) => { const u = i / 20; return [cx(u) - 7 + d * op * 0.5 * sin(u * PI) ** 0.8, -4 - u * Hh]; }); // われ目
  const back = K.poly([...P(-1), ...P(1).reverse()], PODG, { cast: true, bias: -0.5, sph: [-6, -Hh * 0.55, 34, Hh * 0.62] }, 2); void back;
  for (let j = 0; j < N; j++) { const y = by(j), u = (-y - 4) / Hh, o = S.hit * (j - 2) * 3; K.ball(cx(u) - 7 - S.hit * 6, y + o, (5 + op * 0.5) * (rr[j] / 24), rr[j] * 0.66, SEED, { cast: true, bias: 0.08 }); K.dot(cx(u) - 11 - S.hit * 6, y - 5 + o, 2, 2.6, '#fff4d4'); }
  const half = (d) => { const id = K.poly([...slit(d), ...P(d).reverse()], PODG, { cast: true, bias: d > 0 ? -0.1 : 0.08, sph: [-10, -Hh * 0.55, 36, Hh * 0.6] }, 2); for (let j = 0; j < N; j++) { const y = by(j), u = (-y - 4) / Hh, X = cx(u) + d * (d > 0 ? 7 : 11); K.crease([[X - 7, y - 11], [X + d * 6, y - 7], [X + d * 8, y + 5]], 2, 0.24, gp(cv, id)); K.crease([[X - 9, y + 13], [X, y + 16], [X + 9, y + 13]], 2.4, -0.36, gp(cv, id)); } K.tube(slit(d), 1.7, PODG, { cast: false, bias: 0.3 }); return id; }; half(1); half(-1);
  for (const u of [0.24, 0.5, 0.74]) K.tube([[cx(u) - 7 - op * 0.5, -4 - u * Hh], [cx(u) - 7, -4 - u * Hh + 3], [cx(u) - 7 + op * 0.5, -4 - u * Hh - 1]], [0.9, 0.7, 0.9], WHI, { cast: false, ol: 'soft', bias: 0.1 }); // 引っぱられた すじ
  const T = K.sub(cx(1), -Hh - 2, w * 0.06); T.tube([[0, 2], [2, -9], [9, -17], [6, -24]], [5, 3.6, 2.6, 1.2], GR, { cast: true }); for (const [a, l] of [[-2.7, 25], [-0.3, 27], [-3.7, 17], [0.5, 19], [-1.5, 15]]) leaf(T, 0, 1, a + w * 0.05 + S.hit * 0.1, l, a < -2 ? GL : GR, { w: 1.3 }); K.tube([[cx(1) + 6, -Hh - 14], [cx(1) + 22, -Hh - 20], [cx(1) + 26, -Hh - 8], [cx(1) + 18, -Hh - 8]], [1.4, 1.1, 0.9, 0.5], GL, { cast: false }); // つる
}
const tamariFx = (g, S) => { if (S.hit) for (let i = 0; i < 11; i++) { const a = PI + (i - 5) * 0.32, r = 52 + (i % 3) * 14; g.line([[cos(a) * r - 4, -88 + sin(a) * r * 0.8], [cos(a) * (r + 15) - 4, -88 + sin(a) * (r + 15) * 0.8]], i % 2 ? '#f8d08c' : '#ecb05c', 0.95, 8); } if (S.wind) for (const [x, y] of [[-46, -128], [-50, -84], [44, -110], [46, -60]]) g.line([[x, y], [x + (x < 0 ? -7 : 7), y - 2]], '#f6f8cc', 0.9, 6); };

// ═════ かさ忘れ ═════ 古い かさ。持ち手だけで、とんとん 立つ。中から 雨が 降って いる
function kasa(cv, S) {
  const dn = S.down, hop = S.idle ? max(0, sin(S.t * TAU)) * 3 : 0, K0 = stand(cv, S, { go: 20, rot: 1.4, fall: 0.7 }), w = S.sway, c = S.wind, K = K0.sub(0, -hop, -0.07 + w * 0.03 + S.hit * -0.42 + c * 0.14), W = mix(74, 26, c) * (1 + (S.hit ? 0.05 : 0)), top = -146 + c * -8, edge = mix(-84, -44, c), n = 6;
  K0.glow(-2, -1, 20, 4, '#1c2c38', 0.5);
  const X = (i) => sin((i / n - 0.5) * PI) * W, eY = (i) => edge + cos((i / n - 0.5) * PI) * mix(9, 3, c);
  // 内がわ（暗い）と 骨
  K.poly([[X(0), eY(0)], ...Array.from({ length: 11 }, (_, i) => { const a = PI + i / 10 * PI; return [cos(a) * W * 0.98, edge + sin(a) * mix(15, 4, c)]; }), [X(n), eY(n)], [0, edge + mix(12, 6, c)]], PAPR, { cast: false, bias: -0.74 }, 2); for (let i = 0; i <= n; i++) K.tube([[0, top + 16], [X(i) * 0.62, mix(top, edge, 0.72)], [X(i) * 0.96, edge - 3]], 0.8, BONE, { cast: false, bias: -0.36 });
  // 柄・持ち手
  K.tube([[0, top + 4], [0.6, -60], [0, -13]], [2, 2.2, 2.4], BONE, { cast: true }); K.tube([[0, -20], [0, -7], [-5, -1.6], [-12, -2.6], [-13.6, -8]], [3.8, 3.9, 3.8, 3.6, 3.2], RUBS, { cast: true, bias: -0.1 }); K.tube([[-2.6, -21], [2.6, -21]], 2.6, SIL, { cast: false });
  if (!c) for (let i = 0; i <= n; i++) K.tube([[0.4, -62], [X(i) * 0.3, -78], [X(i) * 0.55, mix(top, edge, 0.68)]], 0.7, BONE, { cast: false, bias: -0.3 });
  // 布（6まい）。つぎと やぶれ
  for (const i of [0, 5, 1, 4, 2, 3]) { const a = X(i), b = X(i + 1), ya = eY(i), yb = eY(i + 1), m = (a + b) / 2, id = K.poly([[0, top], [a * 0.5, mix(top, edge, 0.17)], [a * 0.87, mix(top, edge, 0.56)], [a, ya, 1], [m, (ya + yb) / 2 - mix(9, 2, c)], [b, yb, 1], [b * 0.87, mix(top, edge, 0.56)], [b * 0.5, mix(top, edge, 0.17)]], i === 1 || i === 4 ? PAPR2 : PAPR, { cast: true, sph: [-18, edge - 20, W * 1.1 + 12, 70], bias: (2 - i) * 0.05 }, 3); K.crease([[0, top + 2], [a * 0.5, mix(top, edge, 0.17)], [a * 0.87, mix(top, edge, 0.56)], [a, ya]], 1.6, -0.4, gp(cv, id)); K.crease([[m * 0.5, mix(top, edge, 0.3)], [m * 0.86, mix(top, edge, 0.62)]], 2.2, i < 3 ? 0.2 : -0.16, gp(cv, id)); }
  for (let i = 0; i <= n; i++) K.ball(X(i), eY(i) + 0.6, 2, 2, HOR, { cast: false }); K.tube([[0, top + 4], [0, top - 6], [0.6, top - 15]], [3.4, 2, 0.8], BONE, { cast: true }); K.ball(0, top + 1, 5, 3.4, SIL, { cast: true });
  if (c < 0.5) { const id = K.poly([[-39, -118], [-25, -123], [-21, -109], [-35, -104]], PAPR2, { cast: true, bias: 0.2, n: [-0.3, -0.2] }, 0); void id; for (const [x, y, a] of [[-37, -112, 0.3], [-30, -121, 1.5], [-23, -115, 0.3], [-29, -106, 1.5]]) K.tube([[x - cos(a) * 2.6, y - sin(a) * 2.6], [x + cos(a) * 2.6, y + sin(a) * 2.6]], 0.7, WHI, { cast: false, ol: 'soft' }); K.poly([[34, -110], [43, -103], [39, -96], [47, -91], [36, -92], [32, -100]], INKB, { cast: false, bias: -0.1, ol: 'soft' }, 0); } else K.tube([[-13, -78], [0, -74], [13, -78]], 2, RUBS, { cast: true });
  K.poly([[W * 0.98, edge + 2], [W * 0.9, edge + 16 + w * 2], [W * 0.98, edge + 25 + w * 3], [W * 1.05, edge + 14 + w * 2]], PAPR, { cast: true, bias: -0.2 }, 2); // とめ帯
}
const kasaFx = (g, S) => { const t = S.idle ? S.t : 0.4; if (S.wind) return; const h = S.hit; for (let i = 0; i < 22; i++) { const x = -58 + rnd(i, 1) * 112, v = (t + rnd(i, 2)) % 1, y = -80 + v * 78, d = h ? -34 : -2; g.line([[x + d * v * 1.6, y], [x + d * v * 1.6 + d * 0.28, y + (h ? 6 : 10)]], i % 3 ? '#cfe8f0' : '#ffffff', 0.8 * (1 - v * 0.4), 5); } for (let i = 0; i < 4; i++) { const x = -44 + i * 28, u = (t + i * 0.27) % 1; g.line(ell(x, -0.5, 2 + u * 8, 0.8 + u * 2, 10), '#dff2f6', 0.7 * (1 - u), 3); } };

// ═════ 水長ぐつ ═════ 大きな 長ぐつが 一足。口まで 水。歩く 間が 合わない
function nagagutu(cv, S) {
  const dn = S.down, K0 = stand(cv, S, { go: 12, rot: 0.4, fall: 0.02 }), t = S.idle ? S.t * TAU : 0;
  const boot = (x, y, a, far, lv) => { const K = K0.sub(x, y, a), b = far ? -0.16 : 0.02, H = 96; K0.glow(x - 8, -1, 32, 5, '#16261f', 0.4);
    const id = K.poly([[-20, -H], [-19, -54], [-20, -34], [-36, -28], [-56, -21], [-62, -9], [-59, -4], [20, -4], [22, -30], [21, -60], [22, -H]], RUB, { cast: true, bias: b, sph: [-14, -46, 48, 62] }, 3); K.poly([[-63, -8], [-60, -1, 1], [-14, -1, 1], [-12, -4], [4, -4], [5, 0, 1], [22, 0, 1], [23, -9], [-20, -8]], RUBS, { cast: true, bias: b - 0.24 }, 0); for (let i = 0; i < 6; i++) K.crease([[-56 + i * 8, -7], [-56 + i * 8, -1]], 1.3, -0.4);
    K.crease([[-20, -36], [-4, -32], [12, -36], [20, -44]], 2.2, -0.34, gp(cv, id)); K.crease([[-19, -48], [-2, -44], [16, -50]], 1.9, -0.28, gp(cv, id)); K.crease([[-50, -20], [-38, -24], [-28, -20], [-26, -10]], 1.8, -0.3, gp(cv, id)); K.crease([[-13, -88], [-12, -66], [-13, -54]], 3.6, 0.36, gp(cv, id)); K.crease([[-46, -17], [-36, -21]], 3, 0.4, gp(cv, id)); for (const Y of [-79, -75]) K.crease([[-20, Y], [0, Y + 3], [21, Y]], 1, 0.26, gp(cv, id));
    const M = (k, d = 0) => ell(1, -H + d, 21.6 * k, 6.6 * k, 22); K.poly(M(1), RUB, { cast: false, bias: b - 0.5 }, 0); K.poly(M(0.9, -0.6 + lv), WATR, { cast: false, n: 'flat', bias: 0.1, ol: 'soft' }, 0); K.ink(ell(-2, -H - 1 + lv, 9 + sin(t + x) * 2, 2.6, 14), 2, '#f0fbfc', 0); K.ink([[4, -H + 2 + lv], [12, -H + 1 + lv]], 3, '#ffffff', 0); K.tube([...M(1), M(1)[0]], 1.5, RUB, { cast: false, bias: b + 0.26 });
    K.poly([[8, -H - 5], [10, -H - 12], [17, -H - 12], [18, -H - 3], [14, -H - 7]], RUBS, { cast: true, bias: b }, 1); // 引っぱる 輪
    K.poly([[2, -66], [16, -68], [17, -56], [3, -54]], RUBS, { cast: true, bias: b - 0.05, n: 'flat' }, 1); for (const [px, py] of [[4, -64], [14, -66], [15, -57.6], [5, -56]]) K.dot(px, py, 0.9, 0.9, '#2e2414'); // つぎ
    for (const [d, l] of [[-19, 18], [15, 24]]) K.tube([[d, -H + 4], [d - 0.6, -H + 4 + l * 0.6], [d, -H + 4 + l]], [1, 1.3, 1.8], WATR, { cast: false, ol: 'soft', bias: 0.1 }); };
  const st = S.idle ? max(0, sin(t)) * 5 : 0, k = S.wind;
  boot(44, -st * 0.6 - S.hit * 0, 0.05 + dn * 0.7 - k * 0.04, 1, 0); boot(-24, -(S.idle ? max(0, sin(t + 2.3)) * 5 : 0) - k * 26 + S.hit * 0, -0.03 + k * 0.32 - S.hit * 0.1 - dn * 0.5, 0, S.hit * 1.5);
}
const gutuFx = (g, S) => { if (S.hit) { for (let i = 0; i < 12; i++) { const a = PI + i / 11 * PI, r = 44 + (i % 3) * 12; g.line([[-34 + cos(a) * r * 0.7, -4 + sin(a) * r * 0.5], [-34 + cos(a) * (r + 13), -4 + sin(a) * (r + 13) * 0.66]], i % 2 ? '#bfe4ec' : '#ffffff', 0.9, 7); } g.line(ell(-36, 0, 56, 5, 18), '#dff2f6', 0.8, 5); } const t = S.idle ? S.t : 0.3; for (const [x, k] of [[-4, 0], [60, 0.5]]) { const v = (t + k) % 1; g.line([[x, -78 + v * 70], [x, -72 + v * 70]], '#dff4f8', 0.8, 5); } };

// ═════ かげ水鳥 ═════ 水面に 映った 鳥の 影だけ。上には 何も いない。羽を 広げると 輪が 立つ
function kagetori(cv, S) {
  const K = stand(cv, S, { go: 14, rot: 0.1, fall: 0 }).sub(0, -30), w = S.sway, t = S.idle ? S.t * TAU : 0, dn = S.down, op = cl(0.62 + sin(t) * 0.14 + S.wind * -0.34 + S.hit * 0.4 - dn * 0.5), sink = S.shut ? 0.1 : 0, A = 104, Bb = 35;
  // 水面（浅い 皿の ように 光る）
  const wt = K.poly(Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU, r = 1 + sin(a * 5 + 1) * 0.025; return [cos(a) * A * r, sin(a) * Bb * r]; }), WATR, { cast: true, n: 'flat', bias: 0.1 }, 4); for (const [x, y, l] of [[-60, -13, 34], [30, -20, 40], [54, 9, 30], [-40, 19, 44]]) K.crease([[x - l / 2, y], [x, y - 1.4], [x + l / 2, y]], 1.8, 0.5, gp(cv, wt));
  // 影の 鳥: 首の 長い 水鳥。羽は 上下に 開く（水面に ねて いる）
  const m = INKB, o = L(K, wt, { ol: 'soft' }), F = K.sub(4, 1, 0, 1 - sink); for (const d of [-1, 1]) { const y = (v) => d * v * mix(0.3, 1.12, op), q = F.poly([[-24, y(3)], [-18, y(12)], [-4, y(22)], [20, y(28)], [44, y(27), 1], [36, y(22)], [52, y(21), 1], [40, y(16)], [54, y(14), 1], [40, y(10)], [46, y(6)], [20, y(4)]], m, { ...o, bias: d < 0 ? 0.04 : -0.06 }, 3); for (const [a, b] of [[2, 16], [14, 18], [28, 17]]) F.crease([[a - 12, y(6)], [a, y(b * 0.7)], [a + 10, y(b + 3)]], 1.4, 0.34, gp(cv, q)); }
  F.poly([[-34, 0], [-22, -7], [6, -8.4], [34, -5], [60, -7], [78, -3], [66, 0], [78, 3.4], [60, 7], [34, 5], [6, 8.4], [-22, 7]], m, { ...o, bias: 0.12 }, 3); F.tube([[-26, 0], [-46, -4 + w * 2], [-60, 4 + w * 2], [-72 - S.hit * 9, 0]], [6, 4.4, 4, 4], m, { ...o, bias: 0.12 }); F.poly([[-68 - S.hit * 9, -5], [-80 - S.hit * 9, -4], [-98 - S.hit * 9, 1, 1], [-80 - S.hit * 9, 4], [-68 - S.hit * 9, 5]], m, { ...o, bias: 0.14 }, 3); if (!S.shut) F.dot(-77 - S.hit * 9, -1, 1.4, 1, '#d8f2f6');
  // 立ち上がる 輪: 羽の 先から、薄い 水の かべ
  for (const [r, h, k] of [[1.02, 9 + op * 30, 0], [0.72, 4 + op * 16, 1]]) { const n = 26, P = [], Q = []; for (let i = 0; i <= n; i++) { const a = PI + i / n * PI, x = cos(a) * A * r, y = sin(a) * Bb * r, v = h * (0.8 + 0.2 * sin(i * 1.3 + t)) * (0.55 + 0.45 * abs(cos(a))); P.push([x, y]); Q.unshift([x * 1.03, y - v]); } thin(cv, K.poly([...P, ...Q], WATR, { cast: false, bias: 0.24, ol: 'soft' }, 2), 0.58); K.tube([...Q].reverse(), k ? 0.9 : 1.3, WATR, { cast: false, bias: 0.6, ol: 'soft' }); for (let i = 2; i < n; i += 4) K.ball(Q[i][0], Q[i][1] - 3 - (i % 3) * 2, 1.6, 1.9, WATR, { cast: false, bias: 0.4 }); }
  for (const [r, h] of [[1.03, 3 + op * 9]]) { const P = [], Q = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI, x = cos(a) * A * r, y = sin(a) * Bb * r; P.push([x, y]); Q.unshift([x * 1.02, y - h * (0.6 + 0.4 * sin(i * 2.1 + t))]); } thin(cv, K.poly([...P, ...Q], WATR, { cast: false, bias: 0.16, ol: 'soft' }, 2), 0.56); K.tube([...Q].reverse(), 1, WATR, { cast: false, bias: 0.6, ol: 'soft' }); }
}
const kageFx = (g, S) => { if (S.hit) for (let i = 0; i < 7; i++) { const x = -76 - i * 9, h = 34 - i * 3; g.line([[x, -26], [x - 5, -26 - h * 0.6], [x - 14, -26 - h]], i % 2 ? '#bfe6ee' : '#ffffff', 0.85, 7); } };

// ═════ せきとめ ═════ 水路に 横たわる 平たい 生き物。せなかは こけの 石。後ろに 水が たまる
function sekitome(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 10, rot: 0.2, fall: 0 }), w = S.sway, b = S.breath * 1.8, up = S.wind * 8 - dn * 10, Y = (v) => v - (b + up) * cl(-v / 60);
  // たまった 水（右 = 上流）
  { const h = 34 + S.wind * 16 - S.hit * 20, id = K.poly([[58, 0], [60, -h], [84, -h - 2], [122, -h + 1], [128, -h * 0.5], [126, 0]], WATR, { cast: false, bias: 0.04, n: [0, -0.2] }, 2); K.ink([[64, -h + 1], [90, -h - 1], [120, -h + 2]], 4, '#f4fdfd', 4); for (const [x, q] of [[80, 0.4], [104, 0.6], [92, 0.75]]) K.crease([[x - 11, -h * q], [x, -h * q - 1.4], [x + 11, -h * q]], 1.6, 0.36, gp(cv, id)); }
  // ひれの ような 後ろ足・尾
  K.poly([[70, -5], [92, -26], [112, -22 + w * 2], [118, -8 + w], [98, -2], [74, 0]], SKN, { cast: true, bias: -0.1 }, 3); for (const x of [92, 102]) K.crease([[78, -8], [x, -14], [x + 12, -14 + w]], 1.4, -0.3);
  const B = K.poly([[-92, -3], [-94, Y(-20)], [-78, Y(-38)], [-44, Y(-56)], [0, Y(-64)], [44, Y(-56)], [76, Y(-36)], [92, Y(-14)], [90, 0], [40, 4], [-40, 4]], SKN, { cast: true, sph: [-14, -28, 108, 46] }, 4); void B;
  K.poly([[-88, -2], [-90, -11], [-60, -9], [0, -7], [60, -8], [88, -8], [88, 0], [40, 4], [-40, 4]], BEL, { cast: false, bias: -0.2 }, 3);
  // せなか: 平たい 石を ならべた よう
  const ST = [[-52, -46, 24, 11], [-14, -58, 27, 12], [26, -55, 25, 12], [58, -38, 21, 11], [-34, -34, 22, 10], [6, -41, 25, 11], [40, -34, 20, 9], [-64, -28, 14, 8], [74, -21, 13, 8]]; ST.forEach(([x, y, a, c], i) => { const id = K.poly(Array.from({ length: 9 }, (_, q) => { const t = q / 9 * TAU, r = 0.88 + rnd(i * 9 + q, 3) * 0.22; return [x + cos(t) * a * r, Y(y) + sin(t) * c * r]; }), STN, { cast: true, bias: (i % 3) * 0.06 - 0.04 }, 2); K.crease([[x - a * 0.5, Y(y) - c * 0.2], [x, Y(y) + c * 0.1], [x + a * 0.3, Y(y) + c * 0.6]], 1.4, -0.32, gp(cv, id)); K.crease([[x - a * 0.7, Y(y) - c * 0.4], [x - a * 0.1, Y(y) - c * 0.74]], 1.8, 0.4, gp(cv, id)); });
  for (const [x, y, r] of [[-30, -61, 15], [12, -67, 17], [46, -56, 13], [-60, -48, 11], [66, -40, 10], [-12, -42, 9], [28, -42, 9]]) { K.poly(ell(x, Y(y), r * 1.2, r * 0.42, 12), MSS, { cast: false, ol: 'soft' }, 3); for (let i = 0; i < 5; i++) K.lock([x + (i - 2) * r * 0.4, Y(y) + 1], [x + (i - 2) * r * 0.45, Y(y) - 5], [x + (i - 2) * r * 0.55 + w * 1.5, Y(y) - 9 - (i % 2) * 3], 1.6, MSS); } sprout(K, 20, Y(-70), 13, 2, w * 2);
  // 顔: 大きな、ねむそうな 口。目は 上に、細く
  const H = K.sub(-80, Y(-18), -S.hit * 0.08); H.poly([[24, -18], [2, -22], [-20, -15], [-33, -3], [-30, 11], [-10, 19], [22, 18]], SKN, { cast: true, sph: [-6, -6, 32, 24], bias: 0.05 }, 4); H.poly([[-32, 3], [-24, 14], [-4, 21], [20, 19], [20, 10], [-10, 9]], BEL, { cast: false, bias: -0.06 }, 3); const op = S.hit * 5 + (S.idle ? S.breath * 0.8 : 0); if (op > 1.6) H.poly([[-33, 1], [-12, 4 - op * 0.3], [12, 3], [-8, 6 + op], [-27, 4 + op]], INKB, { cast: false }, 3); else H.crease([[-33, 2], [-14, 6.4], [6, 4.4], [15, -1]], 2.6, -0.6); for (const x of [-22, -2]) { H.ball(x, -15, 6.4, 5.4, SKN, { cast: true, bias: 0.1 }); if (S.hurt || S.shut) H.ink([[x - 4.4, -13.4], [x, -12], [x + 4.4, -13.8]], 5, '#1a1f26', 0); else { H.poly([[x - 5, -14.6], [x + 5, -15.4], [x + 3.6, -11.4], [x - 3.8, -11]], WHI, { cast: false, ol: 'soft' }, 2); H.ball(x - 1.4, -13, 1.9, 1.7, INKB, { cast: false, ol: 'none', bias: -0.3 }); H.ink([[x - 6, -14.6], [x, -16.2], [x + 6, -15.4]], 5, '#1a1f26', 0); } } for (const x of [-27, -25]) H.dot(x, -4, 0.9, 0.8, '#1a1f26'); for (const [x, y] of [[-14, 0], [-6, -5], [4, -2], [10, -9]]) H.dot(x, y, 1.4, 1.1, '#5f6b74');
  K.poly([[-58, -10], [-50, -14], [-38, -8], [-34, 2], [-46, 4], [-62, 4], [-66, 0]], SKN, { cast: true, bias: 0.08 }, 3); for (const x of [-60, -53, -46]) K.ball(x, 2, 3.4, 2.4, SKN, { cast: false, bias: 0.12 }); // 前足
}
const sekiFx = (g, S) => { const t = S.idle ? S.t : 0.4; if (S.hit) for (let i = 0; i < 10; i++) { const y = -4 - i * 4.4; g.line([[-104 - (i % 3) * 14, y], [-60 + i * 4, y - 6], [40, y - 10]], i % 3 ? '#a8dce8' : '#ffffff', 0.7, 6); } else for (const [x, k] of [[-20, 0], [30, 0.5]]) { const v = (t + k) % 1; g.line([[x + v * -16, -1], [x - 12 + v * -16, 1]], '#dff2f6', 0.7 * sin(v * PI), 5); } };

const M = (size, pad, kind, paint, over) => ({ size, u: 2, pad, kind, paint, over });
export const C19A = {
  c19a_jishi: M([118, 74], [12, 12], 'dash', jishi, jishiFx), c19a_hamaki: M([80, 88], [28, 12], 'cast', hamaki, hamakiFx), c19a_korogari: M([92, 72], [26, 18], 'dash', korogari, koroFx), c19a_tamari: M([72, 98], [24, 10], 'cast', tamari, tamariFx),
  c19a_kasa: M([86, 86], [24, 16], 'swing', kasa, kasaFx), c19a_nagagutu: M([88, 58], [24, 24], 'swing', nagagutu, gutuFx), c19a_kagetori: M([118, 52], [16, 14], 'cast', kagetori, kageFx), c19a_sekitome: M([128, 44], [12, 16], 'cast', sekitome, sekiFx),
};
void stick; void TWB;
