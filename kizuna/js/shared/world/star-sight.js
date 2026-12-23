








import { MAPS } from '../maps/index.js?v=bcf5f347c9f8';
import { STARSIGHT } from '../maps/hoshimichi.js?v=bcf5f347c9f8';
import { hasKeyItem } from '../stats.js?v=bcf5f347c9f8';
import { ScriptRun } from './scripts.js?v=bcf5f347c9f8';
import { partyOf } from './party.js?v=bcf5f347c9f8';

export const STAR_ITEM = 'c6s_star_reading';
export const STAR_STEPS = 40;

export const STAR_TEXT = {
leader: '星読みをたのめるのは、パーティーのリーダーだけ。',
busy: '今は使えない',
fly: '空の上では使えない。\n（降りてから使おう）',
none: 'ミナモがいないと、星の声は聞こえない…。',
lost: 'もやの中で、道に迷った…\n気がつくと、もやの入口にもどっていた。\n（夜空の星が見えれば、道が分かるかもしれない）',
half: '夜空の星が、少しずつうすくなってきた…',
end: '夜空の星が、見えなくなった…\n（ミナモの星読みで、また見られる）',
};

function sendAll(world, s) {
world.sendSelf(s);
const p = partyOf(world, s);
if (p && p.members.length > 1) world.sendParty(p);
world.markDirty();
}
const active = (world, except = null) => [...world.sessions.values()].some((m) => m !== except && m.starSight);


export function useStarSight(world, s, reply) {
if (world.hostOf?.(s)) return reply(false, STAR_TEXT.leader);
if (!hasKeyItem(s.char, STAR_ITEM)) return reply(false, STAR_TEXT.none);
if (s.busy) return reply(false, STAR_TEXT.busy);
if (s.flying) return reply(false, STAR_TEXT.fly);
if (!(s.char.guests || []).includes('minamo')) return reply(false, STAR_TEXT.none);
const p = partyOf(world, s);
const others = (p?.members || []).map((id) => world.sessions.get(id)).filter((m) => m && m !== s && m.inWorld && !m.away && !m.busy && m.map === s.map);
const steps = [
['sfx', 'spell'],
['say', 'ミナモ', '任せて。\n…星よ、わたしたちに、道を見せて。'],
['call', (run) => { startStarSight(run.world, s); }],
['sync'],
['flash'],
['say', null, `ミナモが星を読んだ！\n昼の空の奥に、夜空の星が見えてきた…！\n（しばらく、${STAR_STEPS}歩くらいの間）`],
];
const run = new ScriptRun(world, s, [s, ...others], steps, { scriptId: 'star_sight', owner: s });
run.start();
return reply(true, '');
}


export function startStarSight(world, s) {
s.char.flags[STARSIGHT] = true;
s.starSight = { left: STAR_STEPS, full: STAR_STEPS };
world.markDirty();
}

function endStarSight(world, s) {
s.starSight = null;
if (!active(world, s)) delete s.char.flags[STARSIGHT];
world.send(s, { t: 'toast', text: STAR_TEXT.end });
sendAll(world, s);
}


export function stepStars(world, s, tx, ty) {
const map = MAPS[s.map];

if (map?.mist?.lost.has(ty * map.w + tx)) {
const b = map.mist.back;
world.placeSession(s, map.id, b.x, b.y, 'up', true);
world.send(s, { t: 'toast', text: STAR_TEXT.lost });
return true;
}
const st = s.starSight;
if (st) {
st.left -= 1;
if (st.left <= 0) endStarSight(world, s);
else if (st.left === Math.floor(st.full / 4)) world.send(s, { t: 'toast', text: STAR_TEXT.half });
return false;
}

if (!map?.hmFloor) return false;
const owner = world.hostOf?.(s) || s;
if (!owner.char.flags[STARSIGHT] || active(world)) return false;
delete owner.char.flags[STARSIGHT];
sendAll(world, owner);
return false;
}
