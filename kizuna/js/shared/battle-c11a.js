































import { MONSTERS } from './data/monsters.js?v=9cac4326539a';
import { ABILITIES } from './data/abilities.js?v=9cac4326539a';
import { C11A_STARS, C11A_HEAD, C11A_CHEST, C11A_TAIL, C11A_CAPTAIN, SHARK_NAME, CAPTAIN_SHORT } from './data/monsters-c11a.js?v=9cac4326539a';
import { TOKEI_NAGE } from './data/abilities-c11a.js?v=9cac4326539a';
import { C11A_B as C11A } from './maps/c11a-flags.js?v=9cac4326539a';
import { SONG } from './data/abilities-c9d.js?v=9cac4326539a';
import { canUse } from './ai.js?v=9cac4326539a';
import { atbRate } from './battle.js?v=9cac4326539a';
import { peopleOf10, someoneChooses } from './battle-c10a.js?v=9cac4326539a';

export { TOKEI_NAGE };
export const FANG = 'm11b_fang';
export const THROW = 'm11p_throw';
export const ANCHOR = 'm11p_anchor';
export const DIZZY = 'm11p_dizzy';
export const AUTO_EVERY = 3;

export const STAR_EVERY = 2;
export const STAR_RATE = 0.025;
export const STAR_MAX = 1600;

export const NEIGHBORS = { [C11A_HEAD]: [C11A_CHEST], [C11A_CHEST]: [C11A_HEAD, C11A_TAIL], [C11A_TAIL]: [C11A_CHEST] };
export const ROLE_NAME = { head: '頭', chest: '胸', tail: 'しっぽ' };

const post = (ev) => (ev.postLines = ev.postLines || []);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});
const flag = (b, f) => {
try {
return !!b.hooks?.leaderFlag?.(f);
} catch {
return false;
}
};
const few = (arr, b, d) => (Array.isArray(arr) ? arr[peopleOf10(b) - 1] ?? d : d);


export function bareOf(b) {
const al = (b?.allies || []).filter((a) => a.kind !== 'guest');
return al.length >= 2 && al.length <= 3 && al.every((a) => a.kind === 'player') ? al.length : 0;
}
const hide = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });


export function c11aConf(species, b = null) {
const c = MONSTERS[species]?.c11a || {};
const f = c.few || {};
const alone = b && b.allies.length === 1 ? c.solo || {} : {};
const n = bareOf(b);
const bare = n && c.bare ? Object.fromEntries(Object.entries(c.bare).map(([k, v]) => [k, Array.isArray(v) ? v[n - 2] : v]).filter(([, v]) => v !== undefined)) : {};
const pick = (k, d) => (alone[k] ?? bare[k] ?? (b ? few(f[k], b, d) : d));
const mons = b && (b.allies || []).some((a) => a.kind === 'player') ? b.allies.filter((a) => a.kind === 'monster').length : 0;
const out = {
kind: c.kind, bare: n,
hp: pick('hp', 1) * (1 + (c.monK?.hp || 0) * mons), atk: pick('atk', 1) * (1 + (c.monK?.atk || 0) * mons), spd: pick('spd', 1),
};
if (c.kind === 'beast') {
Object.assign(out, {
role: c.role, revive: pick('revive', c.revive ?? 2), reviveBy: c.reviveBy || 'beast', reviveHp: c.reviveHp ?? 0.5, reviveUp: pick('reviveUp', c.reviveUp ?? 0), linkK: pick('linkK', c.linkK ?? 1), linkAuto: c.linkAuto ?? c.linkK ?? 1, mend: c.mend ?? 0.05,
roar: { every: 3, first: 2, mult: 2.3, guardCut: 0.35, ...(c.roar || {}) },
});
}
if (c.kind === 'pirate') {
Object.assign(out, {
plus: pick('plus', c.clock?.plus ?? 2), two: pick('two', c.clock?.two ?? 0.5), twoPlus: c.clock?.twoPlus ?? 2,
bite: { ally: 0.8, guardCut: 0.5, cap: 0.06, dizzy: 2, dizzyK: 1.25, ...(c.bite || {}), ...(bare.dizzy !== undefined ? { dizzy: bare.dizzy } : {}) },
hard: pick('hard', c.hard ?? 0.3),
anchor: { every: 3, first: 2, mult: 1, holder: 0.7, atb: 0, ...(c.anchor || {}) },
song: c.song ?? 1,
});
}
return out;
}
export const c11aState = (b) => b?.c11a || null;
export const captainOf = (b) => (b?.c11a?.kind === 'pirate' ? b.get(b.c11a.id) : null);
export const starsOf = (b) => (b?.c11a?.kind === 'beast' ? b.c11a.ids.map((id) => b.get(id)).filter(Boolean) : []);
const songOf = (b) => b.c9sp?.song || null;
const songReady = (b) => { const s = songOf(b); return !!s && s.charge >= s.max; };
const queued = (b, id) => b.queue.some((q) => q.cmd?.id === id);



export function setupC11a(b, lines) {

if (flag(b, C11A.act1)) b.c11rew = { ...(b.c11rew || {}), star: true };
const stars = b.enemies.filter((e) => MONSTERS[e.species]?.c11a?.kind === 'beast');
const cap = b.enemies.find((e) => e.species === C11A_CAPTAIN);
if (!stars.length && !cap) return false;
b.c9songOn = true;
b.mechBoss = true;
if (cap) setupPirate(b, cap, lines);
else setupBeast(b, stars, lines);
b.tell = c11aTell(b);
return true;
}
function scale(e, cf) {
if (cf.hp !== 1) e.maxHp = e.hp = Math.max(1, Math.round(e.maxHp * cf.hp));
if (cf.atk !== 1) e.dmgRate = cf.atk;
if (cf.spd !== 1) e.speed = (e.speed || 1) * cf.spd;
}

function setupBeast(b, stars, lines) {


b.tellAll = true;
b.c11a = { kind: 'beast', ids: stars.map((e) => e.id), won: false, acts: 0, kills: 0, revives: 0, stayDead: 0, warns: 0, roars: 0, fangs: 0, fangGuards: 0, mends: 0 };
for (const e of stars) {
const cf = c11aConf(e.species, b);
scale(e, cf);
hide(e, '_b11', b);
e.c11s = { role: cf.role, dead: false, left: 0, roarLeft: cf.roar.first, roarReady: false, aim: null };
}

const rv = c11aConf(C11A_HEAD, b).revive > 0;
lines.push(
'夜空の星座が、光の線でつながって…大きなけものの姿になって、下りてきた！',
rv ? '（3つの星が、光の線でつながっている…。1つだけたおしても、大丈夫かな…？）' : '（頭・胸・しっぽの、3つの星だ！頭が、うなったら、かみつきに気をつけよう）',
);
}

function setupPirate(b, cap, lines) {
const cf = c11aConf(C11A_CAPTAIN, b);
scale(cap, cf);
hide(cap, '_b11', b);
b.c11a = {
kind: 'pirate', id: cap.id, won: false, clocks: [], freeze: 0, dizzy: 0, two: false, acts: 0,
anchorLeft: cf.anchor.first, anchorReady: false, anchorAim: null,
passes: 0, throws: 0, capBites: 0, allyBites: 0, biteGuards: 0, anchors: 0, anchorGuards: 0, songs: 0, autoPasses: 0, early: 0,
};
b.tellAll = true;
for (const a of b.allies) {
hide(a, '_b11', b);
if (!a.abilities.includes(TOKEI_NAGE)) a.abilities = [TOKEI_NAGE, ...a.abilities];
}

const t = b.get(pickAim(b));
const k = { no: 0, holder: t.id, n: startCount(b), wound: true, aim: null };
b.c11a.clocks.push(k);
lines.push(
`${cap.name}「門を通る者からは、光をいただく。それが、おれさまの仕事だ！」`,
'チク、タク、チク、タク…。どこからか、時計の音が近づいてくる…。',
`${CAPTAIN_SHORT}「ひっ…！こ、こんな時計、いらん！」`,
`${CAPTAIN_SHORT}は、目覚まし時計を、${t.name}に投げつけた！（チク・タク　あと${k.n}）`,
cf.bite.ally >= 0.5
? `（時計が0になった時に持っていると、${SHARK_NAME}にかまれる…！）`
: `（「時計を投げる」で、${CAPTAIN_SHORT}に投げ返そう！0になった時に${CAPTAIN_SHORT}が持っていると、${SHARK_NAME}にかまれて、目を回す！）`,
);
}

export function startCount(b) {
const cf = c11aConf(C11A_CAPTAIN, b);
return b.aliveAllies().length + 1 + cf.plus;
}


const SPICA_ACTOR = { id: 'spica', side: 'ally', kind: 'guest', name: 'スピカ', alive: true, status: {}, buffs: {}, debuffs: {} };
let starDamageFn = null;

export function setStarDamage(f) { starDamageFn = f; }
export function c11GlowStar(b, ev) {
if (!b?.c11rew?.star || !b.c9sp || b.pendingEnd || b.over) return null;
const s = b.c9sp;
s.stars = (s.stars || 0) + 1;
if (s.stars % STAR_EVERY) return null;
const foes = b.aliveEnemies().filter((e) => !e.fake && !e.fled && !(e.c10v?.down) && !e.shade);
const t = foes.slice().sort((x, y) => y.hp - x.hp)[0];
if (!t) return null;
let dmg = Math.max(1, Math.round(Math.min(t.maxHp * STAR_RATE, STAR_MAX)));
if (starDamageFn) dmg = starDamageFn(b, SPICA_ACTOR, t, dmg, { element: 'light', c11Star: true }, ev);
if (!(dmg > 0) || !t.alive) return null;
t.hp = Math.max(0, t.hp - dmg);
const lines = post(ev);
lines.push(`スピカの「流れ星」！小さな星が、${t.name}に降り注いだ！${t.name}に${dmg}のダメージ！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, dmg, element: 'light' });
ev.upd.push(t);
ev.c11Star = { to: t.id, dmg };
s.starHits = (s.starHits || 0) + dmg;
if (t.hp <= 0) lines.push(...b.kill(t, 'light', ev));


if (!t.alive && !b.aliveEnemies().length) b.checkEnd?.();
return ev.c11Star;
}



export function c11aTell(b) {
const st = b?.c11a;
if (!st || st.won) return null;
if (st.kind === 'pirate') {
const cap = captainOf(b);
if (!cap?.alive) return null;
return st.anchorReady ? 'anchor' : 'pirate';
}
const stars = starsOf(b);
if (stars.some((e) => e.alive && e.c11s?.roarReady)) return 'fang';
if (stars.some((e) => !e.alive && e.c11s?.dead && e.c11s.left === 1)) return 'revive';
return starsOf(b).some((e) => e.alive) ? 'beast' : null;
}


export function c11aAfter(b, c, ev) {
const st = b.c11a;
if (!st || st.won || !c || b.pendingEnd || b.over) return;
if (st.kind === 'beast') return beastAfter(b, c, ev);
return pirateAfter(b, c, ev);
}


function beastAfter(b, c, ev) {
const st = b.c11a;
const stars = starsOf(b);

for (const e of stars) {
const s = e.c11s;
if (e.alive || s.dead) continue;
const cf = c11aConf(e.species, b);
s.dead = true;
s.left = cf.revive;

s.fresh = true;
s.roarReady = false;
s.aim = null;
st.kills++;
if (stars.every((x) => !x.alive)) {
st.won = true;
continue;
}
post(ev).push(cf.revive > 0 ? `${e.name}の光が、すうっと消えた…。（でも、ほかの星と、光の線でつながったまま…）` : `${e.name}の光が、すうっと消えた…。`);
ev.c11aOut = { id: e.id };
}
if (st.won) return;

if (c11aConf(C11A_HEAD, b).reviveBy !== 'all' && (c.side !== 'enemy' || !c.c11s)) return;

st.acts++;
for (const e of stars) {
const s = e.c11s;
if (e.alive || !s.dead || !(s.left > 0)) continue;
if (s.fresh) {
s.fresh = false;
continue;
}
s.left--;
const nb = NEIGHBORS[e.species].map((sp) => stars.find((x) => x.species === sp)).filter((x) => x?.alive);
if (s.left === 1) {
if (nb.length) {
st.warns++;
post(ev).push(`星が、また光りはじめた…。（${e.name}が、もうすぐよみがえる！残りの星も、早くたおそう！）`);
ev.c11aWarn = { id: e.id };
ev.warn = true;
}
continue;
}
if (s.left > 0) continue;
if (!nb.length) {
st.stayDead++;
post(ev).push(`${e.name}は、となりの星の光が届かず、もう光らない。`);
continue;
}
revive(b, e, ev);
}
}
function revive(b, e, ev) {
const st = b.c11a;
const cf = c11aConf(e.species, b);
Object.assign(e, { alive: true, hp: Math.max(1, Math.round(e.maxHp * cf.reviveHp)), status: {}, buffs: {}, debuffs: {}, atb: 0, ready: false, queued: false, telegraph: null });
e.c11s.dead = false;
e.c11s.left = 0;
e.c11s.roarLeft = cf.roar.first;
st.revives++;

if (cf.reviveUp) {
for (const x of starsOf(b)) {
if (x._atk11 === undefined) hide(x, '_atk11', x.dmgRate > 0 ? x.dmgRate : 1);
x.dmgRate = x._atk11 * (1 + cf.reviveUp * st.revives);
}
}

const i = b.killed.lastIndexOf(e.species);
if (i >= 0) b.killed.splice(i, 1);
post(ev).push(`となりの星から光が流れ込んで…${e.name}が、よみがえった！（3つの星を、そろえてたおそう！）`);
if (cf.reviveUp) post(ev).push('けものの光が、少し強くなった…！');
ev.c11aRevive = { id: e.id, hp: e.hp };
ev.warn = true;
ev.upd.push(e);
}


function pirateAfter(b, c, ev) {
const st = b.c11a;
const cf = c11aConf(C11A_CAPTAIN, b);

if (ev.c9dSong) {
st.songs++;
st.freeze = cf.song + 1;
post(ev).push('スピカの歌で、時計の音が、ぴたりと止まった！（つぎの1回は、数がへらない）');
ev.c11aSong = { freeze: cf.song };
}
if (st.freeze > 0) {
st.freeze--;
ev.c11aTick = { frozen: true, clocks: clockPub(b) };
return;
}
const bitten = [];
for (const k of st.clocks) {
if (!k.wound || k.holder == null) continue;

if (k.fresh) {
k.fresh = false;
continue;
}
k.n--;
if (k.n <= 0) bitten.push(k);
}
ev.c11aTick = { clocks: clockPub(b) };
for (const k of bitten) bite(b, k, ev, c.id);
ev.upd.push(...b.allies.filter((a) => st.clocks.some((k) => k.holder === a.id)));
const cap = captainOf(b);
if (cap) ev.upd.push(cap);
}

function bite(b, k, ev, but = null) {
const st = b.c11a;
const cf = c11aConf(C11A_CAPTAIN, b);
const cap = captainOf(b);
if (!cap || st.won) return;
const lines = post(ev);
if (k.holder === 'cap') {
st.capBites++;
const dmg = Math.max(1, Math.round(cap.maxHp * cf.bite.cap));
lines.push(`チク、タク…ジリリリリ！海の中から${SHARK_NAME}が飛び出して、${CAPTAIN_SHORT}にガブリとかみついた！`);
if (dmg >= cap.hp) {
cap.hp = 1;
bossDown(b, cap, ev);
return;
}
cap.hp -= dmg;
(ev.results = ev.results || []).push({ id: cap.id, dmg });
lines.push(`${CAPTAIN_SHORT}に${dmg}のダメージ！`, `${CAPTAIN_SHORT}「ひいぃぃっ！」…目を回している！（今なら、攻撃がよく通る！）`);
st.dizzy = Math.max(st.dizzy, cf.bite.dizzy);
st.anchorReady = false;
st.anchorAim = null;
cap.telegraph = null;

Object.assign(k, { holder: null, n: 0, wound: false, aim: null });
ev.c11aBite = { to: cap.id, cap: true, dmg };
ev.warn = true;
ev.upd.push(cap);
return;
}
const t = b.get(k.holder);
Object.assign(k, { holder: 'cap', n: startCount(b), wound: false, aim: null });
if (t?.alive) {
st.allyBites++;
const guard = !!t.defending;
if (guard) st.biteGuards++;
const dmg = Math.max(1, Math.round(t.maxHp * cf.bite.ally * (guard ? cf.bite.guardCut : 1)));
lines.push(`チク、タク…ジリリリリ！海の中から${SHARK_NAME}が飛び出して、${t.name}にガブリとかみついた！`);
if (guard) lines.push(`${t.name}は、身を守っていた！`);

const real = Math.min(t.hp, dmg);
t.hp -= real;
lines.push(`${t.name}は${real}のダメージを受けた！`);
(ev.results = ev.results || []).push({ id: t.id, dmg: real });
ev.upd.push(t);
if (t.hp <= 0) lines.push(...b.kill(t, 'phys', ev));
ev.c11aBite = { to: t.id, cap: false, guard, dmg };
ev.warn = true;
}
k.aim = pickAim(b, but);
const aim = b.get(k.aim);
lines.push(`${SHARK_NAME}は、時計をぺっと吐き出した。${CAPTAIN_SHORT}が、それを拾った…！${aim ? `（つぎは、${aim.name}に投げるつもりだ！）` : ''}`);
}



export function choosersOf(b) {
return (b.humans?.() || []).filter((a) => a.alive && !a.fled);
}
function pickAim(b, but = null) {
const st = b.c11a;
const hs = choosersOf(b);
const al = hs.length ? hs : b.aliveAllies();
if (!al.length) return null;
const free = al.filter((a) => !st.clocks.some((k) => k.holder === a.id));
let pool = free.length ? free : al;
if (pool.length > 1 && st.lastAim) pool = pool.filter((a) => a.id !== st.lastAim);
let id;
if (pool.length > 1 && b.rng.chance(0.7)) {
const ord = turnOrder(b, but, 3);
const idx = (a) => { const i = ord.indexOf(a.id); return i < 0 ? 99 : i; };
id = pool.slice().sort((x, y) => idx(y) - idx(x))[0].id;
} else id = pool[b.rng.int(0, pool.length - 1)].id;
st.lastAim = id;
return id;
}


export function turnOrder(b, but = null, loops = 3) {
const out = [];
const qpos = new Map(b.queue.map((q, i) => [q.id, i]));
for (const x of b.combatants) {
if (!x.alive || x.fled) continue;
const r = atbRate(x);
if (!(r > 0)) continue;
const full = 100 / r;
let t0;
if (x.id === but) t0 = full;
else if (x.ready || x.queued) t0 = 0;
else t0 = Math.max(0, (100 - (x.atb || 0)) / r);
for (let i = 0; i < loops; i++) out.push({ id: x.id, t: t0 + i * full, q: i === 0 && qpos.has(x.id) ? qpos.get(x.id) : 999 });
}
out.sort((p, q) => p.t - q.t || p.q - q.q);
return out.map((o) => o.id);
}

export function clockView(b, k, but = null) {
const st = b.c11a;
const free = st.freeze > 0 ? 1 : 0;
const m = k.n - (free ? 0 : 1);
const ord = turnOrder(b, but, 3);

const at = (id) => { const i = ord.indexOf(id); return i < 0 ? 99 : i - (free && st.freeze > 1 ? 1 : 0); };
return { m, cap: at(st.id), hold: k.holder === 'cap' ? at(st.id) : at(k.holder) };
}

export function throwGood(b, c, k) {
const v = clockView(b, k, c.id);
return v.m <= v.cap;
}

export function holdSafe(b, c, k) {
const v = clockView(b, k, c.id);
return v.hold <= v.m - 1;
}

export const clocksOf = (b, a) => (b?.c11a?.kind === 'pirate' ? b.c11a.clocks.filter((k) => k.wound && k.holder === a?.id).sort((x, y) => x.n - y.n) : []);


export function c11aTurnStart(b, c, ev, stuck) {
const st = b.c11a;
if (!st || c.side === 'ally' || st.won || c.telegraph) return;
if (st.kind === 'beast') return beastTurn(b, c, ev, stuck);
if (c.id !== st.id) return;
return pirateTurn(b, c, ev, stuck);
}
function beastTurn(b, c, ev, stuck) {
const s = c.c11s;
if (!s || stuck || s.role !== 'head') return;
const st = b.c11a;
const cf = c11aConf(c.species, b);
if (s.roarReady) {
c.telegraph = FANG;
return;
}
s.roarLeft--;
if (s.roarLeft > 0) return;
s.roarLeft = cf.roar.every;
const al = b.aliveAllies();
const t = al[b.rng.int(0, al.length - 1)];
if (!t) return;
s.roarReady = true;
s.aim = t.id;
st.roars++;
ev.lines.push(`${c.name}が、ぐるるる…とうなって、${t.name}をにらんだ！`, `（次に、${t.name}へ大きなかみつきが来る！${t.name}は「防御」で備えよう！）`);
ev.c11aRoar = { id: c.id, aim: t.id };
ev.warn = true;
ev.upd.push(c);
}
function pirateTurn(b, c, ev, stuck) {
const st = b.c11a;
const cf = c11aConf(C11A_CAPTAIN, b);
st.acts++;
ev.upd.push(c);
if (st.dizzy > 0) {
st.dizzy--;

if (st.dizzy === 0) spitOut(b, ev);
c.telegraph = DIZZY;
return;
}
if (stuck) return;


const hs = choosersOf(b).length;
if (!st.two && cf.two > 0 && c.hp <= c.maxHp * cf.two && b.allies.length > 1 && (hs >= 2 || (!hs && !someoneChooses(b)))) {
st.two = true;
const k = { no: 1, holder: 'cap', n: startCount(b) + cf.twoPlus, wound: false, aim: pickAim(b) };
st.clocks.push(k);
const aim = b.get(k.aim);
ev.lines.push(`${CAPTAIN_SHORT}「ぐぬぬ…こうなったら、時計を2つだ！」`, `${CAPTAIN_SHORT}は、2つめの目覚まし時計を取り出した！${aim ? `（つぎは、${aim.name}に投げるつもりだ！）` : ''}`);
ev.c11aTwo = { id: c.id };
ev.warn = true;
}

if (st.clocks.some((k) => k.holder === 'cap')) throwClock(b, c, ev, true);
if (st.anchorReady) {
c.telegraph = ANCHOR;
return;
}
st.anchorLeft--;
if (st.anchorLeft > 0) return;
st.anchorLeft = cf.anchor.every;
const al = b.aliveAllies();
const holders = al.filter((a) => st.clocks.some((k) => k.holder === a.id));
const t = holders.length && b.rng.chance(cf.anchor.holder) ? holders[0] : al[b.rng.int(0, al.length - 1)];
if (!t) return;
st.anchorReady = true;
st.anchorAim = t.id;
ev.lines.push(`${CAPTAIN_SHORT}が、片手のいかりを、ぐるぐるまわしはじめた…！ねらいは、${t.name}だ！`, `（次に「いかりなげ」が来る！${t.name}は「防御」で防げる！）`);
ev.c11aAnchorUp = { id: c.id, aim: t.id };
ev.warn = true;
}
function spitOut(b, ev) {
const st = b.c11a;
for (const k of st.clocks) {
if (k.holder != null) continue;
Object.assign(k, { holder: 'cap', n: startCount(b), wound: false, aim: pickAim(b) });
const aim = b.get(k.aim);
ev.lines.push(`${SHARK_NAME}が、時計をぺっと吐き出した。${CAPTAIN_SHORT}は、ふらふらしながら、それを拾った…。${aim ? `（つぎは、${aim.name}に投げるつもりだ！）` : ''}`);
ev.c11aSpit = { aim: k.aim };
}
}


export function c11aEffect(b, c, a, eff, ev) {
switch (eff.type) {
case 'c11aFang': fang(b, c, ev); return true;
case 'c11aMend': mend(b, c, ev); return true;
case 'c11aPass': pass(b, c, ev); return true;
case 'c11aThrow': throwClock(b, c, ev); return true;
case 'c11aAnchor': anchor(b, c, ev); return true;
case 'c11aDizzy': {
ev.lines.push(`${CAPTAIN_SHORT}は、目を回して、ふらふらしている…。（今のうちだ！攻撃が、よく通る！）`);
ev.c11aDizzy = { id: c.id, left: b.c11a?.dizzy || 0 };
ev.upd.push(c);
return true;
}
case 'c11aBrag': {
ev.lines.push(`${CAPTAIN_SHORT}は、胸をはって、いばっている。`);
ev.c11aBrag = { id: c.id };
return true;
}
default: return false;
}
}
function fang(b, c, ev) {
const st = b.c11a;
const s = c.c11s;
const cf = c11aConf(c.species, b);
if (s) s.roarReady = false;
const t0 = b.get(s?.aim);
const al = b.aliveAllies();
const t = t0?.alive ? t0 : al[b.rng.int(0, al.length - 1)];
if (s) s.aim = null;
if (!t) return;
st.fangs++;
if (t.defending) st.fangGuards++;
ev.fx = { type: 'ability', anim: 'c11b_fang', actor: c.id, targets: [t.id], side: 'enemy' };
b.physHit(c, t, { mult: cf.roar.mult * (t.defending ? cf.roar.guardCut : 1), acc: 9 }, ev, 'phys');
if (t.defending) post(ev).push(`${t.name}は、身を守って、こらえた！`);
ev.c11aFang = { id: c.id, to: t.id, guard: !!t.defending };
ev.warn = true;
ev.upd.push(c);
}
function mend(b, c, ev) {
const st = b.c11a;
const cf = c11aConf(c.species, b);
const mates = starsOf(b).filter((e) => e.alive && e.hp < e.maxHp);
if (!mates.length) {
ev.lines.push('しかし、どの星も、傷ついていなかった。');
return;
}
st.mends++;
ev.results = ev.results || [];
for (const e of mates) {
const h = Math.min(e.maxHp - e.hp, Math.max(1, Math.round(e.maxHp * cf.mend)));
e.hp += h;
ev.results.push({ id: e.id, heal: h });
ev.lines.push(`${e.name}のHPが${h}回復した！`);
ev.upd.push(e);
}
ev.c11aMend = { id: c.id };
}

function pass(b, c, ev) {
const st = b.c11a;
ev.fx = { type: 'ability', anim: 'c11a_pass', actor: c.id, targets: [c.id], side: 'ally' };
ev.lines.length = 0;
const mine = st?.kind === 'pirate' && !st.won ? clocksOf(b, c) : [];
const ch = b.curCmd?.choice;
const k = mine.find((x) => x.no === ch) || mine[0];
if (!k) {
ev.lines.push(`${c.name}は、時計を投げようとした。`, 'しかし、時計を持っていない！');
ev.c11aPass = { id: c.id, ok: false };
return;
}
const cap = captainOf(b);
st.passes++;
const early = !throwGood(b, c, k);
if (early) st.early++;
k.holder = 'cap';
k.aim = pickAim(b, c.id);
ev.lines.push(`${c.name}は、目覚まし時計を、${cap?.name || '船長'}に投げ返した！（チク・タク　あと${Math.max(0, k.n - (st.freeze > 0 ? 0 : 1))}）`);
post(ev).push(`${CAPTAIN_SHORT}「わ、わわっ！？」`);
ev.c11aPass = { id: c.id, ok: true, no: k.no, n: k.n, aim: k.aim, early };
ev.upd.push(c);
if (cap) ev.upd.push(cap);
}

function throwClock(b, c, ev, inline = false) {
const st = b.c11a;
const mine = st.clocks.filter((k) => k.holder === 'cap').sort((x, y) => (x.wound ? x.n : 99) - (y.wound ? y.n : 99));
const k = mine[0];
if (!k) {
ev.lines.push(`${CAPTAIN_SHORT}は、辺りをきょろきょろ見回した。`);
return;
}
const t0 = b.get(k.aim);
const t = t0?.alive ? t0 : b.get(pickAim(b, c.id));
if (!t) return;
if (!k.wound) {
k.n = startCount(b) + (k.no ? c11aConf(C11A_CAPTAIN, b).twoPlus : 0);
k.wound = true;
}
k.holder = t.id;
k.aim = null;
k.fresh = true;
st.throws++;
if (!inline) ev.fx = { type: 'ability', anim: 'c11p_throw', actor: c.id, targets: [t.id], side: 'enemy' };
ev.lines.push(`${CAPTAIN_SHORT}は、目覚まし時計を、${t.name}に投げつけた！（チク・タク　あと${k.n}）`);
ev.c11aThrow = { id: c.id, to: t.id, no: k.no, n: k.n };
ev.warn = true;
ev.upd.push(c, t);
}
function anchor(b, c, ev) {
const st = b.c11a;
const cf = c11aConf(C11A_CAPTAIN, b);
st.anchorReady = false;
const t0 = b.get(st.anchorAim);
const al = b.aliveAllies();
const t = t0?.alive ? t0 : al[b.rng.int(0, al.length - 1)];
st.anchorAim = null;
if (!t) return;
st.anchors++;
ev.fx = { type: 'ability', anim: 'c11p_anchor', actor: c.id, targets: [t.id], side: 'enemy' };
if (t.defending) {
st.anchorGuards++;
ev.lines.push(`いかりが、ぶうんととんできた！`, `${t.name}は、身を守って、いかりをはじき返した！`);
ev.c11aAnchor = { id: c.id, to: t.id, guard: true };
return;
}
b.physHit(c, t, { mult: cf.anchor.mult, acc: 9 }, ev, 'phys');
if (t.alive && !t.ready && !t.queued) {
t.atb = Math.min(t.atb || 0, cf.anchor.atb);
post(ev).push(`${t.name}は、いかりのくさりにからまって、動きが遅れた！`);
}
ev.c11aAnchor = { id: c.id, to: t.id, guard: false };
ev.warn = true;
ev.upd.push(c, t);
}


export function c11aDamage(b, c, t, dmg, info, ev) {
if (!(dmg > 0) || c?.side !== 'ally' || t?.side !== 'enemy') return dmg;
const st = b.c11a;
if (!st || st.won) return dmg;


if (st.kind === 'beast') {
if (!t.c11s) return dmg;

const cf = c11aConf(t.species, b);
const k = someoneChooses(b) ? cf.linkK : cf.linkAuto;
if (k < 1 && starsOf(b).some((e) => !e.alive && e.c11s?.dead && e.c11s.left > 0)) {
dmg = Math.max(1, Math.round(dmg * k));
if (ev && !ev.c11aLink) {
ev.c11aLink = true;
post(ev).push(`（消えた星から、光の線が伸びて、${t.name}を守っている…！）`);
}
}
return dmg;
}
if (st.kind !== 'pirate' || t.id !== st.id) return dmg;
const cf = c11aConf(C11A_CAPTAIN, b);

dmg = Math.max(1, Math.round(dmg * (st.dizzy > 0 ? cf.bite.dizzyK : cf.hard)));
if (ev && !(st.dizzy > 0) && cf.hard < 1 && !ev.c11aHard) {
ev.c11aHard = true;
post(ev).push(`（${CAPTAIN_SHORT}は、ぶあついコートで、攻撃をはじいた…！）`);
}

if (dmg >= t.hp) {
dmg = Math.max(0, t.hp - 1);
bossDown(b, t, ev);
}
return dmg;
}
function bossDown(b, c, ev) {
const st = b.c11a;
st.won = true;
st.anchorReady = false;
c.telegraph = null;
for (const k of st.clocks) Object.assign(k, { holder: null, wound: false, n: 0, aim: null });
b.killed.push(c.species);
if (ev) {
post(ev).push(
`${CAPTAIN_SHORT}「ま、まいった…！もう、時計はこりごりだ…！」`,
`チク、タク、チク、タク…。${SHARK_NAME}が、大きな口を開けて、${CAPTAIN_SHORT}めがけておよいできた！`,
`${CAPTAIN_SHORT}「ひ、ひえぇぇ〜っ！覚えてろーっ！」`,
`${CAPTAIN_SHORT}は、${SHARK_NAME}に追われて、星の海の向こうへ、にげていった…。`,
);
ev.c11aDown = { id: c.id };
ev.upd.push(c);
}
b.pendingEnd = { outcome: 'win' };
b.queue = [];
}



export function c11aPlan(b, c, decide, bestHit) {
const st = b.c11a;
if (!st) return undefined;
if (c.side !== 'ally' || b.c9Inner || c.status?.rift || st.won) return null;
const mode = c.knows9 ?? b.knowsCh9;
if (st.kind === 'beast') return beastPlan(b, c, decide, bestHit, mode);
return piratePlan(b, c, decide, bestHit, mode);
}
function beastPlan(b, c, decide, bestHit, mode) {
const aimed = starsOf(b).some((e) => e.alive && e.c11s?.roarReady && e.c11s.aim === c.id);
if (mode !== 'know' && mode !== 'blind') return null;
if (mode === 'blind') {
if (aimed && !c.defending && b.rng.chance(0.15)) return { type: 'defend' };
return null;
}


if (aimed && !c.defending) return { type: 'defend' };
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type)) return cmd;
const stars = starsOf(b);
const up = stars.filter((e) => e.alive);
if (!up.length) return cmd;
const down = stars.some((e) => !e.alive && e.c11s?.dead && e.c11s.left > 0);
const pick = down || b.allies.length === 1 ? up.slice().sort((x, y) => x.hp - y.hp)[0] : up.slice().sort((x, y) => y.hp / y.maxHp - x.hp / x.maxHp)[0];

if (b.allies.length === 1 && c.hp / c.maxHp >= 0.45 && !(a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type))) return bestHit(b, c, pick) || cmd;
if (cmd?.type === 'attack') return { type: 'attack', target: pick.id };
if (a && a.target === 'enemy') return { ...cmd, target: pick.id };
if (cmd?.type === 'defend' || (a && ['enemies', 'group'].includes(a.target))) return cmd;
return cmd;
}
function piratePlan(b, c, decide, bestHit, mode) {
const st = b.c11a;
const mine = clocksOf(b, c);
const k = mine[0] || null;
const canPass = canUse(b, c, TOKEI_NAGE);
if (mode !== 'know' && mode !== 'blind') {

if (c.kind === 'player' || !k || !canPass || !someoneChooses(b) || !throwGood(b, c, k)) return null;
b.c11aAuto = (b.c11aAuto || 0) + 1;
if (b.c11aAuto % AUTO_EVERY) return null;
st.autoPasses++;
return { type: 'ability', id: TOKEI_NAGE };
}
const anchored = st.anchorReady && st.anchorAim === c.id && !c.defending;
if (mode === 'blind') {

if (k && canPass && b.rng.chance(0.4)) return { type: 'ability', id: TOKEI_NAGE };
if (anchored && b.rng.chance(0.15)) return { type: 'defend' };
return null;
}

if (k && canPass) {
if (throwGood(b, c, k)) return { type: 'ability', id: TOKEI_NAGE };
if (!holdSafe(b, c, k)) {

if (songReady(b) && canUse(b, c, SONG) && !queued(b, SONG)) return { type: 'ability', id: SONG };
return { type: 'ability', id: TOKEI_NAGE };
}
}
if (anchored) return { type: 'defend' };

const cap = captainOf(b);
if (st.dizzy > 0 && cap?.alive) {
const cmd = base(b, c, decide);
const a = cmd?.type === 'ability' ? ABILITIES[cmd.id] : null;
if (a && ['heal', 'revive', 'reviveAll'].includes(prim(a).type) && b.allies.some((x) => !x.fled && (!x.alive || x.hp / x.maxHp < 0.35))) return cmd;
return bestHit(b, c, cap) || cmd;
}

if (songReady(b) && canUse(b, c, SONG) && !queued(b, SONG)) {
const doomed = st.clocks.some((x) => x.wound && x.holder && x.holder !== 'cap' && x.holder !== c.id && (() => { const v = clockView(b, x, c.id); return v.hold > v.m - 1 && v.hold <= v.m + 1; })());
if (doomed) return { type: 'ability', id: SONG };
}
return null;
}
function base(b, c, decide) {
b.c9Inner = true;
try {
return decide(b, c);
} finally {
b.c9Inner = false;
}
}

export function c11aBusy(b) {
const st = b.c11a;
if (!st || st.won) return false;
if (st.kind === 'pirate') return st.anchorReady || st.clocks.some((k) => k.wound && k.holder && k.holder !== 'cap');
return starsOf(b).some((e) => (e.alive && e.c11s?.roarReady) || (!e.alive && e.c11s?.dead && e.c11s.left > 0));
}



export function clockPub(b) {
return (b?.c11a?.clocks || []).map((k) => ({ no: k.no, n: k.n, holder: k.holder, wound: !!k.wound, aim: k.aim || null }));
}




export function c11aPub(c, b = c?._b11) {
const o = {};
const st = b?.c11a;
if (!st) return o;
if (st.kind === 'beast' && c.c11s) {
const s = c.c11s;
const stars = starsOf(b);
o.c11Kind = 'beast';
o.role11 = s.role;
o.dead11 = !c.alive ? 1 : 0;
o.revive11 = !c.alive && s.dead && s.left > 0 ? s.left : 0;
o.roar11 = c.alive && s.roarReady ? 1 : 0;
o.roarAim11 = c.alive && s.roarReady ? s.aim : null;
const downN = stars.filter((e) => !e.alive).length;
o.beastStage = st.won ? 4 : stars.some((e) => (e.alive && e.c11s.roarReady) || (!e.alive && e.c11s.left === 1)) ? 2 : downN >= 2 ? 3 : 1;
return o;
}
if (st.kind === 'pirate' && c.id === st.id) {
o.c11Kind = 'pirate';
o.clocks11 = clockPub(b);
o.dizzy11 = st.dizzy;
o.anchor11 = st.anchorReady ? 1 : 0;
o.anchorAim11 = st.anchorReady ? st.anchorAim : null;
o.freeze11 = st.freeze > 0 ? 1 : 0;
o.c11Down = st.won ? 1 : 0;
o.pirateStage = st.won ? 4 : st.dizzy > 0 ? 2 : c.hp <= c.maxHp * 0.5 ? 3 : 1;
}
return o;
}

export function c11aAllyPub(c, b = c?._b11) {
const o = {};
const st = b?.c11a;
if (!st || st.kind !== 'pirate') return o;
o.pass11 = 1;

const mine = clocksOf(b, c);
o.clock11 = mine.length ? mine[0].n : null;
o.clockN11 = mine.length;
return o;
}
void C11A_STARS;
void C11A_CHEST;
void C11A_TAIL;
