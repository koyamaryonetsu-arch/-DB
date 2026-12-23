






import { ITEMS } from './items.js?v=fa5bfdad8296';


export function quickUseOf(id) {
const it = typeof id === 'string' && Object.prototype.hasOwnProperty.call(ITEMS, id) ? ITEMS[id] : null;
if (!it || it.type !== 'key') return null;
return it.menuUse || (it.hourglass ? 'timeGlass' : null);
}


const LABELS = { timeGlass: '砂時計', starSight: '星読み', bookmark: 'しおり' };
export const quickLabel = (id) => LABELS[quickUseOf(id)] || ITEMS[id]?.name || '';


export const quickList = (c) => (Array.isArray(c?.keyItems) ? c.keyItems.filter((k) => quickUseOf(k)) : []);


export function quickItemOf(c) {
if (!c || c.quickItem === '') return null;
const list = quickList(c);
return list.includes(c.quickItem) ? c.quickItem : (list[0] || null);
}


export function autoQuick(c, id) {
if (!c || c.species || !quickUseOf(id) || c.quickItem === '') return;
const list = quickList(c);
if (!list.includes(c.quickItem)) c.quickItem = list[0] || id;
}


export function setQuickItem(c, id) {
if (id === '' || id === null) {
c.quickItem = '';
return { ok: true, text: 'すぐ使うボタンを使わないことにした。' };
}
if (!quickUseOf(id) || !quickList(c).includes(id)) return { ok: false, text: 'それはボタンにできない' };
c.quickItem = id;
return { ok: true, text: `${ITEMS[id].name}を、すぐ使うボタンにした！` };
}


export const QUICK_PADS = [
{ b: 6, name: 'ZL（LT）' },
{ b: 10, name: 'L3（左スティックをおしこむ）' },
{ b: 11, name: 'R3（右スティックをおしこむ）' },
{ b: -1, name: 'なし' },
];
export const QUICK_PAD_DEFAULT = 6;
export const quickPadOf = (c) => (QUICK_PADS.some((p) => p.b === c?.quickPad) ? c.quickPad : QUICK_PAD_DEFAULT);
export const quickPadName = (b) => (QUICK_PADS.find((p) => p.b === b) || QUICK_PADS[0]).name;

export function setQuickPad(c, b) {
if (!QUICK_PADS.some((p) => p.b === b)) return { ok: false, text: '' };
if (b === QUICK_PAD_DEFAULT) delete c.quickPad;
else c.quickPad = b;
return { ok: true, text: `大事な物のボタンを「${quickPadName(b)}」にした。` };
}


export function cleanQuick(c) {
if (!c || typeof c !== 'object' || c.species) return;
if (c.quickItem !== undefined && c.quickItem !== '' && !quickUseOf(c.quickItem)) delete c.quickItem;
if (c.quickPad !== undefined && !QUICK_PADS.some((p) => p.b === c.quickPad && p.b !== QUICK_PAD_DEFAULT)) delete c.quickPad;
}



export function quickHere(c, maps, mapId, x, y, o = {}) {
const id = quickItemOf(c);
const map = maps?.[mapId];
if (!id || !map) return false;
const use = quickUseOf(id);
if (use === 'bookmark') return map.tkFloor != null;
if (o.flying) return false;
if (use === 'timeGlass') {
if (o.visiting || !map.timePair || !maps[map.timePair]) return false;
return !map.timeNoUse?.(Math.floor(x), Math.floor(y));
}
if (use === 'starSight') return !o.visiting && (c.guests || []).some((g) => g === 'minamo' || g?.id === 'minamo');
return true;
}
