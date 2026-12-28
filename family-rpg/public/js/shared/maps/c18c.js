// 第6部 第1章 第3幕「帆の下の町」の マップを まとめる（maps/index.js の buildMaps で まぜる。第2幕の あと）※ ネタバレ注意（docs/part6/plan-c18c.md）
//   旗が 閉じて いる 間は、地図そのものを 足さない。形は c18c-rows.js
//   面を 張る・ゆるめる しるし: '@tn<番号>' が ある ＝ はじめと 反対（どちらも 歩ける。しかけの 動きは しかけの 係）
import { base, add, warp, gate } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18B_MAP } from './c18b-flags.js';
import { C18C_MAP, PART6_C18C_OPEN } from './c18c-flags.js';
import { TOWN_ROWS18C, TOWN_POS18C, TOWN_SCENERY18C, TOWN_PRINTS18C, TOWN_LINES18C, HUNG18C, SAIL_ROWS18C, SAIL_POS18C, SAIL_PRINTS18C, SAIL_SCENERY18C, PANELS18C, TEARS_18C } from './c18c-rows.js';

const D = (k) => T[`C18C_${k}`], SAFE = 'safe:c18c';
const LEG_T = { S: D('SKYW'), z: D('HEM'), h: D('SHAFT'), f: D('FLOOR'), m: D('MAT'), r: D('RAIL'), v: D('FRONT'), '=': D('STEP'), o: D('FILL'), d: D('DOOR') }, LEG_S = { y: D('NSKY'), W: D('HILL'), n: D('SAIL'), s: D('SEAM'), t: D('TEAR'), o: D('PROP') };
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', flip18: true }; // soft18 … 影の うすい やわらかい 光（field3d.js）
const build = (id, name, rows, leg, extra) => { const m = base(id, name, rows, leg, SAFE, { ...look, ...extra }); m.zoneAt = () => SAFE; return m; };
export function buildC18c() {
  const town = build(C18C_MAP.town, '帆の下の町', TOWN_ROWS18C, LEG_T, { bgm: 'c18c_town', indoor: true, ground: D('FLOOR'), outside: 'c18cloth', bg2d: '#efe0c4', sky3d: { bg: '#f1e3c8', fog: 0xf1e3c8 }, soft18: true, prints: TOWN_PRINTS18C, scenery: TOWN_SCENERY18C, lines18: TOWN_LINES18C, hung18: HUNG18C, air18: { town: 1 } });
  const sails = [C18C_MAP.s1].map((id, i) => {
    const leg = { ...LEG_S }; for (const p of PANELS18C[i]) leg[p.ch] = D(p.tight ? 'TAUT' : 'SLACK');
    const m = build(id, '帆の上', SAIL_ROWS18C[i], leg, { bgm: 'c18c_sail', indoor: true, ground: D('SAIL'), outside: 'c18night', bg2d: '#131b38', sky3d: { bg: '#131b38', fog: 0x131b38 }, prints: SAIL_PRINTS18C[i], scenery: SAIL_SCENERY18C[i], panels18: PANELS18C[i], tears18: TEARS_18C[i], air18: { sail: 1 } });
    for (const p of PANELS18C[i]) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if (SAIL_ROWS18C[i][y][x] === p.ch) gate(m, { x, y }, leg[p.ch], D(p.tight ? 'SLACK' : 'TAUT'), `@tn${p.id}`); return m;
  });
  const S = SAIL_POS18C[0]; warp(town, TOWN_POS18C.ladder, C18C_MAP.s1, S.arrive, 'up'); for (const x of [S.south.x, S.south.x + 1]) warp(sails[0], { x, y: S.south.y }, town.id, TOWN_POS18C.ladderOut, 'down');
  return [town, ...sails];
}
export function attachC18c(maps, open = PART6_C18C_OPEN) { if (!open || !maps[C18B_MAP.shelf]) return; add(maps, buildC18c()); }
