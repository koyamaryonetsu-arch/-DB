







import { T } from '../tiles.js?v=a8f9a6908581';
import { PLACES } from './overworld.js?v=a8f9a6908581';
import { RIVAL_DOORS, doorFlag } from '../data/rivals-r88.js?v=a8f9a6908581';
import { workName } from '../data/works.js?v=a8f9a6908581';

export const HALL_ID = 'rival_hall';
export const HALL_NAME = 'まぼろしの回廊';
export const roomId = (work) => `rival_room_${work}`;

const TX = PLACES.town.x, TY = PLACES.town.y;
export const HALL_STAIRS = { x: TX + 28, y: TY + 7 };


const HALL_H = 10;
const DOOR_GAP = 4;

export function hallLayout(n = RIVAL_DOORS.length) {
const w = Math.max(15, DOOR_GAP * n + 7);
const span = DOOR_GAP * (n - 1);
const x0 = Math.floor((w - span) / 2);
const doors = RIVAL_DOORS.slice(0, n).map((d, i) => ({ work: d.work, mark: d.mark, x: x0 + DOOR_GAP * i, y: 2 }));
return { w, h: HALL_H, doors, stairs: { x: Math.floor(w / 2), y: HALL_H - 2 }, sign: { x: Math.floor(w / 2) + 2, y: HALL_H - 2 } };
}

export function doorFront(work) {
const d = hallLayout().doors.find((x) => x.work === work);
return d ? { x: d.x + 0.5, y: d.y + 1.6 } : null;
}

export function buildHall() {
const L = hallLayout();
const { w, h } = L;
const tiles = new Uint8Array(w * h);
const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < w && y < h) tiles[y * w + x] = v; };
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
const edge = y <= 2 || y === h - 1 || x === 0 || x === w - 1;
set(x, y, edge ? T.WALL_STONE : T.FLOOR_STONE);
}

for (let x = 2; x < w - 2; x++) set(x, 5, T.CARPET);
for (let y = 5; y < h - 1; y++) set(L.stairs.x, y, T.CARPET);

for (let x = 2; x < w - 2; x += 2) if (!L.doors.some((d) => Math.abs(d.x - x) <= 1)) set(x, 2, T.TORCH);
const gates = [];
for (const d of L.doors) {

set(d.x, d.y, T.DOOR);

gates.push({ x: d.x, y: d.y, invert: true, open: T.STAR_DOOR, closed: T.DOOR, flag: doorFlag(d.work) });

set(d.x, d.y + 1, T.WARP_RING_OFF);
gates.push({ x: d.x, y: d.y + 1, closed: T.WARP_RING_OFF, open: T.WARP_RING, flag: doorFlag(d.work) });
}
set(L.stairs.x, L.stairs.y, T.STAIRS_UP);
set(L.sign.x, L.sign.y, T.SIGN);

for (const x of [2, w - 3]) for (const y of [4, 7]) set(x, y, T.PILLAR);
return {
id: HALL_ID, name: HALL_NAME, kind: 'dungeon', bgm: 'memory', dark: false, indoor: true,
w, h, tiles, gates,
npcs: [], chests: [],
signs: [{ x: L.sign.x, y: L.sign.y, text: `${HALL_NAME}\n作品の品を3つ持っていると、その作品のとびらが光って開く。\nとびらの中で、ライバルのまぼろしが待っている。` }],
warps: [{ x: L.stairs.x, y: L.stairs.y, to: { map: 'overworld', x: HALL_STAIRS.x + 0.5, y: HALL_STAIRS.y + 1.6, dir: 'down' } }],

triggers: L.doors.map((d) => ({ id: `rival_door_${d.work}`, x: d.x, y: d.y, w: 1, h: 1, script: `rival_door_${d.work}`, show: { all: [doorFlag(d.work)] } })),
sparkles: [],

actions: L.doors.map((d) => ({ x: d.x, y: d.y, script: `rival_door_${d.work}` })),

boards: L.doors.map((d) => ({ x: d.x + 1, y: d.y, kind: d.mark, name: `${RIVAL_DOORS.find((x) => x.work === d.work)?.name || workName(d.work)}のとびら` })),
roofs: [],
zoneAt: () => 'safe:rival_hall',
areaName: () => HALL_NAME,
spawnCounts: {},
};
}



export const ROOM_STYLES = {
cloud: { floor: T.CLOUD_FLOOR, wall: T.CLOUD_SEA, deco: T.CLOUD_RIM },
wood: { floor: T.FLOOR_WOOD, wall: T.WALL_WOOD, deco: T.LAMP },
stone: { floor: T.FLOOR_STONE, wall: T.WALL_STONE, deco: T.PILLAR },

volcano: { floor: T.OBSIDIAN, wall: T.ASH_ROCK, deco: T.BRAZIER_LIT },  // G7班: 犬夜しゃ（森の 土の ゆか・木の かべ・はりの木の かざり）
forest: { floor: T.FOREST_FLOOR, wall: T.TREE, deco: T.PINE },
};
const ROOM_W = 13, ROOM_H = 10;

export const ROOM_START = { x: Math.floor(ROOM_W / 2) + 0.5, y: 6.6 };
export function buildRoom(door) {
const st = ROOM_STYLES[door.room] || ROOM_STYLES.stone;
const w = ROOM_W, h = ROOM_H;
const tiles = new Uint8Array(w * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
const edge = y <= 1 || y === h - 1 || x === 0 || x === w - 1;
tiles[y * w + x] = edge ? st.wall : st.floor;
}

for (const [x, y] of [[2, 3], [w - 3, 3], [2, h - 3], [w - 3, h - 3]]) tiles[y * w + x] = st.deco;

tiles[3 * w + Math.floor(w / 2)] = T.WARP_RING;
const ex = Math.floor(w / 2);
tiles[(h - 1) * w + ex] = T.STAIRS_UP;
const back = doorFront(door.work) || { x: 7.5, y: 3.6 };
return {
id: roomId(door.work), name: HALL_NAME, kind: 'dungeon', bgm: 'memory', dark: false, indoor: true,
w, h, tiles, gates: [],
npcs: [], chests: [], signs: [],
warps: [{ x: ex, y: h - 1, to: { map: HALL_ID, x: back.x, y: back.y, dir: 'down' } }],
triggers: [], sparkles: [], actions: [], boards: [], roofs: [],
zoneAt: () => 'safe:rival_room',
areaName: () => HALL_NAME,
spawnCounts: {},
};
}


export function attachRivalHall(maps) {
maps[HALL_ID] = buildHall();
for (const d of RIVAL_DOORS) maps[roomId(d.work)] = buildRoom(d);
const ow = maps.overworld;
const S = HALL_STAIRS;
ow.tiles[S.y * ow.w + S.x] = T.STAIRS_DOWN;
const L = hallLayout();
ow.warps.push({ x: S.x, y: S.y, noMark: true /* 町の 中の 階段（宝の地図の 目じるしに しない） */, to: { map: HALL_ID, x: L.stairs.x + 0.5, y: L.stairs.y - 0.4, dir: 'up' } });
return maps;
}


Object.assign(ROOM_STYLES, {
onsen: { floor: T.FLOOR_WOOD, wall: T.WALL_WOOD, deco: T.HOT_SPRING },
school: { floor: T.FLOOR_WOOD, wall: T.WALL_STONE, deco: T.TABLE },
});


Object.assign(ROOM_STYLES, {
ship: { floor: T.FLOOR_WOOD, wall: T.WATER, deco: T.BARREL },
});


Object.assign(ROOM_STYLES, {
snow: { floor: T.SNOW, wall: T.ICE_BLOCK, deco: T.SNOW_PINE },
});
