// こまかい 人の かたちの 魔物: がいこつ剣士・がいこつ王・ペンギン騎士・雷こぞう
import { M6, tone, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, crest, ouch, blush, bone, claw, mouthIn, tongue, mix, INK, arc } from './mon-fine-kit.js';
import { softWhite } from './mon-fine-rig.js';

const gold = tone('gold'), steel = tone('steel'), silver = tone('silver'), wood = tone('wood'), leather = tone('leather');
const RED = M6(['#4e1024', '#7c1c30', '#b0303a', '#d8544a', '#f0826a', '#ffc8b0'], '#340a1a');
// ───────────── ほね ─────────────
export function boneBar(cv, a, b, r, m = bone, o = {}) {
  cv.part({ ol: 'line', cast: o.cast }); const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, p = [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)];
  cv.stroke([a, p, b], [r * 1.05, r * 0.72, r * 1.05], m, { bias: o.bias || 0 });
  for (const q of [a, b]) for (const k of [-0.62, 0.62]) cv.ell(q[0] + nx * r * k, q[1] + ny * r * k, r * 0.95, r * 0.95, m, { bias: o.bias || 0 });
}
function ribs(cv, U, y0, n, w, m, gap = 4.2) {
  cv.part({ ol: 'line' }); cv.stroke([U(0, y0 - 3), U(0, y0 + n * gap + 3)], 1.7, m, { bias: -0.06 });
  for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const k = w * (1 - Math.abs(i - 1) * 0.1), y = y0 + i * gap; cv.part({ ol: 'line', cast: true }); cv.stroke(curve([U(d * 0.8, y + 0.8), U(d * k * 0.7, y - 0.8), U(d * k, y + 1.8), U(d * k * 0.72, y + 3.8)], 5), 1.35, m, { bias: d > 0 ? -0.05 : 0.02 }); }
}
// 頭がい骨: T … まんなか。glow … 目の おくの 火
function skull(cv, T, S, o) {
  const s = T.s, P = (l) => T.all(l), op = Math.max(S.open * 5, o.gape || 0);
  // あご
  if (op > 1) { cv.part({ ol: 'line' }); cv.poly(shape(P(mirror([[0, 7], [7, 7], [6.4, 10 + op], [0, 11 + op]])), 4), M6(['#120810', '#1c0e1a', '#281624', '#34202e', '#40283a', '#503448']), { n: [0, 0] }); }
  cv.part({ ol: 'line' }); cv.poly(shape(P(mirror([[0, 9.6 + op], [6.2, 8.6 + op * 0.8], [8.4, 5 + op * 0.4], [9.4, 8 + op * 0.7], [7, 13.4 + op], [0, 15 + op]])), 4), bone, { n: 'sphere' }); const jid = cv.cur;
  for (const x of [-4.4, -1.5, 1.5, 4.4]) cv.crease(P([[x, 9.4 + op], [x, 12 + op]]), 0.34, -0.6, { parts: [jid] });
  const id = cv.part({ ol: 'line' }), c = T([-1.4, -3]);
  cv.poly(shape(P(mirror([[0, -15.6], [8, -14.4], [13.6, -8.4], [14, -1], [11.6, 3.4], [9, 5], [8, 9.4], [3, 10.4], [0, 10]])), 4), bone, { n: 'sphere', sph: [c[0], c[1], 16.4 * s, 15.4 * s] });
  // 目の あな・はな・歯
  for (const d of [-1, 1]) {
    const p = T([d * 5.8, -0.4]); cv.part({ ol: 'none', cast: false });
    if (S.shut) { ink(cv, curve([T([d * 5.8 - 3.4, -0.6]), T([d * 5.8, 1.4]), T([d * 5.8 + 3.4, -0.6])], 5), '#241020', 3); continue; }
    if (S.hurt) { ouch(cv, p[0], p[1], 3.2 * s, d, '#241020', 3); continue; }
    dot(cv, p[0], p[1], 4 * s, 4.5 * s, '#1c0c1a', d * 0.2); dot(cv, p[0], p[1] + 1.2 * s, 3 * s, 2.8 * s, '#34182e');
    dot(cv, p[0] - 0.4, p[1] + 0.2, 1.9 * s, 2.1 * s, o.glow[0]); dot(cv, p[0] - 0.4, p[1] + 0.2, 1.2 * s, 1.4 * s, o.glow[1]); dot(cv, p[0] - 0.9, p[1] - 0.5, 0.55 * s, 0.6 * s, '#ffffff');
    if (o.angry) { cv.part({ ol: 'soft', cast: true }); cv.poly(P([[d * 1.6, -2.6], [d * 5, -5.4], [d * 11, -6.8], [d * 11.4, -4.6], [d * 6, -3.4]]), bone, { n: [-0.2, -0.4] }); }
  }
  { const p = T([0, 4.2]); cv.part({ ol: 'none', cast: false }); for (const d of [-1, 1]) dot(cv, p[0] + d * 1.1 * s, p[1], 0.85 * s, 1.5 * s, '#2a1222', d * 0.3); }
  for (const x of [-5, -2.5, 0, 2.5, 5]) cv.crease(P([[x, 7.8], [x, 10.6]]), 0.32, -0.6, { parts: [id] });
  for (const d of [-1, 1]) cv.crease(P([[d * 11, 2.6], [d * 8.4, 4], [d * 7.4, 6]]), 0.6, -0.28, { parts: [id] });
  if (o.crack) { ink(cv, P([[5, -15], [4, -11.6], [7, -9.6], [5.6, -6.8]]), '#4a3444', 2); ink(cv, P([[7, -9.6], [9.6, -9]]), '#4a3444', 1); }
  return id;
}
// 手（ほねの ゆび）
function boneHand(cv, p, a, r = 2.6) { cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, r * 0.9, bone); for (const k of [-0.9, -0.3, 0.3, 0.9]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[p[0] + Math.cos(a + k) * r * 0.5, p[1] + Math.sin(a + k) * r * 0.5], [p[0] + Math.cos(a + k * 0.7) * r * 1.4, p[1] + Math.sin(a + k * 0.7) * r * 1.4]], 0.85, bone); } }
// 剣: T の 原点 = にぎり、上（-y）へ のびる
function sword(cv, T, o) {
  const L = o.L, w = o.w, m = o.m || steel;
  cv.part({ ol: 'line' }); const tip = o.curve || 0, nick = o.nick;
  const left = [[-w, -4], [-w + tip * 0.3, -L * 0.5], ...(nick ? [[-w + tip * 0.4, -L * 0.6], [-w * 0.2 + tip * 0.45, -L * 0.63], [-w + tip * 0.5, -L * 0.67]] : []), [-w * 0.9 + tip * 0.7, -L * 0.86]], P = [...left, [tip, -L], [w * 0.95 + tip * 0.7, -L * 0.84], [w + tip * 0.3, -L * 0.5], [w, -4]];
  cv.poly(T.all(P), m, { n: 'bevel', bw: w * 0.9 * T.s, bs: 0.9 }); cv.crease(T.all([[0, -5], [tip * 0.3, -L * 0.5], [tip * 0.65, -L * 0.8]]), 0.45, -0.34, { parts: [cv.cur] });
  cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -2], [0, o.grip || 7]]), 1.3 * T.s, o.handle || leather, { lw: 0.9 });
  cv.part({ ol: 'line' }); cv.ell(...T([0, (o.grip || 7) + 1.4]), 2 * T.s, 1.9 * T.s, o.guard || gold);
  cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-(o.gw || 6), -2.6], [0, -3.8], [o.gw || 6, -2.6]]), 4), 1.5 * T.s, o.guard || gold);
}
// ───── がいこつ剣士: おちょうし者の 剣士。青みどりの えりまき、星を ほった 木の たて、はの かけた 剣
const TEAL = M6(['#0e3a4a', '#155a68', '#208488', '#3cb0a4', '#7cdcc4', '#dcfff0'], '#0a2632'), VEST = M6(['#2e1a20', '#4a2a2c', '#6e4238', '#926048', '#b88464', '#e4bc94'], '#1e1018');
function skeleton(cv, S) {
  const dn = S.down, by = -S.breath * 0.7 + S.wind * 2.4 + S.hurt * 1 + dn * 16, lx = S.hurt * 2.6 - S.hit * 2.4, U = (x, y) => [x + lx * Math.min(1, -y / 40), y + by * Math.min(1, Math.max(0, (-y - 2) / 22))];
  // 足
  for (const d of [-1, 1]) { const h = U(d * 4.4, -26), k = [d * (6.4 + S.wind * 2 + dn * 8), -14 + by * 0.4 + dn * 1], f = [d * 6.6 + (d < 0 ? -S.hit * 5 : S.hit * 3), -2.4]; boneBar(cv, h, k, 1.9); boneBar(cv, k, f, 1.7); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 5.4, 0], [f[0] - 4.4, -3], [f[0] + 1, -4.6], [f[0] + 3.4, -2], [f[0] + 3, 0]], 3), VEST, { n: 'sphere' }); }
  // 右うで（がめんの 右）と 剣
  const sw = S.swing, sh = U(10.4, -45), A = 0.42 + (sw < 0 ? -0.95 * -sw : 1.0 * sw) - dn * 0.3 + S.sway * 0.02, ha = U(21 + (sw < 0 ? 0 : sw * -3), -38 - (sw < 0 ? 10 : -7 * sw) + dn * 10), el = [mix(sh[0], ha[0], 0.55) + 1.5, mix(sh[1], ha[1], 0.5) + 5];
  const armed = () => {
  boneBar(cv, sh, el, 1.7); boneBar(cv, el, ha, 1.5);
  sword(cv, at(ha[0], ha[1], sw > 0 ? 0.42 - 2.1 * sw : A), { L: 38, w: 3, curve: 4, nick: true, gw: 5, handle: RED });
  boneHand(cv, ha, 2.6);
  };
  if (sw <= 0) armed();
  // せぼね・こし・あばら
  cv.part({ ol: 'line' }); cv.stroke([U(0, -34), U(0, -25)], 2, bone); for (const y of [-33, -30, -27]) cv.crease([U(-2.4, y), U(2.4, y)], 0.4, -0.45, { parts: [cv.cur] });
  cv.part({ ol: 'line' }); cv.poly(shape([U(-8, -28), U(-3, -27), U(0, -28), U(3, -27), U(8, -28), U(7.4, -23.6), U(2.4, -20.6), U(-2.4, -20.6), U(-7.4, -23.6)], 3), bone, { n: 'sphere' });
  // こしぬの
  cv.part({ ol: 'line' }); cv.poly([U(-7, -24.6), U(7, -24.6), U(9 + S.sway * 0.6, -14), U(6 + S.sway * 0.6, -16), U(4 + S.sway, -11.6), U(1 + S.sway, -15.4), U(-2 + S.sway, -11), U(-5 + S.sway * 0.8, -15), U(-9 + S.sway * 0.5, -13)], TEAL, { n: 'sphere', cy: 0.4 });
  cv.part({ ol: 'line' }); cv.stroke(curve([U(-8, -25.4), U(0, -23.8), U(8, -25.4)], 4), 1.3, leather); cv.part({ ol: 'line', cast: false }); cv.poly([U(-2.4, -26.4), U(2.4, -26.4), U(2.4, -22), U(-2.4, -22)], gold, { n: 'bevel', bw: 1 });
  ribs(cv, U, -45, 4, 9.6, bone, 3.4);
  // チョッキ（ぼろ）
  for (const d of [-1, 1]) { const i = cv.part({ ol: 'line' }); cv.poly(shape([U(d * 5, -49.6), U(d * 11.6, -48.4), U(d * 13.4, -40), U(d * 11.4, -30.6), U(d * 9.4, -33.4), U(d * 7.6, -30), U(d * 6.8, -40)], 2), VEST, { n: 'sphere', bias: d > 0 ? -0.06 : 0 }); cv.crease([U(d * 9.8, -46), U(d * 9.4, -34)], 0.4, -0.3, { parts: [i] }); }
  if (sw > 0) armed();
  // 左うでと たて
  const l = U(-11, -45), lh = U(-18 - S.hit * -4 + S.wind * -1, -31 + dn * 8), le = [mix(l[0], lh[0], 0.55) - 2.4, mix(l[1], lh[1], 0.5) + 3]; boneBar(cv, l, le, 1.7); boneBar(cv, le, lh, 1.5);
  const q = [lh[0] - 3, lh[1] + 0.6]; cv.part({ ol: 'line' }); cv.ell(q[0], q[1], 13, 13.4, silver); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], 10.8, 11.2, tone('board'), { bulge: 0.55 }); const bid = cv.cur;
  for (const x of [-6, -2, 2, 6]) cv.crease([[q[0] + x, q[1] - 10], [q[0] + x, q[1] + 10]], 0.34, -0.42, { parts: [bid] });
  cv.part({ ol: 'line' }); cv.poly(starPts(q[0], q[1], 7.4, 0.48, -0.1), gold, { n: 'bevel', bw: 2.2 }); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.39; dot(cv, q[0] + Math.cos(a) * 11.8, q[1] + Math.sin(a) * 12.2, 0.7, 0.7, '#ffffff'); }
  // えりまき
  const w = S.sway * 2; for (const [dx, y, c] of [[17 + w, -42, 9], [14 + w * 0.7, -36, 7]]) { cv.part({ ol: 'line' }); cv.poly(shape([U(3, -51), U(c, -49), U(dx + 5, y - 8), U(dx + 9, y - 3), U(dx + 4, y - 3.6), U(dx + 3, y + 1), U(c - 1, -46)], 3), TEAL, { n: 'sphere', cy: 0.6 }); }
  cv.part({ ol: 'line' }); cv.poly(shape([U(-11, -51.4), U(0, -48.8), U(11, -51.4), U(11, -47.6), U(4, -44.2), U(-4, -44.2), U(-11, -47.6)], 4), TEAL, { n: 'sphere' }); cv.crease(curve([U(-9, -48.8), U(0, -46.4), U(9, -48.8)], 4), 0.5, -0.32, { parts: [cv.cur] });
  const H = at(...U(0, -63.6 + S.hit * 1.4 + dn * 4), -0.08 + S.sway * 0.03 + S.hurt * 0.16 + dn * 0.3, 0.98);
  skull(cv, H, S, { glow: ['#1fc8a8', '#a8ffe4'], crack: true, gape: 1.6 });
}

// ───── がいこつ王: むらさきの 火の 心ぞうを もつ 王。やぶれた 王のマント、毛がわの えり
const ROYAL = M6(['#2a0a3c', '#451458', '#6a2280', '#9040a4', '#bc78c8', '#f0c8f4'], '#1a0628'), ERM = M6(['#807894', '#b4aec4', '#dcd8e6', '#f6f4fa', '#ffffff', '#ffffff'], '#4a4460'), DARK = M6(['#120818', '#1c0e26', '#281636', '#362048', '#4c3062', '#7c5c94'], '#0c0612');
function king(cv, S) {
  const dn = S.down, by = -S.breath * 0.9 + S.wind * 3 + S.hurt * 2 + dn * 22, lx = S.hurt * 3.4 - S.hit * 1, U = (x, y) => [x + lx * Math.min(1, -y / 70), y + by * Math.min(1, Math.max(0, (-y - 4) / 36))], w = S.sway * 1.6;
  // マント（うしろ）
  const id = cv.part({ ol: 'line' });
  cv.poly(shape([U(0, -92), U(18, -90), U(28, -78), U(35, -46), U(46 + w, -14), U(50 + w, -2), U(42 + w, -5), U(38 + w, -0.6), U(30 + w, -5), U(22 + w, -1), U(14, -4), U(-14, -4), U(-22 + w, -1), U(-30 + w, -5), U(-38 + w, -0.6), U(-42 + w, -5), U(-50 + w, -2), U(-46 + w, -14), U(-35, -46), U(-28, -78), U(-18, -90)], 3), ROYAL, { n: 'sphere', cx: 0.85, cy: 0.5 });
  for (const d of [-1, 1]) for (const [a, b, c] of [[22, 30, 36], [27, 37, 45], [18, 22, 26]]) { cv.crease(curve([U(d * a, -76), U(d * b, -40), U(d * c + w, -7)], 6), 0.9, -0.24, { parts: [id] }); cv.crease(curve([U(d * a + 1.6, -76), U(d * b + 1.8, -40), U(d * c + w + 2, -7)], 6), 0.5, 0.24, { parts: [id] }); }
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([U(-19, -84), U(19, -84), U(22, -44), U(26 + w * 0.5, -4), U(-26 + w * 0.5, -4), U(-22, -44)], 3), DARK, { n: [0, -0.1] });
  // 足
  for (const d of [-1, 1]) { const h = U(d * 8, -44), k = [d * (10 + dn * 12), -24 + by * 0.35], f = [d * 10 - (d < 0 ? S.hit * 3 : 0), -4]; boneBar(cv, h, k, 3); boneBar(cv, k, f, 2.7); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 8, 0], [f[0] - 6.4, -5], [f[0], -8], [f[0] + 6, -4.4], [f[0] + 6.4, 0]], 3), gold, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.ell(k[0], k[1], 4.4, 4.8, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(k[0], k[1], 1.9, 2.1, gem6('#b45af0')); }
  // せぼね・こし
  cv.part({ ol: 'line' }); cv.stroke([U(0, -62), U(0, -42)], 3, bone); for (let y = -58; y < -44; y += 4) cv.crease([U(-3.4, y), U(3.4, y)], 0.5, -0.45, { parts: [cv.cur] });
  // 心ぞうの 火
  { const f = S.breath * 1.2, p = U(0, -70); for (const [r, m] of [[8, M6(['#5a1ab0', '#7a30d8', '#9a50f4', '#b87cff', '#dcb8ff', '#ffffff'], '#3a1080')], [4.6, M6(['#c070ff', '#d898ff', '#ecc0ff', '#f8dcff', '#ffffff', '#ffffff'], '#7a30d8')]]) { cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[p[0], p[1] - r * 1.5 - f], [p[0] + r * 0.6, p[1] - r * 0.4], [p[0] + r, p[1] + r * 0.4], [p[0], p[1] + r], [p[0] - r, p[1] + r * 0.4], [p[0] - r * 0.7, p[1] - r * 0.5]], 3), m, { n: 'sphere' }); } }
  ribs(cv, U, -78, 5, 15.6, bone, 5);
  cv.part({ ol: 'line' }); cv.poly(shape([U(-13, -47), U(-5, -45), U(0, -46.4), U(5, -45), U(13, -47), U(12, -39.6), U(4, -34), U(-4, -34), U(-12, -39.6)], 4), bone, { n: 'sphere' });
  cv.part({ ol: 'line' }); cv.stroke(curve([U(-13.4, -46), U(0, -42.6), U(13.4, -46)], 5), 2, gold); cv.part({ ol: 'line' }); cv.poly(starPts(...U(0, -42.6), 5.6, 0.5), gold, { n: 'bevel', bw: 1.8 }); cv.part({ ol: 'none', cast: false }); cv.ell(...U(0, -42.6), 1.9, 1.9, gem6('#e8405a'));
  // 左うで（がめんの 左）: 人を さす 手
  { const s = U(-19, -80), h = U(-34 - S.raise * 4 - S.hit * 3, -54 - S.hit * 12), e = U(-31, -66); boneBar(cv, s, e, 2.6); boneBar(cv, e, h, 2.3); boneHand(cv, h, 1.9 + S.hit * 1, 4); }
  // 右うで と 大剣
  const sw = S.swing, s = U(19, -80), h = U(35 - Math.max(0, sw) * 8, -52 - (sw < 0 ? 24 * -sw : 0) + dn * 14), e = [mix(s[0], h[0], 0.6) + 5, mix(s[1], h[1], 0.5) + 3], R = 0.06 + (sw < 0 ? 0.42 * -sw : -1.0 * sw) + dn * 0.05;
  boneBar(cv, s, e, 2.6); boneBar(cv, e, h, 2.3);
  const T = at(h[0], h[1], R); sword(cv, T, { L: 62, w: 5.2, gw: 11, grip: 11, m: silver, handle: DARK });
  ink(cv, T.all([[0, -20], [0, -44]]), '#b45af0', 2); for (const y of [-22, -32, -42]) { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(...T([0, y]), 2.6, 0.44, R), M6(['#8a3ad8', '#a45af0', '#c084ff', '#dcb4ff', '#f4e0ff', '#ffffff']), { n: [-0.2, -0.4] }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, -3.4]), 2.6, 2.6, gem6('#e8405a')); boneHand(cv, h, 2.9, 4);
  // えり・かた
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...U(d * 21, -83), 9.4, 7.6, gold, { rot: d * 0.4 }); const i = cv.cur; cv.crease(arc(...U(d * 21, -82), 6.4, 4.6, 200, 340, 8), 0.5, -0.4, { parts: [i] }); cv.part({ ol: 'line', cast: false }); lock(cv, U(d * 26, -86), U(d * 32, -91), U(d * 33, -98), 2.6, gold, { ol: 'line', root: false }); }
  const fur = []; for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; fur.push([u * 21, -88 + (1 - u * u) * 7.4, 5.2 + (i % 2) * 0.8]); } cv.part({ ol: 'line' }); for (const [x, y, r] of fur) cv.ell(...U(x, y), r, r * 0.95, ERM, { bulge: 0.9 }); for (const [x, y] of [[-15, -83], [-7, -80], [3, -79.6], [11, -82]]) { const p = U(x, y); dot(cv, p[0], p[1], 0.9, 1.6, '#3a2a4c'); }
  // 頭
  const H = at(...U(0, -98 + S.hit * 1.6 + dn * 5), S.hurt * 0.1 + dn * 0.2, 1.08);
  skull(cv, H, S, { glow: ['#c03af0', '#f4b8ff'], angry: true });
  // かんむり
  const K = (x, y) => H([x, y - 11.4]); cv.part({ ol: 'line' }); cv.poly([[-13.6, 3], [-15.6, -8], [-9.4, -2.6], [-6.6, -11.6], [-2.8, -4], [0, -14.6], [2.8, -4], [6.6, -11.6], [9.4, -2.6], [15.6, -8], [13.6, 3], [6, 5], [0, 5.6], [-6, 5]].map((p) => K(...p)), gold, { n: 'sphere', cx: 0.75, cy: 0.6 });
  cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([K(-13.4, 2.4), K(0, 4.8), K(13.4, 2.4)], 5), 1.1, gold); for (const [x, y] of [[-15.6, -8.6], [15.6, -8.6], [-6.6, -12.4], [6.6, -12.4]]) { cv.part({ ol: 'line', cast: false }); cv.ell(...K(x, y), 1.7, 1.7, gem6('#e8405a')); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...K(0, -0.6), 2.7, 3.1, gem6('#b45af0')); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...K(0, -15), 3.6, 0.5), gold, { n: 'bevel', bw: 1.3 });
}
const soul = (g, S) => { for (const [x, y, p] of [[-44, -40, 0], [46, -70, 0.4], [-30, -108, 0.7]]) { const k = (S.t + p) % 1; g.ell(x, y - k * 9, 2.4 * (1 - k * 0.5), 3.4 * (1 - k * 0.5), '#b060ff', 0.75 * Math.sin(k * Math.PI), true); g.ell(x, y - k * 9 + 0.6, 1.1, 1.6, '#ffffff', 0.8 * Math.sin(k * Math.PI)); } };

// ───── ペンギン騎士: まじめで 気取りや。銀の かぶとに 赤い 羽かざり、魚の もんの たて、細い 剣
const PG = M6(['#0e1430', '#18204a', '#26326a', '#3c4c8e', '#6478b8', '#b4c4ec'], '#0a0e24'), BEAK = M6(['#a84a14', '#d87420', '#f8a030', '#ffc458', '#ffe498', '#fffbe0'], '#6a2c10'), NAVY = M6(['#122a6a', '#1c4298', '#2c60c4', '#4c88e4', '#88b8fa', '#dcecff'], '#0c1c48');
function penguin(cv, S) {
  const dn = S.down, by = -S.breath * 0.8 + S.wind * 2.4 + S.hurt * 1.4 + dn * 12, sq = 1 + S.breath * 0.012 + dn * 0.14, lx = S.hurt * 2.6 - S.hit * 2, U = (x, y) => [x * sq + lx * Math.min(1, -y / 40), y + by * Math.min(1, Math.max(0, (-y - 3) / 34))];
  for (const d of [-1, 1]) { const f = d * 9 + (d < 0 ? -S.hit * 3 : 0); cv.part({ ol: 'line' }); cv.poly(shape([[f - 8, -1.4], [f - 5, -5.4], [f + 2, -6.4], [f + 7, -4], [f + 7.4, -1], [f + 3, 0], [f - 5, 0]], 4), BEAK, { n: 'sphere' }); for (const k of [-3, 1]) cv.crease([[f + k, -4], [f + k - 0.8, -0.6]], 0.4, -0.4, { parts: [cv.cur] }); }
  // しっぽ・うしろの 小さな マント
  { const w = S.sway * 1.6; cv.part({ ol: 'line' }); cv.poly(shape([U(-15, -47), U(15, -47), U(24 + w, -16), U(20 + w, -8), U(14 + w, -11), U(8, -6), U(-8, -6), U(-14 + w, -11), U(-20 + w, -8), U(-24 + w, -16)], 3), RED, { n: 'sphere', cx: 0.9 }); }
  // 右の つばさ と 剣
  const sw = S.swing, h = U(25 - Math.max(0, sw) * 2, -30 - (sw < 0 ? 12 * -sw : 0) + Math.max(0, sw) * 2 + dn * 10), R = 0.2 + (sw < 0 ? -0.6 * -sw : 0) + (sw > 0 ? -1.75 * sw : 0) - dn * 0.05, T = at(h[0], h[1], R);
  const armed = () => {
  cv.part({ ol: 'line' }); cv.poly(T.all([[-1.5, -4], [-1.1, -35], [0, -40], [1.1, -35], [1.5, -4]]), silver, { n: 'bevel', bw: 1.2 }); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -2], [0, 6]]), 1.2, NAVY); cv.part({ ol: 'line' }); cv.ell(...T([0, -3]), 4.8, 2.4, gold, { rot: R }); cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, 7]), 1.6, 1.6, gold);
  cv.part({ ol: 'line' }); cv.poly(shape([U(12, -43), U(19, -40), [h[0] + 2, h[1] - 5], [h[0] + 4.4, h[1] + 1], [h[0] - 1, h[1] + 4.6], U(15, -26)], 4), PG, { n: 'sphere' });
  };
  if (sw <= 0) armed();
  // からだ
  const id = cv.part({ ol: 'line' }), c = U(-1, -30); cv.poly(shape(mirror([[0, -64], [9, -62.6], [15, -56], [17, -46], [19.4, -34], [20.4, -20], [16, -8], [8, -3.6], [0, -3]]).map((p) => U(...p)), 4), PG, { n: 'sphere', sph: [c[0], c[1], 22, 34] });
  const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -39], [8, -41], [13.4, -35], [15.4, -22], [12, -9], [6, -5.4], [0, -4.6]]).map((p) => U(...p)), 4), softWhite, { n: 'sphere', cx: 0.8 });
  for (const [x, y] of [[-6, -24], [4, -20], [-2, -14], [8, -28], [-9, -32]]) cv.crease([U(x - 1.6, y), U(x, y + 1.2), U(x + 1.6, y)], 0.34, -0.2, { parts: [b] });
  // 顔
  const F = at(...U(0, -48 + S.hit * 0.8), S.hurt * 0.08, 1);
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(F.all([[-13.6, 1], [-11, -6.4], [-4.6, -6], [0, -2], [4.6, -6], [11, -6.4], [13.6, 1], [10, 6.6], [0, 8.4], [-10, 6.6]]), 4), softWhite, { n: 'sphere', cx: 0.7 });
  for (const d of [-1, 1]) { const p = F([d * 7, -0.6]); blush(cv, ...F([d * 9.6, 4.8]), 3, 1.8, '#ff7a90', 0.6); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 3, d); else eye(cv, p[0], p[1], 6.6, 7.6, { side: d, iris: ['#1a2a6a', '#3a60c0', '#9ac8ff'], lid: 0.26, tilt: 0.16, pr: 0.5, ir: 0.86, shut: S.shut, look: [-d * 0.25, 0.1], bold: true }); }
  if (S.open > 0.25) { cv.part({ ol: 'line' }); cv.poly(shape(F.all([[-4, 3.6], [4, 3.6], [2.4, 7.4 + S.open * 2.4], [-2.4, 7.4 + S.open * 2.4]]), 3), BEAK, { n: 'sphere', bias: -0.16 }); cv.part({ ol: 'none', cast: false }); cv.ell(...F([0, 5.8 + S.open]), 2.2, 1.4 * S.open + 0.4, mouthIn); }
  cv.part({ ol: 'line' }); cv.poly(shape(F.all([[-5, 2.6], [0, -1.4], [5, 2.6], [2.4, 5], [0, 7], [-2.4, 5]]), 3), BEAK, { n: 'sphere' }); for (const d of [-1, 1]) dot(cv, ...F([d * 1.3, 1.6]), 0.4, 0.3, '#8a3c10');
  // むねの ひも・紋章
  cv.part({ ol: 'line' }); cv.stroke(curve([U(-15.6, -40), U(0, -35.4), U(15.6, -40)], 5), 1.4, RED); crest(cv, ...U(0, -34.6), 2, NAVY);
  // かぶと
  const hid = cv.part({ ol: 'line' }), hc = F([-1, -8]); cv.poly(shape(F.all([[-15.4, -4], [-14.6, -11], [-9, -17.4], [0, -19.6], [9, -17.4], [14.6, -11], [15.4, -4], [8, -6.6], [2.6, -5], [0, -1.4], [-2.6, -5], [-8, -6.6]]), 3), silver, { n: 'sphere', sph: [hc[0], hc[1], 17, 14] }); cv.crease(F.all([[0, -19], [0, -4]]), 0.6, -0.3, { parts: [hid] });
  cv.part({ ol: 'line', cast: true }); cv.stroke(curve(F.all([[-15.4, -3.8], [-8, -6.4], [-2.6, -4.8], [0, -1.2], [2.6, -4.8], [8, -6.4], [15.4, -3.8]]), 3), 1.05, gold); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...F([d * 14.6, -5]), 2.4, 2.6, gold); }
  { const w = S.sway * 1.6, P = curve(F.all([[0, -19], [2 + w * 0.3, -29], [11 + w, -34], [19 + w, -29]]), 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.6 + 2.6 * Math.sin(Math.PI * Math.min(1, i / n * 0.9 + 0.08))), RED); for (let i = 3; i < n - 1; i += 2) cv.crease([P[i], [P[i][0] + 2, P[i][1] + 4]], 0.4, -0.34, { parts: [cv.cur] }); }
  if (sw > 0) armed();
  // たて（魚の もん）
  const q = U(-20 + S.hit * -2, -22 + dn * 6); cv.part({ ol: 'line' }); cv.poly(shape([U(-13, -40), U(-19, -36), [q[0] - 1, q[1] - 6], [q[0] + 6, q[1] + 2], U(-14, -24)], 4), PG, { n: 'sphere' });
  cv.part({ ol: 'line' }); cv.ell(q[0], q[1], 13.6, 14, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], 11, 11.4, NAVY, { bulge: 0.5 });
  cv.part({ ol: 'line', cast: true }); cv.poly(shape([[q[0] - 7.6, q[1]], [q[0] - 3, q[1] - 4], [q[0] + 2.6, q[1] - 2], [q[0] + 7.6, q[1] - 4.4], [q[0] + 6.4, q[1]], [q[0] + 7.6, q[1] + 4.4], [q[0] + 2.6, q[1] + 2], [q[0] - 3, q[1] + 4]], 3), softWhite, { n: 'sphere' }); dot(cv, q[0] - 4.4, q[1] - 0.8, 0.8, 0.8, INK); cv.crease([[q[0] - 1.8, q[1] - 2.8], [q[0] - 0.8, q[1]], [q[0] - 1.8, q[1] + 2.8]], 0.4, -0.4, { parts: [cv.cur - 1] });
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; dot(cv, q[0] + Math.cos(a) * 12.3, q[1] + Math.sin(a) * 12.7, 0.7, 0.7, '#fffbe0'); }
}

// ───── 雷こぞう: 雲に のった 小さな おに。くるくるの 雷雲の 髪、せなかに 小だいこの 輪、いたずら大すき
const SKINB = M6(['#4a4a9a', '#6a6cc0', '#8e96e0', '#b4bef6', '#d8e0ff', '#ffffff'], '#2c2c66'), CLO = M6(['#b8801a', '#e0a828', '#fbcc44', '#ffe47c', '#fff6c0', '#ffffff'], '#74480e'), CLOUD = M6(['#5a5e8c', '#7e84b0', '#a6acd0', '#cdd2ea', '#eef0fc', '#ffffff'], '#3a3c66'), DRUM = M6(['#6a1a3a', '#98284a', '#c83e58', '#ea6470', '#ff9a94', '#ffdcd0'], '#440e28');
function imp(cv, S) {
  const by = -S.breath * 1 + S.wind * 2.4 - S.hit * 2 + S.hurt * 1.4 + S.down * 8, lx = S.hurt * 2, U = (x, y) => [x + lx, y + by];
  // たいこの 輪
  cv.part({ ol: 'line' }); cv.stroke(arc(...U(0, -34), 24, 24, 175, 365, 22), 1.1, gold);
  for (const a of [186, 222, 270, 318, 354]) { const r = a * Math.PI / 180, p = U(Math.cos(r) * 24, -34 + Math.sin(r) * 24); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 5.6, 5.6, DRUM); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 4, 4, softWhite, { bulge: 0.5 }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1], 2.7, 0.46), DRUM, { n: [-0.1, -0.2] }); }
  // 雲
  cv.part({ ol: 'line' }); for (const [x, y, r] of [[-19, -6, 6.4], [19, -6, 6.4], [-10, -9, 8], [10, -9, 8], [0, -7.4, 8.4], [-14, -4.4, 5], [14, -4.4, 5], [0, -3.6, 5]]) cv.ell(x + S.sway * 0.5, y + S.sway2 * 0.4 + (S.down ? 1 : 0), r * 1.1, r * 0.72, CLOUD, { bulge: 0.9 });
  // 足
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([U(d * 4, -18), U(d * 8, -13), [d * 7 + lx, -10.6]], [3.6, 3.2, 3], SKINB); }
  // どう と ふく
  const id = cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -29], [6.4, -28], [9, -21], [8, -15], [0, -13.6]]).map((p) => U(...p)), 4), SKINB, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([U(-11, -20.6), U(0, -18.6), U(11, -20.6), U(11, -10), U(-11, -10)], NAVY, { n: 'sphere' }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); for (const x of [-5.6, 0, 5.6]) cv.poly(starPts(...U(x, -15.6 + (x ? 0 : 0.8)), 1.8, 0.46), CLO, { n: [-0.2, -0.4] });
  // うで と ばち
  for (const d of [-1, 1]) { const k = d > 0 ? S.swing : S.swing * 0.7, up = 6 + (k < 0 ? 9 * -k : -9 * k), h = U(d * (17 + Math.max(0, -k) * 2), -26 - up); cv.part({ ol: 'line' }); cv.stroke([U(d * 7, -25), U(d * 13, -22 - up * 0.3), h], [3, 2.7, 2.5], SKINB); const T = at(h[0], h[1], d * (0.5 - (k > 0 ? -1.2 * k : 0.3 * -k)), 1, 1); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 4], [0, -10]]), 1.1, wood); cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, -11]), 2, 2, CLO); cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 3, 2.8, SKINB); }
  // 頭
  const H = at(...U(0, -40), S.hurt * 0.08, 1);
  cv.part({ ol: 'line' }); for (const [x, y, r] of [[-13, -4, 6.4], [13, -4, 6.4], [-11, -12, 7], [11, -12, 7], [0, -15, 8.4], [-14, 3, 4.6], [14, 3, 4.6]]) cv.ell(...H([x + S.sway * 0.3, y]), r, r * 0.95, CLO, { bulge: 0.95 });
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2); lock(cv, H([d * 11, 1]), H([d * 17, -1 - e]), H([d * 20, -4 - e * 1.6]), 2.8, SKINB, { ol: 'line', tip: 0.2, root: false }); }
  const f = cv.part({ ol: 'line' }), c = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -11], [8, -9.6], [12.4, -3], [11.8, 4], [7.4, 9], [0, 10.6]])), 4), SKINB, { n: 'sphere', sph: [c[0], c[1], 14, 13] });
  for (const d of [-1, 1]) { blush(cv, ...H([d * 8.4, 4]), 2.8, 1.7, '#ff7ab0', 0.6); const p = H([d * 5.4, -0.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, d); else eye(cv, p[0], p[1], 6, 7, { side: d, iris: ['#b0580e', '#f4a020', '#fff08a'], lid: 0.18, tilt: 0.16, pr: 0.46, ir: 0.86, shut: S.shut, look: [-d * 0.2, 0.05], bold: true }); }
  // にやり: 八重歯
  { const k = Math.max(0.35, S.open); cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-4, 4.6], [0, 5.4], [4.4, 4], [2.8, 6 + k * 3], [-1.6, 6.4 + k * 3]]), 3), mouthIn, { n: [0, 0] }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(...H([0.6, 6.6 + k * 3]), 2.4, 1.6, tongue); cv.part({ ol: 'none', cast: false }); const p = H([-2.2, 4.8]); cv.poly([[p[0] - 1, p[1]], [p[0] + 1, p[1]], [p[0], p[1] + 2.4]], claw, { n: [-0.3, -0.4] }); }
  // まえ髪 と つの
  cv.part({ ol: 'line' }); for (const [x, y, r] of [[-7.4, -9.4, 5], [6.6, -10, 5.2], [-0.6, -11, 5.4]]) cv.ell(...H([x, y]), r, r * 0.82, CLO, { bulge: 0.95 }); for (const [x, y, r] of [[-8, -10, 2.6], [7, -10.4, 2.8], [0, -15, 4], [-11.6, -12, 3], [12, -12, 3]]) cv.crease(arc(...H([x, y]), r, r * 0.8, 20, 250, 9), 0.4, -0.3);
  for (const d of [-1, 1]) lock(cv, H([d * 6, -14]), H([d * 7.6, -20]), H([d * 5.4, -25]), 2.7, claw, { ol: 'line', tip: 0.2, root: false }); void f; void gem6;
}
const impFx = (g, S) => { const k = S.f % 3; if (k !== 1) g.bolt([[-26, -20], [-30, -14], [-26, -13], [-30, -6]].map(([x, y]) => [k ? -x : x, y]), '#ffe95a', 0.95); if (S.hit) for (const d of [-1, 1]) g.bolt([[d * 20, -28], [d * 26, -20], [d * 20, -19], [d * 27, -8]], '#ffe95a'); };

export const HUMANS = {
  skeleton: { size: [36, 44], u: 2, pad: [5, 3], kind: 'swing', paint: skeleton },
  skeleton_king: { size: [62, 64], u: 2, pad: [4, 4], kind: 'swing', paint: king, over: soul },
  penguin_knight: { size: [36, 42], u: 2, pad: [4, 3], kind: 'swing', paint: penguin },
  thunder_imp: { size: [30, 34], u: 2, pad: [2, 1], kind: 'cast', paint: imp, over: impFx },
};
