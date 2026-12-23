








import { npc } from './npc.js?v=920969a41edb';
import { C12D } from './c12d-flags.js?v=920969a41edb';
import { C12D_CAPITAL, C12D_VILLAGE } from './c12d-names.js?v=920969a41edb';


export const WQ14_OPEN = { cycle: C12D.start, kfield: C12D.start, jar: C12D.start };
export const WQ14 = {
cycleStart: 'fq_cycle_start', cycleDone: 'fq_cycle_done', // 53. 水の めぐり
kfieldStart: 'fq_kfield_start', kfieldDone: 'fq_kfield_done', // 54. 水を 分ける 畑
jarStart: 'fq_jar_start', jarDone: 'fq_jar_done', // 55. 重たい 水がめ
};


const WORK14_NPCS = [

[C12D_CAPITAL, 'fq_cycle_host', '学びやの校長ナガレ', 'sage', 'fq_cycle_host', 23, 13, { dir: 'down' }, WQ14_OPEN.cycle],
[C12D_CAPITAL, 'fq_cycle_v1', '雲見のおじいさんソラミ', 'oldman', 'fq_cycle_v1', 35, 28, { dir: 'down' }, WQ14_OPEN.cycle],

[C12D_VILLAGE, 'fq_kfield_host', '畑の水番カブタ', 'farmer', 'fq_kfield_host', 15, 14, { dir: 'down' }, WQ14_OPEN.kfield],
[C12D_VILLAGE, 'fq_kfield_v1', 'キュウリ作りのウリコ', 'woman', 'fq_kfield_v1', 12, 11, { dir: 'down' }, WQ14_OPEN.kfield],

[C12D_VILLAGE, 'fq_jar_host', '水がめ運びのマツ', 'onsen_granny', 'fq_jar_host', 16, 7, { dir: 'down' }, WQ14_OPEN.jar],
[C12D_VILLAGE, 'fq_jar_v1', '力自慢のタロ', 'carpenter', 'fq_jar_v1', 27, 13, { dir: 'down' }, WQ14_OPEN.jar],
];
export const WORK14_NPC_IDS = WORK14_NPCS.map((r) => r[1]);


export function attachWorkQuests14(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK14_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
