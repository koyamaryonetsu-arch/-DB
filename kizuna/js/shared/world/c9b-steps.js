





import { MAPS } from '../maps/index.js?v=920969a41edb';
import { MONSTERS } from '../data/monsters.js?v=920969a41edb';
import { brightCells9b, mapCells9b, pillarStage } from '../maps/c9b-light.js?v=920969a41edb';
import { C9B_MAP } from '../maps/c9b-flags.js?v=920969a41edb';
import { c9aLitAt } from './c9a-steps.js?v=920969a41edb';


function flagSets(world, mapId) {
const out = [];
const seen = new Set();
for (const s of world.sessions.values()) {
if (!s.inWorld || s.map !== mapId) continue;
const owner = world.hostOf?.(s) || s;
if (seen.has(owner.id)) continue;
seen.add(owner.id);
out.push(world.hasFlagFn(s));
}
return out;
}

export function underBrightAt(world, x, y) {
const k = y * MAPS[C9B_MAP.under].w + x;
return flagSets(world, C9B_MAP.under).some((has) => brightCells9b(has).has(k));
}

export const underLitAt = (world, x, y) => flagSets(world, C9B_MAP.under).some((has) => mapCells9b(has).has(y * MAPS[C9B_MAP.under].w + x)) || c9aLitAt(world, C9B_MAP.under, x, y);

export function underBlocked(world, sym, x, y) {
const fx = Math.floor(x), fy = Math.floor(y);
if (MONSTERS[sym?.sp]?.darkOnly) return underLitAt(world, fx, fy);
return !underBrightAt(world, fx, fy);
}
if (MAPS[C9B_MAP.under]) MAPS[C9B_MAP.under].symBlock = (world, sym, x, y) => underBlocked(world, sym, x, y);



export const pillarStageOf = (world, s) => pillarStage(world.hasFlagFn(s));
