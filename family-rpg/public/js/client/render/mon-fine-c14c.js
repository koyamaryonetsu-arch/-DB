// 第147回 第4部 第3章 第3幕の 魔物 4ひき（仲間に なる。はじめから こまかい 絵）
//   c14c_m_water … そこぬけバケツ: 底の ぬけた 木の バケツ。取っ手が まゆ毛、ふちから しずく
//   c14c_m_bread … カチコチパン: 石みたいに 固く なった 丸パン。ひびが ほっぺの 線、頭に 粉
//   c14c_m_lamp  … ねぼけランタン: 火が 消えて うとうと。ガラスの 中に 半分 閉じた 目、ナイトキャップ
//   c14c_m_wind  … いとぎれダコ: 糸の 切れた 四角い たこ。しょんぼり 顔、長い しっぽ
//   ざひょうは 1ドット = 2マス（x 0 … まん中、y 0 … 足もと）
import { M6, shape, at, curve, ink, dot, lock, eye, blush, mix, mixC } from './mon-fine-kit.js';
import { gold, soft, crisp, pose, glow, eyes, twinkle, maw, smile } from './mon-fine-d3.js';
import { slab, lump, limb, ball, crack, folds } from './mon-fine-d2-kit.js';
import { big } from './mon-fine-bd.js';
import { texture } from './mon-fine-nushi-kit.js';
import { feet } from './mon-fine-c14a.js';

const TAU = Math.PI * 2, TH = [-0.44, -0.1, 0.26, 0.64, 0.92], calm = (S) => !S.wind && !S.hit;
const dye = (c) => soft([mixC(c, '#201038', 0.44), mixC(c, '#201038', 0.2), c, mixC(c, '#fff8e8', 0.26), mixC(c, '#fff8e8', 0.54), mixC(c, '#fff8e8', 0.84)], mixC(c, '#120a24', 0.7), TH);
const PLANK = soft(['#6a4020', '#8e5a30', '#b88048', '#dca668', '#f8d09a', '#fff2d8'], '#38200e', TH), PLANK2 = soft(['#5a3418', '#7a4a26', '#a06c3a', '#c49058', '#e8bc88', '#fff0d4'], '#301a0a', TH), HOOP = soft(['#3a4258', '#545e78', '#78849e', '#a2aec4', '#d4dcea', '#ffffff'], '#1c2130', TH), WATER = M6(['#1f6ab0', '#3088d0', '#4aacec', '#7accfa', '#b8e8ff', '#f4fcff'], '#123c68'), HOLE = M6(['#120c14', '#1e141c', '#2c1e26', '#3a2a32', '#4a3840', '#5c4850'], '#0a0608');
const STONE = soft(['#6e5846', '#90765e', '#b69a7c', '#d4bc9e', '#eedec6', '#fffaf0'], '#3c2e24', TH), POWDER = soft(['#c4bcc4', '#dcd6da', '#f0ecee', '#ffffff', '#ffffff', '#ffffff'], '#6a5e62', [-0.5, -0.18, 0.16, 0.5, 0.84]);
const BRASS = soft(['#7a4c1c', '#a0682a', '#c88c3c', '#e8b45c', '#ffdc94', '#fff8dc'], '#40260c', TH), GLASS = soft(['#4a5a7c', '#647698', '#8a9cbc', '#b0c0d8', '#d8e4f4', '#ffffff'], '#242e48', TH), CAP = dye('#5a6cc8'), CAP2 = soft(['#b8b0c8', '#d4cee0', '#ece8f2', '#ffffff', '#ffffff', '#ffffff'], '#5a5470', TH);
const PAPER = soft(['#c0a888', '#dcc8a6', '#f2e4c8', '#fff8e6', '#ffffff', '#ffffff'], '#6a5640', TH), CLO = ['#d8604c', '#4a86c8', '#ecb440', '#54ac84'].map(dye), BAMBOO = soft(['#8a7a34', '#ac9a48', '#ccbc68', '#e6da94', '#f8f2c4', '#ffffff'], '#4a4018', TH);
const drip = (g, x, y, q, r = 2) => { g.ell(x, y + q * 9, r * 0.8, r * 1.3, '#7accfa', 1 - q * q); g.ell(x - r * 0.2, y + q * 9 - r * 0.3, r * 0.26, r * 0.4, '#ffffff', 1 - q * q); };

// ───── そこぬけバケツ
function bucket(cv, S) {
  const U = pose(S, { h: 60, go: 8 }), dn = S.down, w = S.sway, a = w * 0.03 + S.wind * 0.2 - S.hit * 0.62 + S.hurt * 0.14 + dn * 0.9, c = U(S.hit * -3, -28 + dn * 9 - S.hit * 6), T = at(c[0], c[1], a, 1);
  // 足（しずくの 形の くつ）
  if (!dn) for (const d of [-1, 1]) { const f = [d * 9 - (d < 0 ? S.hit * 4 : -S.hit * 4), -1]; limb(cv, [T([d * 8, 17]), [f[0], f[1] - 4]], 2, PLANK2); lump(cv, [[f[0] - 7, 1], [f[0] - 5, -3.4], [f[0] + 1, -5], [f[0] + 4.6, -2.6], [f[0] + 4.6, 1]], HOOP, { k: 3 }); }
  // ぬけた 底: ぎざぎざの 板と くらい 中
  { const q = T([0, 20]); cv.part({ ol: 'line' }); cv.ell(q[0], q[1] + 1.6, 17, 6.4, HOLE, { rot: a }); cv.part({ ol: 'line' }); cv.poly(T.all([[-15, 18], [-10, 26], [-6, 20], [-2, 24], [2, 19]]), PLANK2, { n: [-0.1, 0.2] }); }
  // 体: たての 板 7まい と たが 2本
  const id = cv.part({ ol: 'line', cast: true }), p = T([-7, -8]); cv.poly(crisp([[-23, -19, 1], [23, -19, 1], [17.4, 18, 1], [13, 22, 1], [10, 17.6, 1], [5, 23.4, 1], [1, 18, 1], [-3, 24, 1], [-7, 19, 1], [-11, 23, 1], [-14, 18.4, 1], [-17.4, 18.6, 1]].map(([x, y, k]) => [...T([x, y]), k]), 5), PLANK, { n: 'sphere', sph: [p[0], p[1], 32, 38] }); texture(cv, id, 'fur', 0.2, { s: 1.6, a }); for (const x of [-0.72, -0.44, -0.15, 0.15, 0.44, 0.72]) { cv.crease(T.all([[x * 23, -19], [x * 17, 24]]), 0.6, -0.5, { parts: [id] }); cv.crease(T.all([[x * 23 + 1, -19], [x * 17 + 0.9, 24]]), 0.4, 0.2, { parts: [id] }); }
  for (const [y, r, h] of [[-11, 22.4, 5], [10, 19.4, 4]]) { const P = curve(T.all([[-r, y], [0, y + h], [r, y]]), 6); cv.part({ ol: 'line', cast: true }); cv.stroke(P, 2.3, HOOP); for (const x of [-0.7, 0.7]) ball(cv, T([x * r, y + h * 0.5]), 0.9, null, HOOP, { ol: 'soft', cast: false }); }
  // ふちと、のこった 水
  { const q = T([0, -20]); cv.part({ ol: 'line', cast: true }); cv.ell(q[0], q[1], 24.4, 6.4, PLANK2, { rot: a }); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1] - 0.2, 20.6, 4.3, HOLE, { rot: a }); cv.part({ ol: 'none', cast: false }); cv.ell(q[0], q[1] + 1.2, 16, 2.4, WATER, { rot: a }); for (const [x, y, l] of [[-17, -16, 5], [13, -15, 7], [19, -17, 4]]) { const e = T([x, y]); lock(cv, [e[0], e[1] - 1], [e[0], e[1] + l * 0.6], [e[0], e[1] + l], 1.8, WATER, { ol: 'soft', tip: 0.9, root: false }); } }
  // 顔と、まゆ毛の 取っ手
  const H = at(...T([-2, 1]), a, 1); eyes(cv, S, H, 7.4, 0.4, 7.6, 8.8, { iris: ['#1f5a8a', '#4aa4e0', '#dcf4ff'], lid: calm(S) ? 0.1 : 0, tilt: calm(S) ? -0.06 : 0.16 }); for (const d of [-1, 1]) blush(cv, ...H([d * 13, 6]), 3, 1.9, '#ff8a6a', 0.65); if (S.open > 0.25 || S.hit) maw(cv, H, 0, 6, 4, 5); else smile(cv, H([0, 7.4]), 3, '#38200e', 4);
  { const u = calm(S) ? 0 : 1.6, P = curve(T.all([[-23, -12], [-17, -13.4], [-10, -13 + u * 0.4 + S.breath * 0.4], [-2, -6 + u], [6, -13 + u * 0.4 + S.breath * 0.4], [15, -13.4], [23, -12]]), 6), n = P.length - 1; cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => 1.5 + Math.sin(i / n * Math.PI) * 0.7), HOOP); for (const d of [-1, 1]) ball(cv, T([d * 22.6, -13]), 2.6, null, HOOP); }
}
const bucketFx = (g, S) => { const x = S.wind * 5 - S.hit * 9; if (S.idle || S.wind) for (const [X, Y, p] of [[-4, -8, 0], [5, -7, 0.4], [18, -34, 0.7]]) drip(g, X + x, Y, (S.t + p) % 1); twinkle([[-28, -58, 2.4, 0.2, '#ffffff']])(g, S); if (S.hit) { for (let i = 0; i < 9; i++) { const q = 2.5 + i * 0.16, r = 32 + (i % 3) * 6; g.ell(-10 + Math.cos(q) * r, -34 + Math.sin(q) * r * 1.0, 3.4, 4.2, i % 2 ? '#e4f8ff' : '#7accfa', 0.95); } for (const k of [0, 1]) { const P = []; for (let i = 0; i <= 10; i++) { const q = -0.6 + i * 0.2 + k * 3.1; P.push([Math.cos(q) * 31 - 6, -26 + Math.sin(q) * 13]); } g.line(P, '#ffffff', 0.7, 4); } } };

// ───── カチコチパン
function hardbun(cv, S) {
  const U = pose(S, { h: 50, go: 11 }), dn = S.down, w = S.sway, a = w * 0.02 + S.wind * 0.16 - S.hit * 0.24 + S.hurt * 0.14 + dn * 0.16, c = U(0, -22 + dn * 5 - S.hit * 4), T = at(c[0], c[1], a, 1);
  for (const d of [-1, 1]) { const f = d * (9 + dn * 5) - (d < 0 ? S.hit * 6 : 0); lump(cv, [[f - 7, 0], [f - 6, -4], [f, -6], [f + 5, -4], [f + 6, 0]], STONE, { k: 3 }); }
  const id = cv.part({ ol: 'line', cast: true }), p = T([-8, -8]); cv.poly(shape(T.all([[0, -20], [14, -17.6], [24, -8], [26, 3], [21, 13], [9, 18], [-9, 18], [-21, 13], [-26, 3], [-24, -8], [-14, -17.6]]), 5), STONE, { n: 'sphere', sph: [p[0], p[1], 32, 26] }); texture(cv, id, 'fur', 0.14, { s: 2.6 }); { let v = 7; for (let i = 0; i < 26; i++) { v = (v * 73 + 41) % 997; const x = (v % 47) - 23, y = ((v * 7) % 33) - 15; if ((x / 25) ** 2 + (y / 17) ** 2 < 0.8) cv.crease([T([x - 0.6, y]), T([x + 0.6, y + 0.3])], 0.5, i % 3 ? -0.3 : 0.24, { parts: [id] }); } } // 石の つぶ
  // 十字の きれめ（パンの しるし）と ひび
  for (const l of [[[-10, -17], [-3, -12.6], [6, -13], [13, -16]], [[2, -20], [1, -13], [3, -8]]]) crack(cv, id, curve(T.all(l), 5), 1, 0.6); crack(cv, id, T.all([[25, -5], [20, -3], [21, 1], [17, 3]]), 0.7, 0.6); crack(cv, id, T.all([[-25, -6], [-21, -7], [-19, -11]]), 0.7, 0.6); crack(cv, id, T.all([[8, 18], [9, 14], [13, 13]]), 0.6, 0.6);
  // ほっぺの ひび（3本の 線）
  const H = at(...T([-2, 0]), a, 1); for (const d of [-1, 1]) { blush(cv, ...H([d * 15, 6]), 4, 2.4, '#ff8a5a', 0.7); for (const k of [-1, 0, 1]) crack(cv, id, H.all([[d * 15 + k * 2.6 + 0.8, 3.8], [d * 15 + k * 2.6 - 0.6, 6], [d * 15 + k * 2.6 + 0.2, 8]]), 0.55, 0.7); }
  // 頭の 粉
  { const q = cv.part({ ol: 'soft', clip: id, cast: true }); cv.poly(crisp([[-17, -22], [17, -22], [19, -13], [15, -9.6], [11, -12], [7, -7.6], [2, -11], [-3, -8], [-8, -12], [-12, -8.6], [-18, -12]].map((l) => T(l)), 5), POWDER, { n: 'sphere' }); texture(cv, q, 'fur', 0.08, { s: 2.6 }); for (const [x, y] of [[-15, -5.6], [12, -5], [18, -7], [-5, -4.8]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...T([x, y]), 1, 0.8, POWDER); } }
  eyes(cv, S, H, 6.8, 1, 7.4, 8.4, { iris: ['#4a2a14', '#94602c', '#ffe4b0'], lid: calm(S) ? 0.12 : 0.1, tilt: calm(S) ? 0.1 : 0.26 }); for (const d of [-1, 1]) ink(cv, H.all([[d * 3, -5.6 + (calm(S) ? 0 : 1.6)], [d * 10.6, -6.6]]), '#3c2e24', 8); if (S.open > 0.25 || S.hit) maw(cv, H, 0, 7, 3.6, 4.4); else ink(cv, H.all([[-3.4, 8.4], [3.4, 8.4]]), '#3c2e24', 6);
}
const bunFx = (g, S) => { const n = S.hit ? 7 : S.wind || S.hurt ? 4 : 2; for (let i = 0; i < n; i++) { const q = (S.t + i * 0.31) % 1, x = -20 + (i * 17 % 42) - S.hit * 10, r = 2.4 + q * 3.4; g.ell(x, -43 - q * 9, r, r * 0.8, '#ffffff', 0.7 * (1 - q), true); } if (S.hit) { for (const [x, y, r] of [[-38, -10, 8], [-30, -4, 9], [-42, -20, 6]]) g.ell(x, y, r, r * 0.76, '#fff8f0', 0.75, true); g.star(-38, -26, 8, '#fff2b0'); for (const k of [0, 1, 2]) g.line([[24 + k * 3, -34 + k * 9], [36 + k * 3, -34 + k * 9]], '#ffffff', 0.8, 4); } twinkle([[27, -44, 2.2, 0.5, '#ffffff']])(g, S); };

// ───── ねぼけランタン
function lantern(cv, S) {
  const U = pose(S, { h: 64, go: 7 }), dn = S.down, w = S.sway, nod = S.idle ? Math.sin(S.t * TAU) * 0.05 : 0, a = nod + 0.05 + S.wind * 0.12 - S.hit * 0.2 + S.hurt * 0.14 + dn * 0.3, c = U(0, -24 + dn * 6), T = at(c[0], c[1], a, 1);
  for (const d of [-1, 1]) { const f = d * (8 + dn * 4) - (d < 0 ? S.hit * 5 : 0); limb(cv, [T([d * 7, 16]), [f, -3]], 1.7, BRASS); lump(cv, [[f - 6, 0], [f - 5, -3.4], [f, -4.8], [f + 4.6, -3], [f + 5, 0]], CAP, { k: 3 }); }
  // 持ち手（せなか）
  { const P = curve(T.all([[16, -13], [25, -10], [27, 2], [18, 9]]), 6); cv.part({ ol: 'line' }); cv.stroke(P, 1.8, BRASS); }
  // 上と 下の わく・ガラス
  slab(cv, T.all([[-15, 12], [15, 12], [18, 19.4], [-18, 19.4]]), BRASS, { r: 1.6, bw: 1.8 }); slab(cv, T.all([[-19, 18], [19, 18], [18, 21.6], [-18, 21.6]]), BRASS, { r: 1, bw: 1.2 });
  const id = cv.part({ ol: 'line', cast: true }), p = T([-6, -8]); cv.poly(shape(T.all([[-13, -15], [-19, -4], [-18.6, 6], [-13, 13], [13, 13], [18.6, 6], [19, -4], [13, -15]]), 6), GLASS, { n: 'sphere', sph: [p[0], p[1], 25, 23] });
  { const q = T([0, 7]); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(q[0], q[1] + 4, 16, 7, M6(['#3a4868', '#465678', '#566888', '#6a7c9c', '#8494b4', '#a4b4d0'])); limb(cv, T.all([[0, 13], [0, 9.6]]), 0.8, HOLE, { ol: 'none', cast: false }); if (S.hit || S.wind) { glow(cv, id)(T([0, 5]), 13, 11, '#ffc048', 0.5 + S.hit * 0.3); ball(cv, T([0, 9]), 2.2, 3, M6(['#e87a20', '#f8a030', '#ffc850', '#ffe890', '#fffbe0', '#ffffff']), { ol: 'none', cast: false }); } }
  cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve(T.all([[-14, -8], [-16, 0], [-14, 7]]), 5), 1.7, M6(['#e4eef8', '#f0f6fc', '#ffffff', '#ffffff', '#ffffff', '#ffffff']), { n: [0, 0] }); for (const x of [-1, 1]) { const P = curve(T.all([[x * 12, -15], [x * 18.6, -3], [x * 12.6, 13]]), 5); cv.part({ ol: 'line', cast: false }); cv.stroke(P, 1.1, BRASS); }
  // 半分 閉じた 目（ガラスの 中）
  const H = at(...T([-1, -2]), a, 1); if (S.hurt) eyes(cv, S, H, 6.6, 0, 7.4, 8, { iris: ['#7a4a10', '#d89a30', '#ffeaa8'] }); else for (const d of [-1, 1]) { const q = H([d * 6.6, 0]); if (S.shut) ink(cv, curve([[q[0] - 4, q[1]], [q[0], q[1] + 2.4], [q[0] + 4, q[1]]], 5), '#242e48', 6); else eye(cv, q[0], q[1], 8.4, 8.6, { side: d, iris: ['#7a4a10', '#d89a30', '#ffeaa8'], lid: S.hit ? 0.3 : S.wind ? 0.4 : 0.58, tilt: -0.1, pupil: 'round', pr: 0.5, look: [d * -0.3, 0.4], ir: 0.88, bold: true }); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 11.4, 5.4]), 3, 1.8, '#ff9ab0', 0.7); if (S.idle && !S.shut) { cv.part({ ol: 'soft', cast: false }); const o = 1.6 + Math.max(0, S.breath) * 1; cv.ell(...H([0, 7]), o, o * 1.1, M6(['#4a1828', '#6a2838', '#8a3a4c', '#b05a6a', '#d88890', '#ffc0c0'])); } else if (S.open > 0.25 || S.hit) maw(cv, H, 0, 5, 3.2, 4); else smile(cv, H([0, 6.4]), 2.2, '#242e48', 4);
  // ナイトキャップ
  { const K = at(...T([0, -15]), a, 1), q = cv.part({ ol: 'line', cast: true }), dx = w * 1.6 + S.hit * 7; cv.poly(crisp([[-15, 1, 1], [-13, -9], [-4, -18], [8, -21], [19 + dx, -17], [25 + dx, -7, 1], [17 + dx * 0.6, -10], [13, -5], [15, 1, 1], [0, 4]].map(([x, y, k]) => [...K([x, y]), k]), 5), CAP, { n: 'sphere' }); for (const [x, y, r] of [[-6, -7, 2], [5, -11, 2.2], [15, -14, 1.7], [4, -2.4, 1.6]]) { cv.part({ ol: 'none', clip: q, cast: false }); cv.ell(...K([x, y]), r, r * 0.9, CAP2); } folds(cv, q, [[K([12, -19]), K([10, -13]), K([12, -6])]], 0.6); limb(cv, curve(K.all([[-16, 0.6], [0, 4], [16, 0.6]]), 6), 2.7, CAP2); const b = K([25 + dx, -5]); for (let i = 0; i < 6; i++) ball(cv, [b[0] + Math.cos(i * 1.05) * 2.2, b[1] + Math.sin(i * 1.05) * 2], 2.2, null, CAP2, { ol: 'soft' }); ball(cv, b, 2.6, null, CAP2, { ol: 'none' }); }
  { const s = T([-17, 6]), h = [s[0] - 4 - S.hit * 9, s[1] + 7 - S.wind * 14 - S.hit * 9]; limb(cv, [s, h], 1.8, BRASS); ball(cv, h, 2.5, null, CAP2); }
}
const lampFx = (g, S) => { if (S.idle) { const q = S.t % 1, r = 2.4 + q * 2.6; g.ell(-10 - q * 3, -27 - q * 5, r, r, '#dff0ff', 0.6 * Math.sin(q * Math.PI)); for (let i = 0; i < 2; i++) { const u = (S.t + i / 2) % 1, x = 26 + u * 6, y = -52 - u * 12, k = 1.8 + u * 1.6; g.line([[x - k, y - k], [x + k, y - k], [x - k, y + k], [x + k, y + k]], '#ffffff', Math.sin(u * Math.PI), 4); } } if (S.wind || S.hit) g.ell(-S.hit * 8, -22, 26, 21, '#ffc048', 0.2 + S.hit * 0.14, true); if (S.hit) { for (let i = 0; i < 7; i++) g.star(-28 - (i * 7 % 17), -44 + i * 6, 3.4 + (i % 3), i % 2 ? '#ffb040' : '#fff0a0'); } twinkle([[-28, -62, 2.4, 0.2, '#ffffff']])(g, S); };

// ───── いとぎれダコ
function kite(cv, S) {
  const dn = S.down, w = S.sway, w2 = S.sway2, y0 = -46 - S.breath * 2 - S.wind * 7 + S.hit * 11 + dn * 21, x0 = S.wind * 7 - S.hit * 12 + S.hurt * 5, a = 0.05 + w * 0.05 + S.wind * 0.26 - S.hit * 0.62 + S.hurt * 0.18 + dn * 0.1, T = at(x0, y0, a, 1);
  // 長い しっぽ 2本（リボン つき）
  for (const d of [1, -1]) { const s = T([d * 11, 20]), k = S.hit, P = curve([s, [s[0] + d * 5 + w * 2 + k * 10, s[1] + 9 - k * 8], [s[0] + (d > 0 ? 8 : -3) - w2 * 3 + k * 20, s[1] + 17 * (1 - dn * 0.6) - k * 14], [s[0] + (d > 0 ? 24 : -12) + w * 3 + k * 16, Math.min(-1.5, s[1] + 26 * (1 - dn * 0.8) - k * 17)]], 7), n = P.length - 1; limb(cv, P, P.map((_, i) => mix(1.5, 0.9, i / n)), PAPER); for (const [j, i] of [[0, 6], [1, 12], [2, 18]]) { const q = P[Math.min(n, i)], m = CLO[(j + (d > 0 ? 1 : 2)) % 4]; for (const e of [-1, 1]) { cv.part({ ol: 'line', cast: true }); cv.poly(crisp([[q[0], q[1], 1], [q[0] + e * 5.4, q[1] - 3.4, 1], [q[0] + e * 4.6, q[1]], [q[0] + e * 5.4, q[1] + 3.4, 1]], 3), m, { n: 'bevel', bw: 1 }); } ball(cv, q, 1.3, null, m, { cast: false }); } }
  // 切れた 糸
  { const s = T([0, 4]), P = curve([s, [s[0] - 13 - w, s[1] + 13], [s[0] - 10 + w * 2, s[1] + 22], [s[0] - 17 + w * 2, s[1] + 25]], 6); cv.part({ ol: 'none', cast: false }); cv.stroke(P, 0.7, PAPER); const e = P[P.length - 1]; for (const q of [-0.5, 0.2, 0.9]) { cv.part({ ol: 'none', cast: false }); cv.stroke([e, [e[0] - Math.cos(q) * 4, e[1] + Math.sin(q) * 4]], 0.45, PAPER); } }
  // 四角い 紙（すこし たわむ）
  const id = cv.part({ ol: 'line', cast: true }), p = T([-8, -9]); cv.poly(crisp([[-23, -23, 1], [0, -21 - S.breath * 0.4], [23, -23, 1], [21, 0], [22, 21, 1], [0, 19.4], [-22, 21, 1], [-21, 0]].map(([x, y, k]) => [...T([x, y]), k]), 6), PAPER, { n: 'sphere', sph: [p[0], p[1], 36, 36] }); texture(cv, id, 'fur', 0.07, { s: 2.8 });
  for (const [pts, m] of [[[[-26, -26], [26, -26], [23, -13], [0, -10.4], [-23, -13]], 0], [[[-24, 13], [0, 11.6], [24, 13], [24, 25], [-24, 25]], 1]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(crisp(T.all(pts), 4), CLO[m], { n: [-0.12, -0.24] }); } { cv.part({ ol: 'soft', clip: id, cast: false }); const q = T([0, -17]); cv.ell(q[0], q[1], 4.4, 4, CLO[2]); } for (const x of [-15, -5, 5, 15]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...T([x, 16.6]), 1.6, 1.5, PAPER); }
  { const e = cv.part({ ol: 'soft', clip: id, cast: true }); cv.poly(T.all([[12, 1], [20, -1], [21, 8], [13, 9]]), CLO[3], { n: [-0.12, -0.24] }); void e; for (const [x, y, X, Y] of [[11, 3, 13.6, 3.4], [11.6, 6.6, 14, 6.4], [15, -1.4, 15.4, 1.4], [16, 7, 16.4, 10]]) ink(cv, T.all([[x, y], [X, Y]]), '#6a5640', 4); } // つぎあて
  // 竹の ほね
  for (const l of [[[-26, -26], [26, 24]], [[26, -26], [-26, 24]]]) { cv.crease(curve(T.all([l[0], [0, -1], l[1]]), 5), 0.8, 0.2, { parts: [id] }); } for (const [x, y, X, Y] of [[-23, -23, -27, -27], [23, -23, 27, -27], [22, 21, 26, 25], [-22, 21, -26, 25]]) limb(cv, T.all([[x, y], [X, Y]]), 1.3, BAMBOO);
  // しょんぼり 顔
  const H = at(...T([-1, 0]), a, 1); eyes(cv, S, H, 7.6, 0, 8.4, 9.4, { iris: ['#22506a', '#4aa4c0', '#dcf8ff'], lid: calm(S) ? 0.28 : 0.08, tilt: calm(S) ? -0.24 : 0.2, look: calm(S) ? [0, 0.5] : [-0.3, 0] }); for (const d of [-1, 1]) { blush(cv, ...H([d * 13.4, 6]), 3, 1.9, '#ff9a8a', 0.7); ink(cv, curve(H.all([[d * 4, calm(S) ? -8.4 : -5.6], [d * 8, -7.4], [d * 12.4, calm(S) ? -4.8 : -8.4]]), 4), '#6a3a30', 6); } if (S.open > 0.25 || S.hit) maw(cv, H, 0, 5.6, 3.4, 4.2); else ink(cv, curve(H.all([[-3, 8.4], [0, 6.4], [3, 8.4]]), 5), '#5a3428', 5);
}
const kiteFx = (g, S) => { twinkle([[-32, -74, 2.4, 0.2, '#ffffff']])(g, S); if (S.wind) for (const [x, y] of [[36, -66], [40, -44]]) g.line(curve([[x + 9, y], [x, y - 1], [x - 5, y - 5], [x - 1, y - 8]], 6), '#d8fff6', 0.9, 4); if (S.hit) { for (let k = 0; k < 3; k++) { const P = []; for (let i = 0; i <= 14; i++) { const q = i * 0.36 + k * 2; P.push([-34 + Math.cos(q) * (13 - k * 2.4), -10 - k * 8 + Math.sin(q) * 3.6]); } g.line(P, k % 2 ? '#ffffff' : '#b8f4e8', 0.85, 4); } for (const k of [0, 1, 2]) g.line([[22 + k * 6, -74 + k * 8], [32 + k * 6, -84 + k * 8]], '#ffffff', 0.8, 4); } };

const sh = (w, a = 0.36) => (g) => g.ell(0, 0.2, w, 2, '#141022', a, true);
export const C14C = {
  c14c_m_water: big([38, 34], 1, { pad: [8, 4], kind: 'cast', paint: feet(bucket), under: sh(20), over: bucketFx }),
  c14c_m_bread: big([36, 28], 1, { pad: [8, 6], kind: 'dash', paint: feet(hardbun), under: sh(20), over: bunFx }),
  c14c_m_lamp: big([36, 36], 1, { pad: [8, 5], kind: 'cast', paint: feet(lantern), under: sh(18), over: lampFx }),
  c14c_m_wind: big([38, 40], 1, { pad: [9, 6], kind: 'dash', paint: feet(kite), under: sh(17, 0.28), over: kiteFx }),
};
