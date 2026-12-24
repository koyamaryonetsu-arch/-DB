// 第5部 第1章 第4幕（第154回）: 台本の 小物（人物の 絵と おなじ 置き方。2コマ）
//   c15d_egg_item（王の 卵）・c15d_egg_box（荷物の 箱に 入った 王の 卵）・c15d_box（ふたの しまった 箱）・c15d_fish（葉に のせた 魚 1ぴき）・c15d_fish3（3びき）
//   c15d_bone_up（口に 立てる 大きな 骨。みんなで 持つ）・c15d_bone_lie（よこに した 骨）・c15d_star（落ちる 星。右上 → 左下へ）・c15d_sniff（王の 鼻息）
import { M6 } from './mon-fine-kit.js';
import { kit, renderNpc } from './c15-buddy-art.js';
import { paintKingEgg } from './c15d-egg-art.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), LINE = '#3a2030';
const LEAF = so(['#1f5c42', '#2f7c50', '#4aa45a', '#76c866', '#b0ea88', '#eaffc4'], '#143e30'), FI = so(['#2a5c94', '#3c80bc', '#60acdc', '#98d8f0', '#d0f6fc', '#ffffff'], '#1c3864'), BEL = so(['#a89ab0', '#ccc0d0', '#f0e8f0', '#ffffff', '#ffffff', '#ffffff'], '#584c64'), FIN = so(['#a84838', '#d06c44', '#f49858', '#ffc484', '#ffe6b8', '#fffaec'], '#5a2420');
const WOOD = so(['#7a4a24', '#a06a38', '#c88e52', '#e8b478', '#fbd8a4', '#fff4dc'], '#44260f'), STRW = so(['#8c6830', '#b48c42', '#dcb45c', '#f4d684', '#fff0b8', '#ffffff'], '#50381a'), VIO = so(['#4a3a94', '#6654bc', '#8a78dc', '#b4a4f4', '#dcd2ff', '#ffffff'], '#2e2460'), GOLD = so(['#9a6420', '#c88c2c', '#f0b844', '#ffd878', '#fff0b4', '#ffffff'], '#553410'), BONE = so(['#a48c80', '#c8b29e', '#e8d8be', '#faf0da', '#fffdf2', '#ffffff'], '#584440'), DARK = so(['#2a1c20', '#3a282a', '#4c3634', '#644a44', '#846860', '#b09888'], '#1a1014');
const leaf = (K, x, y, a, L, w) => { const T = K.sub(x, y, a), id = T.poly([[0, 0], [w, -L * 0.36], [w * 0.6, -L * 0.8], [0, -L], [-w * 0.6, -L * 0.8], [-w, -L * 0.36]], LEAF); T.crease([[0, -L * 0.06], [0, -L * 0.92]], 0.6, 0.26, [id]); };
function fish(K, x, y, a, f) { const T = K.sub(x, y, a), w = f ? 0.8 : -0.8; T.poly([[9, 0], [16, -5 + w], [14.6, w], [16, 5 + w]], FIN, {}, 3); T.poly([[-2, -4], [2, -8], [7, -6.6], [6, -3]], FIN, { cast: false }, 3); const id = T.poly([[-13, 0.6], [-9, -4.4], [0, -6], [8, -3], [10.4, 0], [8, 3], [0, 5.4], [-9, 4.4]], FI, {}, 5); T.poly([[-14, 2], [-4, 2], [6, 1.6], [11, 0.6], [8, 7], [-10, 7]], BEL, { ol: 'none', clip: id, cast: false }); T.crease([[-5.4, -4], [-4, 0], [-5.4, 4]], 0.8, -0.3, [id]); for (const [p, q] of [[-1, -2], [2.4, -1], [5.4, -1.6]]) T.crease([[p, q - 1.4], [p + 1, q], [p, q + 1.4]], 0.5, 0.3, [id]); T.ball(-8.4, -1.2, 1.9, 2, BEL, { ol: 'soft', cast: false }); T.dot(-8.6, -1, 1, 1.2, LINE); T.ink([[-12.4, 1.6], [-10.6, 2.2], [-9, 1.8]], 2.4, LINE); T.poly([[0, 1.6], [4, 1], [4.4, 4.6], [1.4, 4.6]], FIN, { cast: false }, 3); }
function box(K, lid, f) {
  if (!lid) { K.poly([[-17, -17], [17, -17], [15, -22], [-15, -22]], DARK, {}, 0); for (let i = 0; i < 9; i++) K.lock([-13 + i * 3.2, -17], [-14 + i * 3.4, -21], [-16 + i * 4 + (f ? 0.6 : 0), -23.6 + (i % 2) * 2], 1.6, STRW); paintKingEgg(K.sub(0, -14, 0.05, 0.84), { f, breath: 0 }); for (let i = 0; i < 8; i++) K.lock([-13 + i * 3.6, -14], [-13 + i * 3.8, -18], [-15 + i * 4.4, -20.6 + (i % 2) * 2.4], 1.6, STRW); }
  const id = K.poly([[-17, -17], [17, -17], [16, 0], [-16, 0]], WOOD, { cx: 0.5, cy: 0.5 }, 0); for (const y of [-11.4, -5.8]) K.crease([[-16, y], [0, y + 0.3], [16, y]], 1, -0.34, [id]); for (const x of [-13, 13]) { K.poly([[x - 3, -18], [x + 3, -18], [x + 3, 0.6], [x - 3, 0.6]], WOOD, { bias: 0.08 }, 0); for (const y of [-14, -4]) K.dot(x, y, 0.8, 0.8, LINE); } K.ball(0, -8.6, 5, 4.6, VIO, { clip: id, cast: false }); K.ball(0, -8.6, 2.4, 2.2, GOLD, { ol: 'soft', cast: false });
  if (lid) { const l = K.poly([[-19, -17], [-18, -22], [18, -22], [19, -17]], WOOD, { bias: 0.05 }, 0); K.crease([[-18, -19.4], [18, -19.4]], 0.8, -0.3, [l]); }
}
const bigbone = (K, L) => { const id = K.poly([[-4.6, -8], [-3.4, -L * 0.5], [-4.6, -L + 8], [4.6, -L + 8], [3.4, -L * 0.5], [4.6, -8]], BONE, {}, 4); for (const y of [-5, -L + 5]) for (const d of [-1, 1]) K.ball(d * 4.6, y, 5.6, 5.2, BONE); K.crease([[1.4, -12], [0.8, -L * 0.5], [1.4, -L + 12]], 0.9, -0.2, [id]); K.crease([[-3, -L * 0.4], [0, -L * 0.42], [1, -L * 0.36]], 0.6, -0.4, [id]); };
const SIZE = { egg_item: [30, 36], egg_box: [44, 46], box: [44, 28], fish: [28, 20], fish3: [34, 24], bone_up: [30, 62], bone_lie: [62, 24], star: [86, 60], sniff: [36, 24] };
const PAINT = {
  egg_item(K, f) { K.ball(0, -0.6, 10, 2.4, STRW, { bias: -0.1 }); for (const [a, b] of [[-11, -4], [-7, -5], [8, -5], [11.6, -3.6]]) K.lock([a * 0.7, -0.6], [a * 0.9, b * 0.7], [a, b], 1.8, STRW); paintKingEgg(K.sub(0, 0, f ? 0.03 : -0.02, 0.88), { f, breath: 0 }); },
  egg_box(K, f) { box(K, false, f); }, box(K, f) { box(K, true, f); },
  fish(K, f) { leaf(K, 17, -2, -1.62, 34, 7.6); fish(K, -1, -7, -0.05, f); },
  fish3(K, f) { leaf(K, 21, -2, -1.62, 42, 9); fish(K, 3, -14, -0.12, f); fish(K, -4, -9.6, 0.02, !f); fish(K, 4, -5.6, 0.08, f); },
  bone_up(K) { bigbone(K, 56); }, bone_lie(K) { bigbone(K.sub(-28, -5, Math.PI / 2, 1), 56); },
  star(K, f) { const w = f ? 1 : 0; K.poly([[-30, -20], [-22, -8], [8, -27 + w], [38, -54]], FIN, { cast: false, bias: 0.1 }, 3); K.poly([[-28, -18], [-23, -10], [2, -25 + w], [24, -42]], GOLD, { ol: 'none', cast: false, bias: 0.16 }, 3); const S = K.sub(-26, -14, f ? 0.2 : 0, 1.1); S.poly(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2 - 1.57, r = i % 2 ? 4.6 : 9.4; return [Math.cos(a) * r, Math.sin(a) * r]; }), GOLD, { cast: false }, 0); S.ball(-1.4, -1.6, 2.6, 2.2, BEL, { ol: 'none', cast: false }); },
  sniff(K, f) { for (const [x, y, r] of f ? [[-10, -7, 5], [-2, -10, 4], [6, -7, 3]] : [[-7, -8, 4.4], [1, -9, 3.4], [8, -8, 2.4]]) K.ball(x, y, r, r * 0.8, BEL, { ol: 'soft', cast: false }); },
};
export function paintC15dSpecial(kind, dir, f) {
  if (!kind.startsWith('c15d_')) return null;
  const k = kind.slice(5), P = Object.hasOwn(PAINT, k) && PAINT[k]; if (!P) return null;
  const p = renderNpc(SIZE[k], k === 'star' || k === 'bone_up' || k === 'bone_lie' ? 1 : 2, (cv, F) => P(kit(cv, F).sub(0, -0.6, 0, k.startsWith('fish') ? 1.3 : 2), f % 2)); return { done: dir === 'right' && k !== 'egg_item' ? p.flipX() : p };
}
export const C15D_SPECIALS = Object.keys(PAINT).map((k) => `c15d_${k}`);
