













import { npc } from './npc.js?v=d0c8a3112ff6';
import { openSpot } from './labyrinth.js?v=d0c8a3112ff6';
import { C9A } from './c9a-flags.js?v=d0c8a3112ff6';



export const WQ8_OPEN = C9A.starfall;
const OPEN = WQ8_OPEN;
export const WQ8 = {

kidsStart: 'fq_kids_start', kidsCalm: 'fq_kids_calm', kidsDone: 'fq_kids_done',

glowStart: 'fq_glow_start', glowFight: 'fq_glow_fight', glowLit: 'fq_glow_lit', glowDone: 'fq_glow_done',

roadStart: 'fq_road_start', roadFight: 'fq_road_fight', roadOpen: 'fq_road_open', roadDone: 'fq_road_done',
};

export const KIDS_VOICES = ['fq_kids_v1', 'fq_kids_v2', 'fq_kids_v3']; // ねむれない 男の子・星読みの おじいさん・おねえちゃん
export const KIDS_STEPS = ['fq_kids_s1', 'fq_kids_s2', 'fq_kids_s3']; // 声の かけ方・ながれ星の お話・夜の すごし方
export const GLOW_VOICES = ['fq_glow_v1', 'fq_glow_v2', 'fq_glow_v3']; // つりびと・湖の 子ども・見はり番の おばあさん
export const GLOW_STEPS = ['fq_glow_s1', 'fq_glow_s2', 'fq_glow_s3']; // 小舟の 氷・かがり火の 台の 氷・火の ともし方
export const ROAD_VOICES = ['fq_road_v1', 'fq_road_v2', 'fq_road_v3']; // 薬屋の おねえさん・ミルク売りの おじさん・材木屋の おじいさん
export const ROAD_STEPS = ['fq_road_s1', 'fq_road_s2', 'fq_road_s3']; // 作戦の 立て方・岩の どかし方・通す じゅんばん


export const BOARD_SPOT = { x: 45, y: 36 };

export const FIRE_SPOT = { x: 91, y: 73 };

export const ROCK_SPOT = { x: 40, y: 66 };

const SHOWN = { all: [OPEN] };
const until = (done) => ({ all: [OPEN], not: [done] });
const after = (done) => ({ all: [OPEN, done] });

const WORK8_NPCS = [

['fq_kids_board', '星空教室の黒板', 'mon:fq_star_board', 'fq_kids_board', 'overworld', BOARD_SPOT.x, BOARD_SPOT.y, { show: SHOWN, fixed: true }],
['fq_kids_kids', 'こわがっている子どもたち', 'fq_scared_kids', 'fq_kids_kids', 'overworld', 47, 36, { show: SHOWN }],
['fq_kids_host', '子どもたちのお母さんサナ', 'fq_kids_mom', 'fq_kids_host', 'overworld', 43, 38, { show: SHOWN }],
['fq_kids_v1', 'ねむれない男の子テト', 'fq_sleepy_boy', 'fq_kids_v1', 'overworld', 34, 41, { show: SHOWN }],
['fq_kids_v2', '星読みのおじいさん', 'fq_star_elder', 'fq_kids_v2', 'overworld', 41, 33, { show: SHOWN }],
['fq_kids_v3', 'おねえちゃんのリリ', 'fq_big_sister', 'fq_kids_v3', 'overworld', 47, 38, { show: SHOWN, wander: 1 }],

['fq_glow_fire', '凍ったかがり火', 'mon:fq_frozen_fire', 'fq_glow_fire', 'overworld', FIRE_SPOT.x, FIRE_SPOT.y, { show: until(WQ8.glowLit), fixed: true }],
['fq_glow_lit', 'ともったかがり火', 'mon:fq_lit_fire', 'fq_glow_lit', 'overworld', FIRE_SPOT.x, FIRE_SPOT.y, { show: after(WQ8.glowLit), fixed: true }],
['fq_glow_host', '湖の渡し守ナギサ', 'fq_ferry_girl', 'fq_glow_host', 'overworld', 88, 72, { show: SHOWN }],
['fq_glow_v1', '湖のつりびと', 'fq_lake_angler', 'fq_glow_v1', 'overworld', 82, 74, { show: SHOWN }],
['fq_glow_v2', '湖の子どもミズキ', 'fq_lake_kid', 'fq_glow_v2', 'overworld', 95, 74, { show: SHOWN, wander: 1 }],
['fq_glow_v3', '見張り番のおばあさん', 'fq_watch_granny', 'fq_glow_v3', 'overworld', 98, 78, { show: SHOWN }],

['fq_road_rock', '道をふさいだ大岩', 'mon:fq_road_rock', 'fq_road_rock', 'overworld', ROCK_SPOT.x, ROCK_SPOT.y, { show: until(WQ8.roadOpen), fixed: true }],
['fq_road_host', '見回りの兵士ガンテ', 'fq_road_guard', 'fq_road_host', 'overworld', 37, 63, { show: SHOWN }],
['fq_road_v1', '薬屋のおねえさんユズ', 'fq_medicine_girl', 'fq_road_v1', 'overworld', 43, 64, { show: SHOWN }],
['fq_road_v2', 'ミルク売りのおじさん', 'fq_milkman', 'fq_road_v2', 'overworld', 44, 67, { show: SHOWN }],
['fq_road_v3', '材木屋のおじいさん', 'fq_lumber_elder', 'fq_road_v3', 'overworld', 36, 68, { show: SHOWN }],
];
export const WORK8_NPC_IDS = WORK8_NPCS.map((r) => r[0]);


export function attachWorkQuests8(maps) {
for (const [id, name, sprite, script, mid, dx, dy, o] of WORK8_NPCS) {
const m = maps[mid];
if (!m) continue;
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
