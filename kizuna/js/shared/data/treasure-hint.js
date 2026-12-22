




import { MAPS, tileAt, PLACES, SEA_PLACES } from '../maps/index.js?v=a8f9a6908581';
import { T } from '../tiles.js?v=a8f9a6908581';


const DIRS = ['東', '南東', '南', '南西', '西', '北西', '北', '北東'];
export function dirName(dx, dy) {
const i = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
return DIRS[(i + 8) % 8];
}


export function stepsText(d) {
const n = d < 10 ? Math.max(1, Math.round(d)) : Math.round(d / 5) * 5;
return `およそ${n}歩`;
}



const markCache = {};
export function landmarks(mapId) {
if (markCache[mapId]) return markCache[mapId];
const m = MAPS[mapId];
const out = [];
if (!m) return out;

if (mapId === 'overworld') {
for (const p of Object.values(PLACES)) out.push({ name: p.name, x: p.x + p.w / 2, y: p.y + p.h / 2 });
}
for (const sp of Object.values(SEA_PLACES)) {
if (sp.map === mapId && sp.rect) out.push({ name: sp.name, x: sp.rect[0] + sp.rect[2] / 2, y: sp.rect[1] + sp.rect[3] / 2 });
}

const towns = [
...(mapId === 'overworld' ? Object.values(PLACES).map((p) => [p.x, p.y, p.w, p.h]) : []),
...Object.values(SEA_PLACES).filter((sp) => sp.map === mapId && sp.rect).map((sp) => sp.rect),
];
const inTown = (x, y) => towns.some(([rx, ry, rw, rh]) => x >= rx && y >= ry && x < rx + rw && y < ry + rh);
for (const w of m.warps || []) {
const to = MAPS[w.to?.map];
const name = String(to?.name || '').split('　')[0];
if (!name || w.noMark || inTown(w.x, w.y) || out.some((o) => o.name === name)) continue;
out.push({ name: `${name}の入り口`, x: w.x + 0.5, y: w.y + 0.5 });
}

if (m.areaName) {
const sum = new Map();
for (let y = 0; y < m.h; y++) {
for (let x = 0; x < m.w; x++) {
const a = m.areaName(x, y);
const s = sum.get(a) || { n: 0, x: 0, y: 0, sea: 0 };
s.n++; s.x += x + 0.5; s.y += y + 0.5;
const t = m.tiles[y * m.w + x];
if (t === T.DEEP || t === T.WATER || t === T.WHIRLPOOL) s.sea++;
sum.set(a, s);
}
}
const total = m.w * m.h;
for (const [name, s] of sum) {
if (!name || s.n > total * 0.12 || s.sea > s.n * 0.6 || out.some((o) => o.name === name)) continue;
out.push({ name, x: s.x / s.n, y: s.y / s.n, area: true });
}
}

const bridges = [];
for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
const t = m.tiles[y * m.w + x];
if (t === T.BRIDGE_H || t === T.BRIDGE_V || t === T.BROKEN_BRIDGE) bridges.push([x, y]);
}
if (bridges.length && bridges.length < 60) {
const bx = bridges.reduce((a, b) => a + b[0], 0) / bridges.length, by = bridges.reduce((a, b) => a + b[1], 0) / bridges.length;
out.push({ name: '大きな橋', x: bx + 0.5, y: by + 0.5 });
}
markCache[mapId] = out;
return out;
}


export function nearMarks(mapId, x, y, n = 2) {
const px = x + 0.5, py = y + 0.5;
return landmarks(mapId)
.map((o) => ({ ...o, d: Math.hypot(o.x - px, o.y - py) }))
.sort((a, b) => a.d * (a.area ? 1.25 : 1) - b.d * (b.area ? 1.25 : 1))
.slice(0, n);
}


function markLine(mapId, o, x, y) {
const m = MAPS[mapId];
const dx = x + 0.5 - o.x, dy = y + 0.5 - o.y;
const d = Math.hypot(dx, dy);
if (o.area && m?.areaName?.(x, y) === o.name) {
return d < 2.5 ? `${o.name}の真ん中辺り` : `${o.name}の中。真ん中から${dirName(dx, dy)}へ${stepsText(d)}`;
}
return d < 2.5 ? `${o.name}のすぐそば` : `${o.name}から${dirName(dx, dy)}へ${stepsText(d)}`;
}


const FEATURES = [
{ name: '森', tiles: [T.TREE, T.PINE] },
{ name: '水べ', tiles: [T.WATER, T.DEEP] },
{ name: '岩山', tiles: [T.MOUNTAIN, T.ROCK, T.CLIFF] },
{ name: '沼', tiles: [T.SWAMP] },
{ name: '花畑', tiles: [T.FLOWERS] },
{ name: '草むら', tiles: [T.TALLGRASS] },
{ name: '砂地', tiles: [T.SAND] },
{ name: '丘', tiles: [T.HILL] },
{ name: '橋', tiles: [T.BRIDGE_H, T.BRIDGE_V] },
];
const GROUND = { [T.GRASS]: '草原', [T.FLOWERS]: '花畑', [T.TALLGRASS]: '草のしげみ', [T.SAND]: '砂地', [T.HILL]: '丘の上', [T.FOREST_FLOOR]: '森の中' };


export function terrainAround(mapId, x, y) {
const m = MAPS[mapId];
if (!m) return { ground: '', near: [], island: false };
const count = new Map();
let water = 0, cells = 0;
for (let dy = -3; dy <= 3; dy++) {
for (let dx = -3; dx <= 3; dx++) {
if (!dx && !dy) continue;
const t = tileAt(m, x + dx, y + dy);
cells++;
if (t === T.WATER || t === T.DEEP) water++;
const f = FEATURES.find((e) => e.tiles.includes(t));
if (f) count.set(f.name, (count.get(f.name) || 0) + 1);
}
}
const ground = GROUND[tileAt(m, x, y)] || '';
const near = [...count].filter(([name, n]) => n >= 3 && name !== ground).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([name]) => name);

const island = mapId === 'sea' && m.areaName?.(x, y) === m.name && water >= cells * 0.45;
return { ground, near, island };
}



export function treasureHintLines(tm) {
const m = MAPS[tm.map];
if (!m) return [];
const lines = [];
const marks = nearMarks(tm.map, tm.x, tm.y, 2);
if (marks.length) {
lines.push(`${m.name}の地図。${markLine(tm.map, marks[0], tm.x, tm.y)}。`);
if (marks[1]) lines.push(`（${markLine(tm.map, marks[1], tm.x, tm.y)}）`);
} else {
lines.push(`${m.name}の「${m.areaName?.(tm.x, tm.y) || ''}」辺りの地図。`);
}
const tr = terrainAround(tm.map, tm.x, tm.y);
const where = tr.island ? '海にうかぶ島' : tr.ground || '地面';
const near = tr.island ? '' : tr.near.length ? `（近くに${tr.near.join('と')}がある）` : '';
lines.push(`${where}に、宝がねむっているようだ。${near}`);
return lines;
}


export function fromHereLine(tm, mapId, x, y) {
if (tm.found || mapId !== tm.map) return '';
const dx = tm.x + 0.5 - x, dy = tm.y + 0.5 - y;
const d = Math.hypot(dx, dy);
if (d <= 1.6) return '足元があやしい…！\nここを調べてみよう。';
if (d < 7) return `この近くのようだ…！（${dirName(dx, dy)}へ${stepsText(d)}）\n赤く光っている所を探そう。`;
return `今いる場所から${dirName(dx, dy)}へ${stepsText(d)}。\n宝の場所は、赤く光っている。`;
}


export function tmPlaceShort(tm) {
const m = MAPS[tm.map];
if (!m) return '';
const o = nearMarks(tm.map, tm.x, tm.y, 1)[0];
if (!o) return m.name;
const dx = tm.x + 0.5 - o.x, dy = tm.y + 0.5 - o.y;
if (o.area && m.areaName?.(tm.x, tm.y) === o.name) return `${m.name}・${o.name}の中`;
return Math.hypot(dx, dy) < 2.5 ? `${m.name}・${o.name}のそば` : `${m.name}・${o.name}の${dirName(dx, dy)}`;
}
