
















import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { AX_LOCK_BASE } from './ax-time.js?v=fa5bfdad8296';





export const PACE = { fx: 200, first: 225, more: 320, echo: 240, minor: 90, long: 380, min: 640, spellFx: 180, mp: 8, longLen: 26, flow: 2, keep: 4000 };

const MINOR = /^(れんけい\d+！|弱点をついた！|会心の一撃！|魔力が暴走した！|追撃！)$/;
const SUPPORT = new Set(['heal', 'cure', 'buff', 'debuff', 'status', 'cover', 'regen', 'mpHeal', 'drainMp']);
const DAMAGE = new Set(['phys', 'magic', 'drainHp']);


function heavyAct(b, c, ev) {
if (!ev?.fx || ev.dual || ev.hirameki || ev.big || ev.goof || ev.talk === true) return true;
if (ev.counter?.length || ev.counters?.length || ev.joined?.length || ev.swap || ev.chantBreak || ev.dualBreak) return true;
const rs = ev.results || [];

if (rs.length > 1 && new Set(rs.map((r) => r.id)).size < rs.length) return true;

for (const r of rs) {
const t = b.get(r.id);
if (t?.side === 'ally' && (!t.alive || (r.crit && r.dmg > 0))) return true;
if (t?.side === 'enemy' && t.boss && !t.alive) return true;
}
if ((ev.upd || []).some((u) => u && u.side === 'ally' && u.alive === false)) return true;

return !!(c.side === 'enemy' && c.boss && ev.fx.type === 'ability');
}


export function lightAct(b, c, ev) {
if (heavyAct(b, c, ev) || ev.extraLock > 0) return false;
switch (ev.fx.type) {
case 'attack': case 'item': case 'sleep': case 'paralyze': return true;
case 'ability': {
const a = ABILITIES[ev.ability];

if (!a || ev.fx.ax || a.kind === 'combo' || a.hirameki || (a.mp || 0) > PACE.mp) return false;
const e = a.effect || {};
if (!DAMAGE.has(e.type) && !SUPPORT.has(e.type)) return false;

return !(c.side === 'enemy' && new Set((ev.results || []).filter((r) => b.get(r.id)?.side === 'ally').map((r) => r.id)).size > 1);
}
default: return false;
}
}


export function lineKinds(lines, names = []) {
const seen = new Set();
return (lines || []).map((l) => {
if (MINOR.test(l)) return 'minor';
if (l.length > PACE.longLen || l[0] === '（') return 'long';
let k = l;
for (const n of names) if (n) k = k.split(n).join('@');
k = k.replace(/\d+/g, '#');
if (seen.has(k)) return 'echo';
seen.add(k);
return 'main';
});
}


export function lightMs(lines, { speed = 1, textSpeed = 1, names = [], spell = false } = {}) {
let ms = 0, n = 0;
for (const k of lineKinds(lines, names)) {
if (k === 'main') ms += n < 2 ? PACE.first : PACE.more;
else ms += PACE[k];
if (k !== 'minor') n++;
}
return Math.round(Math.max(PACE.min / speed, (PACE.fx + (spell ? PACE.spellFx : 0)) / speed + ms / textSpeed));
}


function trimmedMs(ev, full, { speed, textSpeed, names }) {
if (ev.extraLock > 0 && !ev.fx.ax) return full; // 場面の 長さ（ボスの しくみ など）
let cut = 0;
for (const k of lineKinds(ev.lines, names)) if (k === 'minor' || k === 'echo') cut += PACE.long - PACE[k];
const show = (AX_LOCK_BASE + (ev.extraLock || 0) + 200) / speed;
return Math.round(Math.max(Math.min(full, show), full - cut / textSpeed));
}


export function actLock(b, c, ev, full) {
if (heavyAct(b, c, ev)) return full;
const o = { speed: b.speed, textSpeed: b.textSpeed, names: b.combatants.map((x) => x.name).sort((x, y) => y.length - x.length) };
if (!lightAct(b, c, ev)) return trimmedMs(ev, full, o);
o.spell = ev.fx.type === 'ability' && ABILITIES[ev.ability]?.effect?.type === 'magic';
return Math.min(full, lightMs(ev.lines, o));
}


export function someoneChoosing(list) {
for (const c of list || []) if (c.side === 'ally' && c.controller && !c.auto && c.alive && c.ready) return true;
return false;
}


export function deciding(b) {
return b.invites.size > 0 || b.humans().some((h) => h.alive && h.ready);
}


export function flowOk(b) {
return !(b.over || b.pendingEnd || b.lock > 0 || b.queue.length || b.tell || deciding(b));
}


export function flowSteps(b) {
if (!flowOk(b)) { b.flowAcc = 0; return 0; }
b.flowAcc = (b.flowAcc || 0) + PACE.flow - 1;
const n = Math.floor(b.flowAcc + 1e-9);
b.flowAcc -= n;
return n;
}



export const KEEP_MAX = 99;
export const liveFight = (b) => !b.wait || b.family();



export function keepGauge(b, c, dt, ms, rate) {
if (!c.controller || c.auto || c.status?.sleep || c.status?.paralyze || (c.keepMs || 0) >= PACE.keep) return;
c.keepMs = (c.keepMs || 0) + ms;
c.keep = Math.min(KEEP_MAX, (c.keep || 0) + rate * dt);
}

export function startTurn(b, c) {
c.keep = c.keepMs = 0;
c.readyAt = b.time;
}

export function takeKeep(c, base = 0) {
const k = c.keep || 0;
c.keep = c.keepMs = 0;
return k > 0 ? Math.max(base, Math.min(KEEP_MAX, base + k)) : base;
}

export function queueAt(b, c) {
const i = liveFight(b) && c.readyAt >= 0 ? b.queue.findIndex((q) => q.at > c.readyAt) : -1;
return i < 0 ? b.queue.length : i;
}







const FOE_MAX = 4;
export function foeMax(b) {
const n = b.enemies.reduce((a, e) => a + (e.alive && !e.fled ? e.turns || 1 : 0), 0);
return Math.max(2, Math.min(FOE_MAX, n));
}

const opening = (b, c) => c.side === 'enemy' && !!c.rest && !b.allyCame;
export const foeActs = (b, c) => (opening(b, c) ? 1 : c.turns || 1);
export function foeRest(b, c) {
if (c.side !== 'enemy' || !c.rest) return false;
if (opening(b, c) ? !b.foeCame : !(b.foeRun > 0) || b.foeRun + (c.turns || 1) <= foeMax(b)) return false;
return b.allies.some((a) => a.alive && !a.fled && !a.ready && !a.queued && !a.waitDual && !a.dualHold);
}

export function foeTurn(b, c) {
b.foeRun = c.side === 'enemy' ? (b.foeRun || 0) + foeActs(b, c) : 0;
if (c.side === 'enemy') b.foeCame = true; else b.allyCame = true;
}
