// 第5部 第3章 第1幕（第159回 物語の 係）の マスの 絵。番号と 絵は 土地の 絵の 係（T.C17A_…。約束は docs/part5-c17a.md）
//   まだ ない 間は、今 ある 絵で 代わりに（右）。tiles.js に 入ったら、ひとりでに 新しい 絵に なる（通れる・通れないは 右と 同じに して もらう）
import { T } from '../tiles.js';
const OLD = {
  GROUND: 'C15D_SLATE', MOSS: 'C16A_GRASS', PATH: 'C15D_PATH', FLOOR: 'C10C_FFLOOR', PLATE: 'TIME_PLATE', DENT: 'C16D_HALL', DEEP: 'C16D_MEET', LEAVES: 'C16D_FERN',
  TREE: 'C15D_BTREE', TRUNK: 'C15D_BTREE', ROCK: 'C16D_ROCK', WORD: 'C16D_SIGN', PILE: 'C16A_BUSH', WATER: 'C16D_POOL', CLIFF: 'C15D_DCLIFF', FILL: 'C15D_FILL', GATE: 'C16D_FILL', GATE_ON: 'C15D_PATH',
  WALL: 'C16D_WALL', ROOM: 'C15D_SLATE', RUG: 'C15D_STRAW', LINES: 'C16D_SIGN', STONE: 'C16D_ROCK', BASKET: 'C15C_BASKET', LAMP: 'C16D_LAMP_ON', BACK: 'C16D_DOOR', OPEN: 'C16D_PALE',
};
export const TE = Object.fromEntries(Object.entries(OLD).map(([k, old]) => [k, T[`C17A_${k}`] ?? T[old]]));
// 大きな 物の よこの マス（まん中の マスの 絵が 3マスぶん ある）: 部屋の 入り口・開いた 大とびら
TE.GATE_SIDE = T.C17A_GROUND !== undefined ? TE.PATH : TE.GATE_ON; TE.OPEN_SIDE = T.C16D_PALE;
export const TE_OLD = OLD;
export const C17A_TILES_READY = T.C17A_GROUND !== undefined;
