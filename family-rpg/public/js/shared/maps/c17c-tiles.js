// 第5部 第3章 第3幕（第159回 物語の 係）の マスの 絵: 友だちの 背中の 道。番号と 絵は 土地の 絵の 係（T.C17C_…。約束は docs/part5-c17c.md）
//   まだ ない 間は、今 ある 絵で 代わりに（右）。tiles.js に 入ったら、ひとりでに 新しい 絵に なる（通れる・通れないは 右と 同じに して もらう）
import { T } from '../tiles.js';
const OLD = {
  NECK: 'C15BX_HIDE', NECK_E: 'C15BX_HIDE_EDGE', KING: 'C16B_PATH', KING_E: 'C16B_ROCK', DORO: 'C16B_GROUND', DORO_E: 'C16B_ROCK', MOFU: 'C16C_SNOW', MOFU_E: 'C16C_DRIFT', HAND: 'C17A_FLOOR', HAND_E: 'C17A_WALL',
};
export const TC = Object.fromEntries(Object.entries(OLD).map(([k, old]) => [k, T[`C17C_${k}`] ?? T[old]]));
export const TC_OLD = OLD;
