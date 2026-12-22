


















import { MAPS, effectiveTile, isBlocked, canStand, standSpot } from '../maps/index.js?v=d0c8a3112ff6';
import { T } from '../tiles.js?v=d0c8a3112ff6';
import { C10B_MAP, C10B_SNEAK_MAPS, C10B_WATER_START, C10B_NOISE_MAX, C10B_CAUGHT_EASE, C10B_BATTLE } from '../maps/c10b-flags.js?v=d0c8a3112ff6';
import { owlDir10b, activeOwls10b, owlView10b, watchedCells10b, hidden10b, roomAt10b } from '../maps/c10b-sneak.js?v=d0c8a3112ff6';
import { BLUE1_POS } from '../maps/c10b-rows.js?v=d0c8a3112ff6';
import { FIXED_ENCOUNTERS } from '../data/encounters.js?v=d0c8a3112ff6';
import { runSteps } from './scripts.js?v=d0c8a3112ff6';

const BLUE1 = C10B_MAP.blue1;
const partyKey = (s) => s?.partyId || s?.id;


const waters = (world) => world.c10bWater || (world.c10bWater = new Map());
export function waterOf10b(world, s) {
if (s?.map !== BLUE1) return C10B_WATER_START;
return waters(world).get(partyKey(s)) ?? C10B_WATER_START;
}

const mates = (world, s) => [...world.sessions.values()].filter((m) => m.inWorld && m.map === s.map && partyKey(m) === partyKey(s));



export function c10bFlag(world, s, f, has) {
if (f === '@w0' || f === '@w1' || f === '@w2') return waterOf10b(world, s) === Number(f[2]);
if (f.startsWith('@&')) return f.slice(2).split('&').every((x) => has(x));
return undefined;
}


export function setWater10b(world, s, L) {
if (s?.map !== BLUE1) return false;
const old = waterOf10b(world, s);
if (old === L) return false;
waters(world).set(partyKey(s), L);
const map = MAPS[BLUE1];
for (const m of mates(world, s)) {
const has = world.hasFlagFn(m);

if (!canStand(map, m.x, m.y, has) || isBlocked(map, Math.floor(m.x), Math.floor(m.y), has)) {
const p = standSpot(map, m.x, m.y, has);
world.placeSession(m, BLUE1, p.x, p.y, m.dir, true);
}
if (m !== s) world.send(m, { t: 'toast', text: L > old ? 'ザーッ…！\n水が、上がってきた！' : 'ザーッ…！\n水が、ひいていく！' });
}
world.markDirty?.();
return true;
}


const isSneak = (mapId) => C10B_SNEAK_MAPS.includes(mapId);
const caughtMap = (world) => world.c10bCaught || (world.c10bCaught = new Map());
const sleepSet = (world) => world.c10bSleep || (world.c10bSleep = new Set());
export const caughtOf10b = (world, s, mapId = s.map) => caughtMap(world).get(`${s.char?.id}|${mapId}`) || 0;
export const sleeping10b = (world, s, mapId = s.map) => sleepSet(world).has(`${partyKey(s)}|${mapId}`);

export { owlDir10b, activeOwls10b, owlView10b, watchedCells10b, hidden10b, roomAt10b };

function sneakState(s) {
if (!s.c10bSn || s.c10bSn.map !== s.map) s.c10bSn = { map: s.map, steps: 0, noise: 0, last: null };
return s.c10bSn;
}


export function noteC10bMove(world, s, mapId) {
if (s.c10bSn && s.c10bSn.map !== mapId) s.c10bSn = null;

else if (s.c10bSn) s.c10bSn.last = null;
}


export function stepC10b(world, s, tx, ty) {
if (!isSneak(s.map) || s.busy) return false;
const map = MAPS[s.map];
const st = sneakState(s);

const d = st.last ? Math.abs(tx - st.last[0]) + Math.abs(ty - st.last[1]) : 1;
st.last = [tx, ty];
if (!d) return false;
st.steps += Math.min(d, 3);
const has = world.hasFlagFn(s);
const t = effectiveTile(map, tx, ty, has);
if (t === T.C10B_THIN) {
st.noise += 1;
if (st.noise >= C10B_NOISE_MAX) return caught10b(world, s, 'beast');
world.send(s, { t: 'toast', text: `ピシッ…！\nうすい氷が、大きな音を立てた！（もの音 ${'●'.repeat(st.noise)}${'○'.repeat(C10B_NOISE_MAX - st.noise)}）` });
return false;
}
if (hidden10b(t)) return false;
const seen = watchedCells10b(map, st.steps, caughtOf10b(world, s), sleeping10b(world, s), has);
if (seen.has(`${tx},${ty}`)) return caught10b(world, s, 'owl');
return false;
}


export function caught10b(world, s, why) {
const map = MAPS[s.map];
const room = roomAt10b(map, Math.floor(s.x), Math.floor(s.y));
const k = `${s.char?.id}|${s.map}`;
const n = (caughtMap(world).get(k) || 0) + 1;
caughtMap(world).set(k, n);
const st = sneakState(s);
st.steps = 0;
st.noise = 0;
const E = room?.ent || { x: Math.floor(s.x), y: Math.floor(s.y) };
st.last = [E.x, E.y];
const ease = (map.c10bOwls || []).some((o) => o.ease && n === C10B_CAUGHT_EASE * o.ease);
const bid = C10B_BATTLE.watch[room?.battle ?? map.c10bBattle ?? 0];
const fight = why === 'owl' && FIXED_ENCOUNTERS[bid];
s.c10bAlert = world.now?.() || Date.now();
runSteps(world, s, [
['sfx', why === 'owl' ? 'encounter' : 'rumble'],
...(why === 'owl'
? [['say', null, 'ホーッ！ホーッ！\n見張りのフクロウに、見つかった！']]
: [['shake'], ['say', null, 'グルル…！\nねむっていたけものが、目をさました！\n（あわてて、部屋の入口まで、にげた）']]),
['fade', 'out'],
['teleport', s.map, E.x + 0.5, E.y + 0.5, 'up'],
['fade', 'in'],
...(fight ? [['battle', bid]] : []),
...(ease ? [['say', null, '（見張りが、1ぴき、どこかへ、とんでいった…）']] : []),
]);
return true;
}


export function sleepOwls10b(world, s) {
if (!isSneak(s.map)) return false;
const k = `${partyKey(s)}|${s.map}`;
if (sleepSet(world).has(k)) return false;
sleepSet(world).add(k);
return true;
}


export function tickC10b(world) {

const here = new Set();
for (const s of world.sessions.values()) if (s.inWorld) here.add(`${partyKey(s)}|${s.map}`);
for (const k of [...waters(world).keys()]) if (!here.has(`${k}|${BLUE1}`)) waters(world).delete(k);
for (const k of [...sleepSet(world)]) if (!here.has(k)) sleepSet(world).delete(k);
}

export function c10bOnPlay(world, s) {
if (s.map === BLUE1) {
const E = BLUE1_POS.entry;
s.x = E.x + 0.5;
s.y = E.y + 0.5;
return true;
}
if (isSneak(s.map)) {
const map = MAPS[s.map];
const r = roomAt10b(map, Math.floor(s.x), Math.floor(s.y));
if (r) { s.x = r.ent.x + 0.5; s.y = r.ent.y + 0.5; }
s.c10bSn = null;
return true;
}
return false;
}


export function c10bSnap(world, s) {
if (s.map === BLUE1) return { w: waterOf10b(world, s) };
if (!isSneak(s.map)) return null;
const st = s.c10bSn && s.c10bSn.map === s.map ? s.c10bSn : { steps: 0, noise: 0 };
const now = world.now?.() || Date.now();
return { st: st.steps, nz: st.noise, cg: caughtOf10b(world, s), ...(sleeping10b(world, s) ? { sl: 1 } : {}), ...(s.c10bAlert && now - s.c10bAlert < 4000 ? { al: 1 } : {}) };
}

export const C10B_API = { waterOf: waterOf10b, setWater: setWater10b, sleepOwls: sleepOwls10b };
export { C10B_MAP };
