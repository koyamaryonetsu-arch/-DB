








import { npc } from './npc.js?v=9507974a6014';
import { C13A } from './c13a-flags.js?v=9507974a6014';
import { C13A_MAP } from './c13a-names.js?v=9507974a6014';


export const WQ15_OPEN = { wfield: C13A.start, tally: C13A.king, oven: C13A.start };
export const WQ15 = {
wfieldStart: 'fq_wfield_start', wfieldDone: 'fq_wfield_done', // 56. よみがえる 畑
tallyStart: 'fq_tally_start', tallyDone: 'fq_tally_done', // 57. 合わない 帳面
ovenStart: 'fq_oven_start', ovenDone: 'fq_oven_done', // 58. 大がま
};


const WORK15_NPCS = [

[C13A_MAP.village, 'fq_wfield_host', '畑のおじさんムギオ', 'farmer', 'fq_wfield_host', 13, 14, { dir: 'down' }, WQ15_OPEN.wfield],
[C13A_MAP.village, 'fq_wfield_v1', '空見のおばあさんクモネ', 'onsen_granny', 'fq_wfield_v1', 22, 12, { dir: 'down' }, WQ15_OPEN.wfield],

[C13A_MAP.town, 'fq_tally_host', '帳面係のカゾエ', 'sage', 'fq_tally_host', 37, 12, { dir: 'down' }, WQ15_OPEN.tally],
[C13A_MAP.town, 'fq_tally_v1', 'たる運びのゴロン', 'carpenter', 'fq_tally_v1', 29, 12, { dir: 'down' }, WQ15_OPEN.tally],

[C13A_MAP.town, 'fq_oven_host', 'かま番のホムラ', 'smith', 'fq_oven_host', 8, 14, { dir: 'down' }, WQ15_OPEN.oven],
[C13A_MAP.town, 'fq_oven_v1', 'まつりの料理長', 'cook', 'fq_oven_v1', 28, 22, { dir: 'down' }, WQ15_OPEN.oven],
];
export const WORK15_NPC_IDS = WORK15_NPCS.map((r) => r[1]);


export function attachWorkQuests15(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK15_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
