










import { npc } from './npc.js?v=9cac4326539a';
import { C12A } from './c12a-flags.js?v=9cac4326539a';
import { C12A_MAP, C12A_SEA } from './c12a-names.js?v=9cac4326539a';


export const WQ11_OPEN = C12A.orca;
export const WQ11 = {
galleyStart: 'fq_galley_start', galleyDone: 'fq_galley_done', // 44. 船の コック
pumpStart: 'fq_pump_start', pumpDone: 'fq_pump_done', // 45. 古い ポンプ
uzuStart: 'fq_uzu_start', uzuDone: 'fq_uzu_done', // 46. うずの なぞなぞ
};

const shown = { all: [WQ11_OPEN] };

const WORK11_NPCS = [

[C12A_SEA, 'fq_galley_host', '港のコック長ブイヤ', 'c12a_chef', 'fq_galley_host', 50, 36, { dir: 'left' }],
[C12A_SEA, 'fq_galley_v1', 'もと船のコックのシオじい', 'old_sailor', 'fq_galley_v1', 44, 33, { dir: 'down' }],
[C12A_SEA, 'fq_galley_v2', '見習い船乗りのカッパ', 'sailor', 'fq_galley_v2', 50, 39, { dir: 'left' }],

[C12A_MAP.house, 'fq_pump_host', '見習い大工のピコ', 'c12a_kid', 'fq_pump_host', 12, 1, { dir: 'down' }],
[C12A_MAP.house, 'fq_pump_v1', '井戸ほりのおばさんドボン', 'woman', 'fq_pump_v1', 12, 7, { dir: 'down' }],

[C12A_SEA, 'fq_uzu_host', '港の子どものリク', 'c12a_kid', 'fq_uzu_host', 36, 47, { dir: 'down' }],
[C12A_SEA, 'fq_uzu_v1', '港の子どものルル', 'girl', 'fq_uzu_v1', 38, 47, { dir: 'down' }],
[C12A_SEA, 'fq_uzu_v2', '漁師のおかみさん', 'woman', 'fq_uzu_v2', 34, 47, { dir: 'down' }],
];
export const WORK11_NPC_IDS = WORK11_NPCS.map((r) => r[1]);


export function attachWorkQuests11(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts] of WORK11_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: shown }));
}

return maps;
}
