














import { ITEMS, baseItemId } from './data/items.js?v=fa5bfdad8296';
import { UPGRADE_TYPES, upgradeId, lbId, LB_MAX } from './data/items-forge.js?v=fa5bfdad8296';
import { maxPlus, rebirthOf } from './data/forge.js?v=fa5bfdad8296';
import { computeStats } from './stats.js?v=fa5bfdad8296';
import { gearScore } from './equip-plan.js?v=fa5bfdad8296';


export const GEAR_STAT_LABELS = [['atk', '攻撃力'], ['dfn', '守備力'], ['agi', '素早さ'], ['mag', '攻撃魔力'], ['heal', '回復魔力'], ['maxHp', '最大HP'], ['maxMp', '最大MP']];


export function gearBaseId(id) {
if (!id) return null;
if (ITEMS[id]) return baseItemId(id);
const m = /^(.+?)\+\d+(?:_lb\d+)?$/.exec(String(id));
return m && ITEMS[m[1]] ? m[1] : id;
}
export const forgeLevel = (id) => (ITEMS[id]?.plus || 0) + (ITEMS[id]?.lb || 0);
export function forgeLabel(id) {
const it = ITEMS[id];
if (!it?.plus && !it?.lb) return '';
return `+${it.plus || 0}${it.lb ? `★${it.lb}` : ''}`;
}

export function hasBoost(char, id) {
if (!id) return false;
return gearBaseId(id) !== id || !!(char?.gearFx?.[gearBaseId(id)]?.length);
}


export function gearBaseStats(id) {
const b = gearBaseId(id);
const it = ITEMS[b];
if (!it) return null;
return { id: b, name: it.name, atk: it.atk || 0, def: it.def || 0, bonus: { ...(it.bonus || {}) } };
}


export function withoutFx(char, ...ids) {
if (!char?.gearFx) return char;
const fx = { ...char.gearFx };
for (const id of ids) if (id) delete fx[gearBaseId(id)];
return { ...char, gearFx: fx };
}


export function gearOwn(char, slot, id) {
if (!id) return [];
const off = computeStats({ ...char, equip: { ...(char?.equip || {}), [slot]: null } });
const on = computeStats({ ...char, equip: { ...(char?.equip || {}), [slot]: id } });
return GEAR_STAT_LABELS.map(([k, n]) => ({ k, n, v: (on?.[k] ?? 0) - (off?.[k] ?? 0) })).filter((x) => x.v);
}

export function gearOwnBase(char, slot, id) {
if (!id) return [];
return gearOwn(withoutFx(char, id), slot, gearBaseId(id));
}



export function sameForgeId(id, level, char = null) {
const b = gearBaseId(id);
const it = ITEMS[b];
const want = Math.max(0, level | 0);
if (!it) return null;
if (!UPGRADE_TYPES.includes(it.type) || !maxPlus(b, char)) return { id: b, level: 0, capped: want > 0, none: true };
const rb = rebirthOf(b);
let out = b;
if (rb) {

const n = Math.min(want, rb.at);
if (n > 0 && ITEMS[upgradeId(b, n)]) out = upgradeId(b, n);
} else {
const top = maxPlus(b, char);
if (want <= top) out = upgradeId(b, want);
else {
const k = Math.min(LB_MAX, want - top);
out = ITEMS[lbId(b, top, k)] ? lbId(b, top, k) : upgradeId(b, top);
}
if (!ITEMS[out]) out = b;
}
const got = forgeLevel(out);
return { id: out, level: got, capped: got < want, none: false };
}

const toMap = (list) => new Map((list || []).map((x) => [x.k, x.v]));





export function gearCompare(char, slot, curId, candId) {
const side = (id) => (id ? { id, base: gearBaseId(id), level: forgeLevel(id), label: forgeLabel(id), boosted: hasBoost(char, id) } : null);
const cur = side(curId);
const cand = side(candId);
const curNow = toMap(gearOwn(char, slot, curId));
const curBase = toMap(gearOwnBase(char, slot, curId));
const candNow = toMap(gearOwn(char, slot, candId));
const candBase = toMap(gearOwnBase(char, slot, candId));
let sameMap = null;
if (cand && cur && cur.level > cand.level) {
const s = sameForgeId(candId, cur.level, char);
if (s) {
cand.same = { ...s, label: forgeLabel(s.id) };

if (!s.none) sameMap = toMap(gearOwn(char, slot, s.id));
}
}
if (cand && !cand.same) cand.same = null;
const rows = [];
for (const [k, n] of GEAR_STAT_LABELS) {
const r = { k, n, curNow: curNow.get(k) || 0, curBase: curBase.get(k) || 0, candNow: candNow.get(k) || 0, candBase: candBase.get(k) || 0, candSame: sameMap ? sameMap.get(k) || 0 : null };
if (!r.curNow && !r.curBase && !r.candNow && !r.candBase && !r.candSame) continue;
r.dNow = r.candNow - r.curNow;
r.dBase = r.candBase - r.curBase;
r.dSame = sameMap ? r.candSame - r.curNow : null;
rows.push(r);
}
return { slot, cur, cand, rows };
}


export function baseScore(char, slot, id) {
if (!id) return gearScore(char, slot, null);
return gearScore(withoutFx(char, id), slot, gearBaseId(id));
}
export function baseStronger(char, slot, curId, candId) {
if (!candId || gearBaseId(candId) === gearBaseId(curId)) return false;
return baseScore(char, slot, candId) > baseScore(char, slot, curId);
}
