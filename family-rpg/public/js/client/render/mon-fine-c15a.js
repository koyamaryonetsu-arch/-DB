// 第5部 第1章 第1幕「大きな足あと」の 魔物 8ぴき（第150回。はじめから こまかい 絵 res 8）。中ボス・ボスは mon-fine-c15a-boss.js
//   海岸: タタタリュウ（走り竜）・カイガメリュウ（貝を せおう カメ竜）・ヨコドリュウ（魚を 横取りする 飛ぶ竜）
//   草原: ゴッツンリュウ（石頭）・コブンブン（こぶの しっぽの よろい竜）・ウマバッタ（馬ほどの バッタ） / 貝: マキマイマイ・フワランプ
//   恐竜は 化石で 知られる 形を もとに、このゲームだけの 色・表情・かざり（葉・貝・花）に。ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { M6, at, ouch, mix, starPts } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';

const TH = [-0.46, -0.14, 0.2, 0.56, 0.9], so = (r, ln) => M6(r, ln, TH), LINE = '#2a1a30';
const IV = so(['#8a6a5a', '#b8947a', '#e4c8a0', '#f8e8c8', '#fffaec', '#ffffff'], '#4a3234'), MAW = M6(['#4a1228', '#6e1e38', '#96344c', '#c05066', '#e48894', '#ffc4c4'], '#300a1c'), TON = so(['#b03e58', '#d05a70', '#f07e8c', '#ffa8ac', '#ffd0cc', '#ffffff'], '#6a2038');
const DARK = so(['#1c1626', '#2a2236', '#3c3048', '#54465f', '#7a6a84', '#b0a4b8'], '#120c1a');
export const C15M = { IV, MAW, TON, DARK, so };
// ───── うごきの もと: 前へ（hit）・うしろへ（hurt）・ためる（wind）・たおれる（down）─────
export function stand(cv, S, o = {}) { const go = o.go ?? 7; return kit(cv, at(S.wind * 4 - S.hit * go + S.hurt * 5, 0, (o.rot ?? 1) * (S.hurt * 0.05 - S.hit * 0.04) + S.down * (o.fall ?? 0.05), o.k || 1)); }
export function E(K, S, x, y, w, h, side, o = {}) {
  if (S.hurt && !S.shut) { cvOuch(K, x, y, w * 0.42, side); return; }
  if (S.shut) { K.ink([[x - w * 0.5, y], [x, y + h * 0.22], [x + w * 0.5, y]], 4, LINE); return; }
  K.eye(x, y, w, h, { side, iris: o.iris || ['#1a3a2a', '#3a9a5a', '#c0f4a8'], lid: (o.lid ?? 0.1) + (S.wind || S.hit ? 0.12 : 0), tilt: (o.tilt ?? 0) + (S.wind || S.hit ? 0.16 : 0), pr: o.pr ?? 0.56, ir: o.ir ?? 0.88, look: o.look || [-0.16, 0.04], bold: true, rim: LINE, pupil: o.pupil, white: o.white });
}
const cvOuch = (K, x, y, r, d) => { K.cv.part({ ol: 'none', cast: false }); ouch(K.cv, ...K.F([x, y]), r * K.s, d, LINE, 4); };
export const spots = (K, id, l, m) => { for (const [x, y, r, q = 0.8] of l) K.ball(x, y, r, r * q, m, { ol: 'none', clip: id, cast: false, bulge: 0.35 }); };
// 2本の 骨の 足（もも・すね・足）
export function legOf(K, hip, foot, l, r, bend, m, o = {}) {
  let dx = foot[0] - hip[0], dy = foot[1] - hip[1]; const d = Math.hypot(dx, dy) || 1, D = Math.min(d, (l[0] + l[1]) * 0.99), q = (l[0] * l[0] - l[1] * l[1] + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l[0] * l[0] - q * q)); dx /= d; dy /= d;
  const kn = [hip[0] + dx * q + dy * h * bend, hip[1] + dy * q - dx * h * bend]; K.tube([hip, kn], [r[0], r[1]], m, { root: true, bias: o.bias || 0 }); K.tube([kn, foot], [r[1], r[2]], m, { root: true, ol: 'soft', bias: o.bias || 0 }); return kn;
}
export const toes = (K, x, y, w, m, claw = IV, b = 0) => { K.poly([[x - w * 1.25, y], [x - w * 1.1, y - w * 0.62], [x - w * 0.1, y - w * 0.95], [x + w * 0.8, y - w * 0.6], [x + w * 0.8, y]], m, { ol: 'soft', cast: false, bias: b }); for (const k of [-1.1, -0.5, 0.1]) K.poly([[x + w * (k - 0.2), y - w * 0.36], [x + w * (k + 0.2), y - w * 0.36], [x + w * (k - 0.16), y + 0.2]], claw, { cast: false }, 0); };

// ═════ タタタリュウ ═════
const RUN = so(['#1e6a5e', '#2c8c74', '#48b48a', '#7cd6a0', '#b8f0c0', '#f0ffe6'], '#143e3c'), RUND = so(['#17504c', '#226c5e', '#368e70', '#5cb286', '#92d4a4', '#d8f6d4'], '#102e30'), TUFT = so(['#a83e2c', '#d45c34', '#f88a44', '#ffb668', '#ffdca0', '#fff6e0'], '#5c2018');
function runner(cv, S) {
  const K = stand(cv, S, { go: 9, fall: 0.1 }), dn = S.down, t = S.t, st = S.idle ? Math.sin(t * 6.283) : 0, by = -S.breath * 0.8 + S.wind * 3 + dn * 11, B = K.sub(0, by, S.wind * 0.1 - S.hit * 0.14 + dn * 0.12);
  // しっぽ（まっすぐ のばして つりあう）
  B.tube([[8, -23], [20, -26], [32, -27 + S.sway * 1.6], [42, -30 + S.sway * 2.4]], [6.4, 4.4, 2.8, 1.4], RUN, { root: true }); for (const [x, y, a] of [[40, -30, -0.5], [41, -29.4, 0.1], [40, -28.6, 0.7]]) { const T = B.sub(x, y + S.sway * 2.2, a); T.lock([0, 0], [4.6, -0.8], [9, -0.4], 1.8, TUFT); }
  const f1 = [-6 - S.hit * 6 + st * 2 - dn * 6, -Math.max(0, st) * 2 - S.hit * 5], f2 = [10 + S.hit * 6 - st * 2 + dn * 5, -Math.max(0, -st) * 2];
  { const h = B.F([8, -21]), hp = [(h[0] - K.F([0, 0])[0]), h[1]]; legOf(K, hp, [f2[0], f2[1] - 2], [12, 12], [5.4, 3.2, 2.3], 1, RUND, { bias: -0.1 }); toes(K, f2[0], f2[1], 4, RUND, IV, -0.1); }
  const id = B.poly([[-10, -30], [-4, -34], [5, -33], [13, -28], [14, -21], [8, -15], [-2, -14.6], [-9, -19]], RUN, { sph: [1, -25, 14, 10] }); B.poly([[-14, -24], [-5, -20], [4, -18], [12, -19], [10, -10], [-10, -10]], IV, { ol: 'none', clip: id, cast: false });
  spots(B, id, [[-2, -31, 2.4], [4, -30.4, 2.6], [10, -26, 2.2], [3, -25, 1.5]], RUND);
  { const h = B.F([2, -20]), hp = [(h[0] - K.F([0, 0])[0]), h[1]]; legOf(K, hp, [f1[0], f1[1] - 2], [12.4, 12.4], [6.4, 3.6, 2.5], 1, RUN); toes(K, f1[0], f1[1], 4.4, RUN); }
  // くび・頭
  const H = B.sub(-16 - S.hit * 2, -43 - S.breath * 0.6 + S.wind * 3 + dn * 6, S.hit * 0.1 + dn * -0.2);
  B.tube([[-5, -27], [-11, -33], [-14, -40]], [6.4, 5, 4.6], RUN, { ol: 'soft', root: true }); B.tube([[-9.6, -24], [-14.4, -31]], [2.6, 2.2], IV, { ol: 'none', cast: false });
  for (const [x, y, a, L] of [[5, -5, 0.9, 11], [3.4, -7.6, 0.45, 13], [0.6, -9, 0.05, 12]]) { const T = H.sub(x, y, a + S.ear * 0.1 - S.hit * -0.3); T.lock([0, 1], [0.6, -L * 0.6], [1.6, -L], 2.2, TUFT); }
  const op = Math.max(S.open, 0.05) * 5; H.poly([[-14, 3.4], [-6, 4], [2, 4], [0, 7 + op * 0.7], [-7, 6.6 + op], [-13, 5 + op]], MAW); H.ball(-6, 6 + op * 0.7, 3, 1.4, TON, { ol: 'none', cast: false }); H.poly([[-13.4, 4.6 + op], [-7, 7.6 + op], [1, 7.6 + op * 0.6], [4, 3.4], [0, 5.6 + op * 0.5], [-7, 5.4 + op]], IV);
  const hd = H.poly([[-15.6, 2.6], [-15, -1], [-10, -3.4], [-6, -7.6], [0, -9.8], [6, -7.6], [8, -1.6], [5.6, 4], [0, 5.6], [-8, 4.6]], RUN, { sph: [-2, -2, 12, 9] }); H.poly([[-18, 2], [-9, 1.6], [-2, 3.4], [6, 4.4], [2, 9], [-16, 8]], IV, { ol: 'none', clip: hd, cast: false }); spots(H, hd, [[3, -5, 1.6], [5.4, -1.8, 1.2]], RUND);
  H.dot(-13.4, -0.4, 0.7, 0.6, LINE); H.glow(-0.6, 2.4, 2.6, 1.5, '#ff8a7a', 0.5); E(H, S, -3, -2.6, 7.4, 8.4, 1, { iris: ['#6a2a10', '#e8802a', '#ffe08a'] });
  // 小さな うで
  const a = S.hit * 3 - S.wind * 2; B.tube([[-7, -22], [-11.4 - a, -19 + S.flap * 0.8], [-14 - a, -20.6 + S.flap]], [2.3, 1.7, 1.3], RUN); for (const k of [-0.9, 0.7]) B.lock([-14 - a, -20.6 + S.flap + k], [-15.4 - a, -20.4 + S.flap + k], [-16.8 - a, -19.6 + S.flap + k * 1.4], 0.7, IV);
}
const dust = (g, S) => { if (S.idle) for (const [x, p] of [[22, 0], [28, 0.4], [18, 0.75]]) { const q = (S.t + p) % 1; g.ell(x + q * 8, -2 - q * 3, 2 + q * 2.4, 1.4 + q * 1.6, '#f4e8c8', 0.6 * (1 - q)); } };

// ═════ カイガメリュウ ═════
const TUR = so(['#33584e', '#48796a', '#699e86', '#96c2a2', '#c8e4c0', '#f4fce8'], '#203836'), TURD = so(['#294842', '#3a6256', '#55826e', '#7ca68a', '#aeccac', '#e0f0d8'], '#1a2c2c'), CAR = so(['#5a3a4c', '#7c5262', '#a4727c', '#c8989a', '#e8c4bc', '#fff0e8'], '#38222e'), CO = so(['#a84848', '#d46a5c', '#f49680', '#ffc0a4', '#ffe0cc', '#ffffff'], '#5e2430'), PU = so(['#6a4c94', '#8c6cb8', '#b090d8', '#d4bcf0', '#eee0fc', '#ffffff'], '#40305c'), YE = so(['#a87420', '#d49c30', '#f8c850', '#ffe28a', '#fff4c4', '#ffffff'], '#5c3c10');
const spiral = (K, x, y, r, m, fl = 1) => { const id = K.ball(x, y, r, r * 0.9, m); K.ink(Array.from({ length: 13 }, (_, i) => { const a = i * 0.72 * fl, q = r * (0.86 - i * 0.066); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]; }), 2.4, '#7a3a48'); void id; };
const scallop = (K, x, y, r, a, m) => { const T = K.sub(x, y, a), l = []; for (let i = 0; i <= 8; i++) { const q = Math.PI * (1 + i / 8), k = i % 2 ? r * 1.04 : r * 0.92; l.push([Math.cos(q) * k, Math.sin(q) * k * 0.95]); } const id = T.poly([...l, [r * 0.3, r * 0.42], [-r * 0.3, r * 0.42]], m, {}, 2); for (let i = 1; i < 6; i++) { const q = Math.PI * (1 + i / 6); T.crease([[0, r * 0.3], [Math.cos(q) * r * 0.86, Math.sin(q) * r * 0.82]], 0.5, -0.24, [id]); } };
function shellback(cv, S) {
  const K = stand(cv, S, { go: 5 }), dn = S.down, by = -S.breath * 0.7 + S.wind * 4 + S.hurt * 1.4 + dn * 8, B = K.sub(0, by, 0), in1 = S.wind * 6;
  B.tube([[30, -10], [38, -9], [43, -6 + S.sway]], [4.4, 2.8, 1.2], TUR, { root: true });
  const legs = (m, b, l) => l.forEach(([x, f]) => { const y = f * -S.hit * 3; K.tube([[x, -13 + by], [x - 1 - dn * 3 * Math.sign(-x || 1), -7 + by * 0.4], [x - 1.4, -2.6 + y]], [6.4, 5.6, 5], m, { root: true, bias: b }); toes(K, x - 1, y, 5, m, IV, b); }); legs(TURD, -0.1, [[-10, 0], [26, 0]]);
  // 頭
  const H = B.sub(-34 + in1 - S.hit * 4 + dn * 2, -21 + S.breath * 0.4 - S.hit * 3 + dn * 7, S.hit * 0.1 - S.wind * 0.1); B.tube([[-14, -14], [-22, -17], [-31 + in1 - S.hit * 4, -19 - S.hit * 3 + dn * 7]], [8.4, 7.4, 6.8], TUR, { root: true });  const hd = H.ball(0, 0, 11, 9.6, TUR, { sph: [-3, -3, 12, 11] }); spots(H, hd, [[2, -6, 2.4], [6, -3, 1.8], [-2, -8, 1.6]], TURD); H.poly([[-14, 1], [-6, 1.4], [2, 4], [9, 5], [2, 13], [-12, 11]], IV, { ol: 'none', clip: hd, cast: false, bias: -0.06 });
  H.poly([[-10, -4], [-13, 0], [-12.6, 4.6], [-9.6, 6], [-7.6, 2], [-7.4, -2.6]], IV, { cast: false }, 4); H.dot(-11, -0.6, 0.7, 0.6, LINE); if (S.open > 0.5) H.poly([[-9.6, 5], [-3, 5.6], [1, 5], [-1, 9.6], [-7, 10]], MAW, { cast: false }); else H.ink([[-8, 5.4], [-4, 6.8], [0.4, 6], [2.4, 3.6]], 4, LINE); H.glow(3, 3, 3, 1.8, '#ff9a8a', 0.55);
  if (S.idle && !S.shut && S.f !== 2 && S.f !== 3) { H.ink([[-5, -1], [-1.6, 1.2], [2, -1]], 5, LINE); H.ink([[-6.4, -6], [-3, -7.6], [0.6, -6.8]], 4, '#5a4a4a'); } else E(H, S, -1.6, -1, 7, 7, 1, { iris: ['#4a3424', '#a8743c', '#f0d088'], lid: 0.3 });
  // こうら: 貝が いっぱい
  const c = B.poly([[-22, -11], [-23, -22], [-16, -36], [-2, -44], [13, -44], [26, -36], [34, -22], [35, -11], [20, -7], [-8, -7]], CAR, { sph: [0, -28, 34, 26] }, 5); for (const l of [[[-14, -36], [-9, -24], [-12, -10]], [[4, -44], [6, -26], [5, -9]], [[22, -38], [21, -24], [24, -10]], [[-21, -23], [6, -26], [33, -22]]]) B.crease(l, 1, -0.24, [c]);
  B.tube([[-25, -11], [-8, -8], [8, -7.4], [22, -8.4], [37, -11]], 3.2, IV);
  scallop(B, -10, -26, 8, -0.2, PU); spiral(B, 11, -30, 9, CO); scallop(B, 25, -20, 7, 0.4, YE); { const T = B.sub(2, -17, 0.3); T.poly(starPts(0, 0, 6, 0.5), CO, { cast: false }, 2); T.dot(-1, -1, 0.6, 0.6, '#ffffff'); } for (const [x, y, r, m] of [[-17, -15, 3, YE], [-8, -12.6, 2.2, CO], [13, -14, 2.4, IV]]) B.ball(x, y, r, r, m, { cast: false });
  B.ball(-3, -45, 4.6, 4.6, IV); B.dot(-4.4, -46.6, 1.2, 1, '#ffffff'); for (const [a, L] of [[-0.3, 10], [0.2, 14], [0.7, 11]]) { const T = B.sub(22, -37, a + S.sway * 0.1); T.lock([0, 2], [2 + S.sway, -L * 0.5], [-1, -L], 1.8, TUR); }
  legs(TUR, 0, [[-19, 1], [16, 0]]);
}
const bubbles = (g, S) => { for (const [x, y, p, r] of [[-40, -34, 0, 1.6], [-44, -30, 0.5, 1.1]]) { const q = (S.t + p) % 1; if (!S.idle) return; g.ell(x - q * 3, y - q * 16, r + q, r + q, '#c8f4ff', 0.7 * (1 - q)); g.ell(x - q * 3 - 0.5, y - q * 16 - 0.6, 0.6, 0.6, '#ffffff', 0.9 * (1 - q)); } };

// ═════ ヨコドリュウ ═════
const PK = so(['#a84c64', '#cc6c80', '#ec949c', '#ffbcb8', '#ffdcd4', '#fff6f0'], '#5e2438'), PKD = so(['#8c3e58', '#ac5870', '#cc7c88', '#e4a0a4', '#f4c4c0', '#ffe8e0'], '#4c1c30'), WEB = so(['#c07040', '#dc9050', '#f8b868', '#ffd48c', '#ffe8b4', '#fffae0'], '#6e3420'), FISH = so(['#24508a', '#3474b8', '#549cdc', '#8ac8f4', '#c8ecff', '#ffffff'], '#18305c');
function gullsaur(cv, S) {
  const K = stand(cv, S, { go: 7, fall: 0 }), dn = S.down, fl = S.idle ? S.flap : S.flap * 0.8, up = -15 - S.breath * 2.6 + S.hit * 6 - S.wind * 5 + dn * 13, B = K.sub(0, up, S.hit * -0.22 + S.wind * 0.14 + dn * 0.1);
  const wing = (d, x, y, bias) => { // ほねの うで → うす膜
    const U = (a, b) => [x + d * a * (1 - dn * 0.2), y + b], w = fl * 7 - S.wind * 8 + S.hit * 6 + dn * 24, e = U(13, -10 - w * 0.4), t = U(30, -20 - w), q = U(40, 2 - w * 0.5);
    B.poly([[x, y - 2], e, t, [t[0] + d * 5, t[1] + 12], q, U(29, 5 - w * 0.2), U(24, 13), U(14, 8), U(6, 14), [x, y + 9]], WEB, { bias }, 3); const id = B.cv.cur; for (const [a, b] of [[t, U(28, 6)], [e, U(14, 8)]]) B.crease([a, [(a[0] + b[0]) / 2 + d, (a[1] + b[1]) / 2], b], 0.6, -0.2, [id]);
    B.tube([[x, y], e, t], [4.4, 3.2, 2.2], PK, { bias }); B.tube([t, [t[0] + d * 5, t[1] + 11], q], [1.9, 1.5, 0.8], PK, { cast: false, bias }); for (const k of [-0.6, 0, 0.6]) B.lock([t[0], t[1]], [t[0] + k * 3, t[1] - 2.4], [t[0] + k * 5 - d, t[1] - 5], 1, IV);
  };
  wing(1, 7, -30, -0.06);
  // しっぽ・足
  B.tube([[9, -19], [17, -13], [25, -11 + S.sway], [32, -12 + S.sway * 1.6]], [4, 2.6, 1.7, 1.4], PK, { root: true }); B.ball(35, -12.4 + S.sway * 1.8, 5, 4.4, PK); for (const [x, b] of [[1, -0.1], [8, 0]]) { const y0 = -13, f = [x - 1 + S.sway * 0.6, 0 + dn * -2]; B.tube([[x, y0], [x + 1.4, y0 + 5], [f[0], y0 + 10]], [3, 2, 1.5], PK, { root: true, bias: b }); for (const k of [-2.6, 0, 2.6]) B.lock([f[0], y0 + 10], [f[0] + k * 0.7, y0 + 13], [f[0] + k - 1, y0 + 15.4], 1.1, IV); }
  const id = B.poly([[-11, -34], [-3, -37], [7, -33], [13, -24], [12, -15], [5, -11], [-4, -14], [-10, -23]], PK, { sph: [0, -26, 14, 14] }); B.poly([[-15, -28], [-7, -24], [-1, -15], [6, -11], [-8, -6], [-18, -18]], IV, { ol: 'none', clip: id, cast: false }); spots(B, id, [[4, -31, 2.4], [9, -25, 2], [3, -23, 1.5]], PKD);
  wing(-1, -7, -31, 0.02);
  // 頭: 長い くちばしに さかな
  const H = B.sub(-16 - S.hit * 3, -43 + S.breath * 0.7, S.hit * 0.12 - S.wind * 0.1), op = 2 + S.open * 4; B.tube([[-6, -32], [-12, -36], [-15, -40]], [7, 6, 5.6], PK, { ol: 'soft', root: true });
  H.poly([[3, -5], [12, -13], [21, -16], [25, -13], [20, -8], [10, -1]], PK, { cast: false }, 5);
  H.poly([[-24, 3 + op], [-12, 4 + op], [-3, 4], [0, 1], [-20, 1]], MAW, { cast: false }); H.poly([[-24, 3.4 + op], [-12, 4 + op], [-2, 3.6], [1, 6.4], [-10, 8 + op], [-21, 6 + op]], YE, {}, 4);
  { const F = H.sub(-17, 5 + op * 0.6, 0.12 + S.sway * 0.05), f = F.poly([[-3.6, -7], [0, -9.6], [3.6, -6], [3.6, 2], [1.4, 7], [-1.4, 7], [-3.4, 2]], FISH, { cast: false }, 4); F.poly([[-0.6, 6], [-5, 12.4], [0, 10.6], [5, 12.4], [0.8, 6]], FISH, { cast: false }, 2); F.poly([[-6, -8], [-1.4, -8], [-1.6, 8], [-6, 8]], IV, { ol: 'none', clip: f, cast: false }); F.dot(1, -5.6, 1, 1, '#ffffff'); F.dot(1, -5.4, 0.6, 0.6, LINE); }
  const hd = H.poly([[-5, -6], [0, -9.6], [7, -9], [11, -2], [8, 5], [1, 7], [-5, 3]], PK, { sph: [0, -3, 11, 9] }, 5); H.poly([[-27, 1.4], [-18, -1.6], [-7, -5.6], [-2, -5], [-1, 2], [-8, 2.6], [-20, 3.4]], YE, {}, 4); void hd; H.dot(-9, -2.4, 0.8, 0.6, LINE); H.glow(5, 3, 2.6, 1.6, '#ff6a7a', 0.5); E(H, S, 1.4, -2.6, 7.6, 8.4, 1, { iris: ['#1c2c6a', '#3c6cc8', '#b8dcff'] });
}
const splash = (g, S) => { if (S.idle) for (const [x, p] of [[-34, 0], [-30, 0.45]]) { const q = (S.t + p) % 1; g.ell(x, -34 + q * 26, 0.9, 1.4, '#8ad8ff', 0.9 * (1 - q * 0.6)); } };

// ═════ ゴッツンリュウ ═════
const SY = so(['#a86a2c', '#cc8a3c', '#eeb058', '#ffcf80', '#ffe6b4', '#fffaec'], '#5c3414'), SYD = so(['#8c5626', '#ac7234', '#cc924c', '#e4b070', '#f4cfa0', '#ffeed8'], '#4c2a12'), DOME = so(['#8c8ca4', '#acacc0', '#cfd0de', '#eaebf2', '#ffffff', '#ffffff'], '#48485e');
function dome(cv, S) {
  const K = stand(cv, S, { go: 5, fall: 0.08 }), dn = S.down, by = -S.breath * 0.9 + S.wind * 4 + dn * 9, lean = S.hit * -0.42 + S.wind * 0.22 + dn * 0.12, B = K.sub(0, by, lean);
  B.tube([[10, -20], [21, -13], [31, -14 + S.sway], [38, -20 + S.sway * 1.8]], [9, 5.6, 3.6, 1.4], SY, { root: true });
  const f1 = [-5 - S.hit * 4 - dn * 4, 0], f2 = [11 + S.hit * 6 + dn * 5, 0]; { const h = B.F([9, -20]); legOf(K, [h[0] - K.F([0, 0])[0], h[1]], [f2[0], -3], [10, 9.6], [7.4, 5.6, 4.6], 1, SYD, { bias: -0.04 }); toes(K, f2[0], 0, 5.4, SYD, IV, -0.04); }
  const id = B.poly([[-9, -36], [0, -41], [10, -38], [17, -28], [17, -17], [9, -10], [-3, -9], [-10, -17], [-11, -28]], SY, { sph: [2, -26, 17, 18] }); B.poly([[-18, -40], [-8, -34], [-5, -22], [-1, -10], [-6, -2], [-20, -12]], IV, { ol: 'none', clip: id, cast: false }); spots(B, id, [[8, -33, 2.4], [13, -26, 2.2], [6, -26, 1.6], [12, -19, 1.8]], SYD);
  { const h = B.F([0, -19]); legOf(K, [h[0] - K.F([0, 0])[0], h[1]], [f1[0], -3], [10, 9.6], [8, 6, 4.8], 1, SY); toes(K, f1[0], 0, 5.8, SY); }
  const a = S.hit * 4 - S.wind * 3; B.tube([[-7, -28], [-12 - a, -25 + S.flap * 0.8], [-15 - a, -28 + S.flap]], [3.2, 2.4, 1.9], SY); for (const k of [-1.4, 0, 1.4]) B.lock([-15 - a, -28 + S.flap + k], [-16.8 - a, -28.6 + S.flap + k], [-18.4 - a, -28 + S.flap + k * 1.5], 0.8, IV);
  // 頭: まん丸の 石あたま
  const H = B.sub(-10 - S.hit * 6, -51 - S.breath * 0.4 + S.hit * 4 + dn * 3, S.hit * -0.4 + S.wind * 0.2); B.tube([[-1, -34], [-5, -41], [-8, -46]], [9, 8, 7.4], SY, { ol: 'soft', root: true });
  if (S.open > 0.3) H.poly([[-12, 5], [0, 7], [5, 5], [2, 11], [-8, 11.6]], MAW, { cast: false });
  const hd = H.poly([[-14, 3], [-13, -2], [-8, -6], [4, -8], [12, -3], [12, 5], [6, 10], [-4, 10], [-12, 7.6]], SY, { sph: [-2, 0, 14, 11] }, 5); H.poly([[-17, 3], [-8, 3.4], [2, 6], [12, 9], [2, 14], [-15, 12]], IV, { ol: 'none', clip: hd, cast: false }); H.dot(-12, 0.6, 0.8, 0.7, LINE); if (S.open <= 0.3) H.ink([[-12, 5], [-7, 6.6], [-2, 6], [1, 4]], 4, LINE); H.glow(3, 5.4, 2.8, 1.7, '#ff8a6a', 0.55); E(H, S, -3.4, 0.4, 7.6, 7.6, 1, { iris: ['#2a4a1e', '#6a9a3c', '#d8f49a'], tilt: 0.06 });
  const d = H.poly([[-13, -8], [-14, -15], [-9, -24], [1, -28], [11, -24], [15, -15], [13.6, -8], [0, -6.8]], DOME, { sph: [-2, -15, 17, 14] }, 5); H.crease([[4, -25], [7, -19], [5, -14]], 0.6, -0.34, [d]); H.crease([[-8, -13], [-6, -10]], 0.5, -0.3, [d]); for (let i = 0; i < 7; i++) { const u = i / 6; H.ball(-13 + u * 27, -7.4 + Math.sin(u * Math.PI) * 1.4 - (u > 0.8 ? (u - 0.8) * 4 : 0), 2.5, 2.4, DOME, { cast: false }); }
}
const bonk = (g, S) => { if (S.hit === 1) for (const [x, y, r] of [[-46, -50, 6], [-52, -40, 3.6], [-40, -60, 4]]) g.star(x, y, r, '#ffe070'); if (S.idle) g.star(-24, -78, 2.4 * (0.4 + S.ear), '#ffffff', 0.9); };

// ═════ コブンブン ═════
const LV = so(['#48589c', '#6076bc', '#86a0dc', '#aec4f2', '#d6e4ff', '#fafcff'], '#28305e'), LVD = so(['#3c4884', '#5062a0', '#6c84c0', '#8fa6d8', '#b8caee', '#e6eeff'], '#20284e'), NUB = so(['#a8683c', '#cc8a50', '#ecb070', '#fccc94', '#ffe6c4', '#fffaf0'], '#5c3420');
function armor(cv, S) {
  const K = stand(cv, S, { go: 5, fall: 0.03 }), dn = S.down, by = -S.breath * 0.7 + S.wind * 2 + dn * 8, B = K.sub(0, by, 0), sw = S.sway * 2.4 + S.wind * 9 - S.hit * 22, sy = -S.wind * 5 + S.hit * -10 + dn * 14;
  // しっぽの こぶ
  B.tube([[24, -13], [36, -13], [45, -18 + sy * 0.4], [51 + sw * 0.4, -28 + sy * 0.8]], [8, 5.4, 4, 3.4], LV, { root: true }); B.poly([[24, -8], [36, -10], [44, -14 + sy * 0.4], [36, -7]], IV, { ol: 'none', clip: B.cv.cur, cast: false }); const T = B.sub(52 + sw * 0.6, -36 + sy, sw * 0.03); for (const [x, y, r] of [[-7, 2, 5.4], [6, 3, 5.6], [0, 6, 5.4], [-3, -5, 6], [4, -3, 6.4]]) T.ball(x, y, r, r * 0.96, NUB);
  const legs = (m, b, l) => l.forEach(([x, k]) => { const lift = S.hit * k; K.tube([[x, -14 + by], [x - 0.6 - dn * 4 * Math.sign(-x || 1), -8 + by * 0.4], [x - 1, -3 - lift]], [6.6, 5.6, 5], m, { root: true, bias: b }); toes(K, x - 0.6, -lift, 5.2, m, IV, b); }); legs(LVD, -0.08, [[-13, 0], [23, 0]]);
  const id = B.poly([[-24, -14], [-23, -24], [-14, -33], [2, -37], [18, -34], [29, -25], [31, -14], [20, -8], [0, -6.6], [-16, -8]], LV, { sph: [0, -22, 32, 20] }, 5); B.poly([[-30, -11], [-10, -10], [10, -10], [36, -13], [28, 0], [-26, 0]], IV, { ol: 'none', clip: id, cast: false });
  for (const [r, n, x0, x1, y] of [[4.6, 5, -13, 17, -36], [4.8, 7, -18, 23, -30.6], [4.8, 7, -19, 24, -24], [4.4, 6, -15, 21, -17.6]]) for (let i = 0; i < n; i++) { const u = i / (n - 1), x = x0 + (x1 - x0) * u, yy = y + Math.abs(u - 0.46) ** 2 * (y < -29 ? 17 : 9); B.poly([[x - r, yy + r * 0.8], [x - r * 0.86, yy - r * 0.2], [x, yy - r * 1.24], [x + r * 0.86, yy - r * 0.2], [x + r, yy + r * 0.8], [x, yy + r * 1.1]], NUB, { cast: false }, 3); }
  // 頭: ひくく かまえる
  const H = B.sub(-35 - S.hit * 2, -20 + S.breath * 0.4 + dn * 5, S.wind * 0.08); B.tube([[-19, -19], [-28, -20], [-32 - S.hit * 2, -20 + dn * 4]], [9.4, 8.4, 7.4], LV, { root: true }); if (S.open > 0.4) H.poly([[-10, 5], [0, 6], [2, 9.6], [-8, 10]], MAW, { cast: false });
  const hd = H.poly([[-13, 3], [-12, -3], [-6, -7], [4, -9], [11, -5], [11, 4], [4, 8.6], [-6, 8.4], [-12, 6.4]], LV, { sph: [-2, -1, 13, 10] }, 5); H.poly([[-16, 3], [-8, 3], [2, 5], [12, 6], [4, 12], [-14, 11]], IV, { ol: 'none', clip: hd, cast: false }); for (const [x, y, r] of [[-4, -8.4, 2.6], [1.6, -10, 3], [7.4, -8.4, 2.8]]) H.ball(x, y, r, r * 0.9, NUB, { cast: false }); H.poly([[8, 1], [17, 2], [15, 6.6], [9, 6]], NUB, { cast: false }, 3);
  H.dot(-10.6, -0.6, 0.8, 0.6, LINE); if (S.open <= 0.4) H.ink([[-11, 4.6], [-6, 6.2], [-1, 5.4], [1.4, 3.4]], 4, LINE); H.glow(3, 3.6, 2.6, 1.6, '#ff8a9a', 0.5); E(H, S, -3, -2, 7, 7.4, 1, { iris: ['#5a2414', '#c06a30', '#ffd088'] });
  B.ball(-22, -16, 7.4, 8.4, LV); legs(LV, 0, [[-19, 3], [16, 0]]); for (const [x, y, r] of [[40, -18, 2.4], [30, -16, 2.6]]) B.ball(x, y + sy * 0.2, r, r, NUB, { cast: false });
}

// ═════ ウマバッタ ═════
const GN = so(['#4c7424', '#6a9830', '#92c044', '#b8dc66', '#dcf49c', '#fafee0'], '#2c4414'), GND = so(['#3e6020', '#557c2a', '#749c3a', '#94b854', '#bcd884', '#e8f8c4'], '#243a12'), WNG = so(['#84583c', '#a8764c', '#c89a68', '#e4bf90', '#f8dfba', '#fffaec'], '#48301f'), MANE = so(['#a83454', '#d04c68', '#f0748a', '#ff9cac', '#ffc8d0', '#fff2f4'], '#5e1c34');
function bug(cv, S) {
  const K = stand(cv, S, { go: 12, fall: 0.06 }), dn = S.down, by = -S.breath * 0.9 + S.wind * 5 - S.hit * 7 + dn * 9, B = K.sub(0, by, S.wind * 0.06 - S.hit * 0.1), w = S.sway;
  const fore = (x, d, m, b) => { K.tube([[x, -20 + by], [x - 3, -15 + by * 0.5], [x - 4.6 + d, -8], [x - 4 + d, -2 - S.hit * 2]], [3, 2.4, 2, 1.8], m, { root: true, bias: b }); K.poly([[x - 7.4 + d, 0], [x - 6.4 + d, -3], [x - 2 + d, -3], [x - 1.4 + d, 0]], m, { cast: false, bias: b }, 3); };
  const hind = (x, m, b) => { const kn = [x + 21, -52 + by * 1.3 + S.wind * 7 + S.hit * 6], ft = [x + 27 + S.hit * 6, -2]; K.tube([[x, -24 + by], [x + 9, -37 + by], kn], [5, 5.4, 2.8], m, { root: true, bias: b }); K.tube([kn, [(kn[0] + ft[0]) / 2 + 1, (kn[1] + ft[1]) / 2], ft], [2.8, 2.2, 2], m, { bias: b }); for (let i = 1; i < 5; i++) { const u = i / 5; K.ink([[mix(kn[0], ft[0], u) - 0.6, mix(kn[1], ft[1], u)], [mix(kn[0], ft[0], u) + 4, mix(kn[1], ft[1], u) - 0.6]], 3, '#f8f4d8', 0); } K.poly([[ft[0] - 3.4, 2], [ft[0] - 2.6, -1.4], [ft[0] + 3, -1.6], [ft[0] + 5.6, 2]], m, { cast: false, bias: b }, 3); };
  hind(13, GND, -0.08); fore(-12, 2, GND, -0.08); fore(-3, 3, GND, -0.08);
  // しっぽの 方の 体・羽
  const ab = B.poly([[-2, -28], [14, -27], [30, -22], [40, -16], [39, -12], [26, -11], [6, -12], [-6, -16]], GN, { sph: [10, -22, 30, 12] }, 5); B.poly([[-10, -15], [10, -14], [30, -13.6], [44, -13], [30, -4], [-8, -6]], IV, { ol: 'none', clip: ab, cast: false }); for (const x of [8, 16, 24, 32]) B.crease([[x, -27], [x + 1.6, -18], [x, -11]], 0.6, -0.26, [ab]); B.poly([[2, -28], [18, -30 - S.hit * 9], [34, -26 - S.hit * 8], [46, -18 - S.hit * 4], [34, -17], [14, -20]], WNG, {}, 4); B.crease([[6, -26], [24, -25 - S.hit * 6], [40, -19 - S.hit * 4]], 0.6, -0.26, [B.cv.cur]);
  const th = B.poly([[-20, -36], [-10, -39], [2, -33], [7, -24], [2, -14], [-10, -13], [-19, -20]], GN, { sph: [-8, -27, 16, 14] }, 5); void th; for (let i = 0; i < 6; i++) { const u = i / 5; B.poly([[-13 + u * 14, -42 + u * 13], [-7 + u * 14, -46 + u * 14 + w * 0.4], [1 + u * 11, -38 + u * 12], [0 + u * 9, -30 + u * 10], [-9 + u * 11, -33 + u * 12]], MANE, { cast: false }, 4); }
  fore(-15, 0, GN, 0); fore(-6, 0.6, GN, 0); hind(9, GN, 0);
  // 頭: 馬の ような 長い 顔と、まがった しょっかく
  const H = B.sub(-23 - S.hit * 4, -44 + S.breath * 0.6 + dn * 5, S.hit * 0.1 - S.wind * 0.08 + dn * 0.08); B.tube([[-10, -30], [-16, -36], [-20, -41]], [9, 8.4, 7.6], GN, { ol: 'soft', root: true });
  for (const d of [1, 0]) H.tube([[2 + d * 4, -8], [3 + d * 4, -18], [9 + d * 3, -27 - w * 0.4], [19 + d * 2, -31 - w], [27 + d, -28.6 - w * 1.4]], [2.2, 1.9, 1.6, 1.4, 1.2], d ? GND : GN, { cast: false }); H.ball(28.6, -28.4 - w * 1.4, 2.6, 2.4, MANE);
  if (S.open > 0.3) H.poly([[-18, 10], [-10, 9], [-6, 13], [-12, 16]], MAW, { cast: false }); const hd = H.poly([[-19, 9], [-17, 3], [-11, -4], [-6, -10], [2, -12], [9, -7], [10, 2], [4, 9], [-6, 13], [-15, 14]], GN, { sph: [-3, -2, 15, 13] }, 5); H.poly([[-24, 6], [-14, 4.6], [-10, 9], [-9, 18], [-24, 18]], IV, { ol: 'none', clip: hd, cast: false }); H.dot(-15.6, 6.6, 0.9, 0.8, LINE); H.ink([[-17, 10.6], [-13, 11.6], [-10.6, 9.6]], 4, LINE); H.glow(-4, 5, 3, 1.8, '#ff9a7a', 0.5); E(H, S, -1.6, -2.6, 9, 9.6, 1, { iris: ['#4a1c44', '#a04c94', '#f0b4e8'] });
}

// ═════ マキマイマイ ═════
const SL = so(['#7c5896', '#9c78b6', '#c09cd4', '#dcbeec', '#f2e0fc', '#ffffff'], '#443058'), SLD = so(['#6a4a82', '#88659f', '#a886bd', '#c4a4d6', '#e0c8ec', '#f8eeff'], '#3a284c'), CYA = so(['#3c84ac', '#54a4cc', '#7cc8e8', '#a8e2f6', '#d4f4ff', '#ffffff'], '#22506c');
function snail(cv, S) {
  const K = stand(cv, S, { go: 5, fall: 0 }), dn = S.down, st = S.idle ? S.sway : 0, br = S.breath, in1 = S.wind * 7 + S.hurt * 6 + dn * 5;
  // 足（べろ）
  const f = K.poly([[-24 - S.hit * 5 + st, -10], [-14, -12], [6, -11], [28, -8], [47 + st * 1.4, -2], [44 + st, 0], [-23 - S.hit * 5 + st, 0]], SL, { sph: [0, -9, 40, 12] }, 4); K.poly([[-30, -4], [0, -4], [50, -3], [50, 4], [-30, 4]], IV, { ol: 'none', clip: f, cast: false });
  // からの うず: 黄と 水色
  const B = K.sub(16 - S.hit * 2, -32 - br * 0.6 + dn * 2, st * 0.02 - S.hit * 0.08 + S.hurt * 0.08), id = B.ball(0, 0, 26, 25, CYA, { sph: [-6, -7, 30, 28] });
  for (let a = 0; a < 3; a++) { const o = a / 3 * 6.283 + 0.4, P = Array.from({ length: 13 }, (_, i) => { const u = i / 12, r = 2 + u * 23.4, q = o + u * 4.1; return [Math.cos(q) * r, Math.sin(q) * r * 0.96]; }); B.tube(P, [1.4, 1.9, 2.4, 2.8, 3.1, 3.4, 3.6, 3.8, 4, 4.1, 4.2, 4.3, 4.4], YE, { ol: 'soft', clip: id, cast: false }); }
  B.ball(0, 0, 3.4, 3.2, IV, { cast: false }); for (const [x, y] of [[17, -20], [24.6, -9]]) B.ball(x, y, 2.8, 2.6, IV, { cast: false }); B.glow(-11, -14, 7, 4, '#ffffff', 0.6);
  // くび・頭
  const H = K.sub(-23 + in1 - S.hit * 6 + st * 0.6, -29 - br + in1 * 0.8 + dn * 5, S.hit * 0.08 - S.wind * 0.06); K.tube([[-6, -8], [-15, -10], [-19 + in1 * 0.6 - S.hit * 4, -18], [-22 + in1 - S.hit * 6, -26 + in1 * 0.6]], [8, 9.4, 8.6, 8], SL, { root: true }); K.poly([[-28, -20], [-18, -20], [-10, -8], [-16, -1], [-29, -4]], so(['#a484bc', '#c4a6da', '#e0c8f0', '#f4e4fc', '#ffffff', '#ffffff'], '#5a4470'), { ol: 'none', clip: K.cv.cur, cast: false }); K.ball(-6, -17 - br * 0.4, 5.4, 6, YE);
  for (const [x, y, k] of [[5, -29, 1], [-8, -28, -1]]) { const ex = x + k * w0(S) + S.hurt * k * 2, ey = y + in1 * 1.2 + (k > 0 ? S.ear * 1.4 : 0); H.tube([[k * 3 + 0.5, -6], [k * 3.6, -14 + in1 * 0.5], [ex, ey + 4]], [3, 2.4, 2], SL); H.ball(ex, ey, 7, 7, IV); if (S.hurt || S.shut) { H.ink([[ex - 3.6, ey], [ex, ey + 1.8], [ex + 3.6, ey]], 4, LINE); } else H.ink(Array.from({ length: 12 }, (_, i) => { const a = i * 0.8 * k + S.t * 6.283 * 0.5, r = 5.4 - i * 0.44; return [ex + Math.cos(a) * r, ey + Math.sin(a) * r]; }), 3, '#4a3a5c'); }
  const hd = H.ball(-0.6, 0, 10, 9.4, SL, { sph: [-3, -3, 12, 11] }); void hd; if (S.open > 0.4) H.ball(-4, 4.4, 3.4, 2.8, MAW, { cast: false }); else H.ink([[-8, 2.6], [-4.6, 5], [-0.6, 3]], 4, LINE); for (const d of [0, 1]) H.lock([-9, 1 + d * 2.6], [-12, -0.6 + d * 2.4], [-15.4, -1 + d * 3.4 + st * 0.6], 1.3, SL); H.glow(2.4, 3, 2.6, 1.6, '#ff8ab0', 0.6);
}
const w0 = (S) => S.sway * 0.8;
const slime = (g, S) => { for (const [x, p] of [[52, 0], [40, 0.5]]) { const q = (S.t + p) % 1; g.star(x, -5, 2.6 * Math.sin(q * Math.PI), '#ffffff', 0.9); } };

// ═════ フワランプ ═════
const LMP = so(['#c07c2c', '#dc9c3c', '#f8c464', '#ffdc90', '#fff0c0', '#ffffff'], '#6a4018');
function jelly(cv, S) {
  const K = stand(cv, S, { go: 7, fall: 0 }), dn = S.down, up = -31 - S.breath * 2.4 + S.hit * 3 - S.wind * 4 + dn * 24, sq = 1 + S.breath * 0.03 + dn * 0.12 + S.wind * 0.05, B = K.sub(0, up, S.sway * 0.03), w = S.sway, w2 = S.sway2;
  // うで
  for (const [x, L, p] of [[-15, 17, 0], [-8, 23, 0.8], [0, 26, 1.7], [8, 23, 2.6], [15, 16, 3.4]]) { const a = Math.sin(S.t * 6.283 + p) * 2.6, k = dn ? 0.36 : 1, P = [[x, 2], [x + a, L * 0.32 * k], [x - a * 0.8 + w, L * 0.66 * k], [x + a * 0.6 + w * 1.5 + dn * x * 0.5, L * k]]; B.tube(P, [2.2, 2, 1.8, 1.4], LV, { cast: false }); B.ball(P[3][0], P[3][1] + 1, 2.7, 2.6, YE, { cast: false }); B.glow(P[3][0], P[3][1] + 1, 4, 4, '#fff0a0', 0.5); }
  // 明かりの 体
  const id = B.poly([[-17 * sq, -17], [17 * sq, -17], [17.6 * sq, -4], [13, 2], [-13, 2], [-17.6 * sq, -4]], LMP, { sph: [-4, -9, 22, 14] }, 5); B.glow(0, -8, 14, 9, '#fffbe0', 0.5 + S.ear * 0.2); void id;
  for (let i = 0; i < 7; i++) B.ball(-16.6 * sq + i * 5.54 * sq, 1.4 + (i % 2) * 0.5, 3.5, 3.2, MANE, { cast: false });
  // かさ
  const c = B.poly([[-21 * sq, -14], [-20 * sq, -25], [-12 * sq, -36], [0, -40], [12 * sq, -36], [20 * sq, -25], [21 * sq, -14], [17 * sq, -17.4], [13 * sq, -13.4], [8.6 * sq, -16.8], [4.4 * sq, -13], [0, -16.4], [-4.4 * sq, -13], [-8.6 * sq, -16.8], [-13 * sq, -13.4], [-17 * sq, -17.4]], LV, { sph: [-5, -27, 24, 18] }, 3); for (const l of [[[-13, -34], [-16, -24]], [[-3, -38], [-5, -24]], [[7, -36], [9, -22]], [[14, -30], [16, -20]]]) B.crease(l, 0.9, 0.24, [c]); for (const [x, y, r] of [[-10, -25, 2.4], [4, -30, 2.4], [13, -24, 2], [-2, -21, 1.8]]) B.ball(x, y, r, r, YE, { ol: 'soft', clip: c, cast: false });
  B.ball(0, -40, 3.6, 3, MANE); B.tube([[0, -41], [1 + w * 0.6, -47], [-0.6 + w * 1.2, -53]], [2.3, 1.6, 0.6], MANE, { cast: false }); void w2;
  for (const d of [-1, 1]) { B.glow(d * 11, -4, 3, 1.8, '#ff7a8a', 0.6); E(B, S, d * 6.8 - 0.4, -8, 7, 8, d, { iris: ['#2c2c6a', '#6a6ac8', '#d8d8ff'], look: [0, 0.04] }); } if (S.open > 0.4) B.ball(0, -3, 2.6, 2.6, MAW, { cast: false }); else B.ink([[-2.4, -4.4], [0, -3], [2.4, -4.4]], 4, LINE);
}
const motes = (g, S) => { for (const [x, y, p, c] of [[-24, -34, 0, '#fff0a0'], [25, -44, 0.4, '#c8e0ff'], [22, -20, 0.75, '#fff0a0'], [-26, -58, 0.6, '#ffd0e0']]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.283) * 2, y - q * 8, 1.6, 1.6, c, 0.9 * Math.sin(q * Math.PI), true); } };

export const C15A = {
  c15a_runner: { size: [48, 30], u: 2, pad: [6, 3], kind: 'dash', paint: runner, over: dust },
  c15a_shellback: { size: [46, 28], u: 2, pad: [7, 3], kind: 'bite', paint: shellback, over: bubbles },
  c15a_gullsaur: { size: [48, 34], u: 2, pad: [10, 8], kind: 'bite', paint: gullsaur, over: splash },
  c15a_dome: { size: [38, 41], u: 2, pad: [15, 3], kind: 'dash', paint: dome, over: bonk },
  c15a_armor: { size: [60, 28], u: 2, pad: [7, 4], kind: 'swing', paint: armor },
  c15a_bug: { size: [50, 40], u: 2, pad: [8, 4], kind: 'dash', paint: bug },
  c15a_snail: { size: [48, 33], u: 2, pad: [4, 3], kind: 'bite', paint: snail, over: slime },
  c15a_jelly: { size: [26, 44], u: 2, pad: [5, 4], kind: 'cast', paint: jelly, over: motes },
};
