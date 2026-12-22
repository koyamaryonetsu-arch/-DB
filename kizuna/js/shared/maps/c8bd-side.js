








import { npc } from './npc.js?v=d0c8a3112ff6';
import { openSpot } from './labyrinth.js?v=d0c8a3112ff6';
import { VILLAGE } from './c7s-flags.js?v=d0c8a3112ff6';



export const C8BD_OPEN = 'c8_abyss';
const OPEN = C8BD_OPEN;

export const TURTLE8 = { start: 'c8bd_turtle_start', hatch: 'c8bd_turtle_hatch', done: 'c8bd_turtle_done' };
export const TURTLE8_VOICES = ['c8bd_turtle_v1', 'c8bd_turtle_v2']; // 見守りの おばあさん（月の 光）・漁師の 男の子（カモメ）
export const TURTLE8_STEPS = ['c8bd_turtle_s1', 'c8bd_turtle_s2']; // あかり・カモメ

export const HIDE8 = { start: 'c8bd_hide_start', done: 'c8bd_hide_done' };
export const HIDE8_FOUND = ['c8bd_hide_k1', 'c8bd_hide_k2', 'c8bd_hide_k3']; // 宿屋の うら・井戸の そば・ヤシの木の かげ

const V = (x, y) => [VILLAGE.x + x, VILLAGE.y + y];

export const NEST_SPOT = { x: 56, y: 40 };

export const HIDE_SPOTS = [V(0, 3), V(7, 11), V(17, 13)];

const SHOWN = { all: [OPEN] };

const C8BD_NPCS = [

...HIDE_SPOTS.map(([x, y], i) => [`c8bd_hide_k${i + 1}`, ['かくれた男の子', 'かくれた女の子', 'かくれた小さな子'][i], ['c7s_kid', 'c7s_girl', 'c7s_kid'][i], `c8bd_hide_k${i + 1}`, x, y,
{ show: { all: [OPEN, HIDE8.start], not: [HIDE8_FOUND[i]] }, fixed: true }]),

['c8bd_turtle_nest', 'ウミガメの砂山', 'mon:c8bd_nest', 'c8bd_turtle_nest', NEST_SPOT.x, NEST_SPOT.y, { show: { all: [OPEN, TURTLE8.start] }, fixed: true }],
['c8bd_turtle_host', 'ウミガメ見守りの女の子ミオ', 'c7s_girl', 'c8bd_turtle_host', 60, 38, { show: SHOWN }],
['c8bd_turtle_v1', 'ウミガメ見守りのおばあさん', 'c7s_oldwoman', 'c8bd_turtle_v1', 63, 37, { show: SHOWN }],
['c8bd_turtle_v2', '漁師の男の子', 'c7s_kid', 'c8bd_turtle_v2', 53, 38, { show: SHOWN, wander: 1 }],

['c8bd_hide_host', 'おにの子どもトト', 'c7s_kid', 'c8bd_hide_host', ...V(13, 7), { show: SHOWN }],
];
export const C8BD_NPC_IDS = C8BD_NPCS.map((r) => r[0]);


export function attachC8bdSide(maps) {
const m = maps.c7s_sea;
if (!m) return maps;
for (const [id, name, sprite, script, dx, dy, o] of C8BD_NPCS) {
const { fixed, ...opts } = o;
const [x, y] = fixed ? [dx, dy] : openSpot(m, dx, dy);
m.npcs.push(npc(id, name, [x, y], sprite, script, { dir: 'down', ...opts }));
}
return maps;
}
