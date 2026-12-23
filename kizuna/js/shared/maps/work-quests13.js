








import { npc } from './npc.js?v=fa5bfdad8296';
import { C12C } from './c12c-flags.js?v=fa5bfdad8296';
import { C12C_MAP } from './c12c-names.js?v=fa5bfdad8296';
import { VILLAGE_POS12C, CAPITAL_POS12C, DAM_POS12C } from './c12c-rows.js?v=fa5bfdad8296';


export const WQ13_OPEN = { patrol: C12C.king, drycook: C12C.village, nurse: C12C.village };
export const WQ13 = {
patrolStart: 'fq_patrol_start', patrolDone: 'fq_patrol_done', // 50. ダムの ポンプ室の 見回り
drycookStart: 'fq_drycook_start', drycookDone: 'fq_drycook_done', // 51. 少ない 水の 料理
nurseStart: 'fq_nurse_start', nurseDone: 'fq_nurse_done', // 52. 具合の わるい 人
};

const V = VILLAGE_POS12C, A = CAPITAL_POS12C, D = DAM_POS12C[0];

const WORK13_NPCS = [

[C12C_MAP.dam1, 'fq_patrol_host', 'ダムの見回り番ゲン', 'miner', 'fq_patrol_host', D.keeper.x, D.keeper.y, { dir: 'down' }, WQ13_OPEN.patrol],
[C12C_MAP.capital, 'fq_patrol_v1', '都の水道係パイプ', 'smith', 'fq_patrol_v1', A.plumber.x, A.plumber.y, { dir: 'down' }, WQ13_OPEN.patrol],

[C12C_MAP.village, 'fq_drycook_host', '村の料理番ナベコ', 'cook', 'fq_drycook_host', V.cook.x, V.cook.y, { dir: 'down' }, WQ13_OPEN.drycook],
[C12C_MAP.village, 'fq_drycook_v1', '昔の料理番トメじい', 'oldman', 'fq_drycook_v1', 17, 20, { dir: 'down' }, WQ13_OPEN.drycook],

[C12C_MAP.village, 'fq_nurse_host', '看病するハナ', 'priestess', 'fq_nurse_host', V.nurse.x, V.nurse.y, { dir: 'down' }, WQ13_OPEN.nurse],
[C12C_MAP.village, 'fq_nurse_v1', '旅の薬売りヤクモ', 'peddler', 'fq_nurse_v1', 11, 14, { dir: 'down' }, WQ13_OPEN.nurse],
];
export const WORK13_NPC_IDS = WORK13_NPCS.map((r) => r[1]);

export const WQ13_SICK = V.sick;


export function attachWorkQuests13(maps) {
for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK13_NPCS) {
const m = maps[mapId];
if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
}
const vil = maps[C12C_MAP.village];
if (vil) {
WQ13_SICK.forEach((p, i) => vil.npcs.push(npc(`fq_nurse_p${i + 1}`, ['ねこんだおじいさん', 'ねこんだ子ども'][i], [p.x, p.y], ['oldman', 'boy'][i], 'fq_nurse_p', { dir: 'down', show: { not: [WQ13.nurseDone] } })));
}
return maps;
}
