
























import { JOBS } from './data/jobs.js?v=a8f9a6908581';
import { ABILITIES } from './data/abilities.js?v=a8f9a6908581';
import { mpCost, weaponOk } from './stats.js?v=a8f9a6908581';
import { reiLeft, reiMax } from './battle-r84a.js?v=a8f9a6908581';
import { boostCount, hiryuMult, HIRYU_MP_BACK } from './battle-r84b.js?v=a8f9a6908581';
import { activePlan, r83aDispel, normalBuffs } from './battle-r83a.js?v=a8f9a6908581';
import { chanting, CHANT_LEFT, HAYAKUCHI_ATB, GIGA_PER, GIGA_BOSS, GIGA_CAP, ENEMY_BIG } from './battle-r85a.js?v=a8f9a6908581';

export const R86B_JOBS = ['tenkaichi_king', 'chaos_gunshi'];

export const COUNTER_REI = 1;

export const ENEMY_GIGA_MP = 200;

const partsOf = (e) => (e?.type === 'multi' ? e.parts || [] : [e || {}]);
const canAct = (t) => !!t?.alive && !t.fled && !t.status?.sleep && !t.status?.paralyze;


function reiBack(t, n, ev, why) {
if (!t || !JOBS[t.job]?.reiMax) return 0;
const max = reiMax(t);
const before = reiLeft(t);
t.r84aRei = Math.min(max, before + n);
const got = t.r84aRei - before;
if (got > 0) {
ev.lines.push(`${why}霊丸が${got}発もどった！（残り${t.r84aRei}発）`);
(ev.r86bReiBack = ev.r86bReiBack || []).push(t.id);
ev.upd.push(t);
}
return got;
}


export const R86B_TYPES = ['r86bReiHiryu', 'r86bChantAll'];
export function r86bEffect(b, c, a, eff, ev, targets, cmd, powMult = 1) {
switch (eff.type) {
case 'r86bReiHiryu': {

c.stance = {
kind: 'hiryu', mult: eff.mult ?? 2.4, vsBuff: eff.vsBuff ?? 0.25, water: eff.water ?? 1.4, swing: eff.swing ?? 0.9, name: a.name,
pow: Math.min(1, powMult || 1), mpBack: Math.floor((a.mp || 0) * HIRYU_MP_BACK), rei86: eff.rei || 2, reiAdd: eff.reiAdd ?? 1,
};
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [c.id], side: c.side };
const left = reiLeft(c);
ev.lines.push(left >= (eff.rei || 2) ? '（攻撃してきたら、霊丸を乗せた竜巻でやり返すかまえだ…！）' : '（攻撃してきたら、竜巻でやり返すかまえだ…！霊丸は、たりない）');
ev.r84bHiryuSet = c.id;
ev.upd.push(c);
return true;
}
case 'r86bChantAll': {
const ids = [];
for (const t of targets) {
if (!t.alive || t.side !== c.side || t.fled) continue;
const s = t.status || {};
if (s.sleep || s.paralyze || s.silence || s.prison || s.rift) continue;
t.r85aChant = { left: CHANT_LEFT };
ids.push(t.id);
ev.upd.push(t);
}
ev.r86bChantAll = ids;
ev.lines.push(ids.length ? '仲間全員が、声を合わせて呪文を唱え始めた！' : 'しかし、だれもとなえられなかった…');
if (ids.length) ev.lines.push('（唱えている：一番強い呪文がうてる。普通の呪文なら強くなる）');

const hk = JOBS[c.job]?.passive?.hayakuchi;
if (hk && ids.includes(c.id) && b.rng.chance(hk)) {
ev.atbAfter = HAYAKUCHI_ATB;
ev.r85aHaya = c.id;
ev.lines.push('早口で、あっという間に唱え終わった！すぐに動ける！');
}
return true;
}
default: return false;
}
}


export function r86bMagic(b, c, a, cmd, ev, powMult, targets) {
const eff = a.effect || {};
if (!eff.r86bTaiGiga) return false;
let pow = powMult;
if (c.side !== 'enemy') {
if (!c.r85aChant) {
ev.lines.push('しかし、唱えていないので、呪文が形にならなかった…');
return true;
}
} else pow *= ENEMY_BIG;
if (c.r85aChant) {
delete c.r85aChant;
ev.r85aChantEnd = c.id;
ev.upd.push(c);
}

ev.lines.push('白と黒の光が、敵の強くなった力を飲み込んでいく…！');
let gone = 0;
for (const t of targets) if (t.alive && t.side !== c.side && r83aDispel(b, t, ev)) gone++;

const paid = c.side === 'ally' && c.penChar && ev.ability ? mpCost(c.penChar, ev.ability) : a.mp || 0;
let used = Math.max(0, (c.mp || 0) + paid);
if (c.side === 'enemy') used = Math.min(used, ENEMY_GIGA_MP);
c.mp = c.side === 'enemy' ? Math.max(0, c.mp - Math.max(0, used - paid)) : 0;
ev.upd.push(c);
ev.lines.push(`${c.name}は、残りのMPを全部解き放った！（MP${used}）`);
const base = used * GIGA_PER;
const { r85aBig, r85aGiga, r86bTaiGiga, ...rest } = eff;
for (const t of targets) {
if (!t.alive) continue;
const res = b.calcMagic(c, t, { ...rest, base: [base, base] }, pow);
const cap = taiGigaCap(t, pow);
const d = Math.min(cap, res.dmg);
if (d <= 0) {
ev.lines.push(`しかし${t.name}には効かなかった！`);
(ev.results = ev.results || []).push({ id: t.id, miss: true });
continue;
}

b.damage(c, t, d, ev, { r86bCap: cap });
}
b.afterDamage(c, ev, null);
ev.r85aBig = { by: c.id, anim: a.anim };
ev.r86bGiga = { by: c.id, used, gone };
return true;
}

export function taiGigaCap(t, pow = 1) {
const cap = Math.round(GIGA_CAP * Math.min(1, pow));
return t?.boss ? Math.min(cap, Math.max(1, Math.round((t.maxHp || 0) * GIGA_BOSS))) : cap;
}


export function r86bResolve(b, ev) {

const done = new Set();
for (const k of ev.counter || []) {
if (done.has(k.actor)) continue;
const t = b.get(k.actor);
if (!t?.alive || !JOBS[t.job]?.reiMax) continue;
done.add(k.actor);
reiBack(t, COUNTER_REI, ev, 'カウンターが決まった！');
}

const list = ev.r84bHiryu;
if (!list?.length) return;
const rest = [];
for (const id of list) {
const t = b.get(id);
const st = t?.stance;
if (!canAct(t) || st?.kind !== 'hiryu') {
rest.push(id);
continue;
}
const back = () => reiBack(t, COUNTER_REI, ev, 'カウンターが決まった！');
if (!st.rei86) {

rest.push(id);
if (JOBS[t.job]?.reiMax && b.sideOf(t, false).some((x) => x.alive)) back();
continue;
}
const have = reiLeft(t);
if (have < st.rei86) {

ev.lines.push('霊丸がたりない…普通の飛竜昇天破だ！');
delete st.rei86;
rest.push(id);
if (b.sideOf(t, false).some((x) => x.alive)) back();
continue;
}
t.stance = null;
ev.upd.push(t);
const foes = b.sideOf(t, false).filter((x) => x.alive);
if (!foes.length) continue;
const shots = st.rei86;
t.r84aRei = have - shots;
const big = { ...st, mult: (st.mult ?? 2.4) + (st.reiAdd ?? 1) * shots };
ev.lines.push(`${t.name}の${st.name}！霊丸を${shots}発乗せた竜巻が、敵全体をまき上げた！`);
let strong = false;
for (const f of foes) {
if (boostCount(f) > 0) strong = true;
b.physHit(t, f, { mult: hiryuMult(big, t, f), acc: 1.5 }, ev, 'wind', st.pow || 1);
}
if (strong) ev.lines.push('強くなっていた敵ほど、竜巻が大きくなった！');
(ev.r84bHiryuRet = ev.r84bHiryuRet || []).push({ by: t.id, targets: foes.map((f) => f.id), banner: '霊丸・昇天破！' });
ev.r86bReiHiryu = { by: t.id, shots, targets: foes.map((f) => f.id) };
ev.lines.push(`（霊丸を${shots}発うった。残り${t.r84aRei}発）`);
back();
}
if (rest.length) ev.r84bHiryu = rest;
else delete ev.r84bHiryu;
}


export function r86bPub(c) {
return c.stance?.kind === 'hiryu' && c.stance.rei86 ? { r86bReiStance: true } : {};
}





export const R86B_AI = { tele: 0.35, mad: 0.6, buffed: 0.5, kake: 0.05, mikiri: 0.08, mahou: 1, minna: 0.2, taiMp: 0.5 };
const mineOf = (mine, job) => mine.filter(({ a }) => a.job === job);
const typeIn = (list, type) => list.find(({ a }) => partsOf(a.effect).some((p) => p.type === type));
export function r86bPlan(b, c, foes, mine, allies, fw) {
if (!foes.length || c.side !== 'ally') return null;
const tk = mineOf(mine, 'tenkaichi_king');
const cg = mineOf(mine, 'chaos_gunshi');
const hasSig = (c.abilities || []).includes('chaos_gunshi_sig');
if (!tk.length && !cg.length && !hasSig) return null;
const hard = !!(b.boss || fw?.hard);
const tele = foes.some((f) => f.telegraph);

if (tk.length) {
const sig = typeIn(tk, 'r86bReiHiryu');
const kake = typeIn(tk, 'r84bKakehiki');
const mikiri = tk.find(({ a }) => a.effect?.type === 'stance');
const standing = c.stance?.kind === 'hiryu' || c.stance?.kind === 'counter';
const mad = foes.some((f) => f.r84bIkari?.by === c.id);
const top = Math.max(0, ...foes.map((f) => boostCount(f)));
if (sig && !standing) {
if (tele && b.rng.chance(R86B_AI.tele)) return { type: 'ability', id: sig.id };
if (mad && b.rng.chance(R86B_AI.mad)) return { type: 'ability', id: sig.id };
if (top >= 2 && b.rng.chance(R86B_AI.buffed)) return { type: 'ability', id: sig.id };
}
if (kake && b.boss && sig && !mad && b.rng.chance(R86B_AI.kake)) return { type: 'ability', id: kake.id };
if (mikiri && b.boss && !standing && b.rng.chance(R86B_AI.mikiri)) return { type: 'ability', id: mikiri.id };
}

if (cg.length || hasSig) {
const plan = typeIn(cg, 'r83aSakusen');
const minna = typeIn(cg, 'r86bChantAll');
const chantA = typeIn(cg, 'r85aChant') || mine.find(({ a }) => a.effect?.type === 'r85aChant');
const cur = activePlan(b, c.side);
const bigs = (c.abilities || []).filter((id) => ABILITIES[id]?.effect?.r85aBig);

if (plan && !cur && (hard || (fw?.rounds ?? 0) >= 4)) {
const kind = chantA && bigs.length && b.boss && b.rng.chance(R86B_AI.mahou) ? 'mahou' : b.boss ? 'mamori' : 'seme';
return { type: 'ability', id: plan.id, sakusen: kind };
}

if (chanting(c) && hasSig && sigOk(b, c)) {
const pumped = foes.filter((f) => normalBuffs(f) > 0).length;
const boss = foes.find((f) => f.boss);
const est = boss ? estTai(b, c, boss) : 0;
if ((pumped >= 1 && c.mp >= c.maxMp * R86B_AI.taiMp) || (boss && est >= boss.hp) || (foes.length >= 2 && c.mp >= c.maxMp * 0.8)) {
return { type: 'ability', id: 'chaos_gunshi_sig' };
}
}

if (minna && b.boss && cur?.kind === 'mahou' && !tele && allies.filter((x) => !x.r85aChant).length >= 2 && b.rng.chance(R86B_AI.minna)) return { type: 'ability', id: minna.id };
}
return null;
}

function sigOk(b, c) {
const id = 'chaos_gunshi_sig';
const a = ABILITIES[id];
if (!a || c.autoOff?.includes(id) || c.status?.silence || b?.noSpells) return false;
if (!weaponOk(a, c.weaponCat)) return false;
return mpCost(c.penChar, id) <= c.mp;
}
function estTai(b, c, t) {
const used = c.mp;
const res = b.calcMagic(c, t, { type: 'magic', base: [used * GIGA_PER, used * GIGA_PER], thr: ABILITIES.chaos_gunshi_sig.effect.thr }, 1, true);
return Math.min(taiGigaCap(t), res.dmg);
}
