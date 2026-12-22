











import { MAPS, effectiveTile, canStand, standSpot } from '../maps/index.js?v=9507974a6014';
import { T, TILE_INFO } from '../tiles.js?v=9507974a6014';
import { C10C_BRIDGE_MAPS, C10C_FORT_MAPS, C10C_BRIDGE_COLORS, C10C_MAP } from '../maps/c10c-flags.js?v=9507974a6014';
import { ISLES1_POS, ISLES2_POS } from '../maps/c10c-rows.js?v=9507974a6014';

const partyKey = (s) => s?.partyId || s?.id;
const isBridgeMap = (id) => C10C_BRIDGE_MAPS.includes(id);
const ENTRY = { [C10C_MAP.isles1]: ISLES1_POS.entry, [C10C_MAP.isles2]: ISLES2_POS.entry };


const store = (world) => world.c10cBridge || (world.c10cBridge = new Map());
const keyOf = (s, mapId = s.map) => `${partyKey(s)}|${mapId}`;

export function bridgesOf10c(world, s) {
if (!isBridgeMap(s?.map)) return {};
return store(world).get(keyOf(s)) || {};
}

export const bridgeCount10c = (world, s) => Object.keys(bridgesOf10c(world, s)).length;


export function c10cFlag(world, s, f) {
if (!f.startsWith('@br')) return undefined;
const [i, c] = f.slice(3).split(':');
return bridgesOf10c(world, s)[c] === Number(i);
}


const mates = (world, s) => [...world.sessions.values()].filter((m) => m.inWorld && m.map === s.map && partyKey(m) === partyKey(s));

function someoneOn(world, s, i) {
const sp = MAPS[s.map]?.c10cSpans?.[i];
if (!sp) return null;
return mates(world, s).find((m) => sp.cells.some((p) => p.x === Math.floor(m.x) && p.y === Math.floor(m.y))) || null;
}



export function setBridge10c(world, s, i, c) {
if (!isBridgeMap(s?.map) || !C10C_BRIDGE_COLORS.includes(c)) return 'none';
const map = MAPS[s.map];
if (!map.c10cSpans?.[i]) return 'none';
const cur = { ...bridgesOf10c(world, s) };
if (cur[c] === i) return 'same';

if (cur[c] !== undefined && someoneOn(world, s, cur[c])) return 'busy';

for (const k of Object.keys(cur)) if (cur[k] === i) delete cur[k];
cur[c] = i;
store(world).set(keyOf(s), cur);

for (const m of mates(world, s)) {
const has = world.hasFlagFn(m);
if (!canStand(map, m.x, m.y, has)) {
const p = standSpot(map, m.x, m.y, has);
world.placeSession(m, m.map, p.x, p.y, m.dir, true);
}
if (m !== s) world.send(m, { t: 'toast', text: 'キイィン…♪\n光の橋が、かかった！' });
}
world.markDirty?.();
return 'ok';
}



export function stepC10c(world, s, tx, ty) {
if (!C10C_FORT_MAPS.includes(s.map) || s.busy) return false;
const map = MAPS[s.map];
const has = world.hasFlagFn(s);
const t = effectiveTile(map, tx, ty, has);
if (!TILE_INFO[t]?.c10cPush) {
s.c10cLast = { map: s.map, x: tx, y: ty };
return false;
}

const L = s.c10cLast && s.c10cLast.map === s.map && Math.abs(s.c10cLast.x - tx) + Math.abs(s.c10cLast.y - ty) === 1 ? s.c10cLast : null;
let to = L && canStand(map, L.x + 0.5, L.y + 0.5, has) ? { x: L.x + 0.5, y: L.y + 0.5 } : null;
if (!to) {
for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
const nx = tx + dx, ny = ty + dy;
if (TILE_INFO[effectiveTile(map, nx, ny, has)]?.c10cPush || TILE_INFO[effectiveTile(map, nx, ny, has)]?.flow) continue;
if (canStand(map, nx + 0.5, ny + 0.5, has)) { to = { x: nx + 0.5, y: ny + 0.5 }; break; }
}
}
if (!to) to = standSpot(map, tx + 0.5, ty + 0.5, has);
world.placeSession(s, s.map, to.x, to.y, s.dir, true);
world.send(s, { t: 'toast', text: 'ドン！\n星のかけらの箱に、おしもどされた！' });
return true;
}


export function tickC10c(world) {

const here = new Set();
for (const s of world.sessions.values()) if (s.inWorld) here.add(keyOf(s));
for (const k of [...store(world).keys()]) if (!here.has(k)) store(world).delete(k);
}

export function c10cOnPlay(world, s) {
const E = ENTRY[s.map];
if (!E) return false;
s.x = E.x + 0.5;
s.y = E.y + 0.5;
return true;
}

export function c10cSnap(world, s) {
if (!isBridgeMap(s.map)) return null;
return { br: bridgesOf10c(world, s) };
}

export const C10C_API = { bridgesOf: bridgesOf10c, setBridge: setBridge10c, count: bridgeCount10c };
export { T };
