




import { MAPS } from '../maps/index.js?v=a8f9a6908581';
import { HOLD8 } from '../maps/tokei-high.js?v=a8f9a6908581';

const GEAR_MAP = 'tokei_8f';

export function stepGear(world, s) {
const owner = world.hostOf?.(s) || s;
const flags = owner.char?.flags;
if (!flags || (s.map !== GEAR_MAP && !flags[HOLD8])) return;
const crank = MAPS[GEAR_MAP]?.gearCrank;
if (!crank) return;
const p = world.parties?.get(owner.partyId);
const people = [...new Set([owner, s, ...(p ? p.members.map((sid) => world.sessions.get(sid)) : [])])].filter((m) => m?.inWorld && (m === owner || world.hostOf?.(m) === owner));
const on = people.some((m) => m.map === GEAR_MAP && Math.floor(m.x) === crank.x && Math.floor(m.y) === crank.y);
if (!!flags[HOLD8] === on) return;
if (on) flags[HOLD8] = true;
else delete flags[HOLD8];
for (const m of people) world.sendSelf(m);
if (p && p.members.length > 1) world.sendParty(p);
}
