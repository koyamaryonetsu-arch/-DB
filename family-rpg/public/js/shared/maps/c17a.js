// 第5部 第3章 第1幕「とびらの中」（第159回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第2章 第4幕の あと）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   星の 穴の 底の とびら（c16d_4）→ 鉄の森 c17a_iron（広場・毛布くばり・ピカピカン・海への 割れ目）→ 卵番の 部屋 c17a_room（第2幕は 奥の 戸の 向こうから）
import { SHOPS } from '../data/shops.js';
import { C15A_SHOP_TOOLS } from '../data/items-c15a.js';
import { C17A_SHOP_ADD } from '../data/items-c17a.js';
import { SEA_PLACES } from './ch2.js';
import { npc, tableOr, after, warp, trig, act, gate, near, base, chests, add } from './c16-kit.js';
import { C16D_MAP } from './c16d-flags.js';
import { DOOR_POS16D } from './c16d-rows.js';
import { TE } from './c17a-tiles.js';
import { C17A, C17A_MAP, C17A_NEED, C17A_TABLE, C17A_TRACKS, C17A_SHOP_OPEN, PART5_C17A_OPEN, hideC17a } from './c17a-flags.js';
import { C17A_MARK, C17A_CHEST_IDS, C17A_SHOP, C17A_IRON_NAME, C17A_PLAZA_NAME, C17A_CRACK_NAME, C17A_ROOM_NAME, PIKA17, roboArt17 } from './c17a-names.js';
import { IRON_ROWS17A, IRON_POS17A, IRON_CHESTS17A, DECOR17A, ROBOS17A, PILES17A, PLATES17A, DENTS17A, DEEP17A, ROOM_ROWS17A, ROOM_POS17A, ROOM_CHESTS17A } from './c17a-rows.js';
import { landName } from '../land-names.js';

export const C17A_CHESTS = { c17a_b1: { item: 'star_shard', n: 18 }, c17a_b2: { item: 'land_shard', n: 20 }, c17a_b3: { gold: 38000 }, c17a_b4: { item: 'silver_shard', n: 22 }, c17a_b5: { item: 'star_sand', n: 20 } };
if (!SHOPS[C17A_SHOP]) {
  // ランク24の 品（items-c17a.js）と 道具
  SHOPS[C17A_SHOP] = { name: '森の店', kind: 'general', keeper: '店番のロボット', hello: 'いらっしゃ…すう。\n…お買い得、です。…むにゃ。', items: [...C17A_SHOP_ADD, ...C15A_SHOP_TOOLS] };
  hideC17a(SHOPS, { [C17A_SHOP]: 1 });
}
const LEG = {
  '#': TE.CLIFF, g: TE.GROUND, m: TE.MOSS, p: TE.PATH, f: TE.FLOOR, k: TE.PLATE, n: TE.DENT, N: TE.DEEP, b: TE.LEAVES, T: TE.TREE, U: TE.TRUNK, r: TE.ROCK, R: TE.WORD, K: TE.PILE, w: TE.WATER, G: TE.GATE, '.': TE.FILL,
  '%': TE.WALL, o: TE.ROOM, h: TE.RUG, L: TE.LINES, S: TE.STONE, B: TE.BASKET, l: TE.LAMP, D: TE.BACK,
};
const SAFE = 'safe:c17a';
const look = { kind: 'dungeon', indoor: true, under16: 1, ground: TE.GROUND, outside: 'c17iron', bg2d: '#1e2c28' };
const inside = ([x0, y0, w, h], x, y) => x >= x0 && y >= y0 && x < x0 + w && y < y0 + h;

function buildIron() {
  const P = IRON_POS17A, rows = IRON_ROWS17A, m = base(C17A_MAP.iron, C17A_IRON_NAME, rows, LEG, SAFE, { ...look, ruraHere: true, bgm: C17A_TRACKS.iron, air17: { shafts: 1, motes: 1, tint: '255,238,184' } });
  for (const x of [-1, 0, 1]) { const q = { x: P.door.x + x, y: P.door.y }; gate(m, q, x ? TE.FILL : TE.GATE, x ? TE.GATE_SIDE : TE.GATE_ON, C17A.pika); warp(m, q, C17A_MAP.room, ROOM_POS17A.arrive, 'up', after(C17A.pika)); act(m, q.x, q.y, 'c17a_x_gate', after([], C17A.pika)); }
  chests(m, IRON_CHESTS17A, C17A_CHEST_IDS.slice(0, 4), C17A_CHESTS);
  trig(m, 'c17a_forest_event', P.scene, after(C17A.start, C17A.forest));
  trig(m, 'c17a_robot_event', P.robotScene, after(C17A.forest, C17A.robot));
  trig(m, 'c17a_keeper_event', P.plazaScene, after(C17A.robot, C17A.keeper));
  // 名前の あと、毛布くばりの 前で 切れた 時は、広場の どこからでも
  const [rx, ry, rw, rh] = P.plazaRect; trig(m, 'c17a_blanket_event', { x: rx, y: ry, w: rw, h: rh }, after(C17A.keeper, C17A.round)); trig(m, 'c17a_blanket_event', P.plazaScene, after(C17A.keeper, C17A.round));
  trig(m, 'c17a_pika_event', P.pikaScene, after(C17A.blanket, C17A.pika));
  // 人・ロボット
  m.npcs.push(npc('c17a_first', 'ねむるロボット', [P.first.x, P.first.y], 'c17x_robo_nest', 'c17a_x_nest'));
  DECOR17A.forEach((q, i) => m.npcs.push(npc(`c17a_d${i + 1}`, 'ねむるロボット', [q.x, q.y], roboArt17(i + 1, '_b'), 'c17a_x_robo')));
  ROBOS17A.forEach((q, i) => { // 毛布くばりの 間は、遊びの 物（world/qv-scenes-c17a.js）
    m.npcs.push(npc(`c17a_n${i + 1}`, 'ねむるロボット', [q.x, q.y], roboArt17(i, '_b'), 'c17a_x_robo', { show: after([], C17A.round) }));
    m.npcs.push(npc(`c17a_n${i + 1}b`, 'ねむるロボット', [q.x, q.y], roboArt17(i, '_b'), 'c17a_x_robo', { show: after(C17A.blanket) }));
  });
  m.npcs.push(npc('c17a_shop', '店番のロボット', [P.shop.x, P.shop.y], 'c17x_shop', 'c17a_x_shop', { show: after([C17A_SHOP_OPEN, C17A.keeper]) }));
  m.npcs.push(npc('c17a_bug', 'さびを食べる虫', [P.bug.x, P.bug.y], 'c17x_bug', 'c17a_x_bug', { wander: 1 }));
  m.npcs.push(npc('c17a_hat', '船長のぼうし', [P.hat.x, P.hat.y], 'c17x_hat', 'c17a_x_hat', { solid: false }));
  P.folds.forEach((q, i) => m.npcs.push(npc(`c17a_fold${i + 1}`, 'たたんだ毛布', [q.x, q.y], 'c17x_fold', 'c17a_x_fold', { show: after(C17A.blanket) })));
  m.npcs.push(npc('c17a_pika_nap', PIKA17, [P.pika.x, P.pika.y], 'monf:c17a_pikapikan~sleep@84', 'c17a_x_pika', { show: after(C17A.pika, C17A.act1) }));
  m.npcs.push(npc('c17a_pika_fix', PIKA17, [P.after.x, P.after.y], 'monf:c17a_pikapikan~clean@84', 'c17a_x_pika', { show: after(C17A.act1) }));
  // 調べられる 物
  act(m, P.leaf.x, P.leaf.y, 'c17a_x_leaf'); act(m, P.trunk.x, P.trunk.y, 'c17a_x_trunk'); act(m, P.word.x, P.word.y, 'c17a_x_word'); act(m, DEEP17A.x, DEEP17A.y, 'c17a_x_deep');
  for (const [x, y] of PLATES17A) act(m, x, y, 'c17a_x_plate'); for (const q of PILES17A) act(m, q.x, q.y, 'c17a_x_pile'); for (const [x, y] of DENTS17A) act(m, x, y, 'c17a_x_dent'); for (const q of P.crack) act(m, q.x - 1, q.y, 'c17a_x_crack');
  m.areaName = (x, y) => (inside(P.plazaRect, x, y) ? C17A_PLAZA_NAME : inside(P.crackRect, x, y) ? C17A_CRACK_NAME : C17A_IRON_NAME);
  const quiet = [P.arrive, P.stand, P.robotStand, P.first, P.doorIn, P.pikaStand, P.pika, P.hat, P.after, ...DECOR17A];
  m.zoneAt = (x, y) => ('gm'.includes(rows[y]?.[x]) && !near(quiet, x, y, 5) && !inside(P.plazaRect, x, y) ? tableOr(C17A_TABLE.iron, SAFE) : SAFE);
  if (tableOr(C17A_TABLE.iron, '')) m.spawnCounts = { [C17A_TABLE.iron]: 9 };
  return m;
}
function buildRoom() {
  const P = ROOM_POS17A, m = base(C17A_MAP.room, C17A_ROOM_NAME, ROOM_ROWS17A, LEG, SAFE, { ...look, ground: TE.ROOM, outside: 'c17room', bg2d: '#2c2018', bgm: C17A_TRACKS.room, air17: { motes: 1, tint: '255,196,120', shade: '58,26,10,0.14', spots: [ROOM_POS17A.hole], lamps: 1 } });
  for (const d of P.south) warp(m, d, C17A_MAP.iron, IRON_POS17A.doorIn, 'down');
  chests(m, ROOM_CHESTS17A, C17A_CHEST_IDS.slice(4), C17A_CHESTS);
  trig(m, 'c17a_work_event', P.scene, after(C17A.pika, [C17A_MARK.told, C17A.act1]));
  const k = npc('c17a_keeper', '四角いひと', [P.seat.x, P.seat.y], 'c17x_keeper', 'c17a_x_keeper', { show: after(C17A.act1) }); Object.defineProperty(k, 'name', { get: () => landName('keeper'), enumerable: true }); m.npcs.push(k);
  for (let x = P.lines.x - 2; x <= P.lines.x + 2; x++) act(m, x, P.lines.y, 'c17a_x_lines');
  for (const q of P.stones) act(m, q.x, q.y, 'c17a_x_stone'); act(m, P.basket.x, P.basket.y, 'c17a_x_basket'); for (const x of [-1, 0, 1]) act(m, P.back.x + x, P.back.y, 'c17a_x_back');
  return m;
}
export function attachC17a(maps, open = PART5_C17A_OPEN) {
  add(maps, [buildIron(), buildRoom()]);
  if (!open) return;
  for (const d of IRON_POS17A.south) warp(maps[C17A_MAP.iron], d, C16D_MAP.door, { x: DOOR_POS16D.door.x, y: DOOR_POS16D.door.y + 2 }, 'down'); // 森から とびらの 前へ（閉じて いる 間は 前の 地図と つながない）
  // とびら: たたくと 開く。開いたら 左右に ひらいて 通れる（あとの ひとことは とびらの はし）
  const m = maps[C16D_MAP.door], P = DOOR_POS16D; if (!m) return;
  for (const a of m.actions) if (a.script === 'c16d_x_door') { a.script = 'c17a_knock_event'; a.show = after(C17A_NEED, C17A.start); }
  trig(m, 'c17a_knock_event', { x: P.door.x - 1, y: P.door.y + 2, w: 3, h: 1 }, after(C17A_NEED, C17A.start));
  for (const x of [-1, 0, 1]) {
    const q = { x: P.door.x + x, y: P.door.y }, i = q.y * m.w + q.x, g = { ...q, open: x ? TE.OPEN_SIDE : TE.OPEN, closed: m.tiles[i], flag: C17A.start };
    m.gates.push(g); m.gateAt?.set(i, g); warp(m, q, C17A_MAP.iron, IRON_POS17A.arrive, 'up', after(C17A.start));
  }
  for (const x of [-2, 2]) act(m, P.door.x + x, P.door.y, 'c17a_x_door', after(C17A.start));
  // ルーラ: 森の 広場（卵番に 会った あと）
  const Z = IRON_POS17A; SEA_PLACES[C17A_MAP.iron] = { name: C17A_IRON_NAME, map: C17A_MAP.iron, x: Z.plaza.x, y: Z.plaza.y, rect: Z.plazaRect, need: C17A.keeper, cast: true };
}
