




import { abilityFor } from './ability-label.js?v=920969a41edb';
import { computeStats, jobPower } from './stats.js?v=920969a41edb';

import { genkiTotal } from './battle-genki.js?v=920969a41edb';

import { powScaleOf } from './pow-scale.js?v=920969a41edb';


export const fmtMult = (x) => (x < 0.995 ? (Math.round(x * 100) / 100).toString() : (Math.round(x * 10) / 10).toFixed(1));
const pair = (b) => (Array.isArray(b) ? [b[0] || 0, b[1] ?? b[0] ?? 0] : [b || 0, b || 0]);
const rangeText = (mn, mx) => (mn === mx ? `${mn}` : `${mn}〜${mx}`);





export function powStats(char) {
if (!char) return null;
const party = Array.isArray(char.partyHp) ? { party: char.partyHp } : {};
if (char.pow && Number.isFinite(char.pow.mag)) return { mag: char.pow.mag, heal: char.pow.heal || 0, ...party };
if (!char.level || !(char.job || char.species)) return null;
try {
const st = computeStats(char);
return { mag: st.mag || 0, heal: st.heal || 0, ...party };
} catch {
return null;
}
}


export function powScale(pow, e) {
return powScaleOf(pow, e, true);
}



export function partPower(e, pm = 1, st = null) {
if (!e) return null;
switch (e.type) {
case 'phys':
case 'drainHp': {
const m = (e.mult ?? 1) * pm;
return { type: 'phys', mult: m, hits: e.type === 'phys' && e.hits > 1 ? e.hits : 1, random: !!e.random };
}
case 'magic':
case 'deduce':
case 'gather': {
if (!e.base) return null;
const [a, b] = pair(e.base);
const stat = e.stat === 'heal' ? 'heal' : 'mag';
const k = (st ? powScale(st[stat], e) : 1) * pm;
return { type: 'magic', stat, min: Math.round(a * k), max: Math.round(b * k), now: !!st, more: e.type === 'gather' };
}

case 'genki': {
const m = (e.mult || 1) * pm;
const got = Array.isArray(st?.party) ? genkiTotal(st.party, e.rate) : null;
return { type: 'genki', mult: m, got, est: got === null ? null : Math.round(got * m) };
}
case 'heal':
case 'regen': {
if (!e.base) return null;
const [a, b] = pair(e.base);
const scale = !e.fixed && st ? powScale(st.heal, e) : 1;

const lo = Math.round(a * scale * pm), hi = Math.round(b * scale * pm);
return { type: e.type, min: e.type === 'regen' ? Math.max(1, lo) : lo, max: e.type === 'regen' ? Math.max(1, hi) : hi, now: !e.fixed && !!st };
}
default: return null;
}
}


export function partPowerText(p) {
if (!p) return '';
if (p.type === 'phys') {
const hits = p.hits > 1 ? `×${p.hits}回${p.random ? '（ランダム）' : ''}` : '';
return `威力×${fmtMult(p.mult)}${hits}`;
}
if (p.type === 'magic') return `${p.now ? (p.stat === 'heal' ? '今の回復魔力で' : '今の魔力で') : ''}ダメージ約${rangeText(p.min, p.max)}${p.more ? '（仲間がいると上がる）' : ''}`;
if (p.type === 'genki') return `集めたHP×${fmtMult(p.mult)}${p.got === null ? '' : p.got > 0 ? `（今のみんなでHP${p.got}・約${p.est}）` : '（今は元気が集まらない）'}`;
if (p.type === 'heal') return `${p.now ? '今の回復魔力で' : ''}約${rangeText(p.min, p.max)}回復`;
if (p.type === 'regen') return `${p.now ? '今の回復魔力で' : ''}毎ターン約${rangeText(p.min, p.max)}回復`;
return '';
}


export function effectPowers(e, pm = 1, st = null) {
if (!e) return [];
if (e.type === 'multi') return (e.parts || []).flatMap((p) => effectPowers(p, pm, st));
const p = partPower(e, pm, st);
return p ? [p] : [];
}


export function powMults(char, id) {
let pm = 1;
try {
if (char) pm = jobPower(char, id) || 1;
} catch {
pm = 1;
}
return { pm };
}



export function skillPower(id, char, { who = char, st = undefined } = {}) {
const a = abilityFor(id, who);
const { pm } = powMults(char, id);
if (!a || !a.effect) return { parts: [], text: '', pm };
const stats = st === undefined ? powStats(char) : st;
const parts = effectPowers(a.effect, pm, stats);
return { parts, text: parts.map(partPowerText).filter(Boolean).join('＋'), pm };
}
