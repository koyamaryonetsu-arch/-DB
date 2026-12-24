// 第5部 第3章 第3幕の ボス（第159回）: 空から 来る 運び手「ツマミーア」。速くて、丁寧。頭の 上の 大きな つめが じまん（おじぎの 時は、ぼうしの ように 下げる）
//   ~hold（つめを 高く 上げて、だいじそうに つまむ）・~drop（自分の 荷物が 頭に 落ちて 目が ちかちか＝大チャンス）・~calm（つめを むねに 下げて、深い おじぎ）
import { C15M, stand } from './c15d-kit.js';

const { MAW, TON, so } = C15M, LINE = '#2c2438', TAU = Math.PI * 2;
const BODY = so(['#c4703c', '#e4904c', '#f8b468', '#ffd494', '#fff0c8', '#ffffff'], '#64301c'), CREAM = so(['#c8ac84', '#e8d0a8', '#fcecd0', '#fff8ea', '#ffffff', '#ffffff'], '#6a4a34'), NAVY = so(['#2c3c70', '#3c5490', '#5474b4', '#7c9cd4', '#b4ccf0', '#ecf4ff'], '#182040');
const STEEL = so(['#5c7088', '#7c94a8', '#a4bcc8', '#ccdfe4', '#f0f8fa', '#ffffff'], '#2a3a4c'), CLOTH = so(['#4c98b0', '#6cb8c8', '#98d8dc', '#c4f0ec', '#ecfffa', '#ffffff'], '#245468'), CARD = so(['#a8744c', '#c89464', '#e4b884', '#f8d8ac', '#fff0d4', '#ffffff'], '#583424'), TAPE = so(['#d84c50', '#f06c64', '#ff9484', '#ffc0b0', '#ffe4dc', '#ffffff'], '#742430'), GOLD = so(['#c08830', '#e0ac44', '#f8d064', '#ffe898', '#fff8d0', '#ffffff'], '#603c18');
const parcel = (K, x, y, a, w, h, t = TAPE) => { const Q = K.sub(x, y, a); Q.poly([[-w, -h], [w, -h], [w, h], [-w, h]], CARD, {}, 0); const id = Q.cv.cur; Q.poly([[-w * 0.18, -h], [w * 0.18, -h], [w * 0.18, h], [-w * 0.18, h]], t, { ol: 'none', clip: id, cast: false }, 0); Q.poly([[w * 0.36, h * 0.1], [w * 0.86, h * 0.1], [w * 0.86, h * 0.7], [w * 0.36, h * 0.7]], CREAM, { cast: false, ol: 'soft' }, 0); };
// 大きな つめ（手首から 下へ 3本）。o … ひらき 0〜1
const claw = (K, x, y, a, k, o) => { const Q = K.sub(x, y, a, k), F = (d, b) => { const u = 10 + o * 15; Q.poly([[d * 5, 6], [d * (u + 6), 15], [d * (u + 10), 32], [d * (u - 1), 48], [d * (u - 12), 51], [d * (u - 1.4), 34], [d * (u - 5), 23], [0, 15]], STEEL, { cast: false, bias: b }); Q.ball(d * (u + 5), 18, 4.6, 4.6, GOLD, { cast: false }); Q.poly([[d * (u - 1), 44], [d * (u - 12), 51.4], [d * (u - 6), 41]], TAPE, { cast: false, ol: 'soft' }, 1); }; Q.poly([[-4.6, 8], [4.6, 8], [6, 28], [0, 42], [-6, 28]], STEEL, { cast: false, bias: -0.16 }, 3); F(1, -0.05); F(-1, 0); Q.poly([[-15, 10], [-14, -3], [-7, -11], [7, -11], [14, -3], [15, 10], [0, 15]], NAVY, {}, 4); Q.ink([[-12, 5], [0, 8.6], [12, 5]], 5, '#f8d064', 0); };
const crane = (K, P, r = 6.4) => { K.tube(P, [r + 1.4, r, r - 0.6], STEEL, { cast: false }); for (let i = 1; i < P.length - 1; i++) K.ball(P[i][0], P[i][1], r + 2.2, r + 2.2, NAVY, { cast: false }); };
const sail = (K, x, y, a, k, b) => { const W = K.sub(x, y, a, k), id = W.poly([[0, 7], [-3, -9], [14, -36], [42, -52], [68, -48], [60, -34], [64, -20], [50, -14], [48, -1], [32, -2], [20, 9]], CLOTH, { cast: false, bias: b }, 3); W.poly([[60, -56], [80, -52], [66, 4], [44, 4]], CREAM, { ol: 'none', clip: id, cast: false, bias: b }, 2); for (const l of [[[1, 0], [18, -30], [44, -47], [66, -47]], [[3, 2], [28, -20], [61, -20]], [[6, 4], [26, -6], [47, -2]]]) W.tube(l, l.length > 3 ? [4, 3.6, 3, 2] : [2.4, 2, 1.6], NAVY, { cast: false }); };

const tsuma = (v = '') => (cv, S) => {
  const hold = v === 'hold', drop = v === 'drop', calm = v === 'calm', dn = S.down || 0, K = stand(cv, S, { go: 10, rot: 0.6, fall: 0 }), br = S.breath, w = S.sway, T = S.idle ? S.t * TAU : 0.4, fly = dn ? 0 : drop ? 6 : 17, y = -48 - dn * 4 - fly - br * 2.4 + S.wind * -5 + S.hit * 7, fl = dn ? 0.5 : S.flap ?? Math.sin(T), B = K.sub(6, y, (calm ? -0.16 : 0) + (drop ? Math.sin(T) * 0.05 : w * 0.02) - S.hit * 0.1 + S.wind * 0.1);
  // しっぽ（かじ とり）・うしろの 羽
  B.tube([[30, 10], [54, 14], [70, 4 + w * 2]], [10, 6.6, 4], BODY, { root: true }); B.poly([[64, 6 + w * 2], [72, -14 + w * 2], [90, -18 + w * 3], [84, 0 + w * 3], [88, 16 + w * 3], [74, 15 + w * 2]], CLOTH, { cast: false }, 3); B.ink([[70, 3 + w * 2], [84, 0 + w * 3]], 4, '#3c5490');
  sail(B, 14, -20, -0.5 - fl * 0.2 + dn * 0.7, 0.9, -0.12);
  // せなかの 荷物（あみの ふくろ）
  if (!drop) { parcel(B, 34, -36, 0.16, 15, 12); parcel(B, 19, -45, -0.12, 12, 10, NAVY); }
  // まるい 体
  const id = B.poly([[-36, 2], [-35, -18], [-20, -33], [4, -36], [28, -27], [39, -6], [36, 14], [20, 28], [-8, 30], [-28, 20]], BODY, { sph: [-4, -4, 42, 34] }, 6);
  B.poly([[-44, 6], [-24, 12], [2, 15], [26, 11], [46, 2], [46, 40], [-44, 40]], CREAM, { ol: 'none', clip: id, cast: false }, 4);
  B.poly([[10, -40], [18, -40], [30, 30], [20, 34]], NAVY, { ol: 'none', clip: id, cast: false }, 3); B.ball(23, 4, 6, 6, GOLD, { cast: false }); // かたひも・金ボタン
  B.crease([[-38, 7], [-22, 12.4], [2, 15.4], [18, 13]], 1.3, -0.24, [id]); B.ink([[-22, -28], [-6, -32.4]], 7, '#ffffff', 0);
  // 小さな 足（たたむ・立つ）
  for (const x of [-10, 14]) { B.tube([[x, 25], [x - 2, 33 + (dn ? 4 : 0)], [x + (dn ? -2 : 5), 38 + (dn ? 6 : 0)]], [4.6, 4, 3.4], STEEL, { cast: false }); B.poly([[x - 8 + (dn ? 0 : 6), 44 + dn * 6], [x - 6 + (dn ? 0 : 6), 37 + dn * 6], [x + 3 + (dn ? 0 : 6), 36 + dn * 6], [x + 7 + (dn ? 0 : 6), 44 + dn * 6]], NAVY, { cast: false }, 3); }
  // 顔: 大きな 目・にっこり・小さな くちばしの ような 鼻
  const ey = -9, E1 = [[-24, 7.6], [-3, 9.4]];
  for (const [x, r] of E1) { if (drop) { const P = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU * 2, q = r * (0.1 + i / 24 * 0.86); P.push([x + Math.cos(a) * q, ey + Math.sin(a) * q]); } B.ball(x, ey, r + 0.8, r + 1, CREAM, { cast: false, ol: 'soft', bias: 0.3 }); B.ink(P, 4, '#4c5c8c', 0); }
    else if (S.shut || calm || dn) B.ink([[x - r * 0.84, ey - 1], [x, ey + 4], [x + r * 0.84, ey - 1]], 7, LINE);
    else { B.ball(x, ey, r + 0.6, r + 1.6, CREAM, { cast: false, bias: 0.3 }); B.dot(x - 1.6, ey + 0.8, r * 0.72, r * 0.84, '#3c5490'); B.dot(x - 1.6, ey + 1, r * 0.46, r * 0.58, LINE); B.dot(x - 1.6 - r * 0.26, ey - r * 0.36, r * 0.28, r * 0.32, '#ffffff'); B.dot(x - 1.6 + r * 0.3, ey + r * 0.4, r * 0.14, r * 0.14, '#ffffff'); }
    B.ink(drop || S.hurt ? [[x - 6, ey - r - 4], [x, ey - r - 6.6], [x + 6, ey - r - 4]] : [[x - 5.6, ey - r - 3.6], [x, ey - r - 5.2], [x + 5.6, ey - r - 3.6]], 5, '#8c4c2c'); }
  B.glow(-29, 3, 7, 4.6, '#ff6c60', 0.75); B.glow(8, 5, 8, 5, '#ff6c60', 0.75);
  const op = Math.max(S.open, hold ? 0.6 : 0); B.poly([[-22, 1], [-14, -4], [-7, 1.4], [-14, 5.4]], GOLD, { cast: false }, 3);
  if (drop || S.hurt) B.ball(-14, 13, 4.4, 5, MAW, { cast: false }); else if (op > 0.2 && !calm) { B.poly([[-25, 7.4], [-14, 9], [-2, 7.6], [-6, 14 + op * 5], [-14, 16 + op * 5], [-21, 14 + op * 5]], MAW, { cast: false }); B.ball(-14, 15 + op * 4, 5, 2.4, TON, { ol: 'none', clip: cv.cur, cast: false }); } else B.ink([[-23, 7.6], [-14, 12.4], [-4, 7.6]], 5, LINE);
  // 手前の 羽
  sail(B, 21, -14, -0.02 - fl * 0.26 + dn * 0.6, 1.04, 0);
  // 頭の 上の うでと、大きな つめ
  if (calm) { claw(B, -52, -8, -0.28, 0.86, 0.42); crane(B, [[2, -34], [-14, -58], [-46, -50], [-50, -16]], 5.6); }
  else if (hold) { crane(B, [[4, -34], [18, -62], [-6, -92], [-34, -92 + w]], 6.2); claw(B, -40, -86 + w, 0.04 + w * 0.02, 1.02, 0.1); }
  else if (drop || dn) { crane(B, [[6, -33], [30, -56], [60, -50], [70, -26]], 5.8); claw(B, 71, -20, -0.14 + Math.sin(T) * 0.05, 0.86, 1); }
  else { const cx = -58 - S.hit * 16 + S.wind * 16, cy = -62 + w * 1.6 + S.hit * 26 - S.wind * 16; crane(B, [[4, -34], [8, -66], [-22, -86 - S.wind * 8], [cx + 1, cy - 8]], 6.2); claw(B, cx, cy, 0.1 + w * 0.03 + S.hit * 0.3, 1.02, 0.55 + S.wind * 0.45 - S.hit * 0.4 + br * 0.06); }
  if (drop) { parcel(B, -4, -45, -0.08, 17, 12); parcel(B, -10, -68, 0.14, 13, 10, NAVY); parcel(B, -4, -86, -0.2, 9.4, 8); }
};
const wind = (g, S) => { const T = S.idle ? S.t : 0.3; for (let i = 0; i < 4; i++) { const q = (T + i / 4) % 1, x = 66 + (i % 2) * 14 - q * 10, y = -30 + (i % 2) * 7 + (i > 1 ? 4 : 0), a = Math.min(1, q * 4, (1 - q) * 4) * 0.7; g.line([[x - 14, y], [x, y - 2], [x + 14, y]], '#ffffff', a, 4); } };
const stars = (g, S) => { const T = S.idle ? S.t * TAU : 0.4; for (let i = 0; i < 5; i++) { const a = T + i * TAU / 5, x = -2 + Math.cos(a) * 40, y = -92 + Math.sin(a) * 9; g.line([[x - 4, y], [x + 4, y]], '#ffe070', 1, 5); g.line([[x, y - 4], [x, y + 4]], '#ffe070', 1, 5); } };
const box = { size: [112, 86], u: 2, pad: [8, 6], kind: 'swing' };
export const C17C_BOSS = { c17c_tsumamia: { ...box, paint: tsuma(), over: wind }, 'c17c_tsumamia~hold': { ...box, paint: tsuma('hold'), over: wind }, 'c17c_tsumamia~drop': { ...box, paint: tsuma('drop'), over: stars }, 'c17c_tsumamia~calm': { ...box, paint: tsuma('calm'), over: wind } };
