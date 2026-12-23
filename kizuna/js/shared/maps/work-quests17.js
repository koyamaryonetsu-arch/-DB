








import { npc } from './npc.js?v=fa5bfdad8296';
import { C13C } from './c13c-flags.js?v=fa5bfdad8296';
import { C13C_MAP } from './c13c-names.js?v=fa5bfdad8296';


export const WQ17_OPEN = { wvane: C13C.start, wbread: C13C.act3, wstone: C13C.start };
export const WQ17 = {
wvaneStart: 'fq_wvane_start', wvaneDone: 'fq_wvane_done', // 62. 丘の 小さな 風車
wbreadStart: 'fq_wbread_start', wbreadDone: 'fq_wbread_done', // 63. 焼きたて パン
wstoneStart: 'fq_wstone_start', wstoneDone: 'fq_wstone_done', // 64. 重い 石うす
};


const WORK17_NPCS = [

[C13C_MAP.village, 'fq_wvane_host', '風車番の娘フウカ', 'girl', 'fq_wvane_host', 4, 13, { dir: 'down' }, WQ17_OPEN.wvane],
[C13C_MAP.town, 'fq_wvane_v1', '都の空見のハレマ', 'sage', 'fq_wvane_v1', 10, 6, { dir: 'down' }, WQ17_OPEN.wvane],

[C13C_MAP.village, 'fq_wbread_host', 'パン焼きばあちゃんコムギ', 'onsen_granny', 'fq_wbread_host', 21, 14, { dir: 'down' }, WQ17_OPEN.wbread],
[C13C_MAP.town, 'fq_wbread_v1', '都のパン職人ムギオ', 'cook', 'fq_wbread_v1', 9, 30, { dir: 'down' }, WQ17_OPEN.wbread],

[C13C_MAP.town, 'fq_wstone_host', '石うす小屋のガンジ', 'miner', 'fq_wstone_host', 34, 27, { dir: 'down' }, WQ17_OPEN.wstone],
[C13C_MAP.town, 'fq_wstone_v1', '力自慢のリキ', 'boy', 'fq_wstone_v1', 27, 22, { dir: 'down' }, WQ17_OPEN.wstone],
];
export const WORK17_NPC_IDS = WORK17_NPCS.map((r) => r[1]);


export function attachWorkQuests17(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK17_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
