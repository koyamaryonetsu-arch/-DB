









import { npc } from './npc.js?v=920969a41edb';
import { openSpot } from './labyrinth.js?v=920969a41edb';
import { C9A } from './c9a-flags.js?v=920969a41edb';


export const C9AD_OPEN = C9A.starfall;
const OPEN = C9AD_OPEN;


export const LOST9 = {
start: 'c9d_start', kite: 'c9d_kite', r4: 'c9d_r4', lad: 'c9d_lad', done: 'c9d_done',
};
export const LOST9_FOUND = ['c9d_f1', 'c9d_f2', 'c9d_f3']; // ふえ・かみかざり・すず を 見つけた
export const LOST9_BACK = ['c9d_r1', 'c9d_r2', 'c9d_r3']; // 持ち主に 返した

const MAP = 'overworld';

export const LOST9_SPOTS = [{ x: 75, y: 80 }, { x: 50, y: 60 }, { x: 20, y: 75 }];

export const KITE_TREE = { x: 36, y: 86 };
export const KITE_LADDER = { x: 30, y: 84 };

const SHOWN = { all: [OPEN] };
const asked = (k) => ({ all: [OPEN, LOST9.start], not: [k] });

const C9AD_NPCS = [

['c9ad_host', '落とし物預かり所のおねえさん', 'c9ad_clerk', 'c9ad_host', 56, 36, { show: SHOWN }],
['c9ad_o1', '笛ふきのおじいさん', 'c9ad_flute_elder', 'c9ad_o1', 64, 33, { show: SHOWN }],
['c9ad_o2', 'ルミナの女の子ノノ', 'c9ad_nono', 'c9ad_o2', 46, 48, { show: SHOWN }],
['c9ad_o3', '羊かいのおにいさん', 'c9ad_shepherd', 'c9ad_o3', 41, 94, { show: SHOWN }],
['c9ad_o4', '小さな男の子ピコ', 'c9ad_piko', 'c9ad_o4', 34, 87, { show: SHOWN }],

['c9ad_s1', 'きらりと光る物', 'mon:c9ad_glint', 'c9ad_s1', LOST9_SPOTS[0].x, LOST9_SPOTS[0].y, { show: asked(LOST9_FOUND[0]), fixed: true }],
['c9ad_s2', 'きらりと光る物', 'mon:c9ad_glint', 'c9ad_s2', LOST9_SPOTS[1].x, LOST9_SPOTS[1].y, { show: asked(LOST9_FOUND[1]), fixed: true }],
['c9ad_s3', 'きらりと光る物', 'mon:c9ad_glint', 'c9ad_s3', LOST9_SPOTS[2].x, LOST9_SPOTS[2].y, { show: asked(LOST9_FOUND[2]), fixed: true }],

['c9ad_tree', 'たこがひっかかった木', 'mon:c9ad_kite_tree', 'c9ad_tree', KITE_TREE.x, KITE_TREE.y, { show: { all: [OPEN], not: [LOST9.kite] }, fixed: true }],
['c9ad_tree2', '大きな木', 'mon:c9ad_tree', 'c9ad_tree2', KITE_TREE.x, KITE_TREE.y, { show: { all: [OPEN, LOST9.kite] }, fixed: true }],
['c9ad_ladder', '木のはしご', 'mon:c9ad_ladder', 'c9ad_ladder', KITE_LADDER.x, KITE_LADDER.y, { show: { all: [OPEN, LOST9.start], not: [LOST9.lad, LOST9.kite] }, fixed: true }],
];
export const C9AD_NPC_IDS = C9AD_NPCS.map((r) => r[0]);


export function attachC9adSide(maps) {
const m = maps[MAP];
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C9AD_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
