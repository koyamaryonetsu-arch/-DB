


import { computeStats, STAT_KEYS, MAX_LEVEL } from './stats.js?v=d0c8a3112ff6';
import { MONSTERS } from './data/monsters.js?v=d0c8a3112ff6';
import { monsterLevelCap, rankIdx } from './data/companions.js?v=d0c8a3112ff6';


export const INHERIT_RATE = 0.3;


export function bareStats(x) {
return computeStats({ species: x.species, level: x.level || 1, plus: x.plus || 0, bonus: x.bonus || undefined, seeds: x.seeds || {}, equip: {} });
}


export function inheritBonus(A, B) {
return bonusOf(bareStats(A), bareStats(B));
}
function bonusOf(sa, sb) {
const bonus = {};
for (const k of STAT_KEYS) {
const v = Math.round(((sa[k] || 0) + (sb[k] || 0)) * INHERIT_RATE);
if (v > 0) bonus[k] = v;
}
return bonus;
}


export function powerScore(st) {
return (st.maxHp || st.hp || 0) / 3 + (st.maxMp || st.mp || 0) / 6 + (st.str || 0) + (st.def || 0) + (st.agi || 0) + (st.mag || 0) + (st.heal || 0);
}





export function breedForecast(A, B, child, plus) {
const sa = bareStats(A), sb = bareStats(B);
const f = forecastCore(A, B, sa, sb, bonusOf(sa, sb), child, plus);
const born = bareStats(f.kid);
return { bonus: f.bonus, born, grown: f.grown, grownLv: f.grownLv, parent: f.strong.st, parentName: f.strong.x.name || '', ratio: f.ratio, trend: f.trend, lowRank: f.lowRank, cap: f.cap };
}


function forecastCore(A, B, sa, sb, bonus, child, plus) {
const strong = powerScore(sa) >= powerScore(sb) ? { x: A, st: sa } : { x: B, st: sb };
const kid = { species: child, level: 1, plus, bonus, seeds: {}, ranked: 1 };
const cap = monsterLevelCap(kid, MONSTERS, MAX_LEVEL);
const grownLv = Math.max(1, Math.min(cap, Math.max(A.level || 1, B.level || 1)));
const grown = bareStats({ ...kid, level: grownLv });
const ratio = powerScore(grown) / Math.max(1, powerScore(strong.st));
const lowRank = rankIdx(child, MONSTERS) < Math.max(rankIdx(A.species, MONSTERS), rankIdx(B.species, MONSTERS));
const trend = lowRank || ratio <= 0.95 ? 'down' : ratio >= 1.05 ? 'up' : 'same';
return { bonus, strong, kid, cap, grownLv, grown, ratio, lowRank, trend };
}



export const breedTrendMemo = () => ({ stats: new Map(), bonus: new Map() });

export function breedTrend(A, B, child, plus, memo = breedTrendMemo(), low = false) {
if (low) return 'down';
const st = (x) => {
let v = memo.stats.get(x);
if (!v) memo.stats.set(x, (v = bareStats(x)));
return v;
};
const sa = st(A), sb = st(B);
let row = memo.bonus.get(A);
if (!row) memo.bonus.set(A, (row = new Map()));
let bonus = row.get(B);
if (!bonus) row.set(B, (bonus = bonusOf(sa, sb)));
return forecastCore(A, B, sa, sb, bonus, child, plus).trend;
}

export const TREND_MARK = { up: '↑', same: '→', down: '↓' };


export function makeLineage(A, B) {
const par = (x) => (Array.isArray(x.lineage?.p) ? x.lineage.p.slice(0, 2) : null);
return { p: [A.species, B.species], g: [par(A), par(B)] };
}
