















import { npc } from './npc.js?v=a8f9a6908581';
import { C9C, C9C_MAP } from './c9c-flags.js?v=a8f9a6908581';
import { C9D } from './c9d-flags.js?v=a8f9a6908581';



export const WQ10_OPEN = { namazu: C9C.act3, gong: C9D.act4 };
export const WQ10 = {
namazuStart: 'fq_namazu_start', namazuDone: 'fq_namazu_done', // 42. 大なまず
gongStart: 'fq_gong_start', gongDone: 'fq_gong_done', // 43. 夜なかの ゴーン
};

export const WQ10_MAP = C9C_MAP.river;

export const RAFT_SPOT = { x: 3, y: 20 };

export const HOOF_SPOT = { x: 87, y: 4 };

const shown = (open) => ({ all: [open] });

const WORK10_NPCS = [

['fq_namazu_host', 'いかだ番のおじさんザブン', 'c9b_folk3', 'fq_namazu_host', 1, 16, { show: shown(WQ10_OPEN.namazu) }],
['fq_namazu_spot', 'ひっくり返ったいかだ', 'mon:fq_raft_flip', 'fq_namazu_spot', RAFT_SPOT.x, RAFT_SPOT.y, { show: shown(WQ10_OPEN.namazu) }],
['fq_namazu_v1', 'つり人のおじいさんウキ', 'c9b_folk1', 'fq_namazu_v1', 3, 16, { show: shown(WQ10_OPEN.namazu) }],
['fq_namazu_v2', 'いかだ乗りのむすめナミ', 'c9b_folk2', 'fq_namazu_v2', 1, 20, { show: shown(WQ10_OPEN.namazu) }],

['fq_gong_host', 'いかだ番のおばさんタプン', 'c9b_folk4', 'fq_gong_host', 88, 12, { show: shown(WQ10_OPEN.gong) }],
['fq_gong_spot', 'ひづめのあとがある岩', 'mon:fq_hoof_rock', 'fq_gong_spot', HOOF_SPOT.x, HOOF_SPOT.y, { show: shown(WQ10_OPEN.gong) }],
['fq_gong_v1', 'タプンのむすこチャポ', 'c9b_kid', 'fq_gong_v1', 87, 14, { show: shown(WQ10_OPEN.gong) }],
['fq_gong_v2', 'つり人のおじさんドボ', 'c9b_folk1', 'fq_gong_v2', 84, 13, { show: shown(WQ10_OPEN.gong) }],
];
export const WORK10_NPC_IDS = WORK10_NPCS.map((r) => r[0]);


export function attachWorkQuests10(maps) {
const m = maps[WQ10_MAP];
if (!m) return maps;
for (const [id, name, sprite, script, x, y, opts] of WORK10_NPCS) m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
return maps;
}
