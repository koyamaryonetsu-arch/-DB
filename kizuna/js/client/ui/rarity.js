





import { ITEMS } from '../../shared/data/items.js?v=9507974a6014';
import { rarityOf, starsOf } from '../../shared/data/rare-loot.js?v=9507974a6014';
import { esc } from './dom.js?v=9507974a6014';

export const starText = (n) => '★'.repeat(Math.max(0, n || 0));
const span = (r, s, nameHtml) => `<span class="rar r${r}">${nameHtml}<span class="rs">${starText(s)}</span></span>`;

const mark = (id) => {
const r = rarityOf(id);
return r ? { r, s: starsOf(id) } : null;
};


export function rareNameHtml(id, name = ITEMS[id]?.name ?? id) {
const m = mark(id);
return m ? span(m.r, m.s, esc(name)) : esc(name);
}


let RE = null;
let BY_NAME = null;
function build() {
if (RE) return;
BY_NAME = new Map();
for (const [id, it] of Object.entries(ITEMS)) {
if (!it || it.base) continue;
const m = mark(id);
if (m && it.name && !BY_NAME.has(it.name)) BY_NAME.set(it.name, m);
}
const names = [...BY_NAME.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
RE = names.length ? new RegExp(`(${names.join('|')})(\\+\\d+)?`, 'g') : null;
}
export function hasRareName(text) {
build();
if (!RE || !text) return false;
RE.lastIndex = 0;
const ok = RE.test(String(text));
RE.lastIndex = 0;
return ok;
}

export function rareTextHtml(text) {
build();
const s = esc(String(text ?? ''));
if (!RE) return s;
return s.replace(RE, (m, nm, plus) => {
const k = BY_NAME.get(nm);
return span(k.r, k.s, `${nm}${plus || ''}`);
});
}

export function paintRare(el, text) {
if (!el) return;
if (hasRareName(text)) el.innerHTML = rareTextHtml(text);
else el.textContent = text ?? '';
}
