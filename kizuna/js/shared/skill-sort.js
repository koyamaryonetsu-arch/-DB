








import { ABILITIES } from './data/abilities.js?v=920969a41edb';
import { REGEN_BASE } from './buff-acts.js?v=920969a41edb';

import { genkiTotal } from './battle-genki.js?v=920969a41edb';

import { powScaleOf } from './pow-scale.js?v=920969a41edb';





export const STD = { atk: 120, foeDfn: 60, mag: 80, heal: 80, maxHp: 200, mp: 100, lv: 30, party: 4, partyHp: 400 };

const avg = (b) => (Array.isArray(b) ? ((b[0] || 0) + (b[1] ?? b[0] ?? 0)) / 2 : Number(b) || 0);
const scale = (pow, e) => powScaleOf(pow, e, true);


function physUnit(e) {
if (e.forceCrit) return STD.atk;
return Math.max(1, STD.atk / 2 - (STD.foeDfn * (1 - (e.ignoreDef || 0))) / 4);
}


export function partStdPower(e) {
if (!e) return 0;
switch (e.type) {
case 'multi': return (e.parts || []).reduce((s, p) => s + partStdPower(p), 0);
case 'phys': return physUnit(e) * (e.mult ?? 1) * (e.hits > 1 ? e.hits : 1);
case 'drainHp':
case 'arCombo':
case 'piInferno':
case 'scFall':
return physUnit(e) * (e.mult ?? 1);
case 'magic':
case 'deduce':
case 'gather':
case 'arSpell':
case 'weatherStrike':
if (!e.base) return 0;
return avg(e.base) * scale(e.stat === 'heal' ? STD.heal : STD.mag, e);
case 'heal':
if (!e.base) return 0;
return avg(e.base) * (e.fixed ? 1 : scale(STD.heal, e));

case 'regen':
if (!e.base) return 0;
return Math.max(1, avg(e.base) * (e.fixed ? 1 : scale(STD.heal, e))) * REGEN_BASE;
case 'mpHeal': return avg(e.base);
case 'revive':
case 'reviveAll':
return STD.maxHp * (e.hpRatio || 0.25);

case 'genki': return genkiTotal(Array(STD.party).fill(STD.partyHp), e.rate) * (e.mult || 1);
case 'allMp': return (STD.mp + (e.paid || 0)) * (e.mult || 1);
case 'goldThrow': return ((Number(e.base) || 50) + STD.lv * (e.perLv || 10)) * (e.mult || 1);
default: return 0;
}
}


export function skillStdPower(id) {
const a = ABILITIES[id];
if (!a?.effect) return 0;
return Math.round(partStdPower(a.effect) * 10) / 10;
}


export const skillStdMp = (id) => Number(ABILITIES[id]?.mp) || 0;


export function sortByStdPower(ids) {
const rows = (ids || []).map((id, i) => ({ id, i, known: !!ABILITIES[id], pow: skillStdPower(id), mp: skillStdMp(id) }));
rows.sort((x, y) => {
if (x.known !== y.known) return x.known ? -1 : 1;

const px = x.pow > 0, py = y.pow > 0;
if (px !== py) return px ? -1 : 1;
if (px && x.pow !== y.pow) return x.pow - y.pow;
if (x.mp !== y.mp) return x.mp - y.mp;
return x.i - y.i;
});
return rows.map((r) => r.id);
}



export function favSection(a) {
if (!a) return null;
if (a.kind === 'spell' || a.spellLike) return 'spell';
if (a.kind === 'skill' || a.kind === 'monster' || a.kind === 'combo') return 'skill';
return null;
}






export function moveInGrid(ids, pos, dir, cols = 2) {
const d = { left: -1, right: 1, up: -cols, down: cols }[dir];
if (!d || pos < 0 || pos >= ids.length) return null;
let to = pos + d;
if (dir === 'up' || dir === 'down') {
const n = ids.length;
if (to < 0) return null;
if (to > n - 1) {

if (Math.floor((n - 1) / cols) === Math.floor(pos / cols)) return null;
to = n - 1;
}
} else to = Math.max(0, Math.min(ids.length - 1, to));
if (to === pos) return null;
const out = ids.slice();
[out[pos], out[to]] = [out[to], out[pos]];
return { ids: out, pos: to };
}



export function mergeSectionOrder(full, oldSec, newSec) {
const set = new Set(oldSec);
let k = 0;
return (full || []).map((id) => (set.has(id) && k < newSec.length ? newSec[k++] : id));
}
