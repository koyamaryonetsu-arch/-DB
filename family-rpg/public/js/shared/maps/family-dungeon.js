// 家族ダンジョンの 地図（data/family-dungeon.js）。1つの 地図に 部屋が ならぶ（行き来は world/qv-scenes-fd.js が うつす）
//   町の 入口（ルミナの町の 広場）は FAMILY_DUNGEON_OPEN の 時だけ
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { FAMILY_DUNGEON_OPEN, FD_MAPS, FD_HALLS, FD_NAME, fdOf } from '../data/family-dungeon.js';

const KEY = { ' ': T.VOID, '#': T.HEDGE, '.': T.GRASS, f: T.FLOWERS, '=': T.STONE_PATH, l: T.LAMP, S: T.STATUE, r: T.CARPET, p: T.PLAZA, D: T.DOOR, '~': T.FOUNTAIN };
// A「つかまえろ」の 庭（生けがきの 小島の まわりを ぐるぐる 走れる）
const CATCH = [
  '#################',
  '#...............#',
  '#.f...........f.#',
  '#...##.....##...#',
  '#...#.......#...#',
  '#...............#',
  '#.......f.......#',
  '#......f~f......#',
  '#.......f.......#',
  '#...............#',
  '#...#.......#...#',
  '#...##.....##...#',
  '#.f...........f.#',
  '#...............#',
  '#......===......#',
  '#l.....===.....l#',
  '########D########',
];
// 主の 庭
const BOSS = [
  '###################',
  '#S...............S#',
  '#.................#',
  '#....f.......f....#',
  '#...###.....###...#',
  '#.................#',
  '#........p........#',
  '#.......ppp.......#',
  '#......ppppp......#',
  '#.......ppp.......#',
  '#........p........#',
  '#.................#',
  '#...###.....###...#',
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
// 部屋 … 左上（x, y）・rows・はじめに 立つ 所（start）
export const FD_ROOM = {
  catch: { x: 8, y: 8, rows: CATCH, start: [8.5, 14.6] },
  boss: { x: 42, y: 8, rows: BOSS, start: [9.5, 15.6], foe: [9.5, 6.5] },
};
export const HALL_ROOM = { x: 8, y: 8, rows: PRIZE, start: [7.5, 8.6], row: [7.5, 5.6], chest: [7.5, 3.6] };
for (const r of [...Object.values(FD_ROOM), HALL_ROOM]) { r.w = r.rows[0].length; r.h = r.rows.length; }
export const FD_GATE = { x: 60, y: 35 }; // 町の 広場
export const FD_OUT = { map: 'overworld', x: FD_GATE.x + 0.5, y: FD_GATE.y + 2.6, dir: 'down' };

function build(id, rooms, W, H, name = FD_NAME) {
  const tiles = new Array(W * H).fill(T.VOID), actions = [], triggers = [];
  for (const r of rooms) r.rows.forEach((row, j) => [...row].forEach((c, i) => {
    const x = r.x + i, y = r.y + j;
    tiles[y * W + x] = KEY[c];
    if (c === 'D') triggers.push({ id: `fd_out_${x}`, x, y, w: 1, h: 1, script: 'fd_out' });
  }));
  // 部屋の まわりは 森（画面の はしが まっ黒に ならない ように）
  for (const r of rooms) for (let y = Math.max(0, r.y - 8); y < Math.min(H, r.y + r.h + 11); y++) for (let x = Math.max(0, r.x - 7); x < Math.min(W, r.x + r.w + 7); x++) if (tiles[y * W + x] === T.VOID) tiles[y * W + x] = T.TREE;
  for (const t of triggers) for (let y = t.y + 1; y <= t.y + 3; y++) for (let x = t.x - 1; x <= t.x + 1; x++) tiles[y * W + x] = x === t.x ? T.STONE_PATH : T.GRASS; // とびらの 外（木で とびらが かくれない）
  return {
    id, name, kind: 'dungeon', bgm: 'festival', dark: false, indoor: true, famOnly: true, // famOnly … 仲間・魔物・ゲスト・馬車は 入口で 待つ
    w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers, actions, sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => name, bgmAt: () => 'festival', spawnCounts: {},
  };
}
export function attachFamilyDungeon(maps, open = FAMILY_DUNGEON_OPEN) {
  for (const id of FD_MAPS) maps[id] = build(id, Object.values(FD_ROOM), 70, 38, fdOf('chase').name);
  for (const id of FD_HALLS) maps[id] = build(id, [HALL_ROOM], 32, 32);
  if (!open) return maps;
  const ow = maps.overworld, G = FD_GATE, set = (x, y, v) => { ow.tiles[y * ow.w + x] = v; };
  set(G.x, G.y, T.STAIRS_DOWN); set(G.x - 2, G.y, T.LAMP); set(G.x + 2, G.y, T.LAMP); set(G.x, G.y + 1, T.STONE_PATH);
  ow.triggers.push({ id: 'fd_gate', x: G.x, y: G.y, w: 1, h: 1, script: 'fd_gate' });
  ow.npcs.push(npc('fd_guide', '家族ダンジョンの案内人', [G.x - 1, G.y + 1], 'girl', 'fd_gate', { dir: 'down' }));
  ow.npcs.push(npc('fd_maru', 'チョロマル', [G.x + 1, G.y], 'mon:fd_nushi', 'fd_gate', { dir: 'down' })); // 入口の 目じるし（主が 遊びに さそって いる）
  return maps;
}
