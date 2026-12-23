





import { npc } from './npc.js?v=920969a41edb';
import { openSpot } from './labyrinth.js?v=920969a41edb';
import { QV_MEET, qvFlag } from '../data/quests-v2.js?v=920969a41edb';

const met = (id) => ({ all: [qvFlag.met(id)] });
const on = (id) => ({ all: [qvFlag.on(id)] });

const bang = (id) => ({ all: [qvFlag.met(id)], not: [qvFlag.on(id), qvFlag.done(id)] });


export const QV_NPCS = [

['sea', 'qv_a1_gen', '灯台の発電機', 'mon:fq_unit', 'qv_a1_gen', 59, 13, { show: on('a1'), fixed: true }],
['sea', 'qv_a1_panel', '灯台の配電盤', 'mon:fq_panel', 'qv_a1_panel', 71, 16, { show: on('a1'), fixed: true }],

['c7i_snow', 'qv_a2_snow1', 'ふわふわの雪', 'mon:qv_snow_pile', 'qv_a2_snow1', 53, 60, { show: on('a2'), solid: false }],
['c7i_snow', 'qv_a2_snow2', 'さらさらの雪', 'mon:qv_snow_pile', 'qv_a2_snow2', 66, 61, { show: on('a2'), solid: false }],
['c7i_snow', 'qv_a2_snow3', 'きらきらの雪', 'mon:qv_snow_pile', 'qv_a2_snow3', 74, 53, { show: on('a2'), solid: false }],

['c11a_perch', 'qv_a3_item1', '星の木の実', 'mon:c9ad_glint', 'qv_a3_item1', 3, 13, { show: on('a3'), solid: false }],
['c11a_perch', 'qv_a3_item2', '雲のわた', 'mon:c9ad_glint', 'qv_a3_item2', 22, 9, { show: on('a3'), solid: false }],
['c11a_perch', 'qv_a3_item3', '光る水', 'mon:c9ad_glint', 'qv_a3_item3', 14, 15, { show: on('a3'), solid: false }],

['c12c_capital', 'qv_a4_mc', '大会の司会ナガシマ', 'merchant', 'qv_a4_mc', 16, 18, { show: met('a4') }],
['c12c_capital', 'qv_a4_pail1', '水おけを運ぶ船頭', 'sailor', 'qv_a4_pail1', 6, 26, { show: on('a4') }],
['c12c_capital', 'qv_a4_pail2', '水おけを運ぶメイド', 'maid', 'qv_a4_pail2', 33, 26, { show: on('a4') }],
['c12c_capital', 'qv_a4_pail3', '水おけを運ぶ農家の人', 'farmer', 'qv_a4_pail3', 20, 12, { show: on('a4') }],

['c13a_town', 'qv_a5_kid1', 'かくれんぼの子', 'boy', 'qv_a5_kid1', 6, 14, { show: on('a5') }],
['c13a_town', 'qv_a5_kid2', 'おままごとの子', 'girl', 'qv_a5_kid2', 32, 16, { show: on('a5') }],
['c13a_town', 'qv_a5_kid3', '虫とりの子', 'boy', 'qv_a5_kid3', 14, 27, { show: on('a5') }],

['overworld', 'qv_board', '手配書の板', 'mon:qv_board', 'qv_board', 57, 40, { show: { all: ['c5_clear'] }, fixed: true }],
['c12b_town', 'qv_board2', '手配書の係ハリガミ', 'peddler', 'qv_board2', 15, 10, { show: { all: ['c12_act3'] }, fixed: true }],
];


export function attachQuestsV2(maps) {

for (const q of QV_MEET) {
const m = maps[q.map];
if (!m) continue;
const [x, y] = openSpot(m, q.spot[0], q.spot[1]);
const n = npc(q.npc, q.who, [x, y], q.sprite, q.npc, { dir: 'down', show: met(q.id) });
n.bang = bang(q.id);
m.npcs.push(n);
}
for (const [mid, id, name, sprite, script, dx, dy, o] of QV_NPCS) {
const m = maps[mid];
if (!m) continue;
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
export const QV_NPC_IDS = [...QV_MEET.map((q) => q.npc), ...QV_NPCS.map((r) => r[1])];
