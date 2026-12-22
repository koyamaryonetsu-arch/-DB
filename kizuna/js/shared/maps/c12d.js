







import { T } from '../tiles.js?v=d0c8a3112ff6';
import { npc } from './npc.js?v=d0c8a3112ff6';
import { parseRows16 } from './past.js?v=d0c8a3112ff6';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=d0c8a3112ff6';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=d0c8a3112ff6';
import { swapMedalId } from '../data/chest-swap.js?v=d0c8a3112ff6';
import { SEA_PLACES } from './ch2.js?v=d0c8a3112ff6';
import { attachWorkQuests14 } from './work-quests14.js?v=d0c8a3112ff6';
import { C12D, C12D_ACT0, C12D_TRACKS, C12D_TABLE } from './c12d-flags.js?v=d0c8a3112ff6';
import {
C12D_MAP, C12D_MAP_IDS, C12D_MT_MAPS, C12D_MARK, C12D_CAPITAL, C12D_FIELD, C12D_VILLAGE, C12D_CONTROL,
C12D_DRAGON, C12D_ROBO_NAME, C12D_MT_NAME, C12D_LAKE_NAME, C12D_OLDROOM_NAME,
} from './c12d-names.js?v=d0c8a3112ff6';
import {
OLDROOM_ROWS12D, OLDROOM_POS12D, CASTLE_STAIRS12D, CASTLE_BACK12D, PLAZA12D, PROMISE_STONE12D, FIELD_CAVE12D, FIELD_BACK12D,
MT_ROWS12D, MT_POS12D, LAKE_ROWS12D, LAKE_POS12D,
} from './c12d-rows.js?v=d0c8a3112ff6';
import { CAPITAL_POS12C } from './c12c-rows.js?v=d0c8a3112ff6';

export const CH12D_MAPS = [...C12D_MAP_IDS];



export const C12D_CHESTS = {
c12d_o1: { gold: 11000 }, // 城の 古い 部屋
c12d_m1: { item: 'silver_shard', n: 10 }, // 山 1階 北西
c12d_m2: { gold: 11000 }, // 1階 南東
c12d_m3: { item: 'star_sand', n: 6 }, // 2階 北西（滝の 西）
c12d_m4: { item: 'land_shard', n: 6 }, // 2階 北東（滝の 東）
c12d_m5: { gold: 11500 }, // 3階 北東
c12d_m6: { item: 'star_shard', n: 6 }, // 3階 南西
c12d_m7: { medal: true }, // 4階 北西
c12d_m8: { gold: 12000 }, // 4階 南西
c12d_l1: { item: 'silver_shard', n: 12 }, // みなもと湖の 東の 岸
};
export const C12D_CHEST_LIST = Object.keys(C12D_CHESTS);
const CHEST_ORDER = {
[C12D_MAP.oldroom]: ['c12d_o1'],
[C12D_MAP.mt1]: ['c12d_m1', 'c12d_m2'],
[C12D_MAP.mt2]: ['c12d_m3', 'c12d_m4'],
[C12D_MAP.mt3]: ['c12d_m5', 'c12d_m6'],
[C12D_MAP.mt4]: ['c12d_m7', 'c12d_m8'],
[C12D_MAP.lake]: ['c12d_l1'],
};
function chestOf(id, mapId, x, y) {
const c = C12D_CHESTS[id];
if (c.medal) {
const medal = swapMedalId(id);
if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
return { id, x, y, item: 'small_medal', medal };
}
return { id, x, y, ...c };
}
export const cells12d = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
const ids = CHEST_ORDER[m.id] || [];
cells12d(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
}

const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const warp = (m, from, map, to, dir, show) => {
m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
(m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const base = (id, name, kind, t, extra) => ({
id, name, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c12d', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };


const OLDROOM_LEGEND = { '#': T.WALL_STONE, '+': T.FLOOR_STONE, '.': T.FLOOR_STONE, c: T.FLOOR_STONE, k: T.BOOKSHELF, M: T.C12D_MURAL, t: T.TABLE, x: T.CRATE };
function buildOldroom() {
const rows = OLDROOM_ROWS12D;
const t = parseRows16(rows, OLDROOM_LEGEND);
const m = base(C12D_MAP.oldroom, C12D_OLDROOM_NAME, 'town', t, { bgm: C12D_TRACKS.capital, indoor: true, bg2d: '#1a1610' });
const P = OLDROOM_POS12D;
for (const u of P.up) warp(m, u, C12D_CAPITAL, CASTLE_BACK12D, 'down');
putChests(m, rows);
for (const q of P.mural) m.actions.push({ x: q.x, y: q.y, script: 'c12d_mural' });
for (const q of P.books) m.actions.push({ x: q.x, y: q.y, script: 'c12d_oldbook' });
trig(m, 'c12d_secret_event', P.scene, { all: [C12D.start], not: [C12D.secret] });
return m;
}


const MT_LEGEND = {
'#': T.C12D_ROCK_WALL, '.': T.C12D_ROCK_FLOOR, c: T.C12D_ROCK_FLOOR, '~': T.CAVE_WATER, '=': T.CAVE_BRIDGE, s: T.CAVE_WATER,
F: T.C12D_FALL, f: T.C12D_FALL_BACK, H: T.C12D_HANDLE, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN,
};
const MT_NAMES = ['1階　ふもとの洞窟', '2階　滝の洞窟', '3階　大きな部屋', '4階　水の流れる道'];
export function C12D_MT_MAP(n) { return C12D_MT_MAPS[n - 1]; }
function buildMt(n) {
const rows = MT_ROWS12D[n - 1];
const t = parseRows16(rows, MT_LEGEND);
const id = C12D_MT_MAP(n);
const m = base(id, `${C12D_MT_NAME}　${MT_NAMES[n - 1]}`, 'dungeon', t, { bgm: C12D_TRACKS.mt, indoor: true, bg2d: '#10161c', c12dMt: n });
const P = MT_POS12D[n - 1];

for (const d of P.down) {
if (n === 1) warp(m, d, C12D_FIELD, FIELD_BACK12D, 'down');
else warp(m, d, C12D_MT_MAP(n - 1), MT_POS12D[n - 2].back, 'down');
}
for (const u of P.up) {
if (n === 4) warp(m, u, C12D_MAP.lake, LAKE_POS12D.arrive, 'up');
else warp(m, u, C12D_MT_MAP(n + 1), MT_POS12D[n].arrive, 'up');
}
putChests(m, rows);

if (P.handle) {
const f = C12D_MARK[P.handle.mark];
m.gates.push({ x: P.handle.x, y: P.handle.y, open: T.C12D_HANDLE_ON, flag: f });
for (const g of cells12d(rows, 's')) {
m.gates.push({ x: g.x, y: g.y, open: T.C12D_STEP_STONE, flag: f });
m.actions.push({ x: g.x, y: g.y, script: 'c12d_stream', show: { not: [f] } });
}
m.actions.push({ x: P.handle.x, y: P.handle.y, script: `c12d_handle${n}` });
}

if (n === 1) trig(m, 'c12d_inside_event', { x: P.arrive.x - 2, y: P.arrive.y - 1, w: 6, h: 2 }, { all: [C12D.secret], not: [C12D_MARK.inside] });

if (n === 2) for (const q of cells12d(rows, 'F')) m.actions.push({ x: q.x, y: q.y, script: 'c12d_fall' });

if (P.pocket) {
m.npcs.push(npc('c12d_robo', C12D_ROBO_NAME, [P.pocket.x + 0.5, P.pocket.y], 'c12d_robo', 'c12d_pocket_event', { big: true, show: { all: [C12D.secret], not: [C12D.pocket] } }));
trig(m, 'c12d_pocket_event', P.scene, { all: [C12D.secret], not: [C12D.pocket] });
}

const quiet = [...P.up, ...P.down, P.arrive, P.back, ...(P.handle ? [P.handle] : []), ...(P.pocket ? [P.pocket] : [])];
const inRoom = P.pocket ? (x, y) => x >= 5 && x <= 18 && y >= 5 && y <= 12 : () => false;
m.zoneAt = (x, y) => (at(rows)(x, y) === '.' && !inRoom(x, y) && !near(quiet, x, y, 2) ? tableOr(C12D_TABLE.mt, 'safe:wait') : 'safe:c12d');
if (ENCOUNTER_TABLES[C12D_TABLE.mt]) m.spawnCounts = { [C12D_TABLE.mt]: 3 };
return m;
}


const LAKE_LEGEND = { M: T.MOUNTAIN, '.': T.GRASS, T: T.TREE, R: T.ROCK, L: T.WATER, l: T.C12D_LAKE_LOW, c: T.GRASS, '>': T.STAIRS_DOWN };
function buildLake() {
const rows = LAKE_ROWS12D;
const t = parseRows16(rows, LAKE_LEGEND);
const m = base(C12D_MAP.lake, C12D_LAKE_NAME, 'field', t, { bgm: C12D_TRACKS.lake, ground: T.GRASS });
const P = LAKE_POS12D;
for (const d of P.down) warp(m, d, C12D_MT_MAP(4), MT_POS12D[3].back, 'down');
putChests(m, rows);

for (const q of cells12d(rows, 'l')) m.gates.push({ x: q.x, y: q.y, open: T.WATER, flag: C12D.share });

m.npcs.push(npc('c12d_dragon', C12D_DRAGON, [P.dragon.x + 0.5, P.dragon.y], 'c12d_dragon', 'c12d_gabryu_event', { big: true, show: { not: [C12D.gabryu] } }));
m.npcs.push(npc('c12d_dragon_sleep', C12D_DRAGON, [P.dragon.x + 0.5, P.dragon.y], 'c12d_dragon_sleep', 'c12d_dragon_sleep', { big: true, show: { all: [C12D.gabryu] } }));
trig(m, 'c12d_gabryu_event', P.scene, { all: [C12D.secret], not: [C12D.gabryu] });
trig(m, 'c12d_share_event', P.scene, { all: [C12D.gabryu], not: [C12D.share] });
m.labels = [{ name: C12D_LAKE_NAME, x: 4, y: 3, w: 24, h: 9 }];

const quiet = [...P.down, P.arrive];
m.zoneAt = (x, y) => (at(rows)(x, y) === '.' && y >= 14 && !near(quiet, x, y, 3) ? tableOr(C12D_TABLE.lake, 'safe:wait') : 'safe:c12d');
if (ENCOUNTER_TABLES[C12D_TABLE.lake]) m.spawnCounts = { [C12D_TABLE.lake]: 4 };
return m;
}
export const lakeLowCells12d = () => cells12d(LAKE_ROWS12D, 'l');


function attachCapital(maps) {
const m = maps[C12D_CAPITAL];
if (!m) return;

for (const p of CASTLE_STAIRS12D) {
m.gates.push({ x: p.x, y: p.y, open: T.STAIRS_DOWN, flag: C12D.start });
warp(m, p, C12D_MAP.oldroom, OLDROOM_POS12D.arrive, 'up', { all: [C12D.start] });
}

trig(m, 'c12d_angry_event', CAPITAL_POS12C.kingScene, { all: [C12D_ACT0], not: [C12D.start] });
trig(m, 'c12d_promise_event', PLAZA12D, { all: [C12D.share], not: [C12D.act4] });

for (const p of PROMISE_STONE12D) {
m.gates.push({ x: p.x, y: p.y, open: T.C12D_PROMISE, flag: C12D.act4 });
m.actions.push({ x: p.x, y: p.y, script: 'c12d_stone', show: { all: [C12D.act4] } });
}

const M = CAPITAL_POS12C.mio;
m.npcs.push(npc('c12d_mio', 'ミオ', [M.x, M.y], 'c12c_mio', 'c12d_mio', { dir: 'down', show: { all: [C12D.act4] } }));
finish(m);
}
function attachField(maps) {
const m = maps[C12D_FIELD];
if (!m) return;

for (const p of FIELD_CAVE12D) {
m.gates.push({ x: p.x, y: p.y, open: T.C12D_CAVE_MOUTH, flag: C12D.secret });
warp(m, p, C12D_MT_MAP(1), MT_POS12D[0].arrive, 'up', { all: [C12D.secret] });
}
m.labels = [...(m.labels || []), { name: C12D_MT_NAME, x: 18, y: 8, w: 8, h: 4 }];
finish(m);
}
function attachVillage(maps) {
const m = maps[C12D_VILLAGE];
if (!m) return;

const mio = m.npcs.find((n) => n.id === 'c12c_mio_v');
if (mio) mio.show = { ...(mio.show || {}), all: [...(mio.show?.all || [])], not: [...(mio.show?.not || []), C12D.act4] };
}
function attachControl(maps) {
const m = maps[C12D_CONTROL];
if (!m) return;

m.npcs.push(npc('c12d_doctor', 'ドクター・ワイダム', [10, 4], 'c12c_doctor', 'c12d_doctor', { dir: 'down', show: { all: [C12D.act4] } }));
}

export function attachC12d(maps) {
const built = [buildOldroom(), ...[1, 2, 3, 4].map(buildMt), buildLake()];
for (const m of built) {
finish(m);
maps[m.id] = m;
}
attachCapital(maps);
attachField(maps);
attachVillage(maps);
attachControl(maps);

SEA_PLACES[C12D_MAP.lake] = { name: C12D_LAKE_NAME, map: C12D_MAP.lake, x: LAKE_POS12D.arrive.x, y: LAKE_POS12D.arrive.y - 2, rect: [0, 0, 32, 24], need: C12D.share };

attachWorkQuests14(maps);
}
export { C12D_MAP };
