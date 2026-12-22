









import { T, parseRows } from '../tiles.js?v=9507974a6014';
import { npc } from './npc.js?v=9507974a6014';
import { FEST_DECO } from './tower.js?v=9507974a6014';



export const TOP = { top: 'c5_top', nocto2: 'c5_nocto2', solitus: 'c5_solitus', clear: 'c5_clear' };

export const END_A = 'c5_end_a'; // エンディング: 影の城の てっぺん → クモイ地方の 空（大地の 守り星が 島々を ささえた）まで 見た
export const END_B = 'c5_end_b'; // エンディング: ハネノの 町（ノクトと ばあちゃん・ピピの 羽）まで 見た
export const FONT_FLAG = 'c5_ct_font'; // てっぺんの 星の いずみを 1回 使った（ことばが かわる だけ）


export const CASTLE_TOP_ID = 'castle_top';
export const CASTLE_TOP_NAME = '影の城　星のない広間';
const W = 25, H = 21;
const CX = 12;

const inHall = (x, y) => ((x - CX) / 10.6) ** 2 + ((y - 7.2) / 6.7) ** 2 <= 1;
export const TOP_POS = {
altar: { x: CX, y: 2 }, // 星のない 祭だん
nocto: { x: CX, y: 4 }, // ノクト（祭だんの 前。下を 向いている）
font: { x: 8, y: 16 }, // 入口の 小べやの 星の いずみ
down: { x: CX, y: 18 }, // 下りかいだん（12階へ）
pillars: [[6, 4], [18, 4], [3, 8], [21, 8], [7, 11], [17, 11]].map(([x, y]) => ({ x, y })),

trigger: { x: 1, y: 9, w: 23, h: 1 },

entry: { x: 7, y: 15, w: 11, h: 3 },
};

export const CASTLE_TOP_ARRIVE = { map: CASTLE_TOP_ID, x: CX + 0.5, y: 17.5, dir: 'up' };

const FALLBACK_DOWN = { map: 'kumoi', x: 44.5, y: 39.5, dir: 'down' };



export const TOP_LEGEND = {
v: T.MEM_VOID, '.': T.STARLESS_FLOOR, O: T.PILLAR, T: T.STARLESS_ALTAR, '#': T.CAVE_WALL, '>': T.STAIRS_DOWN, F: T.STAR_FONT,
};
function buildRows() {
const g = Array.from({ length: H }, () => Array(W).fill('v'));
for (let y = 0; y <= 13; y++) for (let x = 0; x < W; x++) if (inHall(x, y)) g[y][x] = '.';
for (const p of TOP_POS.pillars) g[p.y][p.x] = 'O';
g[TOP_POS.altar.y][TOP_POS.altar.x] = 'T';

for (let x = 6; x <= 18; x++) g[14][x] = x >= 10 && x <= 14 ? '.' : '#';
for (let y = 15; y <= 17; y++) for (let x = 6; x <= 18; x++) g[y][x] = x === 6 || x === 18 ? '#' : '.';
for (let x = 6; x <= 18; x++) { g[18][x] = '#'; g[19][x] = '#'; }
g[TOP_POS.down.y][TOP_POS.down.x] = '>';
g[TOP_POS.font.y][TOP_POS.font.x] = 'F';
return g.map((r) => r.join(''));
}
export const TOP_ROWS = buildRows();

const FLOOR_CELLS = [];
TOP_ROWS.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '.') FLOOR_CELLS.push({ x, y }); }));



export const TOP_NPCS = [
npc('nocto_top', 'ノクト', [TOP_POS.nocto.x, TOP_POS.nocto.y], 'nocto', 'c5_ct_nocto', { dir: 'down', show: { all: [TOP.top], not: [TOP.nocto2] } }),
];


function from12(maps) {
const m = maps.castle_12f;
if (!m) return null;
const w = (m.warps || []).find((q) => q?.to?.map === CASTLE_TOP_ID);
if (!w) return null;
const solid = (x, y) => {
if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true;
const t = m.tiles[y * m.w + x];
return t === T.VOID || t === T.CAVE_WALL || t === T.MEM_VOID || t === T.STAIRS_UP || t === T.STAIRS_DOWN || t === T.PILLAR;
};
for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
if (!solid(w.x + dx, w.y + dy)) return { map: m.id, x: w.x + dx + 0.5, y: w.y + dy + 0.5, dir: 'down' };
}
return { map: m.id, x: w.x + 0.5, y: w.y + 1.5, dir: 'down' };
}

function castleTopMap(down) {
const t = parseRows(TOP_ROWS, TOP_LEGEND);
const P = TOP_POS;
const m = {
id: CASTLE_TOP_ID, name: CASTLE_TOP_NAME, kind: 'dungeon', bgm: 'memory', dark: false, theme: 'ctop',
sky3d: { bg: '#05040a', fog: 0x05040a },
bg2d: '#05040a',
w: t.w, h: t.h, tiles: t.tiles, gates: [],
npcs: [...TOP_NPCS], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [],
areaName: () => CASTLE_TOP_NAME,
castleTop: true,

zoneAt: () => 'safe:top',
spawnCounts: {},

bgmAt: (x, y, night, has) => (has?.(TOP.solitus) ? 'ending5' : 'memory'),
};

m.warps.push({ x: P.down.x, y: P.down.y, to: down });

m.actions.push({ ...P.font, script: 'c5_ct_font' });
m.actions.push({ ...P.altar, script: 'c5_ct_altar' });

for (const c of FLOOR_CELLS) m.gates.push({ x: c.x, y: c.y, closed: T.STARLESS_FLOOR, open: T.SKY_FLOOR, flag: TOP.solitus });
m.gates.push({ x: P.altar.x, y: P.altar.y, closed: T.STARLESS_ALTAR, open: T.SHARD_ALTAR, flag: TOP.solitus });

m.triggers.push({ id: 'c5_ct_arrive', ...P.entry, script: 'c5_ct_arrive', show: { not: [TOP.top] } });
m.triggers.push({ id: 'c5_ct_nocto', ...P.trigger, script: 'c5_ct_nocto', show: { all: [TOP.top], not: [TOP.nocto2] } });
return m;
}





const notAfter = (n, f) => { n.show = { ...(n.show || {}), not: [...(n.show?.not || []), f] }; };
function addAfterClear(maps) {

for (const id of ['kumoi', 'hanono']) {
const m = maps[id];
if (m?.dusk) m.dusk = { ...m.dusk, until: TOP.solitus };
}
if (maps.kumoi?.bgmAt) {
const base = maps.kumoi.bgmAt;
maps.kumoi.bgmAt = (x, y, night, has) => (has?.(TOP.solitus) ? 'kumoi' : base(x, y, night, has));
}
const hn = maps.hanono;
if (hn) {
for (const n of hn.npcs) if (/^g_/.test(n.id) || n.id === 'pipi_home') notAfter(n, TOP.clear);
hn.npcs.push(npc('pipi_sky', 'ピピ', [40, 8], 'pipi_fly', 'c5_pipi', { dir: 'down', show: { all: [TOP.clear] } }));
}
const ow = maps.overworld;
if (ow) for (const [id, sprite, x, y] of FEST_DECO) ow.npcs.push(npc(`${id}_end`, '星祭りのかざり', [x, y], sprite, 'c5_fest_deco', { show: { all: [TOP.clear] } }));
}


export const CASTLE_TOP_MAPS = [CASTLE_TOP_ID];


export function attachCastleTop(maps) {
maps[CASTLE_TOP_ID] = castleTopMap(from12(maps) || FALLBACK_DOWN);
addAfterClear(maps);
}
