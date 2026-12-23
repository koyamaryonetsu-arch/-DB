








import { npc } from './npc.js?v=bcf5f347c9f8';
import { openSpot } from './labyrinth.js?v=bcf5f347c9f8';
import { C13D } from './c13d-flags.js?v=bcf5f347c9f8';
import { C13D_MAP, C13D_CAPITAL } from './c13d-names.js?v=bcf5f347c9f8';
import { LAKE_POS13D } from './c13d-rows.js?v=bcf5f347c9f8';


export const WQ18_OPEN = { dseat: C13D.island, dprep: C13D.start, dferry: C13D.start };
export const WQ18 = {
dseatStart: 'fq_dseat_start', dseatDone: 'fq_dseat_done', // 65. 王さまの 席
dprepStart: 'fq_dprep_start', dprepDone: 'fq_dprep_done', // 66. 話し合いの 下準備
dferryStart: 'fq_dferry_start', dferryDone: 'fq_dferry_done', // 67. 渡し守
};


const WORK18_NPCS = [

[C13D_MAP.lake, 'fq_dseat_host', '島の世話係トモエ', 'woman', 'fq_dseat_host', 22, 26, { dir: 'right', fixed: true }, WQ18_OPEN.dseat],
[C13D_CAPITAL, 'fq_dseat_v1', '都の先生カナデ', 'sage', 'fq_dseat_v1', 13, 13, { dir: 'down' }, WQ18_OPEN.dseat],

[C13D_CAPITAL, 'fq_dprep_host', '王の書記官フミ', 'maid', 'fq_dprep_host', 27, 13, { dir: 'down' }, WQ18_OPEN.dprep],
['c13a_town', 'fq_dprep_v1', 'ハーベスタの帳場係', 'merchant', 'fq_dprep_v1', 20, 22, { dir: 'down' }, WQ18_OPEN.dprep],
['c13b_town', 'fq_dprep_v2', 'ランプールの時計番', 'oldman', 'fq_dprep_v2', 20, 22, { dir: 'down' }, WQ18_OPEN.dprep],
['c13c_town', 'fq_dprep_v3', 'ウィンデルの記録係', 'sage', 'fq_dprep_v3', 18, 22, { dir: 'down' }, WQ18_OPEN.dprep],

[C13D_MAP.lake, 'fq_dferry_host', '渡し守のじいさんロウ', 'oldman', 'fq_dferry_host', LAKE_POS13D.ferry.x, LAKE_POS13D.ferry.y, { dir: 'down', fixed: true }, WQ18_OPEN.dferry],
[C13D_CAPITAL, 'fq_dferry_v1', '都の薬師シズエ', 'priestess', 'fq_dferry_v1', 34, 27, { dir: 'down' }, WQ18_OPEN.dferry],
];
export const WORK18_NPC_IDS = WORK18_NPCS.map((r) => r[1]);


export function attachWorkQuests18(maps) {
for (const [mapId, id, name, sprite, script, x0, y0, o, open] of WORK18_NPCS) {
const m = maps[mapId];
if (!m) continue;
const { fixed, ...opts } = o;
const [x, y] = fixed ? [x0, y0] : openSpot(m, x0, y0);
m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
