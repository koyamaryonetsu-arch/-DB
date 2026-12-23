


















import { MONSTERS } from './monsters.js?v=920969a41edb';
import { MONSTER_FRIENDS, rankIdx } from './companions.js?v=920969a41edb';
import { TM_THEMES, tmMonFrom, enemyLvOf } from './treasure.js?v=920969a41edb';
import { variantFits } from './variants.js?v=920969a41edb';


export const EGG_STEP_MULT = 2;
export const EGG_RARITIES = {
n: { label: 'ノーマル', steps: 500 * EGG_STEP_MULT, old: 500 },
r: { label: 'レア', steps: 1500 * EGG_STEP_MULT, old: 1500 },
sr: { label: '超レア', steps: 3000 * EGG_STEP_MULT, old: 3000 },
};

export function eggNeed(rar, need) {
const r = EGG_RARITIES[rar];
const n = Math.floor(Number(need));
return n === r.steps || n === r.old ? n : r.steps;
}
export const EGG_RAR_KEYS = Object.keys(EGG_RARITIES);

export const EGG_RATES = {
normal: { n: 0.7, r: 0.25, sr: 0.05 },
gold: { n: 0.4, r: 0.45, sr: 0.15 },
mystery: { n: 0.6, r: 0.32, sr: 0.08 },
};
export const EGG_WARM_MAX = 3;
export const EGG_BOX_MAX = 60;
export const EGG_SHINY = 1 / 64;

export const EGG_SHINY_KINDS = ['gold', 'red', 'dark', 'shadow'];

export const eggRateKind = (cave = {}) => (cave.gold ? 'gold' : cave.mystery ? 'mystery' : 'normal');
export function rollEggRarity(rng, cave = {}) {
const R = EGG_RATES[eggRateKind(cave)];
return rng.weighted(EGG_RAR_KEYS.map((k) => ({ k, w: R[k] }))).k;
}


export const eggName = (egg) => `${TM_THEMES[egg?.theme]?.label || '魔物'}の卵`;
export const eggRarLabel = (egg) => EGG_RARITIES[egg?.rar]?.label || '';


let eggSeq = 0;
export function makeEgg(rng, cave, lv, now = Date.now()) {
const rar = rollEggRarity(rng, cave);
const id = `e${Math.floor(now).toString(36)}${(++eggSeq % 1296).toString(36)}${Math.floor(rng.next() * 46656).toString(36)}`;
const egg = { id, theme: TM_THEMES[cave.theme] ? cave.theme : 'earth', rar, lv: Math.max(1, Math.floor(lv) || 1), steps: 0, need: EGG_RARITIES[rar].steps, at: Math.floor(now) };
if (cave.gold) egg.gold = true;
return egg;
}



function bossKids(th) {
return [...th.bosses, th.gold].map((b) => MONSTERS[b]?.art).filter((sp) => sp && MONSTERS[sp] && MONSTER_FRIENDS[sp]);
}
const poolCache = new Map();

export function eggPool(theme, rar, lv = 1) {
const th = TM_THEMES[theme] || TM_THEMES.earth;
const key = `${theme}:${rar}:${lv}`;
if (poolCache.has(key)) return poolCache.get(key);
let out;
if (rar === 'sr') {
out = [...new Set([...bossKids(th), ...(th.eggSr || [])])].filter((sp) => MONSTERS[sp] && MONSTER_FRIENDS[sp]);
} else {

const L = enemyLvOf(lv, 1) + 8;
const all = [...new Set(th.mons)].filter((sp) => MONSTERS[sp] && MONSTER_FRIENDS[sp]?.rate > 0 && !MONSTERS[sp].boss && lv >= tmMonFrom(sp));
let list = all.filter((sp) => MONSTERS[sp].lv <= L);
if (list.length < 4) list = all.slice().sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv).slice(0, Math.max(4, list.length));
list.sort((a, b) => rankIdx(a, MONSTERS) - rankIdx(b, MONSTERS) || MONSTERS[a].lv - MONSTERS[b].lv || (a < b ? -1 : 1));
const half = Math.ceil(list.length / 2);
out = rar === 'r' ? list.slice(Math.min(half, list.length - 1)) : list.slice(0, half);
}
if (!out.length) out = ['pururin'];
poolCache.set(key, out);
return out;
}


export function rollHatch(rng, egg) {
const species = rng.pick(eggPool(egg.theme, egg.rar, egg.lv));
let color = null;
if (rng.chance(EGG_SHINY)) {
const kinds = EGG_SHINY_KINDS.filter((k) => variantFits(species, k));
if (kinds.length) color = rng.pick(kinds);
}
return { species, color };
}



export function eggStage(egg) {
const k = (Number(egg?.steps) || 0) / Math.max(1, Number(egg?.need) || 1);
return k >= 1 ? 4 : k >= 0.75 ? 3 : k >= 0.5 ? 2 : k >= 0.25 ? 1 : 0;
}

export const EGG_WORDS = [
'まだまだ、かえりそうにない。',
'時々、中で動いているようだ。',
'中から、コツコツと音がする。',
'ひびが入っている。もうすぐかえりそうだ！',
'今にもかえりそうだ！',
];
export const eggWords = (egg) => EGG_WORDS[eggStage(egg)];


const okEgg = (e) => e && typeof e === 'object' && typeof e.id === 'string' && e.id.length <= 24 && TM_THEMES[e.theme] && EGG_RARITIES[e.rar];
function fixEgg(e) {
const need = eggNeed(e.rar, e.need);
const out = { id: e.id, theme: e.theme, rar: e.rar, lv: Math.max(1, Math.min(99, Math.floor(Number(e.lv) || 1))), steps: Math.max(0, Math.min(need, Math.floor(Number(e.steps) || 0))), need, at: Number.isFinite(e.at) ? e.at : 0 };
if (e.gold) out.gold = true;
return out;
}

export function repairEggs(c) {
if (!c || (c.eggs === undefined && c.eggBox === undefined)) return;
const seen = new Set();
const fix = (list) => (Array.isArray(list) ? list : []).filter((e) => okEgg(e) && !seen.has(e.id) && seen.add(e.id)).map(fixEgg);
const warm = fix(c.eggs);
const box = [...warm.slice(EGG_WARM_MAX), ...fix(c.eggBox)].slice(0, EGG_BOX_MAX);
if (warm.length) c.eggs = warm.slice(0, EGG_WARM_MAX);
else delete c.eggs;
if (box.length) c.eggBox = box;
else delete c.eggBox;
}


export function mergeEggs(b, a, t, max = EGG_BOX_MAX) {
const list = (x) => (Array.isArray(x) ? x.filter((e) => e && e.id) : []);
const B = new Map(list(b).map((e) => [e.id, e]));
const A = new Map(list(a).map((e) => [e.id, e]));
const T = new Map(list(t).map((e) => [e.id, e]));
if (!A.size && !T.size && !B.size) return undefined;
const out = [];
for (const [id, e] of [...A, ...T]) {
if (out.some((x) => x.id === id)) continue;
if (B.has(id) && (!A.has(id) || !T.has(id))) continue;
const m = JSON.parse(JSON.stringify(e));
m.steps = Math.max(Number(A.get(id)?.steps) || 0, Number(T.get(id)?.steps) || 0);
out.push(m);
}
return out.length ? out.slice(0, max) : undefined;
}
