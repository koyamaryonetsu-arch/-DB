// 第5部 第3章 第2幕（第159回 物語の 係）の マスの 絵。番号と 絵は 土地の 絵の 係（T.C17B_…。約束は docs/part5-c17b.md）
//   まだ ない 間は、今 ある 絵で 代わりに（右）。tiles.js に 入ったら、ひとりでに 新しい 絵に なる（通れる・通れないは 右と 同じに して もらう）
import { T } from '../tiles.js';
const OLD = {
  FLOOR: 'C17A_GROUND', AISLE: 'C17A_FLOOR', CLEAR: 'C17A_FLOOR', CRADLE: 'C17A_BASKET', SHELL: 'C17A_LEAVES', WALL: 'C17A_WALL', RIB: 'C17A_WALL', LAMP: 'C17A_LAMP', DOOR: 'C17A_BACK', DOOR_ON: 'C17A_GATE_ON', FILL: 'C17A_FILL',
  GRASS: 'C15A_GRASS', WAY: 'C17A_PATH', FLOWER: 'C15A_FLOWER', BED: 'C14A_FLOWERBED', TREE: 'C15A_TREE', SKY: 'C11A_SKY', MOON: 'C14A_MOONWIN', BUMP: 'C14A_MOONWIN', SLAB: 'C17A_LINES',
};
export const TB = Object.fromEntries(Object.entries(OLD).map(([k, old]) => [k, T[`C17B_${k}`] ?? T[old]]));
TB.DOOR_SIDE = T.C17B_AISLE ?? T.C17A_PATH; // 開いた 戸の よこの マス（まん中の 絵が 3マスぶん）
export const TB_OLD = OLD;
export const C17B_TILES_READY = T.C17B_FLOOR !== undefined;
