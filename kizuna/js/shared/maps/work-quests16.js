








import { npc } from './npc.js?v=9cac4326539a';
import { C13B } from './c13b-flags.js?v=9cac4326539a';
import { C13B_MAP } from './c13b-names.js?v=9cac4326539a';


export const WQ16_OPEN = { ylamp: C13B.start, ykids: C13B.start, kagee: C13B.start };
export const WQ16 = {
ylampStart: 'fq_ylamp_start', ylampDone: 'fq_ylamp_done', // 59. 消えた ランプ
ykidsStart: 'fq_ykids_start', ykidsDone: 'fq_ykids_done', // 60. こわがりな 子どもたち
kageeStart: 'fq_kagee_start', kageeDone: 'fq_kagee_done', // 61. 影絵しばい
};


const WORK16_NPCS = [

[C13B_MAP.village, 'fq_ylamp_host', 'ランプ番のトモス', 'carpenter', 'fq_ylamp_host', 21, 12, { dir: 'down' }, WQ16_OPEN.ylamp],
[C13B_MAP.town, 'fq_ylamp_v1', '灯台の技師ネジマキ', 'smith', 'fq_ylamp_v1', 17, 17, { dir: 'down' }, WQ16_OPEN.ylamp],

[C13B_MAP.village, 'fq_ykids_host', '子どものお母さんヨナ', 'woman', 'fq_ykids_host', 8, 14, { dir: 'down' }, WQ16_OPEN.ykids],
[C13B_MAP.town, 'fq_ykids_v1', '旅の歌うたいメロ', 'priestess', 'fq_ykids_v1', 25, 15, { dir: 'down' }, WQ16_OPEN.ykids],

[C13B_MAP.town, 'fq_kagee_host', '影絵師のカゲロウ', 'peddler', 'fq_kagee_host', 29, 27, { dir: 'down' }, WQ16_OPEN.kagee],
[C13B_MAP.town, 'fq_kagee_v1', '影絵ずきの子', 'girl', 'fq_kagee_v1', 33, 27, { dir: 'down' }, WQ16_OPEN.kagee],
];
export const WORK16_NPC_IDS = WORK16_NPCS.map((r) => r[1]);


export function attachWorkQuests16(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK16_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
return maps;
}
