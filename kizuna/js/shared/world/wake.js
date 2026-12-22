






import { MAPS, SEA_PLACES } from '../maps/index.js?v=d0c8a3112ff6';
import { PLACES } from '../maps/overworld.js?v=d0c8a3112ff6';
import { PAST_PLACES } from '../data/past-places.js?v=d0c8a3112ff6';
import { ruraShown } from '../data/rura-places.js?v=d0c8a3112ff6';
import { warpDest } from './services.js?v=d0c8a3112ff6';
import { pastLanding } from './travel.js?v=d0c8a3112ff6';


const NOT_TOWN = new Set(['shrine', 'medal', 'c12d_lake', 'c13d_lake']);
const rectOf = (p) => p.rect || [p.x, p.y, p.w, p.h];
const placeOf = (id) => PLACES[id] || SEA_PLACES[id] || PAST_PLACES[id] || null;

export function noteWake(c, id) {
if (c && !NOT_TOWN.has(id) && placeOf(id)) c.wake = id;
}
export function clearWake(c) {
if (c) delete c.wake;
}


function churchOf(map, rect) {
const [x, y, w, h] = rect;
return (map.npcs || []).find((n) => !n.show && /priest(?!ess)|prayer/.test(n.id) && n.x >= x && n.y >= y && n.x < x + w && n.y < y + h) || null;
}


export function wakeSpot(c, map) {
const id = c?.wake;
const p = typeof id === 'string' ? placeOf(id) : null;
if (!p || NOT_TOWN.has(id)) return null;
const mapId = p.map || 'overworld';
const m = MAPS[mapId];
if (!m || !!m.past !== !!MAPS[map]?.past) return null;

if (!PAST_PLACES[id] && !ruraShown(id, c.visited, c.flags)) return null;
const pr = churchOf(m, rectOf(p));
if (pr) return { map: mapId, x: pr.x + 0.5, y: pr.y + 1.5, name: p.name };
const to = PAST_PLACES[id] ? pastLanding(id) : warpDest(id);
return to ? { map: to.map, x: to.x, y: to.y, name: p.name } : null;
}
