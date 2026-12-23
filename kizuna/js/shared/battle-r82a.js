




















import { JOBS } from './data/jobs.js?v=fa5bfdad8296';
import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';
import { mpCost } from './stats.js?v=fa5bfdad8296';

export const YOUKAI_AT = 0.3;
export const YOUKAI_OFF = 0.5;

export const OSUWARI_CALM = 2;

export const BAKURYU_TAKE = 0.5;

export const OSUWARI_TAKE = 0.5;

const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || a.effect : a?.effect || {});
export const youkaiRate = (c) => (c?.side === 'ally' ? JOBS[c.job]?.passive?.youkai || 0 : 0);

export const clawHand = (c) => !c?.weaponCat || c.weaponCat === 'claw' || c.weaponCat === 'none';


export function youkaiReady(c) {
return !!(youkaiRate(c) && c.alive && !c.youkai && !c.youkaiCtl && !(c.youkaiCalm > 0) && clawHand(c)
&& c.maxHp > 0 && c.hp <= c.maxHp * YOUKAI_AT);
}

function powerUp(c, m) {
if (c.yk0) return;
c.yk0 = { atk: c.atk, agi: c.agi };
c.atk = Math.round(c.atk * m);
c.agi = Math.round(c.agi * m);
}
function powerDown(c) {
if (!c.yk0) return;
c.atk = c.yk0.atk;
c.agi = c.yk0.agi;
delete c.yk0;
}
function enterYoukai(c, ev) {
c.youkai = true;
powerUp(c, youkaiRate(c) || 1.3);
ev.lines.push(`${c.name}の目が赤く光った！妖怪の血が暴れだした！`);
ev.lines.push(`（${c.name}の攻撃力と素早さが上がった！）`);
ev.youkaiOn = c.id;
ev.upd.push(c);
}
export function exitYoukai(c, ev, line) {
if (!c.youkai) return false;
c.youkai = false;
powerDown(c);
ev.lines.push(line || `${c.name}は、もとの姿にもどった。`);
ev.youkaiOff = c.id;
ev.upd.push(c);
return true;
}


export function r82aTurnStart(b, c, ev) {
if (c?.side !== 'ally') return;

if (c.stance?.kind === 'bakuryu') {
const st = c.stance;
c.stance = null;
ev.upd.push(c);
if (c.alive && !c.status?.sleep && !c.status?.paralyze) swing(b, c, st, ev);
}
if (c.youkaiCalm > 0) c.youkaiCalm--;

if (c.youkaiCtl) {
if (c.youkaiCtl.left <= 0) {
c.youkaiCtl = null;
powerDown(c);
ev.lines.push(`${c.name}の大ようの力が、おさまった。`);
ev.youkaiOff = c.id;
ev.upd.push(c);
} else c.youkaiCtl.left--;
}
if (!c.alive) return;

if (c.youkai && (c.hp > c.maxHp * YOUKAI_OFF || !clawHand(c))) {
exitYoukai(c, ev, `${c.name}の妖怪の血が、静まった。もとの姿にもどった。`);
c.youkaiCalm = Math.max(c.youkaiCalm || 0, 1);
}
if (youkaiReady(c)) enterYoukai(c, ev);
}


function swing(b, c, st, ev) {
const foes = b.sideOf(c, false).filter((x) => x.alive);
if (!foes.length) return;
ev.lines.push(`${c.name}は、構えをといて、風の一ふり！`);
for (const t of foes) b.physHit(c, t, { mult: st.swing || 0.8 }, ev, 'wind', st.pow || 1);
ev.bakuryuSwing = c.id;
}



export function r82aEffect(b, c, a, eff, ev, targets, powMult = 1) {
switch (eff.type) {
case 'osuwari': {
for (const t of targets) {
if (!t.alive) continue;
t.osuwari = true;
ev.lines.push(`${t.name}は、ずどーん！と地面にめりこんだ！`);
exitYoukai(t, ev, `${t.name}の妖怪化が、おさまった！`);
if (youkaiRate(t)) t.youkaiCalm = Math.max(t.youkaiCalm || 0, OSUWARI_CALM);
ev.lines.push(`（${t.name}が次に受けるダメージは、半分になる）`);
ev.osuwari = t.id;
ev.upd.push(t);
}
return true;
}
case 'youkaiCalm': {
exitYoukai(c, ev, `${c.name}の妖怪化が、おさまった！`);
c.youkaiCalm = Math.max(c.youkaiCalm || 0, eff.acts || 3);
ev.lines.push(`${c.name}は、しばらく妖怪化しない。`);
ev.upd.push(c);
return true;
}
case 'daiyoukai': {
exitYoukai(c, ev, `${c.name}は、暴れる血を、自分の心でおさえこんだ！`);

if (!c.youkaiCtl) powerUp(c, eff.mult || youkaiRate(c) || 1.6);
c.youkaiCtl = { left: eff.turns || 3 };
ev.lines.push(`${c.name}は、大ようの力を自分のものにした！（攻撃力と素早さが上がった）`);
ev.youkaiOn = c.id;
ev.upd.push(c);
return true;
}
case 'bakuryu': {
c.stance = { kind: 'bakuryu', ret: eff.ret ?? 1, cap: eff.cap ?? 3, swing: eff.swing ?? 0.8, phys: !!eff.phys, share: eff.share || 0, name: a.name, pow: Math.min(1, powMult || 1) };
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [c.id], side: c.side };
ev.lines.push(eff.phys ? '（敵の大技も、物理の大技も、待ち構えている…！）' : '（敵の呪文・ブレス・大技を、待ち構えている…！）');
ev.bakuryuSet = c.id;
ev.upd.push(c);
return true;
}
default: return false;
}
}



export function buffCount(t) {
let n = 0;
for (const [k, v] of Object.entries(t?.buffs || {})) if (v && k !== 'eva') n++;
if (t?.charge > 1) n++;
return n;
}
export function r82aPhysMult(c, t, eff = {}) {
let m = 1;
if (eff.vsBuff) {
const n = buffCount(t);
if (n > 0) m *= eff.vsBuff + 0.1 * Math.min(2, n - 1);
}
if (eff.youkaiMult && (c?.youkai || c?.youkaiCtl)) m *= eff.youkaiMult;
return m;
}


function bigHit(c, ev, st, info) {
if (ev.big) return true;
const ab = ev.ability ? ABILITIES[ev.ability] : null;
if (!ab) return false;
if (ab.kind === 'spell' || ab.spellLike) return true;
const parts = ab.effect?.type === 'multi' ? ab.effect.parts || [] : [ab.effect || {}];
if (parts.some((p) => p.type === 'magic' || p.breath)) return true;
return !!(st.phys && info?.phys);
}


export function r82aDamage(b, c, t, dmg, info, ev) {
if (t?.side !== 'ally' || !c || c.side === t.side || !(dmg > 0)) return dmg;
let d = dmg;
const st = t.stance?.kind === 'bakuryu' ? t.stance : null;
if (st && t.alive && bigHit(c, ev, st, info)) {
(ev.bakuryu = ev.bakuryu || []).push({ by: t.id, amount: dmg });
d = Math.max(1, Math.round(d * BAKURYU_TAKE));
if (!ev.bakuryuMsg) {
ev.bakuryuMsg = true;
ev.lines.push(`${t.name}は、鉄さいがで敵の力を受け止めた！`);
}
}
if (t.osuwari) {
delete t.osuwari;
d = Math.max(1, Math.round(d * OSUWARI_TAKE));
ev.lines.push(`${t.name}は、地面にめりこんでいたので、ダメージが半分になった！`);
ev.upd.push(t);
}
return d;
}


export function bakuryuDamage(b, by, f, raw, st) {
const cap = b.calcPhys(by, f, { mult: st.cap }, 1, 'phys', true).dmg;
return Math.max(1, Math.round(Math.min(raw, cap) * (f.resist?.wind ?? 1)));
}


export function r82aResolve(b, ev) {
const list = ev.bakuryu;
if (!list) return;
delete ev.bakuryu;
delete ev.bakuryuMsg;
const sum = new Map();
for (const k of list) sum.set(k.by, (sum.get(k.by) || 0) + k.amount);
for (const [id, amount] of sum) {
const t = b.get(id);
const st = t?.stance;
if (!t?.alive || st?.kind !== 'bakuryu' || t.status?.sleep || t.status?.paralyze) continue;
t.stance = null;
const foes = b.sideOf(t, false).filter((x) => x.alive);
ev.upd.push(t);
if (!foes.length) continue;
ev.lines.push(`${t.name}の${st.name}！受け止めた力を風に巻き込んで、跳ね返した！`);
const ret = { by: t.id, targets: foes.map((f) => f.id) };
for (const f of foes) {
const d = bakuryuDamage(b, t, f, amount * (st.ret ?? 1) * b.rng.float(0.95, 1.05), st);
b.damage(t, f, d, ev, { element: 'wind' });
}
(ev.bakuryuRet = ev.bakuryuRet || []).push(ret);

if (st.share > 1) {
ev.lines.push('受け止めた力が、仲間みんなにものった！');
for (const x of b.sideOf(t, true).filter((y) => y.alive)) b.applyBuff(t, x, { stat: 'atk', mult: st.share, dur: 40 }, ev, st.pow || 1);
ev.bakuryuShare = t.id;
}
}
}



export function r82aPub(c) {
if (c.side !== 'ally') return {};
return { youkai: c.youkai ? 1 : c.youkaiCtl ? 2 : 0, osuwari: !!c.osuwari };
}



export function r82aPlan(b, c, foes, mine, allies) {
if (!foes.length) return null;
const has = (type) => mine.filter(({ a }) => (a.effect?.type === 'multi' ? a.effect.parts || [] : [a.effect || {}]).some((p) => p.type === type));

const osu = has('osuwari');
if (osu.length) {
const wild = allies.find((x) => x !== c && x.youkai && x.hp / x.maxHp < 0.2);
if (wild && b.rng.chance(0.5)) return { type: 'ability', id: osu[0].id, target: wild.id };
}

if (youkaiRate(c) && clawHand(c) && !c.youkai && !c.youkaiCtl && !(c.youkaiCalm > 0) && c.hp / c.maxHp < 0.45) {
const calm = has('youkaiCalm');
if (calm.length && b.rng.chance(0.7)) return { type: 'ability', id: calm[0].id };
if (osu.length && b.rng.chance(0.6)) return { type: 'ability', id: osu[0].id, target: c.id };
}

const tele = foes.some((f) => f.telegraph);
const bk = has('bakuryu');
if (tele && bk.length && c.stance?.kind !== 'bakuryu' && b.rng.chance(0.85)) {
const best = bk.sort((x, y) => (y.a.effect.ret || 1) - (x.a.effect.ret || 1))[0];
return { type: 'ability', id: best.id, target: foes[0].id };
}


const wind = foes.length >= 3 ? mine.filter(({ a }) => a.target === 'enemies' && prim(a).type === 'phys' && prim(a).vsBuff) : [];
if (wind.length && b.rng.chance(0.6)) {
{
const pw = (x) => (prim(x.a).mult || 1) * (prim(x.a).hits || 1);
const best = wind.sort((x, y) => pw(y) - pw(x))[0];
return { type: 'ability', id: best.id, target: foes[0].id };
}
}

const dy = has('daiyoukai');
if (dy.length && b.boss && !c.youkaiCtl && !c.youkai && b.rng.chance(0.2)) return { type: 'ability', id: dy[0].id };
return null;
}
