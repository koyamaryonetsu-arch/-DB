// 第6部 第1章 第1幕: 船呑みの 横顔（物語の 大きな 絵。c18-maw.js が ならべる）※ ネタバレ注意
//   戦いの 絵（mon-fine-c18a-boss.js）と おなじ 色・歯・えらの 帆・くちびる。左を 向く。はかりは 頭の はんぶんの 高さ r = 40たんい（PX 画素）
//   head 上あごと 頭 / jaw 下あご / gill えらの 帆 / body まっすぐな 体（左の はしが 頭の がわ）/ top・low 正面の 口の 上・下 / fog 体の 影だけ（遠さの かすみ）
import { MonCanvas, mix, at, thicken } from './mon-fine-kit.js';
import { kit } from './paint-kit.js';
import { makeCanvas } from './pixel.js';
import { C18M, L, gp, rope, barnacle, rnd } from './mon-fine-c18a.js';
import { FUNA18, shipTooth } from './mon-fine-c18a-boss.js';

const { sin, cos, PI } = Math, { DEEP, PALE, OLDS, LIP } = FUNA18, { ROPE, WOOD, WOODG, IRON, VOID } = C18M;
export const MAW_R = 160, HINGE = [-4, 9]; // 1r の 画素・あごの ちょうつがい（たんい）
// x0〜x1・y0〜y1（たんい）の 1まい
function sheet([x0, y0, x1, y1], paint, fade) {
  const w = Math.ceil((x1 - x0) / 2) * 2, h = Math.ceil((y1 - y0) / 2) * 2, cv = new MonCanvas(w, h, 0), K = kit(cv, at(-(x0 + x1) / 2, -y1, 0, 1)); paint(K, cv);
  const m = thicken(cv.finish({ cast: 0.7 })), c = makeCanvas(m.w, m.h); if (fade) for (let y = 0, i = 3; y < m.h; y++) for (let x = 0; x < m.w; x++, i += 4) if (m.rgba[i]) m.rgba[i] *= Math.max(0, Math.min(1, fade(x0 + x / m.w * (x1 - x0), y0 + y / m.h * (y1 - y0))));
  c.getContext('2d').putImageData(new ImageData(m.rgba, m.w, m.h), 0, 0); return { c, x: x0 / 40, y: y0 / 40, w: (x1 - x0) / 40, h: (y1 - y0) / 40 };
}
const P2 = (p, q, u, b = 0) => [mix(p[0], q[0], u), mix(p[1], q[1], u) + b];
// 帆の ひれ: 棒 l = [[根もと, 先], …] の 間に 破れた 帆
function sails(K, cv, l, o = {}) {
  for (let i = 0; i < l.length - 1; i++) { const [p, q] = l[i], [p2, q2] = l[i + 1], t = 0.4 + rnd(i, o.s || 3) * 0.26, id = K.poly([p, [...P2(p, q, 0.95), 1], P2(P2(q, q2, 0.22), p, 0.12), [...P2(q, q2, 0.36, 2), 1], P2(P2(q, q2, t), p, 0.34), [...P2(q, q2, 0.68, 2), 1], P2(P2(q, q2, 0.8), p2, 0.16), [...P2(p2, q2, 0.92), 1], p2], OLDS, { cast: true, bias: (o.bias || 0) - i * 0.05, n: [0.05, -0.25] }, 3); for (const k of [0.32, 0.64]) K.crease([P2(p, p2, k), P2(P2(p, q, 0.5), P2(p2, q2, 0.5), k), P2(P2(q, q2, k), P2(p, p2, k), 0.24)], 1.6, k < 0.5 ? -0.28 : 0.2, gp(cv, id)); K.crease([P2(p, q, 0.55), P2(P2(p, q, 0.55), P2(p2, q2, 0.55), 0.5, 3), P2(p2, q2, 0.55)], 1, -0.3, gp(cv, id)); }
  for (const [p, q] of l) { K.tube([p, P2(p, q, 0.5, 2), q], o.r || [3.4, 2.8, 1.6], WOOD, { cast: true }); for (const k of [0.36, 0.64]) { const [x, y] = P2(p, q, k, 1.6); K.tube([[x - 1.8, y - 3], [x + 1.8, y + 3]], 1, ROPE, { cast: false }); } }
}
const BIG = [1, 0.62, 0.86, 0.5, 1.08, 0.7, 0.94, 0.56];
const lipOn = (K, cv, P, r, b) => { const id = K.tube(P, [r * 0.6, r, r * 0.9, r * 1.12, r * 0.9, r * 0.7], LIP, { cast: true, bias: b }); for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26 * (P.length - 1), k = Math.min(P.length - 2, Math.floor(u)), [x, y] = P2(P[k], P[k + 1], u - k); K.crease([[x - 0.6, y - r], [x + 0.4, y + (i % 3 ? 0 : r)]], 0.8 + (i % 3) * 0.4, i % 2 ? -0.32 : 0.2, gp(cv, id)); } return id; };
const head = (K, cv) => {
  sails(K, cv, [[[26, -46], [58, -84]], [[8, -52], [30, -100]], [[-10, -54], [2, -102]], [[-24, -50], [-24, -86]]], { bias: -0.14, s: 5 }); // 頭の 帆の ひれ
  const E = [[-114, 0], [-92, 4], [-66, 2], [-40, 4], [-18, 9], [-4, 14]]; for (let i = 0; i < 11; i++) { const u = (i + 0.4) / 11 * 4.6, k = Math.floor(u), [x, y] = P2(E[k], E[k + 1], u - k), b = BIG[(i + 4) % 8] * (1.16 - i * 0.045); shipTooth(K.sub(x, y - 1, 0.1 - rnd(i, 4) * 0.24), i, 34 * b, b, 0, i % 2 ? 1 : -1); }
  const id = K.poly([[50, -30], [30, -49], [8, -56], [-14, -54], [-30, -46], [-42, -37], [-66, -32], [-94, -27], [-112, -19], [-119, -8], [-114, 2], [-90, 4], [-62, 2], [-34, 5], [-8, 14], [18, 24], [42, 24], [54, 0]], DEEP, { sph: [-24, -30, 86, 50], cast: true }, 4), G = gp(cv, id);
  K.poly([[-10, 12], [20, 20], [50, 8], [60, 40], [-10, 40]], DEEP, L(K, id, { bias: -0.2 }), 4);
  for (const [l, r, d] of [[[[40, -40], [4, -48], [-20, -44]], 2.4, 0.26], [[[46, -28], [10, -36], [-18, -32]], 2, -0.28], [[[-46, -34], [-76, -26], [-108, -18]], 2, 0.24], [[[-42, -26], [-74, -18], [-106, -11]], 2, -0.3], [[[-46, -14], [-76, -8], [-108, -4]], 1.6, -0.22], [[[-18, -14], [-4, 0], [10, 14]], 2.2, -0.32], [[[-8, -18], [8, -4], [24, 14]], 1.6, 0.2], [[[16, -30], [30, -10], [34, 14]], 2.2, -0.28], [[[-24, -8], [-34, -2], [-48, -2]], 1.4, -0.3], [[[-56, -28], [-60, -14], [-56, -2]], 1.2, -0.2], [[[-78, -24], [-82, -12], [-80, 0]], 1.2, -0.2]]) K.crease(l, r, d, G);
  for (let i = 0; i < 20; i++) { const x = 44 - rnd(i, 1) * 146, y = -44 + rnd(i, 2) * 44, r = 2 + rnd(i, 3) * 4.4; K.poly([[x - r, y], [x - r * 0.2, y - r * 0.6], [x + r, y - r * 0.1], [x + r * 0.2, y + r * 0.6]], DEEP, L(K, id, { bias: i % 3 ? -0.16 : 0.12 }), 3); }
  for (const l of [[[20, -44], [32, -30], [42, -26]], [[26, -46], [38, -34], [46, -31]], [[-66, -28], [-74, -20], [-86, -18]]]) K.crease(l, 1.5, 0.5, G); // 古い 傷
  K.poly([[-108, -13], [-103, -17], [-98, -13], [-102, -10]], VOID, L(K, id, { ol: 'soft' }), 3);
  { K.tube([[14, -46], [28, -72], [38, -92]], [1.9, 1.8, 1.5], WOOD, { cast: true }); K.ball(38, -92, 2.8, 2.8, IRON, { cast: false }); rope(K, [[30, -76], [44, -66], [56, -36]], 1.4); } barnacle(K, [[-2, -50, 4.4], [6, -52, 3.2], [-8, -46, 3], [-88, -22, 3.8], [-80, -24, 2.8], [30, 6, 3.6], [36, 0, 2.6]]);
  // 目: 小さく、くぼみの 奥（光は 画面の ほうで）
  K.poly([[-46, -23], [-40, -33], [-27, -34], [-17, -25], [-24, -17], [-38, -16]], DEEP, L(K, id, { bias: -0.42 }), 4); K.ball(-32, -23.6, 7, 4.4, VOID, { cast: false }); K.tube([[-46, -22.6], [-35, -28.4], [-20, -29]], [1.4, 3.6, 1.4], DEEP, { cast: true, ol: 'soft', bias: 0.02 });
  lipOn(K, cv, E, 5.4, 0.02); rope(K, [[-94, 5], [-80, 17], [-62, 16], [-46, 6]], 1.3);
};
export const EYE18 = [-32.6, -22.6]; // 目の いち（たんい）
const jaw = (K, cv) => {
  const E = [[-108, 13], [-86, 14], [-60, 13], [-34, 15], [-12, 17], [0, 18]]; for (let i = 0; i < 10; i++) { const u = (i + 0.4) / 10 * 4.4, k = Math.floor(u), [x, y] = P2(E[k], E[k + 1], u - k), b = BIG[(i + 2) % 8] * (1.12 - i * 0.05); shipTooth(K.sub(x, y + 1, PI + 0.06 - rnd(i, 7) * 0.24), i, 30 * b, b, -0.06, i % 2 ? 1 : -1); }
  const id = K.poly([[54, 6], [30, 12], [4, 16], [-26, 14], [-60, 12], [-94, 11], [-110, 12], [-115, 19], [-106, 28], [-82, 36], [-46, 43], [-6, 47], [34, 44], [56, 30]], DEEP, { sph: [-30, 16, 90, 40], cast: true, bias: -0.1 }, 4), G = gp(cv, id);
  K.poly([[-112, 25], [-80, 25], [-40, 29], [4, 32], [58, 26], [60, 60], [-112, 60]], PALE, L(K, id, { sph: [-30, 24, 90, 34], bias: -0.24 }), 4);
  for (let i = 0; i < 9; i++) { const x = -92 + i * 17; K.crease([[x, 27 + i * 0.5], [x + 5, 36], [x + 14, 47]], 1.9, i % 2 ? -0.3 : -0.18, G); K.crease([[x + 3.4, 28 + i * 0.5], [x + 8.4, 36], [x + 17.4, 47]], 1, 0.22, G); } for (const l of [[[-104, 20], [-60, 21], [0, 25], [48, 20]]]) K.crease(l, 2, 0.24, G);
  for (let i = 0; i < 8; i++) { const x = 40 - rnd(i, 11) * 136, y = 17 + rnd(i, 12) * 9, r = 2 + rnd(i, 13) * 3; K.poly([[x - r, y], [x, y - r * 0.6], [x + r, y], [x, y + r * 0.6]], DEEP, L(K, id, { bias: -0.18 }), 3); } barnacle(K, [[-100, 24, 3.4], [-93, 27, 2.6], [22, 24, 3.4]]);
  lipOn(K, cv, E, 4.8, -0.1);
};
const gill = (K, cv) => {
  const id = K.poly([[6, -34], [18, -30], [24, -6], [20, 20], [8, 36], [2, 30], [10, 8], [10, -16]], VOID, { cast: false, ol: 'none' }, 4); void id;
  sails(K, cv, [[[12, -32], [62, -86]], [[18, -14], [104, -48]], [[18, 6], [112, 4]], [[12, 24], [88, 50]]], { bias: -0.02, s: 9, r: [4, 3.2, 1.8] });
  const c = K.tube([[8, -37], [17, -24], [21, -2], [16, 20], [6, 36]], [2.4, 4, 4.8, 4, 2.4], DEEP, { cast: true, bias: 0.06 }); K.crease([[14, -24], [18, -2], [13, 20]], 1.2, 0.3, gp(cv, c));
};
export const BODY_L = 11.2, BODY_N = 0.72; // 体の 長さ（r）・体の 絵だけの はかり
const body = (K, cv) => { // 頭は 左。背は 上
  const l = []; for (let i = 0; i <= 16; i++) { const x = 8 + i * 26, h = 20 + rnd(i, 21) * 16; l.push([[x, -24], [x + 12, -28 - h]]); }
  for (let i = 0; i < l.length - 1; i++) { const [p, q] = l[i], [p2, q2] = l[i + 1]; const id = K.poly([p, [...P2(p, q, 0.9), 1], P2(q, q2, 0.3, 9), [...P2(q, q2, 0.5, 3), 1], P2(q, q2, 0.66, 13), [...P2(p2, q2, 0.7), 1], p2], OLDS, { bias: -0.26 - (i % 2) * 0.06, cast: false }, 3); K.crease([P2(p, p2, 0.4), P2(q, q2, 0.4, 12)], 1.3, -0.26, gp(cv, id)); } for (const s of l) K.tube(s, [2.4, 1.5], WOODG, { bias: -0.16, cast: false });
  const id = K.poly([[-60, -29], [460, -29], [460, 29], [-60, 29]], DEEP, { cast: true, n: (x, y) => [0, 0], bias: 0 }, 0), G = gp(cv, id); for (const [y0, y1, b] of [[-30, -25, -0.1], [-25, -10, 0.24], [-10, 3, -0.02], [3, 13, -0.3], [13, 30, -0.62]]) K.poly([[-60, y0], [460, y0], [460, y1], [-60, y1]], DEEP, L(K, id, { n: [0, 0], bias: b }), 0);
  K.poly([[-60, 18], [460, 18], [460, 29], [-60, 29]], PALE, L(K, id, { bias: -0.5, n: [0, 0.4] }), 0);
  for (let a = 0; a < 3; a++) { const x0 = -30 + a * 160; for (const [y, r, d] of [[-17, 2.6, 0.28], [-12, 1.1, -0.2], [13, 1.4, -0.22]]) K.crease([[x0 + 12, y], [x0 + 90, y + 1], [x0 + 178, y]], r, d, G); 
    for (let i = 0; i < 12; i++) { const x = x0 - 14 + i * 16; K.crease([[x, -26], [x + 5, 0], [x, 26]], 1.3, i % 2 ? -0.24 : 0.13, G); K.dot(x + 8, 5, 1.9, 1.6, '#6fb0b0'); K.dot(x + 8, 5, 0.9, 0.8, '#d8fff4'); } for (let i = 0; i < 12; i++) { const x = x0 + rnd(i + a * 20, 31) * 170, y = -20 + rnd(i + a * 20, 32) * 34, r = 2 + rnd(i, 33) * 3.6; K.poly([[x - r, y], [x, y - r * 0.6], [x + r, y], [x, y + r * 0.6]], DEEP, L(K, id, { bias: i % 3 ? -0.18 : 0.12 }), 3); } } barnacle(K, [[60, -20, 3], [67, -18, 2.2], [210, 10, 3], [330, -14, 2.8], [338, -16, 2]]);
};
// 正面の 口（うずの 中）: 上の くちびる・下の くちびる。はしは 闇に とける
const ring = (up) => (K, cv) => { const e = (a) => [cos(a) * 66, sin(a) * 44 * (up ? -1 : 1)], n = up ? 11 : 10; for (let i = 0; i < n; i++) { const a = PI * (0.08 + 0.84 * (i + 0.5) / n), [x, y] = e(a), b = BIG[(i + (up ? 0 : 3)) % 8]; shipTooth(K.sub(x, y, (up ? -x / 66 * -0.3 : PI + x / 66 * -0.3)), i, 34 * b, b, -0.14, x > 0 ? -1 : 1); } lipOn(K, cv, Array.from({ length: 11 }, (_, i) => e(PI * (1 - i / 10))), 6, -0.14); };
let made = null;
export function mawArt() { // 1度だけ
  if (made) return made; const side = (x) => (78 - Math.abs(x)) / 22;
  made = { head: sheet([-126, -108, 66, 62], head), jaw: sheet([-122, -34, 62, 52], jaw), gill: sheet([-2, -94, 120, 58], gill), body: sheet([-24, -68, 424, 34], body), top: sheet([-80, -54, 80, 16], ring(1), side), low: sheet([-80, -12, 80, 54], ring(0), side) };
  const b = made.body, f = makeCanvas(b.c.width, b.c.height), g = f.getContext('2d'); g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#767c83'; g.fillRect(0, 0, f.width, f.height); made.fog = f; return made;
}
