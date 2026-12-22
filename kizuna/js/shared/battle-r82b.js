



















import { ELEMENT_NAMES } from './data/abilities.js?v=d0c8a3112ff6';
import { weatherMult, WEATHER_UP } from './battle-weather.js?v=d0c8a3112ff6';
import { YB_TAMAGAE_ATB } from './data/abilities-r82b.js?v=d0c8a3112ff6';


export const TAMA = {
bolt: { name: '雷の玉', mark: '雷', color: '#ffe040' },
fire: { name: '火の玉', mark: '火', color: '#ff6a2a' },
water: { name: '水の玉', mark: '水', color: '#3aa0ff' },
ice: { name: '氷の玉', mark: '氷', color: '#a8e8ff' },
wind: { name: '風の玉', mark: '風', color: '#6ae0a0' },
light: { name: '竜神の玉', mark: '竜', color: '#fff2a8' },
blast: { name: '金色の玉', mark: '金', color: '#ffc830' },
};
export const TAMA_ORDER = ['bolt', 'fire', 'water', 'ice', 'wind', 'light'];
const FOUR = TAMA_ORDER.slice(0, 4);
export const TAMA_BY_JOB = { samurai_kid: [], raijin_sword: ['bolt'], yaiba: FOUR, ryujin_samurai: TAMA_ORDER };
export const R82B_LINE = Object.keys(TAMA_BY_JOB);

export const KYODAI_SPREAD = 0.85;

export const RAI_GUARD_HEAL = 0.5;

export const TAMA_SWITCH = 1.15;


export function tamaSet(c) {
if (!c || c.mon) return [];

return TAMA_BY_JOB[c.job] || [];
}

export const tamaLine = (job) => !!TAMA_BY_JOB[job];

export const TAMA_NONE = '今の職業では、はめかえる玉がない（玉はYAIBAの職業の時だけ）';
export function tamaBlock(c, a) {
const parts = a?.effect?.type === 'multi' ? a.effect.parts || [] : [a?.effect || {}];
if (!parts.some((p) => p.type === 'tamagae')) return null;
return tamaSet(c).length >= 2 ? null : TAMA_NONE;
}

export function tamaOf(c) {
const set = tamaSet(c);
if (!set.length) return null;
return set.includes(c.tama) ? c.tama : set[0];
}

export function r82bElement(c, eff, element) {
if (eff?.yb !== 'tama' || (element && element !== 'phys')) return element;
return tamaOf(c) || element;
}

const thunderOn = (b, c) => b?.weather?.kind === 'thunder' && b.weather.side === c.side;


export function r82bPhys(b, c, a, cmd, ev, powMult, targets) {
const { yb, balls, weakBonus, thunderMult, weakSlash, weakAtb, ...rest } = a.effect;
const again = weakSlash ? { mult: weakSlash, atb: weakAtb || 0, critBonus: rest.critBonus, ignoreDef: rest.ignoreDef } : null;
let ts = targets;
let target = a.target;

if (c.kyodai && ['enemy', 'group'].includes(a.target)) {
const all = b.sideOf(c, false).filter((x) => x.alive);
if (all.length > ts.length) {
ts = all;
target = 'enemies';
rest.mult = (rest.mult ?? 1) * KYODAI_SPREAD;
ev.lines.push('巨大化した大きな刀が、敵全体に届いた！');
}
}
if (yb === 'strike') return strike(b, c, { ...a, target }, rest, balls || [], weakBonus || 1, ev, powMult, ts, again);
if (yb === 'tama') {
const el = tamaOf(c);
if (el) rest.element = el;
}

if (thunderMult && rest.element === 'bolt' && thunderOn(b, c)) {
rest.mult = (rest.mult ?? 1) * (thunderMult / WEATHER_UP);
ev.lines.push('雷の天気で、雷神のいかりが大きくなった！');
}
b.applyAbility(c, { ...a, target, effect: rest }, cmd, ev, powMult, ts);
if (again && rest.element && rest.element !== 'phys') {
const t = ts.find((x) => x.alive && isWeak(x, rest.element));
if (t) slashAgain(b, c, t, rest.element, again, ev, powMult);
}
}


const isWeak = (t, el) => (t.resist?.[el] ?? 1) >= 1.2 && ballOk(t, el);
function slashAgain(b, c, t, el, again, ev, powMult) {
ev.lines.push('すかさず、はやいもう一太刀！');
b.physHit(c, t, { mult: again.mult, critBonus: again.critBonus, ignoreDef: again.ignoreDef }, ev, el, powMult);
if (again.atb) ev.atbAfter = Math.max(ev.atbAfter ?? 0, again.atb);
ev.weakSlash = c.id;
}


const ballOk = (t, el) => (t.resist?.[el] ?? 1) !== 0 && t.arArmor !== el;


function strike(b, c, a, eff, balls, weakBonus, ev, powMult, ts, again = null) {
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: ts.map((t) => t.id), side: c.side, element: balls[0], balls };
ev.lines.push(`${balls.map((el) => TAMA[el]?.mark || '').join('・')}の玉を、次々にはめかえて切りつけた！`);
const { hits, ...one } = eff;
let weak = 0;
const skipped = new Set();
for (const t of ts) {
for (const el of balls) {
if (!t.alive) break;
if (!ballOk(t, el)) {
skipped.add(el);
continue;
}
const isWeak = (t.resist?.[el] ?? 1) >= 1.2;
b.physHit(c, t, { ...one, mult: (one.mult ?? 1) * (isWeak ? weakBonus : 1) }, ev, el, powMult);
if (isWeak) weak++;
}
}
if (skipped.size) ev.lines.push(`（${[...skipped].map((el) => TAMA[el]?.mark).join('・')}の玉は、効かないので使わなかった）`);
if (weak) ev.lines.push(`弱点に${weak}回当たった！`);

if (weak && again) {
for (const t of ts) {
const el = balls.filter((x) => t.alive && isWeak(t, x)).sort((x, y) => (t.resist?.[y] ?? 1) - (t.resist?.[x] ?? 1))[0];
if (el) {
slashAgain(b, c, t, el, again, ev, powMult);
break;
}
}
}
b.afterDamage(c, ev, 'phys');
}


export function r82bEffect(b, c, a, eff, ev, cmd) {
switch (eff.type) {
case 'tamagae': {
const set = tamaSet(c);
if (set.length < 2) {
ev.lines.push('しかし、はめかえる玉がない！');
return true;
}
const was = tamaOf(c);
let want = cmd?.tama;
if (!set.includes(want)) want = bestTama(b, c) || set[(set.indexOf(was) + 1) % set.length];
c.tama = want;
ev.atbAfter = YB_TAMAGAE_ATB;
if (ev.fx) {
ev.fx.element = want;
ev.fx.tama = want;
}
const T = TAMA[want];
if (want === was) ev.lines.push(`${c.name}の刀には、${T.name}がはまっている。`);
else ev.lines.push(`${c.name}は、刀に${T.name}をはめた！`, `剣の技が、${ELEMENT_NAMES[want]}の力になった！`);
ev.upd.push(c);
return true;
}
case 'kyodai': {
c.kyodai = { left: eff.left || 4 };
ev.lines.push(`${c.name}は、巨大化した！剣の技が、敵全体に届く！`);
ev.upd.push(c);
return true;
}
case 'raiGuard': {
c.raiGuard = { left: eff.left || 4 };
ev.lines.push(`${c.name}は、雷の攻撃を吸い込むかまえになった！`);
ev.upd.push(c);
return true;
}
default: return false;
}
}


export function r82bTurnStart(b, c, ev) {
if (c.kyodai) {
c.kyodai.left--;
if (c.kyodai.left <= 0) {
delete c.kyodai;
if (c.alive) ev.lines.push(`${c.name}の体が、元の大きさにもどった。`);
ev.upd.push(c);
}
}
if (c.raiGuard) {
c.raiGuard.left--;
if (c.raiGuard.left <= 0) {
delete c.raiGuard;
ev.upd.push(c);
}
}
}



export function r82bDamage(b, c, t, dmg, info, ev) {
if (!t?.raiGuard || info?.element !== 'bolt' || !c || c.side === t.side || !(dmg > 0)) return dmg;
const heal = Math.max(0, Math.min(t.maxHp - t.hp, Math.round(dmg * RAI_GUARD_HEAL)));
t.hp += heal;
ev.lines.push(`${t.name}の雷神の守りが、雷の力を吸い込んだ！`, heal > 0 ? `${t.name}のHPが${heal}回復した！` : `${t.name}はダメージを受けない！`);
ev.results = ev.results || [];
ev.results.push({ id: t.id, heal, absorb: true, element: 'bolt' });
ev.upd.push(t);
return null;
}


export function r82bPub(c) {
const out = {};
const el = tamaOf(c);
if (el) out.tama = el;
if (c.kyodai) out.kyodai = c.kyodai.left;
if (c.raiGuard) out.raiGuard = c.raiGuard.left;
return out;
}



function knownResist(b, t, el) {
if (t.arArmor === el) return -0.5;
if (!t.species || !b?.tried?.has(`${t.species}|${el}`)) return 1;
return t.resist?.[el] ?? 1;
}

export function tamaScore(b, c, el, foes = null) {
const list = foes || b.sideOf(c, false).filter((x) => x.alive);
let s = 0;
for (const t of list) s += knownResist(b, t, el) * (t.boss ? 2 : 1);
return s * weatherMult(b, c.side, el);
}

export function bestTama(b, c, foes = null) {
const set = tamaSet(c);
if (set.length < 2) return null;
const cur = tamaOf(c);
const base = tamaScore(b, c, cur, foes);
let best = null, top = base * TAMA_SWITCH + 0.01;
for (const el of set) {
if (el === cur) continue;
const s = tamaScore(b, c, el, foes);
if (s > top) {
top = s;
best = el;
}
}
return best;
}


export function r82bPlan(b, c, foes, mine, hard) {
if (!foes.length) return null;
const has = (type) => mine.find(({ a }) => a.effect?.type === type || (a.effect?.type === 'multi' && a.effect.parts?.some((p) => p.type === type)));

const cloud = mine.find(({ a }) => a.effect?.type === 'weather' && a.effect.kind === 'thunder' && R82B_JOBS_SKILL.has(a.job));

if (cloud && hard && b.weather?.side !== c.side && tamaOf(c) === 'bolt' && c.mp >= c.maxMp * 0.4 && b.rng.chance(0.25)) return { type: 'ability', id: cloud.id };

const swap = has('tamagae');
if (swap) {
const el = bestTama(b, c, foes);
if (el) return { type: 'ability', id: swap.id, tama: el };
}

const big = has('kyodai');
if (big && !c.kyodai && hard && foes.length >= 3 && c.mp >= c.maxMp * 0.3 && b.rng.chance(0.3)) return { type: 'ability', id: big.id };
return null;
}
const R82B_JOBS_SKILL = new Set(['yaiba', 'ryujin_samurai']);
