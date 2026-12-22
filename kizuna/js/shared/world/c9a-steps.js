









import { MAPS } from '../maps/index.js?v=a8f9a6908581';
import { MONSTERS } from '../data/monsters.js?v=a8f9a6908581';
import { newLight, stepLight, glowMoss, doorOpen, packLit, litCells } from '../maps/c9a-light.js?v=a8f9a6908581';
import { C9A, SPICA, SPICA_NAME } from '../maps/c9a-flags.js?v=a8f9a6908581';
import { C9A_CAVE_IDS } from '../maps/c9a-cave.js?v=a8f9a6908581';
import { partyOf } from './party.js?v=a8f9a6908581';
import { setStoryFlag } from './scripts.js?v=a8f9a6908581';
import { C9A_OBJ } from '../data/story-c9a.js?v=a8f9a6908581';

const lights = (world) => world.c9aLight || (world.c9aLight = new Map());
const partyKey = (world, s) => partyOf(world, s)?.id ?? `s:${s.id}`;
const keyOf = (world, s, mapId) => `${partyKey(world, s)}|${mapId}`;
const ownerOf = (world, s) => world.hostOf?.(s) || s;


export function lightFor(world, s, mapId = s.map) {
const L = lights(world);
const k = keyOf(world, s, mapId);
let st = L.get(k);
if (!st) {
st = newLight();
st.map = mapId;
st.party = partyKey(world, s);
const f = MAPS[mapId]?.c9aDoorFlag;
st.opened = !!(f && ownerOf(world, s).char?.flags?.[f]);
L.set(k, st);
}
return st;
}


export function pruneC9a(world) {
const L = world.c9aLight;
if (!L?.size) return;
const here = new Set();
for (const m of world.sessions.values()) if (m.inWorld && MAPS[m.map]?.c9a) here.add(keyOf(world, m, m.map));
for (const k of [...L.keys()]) if (!here.has(k)) L.delete(k);
}


function openDoor(world, s, map, st) {
const owner = ownerOf(world, s);
const f = map.c9aDoorFlag;
st.opened = true;
if (owner.char.flags[f]) return;
setStoryFlag(owner.char, f);
const obj = C9A_OBJ[f];
if (obj && owner.char.objective !== C9A_OBJ.act1) owner.char.objective = obj;
const p = partyOf(world, owner);
const who = p ? p.members.map((id) => world.sessions.get(id)).filter(Boolean) : [owner];
if (!who.includes(owner)) who.push(owner);
for (const m of who) {
world.sendSelf(m);
if (m.map === map.id) world.send(m, { t: 'toast', text: 'キラーン…！\n水晶が光って、光のとびらが開いた！' });
}
if (p && p.members.length > 1) world.sendParty(p);
world.markDirty();
}


export function stepC9a(world, s, tx, ty) {
const map = MAPS[s.map];
const info = map?.c9a;
if (!info) return false;
const st = lightFor(world, s);
if (stepLight(info, st, tx, ty, s.id) && map.c9aDoorFlag && !st.opened && doorOpen(info, st.lit)) openDoor(world, s, map, st);
if (info.holeSet?.has(ty * info.w + tx)) {
const e = map.c9aEntry;
world.placeSession(s, map.id, e.x, e.y, e.dir, true);
world.send(s, { t: 'toast', text: 'ズザザーッ！\n見えない穴に落ちて、この階の入口にもどってしまった。\n（光るこけの光で、穴が見えるよ）' });
return true;
}
return false;
}


export function c9aMossWin(world, s, mapId, sym) {
const map = MAPS[mapId];
const info = map?.c9a;
if (!info || !s || !(sym?.group || [sym?.sp]).some((g) => MONSTERS[Array.isArray(g) ? g[0] : g]?.mossGlow)) return false;
const st = lightFor(world, s, mapId);
const ok = glowMoss(info, st, Math.floor(sym.x), Math.floor(sym.y), s.id);
if (ok && map.c9aDoorFlag && !st.opened && doorOpen(info, st.lit)) openDoor(world, s, map, st);
return ok;
}


export function c9aSnap(world, s) {
const now = world.now?.() ?? Date.now();
if (!(world.c9aPruneAt > now - 1000)) { world.c9aPruneAt = now; pruneC9a(world); }
if (!MAPS[s.map]?.c9a) return null;
const st = lights(world).get(keyOf(world, s, s.map));
return { map: s.map, lit: st ? packLit(st.lit) : [], ver: st?.ver || 0 };
}


export function c9aLitAt(world, mapId, x, y) {
const map = MAPS[mapId];
const info = map?.c9a;
if (!info) return false;
const k = y * info.w + x;
if (!map.c9aBase) map.c9aBase = litCells(info, new Map());
if (map.c9aBase.has(k)) return true;
for (const st of lights(world).values()) {
if (st.map !== mapId) continue;
if (st.cellsVer !== st.ver || st.cellsOpen !== st.opened) { st.cells = litCells(info, st.lit, st.opened); st.cellsVer = st.ver; st.cellsOpen = st.opened; }
if (st.cells.has(k)) return true;
}
return false;
}


export const darkBlocked = (world, mapId, sym, x, y) => !!MONSTERS[sym?.sp]?.darkOnly && c9aLitAt(world, mapId, Math.floor(x), Math.floor(y));
for (const id of C9A_CAVE_IDS) if (MAPS[id]) MAPS[id].symBlock = (world, sym, x, y) => darkBlocked(world, id, sym, x, y);


export const spicaFollows = (s) => !!s?.char?.flags?.[C9A.child];
export const spicaLook = () => ({ spica: 1, name: SPICA_NAME, guest: SPICA });
