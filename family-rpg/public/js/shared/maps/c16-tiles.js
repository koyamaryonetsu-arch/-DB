// 第5部 第2章 火の 山・氷の 山の マスの 絵（第157回 物語の 係）。番号と 名前は 土地の 絵の 係（枝 p5-c16bc-creature）の 表と 同じ
//   T.C16B_…（1751〜）・T.C16C_…（1801〜）が まだ ない 間は、今 ある 絵で 代わりに（右）。入ったら、ひとりでに 新しい 絵に なる
import { T } from '../tiles.js';
const t = (name, old) => T[name] ?? T[old];
const set = (pre, o) => Object.fromEntries(Object.entries(o).map(([k, old]) => [k, t(`${pre}_${k}`, old)]));
export const TB = set('C16B', {
  GROUND: 'C15D_SLATE', PATH: 'C15D_PATH', GEMFLOOR: 'C15D_SLATE', HALL: 'C15D_SLATE', FLOWER: 'C15D_SLATE', LAVA: 'LAVA', CLIFF: 'C15D_DCLIFF', WALL: 'C15D_DCLIFF',
  STONE1: 'C15D_SLATE', STONE2: 'C15D_SLATE', STONE3: 'C15D_SLATE', GEM: 'C15D_GLOW', GEMS: 'C15D_GLOW', ROCK: 'C15D_ROCK', PILLAR: 'C15D_ROCK', VENT: 'C15D_ROCK', TREE: 'C15D_BTREE', LAMP: 'C15D_LAMP', LAMP_ON: 'C15D_LAMP',
  NEST: 'C15D_ROCK', FILL: 'C15D_FILL', TABLE: 'C15C_TABLE', SPOT: 'C15A_STOP', ROOT: 'C15D_ROCK', ROOT_ON: 'C15D_PATH',
});
export const TC = set('C16C', {
  SNOW: 'SNOW', PATH: 'SNOW_PATH', SLIDE: 'ICE', ROUGH: 'C10B_ICEFLOOR', FLOOR: 'C10B_ICEFLOOR', HALL: 'C10B_ICEFLOOR', MELT: 'SNOW_PATH', POOL: 'C15D_POND', CLIFF: 'ICE_WALL', WALL: 'ICE_WALL',
  ICE: 'ICE_BLOCK', GEM: 'ICE_BLOCK', TREE: 'SNOW_PINE', ROCK: 'SNOW_ROCK', PILLAR: 'ICE_BLOCK', SPIKE: 'ICE_BLOCK', DRIFT: 'SNOW_ROCK', FOSSIL: 'ICE_BLOCK', FILL: 'C15D_FILL', DOOR: 'C9A_ICEDOOR', DOOR_ON: 'SNOW_PATH',
  LAMP: 'C15D_LAMP', LAMP_ON: 'C9A_CRYSTAL_ON', WORD: 'C10A_ICEBUD', OVEN: 'C10A_ICEBUD', OVEN_ON: 'C10A_ICEBUD', TABLE: 'C15C_TABLE', ROOT: 'C9A_ICEDOOR', ROOT_ON: 'SNOW_PATH',
});
export const C16_TILES_READY = T.C16B_GROUND !== undefined;
