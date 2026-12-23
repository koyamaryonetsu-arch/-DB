













import { npc } from './npc.js?v=9cac4326539a';
import { openSpot } from './labyrinth.js?v=9cac4326539a';
import { C9B_MAP } from './c9b-flags.js?v=9cac4326539a';
import { C9C, C9C_MAP } from './c9c-flags.js?v=9cac4326539a';
import { C9D } from './c9d-flags.js?v=9cac4326539a';
import { C9A_MAP } from './c9a-flags.js?v=9cac4326539a';
import { attachWorkQuests10 } from './work-quests10.js?v=9cac4326539a';



export const TOY9 = { open: C9C.act3, start: 'c9cd_ts', got: 'c9cd_tg', done: 'c9cd_td' };

export const BALL9 = { open: C9D.act4, start: 'c9cd_bs', ball: 'c9cd_bm', done: 'c9cd_bd' };
export const BALL9_WATA = ['c9cd_b1', 'c9cd_b2'];


export const TOY9_KID = { map: C9B_MAP.under, x: 38, y: 40 };


export const TOY9_BANKS = [{ x: 29, y: 26 }, { x: 51, y: 32 }, { x: 71, y: 5 }];
export const TOY9_AT = 2;

export const BALL9_MAKER = { map: C9A_MAP.crater, x: 2, y: 13 };
export const BALL9_SPOTS = [{ x: 2, y: 8 }, { x: 21, y: 8 }];

const open = (k) => ({ all: [k] });
const asked = (o, start, not) => ({ all: [o, start], not });

const C9CD_NPCS = [

[TOY9_KID.map, 'c9cd_t_host', 'ヒカリゴケの子どもプカ', 'c9b_kid', 'c9cd_t_host', TOY9_KID.x, TOY9_KID.y, { show: open(TOY9.open) }],
[C9C_MAP.river, 'c9cd_t1', 'はっぱのふね', 'mon:c9cd_leaf', 'c9cd_t1', TOY9_BANKS[0].x, TOY9_BANKS[0].y, { show: asked(TOY9.open, TOY9.start, [TOY9.done]), fixed: true }],
[C9C_MAP.river, 'c9cd_t2', '古い木のおけ', 'mon:c9cd_bucket', 'c9cd_t2', TOY9_BANKS[1].x, TOY9_BANKS[1].y, { show: asked(TOY9.open, TOY9.start, [TOY9.done]), fixed: true }],
[C9C_MAP.river, 'c9cd_t3', 'おもちゃのいかだ', 'mon:c9cd_toy', 'c9cd_t3', TOY9_BANKS[2].x, TOY9_BANKS[2].y, { show: asked(TOY9.open, TOY9.start, [TOY9.got]), fixed: true }],

[BALL9_MAKER.map, 'c9cd_b_host', 'おもちゃ職人のコロ', 'carpenter', 'c9cd_b_host', BALL9_MAKER.x, BALL9_MAKER.y, { show: open(BALL9.open), fixed: true }],
...BALL9_SPOTS.map((p, i) => [BALL9_MAKER.map, `c9cd_w${i + 1}`, 'きらりと光る物', 'mon:c9ad_glint', `c9cd_w${i + 1}`, p.x, p.y, { show: asked(BALL9.open, BALL9.start, [BALL9_WATA[i]]), fixed: true }]),
];
export const C9CD_NPC_IDS = C9CD_NPCS.map((r) => r[1]);


export function attachC9cdSide(maps) {
for (const [mapId, id, name, sprite, script, dx, dy, o] of C9CD_NPCS) {
const m = maps[mapId];
if (!m) continue;
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}

attachWorkQuests10(maps);
return maps;
}
