// 第5部 第2章 第2幕・第3幕（第157回）: 遊びの 間に うごかす 小さな 物の 絵。物語の 係の c16x-npc-art.js（paintC16xSpecial）の はじめから よぶ
//   c16x_stone1〜3 … 石の 道（16×16・石だけ。下の よう岩が すけて 見える。タイルの STONE1〜3 と おなじ 形）
//   c16x_ice … とけない 氷・c16x_ember … 消えない 火種（手に もつ／台に のせる）
import { Painter } from './pixel.js';
import { M6 } from './mon-fine-kit.js';
import { kit, renderNpc } from './c15-buddy-art.js';
import { c16bcStone } from './tiles-c16bc.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
const ICE = so(['#2c6cb0', '#4c98d8', '#80c8f0', '#b8e8fc', '#f0fcff', '#ffffff'], '#1c4480'), LAV = so(['#d83c1c', '#f4682c', '#ff983c', '#ffc65c', '#fff0a0', '#ffffff'], '#7a2018'), GOLD = so(['#f0a030', '#ffc048', '#ffdc70', '#fff0a8', '#ffffff', '#ffffff'], '#a85018'), COAL = so(['#2c2438', '#40344c', '#584a64', '#766684', '#9c8ca8', '#d4c8dc'], '#181020');
const ice = (K, f) => { const id = K.poly([[-13, -2], [-14, -18], [-5, -27], [9, -24], [14, -10], [10, 0], [-6, 1]], ICE, {}, 0), c = (l, b) => K.poly(l, ICE, { ol: 'none', clip: id, cast: false, bias: b }, 0); c([[-15, 2], [-15, -18], [-5, -28], [-5, -15], [-7, 2]], 0.34); c([[-5, -28], [10, -25], [15, -10], [6, -13], [-5, -15]], 0.12); c([[6, -13], [15, -10], [11, 2], [3, 2]], -0.3); K.ink([[-5, -26], [-5, -15], [6, -13], [13, -10]], 2, '#ffffff', 0); K.ink([[-10, -15], [-10, -8]], 4, '#ffffff', 0); for (const [x, y, r] of f ? [[10, -20, 1.6], [-3, -8, 1.2]] : [[-9, -20, 1.6], [2, -6, 1.2]]) K.dot(x, y, r, r, '#ffffff'); };
const ember = (K, f) => { const s = f ? 1 : -1; K.ball(0, -3.4, 9.4, 4.6, COAL); K.ball(0, -5, 6.4, 2.6, LAV, { ol: 'none', cast: false }); const id = K.poly([[0, -3], [-7, -8], [-7.4, -15], [-3.4, -21], [-3 + s, -26], [s * 1.6, -31], [3 + s, -24], [7.4, -17], [7, -8]], LAV, { cast: false }); K.poly([[0, -4], [-4.4, -9], [-3.4, -15], [s * 0.6, -21], [4, -14], [4.2, -8]], GOLD, { cast: false, ol: 'none', clip: id }); for (const [x, y] of f ? [[-9, -21], [8, -27]] : [[9, -20], [-7, -27]]) K.dot(x, y, 1.1, 1.1, '#ffc65c'); };
const FINE = { c16x_ice: [[18, 16], ice], c16x_ember: [[14, 18], ember] };
export function paintC16bcItem(kind, f = 0) {
  const m = /^c16x_stone([123])$/.exec(kind); if (m) { const p = new Painter(16, 16); c16bcStone(p, +m[1], f % 2); return { p, oc: null }; }
  const P = Object.hasOwn(FINE, kind) && FINE[kind]; return P ? { done: renderNpc(P[0], 2, (cv, F) => P[1](kit(cv, F).sub(0, -1.4, 0, 1), f % 2)) } : null;
}
