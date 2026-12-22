








import { npc } from './npc.js?v=a8f9a6908581';
import { openSpot } from './labyrinth.js?v=a8f9a6908581';
import { KINGDOM } from './c7-flags.js?v=a8f9a6908581';



export const C8D_OPEN = 'c8_kingdom';
const OPEN = C8D_OPEN;

export const CAMEL8 = { start: 'c8d_camel_start', found: 'c8d_camel_found', done: 'c8d_camel_done' };
export const CAMEL8_VOICES = ['c8d_camel_v1', 'c8d_camel_v2']; // 妹の ルル（子守歌）・東の 門の 見張り（どこへ 行ったか）

export const MARKET8 = { start: 'c8d_mk_start', weight: 'c8d_mk_weight', solved: 'c8d_mk_solved', done: 'c8d_mk_done' };
export const MARKET8_VOICES = ['c8d_mk_v1']; // 果物売りの おばさん（家来が 何か 入れかえていた）
export const MARKET8_STEPS = ['c8d_mk_s1', 'c8d_mk_s2']; // 見せる 物・どう 話すか

const K = (x, y) => [KINGDOM.x + x, KINGDOM.y + y];

export const SCALE_SPOT = { x: KINGDOM.x + 36, y: KINGDOM.y + 6 };

export const CAMEL_SPOT = { x: 96, y: 98 };

const SHOWN = { all: [OPEN] };

const C8D_NPCS = [

['c8d_mk_scale', '市場のはかり', 'mon:fq_scale', 'c8d_mk_scale', SCALE_SPOT.x, SCALE_SPOT.y, { show: SHOWN, fixed: true }],

['c8d_camel_host', '王宮の子どもナシム', 'c7_kid', 'c8d_camel_host', ...K(5, 31), { show: SHOWN }],
['c8d_camel_v1', 'ナシムの妹ルル', 'c7_girl', 'c8d_camel_v1', ...K(8, 33), { show: SHOWN, wander: 1 }],
['c8d_camel_v2', '東の門の見張り兵', 'c7_soldier', 'c8d_camel_v2', ...K(49, 15), { show: SHOWN }],
['c8d_camel', '王家の森の子ラクダ', 'camel', 'c8d_camel', CAMEL_SPOT.x, CAMEL_SPOT.y, { show: { all: [OPEN, CAMEL8.start], not: [CAMEL8.found] } }],
['c8d_camel_home', '子ラクダのコブ', 'camel', 'c8d_camel_home', ...K(9, 30), { show: { all: [OPEN, CAMEL8.found] }, wander: 1 }],

['c8d_mk_host', '布売りのハビブ', 'c7_man', 'c8d_mk_host', ...K(37, 8), { show: SHOWN }],
['c8d_mk_v1', '果物売りのおばさん', 'c7_woman', 'c8d_mk_v1', ...K(27, 6), { show: SHOWN }],
['c8d_mk_servant', '大臣の家来ズルリ', 'c7_man', 'c8d_mk_servant', ...K(47, 13), { show: SHOWN }],
];
export const C8D_NPC_IDS = C8D_NPCS.map((r) => r[0]);


export function attachC8dSide(maps) {
const m = maps.c7_field;
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C8D_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
