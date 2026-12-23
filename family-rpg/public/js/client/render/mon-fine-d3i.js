// こまかい 魔物 D3 その9: はじめから 何度も 会う 魔物（こうもりん・ヘドロン・岩男 など）
//   これまでの 絵の 色・体つき・表情を まもり、ざいしつと うごきを こまかく した もの。つづきは mon-fine-d3j.js・-d3k.js
import { M6, shape, at, curve, mirror, lock, eye, ink, dot, ouch, blush, claw, batWing, tufted, fang } from './mon-fine-kit.js';
import { soft, crisp, pose, glow, maw } from './mon-fine-d3.js';
import { hover, furs, PINK } from './mon-fine-d1-kit.js';
import { lump, crack, pits, grain, rnd, MOSS } from './mon-fine-d2-kit.js';

// ───── こうもりん: むらさきの まるい 体・とがった 2つの 耳・うすむらさきの 口もとに 小さな きば。ひらひら とぶ
const BAT = soft(['#43246e', '#5e3896', '#7848b6', '#8f5ed0', '#b890ee', '#efe2ff'], '#2a1448'), BATL = M6(['#8a6ab8', '#aa8ad6', '#c8a8f0', '#dec8fa', '#f2e6ff', '#ffffff'], '#4e3478'), WEB = M6(['#2e1850', '#43286e', '#5a3a8a', '#6e4ca4', '#9070c4', '#c4acec'], '#1c0c34'), BONEW = M6(['#4a2c7c', '#66409e', '#8458c0', '#a078d8', '#c8a8f2', '#f0e4ff'], '#2a1448');
function koumorin(cv, S) {
  const U = hover(S, { b: 1.8, dive: 5, fwd: 5, drop: 4 }), f = S.flap * 7 + S.wind * -7 + S.hit * 6 + S.down * 9 + S.hurt * 3, dn = S.down;
  // つばさ
  for (const d of [-1, 1]) {
    const V = (x, y, k) => { const p = U(d * x, y); return [p[0], Math.min(-1, p[1] + f * k)]; };
    batWing(cv, V(7, -28, 0), V(18, -38, 0.4), V(26, -45.4, 0.9), [V(37, -47, 1.4), V(31.6, -25, 0.9), V(21.6, -19, 0.5)], { web: WEB, bone: BONEW, end: V(8, -21, 0), claw, cs: d, dip: 0.3 });
  }
  const H = at(...U(0, -26), S.sway * 0.04 + S.hurt * 0.14 - S.hit * 0.08, 1);
  // しっぽの はね・足
  for (const d of [-1, 1]) { const p = H([d * 4.4, 11.4]); for (const k of [-1.7, 0, 1.7]) { cv.part({ ol: 'line', cast: false }); cv.lock([p[0] + k * 0.6, p[1]], [p[0] + k, p[1] + 2.4], [p[0] + k * 1.2, p[1] + 5], 1, 0.4, claw); } }
  // 耳
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 - S.hurt * 3 - dn * 3, id = cv.part({ ol: 'line' }), K = (l) => crisp(l.map(([x, y, c]) => [...H([d * x, y]), c]), 4); cv.poly(K([[3, -10], [6.4, -17], [10.4 - e * -0.4, -25 - e, 1], [12.4, -14], [11.6, -5]]), BAT, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(K([[5.4, -10], [7.6, -16], [10, -21.6 - e, 1], [10.6, -13], [9.6, -7]]), PINK, { n: [0.1, 0.1] }); }
  // 体（あたまと 体が 1つの ふわふわの 玉）
  const id = cv.part({ ol: 'line' }), c = H([-1.6, -1.6]); cv.poly(tufted(shape(H.all(mirror([[0, -12.6], [7, -11.6], [12, -6], [13, 1], [10.4, 7.6], [5.6, 11.6], [0, 12.8]])), 5), (x, y) => (y > c[1] + 5 ? 1.5 : 0.3), 3.2), BAT, { n: 'sphere', sph: [c[0], c[1], 15, 15.6] });
  furs(cv, [id], H, [[-10.4, 2], [-9, 5.6], [10.4, 2], [9, 5.6], [-3, -9.6], [0, -10.6], [3, -9.6]], { a: 1.57, l: 2.2 });
  for (const [x, r] of [[-2.6, -1.4], [2.6, 1.4], [0, 0.3]]) lock(cv, H([x * 0.5, -10.6]), H([x, -14]), H([x * 1.3 + r, -17 + Math.abs(x) * 0.6 - S.ear * 0.4]), 1.9, BAT, { ol: 'soft', tip: 0.2, root: true });
  // うすい 口もと・はら
  const b = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(tufted(shape(H.all(mirror([[0, 1.6], [4.6, 2.2], [8, 6], [6.4, 10], [0, 12]])), 4), 0.7, 2.6), BATL, { n: 'sphere' });
  for (const d of [-1, 1]) {
    const p = H([d * 5, -1.8]), fire = S.wind || S.hit; if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, d, '#241040', 3); else eye(cv, p[0], p[1], 7.4, 8, { side: d, iris: ['#2c1654', '#5a3498', '#b890f0'], pr: 0.62, ir: 0.68, lid: 0.03 + (fire ? 0.2 : 0), tilt: fire ? 0.24 : 0, look: [-d * 0.16, 0.06], shut: S.shut, bold: true, rim: '#241040' });
    blush(cv, ...H([d * 8.8, 3]), 2.1, 1.3, '#ff80b8', 0.6);
  }
  cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[-1.7, 2], [1.7, 2], [1, 3.6], [0, 4.2], [-1, 3.6]]), 2), PINK, { n: 'sphere' });
  if (S.open > 0.25) maw(cv, H, 0, 5.2, 3.4, 3.4 + S.open * 1.4, { fang: 2 }); else { for (const d of [-1, 1]) { ink(cv, curve(H.all([[0, 5.2], [d * 1.8, 6.6], [d * 3.8, 5.4]]), 5), '#3a1c5c', 2); const q = H([d * 1.7, 6.2]); fang(cv, q[0], q[1], 0.95, 2.7); } }
}
const batFx = (g, S) => { g.ell(0, 0.4, 12 - S.breath, 1.8, '#1a1030', 0.26, true); if (S.hit) for (let i = 0; i < 4; i++) g.line(curve([[22 + i * 3, -40 + i * 9], [30 + i * 2, -39 + i * 9], [38, -41 + i * 9]], 4), '#e0ccff', 0.7, 2); };

// ───── ヘドロン: 沼の どろの かたまり。きみどりの 目は 左右で 大きさが ちがう。ぽこぽこ あわが 出る
const MUD = soft(['#3a2648', '#523a64', '#6a4e7c', '#7f6092', '#a486b8', '#e0cce8'], '#22142e', [-0.5, -0.14, 0.24, 0.68, 0.94]), MUDD = M6(['#1c1028', '#2a1a3a', '#3a2a4a', '#4c3a5e', '#64507a', '#8a74a0'], '#120818', [-0.3, 0.2, 0.6, 0.85, 0.97]), LILY = M6(['#2a4a24', '#3e6a30', '#5a8c3c', '#80b24c', '#b0d874', '#ecfcb8'], '#1a2e16');
function hedoron(cv, S) {
  const dn = S.down, sy = 1 + S.breath * 0.03 - S.wind * 0.16 + S.hit * 0.14 - S.hurt * 0.08 - dn * 0.42, sx = 1.02 + (1 - sy) * 0.24, go = S.hurt * 3 + S.wind * 3 - S.hit * 6, w = S.sway * 0.9, U = (x, y) => [x * sx + go * Math.max(0, -y / 50) + w * Math.max(0, (-y - 24) / 26), Math.min(-0.6, y * sy)], K = (l) => crisp(l.map(([x, y, c]) => [...U(x, y), c]), 5);
  // うしろの 水たまり
  cv.part({ ol: 'line' }); cv.poly(K([[-37, -3], [-30, -6.4], [0, -8], [30, -6.4], [37, -3], [28, -0.6], [0, 0], [-28, -0.6]]), MUDD, { n: 'sphere', bias: 0.1 });
  // 体: 大きな 山に こぶが 2つ（目の のる 所）
  const id = cv.part({ ol: 'line' }), c = U(-5, -24); cv.poly(K([[-34, -3], [-37, -12], [-33, -22], [-26, -29], [-21, -39], [-11, -43.6], [-3, -39], [1.6, -35.6], [6, -39], [13, -42.6], [20, -38], [23.6, -29], [31, -22], [36, -12], [33.4, -3], [22, -1], [8, -2.6], [-6, -1], [-20, -2.6]]), MUD, { n: 'sphere', sph: [c[0], c[1], 40, 28] });
  const G = glow(cv, id); G(U(-17, -38), 4.6, 2, '#ffffff', 0.55, -0.5); G(U(12, -39.6), 3.4, 1.4, '#ffffff', 0.45, 0.1); G(U(-29, -21), 1.8, 4, '#ffffff', 0.4, 0.6); G(U(4, -8), 24, 5, '#b0d04a', 0.16);
  for (const [a, k] of [[[[-30, -20], [-20, -15], [-8, -14.6]], -0.2], [[[28, -20], [20, -15.6], [12, -14.6]], -0.2], [[[-26, -9], [-14, -5.6], [0, -5]], -0.22], [[[24, -9.4], [14, -6], [4, -5.4]], -0.22]]) { const P = curve(a.map((p) => U(...p)), 5); cv.crease(P, 0.8, k, { parts: [id] }); cv.crease(P.map(([x, y]) => [x, y + 1.4]), 0.6, 0.2, { parts: [id] }); }
  // たれる どろ
  for (const [x, y, l, r] of [[-24, -27, 8, 2.4], [26.6, -24, 7, 2.2], [15, -30, 6, 1.9]]) { const p = U(x, y), q = l + S.ear * 1.6 * (x > 0 ? 1 : -0.4); cv.part({ ol: 'soft', clip: id, cast: true }); cv.poly(shape([[p[0] - r * 0.8, p[1] - 3], [p[0] - r, p[1] + q * 0.6], [p[0], p[1] + q], [p[0] + r, p[1] + q * 0.6], [p[0] + r * 0.8, p[1] - 3]], 4), MUD, { n: 'sphere', bias: 0.1 }); }
  // はしの どろの 玉
  for (const [x, y, r] of [[-32, -4, 4.6], [33, -4, 4], [-22, -2.6, 3], [24.6, -2.6, 3.2]]) { const p = U(x, y); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, Math.min(r * 0.9, -p[1] + 0.2), MUD); }
  // 目: ひだりが 大きい
  for (const [x, y, rx, ry, d] of [[-11, -30, 7, 8.8, -1], [11.6, -31.6, 4.6, 5.4, 1]]) {
    const p = U(x, y); if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], rx * 0.7, d, '#d8f07a', 4); continue; }
    if (S.shut) { ink(cv, curve([[p[0] - rx, p[1] + 1], [p[0], p[1] + 3.4], [p[0] + rx, p[1] + 1]], 6), '#d8f07a', 4); continue; }
    const e = cv.part({ ol: 'line', cast: false }), k = S.hit ? 1.08 : S.wind ? 0.8 : 1; cv.ell(p[0], p[1], rx, ry * k, M6(['#7c9a2a', '#a4c63c', '#c8e86a', '#dcf490', '#f0ffc0', '#ffffff'], '#22142e')); cv.part({ ol: 'none', clip: e, cast: false }); const q = [p[0] - 0.8, p[1] + 0.6]; dot(cv, q[0], q[1], rx * 0.54, ry * 0.66 * k, '#1a1026'); dot(cv, q[0], q[1] + ry * 0.3, rx * 0.36, ry * 0.26, '#4a3468'); dot(cv, q[0] - rx * 0.2, q[1] - ry * 0.26, rx * 0.2, ry * 0.19, '#ffffff'); dot(cv, q[0] + rx * 0.2, q[1] + ry * 0.26, rx * 0.09, ry * 0.08, '#ffffff');
    // まぶた（ねむそう → ためると きっと）
    cv.part({ ol: 'soft', clip: e, cast: true }); cv.poly([[p[0] - rx - 1, p[1] - ry - 2], [p[0] + rx + 1, p[1] - ry - 2], [p[0] + rx + 1, p[1] - ry * (S.wind || S.hit ? (d < 0 ? 0.3 : 0.8) : 1.02)], [p[0] - rx - 1, p[1] - ry * (S.wind || S.hit ? (d > 0 ? 0.3 : 0.8) : 1.02)]], MUD, { n: [-0.1, -0.2] });
  }
  // 口（ぽかんと よこ長）
  { const p = U(1, -19), k = 1.3 + S.open * 3.2 - S.wind * 0.6 - dn * 0.6, m = cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 9.4 - S.open * 1.4, 1.7 + k, MUDD); cv.part({ ol: 'none', clip: m, cast: false }); if (S.open > 0.25) cv.ell(p[0] + 0.6, p[1] + 2 + k * 0.6, 6, 1.2 + k * 0.4, M6(['#6a3a5a', '#8a4e70', '#a86488', '#c07ea0', '#dca4c0', '#f8dcec'])); }
  // 頭に のった 沼の はっぱ・あわ
  { const p = U(19, -40), T = at(p[0] + 1, p[1] + 0.4, 0.5 + S.sway * 0.05, 0.86), l = cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[...T([-7.4, 0])], [...T([-4, -2.6])], [...T([2, -3])], [...T([7.6, -1.4])], [...T([4.4, 0.4]), 1], [...T([8, 1.6])], [...T([2, 3])], [...T([-4.6, 2.4])]], 4), LILY, { n: 'sphere' }); for (const [x, y] of [[-6, -0.4], [-1, -2.4], [-0.6, 2.4], [6, -1.2]]) cv.crease([T([2.4, 0.3]), T([x, y])], 0.3, -0.28, { parts: [l] }); }
  for (const [x, y, r, ph] of [[-3, -12, 2.6, 0], [19, -13, 2, 0.4], [-19, -11, 1.7, 0.7]]) { const k = 0.7 + 0.35 * Math.sin((S.t + ph) * 6.283), p = U(x, y); cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(p[0], p[1], r * k, r * k, MUD, { bias: 0.16 }); cv.glaze(p[0] - r * 0.3, p[1] - r * 0.3, r * 0.3, r * 0.26, '#ffffff', 0.8, { parts: [cv.cur] }); }
}
const mudFx = (g, S) => { for (const [x, y, p, r] of [[-20, -44, 0.05, 2], [24, -42, 0.5, 1.7], [4, -46, 0.78, 1.4]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 1.6, y - q * 10, r, r, '#a888b8', 0.75 * Math.sin(q * 3.14)); g.ell(x + Math.sin(q * 6.28) * 1.6 - r * 0.3, y - q * 10 - r * 0.3, r * 0.4, r * 0.4, '#ffffff', 0.9 * Math.sin(q * 3.14)); } if (S.hit) for (let i = 0; i < 8; i++) { const a = -2.7 + i * 0.12; g.ell(-10 + Math.cos(a) * (18 + i * 3.4), -22 + Math.sin(a) * (8 + (i % 3) * 7), 2.6 - (i % 3) * 0.5, 2.2, i % 2 ? '#7a5a8a' : '#c8e86a', 0.9); } };

// ───── 岩男: まるい 大岩が つながって うごきだした。ほらあなの ような 目の おくに だいだいの 光
const ROCK = M6(['#40362d', '#594e42', '#756958', '#908270', '#b2a58e', '#dcd2be'], '#28201a', [-0.48, -0.14, 0.22, 0.66, 0.93]), ROCK2 = M6(['#332a24', '#483e34', '#5e5346', '#746858', '#94886f', '#c0b49e'], '#221a16', [-0.48, -0.14, 0.22, 0.66, 0.93]);
// ごつごつした 岩: まるみの 上に たいらな 面を いくつか
function boulder(cv, U, x, y, rx, ry, m, seed, o = {}) {
  const R = rnd(seed), n = o.n || 11, P = Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.2832 + 0.2, k = 0.93 + R() * 0.12; return U(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); }), c = U(x - rx * 0.16, y - ry * 0.18), id = lump(cv, P, m, { k: 3, sph: [c[0], c[1], rx * 1.1, ry * 1.12], tex: grain(seed, 0.09), cast: o.cast });
  for (const [a, r0, w, b] of o.face || [[3.9, 0.5, 0.42, 0.16], [5.4, 0.56, 0.36, 0.05], [2.5, 0.56, 0.4, -0.02]]) { const p = [x + Math.cos(a) * rx * r0, y + Math.sin(a) * ry * r0]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(Array.from({ length: 5 }, (_, i) => { const q = a + i * 1.2566 + R() * 0.4, z = w * (0.8 + R() * 0.4); return U(p[0] + Math.cos(q) * rx * z, p[1] + Math.sin(q) * ry * z); }), m, { n: [Math.cos(a) * 0.36, Math.sin(a) * 0.36], bias: b * 0.3 - 0.06, tex: grain(seed + 3, 0.09) }); }
  pits(cv, [id], ...U(x - rx * 0.7, y - ry * 0.6), ...U(x + rx * 0.7, y + ry * 0.7), Math.round(rx * 0.5), seed, 1.1);
  return id;
}
function rockman(cv, S) {
  const U = pose(S, { h: 86, sq: 0.8, go: 6 }), dn = S.down, sw = S.wind, ht = S.hit;
  const W = (x, y) => [x + U(0, y)[0], Math.min(-0.6, U(0, y)[1])];
  // 足
  for (const d of [-1, 1]) { const x = d * (15.4 + dn * 4) - (d < 0 ? ht * 3 : 0), Q = (a, b) => [a, b]; boulder(cv, Q, x, -8.4, 11.4, 8, ROCK2, 21 + d, { face: [[4.3, 0.4, 0.4, 0.2]] }); }
  // うで: かたの 岩 → こぶしの 岩
  const arm = (d) => {
    const lift = sw * (d > 0 ? 12 : 4) + S.breath * 0.8 - ht * (d > 0 ? -4 : 0) - dn * 14, fx = d * (36.6 - ht * (d > 0 ? 10 : 0)), fy = -28 - lift * 1.4 + (ht && d > 0 ? 6 : 0);
    boulder(cv, W, fx + d * 0.6, Math.min(-9.6, fy), 9.6, 9, ROCK, 31 + d, { face: [[4.1, 0.4, 0.42, 0.16]] }); { const p = W(fx + d * 0.6, Math.min(-9.6, fy)); for (const k of [-3.6, 0.4, 4.2]) cv.crease([[p[0] + k, p[1] + 1.4], [p[0] + k * 1.06, p[1] + 7]], 0.6, -0.4, { parts: [cv.cur, cv.cur - 1] }); }
    boulder(cv, W, d * 33, -48 - lift * 0.5, 10.6, 14, ROCK, 41 + d, { face: [[4, 0.5, 0.42, 0.16], [2, 0.5, 0.36, -0.02]] });
  };
  arm(1); arm(-1);
  // 体
  const id = boulder(cv, W, 0, -40, 28, 26, ROCK, 5, { n: 14, face: [[4, 0.52, 0.36, 0.2], [5.5, 0.58, 0.34, 0.04], [0.4, 0.62, 0.3, -0.04], [2.5, 0.6, 0.32, 0]] });
  // むねの くぼみ（V の 字）・ひび
  crack(cv, [id, id + 1, id + 2, id + 3, id + 4], [W(-13, -37), W(-4, -31), W(5, -37)], 1, 0.62); crack(cv, [id, id + 1, id + 2, id + 3, id + 4], [W(15, -56), W(12, -50), W(16, -45), W(13.6, -40)], 0.6, 0.5); crack(cv, [id, id + 1, id + 2, id + 3, id + 4], [W(-20, -30), W(-15, -26), W(-16, -22)], 0.55, 0.5);
  // 草（こけの めばえ）
  { const p = W(20, -60); for (const [a, l] of [[-0.5, 5], [0.1, 6.4], [0.6, 4.6]]) lock(cv, [p[0], p[1] + 1], [p[0] + a * 2, p[1] - l * 0.5], [p[0] + a * l * 1.2 + S.sway, p[1] - l], 1.1, MOSS, { ol: 'line', tip: 0.3 }); }
  // 頭
  const hp = W(0, -72 - S.breath * 0.6 + ht * 3), H = at(hp[0] - ht * 3, hp[1], S.hurt * 0.12 + S.sway * 0.012 - ht * 0.06, 1), HU = (x, y) => H([x, y]); const h = boulder(cv, HU, 0, 0, 17.4, 14.4, ROCK, 9, { n: 12, face: [[4, 0.5, 0.42, 0.18], [5.4, 0.56, 0.36, 0.04]] });
  // まゆの 岩だな・目
  for (const d of [-1, 1]) { const p = H([d * 6.8, 0.4]); cv.part({ ol: 'none', cast: false }); cv.poly(shape([[p[0] - 3.7, p[1] - 2.2], [p[0] + 3.7, p[1] - 2.2], [p[0] + 3.6, p[1] + 2], [p[0], p[1] + 2.3], [p[0] - 3.6, p[1] + 2]], 3), M6(['#1c1410', '#241a14', '#2e221a', '#3a2c22', '#4a3a2e', '#5a4a3c']), { n: [0.1, 0.1] }); }
  for (const d of [-1, 1]) { const p = H([d * 6.8, 0.4]); cv.part({ ol: 'none', cast: false }); if (S.shut) { ink(cv, [[p[0] - 3, p[1] + 0.8], [p[0] + 3, p[1] + 0.8]], '#c8641c', 3); continue; } if (S.hurt) { ouch(cv, p[0], p[1], 2.8, d, '#ff8a2a', 3); continue; } const k = 1 + sw * 0.1 + ht * 0.2; glow(cv, [cv.cur, h])(p, 5, 3.6, '#ff8a2a', 0.4); cv.poly([[p[0] - 3.4, p[1] - 1.9 * k], [p[0] + 3.4, p[1] - 1.9 * k], [p[0] + 3.2, p[1] + 1.9 * k], [p[0] - 3.2, p[1] + 1.9 * k]], M6(['#c84a10', '#e8681a', '#ff8a2a', '#ffa648', '#ffd66b', '#fff2c0']), { n: [-0.1, -0.1] }); dot(cv, p[0] - 0.4, p[1], 1.4, 1.3 * k, '#ffe48a'); dot(cv, p[0] - 0.9, p[1] - 0.5, 0.5, 0.5, '#ffffff'); }
  { const b = cv.part({ ol: 'soft', cast: true }); cv.poly(crisp(H.all([[-14.4, -3.8], [-8, -7.8], [0, -6.6], [8, -7.8], [14.4, -3.8], [7, -2.4 + (sw || ht ? 0.4 : -0.6)], [0, -2 + (sw || ht ? 0.6 : -1)], [-7, -2.4 + (sw || ht ? 0.4 : -0.6)]]).map((p, i) => (i === 0 || i === 4 ? [...p, 1] : p)), 3), ROCK, { n: 'sphere', tex: grain(12, 0.09) }); void b; }
  crack(cv, [h, h + 1, h + 2], [H([6, -12]), H([4.4, -9.4]), H([7, -7.6])], 0.5, 0.5);
  if (ht || S.hurt) { const p = H([0, 8]); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 4.6, p[1] - 1.2], [p[0] + 4.6, p[1] - 1.2], [p[0] + 3.6, p[1] + 2.4], [p[0] - 3.6, p[1] + 2.4]], 2), M6(['#1c1410', '#241a14', '#2e221a', '#3a2c22', '#4a3a2e', '#5a4a3c']), { n: [0, 0] }); } else crack(cv, [h, h + 1, h + 2, h + 3], [H([-4, 7.6]), H([0, 8.2]), H([4, 7.6])], 0.6, 0.6);
}
const rockFx = (g, S) => { for (const [x, p] of [[-24, 0.1], [20, 0.55], [30, 0.8]]) { const q = (S.t + p) % 1; g.ell(x, -14 + q * 13, 0.9, 0.9, '#b5a78f', 0.8 * (1 - q)); } if (S.hit) for (let i = 0; i < 9; i++) { const a = Math.PI + i * 0.2, r = 12 + (i % 3) * 5; g.ell(-22 + Math.cos(a) * r, -4 + Math.sin(a) * r * 0.9, 2.6 - (i % 3) * 0.6, 2.2 - (i % 3) * 0.5, i % 2 ? '#8f8270' : '#c4b7a2', 0.95); } if (S.hit || S.wind) g.ell(-4, -0.6, 40, 2.6, '#c4b7a2', 0.3, true); };

export const D3I = {
  koumorin: { size: [34, 26], u: 2, pad: [5, 7], kind: 'bite', paint: koumorin, under: batFx },
  hedoron: { size: [38, 30], u: 2, pad: [3, 3], kind: 'dash', paint: hedoron, over: mudFx },
  rockman: { size: [46, 48], u: 2, pad: [3, 2], kind: 'dash', paint: rockman, over: rockFx },
};
