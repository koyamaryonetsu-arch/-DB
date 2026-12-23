
















import { MAPS, canStand, standSpot, isBlocked, effectiveTile } from '../maps/index.js?v=fa5bfdad8296';
import { TILE_INFO } from '../tiles.js?v=fa5bfdad8296';
import { hasKeyItem } from '../stats.js?v=fa5bfdad8296';
import { partyOf } from './party.js?v=fa5bfdad8296';
import { unstickAll } from './hazards.js?v=fa5bfdad8296';

export const TIME_GLASS = 'toki_glass';


export const GLASS_TEXT = {
leader: '時の砂時計を使えるのは、パーティーのリーダーだけ。\n（リーダーが使うと、一緒に時を越えられる）',
busy: '今は使えない',
fly: '空の上では使えない。\n（降りてから使おう）',
shrine: '砂時計の砂は、静かに止まっている…\n（時のほこらの中では、時を越えられない）',
boss: '砂時計の砂が、ゆらゆらとゆれている…\n（この広間は時がゆがんでいて、時を越えられない）',
town: '町や家の中では使えない。\n（外に出てから使おう）',
none: '時の砂時計をかざした…\nしかし、何も起こらない。\n（「時の組」がある場所でだけ、時を越えられる）',
wall: '（ここでは、時を越えられない…\n向こうの時代では、かべの中のようだ）',
far: '（ここでは、時を越えられない…\n向こうの時代のこの場所は、深い森や川の向こうのようだ）',

tower: '砂時計の砂が、塔の時計の音に合わせて、カチ…カチ…と止まってしまう…\n（この塔の中では、時を越えられない。光るゆか「時のすきま」のほかは）',
gap: '（ここでは、時を越えられない…\n光るゆか「時のすきま」の上で使おう）',
};


const areaCache = new Map();
export function timeArea(map) {
if (!map?.timeHome) return null;
if (areaCache.has(map.id)) return areaCache.get(map.id);
const { w, h } = map;
const seen = new Uint8Array(w * h);
const [sx, sy] = map.timeHome;
const q = [[sx, sy]];
seen[sy * w + sx] = 1;
const has = () => true;
for (let i = 0; i < q.length; i++) {
const [x, y] = q[i];
for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
const nx = x + dx, ny = y + dy;
if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
const k = ny * w + nx;
if (seen[k] || isBlocked(map, nx, ny, has)) continue;
seen[k] = 1;
q.push([nx, ny]);
}
}
areaCache.set(map.id, seen);
return seen;
}


export function landingKey(map, x, y, has) {
if (!map) return 'none';
if (!canStand(map, x, y, has)) return 'wall';
const area = timeArea(map);
if (area && !area[Math.floor(y) * map.w + Math.floor(x)]) return 'far';
return '';
}


export function glassCheck(world, s) {
const host = world.hostOf?.(s);
if (host) return { ok: false, key: 'leader' };
if (!hasKeyItem(s.char, TIME_GLASS)) return { ok: false, key: 'none' };
if (s.busy) return { ok: false, key: 'busy' };
if (s.flying) return { ok: false, key: 'fly' };
const map = MAPS[s.map];
if (!map?.timePair || !MAPS[map.timePair]) return { ok: false, key: map?.timeBlock || 'none' };
if (map.timeNoUse?.(Math.floor(s.x), Math.floor(s.y))) return { ok: false, key: 'town' };

const spot = map.timeSpot?.(Math.floor(s.x), Math.floor(s.y), world.hasFlagFn(s));
if (spot) return { ok: false, key: spot };
const to = MAPS[map.timePair];
const has = world.hasFlagFn(s);
let key = landingKey(to, s.x, s.y, has);

const k = Math.floor(s.y) * map.w + Math.floor(s.x);
if (key === 'wall' && map.warpAt?.has(k) && to.warpAt?.has(Math.floor(s.y) * to.w + Math.floor(s.x)) && !isBlocked(to, Math.floor(s.x), Math.floor(s.y), has)) {
const sp = standSpot(to, s.x, s.y, has);
key = landingKey(to, sp.x, sp.y, has);
}
if (key) return { ok: false, key };
return { ok: true, to: to.id };
}


export function glassCompanions(world, s) {
const p = partyOf(world, s);
if (!p) return [];
return p.members.map((id) => world.sessions.get(id)).filter((m) => m && m !== s && m.inWorld && !m.away && !m.busy && m.map === s.map);
}



export function shiftPeople(run, toMap, movers = run.everyone) {
const w = run.world;
const map = MAPS[toMap];
if (!map || !movers.length) return;
const lead = movers[0];
const has = w.hasFlagFn(run.owner);
const leadSpot = landingKey(map, lead.x, lead.y, has) ? standSpot(map, lead.x, lead.y, has) : { x: lead.x, y: lead.y };
const pos = movers.map((m, i) => {
if (i === 0) return [leadSpot.x, leadSpot.y];
if (!landingKey(map, m.x, m.y, has)) return [m.x, m.y];
const near = standSpot(map, leadSpot.x + (i % 2 ? 1 : -1) * 0.7, leadSpot.y + 0.6, has);
return [near.x, near.y];
});
movers.forEach((m, i) => w.placeSession(m, toMap, pos[i][0], pos[i][1], m.dir, false));
run.batch.push(['teleport', toMap, pos[0][0], pos[0][1], lead.dir || 'down', movers.map((m, i) => [m.id, pos[i][0], pos[i][1], m.posSeq])]);
}


export function shiftSteps(toMap, movers, note = null) {
const ids = movers.map((m) => m.id);
const past = !!MAPS[toMap]?.past;
return [
['sfx', 'spell'],
['timeShift', 'in', ids, past ? 'past' : 'present'],
['call', (run) => shiftPeople(run, toMap, movers.filter((m) => run.world.sessions.has(m.id)))],
['timeShift', 'out', ids, past ? 'past' : 'present'],
['say', null, note || (past ? '――千年前の世界に来た。' : '――今の世界にもどってきた。')],
];
}





export function flipSand(run, flag, steps) {
const s = run.init;
const owner = run.owner;
owner.char.flags[flag] = true;
s.sand = { flag, map: s.map, left: steps, full: steps, last: { x: Math.floor(s.x), y: Math.floor(s.y) }, owner: owner.id };
}

function sandActive(world, flag, except = null) {
for (const m of world.sessions.values()) if (m !== except && m.sand?.flag === flag) return true;
return false;
}

function closeSand(world, s, why = 'fall') {
const st = s.sand;
s.sand = null;
if (!st) return;
const owner = world.sessions.get(st.owner) || s;
if (!sandActive(world, st.flag, s)) delete owner.char.flags[st.flag];
unstickAll(world, owner);
world.sendSelf(s);
if (owner !== s) world.sendSelf(owner);
const p = partyOf(world, owner);
if (p && p.members.length > 1) world.sendParty(p);
if (why === 'fall') world.send(s, { t: 'toast', text: 'サラサラ…\n砂が落ちきって、砂時計のとびらがしまった。' });
world.markDirty();
}


export function stepSand(world, s, tx, ty) {
const map = MAPS[s.map];
const st = s.sand;
if (!st) {

if (!map?.shrineFloor) return;
const owner = world.hostOf?.(s) || s;
const stale = Object.keys(owner.char.flags).filter((f) => f.startsWith('c6_sd_') && !sandActive(world, f));
if (!stale.length) return;
for (const f of stale) delete owner.char.flags[f];
world.sendSelf(s);
if (owner !== s) world.sendSelf(owner);
world.markDirty();
return;
}
if (st.map !== s.map) return closeSand(world, s, 'leave');
const lx = st.last.x, ly = st.last.y;
st.last = { x: tx, y: ty };

const has = world.hasFlagFn(s);
const flow = TILE_INFO[effectiveTile(map, lx, ly, has)]?.flow;
if (flow && tx - lx === flow[0] && ty - ly === flow[1]) return;
st.left -= Math.max(1, Math.abs(tx - lx) + Math.abs(ty - ly));
if (st.left <= 0) return closeSand(world, s);
if (st.left === Math.floor(st.full / 2)) world.send(s, { t: 'toast', text: '砂が、半分落ちた…！' });
else if (st.left === 2) world.send(s, { t: 'toast', text: '砂が、もうすぐ落ちきる…！' });
}
