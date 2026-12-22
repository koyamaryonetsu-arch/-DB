









export const TIER_AT = [0, 3, 6, 10, 15];
export const TIER_MAX = TIER_AT.length - 1;
export const TIER_NAMES = ['普通', 'ブロンズ', 'シルバー', 'ゴールド', 'レジェンド'];

const seed36 = (seed) => (seed >>> 0).toString(36);


export function countOldTmClears(c) {
const keys = new Set();
const flags = c?.flags && typeof c.flags === 'object' ? c.flags : {};
for (const [k, v] of Object.entries(flags)) if (v && k.startsWith('tmc_') && k.length > 4) keys.add(k.slice(4));
for (const tm of Array.isArray(c?.treasureMaps) ? c.treasureMaps : []) {
if (tm && tm.cleared && Number.isFinite(tm.seed)) keys.add(seed36(tm.seed));
}
return keys.size;
}


export function tmClearCount(c) {
const n = Math.floor(Number(c?.tmClears));
if (Number.isFinite(n) && c?.tmClears !== null && c?.tmClears !== undefined) return Math.max(0, n);
return countOldTmClears(c);
}


export function ensureTmClears(c) {
if (!c || typeof c !== 'object' || c.species) return 0;
const n = Math.floor(Number(c.tmClears));
c.tmClears = Number.isFinite(n) && c.tmClears !== null ? Math.max(0, n) : countOldTmClears(c);
return c.tmClears;
}


export function addTmClear(c) {
ensureTmClears(c);
c.tmClears += 1;
return c.tmClears;
}

export function tierFor(n) {
let t = 0;
for (let i = 0; i < TIER_AT.length; i++) if (n >= TIER_AT[i]) t = i;
return t;
}


export function casinoTier(c) {
return tierFor(tmClearCount(c));
}


export function tierLeft(c) {
const t = casinoTier(c);
return t >= TIER_MAX ? 0 : TIER_AT[t + 1] - tmClearCount(c);
}


export function tierInfo(c) {
const t = casinoTier(c);
return { tier: t, clears: tmClearCount(c), left: tierLeft(c), name: TIER_NAMES[t], at: TIER_AT };
}
