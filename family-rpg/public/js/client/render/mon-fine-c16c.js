// 第5部 第2章 第3幕「氷の山」の 魔物 4ひき（第157回）。ボスは mon-fine-c16c-boss.js
//   ユキノコ（雪を かぶった きのこの 子）・スベリン（おなかで すべる アザラシ。止まれない）・コオリビ（氷の 灯ろうの 中に 青い 小さな 火）・フブクロウ（はばたくと 小さな ふぶき。ねむそう）
import { C15M, stand, E } from './c15d-kit.js';
import { flush, flame } from './mon-fine-c16a.js';
import { SNW, GEM, hem } from './mon-fine-c16c-boss.js';

const { MAW, TON, so } = C15M, LINE = '#2a1a30', mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const STEM = so(['#b89c98', '#d6c0b4', '#f0e0d0', '#fff6ea', '#ffffff', '#ffffff'], '#645054'), CAP = so(['#5a4898', '#7462b8', '#9484d8', '#b8acf0', '#dcd6fc', '#ffffff'], '#30245c'), SCF = so(['#a83048', '#d04c54', '#f07468', '#ffa08c', '#ffccb8', '#fff0e8'], '#5a1a30');

// ═════ ユキノコ ═════
function shroom(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 7, rot: 0.7 }), sq = S.wind * 5 + dn * 5, y = -S.breath * 1.2 + sq, w = S.sway;
  for (const d of [-1, 1]) K.ball(d * 8, -3.8, 7, 3.2, STEM);
  const id = K.poly(mirr([[0, -38 + y], [12, -37 + y], [15, -24 + y * 0.6], [18.4, -12], [15, -4], [0, -2.4]]), STEM, { sph: [-4, -20, 22, 23] }, 5); for (const x of [-10, 10]) K.crease([[x, -8], [x * 1.05, -5]], 0.9, -0.2, [id]);
  for (const d of [-1, 1]) { const a = S.hit && d < 0 ? [-28, -20] : S.wind ? [d * 21, -34 + y] : [d * 20, -14 + S.flap * d]; K.tube([[d * 14, -20 + y * 0.5], a], [4.4, 4], STEM, { ol: 'soft' }); K.ball(a[0], a[1], 4.8, 4.4, SCF); }
  // 顔
  const F = K.sub(0, -20 + y * 0.6, 0); for (const d of [-1, 1]) { flush(F, d * 12, 5, 4.6, 3, 0.95, '#ff7a9a'); E(F, S, d * 6.8, -1.4, 9.6, 11, d, { iris: ['#34246c', '#7a68d8', '#d8ccff'], lid: 0.06, tilt: -0.1 }); }
  if (S.open > 0.2) { F.poly([[-4, 6], [0, 7], [4, 6], [2.6, 10.4 + S.open], [-2.6, 10.4 + S.open]], MAW); F.ball(0, 10 + S.open * 0.5, 2, 1.1, TON, { ol: 'none', clip: cv.cur, cast: false }); } else F.ink([[-3.6, 6], [0, 8.6], [3.6, 6]], 3, LINE);
  // かさ（下の ひだ → かさ → 雪）
  const C = K.sub(0, -39 + y, w * 0.06 - S.hit * 0.14 + dn * 0.12);
  C.ball(0, 1.6, 24, 6.4, STEM, { bias: -0.14 }); for (const x of [-16, -8, 0, 8, 16]) C.crease([[x * 0.6, -2], [x, 7]], 0.8, -0.2, [cv.cur]);
  const cp = C.poly([[-33, 0], [-31, -12], [-20, -25], [0, -31], [20, -25], [31, -12], [33, 0], [22, 3.6], [0, 1], [-22, 3.6]], CAP, { sph: [-8, -8, 38, 28] }, 5); for (const [x, yy, r] of [[-22, -6, 4], [21, -7, 4.4], [-3, -4, 3], [10, -3.4, 2.2], [-12, -3, 2]]) C.ball(x, yy, r, r * 0.8, STEM, { ol: 'soft', clip: cp, cast: false });
  const s = C.poly([[-27, -13], [-22, -25], [-8, -33], [8, -33], [22, -25], [28, -12], [22, -8], [16, -13], [9, -8], [2, -13], [-5, -8], [-12, -13], [-19, -8]], SNW, { sph: [-7, -18, 32, 20] }, 5); C.crease([[-16, -22], [-8, -26], [1, -24]], 1, -0.1, [s]); C.ball(-3, -34, 8, 4.8, SNW, { cast: false }); C.ball(5, -36.4, 5, 3.6, SNW, { cast: false });
}
const snowfall = (l) => (g, S) => { const T = S.idle ? S.t : 0.3; for (const [x, y, p] of l) { const q = (T + p) % 1; g.ell(x + Math.sin(q * 6) * 2, y + q * 40, 1.4, 1.4, '#ffffff', 0.95 * Math.min(1, (1 - q) * 3)); } if (S.hit) for (const y of [-14, -22, -30]) g.line([[-40, y], [-33, y + 1]], '#ffffff', 0.9, 3); };

// ═════ スベリン ═════ 左へ おなかで すべる。目は まんまる・前足を ひろげて「とまれない」
const SEAL = so(['#5c74a8', '#7c98c8', '#a4c0e4', '#c8def4', '#eaf6ff', '#ffffff'], '#33436c'), SEALB = so(['#a8b4d0', '#c8d4e8', '#e6eef8', '#fbfeff', '#ffffff', '#ffffff'], '#58658c');
function seal(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 14, rot: 0.4 }).sub(0, -1.6, 0), w = S.sway, y = -S.breath * 0.6, B = K.sub(0, 0, S.idle ? w * 0.02 : S.wind * 0.05 - S.hit * 0.03);
  // 氷の すじ・雪けむり
  K.poly([[-44, -1.6], [-30, -4.4], [20, -4.6], [48, -2.2], [40, -1], [-38, -0.8]], GEM, { cast: false, bias: 0.1 }, 4);
  for (const [x, r] of [[40, 7], [49, 5], [33, 5]]) K.ball(x + w, -r * 0.8, r, r * 0.76, SNW);
  // しっぽの ひれ
  { const T = B.sub(33, -15 + y, -0.3 + w * 0.12); for (const d of [-1, 1]) T.poly([[-2, 0], [6, d * 4 - 1], [16, d * 10 - 3], [19, d * 4 - 3], [10, d * 0.4 - 1], [2, 2]], SEAL, {}, 4); }
  // からだ（しずくの 形）
  const id = B.poly([[-30, -10], [-29, -24 + y], [-16, -36 + y], [4, -35 + y], [22, -26 + y], [37, -16], [38, -10], [22, -4], [-12, -3.2], [-25, -4.4]], SEAL, { sph: [-6, -20, 40, 26] }, 5); B.poly([[-36, -10], [-22, -13], [4, -11], [40, -11], [30, 2], [-30, 2]], SEALB, { ol: 'none', clip: id, cast: false }, 4); for (const [x, yy, r] of [[8, -27, 2.8], [16, -22, 2.2], [3, -21, 1.8], [24, -19, 1.8]]) B.ball(x, yy + y, r, r * 0.76, SEAL, { ol: 'none', clip: id, cast: false, bias: -0.36 });
  // マフラー（うしろへ なびく）
  B.tube([[-2, -30 + y], [10, -36 + w * 2], [22, -35 - w * 2], [33, -41 + w * 3]], [3.6, 4.4, 4.4, 3], SCF, { root: true });
  // 頭
  const H = B.sub(-20, -28 + y + dn * 5 - S.hit * 1, S.idle ? w * 0.04 : -S.hit * 0.08);
  H.poly([[-20, 1], [-18, -11], [-8, -19], [5, -18.6], [15, -10], [17, 1], [11, 11], [-3, 14], [-15, 10]], SEAL, { sph: [-4, -4, 22, 19] }, 5);
  B.tube([[-31, -17 + y], [-20, -13.4 + y], [-6, -16 + y], [-1, -25 + y]], [3.4, 4, 4, 3.4], SCF);
  // おくの 前足・手まえの 前足（ひろげて ぱたぱた）
  for (const [x, yy, a, b] of [[-28, -10, 2.7 + S.flap * 0.2, -0.14], [0, -11, 0.44 - S.flap * 0.16, 0]]) { const T = B.sub(x, yy, dn ? (x < -10 ? 2.6 : 0.4) : S.hit ? (x < -10 ? 3.3 : -0.4) : a); T.poly([[-3, -3.6], [6, -5.4], [16, -3], [19, 1], [14, 4.4], [4, 4.4], [-3, 3.4]], SEAL, { bias: b }, 5); for (const z of [-1, 1.6]) T.crease([[11, z], [17, z * 1.1]], 0.7, -0.24, [cv.cur]); }
  // 顔
  H.ball(-13, 4.4, 5.6, 4.6, SEALB, { ol: 'soft', cast: false }); H.ball(-4.6, 4.8, 6.2, 4.8, SEALB, { ol: 'soft', cast: false }); H.poly([[-12, -0.8], [-6.6, -0.8], [-7.4, 2.4], [-9.2, 3.6], [-11, 2.4]], so(['#2a2240', '#3c3254', '#544870', '#786c94', '#a89cc0', '#ffffff'], '#181228'), { cast: false }, 3);
  flush(H, 7, 3, 5, 3.4, 0.95, '#ff7a9a'); flush(H, -16.4, 0, 3, 2.2, 0.7, '#ff7a9a'); for (const [x0, yy, x1] of [[-15, 4, -23], [-15, 6, -22], [0, 5, 8], [0, 7, 7]]) H.ink([[x0, yy], [x1, yy + 1.4]], 2, '#58658c', 0);
  const o = { iris: ['#1c2850', '#4a74c0', '#c8ecff'], lid: 0, tilt: -0.14, look: [-0.24, 0] }; E(H, S, -14, -5.6, 7.6, 10.6, -1, o); E(H, S, 0.6, -5.8, 10.6, 12, 1, o); for (const [x, d] of [[-14.4, -1], [1.4, 1]]) H.ink([[x - 3, -13.4 + (d < 0 ? 1 : 0)], [x + 3, -13.4 + (d < 0 ? 0 : 1)]], 4, '#3c4c7c', 0);
  if (dn) H.ink([[-11, 9.6], [-8.6, 10.6], [-6, 9.6]], 3, LINE); else { const op = 0.5 + S.open * 0.8; H.poly([[-12.6, 8], [-8.6, 7.4], [-4.4, 8], [-5.4, 11.6 + op * 2], [-8.6, 12.8 + op * 2], [-11.6, 11.6 + op * 2]], MAW); H.ball(-8.4, 12 + op * 1.6, 2.4, 1.4, TON, { ol: 'none', clip: cv.cur, cast: false }); }
}
const slide = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 5; i++) { const q = (T + i * 0.23) % 1; g.ell(38 + q * 14, -6 - Math.sin(q * 3) * (8 + i * 3), 1.6, 1.4, '#ffffff', 0.95 * (1 - q)); } if (!S.down) for (const [y, x] of [[-20, 44], [-28, 40]]) g.line([[x, y], [x + 11, y]], '#ffffff', 0.7, 3); };

// ═════ コオリビ ═════ 氷の 灯ろう。中に 青い 小さな 火（この子の 心）。上に 雪・つり手は 氷の わ
const LAN = so(['#4a78b8', '#6c9cd8', '#98c4f0', '#c4e4fc', '#ecfaff', '#ffffff'], '#284674'), GLS = so(['#1e3468', '#28447e', '#345698', '#4870b4', '#6c98d4', '#a8d0f4'], '#142448'), BLU = so(['#2c7ce0', '#4aa4f8', '#80ccff', '#b8ecff', '#ecfeff', '#ffffff'], '#1c4c9c');
function lantern(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 7, rot: 0.6 }), fly = dn ? 3.4 : 7 + S.breath * 2.4 + S.wind * 4, B = K.sub(0, -fly, S.sway * 0.05 + dn * 0.14 - S.hit * 0.1), f = dn ? 0.62 : 1 + S.breath * 0.06 + S.hit * 0.3;
  // つり手
  B.tube([[-9, -62], [-11, -72], [0, -79], [11, -72], [9, -62]], 2.6, LAN);
  // 台
  B.poly([[-21, -12], [21, -12], [25, -6], [21, -2.4], [-21, -2.4], [-25, -6]], LAN, {}, 2); for (const x of [-12, 0, 12]) B.poly([[x - 3, -3.4], [x + 3, -3.4], [x + 0.4, 2.6 + (x ? 0 : 2)]], GEM, { cast: false }, 2);
  // ガラス
  const id = B.poly([[-19, -11], [-24, -30], [-19, -50], [19, -50], [24, -30], [19, -11]], GLS, { sph: [0, -28, 30, 26] }, 4); B.glow(0, -26, 23, 19, '#5cb8ff', 0.5); B.glow(0, -26, 15, 14, '#b0ecff', 0.4);
  // 青い 火 と 顔
  const Q = B.sub(S.hit * -3, -23, S.sway * 0.05, f); flame(Q, 0, 4, 28, 0, BLU, so(['#80ccff', '#a8e4ff', '#d4f6ff', '#f4ffff', '#ffffff', '#ffffff'], '#4a90d8'), S.sway * 1.6);
  for (const d of [-1, 1]) { flush(Q, d * 7, 4.6, 3, 2, 0.95, '#ff7ab8'); E(Q, S, d * 4.2, -0.4, 6.4, 8, d, { iris: ['#142c6c', '#2c64d0', '#90dcff'], lid: 0.04, tilt: -0.12, look: [0, 0.04] }); } if (S.open > 0.2) Q.ball(0, 6, 2, 1.8 + S.open * 0.6, MAW, { cast: false }); else Q.ink([[-2.4, 5], [0, 6.8], [2.4, 5]], 3, '#142c6c');
  // こおりの さん・光
  for (const d of [-1, 1]) B.tube([[d * 19, -11], [d * 24, -30], [d * 19, -50]], 2.6, LAN); B.poly([[-18, -20], [-20, -32], [-15.4, -46], [-12.6, -46], [-16.4, -32], [-15, -20]], LAN, { ol: 'none', clip: id, cast: false, bias: 0.5 }, 3);
  // 屋根・雪
  B.poly([[-28, -49], [-22, -56], [-9, -63], [9, -63], [22, -56], [28, -49], [22, -46.6], [-22, -46.6]], LAN, {}, 2); B.poly([[-24, -53], [-16, -62], [-4, -66.6], [8, -66], [18, -60], [24, -53], [18, -50.6], [12, -55], [5, -51], [-3, -55.4], [-10, -51], [-17, -54.6]], SNW, { sph: [-6, -56, 27, 14] }, 5);
  // 小さな 手（わくの 外）
  for (const d of [-1, 1]) { const a = S.wind ? [d * 32, -44] : S.hit ? [d * 27 - 7, -28] : dn ? [d * 29, -14] : [d * 31, -27 + S.flap * d * 2]; B.ball(a[0], a[1], 4.6, 4.4, BLU); }
}
const bluefire = (g, S) => { const T = S.idle ? S.t : 0.35; for (const [x, p] of [[-26, 0], [28, 0.4], [-14, 0.7]]) { const q = (T + p) % 1; g.ell(x + Math.sin(q * 7) * 2, -40 - q * 36, 1.4, 1.4, '#9ce4ff', 0.95 * (1 - q)); } if (S.hit) for (const [x, y] of [[-40, -44], [-45, -34], [-40, -24]]) g.star(x, y, 2.6, '#c8f4ff', 0.95); };

// ═════ フブクロウ ═════ まるい 白い ふくろう。ねむそうな 半分の 目・羽の 先が 青い
const OWL = so(['#8094c4', '#a4b8de', '#ccdcf2', '#ebf3fd', '#fdffff', '#ffffff'], '#465684'), OWT = so(['#3c64ac', '#5684c8', '#7cace4', '#a8d0f8', '#d4eeff', '#ffffff'], '#243c70'), BK = so(['#b06c2c', '#d8943c', '#f8bc58', '#ffdc8c', '#fff4cc', '#ffffff'], '#643814');
function owl(cv, S) {
  const dn = S.down, K = stand(cv, S, { go: 8, rot: 0.6 }), up = S.wind ? 1 : 0, y = -30 - S.breath * 1.2 - S.wind * 4 - S.hit * 5 + dn * 2, nod = S.idle ? Math.max(0, S.sway) * 2.6 : 0, B = K.sub(0, y, dn * 0.08);
  for (const d of [-1, 1]) for (const q of [-1, 0, 1]) K.ball(d * 9 + q * 3.6, -2.8 + Math.abs(q) * 0.3 - S.hit * 6 - S.wind * 3, 2.5, 2.1, BK);
  // しっぽ
  for (const x of [-6, 6, 0]) B.tube([[x, 18], [x * 1.4, 24.4 - dn * 3]], [5, 3], OWT);
  // 羽
  const wing = (d) => { const a = up ? -1.9 : S.hit ? -0.9 : S.idle ? -0.1 - Math.abs(S.flap) * 0.16 : dn ? 0.1 : 0, W = B.sub(d * 23, -5, d * a), L = [[-1, 25, 5], [4, 24, 5], [8.6, 20, 4.8]]; for (const [x, l, r] of L) { W.tube([[d * x * 0.6, 4], [d * x, l * 0.6], [d * x * 1.1, l]], [r, r, r * 0.6], OWL, {}); W.tube([[d * x * 1.02, l * 0.72], [d * x * 1.1, l]], [r * 0.84, r * 0.54], OWT, { ol: 'none', cast: false, clip: cv.cur }); } W.poly([[-5, -6], [3, -9], [10, -3], [11, 8], [5, 14], [-3, 12]].map(([p, q]) => [p * d, q]), OWL, {}, 5); };
  if (up || S.hit) for (const d of [-1, 1]) wing(d);
  // 体
  const id = B.poly(mirr([[0, -24], [14, -23], [24, -12], [26, 4], [20, 18], [8, 25], [0, 26]]), OWL, { sph: [-5, -4, 30, 28] }, 5); for (const [yy, l] of [[8, [-12, -4, 4, 12]], [13.4, [-8, 0, 8]], [18.6, [-4, 4]]]) for (const x of l) B.poly([[x - 2.6, yy - 1.4], [x + 2.6, yy - 1.4], [x, yy + 2.4]], OWT, { ol: 'none', clip: id, cast: false }, 3);
  if (!(up || S.hit)) for (const d of [-1, 1]) wing(d);
  // 頭・耳の はね・顔の わ
  const H = B.sub(0, -20 + nod, S.idle ? S.sway * 0.07 : dn * 0.1);
  for (const d of [-1, 1]) { const T = H.sub(d * 14, -13, d * (0.5 + S.ear * 0.08)); T.poly([[-5, 5], [-3.4, -6], [d * 1.4, -15], [4, -5], [5, 5]], OWL, {}, 3); T.poly([[-2.6, 1], [-1.8, -6], [d * 1.4, -14], [2, -5], [2.6, 1]], OWT, { ol: 'none', cast: false }, 3); }
  H.poly(mirr([[0, -17], [12, -16], [22, -8], [24, 3], [17, 13], [7, 16], [0, 14]]), OWL, { sph: [-5, -4, 28, 21] }, 5); for (const d of [-1, 1]) H.ball(d * 9.6, 0, 10.6, 11.4, so(['#a8bce0', '#c8d8f0', '#e6f0fb', '#fbfeff', '#ffffff', '#ffffff'], '#7488b8'), { ol: 'soft', cast: false });
  for (const d of [-1, 1]) { flush(H, d * 15, 7.4, 4.4, 2.8, 0.95, '#ff8aa8'); E(H, S, d * 9.4, -0.6, 12.4, 13, d, { iris: ['#24386c', '#e8a83c', '#fff0a8'], lid: S.wind || S.hit ? 0.2 : 0.42, tilt: S.wind || S.hit ? -0.16 : -0.46, look: [0, 0.16] }); }
  H.poly([[-3.6, 3], [0, 1.4], [3.6, 3], [1.4, 8.6], [0, 9.8], [-1.4, 8.6]], BK, { cast: false }, 3); if (S.open > 0.2) H.poly([[-2.8, 8.4], [2.8, 8.4], [1.4, 12 + S.open], [-1.4, 12 + S.open]], MAW, { cast: false }, 3);
  // 頭の 雪・ナイトキャップの ような 雪の とんがり
  H.poly([[-14, -13], [-9, -20], [0, -24], [9, -20], [14, -13], [9, -11], [4, -15], [-1, -11.4], [-6, -15], [-10, -11]], SNW, { sph: [-3, -15, 17, 11] }, 5); H.ball(3, -24.6, 4.4, 3.4, SNW, { cast: false });
}
const blizz = (g, S) => { const T = S.idle ? S.t : 0.3; if (S.hit || S.wind) for (let i = 0; i < 12; i++) { const a = i * 0.7, r = 20 + (i % 4) * 7; g.ell(-14 + Math.cos(a) * r * 1.2, -34 + Math.sin(a) * r * 0.9, 1.6 + (i % 2), 1.5 + (i % 2), '#ffffff', 0.95); } else for (const [x, y, p] of [[-34, -50, 0], [36, -56, 0.3], [-26, -66, 0.6], [30, -30, 0.8]]) { const q = (T + p) % 1; g.ell(x + Math.sin(q * 6) * 4, y + q * 30, 1.5, 1.5, '#ffffff', 0.95 * Math.min(1, (1 - q) * 3)); } };

export const C16C = {
  c16c_yeti: { size: [42, 42], u: 2, pad: [6, 3], kind: 'swing', paint: shroom, over: snowfall([[-34, -56, 0], [35, -50, 0.4], [-28, -40, 0.7]]) },
  c16c_seal: { size: [56, 34], u: 2, pad: [6, 3], kind: 'dash', paint: seal, over: slide },
  c16c_lantern: { size: [42, 48], u: 2, pad: [6, 3], kind: 'cast', paint: lantern, over: bluefire },
  c16c_owl: { size: [46, 44], u: 2, pad: [8, 3], kind: 'cast', paint: owl, over: blizz },
};
void hem;
