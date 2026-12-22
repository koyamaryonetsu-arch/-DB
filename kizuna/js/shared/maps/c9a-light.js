









export const LIGHT_ME = 2.5;
export const LIGHT_MOSS = 3;
export const LIGHT_SOURCE = 3;
export const LIGHT_CRYSTAL = 2;
export const MOSS_STEPS = 24;
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];



export function lightInfo(n, rows, chars) {
const w = rows[0].length, h = rows.length;
const out = { n, w, h, sources: [], moss: [], crystals: [], holes: [], torches: [] };
rows.forEach((row, y) => [...row].forEach((ch, x) => {
const k = y * w + x;
if (ch === chars.source) out.sources.push(k);
else if (ch === chars.moss) out.moss.push(k);
else if (ch === chars.crystal) out.crystals.push(k);
else if (ch === chars.hole) out.holes.push(k);
else if (chars.torch && chars.torch.includes(ch)) out.torches.push(k);
}));
out.mossSet = new Set(out.moss);
out.sourceSet = new Set(out.sources);
return out;
}


export const newLight = () => ({ lit: new Map(), ver: 0 });


export function connectedOf(info, lit) {
const out = new Set();
const q = [];
const near = (k) => D4.map(([dx, dy]) => {
const x = (k % info.w) + dx, y = Math.floor(k / info.w) + dy;
return x < 0 || y < 0 || x >= info.w || y >= info.h ? -1 : y * info.w + x;
});
for (const s of info.sources) for (const n of near(s)) if (lit.has(n) && !out.has(n)) { out.add(n); q.push(n); }
while (q.length) {
const k = q.shift();
for (const n of near(k)) if (lit.has(n) && !out.has(n)) { out.add(n); q.push(n); }
}
return out;
}


export function crystalsLit(info, lit) {
const conn = connectedOf(info, lit);
return info.crystals.map((c) => D4.some(([dx, dy]) => {
const x = (c % info.w) + dx, y = Math.floor(c / info.w) + dy;
const k = y * info.w + x;
return x >= 0 && y >= 0 && x < info.w && y < info.h && (conn.has(k) || info.sourceSet.has(k));
}));
}
export const doorOpen = (info, lit) => info.crystals.length > 0 && crystalsLit(info, lit).every(Boolean);





export function stepLight(info, st, x, y, by) {
let changed = false;
for (const [k, e] of st.lit) {
if (e.by !== by || e.left === Infinity) continue;
e.left -= 1;
if (e.left <= 0) { st.lit.delete(k); changed = true; }
}
const k = y * info.w + x;
if (info.mossSet.has(k)) {
const e = st.lit.get(k);
const n = info.mossSteps || MOSS_STEPS; // 第91回: 大地の下の こけは 40歩（maps/c9b-under.js）
if (!e) { st.lit.set(k, { left: n, by }); changed = true; }
else if (e.left !== Infinity) { e.left = n; e.by = by; }
}
for (const c of connectedOf(info, st.lit)) {
const e = st.lit.get(c);
if (e.left !== Infinity) { e.left = Infinity; changed = true; }
}
if (changed) st.ver = (st.ver || 0) + 1;
return changed;
}


export function glowMoss(info, st, x, y, by, r = 2) {
let changed = false;
for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) {
const k = yy * info.w + xx;
if (xx < 0 || yy < 0 || xx >= info.w || yy >= info.h || !info.mossSet.has(k)) continue;
const e = st.lit.get(k);
const n = info.mossSteps || MOSS_STEPS;
if (!e) { st.lit.set(k, { left: n, by }); changed = true; } else if (e.left !== Infinity) { e.left = n; e.by = by; }
}
for (const c of connectedOf(info, st.lit)) {
const e = st.lit.get(c);
if (e.left !== Infinity) { e.left = Infinity; changed = true; }
}
if (changed) st.ver = (st.ver || 0) + 1;
return changed;
}



export function lightCenters(info, lit, opened = false) {
const out = [];
const xy = (k) => [k % info.w, Math.floor(k / info.w)];
for (const k of info.sources) out.push([...xy(k), LIGHT_SOURCE, 'source']);
for (const k of info.torches) out.push([...xy(k), LIGHT_CRYSTAL, 'torch']);
for (const [k, e] of lit) out.push([...xy(k), LIGHT_MOSS, e.left === Infinity ? 'link' : 'moss']);
const on = opened ? info.crystals.map(() => true) : crystalsLit(info, lit);
info.crystals.forEach((k, i) => { if (on[i]) out.push([...xy(k), LIGHT_CRYSTAL, 'crystal']); });
return out;
}


export function litCells(info, lit, opened = false) {
const out = new Set();
for (const [cx, cy, r] of lightCenters(info, lit, opened)) {
const R = Math.ceil(r);
for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) {
if (x < 0 || y < 0 || x >= info.w || y >= info.h) continue;
if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) out.add(y * info.w + x);
}
}
return out;
}


export const packLit = (lit) => [...lit].map(([k, e]) => [k, e.left === Infinity ? 1 : 0]);
export function unpackLit(list) {
const lit = new Map();
for (const [k, on] of list || []) lit.set(k, { left: on ? Infinity : MOSS_STEPS, by: null });
return lit;
}
