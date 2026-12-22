






const CMD_KEY = 'kizuna_bcmd';
const USED_KEY = 'kizuna_bused';

const who = (a) => String(a?.charId || a?.id || '');

function load(key) {
try { return JSON.parse(globalThis.localStorage?.getItem(key) || '{}') || {}; } catch { return {}; }
}
function save(key, k, v) {
try {
const m = load(key);
m[k] = v;
globalThis.localStorage?.setItem(key, JSON.stringify(m));
} catch { /* */ }
}


const NO_CMD = new Set(['tactics']);

export function lastCmd(a) {
return load(CMD_KEY)[who(a)] || null;
}
export function rememberCmd(a, value) {
if (!a || typeof value !== 'string' || NO_CMD.has(value)) return;
save(CMD_KEY, who(a), value);
}


export function cmdStart(items, value) {
if (!value) return -1;
return items.findIndex((it) => it && !it.header && !it.disabled && it.value === value);
}


export function lastUsed(a, page) {
const v = load(USED_KEY)[`${who(a)}:${page}`];
return v && typeof v.tab === 'string' ? v : null;
}
export function rememberUsed(a, page, tab, value, idx) {
if (!a || !tab) return;
save(USED_KEY, `${who(a)}:${page}`, { tab, value, idx: Number.isFinite(idx) ? idx : -1 });
}


export function usedTab(tabs, used) {
return used && (tabs || []).some((t) => t.id === used.tab) ? used.tab : null;
}



export function pickStart(items, value, idx = -1) {
if (value != null) {
const i = items.findIndex((it) => it && !it.header && it.value === value);
if (i >= 0) return i;
}
if (!(idx >= 0) || !items.length) return -1;
const near = Math.min(idx, items.length - 1);
for (let d = 0; d < items.length; d++) {
for (const j of [near - d, near + d]) if (j >= 0 && j < items.length && !items[j]?.header) return j;
}
return -1;
}
