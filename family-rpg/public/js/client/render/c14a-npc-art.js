// 第140回 第4部 第3章 第1幕「霧の向こう」の 人の 絵: 谷の子 オワン（c14a_owan）・笛吹きフエフキン（c14a_piper_npc）
// ※ ネタバレ注意（docs/plan-part4.md の 15・16）
// はじめから こまかい 絵（res 8。魔物の こまかい 絵と おなじ どうぐ mon-fine-kit.js で かく）
//   名前: <ID>            … ふつうの 顔（4方向 × 2コマ）
//         <ID>_odoroku / _warau / _sabishii / _gaman … おどろく・笑う・さびしい・がまんする（おなじく 4方向 × 2コマ）
//         <ID>_face ・ <ID>_face_odoroku / _face_warau / _face_sabishii … 台本の 大きい 顔（showMon の 'npc:<名前>' で 出す。40×40ドット）
//   オワンの 足もとの 影は 絵には ない。地図に 立たせる 時は shadow: false（役者 spawnActor）・deco（人）で 影を 出さない
import { MonCanvas, thicken, M6, tone, shape, at, curve, mirror, lock, eye, ink, dot, blush, mix, starPts } from './mon-fine-kit.js';
import { Painter } from './pixel.js';
import { soft, crisp, star, gold, maw } from './mon-fine-d3.js';
import { slab, lump, limb, ball, folds } from './mon-fine-d2-kit.js';
import { texture } from './mon-fine-nushi-kit.js';

const SKIN = soft(['#c08468', '#dca488', '#f4c8a8', '#ffe2c8', '#fff4e4', '#ffffff'], '#6a3c30', [-0.5, -0.18, 0.16, 0.54, 0.88]), HAIR = soft(['#1c141c', '#2c202c', '#40303c', '#5a4650', '#806872', '#c0a8ac'], '#120a12', [-0.44, -0.06, 0.34, 0.72, 0.94]), APRON = soft(['#b0a290', '#d2c6b2', '#eee6d6', '#fffaf0', '#ffffff', '#ffffff'], '#5a4c40', [-0.5, -0.16, 0.18, 0.54, 0.88]), SMOCK = soft(['#2c5470', '#3e7090', '#5692b0', '#78b4cc', '#acd8e6', '#ecfaff'], '#1a3044'), CLOTH = M6(['#a8b4d0', '#cdd6e8', '#eef2fa', '#ffffff', '#ffffff', '#ffffff'], '#4c5878'), STRIPE = M6(['#2c58a0', '#3c70c4', '#5490e4', '#7cb0f8', '#b8d8ff', '#ffffff'], '#1c3460'), WOOD = soft(['#7a4a24', '#a06a38', '#c88e52', '#e8b478', '#fbd8a4', '#fff4dc'], '#44260f'), CHINA = soft(['#8a90b4', '#b4bcd8', '#dce2f0', '#f6f8fc', '#ffffff', '#ffffff'], '#3c4468', [-0.5, -0.18, 0.16, 0.5, 0.84]);
const LINE = '#4a2630';
export const C14A_MOODS = ['', 'odoroku', 'warau', 'sabishii', 'gaman']; // gaman … なきたいのを がまんする（第146回）

// ───── 目・口・まゆ（2人で つかう）─────
export function faceBits(cv, H, side, mood, o) {
  const hold = mood === 'gaman' || mood === 'kodomo'; // kodomo … 王が 子どもの 顔に もどる（なきそうで、わらって いる。第147回）
  const s = H.s, two = side ? [-1] : [-1, 1], ex = side ? -4.6 : 0;
  for (const d of two) {
    const p = H([ex + (side ? 0 : d * o.ex), o.ey]), w = o.ew * s * (side ? 0.8 : 1) * (mood === 'odoroku' ? 1.12 : 1), h = o.eh * s * (mood === 'odoroku' ? 1.14 : 1), z = Math.max(4, Math.round(3.4 * s));
    if (mood === 'warau') ink(cv, curve([[p[0] - w * 0.5, p[1] + h * 0.16], [p[0], p[1] - h * 0.26], [p[0] + w * 0.5, p[1] + h * 0.16]], 6), o.line, z + 1);
    else eye(cv, p[0], p[1], w, h, { side: side ? 1 : d, iris: o.iris, lid: (mood === 'odoroku' || hold ? 0.02 : mood === 'sabishii' ? 0.24 : o.lid), tilt: mood === 'sabishii' ? -0.2 : hold ? -0.12 : o.tilt, pupil: 'round', pr: mood === 'odoroku' ? 0.36 : 0.52, look: side ? [-0.3, 0] : mood === 'sabishii' ? [0, 0.34] : [0, 0.05], ir: mood === 'odoroku' ? 0.74 : 0.9, bold: true });
    if (o.spark && s > 1.05 && mood !== 'warau') { const q = mood === 'sabishii' ? 0.12 : 0; cv.part({ ol: 'none', cast: false }); dot(cv, p[0] - w * 0.2, p[1] + h * (q - 0.2), w * 0.15, h * 0.13, '#ffffff'); dot(cv, p[0] + w * 0.16, p[1] + h * (q + 0.2), w * 0.08, h * 0.07, '#ffffff'); }
    if (hold) { cv.part({ ol: 'none', cast: false }); if (s > 1.05) { dot(cv, p[0] + w * 0.04, p[1] + h * 0.27, w * 0.3, h * 0.08, '#d8f2ff'); dot(cv, p[0] - w * 0.2, p[1] + h * 0.3, w * 0.12, h * 0.06, '#ffffff'); } dot(cv, p[0] + (side ? 1 : d) * w * 0.4, p[1] + h * 0.4, w * 0.13, h * 0.13, '#9adcff'); if (s > 1.05) dot(cv, p[0] + (side ? 1 : d) * w * 0.38, p[1] + h * 0.37, w * 0.05, h * 0.05, '#ffffff'); } // 目に たまった なみだ（こぼさない）
    // まゆ
    const by = o.by - (mood === 'odoroku' ? 1.7 : mood === 'warau' ? 0.6 : 0), k = mood === 'sabishii' || hold ? (hold ? 1.9 : 1.5) : o.bt; ink(cv, curve([H([ex + (side ? 2.4 : d * (o.ex - 2.2)), by - k]), H([ex + (side ? 0 : d * o.ex), by - 0.5]), H([ex + (side ? -2.2 : d * (o.ex + 2.4)), by + k * 0.8])], 4), o.brow, z);
    if (mood === 'sabishii' && s > 2 && d === -1) { const q = H([ex + (side ? 0 : d * (o.ex + 1.4)), o.ey + o.eh * 0.62]); cv.part({ ol: 'none', cast: false }); dot(cv, q[0], q[1], 0.7 * s, 0.9 * s, '#8ad0ff'); dot(cv, q[0] - 0.2 * s, q[1] - 0.2 * s, 0.26 * s, 0.3 * s, '#ffffff'); }
  }
  for (const d of two) blush(cv, ...H([ex + (side ? 1.6 : d * (o.ex + 1.8)), o.ey + o.eh * 0.62]), 2 * s, 1.2 * s, '#ff8a90', mood === 'warau' || hold ? 0.8 : 0.55);
  const m = [side ? -6.6 : o.mx || 0, o.my], z = Math.max(3, Math.round(2.8 * s));
  if (mood === 'odoroku') { cv.part({ ol: 'soft', cast: false }); cv.ell(...H(m), 1.1 * s, 1.5 * s, M6(['#5a1828', '#7a2438', '#a03a4c', '#c85a68', '#e88890', '#ffc0c0'], '#3a0c18')); } else if (mood === 'warau') maw(cv, H, m[0] + (side ? 1 : 0), m[1] - 0.8, side ? 1.8 : 2.4, 2.7); else if (mood === 'gaman') { ink(cv, curve(H.all([[m[0] - 2.4, m[1] + 0.8], [m[0] - 1.3, m[1] - 0.1], [m[0], m[1] + 0.3], [m[0] + 1.3, m[1] - 0.1], [m[0] + 2.4, m[1] + 0.8]]), 8), o.line, z + 1); if (s > 1.6) ink(cv, curve(H.all([[m[0] - 1.1, m[1] + 2.3], [m[0], m[1] + 2.7], [m[0] + 1.1, m[1] + 2.3]]), 4), '#d8907a', z - 2); } else ink(cv, curve(H.all(mood === 'sabishii' ? [[m[0] - 1.5, m[1] + 0.8], [m[0], m[1]], [m[0] + 1.5, m[1] + 0.8]] : [[m[0] - 1.6, m[1] - 0.2], [m[0], m[1] + 0.6], [m[0] + 1.6, m[1] - 0.2]]), 4), o.line, z);
}

// ───── オワン: おかっぱ・大きな エプロン・木の おさじの かんざし。手には お皿と みがく 布
function owanHead(cv, H, dir, mood, w) {
  const side = dir === 'left', back = dir === 'up', C = (l, n = 4) => crisp(l.map(([x, y, c]) => [...H([x, y]), c]), n), sp = H([-3, -4]), S0 = { n: 'sphere', sph: [sp[0], sp[1], 14 * H.s, 13 * H.s] }, hairTex = (id) => { if (H.s > 1.6) texture(cv, id, 'fur', 0.2, { s: 1.6 / H.s * 1.5 }); };
  // うしろの かみ
  { const id = cv.part({ ol: 'line' }); cv.poly(C(side ? [[-5, -11.6], [3, -12.8], [10, -9], [12.4, -1], [12.4 + w * 0.3, 8.6, 1], [6, 9.6], [0, 8.4], [-3, 0]] : [[0, -12.8], [8, -11], [12.4, -3], [13 + w * 0.3, 8.8, 1], [6, 9.4], [0, 8.6], [-6, 9.4], [-13 + w * 0.3, 8.8, 1], [-12.4, -3], [-8, -11]], 5), HAIR, S0); hairTex(id); if (back) { for (const x of [-7, -2.4, 2.4, 7]) cv.crease(curve(H.all([[x * 0.4, -10], [x, -1], [x * 1.16, 8]]), 4), 0.4 * H.s, -0.24, { parts: [id] }); { const P = curve(H.all([[-9.6, -4], [-5, -7.6], [1, -8.4]]), 5); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 0.7 * H.s * Math.sin((i + 0.6) / P.length * Math.PI)), M6(['#806872', '#9a828a', '#b8a0a4', '#d8c4c4', '#f0e4e0', '#ffffff'])); } } }
  if (!back) {
    cv.part({ ol: 'soft', cast: true }); const c = H([-2, 0]); cv.poly(shape(H.all(side ? [[-9.6, -4], [-10, 1], [-10.8, 2.6], [-9.4, 3.8], [-8, 7.6], [-3, 9.4], [3, 7.6], [5, 0], [3, -8], [-6, -9]] : mirror([[0, -9], [7, -8], [10, -1], [9, 4.4], [5, 8.4], [0, 9.8]])), 4), SKIN, { n: 'sphere', sph: [c[0], c[1], 13 * H.s, 12 * H.s] }); if (H.s > 1.6 && !side) { ink(cv, H.all([[-0.5, 3.2], [0.4, 3.4]]), '#c08468', 5); }
    faceBits(cv, H, side, mood, { ex: 4.7, ey: 0.6, ew: 5.5, eh: 7.2, spark: true, lid: 0.06, tilt: -0.02, iris: ['#5a2e1c', '#a8643c', '#f0c08c'], line: LINE, brow: '#40303c', by: -4.6, bt: 0.2, my: 6 });
    // まえがみ（まっすぐ）と よこの かみ
    { const id = cv.part({ ol: 'line', cast: true }); cv.poly(C(side ? [[-10.6, -3.4, 1], [-10.8, -7], [-7, -11.6], [2, -12.8], [9, -9], [11, -2], [9.6, 7.6, 1], [4.4, 8.4, 1], [3.6, 0], [2, -3.6, 1], [-2, -3.2, 1], [-3, -4.4], [-6.6, -3.2, 1], [-7.4, -4.2]] : [[-12.6, 7.6, 1], [-12.2, -3], [-8, -11], [0, -12.8], [8, -11], [12.2, -3], [12.6, 7.6, 1], [9.6, 7, 1], [9.4, 0], [8.4, -3.2, 1], [5, -2.8, 1], [4.4, -4], [1.4, -2.7, 1], [0.6, -4], [-2.6, -2.7, 1], [-3.4, -4], [-6.4, -2.9, 1], [-8.4, -3.2], [-9.4, 0], [-9.6, 7, 1]], 3), HAIR, S0); hairTex(id); const P = curve(H.all(side ? [[-8, -7.4], [-3, -9.2], [3, -9]] : [[-8.4, -6.4], [-4, -8.8], [2.4, -9.2]]), 5); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, P.map((_, i) => 0.85 * H.s * Math.sin((i + 0.6) / P.length * Math.PI)), M6(['#806872', '#9a828a', '#b8a0a4', '#d8c4c4', '#f0e4e0', '#ffffff'])); }
  }
  // 木の おさじの かんざし
  { const T = at(...H(side ? [5, -8] : back ? [-7, -8] : [8, -8.4]), side ? 0.9 : back ? -0.8 : 0.8, H.s * 0.84); limb(cv, T.all([[0, 4], [0, -3]]), 0.66 * H.s, WOOD); ball(cv, T([0, -4.8]), 1.5 * H.s, 2.1 * H.s, WOOD, { rot: T.rot }); }
}
function owan(cv, dir, f, mood) {
  const side = dir === 'left', back = dir === 'up', b = f ? 0.8 : 0, w = f ? 1 : -1, st = f ? 1 : -1;
  // 足（はだしに ぞうり）
  for (const d of [1, -1]) { const x = side ? d * st * 2.6 + 0.6 : d * 3.4, y = -1.6 - (side ? 0 : Math.max(0, d * st) * 1.2); limb(cv, [[x * 0.8, -7], [x, y - 1]], 1.7, SKIN); lump(cv, [[x - (side ? 3.6 : 2.6), y + 1.4], [x - 2.4, y - 0.8], [x + 2, y - 0.8], [x + 2.6, y + 1.4]], WOOD, { k: 3 }); }
  // うわっぱり・エプロン
  { const id = cv.part({ ol: 'line' }); cv.poly(shape(side ? [[-3.6, -17 + b], [-6.2, -9], [-6.6, -4.4], [0, -3.4], [6.8, -4.4], [5.8, -10], [3.6, -17 + b]] : [[-4.4, -17 + b], [-7.4, -9], [-8, -4.2], [0, -3.2], [8, -4.2], [7.4, -9], [4.4, -17 + b]], 4), SMOCK, { n: 'sphere' }); folds(cv, id, back ? [[[-3, -8], [-4, -4]], [[3, -8], [4, -4]]] : [], 0.4); }
  if (back) { for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.stroke([[d * 4, -16 + b], [d * 1, -10 + b]], 1.1, APRON); lock(cv, [0, -9.6 + b], [d * 3.4, -11.6 + b], [d * 5.4, -8.6 + b], 1.9, APRON, { ol: 'line', tip: 0.5, root: false }); lock(cv, [0, -9.4 + b], [d * 1.4, -7], [d * 2.2 + w * 0.3, -4.4], 1.3, APRON, { ol: 'line', tip: 0.6, root: false }); } ball(cv, [0, -9.6 + b], 1.3, 1.2, APRON); } else {
    const x = side ? -2 : 0, id = cv.part({ ol: 'line', cast: true }); cv.poly(shape(side ? [[-3.4, -15.4 + b], [-7, -10], [-7.6, -3.4], [-2, -2.4], [3.4, -3.2], [2.4, -10], [0.6, -15 + b]] : [[-3.6, -15.6 + b], [-6.2, -10.4], [-7, -3.2], [0, -2], [7, -3.2], [6.2, -10.4], [3.6, -15.6 + b]], 4), APRON, { n: 'sphere' }); // おわんの しるし
    const q = [x - (side ? 0.8 : 0), -8 + b * 0.5]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[q[0] - 2.8, q[1] - 1], [q[0] + 2.8, q[1] - 1], [q[0] + 1.6, q[1] + 1.6], [q[0] - 1.6, q[1] + 1.6]], 3), STRIPE, { n: [0, 0] }); cv.crease([[-6.6, -4.4], [0, -3.4], [6.6, -4.4]], 0.4, -0.16, { parts: [id] }); }
  // うで: お皿と 布
  const by = b * 0.8; if (back) for (const d of [-1, 1]) limb(cv, [[d * 5.4, -14.6 + by], [d * 8, -10 + by]], [2.4, 2], SMOCK); else {
    const L = side ? [-8.4, -10.6 + by] : [-3.4, -10.6 + by + (f ? 0.7 : 0)], P = side ? [-11.4, -11.6 + by] : [1.8, -11.6 + by]; if (!side) for (const d of [1, -1]) limb(cv, [[d * 5.4, -14.4 + by], [d * 7.8, -11.4 + by], [d * 5, -10 + by]], [2.4, 2.3, 1.7], SMOCK); else limb(cv, [[1, -14 + by], [-1.6, -10 + by], [-6, -10.4 + by]], [2.4, 2.2, 1.7], SMOCK);
    ball(cv, [P[0] + (side ? 0 : 2), P[1]], side ? 2 : 4.4, side ? 4.4 : 4.2, CHINA); { const id = cv.cur; cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(P[0] + (side ? 0 : 2), P[1], side ? 1.1 : 2.8, side ? 2.8 : 2.6, M6(['#c8d0e4', '#d8dff0', '#e8edf8', '#f4f7fd', '#ffffff', '#ffffff']), { bulge: -0.4 }); if (!side) for (let i = 0; i < 6; i++) dot(cv, P[0] + 2 + Math.cos(i * 1.05) * 3.5, P[1] + Math.sin(i * 1.05) * 3.3, 0.45, 0.45, '#5490e4'); }
    ball(cv, [side ? -8 : 5.4, -9.4 + by], 1.5, null, SKIN); const C = [L[0] + (side ? -1 : 0.4), L[1] - 0.6]; { const id = cv.part({ ol: 'line', cast: true }); cv.poly(shape([[C[0] - 2.4, C[1] - 1.6], [C[0] + 2, C[1] - 2], [C[0] + 2.6, C[1] + 1.6], [C[0] + 1 + w * 0.3, C[1] + 5], [C[0] - 2.6 + w * 0.3, C[1] + 4.4]], 3), CLOTH, { n: 'sphere' }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[C[0] - 4, C[1] + 2.8], [C[0] + 4, C[1] + 3.2]], 0.55, STRIPE); } ball(cv, [C[0] - 0.4, C[1] - 0.2], 1.5, null, SKIN); }
  owanHead(cv, at(side ? -0.6 : 0, -24.4 + b, 0, 0.98), dir, mood, w);
}
function owanBust(cv, mood) {
  { const id = cv.part({ ol: 'line' }); cv.poly(shape([[-12, -26], [-27, -18], [-33, -1], [33, -1], [27, -18], [12, -26]], 5), SMOCK, { n: 'sphere' }); folds(cv, id, [[[-22, -16], [-25, -8], [-26, -1]], [[22, -16], [25, -8], [26, -1]]], 0.8); const a = cv.part({ ol: 'line', cast: true }); cv.poly(shape([[-11, -23], [-16, -10], [-18, 0], [18, 0], [16, -10], [11, -23], [0, -19.6]], 5), APRON, { n: 'sphere' }); cv.part({ ol: 'soft', clip: a, cast: false }); cv.poly(shape([[-7, -10], [7, -10], [4.6, -2.6], [-4.6, -2.6]], 4), STRIPE, { n: 'sphere' }); limb(cv, [[0, -27], [0, -21]], 6, SKIN, { root: true }); for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: true }); cv.stroke([[d * 14, -24], [d * 2, -16.6]], 2.6, SMOCK); } }
  owanHead(cv, at(0, -47, mood === 'sabishii' ? 0.05 : mood === 'warau' ? -0.05 : 0, 2.42), 'down', mood, 0);
}

// ───── フエフキン: 赤と 黄色の 長い コート、五線の えりまき、まがった 高い ぼうし、木の 笛
const RED = soft(['#6e1420', '#94202a', '#c03434', '#e2544a', '#ff8c78', '#ffd8c8'], '#3c0a14', [-0.44, -0.1, 0.28, 0.66, 0.93]), YEL = soft(['#a4680e', '#cc8c18', '#f0b42c', '#ffd050', '#ffe894', '#fffadc'], '#54340a', [-0.44, -0.1, 0.28, 0.66, 0.93]), PSKIN = soft(['#b07a5c', '#d49c78', '#f0c09c', '#ffdcbc', '#fff0dc', '#ffffff'], '#5c3424'), DARK = M6(['#1c1828', '#2a2438', '#3c344e', '#544a6a', '#807498', '#c0b6d4'], '#0e0a18'), HAIRB = soft(['#2a1c34', '#40304e', '#5c486c', '#7e688e', '#b09cc0', '#e8dcf0'], '#180e20'), WHEAT = M6(['#a8741c', '#cc942c', '#ecb848', '#ffd674', '#fff0b4', '#ffffff'], '#5c3c10'), GREEN = M6(['#1c6a4a', '#2c8c62', '#48b484', '#74d8a8', '#b4f4d4', '#f0fff8'], '#0e3826');
function pipHead(cv, H, dir, mood, w) {
  const side = dir === 'left', back = dir === 'up', s = H.s, L = (l) => H.all(l), C = (l, n = 4) => crisp(l.map(([x, y, c]) => [...H([x, y]), c]), n);
  for (const [x, X, Y] of side ? [[6, 15, 13], [3, 9, 17], [8, 18, 5]] : back ? [[-6, -10, 15], [6, 10, 15], [0, 0, 18], [-8, -15, 8], [8, 15, 8]] : [[8, 15, 11], [-8, -15, 11], [9, 17, 3], [-9, -17, 3]]) lock(cv, H([x, 0]), H([mix(x, X, 0.6), Y * 0.5]), H([X + w * 0.6, Y]), 3.8 * s, HAIRB, { ol: 'line', tip: 0.16, root: false });
  if (back) { const id = cv.part({ ol: 'line' }); cv.poly(shape(L(mirror([[0, -12], [9, -11], [10.6, -2], [8, 8], [0, 11]])), 4), HAIRB, { n: 'sphere' }); for (const x of [-5, 0, 5]) cv.crease(L([[x * 0.7, -6], [x, 9]]), 0.4 * s, -0.26, { parts: [id] }); } else {
    cv.part({ ol: 'line', cast: true }); const c = H([-2, -3]); cv.poly(C(side ? [[-7, -11], [-8.6, -4], [-8, 4], [-6.4, 10], [-3.4, 14.6], [2, 12], [7, 4], [8, -4], [5, -11]] : [[-9, -11], [-10.6, -3], [-9.4, 5], [-5, 11.6], [0, 15.6], [5, 11.6], [9.4, 5], [10.6, -3], [9, -11]], 5), PSKIN, { n: 'sphere', sph: [c[0], c[1], 13 * s, 17 * s] }); if (side) ball(cv, H([4, 0]), 2.2 * s, 3.2 * s, PSKIN); else for (const d of [-1, 1]) ball(cv, H([d * 10.6, 0]), 2.2 * s, 3.2 * s, PSKIN);
    faceBits(cv, H, side, mood, { ex: 4.6, ey: -2.4, ew: 6.6, eh: 6.2, lid: 0.28, spark: true, tilt: 0.1, iris: ['#1a6a5a', '#3ac8a0', '#d8fff0'], line: '#3a1826', brow: '#40304e', by: -7.6, bt: -0.3, my: 10.4 });
    // はな・くるんと した ひげ（さびしい 時は 下がる）
    cv.part({ ol: 'line', cast: true }); cv.poly(C(side ? [[-7, -3], [-9.6, 1], [-16.4, 3.8, 1], [-9.4, 5.6], [-5.6, 4.4]] : [[-1.4, -2.6], [-2.6, 1.6], [-3.6, 5], [0, 6.6], [2.8, 5], [1.6, 1], [1, -2.6]], 4), PSKIN, { n: 'sphere' }); const dr = mood === 'sabishii' ? 5 : 0; for (const d of side ? [-1] : [-1, 1]) { const x0 = side ? -6.6 : 0, P = curve(L(side ? [[x0, 7], [x0 - 4, 9], [x0 - 8, 7 + dr], [x0 - 7.6, 3.8 + dr], [x0 - 5.4, 4.6 + dr]] : [[d * 0.8, 7.4], [d * 5.4, 8.8], [d * 9.6, 6.4 + dr], [d * 9, 3 + dr], [d * 6.4, 3.8 + dr]]), 5), n = P.length - 1; cv.part({ ol: 'line', cast: false }); cv.stroke(P, P.map((_, i) => mix(1.5, 0.6, i / n) * s), HAIRB); } }
  // ぼうし
  { const id = cv.part({ ol: 'line', cast: true }), m = back ? [YEL, RED] : [RED, YEL], q = side ? 1 : 1; cv.poly(C([[-12, -9], [-11, -20], [-7, -31], [2 + w * 0.3, -38], [15 + w * 0.8, -40, 1], [13, -33], [12, -24], [12.4, -9], [0, -6]], 5), m[0], { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(L([[1 * q, -4], [3, -20], [6, -33], [15, -44], [20, -30], [17, -4]]), 4), m[1], { n: 'sphere' }); cv.part({ ol: 'line', cast: true }); cv.poly(shape(L([[-17, -9.4], [-14, -13], [0, -10.4], [14, -13], [17.4, -9.6], [13, -6.4], [0, -4], [-13, -6]]), 5), DARK, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve(L([[-12.6, -13.4], [0, -11], [12.6, -13.4]]), 5), 1.5 * s, gold); ball(cv, H([15 + w * 0.8, -40.6]), 2.9 * s, null, gold); if (!back) for (const [k, mt] of [[0, WHEAT], [1, STRIPE], [2, GREEN]]) lock(cv, H([-9 + k * 1.4, -12]), H([-18 + k * 3 - w * 0.4, -20 - k * 4]), H([-22 + k * 6 - w * 0.8, -28 - k * 5]), 3 * s, mt, { ol: 'line', tip: 0.2, root: false }); }
}
const staffLines = (cv, P, w, z) => { for (const k of [-0.6, -0.2, 0.2, 0.6]) ink(cv, P.map(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x - (b[1] - a[1]) / l * w * k, y + (b[0] - a[0]) / l * w * k]; }), '#4a4258', z); };
function piperNpc(cv, dir, f, mood) {
  const side = dir === 'left', back = dir === 'up', b = f ? 0.7 : 0, w = f ? 1 : -1, m = back ? [YEL, RED] : [RED, YEL], y = (v) => v + b * Math.min(1, -v / 30);
  for (const d of [1, -1]) { const x = side ? d * w * 3.6 : d * 3.4, up = side ? 0 : Math.max(0, d * w) * 1.4; limb(cv, [[x * 0.6, -18], [x, -3.4 - up]], [2.2, 1.6], d < 0 ? m[1] : m[0]); cv.part({ ol: 'line', cast: true }); cv.poly(crisp(side ? [[x + 2.4, -up], [x + 2.4, -3 - up], [x - 1, -3.6 - up], [x - 5, -2 - up], [x - 7.4, -5 - up, 1], [x - 6.4, -up]] : [[x - 2.4, -up], [x - 2.2, -3.4 - up], [x + 2.2, -3.4 - up], [x + 2.4, -up]], 3), DARK, { n: 'sphere' }); }
  // コート
  for (const d of [1, -1]) { const id = cv.part({ ol: 'line' }), k = side ? 0.86 : 1; cv.poly(crisp([[0.4 * d, y(-33)], [d * 5.6 * k, y(-32)], [d * 5 * k, y(-23)], [d * 8.6 * k + w * 0.4, -8, 1], [d * 5 * k + w * 0.4, -9.6], [d * 2.4 * k + w * 0.4, -7, 1], [0.2 * d, -14]].map((p) => p), 4), d < 0 ? m[0] : m[1], { n: 'sphere' }); const q = [d * 5.4 * k + w * 0.3, -11.6]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(starPts(q[0], q[1], 1.2, 0.46, 0.2), d < 0 ? m[1] : m[0], { n: [0, 0] }); }
  slab(cv, [[-5.2, y(-22.6)], [5.2, y(-22.6)], [5.4, y(-20.4)], [-5.4, y(-20.4)]], DARK, { r: 0.6, bw: 0.6 }); if (!back) { ball(cv, [side ? -4 : 0, y(-21.5)], 1.4, null, gold); for (let i = 0; i < 3; i++) dot(cv, side ? -4.4 : -1.6, y(-30 + i * 2.6), 0.6, 0.6, '#2a2438'); lump(cv, [[2.6, y(-20)], [1.8, y(-16.6)], [4, y(-14.6)], [6.2, y(-16.6)], [5.4, y(-20)]], WOOD, { k: 3 }); }
  // うで・笛（右手に さげて いる）
  const arm = (d) => { const h = side ? [d < 0 ? -5 - w * 1.4 : 4 + w, y(-17)] : [d * 9, y(-17.4)]; limb(cv, [[d * (side ? 1.4 : 5), y(-31)], [side ? h[0] * 0.7 + 1 : d * 8.6, y(-24)], h], [2.4, 2.2, 2.6], d < 0 ? m[1] : m[0]); ball(cv, h, 1.7, null, PSKIN); return h; };
  arm(side ? 1 : back ? 1 : -1); { const h = arm(side || !back ? (side ? -1 : 1) : -1), T = at(h[0], h[1], side ? 0.5 : back ? 0.2 : -0.24, 1); limb(cv, T.all([[0, -5], [0, 8]]), [0.9, 1.3], WOOD); for (const q of [-2.6, 3.4]) { cv.part({ ol: 'soft', cast: false }); cv.stroke(T.all([[-1.3, q], [1.3, q]]), 0.7, gold); } cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-1.4, 7], [1.4, 7], [2.6, 10], [-2.6, 10]]), 3), gold, { n: 'sphere' }); ball(cv, h, 1.7, null, PSKIN); }
  // えりまき
  const LIN = CLOTH, P = curve(back ? [[3, y(-33)], [6, y(-28)], [5 + w * 0.6, y(-20)]] : side ? [[3, y(-33)], [8, y(-31)], [11 + w * 0.8, y(-25)]] : [[4, y(-33)], [8, y(-29)], [8.6 + w * 0.6, y(-23)]], 5); cv.part({ ol: 'line', cast: true }); cv.stroke(P, P.map((_, i) => mix(1.6, 2.5, i / (P.length - 1))), LIN); staffLines(cv, P, 2, 1); { const N = curve([[-5.6, y(-33.6)], [0, y(-31.6)], [5.6, y(-33.6)]], 5); cv.part({ ol: 'line', cast: true }); cv.stroke(N, 2.2, LIN); staffLines(cv, N, 2.2, 1); }
  pipHead(cv, at(side ? -0.6 : 0, y(-41), 0, 0.56), dir, mood, w);
}
function piperBust(cv, mood) {
  for (const d of [1, -1]) { const id = cv.part({ ol: 'line' }); cv.poly(shape([[0, -20], [d * 14, -18], [d * 27, -11], [d * 31, -1], [0, -1]], 5), d < 0 ? RED : YEL, { n: 'sphere' }); folds(cv, id, [[[d * 20, -11], [d * 22, -6], [d * 22, -1]]], 0.8); } for (const y of [-9, -3]) { ball(cv, [-3.4, y], 1.9, 1.6, DARK, { ol: 'soft' }); ink(cv, [[-1.8, y], [-1.8, y - 4]], '#2a2438', 4); }
  { const P = curve([[-16, -21], [-6, -14], [6, -14], [16, -21]], 7); cv.part({ ol: 'line', cast: true }); cv.stroke(P, 6, CLOTH); staffLines(cv, P, 6, 2); const Q = curve([[13, -17], [21, -11], [23, -2]], 6); cv.part({ ol: 'line', cast: true }); cv.stroke(Q, 5, CLOTH); staffLines(cv, Q, 5, 2); dot(cv, 20.6, -9, 1.6, 1.2, '#2a2438'); ink(cv, [[22, -9], [22, -13]], '#2a2438', 4); }
  pipHead(cv, at(-2, -34, mood === 'sabishii' ? 0.06 : mood === 'warau' ? -0.06 : -0.02, 1.06), 'down', mood, 0);
}

// 絵 → ペインター（すきとおる ふちは 切る。3D の 人の 絵も おなじ）
export function render(size, k, fn) {
  const u = 2 * k, W = Math.round((size[0] + 2) * u / 2) * 2, H = Math.round((size[1] + 2) * u), cv = new MonCanvas(W, H, u); if (k !== 1) cv.zoom(k, 0, 0); fn(cv);
  const m = thicken(cv.finish({ cast: 0.7 })), p = new Painter(m.w, m.h), memo = new Map(), px = new Uint32Array(m.rgba.buffer); p.res = m.w / (size[0] + 2);
  for (let i = 0; i < px.length; i++) { const v = px[i]; if ((v >>> 24) < 128) continue; const c = v & 0xffffff; let s = memo.get(c); if (!s) memo.set(c, s = `#${(((c & 255) << 16) | (c & 0xff00) | (c >> 16)).toString(16).padStart(6, '0')}`); p.px[i] = s; }
  return p;
}
const WHO = { c14a_owan: { size: [20, 19], paint: owan, bust: owanBust }, c14a_piper_npc: { size: [22, 32], paint: piperNpc, bust: piperBust } };
// kind → 絵。へんじの done は もう できあがった 絵（chars.js の paintSpecial が そのまま つかう）
export function paintC14aSpecial(kind, dir, f) {
  if (!kind.startsWith('c14a_')) return null;
  for (const id of Object.keys(WHO)) {
    if (kind !== id && !kind.startsWith(`${id}_`)) continue;
    const l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face', mood = (face ? l[1] : l[0]) || '', o = WHO[id];
    if (!C14A_MOODS.includes(mood)) return null;
    if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
    const p = render(o.size, 1, (cv) => o.paint(cv, dir === 'right' ? 'left' : dir, f % 2, mood)); return { done: dir === 'right' ? p.flipX() : p };
  }
  return null;
}
export const C14A_SPECIALS = Object.keys(WHO).flatMap((id) => C14A_MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`]));
void [tone, star];
