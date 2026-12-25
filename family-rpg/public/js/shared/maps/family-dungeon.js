// 家族ダンジョンの 地図（data/family-dungeon.js）。1つの 地図に 部屋が ならぶ（行き来は world/qv-scenes-fd.js が うつす）
//   町の 入口（ルミナの町の 広場）は FAMILY_DUNGEON_OPEN の 時だけ
//   かざり（木馬・風車・旗 など）は map.fdProps（絵は client/render/fd-props.js）。rows の 'x' … 草の 上に かざりが ある マス（map.fdSolid。通れない）
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { FAMILY_DUNGEON_OPEN, FD_MAPS, FD_HALLS, FD_NAME, fdOf } from '../data/family-dungeon.js';

const KEY = { ' ': T.VOID, '#': T.HEDGE, '.': T.GRASS, x: T.GRASS, f: T.FLOWERS, '=': T.STONE_PATH, l: T.LAMP, S: T.STATUE, r: T.CARPET, p: T.PLAZA, D: T.DOOR, '~': T.FOUNTAIN, G: T.HEDGE };
// A「つかまえろ」の 遊び場（かざりの 小島の まわりを ぐるぐる 走れる）
const CATCH = [
  '#################',
  '#...............#',
  '#.f...........f.#',
  '#...xx.....xx...#',
  '#...x.......x...#',
  '#...............#',
  '#.......f.......#',
  '#......f~f......#',
  '#.......f.......#',
  '#...............#',
  '#...x.......x...#',
  '#...xx.....xx...#',
  '#.f...........f.#',
  '#...............#',
  '#......===......#',
  '#l.....===.....l#',
  '########D########',
];
// B「せーの！」の 広場（おくに 大岩）
const SYNC = [
  '#######GGG#######',
  '#f....xxxxx....f#',
  '#......xxx......#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#...............#',
  '#f.....===.....f#',
  '#l.....===.....l#',
  '########D########',
];
// C「みんなで答えよう」の 舞台
const QUIZ = [
  '#################',
  '#l.............l#',
  '#rrrrrrrrrrrrrrr#',
  '#rrrrrrrrrrrrrrr#',
  '#rrrrrrrrrrrrrrr#',
  '#rrrrrrrrrrrrrrr#',
  '#rrrrrrrrrrrrrrr#',
  '#...............#',
  '#.x...........f.#',
  '#......===......#',
  '#......===......#',
  '########D########',
];
// D「おにごっこ」の 庭（どの 道も 行き止まりなし）
const ONI = [
  '#########GGG#########',
  '#...................#',
  '#...................#',
  '#..####..###..####..#',
  '#..####..###..####..#',
  '#...................#',
  '#...................#',
  '#..##..###.###..##..#',
  '#..##..#.....#..##..#',
  '#..##...........##..#',
  '#..##..#.....#..##..#',
  '#..##..###.###..##..#',
  '#...................#',
  '#...................#',
  '#..####..###..####..#',
  '#..####..###..####..#',
  '#...................#',
  '#l.......===.......l#',
  '##########D##########',
];
// 主の 広場（サーカスの 丸い 舞台）
const BOSS = [
  '###################',
  '#l...............l#',
  '#.................#',
  '#....f.......f....#',
  '#...xxx.....xxx...#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#.................#',
  '#...xxx.....xxx...#',
  '#....f.......f....#',
  '#.................#',
  '#.................#',
  '#l......===......l#',
  '#########D#########',
];
// 宝の 部屋（ならんで 喜ぶ）
const PRIZE = [
  '###############',
  '#S.f.f.f.f.f.S#',
  '#.............#',
  '#l.rrrrrrrrr.l#',
  '#..rrrrrrrrr..#',
  '#f.rrrrrrrrr.f#',
  '#..rrrrrrrrr..#',
  '#.............#',
  '#.f....=....f.#',
  '#l.....=.....l#',
  '#######D#######',
];
const p = (s, x, y, k = 1) => ({ s: `fd_p_${s}`, x, y, k });
// 部屋 … 左上（x, y）・rows・はじめに 立つ 所（start）・かざり（props。部屋の 左上から）
export const FD_ROOM = {
  catch: { x: 8, y: 9, rows: CATCH, start: [8.5, 13.7], props: [
    p('horse', 5, 3.95), p('stump', 4.5, 4.95), p('slide', 12.1, 4.7), p('ball_r', 4.5, 10.9), p('horse2', 5.1, 11.95), p('mush', 12.5, 10.95), p('blocks', 12, 11.95),
    p('mill', 2.6, 0.2), p('flags', 6.4, 0.3), p('flags', 10.6, 0.3), p('mill', 14.4, 0.2), p('balloon_r', 0.7, 0.3), p('balloon_y', 16.3, 0.3), p('arch', 8.5, 16.95, 0.85)] },
  sync: { x: 8, y: 47, rows: SYNC, start: [8.5, 10.7], props: [
    p('banner_b', 2, 0.3), p('flags', 4.6, 0.3), p('flags', 12.4, 0.3), p('banner_b', 15, 0.3), p('mush', 1.6, 6), p('stump', 15.4, 7), p('arch', 8.5, 13.95, 0.85)] },
  quiz: { x: 40, y: 47, rows: QUIZ, start: [8.5, 8.6], props: [
    p('curtain', 8.5, 1.2), p('host', 2.5, 8.95), p('balloon_r', 0.8, 0.3), p('balloon_y', 16.2, 0.3), p('arch', 8.5, 11.95, 0.85)] },
  oni: { x: 72, y: 45, rows: ONI, start: [10.5, 16.6], foe: [10.5, 8.6], gate: [10.5, 1.4], props: [
    p('banner_r', 4, 0.3), p('mill', 1.6, 0.2), p('flags', 6.6, 0.3), p('flags', 14.4, 0.3), p('banner_r', 17, 0.3), p('mill', 19.4, 0.2)] },
  boss: { x: 42, y: 11, rows: BOSS, start: [9.5, 14.6], foe: [9.5, 5.5], floor: { s: 'fd_l_ring', x: 9.5, y: 8.5 }, props: [
    p('tent', 9.5, 0.6), p('star', 4.6, 0.35), p('star', 14.4, 0.35), p('banner_y', 2.2, 0.3), p('banner_y', 16.8, 0.3),
    p('ball_s', 4.7, 4.95), p('box_r', 6.1, 4.95), p('box_b', 12.7, 4.95), p('ball_s', 14.2, 4.95), p('box_b', 4.7, 12.95), p('ball_r', 6.2, 12.95), p('ball_r', 12.7, 12.95), p('box_r', 14.2, 12.95), p('arch', 9.5, 17.95, 0.85)] },
};
export const HALL_ROOM = { x: 8, y: 9, rows: PRIZE, start: [7.5, 8.6], row: [7.5, 5.6], chest: [7.5, 3.6], props: [p('flags', 4, 0.3), p('star', 7.5, 0.35), p('flags', 11, 0.3), p('balloon_r', 1, 0.3), p('balloon_y', 14, 0.3), p('arch', 7.5, 10.95, 0.85)] };
for (const r of [...Object.values(FD_ROOM), HALL_ROOM]) { r.w = r.rows[0].length; r.h = r.rows.length; }
export const FD_GATE = { x: 60, y: 35 }; // 町の 広場
export const FD_OUT = { map: 'overworld', x: FD_GATE.x + 0.5, y: FD_GATE.y + 2.6, dir: 'down' };

function build(id, rooms, W, H, name = FD_NAME) {
  const tiles = new Array(W * H).fill(T.VOID), actions = [], triggers = [], fdProps = [], fdSolid = new Set(), set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y * W + x] = t; };
  // 部屋の まわりは 森（画面の はしが まっ黒に ならない ように）
  for (const r of rooms) for (let y = Math.max(0, r.y - 9); y < Math.min(H, r.y + r.h + 11); y++) for (let x = Math.max(0, r.x - 7); x < Math.min(W, r.x + r.w + 7); x++) if (tiles[y * W + x] === T.VOID) tiles[y * W + x] = T.TREE;
  for (const r of rooms) {
    for (let x = r.x - 1; x <= r.x + r.w; x++) for (let y = r.y - 2; y < r.y; y++) set(x, y, T.GRASS); // かざりが 立つ 所（中からは 行けない）
    r.rows.forEach((row, j) => [...row].forEach((c, i) => {
      const x = r.x + i, y = r.y + j;
      set(x, y, KEY[c]);
      if (c === 'x') fdSolid.add(`${x},${y}`);
      if (c === 'D') triggers.push({ id: `fd_out_${x}_${y}`, x, y, w: 1, h: 1, script: 'fd_out' });
    }));
    r.props.forEach((q, i) => fdProps.push({ id: `p${r.x}_${r.y}_${i}`, s: q.s, x: r.x + q.x, y: r.y + q.y, d: 'down', z: 0, k: q.k }));
    if (r.floor) fdProps.push({ id: `f${r.x}`, s: r.floor.s, x: r.x + r.floor.x, y: r.y + r.floor.y, d: 'down', z: 0, k: 1 });
  }
  for (const t of triggers) for (let y = t.y + 1; y <= t.y + 3; y++) for (let x = t.x - 1; x <= t.x + 1; x++) set(x, y, x === t.x ? T.STONE_PATH : T.GRASS); // とびらの 外（木で とびらが かくれない）
  return {
    id, name, kind: 'dungeon', bgm: 'festival', dark: false, indoor: true, famOnly: true, // famOnly … 仲間・魔物・ゲスト・馬車は 入口で 待つ
    fdProps, fdSolid,
    w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers, actions, sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => name, bgmAt: () => 'festival', spawnCounts: {},
  };
}
export function attachFamilyDungeon(maps, open = FAMILY_DUNGEON_OPEN) {
  for (const id of FD_MAPS) maps[id] = build(id, Object.values(FD_ROOM), 101, 76, fdOf('chase').name);
  for (const id of FD_HALLS) maps[id] = build(id, [HALL_ROOM], 31, 32);
  if (!open) return maps;
  const ow = maps.overworld, G = FD_GATE, set = (x, y, v) => { ow.tiles[y * ow.w + x] = v; };
  set(G.x, G.y, T.STAIRS_DOWN); set(G.x - 2, G.y, T.LAMP); set(G.x + 2, G.y, T.LAMP); set(G.x, G.y + 1, T.STONE_PATH);
  ow.triggers.push({ id: 'fd_gate', x: G.x, y: G.y, w: 1, h: 1, script: 'fd_gate' });
  ow.npcs.push(npc('fd_guide', '家族ダンジョンの案内人', [G.x - 1, G.y + 1], 'girl', 'fd_gate', { dir: 'down' }));
  ow.npcs.push(npc('fd_maru', 'チョロマル', [G.x + 1, G.y], 'mon:fd_nushi', 'fd_gate', { dir: 'down' })); // 入口の 目じるし（主が 遊びに さそって いる）
  return maps;
}
