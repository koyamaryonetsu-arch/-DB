








import { ABILITIES } from './data/abilities.js?v=fa5bfdad8296';

const ids = (x) => (Array.isArray(x) ? x.filter((id) => typeof id === 'string') : []);


export function offList(char) {
if (!char) return [];
return [...new Set([...ids(char.autoOff), ...ids(char.cmdOff)])];
}


export function cmdOffList(char) {
return offList(char);
}


export function setOffList(char, list) {
if (!char || typeof char !== 'object') return char;
const l = ids(list);
char.cmdOff = l.slice();
if (l.length) char.autoOff = l.slice();
else delete char.autoOff;
return char;
}



export function migrateCmdOff(char) {
if (!char || typeof char !== 'object') return false;
const u = offList(char);
if (!u.length) return false;
const same = (x) => Array.isArray(x) && x.length === u.length && ids(x).length === u.length && new Set(x).size === u.length && x.every((id) => u.includes(id));
if (same(char.autoOff) && same(char.cmdOff)) return false;
setOffList(char, u);
return true;
}


export function fixCmdOff(char) {
if (char && typeof char === 'object') setOffList(char, offList(char));
return char;
}


export function migrateCmdOffAll(c) {
if (!c) return;
migrateCmdOff(c);
for (const e of [...(Array.isArray(c.companions) ? c.companions : []), ...(Array.isArray(c.storage) ? c.storage : [])]) migrateCmdOff(e?.char);
}


export function sameNameOff(list, abilities) {
if (!Array.isArray(list) || !list.length) return [];
const names = new Set(list.map((id) => ABILITIES[id]?.name).filter(Boolean));
return (abilities || []).filter((id) => list.includes(id) || names.has(ABILITIES[id]?.name));
}




export const OFF_MANY_MAX = 600;
export function toggleOffList(cur, learned, op, id, list = null) {
const off = new Set(ids(cur));

const flip = (k, on) => {
for (const x of learned.filter((y) => ABILITIES[y]?.name === ABILITIES[k].name)) {
if (on) off.delete(x);
else off.add(x);
}
};
if (op === 'all') off.clear();
else if (op === 'onMany' || op === 'offMany') {
if (!Array.isArray(list) || !list.length || list.length > OFF_MANY_MAX) return null;
const ks = [...new Set(list.map((x) => String(x || '')))].filter((k) => ABILITIES[k] && learned.includes(k));
if (!ks.length) return null;
for (const k of ks) flip(k, op === 'onMany');
} else {
if (op !== 'on' && op !== 'off') return null;
const k = String(id || '');
if (!ABILITIES[k] || !learned.includes(k)) return null;
flip(k, op === 'on');
}

return [...off].filter((x) => ABILITIES[x]).slice(0, OFF_MANY_MAX);
}
