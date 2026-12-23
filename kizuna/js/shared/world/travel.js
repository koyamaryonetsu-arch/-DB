














import { MAPS, isBlocked, onWater, condOk } from '../maps/index.js?v=920969a41edb';
import { PLACES } from '../maps/overworld.js?v=920969a41edb';
import { SEA_PLACES } from '../maps/ch2.js?v=920969a41edb';
import { ABILITIES } from '../data/abilities.js?v=920969a41edb';
import { ITEMS } from '../data/items.js?v=920969a41edb';
import { hasKeyItem, mpCost, removeItem, itemCount } from '../stats.js?v=920969a41edb';
import { SKY_MAPS, FLUTE_ID, RIDE_ASK_MS, regionHop, edgeAt, edgeTarget, regionsFrom, skyBox, inSkyBox, mountOf, flySpeed, edgeLockedText, boxLockedText, VEIL, veilState, veilText } from '../data/sky.js?v=920969a41edb';
import { runScript } from './scripts.js?v=920969a41edb';
import { partyOf } from './party.js?v=920969a41edb';
import { warpDest } from './services.js?v=920969a41edb';
import { advanceClock, clockOwner } from './clock.js?v=920969a41edb';
import { PAST_PLACES, pastWarpTowns } from '../data/past-places.js?v=920969a41edb';
import { ruraPlaceIds, ruraCastOk } from '../data/rura-places.js?v=920969a41edb';

const FOLLOW_RANGE = 12;




export const PRAY_PLACE = 'pray';
export const PRAY_NAME = '最後に祈った場所';
const hasPray = (c) => !!c?.spawn && typeof c.spawn.map === 'string' && !!MAPS[c.spawn.map] && !/^(tm_|sd_)/.test(c.spawn.map);

export function warpPlaces(c, past = false) {

const towns = past ? pastWarpTowns(c) : ruraPlaceIds(c?.visited, c?.flags);
return hasPray(c) ? [PRAY_PLACE, ...towns] : towns;
}
export const isPastMap = (mapId) => !!MAPS[mapId]?.past;


const landCache = new Map();
export function pastLanding(id) {
const p = PAST_PLACES[id];
const m = p && MAPS[p.map];
if (!m) return null;
if (landCache.has(id)) return landCache.get(id);
const [rx, ry, rw, rh] = p.rect;
const cx = Math.floor(rx + rw / 2);
const door = (x, y) => (m.warps || []).some((w) => w.x === x && w.y === y);
let out = null;
for (let y = ry + rh - 2; y >= ry && !out; y--) {
for (let d = 0; d <= rw / 2 && !out; d++) {
for (const x of d ? [cx + d, cx - d] : [cx]) {
if (x < rx || x >= rx + rw || door(x, y) || isBlocked(m, x, y, () => true)) continue;
out = { map: p.map, x: x + 0.5, y: y + 0.5, dir: 'down' };
break;
}
}
}
landCache.set(id, out);
return out;
}


export function warpOwner(world, s) {
return (world.hostOf?.(s) || s).char;
}

export function placeName(id) {
if (id === PRAY_PLACE) return PRAY_NAME;
if (PAST_PLACES[id]) return PAST_PLACES[id].name;
return (PLACES[id] || SEA_PLACES[id])?.name || '';
}


export function warpParty(world, s, to) {
const fromMap = s.map, fx = s.x, fy = s.y;
world.placeSession(s, to.map, to.x, to.y, to.dir || 'down', true);
world.warpFollowers(s, fromMap, fx, fy, to);
world.broadcastPlayers();
}


export const PAST_WARP_TEXT = (head) => `${head}\nしかし、何も起こらなかった…\n（この時代には、まだその町はない。今へは、時の砂時計でもどろう）`;


export function castRura(world, s, caster, id, msg, reply) {
const a = ABILITIES[id];

const place = typeof msg.place === 'string' ? msg.place : '';


const past = isPastMap(s.map);
if (past && place !== PRAY_PLACE && !PAST_PLACES[place]) return reply(false, PAST_WARP_TEXT(`${caster.name}は${a.name}を唱えた！`));


if (!ruraCastOk(s.map, s.x, s.y, warpOwner(world, s)?.flags)) return reply(false, `${caster.name}は${a.name}を唱えた！\nしかし天井に頭をぶつけた！\n（洞窟や塔の中では使えない）`);
if (!warpPlaces(warpOwner(world, s), past).includes(place)) return reply(false, 'どこへ行く？');
const to = place === PRAY_PLACE ? world.prayDest(s) : PAST_PLACES[place] ? pastLanding(place) : warpDest(place);
if (!to) return reply(false, 'どこへ行く？');
const cost = mpCost(caster, id);
if (caster.mp < cost) return reply(false, 'MPが足りない！');
caster.mp -= cost;
warpParty(world, s, to);
return reply(true, `${caster.name}は${a.name}を唱えた！\n${placeName(place)}へ飛んでいく…！`);
}


export function useTimeBell(world, s, itemId, reply) {
const it = ITEMS[itemId];
if (clockOwner(world, s) !== s) return reply(false, '時間を変えられるのは、パーティーのリーダーだけ。');
if (itemCount(s.char, itemId) < 1) return reply(false, '持っていない');
removeItem(s.char, itemId, 1);
const shift = advanceClock(world, s, it.effect.until);
const p = partyOf(world, s);
if (p) world.broadcastToParty(p, { t: 'clock', shift });
return reply(true, it.effect.until === 'night'
? `${s.char.name}は${it.name}を鳴らした！\n空があかね色に染まり…夜になった！`
: `${s.char.name}は${it.name}を鳴らした！\n東の空が明るくなり…朝になった！`);
}


export const canFlyMap = (mapId) => !!SKY_MAPS[mapId];

const mountFor = (world, s) => mountOf(world.worldFlags?.(s) || s.char?.flags);

export const flySpeedFor = (world, s) => flySpeed(world.worldFlags?.(s) || s.char?.flags);


export function setFlying(s, on) {
s.flying = !!on;
if (!s.char) return;
if (s.flying) s.char.riding = 'bird';
else delete s.char.riding;
}


function inTown(mapId, x, y) {
const inR = (rx, ry, rw, rh) => x >= rx && y >= ry && x < rx + rw && y < ry + rh;
if (mapId === 'overworld') return Object.entries(PLACES).some(([id, p]) => id !== 'shrine' && inR(p.x, p.y, p.w, p.h));
return Object.values(SEA_PLACES).some((p) => p.map === mapId && inR(...p.rect));
}


export function canCall(world, s) {
const own = hasKeyItem(s.char, FLUTE_ID) && s.char.flags?.c2_clear;
const host = world.hostOf?.(s);
const hosted = host && hasKeyItem(host.char, FLUTE_ID) && host.char.flags?.c2_clear;
if (!own && !hosted) return { ok: false, reason: '' };
if (s.flying) return { ok: false, reason: 'もう空を飛んでいる。' };
if (s.busy) return { ok: false, reason: '今はできません' };
const mount = mountFor(world, s);


if (!canFlyMap(s.map) && MAPS[s.map]?.kind === 'field') return { ok: false, reason: MAPS[s.map].noFlyText || `${ITEMS[FLUTE_ID].name}をふいた！\nしかし何も起こらなかった…\n（ここには、${mount.btn}は来られないようだ）` };
if (!canFlyMap(s.map)) return { ok: false, reason: `${ITEMS[FLUTE_ID].name}をふいた！\nしかし何も起こらなかった…\n（洞窟や塔の中では、${mount.btn}は来られない）` };
if (inTown(s.map, s.x, s.y)) return { ok: false, reason: `${ITEMS[FLUTE_ID].name}をふいた！\nしかし${mount.name}は町の中にはおりられない。\n（町の外でふこう）` };

const box = skyBox(s.map, world.hasFlagFn(s));
if (!inSkyBox(box, s.x, s.y)) {
return { ok: false, reason: boxLockedText(s.map, ITEMS[FLUTE_ID].name, mount.name, box) };
}
return { ok: true };
}


function followers(world, s) {
const p = partyOf(world, s);
if (!p || p.leader !== s.id) return [];
return p.members.map((sid) => world.sessions.get(sid)).filter((m) => m && m !== s && m.follow && !m.busy && !m.away && m.inWorld
&& m.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) <= FOLLOW_RANGE);
}


export function landingOk(world, s, map, x, y) {
if (!map || !canFlyMap(map.id)) return false;
if (x < 0.5 || y < 0.5 || x > map.w - 0.5 || y > map.h - 0.5) return false;
const has = world.hasFlagFn(s);
const pts = [[x - 0.28, y - 0.3], [x + 0.28, y - 0.3], [x - 0.28, y + 0.08], [x + 0.28, y + 0.08], [x, y]];
for (const [px, py] of pts) {
const tx = Math.floor(px), ty = Math.floor(py);
if (isBlocked(map, tx, ty, has) || onWater(map, px, py, has)) return false;
const k = ty * map.w + tx;
if (map.warpAt?.has(k) || map.chestAt?.has(k)) return false;
}

if ((map.roofs || []).some((r) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h)) return false;

if (map.npcs.some((n) => n.solid && condOk(n.show, has) && Math.abs(n.x + 0.5 - x) < 1.1 && Math.abs(n.y + 0.5 - y) < 1.1)) return false;
return true;
}


export function findLanding(world, s, map, x, y, r = 1.5) {
if (landingOk(world, s, map, x, y)) return { x, y };
let best = null;
for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
const cx = Math.floor(x) + dx + 0.5, cy = Math.floor(y) + dy + 0.5;
const d = Math.hypot(cx - x, cy - y);
if (d > r + 0.01 || (best && d >= best.d)) continue;
if (landingOk(world, s, map, cx, cy)) best = { x: cx, y: cy, d };
}
}
return best ? { x: best.x, y: best.y } : null;
}


export function callBird(world, s) {
const r = canCall(world, s);
if (!r.ok) {
if (r.reason) world.send(s, { t: 'toast', text: r.reason });
return false;
}
setFlying(s, true);
s.moving = false;
world.send(s, { t: 'fly', on: true, anim: 'call' });
askRiders(world, s);
world.markDirty();
return true;
}




function askRiders(world, s) {
const p = partyOf(world, s);
if (!p || p.leader !== s.id || p.members.length < 2) return;
const mount = mountFor(world, s);
world.flyAsks = world.flyAsks || new Map();
world.flyAskSeq = (world.flyAskSeq || 0) + 1;
const id = `${s.id}:${world.flyAskSeq}`;
for (const sid of p.members) {
const m = world.sessions.get(sid);
if (!m || m === s || m.away || m.flying) continue;
world.flyAsks.set(m.id, { id, leader: s.id, until: world.now() + RIDE_ASK_MS });
world.send(m, { t: 'flyAsk', id, name: s.char.name, mount: mount.name, title: mount.title });
}
}


function endAsks(world, leader) {
for (const [sid, a] of world.flyAsks || []) {
if (a.leader !== leader.id) continue;
world.flyAsks.delete(sid);
const m = world.sessions.get(sid);
if (m) world.send(m, { t: 'flyAskEnd', id: a.id });
}
}


export function answerRide(world, m, msg) {
const a = world.flyAsks?.get(m.id);
if (!a || a.id !== msg.id) return false;
world.flyAsks.delete(m.id);
const L = world.sessions.get(a.leader);
const p = partyOf(world, m);
const mount = L ? mountFor(world, L) : null;
if (!msg.yes) {

m.follow = false;
if (L && p && p.leader === L.id) world.send(L, { t: 'toast', text: `${m.char.name}は乗らずに、地上に残った。` });
return true;
}
if (!L || !p || p.leader !== L.id || !L.flying || world.now() > a.until) {
world.send(m, { t: 'toast', text: 'リーダーは、もう行ってしまった…' });
return false;
}
if (m.busy || m.flying) {
world.send(m, { t: 'toast', text: '今は乗れない…' });
return false;
}

const n = followers(world, L).filter((x) => x.flying).length;
const ox = (n % 2 ? 1 : -1) * (0.6 + 0.5 * (n >> 1));
world.placeSession(m, L.map, L.x + ox, L.y + 0.6, L.dir, true, { fly: true });
m.follow = true;
m.moving = false;
world.send(m, { t: 'fly', on: true, ride: true });
world.send(L, { t: 'toast', text: `${m.char.name}も${mount.name}に乗った！` });
world.broadcastPlayers();
world.markDirty();
return true;
}


export function landBird(world, s) {
if (!s.flying) return false;
const map = MAPS[s.map];
const spot = findLanding(world, s, map, s.x, s.y);
if (!spot) {
world.send(s, { t: 'fly', on: true, refuse: true });
world.send(s, { t: 'toast', text: 'ここには降りられない…\n（歩ける地面の上で降りよう。町や建物の中、水の上はだめ）' });
return false;
}
const riders = followers(world, s).filter((m) => m.flying);
endAsks(world, s);
setFlying(s, false);
world.placeSession(s, s.map, spot.x, spot.y, s.dir, true);
world.send(s, { t: 'fly', on: false, anim: 'land' });

const offs = [[0, 1], [-1, 0], [1, 0], [0, -1], [-1, 1], [1, 1]];
let i = 0;
for (const m of riders) {
let at = null;
for (let k = 0; k < offs.length && !at; k++) {
const [ox, oy] = offs[(i + k) % offs.length];
if (landingOk(world, m, map, spot.x + ox, spot.y + oy)) at = { x: spot.x + ox, y: spot.y + oy };
}
i++;
at = at || spot;
world.placeSession(m, s.map, at.x, at.y, s.dir, true);
world.send(m, { t: 'fly', on: false, anim: 'land', ride: true });
}
world.markDirty();
return true;
}


export function flyRegion(world, s, edge, dest = null) {
if (!s.flying || s.busy) return false;
if (!edge && dest === VEIL.id) return flyVeil(world, s);
const map = MAPS[s.map];
const has = world.hasFlagFn(s);
let to;
if (edge) {
const e = edgeAt(s.map, s.y, map.h);
if (!e) return false;
if (!edgeTarget(s.map, e, has)) {
world.send(s, { t: 'toast', text: edgeLockedText(s.map, e, has) });
return false;
}
to = regionHop(s.map, s.x, s.y, e, null, has);
} else {
const list = regionsFrom(s.map, has);
const pick = typeof dest === 'string' && list.includes(dest) ? dest : list[0];
if (!pick) return false;
to = regionHop(s.map, s.x, s.y, null, pick, has);
}
if (!to || !MAPS[to.map]) return false;
hopTo(world, s, to);
world.send(s, { t: 'toast', text: `${mountFor(world, s).name}は${MAPS[to.map].name}へ飛んでいく！` });
return true;
}


function hopTo(world, s, to) {
const riders = followers(world, s).filter((m) => m.flying);
world.placeSession(s, to.map, to.x, to.y, to.dir, true, { fly: true });
riders.forEach((m, i) => world.placeSession(m, to.map, to.x + (i % 2 ? 1 : -1) * (1 + (i >> 1)) * 0.8, to.y, to.dir, true, { fly: true }));
world.broadcastPlayers();
}



export function flyVeil(world, s) {
const has = world.hasFlagFn(s);
const st = veilState(has);
if (!st) return false;
if (st === 'first') return runScript(world, s, 'c5_veil_event');
if (st === 'open' && SKY_MAPS[s.map] && !SKY_MAPS[s.map].aboveVeil) {
const to = regionHop(s.map, s.x, s.y, null, 'kumoi', has);
if (!to || !MAPS[to.map]) return false;
hopTo(world, s, to);
world.send(s, { t: 'toast', text: veilText(has) });
if (!has('c5_kumoi')) runScript(world, s, 'c5_kumoi_event');
return true;
}
world.send(s, { t: 'toast', text: veilText(has) });
return true;
}


export function ridingAlong(world, s) {
if (!s.flying || !s.follow) return false;
const p = partyOf(world, s);
const l = p && p.leader !== s.id ? world.sessions.get(p.leader) : null;
return !!(l && l.flying && l.map === s.map && Math.hypot(l.x - s.x, l.y - s.y) < 3);
}


export function onFly(world, s, msg) {
switch (msg.action) {
case 'call': return callBird(world, s);
case 'land': return landBird(world, s);
case 'region': return flyRegion(world, s, !!msg.edge, msg.to);
case 'ride': return answerRide(world, s, msg);
default: return false;
}
}


export function moveAllowed(world, s, map, x, y) {

if (s.flying) {
if (!canFlyMap(map.id)) return false;
const box = skyBox(map.id, world.hasFlagFn(s));

return inSkyBox(box, x, y) || !inSkyBox(box, s.x, s.y);
}
const tx = Math.floor(x), ty = Math.floor(y);
const ox = Math.floor(s.x), oy = Math.floor(s.y);
if (tx === ox && ty === oy) return true;
const has = world.hasFlagFn(s);
if (!isBlocked(map, tx, ty, has)) return true;

return isBlocked(map, ox, oy, has);
}
