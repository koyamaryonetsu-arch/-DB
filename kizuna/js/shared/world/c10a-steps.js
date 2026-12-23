









import { MAPS } from '../maps/index.js?v=bcf5f347c9f8';
import {
C10A_RED, C10A_MAP, C10A_RED_MAPS, C10A_RUN_MAPS, C10A_LAVA_MS, C10A_LAVA_SLOW_MS, C10A_LAVA_SLOW_AFTER, lavaStageOfGap,
} from '../maps/c10a-flags.js?v=bcf5f347c9f8';
import { C10A_POS, CRATER_STAIRS10A } from '../maps/c10a-rows.js?v=bcf5f347c9f8';
import { partyOf } from './party.js?v=bcf5f347c9f8';
import { runScript } from './scripts.js?v=bcf5f347c9f8';

const RUN = C10A_RED.run;

export const runEntrance10a = (mapId) => {
const D = C10A_POS[mapId]?.down;
return D ? { x: D.x + 0.5, y: D.y - 0.5 } : null;
};
export const isRunMap10a = (mapId) => C10A_RUN_MAPS.includes(mapId);

export const runningHere10a = (world, s) => !!s?.inWorld && isRunMap10a(s.map) && !!world.worldFlags(s)?.[RUN];
const interval10a = (n) => (n >= C10A_LAVA_SLOW_AFTER ? C10A_LAVA_SLOW_MS : C10A_LAVA_MS);
const catchesOf = (world, s) => (world.c10Catches || (world.c10Catches = new Map())).get(s.char?.id) || 0;
const setCatches = (world, s, n) => (world.c10Catches || (world.c10Catches = new Map())).set(s.char?.id, n);

export const lavaGap10a = (lava, y) => Math.floor(lava) - Math.floor(y);


export function noteC10aMove(world, s, mapId) {
s.c10Arrive = mapId;
if (s.c10Lava && s.c10Lava.map !== mapId) s.c10Lava = null;
}

export function c10aHold(world, s, on) {
s.c10Hold = !!on;
}

function newLava(world, s) {
const m = MAPS[s.map];
s.c10Lava = { map: s.map, lava: m.h, acc: 0 };
return s.c10Lava;
}
function toEntrance(world, s) {
const E = runEntrance10a(s.map);
if (E) world.placeSession(s, s.map, E.x, E.y, 'up', true);
s.c10Arrive = s.map;
}


export function tickC10a(world, dt) {
lastWorld = world;
for (const s of world.sessions.values()) {
if (!runningHere10a(world, s)) {
if (s.c10Lava) s.c10Lava = null;

if (world.c10Catches?.has(s.char?.id) && !world.worldFlags(s)?.[RUN]) world.c10Catches.delete(s.char.id);
continue;
}
if (s.away) { s.c10Lost = true; continue; }
let st = s.c10Lava;
if (!st || st.map !== s.map) {

if (s.c10Arrive !== s.map) toEntrance(world, s);
st = newLava(world, s);
} else if (s.c10Lost) {
toEntrance(world, s);
st = newLava(world, s);
}
s.c10Lost = false;

if (s.invuln < 400) s.invuln = 400;
if (s.busy || s.c10Hold) continue;
const iv = interval10a(catchesOf(world, s));
st.acc += dt;
while (st.acc >= iv) { st.acc -= iv; st.lava -= 1; }
if (lavaGap10a(st.lava, s.y) <= 0) caught(world, s);
}

for (const s of world.sessions.values()) {
if (!s.inWorld || s.away || s.busy || !s.char?.flags?.[RUN] || s.map !== CRATER_STAIRS10A.map) continue;
const p = partyOf(world, s);
const ids = p ? p.members : [s.id];
const left = ids.map((id) => world.sessions.get(id)).some((m) => m?.inWorld && C10A_RED_MAPS.includes(m.map));
if (!left) runScript(world, s, 'c10r_out');
}
}
function caught(world, s) {
const n = catchesOf(world, s) + 1;
setCatches(world, s, n);
toEntrance(world, s);
newLava(world, s);
const slow = n === C10A_LAVA_SLOW_AFTER;
world.send(s, { t: 'toast', text: `あちち！溶岩に、追いつかれた…！\nこの階の、初めから、もう一度！${slow ? '\n（溶岩の、勢いが、少し弱まった）' : ''}` });
world.markDirty();
}


export function c10aSnap(world, s) {
const st = s.c10Lava;
if (!st || st.map !== s.map || !runningHere10a(world, s)) return null;
const n = catchesOf(world, s);
const iv = interval10a(n);
return { lava: st.lava, next: Math.max(0, iv - st.acc), iv, n, hold: s.busy || s.c10Hold ? 1 : 0 };
}

export const lavaStage10a = (lava, y) => lavaStageOfGap(lavaGap10a(lava, y));


const runningOn = (world, mapId) => { for (const s of world.sessions.values()) if (s.map === mapId && runningHere10a(world, s)) return true; return false; };
let lastWorld = null;
for (const id of C10A_RUN_MAPS) {
const m = MAPS[id];
if (!m) continue;
m.symBlock = (world) => { lastWorld = world; return runningOn(world, id); };
Object.defineProperty(m, 'noEscape', { configurable: true, get: () => !!lastWorld && runningOn(lastWorld, id) });
m.noEscapeHint = '溶岩が、せまっている！\n走って、上へ、にげよう';
}
export { C10A_MAP };
