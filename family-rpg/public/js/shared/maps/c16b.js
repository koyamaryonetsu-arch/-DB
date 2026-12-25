// 第5部 第2章 第2幕「火の山」（第157回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   ふもと c16b_1（入口の 渡し台 … world/pass-table16.js / 赤い 水晶の 林）→ よう岩の 川 c16b_2（石の 道 … world/qv-scenes-c16b.js）→ 主の 広間 c16b_3
//   ★ 谷（第1幕の 係の マップ）との つなぎは まだ ない: 谷 → ふもと は C16B_FROM_VALLEY、ふもと → 谷 は attachC16b の 中（谷の マップが 入ったら 1か所 なおす）
import { TB } from './c16-tiles.js';
import { npc, tableOr, after, warp, trig, act, gate, near, base, chests, add } from './c16-kit.js';
import { C16B, C16B_MAP, C16B_TABLE, C16B_TRACKS, PART5_C16B_OPEN } from './c16b-flags.js';
import { C16B_MARK, C16B_CHEST_IDS, C16B_FOOT_NAME, C16B_GROVE_NAME, C16B_RIVER_NAME, C16B_HALL_NAME } from './c16b-names.js';
import { FOOT_ROWS16B, FOOT_POS16B, FOOT_CHESTS16B, RIVER_ROWS16B, RIVER_POS16B, RIVER_CHESTS16B, RIVERS16B, HALL_ROWS16B, HALL_POS16B, HALL_CHESTS16B } from './c16b-rows.js';

export const C16B_CHESTS = { c16b_b1: { item: 'star_shard', n: 15 }, c16b_b2: { gold: 30000 }, c16b_b3: { item: 'silver_shard', n: 19 }, c16b_b4: { item: 'star_sand', n: 16 }, c16b_b5: { gold: 32000 } };
const ROCKS = { W: TB.CLIFF, k: TB.GROUND, g: TB.GEMFLOOR, h: TB.HALL, '*': TB.FLOWER, p: TB.PATH, C: TB.GEM, c: TB.GEMS, r: TB.ROCK, I: TB.PILLAR, V: TB.VENT, T: TB.TREE, l: TB.LAMP, N: TB.NEST, F: TB.FILL, L: TB.LAVA, O: TB.TABLE, S: TB.SPOT, R: TB.HALL }; // R … 主の うしろの 穴（見えるのは C16B_MARK.root の あと）
const SAFE = 'safe:c16b';
const look = { ground: TB.GROUND, outside: 'c16rock', bg2d: '#3a2028' };

function buildFoot() {
  const P = FOOT_POS16B, rows = FOOT_ROWS16B, m = base(C16B_MAP.foot, C16B_FOOT_NAME, rows, ROCKS, SAFE, { ...look, bgm: C16B_TRACKS.foot });
  for (const d of P.north) warp(m, d, C16B_MAP.river, RIVER_POS16B.arrive, 'up', after(C16B.lamp));
  chests(m, FOOT_CHESTS16B, C16B_CHEST_IDS.slice(0, 2), C16B_CHESTS);
  trig(m, 'c16b_start_event', P.startScene, after([], C16B.start));
  trig(m, 'c16b_lamp_event', P.lampScene, after(C16B.start, C16B.lamp));
  trig(m, 'c16b_north_event', { x: 24, y: 4, w: 8, h: 1 }, after(C16B.start, C16B.lamp));
  m.npcs.push(npc('c16b_lamper', '火をともす竜', [P.lamper.x, P.lamper.y], 'c16b_lamper', 'c16b_x_lamper', { show: after(C16B.lamp, C16B.act2) }), npc('c16b_kid', '小さな火の竜', [P.kid.x, P.kid.y], 'c16b_lamper_kid', 'c16b_x_kid', { dir: 'left', show: after(C16B.lamp, C16B.act2) }));
  // 元気に なった あと（同じ 所・同じ 台本。絵だけ ちがう）
  m.npcs.push(npc('c16b_lamper_w', '火をともす竜', [P.lamper.x, P.lamper.y], 'c16b_lamper_warm', 'c16b_x_lamper', { show: after(C16B.act2) }), npc('c16b_kid_w', '小さな火の竜', [P.kid.x, P.kid.y], 'c16b_lamper_kid_warm', 'c16b_x_kid', { dir: 'left', show: after(C16B.act2) }));
  m.areaName = (x, y) => (y < 38 && y > 14 ? C16B_GROVE_NAME : C16B_FOOT_NAME);
  const quiet = [P.lamper, P.kid, P.table, P.arrive, P.northIn];
  m.zoneAt = (x, y) => ('kg*'.includes(rows[y]?.[x]) && y < 48 && !near(quiet, x, y, 6) ? tableOr(C16B_TABLE.foot, SAFE) : SAFE);
  if (tableOr(C16B_TABLE.foot, '')) m.spawnCounts = { [C16B_TABLE.foot]: 7 };
  return m;
}
function buildRiver() {
  const P = RIVER_POS16B, rows = RIVER_ROWS16B, m = base(C16B_MAP.river, C16B_RIVER_NAME, rows, ROCKS, SAFE, { ...look, bgm: C16B_TRACKS.river, flow: 'x' });
  for (const d of P.south) warp(m, d, C16B_MAP.foot, FOOT_POS16B.northIn, 'down');
  for (const d of P.north) warp(m, d, C16B_MAP.hall, HALL_POS16B.arrive, 'up');
  chests(m, RIVER_CHESTS16B, C16B_CHEST_IDS.slice(2, 4), C16B_CHESTS);
  trig(m, 'c16b_river_event', P.look, after(C16B.lamp, C16B_MARK.river));
  trig(m, 'c16b_cross_event', P.crossScene, after(C16B.ice, C16B.cross));
  // 主が 元気に なった あとは、石の 道が きえない
  for (const r of RIVERS16B) for (const [x, y] of r.cells) gate(m, { x, y }, TB.LAVA, TB.STONE1, C16B.act2);
  m.palFaint = RIVERS16B.map((r) => [r.y0 - 4, r.y1 + 5]); // 石の 道の まわり: 相棒を うすく（道の 入口と 自分が かくれない）
  const quiet = [P.arrive, P.northIn, ...RIVERS16B.flatMap((r) => [r.a, r.b, r.near, r.far])];
  m.zoneAt = (x, y) => ('k'.includes(rows[y]?.[x]) && !near(quiet, x, y, 4) ? tableOr(C16B_TABLE.river, SAFE) : SAFE);
  if (tableOr(C16B_TABLE.river, '')) m.spawnCounts = { [C16B_TABLE.river]: 6 };
  return m;
}
function buildHall() {
  const P = HALL_POS16B, m = base(C16B_MAP.hall, C16B_HALL_NAME, HALL_ROWS16B, ROCKS, SAFE, { ...look, ground: TB.HALL, outside: 'c16hall', kind: 'dungeon', indoor: true, bgm: C16B_TRACKS.river });
  for (const d of P.south) warp(m, d, C16B_MAP.river, RIVER_POS16B.northIn, 'down');
  chests(m, HALL_CHESTS16B, C16B_CHEST_IDS.slice(4), C16B_CHESTS);
  trig(m, 'c16b_boss_event', P.scene, after(C16B.cross, C16B.act2));
  gate(m, P.root, TB.HALL, TB.ROOT_ON, C16B_MARK.root);
  trig(m, 'c16b_x_root', P.root, after(C16B.act2));
  m.npcs.push(npc('c16b_doro', 'ドロドン', [28, 18], 'mon:c16b_dorodon~calm', 'c16b_x_doro', { dir: 'left', big: true, show: after(C16B.act2) }));
  return m;
}
export const C16B_FROM_VALLEY = { map: C16B_MAP.foot, to: FOOT_POS16B.arrive, dir: 'up' }; // 谷の 西の 道から
export function attachC16b(maps, open = PART5_C16B_OPEN) {
  add(maps, [buildFoot(), buildRiver(), buildHall()]);
  // ふもと → 谷（谷の マップ・入る 所は 第1幕の 係の 物。両方 開いた 時だけ）
  const v = open && maps.c16a_valley, back = v?.fire16;
  for (const d of v?.out16?.fire || []) warp(v, d, C16B_MAP.foot, C16B_FROM_VALLEY.to, 'up', after('c16_act1')); // 谷 → ふもと
  if (back) for (const d of FOOT_POS16B.south) warp(maps[C16B_MAP.foot], d, v.id, back, back.dir || 'right');
}
void act;
