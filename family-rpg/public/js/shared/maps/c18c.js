// 第6部 第1章 第3幕「帆の下の町」の マップを まとめる（maps/index.js の buildMaps で まぜる。第2幕の あと）※ ネタバレ注意（docs/part6/plan-c18c.md）
//   船団 3階の 奥（町側の 道）→ しおり場 c18c_edge →（帆の すそ）町 c18c_town →（はしご）帆の 上 c18c_sail_1〜3 → 一番 高い 所 c18c_top
//   町から: 家の 中 4つ（おかみの 家・客間・食堂・窓の 家）・綱倉の 床下 c18c_hold（魔物）
//   旗が 閉じて いる 間は、地図そのものを 足さない。形・床・絵は 土地の 係（c18c-rows.js・render/c18c-cloth.js・tiles-c18c.js）
import { base, add, warp, gate, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18B_MAP } from './c18b-flags.js';
import { C18C, C18C_MAP, C18C_TABLE, C18C_TRACKS, PART6_C18C_OPEN } from './c18c-flags.js';
import { C18C_TOWN_NAME, C18C_EDGE_NAME, C18C_SAIL_NAME, C18C_TOP_NAME, C18C_HOLD_NAME, C18C_IN_NAME, C18C_MARK as K } from './c18c-names.js';
import { attachPeople18c } from './c18c-people.js';
import { EDGE_SCENERY18C, TOWA_SCENERY18C, GUEST_SCENERY18C, HALL_SCENERY18C, WIN_SCENERY18C, HOLD_SCENERY18C, TOP_SCENERY18C, TOP_PRINTS18C, TOP_HOLE18C, TOWN_SCENERY18C, TOWN_PRINTS18C, TOWN_LINES18C, TOWN_LIGHTS18C, HUNG18C, SAIL_PRINTS18C, SAIL_SCENERY18C, PANELS18C, TEARS18C, DROPS18C, TOWN_ROWS18C, TOWN_POS18C as V, EDGE_ROWS18C, EDGE_POS18C as E, TOWA_ROWS18C, TOWA_POS18C, GUEST_ROWS18C, GUEST_POS18C, HALL_ROWS18C, HALL_POS18C, WIN_ROWS18C, WIN_POS18C, HOLD_ROWS18C, HOLD_POS18C, SAIL_ROWS18C, SAIL_POS18C, TOP_ROWS18C, TOP_POS18C, TOWN_GATE18C, TOWN_BACK18C } from './c18c-rows.js';

const D = (k) => T[`C18C_${k}`], LEG_T = { S: D('SKYW'), z: D('HEM'), h: D('SHAFT'), f: D('FLOOR'), m: D('MAT'), r: D('RAIL'), v: D('FRONT'), '=': D('STEP'), o: D('FILL'), d: D('DOOR'), k: D('HATCH') }, LEG_S = { y: D('NSKY'), W: D('HILL'), H: D('HIGH'), O: D('HPROP'), n: D('SAIL'), s: D('SEAM'), t: D('TEAR'), o: D('PROP'), x: D('HOLE') };
const LEG_I = { '#': D('IWALL'), f: D('FLOOR'), m: D('MAT'), o: D('FILL') }, LEG_E = { S: D('SKYW'), y: D('EFOG'), e: D('ECLOTH'), o: D('EPROP') }, LEG_L = { '#': D('LWALL'), f: D('LFLOOR'), o: D('LPROP') }, NIGHT = { indoor: true, flip18: true, ground: D('SAIL'), outside: 'c18night', bg2d: '#131b38', sky3d: { bg: '#131b38', fog: 0x131b38 }, air18: { sail: 1 } };
const ART_T = { leg: LEG_T, indoor: true, flip18: true, ground: D('FLOOR'), outside: 'c18cloth', bg2d: '#efe0c4', sky3d: { bg: '#f1e3c8', fog: 0xf1e3c8 }, soft18: true, prints: TOWN_PRINTS18C, scenery: TOWN_SCENERY18C, lines18: TOWN_LINES18C, lights18: TOWN_LIGHTS18C, hung18: HUNG18C, air18: { town: 1 } }; // soft18 … 影の うすい やわらかい 光（field3d.js）
const artS = (i) => ({ leg: { ...LEG_S, ...Object.fromEntries(PANELS18C[i].map((p) => [p.ch, D(p.tight ? 'TAUT' : 'SLACK')])) }, ...NIGHT, prints: SAIL_PRINTS18C[i], scenery: SAIL_SCENERY18C[i], panels18: PANELS18C[i], tears18: TEARS18C[i], drops18: DROPS18C[i] });
const turn = (m, i) => { for (const p of PANELS18C[i]) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if (SAIL_ROWS18C[i][y][x] === p.ch) gate(m, { x, y }, D(p.tight ? 'TAUT' : 'SLACK'), D(p.tight ? 'SLACK' : 'TAUT'), `@tn${p.id}`); return m; }; // 面を 動かした 時（どちらも 歩ける）
const SAFE = 'safe:c18c';
// c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）。under18c … 帆の 下（夜の 声が 聞こえない・昼と 夜の 差は 灯だけ）
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', ground: T.C18A_DECK };
const build = (id, name, rows, extra) => { const m = base(id, name, rows, extra.leg, SAFE, { ...look, ...extra }); delete m.leg; m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };

export function buildC18c() {
  const { town, edge, s1, s2, s3, top, intowa, inguest, inhall, inwin, hold } = C18C_MAP, S = SAIL_POS18C, M = C18C_TRACKS, house = { table: '', under18c: true, leg: LEG_I, indoor: true, ground: D('FLOOR'), outside: 'c18croom', bg2d: '#a9845a', soft18: true };
  const list = [
    build(town, C18C_TOWN_NAME, TOWN_ROWS18C, { table: '', bgm: M.town, under18c: true, ...ART_T }), build(edge, C18C_EDGE_NAME, EDGE_ROWS18C, { table: '', bgm: M.town, leg: LEG_E, flip18: true, ground: D('ECLOTH'), outside: 'c18cgrey', bg2d: '#a2acb3', sky3d: { bg: '#a2acb3', fog: 0xa2acb3 }, soft18: true, scenery: EDGE_SCENERY18C }),
    ...[s1, s2, s3].map((id, i) => turn(build(id, C18C_SAIL_NAME, SAIL_ROWS18C[i], { table: C18C_TABLE.sail, bgm: M.sail, ...artS(i) }), i)), build(top, C18C_TOP_NAME, TOP_ROWS18C, { ...NIGHT, table: '', bgm: M.sail, leg: LEG_S, prints: TOP_PRINTS18C, scenery: TOP_SCENERY18C }),
    build(intowa, C18C_IN_NAME.towa, TOWA_ROWS18C, { ...house, bgm: M.towa, scenery: TOWA_SCENERY18C }), build(inguest, C18C_IN_NAME.guest, GUEST_ROWS18C, { ...house, bgm: M.town, flip18: true, scenery: GUEST_SCENERY18C }), build(inhall, C18C_IN_NAME.hall, HALL_ROWS18C, { ...house, bgm: M.town, scenery: HALL_SCENERY18C }), build(inwin, C18C_IN_NAME.window, WIN_ROWS18C, { ...house, bgm: M.town, scenery: WIN_SCENERY18C }),
    build(hold, C18C_HOLD_NAME, HOLD_ROWS18C, { table: C18C_TABLE.hold, bgm: M.town, under18c: true, leg: LEG_L, indoor: true, ground: D('LFLOOR'), outside: 'c18chold', bg2d: '#2c1c12', scenery: HOLD_SCENERY18C }),
  ];
  { const m = list.find((v) => v.id === top), h = TOP_HOLE18C; for (let y = h.y0; y <= h.y1; y++) for (let x = h.x0; x <= h.x1; x++) gate(m, { x, y }, D('HOLE'), y === h.y1 && x === 17 ? D('PROP') : D('SEAM'), C18C.tear); } // 裂け目 → ぬい目（針の 所だけ 物）
  const by = Object.fromEntries(list.map((m) => [m.id, m])), go = (a, p, b, t, dir, show) => warp(by[a], p, b, t, dir, show);
  go(edge, E.north, town, V.arrive, 'up'); for (const x of [-1, 0, 1]) go(town, { x: V.south.x + x, y: V.south.y }, edge, E.back, 'down');
  for (const [id, p, P] of [[intowa, V.towa, TOWA_POS18C], [inguest, V.guest, GUEST_POS18C], [inhall, V.hall, HALL_POS18C]]) { go(town, { x: p.x, y: p.y - 1 }, id, P.arrive, 'up'); go(id, P.south, town, p, 'down'); }
  go(town, { x: V.window.x, y: V.window.y - 1 }, inwin, WIN_POS18C.arrive, 'up', after(C18C.window)); go(inwin, WIN_POS18C.south, town, V.window, 'down'); // 窓の 家へ 入れるのは、手紙の 後（7 は 窓の 外から 見る）
  go(town, V.hold, hold, HOLD_POS18C.arrive, 'up'); go(hold, HOLD_POS18C.south, town, { x: V.hold.x, y: V.hold.y + 1 }, 'down');
  go(town, V.ladder, s1, S[0].arrive, 'up', after(K.up)); go(s1, S[0].south, town, V.ladderOut, 'down'); for (const [a, P, b, t] of [[s1, S[0], town, V.ladderOut], [s2, S[1], s1, S[0].back], [s3, S[2], s2, S[1].back]]) go(a, { x: P.south.x + 1, y: P.south.y }, b, t, 'down'); // はしご（セトが 通して くれてから）
  go(s1, S[0].north, s2, S[1].arrive, 'up'); go(s2, S[1].south, s1, S[0].back, 'down'); go(s2, S[1].north, s3, S[2].arrive, 'up'); go(s3, S[2].south, s2, S[1].back, 'down');
  go(s3, S[2].north, top, TOP_POS18C.arrive, 'up', after(C18C.moth)); for (const x of [0, 1]) go(top, { x: TOP_POS18C.south.x + x, y: TOP_POS18C.south.y }, s3, S[2].back, 'down');
  return list;
}
export function attachC18c(maps, open = PART6_C18C_OPEN) {
  const r3 = maps[C18B_MAP.r3]; if (!open || !r3) return; // 第2幕が 無ければ 足さない
  add(maps, buildC18c());
  const edge = maps[C18C_MAP.edge]; warp(r3, TOWN_GATE18C, edge.id, E.arrive, 'up', after(K.came)); warp(edge, E.south, r3.id, TOWN_BACK18C, 'down'); // 初めは セトの 案内（場面 0）で
  attachPeople18c(maps); // 人・線・調べる 物・宝箱（物語の 係）。その 終わりで しかけ（c18c-play.js）
}
