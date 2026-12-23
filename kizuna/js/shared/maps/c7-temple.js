














import { T } from '../tiles.js?v=920969a41edb';
import { npc } from './npc.js?v=920969a41edb';
import { parseRows16 } from './past.js?v=920969a41edb';
import { C7T_ROWS, C7T_W, C7T_H } from './c7-temple-rows.js?v=920969a41edb';
import {
C7, TF7, LEVER3, OPEN6, LETTER, LETTER_TEMPLE, WIN7, C7_FIELD, TEMPLE_OUT, c7tMapId, C7T_FLOORS, C7T_NOW_FLOORS, C7T_REST, C7T_BOSS_FLOOR,
} from './c7-flags.js?v=920969a41edb';

import { C7_TREASURE } from '../data/items-c7.js?v=920969a41edb';

export { c7tMapId, C7T_FLOORS, C7T_NOW_FLOORS, C7T_REST, C7T_BOSS_FLOOR };
export const C7T_PAST_MAPS = Array.from({ length: C7T_FLOORS }, (_, i) => c7tMapId(i + 1));
export const C7T_NOW_MAPS = Array.from({ length: C7T_NOW_FLOORS }, (_, i) => c7tMapId(i + 1, true));
export const C7T_MAPS = [...C7T_PAST_MAPS, ...C7T_NOW_MAPS];
export const c7tName = (n, now) => (now ? `かれた水の神殿　${n}階（今）` : `緑の水の神殿　${n}階`);



const BOTH = { p: T.PILLAR, i: T.TORCH, F: T.STAR_FONT, M: T.RUIN_MURAL, G: T.C7_GUARD, Z: T.ANC_DOOR, L: T.LEVER, T: T.STAR_ALTAR };
const PAST_ONLY = {
'#': T.CAVE_WALL, '.': T.CAVE_FLOOR, $: T.CAVE_FLOOR, A: T.CAVE_FLOOR,
'<': T.STAIRS_UP, '>': T.STAIRS_DOWN, '~': T.CAVE_WATER, v: T.CAVE_WATER, o: T.C7_LOTUS, x: T.CAVE_WATER,
E: T.C7_CUR_E, W: T.C7_CUR_W, N: T.C7_CUR_N, S: T.C7_CUR_S, w: T.CAVE_WATER, 1: T.CAVE_FLOOR, 2: T.TIME_PLATE, a: T.C7_SPOUT_FLOOR, b: T.C7_SPOUT_FLOOR,
};
const NOW_ONLY = {
'#': T.CANAL_WALL, '.': T.CANAL_FLOOR, $: T.CANAL_FLOOR, A: T.CANAL_FLOOR,
'<': T.C7_SAND, '>': T.C7_SAND, '~': T.CANAL_BED, v: T.CHASM, o: T.CHASM, x: T.C7_SAND,
E: T.C7_SAND, W: T.C7_SAND, N: T.C7_SAND, S: T.C7_SAND, w: T.C7_SAND, 1: T.TIME_PLATE, 2: T.CANAL_FLOOR, a: T.C7_SAND, b: T.C7_SAND,
};
const floorOf = (now) => (now ? T.CANAL_FLOOR : T.CAVE_FLOOR);
export const c7tLegend = (now) => ({ ...BOTH, ...(now ? NOW_ONLY : PAST_ONLY) });

function cellsOf(rows, chars) {
const out = [];
rows.forEach((row, y) => [...row].forEach((ch, x) => { if (chars.includes(ch)) out.push({ x, y }); }));
return out;
}
const one = (rows, ch) => cellsOf(rows, [ch])[0] || null;


export const C7T_POS = {};
for (let n = 1; n <= C7T_FLOORS; n++) {
const rows = C7T_ROWS[n];
if (rows.length !== C7T_H || rows.some((r) => r.length !== C7T_W)) throw new Error(`c7_temple_${n}fの大きさ`);
C7T_POS[n] = {
up: one(rows, '<'), down: one(rows, '>'), arrive: one(rows, 'A'), font: one(rows, 'F'), murals: cellsOf(rows, ['M']), chests: cellsOf(rows, ['$']),
guard: one(rows, 'G'), door: one(rows, 'Z'), lever: one(rows, 'L'), plate1: one(rows, '1'), plate2: one(rows, '2'), altar: one(rows, 'T'),
spoutA: cellsOf(rows, ['a']), spoutB: cellsOf(rows, ['b']), canal: cellsOf(rows, ['~']), lower: cellsOf(rows, ['w']),
};
}

C7T_POS[4].miko = { x: 17, y: 12 };
C7T_POS[C7T_BOSS_FLOOR].boss = { x: 17, y: 6 };
C7T_POS[C7T_BOSS_FLOOR].trigger = { x: 8, y: 13, w: 20, h: 1 };
C7T_POS[C7T_BOSS_FLOOR].hall = { x: 8, y: 1, w: 20, h: 13 };


const WALK = new Set(['.', '$', 'A']);
export function c7tArrive(n) {
const A = C7T_POS[n].arrive;
return { map: c7tMapId(n), x: A.x + 0.5, y: A.y + 0.5, dir: n === 1 || n === C7T_BOSS_FLOOR ? 'up' : 'down' };
}
function fromBelow(n) {
const D = C7T_POS[n].down;
const rows = C7T_ROWS[n];
for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) if (WALK.has(rows[D.y + dy]?.[D.x + dx])) return { map: c7tMapId(n), x: D.x + dx + 0.5, y: D.y + dy + 0.5, dir: 'down' };
return c7tArrive(n);
}



export const C7T_CHEST_ERA = { 1: [true, false], 2: [false, true], 3: [true, false], 4: [true, false], 5: [true, false], 6: [true, false], 7: [true, false], 8: [true, true] };

export function c7TreasureOf(n) {
const T7 = C7_TREASURE;
if (Array.isArray(T7)) return T7.slice((n - 1) * 2, n * 2);
return T7?.[n] || T7?.[`${n}f`] || [];
}
export function c7tChests(n, now) {
const star = c7TreasureOf(n);
const out = [];
C7T_POS[n].chests.forEach((c, k) => {
if ((C7T_CHEST_ERA[n]?.[k] ?? true) === now) return;
const id = `c7t_${n}c${k}`;
out.push(star[k] ? { id, x: c.x, y: c.y, item: star[k] } : { id, x: c.x, y: c.y, item: 'star_shard', n: 3 });
});
return out;
}


const SPAWNS = { 1: 4, 2: 5, 3: 5, 4: 0, 5: 5, 6: 5, 7: 3, 8: 0 };
function zoneOf(n) {
const P = C7T_POS[n];
const safe = [];
for (const p of [P.up, P.down, P.arrive, P.guard, P.door, P.lever, P.plate1, P.plate2]) if (p) safe.push([p.x - 2, p.y - 2, p.x + 2, p.y + 2]);
for (const p of [...P.spoutA, ...P.spoutB]) safe.push([p.x - 1, p.y - 1, p.x + 1, p.y + 1]);
return (x, y) => {
if (n === C7T_BOSS_FLOOR) return 'safe:boss';
if (n === 4) return 'safe:rest';
if (n === 7 && y <= 8) return 'safe:rest';
for (const [x0, y0, x1, y1] of safe) if (x >= x0 && y >= y0 && x <= x1 && y <= y1) return 'safe:device';
return 't7_temple';
};
}


function c7tMap(n, now) {
const rows = C7T_ROWS[n];
const t = parseRows16(rows, c7tLegend(now));
const id = c7tMapId(n, now);
const P = C7T_POS[n];
const m = {
id, name: c7tName(n, now), kind: 'dungeon', bgm: now ? 'canal' : n === C7T_BOSS_FLOOR ? 'boss6' : 'c7_temple', dark: now,

theme: now ? 'canal' : 'c7_temple', past: !now,
sky3d: now ? { bg: '#0e0a06', fog: 0x0e0a06 } : { bg: '#0c1a18', fog: 0x0c1a18 },
w: t.w, h: t.h, tiles: t.tiles, gates: [],
npcs: [], chests: c7tChests(n, now), signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [],
areaName: () => c7tName(n, now),
c7Floor: n,
zoneAt: zoneOf(n),
spawnCounts: SPAWNS[n] ? { t7_temple: now ? Math.max(2, SPAWNS[n] - 2) : SPAWNS[n] } : {},
};
if (n <= C7T_NOW_FLOORS) m.timePair = c7tMapId(n, !now);
else m.timeBlock = 'boss';

if (!now) {
if (n === 1) m.warps.push({ x: P.up.x, y: P.up.y, to: { map: C7_FIELD, ...TEMPLE_OUT, dir: 'down' } });
else m.warps.push({ x: P.up.x, y: P.up.y, to: fromBelow(n - 1) });
if (P.down && n < C7T_FLOORS) m.warps.push({ x: P.down.x, y: P.down.y, to: c7tArrive(n + 1) });
if (n === 1) m.links.push({ x: P.up.x, y: P.up.y, to: C7_FIELD });
} else {
for (const p of [P.up, P.down]) if (p) m.actions.push({ x: p.x, y: p.y, script: 'c7_tsand_stairs' });
}

if (P.lever) {
m.gates.push({ x: P.lever.x, y: P.lever.y, closed: T.LEVER, open: T.LEVER_ON, flag: LEVER3 });
m.actions.push({ x: P.lever.x, y: P.lever.y, script: now ? 'c7_t3_lever_now' : 'c7_t3_lever' });
if (!now) for (const c of P.lower) m.gates.push({ x: c.x, y: c.y, closed: T.CAVE_WATER, open: T.CANAL_BED, flag: LEVER3 });
}

if (P.guard) {
if (now) {
m.gates.push({ x: P.guard.x, y: P.guard.y, closed: T.C7_GUARD, open: floorOf(now), flag: LETTER.found(LETTER_TEMPLE) });
m.actions.push({ x: P.guard.x, y: P.guard.y, script: 'c7_t5_guard_now', show: { not: [LETTER.found(LETTER_TEMPLE)] } });
} else m.actions.push({ x: P.guard.x, y: P.guard.y, script: 'c7_t5_guard_past' });
}

if (P.door) {
m.gates.push({ x: P.door.x, y: P.door.y, closed: T.ANC_DOOR, open: floorOf(now), flag: OPEN6 });
m.actions.push({ x: P.door.x, y: P.door.y, script: 'c7_t6_door', show: { not: [OPEN6] } });
const plate = now ? P.plate1 : P.plate2;
m.gates.push({ x: plate.x, y: plate.y, closed: T.TIME_PLATE, open: T.TIME_PLATE_ON, flag: OPEN6 });
const side = now ? 'a' : 'b';
m.triggers.push({ id: `c7_t6_plate_${side}`, x: plate.x, y: plate.y, w: 1, h: 1, script: `c7_t6_plate_${side}`, show: { not: [OPEN6] } });
}

if (!now) {
for (const p of P.spoutA) m.gates.push({ x: p.x, y: p.y, closed: T.C7_SPOUT_FLOOR, open: T.C7_SPOUT, levels: [['@fireA', T.C7_SPOUT]] });
for (const p of P.spoutB) m.gates.push({ x: p.x, y: p.y, closed: T.C7_SPOUT_FLOOR, open: T.C7_SPOUT, levels: [['@fireB', T.C7_SPOUT]] });
}

if (n === 4 && !now) m.npcs.push(npc('c7_miko', '神殿のみこサラサ', [P.miko.x, P.miko.y], 'c7_miko', 'c7_miko', { show: { not: [C7.karim] } }));

if (n === C7T_BOSS_FLOOR) {
const B = P.boss;
m.npcs.push(npc('c7_witch_npc', '水をうばう魔女', [B.x, B.y], 'c7_witch_npc', 'c7_boss_event', { big: true, show: { not: [WIN7] } }));
m.triggers.push({ id: 'c7_boss_event', ...P.trigger, script: 'c7_boss_event', show: { not: [WIN7] } });
m.triggers.push({ id: 'c7_tboss_after', ...P.trigger, script: 'c7_tboss_after', show: { all: [WIN7], not: [C7.karim] } });
m.actions.push({ x: P.altar.x, y: P.altar.y, script: 'c7_t8_altar' });
}

if (P.font) m.actions.push({ x: P.font.x, y: P.font.y, script: 'c7_tfont' });
for (const p of P.murals) m.actions.push({ x: p.x, y: p.y, script: `c7_tmural_${n}` });

if (!now) {
const a = c7tArrive(n);
m.triggers.push({ id: `c7_tf${n}`, x: Math.floor(a.x) - 2, y: Math.floor(a.y) - 1, w: 5, h: 3, script: `c7_tf${n}`, show: { not: [TF7(n)] } });
}
return m;
}

export function buildC7TempleMaps() {
const maps = {};
for (let n = 1; n <= C7T_FLOORS; n++) maps[c7tMapId(n)] = c7tMap(n, false);
for (let n = 1; n <= C7T_NOW_FLOORS; n++) maps[c7tMapId(n, true)] = c7tMap(n, true);
return maps;
}
export { C7T_ROWS };
