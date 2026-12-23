





import { MONSTERS } from './monsters.js?v=bcf5f347c9f8';

export const CURVE_KEYS = ['hp', 'str', 'def', 'mag', 'agi', 'exp', 'gold'];
const MAX_LV = 150;




export const CURVE_LV_MAX = 83;


export const CURVE_SKIP = new Set(['kerberos', 'bone_fish']);
let table = null;


function usable(id, m) {
return m && m.lv > 0 && m.lv <= CURVE_LV_MAX && !CURVE_SKIP.has(id) && m.hp > 0 && !m.boss && !m.tmBoss && !m.rare && !/metal/.test(id) && !id.startsWith('tm_');
}
const median = (a) => {
const s = a.slice().sort((x, y) => x - y);
return s.length ? s[s.length >> 1] : NaN;
};

function build() {
const list = Object.entries(MONSTERS).filter(([id, m]) => usable(id, m)).map(([, m]) => m);
const top = Math.max(...list.map((m) => m.lv));
const out = {};
for (const key of CURVE_KEYS) {
const v = new Array(MAX_LV + 1).fill(0);
for (let L = 1; L <= Math.min(top, MAX_LV); L++) {

let s = [];
for (let w = 2; w <= 8 && s.length < 5; w++) s = list.filter((m) => Math.abs(m.lv - L) <= w);
const vals = s.map((m) => (key === 'mag' ? m.mag || m.str : m[key]) || 0).filter((x) => x > 0);
v[L] = vals.length ? median(vals) : v[L - 1] || 1;
}

for (let L = 2; L <= top; L++) v[L] = Math.max(v[L], v[L - 1]);

const from = Math.max(1, top - 10);
const g = Math.pow(v[top] / Math.max(1, v[from]), 1 / Math.max(1, top - from));
for (let L = top + 1; L <= MAX_LV; L++) v[L] = v[L - 1] * g;
out[key] = v;
}
return out;
}


export function refStat(key, L) {
if (!table) table = build();
const v = table[key];
const x = Math.max(1, Math.min(MAX_LV, Number(L) || 1));
const a = Math.floor(x), b = Math.min(MAX_LV, a + 1);
return v[a] + (v[b] - v[a]) * (x - a);
}

export function curveK(key, L0, L) {
return refStat(key, L) / Math.max(1e-6, refStat(key, L0));
}
