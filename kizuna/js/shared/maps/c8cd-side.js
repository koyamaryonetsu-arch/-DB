









import { npc } from './npc.js?v=9cac4326539a';
import { openSpot } from './labyrinth.js?v=9cac4326539a';
import { PAST_ID, HAMLET, SPRING } from './past.js?v=9cac4326539a';



export const C8CD_OPEN = 'c8_spring';
const OPEN = C8CD_OPEN;

export const IMO8 = { start: 'c8cd_imo_start', baked: 'c8cd_imo_baked', done: 'c8cd_imo_done' };
export const IMO8_VOICES = ['c8cd_imo_v1', 'c8cd_imo_v2']; // やきいも名人の おばあさん（やき方）・里の かりゅうど（たしかめ方）
export const IMO8_STEPS = ['c8cd_imo_s1', 'c8cd_imo_s2']; // やき方・たしかめ方

export const BUB8 = { start: 'c8cd_bub_start', blown: 'c8cd_bub_blown', done: 'c8cd_bub_done' };
export const BUB8_PARTS = ['c8cd_bub_fruit', 'c8cd_bub_straw', 'c8cd_bub_v1']; // むくろじの 実・麦わら・せんたくの おばさんの 話
export const BUB8_STEPS = ['c8cd_bub_s1', 'c8cd_bub_s2']; // しゃぼん液の 作り方・ふき方

const H = (x, y) => [HAMLET.x + x, HAMLET.y + y];
const SP = (x, y) => [SPRING.x + x, SPRING.y + y];

export const IMO_SPOT = { x: HAMLET.x + 12, y: HAMLET.y + 8 };

export const SOAP_TREE_SPOT = { x: 50, y: 51 };

const SHOWN = { all: [OPEN] };

const C8CD_NPCS = [

['c8cd_imo_fire', 'やきいもの灰の山', 'mon:c8cd_imo', 'c8cd_imo_fire', IMO_SPOT.x, IMO_SPOT.y, { show: { all: [OPEN, IMO8.start] }, fixed: true }],
['c8cd_imo_host', 'いも好きの男の子ポン', 'past_kid', 'c8cd_imo_host', ...H(7, 9), { show: SHOWN }],
['c8cd_imo_v1', 'やきいも名人のおばあさん', 'past_granny', 'c8cd_imo_v1', ...H(17, 9), { show: SHOWN }],
['c8cd_imo_v2', '里の狩人', 'past_man2', 'c8cd_imo_v2', ...H(23, 9), { show: SHOWN }],

['c8cd_bub_tree', 'むくろじの木', 'mon:c8cd_soap_tree', 'c8cd_bub_tree', SOAP_TREE_SPOT.x, SOAP_TREE_SPOT.y, { show: { all: [OPEN, BUB8.start] }, fixed: true }],
['c8cd_bub_host', 'しゃぼん玉の好きな女の子ポポ', 'past_girl', 'c8cd_bub_host', ...SP(4, 10), { show: SHOWN }],
['c8cd_bub_v1', 'せんたくのおばさん', 'past_woman', 'c8cd_bub_v1', ...SP(23, 12), { show: SHOWN }],
['c8cd_bub_straw', 'わらあみのおじいさん', 'past_man', 'c8cd_bub_straw', ...H(5, 5), { show: SHOWN }],
];
export const C8CD_NPC_IDS = C8CD_NPCS.map((r) => r[0]);


export function attachC8cdSide(maps) {
const m = maps[PAST_ID];
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C8CD_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
