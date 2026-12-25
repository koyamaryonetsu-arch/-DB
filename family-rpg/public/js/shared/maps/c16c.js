// 第5部 第2章 第3幕「氷の山」（第157回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   入口 c16c_1（渡し台・氷の かまど → 氷の 戸 → 灯りの 坂 … world/qv-scenes-c16c.js）→ 息の 文字の 洞くつ c16c_2 → 大王の 広間 c16c_3
//   ★ 谷（第1幕の 係の マップ）との つなぎは まだ ない（c16b.js と 同じ。谷の マップの ice16 に 入る 所が 書いて あれば つながる）
import { TC } from './c16-tiles.js';
import { npc, tableOr, after, warp, trig, act, gate, near, base, chests, add } from './c16-kit.js';
import { C16C, C16C_MAP, C16C_TABLE, C16C_TRACKS, PART5_C16C_OPEN } from './c16c-flags.js';
import { C16C_MARK, C16C_LAMPS, C16C_CHEST_IDS, C16C_FOOT_NAME, C16C_SLOPE_NAME, C16C_CAVE_NAME, C16C_HALL_NAME } from './c16c-names.js';
import { FOOT_ROWS16C, FOOT_POS16C, FOOT_CHESTS16C, LAMPS16C, CAVE_ROWS16C, CAVE_POS16C, CAVE_CHESTS16C, HALL_ROWS16C, HALL_POS16C, HALL_CHESTS16C } from './c16c-rows.js';

export const C16C_CHESTS = { c16c_b1: { item: 'silver_shard', n: 19 }, c16c_b2: { gold: 30000 }, c16c_b3: { item: 'star_shard', n: 15 }, c16c_b4: { item: 'land_shard', n: 16 }, c16c_b5: { gold: 32000 } };
const ICES = { W: TC.CLIFF, s: TC.SNOW, p: TC.PATH, T: TC.TREE, r: TC.ROCK, i: TC.SLIDE, B: TC.DRIFT, O: TC.TABLE, K: TC.OVEN, A: TC.LAMP, D: TC.DOOR, R: TC.ROOT, G: TC.ICE, w: TC.WALL, f: TC.FLOOR, h: TC.HALL, I: TC.PILLAR, t: TC.SPIKE, v: TC.POOL, Z: TC.WORD, X: TC.FOSSIL, F: TC.FILL };
const SAFE = 'safe:c16c';
const look = { ground: TC.SNOW, outside: 'c16ice', bg2d: '#b8d4ec' };

function buildFoot() {
  const P = FOOT_POS16C, rows = FOOT_ROWS16C, m = base(C16C_MAP.foot, C16C_FOOT_NAME, rows, ICES, SAFE, { ...look, bgm: C16C_TRACKS.slope });
  for (const d of P.south) warp(m, d, C16C_MAP.cave, CAVE_POS16C.arrive, 'up');
  chests(m, FOOT_CHESTS16C, C16C_CHEST_IDS.slice(0, 2), C16C_CHESTS);
  trig(m, 'c16c_start_event', P.startScene, after([], C16C.start));
  trig(m, 'c16c_wool_event', P.woolScene, after(C16C.start, C16C.wool));
  P.wool.forEach((q, i) => m.npcs.push(npc(`c16c_wool${i}`, '毛の竜', [q.x, q.y], 'c16c_wool', 'c16c_x_wool', { dir: i % 2 ? 'left' : 'down' })));
  m.npcs.push(npc('c16c_kid', '小さな毛の竜', [P.kiln.x - 2, P.kiln.y + 1], 'c16c_wool_kid', 'c16c_x_kid', { dir: 'right', show: after(C16C.wool) }));
  act(m, P.kiln.x, P.kiln.y, 'c16c_x_kiln', after(C16C.wool)); act(m, P.kiln.x + 1, P.kiln.y, 'c16c_x_kiln', after(C16C.wool));
  act(m, P.door.x, P.door.y, 'c16c_x_door', after([], C16C.door));
  gate(m, P.door, TC.DOOR, TC.DOOR_ON, C16C.door); gate(m, P.lamp0, TC.LAMP, TC.LAMP_ON, C16C.door);
  // 坂の 灯り: ともると、まわりの 雪が まるく とけて 草の 芽が 出る（地面に しく 絵。render/c16bc-ground.js）
  LAMPS16C.forEach((q, i) => gate(m, q, TC.LAMP, TC.LAMP_ON, C16C_LAMPS[i]));
  m.prints = [{ ...P.lamp0, flag: C16C.door }, ...LAMPS16C.map((q, i) => ({ ...q, flag: C16C_LAMPS[i] }))].map((q, i) => ({ art: 'melt16', x: q.x, y: q.y + 0.4, w: 6, h: 4, seed: i * 7, flag: q.flag })); m.land16 = true;
  for (const d of P.gate) gate(m, d, TC.ICE, TC.SNOW, C16C.slope);
  m.areaName = (x, y) => (y > 27 ? C16C_SLOPE_NAME : C16C_FOOT_NAME);
  const quiet = [P.arrive, P.table, P.kid, P.kiln, P.lamp0, { x: 32, y: 24 }];
  m.zoneAt = (x, y) => ('s'.includes(rows[y]?.[x]) && y < 27 && !near(quiet, x, y, 5) ? tableOr(C16C_TABLE.slope, SAFE) : SAFE);
  if (tableOr(C16C_TABLE.slope, '')) m.spawnCounts = { [C16C_TABLE.slope]: 5 };
  return m;
}
function buildCave() {
  const P = CAVE_POS16C, rows = CAVE_ROWS16C, m = base(C16C_MAP.cave, C16C_CAVE_NAME, rows, ICES, SAFE, { ...look, outside: 'c16cave', kind: 'dungeon', indoor: true, ground: TC.FLOOR, bgm: C16C_TRACKS.cave, bg2d: '#2a4668' });
  for (const d of P.south) warp(m, d, C16C_MAP.foot, FOOT_POS16C.southIn, 'up');
  for (const d of P.north) warp(m, d, C16C_MAP.hall, HALL_POS16C.arrive, 'up', after(C16C.cave));
  chests(m, CAVE_CHESTS16C, C16C_CHEST_IDS.slice(2, 4), C16C_CHESTS);
  trig(m, 'c16c_crack_event', P.crackScene, after(C16C.slope, C16C.cave));
  P.walls.forEach((q, i) => { for (const x of [-1, 0, 1]) act(m, q.x + x, q.y, `c16c_x_word${i + 1}`); });
  for (const x of [-1, 0, 1]) act(m, P.fossil.x + x, P.fossil.y, 'c16c_x_fossil');
  const quiet = [P.arrive, P.northIn, P.crack, ...P.walls];
  m.zoneAt = (x, y) => ('f'.includes(rows[y]?.[x]) && y < 51 && !near(quiet, x, y, 4) ? tableOr(C16C_TABLE.cave, SAFE) : SAFE);
  if (tableOr(C16C_TABLE.cave, '')) m.spawnCounts = { [C16C_TABLE.cave]: 6 };
  return m;
}
function buildHall() {
  const P = HALL_POS16C, m = base(C16C_MAP.hall, C16C_HALL_NAME, HALL_ROWS16C, ICES, SAFE, { ...look, outside: 'c16cave', kind: 'dungeon', indoor: true, ground: TC.HALL, bgm: C16C_TRACKS.cave, bg2d: '#2a4668' });
  for (const d of P.south) warp(m, d, C16C_MAP.cave, CAVE_POS16C.northIn, 'down');
  chests(m, HALL_CHESTS16C, C16C_CHEST_IDS.slice(4), C16C_CHESTS);
  trig(m, 'c16c_boss_event', P.scene, after(C16C.cave, C16C.act3));
  gate(m, P.root, TC.ROOT, TC.ROOT_ON, C16C_MARK.root);
  trig(m, 'c16c_x_root', P.root, after(C16C.act3));
  for (const x of [-1, 0, 1]) act(m, P.letter.x + x, P.letter.y, 'c16c_x_word4');
  m.npcs.push(npc('c16c_mofu_npc', 'モフ大王', [28, 16], 'mon:c16c_mofu~calm', 'c16c_x_mofu', { dir: 'left', big: true, show: after(C16C.act3) }));
  return m;
}
export const C16C_FROM_VALLEY = { map: C16C_MAP.foot, to: FOOT_POS16C.arrive, dir: 'right' }; // 谷の 東の 道から
export function attachC16c(maps, open = PART5_C16C_OPEN) {
  add(maps, [buildFoot(), buildCave(), buildHall()]);
  const v = open && maps.c16a_valley, back = v?.ice16;
  // 両方の 山が 終わった あとの 谷: 火を ともす 竜と 毛の 竜が、ならんで 湯に つかる（谷の マップの bath16: [[x, y], …] が あれば。左から 火・毛・火・毛）
  (v?.bath16 || []).forEach((q, i) => v.npcs.push(npc(`c16_bath${i}`, i % 2 ? '毛の竜' : '火をともす竜', q, i % 2 ? 'c16a_bather' : 'c16b_lamper_bath', 'c16b_x_bath', { show: after(['c16_act2', 'c16_act3']), noShadow: true })));
  for (const d of v?.out16?.ice || []) warp(v, d, C16C_MAP.foot, C16C_FROM_VALLEY.to, 'right', after('c16_act1')); // 谷 → ふもと
  if (back) for (const d of FOOT_POS16C.west) warp(maps[C16C_MAP.foot], d, v.id, back, back.dir || 'left');
}
void C16C_MARK;
