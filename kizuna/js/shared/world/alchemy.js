






import { ITEMS } from '../data/items.js?v=9507974a6014';
import { addItem, ownsItem } from '../stats.js?v=9507974a6014';
import { CAP_UP_MAX, RECIPE_BY_ID, MERGE_RECIPE, capUp } from '../data/alchemy.js?v=9507974a6014';
import { bossRareOf } from '../data/rare-loot.js?v=9507974a6014';


const SHELF_MAX = 400;

function rec(c) {
if (!c.alchemy || typeof c.alchemy !== 'object' || Array.isArray(c.alchemy)) c.alchemy = {};
return c.alchemy;
}


export function alchemyAction(world, s, msg, reply) {
return reply(false, '錬金がまは、もう使えない。\n（作る物は鍛冶屋の「作る」、効果は鍛冶屋の「効果」へ）');
}


export function finishOldPot(c) {
const p = c?.alchemy?.pot;
if (!p) return null;
delete c.alchemy.pot;
if (!ITEMS[p.out]) return null;
if (!Array.isArray(c.items)) c.items = [];
addItem(c, p.out, 1);
if (p.merge && !p.lb) {
const a = rec(c);
a.cap = a.cap && typeof a.cap === 'object' ? a.cap : {};
a.cap[p.merge] = Math.min(CAP_UP_MAX, capUp(c, p.merge) + 1);
}
return p.out;
}


const str = (v) => typeof v === 'string';

export function repairAlchemy(c) {
if (!c || typeof c !== 'object') return;
if (c.alchemy !== undefined) {
const a = c.alchemy;
if (!a || typeof a !== 'object' || Array.isArray(a)) delete c.alchemy;
else {
if (a.known !== undefined) a.known = Array.isArray(a.known) ? [...new Set(a.known.filter((id) => str(id) && RECIPE_BY_ID[id]))] : [];
if (a.shelves !== undefined) a.shelves = Array.isArray(a.shelves) ? [...new Set(a.shelves.filter(str))].slice(-SHELF_MAX) : [];
if (a.cap !== undefined) {
const cap = {};
if (a.cap && typeof a.cap === 'object') for (const [id, n] of Object.entries(a.cap)) if (ITEMS[id] && Number.isInteger(n) && n > 0) cap[id] = Math.min(CAP_UP_MAX, n);
a.cap = cap;
}

delete a.fxPending;
const p = a.pot;
if (p !== undefined && (!p || typeof p !== 'object' || !ITEMS[p.out] || !Number.isFinite(p.left) || (p.recipe !== MERGE_RECIPE && !RECIPE_BY_ID[p.recipe]) || (p.merge && !ITEMS[p.merge]))) delete a.pot;

if (a.pot && !c.species) finishOldPot(c);
else delete a.pot;
}
}

if (c.species || !c.kills || typeof c.kills !== 'object' || !Array.isArray(c.items)) return;
if (c.alchemy?.fill) return;
for (const [sp, n] of Object.entries(c.kills)) {
const id = n > 0 ? bossRareOf(sp) : null;
if (!id || ownsItem(c, id)) continue;
addItem(c, id, 1);
c.bestiary = c.bestiary && typeof c.bestiary === 'object' ? c.bestiary : {};
c.bestiary[sp] = { ...(c.bestiary[sp] && typeof c.bestiary[sp] === 'object' ? c.bestiary[sp] : {}), [`drop_${id}`]: 1 };
}
rec(c).fill = 1;
}


export function mergeAlchemy(b, a, t, tLater) {
const A = a && typeof a === 'object' ? a : {};
const T = t && typeof t === 'object' ? t : {};
if (!a && !t) return undefined;
const out = {};
const union = (k) => {
const list = [...new Set([...(Array.isArray(A[k]) ? A[k] : []), ...(Array.isArray(T[k]) ? T[k] : [])])];
if (list.length) out[k] = list;
};
union('known');
union('shelves');
const cap = {};
for (const src of [A.cap, T.cap]) if (src && typeof src === 'object') for (const [id, n] of Object.entries(src)) if (Number.isInteger(n)) cap[id] = Math.max(cap[id] || 0, n);
if (Object.keys(cap).length) out.cap = cap;
const pot = tLater ? (T.pot ?? A.pot) : (A.pot ?? T.pot);
if (pot) out.pot = JSON.parse(JSON.stringify(pot));
if (A.fill || T.fill) out.fill = 1;
return out;
}
