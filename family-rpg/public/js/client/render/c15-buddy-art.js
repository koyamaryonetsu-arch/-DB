// 第5部: 相棒の 恐竜の 子（第150回）。4段に 育つ・しぐさ・大きい 顔・卵
//   名前: c15_buddy（1段め）・c15_buddy_1〜4・5（第158回。4と おなじ 体で、顔つきと 角だけ 少し 大人）・6（第159回。5より もう 少し 大人）、うしろに
//     _warau（笑う）・_odoroku（おどろく）・_nemui（ねむい）・_sabishii（さびしい）
//     しぐさ（4方向 × 2コマ）: _sit（すわる）・_sniff（地面を かぐ）・_spin（しっぽを 追う）・_yawn（あくび）・_joy（よろこぶ）・_sleep（まるく ねむる）・_roar（ほえる）
//     大きい 顔: _face・_face_<気もち>・_face_roar・_face_yawn（40×40。台本の showMon 'npc:…'）
//   例: c15_buddy_2_joy・c15_buddy_face_warau。卵: c15_egg・c15_egg_crack（ひび）・c15_egg_hatch（かおを 出す）
//   ★ 種類は KIND で きまる。体・足・しっぽは おなじで、KINDS の 色・くび・頭（よこ・前・うしろ）だけ ちがう ＝ 三本角 ⇔ 首長 を 1行で かえられる
import { MonCanvas, thicken, M6, shape, at, curve, mirror, lock, eye, ink, dot, mix } from './mon-fine-kit.js';
import { Painter } from './pixel.js';

export const KIND = 'trike'; // 'trike'（三本角の子）・'longneck'（首長の子）
const soft = (r, ln, th) => M6(r, ln, th || [-0.48, -0.16, 0.18, 0.54, 0.88]);
const APR = soft(['#b05a28', '#d67c34', '#f8a848', '#ffc66c', '#ffe09c', '#fff4d4'], '#6a3420'), APRD = soft(['#8e4a26', '#b46a30', '#dc9244', '#f0b468', '#ffd49a', '#fff0d0'], '#5a2c1c'), CREAM = soft(['#c49c80', '#e2c0a0', '#fae4c6', '#fff6e4', '#ffffff', '#ffffff'], '#7a4c3c');
const PETAL = soft(['#a83a58', '#d05870', '#f4808a', '#ffaaa6', '#ffd4c8', '#fff4ee'], '#6a1e3a'), TEAL = soft(['#1c5a62', '#2a807e', '#46aa98', '#78ceae', '#b4ecc8', '#eefce8'], '#143c46'), TEALD = soft(['#17464e', '#226668', '#388a80', '#62b096', '#9cd8b4', '#d8f6d8'], '#10323c'), CORAL = soft(['#a04038', '#cc6248', '#f48a62', '#ffb088', '#ffd8b4', '#fff4e4'], '#5e2420');
const LEAF = soft(['#2a6a3a', '#3e8e44', '#62b450', '#94d668', '#ccf294', '#f8ffd8'], '#1a4a2c'), MAW = M6(['#5a1830', '#7a2440', '#a03a52', '#c85a6a', '#e88890', '#ffc0c0'], '#3a0c20'), TONG = M6(['#c04a60', '#dc6878', '#f48a92', '#ffaeb0', '#ffd0cc', '#ffffff'], '#8a2a44');
const claw = soft(['#7a4c34', '#a87246', '#d8a45c', '#f4cf86', '#fff0bc', '#ffffff'], '#4a2818'); // 角・くちばし
const IRIS = ['#0c4450', '#1f9a94', '#a8f4d8'], LINE = '#4a2430';

// 大きさを かえても おなじ 書き方で かける どうぐ（F = at(...)）
function kit(cv, F) {
  const s = F.s, R = (r) => (Array.isArray(r) ? r.map((v) => v * s) : r * s);
  return {
    cv, F, s, sub: (x, y, rot = 0, k = 1) => kit(cv, at(...F([x, y]), F.rot + rot, s * k)),
    part: (o = {}) => cv.part({ ol: 'line', ...o }),
    poly(l, m, o = {}, n = 4) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }); const g = { n: 'sphere', ...o }; if (o.sph) { const c = F([o.sph[0], o.sph[1]]); g.sph = [c[0], c[1], o.sph[2] * s, o.sph[3] * s]; } cv.poly(n ? shape(F.all(l), n) : F.all(l), m, g); return id; },
    ball(x, y, a, b, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast }); cv.ell(...F([x, y]), a * s, b * s, m, { ...o, rot: (o.rot || 0) + F.rot }); return id; },
    tube(p, r, m, o = {}) { const id = cv.part({ ol: o.ol || 'line', clip: o.clip, cast: o.cast, root: o.root }); const C = curve(F.all(p), 6), n = C.length - 1, q = R(r); cv.stroke(C, Array.isArray(q) ? C.map((_, i) => { const u = i / n * (q.length - 1), k = Math.min(q.length - 2, Math.floor(u)); return mix(q[k], q[k + 1], u - k); }) : q, m, { bias: o.bias || 0 }); return id; },
    lock(a, b, c, r, m, o = {}) { cv.part({ ol: 'line', cast: false }); lock(cv, F(a), F(b), F(c), r * s, m, { tip: 0.22, root: false, ...o }); },
    ink: (l, t = 3, c = LINE, n = 5) => ink(cv, n ? curve(F.all(l), n) : F.all(l), c, Math.max(2, Math.round(t * Math.sqrt(s)))),
    dot: (x, y, a, b, c) => dot(cv, ...F([x, y]), a * s, b * s, c),
    glow: (x, y, a, b, c, k) => cv.glaze(...F([x, y]), a * s, b * s, c, k),
    crease: (l, w, d, parts) => cv.crease(curve(F.all(l), 5), w * s, d, { parts }),
    eye: (x, y, w, h, o) => eye(cv, ...F([x, y]), w * s, h * s, o),
  };
}

// ───── 目・口（どの 種類でも おなじ）─────
function eyeOf(K, x, y, w, h, side, S) {
  w *= S.eye || 1; h *= S.eye || 1; y += (S.eye ? 1 - S.eye : 0) * 1.2;
  const m = S.mood;
  if (S.shut || m === 'warau') { const u = m === 'warau' ? -1 : 1; K.ink([[x - w * 0.5, y + (u < 0 ? h * 0.16 : 0)], [x, y + u * h * 0.24 + (u < 0 ? 0 : 0.2)], [x + w * 0.5, y + (u < 0 ? h * 0.16 : 0)]], 4); return; }
  K.eye(x, y, w * (m === 'odoroku' ? 1.12 : 1), h * (m === 'odoroku' ? 1.12 : 1), { side, iris: IRIS, lid: m === 'nemui' ? 0.42 : m === 'odoroku' ? 0 : m === 'sabishii' ? 0.2 : 0.08, tilt: m === 'sabishii' ? -0.24 : S.act === 'roar' ? 0.2 : -0.04, pr: m === 'odoroku' ? 0.42 : 0.6, ir: m === 'odoroku' ? 0.78 : 0.92, look: S.act === 'sniff' ? [0, 0.4] : [side ? -0.14 : 0, 0.02], bold: true, rim: LINE });
  if (K.s > 0.8) { K.dot(x + w * 0.16, y + h * 0.24, w * 0.1, h * 0.09, '#ffffff'); }
}
const cheer = (S) => S.mood === 'warau' || S.act === 'joy';

// ───── 三本角の 頭 ─────
// えりかざりは 花びらの 形（5まい。育つと 大きく なる）。角は はじめ つぼみ、だんだん のびる
const petals = (K, list, r, old) => { for (const [x, y, a, k = 1] of list) { const Q = K.sub(x, y, a), id = Q.poly([[-r * 0.62 * k, r * 0.5], [-r * 0.86 * k, -r * 0.5], [-r * 0.4 * k, -r * 1.12 * k], [0, -r * 0.98 * k], [r * 0.4 * k, -r * 1.12 * k], [r * 0.86 * k, -r * 0.5], [r * 0.62 * k, r * 0.5]], PETAL); Q.poly([[-r * 0.28 * k, r * 0.2], [-r * 0.36 * k, -r * 0.36], [0, -r * 0.7 * k], [r * 0.36 * k, -r * 0.36], [r * 0.28 * k, r * 0.2]], CREAM, { ol: 'none', clip: id, cast: false, bias: 0.05 }); if (old) Q.poly([[-r * 0.24 * k, -r * 0.92 * k], [0, -r * 1.44 * k], [r * 0.24 * k, -r * 0.92 * k]], claw, { cast: false }, 0); } };
// 5段め: 角の ふしと、目の 上の ほね（少し きりっと）
const rings = (K, l) => { for (const [a, b, c, d] of l) K.ink([[a, b], [(a + c) / 2 - 0.2, (b + d) / 2 + 0.3], [c, d]], 2, '#8a5a34'); };
const brow = (K, x, y, d) => K.poly([[x - d * 3.4, y + 0.9], [x - d * 1, y - 0.7], [x + d * 2.6, y - 1.5], [x + d * 3.8, y - 0.7], [x + d * 1.4, y + 0.4], [x - d * 1.4, y + 1.1]], APRD, { ol: 'soft', cast: false });
const trike = {
  skin: APR, far: APRD, belly: CREAM, spot: APRD, toe: CREAM,
  neck: null, headAt: [-9.4, -19.6], headDown: [0, -17], headUp: [0, -18],
  side(K, S, st) { // 左むき
    const h = st.horn, op = S.open || 0, r = 5.4 * st.frill;
    petals(K, [[7.4, 5, 2.1, 0.86], [9.6, 0.4, 1.62], [9.4, -5.4, 1.06], [5.2, -9.4, 0.5], [-0.6, -10.2, 0.02, 0.86]], r, st.old);
    if (op) { K.poly([[-9.6, 4], [-3, 4.4], [1, 5], [-1.6, 7 + op * 3.6], [-6.6, 8 + op * 4.4], [-9.6, 6 + op * 4]], MAW); K.ball(-5, 6.4 + op * 3, 2.8, 1.5, TONG, { ol: 'soft', cast: false }); K.poly([[-9, 7 + op * 4.2], [-5.4, 9 + op * 4.6], [0.6, 7 + op * 3], [2, 5], [-0.6, 6.4 + op * 2.4], [-5.6, 7.6 + op * 4]], CREAM, { ol: 'line' }); }
    const id = K.poly([[-11.6, 2.4], [-10.6, -1], [-7, -3.4], [-5.4, -7], [-0.6, -9.4], [5, -8.4], [8.2, -3.4], [7.4, 3], [3, 6.6], [-3, 6.8], [-8.6, 6]], APR, { sph: [-0.6, -1.4, 11, 9], cast: true });
    K.poly([[-14, 2], [-9, 0.6], [-4, 2.4], [0.4, 5], [2, 9], [-13, 9]], CREAM, { ol: 'none', clip: id, cast: false });
    K.poly([[-12.4, 1.6], [-10.6, -1.4], [-8.6, -0.4], [-8.4, 3], [-10.4, 4.6], [-12, 3.6]], claw, { cast: false }, 3); // くちばし
    for (const [x, y, a] of [[4, -5.6, 1.4], [6.4, -2.4, 1], [2, -7.4, 0.9]]) K.ball(x, y, a, a * 0.8, APRD, { ol: 'none', clip: id, cast: false, bulge: 0.3 });
    if (!op) K.ink([[-8.4, 4], [-5, 5.2], [-1.8, 4.6], [-0.2, cheer(S) ? 2.4 : 3.2]], 3);
    K.dot(-9.6, 0.2, 0.55, 0.45, LINE);
    K.lock([-7.4, -2.6], [-8.4, -3.6 - h * 1.6], [-9.4 - h * 0.7, -3.4 - h * 3.4], 1.5 + h * 0.4, claw);
    K.lock([2.4, -8.2], [1, -11 - h * 3.4], [-2.8 - h * 3.4, -11.4 - h * 5], 1.6 + h * 0.6, claw, { bias: -0.14 });
    K.glow(-1.4, 3.4, 2.4, 1.5, '#ff7a7a', cheer(S) ? 0.75 : 0.5);
    eyeOf(K, -2.6, -1.6, 6, 7, 1, S); if (st.old) brow(K, -2.6, -5, -1);
    K.lock([-1, -8], [-2.8, -12 - h * 3.4], [-6.8 - h * 3.6, -12.4 - h * 4.6], 2 + h * 0.7, claw);
    if (st.old) { rings(K, [[-4.6, -11.6, -0.6, -13.4], [-5.8, -14.8, -2.4, -16.4], ...(st.old > 1 ? [[-7.4, -17.8, -4.4, -19.2]] : [])]); K.poly([[4.6, 4.4], [8.4, 8.4], [2.2, 6.4]], claw, { cast: false }, 0); } // ほほの 小さな とげ
  },
  front(K, S, st) {
    const h = st.horn, op = S.open || 0, r = 5.4 * st.frill;
    petals(K, [[-10.6, 2.6, -1.86, 0.9], [10.6, 2.6, 1.86, 0.9], [-10.6, -4.6, -1.12], [10.6, -4.6, 1.12], [-5.8, -9.6, -0.5], [5.8, -9.6, 0.5], [0, -11, 0, 0.94]], r, st.old);
    const id = K.poly(mirror([[0, -9], [6, -8], [10, -2.6], [9.6, 3.4], [5.6, 7.6], [0, 8.4]]), APR, { sph: [-1, -1.6, 11, 10], cast: true });
    for (const d of [-1, 1]) { K.ball(d * 7.4, -4.6, 1.3, 1, APRD, { ol: 'none', clip: id, cast: false }); K.ball(d * 5.4, -6.6, 1, 0.8, APRD, { ol: 'none', clip: id, cast: false }); }
    const m = K.ball(0, 4.4 + op * 0.4, 5.6, 3.9 + op, CREAM, { ol: 'soft', cast: false });
    if (op) { K.ball(0, 6.4 + op, 3 + op * 0.6, 1.2 + op * 1.9, MAW, { cast: false }); K.ball(0, 7.4 + op * 2, 1.9, 0.9, TONG, { ol: 'none', cast: false }); } else K.ink(cheer(S) ? [[-3.2, 5], [-1.4, 6.8], [0, 6], [1.4, 6.8], [3.2, 5]] : [[-2.4, 5.6], [-1.2, 6.5], [0, 5.8], [1.2, 6.5], [2.4, 5.6]], 3);
    void m;
    K.poly([[-2, 1.6], [0, 0.6], [2, 1.6], [1.4, 3.6], [0, 4.4], [-1.4, 3.6]], claw, { ol: 'line', cast: false }, 3); for (const d of [-1, 1]) K.dot(d * 0.9, 2, 0.35, 0.35, LINE);
    K.lock([0, 1], [0.2, -1.4 - h], [0, -2.4 - h * 2.6], 1.7 + h * 0.4, claw);
    for (const d of [-1, 1]) { K.ball(d * 4.6, -7, 2.3 + h * 0.5, 1.5 + h * 0.2, APRD, { ol: 'soft' }); K.lock([d * 4.6, -6.6], [d * 6, -11 - h * 3], [d * (5.8 + h * 1.4), -13.4 - h * 6.6], 2 + h * 0.7, claw); }
    for (const d of [-1, 1]) { K.glow(d * 7, 3.6, 2.2, 1.4, '#ff7a7a', cheer(S) ? 0.75 : 0.5); eyeOf(K, d * 5.2, -1.4, 5.8, 7, d, S); if (st.old) { brow(K, d * 5.2, -4.9, d); rings(K, [[d * 3.2, -11.4, d * 7.6, -12], [d * 4.4, -15, d * 8, -15.4]]); K.poly([[d * 7.6, 4.8], [d * 11.6, 8], [d * 5.6, 7]], claw, { cast: false }, 0); } }
  },
  back(K, S, st) {
    const h = st.horn, r = 5.8 * st.frill;
    for (const d of [-1, 1]) K.lock([d * 4, -7], [d * 5.6, -10 - h * 2.6], [d * (6 + h), -11.4 - h * 6], 1.6 + h * 0.6, claw);
    K.ball(0, -1, 9, 8.4, APR); petals(K, [[-10, 3.4, -1.9, 0.9], [10, 3.4, 1.9, 0.9], [-10.4, -3.8, -1.15], [10.4, -3.8, 1.15], [-5.8, -9, -0.5], [5.8, -9, 0.5], [0, -10.4, 0, 0.94]], r, st.old);
    K.ball(0, -0.6, 9.4, 8, PETAL, { ol: 'soft' }); K.ball(0, 0.4, 5.4, 4.6, CREAM, { ol: 'none', cast: false });
  },
};
// ───── 首長の 頭（ひかえ。KIND を 'longneck' に すると こちら）─────
const sprout = (K, x, y) => { K.tube([[x, y], [x - 0.6, y - 4], [x + 2.6, y - 6.4], [x + 4.4, y - 4.2], [x + 2.8, y - 3]], [1.3, 1.1, 0.9, 0.7], CORAL, { cast: false }); };
const longneck = {
  skin: TEAL, far: TEALD, belly: CREAM, spot: TEALD, toe: CREAM,
  neck: { from: [-4, -17], to: [-11, -31], r: [6.4, 4.8, 4.4] }, headAt: [-12.6, -33], headDown: [0, -29], headUp: [0, -30],
  side(K, S) { const op = S.open || 0; if (op) K.poly([[-9.6, 3], [0, 3.4], [-2, 6 + op * 2.6], [-8, 6.4 + op * 3]], MAW); K.poly([[-9.4, 3 + op * 3], [-4, 6 + op * 2.4], [1, 4], [-3, 3]], CREAM, { cast: false }); const id = K.poly([[-11, 1.6], [-9.6, -2], [-5, -4], [-2, -7], [3, -6.6], [6, -2.4], [5, 3], [0, 5], [-7, 4.4]], TEAL, { sph: [-1, -1, 9, 7] }); K.poly([[-13, 1], [-7, 1.4], [0, 3.4], [6, 4], [4, 8], [-12, 7]], CREAM, { ol: 'none', clip: id, cast: false }); sprout(K, 0, -6.4); K.dot(-9, -0.8, 0.6, 0.45, LINE); if (!op) K.ink([[-10, 2.4], [-6, 3.4], [-2, 2.6], [-0.6, 1.4]], 3); K.glow(-0.4, 2, 2.2, 1.4, '#ff7a7a', 0.55); eyeOf(K, -1.6, -1.8, 5.4, 6.2, 1, S); },
  front(K, S) { const op = S.open || 0, id = K.poly(mirror([[0, -7.6], [5, -6.6], [8, -1.8], [7.4, 3], [4, 6.4], [0, 7]]), TEAL, { sph: [-1, -1, 9, 8], cast: true }); sprout(K, -0.6, -7); void id; K.ball(0, 3.6, 5, 3.4 + op, CREAM, { ol: 'soft', cast: false }); if (op) { K.ball(0, 5 + op, 2.6, 1 + op * 1.6, MAW, { cast: false }); } else K.ink([[-2.6, 4.4], [0, 5.6], [2.6, 4.4]], 3); for (const d of [-1, 1]) { K.dot(d * 1.4, 1.8, 0.5, 0.4, LINE); K.glow(d * 5.6, 3, 2, 1.3, '#ff7a7a', 0.5); eyeOf(K, d * 4.4, -1.4, 5, 6.2, d, S); } },
  back(K) { K.ball(0, 0, 7.6, 7, TEAL); sprout(K, -0.6, -6.4); for (const [x, y] of [[-3, -2], [3, -1], [0, 2]]) K.ball(x, y, 1.5, 1.2, TEALD, { ol: 'none', cast: false }); },
};
export const KINDS = { trike, longneck };

// ───── 体（どの 種類でも おなじ）─────
// 育った 足（3・4段め）: 太い ももと、ひざの まがり。j … 'h'（うしろ足: ひざは 前）・'f'（まえ足: ひじは うしろ）・'c'（こちらむき）
const bentLeg = (K, x, y, m, toe, o) => {
  const s = K.leg / 8, top = y - 8 - K.leg, h = -top, b = o.bias || 0, lift = -y > 0.5 && y < 0 ? 1 : 0, S = o.j === 'c' ? [[x * 0.9, top], [x * 1.02, top + h * 0.5], [x, y - 3]] : o.j === 'h' ? [[x + 1.6, top - 1], [x - 2.6 - lift, top + h * 0.46], [x + 2 + lift, top + h * 0.76], [x + 0.6, y - 2.6]] : [[x + 0.6, top - 1], [x + 2 + lift * 0.4, top + h * 0.44], [x - 0.8 - lift, top + h * 0.72], [x + 0.2, y - 2.6]];
  K.tube(S, o.j === 'c' ? [5 + s * 0.4, 4.4, 3.7] : o.j === 'h' ? [6.4 * (0.8 + s * 0.2), 5.6, 3.9, 3.5] : [5.4 * (0.84 + s * 0.16), 4.8, 3.9, 3.5], m, { root: true, cast: o.cast, bias: b });
  K.poly([[x - 4.8, y], [x - 4.9, y - 2.4], [x - 2.6, y - 4.4], [x + 2.4, y - 4.2], [x + 4, y - 2], [x + 3.8, y]], m, { ol: 'soft', cast: false, bias: b }); for (const k of o.j === 'c' ? [-2.8, 0, 2.8] : [-3.6, -1.2, 1.2]) K.ball(x + k, y - 1, 1.2, 1.15, toe, { ol: 'line', cast: false });
};
const leg = (K, x, y, m, toe, o = {}) => { if ((K.leg || 0) > 3 && o.j) { bentLeg(K, x, y, m, toe, o); return; } const top = y - (o.h || 8) - (o.sit ? 0 : K.leg || 0); const q = 1 + Math.max(0, K.leg || 0) * 0.04; K.tube([[x + (o.dx || 0), top], [x, (top + y) / 2], [x, y - 2.2]], [3.7 * q, 3.3 * q, 3 * q], m, { root: true, cast: o.cast, bias: o.bias || 0 }); K.poly([[x - 4, y], [x - 4, y - 2.6], [x - 1.4, y - 4], [x + 2.4, y - 3.6], [x + 3.4, y - 1.4], [x + 3, y]], m, { ol: 'soft', cast: false, bias: o.bias || 0 }); for (const k of [-2.9, -0.9, 1.1]) K.ball(x + k, y - 0.9, 1, 1, toe, { ol: 'line', cast: false }); };
function side(cv, G, S, st, D) { // 左むき
  const f = S.f, act = S.act, walk = act ? 0 : 1, a = walk ? (f ? 1 : -1) : 0, bob = walk ? (f ? -0.7 : 0.3) : S.act === 'joy' ? (f ? -5 : -1.4) : act === 'roar' ? (f ? -0.6 : 0.6) : 0;
  const sit = act === 'sit' || act === 'yawn', L = G.leg || 0, K = G.sub(0, bob - (sit ? 2.6 + L * 0.35 : L), sit ? 0.2 : act === 'sniff' ? -0.1 : 0), hs = st.head, low = act === 'sniff';
  if (act === 'sleep' || act === 'fuse') { sleeping(G, S, st, D); return; }
  // しっぽ
  const X = (x) => (x > 0 ? x * (1 + Math.max(0, L) * 0.042) : x), xs = (l) => l.map(([x, y]) => [X(x), y]); // 育つほど 体が 長い
  const w = f ? 1 : -1, tx = X(14) - 14, Q = K.sub(tx, 0); Q.tube([[13, -13], [19, -11.6], [23, -14 + w * (act === 'joy' ? 2 : 0.8)], [25.4, -19 + w * 1.4]], [5, 3.6, 2.3, 1.2], D.skin, { root: true }); Q.lock([24.6, -17.6 + w * 1.4], [27, -20 + w], [29, -19 + w * 1.6], 1.5, LEAF); Q.lock([25, -18 + w * 1.4], [24.6, -22 + w], [26.8, -24 + w], 1.5, LEAF);
  const air = act === 'joy' && f ? -3.4 : 0;
  if (sit) { leg(G, X(13.6), 0, D.far, D.toe, { h: 7, bias: -0.1 }); leg(G, -3.4, 0, D.far, D.toe, { h: 9, bias: -0.1 }); } else { leg(G, X(13.4) - a * 2.4, air - (a > 0 ? 1.4 : 0), D.far, D.toe, { bias: -0.1, j: 'h' }); leg(G, -1.4 + a * 2.6, air - (a < 0 ? 1.4 : 0), D.far, D.toe, { bias: -0.1, j: 'f' }); }
  // 体
  const id = K.poly(xs([[-9.4 - L * 0.24, -16 - L * 0.2], [-6, -21 - L * 0.2], [1, -23.4], [9, -22 + L * 0.1], [15.6, -16.6], [17, -10], [13.4, -5.4 - L * 0.24], [4, -3.6 - L * 0.12], [-5, -4.6 + L * 0.1], [-9.6 - L * 0.2, -9.6]]), D.skin, { sph: [2.4, -14.6, 15, 11] }, 5);
  K.poly(xs([[-12, -9.6], [-5, -8], [4, -7], [13, -8.4], [18, -9], [14, 0], [-10, 0]]), D.belly, { ol: 'none', clip: id, cast: false, bias: -0.02 });
  for (const [x, y, r] of [[1, -20.4, 2.4], [6.6, -19.8, 2.1], [11.4, -16.8, 1.7], [3.6, -16, 1.4], [8.6, -14.6, 1.2], [-3.6, -18.6, 1.5]]) K.ball(X(x), y, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 });
  for (let i = 0; i < 4; i++) K.lock([X(-1.6 + i * 4.6), -22.4 + Math.abs(i - 1.2) * 1.2], [X(-1 + i * 4.6), -24.4 + Math.abs(i - 1.2)], [X(0.8 + i * 4.8), -26.4 + Math.abs(i - 1.2) * 1.3], 1.5, LEAF); // せなかの 小さな 葉
  if (sit) { G.poly(xs([[4, -1.4], [5, -8.6], [11, -10.6], [16, -7], [16.6, -1.6], [12, 0], [6, 0]]), D.skin, { ol: 'soft' }); leg(G, X(8), 0.4, D.skin, D.toe, { h: 4 }); leg(G, -7, 0.4, D.skin, D.toe, { h: 10, dx: 1 }); } else { leg(G, X(10) + a * 2.6, air - (a < 0 ? 1.4 : 0) + 0.6, D.skin, D.toe, { h: 9, j: 'h' }); leg(G, -5 - a * 2.6, air - (a > 0 ? 1.4 : 0) + 0.6, D.skin, D.toe, { h: 9, j: 'f' }); }
  // くび → 頭
  let [hx, hy] = D.headAt; const nk = D.neck, up = act === 'roar' ? -2.4 : act === 'yawn' ? -1.6 : S.mood === 'odoroku' ? -1 : 0; hy += up + (walk && f ? 0.5 : 0); if (low) { hx -= nk ? 5 : 3; hy = -8.6 * hs + (f ? 0.8 : 0); }
  if (nk) { K.tube([nk.from, [mix(nk.from[0], hx, 0.5) + 1.6, mix(nk.from[1], hy, 0.5)], [hx + 2, hy + 2]], nk.r, D.skin, { ol: 'line', root: true }); }
  const H = K.sub(hx - (hs - 1) * 4, hy - (nk ? 0 : 0), (act === 'roar' ? 0.34 : act === 'yawn' ? 0.24 : low ? -0.16 : 0) + (sit ? -0.22 : 0), hs);
  D.side(H, S, st);
  marks(H, S, -14, -9);
}
// 前（こちらむき）・うしろ
function front(cv, G, S, st, D) {
  const f = S.f, act = S.act, walk = !act, a = walk ? (f ? 1 : -1) : 0, bob = walk ? (f ? -0.6 : 0.2) : act === 'joy' ? (f ? -5 : -1.4) : 0, L = G.leg || 0, K = G.sub(0, bob - L * (act === 'sit' || act === 'yawn' ? 0.3 : 1)), hs = st.head, sit = act === 'sit' || act === 'yawn', air = act === 'joy' && f ? -3.4 : 0;
  if (act === 'sleep' || act === 'fuse') { sleeping(G, S, st, D); return; }
  const w = f ? 1 : -1; K.tube([[7, -9], [13, -8.6], [16.4 + w, -13], [16 + w * 1.6, -17]], [4, 3, 2, 1.1], D.far, { root: true }); K.lock([16 + w * 1.6, -16.4], [18 + w, -19], [20 + w, -19.6], 1.4, LEAF); K.lock([16 + w * 1.6, -16.4], [15 + w, -19.6], [16 + w, -21.6], 1.4, LEAF);
  if (!sit) for (const d of [-1, 1]) leg(G, d * 7.6, -1 + air, D.far, D.toe, { h: 7, bias: -0.12, j: 'c' });
  const id = K.poly(mirror([[0, -22], [7, -21], [11.6, -14], [11, -7], [6, -3.4], [0, -2.8]]), D.skin, { sph: [-1, -13.4, 12, 11] }); K.ball(0, -7.6, 6.6, 6.4, D.belly, { ol: 'none', clip: id, cast: false });
  if (sit) for (const d of [-1, 1]) { K.ball(d * 9.4, -4.8, 4.4, 4.4, D.skin); K.ball(d * 10.6, -2.4, 3.2, 2.2, D.skin, { ol: 'soft' }); }
  leg(G, -4.8, air - (a > 0 ? 1.8 : 0), D.skin, D.toe, { h: 8, j: 'c' }); leg(G, 4.8, air - (a < 0 ? 1.8 : 0), D.skin, D.toe, { h: 8, j: 'c' });
  let [hx, hy] = D.headDown; if (act === 'sniff') hy = -10 * hs + (f ? 0.8 : 0); if (act === 'roar' || act === 'yawn') hy -= 1.6; if (S.mood === 'odoroku') hy -= 1;
  if (D.neck) K.tube([[0, -15], [0, (hy - 15) / 2], [hx, hy + 3]], [6.4, 5, 4.6], D.skin, { ol: 'line' });
  const H = K.sub(hx, hy + (walk && f ? 0.4 : 0), 0, hs); D.front(H, S, st); marks(H, S, -15, -10);
}
function back(cv, G, S, st, D) {
  const f = S.f, act = S.act, walk = !act, a = walk ? (f ? 1 : -1) : 0, bob = walk ? (f ? -0.6 : 0.2) : act === 'joy' ? (f ? -5 : -1.4) : 0, L = G.leg || 0, K = G.sub(0, bob - L * (act === 'sit' || act === 'yawn' ? 0.3 : 1)), hs = st.head;
  if (act === 'sleep' || act === 'fuse') { sleeping(G, S, st, D); return; }
  for (const d of [-1, 1]) leg(G, d * 5, -1.6, D.far, D.toe, { h: 7, bias: -0.12, j: 'c' });
  let [hx, hy] = D.headUp; if (act === 'sniff') hy += 7; if (D.neck) K.tube([[0, -15], [0, (hy - 15) / 2], [hx, hy + 3]], [6.4, 5, 4.6], D.skin, { ol: 'line' });
  const under = act === 'sniff'; if (under) D.back(K.sub(hx, hy, 0, hs), S, st);
  const id = K.poly(mirror([[0, -21], [7.4, -20], [12, -13.4], [11.4, -6.4], [6.4, -3], [0, -2.4]]), D.skin, { sph: [-1, -13, 12, 11] });
  for (const [x, y, r] of [[-4.6, -16, 2], [4.4, -15, 2.2], [-6.4, -9.6, 1.6], [6.6, -9, 1.5], [0, -11.6, 1.6]]) K.ball(x, y, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 });
  leg(G, -6.4, -(a > 0 ? 1.8 : 0) + 0.4, D.skin, D.toe, { h: 8, j: 'c' }); leg(G, 6.4, -(a < 0 ? 1.8 : 0) + 0.4, D.skin, D.toe, { h: 8, j: 'c' });
  if (!under) D.back(K.sub(hx, hy, 0, hs), S, st);
  for (let i = 0; i < 3; i++) K.lock([-0.9, -8.6 - i * 3.6 + (under ? 0 : 1.6)], [0, -11 - i * 3.6 + (under ? 0 : 1.6)], [0.6, -12.6 - i * 3.6 + (under ? 0 : 1.6)], 1.5, LEAF);
  const w = f ? 1 : -1; K.tube([[0, -7], [w * 2, -3.6], [w * 5, -1.4], [w * 9, -2.6]], [4.2, 3.2, 2.2, 1.2], D.skin); K.lock([w * 8.4, -2.4], [w * 11, -4.6], [w * 12.6, -4.6], 1.4, LEAF); K.lock([w * 8.4, -2.4], [w * 10.4, -1], [w * 12.4, 0], 1.3, LEAF);
}
// まるく なって ねむる
function sleeping(G, S, st, D) {
  const b = S.f ? 0.5 : 0, K = G;
  const id = K.poly([[-9, -4], [-7, -11 - b], [0, -15 - b], [8, -14 - b], [14.6, -8.6], [15.4, -2.4], [10, 0], [-3, 0.4], [-8, -0.4]], D.skin, { sph: [2, -8, 14, 9] }, 5); K.poly([[-9, -3], [2, -2.4], [16, -3.6], [14, 3], [-8, 3]], D.belly, { ol: 'none', clip: id, cast: false });
  for (const [x, y, r] of [[1, -12, 2.2], [6.4, -11.6, 2], [10.6, -8.6, 1.6], [3.6, -8.4, 1.3]]) K.ball(x, y - b, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 });
  for (let i = 0; i < 3; i++) K.lock([i * 4.4 - 0.6, -14 - b + i * 0.4], [i * 4.4, -16 - b + i * 0.4], [i * 4.6 + 1.6, -17.6 - b + i * 0.6], 1.4, LEAF);
  if (D.neck) K.tube([[-5, -7], [-10, -7], [-12, -4]], [5, 4.6, 4.4], D.skin, { root: true });
  D.side(K.sub(-9.4 - (st.head - 1) * 3, -5.6 * st.head - 0.4, -0.12, st.head * 0.98), { ...S, shut: S.act === 'fuse' ? 0 : 1, mood: '' }, st);
  K.tube([[14, -4], [13, -0.6], [5, 0.2], [-2, -0.6]], [3.8, 3, 2.2, 1.2], D.skin); K.lock([-1.4, -0.6], [-4, -2.2], [-5.4, -1.4], 1.4, LEAF);
  if (S.act !== 'fuse') for (const [x, y, k] of S.f ? [[-16, -21, 1], [-12, -27, 1.4]] : [[-15, -19, 0.8], [-13, -24, 1.2]]) K.ink([[x - 1.6 * k, y - 1.6 * k], [x + 1.6 * k, y - 1.6 * k], [x - 1.6 * k, y + 1.6 * k], [x + 1.6 * k, y + 1.6 * k]], 3, '#6a7ad8', 0);
}
// しるし: よろこぶ（音ぷ・ハート）・ほえる（声の 輪）・におい・あくびの なみだ
function marks(H, S, x, y) {
  const f = S.f;
  if (S.act === 'joy') { const [a, b] = f ? [x - 2, y - 5] : [x, y - 2]; H.poly([[a, b + 2.6], [a - 3, b - 0.4], [a - 2, b - 2.6], [a, b - 1.4], [a + 2, b - 2.6], [a + 3, b - 0.4]], PETAL, { cast: false }, 3); }
  if (S.act === 'roar') for (let i = 0; i < 2; i++) { const r = 4 + i * 3 + f * 1.4; H.ink([[x + 2 - r * 0.7, y + 13 - r], [x - r * 1.1, y + 13], [x + 2 - r * 0.7, y + 13 + r]], 4, i ? '#ffe9a0' : '#ffb84a'); }
  if (S.act === 'sniff') for (const [a, b] of f ? [[-12.4, 0], [-13.4, -4]] : [[-12.4, 2], [-12.6, -2]]) H.ink([[a, b], [a - 1.6, b - 1], [a - 0.4, b - 2.2], [a - 2, b - 3.2]], 2, '#8a6a4a');
  if (S.act === 'yawn') H.dot(-0.6 + f, 2.4, 0.9, 1.1, '#8ad4ff');
  if (S.mood === 'odoroku') { const m = M6(['#c8401c', '#e85c24', '#ff8a34', '#ffb04c', '#ffd88a', '#fff4d0'], '#6a2010'), a = x + 1.6, b = y - 2.4; H.poly([[a - 1.5, b - 6], [a + 1.7, b - 6.4], [a + 1.1, b + 0.4], [a - 0.3, b + 0.5]], m, { cast: false }, 3); H.ball(a + 0.5, b + 2.8, 1.25, 1.2, m, { cast: false }); }
}

// ───── 段 ─────
// size … わく（ドット）、k … 体の 大きさ、head … 体に たいする 頭、horn・frill … 角と えりかざり、leg … 足の ながさ（足す 分）、eye … 目の 大きさ、u … こまかさ（マス／ドット）
// 大きさ（人の せは 21ドット くらい）: 1 足もと（人の 6わり）・2 背中が 人の こし（頭の とげまで 入れて 人の 9わり）・3 背中が 人の 肩・4 背中に 乗れる（乗った 時と 同じ）
export const STAGES = {
  1: { size: [28, 26], k: 0.76, head: 1.1, horn: 0.16, frill: 0.84, leg: -1.6, eye: 1.04, u: 2 }, 2: { size: [38, 35], k: 1, head: 0.94, horn: 0.6, frill: 0.98, leg: 1, eye: 0.98, u: 2 },
  5: { size: [112, 98], k: 2.4, head: 0.72, horn: 2.75, frill: 1.24, leg: 8, eye: 0.72, u: 1, old: 1 }, // 体・足・頭の 大きさは 4と おなじ（乗り物と くらの 場所が ずれない）
  6: { size: [112, 98], k: 2.4, head: 0.72, horn: 3, frill: 1.24, leg: 8, eye: 0.66, u: 1, old: 2 }, // 第159回 第3章の 朝から: 大きさは 5と おなじ。角が 長く、目が 切れ長・ほねと 角の ふしが 1つ 多い
  3: { size: [57, 53], k: 1.4, head: 0.82, horn: 1.3, frill: 1.12, leg: 4.4, eye: 0.88, u: 1.5 }, 4: { size: [112, 98], k: 2.4, head: 0.72, horn: 2.3, frill: 1.24, leg: 8, eye: 0.76, u: 1 },
};
const MOODS = ['', 'warau', 'odoroku', 'nemui', 'sabishii'], ACTS = ['sit', 'sniff', 'spin', 'yawn', 'joy', 'sleep', 'roar', 'fuse'];
function render(size, u, fn, big = 1) {
  const W = Math.round((size[0] + 2) * u / 2) * 2, H = Math.round((size[1] + 2) * u), cv = new MonCanvas(W, H, u); fn(cv, at(0, 0, 0, (u / 2) * big));
  const m = thicken(cv.finish({ cast: 0.7 })), p = new Painter(m.w, m.h), memo = new Map(), px = new Uint32Array(m.rgba.buffer); p.res = m.w / (size[0] + 2);
  for (let i = 0; i < px.length; i++) { const v = px[i]; if ((v >>> 24) < 128) continue; const c = v & 0xffffff; let s = memo.get(c); if (!s) memo.set(c, s = `#${(((c & 255) << 16) | (c & 0xff00) | (c >> 16)).toString(16).padStart(6, '0')}`); p.px[i] = s; }
  return p;
}
export { render as renderNpc, kit, LEAF };

// ───── 卵 ─────
function egg(K, S) {
  const t = S.f ? 0.07 : -0.05, E = K.sub(0, 0, S.crack ? t : 0);
  K.ball(0, -0.6, 10.6, 2.6, LEAF, { bias: -0.1 }); for (const [a, b] of [[-11, -4], [-7, -5.6], [8, -5.4], [12, -3.6]]) K.lock([a * 0.7, -0.6], [a * 0.9, b * 0.7], [a, b], 2, LEAF);
  if (S.hatch) { const D = KINDS[KIND]; D.front(K.sub(0, -13 + (S.f ? -1 : 0), 0, 0.82), { f: S.f, mood: S.f ? '' : 'odoroku', act: '' }, STAGES[1]); }
  const top = S.hatch ? [[-10, -10], [-7, -13], [-4.4, -9.4], [-1.4, -13], [1.6, -9.6], [4.6, -13], [7.4, -9.6], [10, -11]] : [[-9.6, -12], [-7.4, -19], [-3.4, -23.6], [0, -25], [3.4, -23.6], [7.4, -19], [9.6, -12]];
  const id = E.poly([[-10.4, -9], ...top, [10.4, -9], [8.4, -3], [4, 0], [-4, 0], [-8.4, -3]], CREAM, { sph: [-1, -11, 11.6, 13] }, S.hatch ? 0 : 5);
  for (const [x, y, r, m] of [[-4.6, -7, 2.6, TEAL], [4.4, -5.6, 2, PETAL], [6.4, -12, 1.8, TEAL], [-6.6, -13.6, 1.8, PETAL], [0.6, -13.6, 2.6, PETAL], [2.6, -19, 2.2, TEAL], [-3, -19.4, 1.6, TEAL]]) if (!S.hatch || y > -9) E.ball(x, y, r, r * 0.86, m, { ol: 'none', clip: id, cast: false, bulge: 0.4 });
  if (S.crack && !S.hatch) E.ink([[-9.4, -13], [-6, -11], [-4, -14.4], [-0.6, -11.4], [2, -15], [5, -12], [8.6, -14.4]], 3, '#5a3a34', 0);
  if (!S.hatch) E.glow(0, -12, 7, 8, '#ffe9a0', S.f ? 0.24 : 0.12);
}

// ───── 大きい 顔 ─────
function face(cv, F, S, stage) { const D = KINDS[KIND], K = kit(cv, F); if (D.neck) K.tube([[0, 24], [0, 12]], [8, 6.4], D.skin); else K.poly([[-13, 26], [-11, 12], [0, 8], [11, 12], [13, 26]], D.skin); D.front(K, S, STAGES[stage]); if (S.act !== 'roar') marks(K, S, -14, -8); }

// kind → { done: 絵 }
export function paintC15Buddy(kind, dir, f) {
  if (kind.startsWith('c15_egg')) return { done: render([28, 32], 2, (cv, F) => egg(kit(cv, F), { f: f % 2, crack: kind !== 'c15_egg', hatch: kind === 'c15_egg_hatch' })) };
  if (!/^c15_buddy(_|$)/.test(kind)) return null;
  const l = kind.slice(10).split('_').filter(Boolean), stage = /^[1-6]$/.test(l[0]) ? +l.shift() : 1, st = STAGES[stage], big = l[0] === 'face' && !!l.shift(), word = l[0] || '';
  if (l.length > 1 || (word && !MOODS.includes(word) && !ACTS.includes(word))) return null;
  const act = ACTS.includes(word) ? word : '', S = { eye: big ? 1 : st.eye, f: f % 2, mood: act ? (act === 'joy' ? 'warau' : '') : word, act, open: act === 'roar' ? 1 : act === 'yawn' ? 0.9 : act === 'joy' ? 0.5 : word === 'odoroku' ? 0.3 : 0, shut: act === 'yawn' || act === 'sleep' ? 1 : 0 };
  if (big) return { done: render([40, 40], 2, (cv, F) => face(cv, at(...F([0, -34]), 0, F.s * [0, 2.5, 2.3, 2.1, 1.95, 1.86, 1.8][stage]), S, stage)) };
  // しっぽを 追う: 1コマごとに むきが かわる
  let d = act === 'spin' ? (f % 2 ? 'right' : 'left') : dir, S2 = act === 'spin' ? { ...S, act: '', mood: 'warau', open: 0.4 } : S;
  const D = KINDS[KIND], draw = d === 'up' ? back : d === 'down' ? front : side, p = render(st.size, st.u, (cv, F) => draw(cv, Object.assign(kit(cv, at(...F([d === 'left' || d === 'right' ? [0, -1.5, -1.5, -4, -8, -8, -8][stage] : 0, 0]), 0, F.s * st.k)), { leg: st.leg }), S2, st, D));
  return { done: d === 'right' ? p.flipX() : p };
}
export const C15_BUDDY_SPECIALS = [...['', '_1', '_2', '_3', '_4', '_5', '_6'].flatMap((s) => [...MOODS, ...ACTS].map((w) => `c15_buddy${s}${w ? `_${w}` : ''}`)), ...[...MOODS, 'roar', 'yawn'].map((w) => `c15_buddy_face${w ? `_${w}` : ''}`), 'c15_egg', 'c15_egg_crack', 'c15_egg_hatch'];
