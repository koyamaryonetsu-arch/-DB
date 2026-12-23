








import { C13_KINGDOMS, C13_ACT0, C13_KINGDOM_COUNT } from '../maps/c13-flags.js?v=bcf5f347c9f8';

import { PART4_C13D_OPEN, C13D_GO_OBJ, C13D } from '../maps/c13d-flags.js?v=bcf5f347c9f8';

export const C13_GO_HEAD = '四つの王国をめぐろう';

export const C13_WAIT_OBJ = `${C13_GO_HEAD}（ほかの国は、続きはアップデートで！）`;

export const C13_ALL_OBJ = '四つの王国を、めぐった！（続きはアップデートで！）';

export const kingdomsAllText = (dOpen = PART4_C13D_OPEN) => (dOpen ? C13D_GO_OBJ : C13_ALL_OBJ);

export const openKingdoms = (list = C13_KINGDOMS) => list.filter((k) => k.open);
export const anyKingdomOpen = (list = C13_KINGDOMS) => list.some((k) => k.open);

export const allKingdomsOpen = (list = C13_KINGDOMS) => openKingdoms(list).length >= C13_KINGDOM_COUNT;
export const kingdomsLeftText = (names, all = false, dOpen = PART4_C13D_OPEN) => (names.length ? `${C13_GO_HEAD}（残り：${names.join('・')}）` : all ? kingdomsAllText(dOpen) : C13_WAIT_OBJ);

export function kingdomsObjective(has, list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
return kingdomsLeftText(openKingdoms(list).filter((k) => !has(k.clear)).map((k) => k.name), allKingdomsOpen(list), dOpen);
}

export function kingdomSubsets(list = C13_KINGDOMS) {
const ks = openKingdoms(list);
const out = [];
for (let b = 0; b < 1 << ks.length; b++) out.push(ks.filter((_, i) => b & (1 << i)));
return out;
}

export function kingdomsProgress(list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
const ks = openKingdoms(list);
if (!ks.length) return [];
return kingdomSubsets(list).map((done) => [
(c) => !!c.flags?.[C13_ACT0] && ks.every((k) => done.includes(k) === !!c.flags?.[k.clear]),
kingdomsLeftText(ks.filter((k) => !done.includes(k)).map((k) => k.name), allKingdomsOpen(list), dOpen),
]);
}

export const kingdomsTexts = (list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) => [...new Set(kingdomsProgress(list, dOpen).map((p) => p[1]))];




export function kingdomsStaleObjective(c, list = C13_KINGDOMS, dOpen = PART4_C13D_OPEN) {
const o = c?.objective;
if (!o || !(o.startsWith(C13_GO_HEAD) || o === C13_ALL_OBJ || o === C13D_GO_OBJ) || !c.flags?.[C13_ACT0] || !anyKingdomOpen(list)) return false;
if (dOpen && c.flags?.[C13D.start]) return true;
return o !== kingdomsObjective((f) => !!c.flags?.[f], list, dOpen);
}
