




















import { calcPhysCharge } from './battle-state-r134.js?v=9507974a6014'; // 第135回 F2: 反撃などで ためた 力を 使った 文と 知らせ


export const R88M_FLOOR = 0.25;

export const R88M_AI = { tele: 0.6, minHp: 0.35 };

const busy = (x) => x.status?.sleep || x.status?.paralyze || x.status?.confuse || x.status?.rift || x.status?.prison;
const lineOnce = (ev, key, line) => {
if (ev[key]) return;
ev[key] = true;
ev.lines.push(line);
};

function tagResults(ev, n0, tag) {
for (const r of (ev.results || []).slice(n0)) r.r88m = tag;
}


export const R88M_TYPES = ['r88mTenchi'];
export function r88mEffect(b, c, a, eff, ev) {
if (eff.type !== 'r88mTenchi') return false;
if (c.side !== 'ally') return true;
c.r88mTenchi = {
cut: eff.cut ?? 0.5, hand: eff.hand?.mult ?? 1.3, left: eff.hand?.max ?? 3,
bird: { element: 'fire', base: eff.bird?.base || [110, 140], thr: eff.bird?.thr ?? 60 }, last: null, name: a.name,
};
ev.fx = { type: 'ability', anim: a.anim, actor: c.id, targets: [c.id], side: c.side };
ev.lines.push(`${c.name}は、天地魔闘の構えをとった！（次の番まで、受けるダメージが半分・攻撃されると手刀で反撃）`);
ev.r88mSet = c.id;
ev.upd.push(c);
return true;
}


export function r88mTurnStart(b, c, ev) {
const s = c?.r88mTenchi;
if (!s) return;
delete c.r88mTenchi;
ev.upd.push(c);
const t = s.last ? b.get(s.last) : null;
if (!c.alive || busy(c) || !t?.alive || t.side === c.side || t.fled) {
if (c.alive) ev.lines.push(`${c.name}は、静かに構えをといた。`);
return;
}
ev.lines.push(`${c.name}の構えが解けた！カイザーフェニックス！火の鳥が、${t.name}へとんでいく！`);
ev.r88mBird = { by: c.id, on: t.id };
ev.results = ev.results || [];
const n0 = ev.results.length;
b.magicHit(c, t, s.bird, ev, 1);
tagResults(ev, n0, 'bird');
}



export function r88mMark(c, t, dmg, info) {
if (t?.r88mTenchi && c?.side === 'enemy' && dmg > 0 && !(info.r88mRaw > 0)) info.r88mRaw = dmg;
}


export function r88mCut(t, dmg, info = {}, ev = null) {
const s = t?.r88mTenchi;
if (!s || !(dmg > 0) || !(info.r88mRaw > 0) || !t.alive) return dmg;
const floor = Math.round(info.r88mRaw * (t.defending ? 0.5 : R88M_FLOOR));
const out = Math.max(1, Math.min(dmg, Math.max(Math.round(dmg * s.cut), floor)));
if (ev && out < dmg) lineOnce(ev, `r88mCutMsg${t.id}`, `${t.name}のフェニックスウィング！攻撃をはじいて、ダメージを半分にした！`);
return out;
}

export function r88mNote(b, c, t, dmg, info, ev) {
const s = t?.r88mTenchi;
if (!s || !(dmg > 0) || c?.side !== 'enemy' || t.side !== 'ally' || !c.alive) return;

if (dmg >= t.hp) {
delete t.r88mTenchi;
return;
}
s.last = c.id;
if (s.left <= 0 || !ev) return;
ev.r88mPend = ev.r88mPend || [];
if (ev.r88mPend.some((k) => k.by === t.id)) return;
ev.r88mPend.push({ by: t.id, on: c.id });
s.left--;
}

export function r88mResolve(b, ev) {
const list = ev.r88mPend;
delete ev.r88mPend;
for (const { by, on } of list || []) {
const t = b.get(by), a = b.get(on);
if (!t?.alive || !a?.alive || busy(t)) continue;
const s = t.r88mTenchi;
ev.lines.push(`${t.name}のカラミティエンド！手刀で反撃した！`);
ev.r88mHands = (ev.r88mHands || []).concat({ by: t.id, on: a.id });
ev.upd.push(t);
const res = calcPhysCharge(b, t, a, { mult: s?.hand ?? 1.3 }, ev, 1, 'phys');
ev.results = ev.results || [];
if (res.miss) {
ev.lines.push(`${a.name}は、ひらりと身をかわした！`);
ev.results.push({ id: a.id, miss: true, r88m: 'hand' });
continue;
}
if (res.crit) ev.lines.push('会心の一撃！');
const n0 = ev.results.length;
b.damage(t, a, res.dmg, ev, { crit: res.crit, element: 'phys', phys: true });
tagResults(ev, n0, 'hand');
}
}


export function r88mPub(c) {
if (c.side !== 'ally') return {};
return { r88mTenchi: !!c.r88mTenchi, r88mLeft: c.r88mTenchi ? Math.max(0, c.r88mTenchi.left) : 0 };
}




export function r88mPlan(b, c, foes, mine) {
if (c?.side !== 'ally' || c.r88mTenchi || !foes.length) return null;
if (!foes.some((f) => f.telegraph)) return null;
if (c.maxHp > 0 && c.hp / c.maxHp < R88M_AI.minHp) return null;
const my = mine.find(({ a }) => a.effect?.type === 'r88mTenchi');
if (!my || !b.rng.chance(R88M_AI.tele)) return null;
return { type: 'ability', id: my.id };
}
