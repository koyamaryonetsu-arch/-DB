









import { npc } from './npc.js?v=bcf5f347c9f8';
import { openSpot } from './labyrinth.js?v=bcf5f347c9f8';



export const C8RD_OPEN = 'c8_hall';
const OPEN = C8RD_OPEN;


export const LAST9 = { start: 'c8rd_last_start', pick: 'c8rd_last_pick', read: 'c8rd_last_read', given: 'c8rd_last_given', done: 'c8rd_last_done' };
export const LAST9_KIDS = ['c8rd_last_k1', 'c8rd_last_k2', 'c8rd_last_k3']; // 村の 子ども 3人の 話（やきいもの やき方）
export const LAST9_STEPS = ['c8rd_last_s1', 'c8rd_last_s2']; // あて名の 子・返事の あずけ方

const MAP = 'overworld';

export const LAST9_IMO = { x: 30, y: 111 };

const SHOWN = { all: [OPEN] };

const C8RD_NPCS = [
['c8rd_last_host', '手紙を預かるゆうびん屋さん', 'c8rd_postman', 'c8rd_last_host', 14, 98, { show: SHOWN }],
['c8rd_last_k1', '村の子どもソウタ', 'c8rd_kid1', 'c8rd_last_k1', 19, 99, { show: SHOWN }],
['c8rd_last_k2', '村の子どもヒマリ', 'c8rd_kid2', 'c8rd_last_k2', 34, 104, { show: SHOWN }],
['c8rd_last_k3', '村の子どもコタロウ', 'c8rd_kid3', 'c8rd_last_k3', 27, 111, { show: SHOWN }],
['c8rd_last_imo', '村のやきいもの灰の山', 'mon:c8cd_imo', 'c8rd_last_imo', LAST9_IMO.x, LAST9_IMO.y, { show: { all: [OPEN, LAST9.done] }, fixed: true }],
];
export const C8RD_NPC_IDS = C8RD_NPCS.map((r) => r[0]);


export function attachC8rdSide(maps) {
const m = maps[MAP];
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C8RD_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
