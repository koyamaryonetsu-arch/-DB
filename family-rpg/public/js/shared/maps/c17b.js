// 第5部 第3章 第2幕「ねむる卵の船」（第159回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第1幕の あと）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   卵番の 部屋（c17a_room）の 奥の 戸 → ゆりかごの 間 c17b_cradle（1023の ゆりかご ＋ 一番 奥の 1024番）→ 船の 庭 c17b_garden。帰りは 走って 鉄の 森へ（おなじ 道）
//   昔の 夜の 海岸 c17b_past は 場面だけ（中で 切れて 入り直した 人は、1歩 動くと 庭の 入り口へ）
import { C17C_FLOAT } from './c17c-flags.js';
import { SEA_PLACES } from './ch2.js';
import { npc, tableOr, after, warp, trig, act, gate, near, base, chests, add } from './c16-kit.js';
import { T } from '../tiles.js';
import { TE } from './c17a-tiles.js';
import { TB } from './c17b-tiles.js';
import { C17A, C17A_MAP } from './c17a-flags.js';
import { IRON_POS17A, ROOM_POS17A } from './c17a-rows.js';
import { roboArt17 } from './c17a-names.js';
import { C17B, C17B_NEED, C17B_MAP, C17B_PAST, C17B_TABLE, C17B_TRACKS, C17B_BATTLE, PART5_C17B_OPEN } from './c17b-flags.js';
import { C17B_MARK, C17B_CHEST_IDS, C17B_CRADLE_NAME, C17B_GARDEN_NAME, C17B_PAST_NAME, GUESS17B, KAZO17 } from './c17b-names.js';
import { HALL_ROWS17B, HALL_POS17B as H, HALL_CHESTS17B, CRADLES17B, cradle17, YARD_ROWS17B, YARD_POS17B as Y, YARD_CHESTS17B, PAST_ROWS17B } from './c17b-rows.js';
import { landName } from '../land-names.js';

export const C17B_CHESTS = { c17b_b1: { item: 'star_shard', n: 18 }, c17b_b2: { item: 'land_shard', n: 20 }, c17b_b3: { gold: 39000 }, c17b_b4: { item: 'silver_shard', n: 22 }, c17b_b5: { item: 'star_sand', n: 20 } };
const LEG = {
  '%': TB.WALL, I: TB.RIB, o: TB.FLOOR, a: TB.AISLE, e: TB.CLEAR, c: TB.CRADLE, s: TB.SHELL, l: TB.LAMP, D: TB.DOOR, '.': TB.FILL,
  '*': TB.SKY, M: TB.MOON, v: TB.BUMP, g: TB.GRASS, p: TB.WAY, f: TB.FLOWER, b: TB.BED, T: TB.TREE, B: TB.SLAB,
  S: T.C15A_SAND, W: T.C15A_WET, F: T.C15A_FOAM, w: T.C15A_SEA, R: T.C15A_ROCK,
};
const SAFE = 'safe:c17b';
const look = { kind: 'dungeon', indoor: true, under16: 1 };
const keeper = (id, x, y, show) => { const k = npc(id, '四角いひと', [x, y], 'c17x_keeper', 'c17b_x_keeper', { show }); Object.defineProperty(k, 'name', { get: () => landName('keeper'), enumerable: true }); return k; };
const QUIET = GUESS17B.map((q) => cradle17(q.n));

function buildHall() {
  const rows = HALL_ROWS17B, m = base(C17B_MAP.cradle, C17B_CRADLE_NAME, rows, LEG, SAFE, { ...look, ruraHere: true, ground: TB.FLOOR, outside: 'c17hall', bg2d: '#141c20', bgm: C17B_TRACKS.cradle, air17: { motes: 1, tint: '255,214,150' }, cradles17: 1 });
  for (const d of H.south) warp(m, d, C17A_MAP.room, { x: ROOM_POS17A.back.x, y: ROOM_POS17A.back.y + 2 }, 'down', after([], C17B.wake)); // 走る 間は、みんなが 着くまで 出ない（world/qv-scenes-c17b.js）
  for (const d of H.south) warp(m, { x: d.x, y: d.y - 1 }, C17A_MAP.room, { x: ROOM_POS17A.back.x, y: ROOM_POS17A.back.y + 2 }, 'down', after(C17B.act2));
  for (const x of [-1, 0, 1]) { const q = { x: H.door.x + x, y: H.door.y }; gate(m, q, x ? TB.FILL : TB.DOOR, x ? TB.DOOR_SIDE : TB.DOOR_ON, C17B.last); warp(m, q, C17B_MAP.garden, Y.arrive, 'up', after(C17B.last)); }
  chests(m, HALL_CHESTS17B, C17B_CHEST_IDS.slice(0, 3), C17B_CHESTS);
  trig(m, 'c17b_cradle_event', H.scene, after(C17B.start, C17B.found));
  trig(m, 'c17b_last_event', H.lastScene, after(C17B.guess, C17B.last));
  m.npcs.push(keeper('c17b_keeper1', H.stand.x + 4, H.stand.y - 1, after(C17B.found, C17B.last)));
  m.npcs.push(npc('c17b_1024', 'ゆりかご', [H.last.x, H.last.y], 'c17bx_bed', 'c17b_x_last', { show: after([], C17B.last) }), npc('c17b_1024b', 'ゆりかご', [H.last.x, H.last.y], 'c17bx_bed_on', 'c17b_x_last', { show: after(C17B.last) }));
  m.npcs.push(npc('c17b_dust', '小さなロボ', [H.robo.x, H.robo.y], 'c17bx_dust', 'c17b_x_dust', { wander: 1 }), npc('c17b_light', '丸い明かり', [H.light.x, H.light.y], 'c17bx_light', 'c17b_x_light', { wander: 1 }));
  // 番号札: 通り道の そばの ゆりかごは どれも。7・388・640は 自分の 文
  const own = { 7: 'c17b_x_n7', 388: 'c17b_x_n388', 640: 'c17b_x_n640' };
  for (const q of CRADLES17B) { if (own[q.n]) act(m, q.x, q.y, own[q.n]); else if ([-3, -2, -1, 1, 2, 3].some((d) => 'ae'.includes(rows[q.y][q.x + d] || '?')) || [-2, 2].some((d) => 'ae'.includes(rows[q.y + d]?.[q.x] || '?'))) act(m, q.x, q.y, 'c17b_x_tag'); }
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === 's') act(m, x, y, 'c17b_x_shell'); if (ch === 'l') act(m, x, y, 'c17b_x_lamp', after(C17B.guess)); }));
  const quiet = [H.stand, H.stand1, H.last, H.robo, ...QUIET];
  m.zoneAt = (x, y) => ('os'.includes(rows[y]?.[x] || '?') && !near(quiet, x, y, 5) ? tableOr(C17B_TABLE.cradle, SAFE) : SAFE);
  if (tableOr(C17B_TABLE.cradle, '')) m.spawnCounts = { [C17B_TABLE.cradle]: 9 };
  return m;
}
function buildYard() {
  const rows = YARD_ROWS17B, m = base(C17B_MAP.garden, C17B_GARDEN_NAME, rows, LEG, SAFE, { ...look, ruraHere: true, ground: TB.GRASS, outside: 'c17yard', bg2d: '#1c1c48', bgm: C17B_TRACKS.garden, air17: { motes: 1, tint: '196,176,255' }, sky17: [40, 24] });
  m.scenery = rows.flatMap((r, y) => [...r].map((ch, x) => (ch === 'g' && r[x - 1] === 'g' && r[x + 1] === 'g' && (x * 7 + y * 13 + ((x * y) % 5) * 3) % 17 === 0 ? { k: 'jtuft0', x: x + 0.5, y: y + 0.7 } : null)).filter(Boolean)); // 風に ゆれる 紫の 草（絵だけ。通れる）
  for (const d of Y.south) warp(m, d, C17B_MAP.cradle, H.doorIn, 'down');
  chests(m, YARD_CHESTS17B, C17B_CHEST_IDS.slice(3), C17B_CHESTS);
  trig(m, 'c17b_garden_event', Y.scene, after(C17B.last, C17B.yard));
  for (const z of [Y.scene, Y.again]) { trig(m, 'c17b_count_event', z, after(C17B.voice, C17B.calm)); trig(m, 'c17b_wake_event', z, after(C17B.calm, C17B.wake)); }
  m.npcs.push(keeper('c17b_keeper2', Y.stand.x - 4, Y.stand.y, after(C17B.yard, C17B.wake)));
  m.npcs.push(npc('c17b_tree', '木', [Y.tree.x, Y.tree.y], 'c17bx_armtree', 'c17b_x_tree', { show: after([], C17B_MARK.seen) }), npc('c17b_kazo', KAZO17, [Y.tree.x, Y.tree.y], `monf:${C17B_BATTLE.kazo}~calm@84`, 'c17b_x_kazo', { show: after(C17B.calm) }));
  m.npcs.push(npc('c17b_robo', '庭師のロボ', [Y.robo.x, Y.robo.y], 'c17bx_garden', 'c17b_x_robo'), npc('c17b_bug', '羽虫', [Y.bug.x, Y.bug.y], 'c17bx_bug', 'c17b_x_bug', { wander: 1 }));
  for (const x of [-1, 0, 1]) act(m, Y.slab.x + x, Y.slab.y, 'c17b_x_slab');
  for (const q of Y.moons) { act(m, q.x, q.y, 'c17b_voice_event', after(C17B.yard, C17B.voice)); act(m, q.x, q.y, 'c17b_x_moon', after([], C17B.yard)); act(m, q.x, q.y, 'c17b_x_moon', after(C17B.voice)); } // 庭の 話の あとは、月に さわると 船の 声
  act(m, Y.bump.x, Y.bump.y, 'c17b_x_bump', after(C17B.yard)); act(m, 21, 41, 'c17b_x_grass'); act(m, 18, 30, 'c17b_x_grass'); act(m, 30, 18, 'c17b_x_grass');
  const quiet = [Y.arrive, Y.stand, Y.slab, Y.tree, Y.robo];
  m.zoneAt = (x, y) => ('gf'.includes(rows[y]?.[x] || '?') && !near(quiet, x, y, 7) ? tableOr(C17B_TABLE.garden, SAFE) : SAFE);
  if (tableOr(C17B_TABLE.garden, '')) m.spawnCounts = { [C17B_TABLE.garden]: 6 };
  return m;
}
function buildPast() {
  const m = base(C17B_PAST, C17B_PAST_NAME, PAST_ROWS17B, LEG, SAFE, { ground: T.C15A_SAND, outside: 'c15sea', bg2d: '#1c6aa2', bgm: C17B_TRACKS.garden, past17: 1, noRura: { text: '今は、昔の海岸を見ている。\n少し、待とう', exit: true } });
  trig(m, 'c17b_past_event', { x: 0, y: 0, w: m.w, h: m.h });
  return m;
}
export function attachC17b(maps, open = PART5_C17B_OPEN) {
  add(maps, [buildHall(), buildYard(), buildPast()]);
  if (!open) return;
  // 卵番の 部屋: 第1幕の あと、卵番は まだ 毛布の 中（話しかけるか 奥の 戸へ 行くと 起きる）。起きると 奥の 戸が 開く
  const r = maps[C17A_MAP.room], B = ROOM_POS17A.back, k = r.npcs.find((n) => n.id === 'c17a_keeper');
  k.show = after(C17A.act1, C17B.start); k.sprite = 'c17x_keeper_tuck'; k.script = 'c17b_start_event';
  for (const a of r.actions) if (a.script === 'c17a_x_back') { a.script = 'c17b_start_event'; a.show = after(C17B_NEED, C17B.start); }
  trig(r, 'c17b_start_event', ROOM_POS17A.scene, after(C17B_NEED, C17B.start)); trig(r, 'c17b_start_event', { x: B.x - 1, y: B.y + 1, w: 3, h: 1 }, after(C17B_NEED, C17B.start));
  for (const x of [-1, 0, 1]) {
    const q = { x: B.x + x, y: B.y }, i = q.y * r.w + q.x, g = { ...q, open: x ? TE.GATE_SIDE : TE.GATE_ON, closed: r.tiles[i], flag: C17B.start };
    r.gates.push(g); r.gateAt.set(i, g); warp(r, q, C17B_MAP.cradle, H.arrive, 'up', after(C17B.start));
  }
  // 走りぬける 間だけは、糸・リレミト・羽で ぬけない（data/warp-kinds.js の noRura）
  for (const id of [C17B_MAP.cradle, C17B_MAP.garden, C17A_MAP.room]) maps[id].noRura = { from: C17B.wake, until: C17B.act2, text: '船が起きる！　今は、森へ走ろう', exit: true };
  // 鉄の 森: 走りぬけた あとの 場面（とちゅうで 切れた 時は、広場の どこからでも）・空が 白く なったら、ロボットたちが 起きて いる
  const f = maps[C17A_MAP.iron], P = IRON_POS17A, [rx, ry, rw, rh] = P.plazaRect;
  for (const z of [{ x: P.door.x - 4, y: P.door.y + 1, w: 9, h: 11 }, { x: rx, y: ry, w: rw, h: rh }]) trig(f, 'c17b_sky_event', z, after(C17B.wake, C17B.act2));
  const not = (n) => { n.show = { ...(n.show || {}), not: [...(n.show?.not || []), C17B.act2] }; };
  let i = 0; for (const n of [...f.npcs]) {
    if (!/^c17a_(d\d+|n\d+b|first)$/.test(n.id)) continue;
    not(n); const v = n.id === 'c17a_first' ? 0 : n.id.startsWith('c17a_d') ? Number(n.id.slice(6)) : Number(n.id.slice(6, -1)) - 1; i++;
    f.npcs.push(npc(`c17b_up${i}`, '起きたロボット', [n.x, n.y], roboArt17(v), n.id === 'c17a_first' ? 'c17a_x_nest' : 'c17b_x_up', { show: after(C17B.act2) }));
  }
  f.npcs.push(keeper('c17b_keeper3', P.land.x, P.land.y, after(C17B.act2, C17C_FLOAT))); // 相棒と いっしょに 船へ → そのあとは 野営地（c17d.js）
  // ルーラ: ゆりかごの 間（入った あと）
  SEA_PLACES[C17B_MAP.cradle] = { name: C17B_CRADLE_NAME, map: C17B_MAP.cradle, x: H.stand.x, y: H.stand.y + 2, rect: [0, 0, 65, 104], need: C17B.found, cast: true };
}
