// 第5部 第1章 第4幕（第154回 物語の 係）の 遊びの 小物: 相棒の くら 3色（草の 上に おいた 形）・飛び立つ 小鳥・花びら
//   c15dx_sad_1〜3 / c15dx_bird（草の 上）・c15dx_bird_fly（羽ばたき 2コマ）/ c15dx_tent（つのに ひっかかった テントの 布）
import { at, curve } from './mon-fine-kit.js';
import { ram, kit } from './c14b-npc-art.js';
import { Painter } from './pixel.js';
import { render } from './c14a-npc-art.js';

const NONE = /^c15dx_(king(_\w+)?|sky)$/; // 王は c15d-king.js・夜空は c15d-view.js が かく（役者の 絵は なし）
const draw = (w, h, fn) => ({ done: render([w, h], 1, (cv) => fn(kit(cv, at(0, -0.6, 0, 1)), cv)) });
const SAD = [null, ['#d8323e', '#ffd05a'], ['#2f6fd0', '#ffe28a'], ['#2f9a58', '#fff0c0']];
export function paintC15dxSpecial(kind, dir, f) {
  if (!kind.startsWith('c15dx_')) return null;
  if (NONE.test(kind)) return { p: new Painter(4, 4), oc: null };
  const k = kind.slice(6), w = f % 2, s = /^sad_([1-3])$/.exec(k);
  if (s) return draw(34, 28, (K) => {
    const [a, b] = SAD[s[1]];
    K.limb([[-11, -2], [11, -2]], 2.4, ram('#a8703c')); K.limb([[-8, -2], [-8, -8]], 1.5, ram('#8a5c34')); K.limb([[8, -2], [8, -8]], 1.5, ram('#8a5c34')); // 木の 台
    K.poly([[-12, -9, 2], [-10, -17, 3], [-3, -14, 3], [4, -14, 3], [10, -19, 3], [13, -9, 2], [10, -4, 2], [-10, -4, 2]], ram(a)); // くら
    K.limb(curve([[-10, -5], [0, -3.6], [10, -5]], 6), 1.2, ram(b)); K.limb(curve([[-9, -16], [-3, -13.4], [4, -13.4], [9.4, -18]], 7), 1, ram(b), { cast: false });
    K.ball(0, -8.6, 2.6, 2, ram(b), { cast: false }); for (const x of [-2.4, 0, 2.4]) K.ball(x, -11.4 - (x ? 0 : 0.6), 0.9, 0.9, ram(b), { ol: 'none', cast: false }); // 足跡の しるし
    for (const x of [-11, 11]) K.ball(x, -3 + (w ? 0.5 : 0), 1.6, 2, ram(b), { cast: false }); // ふさ
  });
  if (k === 'cloth') return draw(124, 104, (K) => { // 相棒が かぶった 洗たく物（右向き。頭と 背中を かくして、しっぽと 足だけ 見える）
    K.poly([[-30, -20 + w, 3], [-32, -46, 6], [-18, -62, 8], [4, -66, 8], [18, -78, 6], [30, -94, 4], [36, -80, 5], [50, -70, 7], [57, -46, 6], [56, -22 - w, 3], [46, -16, 4], [34, -24 + w, 4], [20, -15, 4], [4, -23 - w, 4], [-12, -14, 4]], ram('#f4ead4'));
    for (const [x, y] of [[-20, -44], [0, -50], [20, -60], [40, -56], [-10, -30], [12, -34], [32, -40], [48, -34]]) K.ball(x, y, 4.4, 4, ram('#e2604a'), { ol: 'none', cast: false });
  });
  if (k === 'cart') return draw(64, 26, (K) => { // 船団の 荷車（箱の すぐ 手前に おく。車輪は 砂に 半分）
    K.limb([[-28, -13], [-31, -20]], 1.5, ram('#8a5c34'));
    K.poly([[-26, -17, 1], [26, -17, 1], [25, -8, 1], [-25, -8, 1]], ram('#b87c44')); K.limb([[-25, -12.6], [25, -12.6]], 0.7, ram('#8a5c34'), { ol: 'none', cast: false });
    for (const x of [-16, 16]) { K.ball(x, -6, 6.4, 6.4, ram('#8a5c34')); K.ball(x, -6, 3.6, 3.6, ram('#d8a86a'), { cast: false }); K.ball(x, -6, 1.4, 1.4, ram('#6a4426'), { ol: 'none', cast: false }); }
  });
  if (k === 'bird') return draw(14, 12, (K) => { K.ball(0, -4 - w * 0.4, 3.6, 3, ram('#ffffff')); K.ball(3, -7 - w * 0.4, 2, 1.9, ram('#ffffff')); K.poly([[4.8, -7], [7, -6.2], [4.8, -5.8]], ram('#ffa83a')); K.poly([[-3, -5], [-7, -6.4], [-3.4, -2.8]], ram('#8ac8ee')); });
  if (k === 'bird_fly') return draw(20, 18, (K) => { const u = w ? -13 : -2; K.ball(0, -7.6, 4, 2.6, ram('#ffffff')); K.ball(4, -8.6, 1.9, 1.8, ram('#ffffff')); K.poly([[5.8, -8.6], [8, -8], [5.8, -7.4]], ram('#ffa83a')); K.poly([[-2, -8], [3, -8], [-3, u]], ram('#8ac8ee')); K.poly([[-3, -8], [-8, -9], [-3.4, -6]], ram('#8ac8ee')); });
  return null;
}
export const C15DX_SPECIALS = ['sad_1', 'sad_2', 'sad_3', 'bird', 'bird_fly', 'cloth', 'cart'].map((k) => `c15dx_${k}`);
export const C15DX_HIDDEN = ['sky', 'king', 'king_roar', 'king_sniff', 'king_kneel', 'king_shut'].map((k) => `c15dx_${k}`); // わざと 見えない 役者（NONE。c9a-npc-art.js の HIDDEN_SPECIALS）
