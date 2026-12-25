// 第5部 第2章 第4幕「燃える氷」（第158回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   根の 道 c16d_1（赤い 山・青い 山の 両方から 下りられる。まん中で いっしょに なる）→ 光る 森 c16d_2（暗い 沢 … world/qv-scenes-c16d.js）→ 山の 心ぞう c16d_3（太鼓も 同じ ファイル）→ 光の 下 c16d_4
//   ・下りる 所: 2つの 山の 主の 広間の「根の 口」（どちらの 幕も 終わったら。1人ずつ 下りるので、家族が べつべつの 山から 来て よい）
import { T } from '../tiles.js';
import { TD } from './c16-tiles.js';
import { npc, tableOr, after, warp, trig, act, gate, near, base, chests, add } from './c16-kit.js';
import { C16B_MAP } from './c16b-flags.js';
import { C16C_MAP } from './c16c-flags.js';
import { HALL_POS16B } from './c16b-rows.js';
import { HALL_POS16C } from './c16c-rows.js';
import { C16D, C16D_MAP, C16D_NEED, C16D_TABLE, C16D_TRACKS, PART5_C16D_OPEN } from './c16d-flags.js';
import { C16D_MARK, C16D_LAMPS, C16D_CHEST_IDS, C16D_ROOT_NAME, C16D_FOREST_NAME, C16D_SWAMP_NAME, C16D_HEART_NAME, C16D_DOOR_NAME } from './c16d-names.js';
import { ROOT_ROWS16D, ROOT_POS16D, ROOT_CHESTS16D, FOREST_ROWS16D, FOREST_POS16D, FOREST_CHESTS16D, LAMPS16D, SWAMP16D, HEART_ROWS16D, HEART_POS16D, HEART_CHESTS16D, DOOR_ROWS16D, DOOR_POS16D, VALLEY_POS16D } from './c16d-rows.js';

export const C16D_CHESTS = { c16d_b1: { item: 'star_shard', n: 17 }, c16d_b2: { item: 'silver_shard', n: 20 }, c16d_b3: { gold: 34000 }, c16d_b4: { item: 'star_sand', n: 18 }, c16d_b5: { item: 'land_shard', n: 18 }, c16d_b6: { gold: 36000 } };
const LEG = {
  '#': TD.CLIFF, '%': TD.WALL, g: TD.GROUND, m: TD.MOSS, p: TD.PATH, 1: TD.ROOTR, 2: TD.ROOTB, 3: TD.MEET, h: TD.HALL, f: TD.GEMFLOOR, e: TD.PALE, w: TD.POOL, S: TD.SHROOM, s: TD.SHROOMS, F: TD.FERN, b: TD.BELL, r: TD.ROCK,
  M: TD.GEMR, B: TD.GEMB, t: TD.TWIN, P: TD.PILLAR, l: TD.LAMP, o: TD.DRUM, H: TD.HEART1, G: TD.DOOR, '.': TD.FILL,
};
const SAFE = 'safe:c16d';
// under16 … 地面の 下: 昼も 夜も 同じ 明るさ（render/c15-light.js）
const look = { kind: 'dungeon', indoor: true, under16: 1, ground: TD.GROUND, outside: 'c16forest', bg2d: '#1c2140' };

function buildRoot() {
  const P = ROOT_POS16D, rows = ROOT_ROWS16D, m = base(C16D_MAP.root, C16D_ROOT_NAME, rows, LEG, SAFE, { ...look, bgm: C16D_TRACKS.root, prints: [{ art: 'rootjoin', x: P.join.x, y: P.join.y, w: 15, h: 11 }], scenery: P.arch.map((a) => ({ ...a })) });
  for (const d of P.south) warp(m, d, C16D_MAP.forest, FOREST_POS16D.arrive, 'down');
  chests(m, ROOT_CHESTS16D, C16D_CHEST_IDS.slice(0, 2), C16D_CHESTS);
  for (const R of [P.redScene, P.blueScene]) trig(m, 'c16d_start_event', R, after([], C16D.start));
  trig(m, 'c16d_meet_event', P.meetScene, after(C16D.start, C16D.meet));
  const quiet = [P.redIn, P.blueIn, P.southIn, P.join, { x: 9, y: 6 }, { x: 37, y: 6 }];
  m.zoneAt = (x, y) => (rows[y]?.[x] === 'g' && !near(quiet, x, y, 5) ? tableOr(C16D_TABLE.root, SAFE) : SAFE);
  if (tableOr(C16D_TABLE.root, '')) m.spawnCounts = { [C16D_TABLE.root]: 6 };
  return m;
}
function buildForest() {
  const P = FOREST_POS16D, S = SWAMP16D, rows = FOREST_ROWS16D, m = base(C16D_MAP.forest, C16D_FOREST_NAME, rows, LEG, SAFE, { ...look, bgm: C16D_TRACKS.forest, steps16: 1 });
  for (const d of P.north) warp(m, d, C16D_MAP.root, ROOT_POS16D.southIn, 'up');
  for (const d of P.east) warp(m, d, C16D_MAP.heart, HEART_POS16D.arrive, 'right', after(C16D.dark));
  chests(m, FOREST_CHESTS16D, C16D_CHEST_IDS.slice(2, 5), C16D_CHESTS);
  trig(m, 'c16d_forest_event', P.scene, after([], C16D.forest));
  trig(m, 'c16d_swamp_event', P.swampScene, after(C16D.forest, [C16D_MARK.swamp, C16D.dark]));
  trig(m, 'c16d_dark_event', P.darkScene, after(C16D_MARK.swamp, C16D.dark));
  LAMPS16D.forEach((q, i) => { gate(m, q, TD.LAMP, TD.LAMP_ON, C16D_LAMPS[i]); act(m, q.x, q.y, `c16d_x_lamp${i + 1}`); });
  // だれかが わたったら、浅い 所が 光る 道に なって のこる
  for (const [x, y] of S.cells) gate(m, { x, y }, TD.POOL, TD.MOSS, C16D.dark);
  m.palFaint = [[S.y0 - 4, S.y1 + 4]]; // 沢の まわり: 相棒を うすく（浅い 所と 自分が かくれない。石の 道と 同じ）
  m.npcs.push(npc('c16d_nap', '光るねずみ', [P.nap.x, P.nap.y], 'mon:c16d_mouse', 'c16d_x_mouse', { show: after(C16D.dark) }));
  m.areaName = (x, y) => (y >= S.y0 && y <= S.y1 ? C16D_SWAMP_NAME : C16D_FOREST_NAME);
  const quiet = [P.arrive, P.stand, P.mouse, P.eastIn, P.darkStand, P.nap, S.near, S.far];
  m.zoneAt = (x, y) => ('gm'.includes(rows[y]?.[x]) && (y < S.y0 - 4 || y > S.y1 + 4) && !near(quiet, x, y, 5) ? tableOr(C16D_TABLE.forest, SAFE) : SAFE);
  if (tableOr(C16D_TABLE.forest, '')) m.spawnCounts = { [C16D_TABLE.forest]: 8 };
  return m;
}
function buildHeart() {
  const P = HEART_POS16D, C = P.heart, m = base(C16D_MAP.heart, C16D_HEART_NAME, HEART_ROWS16D, LEG, SAFE, { ...look, ground: TD.HALL, outside: 'c16heart', bg2d: '#1c1838', bgm: C16D_TRACKS.heart });
  for (const d of P.west) warp(m, d, C16D_MAP.forest, FOREST_POS16D.eastIn, 'left');
  for (const d of P.north) warp(m, d, C16D_MAP.door, DOOR_POS16D.arrive, 'up', after(C16D.name));
  chests(m, HEART_CHESTS16D, C16D_CHEST_IDS.slice(5), C16D_CHESTS);
  m.gates.push({ ...C, open: TD.HEART3, closed: TD.HEART1, flag: C16D.beat, levels: [[C16D.beat, TD.HEART3], [C16D_MARK.b1, TD.HEART2]] });
  trig(m, 'c16d_heart_event', P.scene, after([], C16D.heart));
  trig(m, 'c16d_boss_event', P.born, after(C16D.beat, C16D.boss));
  trig(m, 'c16d_name_event', P.born, after(C16D.boss, C16D.name));
  trig(m, 'c16d_north_event', P.light, after([], C16D.name));
  for (let y = C.y - 1; y <= C.y; y++) for (let x = C.x - 2; x <= C.x + 2; x++) act(m, x, y, 'c16d_x_heart', after(C16D.heart));
  for (const q of P.drums) act(m, q.x, q.y, 'c16d_x_drum');
  m.npcs.push(npc('c16d_sleeper', 'ヒエモエ', [P.sleep.x, P.sleep.y], 'mon:c16d_hiemoe~calm', 'c16d_x_hiemoe', { dir: 'left', big: true, show: after(C16D.boss) }));
  return m;
}
function buildDoor() {
  const P = DOOR_POS16D, m = base(C16D_MAP.door, C16D_DOOR_NAME, DOOR_ROWS16D, LEG, SAFE, { ...look, ground: TD.PALE, bgm: C16D_TRACKS.door, prints: P.iron.map(([x, y]) => ({ art: 'iron', x, y, w: 2, h: 3 })) });
  for (const d of P.south) warp(m, d, C16D_MAP.heart, HEART_POS16D.northIn, 'down');
  trig(m, 'c16d_door_event', P.scene, after(C16D.name, C16D.act4));
  trig(m, 'c16d_door_late', P.scene, after(C16D.act4)); // まだ 見て いない 人だけ（台本の 中で たしかめる）
  for (const x of [-1, 0, 1]) act(m, P.door.x + x, P.door.y, 'c16d_x_door');
  return m;
}
export function attachC16d(maps, open = PART5_C16D_OPEN) {
  add(maps, [buildRoot(), buildForest(), buildHeart(), buildDoor()]);
  if (!open) return;
  // 主の 広間の 根の 口: 両方の 山が 終わったら 下りられる。片方だけの 間は 今までの ひとこと
  for (const [map, H, id, inn, up] of [[C16B_MAP.hall, HALL_POS16B, 'c16b_x_root', ROOT_POS16D.redIn, ROOT_POS16D.red], [C16C_MAP.hall, HALL_POS16C, 'c16c_x_root', ROOT_POS16D.blueIn, ROOT_POS16D.blue]]) {
    const m = maps[map]; if (!m) continue;
    for (const t of m.triggers) if (t.id === id) t.show = after(t.show?.all || [], C16D_NEED.filter((f) => !t.show?.all?.includes(f)));
    warp(m, H.root, C16D_MAP.root, inn, 'down', after(C16D_NEED));
    for (const d of up) warp(maps[C16D_MAP.root], d, map, { x: H.root.x, y: H.root.y + 2 }, 'down');
  }
  // 名前を つける とちゅうで 切れて、谷に いる 人も つづきから
  const v = maps.c16a_valley, p = VALLEY_POS16D.plate; if (!v) return;
  trig(v, 'c16d_name_event', VALLEY_POS16D.scene, after(C16D.boss, C16D.name));
  // 名前が ついたら、立て札が 立つ（名前を 見る・1回だけ かえる）
  const g = { ...p, open: T.C16A_SIGN, closed: v.tiles[p.y * v.w + p.x], flag: C16D.name };
  v.gates.push(g); v.gateAt?.set(p.y * v.w + p.x, g); act(v, p.x, p.y, 'c16d_x_plate', after(C16D.name));
}
