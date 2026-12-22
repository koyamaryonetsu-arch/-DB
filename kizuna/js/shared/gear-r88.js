











import { ITEMS, SLOTS, baseItemId } from './data/items.js?v=9507974a6014';
import { GEAR_SETS, tierRule } from './data/gear-sets.js?v=9507974a6014';

import { RIVAL_BY_ID } from './data/rivals-r88.js?v=9507974a6014';

export const WEATHER_JOBS = new Set(['kishou', 'otenki_caster', 'tenkou_tsukai', 'weather_god']);

export const USE_SLOT_PREFIX = 'use_';
export const ORB_V = 5;
const REACH_OF = { group: 'group', all: 'enemies', enemies: 'enemies' };

const baseIt = (id) => ITEMS[baseItemId(id)] || null;
export const isWorkGear = (id) => !!baseIt(id)?.work;

export const plusOf = (id) => (ITEMS[id]?.plus || 0) + (ITEMS[id]?.lb || 0);
const equipped = (char) => SLOTS.map((sl) => [sl, char?.equip?.[sl]]).filter(([, id]) => id && ITEMS[id]);


export function innateFx(id) {
const it = baseIt(id);
if (!Array.isArray(it?.fx)) return [];
const p = Math.floor(plusOf(id) / 3);
return it.fx.filter((x) => x && x.k && x.v > 0).map((x) => ({ k: x.k, v: x.v + p }));
}



export function wornSetIds(char, setId) {
const out = new Set();
for (const [, id] of equipped(char)) if (baseIt(id)?.set === setId) out.add(baseItemId(id));
return [...out];
}



export function ownedIds(char, { copies = true } = {}) {
const out = new Set();
const add = (id) => {
const it = ITEMS[id];
if (!it) return;
if (it.orig) {
if (copies) out.add(it.orig);
return;
}
out.add(baseItemId(id));
};
for (const e of Array.isArray(char?.items) ? char.items : []) if (e?.id && e.n > 0) add(e.id);
for (const e of Array.isArray(char?.bank?.items) ? char.bank.items : []) if (e?.id && e.n > 0) add(e.id);
for (const [, id] of equipped(char)) add(id);
return out;
}
export function ownedSetIds(char, setId) {
const set = GEAR_SETS[setId];
if (!set) return [];
const own = ownedIds(char, { copies: false });
return set.items.filter((id) => own.has(id));
}

export function setCount(char, setId, rule = GEAR_SETS[setId]?.rule) {
return rule === 'wear' ? wornSetIds(char, setId).length : ownedSetIds(char, setId).length;
}

export function powerTier(setId, rule, n) {
const set = GEAR_SETS[setId];
let best = null;
for (const t of set?.tiers || []) {
if (tierRule(set, t) !== rule || n < t.n || !(t.bonus || t.resist || t.fx)) continue;
if (!best || t.n >= best.n) best = t;
}
return best;
}

export function addTier(out, t) {
for (const [k, v] of Object.entries(t?.bonus || {})) out.add[k] = (out.add[k] || 0) + v;
for (const [k, v] of Object.entries(t?.resist || {})) out.resist[k] = (out.resist[k] ?? 1) * v;
for (const x of t?.fx || []) out.fx.push({ k: x.k, v: x.v });
return out;
}

export function wearSetPower(char) {
const out = { add: {}, resist: {}, fx: [] };
const sets = new Set(equipped(char).map(([, id]) => baseIt(id)?.set).filter((s) => GEAR_SETS[s]));
for (const s of sets) {
addTier(out, powerTier(s, 'wear', wornSetIds(char, s).length));

addTier(out, powerTier(s, 'own', ownedSetIds(char, s).length));
cancelSetMinus(char, s, out); // G8班: 呪泉郷の 水 ＋ お湯の やかん
}
return out;
}

export function setTitles(char) {
const out = [];
for (const [sid, set] of Object.entries(GEAR_SETS)) {
const n = ownedSetIds(char, sid).length;
for (const t of set.tiers) if (t.title && tierRule(set, t) === 'own' && n >= t.n && (!t.need || ownedIds(char).has(t.need))) out.push({ set: sid, title: t.title, n: t.n }); // G19班: need … その 品を 持って いる 時だけ（星〈ステラ〉）
}
return out;
}



export function r88FxList(char) {
const out = [];
for (const [, id] of equipped(char)) out.push(...innateFx(id));
out.push(...wearSetPower(char).fx);
return out;
}

export function r88Uses(char) {
const out = [];
for (const [sl, id] of equipped(char)) {
const a = baseIt(id)?.use?.ability;

const w = WEATHER_JOBS.has(char?.job) ? baseIt(id)?.use?.weather : null;

const pick = baseIt(id)?.use?.pick;
if (a && Array.isArray(pick)) {
pick.forEach((ab, i) => out.push({ slot: `${USE_SLOT_PREFIX}${sl}${i ? `_${i}` : ''}`, id, ability: ab, once: true, group: `${USE_SLOT_PREFIX}${sl}` }));
continue;
}
if (a) out.push({ slot: `${USE_SLOT_PREFIX}${sl}`, id, ability: a, once: true, ...(w ? { weather: { ...w } } : {}) });
}
return out;
}



export function orbOf(char) {
const o = baseIt(char?.equip?.acc)?.orb;
return o?.el ? { el: o.el, v: o.v || ORB_V } : null;
}

export function reachOf(char) {
return REACH_OF[baseIt(char?.equip?.weapon)?.reach] || null;
}
export const itemReach = (id) => REACH_OF[baseIt(id)?.reach] || null;



const needItemName = (id) => (Array.isArray(id) ? id.map((x) => ITEMS[x]?.name || x).join('か') : ITEMS[id]?.name || id);
export function rebirthNeedLack(char, need) {
if (!need) return null;
const own = ownedIds(char);
const lack = [];

for (const id of need.rivals || []) if (!char?.rivals?.[id]) lack.push(`${RIVAL_BY_ID[id]?.name || id}のまぼろしに勝っていること`);

for (const id of need.items || []) if (!(Array.isArray(id) ? id.some((x) => own.has(x)) : own.has(id))) lack.push(`${needItemName(id)}を持っていること`);
for (const [sid, n] of Object.entries(need.sets || {})) if (ownedSetIds(char, sid).length < n) lack.push(`${GEAR_SETS[sid]?.name || sid}を${n}つ持っていること`);
return lack.length ? lack : null;
}




export const shapeOf = (id) => baseIt(id)?.shape || null;
const SHAPE_FORMS = {};
export function shapeForms(id) {
const s = shapeOf(id);
if (!s) return [];
if (!SHAPE_FORMS[s]) SHAPE_FORMS[s] = Object.keys(ITEMS).filter((k) => !ITEMS[k].base && ITEMS[k].shape === s);
return SHAPE_FORMS[s];
}

export function shapeTarget(id, toBase) {
const b = baseItemId(id);
const s = shapeOf(b);
if (!s || !ITEMS[id] || ITEMS[toBase]?.base || ITEMS[toBase]?.shape !== s) return null;
const nid = toBase + id.slice(b.length);
return ITEMS[nid] ? nid : null;
}

export function moveShapeFx(char, fromBase, toBase) {
const fx = char?.gearFx;
if (!fx || typeof fx !== 'object' || fromBase === toBase) return;
const a = fx[fromBase], b = fx[toBase];
if (a) fx[toBase] = a; else delete fx[toBase];
if (b) fx[fromBase] = b; else delete fx[fromBase];
}



export function shiftShape(who, bag, toBase, dep) {
const to = ITEMS[toBase];
if (!who || !to?.shape || to.base) return { ok: false, text: 'その形にはかえられない' };
const cur = who.equip?.weapon;
if (cur && shapeOf(cur) === to.shape) {
const from = baseItemId(cur);
if (from === toBase) return { ok: false, text: 'もうその形になっている' };
const nid = shapeTarget(cur, toBase);
if (!nid) return { ok: false, text: 'その形にはかえられない' };
if (!dep.canEquip(who, nid)) return { ok: false, text: `${who.name}は、その形の武器を持てない` };
who.equip.weapon = nid;
moveShapeFx(who, from, toBase);
return { ok: true, text: `${to.name.split('・')[0]}は、${to.form}に変わった！`, id: nid };
}

const list = (bag?.items || []).filter((e) => e?.n > 0 && shapeOf(e.id) === to.shape);
const e = list.find((x) => baseItemId(x.id) === toBase) || list[0];
if (!e) return { ok: false, text: '持っていない' };
const old = e.id;
const nid = baseItemId(old) === toBase ? old : shapeTarget(old, toBase);
if (!nid) return { ok: false, text: 'その形にはかえられない' };
if (!dep.canEquip(who, nid)) return { ok: false, text: `${who.name}は、その形の武器を持てない` };
if (nid !== old) {
if (!dep.removeItem(bag, old, 1)) return { ok: false, text: '' };
dep.addItem(bag, nid, 1);
moveShapeFx(bag, baseItemId(old), toBase);
if (who !== bag) moveShapeFx(who, baseItemId(old), toBase);
}
if (!dep.equip(who, nid, bag)) return { ok: false, text: `${who.name}は、その形の武器を持てない` };
return { ok: true, text: `${to.form}にかえて、${who.name}が装備した！`, id: nid };
}

export function shapeSource(who, bag) {
if (shapeOf(who?.equip?.weapon)) return who.equip.weapon;
return (bag?.items || []).find((e) => e?.n > 0 && shapeOf(e.id))?.id || null;
}

export function rebirthNeedText(need) {
if (!need) return '';
const parts = [...(need.items || []).map((id) => `${needItemName(id)}を持っていること`), ...Object.entries(need.sets || {}).map(([sid, n]) => `${GEAR_SETS[sid]?.name || sid}を${n}つ持っていること`),
...(need.rivals || []).map((id) => `${RIVAL_BY_ID[id]?.name || id}のまぼろしに勝っていること`)]; // G9班
return parts.join('・');
}




export function cancelSetMinus(char, setId, out) {
for (const t of GEAR_SETS[setId]?.tiers || []) {
if (!t.cancel || !ownedIds(char).has(t.cancel)) continue;
for (const id of wornSetIds(char, setId)) {
if (id === t.cancel) continue;
const it = ITEMS[id];
for (const [k, v] of Object.entries(it?.bonus || {})) if (v < 0) out.add[k] = (out.add[k] || 0) - v;
for (const [k, v] of Object.entries(it?.resist || {})) if (v > 1) out.resist[k] = (out.resist[k] ?? 1) / v;
}
}
return out;
}
