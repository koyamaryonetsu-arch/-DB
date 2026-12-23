













import { ITEMS, baseItemId } from './data/items.js?v=9cac4326539a';

export const LOOK_SLOTS = ['weapon', 'armor', 'shield', 'head'];
export const LOOK_NONE = 'none';


function lookItemOk(slot, id) {
return typeof id === 'string' && id !== LOOK_NONE && Object.prototype.hasOwnProperty.call(ITEMS, id) && ITEMS[id]?.type === slot;
}



export function shownEquip(c) {
const lk = c?.lookEquip;
if (!lk || typeof lk !== 'object' || c?.species) return c?.equip;
const out = { ...(c.equip || {}) };
for (const sl of LOOK_SLOTS) {
const v = lk[sl];
if (v === LOOK_NONE) out[sl] = null;
else if (lookItemOk(sl, v)) out[sl] = v;
}
return out;
}


export function shownEquipKey(c) {
const e = shownEquip(c);
if (!e) return '';
return [e.weapon || '', e.armor || '', e.shield || '', e.head || ''].join(',');
}



export function lookChoices(slot, bag, team = []) {
const out = [];
const put = (id) => {
const b = baseItemId(id);
if (lookItemOk(slot, b) && !out.includes(b)) out.push(b);
};
for (const e of bag?.items || []) if (e?.n > 0) put(e.id);
for (const ch of team) put(ch?.equip?.[slot]);
return out;
}


export function ownerTeam(owner) {
return [owner, ...(owner?.companions || []).map((e) => e?.char).filter(Boolean)];
}





export function setLookEquip(who, owner, slot, id) {
if (!who || who.species) return { ok: false, text: 'モンスターは見た目装備を変えられない' };
if (slot === 'all') {
if (id !== null && id !== undefined && id !== 'same') return { ok: false, text: '' };
delete who.lookEquip;
return { ok: true, text: `${who.name}の見た目を、今の装備と同じにもどした。` };
}
if (!LOOK_SLOTS.includes(slot)) return { ok: false, text: '' };
const lk = who.lookEquip && typeof who.lookEquip === 'object' ? { ...who.lookEquip } : {};
if (id === null || id === undefined || id === 'same') delete lk[slot];
else if (id === LOOK_NONE) lk[slot] = LOOK_NONE;
else {
if (typeof id !== 'string' || !ITEMS[id]) return { ok: false, text: '' };
const b = baseItemId(id);
if (!lookItemOk(slot, b)) return { ok: false, text: 'その部位の装備ではない' };
if (!lookChoices(slot, owner, ownerTeam(owner)).includes(b)) return { ok: false, text: '持っていない物は選べない' };
lk[slot] = b;
}
if (Object.keys(lk).length) who.lookEquip = lk;
else delete who.lookEquip;
return { ok: true, text: `${who.name}の見た目を変えた！` };
}



export function cleanLookEquip(c) {
if (!c || typeof c !== 'object') return;
if (c.lookEquip === undefined) return;
const lk = c.lookEquip;
const out = {};
if (lk && typeof lk === 'object' && !Array.isArray(lk) && !c.species) {
for (const sl of LOOK_SLOTS) {
const v = lk[sl];
if (typeof v === 'string' && v && v.length <= 60) out[sl] = v;
}
}
if (Object.keys(out).length) c.lookEquip = out;
else delete c.lookEquip;
}
