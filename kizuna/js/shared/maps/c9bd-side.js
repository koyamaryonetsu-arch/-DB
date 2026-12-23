











import { npc } from './npc.js?v=bcf5f347c9f8';
import { openSpot } from './labyrinth.js?v=bcf5f347c9f8';
import { C9B, C9B_MAP } from './c9b-flags.js?v=bcf5f347c9f8';
import { attachWorkQuests9 } from './work-quests9.js?v=bcf5f347c9f8';


export const C9BD_OPEN = C9B.act2;
const OPEN = C9BD_OPEN;

export const LAMP9 = { start: 'c9bd_ls', done: 'c9bd_ld' };
export const LAMP9_GOT = ['c9bd_l1', 'c9bd_l2', 'c9bd_l3'];

export const MOLE9 = { start: 'c9bd_ms', done: 'c9bd_md' };
export const MOLE9_LIT = ['c9bd_m1', 'c9bd_m2', 'c9bd_m3'];

const MAP = C9B_MAP.under;

export const LAMP9_SPOTS = [{ x: 21, y: 29 }, { x: 37, y: 11 }, { x: 62, y: 27 }];

export const MOLE9_LOST = { x: 72, y: 41 };
export const MOLE9_STONES = [{ x: 72, y: 35 }, { x: 71, y: 28 }, { x: 72, y: 21 }];
export const MOLE9_CAPTAIN = { x: 72, y: 14 };
export const MOLE9_HOME = { x: 74, y: 14 };

const SHOWN = { all: [OPEN] };

const C9BD_NPCS = [

['c9bd_l_host', 'ヒカリゴケの子どもコロン', 'c9b_kid', 'c9bd_l_host', 37, 39, { show: SHOWN }],
...LAMP9_SPOTS.map((p, i) => [`c9bd_l${i + 1}`, 'きらりと光る物', 'mon:c9ad_glint', `c9bd_l${i + 1}`, p.x, p.y, { show: { all: [OPEN, LAMP9.start], not: [LAMP9_GOT[i]] }, fixed: true }]),

['c9bd_m_host', 'もぐら兵の隊長ドドン', 'c9b_mole', 'c9bd_m_host', MOLE9_CAPTAIN.x, MOLE9_CAPTAIN.y, { show: SHOWN, fixed: true }],
['c9bd_m_lost', '迷子のもぐら兵ポコ', 'c9b_mole', 'c9bd_m_lost', MOLE9_LOST.x, MOLE9_LOST.y, { show: { all: [OPEN], not: [MOLE9.done] }, fixed: true }],
['c9bd_m_home', 'もぐら兵ポコ', 'c9b_mole', 'c9bd_m_home', MOLE9_HOME.x, MOLE9_HOME.y, { show: { all: [OPEN, MOLE9.done] }, fixed: true }],
...MOLE9_STONES.map((p, i) => [`c9bd_st${i + 1}`, '古いこけ石', 'mon:c9bd_stone', `c9bd_st${i + 1}`, p.x, p.y, { show: { all: [OPEN], not: [MOLE9_LIT[i]] }, fixed: true }]),
...MOLE9_STONES.map((p, i) => [`c9bd_sl${i + 1}`, '光るこけ石', 'mon:c9bd_stone_lit', `c9bd_sl${i + 1}`, p.x, p.y, { show: { all: [OPEN, MOLE9_LIT[i]] }, fixed: true }]),
];
export const C9BD_NPC_IDS = C9BD_NPCS.map((r) => r[0]);


export function attachC9bdSide(maps) {
const m = maps[MAP];
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C9BD_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}

attachWorkQuests9(maps);
return maps;
}
