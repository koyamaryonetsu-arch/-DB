









export const ROULETTE_CHIPS = [1, 10, 100, 1000]; // 第60回: 1000枚の チップも
export const ROULETTE_MAX_TOTAL = 30000; // 1回に かけられる コインの 合計（第60回: 3000 → 30000）
export const ROULETTE_MAX_SPOTS = 40; // 1回に かけられる 場所の 数
export const ROULETTE_N = 37; // 0〜36


export const RED_NUMBERS = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const RED = new Set(RED_NUMBERS);
export const numColor = (n) => (n === 0 ? 'green' : RED.has(n) ? 'red' : 'black');


export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];


const SPLITS = [];
const CORNERS = [];
for (let n = 1; n <= 36; n++) {
if (n % 3 !== 0) SPLITS.push(`${n}-${n + 1}`); // よこ（同じ 行）
if (n <= 33) SPLITS.push(`${n}-${n + 3}`); // たて（つぎの 行）
if (n % 3 !== 0 && n <= 32) CORNERS.push(`${n}-${n + 1}-${n + 3}-${n + 4}`);
}
export const SPLIT_VALS = SPLITS;
export const CORNER_VALS = CORNERS;
const nums = (v) => String(v).split('-').map(Number);
const has = (n, v) => n > 0 && nums(v).includes(n);


export const BET_KINDS = {
num: { mult: 36, name: (v) => `${v}`, wins: (n, v) => n === v, vals: [...Array(37).keys()] },
red: { mult: 2, name: () => '赤', wins: (n) => RED.has(n) },
black: { mult: 2, name: () => '黒', wins: (n) => n > 0 && !RED.has(n) },
odd: { mult: 2, name: () => 'きすう', wins: (n) => n > 0 && n % 2 === 1 },
even: { mult: 2, name: () => 'ぐうすう', wins: (n) => n > 0 && n % 2 === 0 },
low: { mult: 2, name: () => '1〜18', wins: (n) => n >= 1 && n <= 18 },
high: { mult: 2, name: () => '19〜36', wins: (n) => n >= 19 },
dozen: { mult: 3, name: (v) => `${(v - 1) * 12 + 1}〜${v * 12}`, wins: (n, v) => n > 0 && Math.ceil(n / 12) === v, vals: [1, 2, 3] },
split: { mult: 18, name: (v) => nums(v).join('・'), wins: has, vals: SPLITS },
corner: { mult: 9, name: (v) => nums(v).join('・'), wins: has, vals: CORNERS },
};

export const betNums = (k, v) => (k === 'num' ? [v] : k === 'split' || k === 'corner' ? nums(v) : []);


export const betKey = (k, v) => (BET_KINDS[k]?.vals ? `${k}:${v}` : k);
export function parseBetKey(key) {
const [k, s] = String(key).split(':');
const kind = Object.hasOwn(BET_KINDS, k) ? BET_KINDS[k] : null;
if (!kind) return null;
if (!kind.vals) return s === undefined ? { k, v: null } : null;
const v = typeof kind.vals[0] === 'string' ? s : Number(s);
return kind.vals.includes(v) ? { k, v } : null;
}
export const betName = (k, v) => BET_KINDS[k]?.name(v) ?? '';


export function normBets(list) {
if (!Array.isArray(list) || !list.length || list.length > ROULETTE_MAX_SPOTS * 4) return null;
const out = {};
let total = 0;
for (const b of list) {
if (!b || typeof b !== 'object') return null;
const kind = typeof b.k === 'string' && Object.hasOwn(BET_KINDS, b.k) ? BET_KINDS[b.k] : null;
if (!kind) return null;
if (kind.vals ? !kind.vals.includes(b.v) : b.v !== undefined && b.v !== null) return null;
if (!Number.isInteger(b.c) || b.c < 1 || b.c > ROULETTE_MAX_TOTAL) return null;
const key = betKey(b.k, b.v);
out[key] = (out[key] || 0) + b.c;
total += b.c;
}
if (total > ROULETTE_MAX_TOTAL || Object.keys(out).length > ROULETTE_MAX_SPOTS) return null;
return { bets: out, total };
}


export function roulettePayout(bets, n) {
let win = 0;
const hits = [];
for (const [key, c] of Object.entries(bets)) {
const b = parseBetKey(key);
if (!b) continue;
const kind = BET_KINDS[b.k];
if (!kind.wins(n, b.v)) continue;
win += c * kind.mult;
hits.push(key);
}
return { win, hits };
}
