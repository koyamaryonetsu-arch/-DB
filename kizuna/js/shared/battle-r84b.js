
































import { JOBS } from './data/jobs.js?v=bcf5f347c9f8';
import { R84B_FORM_ATB } from './data/abilities-r84b.js?v=bcf5f347c9f8';
import { ABILITIES } from './data/abilities.js?v=bcf5f347c9f8';

export const R84B_LINE = ['musabetsu_student', 'ranma', 'hiryu_master'];

export const FORMS = {
mizu: { name: '水の姿', mark: '水', pour: '水をかぶる', color: '#5ab8ff', desc: '素早くなり、物理の攻撃をよけやすい' },
oyu: { name: 'お湯の姿', mark: '湯', pour: 'お湯をかぶる', color: '#ff8a5a', desc: '物理の攻撃が強くなり、受けるダメージがへる' },
};
export const FORM_ORDER = ['mizu', 'oyu'];

export const FORM_PCT = [0.15, 0.15, 0.2, 0.25];
export const OTHER_PCT = 0.15;

export const EVA_RATE = 0.8;
export const EVA_CAP = 0.2;
export const GUARD_RATE = 0.6;

export const BOOST_CAP = 4;

export const MIDARE = { mizu: [8, 0.32], oyu: [1, 2.7], none: [4, 0.55] };

export const JISHIN_MIN = 0.6;
export const JISHIN_HP = 0.5;

const inLine = (job) => R84B_LINE.includes(job);
const knows = (c, id) => (c?.abilities || []).includes(id);



export function formCap(c) {
if (!c || c.mon || c.side === 'enemy') return 0;
if (inLine(c.job)) return FORM_PCT[JOBS[c.job]?.tier ?? 1];

if (JOBS[c.job]?.formPct) return JOBS[c.job].formPct;
return knows(c, 'ms_mizu') ? OTHER_PCT : 0;
}

export const formLine = (c) => !!(c && (inLine(c.job) || JOBS[c.job]?.formPct));


export function formPct(c) {
const cap = formCap(c);
if (!cap) return 0;

return formLine(c) || FORMS[c.r84bForm] || c.r84bKokoro ? cap : 0;
}


export const START_FORM = 'oyu';
export const formOf = (c) => (formPct(c) > 0 ? (FORMS[c?.r84bForm] ? c.r84bForm : START_FORM) : null);
const kokoro = (c) => !!c?.r84bKokoro;
export const isMizu = (c) => formPct(c) > 0 && (formOf(c) === 'mizu' || kokoro(c));
export const isOyu = (c) => formPct(c) > 0 && (formOf(c) === 'oyu' || kokoro(c));


export function setForm(c, form, ev, line = null) {
if (!FORMS[form] || formCap(c) <= 0 || formOf(c) === form) return false;
c.r84bForm = form;
ev.lines.push(line || `${c.name}は、${FORMS[form].name}になった！`);
ev.r84bForm = { id: c.id, form };
ev.upd.push(c);
return true;
}


export function boostCount(t) {
let n = 0, forever = false;
for (const v of Object.values(t?.buffs || {})) {
if (!v) continue;
if (Number.isFinite(v.left)) n++;
else forever = true;
}
if (t?.charge > 1) n++;
if (forever) n++;
if (t?.r84bIkari) n++;
return Math.min(BOOST_CAP, n);
}



export function r84bSpeed(c) {
return isMizu(c) ? 1 + formPct(c) : 1;
}

export function r84bEva(b, c, t) {
if (!t || !c || c.side === t.side || b?.cur?.big) return 0;
let e = 0;
if (isMizu(t)) e += Math.min(EVA_CAP, formPct(t) * EVA_RATE);
if (t.r84bDodge) e += t.r84bDodge.add || 0;
return e;
}

export function r84bPhysMult(c, t, eff = {}) {
let m = 1;
if (isOyu(c)) m *= 1 + formPct(c);
if (eff.vsBuff84) m *= 1 + eff.vsBuff84 * boostCount(t);
return m;
}


export function r84bPhys(b, c, a, cmd, ev, powMult, targets) {
const { r84b, ...rest } = a.effect;
if (r84b === 'midare') {
const f = isMizu(c) && !isOyu(c) ? 'mizu' : isOyu(c) && !isMizu(c) ? 'oyu' : kokoro(c) ? 'mizu' : 'none';
const [hits, mult] = MIDARE[f];
rest.hits = hits;
rest.mult = mult * (kokoro(c) ? 1 + formPct(c) * 0.5 : 1);
ev.lines.push(f === 'mizu' ? '水の姿で、目にも止まらぬ8回の乱れ打ち！' : f === 'oyu' ? 'お湯の姿で、ずしんと重い一撃！' : '4回の乱れ打ち！');
} else if (r84b === 'te') {
if (isMizu(c)) {
const add = Math.max(1, Math.round((rest.hits || 1) * 0.2));
rest.hits = (rest.hits || 1) + add;
ev.lines.push(`水の姿で、手数が${add}回増えた！`);
}
} else if (r84b === 'jishin') {
const r = c.maxHp > 0 ? Math.max(0, c.hp) / c.maxHp : 1;
rest.mult = (rest.mult ?? 1) * (JISHIN_MIN + JISHIN_HP * r);
}
b.applyAbility(c, { ...a, effect: rest }, cmd, ev, powMult, targets);
}


export const R84B_TYPES = ['r84bForm', 'r84bHiryu', 'r84bKakehiki', 'r84bToubou', 'r84bKokoro'];
export function r84bEffect(b, c, a, eff, ev, targets, cmd, powMult = 1) {
switch (eff.type) {
case 'r84bForm': {
if (formCap(c) <= 0) {
ev.lines.push('しかし、何も起こらなかった…');
return true;
}
let want = cmd?.form;
if (!FORMS[want]) want = formOf(c) === 'mizu' ? 'oyu' : 'mizu';
ev.atbAfter = R84B_FORM_ATB;
if (ev.fx) {
ev.fx.form = want;

ev.fx.element = want === 'mizu' ? 'water' : 'fire';
}
if (formOf(c) === want) ev.lines.push(`${c.name}は、もう${FORMS[want].name}だ。`);
else {
setForm(c, want, ev, `${c.name}は、${FORMS[want].name}になった！`);
ev.lines.push(`（${FORMS[want].desc}）`);
}
ev.upd.push(c);
return true;
}
case 'r84bHiryu': {

c.stance = { kind: 'hiryu', mult: eff.mult ?? 1.5, vsBuff: eff.vsBuff ?? 0.25, water: eff.water ?? 1.2, swing: eff.swing ?? 0.6, name: a.name, pow: Math.min(1, powMult || 1), mpBack: Math.floor((a.mp || 0) * HIRYU_MP_BACK) };
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [c.id], side: c.side };
ev.lines.push('（攻撃してきたら、竜巻でやり返すかまえだ…！）');
ev.r84bHiryuSet = c.id;
ev.upd.push(c);
return true;
}
case 'r84bKakehiki': {
for (const t of targets) {
if (!t.alive || t.side === c.side) continue;
anger(b, c, t, eff, ev);
}
return true;
}
case 'r84bToubou': {
for (const t of targets) {
if (!t.alive || t.side !== c.side) continue;
t.r84bDodge = { add: eff.add ?? 0.2 };
ev.upd.push(t);
}
ev.lines.push('…と見せかけて、にげなかった！', '（仲間全員が1回動くまで、よけやすい！）');
ev.atbAfter = eff.atb ?? 80;
return true;
}
case 'r84bKokoro': {
c.r84bKokoro = { left: eff.left || 3 };
ev.lines.push(`${c.name}の心が、静かな水のようになった！`, '（水の姿とお湯の姿の、両方のよい所を持つ）');
ev.upd.push(c);
return true;
}
default: return false;
}
}


function anger(b, c, t, eff, ev) {
const boss = !!t.boss;
const ch = (boss ? 0.7 : 0.9) * (t.resist?.debuff ?? 1);
if (!b.rng.chance(ch)) {
ev.lines.push(`しかし${t.name}は、相手にしなかった！`);
return;
}
const left = boss ? eff.bossLeft ?? 2 : eff.left ?? 4;
const def = boss ? eff.bossDef ?? 0.8 : eff.def ?? 0.6;
t.r84bIkari = { left: Math.max(left, t.r84bIkari?.left || 0), atk: eff.atk ?? 1.1, by: c.id };

const cur = t.debuffs?.def;
t.debuffs = t.debuffs || {};
if (!cur || cur.mult > def) t.debuffs.def = { mult: def, base: def, lv: 1, left: Math.max(left, Number.isFinite(cur?.left) ? cur.left : 0) };
else if (Number.isFinite(cur.left)) cur.left = Math.max(cur.left, left);
ev.lines.push(`${t.name}は、かんかんにおこった！`, `（${t.name}の攻撃力が少し上がり、守備力が大きく下がった）`);
ev.r84bAnger = (ev.r84bAnger || []).concat(t.id);
ev.upd.push(t);
}



export const TAUNT = 0.6;
export const TAUNT_BOSS = 0.4;
export function r84bTaunt(b, m, cmd) {
const by = m?.r84bIkari?.by && b.get(m.r84bIkari.by);
if (!by || !by.alive || by.fled || by.side === m.side || !cmd || cmd.big || cmd.target === by.id) return cmd;
const single = cmd.type === 'attack' || (cmd.type === 'ability' && ABILITIES[cmd.id]?.target === 'enemy');
if (!single || !cmd.target || b.get(cmd.target)?.side !== by.side) return cmd;
if (!b.rng.chance(m.boss ? TAUNT_BOSS : TAUNT)) return cmd;
return { ...cmd, target: by.id, taunted: true };
}


export function r84bTurnStart(b, c, ev) {

if (c.stance?.kind === 'hiryu') {
const st = c.stance;
c.stance = null;
ev.upd.push(c);
if (c.alive && !c.status?.sleep && !c.status?.paralyze) swing(b, c, st, ev);
}
if (c.r84bKokoro) {
c.r84bKokoro.left--;
if (c.r84bKokoro.left < 0) {
delete c.r84bKokoro;
if (c.alive) ev.lines.push(`${c.name}の心の水が、もとにもどった。`);
}
ev.upd.push(c);
}
if (c.r84bDodge) {
delete c.r84bDodge;
ev.upd.push(c);
}
if (c.r84bIkari) {
c.r84bIkari.left--;
if (c.r84bIkari.left <= 0) {
delete c.r84bIkari;
if (c.alive) ev.lines.push(`${c.name}のいかりが、おさまった。`);
}
ev.upd.push(c);
}

if (formPct(c) > 0 && c.alive) {
const wx = b.weather?.kind || null;
if (wx !== c.r84bWx) {
c.r84bWx = wx;
if (wx === 'rain') setForm(c, 'mizu', ev, `${c.name}は、雨にぬれて、水の姿になった！`);
else if (wx === 'sun') setForm(c, 'oyu', ev, `${c.name}は、お日様に温められて、お湯の姿になった！`);
}
}
}


export const HIRYU_MP_BACK = 0.5;
function swing(b, c, st, ev) {
const back = Math.min(c.maxMp - c.mp, st.mpBack || 0);
if (back > 0) {
c.mp += back;
ev.lines.push(`${c.name}のMPが${back}もどった。`);
}
const foes = b.sideOf(c, false).filter((x) => x.alive);
if (!foes.length) return;
ev.lines.push(`${c.name}は、構えをといて、風の一ふり！`);
for (const t of foes) b.physHit(c, t, { mult: st.swing || 0.6, acc: 1.5 }, ev, 'wind', st.pow || 1);
ev.r84bSwing = c.id;
}



export function r84bDamage(b, c, t, dmg, info, ev) {
if (!c || !t || c.side === t.side || !(dmg > 0)) return dmg;
let d = dmg;
if (c.r84bIkari) d *= c.r84bIkari.atk || 1;
if (isOyu(t)) d *= 1 - formPct(t) * GUARD_RATE;
if (formPct(t) > 0 && t.alive) {
if (info?.element === 'water') setForm(t, 'mizu', ev, `${t.name}は、水を浴びて、水の姿になった！`);
else if (info?.element === 'fire') setForm(t, 'oyu', ev, `${t.name}は、炎で温められて、お湯の姿になった！`);
}
if (t.stance?.kind === 'hiryu' && t.alive) {
ev.r84bHiryu = ev.r84bHiryu || [];
if (!ev.r84bHiryu.includes(t.id)) ev.r84bHiryu.push(t.id);
}
return d === dmg ? dmg : Math.max(1, Math.round(d));
}


export function hiryuMult(st, by, f) {
return (st.mult ?? 1.5) * (1 + (st.vsBuff ?? 0.25) * boostCount(f)) * (isMizu(by) ? st.water ?? 1.2 : 1);
}


export function r84bResolve(b, ev) {
const list = ev.r84bHiryu;
if (!list) return;
delete ev.r84bHiryu;
for (const id of list) {
const t = b.get(id);
const st = t?.stance;
if (!t?.alive || st?.kind !== 'hiryu' || t.status?.sleep || t.status?.paralyze) continue;
t.stance = null;
ev.upd.push(t);
const foes = b.sideOf(t, false).filter((x) => x.alive);
if (!foes.length) continue;
ev.lines.push(`${t.name}の${st.name}！うずまく竜巻が、敵全体をまき上げた！`);
let strong = false;
for (const f of foes) {
const n = boostCount(f);
if (n > 0) strong = true;
b.physHit(t, f, { mult: hiryuMult(st, t, f), acc: 1.5 }, ev, 'wind', st.pow || 1);
}
if (strong) ev.lines.push('強くなっていた敵ほど、竜巻が大きくなった！');
(ev.r84bHiryuRet = ev.r84bHiryuRet || []).push({ by: t.id, targets: foes.map((f) => f.id) });
}
}


export function r84bPub(c) {
const out = {};
if (formPct(c) > 0) {
out.r84bForm = formOf(c) || '';

out.r84bKokoro = kokoro(c) ? Math.max(0, c.r84bKokoro.left) : 0;
}
if (c.r84bDodge || c.side === 'ally') out.r84bDodge = !!c.r84bDodge;
if (c.r84bIkari || c.side === 'enemy') out.r84bIkari = c.r84bIkari ? c.r84bIkari.left : 0;
return out;
}


const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);

export const R84B_AI = { form: 0.7, tele: 0.3, mad: 0.6, buffed: 0.5, kake: 0.04, kokoro: 0.06, toubou: 0.4, te: 0.5, kidan: 0.35 };

export function r84bPlan(b, c, foes, mine, allies, fw) {
if (!foes.length) return null;
const has = (type) => mine.find(({ a }) => partsOf(a.effect).some((p) => p.type === type));
const form = has('r84bForm'), hiryu = has('r84bHiryu'), kake = mine.filter(({ a }) => a.effect?.type === 'r84bKakehiki');
const kokoroA = has('r84bKokoro'), toubou = has('r84bToubou');
const te = mine.filter(({ a }) => a.effect?.type === 'phys' && a.effect.r84b === 'te' && a.target === 'enemies');
if (!form && !hiryu && !kake.length && !kokoroA && !toubou && !te.length) return null;
const hard = b.boss || fw?.hard;
const tele = foes.some((f) => f.telegraph);

const want = b.boss ? 'oyu' : foes.length >= 3 ? 'mizu' : null;
if (form && want && formOf(c) !== want && !kokoro(c) && (hard || foes.length >= 3 || (fw?.rounds ?? 0) >= 4) && b.rng.chance(R84B_AI.form)) return { type: 'ability', id: form.id, form: want };

if (tele && hiryu && c.stance?.kind !== 'hiryu' && b.rng.chance(R84B_AI.tele)) return { type: 'ability', id: hiryu.id };

const top = Math.max(0, ...foes.map((f) => boostCount(f)));
const mad = foes.some((f) => f.r84bIkari?.by === c.id);
if (hiryu && c.stance?.kind !== 'hiryu' && (mad || top >= 2) && b.rng.chance(mad ? R84B_AI.mad : R84B_AI.buffed)) return { type: 'ability', id: hiryu.id };

if (kake.length && b.boss && hiryu && !mad && b.rng.chance(R84B_AI.kake)) {
const t = foes.filter((f) => !f.r84bIkari).sort((x, y) => (y.boss ? 1 : 0) - (x.boss ? 1 : 0))[0];
if (t) {
const all = kake.find(({ a }) => a.target === 'enemies');
if (all && foes.filter((f) => !f.r84bIkari).length >= 2) return { type: 'ability', id: all.id };
const one = kake.find(({ a }) => a.target === 'enemy') || kake[0];
return { type: 'ability', id: one.id, target: t.id };
}
}

if (kokoroA && b.boss && !kokoro(c) && b.rng.chance(R84B_AI.kokoro)) return { type: 'ability', id: kokoroA.id };
if (toubou && tele && !allies.some((x) => x.r84bDodge) && b.rng.chance(R84B_AI.toubou)) return { type: 'ability', id: toubou.id };

if (te.length && foes.length >= 3 && b.rng.chance(R84B_AI.te)) return { type: 'ability', id: te[0].id };

const kidan = mine.filter(({ a }) => a.effect?.r84b === 'jishin').sort((x, y) => (y.a.effect.mult || 0) - (x.a.effect.mult || 0))[0];
if (kidan && b.boss && c.hp >= c.maxHp * 0.6 && c.mp >= c.maxMp * 0.25 && b.rng.chance(R84B_AI.kidan)) {
const t = foes.slice().sort((x, y) => (y.boss ? 1 : 0) - (x.boss ? 1 : 0))[0];
return { type: 'ability', id: kidan.id, target: t.id };
}
return null;
}
