// 第139回 D1: からの ある もの（カニ・サソリ・虫）
import { M6, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, spike, ouch, mix, tufted, blush } from './mon-fine-kit.js';
import { stand, pincer, beads, bugLeg, stalkEye, gold, gear, clock, stars, starAt, furs, mouth, hash, twinkle } from './mon-fine-d1-kit.js';

// 毒の ふくろと はり
function stinger(cv, p, a, r, m, needle) {
  const T = at(p[0], p[1], a, 1, -1);
  cv.part({ ol: 'line', cast: false }); lock(cv, T([r * 0.6, 0]), T([r * 1.6, r * 0.1]), T([r * 2.3, r * 1.1]), r * 0.44, needle, { ol: 'line', root: false, tip: 0.12 });
  const id = cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-r, 0], [-r * 0.7, -r * 0.78], [r * 0.1, -r], [r * 0.9, -r * 0.44], [r * 1.24, r * 0.1], [r * 0.8, r * 0.6], [0, r * 0.96], [-r * 0.74, r * 0.74]]), 4), m, { n: 'sphere' });
  const g = [p[0] - r * 0.34, p[1] - r * 0.42]; cv.glaze(g[0], g[1], r * 0.34, r * 0.24, '#ffffff', 0.85, { rot: -0.6, parts: [id] });
}
const VEN = M6(['#4a1a78', '#6c2ca8', '#9446d8', '#b872f4', '#dcaeff', '#ffffff'], '#2a0e4c'), NEED = M6(['#8a5cb4', '#b48cd8', '#d8b8f0', '#f0dcff', '#ffffff', '#ffffff'], '#4a2a6c');

// ───── サソリ兵: 茶色の よろいの ような こうら。金の おびと 赤い こしぬの、かかげた はさみ、頭の 上の 毒ばり
const SC = M6(['#2c180c', '#472a14', '#6a4222', '#8c5a30', '#b67e48', '#ecc48c'], '#22120a', [-0.4, -0.06, 0.32, 0.66, 0.9]), SCD = M6(['#1e100a', '#321c0e', '#4a2c16', '#644022', '#865c34', '#bc9260'], '#180c06', [-0.4, -0.06, 0.32, 0.66, 0.9]), RED = M6(['#5c1018', '#8c1c22', '#bc2e2e', '#de5044', '#f48a74', '#ffd0c0'], '#380a10');
const soldier = (cv, S) => {
  const U = stand(S, 84, { fwd: 5 }), sw = S.swing;
  // しっぽ: せなかから 上へ まわって 頭の 上へ。攻撃で さきが 前へ のびる
  const w = S.sway * 1.4, st = S.hit * 3.4, tw = [[20, -26], [30, -36], [36, -48], [37 + w * 0.3, -61], [33 + w * 0.6, -74], [25 + w * 0.8 - st * 0.3, -85], [13 + w - st * 0.6, -92 - S.wind * 1.5], [1 + w - st, -93.6 - S.wind * 2]].map(([x, y]) => U(x, y + S.down * 14));
  beads(cv, tw, [6, 6.2, 6.4, 6.4, 6.2, 6, 5.8, 5.4], SC, { long: 1.2 });
  stinger(cv, U(-10 + w - st * 1.3, -91 - S.wind * 2 + st * 0.5 + S.down * 14), 0.42 - S.hit * 0.2, 7, VEN, NEED);
  // うしろの 足（左右 3対）
  for (const d of [-1, 1]) for (const [hx, hy, kx, ky, fx, r] of [[12, -31, 27, -37, 33 + S.sway2 * 0.4, 4.1], [11, -26, 21, -29, 24, 4.2]]) { const k = U(d * (kx + S.down * 5), ky + S.hit * -1.4), f = [d * (fx + S.down * 6), fx > 30 ? -3 : -0.6]; bugLeg(cv, U(d * hx, hy), k, f, r, SCD, { bow: d * 2.4, tip: 0.6 }); }
  // うで
  const arm = (d, el, ha, rot, near) => { const s = U(d * 14, -55), E = U(...el), H = U(...ha), a = near ? SC : SCD; cv.part({ ol: 'line' }); cv.stroke([s, E], [4.6, 4.2], a); cv.part({ ol: 'line' }); cv.stroke([E, H], [4.2, 3.6], a); cv.part({ ol: 'line' }); cv.ell(E[0], E[1], 4.7, 4.7, SC); cv.part({ ol: 'soft', cast: false }); cv.ell(E[0], E[1], 2, 2, gold); return at(H[0], H[1], rot, 1, d > 0 ? -1 : 1); };
  const up = Math.max(0, -sw) * 5, dn = Math.max(0, sw), op = S.wind ? 1 : S.hit > 0.5 ? 0 : 0.36 + S.sway2 * 0.08;
  if (dn < 0.5) pincer(cv, arm(-1, [-33 - up * 0.3, -50 - up], [-35, -66 - up], -0.06, true), { w: 7.4, h: 14.6, L: 14.6, m: SC, open: op });
  pincer(cv, arm(1, [27, -48], [27, -37 + S.breath * 0.4], Math.PI - 0.1 + S.sway * 0.03, false), { w: 6.6, h: 12, L: 11, m: SC, open: 0.2 + S.wind * 0.5 });
  // 前の 足
  for (const d of [-1, 1]) { const k = U(d * (14 + S.down * 6), -22), f = [d * (14.4 + S.down * 7) + (d < 0 ? -S.hit * 5 : 0), 0]; cv.part({ ol: 'line' }); cv.stroke([U(d * 8, -26), k], [5, 4.8], SC); cv.part({ ol: 'line' }); cv.stroke([k, [f[0], -5]], [4.7, 3.8], SC); cv.part({ ol: 'line' }); cv.poly(shape([[f[0] - 5.4, 0], [f[0] - 4.6, -4.6], [f[0], -6.6], [f[0] + 4.6, -4.6], [f[0] + 5.4, 0]], 3), SCD, { n: 'sphere' }); for (const x of [-1.8, 1.8]) cv.crease([[f[0] + x, -4], [f[0] + x, -0.4]], 0.34, -0.4, { parts: [cv.cur] }); cv.part({ ol: 'soft', cast: false }); cv.ell(k[0], k[1], 2.2, 2.2, gold); }
  // こしぬの
  { const f = S.sway * 1.2, p = (x, y) => { const q = U(x, y); return [q[0] + f * clampY(y), q[1]]; }, id = cv.part({ ol: 'line' }); cv.poly(shape([p(-7.4, -22), p(7.4, -22), p(9.4, -9), p(8.6, -4.6), p(4, -6.4), p(0, -3.8), p(-4, -6.4), p(-8.6, -4.6), p(-9.4, -9)], 3), RED, { n: 'sphere', cx: 0.7 }); for (const x of [-3.6, 3.4]) cv.crease(curve([p(x * 0.8, -20), p(x, -12), p(x * 1.3, -6)], 4), 0.5, -0.3, { parts: [id] }); cv.part({ ol: 'none', clip: id, cast: false }); const s = p(0, -12); cv.poly(starPts(s[0], s[1], 3, 0.46), gold, { n: [-0.2, -0.4] }); }
  // どう: 下から 上へ 重なる いた
  for (const [y, w2, h] of [[-26, 13, 5], [-33.4, 15, 5.4], [-41, 16.4, 5.6], [-48.6, 16.8, 5.6]]) { const id = cv.part({ ol: 'line' }); cv.poly(shape([U(-w2 + 1, y - h), U(0, y - h - 1.6), U(w2 - 1, y - h), U(w2 + 0.8, y - h * 0.2), U(w2 - 1.4, y + h * 0.7), U(0, y + h), U(-w2 + 1.4, y + h * 0.7), U(-w2 - 0.8, y - h * 0.2)], 4), SC, { n: 'sphere', cx: 0.9, cy: 0.75 }); cv.crease(curve([U(-w2 + 2, y + h * 0.2), U(0, y + h * 0.56), U(w2 - 2, y + h * 0.2)], 6), 0.6, -0.26, { parts: [id] }); for (const d of [-1, 1]) { const p = U(d * (w2 - 3), y - h * 0.24); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 1.2, 1.1, gold); } }
  { cv.part({ ol: 'line' }); cv.poly(shape([U(-12.6, -24), U(0, -22.4), U(12.6, -24), U(12, -20), U(0, -18.4), U(-12, -20)], 3), gold, { n: 'sphere' }); const p = U(0, -21.4); cv.part({ ol: 'line' }); cv.poly([[p[0] - 4.2, p[1] - 3.8], [p[0] + 4.2, p[1] - 3.8], [p[0] + 4.2, p[1] + 3.8], [p[0] - 4.2, p[1] + 3.8]], gold, { n: 'bevel', bw: 1.6 }); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 2.2, 2.2, gem6('#e84040')); }
  // むねの いた と かた
  { const id = cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -61], [9, -61.4], [16, -58], [17.6, -53.4], [10, -50.4], [0, -48.8]]).map((p) => U(...p)), 4), SC, { n: 'sphere' }); cv.crease([U(0, -59), U(0, -51)], 0.5, -0.32, { parts: [id] }); for (const d of [-1, 1]) { const p = U(d * 16, -57); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 6.6, 5.6, SC, { rot: d * 0.4 }); cv.crease(curve([[p[0] - 4.6, p[1] + 1.4], [p[0], p[1] + 3], [p[0] + 4.6, p[1] + 1.4]], 4), 0.5, -0.3, { parts: [cv.cur] }); spike(cv, [p[0] + d * 3.4, p[1] - 3.4], -Math.PI / 2 + d * 0.7, 5, 1.9, gold); } }
  // 頭（かぶとの ような こうら）
  const H = at(...U(0, -68 + S.hit * 1.4), S.hurt * 0.1 + S.sway * 0.012, 1);
  for (const d of [-1, 1]) for (const [x, L] of [[7, 7.4], [3, 6]]) lock(cv, H([d * x, 5]), H([d * (x + 1), 9 + S.open * 1.4]), H([d * (x - 1.6), 6 + L + S.open * 2]), 2.2, x > 5 ? SC : SCD, { ol: 'line', root: false, tip: 0.2 });
  const fid = cv.part({ ol: 'line' }); cv.poly(shape(H.all(mirror([[0, -6], [13, -5], [14.4, 2], [11, 7.6], [4, 9.4], [0, 9]])), 4), M6(['#0e0608', '#1c0e0c', '#301a12', '#4a2c1c', '#6c4630', '#a07850']), { n: 'sphere' });
  for (const d of [-1, 1]) { const p = H([d * 6.2, 0.4]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, d, '#ff7a4a'); else if (S.shut) ink(cv, [[p[0] - 3, p[1] + 0.6], [p[0] + 3, p[1] + 0.6]], '#c84a2a', 3); else { cv.glaze(p[0], p[1], 5.4, 4, '#ff3a1c', 0.55, { parts: [fid] }); eye(cv, p[0], p[1], 6.6, 4.8, { side: d, white: null, iris: ['#d8281c', '#ff5a2c', '#ffd078'], pr: 0.24, pc: '#fff6c0', lid: 0.3, tilt: 0.42, rim: '#2a0c08', hi: [3, 2], hi2: false }); } }
  for (const d of [-1, 1]) { const id = cv.part({ ol: 'line' }); cv.poly(shape(H.all([[d * 9, 3], [d * 15, 0], [d * 15.4, 6], [d * 10, 11.6], [d * 5.4, 10]]), 3), SC, { n: 'sphere' }); }
  const hd = cv.part({ ol: 'line' }), hc = H([-1, -6]); cv.poly(shape(H.all(mirror([[0, -15.6], [8, -14.4], [14, -9], [16.2, -1.6], [12, -2.8], [6, -4], [1.6, -1.4], [0, -0.6]])), 4), SC, { n: 'sphere', sph: [hc[0], hc[1], 17, 13] });
  cv.crease(H.all([[0, -15], [0, -3]]), 0.6, -0.36, { parts: [hd] }); for (const d of [-1, 1]) cv.crease(curve(H.all([[d * 4, -13], [d * 9, -9], [d * 12, -3.6]]), 5), 0.46, -0.22, { parts: [hd] });
  cv.glaze(...H([-6, -10]), 3.4, 1.8, '#ffe8c0', 0.6, { rot: -0.7, parts: [hd] });
  cv.part({ ol: 'soft', cast: false }); { const p = H([0, -9]); cv.poly([[p[0] - 2.4, p[1]], [p[0], p[1] - 3.6], [p[0] + 2.4, p[1]], [p[0], p[1] + 3.6]], gold, { n: 'bevel', bw: 1.2 }); }
  if (dn >= 0.5) pincer(cv, arm(-1, [-25, -46], [-31, -37], -1.9, true), { w: 7.4, h: 13, L: 13, m: SC, open: op });
};
const clampY = (y) => Math.max(0, (y + 22) / 18);
const venomFx = (g, S) => { const p = S.t; g.ell(-26, -76 + p * 14, 1.3, 1.7, '#d8a0ff', S.idle ? 0.9 * (1 - p) : 0); if (S.hit > 0.5) for (const [x, y] of [[-46, -46], [-50, -34], [-46, -24]]) g.star(x, y, 2.4, '#ffd890'); };


// ───── やみサソリ: 夜の 砂ばくの 色。赤い まるい 目が 2つ、むらさきの 毒の 玉
const DS = M6(['#120e22', '#1b1730', '#2a2542', '#3c365a', '#5c5480', '#a8a2d8'], '#0c0918', [-0.4, -0.06, 0.32, 0.66, 0.9]), DSD = M6(['#100d1e', '#1a162c', '#28233e', '#3a3456', '#5a5480', '#9a94c8'], '#080612', [-0.4, -0.06, 0.32, 0.66, 0.9]), DSE = M6(['#8a1024', '#c81c34', '#ff3a4a', '#ff6c72', '#ffb0b0', '#ffffff'], '#3a0614', [-0.4, -0.06, 0.3, 0.6, 0.86]);
const darkScorp = (cv, S) => {
  const U = stand(S, 60, { fwd: 5, low: 3, sq: 0.22 }), w = S.sway * 1.6, st = S.hit;
  const tl = [[14, -40], [21, -48], [25, -58], [24.4 + w * 0.3, -68], [19 + w * 0.6 - st * 3, -77 - S.wind], [10 + w * 0.8 - st * 5, -82.4 - S.wind * 2 + st * 0.6], [0.6 + w - st * 5, -81 - S.wind * 2 + st * 3]].map(([x, y]) => U(x, y + S.down * 18));
  const TT = [tl.slice().reverse(), [6, 6.4, 7, 7.2, 7.6, 8, 8.4]]; beads(cv, TT[0].slice().reverse(), TT[1].slice().reverse(), DS, { long: 1.06 });
  stinger(cv, U(-9.4 + w - st * 5.4, -74 - S.wind * 2.4 + st * 5 + S.down * 18), 0.92 - st * 0.1, 6.8, VEN, NEED);
  // 足 4対
  for (const d of [-1, 1]) for (const [hx, hy, kx, ky, fx, fy, r, q] of [[24, -34, 36, -35, 41, -8, 3.5, S.sway], [22, -30, 31, -31, 34, -4, 3.8, S.sway2], [17, -26, 25, -27, 26, -1, 4, S.sway], [11, -22, 16.6, -23, 15, -0.6, 4.2, S.sway2]]) bugLeg(cv, U(d * hx, hy), U(d * (kx + S.down * 5), ky + (st ? -1.6 : 0)), [d * (fx + q * 0.4 + S.down * 7), Math.min(-0.6, fy + S.down * 3)], r, fx > 30 ? DSD : DS, { bow: d * 2, tip: 0.45, bias: d > 0 ? -0.05 : 0.04 });
  // うで・はさみ
  const op = S.wind ? 1 : st > 0.5 ? 0.02 : 0.42 + S.sway2 * 0.1;
  for (const d of [-1, 1]) { const a = U(d * 22, -36), e = U(d * (34 - st * 2), -37 - S.wind * 3), h = U(d * (38 - st * 7 + S.wind * 2), -46 - S.wind * 4 + st * 5); cv.part({ ol: 'line' }); cv.stroke([a, e], [4.6, 4.2], DS); cv.part({ ol: 'line' }); cv.stroke([e, h], [4.4, 3.6], DS); cv.part({ ol: 'line' }); cv.ell(e[0], e[1], 4.9, 4.7, DS); pincer(cv, at(h[0], h[1], -0.06 + st * 0.5 - S.wind * 0.1, 1, -d), { w: 8.6, h: 14.4, L: 18, m: DS, open: op, gap: 0.16, palm(c, T, id) { c.crease(curve(T.all([[-4, -9], [-1, -10.4], [3, -8.6]]), 4), 0.5, 0.24, { parts: [id] }); } }); }
  // からだ: うしろの ふし → こうら
  for (const [y, w2, h] of [[-19, 20, 4.6], [-24.4, 25, 5], [-30, 29, 5.4]]) { const id = cv.part({ ol: 'line' }); cv.poly(shape([U(-w2 + 2, y - h), U(0, y - h - 1), U(w2 - 2, y - h), U(w2, y - h * 0.2), U(w2 - 5, y + h * 0.6), U(0, y + h), U(-w2 + 5, y + h * 0.6), U(-w2, y - h * 0.2)], 4), DS, { n: 'sphere', cx: 0.92, cy: 0.75 }); cv.crease(curve([U(-w2 + 4, y + h * 0.2), U(0, y + h * 0.6), U(w2 - 4, y + h * 0.2)], 6), 0.5, -0.26, { parts: [id] }); for (const x of [-0.6, -0.2, 0.2, 0.6]) cv.crease([U(x * w2, y - h * 0.4), U(x * w2 * 0.98, y + h * 0.2)], 0.4, 0.2, { parts: [id] }); }
  const id = cv.part({ ol: 'line' }), c = U(-2, -38); cv.poly(shape(mirror([[0, -46], [12, -45.4], [24, -42], [31, -36], [29, -30.6], [14, -28.4], [0, -27]]).map((p) => U(...p)), 4), DS, { n: 'sphere', sph: [c[0], c[1], 33, 12] });
  for (const d of [-1, 1]) { cv.crease(curve([U(d * 10, -44), U(d * 14, -37), U(d * 12, -29.6)], 5), 0.6, -0.3, { parts: [id] }); cv.crease(curve([U(d * 14, -42), U(d * 22, -39), U(d * 28, -36)], 5), 0.5, 0.26, { parts: [id] }); spike(cv, U(d * 26, -40.4), -Math.PI / 2 + d * 0.6, 5, 1.8, DSD); spike(cv, U(d * 19, -43), -Math.PI / 2 + d * 0.35, 4.4, 1.7, DSD); }
  cv.glaze(...U(-19, -39.6), 4.4, 1.4, '#c8c2f4', 0.5, { rot: -0.3, parts: [id] });
  { const p = U(0, -42.4); cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(p[0], p[1], 2.8, 0.5), VEN, { n: 'bevel', bw: 1 }); }
  // かお
  const f = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -40], [6, -41], [10, -37], [8, -31], [0, -28]]).map((p) => U(...p)), 4), DSD, { n: 'sphere' }); 
  for (const d of [-1, 1]) for (const [x, L] of [[3.4, 7.4]]) lock(cv, U(d * x, -31), U(d * (x + 1.6), -27 + S.open), U(d * (x - 2.2), -31 + L + S.open * 1.6), 2.6, DS, { ol: 'line', root: false, tip: 0.16 });
  for (const d of [-1, 1]) { const p = U(d * 4.9, -36.6); if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 2.4, d, '#ff6a74'); continue; } if (S.shut) { ink(cv, curve([[p[0] - 2.8, p[1]], [p[0], p[1] + 1], [p[0] + 2.8, p[1]]], 4), '#c83044', 3); continue; } cv.glaze(p[0], p[1], 6, 5.4, '#ff3a4a', 0.4); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], 3.2, 3.2, DSE); dot(cv, p[0] - 1.1, p[1] - 1.2, 0.9, 0.8, '#ffffff'); if (S.wind || S.hit) ink(cv, [[p[0] - d * 3.4, p[1] - 1.6], [p[0] + d * 3.4, p[1] - 3.6]], '#0c0918', 4); for (const [x, y] of [[4.6, -2.2], [5, 1]]) dot(cv, p[0] + d * x, p[1] + y, 0.75, 0.75, '#ff5a66'); }
};
const nightVenom = (g, S) => { const p = S.t; if (S.idle) g.ell(-13, -58 + p * 16, 1.2, 1.6, '#d8a0ff', 0.9 * (1 - p)); if (S.hit > 0.5) for (const [x, y] of [[-30, -52], [-36, -44], [-26, -40]]) g.star(x, y, 2.2, '#e0b0ff'); };

// ───────────── カニ（まえむき） ─────────────
// o: m, m2, half（こうら）, sph, shell(cv, U, S, id), eye:{x, y, r, base:[x, y], iris, lid}, arm:[かた, ひじ, 手くび], armR, claw（pincer の くみ）, rot, legs:[[ねもと, ひざ, さき, 太さ]], face, back, front, hopY
function crab(o) {
  return (cv, S) => {
    const h = -Math.min(...o.half.map((p) => p[1])), U = stand(S, h, { fwd: 5, low: 3.4, sq: 0.2, b: 1.1, ...o.move }), st = S.hit, op = S.wind ? 1 : st > 0.5 ? 0 : (o.open ?? 0.3) + S.sway2 * 0.12;
    o.back?.(cv, S);
    for (const d of [-1, 1]) for (const [i, [a, b, c, r]] of o.legs.entries()) { const q = (i % 2 ? S.sway : S.sway2) * 0.5; bugLeg(cv, U(d * a[0], a[1]), U(d * (b[0] + S.down * 4), b[1] - st * 1.6), [d * (c[0] + q + S.down * 5), Math.min(-0.6, c[1])], r, i < o.legs.length - 1 ? o.m2 : o.m, { bow: d * (o.bow ?? 2), tip: o.legTip ?? 0.42, bias: d > 0 ? -0.05 : 0.03 }); }
    const arm = (d) => { const [s, e, w] = o.arm, k = d < 0 ? 1 : 0.7, A = U(d * s[0], s[1]), E = U(d * (e[0] - st * 1), e[1] - S.wind * 2.6), W = U(d * (w[0] - st * 4 * k + S.wind * 1.4), w[1] - S.wind * 5 + st * 6 * k + S.sway2 * 0.5); cv.part({ ol: 'line' }); cv.stroke([A, E], [o.armR, o.armR * 0.94], o.m2); cv.part({ ol: 'line' }); cv.stroke([E, W], [o.armR * 0.96, o.armR * 0.76], o.m); cv.part({ ol: 'soft', cast: false }); cv.ell(E[0], E[1], o.armR * 0.98, o.armR * 0.96, o.m); pincer(cv, at(W[0], W[1], (o.rot || 0) + st * 0.55 - S.wind * 0.16, 1, -d), { m: o.m, open: op, ...o.claw }); };
    if (!o.armFront) { arm(-1); arm(1); }
    const E = o.eye; if (!E.front) for (const d of [-1, 1]) stalkEye(cv, S, U(d * E.base[0], E.base[1]), U(d * E.x + S.sway * 0.5, E.y + (d < 0 ? S.ear : S.ear2) * -1 + S.down * 5), E.r, d, { m: o.m, ...E });
    const id = cv.part({ ol: 'line' }), c = U(-2, o.cy); cv.poly(shape(mirror(o.half).map((p) => U(...p)), 5), o.m, { n: 'sphere', sph: [c[0], c[1], ...o.sph] });
    o.shell?.(cv, U, S, id);
    if (o.armFront) { arm(-1); arm(1); }
    o.front?.(cv, U, S);
  };
}
const bubbles = (list) => (g, S) => { for (const [x, y, r, p] of list) { const k = (S.t + p) % 1, q = r * (0.6 + k * 0.6); g.ell(x + Math.sin(k * 6) * 1.6, y - k * 9, q, q, '#e8f8ff', 0.42 * (1 - k)); g.ell(x + Math.sin(k * 6) * 1.6 - q * 0.3, y - k * 9 - q * 0.3, q * 0.3, q * 0.3, '#ffffff', 0.9 * (1 - k)); } };
// ───── 砂ガニ: 砂の 色の 平たい こうら。はさみの 内がわは 赤さび色
const SA = M6(['#503216', '#784e22', '#a06a32', '#c48c4a', '#e2b478', '#fae2b4'], '#362210', [-0.42, -0.06, 0.34, 0.7, 0.93]), SA2 = M6(['#382210', '#553616', '#744c22', '#946632', '#ba8c54', '#e4c48e'], '#28180c', [-0.42, -0.06, 0.34, 0.7, 0.93]), RUST = M6(['#6e2a18', '#943c24', '#bc5a3a', '#d87c56', '#f0a884', '#ffe0cc'], '#40160e'), SAND = M6(['#8a6a3c', '#b08c54', '#d8b87c', '#ecd4a0', '#faecc8', '#fffcf0'], '#543c20');
const sandCrab = crab({
  m: SA, m2: SA2, cy: -30, sph: [40, 19], half: [[0, -43.4], [14, -42.6], [27, -37], [36, -29], [33, -22], [20, -14.6], [0, -11.4]], arm: [[25, -31], [33, -40], [37, -49]], armR: 5, rot: -0.06, open: 0.24, bow: 3,
  claw: { w: 8.8, h: 13.6, L: 16, tip: RUST, gap: 0.14 },
  legs: [[[31, -29], [43, -30], [52, -8], 3.8], [[31, -25], [40, -26], [46, -5.4], 4], [[28, -21], [36, -22], [39.6, -3.4], 4.2]],
  eye: { x: 11, y: -53, r: 4.4, base: [8.4, -39], iris: ['#3a2410', '#8a5a24', '#e0a85c'], lid: 0.1 },
  back(cv) { const id = cv.part({ ol: 'line' }); cv.poly(shape([[-54, -3], [-48, -8], [-24, -11.4], [10, -11.8], [40, -9.4], [52, -5], [48, -1], [-46, -0.6]], 4), SAND, { n: 'sphere', cy: 0.7 }); },
  shell(cv, U, S, id) {
    cv.crease(curve([U(-33, -27), U(-18, -19.6), U(0, -17), U(18, -19.6), U(33, -27)], 6), 0.8, -0.34, { parts: [id] }); cv.crease(curve([U(-32, -25.4), U(-18, -18), U(0, -15.4), U(18, -18), U(32, -25.4)], 6), 0.6, 0.22, { parts: [id] });
    for (const [x, y, r] of [[-8, -37, 2], [8.6, -33, 2.2], [-19, -31, 1.8], [20, -35, 1.6], [0, -26, 2], [-14, -24, 1.7], [15, -25.4, 1.9], [27, -29, 1.6], [-27, -29, 1.5], [3, -39.4, 1.4]]) { const p = U(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], r, r * 0.8, SA2, { bulge: -0.6 }); }
    for (const x of [-22, -7.6, 7.6, 22]) cv.crease(curve([U(x * 0.7, -42), U(x, -34), U(x * 1.06, -24)], 5), 0.4, -0.16, { parts: [id] });
    cv.glaze(...U(-13, -37.6), 7, 2, '#fff6dc', 0.65, { rot: -0.2, parts: [id] });
    for (const d of [-1, 1]) for (const [x, y, a] of [[33.6, -33, 0.9], [29, -37.6, 0.6]]) spike(cv, U(d * x, y), -Math.PI / 2 + d * a, 4.6, 1.8, SA);
    mouth(cv, S, U(0, -21.4), 4, { col: '#4a2c14' }); for (const d of [-1, 1]) { const p = U(d * 7.6, -21.8); cv.crease([[p[0], p[1] - 1.6], [p[0] + d * 0.6, p[1] + 1]], 0.4, -0.4, { parts: [id] }); }
  },
  front(cv, U, S) { const y = S.sway * 0.5, id = cv.part({ ol: 'line' }); cv.poly(shape([[-54, -3], [-44, -5.6 - y], [-32, -4], [-20, -6.8 + y], [-6, -4.8], [8, -7 - y], [22, -4.6], [36, -6.4 + y], [46, -4], [54, -2.4], [44, 0], [-44, 0]], 4), SAND, { n: 'sphere', cy: 0.8 }); for (const [a, b, h] of [[-38, -22, -2.4], [-10, 8, -3], [18, 34, -2.6]]) cv.crease(curve([[a, h], [(a + b) / 2, h - 1.1], [b, h]], 5), 0.5, -0.2, { parts: [id] }); for (const [x, h] of [[-28, -3], [2, -2], [28, -3.4], [40, -2]]) dot(cv, x, h, 0.5, 0.4, '#a07c48'); },
});
// ───── よろいガニ: まっかな かたい こうら。くりくりの 目と まるい 大ばさみ
const AR = M6(['#641a16', '#8c281e', '#b83c2a', '#da5840', '#f28c6e', '#ffd8c4'], '#40100e', [-0.42, -0.06, 0.32, 0.68, 0.92]), AR2 = M6(['#521412', '#7a2019', '#a63528', '#c8523c', '#e67e62', '#ffc8b0'], '#300a0a', [-0.42, -0.06, 0.32, 0.68, 0.92]), ARB = M6(['#b0743c', '#d29a5c', '#f0c48c', '#fcdcae', '#fff2d8', '#ffffff'], '#6a3a1c');
const armorCrab = crab({
  m: AR, m2: AR2, cy: -28, sph: [30, 18], half: [[0, -42], [12, -41], [21, -36.6], [26.6, -28], [24.6, -18.6], [15, -12.4], [0, -10.6]], arm: [[21, -30], [27.6, -34], [30.4, -36]], armR: 4.8, rot: -0.24, open: 0.12, bow: 1.4, legTip: 0.5, armFront: false,
  claw: { w: 10.6, h: 11.6, L: 12, gap: 0.1, teeth: true, palm(cv, T, id) { cv.crease(curve(T.all([[-6, -3], [-1, -5], [5, -3.4]]), 5), 0.5, -0.24, { parts: [id] }); cv.glaze(...T([-4, -7]), 2.8, 1.5, '#ffe8dc', 0.7, { rot: -0.5 * T.fx }); } },
  legs: [[[20, -22], [29, -22], [32, -5], 3], [[17, -18], [24, -18], [26, -1.4], 3.3], [[12, -14], [16.6, -13.6], [17, -0.6], 3.5]],
  eye: { x: 9, y: -50.4, r: 6.2, base: [7, -38], iris: ['#2a1016', '#7a2c22', '#f0946a'], lid: 0.02, pr: 0.6, ir: 0.72 },
  shell(cv, U, S, id) {
    // よろいの いた: まんなかの すじ・かさなる ふち・びょう
    for (const [w, y] of [[24, -34], [26, -27.4]]) { cv.crease(curve([U(-w, y + 2), U(-w * 0.5, y - 1), U(0, y - 2), U(w * 0.5, y - 1), U(w, y + 2)], 6), 0.7, -0.34, { parts: [id] }); cv.crease(curve([U(-w, y + 3.2), U(-w * 0.5, y + 0.2), U(0, y - 0.8), U(w * 0.5, y + 0.2), U(w, y + 3.2)], 6), 0.5, 0.24, { parts: [id] }); }
    for (const [x, y] of [[-17, -31.4], [17, -31.4], [-7, -33], [7, -33], [-19, -24], [19, -24]]) { const p = U(x, y); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.5, 1.4, ARB); }
    cv.glaze(...U(-12, -37), 5.4, 1.8, '#fff0e4', 0.7, { rot: -0.3, parts: [id] });
    for (const d of [-1, 1]) for (const [x, y, a] of [[24.6, -31, 1], [21, -36, 0.7]]) spike(cv, U(d * x, y), -Math.PI / 2 + d * a, 4.4, 1.9, AR);
    const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -24.4], [7, -23.8], [11.6, -20], [8, -15.4], [0, -13.8]]).map((p) => U(...p)), 4), ARB, { n: 'sphere' }); 
    mouth(cv, S, U(0, -19.8), 3.4, { col: '#6a2c18' }); for (const d of [-1, 1]) blush(cv, ...U(d * 14.6, -20), 2.6, 1.5, '#ffb08a', 0.5);
    { const p = U(0, -29.6); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 4, 0.5), gold, { n: 'bevel', bw: 1.3 }); }
  },
});
// ───── 星座ガニ: 夜空の 色の こうらに 星座が 光る。はさみの 先は さんご色
const SB = M6(['#12203f', '#1c3060', '#2b4686', '#3e60a8', '#6488cc', '#b0ccf6'], '#0c1630', [-0.42, -0.06, 0.34, 0.7, 0.93]), SB2 = M6(['#101c3c', '#1a2c5a', '#28427c', '#3a5c9c', '#5c82c0', '#a0c0f0'], '#0a1226', [-0.42, -0.06, 0.34, 0.7, 0.93]), CORAL = M6(['#8a3420', '#b44c30', '#dc7250', '#f49878', '#ffc4aa', '#fff0e4'], '#501a10'), SLINE = M6(['#b8d4f8', '#d4e6ff', '#ecf4ff', '#ffffff', '#ffffff', '#ffffff']), SYEL = M6(['#f0c850', '#ffe884', '#fff6b4', '#ffffff', '#ffffff', '#ffffff'], '#6a5a2a');
const starCrab = crab({
  m: SB, m2: SB2, cy: -41, sph: [42, 21], half: [[0, -58.6], [16, -57], [29, -51.4], [37.6, -41], [34, -30], [20, -22], [0, -19.4]], arm: [[31, -44], [40, -48], [45, -48.4]], armR: 4.6, rot: -0.28, open: 0.3, bow: 4, move: { sq: 0.3 },
  claw: { w: 8.8, h: 13.4, L: 10.4, tip: CORAL, gap: 0.16, palm(cv, T, id) { for (const [x, y, r] of [[-3.4, -8, 1.7], [2.4, -5.4, 1.3], [3.4, -9.6, 1]]) starAt(cv, T([x, y]), r, { clip: id, m: SYEL, q: 0.36 }); } },
  legs: [[[33, -37], [48, -38], [62, -5], 3.6], [[32, -32], [45, -33], [55, -2.6], 3.9], [[27, -27], [38, -29], [46, -0.8], 4.2]],
  eye: { x: 10, y: -67, r: 4.7, base: [8, -55], iris: ['#122048', '#3a64b4', '#a4d0ff'], lid: 0.08 },
  shell(cv, U, S, id) {
    for (const [x, y, r] of [[-26, -36, 0.5], [-16, -52, 0.6], [26, -36, 0.6], [30, -46, 0.5], [-6, -30, 0.5], [17, -28, 0.6], [2, -54, 0.5], [-30, -45, 0.6], [-14, -30, 0.5], [22, -52, 0.5]]) dot(cv, ...U(x, y), r, r, '#a8c8ff');
    cv.crease(curve([U(-35, -36), U(-19, -27), U(0, -24.4), U(19, -27), U(35, -36)], 6), 0.7, -0.3, { parts: [id] }); cv.glaze(...U(-15, -51.6), 8, 2.2, '#dcecff', 0.5, { rot: -0.26, parts: [id] });
    for (const d of [-1, 1]) for (const [x, y, a] of [[35.4, -45.6, 0.95], [30.6, -50.4, 0.65]]) spike(cv, U(d * x, y), -Math.PI / 2 + d * a, 5, 1.9, SB);
    stars(cv, [[-21, -39], [-10, -47], [2.4, -43], [13, -48.6], [23, -39.4], [7.6, -31.6]].map((p) => U(...p)), [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], { line: SLINE, m: SYEL, r: [3, 3.6, 4, 3.6, 3, 3.2].map((r, i) => r * (1 + 0.16 * Math.sin((S.t + i * 0.17) * 6.283))), w: 0.6 });
    mouth(cv, S, U(-8, -27), 2.8, { col: '#0c1630' });
  },
});

// ───── 歯車カブト: 鋼の からの カブトムシ。せなかの 歯車が まわり、ツノの 先も 歯車
const GB1 = M6(['#132030', '#1e3044', '#2d485f', '#43637f', '#6a8cab', '#c0dcf4'], '#0e1824', [-0.38, -0.02, 0.34, 0.66, 0.9]), GB2 = M6(['#0c141e', '#14202c', '#1e2e3e', '#2c4256', '#48647e', '#8cacc6'], '#0a1018', [-0.38, -0.02, 0.34, 0.66, 0.9]), GG2 = M6(['#8a6414', '#b88c24', '#e4bc48', '#fadc7c', '#fff2b8', '#ffffff'], '#50380c', [-0.36, -0.02, 0.34, 0.66, 0.9]), GG1 = M6(['#5e4210', '#8a661c', '#b48c34', '#d4b054', '#f0d68c', '#fffbe0'], '#3a280a', [-0.36, -0.02, 0.34, 0.66, 0.9]);
const gearBug = (cv, S) => {
  const U = stand(S, 60, { fwd: 7, low: 3, b: 0.9, sq: 0.18 }), r = S.t * 0.628 + S.hit * 0.9 - S.wind * 0.6;
  for (const [hx, fx, ph] of [[-8, -15, 0.2], [6, 0, 0.6], [22, 18, 0]]) { const q = Math.sin((S.t + ph) * 6.283) * 0.4; bugLeg(cv, U(hx + 6, -25), U(hx + 9 + q, -19), [fx + 14 + q, -1], 3.2, GB2, { bow: -1, tip: 0.36, bias: -0.14 }); }
  // うしろの 羽（うつ 時に ひらく）
  if (S.hit || S.wind) for (const k of [0, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([U(4, -50), U(22, -66 - S.hit * 6 - k * 5), U(46 - k * 6, -66 - S.hit * 8 - k * 3), U(52 - k * 6, -54 - S.hit * 4), U(34, -44)], 4), M6(['#7aa8c0', '#a0cadc', '#c8e6f0', '#e4f6fc', '#ffffff', '#ffffff'], '#3e6478'), { n: [0.1, -0.1] }); }
  // から
  const id = cv.part({ ol: 'line' }), c = U(6, -42); cv.poly(shape([U(-22, -33), U(-20, -44), U(-10, -53), U(4, -57.4), U(20, -56.4), U(33, -49), U(40, -38), U(38, -29), U(26, -23), U(8, -21), U(-10, -23)], 5), GB1, { n: 'sphere', sph: [c[0], c[1], 34, 21] });
  // からの つぎめ・ふち・びょう
  cv.crease(curve([U(6, -57), U(9, -44), U(7, -22)], 6), 0.7, -0.4, { parts: [id] }); cv.crease(curve([U(7.4, -57), U(10.4, -44), U(8.4, -22)], 6), 0.5, 0.26, { parts: [id] });
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([U(-24, -34), U(-8, -29), U(10, -27), U(28, -29), U(42, -37), U(42, -20), U(-20, -18)], 4), GB2, { n: 'sphere', cy: 0.5 }); const rim = cv.cur; for (const [x, y] of [[-14, -27], [-3, -25], [18, -24.8], [28, -27], [35.4, -31]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...U(x, y), 1.5, 1.5, gold); } 
  for (const l of [[[-14, -45], [-4, -50]], [[14, -38], [24, -35]], [[-14, -38], [-4, -36]]]) cv.crease(l.map((p) => U(...p)), 0.4, -0.22, { parts: [id] }); cv.glaze(...U(-7, -49), 8, 2.6, '#e4f4ff', 0.62, { rot: -0.4, parts: [id] });
  gear(cv, U(31, -47.4), 8.6, { n: 9, rot: -r * 1.6 + 0.2, m: GG2 }); gear(cv, U(13, -57), 15, { n: 12, rot: r, m: GG1, hub: GG2 });
  { const p = U(13, -57); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(p[0], p[1], 2.2, 0.5), GG1, { n: [0.1, 0.1] }); }
  // てまえの 足
  for (const [hx, fx, ph] of [[-12, -26, 0], [-1, -11, 0.4], [14, 5, 0.8]]) { const q = Math.sin((S.t + ph) * 6.283) * 0.4 - (hx < -5 ? S.hit * 5 : 0); bugLeg(cv, U(hx, -26), U(hx - 3 + q * 0.6 - S.down * 3, -18), [fx + q - S.down * 5, hx < -5 && S.hit ? -5 * S.hit : 0], 3.6, GB2, { bow: -1.6, tip: 0.4 }); }
  // むね
  const n = cv.part({ ol: 'line' }), nc = U(-17, -42); cv.poly(shape([U(-26, -34), U(-25, -44), U(-18, -50), U(-11, -48), U(-9, -36), U(-12, -26), U(-22, -26)], 4), GB1, { n: 'sphere', sph: [nc[0], nc[1], 11, 14] }); cv.crease(curve([U(-13, -47), U(-11.6, -37), U(-14, -28)], 5), 0.5, -0.3, { parts: [n] }); cv.part({ ol: 'soft', cast: false }); cv.ell(...U(-17, -37), 1.8, 1.8, gold);
  // 頭・ツノ
  const H = at(...U(-29, -37), S.wind * 0.22 - S.hit * -0.22 - S.hurt * 0.1 + S.sway * 0.012, 1);
  const P = curve(H.all([[-1, -5], [-7, -13], [-14, -20], [-19, -25]]), 6), hn = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4.2 - (i / P.length) * 1.6), GB1); for (const i of [4, 8, 12]) cv.crease([[P[i][0] - 2.6, P[i][1] + 1.8], [P[i][0] + 2.4, P[i][1] - 2]], 0.45, -0.34, { parts: [hn] });
  { const g = H([-18.4, -24.6]); gear(cv, g, 6.8, { n: 8, rot: -r * 1.4, m: GG1, hub: GG2 }); }
  for (const [x, y, a, b] of [[-7, 0, -15, -3], [-5, 4, -13, 6]]) { cv.part({ ol: 'line' }); lock(cv, H([x, y]), H([mix(x, a, 0.6), y - 2.4]), H([a - S.sway * 0.5, b - S.ear * 1.2]), 1.1, GG1, { ol: 'line', root: false, tip: 0.5 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all([[-9, -1], [-7, -6.6], [0, -8.8], [7, -6.6], [9.4, 0], [6.4, 6.6], [-1, 8.2], [-7.4, 5]]), 4), GB2, { n: 'sphere', sph: [hc[0], hc[1], 11, 9.6] }); cv.crease(curve(H.all([[-5, 5.6], [0, 5.4], [4, 3.6]]), 4), 0.5, -0.5, { parts: [h] });
  if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.ell(...H([-6, 5]), 2.2, 1.6, M6(['#0a0a10', '#141418', '#241c20', '#3a2c30', '#54444a', '#8a787e'])); }
  { const p = H([-2.8, -1.4]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, 1, '#ff9a5a'); else { if (!S.shut) cv.glaze(p[0], p[1], 6, 5.4, '#ff8a4a', 0.35); eye(cv, p[0], p[1], 6.2, 6.4, { side: 1, iris: ['#c83a14', '#ff7040', '#ffd09a'], white: '#fff2dc', pr: 0.4, lid: 0.16 + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.24 : 0.06, ir: 0.84, shut: S.shut, bold: true, look: [-0.35, 0], rim: S.shut ? '#ff9a5a' : '#0a1018' }); } }
};
const steam = (g, S) => { for (const [x, y, p] of [[36, -58, 0], [40, -52, 0.5]]) { const k = (S.t + p) % 1; g.ell(x + k * 4, y - k * 9, 1.6 + k * 2.4, 1.4 + k * 2, '#ffffff', 0.4 * (1 - k), true); } if (S.hit) for (const [x, y] of [[-58, -62], [-60, -50], [-54, -70]]) g.star(x, y, 2.6, '#ffe28a', S.hit); };

// ───── とけいグモ: 腹が 時計の 文字ばん。赤い 目が 4つ、秒針の 糸で ぶら下がる
const CS = M6(['#1e1610', '#30241a', '#4a3a2c', '#645240', '#8c765e', '#ccb698'], '#140e0a', [-0.42, -0.06, 0.34, 0.72, 0.95]), CSD = M6(['#1a120e', '#2a1f17', '#403226', '#584838', '#7c6a54', '#b4a286'], '#0e0906', [-0.42, -0.06, 0.34, 0.72, 0.95]), THREAD = M6(['#90b4c4', '#b8d6e2', '#dceef4', '#f4fcff', '#ffffff', '#ffffff'], '#4a6a7a'), SEYE = M6(['#7a0c18', '#b81c28', '#f04848', '#ff7c74', '#ffbcb0', '#ffffff'], '#30060c', [-0.4, -0.06, 0.3, 0.6, 0.86]);
const clockSpider = (cv, S) => {
  const U = stand(S, 70, { fwd: 5, b: 1.2, low: 4, sq: 0.26 }), st = S.hit, cx = 14;
  // 糸
  { const a = U(cx - 1, -64); cv.part({ ol: 'line', cast: false }); cv.stroke([a, [12 + S.sway * 0.3, -91]], [1.2, 1], THREAD); }
  // 足: むこう 4本・てまえ 4本（ひざが 高い）
  const leg = (h, k, f, r, m, near) => { const q = (near ? S.sway : S.sway2) * 0.6, K = U(k[0] + q, k[1] + (st ? -2 : 0) - S.wind * 2), a = U(...h); bugLeg(cv, a, [K[0], K[1] + S.down * 4], [f[0] + Math.sign(f[0] - 6) * S.down * 5, f[1]], r, m, { bow: Math.sign(f[0] - k[0]) * 2.4, tip: 0.24 }); const b = [K[0], K[1] + S.down * 4]; for (const t of [0.3, 0.55, 0.8]) { const p = [mix(b[0], f[0], t), mix(b[1], f[1], t)]; for (const d of [-1, 1]) lock(cv, [p[0] + d * r * 0.5, p[1]], [p[0] + d * (r * 0.6 + 1), p[1] + 1], [p[0] + d * (r * 0.6 + 2), p[1] + 2.6], 0.5, m, { ol: 'soft', tip: 0.3, cast: false }); } };
  leg([-6, -46], [-24, -62], [-46, -4], 2.8, CSD); leg([-4, -44], [-14, -58], [-22, -2], 2.8, CSD); leg([24, -52], [44, -66], [48, -4], 2.8, CSD); leg([20, -46], [38, -58], [36, -2], 2.8, CSD);
  // 腹 = 時計
  const c = U(cx, -43), id0 = cv.part({ ol: 'line' }); cv.ell(c[0], c[1], 24.4, 24.4 - S.down * 3, CS); furs(cv, [id0], (p) => p, Array.from({ length: 16 }, (_, i) => { const a = i * 0.393; return [c[0] + Math.cos(a) * 22.6, c[1] + Math.sin(a) * 22.6, a + 0.9]; }), { l: 2.6, d: 0.24 });
  clock(cv, [c[0], c[1]], 21.4, { h: 0.05, m: -1.0, s: S.f * 0.52 + 1.05 + st * 2, rim: M6(['#3a2a1c', '#5a4430', '#7e6246', '#a4845e', '#ceb088', '#fff0d0'], '#20160e', [-0.36, 0, 0.34, 0.66, 0.9]), secCol: '#ff4a4a', cast: false });
  { const p = [c[0], c[1] + 10]; cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(p[0], p[1], 2.6, 0.48), gold, { n: 'bevel', bw: 0.9 }); }
  // てまえの 足
  leg([-12, -40], [-35, -53], [-35, -1], 3.7, CS, true); leg([37, -44], [51, -56], [57, -3], 3.7, CS, true); leg([-10, -36], [-6, -27], [-12, -0.6], 3, CS, true); leg([36, -32], [44, -39], [46, 0], 3.4, CS, true);
  // 頭
  const H = at(...U(-20, -39 + st * 2), S.sway * 0.02 + st * 0.14 - S.wind * 0.1 + S.hurt * -0.1, 1);
  for (const d of [-1, 1]) { const o = S.open * 0.5, T = at(...H([d * 4.4, 8]), -d * o); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -1], [d * 0.6, 4]]), [3.4, 2.8], CS); cv.part({ ol: 'line' }); lock(cv, T([d * 0.6, 5]), T([d * 1.4, 9]), T([-d * 1.6, 13]), 1.8, CLAW2, { ol: 'line', root: false, tip: 0.14 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(tufted(shape(H.all(mirror([[0, -13.4], [7, -12], [12, -5], [12, 3], [7, 9], [0, 10.4]])), 5), 1.3, 3), CS, { n: 'sphere', sph: [hc[0], hc[1], 14, 13] }); furs(cv, [h], H, [[-3, -10], [0, -11], [3, -10], [-9, 0], [9, 0], [-7, 5], [7, 5]], { a: 1.57, l: 2.6, d: -0.24 });
  for (const [x, y, r, d] of [[-4.6, -1.6, 3.4, -1], [4.6, -1.6, 3.4, 1], [-6, 4.4, 1.9, -1], [6, 4.4, 1.9, 1], [-8.4, -5.6, 1.3, -1], [8.4, -5.6, 1.3, 1]]) { const p = H([x, y]); if (S.hurt && !S.shut && r > 3) { ouch(cv, p[0], p[1], 2.4, d, '#ff7a74'); continue; } if (S.shut) { ink(cv, [[p[0] - r * 0.8, p[1]], [p[0] + r * 0.8, p[1]]], '#c83a3a', r > 3 ? 3 : 2); continue; } if (S.hurt) continue; if (r > 3) cv.glaze(p[0], p[1], 5.6, 5.2, '#ff5050', 0.3); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], r, r, SEYE); dot(cv, p[0] - r * 0.3, p[1] - r * 0.36, r * 0.26 + 0.1, r * 0.26 + 0.1, '#ffffff'); }
  if (S.wind || S.hit) for (const d of [-1, 1]) ink(cv, H.all([[d * 1.6, -3.6], [d * 8, -6.4]]), '#140e0a', 4);
};
const CLAW2 = M6(['#7a6a5a', '#a89880', '#dccfb4', '#f6eed8', '#ffffff', '#ffffff'], '#3a2c20');
const tick = (g, S) => { const a = S.f * 0.52; if (S.hit) for (const [x, y] of [[-42, -34], [-46, -24], [-38, -20]]) g.star(x, y, 2.4, '#ffd0c0', S.hit); g.star(14 + Math.sin(a) * 23, -43 - Math.cos(a) * 23, 1.6, '#fff4c0', 0.8); };

// ───── 大地のダンゴムシ: 岩の ような こうらが 重なる。青い つぶらな 目。おこると こわい
const PB = M6(['#232332', '#343446', '#4a4a60', '#64647e', '#8e8eac', '#d4d4ee'], '#181824', [-0.42, -0.06, 0.34, 0.7, 0.93]), PBD = M6(['#1c1c2a', '#2b2b3e', '#3e3e54', '#565670', '#7c7c98', '#b8b8d2'], '#101018'), PLEG = M6(['#1a1210', '#2a1e18', '#40302a', '#5a463c', '#80685a', '#b8a090'], '#0e0a08'), ANTB = M6(['#5a4c34', '#7c6a48', '#a08c62', '#c0ac82', '#e0d0a8', '#fff8e0'], '#322818'), OCHRE = M6(['#8a6a34', '#b08a44', '#d4ae60', '#ecce88', '#fbeabc', '#ffffff'], '#50391a');
const pillbug = (cv, S) => {
  const U = stand(S, 70, { fwd: 6, low: 3, b: 0.8, sq: 0.16 });
  const q0 = (x) => Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs((x - 6) / 54.6)) ** 2.3)), top = (x) => -36 - 33.6 * q0(x), bot = (x) => -34 + 21 * q0(x) ** 0.8;
  // 足
  for (let i = 0; i < 8; i++) { const x = -40 + i * 12, q = Math.sin((S.t + i * 0.27) * 6.283) * 0.7; bugLeg(cv, U(x + 4, -17), U(x + 1 + q * 0.5, -10), [x - 2 + q - S.hit * (i < 2 ? 4 : 0), i < 2 && S.hit ? -3 * S.hit : -0.4], 2.7, PLEG, { bow: -0.8, tip: 0.4 }); }
  // こうら: うしろから 前へ 重なる
  const seg = [[60, 47], [51, 36], [40, 25], [29, 13], [17, 1], [5, -12], [-8, -25], [-20, -38]];
  seg.forEach(([x1, x0], i) => {
    const e = i ? 1 : 0, y1 = top(Math.min(58, x1)) + (i ? 0 : 6), P = [];
    for (let k = 0; k <= 6; k++) { const x = mix(x0, x1, k / 6); P.push(U(x, top(x) - 0.6 * Math.sin(k / 6 * Math.PI))); }
    const b1 = bot(Math.min(56, x1)); 
    if (!i) P.push(U(61.6, -39), U(62, -34), U(60.6, -29)); else P.push(U(x1 + 3.4 * e, mix(top(Math.min(58, x1)), b1, 0.34)), U(x1 + 3.6 * e, mix(top(Math.min(58, x1)), b1, 0.7)), U(x1 + 3 * e, b1 - 1));
    P.push(U(x1 + (i ? 1 : -5), b1 + (i ? 4 : 5)), U(mix(x0, x1, 0.5), bot(mix(x0, x1, 0.5)) + 3), U(x0, bot(x0) + 1));
    const id = cv.part({ ol: 'line', cast: true }), c = U(-2, -46); cv.poly(P, PB, { n: 'sphere', sph: [c[0], c[1], 66, 36], bias: 0.03 * (i % 2) });
    // うしろの ふちの てかり・岩の あな
    const E = (k) => U(x1 + 2 * e - 2.2, mix(top(Math.min(58, x1)) + 3, b1 - 2, k)); cv.crease(curve([E(0), U(x1 + 2.6 * e - 1.6, mix(top(Math.min(58, x1)), b1, 0.4)), E(1)], 6), 0.6, 0.2, { parts: [id] }); cv.crease(curve([U(x0 + 1, bot(x0) - 7.4), U(mix(x0, x1, 0.6), bot(x1) - 8), U(x1 + 2, b1 - 7)], 4), 0.6, -0.32, { parts: [id] });
    const m = mix(x0, x1, 0.5); for (const [u, r] of [[0.2, 0.9], [0.44, 1.2], [0.6, 0.8]]) { const p = U(m + (hash(i * 7 + u * 10) - 0.5) * 6, mix(top(m), bot(m), u + hash(i + u) * 0.06)); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], r, r * 0.8, PBD, { bulge: -0.5 }); }
    if (i === 3 || i === 5) { const p = U(m, mix(top(m), bot(m), 0.26)); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([[p[0] - 3, p[1]], [p[0], p[1] - 4], [p[0] + 3, p[1]], [p[0], p[1] + 4]], OCHRE, { n: 'bevel', bw: 1.2 }); }
  });
  cv.glaze(...U(-14, -61), 11, 3, '#f0f0ff', 0.42, { rot: -0.24 });
  // 頭
  const H = at(...U(-41, -35), S.wind * -0.08 + S.hit * 0.08 + S.hurt * -0.1 + S.sway * 0.014, 1);
  for (const [x, y, a, b, c, d] of [[-6, -10, -12, -18, -20, -26], [3, -11, 1, -20, 0, -31]]) { const P = curve(H.all([[x, y], [a, b], [c - S.sway * 1.2, d - S.ear * 1.4 + S.down * 6]]), 7), id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.9 - (i / P.length) * 0.7), ANTB); for (let i = 3; i < P.length; i += 3) cv.crease([[P[i][0] - 1.6, P[i][1]], [P[i][0] + 1.6, P[i][1] + 0.4]], 0.34, -0.4, { parts: [id] }); }
  const h = cv.part({ ol: 'line' }), hc = H([-2, -2]); cv.poly(shape(H.all([[-14, 0], [-12, -8], [-4, -12.4], [6, -12], [13, -6], [14, 3], [9, 10], [0, 12.4], [-9, 9.4]]), 4), PBD, { n: 'sphere', sph: [hc[0], hc[1], 17, 14.6] }); cv.crease(curve(H.all([[-11, -5], [-2, -8.4], [9, -6]]), 5), 0.6, 0.2, { parts: [h] });
  for (const [x, d] of [[-7, -1], [4.4, 1]]) { const p = H([x, -0.6]), angry = S.wind || S.hit; if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 2.8, d, '#8ad8ff'); continue; } if (!S.shut) cv.glaze(p[0], p[1], 6.4, 6.4, angry ? '#ff4a3a' : '#4ac0ff', 0.32, { parts: [h] }); eye(cv, p[0], p[1], 6.8, 7.4, { side: d, iris: angry ? ['#b01c1c', '#ff5a40', '#ffc0a0'] : ['#1668b0', '#3cb4ff', '#b8f0ff'], pr: 0.44, lid: angry ? 0.26 : 0.06, tilt: angry ? 0.34 : 0.04, ir: 0.9, shut: S.shut, bold: true, look: [-0.24, 0.04], rim: S.shut ? '#6ab8e0' : '#0c0c16' }); }
  { const p = H([-3, 7]); if (S.open > 0.3) mouth(cv, S, p, 3); else ink(cv, curve([[p[0] - 3.6, p[1] - 0.2], [p[0], p[1] + 0.7], [p[0] + 4, p[1] - 0.8]], 5), '#0c0a10', 3); }
};
const dirt = (g, S) => { for (const [x, y, p] of [[-52, -2, 0], [50, -3, 0.5]]) { const k = (S.t + p) % 1; g.ell(x, y - k * 3, 2 + k * 2, 1.2 + k, '#d8c8a8', 0.4 * (1 - k), true); } if (S.hit) for (const [x, y] of [[-62, -30], [-60, -18], [-56, -44]]) g.star(x, y, 2.4, '#ffd8a0', S.hit); };

// ───── 時くいガ: まるい はねの 1まい ずつが 時計。時間を かじる 金の 目
const TM = M6(['#6c5a94', '#9080b8', '#b4a2d8', '#cebdee', '#e8dcfc', '#ffffff'], '#3e305c'), TMH = M6(['#5e4e86', '#8070a8', '#a492ca', '#c0b0e2', '#dccff6', '#ffffff'], '#362850'), TME = M6(['#483a70', '#64548e', '#8472ae', '#a08eca', '#c4b4e6', '#f4ecff'], '#2a1e44'), TMB = M6(['#2a2040', '#40345c', '#5c4e7c', '#7a6a9c', '#a294c4', '#dcd0f4'], '#181028'), TMF = M6(['#5a4c7c', '#7c6ca0', '#a090c2', '#c2b4de', '#e6dcf8', '#ffffff'], '#30244c'), PALE = M6(['#a89cc8', '#ccc0e4', '#e8e0f6', '#ffffff', '#ffffff', '#ffffff'], '#50427a');
const tokiMoth = (cv, S) => {
  const f = 1 - (0.5 + 0.5 * S.flap) * 0.12 - S.wind * 0.18 + S.hit * 0.06 - S.down * 0.2, U0 = [S.hurt * 2.4, -S.breath * 1.3 + S.wind * 2 - S.hit * 2 + S.hurt * 2 + S.down * 11], U = (x, y) => [x + U0[0], y + U0[1]];
  for (const d of [-1, 1]) {
    const W = (x, y) => U(d * x * f, y - (1 - f) * x * 0.4), ell = (cx, cy, rx, ry, k, q = 0) => shape(Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7, r = 1 + q * Math.sin(i * Math.PI); return W(cx + Math.cos(a) * rx * k * r, cy + Math.sin(a) * ry * k * r); }), 3);
    const h = cv.part({ ol: 'line' }); cv.poly(ell(23.4, -28, 14.6, 12.6, 1), TME, { n: 'sphere' }); cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(ell(23, -28.6, 14.6, 12.6, 0.83), TMH, { n: 'sphere' }); const hi = cv.cur; for (const e of [[32, -22], [24, -18], [34, -30]]) cv.crease(curve([W(8, -34), W(mix(8, e[0], 0.5), mix(-34, e[1], 0.5) - 1), W(...e)], 5), 0.4, -0.2, { parts: [hi] });
    { const p = W(24, -27.4), T = at(p[0], p[1]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; cv.part({ ol: 'none', clip: h, cast: false }); cv.ell(p[0] + Math.cos(a) * 4.4 * f, p[1] + Math.sin(a) * 4.2, 1.1, 1.1, PALE, { n: [-0.2, -0.3] }); } cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all([[-2.2 * f, 0], [0, -2.8], [2.2 * f, 0], [0, 2.8]]), gold, { n: 'bevel', bw: 0.8 }); }
    const g = cv.part({ ol: 'line', cast: true }); cv.poly(ell(27, -57, 23, 22.6, 1), TME, { n: 'sphere' }); cv.part({ ol: 'soft', clip: g, cast: false }); cv.poly(ell(26.6, -57, 23, 22.6, 0.87), TM, { n: 'sphere' }); const gi = cv.cur;
    for (let i = 0; i < 9; i++) { const a = -2.2 + i * 0.52, p = W(27 + Math.cos(a) * 21.4, -57 + Math.sin(a) * 21); cv.part({ ol: 'none', clip: g, cast: false }); cv.ell(p[0], p[1], 1, 1, TM, { n: [-0.3, -0.5] }); }
    for (const e of [[14, -76], [44, -70], [44, -42], [20, -38]]) cv.crease([W(mix(27, e[0], 0.72), mix(-57, e[1], 0.72)), W(e[0], e[1])], 0.4, -0.22, { parts: [gi] });
    { const p = W(26.6, -57), r = 14 * (0.5 + f * 0.5); clock(cv, p, r, { h: d < 0 ? -0.9 : 0.75, m: (d < 0 ? 4.2 : 4.5) + S.t * 0.6, s: S.f * 0.52 * d, rim: gold, face: M6(['#c0a874', '#e0cc9c', '#fcecc8', '#fff8e4', '#ffffff', '#ffffff'], '#6a5230'), ink: '#3e3458', secCol: '#a04ad0', cast: false }); }
  }
  // しょっかく
  for (const d of [-1, 1]) { const P = curve([U(d * 3.6, -71), U(d * 8, -78), U(d * 18 + S.sway * 0.8, -81.6 - S.ear * 1.2)], 7), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.7 - (i / n) * 0.6), TMB); for (let i = 3; i < n; i += 2) lock(cv, P[i], [P[i][0] + d * 0.6, P[i][1] + 1.6], [P[i][0] + d * 1.6, P[i][1] + 3.2], 0.6, TMB, { ol: 'soft', tip: 0.3, cast: false }); cv.part({ ol: 'line' }); cv.ell(...P[n], 2.4, 2.4, PALE); }
  // どう（ふし）
  for (let i = 5; i >= 0; i--) { const r = [6.4, 6.8, 6.6, 6, 5, 3.4][i], p = U(S.sway * 0.12 * i, -42 + i * 5); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, 4.2, i % 2 ? TMB : TMF); cv.crease(curve([[p[0] - r * 0.7, p[1] + 1], [p[0], p[1] + 2.2], [p[0] + r * 0.7, p[1] + 1]], 4), 0.4, -0.24, { parts: [cv.cur] }); }
  const b = cv.part({ ol: 'line' }); cv.poly(tufted(shape(mirror([[0, -61], [6, -60], [8.8, -53], [7.4, -44], [0, -40.4]]).map((p) => U(...p)), 5), 1.3, 2.8), TMF, { n: 'sphere' }); furs(cv, [b], (p) => U(...p), [[-4, -55], [0, -54], [4, -55], [-2, -49], [2, -49], [0, -45], [-5, -50], [5, -50]], { a: 1.57, l: 2.6, d: -0.26 });
  // 頭
  const H = at(...U(0, -65.4), S.sway * 0.03 + S.hurt * 0.1, 1); cv.part({ ol: 'line' }); cv.ell(...H([0, 0]), 9.2, 8.2, TMB);
  for (const d of [-1, 1]) { const p = H([d * 4.6, -0.2]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.4, d, '#ffe070'); else eye(cv, p[0], p[1], 6.2, 7, { side: d, iris: ['#b87a1c', '#ffd040', '#fff2a8'], pupil: 'slit', pr: 0.5, lid: 0.14 + (S.wind || S.hit ? 0.16 : 0), tilt: S.wind || S.hit ? 0.26 : 0.1, ir: 0.92, shut: S.shut, bold: true, rim: S.shut ? '#ffe070' : '#181028', white: '#fff8dc' }); blush(cv, ...H([d * 6.4, 4.6]), 1.8, 1, '#e08af0', 0.5); }
  mouth(cv, S, H([0, 4.4]), 2, { col: '#e8dcfc', fang: S.open > 0.25 });
};
const timeFx = (g, S) => { twinkle([[-46, -30, 1.8, 0], [44, -26, 2, 0.5], [0, -88, 1.6, 0.3]], '#ffe8a0')(g, S); if (S.hit) for (let i = 0; i < 8; i++) { const a = i * 0.785; g.ell(Math.cos(a) * 20, -34 + Math.sin(a) * 14 + 16, 1.5, 1.3, '#e8d0ff', 0.8 * S.hit); g.star(Math.cos(a + 0.4) * 26, -20 + Math.sin(a + 0.4) * 14, 1.7, '#fff0b0', S.hit); } };

export const D1_SHELL = {
  scorpion_soldier: { size: [48, 50], u: 2, pad: [5, 3], kind: 'swing', paint: soldier, over: venomFx },
  dark_scorpion: { size: [60, 46], u: 2, pad: [2, 3], kind: 'swing', paint: darkScorp, over: nightVenom },
  sand_crab: { size: [54, 40], u: 2, pad: [4, 4], kind: 'swing', paint: sandCrab, over: bubbles([[-7, -18, 1.6, 0], [6, -17, 1.2, 0.5]]) },
  armor_crab: { size: [44, 32], u: 2, pad: [4, 4], kind: 'swing', paint: armorCrab, over: bubbles([[-5, -16, 1.7, 0], [5, -15, 1.3, 0.45], [1, -17, 1, 0.75]]) },
  crab_star: { size: [64, 48], u: 2, pad: [4, 2], kind: 'swing', paint: starCrab, over: twinkle([[-42, -84, 2, 0], [44, -80, 2.2, 0.5], [2, -84, 1.7, 0.3], [-60, -30, 1.6, 0.7]], '#cfe4ff') },
  gear_beetle: { size: [56, 44], u: 2, pad: [4, 3], kind: 'dash', paint: gearBug, over: steam },
  clock_spider: { size: [60, 46], u: 2, pad: [3, 2], kind: 'bite', paint: clockSpider, over: tick },
  earth_pillbug: { size: [66, 44], u: 2, pad: [3, 2], kind: 'dash', paint: pillbug, over: dirt },
  toki_moth: { size: [48, 44], u: 2, pad: [5, 2], kind: 'cast', paint: tokiMoth, over: timeFx },
};
