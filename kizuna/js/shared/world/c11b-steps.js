











import { MAPS, isBlocked } from '../maps/index.js?v=a8f9a6908581';
import { T } from '../tiles.js?v=a8f9a6908581';
import { C11B_PAIRS, C11B_HELP_STEPS, C11B } from '../maps/c11b-flags.js?v=a8f9a6908581';
import { C11B_SECTIONS } from '../maps/c11b-rows.js?v=a8f9a6908581';
import { partyOf } from './party.js?v=a8f9a6908581';
import { unstickAll, nearestFree } from './hazards.js?v=a8f9a6908581';
import { runSteps } from './scripts.js?v=a8f9a6908581';

const SIDE_NAME = ['おもて', 'うら'];
const tileOf = (s) => [Math.floor(s.x), Math.floor(s.y)];
const leaderOf = (world, s) => world.hostOf?.(s) || s;



const morePairs = new Map();
function pairIds(n) {
if (C11B_PAIRS[n]) return C11B_PAIRS[n];
if (!morePairs.has(n)) {
const F = Object.values(MAPS).find((m) => m?.c11b?.pair === n && m.c11b.side === 0);
morePairs.set(n, F ? [F.id, F.c11b.other] : null);
}
return morePairs.get(n);
}
export function pairOf11b(n) {
const maps = pairIds(n).map((id) => MAPS[id]);
const F = maps[0].c11b;
const floors = F.floors, lamps = F.lamps;
const flags = [...new Set([...floors, ...lamps].map((q) => q.f))];
return { maps, floors, lamps, flags };
}

export function sectionAt11b(map, x, y) {
const c = map?.c11b;
if (!c) return null;

return [...C11B_SECTIONS, ...(c.sections || [])].find((S) => S.pair === c.pair && S.at(c.side, x, y)) || null;
}

const helpOn = (S, has) => (S.pair === 0 ? has(C11B.rule) : true);



const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function stepper(P, base) {
const { maps, floors, lamps, flags } = P;
const hasM = (mask) => (f) => { const i = flags.indexOf(f); return i >= 0 ? !!(mask & (1 << i)) : base(f); };
const bit = (f) => 1 << flags.indexOf(f);
const lampGroup = lamps.reduce((g, L) => g | bit(L.f), 0);
const blocked = (side, x, y, mask) => {
const m = maps[side];
if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
if (isBlocked(m, x, y, hasM(mask))) return true;
const k = y * m.w + x;
if (m.chestAt?.has(k)) return true;
return false;
};
const isWarp = (side, x, y) => !!maps[side].warpAt?.has(y * maps[side].w + x);

return (st, goalKey) => {
const [side, x, y, mask] = st;
const out = [];
for (const [dx, dy] of D4) {
const nx = x + dx, ny = y + dy;
if (blocked(side, nx, ny, mask)) continue;
if (isWarp(side, nx, ny) && `${side},${nx},${ny}` !== goalKey) continue;
let nm = mask;
const F = side === 0 ? floors.find((q) => q.x === nx && q.y === ny) : null;
if (F) nm |= bit(F.f);
out.push([[side, nx, ny, nm], F && nm !== mask ? { kind: 'floor', x: nx, y: ny } : null]);
}
if (maps[side].tiles[y * maps[side].w + x] === T.C11B_DOOR && !blocked(1 - side, x, y, mask)) out.push([[1 - side, x, y, mask], { kind: 'door', x, y }]);
if (side === 0) {
for (const L of lamps) {
if (Math.abs(L.x - x) + Math.abs(L.y - y) !== 1) continue;
const nm = (mask & ~lampGroup) | bit(L.f);
if (nm !== mask) out.push([[side, x, y, nm], { kind: 'lamp', x: L.x, y: L.y }]);
}
}
return out;
};
}
const keyOf = (st) => st.join(',');

export function solve11b(S, from, has = () => false) {
const P = pairOf11b(S.pair);
const next = stepper(P, has);
const mask0 = P.flags.reduce((m, f, i) => (has(f) ? m | (1 << i) : m), 0);
const goalKey = `${S.goal.side},${S.goal.x},${S.goal.y}`;
const s0 = [from.side, from.x, from.y, mask0];
const prev = new Map([[keyOf(s0), null]]);
const q = [s0];
for (let h = 0; h < q.length; h++) {
const st = q[h];
if (`${st[0]},${st[1]},${st[2]}` === goalKey) {
const path = [];
for (let k = keyOf(st); prev.get(k); k = prev.get(k).from) path.unshift(prev.get(k));
return path;
}
for (const [n, act] of next(st, goalKey)) {
const k = keyOf(n);
if (prev.has(k)) continue;
prev.set(k, { from: keyOf(st), st: n, act });
q.push(n);
}
}
return null;
}

export function reachable11b(S, has = () => false) {
const P = pairOf11b(S.pair);
const next = stepper(P, has);
const goalKey = `${S.goal.side},${S.goal.x},${S.goal.y}`;
const s0 = [S.start.side, S.start.x, S.start.y, 0];
const seen = new Map([[keyOf(s0), s0]]);
const q = [s0];
for (let h = 0; h < q.length; h++) {
if (`${q[h][0]},${q[h][1]},${q[h][2]}` === goalKey) continue;
for (const [n] of next(q[h], goalKey)) {
const k = keyOf(n);
if (seen.has(k)) continue;
seen.set(k, n);
q.push(n);
}
}
return { states: [...seen.values()], flags: P.flags };
}

export function nextHint11b(S, from, has) {
const path = solve11b(S, from, has);
if (!path) return null;
const act = path.find((p) => p.act)?.act;
return act || null;
}


function setMarks(world, s, on, off, text, otherText) {
const owner = leaderOf(world, s);
const c = owner.char;
let changed = false;
for (const f of on) if (!c.flags[f]) { c.flags[f] = true; changed = true; }
for (const f of off) if (c.flags[f]) { delete c.flags[f]; changed = true; }
if (!changed) return false;
world.markDirty?.();

unstickAll(world, owner);
const p = partyOf(world, owner);
const people = p ? p.members.map((id) => world.sessions.get(id)).filter((m) => m?.inWorld) : [owner];
if (!people.includes(s)) people.push(s);
const pair = MAPS[s.map]?.c11b?.pair;
for (const m of people) {
world.sendSelf(m);
if (m === s) world.send(m, { t: 'toast', sfx: 'spell', text });
else if (MAPS[m.map]?.c11b?.pair === pair) world.send(m, { t: 'toast', sfx: 'spell', text: `${s.char.name}が、${otherText}` });
}
if (p && p.members.length > 1) world.sendParty(p);
return true;
}


function moveFollowers(world, s, fromMap, fx, fy, to, x, y) {
const p = partyOf(world, s);
if (!p || p.leader !== s.id) return;
for (const sid of p.members) {
const m = world.sessions.get(sid);
if (!m || m === s || !m.follow || m.busy || m.away || !m.inWorld || m.map !== fromMap) continue;
if (Math.hypot(m.x - fx, m.y - fy) > 12) continue;
world.placeSession(m, to, x, y, m.dir, true);
}
}
function useDoor(world, s) {
const map = MAPS[s.map];
const to = map.c11b.other;
const [tx, ty] = tileOf(s);
const x = tx + 0.5, y = ty + 0.5;
const from = s.map, fx = s.x, fy = s.y;
const side = MAPS[to].c11b.side;
runSteps(world, s, [
['sfx', 'spell'],
['fade', 'out'],
['sync'],
['call', async () => {
if (!world.sessions.has(s.id) || s.map !== from) return;
world.placeSession(s, to, x, y, s.dir, true);
moveFollowers(world, s, from, fx, fy, to, x, y);
s.c11bHelp = null;
}],
['fade', 'in'],
]);
world.send(s, { t: 'toast', text: `月影の戸を、くぐった。\n――${SIDE_NAME[side]}に、出た。` });
}


export function c11bInteract(world, s, tx, ty) {
const map = MAPS[s.map];
if (!map?.c11b) return false;
const [mx, my] = tileOf(s);

if (map.tiles[my * map.w + mx] === T.C11B_DOOR) {
useDoor(world, s);
return true;
}

if (map.tiles[ty * map.w + tx] === T.C11B_DOOR) {
runSteps(world, s, [['say', null, '地面に、三日月のしるしがある。\n（上に乗って、調べると、もう片方の町へ行ける）']]);
return true;
}

const L = map.c11b.side === 0 ? map.c11b.lamps.find((q) => q.x === tx && q.y === ty) : null;
if (L) {
const has = world.hasFlagFn(s);
if (has(L.f)) {
world.send(s, { t: 'toast', text: 'ランプは、もう、ともっている。' });
return true;
}
const off = [...new Set(map.c11b.lamps.map((q) => q.f))].filter((f) => f !== L.f);
const color = L.c === 'b' ? '金' : '青';
setMarks(world, s, [L.f], off, `${color}いランプが、ともった！\nうらの、影が、ゆらりと動いた…。`, `おもてで、${color}いランプを、ともした！\n影の橋が、動いた…。`);
return true;
}
return false;
}


export function stepC11b(world, s, tx, ty) {
const map = MAPS[s.map];
if (!map?.c11b) { s.c11bHelp = null; return false; }
const has = world.hasFlagFn(s);
if (map.c11b.side === 0) {
const F = map.c11b.floors.find((q) => q.x === tx && q.y === ty);
if (F && !has(F.f)) setMarks(world, s, [F.f], [], '月の光のゆかが、光った！\nうらで、とびらの開く音がした…。', 'おもてで、光のゆかを、ふんだ！\nとびらが、開いた！');
}

const S = sectionAt11b(map, tx, ty);
if (!S || !helpOn(S, has)) { s.c11bHelp = null; return false; }
const P = pairOf11b(S.pair);
const key = `${S.id}|${P.flags.map((f) => (has(f) ? 1 : 0)).join('')}`;
if (!s.c11bHelp || s.c11bHelp.key !== key) s.c11bHelp = { key, n: 0, hint: null };
const H = s.c11bHelp;
H.n++;
if (H.n >= C11B_HELP_STEPS) {
const was = H.hint;
H.hint = nextHint11b(S, { side: map.c11b.side, x: tx, y: ty }, has);

if (H.hint && !was) world.send(s, { t: 'toast', text: map.c11b.helpText || 'ホタル「…こっち、こっち！」\n（小さな光が、次の場所を、照らしている）' });
}
return false;
}


export function c11bOnPlay(world, s) {
const map = MAPS[s.map];
if (!map?.c11b) return false;
s.c11bHelp = null;
const has = world.hasFlagFn(s);
if (!isBlocked(map, Math.floor(s.x), Math.floor(s.y), has)) return false;
const to = nearestFree(map, s.x, s.y, has);
if (!to) return false;
s.x = to.x + 0.5;
s.y = to.y + 0.5;
return true;
}


export function c11bSnap(world, s) {
const map = MAPS[s.map];
if (!map?.c11b) return null;
const H = s.c11bHelp?.hint;
return H ? { h: [H.x, H.y, H.kind] } : null;
}
