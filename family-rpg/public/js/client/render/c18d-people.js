// 第6部 第1章 第4幕の 人の 動き ※ ネタバレ注意
//   トワ c18c_towa_ kago rei kagorei fukai kabe hizatsuki tatenai nemuru・クガ c18b_kuga_ kago suna・セト c18b_seto_ nabe kesu kie・ハルカ c18a_haruka_ uku harisasu
import { kit, renderNpc } from './c15-buddy-art.js';
import { figure, V, LG, WHO18B, lantern, stand } from './c18b-npc-art.js';
import { C as TC, SUMI } from './c18c-towa-art.js';
import { harukaFigure, HARUKA_K, kiteTail } from './c18a-npc-art.js';
import { CANV, so } from './c18b-heads.js';
import { backStitch } from './c18a-stitch.js';
import { FOLK18D, FOLK18D_MOODS } from './c18d-folk-art.js';
const RICE = so(['#a8a498', '#c8c4b6', '#e0ddd0', '#f2f0e6', '#fdfcf6', '#ffffff'], '#57524a'), KOGE = so(['#4a3222', '#64462e', '#845f3e', '#a47c54', '#c49c70', '#e4c498'], '#2c1c14');
export const nigiri = (K, x, y, a = 0, k = 1) => { const T = K.sub(x, y, a, k); T.poly([[0, -3], [2.9, 1.2], [2.2, 2.6], [-2.2, 2.6], [-2.9, 1.2]], RICE, { cast: true }, 4); T.poly([[-2.6, 1.4], [2.6, 1.4], [2.2, 2.7], [-2.2, 2.7]], KOGE, { cast: false, ol: 'none' }, 2); };
// すわった まま ねむる トワ（帆の 上。手に 握り飯）。よこ
export function towaNemuru(K0, dir = 'left', f = 0, S = {}) {
  const v = dir === 'up' ? 'b' : V[dir], b = f ? 0.4 : 0, K = K0.sub(0, 0, 0, TC.hk), s = { ...S, w: 0, sit: 1, mood: 'tojiru' };
  if (v === 's') return figure(K, TC, 'towa', { v, S: s, hip: [3, -5], lean: -0.1, hd: [-1.6, 2 + b, -0.34], arms: [[[-1.4, -11.4], [-7.4, -8.6], { grip: 1 }], [[-3, -11], [-8.6, -8]]], legs: [[[-9, -8.4], [-3.4, -0.6]], [[-10.6, -8], [-6, 0]]], lap: (Q) => { const id = Q.poly([[7, -6], [7.4, -1], [2, 0.6], [-9.6, 0.6], [-13.4, -2], [-12.6, -6.4], [-8, -8.8], [0, -8.4]], SUMI, { cast: true }, 4); Q.crease([[-9, -7], [-10, -4], [-8, -1]], 0.8, -0.26, [id]); Q.poly([[-0.6, -8.6], [-7.6, -9.2], [-12.4, -6.2], [-12, -3.4], [-5, -2.6], [0, -5]], CANV, { cast: true }, 3); }, top: (Q) => nigiri(Q, -9, -10.4, -0.1) });
  return figure(K, TC, 'towa', { v, S: s, hip: [0, -5], hd: [v === 'b' ? 0 : -0.6, 2.4 + b, v === 'b' ? 0 : -0.1], arms: [[[-9, -11.4], [-2.4, -7.4]], [[9, -11.4], [2.4, -7.2]]], legs: LG.f.map(([k, h]) => [[k[0] * 1.2, -4], [h[0] * 1.2, 0]]), hf: 1, lap: (Q) => { Q.poly([[-6, -7], [6, -7], [11, -3.6], [9.6, 0.4], [0, 1.2], [-9.6, 0.4], [-11, -3.6]], SUMI, { cast: true }, 4); if (v === 'f') Q.poly([[-4.4, -8], [4.4, -8], [7.6, -4], [6, -0.8], [0, 0], [-6, -0.8], [-7.6, -4]], CANV, { cast: true }, 3); }, top: v === 'f' ? (Q) => nigiri(Q, 0, -9.6) : undefined });
}

const { sin, cos } = Math;
const BASK = so(['#5c4430', '#7a5c3e', '#9a7a52', '#ba9a6c', '#d8bc90', '#f2dcb4'], '#30221c'), STRP = so(['#4a3024', '#684634', '#886248', '#a88264', '#c8a688', '#e8ccb0'], '#281a18'), IRN = so(['#30343e', '#4c525e', '#747c88', '#a4acb4', '#d4dadc', '#ffffff'], '#1c1e28'), SANDC = so(['#c8b898', '#dccfb4', '#ece2cc', '#f8f2e2', '#ffffff', '#ffffff'], '#8a7a62'), WD = so(['#4a3024', '#684430', '#8a5e3e', '#aa7c52', '#c89e70', '#e8c89c'], '#2a1a18');
// ───── 大きな かご ─────  布が かぶせて ある。v … むき。原点は こし（figure の 足もと）
function kago(K, v, w = 0, k = 1) {
  const s = v === 's', T = s ? K.sub(9.4, -25, 0.1, k) : K.sub(0, v === 'b' ? -24 : -28, 0, k), W = s ? 7 : 10;
  const id = T.poly([[-W, -9], [W, -9], [W * 1.04, -2], [W * 0.84, 9], [W * 0.5, 11], [-W * 0.5, 11], [-W * 0.84, 9], [-W * 1.04, -2]], BASK, { cast: true, sph: [-W * 0.3, -2, W * 1.6, 16] }, 3);
  for (let r = 0; r < 5; r++) { const y = -5 + r * 3.4, q = W * (1.02 - r * 0.045); T.crease([[-q, y], [0, y + 1], [q, y]], 0.6, -0.3, [id]); for (let i = -4; i <= 4; i++) { const x = (i + (r % 2) * 0.5) / 4.4 * q; T.crease([[x, y - 2.6], [x, y - 0.6]], 0.5, i % 2 ? -0.26 : 0.18, [id]); } }
  const c = T.poly([[-W - 1.2, -6.4, 1], [-W - 0.6, -10], [-W * 0.6, -13 - w * 0.4], [0, -14 - w * 0.3], [W * 0.6, -12.6 + w * 0.4], [W + 0.6, -10], [W + 1.2, -6.4, 1], [W * 0.6, -5], [W * 0.2, -6.4, 1], [-W * 0.3, -4.6], [-W * 0.6, -6.2, 1]], CANV, { cast: true, sph: [-W * 0.3, -11, W * 1.7, 8] }, 4); T.crease([[-W * 0.6, -11.4], [-W * 0.4, -8], [-W * 0.7, -6.4]], 0.7, -0.26, [c]); T.crease([[W * 0.3, -12.4], [W * 0.4, -9], [W * 0.2, -7]], 0.7, -0.26, [c]); T.tube([[-W - 0.4, -7.4], [0, -6.4], [W + 0.4, -7.4]], 0.6, STRP, { cast: false });
}
const straps = (K, v, lean = 0) => { if (v === 'f') for (const d of [-1, 1]) K.tube([[d * 4.4, -34.6], [d * 4.8, -29], [d * 5.6, -23.6]], 1, STRP, { cast: false }); if (v === 's') { const T = K.sub(0, -20, lean); T.tube([[1.4, -14.6], [-2.8, -11.4], [-2.4, -6], [2.4, -3.2]], 1, STRP, { cast: false }); } };
// かごを 背負って 歩く（少し 前へ かがむ・歩はば 小さく）
function kagoWalk(who, C) { return (K0, dir, f, S) => {
  const K = K0.sub(0, 0, 0, C.hk), v = V[dir], y = f ? 0.6 : 0, w = f ? 1 : -1, s = { ...S, w, pen: 1 }, wd = C.ar[0] + 3.2, wf = wd + 1.6;
  if (v === 's') return figure(K, C, who, { v, S: s, hip: [-0.6, -20 + y], lean: -0.2 - C.st * 0.6, hd: [-0.6, 0.4, 0.1], pre: (Q) => kago(Q.sub(0, y), 's', w), arms: [[[-1.8, -26.4 + y], [-5.6, -29.6 + y], { grip: 1 }], [[-4, -26 + y], [-7.4, -29 + y], { grip: 1 }]], legs: f ? [[[0.6, -10.8], [4, -0.6], 0.3], [[-3.4, -11], [-4.2, 0]]] : [[[-2.6, -10.4], [-2, 0]], [[1, -10.6], [2.6, 0]]], lap: (Q) => straps(Q, 's', -0.2 - C.st * 0.6) });
  const legs = f ? [[[-3.1, -11.4], [-3.1, -1.4]], [[3.1, -10.4], [3.2, 0]]] : [[[-3.1, -10.4], [-3.2, 0]], [[3.1, -11.4], [3.1, -1.4]]];
  if (v === 'f') return figure(K, C, who, { v, S: s, hip: [0, -20 + y], hd: [0, 0.8, 0], pre: (Q) => kago(Q.sub(0, y - 1), 'f', w), arms: [[[-wf - 0.6, -26 + y], [-4.4, -29.4 + y], { grip: 1 }], [[wf + 0.6, -26 + y], [4.4, -29.4 + y], { grip: 1 }]], legs, lap: (Q) => straps(Q.sub(0, y), 'f') });
  return figure(K, C, who, { v, S: s, hip: [0, -20 + y], hd: [0, 0.8, 0], arms: [[[-wf, -26 + y], [-wd, -30 + y]], [[wf, -26 + y], [wd, -30 + y]]], legs, top: (Q) => kago(Q.sub(0, y), 'b', w) });
}; }
// 礼。e … 深さ（0 立って いる・1 ふつう・1.35 深い）・kg … かごを 背負った まま。いつも おなじ 形
// 礼の 時の すそ: 体は たおれても、すそは 真下へ たれる
const sukaS = (Q, x, e) => { const id = Q.poly([[x - 4.4, -21.4], [x - 5, -14], [x - 5.6, -4.2], [x + 5.4, -4], [x + 6.2 + e, -13], [x + 5 + e, -20.6], [x + 1, -23.4]], SUMI, { cast: true }, 4); for (const q of [-1.6, 2.6]) Q.crease([[x + q, -18], [x + q * 1.2, -11], [x + q * 1.3, -5.6]], 0.8, -0.26, [id]); const a = Q.poly([[x - 4.6, -21], [x - 5.4, -14], [x - 6, -9], [x + 0.2, -8.6], [x + 0.6, -15], [x + 0.4, -21]], CANV, { cast: true }, 2); Q.poly([[x - 4.8, -17], [x - 1.8, -16.8], [x - 1.6, -13], [x - 5, -13.2]], CANV, { clip: a, cast: false, bias: -0.1 }, 0); backStitch(Q, [[x - 5.6, -10.4], [x, -10.2]], 5); };
export function towaRei(K0, dir, e, S = {}, kg = 0) {
  const K = K0.sub(0, 0, 0, TC.hk), v = V[dir], C = TC, s = { ...S, w: 0, down: 1, mood: S.mood || (e > 0.4 ? 'tojiru' : '') }, a = 0.06 + e * 0.78;
  if (v === 's') { const c = cos(a), q = sin(a), p = (x, y) => [1.6 + x * c + y * q, -20 - x * q + y * c]; return figure(K, C, 'towa', { v, S: { ...s, sit: 1 }, hip: [1.6 * e, -20], lean: -a, hd: [-0.6 * e, 1.4 * e, -a * 0.8], pre: kg ? (Q) => { const T = Q.sub(1.6 * e, -20, -a); kago(T.sub(0, 20), 's', 0, 0.96); } : undefined, arms: [[p(0.4, -6), p(-4.6, -3.6 + e)], [p(1.6, -6), p(-4.4, -2.4 + e)]], legs: [[[-0.6, -10.4], [-1, 0]], [[1.8, -10.4], [2, 0]]], lap: (Q) => { sukaS(Q, 1.6 * e, e); if (kg) straps(Q.sub(1.6 * e, 0), 's', -a); } }); }
  const y = e * 6.4, wd = C.ar[0] + 3.2, up = v === 'b'; return figure(K, C, 'towa', { v, S: s, hd: [0, up ? y * 1.5 : y, 0], arms: up ? [[[-wd - 1.6, -26], [-wd + 1, -22]], [[wd + 1.6, -26], [wd - 1, -22]]] : [[[-wd - 1.6, -26 + e], [-1.6, -22]], [[wd + 1.6, -26 + e], [1.4, -22.8]]], legs: LG.f, pre: kg && !up ? (Q) => kago(Q.sub(0, -1 + e * 3), 'f') : undefined, lap: kg && !up ? (Q) => straps(Q, 'f') : undefined, top: kg && up ? (Q) => kago(Q.sub(0, e * 2), 'b') : undefined });
}
// 壁に 手を つく（壁は 画面の 奥か、向いて いる 側）
function kabe(K0, dir, f, S) {
  const K = K0.sub(0, 0, 0, TC.hk), v = V[dir], b = f ? 0.5 : 0, s = { ...S, w: 0, down: 1, look: [-0.2, 0.7] };
  if (v === 's') return figure(K, TC, 'towa', { v, S: s, hip: [2.6, -19.6 + b], lean: -0.24, hd: [-0.4, 1.4 + b, -0.2], arms: [[[-2.4, -24 + b], [-1.4, -18.6 + b]], [[-7.6, -26.6 + b], [-15.4, -33], { a: -1.2 }]], legs: [[[-0.6, -10.4], [-1.4, 0]], [[3, -10], [6, 0]]] });
  if (v === 'b') return figure(K, TC, 'towa', { v, S: s, hip: [0.6, -19.6 + b], hd: [-0.8, 2.4 + b, -0.06], arms: [[[-9.4, -29], [-8.6, -36.6], { a: -1.5 }], [[8.8, -25], [7.4, -19]]], legs: LG.f, up: 1 });
  return figure(K, TC, 'towa', { v, S: s, hip: [0.6, -19.6 + b], hd: [-0.8, 1.6 + b, -0.06], arms: [[[-10.4, -29], [-13.4, -34.6], { a: -1.7 }], [[8.8, -25], [6.4, -19.4]]], legs: LG.f });
}
// ひざを つく。tate … 立ちかけて、立てない（コマ1で 少し 上がって、また もどる）
const skirtS = (Q, hx, hy, kx) => { const id = Q.poly([[hx + 3.6, hy - 1.4], [hx + 7, -4], [hx + 9, 0.6], [kx + 2, 0.8], [kx - 3.2, -0.6], [kx - 3.4, -5.6], [kx + 1, hy - 0.4], [hx - 3, hy - 2.6]], SUMI, { cast: true }, 4); Q.crease([[kx + 2, hy], [kx, -4], [kx + 1, -1]], 0.8, -0.26, [id]); Q.crease([[hx + 1, hy + 1], [hx + 3, -4], [hx + 5, -0.6]], 0.8, -0.26, [id]); const a = Q.poly([[hx - 2, hy - 2.6], [kx + 1.6, hy - 0.8], [kx - 3.6, -5.8], [kx - 3.4, -1.6], [kx + 2, -1.4], [hx - 1, hy + 3]], CANV, { cast: true }, 3); Q.crease([[hx - 3, hy], [kx, -3]], 0.6, -0.24, [a]); };
function hizatsuki(K0, dir, f, S, tate = 0) {
  const K = K0.sub(0, 0, 0, TC.hk), v = V[dir], u = tate && f ? 1 : 0, b = !tate && f ? 0.4 : 0, s = { ...S, w: 0, sit: 1, down: 1, look: [-0.2, 0.8] };
  if (v === 's') { const hy = -10.4 - u * 3; return figure(K, TC, 'towa', { v, S: s, hip: [3, hy], lean: tate ? -0.42 + u * 0.06 : -0.14, hd: [-0.8, 1 + b, tate ? -0.24 : -0.2], arms: tate ? [[[-3.6, hy - 6], [-6.6, -11.4 - u], { a: 1.6 }], [[-5.4, hy - 5.4], [-8.4, -11.2 - u], { a: 1.6 }]] : [[[-1.6, hy - 6], [-6.6, -9.4]], [[-3.4, hy - 6], [-8, -9]]], legs: null, lap: (Q) => { if (tate) { Q.poly([[-9.6, -2.4], [-6, -2.4], [-6, 0.4], [-12, 0.4], [-11.4, -1.4]], SUMI, { cast: true }, 2); } skirtS(Q, 3, hy, tate ? -6 : -5); if (tate) { const id = Q.poly([[1.4, hy - 2], [-6, -13.4], [-10, -11.4], [-10, -3], [-6, -2.6], [-3.6, -8]], SUMI, { cast: true }, 4); Q.crease([[-8, -11], [-8.4, -6], [-8, -3]], 0.8, -0.26, [id]); } } }); }
  const hy = -10 - u * 2.4, F = v === 'f'; return figure(K, TC, 'towa', { v, S: s, hip: [0, hy], hd: [0, F ? 1.4 + b : 2, 0], arms: F ? [[[-9.4, hy - 6], [-4, -8.6 - u]], [[9.4, hy - 6], [4, -8.4 - u]]] : [[[-9, hy - 6], [-6, -8]], [[9, hy - 6], [6, -8]]], legs: null, hf: F ? 1 : 0, lap: (Q) => { const id = Q.poly([[-5, hy - 2], [5, hy - 2], [9.4, -5], [10, 0.4], [4, 1], [0, 0], [-4, 1], [-10, 0.4], [-9.4, -5]], SUMI, { cast: true }, 4); Q.crease([[0, hy + 2], [0.4, -4], [0, -0.6]], 0.8, -0.3, [id]); if (F) Q.poly([[-4.4, hy - 2], [4.4, hy - 2], [7, -5], [6.4, -1.4], [0, -0.8], [-6.4, -1.4], [-7, -5]], CANV, { cast: true }, 3); } });
}
// クガ: 砂を 落とす（ひざの 下を 手で はらう。砂が 落ちる）
function suna(K0, dir, f, S) {
  const C = WHO18B.kuga, K = K0.sub(0, 0, 0, C.hk), v = V[dir], u = f ? 1 : 0, s = { ...S, w: 0, pen: 1, down: 1, look: [-0.2, 0.8] }, dust = (Q, x) => { for (let i = 0; i < 6; i++) Q.dot(x + sin(i * 2.4) * 2.6 - u, -7 + i * 1.3 + u * 1.4, 0.42, 0.4, i % 2 ? '#f8f2e2' : '#dccfb4'); };
  if (v === 's') return figure(K, C, 'kuga', { v, S: s, hip: [2.4, -18.4], lean: -0.86, hd: [-0.8, 1.2, 0.24], arms: [[[-6.6, -18.6], [-5.6 + u * 1.4, -11.4 + u * 2.6], { a: 1.8 }], [[-9, -18], [-5, -14], { a: 1.6 }]], legs: [[[-2.4, -10.4], [-1.6, 0]], [[3, -10.4], [4, 0]]], top: (Q) => dust(Q, -5) });
  const wd = C.ar[0] + 3.2, F = v === 'f'; return figure(K, C, 'kuga', { v, S: s, hip: [0, -18.4], hd: [0, F ? 7 : 9, 0], arms: [[[-wd - 2.4, -21], [-4.6, -11.6 + u * 2.6], { a: 1.7 }], [[wd + 2, -21], [4, -13]]], legs: LG.f.map(([k, h]) => [[k[0] * 1.2, -9.8], [h[0] * 1.2, 0]]), top: F ? (Q) => dust(Q, -4.6) : undefined });
}
// セト: なべの 前（しゃくしで まぜる）
function nabe(K0, dir, f, S) {
  const C = WHO18B.seto, K = K0.sub(0, 0, 0, C.hk), v = dir === 'up' ? 'b' : V[dir], u = f ? 1 : -1, s = { ...S, w: 0, down: 1, look: [-0.2, 0.7] }, pot = (Q, x, y) => { for (const d of [-1, 1]) Q.tube([[x + d * 4.6, y + 7], [x + d * 6, y + 12.4]], 0.8, IRN, { cast: false }); Q.poly([[x - 5, y + 12.8], [x - 3, y + 9.6], [x - 1.4, y + 11.6], [x + 0.4, y + 8.6 - u * 0.5], [x + 2, y + 11.4], [x + 3.6, y + 9.8], [x + 5, y + 12.8]], FIRE, { cast: false, ol: 'none', n: 'flat', bias: -0.5 }, 2); Q.poly([[x - 8, y - 1], [x + 8, y - 1], [x + 7.4, y + 5], [x + 4, y + 8], [x - 4, y + 8], [x - 7.4, y + 5]], IRN, { cast: true, sph: [x - 2, y + 2, 12, 10], bias: -0.1 }, 3); Q.ball(x, y - 1, 8.4, 2.2, IRN, { cast: false, bias: 0.16 }); Q.ball(x, y - 0.8, 6.8, 1.5, STEW, { cast: false, ol: 'soft' }); Q.glow(x - 1, y - 6 - u, 3, 4, '#ffffff', 0.26); Q.glow(x + 2, y - 11 + u, 2.6, 4, '#ffffff', 0.18); }, lad = (Q, a, b) => { Q.tube([a, b], 0.7, WD, { cast: false }); };
  if (v === 's') { const h = [-10 + u * 0.8, -25]; return figure(K, C, 'seto', { v, S: s, lean: -0.1, hip: [2, -20], hd: [-0.6, 1, -0.1], arms: [[[-2, -25.6], h, { grip: 1 }], [[-1.4, -26], [-1, -20]]], legs: LG.s, fa: (Q) => { lad(Q, [h[0] - 0.4, h[1] - 2.4], [-13 + u * 2, -13]); pot(Q, -13, -13); } }); }
  if (v === 'b') return figure(K, C, 'seto', { v, S: s, hd: [0, 2, 0], arms: [[[-9.4, -26], [-6 + u, -23]], [[9, -26], [8, -20]]], legs: LG.f, pre: (Q) => pot(Q.sub(0, -6), 0, -13) });
  const h = [-4 + u * 1.4, -21]; return figure(K, C, 'seto', { v, S: s, hip: [0, -22], hd: [0, 1.4, 0], arms: [[[-9.4, -26], h, { grip: 1 }], [[9.4, -26.4], [8.6, -20]]], legs: LG.f, hf: 1, top: (Q) => { lad(Q, [h[0], h[1] - 2.4], [u * 2, -11]); pot(Q, 0, -11.4); } });
}
const FIRE = so(['#e0703c', '#f09048', '#fcb85c', '#ffd880', '#fff0b8', '#ffffff'], '#a03c28'), STEW = so(['#a8683c', '#c4844c', '#dca468', '#f0c48c', '#fce4b8', '#ffffff'], '#6a3c24');
// セト: 灯の ふたを 開けて、息で 消す（コマ0 顔を よせる・コマ1 消えて 細い けむり）
function kesu(K0, dir, f, S) {
  const C = WHO18B.seto, K = K0.sub(0, 0, 0, C.hk), v = V[dir], off = f ? 1 : 0, s = { ...S, w: 0, down: 1, look: [-0.3, 0.5], mood: S.mood || (f ? '' : 'kuchi') }, sm = (Q, x, y) => { if (off) { Q.tube([[x, y], [x + 1, y - 3], [x - 0.6, y - 6], [x + 0.6, y - 9]], [0.5, 0.45, 0.35, 0.15], so(['#b8bcc4', '#c8ccd2', '#d8dce0', '#e8eaec', '#f4f6f6', '#ffffff'], '#8a8e98'), { cast: false, ol: 'none' }); } };
  if (v === 's') return figure(K, C, 'seto', { v, S: s, hd: [-1, 0.6, off ? -0.06 : -0.16], arms: [[[-3.4, -26.6], [-9.4, -31], { grip: 1 }], [[-4, -26.4], [-11.4, -24.6]]], legs: LG.s, fa: (Q) => { lantern(Q, -10.6, -33.4, 0, 0.9, off); sm(Q, -10.4, -34); } });
  if (v === 'b') return figure(K, C, 'seto', { v, S: s, hd: [0, 1.6, 0], arms: [[[-9, -27], [-5, -29]], [[9, -27], [5, -28]]], legs: LG.f });
  return figure(K, C, 'seto', { v, S: s, hd: [0, 1.6, 0], arms: [[[-9.6, -27], [-3, -29.4], { grip: 1 }], [[9.6, -27], [3.2, -24]]], legs: LG.f, hf: 1, mid: (Q) => { lantern(Q, 0, -32.4, 0, 0.9, off); sm(Q, 0, -33); } });
}
// ハルカ: 羽が ひとりでに 開いて、足が うく（布と いっしょに ふわりと）
function uku(K0, dir, f, S) {
  const K = K0.sub(0, 0, 0, HARUKA_K), v = V[dir], w = f ? 1 : -1, y = -7 + (f ? -1 : 0.6), s = { ...S, w, wind: 0.7, mood: S.mood || 'odoroku' };
  if (v === 's') { kiteTail(K, [4, -21 + y], 0.3, 22, w); return harukaFigure(K, { v, hip: [1, -18 + y], lean: 0.14, S: s, wings: [[0.8, w], [0.86, -w, {}]], wingTop: 1, arms: [[[-3, -27 + y], [-9.4, -29 + y]], [[5, -28 + y], [9.6, -31 + y]]], legs: [[[-3.4, -10 + y], [-2.4, y + 1]], [[2.6, -10 + y], [5.6, y - 0.4], 0.5]] }); }
  return harukaFigure(K, { v, hip: [0, -18.6 + y], S: s, wings: [[0.84, w], [0.84, w]], arms: [[[-9, -27 + y], [-14, -30 + y]], [[9, -27 + y], [14, -30 + y]]], legs: [[[-3.4, -9.8 + y], [-2.8, y + 0.8]], [[3.4, -10.4 + y], [3.6, y - 1]]], toe: [-1, 1], pre: (Q) => { for (const d of [-1, 1]) kiteTail(Q, [d * 4, -21 + y], d > 0 ? 0.7 : Math.PI - 0.7, 17, w * d); } });
}
// ハルカ: えりに 針を さす（手が ふるえる。コマ0 さし損ねる・コマ1 入る）
function harisasu(K0, dir, f, S) {
  const K = K0.sub(0, 0, 0, HARUKA_K), v = V[dir], u = f ? 1 : 0, s = { ...S, w: 0, look: [-0.1, 0.7] }, pin = (x, y, a) => { K.ink([[x, y], [x + cos(a) * 5, y + sin(a) * 5]], 4, '#59626e', 0); K.ink([[x, y - 0.2], [x + cos(a) * 5, y + sin(a) * 5 - 0.2]], 2, '#f4f8fa', 0); };
  if (v === 's') { harukaFigure(K, { v, hip: [0, -20], S: s, head: [-2, -42.6, -0.2], wings: [[0, 0], [0.05, 0]], arms: [[[-2.4, -26], [-5.6 + u, -30.4]], [[-5, -26.4], [-7, -28.4]]], legs: [[[-1.6, -10.4], [-1, 0]], [[1, -10.6], [2.6, 0]]] }); pin(-6.4 + u, -31.6, u ? 0.2 : -0.5); return; }
  if (v === 'b') return harukaFigure(K, { v, hip: [0, -20], S: s, head: [0, -41.6, 0], wings: [[0, 0], [0, 0]], arms: [[[-8, -26.4], [-4.6, -29]], [[8, -26.4], [4.6, -29]]], legs: [[[-2.9, -10.4], [-2.8, 0]], [[2.9, -10.4], [2.8, 0]]] });
  harukaFigure(K, { v, hip: [0, -20], S: s, head: [0, -41.6, 0.04], wings: [[0, 0], [0, 0]], arms: [[[-8.4, -26], [-1.4 + u * 0.8, -29.4]], [[8.4, -26], [4, -28.4]]], legs: [[[-2.9, -10.4], [-2.8, 0]], [[2.9, -10.4], [2.8, 0]]] }); pin(-0.4 + u, -31, u ? 0.1 : -0.6);
}

const KG = WHO18B.kuga, SE = WHO18B.seto, MOOD = { c18c_towa: ['', 'tomaru', 'yomu', 'tojiru'], c18b_kuga: ['', 'warau', 'odoroku', 'tojiru', 'nayamu', 'kuchi'], c18b_seto: ['', 'warau', 'odoroku', 'tojiru', 'nayamu', 'kuchi'], c18a_haruka: ['', 'warau', 'odoroku', 'sabishii', 'okoru'] };
const ACT = {
  c18c_towa: { kago: [kagoWalk('towa', TC), [44, 32]], rei: [(K, d, f, S) => towaRei(K, d, 0.86, S), [48, 32]], kagorei: [(K, d, f, S) => towaRei(K, d, 0.86, S, 1), [52, 36]], fukai: [(K, d, f, S) => towaRei(K, d, 1.3, S), [52, 32]], kabe: [kabe, [48, 32]], hizatsuki: [hizatsuki, [46, 28]], tatenai: [(K, d, f, S) => hizatsuki(K, d, f, S, 1), [46, 28]], nemuru: [(K, d, f, S) => towaNemuru(K, d, f, S), [46, 24]] },
  c18b_kuga: { kago: [kagoWalk('kuga', KG), [50, 36]], suna: [suna, [58, 32]] },
  c18b_seto: { nabe: [nabe, [52, 34]], kesu: [kesu, [46, 34]], kie: [(K, d, f, S) => stand(K.sub(0, 0, 0, SE.hk), SE, 'seto', d, f, S, { hi: 'r', off: 1 }), [42, 34]] },
  c18a_haruka: { uku: [uku, [76, 46]], harisasu: [harisasu, [38, 32]] },
  ...FOLK18D, // 新しい 人 c18d_tomatta・c18d_dote と、町の 人の 礼 c18c_<人>_rei・_fukai
}, memo = new Map();
export function paintC18dPeople(kind, dir, f) {
  const p = Object.keys(ACT).find((k) => kind.startsWith(`${k}_`) || (kind === k && ACT[k][''])); if (!p) return null; const l = kind.slice(p.length + 1).split('_'); if (ACT[p][''] && !Object.hasOwn(ACT[p], l[0])) l.unshift(''); const a = Object.hasOwn(ACT[p], l[0]) && ACT[p][l[0]], mood = l[1] || ''; if (!a || l.length > 2 || !(MOOD[p] || FOLK18D_MOODS).includes(mood)) return null;
  const key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) }; let q = renderNpc(a[1], 2, (cv, F) => a[0](kit(cv, F), dir === 'right' ? 'left' : dir, f % 2, { mood })); if (dir === 'right') q = q.flipX(); if (memo.size > 60) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18D_PEOPLE = Object.entries(ACT).flatMap(([p, o]) => Object.keys(o).map((a) => (a ? `${p}_${a}` : p)));
