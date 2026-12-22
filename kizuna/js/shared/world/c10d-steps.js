













import { MAPS, canStand, standSpot } from '../maps/index.js?v=d0c8a3112ff6';
import { computeStats, fullHeal } from '../stats.js?v=d0c8a3112ff6';
import { partyOf } from './party.js?v=d0c8a3112ff6';
import { wagonChars } from './wagon.js?v=d0c8a3112ff6';
import {
C10D_GATES, C10D_WELLS, C10D_MAP, C10D_MAP_IDS, C10D_STAIR_MAPS, C10D_BLESS, C10D_BLESS_NAMES, C10D_REFILL_LOSSES, C10D_POWER_KEY,
} from '../maps/c10d-flags.js?v=d0c8a3112ff6';
import { STAIR1_POS, STAIR2_POS, STAIR3_POS, SUMMIT_POS } from '../maps/c10d-rows.js?v=d0c8a3112ff6';


const POS = { [C10D_MAP.stair1]: STAIR1_POS, [C10D_MAP.stair2]: STAIR2_POS, [C10D_MAP.stair3]: STAIR3_POS };
export const GATE_INFO10D = Object.fromEntries(Object.entries(POS).flatMap(([map, P]) => P.gates.map((G) => [G.g, { map, ...G }])));
const leaderOf = (world, s) => world.hostOf?.(s) || s;
const keyOf = (world, s) => leaderOf(world, s).char?.id || s.id;
export const gatesOpen10d = (has) => C10D_GATES.filter((f) => has(f)).length;

export const nextGate10d = (has) => { const i = C10D_GATES.findIndex((f) => !has(f)); return i < 0 ? 0 : i + 1; };



function landingOn(mapId, has) {
const P = POS[mapId];
if (!P) return null;
const G = P.gates.find((q) => !has(C10D_GATES[q.g - 1]));
return G ? G.landing : null;
}
function place10d(world, s, p, dir = 'up') {
const map = MAPS[s.map];
const has = world.hasFlagFn(s);
const at = canStand(map, p.x + 0.5, p.y + 0.5, has) ? { x: p.x + 0.5, y: p.y + 0.5 } : standSpot(map, p.x + 0.5, p.y + 0.5, has);
world.placeSession(s, s.map, at.x, at.y, dir, true);
}


export function c10dRespawn(world, s, note = '') {
if (!C10D_MAP_IDS.includes(s.map)) return false;
const has = world.hasFlagFn(s);
const lead = leaderOf(world, s);
const lines = [];

const store = world.c10dLoss || (world.c10dLoss = new Map());
const k = keyOf(world, s);
const armed = world.c10dArm?.get(k);
if (armed) {
world.c10dArm.delete(k);
const lk = `${k}|${armed}`;
const L = store.get(lk) || { n: 0, refilled: false };
L.n++;
const well = C10D_WELLS[armed - 1];
if (L.n >= C10D_REFILL_LOSSES && !L.refilled && lead.char?.flags?.[well]) {
delete lead.char.flags[well];
L.refilled = true;
lines.push('…星の泉が、もう一度、わきだした！');
}
store.set(lk, L);
}
fullHeal(s.char);
if (s.map === C10D_MAP.summit) {
const E = SUMMIT_POS.entry;
world.placeSession(s, s.map, E.x + 0.5, E.y + 0.5, 'up', true);
} else {

const g = nextGate10d(has);
const G = GATE_INFO10D[g];
if (G && G.map !== s.map) world.placeSession(s, G.map, G.landing.x + 0.5, G.landing.y + 0.5, 'up', true);
else place10d(world, s, G ? G.landing : POS[s.map].entry);
}
world.send(s, { t: 'toast', afterBattle: true, text: `${s.char.name}は、踊り場で、目を覚ました。${lines.length ? `\n${lines.join('\n')}` : ''}${note ? `\n${note}` : ''}` });
return true;
}

export function armGate10d(world, s, g) {
(world.c10dArm || (world.c10dArm = new Map())).set(keyOf(world, s), g);
}
export function disarmGate10d(world, s) {
world.c10dArm?.delete(keyOf(world, s));
}
export const lossOf10d = (world, s, g) => world.c10dLoss?.get(`${keyOf(world, s)}|${g}`) || { n: 0, refilled: false };


export function c10dOnPlay(world, s) {
if (!C10D_STAIR_MAPS.includes(s.map)) return false;
const has = world.hasFlagFn(s);
const p = landingOn(s.map, has);
if (!p) return false;
s.x = p.x + 0.5;
s.y = p.y + 0.5;
return true;
}



function matesOf(world, s) {
const p = partyOf(world, s);
if (!p) return [s];
return p.members.map((id) => world.sessions.get(id)).filter((m) => m?.char && m.inWorld !== false && m.map === s.map);
}
function blessChar(ch, kind) {
if (!ch) return;
if (kind === C10D_BLESS.heal) {
const mp = ch.mp;
fullHeal(ch);
ch.mp = mp;
} else if (kind === C10D_BLESS.mind) {
ch.mp = computeStats(ch).maxMp;
}
}

export function bless10d(world, s, i, kind) {
if (world.hostOf?.(s)) return 'leader';
const flag = C10D_WELLS[i - 1];
if (!flag || s.char.flags[flag]) return 'used';
s.char.flags[flag] = true;
const mates = matesOf(world, s);
const p = partyOf(world, s);
if (kind === C10D_BLESS.power) {
for (const m of mates) m[C10D_POWER_KEY] = true;
} else {
for (const m of mates) blessChar(m.char, kind);
for (const sup of p?.supports || []) blessChar(sup.char, kind);
for (const g of p?.guests || []) blessChar(g.char, kind);
for (const ch of wagonChars(world, p)) blessChar(ch, kind);
}
for (const m of mates) {
if (m !== s) world.send(m, { t: 'toast', text: `${s.char.name}が、星の泉の「${C10D_BLESS_NAMES[kind]}」を、選んだ！` });
world.sendSelf(m);
}
if (p) world.sendParty?.(p);
world.markDirty?.();
return 'ok';
}
export const wellUsed10d = (world, s, i) => !!world.hasFlagFn(s)(C10D_WELLS[i - 1]);


export function takePower10d(world, sessions) {
let on = false;
for (const m of sessions || []) if (m?.[C10D_POWER_KEY]) { on = true; delete m[C10D_POWER_KEY]; }
return on;
}


export const C10D_API = {
bless: bless10d, wellUsed: wellUsed10d, arm: armGate10d, disarm: disarmGate10d, lossOf: lossOf10d, takePower: takePower10d,
};
