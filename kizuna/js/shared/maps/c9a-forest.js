





import { T, TILE_INFO } from '../tiles.js?v=920969a41edb';
import { npc } from './npc.js?v=920969a41edb';
import { parseRows16 } from './past.js?v=920969a41edb';
import { CRATER, CRATER_POS } from './c9a-rows.js?v=920969a41edb';
import { C9A, C9A_MAP, C9A_SHARD_N, c9aShard, C9A_FOREST_IN, C9A_FORK_RING, C9A_TABLE, C9A_CHEST_IDS, C9A_TRACKS } from './c9a-flags.js?v=920969a41edb';
import { chestItem9a } from './c9a-cave.js?v=920969a41edb';


export const FOREST9A = { x: 88, y: 6, w: 36, h: 44 };
const L = (wx, wy) => ({ x: wx - FOREST9A.x, y: wy - FOREST9A.y });

export const SIGNPOST9A = { x: 100, y: 49 };
export const FOREST_OUT9A = { x: 98.5, y: 50.5 };

export const FOREST_POS9A = {
arrive: { ...L(98, 47), dir: 'up' }, // 道しるべから 入って 着く 所
south: [L(97, 49), L(98, 49), L(99, 49)], // 南の 出口（世界地図へ）
north: L(112, 12), // くぼ地への 出口（トレントの いた 広場の 北）
clearing: L(112, 16),

logs: [L(105, 28), L(113, 28), L(112, 21)],

newPath: [L(118, 34), L(119, 28)],

shards: [L(99, 41), L(104, 38), L(111, 36), L(118, 31), L(120, 24)],
chests: [L(96, 13), L(118, 36)],
};

const isFloor = (id) => id === T.FOREST_FLOOR || id === T.FLOWERS || id === T.GRASS || id === T.DIRT || id === T.TALLGRASS;

export function buildC9aForest(overworld) {
const F = FOREST9A;
const w = F.w, h = F.h;
const tiles = new Uint16Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) tiles[y * w + x] = overworld.tiles[(F.y + y) * overworld.w + F.x + x];
const P = FOREST_POS9A;
const set = (x, y, id) => { if (x >= 0 && y >= 0 && x < w && y < h) tiles[y * w + x] = id; };
const get = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? tiles[y * w + x] : T.TREE);

const south = new Set(P.south.map((p) => p.y * w + p.x));
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && !south.has(y * w + x)) set(x, y, (x + y) % 3 ? T.TREE : T.PINE);
}

for (let i = 0; i < tiles.length; i++) {
const id = tiles[i];
const y = Math.floor(i / w);
if (id === T.MOUNTAIN || id === T.HILL || id === T.WATER || id === T.DEEP || (TILE_INFO[id]?.solid && id !== T.TREE && id !== T.PINE)) tiles[i] = T.TREE;
else if ((id === T.GRASS || id === T.TALLGRASS) && y < h - 8) tiles[i] = (i % 3) ? T.TREE : T.PINE;
}

const [a, b] = P.newPath;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
const d = distSeg(x + 0.5, y + 0.5, a.x + 0.5, a.y + 0.5, b.x + 0.5, b.y + 0.5);
if (d < 1.3) set(x, y, T.FOREST_FLOOR);
}

for (const p of P.logs) {
for (let y = p.y - 2; y <= p.y + 2; y++) for (let x = p.x - 2; x <= p.x + 2; x++) {
if (Math.hypot(x - p.x, y - p.y) < 2.2 && isFloor(get(x, y))) set(x, y, T.C9A_LOG);
}
}

for (let y = P.north.y; y <= P.clearing.y - 3; y++) set(P.north.x, y, T.C9A_CRATER);
for (const p of P.shards) set(p.x, p.y, T.C9A_SHARD);
for (const p of P.chests) set(p.x, p.y, T.FOREST_FLOOR);
for (const p of P.south) set(p.x, p.y, T.DIRT);
set(P.arrive.x, P.arrive.y, get(P.arrive.x, P.arrive.y) === T.DIRT ? T.DIRT : T.FOREST_FLOOR);

const m = {

id: C9A_MAP.forest, name: '星ふるえの森', kind: 'dungeon', bgm: C9A_TRACKS.forest, dark: false, theme: 'c9a_forest', bg2d: '#0e1a10',
sky3d: { bg: '#0e1a10', fog: 0x1a2a1a },
w, h, tiles, gates: [],
npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [],
areaName: () => '星ふるえの森',
spawnCounts: { [C9A_TABLE.forest]: 10 },
};

for (const p of P.south) {
m.warps.push({ x: p.x, y: p.y, to: { map: 'overworld', x: FOREST_OUT9A.x, y: FOREST_OUT9A.y, dir: 'down' } });
}
m.links.push({ x: P.south[1].x, y: P.south[1].y, to: 'overworld' });
m.warps.push({ x: P.north.x, y: P.north.y, to: { map: C9A_MAP.crater, x: CRATER_POS.enter.x + 0.5, y: CRATER_POS.enter.y + 0.5, dir: 'up' } });
m.links.push({ x: P.north.x, y: P.north.y, to: C9A_MAP.crater });

P.shards.forEach((p, i) => {
const f = c9aShard(i + 1);
m.gates.push({ x: p.x, y: p.y, closed: T.C9A_SHARD, open: T.FOREST_FLOOR, levels: [[C9A.child, T.FOREST_FLOOR], [f, T.FOREST_FLOOR]] });
m.actions.push({ x: p.x, y: p.y, script: `c9a_shard${i + 1}`, show: { not: [f, C9A.child] } });
});

P.chests.forEach((p, i) => m.chests.push({ id: C9A_CHEST_IDS.forest[i], x: p.x, y: p.y, ...chestItem9a.get(C9A_CHEST_IDS.forest[i]) }));

m.triggers.push({ id: 'c9a_forest_in', x: P.arrive.x - 3, y: P.arrive.y - 3, w: 7, h: 5, script: 'c9a_forest_in', show: { not: [C9A_FOREST_IN, C9A.child] } });

const safe = [[P.arrive, 5], [P.north, 3], [P.clearing, 5]];
m.zoneAt = (x, y) => (safe.some(([p, r]) => Math.abs(x - p.x) <= r && Math.abs(y - p.y) <= r) ? 'safe:gate' : C9A_TABLE.forest);
m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
return m;
}

function distSeg(px, py, ax, ay, bx, by) {
const dx = bx - ax, dy = by - ay;
const l2 = dx * dx + dy * dy || 1;
const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}


const CRATER_LEGEND = {
T: T.TREE, P: T.PINE, '.': T.FOREST_FLOOR, ',': T.FLOWERS, r: T.C9A_RIM, c: T.C9A_CRATER, '*': T.C9A_STARROCK, n: T.FOREST_FLOOR, $: T.C9A_CRATER, E: T.FOREST_FLOOR,
};

export const CRAFTS9A = [
{ id: 'c9a_inn', name: '宿屋のミルテ', sprite: 'woman', script: 'c9a_inn' },
{ id: 'c9a_shop', name: '道具屋のトトン', sprite: 'merchant', script: 'c9a_shop' },
{ id: 'c9a_buyer', name: 'かけら買いのスズ', sprite: 'c9a_buyer', script: 'c9a_buyer' },
];
export function buildC9aCrater() {
const rows = CRATER;
const w = rows[0].length;
if (rows.some((r) => r.length !== w)) throw new Error('窪地の大きさ');
const t = parseRows16(rows, CRATER_LEGEND);
const P = CRATER_POS;
const m = {
id: C9A_MAP.crater, name: '流れ星の窪地', kind: 'dungeon', bgm: C9A_TRACKS.child, dark: false, theme: 'c9a_forest', bg2d: '#0e1a10',
sky3d: { bg: '#0e1a10', fog: 0x1a2a1a },
w: t.w, h: t.h, tiles: t.tiles, gates: [],
npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [],
areaName: () => '流れ星の窪地',
spawnCounts: {},
zoneAt: () => 'safe:rest',
};
const cells = (ch) => { const out = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) out.push({ x, y }); })); return out; };
const E = cells('E')[0];
const out = FOREST_POS9A.north;
m.warps.push({ x: E.x, y: E.y, to: { map: C9A_MAP.forest, x: out.x + 0.5, y: out.y + 1.5, dir: 'down' } });
m.links.push({ x: E.x, y: E.y, to: C9A_MAP.forest });

m.npcs.push(npc('c9a_spica_npc', '光る子ども', [P.child.x, P.child.y], 'c9a_spica', 'c9a_child_event', { show: { not: [C9A.child] } }));
m.actions.push({ x: P.rock.x, y: P.rock.y, script: 'c9a_starrock' });

const S = P.scene;
m.triggers.push({ id: 'c9a_child_event', x: S.x, y: S.y, w: S.w, h: S.h, script: 'c9a_child_event', show: { not: [C9A.trio] } });

const C = P.craft;
m.triggers.push({ id: 'c9a_crafts', x: C.x, y: C.y, w: C.w, h: C.h, script: 'c9a_crafts', show: { all: [C9A.fork], not: [C9A.act1] } });

cells('n').forEach((p, i) => {
m.gates.push({ x: p.x, y: p.y, closed: T.FOREST_FLOOR, open: T.C9A_TENT, flag: C9A.act1 });
const c = CRAFTS9A[i];
m.npcs.push(npc(c.id, c.name, [p.x + 1, p.y], c.sprite, c.script, { show: { all: [C9A.act1] }, dir: 'down' })); // テントの 右どなり（テントが かくれない）
});

const H = cells('$')[0];
m.chests.push({ id: C9A_CHEST_IDS.fork, x: H.x, y: H.y, show: { all: [C9A_FORK_RING] }, ...chestItem9a.get(C9A_CHEST_IDS.fork) });

const glints = [];
rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'c' && ((x * 7 + y * 13) % 9 === 0)) glints.push([x, y]); }));
m.c9aCrater = { cx: P.rock.x + 0.5, cy: P.rock.y + 0.6, r: 7.5, glints, rock: P.rock };
m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
return m;
}
