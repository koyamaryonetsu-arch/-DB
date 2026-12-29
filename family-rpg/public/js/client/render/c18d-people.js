// 第6部 第1章 第4幕の 人の 動き ※ ネタバレ注意
import { figure, V, LG } from './c18b-npc-art.js';
import { C as TC, SUMI } from './c18c-towa-art.js';
import { CANV, so } from './c18b-heads.js';
const RICE = so(['#a8a498', '#c8c4b6', '#e0ddd0', '#f2f0e6', '#fdfcf6', '#ffffff'], '#57524a'), KOGE = so(['#4a3222', '#64462e', '#845f3e', '#a47c54', '#c49c70', '#e4c498'], '#2c1c14');
export const nigiri = (K, x, y, a = 0, k = 1) => { const T = K.sub(x, y, a, k); T.poly([[0, -3], [2.9, 1.2], [2.2, 2.6], [-2.2, 2.6], [-2.9, 1.2]], RICE, { cast: true }, 4); T.poly([[-2.6, 1.4], [2.6, 1.4], [2.2, 2.7], [-2.2, 2.7]], KOGE, { cast: false, ol: 'none' }, 2); };
// すわった まま ねむる トワ（帆の 上。手に 握り飯）。よこ
export function towaNemuru(K0, dir = 'left', f = 0, S = {}) {
  const v = dir === 'up' ? 'b' : V[dir], b = f ? 0.4 : 0, K = K0.sub(0, 0, 0, TC.hk), s = { ...S, w: 0, sit: 1, mood: 'tojiru' };
  if (v === 's') return figure(K, TC, 'towa', { v, S: s, hip: [3, -5], lean: -0.1, hd: [-1.6, 2 + b, -0.34], arms: [[[-1.4, -11.4], [-7.4, -8.6], { grip: 1 }], [[-3, -11], [-8.6, -8]]], legs: [[[-9, -8.4], [-3.4, -0.6]], [[-10.6, -8], [-6, 0]]], lap: (Q) => { const id = Q.poly([[7, -6], [7.4, -1], [2, 0.6], [-9.6, 0.6], [-13.4, -2], [-12.6, -6.4], [-8, -8.8], [0, -8.4]], SUMI, { cast: true }, 4); Q.crease([[-9, -7], [-10, -4], [-8, -1]], 0.8, -0.26, [id]); Q.poly([[-0.6, -8.6], [-7.6, -9.2], [-12.4, -6.2], [-12, -3.4], [-5, -2.6], [0, -5]], CANV, { cast: true }, 3); }, top: (Q) => nigiri(Q, -9, -10.4, -0.1) });
  return figure(K, TC, 'towa', { v, S: s, hip: [0, -5], hd: [v === 'b' ? 0 : -0.6, 2.4 + b, v === 'b' ? 0 : -0.1], arms: [[[-9, -11.4], [-2.4, -7.4]], [[9, -11.4], [2.4, -7.2]]], legs: LG.f.map(([k, h]) => [[k[0] * 1.2, -4], [h[0] * 1.2, 0]]), hf: 1, lap: (Q) => { Q.poly([[-6, -7], [6, -7], [11, -3.6], [9.6, 0.4], [0, 1.2], [-9.6, 0.4], [-11, -3.6]], SUMI, { cast: true }, 4); if (v === 'f') Q.poly([[-4.4, -8], [4.4, -8], [7.6, -4], [6, -0.8], [0, 0], [-6, -0.8], [-7.6, -4]], CANV, { cast: true }, 3); }, top: v === 'f' ? (Q) => nigiri(Q, 0, -9.6) : undefined });
}
