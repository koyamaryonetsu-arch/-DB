

















import { npc } from './npc.js?v=920969a41edb';
import { openSpot } from './labyrinth.js?v=920969a41edb';
import { C9B, C9B_MAP } from './c9b-flags.js?v=920969a41edb';



export const WQ9_OPEN = C9B.act2;
const OPEN = WQ9_OPEN;
export const WQ9 = {
wellStart: 'fq_well_start', wellDone: 'fq_well_done', // 39. わき水
kinokoStart: 'fq_kinoko_start', kinokoDone: 'fq_kinoko_done', // 40. キノコ畑
ghostStart: 'fq_ghost_start', ghostDone: 'fq_ghost_done', // 41. ゆうれいの 声
};

const MAP = C9B_MAP.under;

export const WELL_SPOT = { x: 14, y: 41 };

export const FIELD_SPOT = { x: 51, y: 37 };

export const GHOST_SPOT = { x: 12, y: 4 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });
const after = (done) => ({ all: [OPEN, done] });

const WORK9_NPCS = [

['fq_well_rock', 'かれた湧き水の岩', 'mon:fq_dry_spring', 'fq_well_rock', WELL_SPOT.x, WELL_SPOT.y, { show: until(WQ9.wellDone), fixed: true }],
['fq_well_flow', '湧き出た湧き水', 'mon:fq_spring_flow', 'fq_well_flow', WELL_SPOT.x, WELL_SPOT.y, { show: after(WQ9.wellDone), fixed: true }],
['fq_well_host', '水くみのおばあさんチャプ', 'c9b_folk4', 'fq_well_host', 17, 39, { show: SHOWN }],
['fq_well_v1', '水くみの子どもポチャ', 'c9b_kid', 'fq_well_v1', 13, 37, { show: SHOWN }],
['fq_well_v2', '石切りのおじさんゴロン', 'c9b_folk1', 'fq_well_v2', 19, 42, { show: SHOWN }],
['fq_well_v3', '水くみのむすめシズク', 'c9b_folk2', 'fq_well_v3', 16, 44, { show: SHOWN }],

['fq_kinoko_field', 'ヒカリゴケの里のキノコ畑', 'mon:fq_kinoko_field', 'fq_kinoko_field', FIELD_SPOT.x, FIELD_SPOT.y, { show: SHOWN, fixed: true }],
['fq_kinoko_host', 'キノコ畑のおじさんポムル', 'c9b_folk3', 'fq_kinoko_host', 49, 35, { show: SHOWN }],
['fq_kinoko_v1', '夜番のむすめキララ', 'c9b_folk2', 'fq_kinoko_v1', 49, 39, { show: SHOWN }],
['fq_kinoko_v2', 'ものしりのおじいさんトンボ', 'c9b_folk1', 'fq_kinoko_v2', 34, 34, { show: SHOWN }],
['fq_kinoko_v3', '食いしん坊の子どもポップ', 'c9b_kid', 'fq_kinoko_v3', 45, 31, { show: SHOWN, wander: 1 }],

['fq_ghost_spot', 'ひゅうひゅう鳴るわれめ', 'mon:fq_ghost_crack', 'fq_ghost_spot', GHOST_SPOT.x, GHOST_SPOT.y, { show: SHOWN, fixed: true }],
['fq_ghost_host', '見回りのおにいさんトッポ', 'c9b_folk3', 'fq_ghost_host', 5, 11, { show: SHOWN }],
['fq_ghost_v1', 'こわがりの子どもチル', 'c9b_kid', 'fq_ghost_v1', 13, 9, { show: SHOWN }],
['fq_ghost_v2', '石ひろいのおばさんカララ', 'c9b_folk4', 'fq_ghost_v2', 5, 5, { show: SHOWN }],
['fq_ghost_v3', '年寄りの見回りゴンじい', 'c9b_folk1', 'fq_ghost_v3', 17, 7, { show: SHOWN }],
];
export const WORK9_NPC_IDS = WORK9_NPCS.map((r) => r[0]);


export function attachWorkQuests9(maps) {
const m = maps[MAP];
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of WORK9_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
