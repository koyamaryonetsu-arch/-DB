













import { ITEMS, sellPrice } from './items.js?v=920969a41edb';
import { ORB_PLACES } from './gacha-r88.js?v=920969a41edb';
import { DB_PLACES } from './shenron-r88.js?v=920969a41edb';

export const GEAR_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];


export const KEEP = {
k6_top: '物語で大事な装備（時計塔のてっぺんの宝箱。第6章クリアの★5の武器を1つえらぶ。物語の文の中にある宝箱）',
};

export const COLLECT_ITEMS = new Set([...ORB_PLACES.map((p) => p.item), ...DB_PLACES.map((p) => p.item)]);


export function keepWhy(chest) {
if (!chest) return 'none';
if (KEEP[chest.id]) return KEEP[chest.id];
if (chest.script) return 'script';
if (chest.medal || chest.gold) return 'notGear';
const it = ITEMS[chest.item];
if (!it || !GEAR_TYPES.includes(it.type)) return 'notGear';
if (COLLECT_ITEMS.has(chest.item)) return 'collect';
return null;
}


export function chestRoll(id, salt = 0) {
let h = 2166136261 ^ salt;
for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
h = Math.imul(h ^ (h >>> 13), 1274126177);
return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}


export const MAT_BY_RANK = [
null,
[['iron_shard', 3], ['beast_fang', 3], ['magic_powder', 3], ['wind_feather', 3]],
[['iron_shard', 3], ['beast_fang', 3], ['magic_powder', 3], ['wind_feather', 3]],
[['silver_shard', 2], ['iron_shard', 5], ['magic_powder', 4], ['pretty_shell', 4]],
[['silver_shard', 2], ['iron_shard', 5], ['magic_powder', 4], ['pretty_shell', 4]],
[['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
[['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
[['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
[['star_shard', 3], ['silver_shard', 6]],
[['star_shard', 3], ['silver_shard', 6]],
[['star_shard', 4], ['silver_shard', 8]],
];
export const SEEDS = ['seed_str', 'seed_def', 'seed_agi', 'seed_mag', 'seed_hp'];

export const GOLD_K = 1.5;
export const SWAP_GOLD_MIN = 50;

export const swapMedalId = (chestId) => `g1_${chestId}`;


export function swapOf(chest, { field = false } = {}) {
if (keepWhy(chest)) return null;
const it = ITEMS[chest.item];
const rank = Math.max(1, Math.min(10, it.rank || 1));
const r = chestRoll(chest.id);
if (r < 0.4) {
const raw = sellPrice(chest.item) * GOLD_K;
const step = rank >= 5 ? 100 : 10;
return { gold: Math.max(SWAP_GOLD_MIN, Math.round(raw / step) * step) };
}
if (r < 0.7) {
const list = MAT_BY_RANK[rank];
const [item, n] = list[Math.floor(chestRoll(chest.id, 1) * list.length) % list.length];
return { item, n };
}
if (r < 0.9 || field) return { item: SEEDS[Math.floor(chestRoll(chest.id, 2) * SEEDS.length) % SEEDS.length], n: rank >= 8 ? 2 : 1 };
return { medal: true };
}


export function swapStoryChests(maps, medalSpots = null) {
let n = 0;
for (const [mapId, m] of Object.entries(maps)) {

if (Array.isArray(m.chests) && m.chests.some((x) => !keepWhy(x))) m.chests = m.chests.slice();
(m.chests || []).forEach((ch0, i) => {
const sw = swapOf(ch0, { field: m.kind === 'field' });
if (!sw) return;

const ch = { ...ch0 };
m.chests[i] = ch;
ch.was = ch.item;
delete ch.n;
if (sw.gold) {
delete ch.item;
ch.gold = sw.gold;
} else if (sw.medal) {
ch.item = 'small_medal';
ch.medal = swapMedalId(ch.id);
if (medalSpots && !medalSpots[ch.medal]) medalSpots[ch.medal] = { id: ch.medal, map: mapId, x: ch.x, y: ch.y, how: 'chest' };
} else {
ch.item = sw.item;
if (sw.n > 1) ch.n = sw.n;
}
n++;
});
}
return n;
}
