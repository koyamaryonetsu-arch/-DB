






import { T } from '../tiles.js?v=9cac4326539a';
import { npc } from './npc.js?v=9cac4326539a';
import { parseRows16 } from './past.js?v=9cac4326539a';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=9cac4326539a';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=9cac4326539a';
import { swapMedalId } from '../data/chest-swap.js?v=9cac4326539a';
import { SEA_PLACES } from './ch2.js?v=9cac4326539a';
import { SHOPS } from '../data/shops.js?v=9cac4326539a';
import { C13A_TOWN_ARMS, C13A_TOWN_TOOLS } from '../data/items-c13a.js?v=9cac4326539a';
import { attachWorkQuests15, WQ15 } from './work-quests15.js?v=9cac4326539a';
import { PART4_C13A_OPEN, C13A, C13A_ACT0, C13A_TRACKS, C13A_TABLE, C13A_BOSS_ART } from './c13a-flags.js?v=9cac4326539a';
import {
C13A_MAP, C13A_MAP_IDS, C13A_STORE_MAPS, C13A_MARK, C13A_CAPITAL, C13A_KING, C13A_BOSS, C13A_SNACK_NAME, C13A_HOST, C13A_CHIEF,
C13A_TOWN_NAME, C13A_ROAD_NAME, C13A_VILLAGE_NAME, C13A_STORE_NAME, C13A_FOREST_NAME, C13A_CAVE_NAME,
} from './c13a-names.js?v=9cac4326539a';
import {
CAPITAL_EAST13A, CAPITAL_BACK13A, CAPITAL_GUARD13A, ROAD_ROWS13A, ROAD_POS13A, TOWN_BLOCK13A, VILLAGE_BLOCK13A, TOWN_ROWS13A, TOWN_POS13A,
VILLAGE_ROWS13A, VILLAGE_POS13A, STORE_ROWS13A, STORE_POS13A, CAVE_ROWS13A, CAVE_POS13A,
} from './c13a-rows.js?v=9cac4326539a';

export const CH13A_MAPS = [...C13A_MAP_IDS];

export const C13A_GATE_FLAG = PART4_C13A_OPEN ? C13A_ACT0 : C13A.start;



export const C13A_CHESTS = {
c13a_r1: { gold: 12000 }, // 実りの道 森の 南
c13a_r2: { item: 'land_shard', n: 6 }, // 実りの道 村への 道の 東
c13a_v1: { item: 'star_sand', n: 6 }, // ワラビ村 北東
c13a_s1: { item: 'silver_shard', n: 10 }, // 大食料庫 地下1階 北東
c13a_s2: { gold: 12000 }, // 地下1階 西
c13a_s3: { item: 'star_shard', n: 6 }, // 地下2階 北西
c13a_s4: { gold: 12500 }, // 地下2階 南東
c13a_s5: { item: 'land_shard', n: 7 }, // 地下3階 北東
c13a_s6: { gold: 13000 }, // 地下3階 南西
c13a_c1: { medal: true }, // 森の 洞窟 北西（ごちそうの 山の そば）
c13a_c2: { item: 'silver_shard', n: 12 }, // 洞窟 東
c13a_c3: { gold: 13500 }, // 洞窟 南西
};
export const C13A_CHEST_LIST = Object.keys(C13A_CHESTS);
const CHEST_ORDER = {
[C13A_MAP.road]: ['c13a_r1', 'c13a_r2'],
[C13A_MAP.village]: ['c13a_v1'],
[C13A_MAP.store1]: ['c13a_s1', 'c13a_s2'],
[C13A_MAP.store2]: ['c13a_s3', 'c13a_s4'],
[C13A_MAP.store3]: ['c13a_s5', 'c13a_s6'],
[C13A_MAP.cave]: ['c13a_c1', 'c13a_c2', 'c13a_c3'],
};
function chestOf(id, mapId, x, y) {
const c = C13A_CHESTS[id];
if (c.medal) {
const medal = swapMedalId(id);
if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
return { id, x, y, item: 'small_medal', medal };
}
return { id, x, y, ...c };
}
export const cells13a = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
const ids = CHEST_ORDER[m.id] || [];
cells13a(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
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
areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c13a', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const AFTER = { all: [C13A.act1] }; // 場面 5 の あと
const BEFORE = { not: [C13A.act1] };


const ROAD_LEGEND = {
M: T.MOUNTAIN, '.': T.GRASS, ',': T.FLOWERS, '"': T.TALLGRASS, T: T.TREE, R: T.ROCK, '=': T.DIRT, w: T.C13A_WHEAT, c: T.GRASS,
'#': T.WALL_STONE, W: T.WALL_WOOD, ':': T.STONE_PATH, G: T.C13A_GATE_SHUT, V: T.HEDGE, v: T.C13A_THORN,
};
const ROAD_WALK = new Set(['.', ',', '"', '=', 'w', 'c']);
function buildRoad() {
const rows = ROAD_ROWS13A;
const t = parseRows16(rows, ROAD_LEGEND);
const m = base(C13A_MAP.road, C13A_ROAD_NAME, 'field', t, { bgm: C13A_TRACKS.road, ground: T.GRASS });
const P = ROAD_POS13A;
for (const p of P.west) warp(m, p, C13A_CAPITAL, { x: CAPITAL_BACK13A.x, y: p.y - 1 }, 'left');
for (const p of P.town) warp(m, p, C13A_MAP.town, TOWN_POS13A.arrive, 'right');

for (const p of P.south) {
m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13A.act1 });
warp(m, p, C13A_MAP.town, TOWN_POS13A.southIn, 'up', AFTER);
m.actions.push({ x: p.x, y: p.y, script: 'c13a_south_gate', show: BEFORE });
}
for (const p of P.villageN) warp(m, p, C13A_MAP.village, VILLAGE_POS13A.arriveN, 'down');
for (const p of P.villageE) warp(m, p, C13A_MAP.village, VILLAGE_POS13A.arriveE, 'left');

for (const p of P.cave) {
m.gates.push({ x: p.x, y: p.y, open: T.CAVE_ENTRANCE, flag: C13A.snack });
warp(m, p, C13A_MAP.cave, CAVE_POS13A.arrive, 'up', { all: [C13A.snack] });
m.actions.push({ x: p.x, y: p.y, script: 'c13a_thorn', show: { not: [C13A.snack] } });
}
putChests(m, rows);
const B = TOWN_BLOCK13A, V = VILLAGE_BLOCK13A;
m.labels = [
{ name: C13A_TOWN_NAME, x: B.x0, y: B.y0, w: B.x1 - B.x0 + 1, h: B.y1 - B.y0 + 1 },
{ name: C13A_VILLAGE_NAME, x: V.x0, y: V.y0, w: V.x1 - V.x0 + 1, h: V.y1 - V.y0 + 1 },
{ name: C13A_FOREST_NAME, x: 8, y: 2, w: 31, h: 9 },
];
m.areaName = (x, y) => {
const tx = Math.floor(x), ty = Math.floor(y);
if (tx >= B.x0 - 1 && ty >= B.y0 && ty <= B.y1) return C13A_TOWN_NAME;
if (tx >= V.x0 && tx <= V.x1 + 1 && ty >= V.y0) return C13A_VILLAGE_NAME;
if (ty <= 10 && tx >= 8 && tx <= 38) return C13A_FOREST_NAME;
return C13A_ROAD_NAME;
};

const quiet = [P.arrive, ...P.west, ...P.town, P.townBack, ...P.south, P.southBack, ...P.villageN, P.villageNBack, ...P.villageE, P.villageEBack, ...P.cave, P.caveBack];
m.zoneAt = (x, y) => (ROAD_WALK.has(at(rows)(x, y)) && x > 3 && !near(quiet, x, y, 3) ? tableOr(C13A_TABLE.road, 'safe:wait') : 'safe:c13a');
if (ENCOUNTER_TABLES[C13A_TABLE.road]) m.spawnCounts = { [C13A_TABLE.road]: 10 };
return m;
}


const TOWN_LEGEND = { Z: T.C13A_THRONE, p: T.PILLAR, k: T.BOOKSHELF, w: T.C13A_WHEAT, S: T.C13A_STAGE, A: T.C13A_STALL, G: T.C13A_GATE_SHUT, F: T.FOUNTAIN };

export const C13A_SHOP = { arms: 'c13a_town_arms', tools: 'c13a_town_tools' };
if (!SHOPS[C13A_SHOP.arms]) {
SHOPS[C13A_SHOP.arms] = { name: 'ハーベスタの武器と防具の店', kind: 'arms', keeper: '店のあるじ', hello: 'いらっしゃい！\n収穫まつりの、特売だよ！', items: [...C13A_TOWN_ARMS] };
}
if (!SHOPS[C13A_SHOP.tools]) {
SHOPS[C13A_SHOP.tools] = { name: 'ハーベスタの道具屋', kind: 'item', keeper: '道具屋のおばさん', hello: 'いらっしゃい。\n旅の、お弁当も、あるよ。', items: [...C13A_TOWN_TOOLS] };
}

export const TOWN_FOLK13A = [['c13a_tfolk1', '麦畑のおじさん', 'farmer'], ['c13a_tfolk2', '町の子ども', 'boy'], ['c13a_tfolk3', 'くだもの売り', 'woman'],
['c13a_tfolk4', '旅の吟遊詩人', 'sage'], ['c13a_tfolk5', 'まつりの見物人', 'oldman'], ['c13a_tfolk6', '町のむすめ', 'girl']];
export const STALL_FOLK13A = [['c13a_stall1', 'やき肉の屋台', 'cook'], ['c13a_stall2', 'くだものの屋台', 'woman'], ['c13a_stall3', 'パンの屋台', 'cook'], ['c13a_stall4', 'スープの屋台', 'maid']];

export const GUEST_FOLK13A = [['c13a_vguest1', 'ワラビ村の子ども', 'boy'], ['c13a_vguest2', 'ワラビ村の子ども', 'girl'], ['c13a_vguest3', 'ワラビ村のおばさん', 'woman'], ['c13a_vguest4', C13A_CHIEF, 'mayor']];
function buildTown() {
const rows = TOWN_ROWS13A;
const t = parseRows16(rows, TOWN_LEGEND);
const m = base(C13A_MAP.town, C13A_TOWN_NAME, 'town', t, { bgm: C13A_TRACKS.town });
const P = TOWN_POS13A;
for (const p of P.gate) warp(m, p, C13A_MAP.road, ROAD_POS13A.townBack, 'left');

for (const p of P.south) {
m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13A.act1 });
warp(m, p, C13A_MAP.road, ROAD_POS13A.southBack, 'down', AFTER);
m.actions.push({ x: p.x, y: p.y, script: 'c13a_south_gate', show: BEFORE });
}

for (const p of P.storeDoor) {
m.gates.push({ x: p.x, y: p.y, open: T.DOOR, flag: C13A.king });
m.actions.push({ x: p.x, y: p.y, script: 'c13a_store_door', show: { not: [C13A.king] } });
}
for (const p of P.storeDown) warp(m, p, C13A_MAP.store1, STORE_POS13A[0].arrive, 'down');

m.npcs.push(npc('c13a_king', C13A_KING, [P.king.x + 1, P.king.y], 'c13a_king', 'c13a_king', { dir: 'down' }));
P.guards.forEach((g, i) => m.npcs.push(npc(`c13a_guard${i + 1}`, '城の兵士', [g.x, g.y], 'palace_guard', `c13a_guard${i < 2 ? 1 : 2}`, { dir: 'down' })));
m.npcs.push(npc('c13a_host', C13A_HOST, [P.host.x + 1, P.host.y], 'c13a_host', 'c13a_host', { dir: 'down' }));
m.npcs.push(npc('c13a_store_guard', '食料庫の番人', [P.storeGuard.x, P.storeGuard.y], 'guard', 'c13a_store_guard', { dir: 'down' }));
m.npcs.push(npc('c13a_south_guard', '大門の番兵', [P.southGuard.x, P.southGuard.y], 'palace_guard', 'c13a_south_guard', { dir: 'down', show: BEFORE }));
m.npcs.push(npc('c13a_arms', '店のあるじ', [P.arms.x, P.arms.y], 'merchant', 'c13a_arms', { dir: 'down' }));
m.npcs.push(npc('c13a_tools', '道具屋のおばさん', [P.tools.x, P.tools.y], 'woman', 'c13a_tools', { dir: 'down' }));
m.npcs.push(npc('c13a_inn', '宿屋のおかみ', [P.inn.x, P.inn.y], 'woman', 'c13a_inn', { dir: 'down' }));
m.npcs.push(npc('c13a_baker', 'パン屋のおじさん', [P.baker.x, P.baker.y], 'cook', 'c13a_baker', { dir: 'down' }));
STALL_FOLK13A.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [P.stalls[i].x, P.stalls[i].y], sprite, id, { dir: i < 2 ? (i ? 'left' : 'right') : 'up' })));
TOWN_FOLK13A.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [P.folks[i].x, P.folks[i].y], sprite, id, { dir: 'down', wander: 0 })));

GUEST_FOLK13A.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [P.guests[i].x, P.guests[i].y], sprite, id, { dir: 'down', show: AFTER })));
m.npcs.push(npc('c13a_grincho_town', C13A_BOSS, [P.grincho.x + 0.5, P.grincho.y], C13A_BOSS_ART, 'c13a_grincho_town', { dir: 'down', show: AFTER }));
m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));

trig(m, 'c13a_start_event', P.scene, { all: [C13A_ACT0], not: [C13A.start] });
trig(m, 'c13a_king_event', P.kingScene, { all: [C13A.festa], not: [C13A.king] });
trig(m, 'c13a_share_event', P.plaza, { all: [C13A.grincho], not: [C13A.act1] });
return m;
}


const VILLAGE_LEGEND = { d: T.C13A_FIELD_DRY, c: T.GRASS };

export const VILLAGE_FOLK13A = [['c13a_vfolk1', 'おなかをすかせた子ども', 'boy'], ['c13a_vfolk2', 'おなかをすかせた子ども', 'girl'],
['c13a_vfolk3', 'ワラビ村のおばさん', 'woman'], ['c13a_vfolk4', 'ワラビ村のおじいさん', 'oldman']];
function buildVillage() {
const rows = VILLAGE_ROWS13A;
const t = parseRows16(rows, VILLAGE_LEGEND);
const m = base(C13A_MAP.village, C13A_VILLAGE_NAME, 'town', t, { bgm: C13A_TRACKS.town });
const P = VILLAGE_POS13A;
for (const p of P.north) warp(m, p, C13A_MAP.road, ROAD_POS13A.villageNBack, 'up');
for (const p of P.east) warp(m, p, C13A_MAP.road, ROAD_POS13A.villageEBack, 'right');
putChests(m, rows);

for (const q of cells13a(rows, 'd')) m.gates.push({ x: q.x, y: q.y, open: T.C13A_FIELD_RIPE, flag: WQ15.wfieldDone });
m.npcs.push(npc('c13a_chief', C13A_CHIEF, [P.chief.x, P.chief.y], 'mayor', 'c13a_chief', { dir: 'down' }));
const spots = [P.kids[0], P.kids[1], ...P.folks];
VILLAGE_FOLK13A.forEach(([id, name, sprite], i) => m.npcs.push(npc(id, name, [spots[i].x, spots[i].y], sprite, id,
{ dir: 'down', wander: 0, ...(i < 3 ? { show: BEFORE } : {}) })));
m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
return m;
}


const STORE_LEGEND = {
'#': T.C13A_STORE_WALL, '.': T.C13A_STORE_FLOOR, c: T.C13A_STORE_FLOOR, O: T.C13A_BARREL, o: T.C13A_JAR, b: T.C13A_BREAD,
'<': T.STAIRS_UP, '>': T.STAIRS_DOWN,
};
const STORE_FLOORS = ['地下1階', '地下2階', '地下3階　つまみ食いの部屋'];
export function C13A_STORE_MAP(n) { return C13A_STORE_MAPS[n - 1]; }
function buildStore(n) {
const rows = STORE_ROWS13A[n - 1];
const t = parseRows16(rows, STORE_LEGEND);
const m = base(C13A_STORE_MAP(n), `${C13A_STORE_NAME}　${STORE_FLOORS[n - 1]}`, 'dungeon', t, { bgm: C13A_TRACKS.store, indoor: true, bg2d: '#1a140c', c13aStore: n });
const P = STORE_POS13A[n - 1];

for (const u of P.up) {
if (n === 1) warp(m, u, C13A_MAP.town, TOWN_POS13A.storeBack, 'down');
else warp(m, u, C13A_STORE_MAP(n - 1), STORE_POS13A[n - 2].back, 'down');
}
for (const d of P.down) warp(m, d, C13A_STORE_MAP(n + 1), STORE_POS13A[n].arrive, 'down');
putChests(m, rows);

for (const [ch, id] of [['O', 'c13a_barrel'], ['o', 'c13a_jar'], ['b', 'c13a_bread']]) for (const q of cells13a(rows, ch)) m.actions.push({ x: q.x, y: q.y, script: id });

if (n === 1) trig(m, 'c13a_inside_event', { x: P.arrive.x, y: P.arrive.y, w: 4, h: 2 }, { all: [C13A.king], not: [C13A_MARK.inside] });

if (P.snack) {
m.npcs.push(npc('c13a_imps', C13A_SNACK_NAME, [P.snack.x + 1, P.snack.y], 'c13a_imps', 'c13a_snack_event', { big: true, show: { all: [C13A.king], not: [C13A.snack] } }));
trig(m, 'c13a_snack_event', P.scene, { all: [C13A.king], not: [C13A.snack] });
}

const quiet = [...P.up, ...P.down, P.arrive, P.back];
const R = P.room;
const inRoom = R ? (x, y) => x >= R.x0 && x <= R.x1 && y >= R.y0 && y <= R.y1 : () => false;
m.zoneAt = (x, y) => (at(rows)(x, y) === '.' && !inRoom(x, y) && !near(quiet, x, y, 2) ? tableOr(C13A_TABLE.store, 'safe:wait') : 'safe:c13a');
if (ENCOUNTER_TABLES[C13A_TABLE.store]) m.spawnCounts = { [C13A_TABLE.store]: 3 };
return m;
}


const CAVE_LEGEND = { '#': T.C13A_CAVE_WALL, '.': T.C13A_CAVE_FLOOR, c: T.C13A_CAVE_FLOOR, F: T.C13A_FEAST, '>': T.STAIRS_DOWN };
function buildCave() {
const rows = CAVE_ROWS13A;
const t = parseRows16(rows, CAVE_LEGEND);
const m = base(C13A_MAP.cave, C13A_CAVE_NAME, 'dungeon', t, { bgm: C13A_TRACKS.cave, indoor: true, bg2d: '#14100a' });
const P = CAVE_POS13A;
for (const p of P.out) warp(m, p, C13A_MAP.road, ROAD_POS13A.caveBack, 'down');
putChests(m, rows);
for (const q of cells13a(rows, 'F')) m.actions.push({ x: q.x, y: q.y, script: 'c13a_feast' });
m.npcs.push(npc('c13a_grincho', C13A_BOSS, [P.boss.x + 1, P.boss.y], C13A_BOSS_ART, 'c13a_grincho_event', { big: true, show: { all: [C13A.snack], not: [C13A.grincho] } }));
trig(m, 'c13a_grincho_event', P.scene, { all: [C13A.snack], not: [C13A.grincho] });

const quiet = [...P.out, P.arrive];
m.zoneAt = (x, y) => (at(rows)(x, y) === '.' && y >= 10 && !near(quiet, x, y, 2) ? tableOr(C13A_TABLE.cave, 'safe:wait') : 'safe:c13a');
if (ENCOUNTER_TABLES[C13A_TABLE.cave]) m.spawnCounts = { [C13A_TABLE.cave]: 3 };
return m;
}


function attachCapital(maps) {
const m = maps[C13A_CAPITAL];
if (!m) return;
for (const p of CAPITAL_EAST13A) {
m.gates.push({ x: p.x, y: p.y, open: T.STONE_PATH, flag: C13A_GATE_FLAG });
warp(m, p, C13A_MAP.road, { x: ROAD_POS13A.arrive.x, y: p.y + 1 }, 'right', { all: [C13A_GATE_FLAG] });
}
m.npcs.push(npc('c13a_east_guard', '東の門の番兵', [CAPITAL_GUARD13A.x, CAPITAL_GUARD13A.y], 'palace_guard', 'c13a_east_guard', { dir: 'down', show: { all: [C13A_GATE_FLAG] } }));
finish(m);
}

export function attachC13a(maps) {
const built = [buildRoad(), buildTown(), buildVillage(), ...[1, 2, 3].map(buildStore), buildCave()];
for (const m of built) {
finish(m);
maps[m.id] = m;
}
attachCapital(maps);

SEA_PLACES[C13A_MAP.town] = { name: C13A_TOWN_NAME, map: C13A_MAP.town, x: TOWN_POS13A.arrive.x + 1, y: TOWN_POS13A.arrive.y, rect: [0, 11, 40, 21], need: C13A.start };

attachWorkQuests15(maps);
}
export { C13A_MAP };
