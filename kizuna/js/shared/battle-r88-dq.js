








import { ITEMS, baseItemId } from './data/items.js?v=bcf5f347c9f8';


export const MIRROR_MULT = 1;
export const MIRROR_CAP = 0.12;

export const KOUMA_PER_MP = 1 / 300;
export const KOUMA_MAX = 0.8;
export const KOUMA_COST = 0.03;
export const KOUMA_MIN = 3;

export const ROD_MAG_FROM = 100;
export const ROD_MAG_PER = 600;
export const ROD_MAX = 0.5;

const foeKinds = new Set(['enemy', 'group', 'enemies']);
const prim = (a) => (a?.effect?.type === 'multi' ? a.effect.parts?.[0] || {} : a?.effect || {});

export function isSpellLike(a) {
if (!a) return false;
if (a.kind === 'spell' || a.spellLike) return true;
return a.kind === 'monster' && prim(a).type === 'magic' && /唱え|となえ/.test(a.cast || '');
}
const weaponOf = (c) => (c?.side === 'ally' && c.weaponId ? ITEMS[baseItemId(c.weaponId)] || ITEMS[c.weaponId] || null : null);


export function r88dqEffect(b, c, a, eff, ev, targets, powMult = 1) {
if (eff.kind === 'mirror') {
for (const t of targets.length ? targets : [c]) {
if (!t?.alive) continue;
t.r88Mirror = true;
ev.lines.push(`${t.name}の前に、呪文を跳ね返す光のかべができた！`);
if (!ev.upd.includes(t)) ev.upd.push(t);
}
return true;
}
if (eff.kind === 'bind') {
for (const t of targets) {
if (!t?.alive) continue;

if (t.boss) {
ev.lines.push(`しかし${t.name}は大きすぎて、動きを止められない！`);
continue;
}
b.tryStatus(c, t, { status: 'paralyze', chance: eff.chance ?? 0.85, turns: eff.turns || [2, 2] }, ev, powMult);
}
return true;
}
return false;
}



export function r88MirrorSpell(b, c, a, cmd, ev, powMult, targets) {
if (c.side !== 'enemy' || !isSpellLike(a) || !foeKinds.has(a.target)) return false;
const back = (targets || []).filter((t) => t?.alive && t.side !== c.side && t.r88Mirror);
if (!back.length) return false;
for (const t of back) t.r88Mirror = false;
const keep = targets.filter((t) => !back.includes(t));
if (keep.length) b.applyAbility(c, a, cmd, ev, powMult, keep);
const t0 = back[0];
ev.lines.push(`${t0.name}の光のかべが、呪文を跳ね返した！`);
bounce(b, c, a, ev, powMult);
const hit = new Set([...(ev.fx?.targets || []), ...back.map((t) => t.id), c.id]);
ev.fx = { ...(ev.fx || {}), type: 'ability', anim: a.anim, actor: c.id, targets: [...hit], side: c.side, element: prim(a).element, reflect: t0.id };
for (const t of back) if (!ev.upd.includes(t)) ev.upd.push(t);
return true;
}

function bounce(b, c, a, ev, powMult) {
const e = prim(a);
if ((e.type === 'magic' || e.type === 'gather') && Array.isArray(e.base)) {
const res = b.calcMagic(c, c, { ...e, type: 'magic', base: e.base.map((v) => Math.max(1, Math.round(v * MIRROR_MULT))) }, powMult);
const dmg = Math.min(res.dmg, Math.max(1, Math.round(c.maxHp * MIRROR_CAP)));
if (res.resisted || dmg <= 0) ev.lines.push(`${c.name}はダメージを受けない！`);
else b.damage(c, c, dmg, ev, { element: e.element });
return;
}
if (e.type === 'status' && e.status) {
if (c.boss && (e.status === 'paralyze' || e.status === 'sleep')) ev.lines.push(`しかし${c.name}には効かなかった！`);
else b.tryStatus(c, c, e, ev, powMult);
return;
}
ev.lines.push('跳ね返った呪文は、光になって消えた。');
}



export function r88dqAtkMult(c) {
const w = weaponOf(c);
if (!w) return 1;
if (w.atkMp) return 1 + Math.min(KOUMA_MAX, Math.max(0, c.mp || 0) * KOUMA_PER_MP);
if (w.atkMag) return 1 + Math.min(ROD_MAX, Math.max(0, (c.mag || 0) - ROD_MAG_FROM) / ROD_MAG_PER);
return 1;
}

export function r88dqAcc(c) {
const w = weaponOf(c);
return w?.atkAcc || undefined;
}

export function r88dqAfterAttack(b, c, ev) {
const w = weaponOf(c);
if (!w?.atkMp || !(c.mp > 0)) return;
const cost = Math.min(c.mp, Math.max(KOUMA_MIN, Math.round((c.maxMp || 0) * KOUMA_COST)));
c.mp -= cost;
ev.lines.push(`光魔のつえが、${c.name}のMPを${cost}吸い取った！`);
if (!ev.upd.includes(c)) ev.upd.push(c);
}
