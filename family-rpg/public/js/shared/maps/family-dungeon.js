// 家族ダンジョンの 地図（data/family-dungeon.js）。1つの 地図に 部屋が ならぶ（行き来は world/qv-scenes-fd.js が うつす）
//   町の 入口「わいわいの門」（ルミナの町の 広場）→ 門の 広間（FD_LOBBY。ダンジョンごとの 扉）。町の 門は FAMILY_DUNGEON_OPEN の 時だけ
//   かざり（木馬・風車・旗 など）は map.fdProps（絵は client/render/fd-props.js）。rows の 'x' … 草の 上に かざりが ある マス（map.fdSolid。通れない）
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { FAMILY_DUNGEON_OPEN, FD_MAPS, FD_HALLS, FD_LOBBY, FD_DOORS, FD_NAME, FD_GATE_NAME, fdOf } from '../data/family-dungeon.js';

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
// 門の 広間（おくに 扉が 3つ。ふやす 時は、横に 4マスずつ 広げる）
const LOBBY = [
  '###################',
  '#lpprrrprrrprrrppl#',
  '#ppprrrrrrrrrrrppp#',
  '#pppppppprpppppppp#',
  '#fpppppppr' + 'pppppppf#',
  '#ffppppppr' + 'ppppppff#',
  '#pppppppprpppppppp#',
  '#pppppppprpppppppp#',
  '#fpppppppr' + 'pppppppf#',
  '#lfffppprrrpppfffl#',
  '#########D#########',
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
const DOOR_X = [5.5, 9.5, 13.5].slice(0, FD_DOORS);
// 広間: door … 扉（絵は 見る 人の ★で かわる）・need … その 数の ★から いる 豆たち（client/qv-scene-view.js）
export const LOBBY_ROOM = { x: 9, y: 16, rows: LOBBY, start: [9.5, 8.6], props: [
  ...DOOR_X.map((x, i) => ({ s: '', x, y: 0.98, k: 0.95, door: i })),
  p('balloon_r', 1.4, 0.3), p('balloon_y', 17.6, 0.3), p('mill', 2.6, 0.25), p('mill', 16.4, 0.25), p('bell', 3, 6.9, 1.15), p('arch', 9.5, 10.95, 0.85),
  ...[[13.4, 5.2], [16.4, 6.6], [12.6, 7.9], [15.2, 8.3], [16.6, 4.2], [13.6, 9.2]].map(([x, y], i) => ({ s: `mon:fd_mame${i % 2 ? 2 : ''}`, x, y, k: 0.8, need: i + 1, hop: 0.3 + i * 0.17 })) ] };
for (const r of [...Object.values(FD_ROOM), HALL_ROOM, LOBBY_ROOM]) { r.w = r.rows[0].length; r.h = r.rows.length; }
export const FD_GATE = { x: 60, y: 35, k: 0.8, solid: [58, 62, 63], sign: [64.4, 38.7, 0.8], signSolid: [[63, 38], [64, 38]] }; // 町の 広場（k … 門の 大きさ）
export const FD_OUT = { map: 'overworld', x: FD_GATE.x + 0.5, y: FD_GATE.y + 1.9, dir: 'down' };
export const FD_IN = { map: FD_LOBBY, x: LOBBY_ROOM.x + 9.5, y: LOBBY_ROOM.y + 8.6 };

function build(id, rooms, W, H, name = FD_NAME) {
  const tiles = new Array(W * H).fill(T.VOID), actions = [], triggers = [], fdProps = [], fdSolid = new Set(), set = (x, y, t) => { if (x >= 0 && y >= 0 && x < W && y < H) tiles[y * W + x] = t; };
  // 部屋の まわりは 森（画面の はしが まっ黒に ならない ように）
  for (const r of rooms) for (let y = Math.max(0, r.y - 16); y < Math.min(H, r.y + r.h + 11); y++) for (let x = Math.max(0, r.x - 9); x < Math.min(W, r.x + r.w + 9); x++) if (tiles[y * W + x] === T.VOID) tiles[y * W + x] = T.TREE;
  for (const r of rooms) {
    for (let x = r.x - 1; x <= r.x + r.w; x++) for (let y = r.y - 2; y < r.y; y++) set(x, y, T.GRASS); // かざりが 立つ 所（中からは 行けない）
    r.rows.forEach((row, j) => [...row].forEach((c, i) => {
      const x = r.x + i, y = r.y + j;
      set(x, y, KEY[c]);
      if (c === 'x') fdSolid.add(`${x},${y}`);
      if (c === 'D') triggers.push({ id: `fd_out_${x}_${y}`, x, y, w: 1, h: 1, script: 'fd_out' });
    }));
    r.props.forEach((q, i) => fdProps.push({ id: `p${r.x}_${r.y}_${i}`, d: 'down', z: 0, ...q, x: r.x + q.x, y: r.y + q.y }));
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
function lobby() {
  const R = LOBBY_ROOM, m = build(FD_LOBBY, [R], 37, 39, FD_GATE_NAME), a = (x, y, script) => m.actions.push({ x: R.x + x, y: R.y + y, script });
  for (const [i, x] of DOOR_X.entries()) for (const d of [-1, 0, 1]) a(Math.floor(x) + d, 0, `fd_door${i}`);
  for (const x of [2, 3]) { a(x, 6, 'fd_bell'); m.fdSolid.add(`${R.x + x},${R.y + 6}`); }
  m.npcs.push(npc('fd_guide', '案内人のポルカ', [R.x + 5, R.y + 6], 'girl', 'fd_guide', { dir: 'down' }), npc('fd_maru', 'チョロマル', [R.x + 14, R.y + 6], 'mon:fd_nushi', 'fd_maru', { dir: 'down' }));
  m.triggers.length = 0; // 下の 出口は ふつうの 出入り口
  m.warps.push({ x: R.x + 9, y: R.y + 10, noMark: true, to: { ...FD_OUT } });
  m.famOnly = false; m.fdLive = true;
  return m;
}
export function attachFamilyDungeon(maps, open = FAMILY_DUNGEON_OPEN) {
  for (const id of FD_MAPS) maps[id] = build(id, Object.values(FD_ROOM), 101, 76, fdOf('chase').name);
  for (const id of FD_HALLS) maps[id] = build(id, [HALL_ROOM], 31, 32);
  maps[FD_LOBBY] = lobby();
  if (!open) return maps;
  // わいわいの門（町の 広場）: 門の 絵・看板・夜の 明かり・地図の しるし
  const ow = maps.overworld, G = FD_GATE, k = G.k, cx = G.x + 0.5, prop = (id, s, x, y, kk) => ({ id, s, x, y, d: 'down', z: 0, k: kk });
  ow.fdProps = [prop('fdgate', 'fd_p_gate', cx, G.y + 0.9, k), prop('fdsign', 'fd_p_sign', G.sign[0], G.sign[1], G.sign[2])];
  ow.fdSolid = new Set([...G.solid.map((x) => `${x},${G.y}`), ...G.signSolid.map(([x, y]) => `${x},${y}`)]);
  for (const d of [-1, 0, 1]) { ow.tiles[G.y * ow.w + G.x + d] = T.STONE_PATH; ow.warps.push({ x: G.x + d, y: G.y, noMark: true, to: { ...FD_IN, dir: 'up' } }); }
  const lit = (x, y, r, col, d3) => ({ x, y, r, col, d3 }), WARM = [255, 214, 130], [, [sx, sy]] = G.signSolid; // d3 … 2.5D だけの 明かり（2D では 重なって 白く とぶ）
  ow.nightGlow = [...(ow.nightGlow || []), lit(G.x - 2, G.y - 1, 0.9, [255, 160, 120]), lit(G.x + 2, G.y - 1, 0.9, [150, 190, 255]), lit(G.x, G.y - 1, 1.3, WARM), lit(sx, sy - 1, 0.9, WARM),
    lit(G.x, G.y, 1, [220, 170, 255], 1), lit(G.x, G.y - 2, 1.3, WARM, 1), lit(G.x - 1, G.y - 2, 0.9, WARM, 1), lit(G.x + 1, G.y - 2, 0.9, WARM, 1), lit(G.x, G.y + 1, 1.1, WARM, 1), lit(sx, sy, 0.9, WARM, 1)];
  ow.marks = [...(ow.marks || []), { x: G.x, y: G.y, kind: 'famdun', name: FD_GATE_NAME }];
  return maps;
}
