








import { MAPS } from '../maps/index.js?v=a8f9a6908581';
import { padAt11d } from '../maps/c11d.js?v=a8f9a6908581';
import { C11D, C11D_PADS, C11D_SONG_ORDER, C11D_PAD_HELP } from '../maps/c11d-flags.js?v=a8f9a6908581';
import { SCRIPTS } from '../data/story.js?v=a8f9a6908581';
import { ScriptRun, scriptCtx } from './scripts.js?v=a8f9a6908581';

const SP = 'スピカ';
const partyKey = (s) => s?.partyId || s?.id;
const store = (world) => world.c11dSt || (world.c11dSt = new Map());
const keyOf = (s) => `${partyKey(s)}|${s.map}`;
const roomOf = (s) => MAPS[s?.map]?.c11dPads || null;
function stateOf(world, s, make = false) {
if (!roomOf(s)) return null;
let st = store(world).get(keyOf(s));
if (!st && make) { st = { n: 0, miss: 0 }; store(world).set(keyOf(s), st); }
return st || null;
}

const mates = (world, s) => [...world.sessions.values()].filter((m) => m.inWorld && m.char && m.map === s.map && partyKey(m) === partyKey(s));

export const nextPad11d = (n) => C11D_SONG_ORDER[n] ?? -1;

export const padState11d = (world, s) => stateOf(world, s);

function tell(world, s, text, sfx) {
for (const m of mates(world, s)) world.send(m, { t: 'toast', ...(sfx ? { sfx } : {}), text: m === s ? text : `${s.char.name}が、${text}` });
}

function finish(world, s) {
const owner = world.hostOf?.(s) || s;
const fn = SCRIPTS.c11d_pads_done;
const steps = fn ? fn(scriptCtx(s, owner, world)) : [];
if (!steps.length) return;
const parts = [s, ...mates(world, s).filter((m) => m !== s && !m.busy && !m.away)];
new ScriptRun(world, s, parts, steps, { scriptId: 'c11d_pads_done', owner }).start();
}


export function stepC11d(world, s, tx, ty) {
const map = MAPS[s.map];
if (!map?.c11dPads) return false;
const i = padAt11d(map, tx, ty);
if (i < 0) return false;
const P = C11D_PADS[i];
const has = world.hasFlagFn(s);
if (has(C11D.t4)) {
world.send(s, { t: 'toast', text: `♪ ${P.note}――\n${P.c}の音の台が、優しく、鳴った。` });
return false;
}
const st = stateOf(world, s, true);
if (i === nextPad11d(st.n)) {
st.n++;
st.at = world.now?.() ?? Date.now();
st.last = i;
if (st.n >= C11D_SONG_ORDER.length) {
st.n = 0;
tell(world, s, `♪ ${P.note}――\n7つの音が、一つの、歌に、なった！`, 'spell');
if (!s.busy) finish(world, s);
return true;
}
tell(world, s, `♪ ${P.note}――（${st.n}つめ）\n${P.c}の音の台が、きれいに、鳴った！`);
world.markDirty?.();
return false;
}

const had = st.n;
st.n = 0;
st.last = -1;
st.miss++;
const help = st.miss === C11D_PAD_HELP ? `\n${SP}「…ら、ら、ら…♪」\n（${SP}が、口ずさんでいる。台のじゅんが、光った！）` : '';
tell(world, s, `♪ ${P.note}…？\n${had ? '歌が、とぎれてしまった。初めから、もう一度。' : '歌の、初めの音では、ないみたい。'}${help}`, 'buzz');
return false;
}


export function tickC11d(world) {
if (!world.c11dSt?.size) return;
const here = new Set();
for (const s of world.sessions.values()) if (s.inWorld && roomOf(s)) here.add(keyOf(s));
for (const k of [...world.c11dSt.keys()]) if (!here.has(k)) world.c11dSt.delete(k);
}


export function c11dSnap(world, s) {
if (!roomOf(s)) return null;
if (world.hasFlagFn(s)(C11D.t4)) return { n: 0, d: 1 };
const st = stateOf(world, s);
const n = st?.n || 0;
return { n, nx: nextPad11d(n), ...(st && st.miss >= C11D_PAD_HELP ? { h: 1 } : {}) };
}


export const C11D_API = {
pads: padState11d,
reset: (world, s) => { const st = stateOf(world, s); if (st) { st.n = 0; st.miss = 0; } },
};
