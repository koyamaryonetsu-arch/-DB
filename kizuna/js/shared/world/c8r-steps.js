





import { MAPS } from '../maps/index.js?v=9507974a6014';
import { FIRE_STEPS } from '../maps/c8r-floor.js?v=9507974a6014';
import { unstickAll } from './hazards.js?v=9507974a6014';
import { partyOf } from './party.js?v=9507974a6014';

const fireFloor = (flag) => /^c8r_([a-z]+\d)_f\d+$/.exec(flag)?.[1] || null;


export function lightFire8r(run, flag) {
const s = run.init;
const owner = run.owner;
owner.char.flags[flag] = true;
const list = (s.c8rFires || []).filter((f) => f.flag !== flag);
list.push({ flag, floor: MAPS[s.map]?.c8rFloor, left: FIRE_STEPS, owner: owner.id });
s.c8rFires = list;
}

function held(world, flag, except = null) {
for (const m of world.sessions.values()) if (m !== except && m.c8rFires?.some((f) => f.flag === flag)) return true;
return false;
}

function putOut(world, s, st, why) {
const owner = world.sessions.get(st.owner) || s;
if (!held(world, st.flag, s)) delete owner.char.flags[st.flag];
unstickAll(world, owner);
world.sendSelf(s);
if (owner !== s) world.sendSelf(owner);
const p = partyOf(world, owner);
if (p && p.members.length > 1) world.sendParty(p);
if (why === 'out') world.send(s, { t: 'toast', text: 'フッ…\n青い火が、消えてしまった。\n（もう一度、台を調べれば、またともせる）' });
world.markDirty();
}


export function stepC8r(world, s, tx, ty) {
const map = MAPS[s.map];
const floor = map?.c8rFloor || null;
const list = s.c8rFires;
if (list?.length) {
const keep = [], gone = [];
for (const st of list) {
if (st.floor !== floor) { gone.push([st, 'leave']); continue; }
st.left -= 1;
if (st.left <= 0) { gone.push([st, 'out']); continue; }
if (st.left === 5) world.send(s, { t: 'toast', text: '青い火が、小さくなってきた…！' });
keep.push(st);
}
s.c8rFires = keep;
for (const [st, why] of gone) putOut(world, s, st, why);
return;
}

if (!floor) return;
const owner = world.hostOf?.(s) || s;
const stale = Object.keys(owner.char.flags).filter((f) => fireFloor(f) === floor && !held(world, f));
if (!stale.length) return;
for (const f of stale) delete owner.char.flags[f];
unstickAll(world, owner);
world.sendSelf(s);
if (owner !== s) world.sendSelf(owner);
world.markDirty();
}
