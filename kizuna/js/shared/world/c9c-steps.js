







import { MAPS, effectiveTile, isBlocked, canStand } from '../maps/index.js?v=920969a41edb';
import { T } from '../tiles.js?v=920969a41edb';
import { PYR_C_POS, RIVER_POS } from '../maps/c9c-rows.js?v=920969a41edb';
import { isPyrC, isShaftTile, isPadTile, shaftDest, flipOf } from '../maps/c9c-flip.js?v=920969a41edb';
import { C9C, C9C_MAP } from '../maps/c9c-flags.js?v=920969a41edb';
import { partyOf } from './party.js?v=920969a41edb';
import { runScript } from './scripts.js?v=920969a41edb';


const ARRIVE = { [C9C_MAP.p2]: [C9C.p2, 'c9c_p2_in'], [C9C_MAP.p3]: [C9C.p3, 'c9c_p3_in'], [C9C_MAP.p4]: [C9C.p4, 'c9c_p4_in'] };

export function setFlip(world, s, flip) {
const c = s.char;
if (!c || !!c.c9cFlip === !!flip) return false;
if (flip) c.c9cFlip = 1;
else delete c.c9cFlip;
world.markDirty?.();
return true;
}


export function noteC9cMove(world, s, mapId) {
const c = s?.char;
if (!c || mapId === s.map) return;
const had = !!c.c9cFlip;
delete c.c9cFlip;
delete c.c9cPad;
if (had) world.sendSelf(s); // 画面の 向きも もどす
}


function landingNear(map, x, y, has) {
const offs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 2], [0, -2]];
for (const [ox, oy] of offs) {
const tx = Math.floor(x) + ox, ty = Math.floor(y) + oy;
if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) continue;
const t = effectiveTile(map, tx, ty, has);
if (isShaftTile(t) || isPadTile(t) || t === T.SAND_PIT || map.warpAt?.has(ty * map.w + tx)) continue;
if (!canStand(map, tx + 0.5, ty + 0.5, has)) continue;
return { x: tx + 0.5, y: ty + 0.5 };
}
return { x, y };
}


export function stepC9c(world, s, tx, ty) {
if (!isPyrC(s.map)) return false;
const map = MAPS[s.map];
const has = world.hasFlagFn(s);
const t = effectiveTile(map, tx, ty, has);
if (isPadTile(t)) {
const flip = !flipOf(s.char);
setFlip(world, s, flip);
s.char.c9cPad = [tx, ty];
world.sendSelf(s);
world.send(s, { t: 'toast', text: flip ? 'くるりん！\n上と下が、ひっくり返った！（逆さ）' : 'くるりん！\nもとの向きにもどった！（普通）' });
return false;
}
if (!isShaftTile(t)) return false;
const flip = flipOf(s.char);
const dest = shaftDest(s.map, flip, PYR_C_POS, { x: RIVER_POS.gate.x - 1, y: RIVER_POS.gate.y });
if (!dest) return false;
const from = s.map, fx = s.x, fy = s.y;
const land = { map: dest.map, x: dest.x + 0.5, y: dest.y + 0.5, dir: dest.dir };
world.placeSession(s, land.map, land.x, land.y, land.dir, true);
setFlip(world, s, false);
world.sendSelf(s);
world.send(s, { t: 'toast', text: flip ? 'ザザーッ…！\n砂と一緒に、上の階へ「落ちた」！' : dest.map === C9C_MAP.river ? 'ザザーッ…！\n砂のたきを落ちて、ピラミッドの岸に出た。' : 'ザザーッ…！\n砂のたきを落ちて、下の階へ。' });

const p = partyOf(world, s);
if (p && p.leader === s.id) {
for (const sid of p.members) {
const m = world.sessions.get(sid);
if (!m || m === s || !m.follow || m.busy || m.away || !m.inWorld || m.map !== from || Math.hypot(m.x - fx, m.y - fy) > 12) continue;
const pos = landingNear(MAPS[land.map], land.x + 1, land.y, () => false);
world.placeSession(m, land.map, pos.x, pos.y, land.dir, true);
world.sendSelf(m);
}
}
const a = ARRIVE[land.map];
if (a && !world.worldFlags(s)[a[0]]) runScript(world, s, a[1]);
return true;
}


export function c9cOnPlay(world, s) {
if (!isPyrC(s.map)) {
if (s.char?.c9cFlip || s.char?.c9cPad) { delete s.char.c9cFlip; delete s.char.c9cPad; }
return false;
}
const map = MAPS[s.map];
const has = world.hasFlagFn(s);
if (canStand(map, s.x, s.y, has) && !isBlocked(map, Math.floor(s.x), Math.floor(s.y), has)) return false;
const pad = s.char.c9cPad;
const P = PYR_C_POS[s.map];
const spot = pad ? { x: pad[0], y: pad[1] } : P.up || P.enter;
s.x = spot.x + 0.5;
s.y = spot.y + 0.5;
return true;
}


export function c9cChestSteps(world, s, chest) {
if (!chest?.c9cSide) return null;
const flip = flipOf(s.char);
if (chest.c9cSide === 'ceil' && !flip) return [['say', null, '天井に、逆さまの宝箱が、はりついている。\n手が、届かない…。（逆さになれば、取れそうだ）']];
if (chest.c9cSide === 'floor' && flip) return [['say', null, 'ずっと下のゆかに、宝箱が見える。\n手が、届かない…。（普通の向きにもどれば、取れそうだ）']];
return null;
}


export const c9cFlipSnap = (p) => (isPyrC(p.map) && p.char?.c9cFlip ? 1 : 0);
