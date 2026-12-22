



import { ITEMS, baseItemId } from '../data/items.js?v=d0c8a3112ff6';
import { HAT_EXP_MULT, SHOE_STEPS, SHOE_MP } from '../data/items-r31.js?v=d0c8a3112ff6';
import { WIPE_DIV } from '../data/items-r81.js?v=d0c8a3112ff6';
import { MAPS } from '../maps/index.js?v=d0c8a3112ff6';
import { computeStats } from '../stats.js?v=d0c8a3112ff6';
import { partyOf } from './party.js?v=d0c8a3112ff6';
import { wagonEntries, wagonHere } from './wagon.js?v=d0c8a3112ff6';


export function hasPerk(ch, perk) {
const eq = ch?.equip;
if (!eq) return false;
for (const id of Object.values(eq)) if (id && ITEMS[baseItemId(id)]?.perk === perk) return true;
return false;
}



export function topLevel(chars) {
let top = 0;
for (const ch of chars || []) if (ch && Number.isFinite(ch.level)) top = Math.max(top, ch.level);
return top;
}


export function expHatMult(ch, top) {
if (!hasPerk(ch, 'expHat')) return 1;
return (ch.level || 1) < top ? HAT_EXP_MULT : 1;
}


export function battleTeamChars(world, ctx) {
const out = [];
for (const a of ctx.battle.allies) {
const who = ctx.actorMap[a.id];
if (who?.char && who.type !== 'guest') out.push(who.char);
}
const p = world.parties.get(ctx.partyId);
const lc = p ? world.sessions.get(p.leader)?.char : null;
if (lc) for (const e of wagonEntries(world, lc, p)) if (!out.includes(e.char)) out.push(e.char);
return out;
}



const walked = new WeakMap();


export function walkers(world, s) {
const out = [{ ch: s.char, self: true }];
const p = partyOf(world, s);
if (p && p.leader !== s.id) return out;
for (const x of p?.supports || []) if (x.char) out.push({ ch: x.char });
if (p && wagonHere(s.map)) for (const e of wagonEntries(world, s.char, p)) out.push({ ch: e.char });
return out;
}


export function walkSteps(world, s, n) {
if (!(n > 0) || s.flying || s.busy || !s.char) return false;
const kind = MAPS[s.map]?.kind;
if (kind !== 'field' && kind !== 'dungeon') return false;
let selfChanged = false, partyChanged = false;
for (const { ch, self } of walkers(world, s)) {
if (!hasPerk(ch, 'walkMp')) continue;
let k = (walked.get(ch) || 0) + n;
const times = Math.floor(k / SHOE_STEPS);
k -= times * SHOE_STEPS;
walked.set(ch, k);
if (!times || !(ch.hp > 0)) continue;
const max = computeStats(ch).maxMp;
const mp = Math.min(max, (ch.mp || 0) + times * SHOE_MP);
if (mp === ch.mp) continue;
ch.mp = mp;
if (self) selfChanged = true;
else partyChanged = true;
}
if (selfChanged) world.sendSelf(s);
if (selfChanged || partyChanged) {
const p = partyOf(world, s);
if (p) world.sendParty(p);
world.markDirty();
}
return selfChanged || partyChanged;
}


export function walkedSteps(ch) {
return walked.get(ch) || 0;
}





export function wipeGuard(ch) {
let div = WIPE_DIV, item = null;
const eq = ch?.species ? null : ch?.equip;
for (const id of Object.values(eq || {})) {
const it = id && ITEMS[baseItemId(id)];
const d = Number(it?.wipeDiv);
if (Number.isInteger(d) && d > div) { div = d; item = baseItemId(id); }
}
return { div, item };
}
