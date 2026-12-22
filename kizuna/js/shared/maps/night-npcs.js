


import { npc } from './npc.js?v=9507974a6014';
import { PLACES } from './overworld.js?v=9507974a6014';
import { PORT } from './sea.js?v=9507974a6014';

const V = (x, y) => [PLACES.village.x + x, PLACES.village.y + y];
const TW = (x, y) => [PLACES.town.x + x, PLACES.town.y + y];
const SH = (x, y) => [PLACES.shrine.x + x, PLACES.shrine.y + y];
const P = (x, y) => [PORT.x + x, PORT.y + y];
const NIGHT = { all: ['@night'] };


export const NIGHT_HIDE = {
overworld: ['v_girl', 'v_boy', 'v_farmer', 't_kid', 't_lady', 't_guard1', 't_guard2'],
sea: ['port_kid', 'sailor'],
};


export const NIGHT_NPCS = {
overworld: [

npc('n_guard1', '夜の門番', TW(21, 33), 'guard', 'night_guard', { show: NIGHT }),
npc('n_guard2', '夜の門番', TW(26, 33), 'guard', 'night_guard', { show: NIGHT }),
npc('night_merchant', '夜の商人', TW(19, 16), 'bard', 'night_merchant', { show: NIGHT, dir: 'right' }),
npc('n_townsman', '夜更かしのおじさん', TW(30, 20), 'farmer', 'night_townsfolk', { show: NIGHT, wander: 1 }),

npc('night_ghost', '幽霊の女の子', V(4, 22), 'ghost_girl', 'night_ghost', { show: { all: ['@night'], not: ['q_ghost_done'] } }),

npc('night_glint', '光るもの', SH(2, 5), 'night_glint', 'night_glint', { show: { all: ['@night', 'q_ghost_start'], not: ['q_ghost_found'] }, solid: false }),
],
sea: [
npc('n_sailor', '夜の船乗り', P(27, 18), 'sailor', 'night_sailor', { show: NIGHT }),
],
};


export function addNightNpcs(maps) {
for (const [mid, ids] of Object.entries(NIGHT_HIDE)) {
for (const n of maps[mid]?.npcs || []) {
if (!ids.includes(n.id)) continue;
n.show = { ...(n.show || {}), not: [...(n.show?.not || []), '@night'] };
}
}
for (const [mid, list] of Object.entries(NIGHT_NPCS)) maps[mid]?.npcs.push(...list);
}
