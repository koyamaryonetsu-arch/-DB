









import { MAPS } from '../maps/index.js?v=d0c8a3112ff6';
import { PLACES } from '../maps/overworld.js?v=d0c8a3112ff6';
import { SEA_PLACES } from '../maps/ch2.js?v=d0c8a3112ff6';

const inRect = (x, y, r) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];


export function ruraPlaceTable() {
return { ...PLACES, ...SEA_PLACES };
}


export function ruraShown(id, been, flags) {
if (id === 'shrine') return false;
const p = ruraPlaceTable()[id];
if (!p) return false;
if (p.need) return !!flags?.[p.need];
return been instanceof Set ? been.has(id) : !!been?.[id];
}

export function ruraPlaceIds(been, flags) {
return Object.keys(ruraPlaceTable()).filter((id) => ruraShown(id, been, flags));
}

export function ruraCastOk(mapId, x, y, flags = null) {
const m = MAPS[mapId];
if (!m) return false;
if (m.kind === 'field') return true;
const tx = Math.floor(x), ty = Math.floor(y);
return Object.values(SEA_PLACES).some((p) => p.map === mapId && p.rect && (m.kind === 'town' || (p.cast && (!flags || !p.need || flags[p.need]))) && inRect(tx, ty, p.rect));
}
