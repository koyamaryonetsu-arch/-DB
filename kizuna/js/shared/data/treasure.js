














import { MONSTERS } from './monsters.js?v=a8f9a6908581';
import { ITEMS, SLOTS } from './items.js?v=a8f9a6908581';
import { ENCOUNTER_TABLES, ZONE_BG } from './encounters.js?v=a8f9a6908581';
import { makeRng } from '../rng.js?v=a8f9a6908581';
import { REWARD_GOLD_RATE } from './difficulty.js?v=a8f9a6908581';
import { tmGearRank, pickTmGear, luckyShoesRate, LUCKY_SHOES, TM_RARE_LV_CAP } from './rare-loot.js?v=a8f9a6908581';
import { curveK } from './tm-curve.js?v=a8f9a6908581';

import { r88TmLoot } from './gacha-r88.js?v=a8f9a6908581';

import { TM_THEME_DEFS } from './tm-themes.js?v=a8f9a6908581';
import { registerVariant } from './variants.js?v=a8f9a6908581';
import { C7I_MINIONS } from './monsters-c7i.js?v=a8f9a6908581';
import { C8A_MINIONS } from './monsters-c8a.js?v=a8f9a6908581';
import { C8B_MINIONS } from './monsters-c8b.js?v=a8f9a6908581';
import { C8C_MINIONS } from './monsters-c8c.js?v=a8f9a6908581';
import { C8R_MINIONS } from './monsters-c8r.js?v=a8f9a6908581';


export const TM_MAX = 99;

export const TM_GOLD_RATE = 0.1;
export const TM_MYSTERY_RATE = 0.1;

export const TM_GOLD_POW = 1.12;
export const TM_GOLD_LV = 2;






export const TM_LV_MAX = 50;
export const TM_LV_STORY_CAP = 45;
export const TM_LV_OPEN_FLAG = 'c8_solitus';

export const tmLvCap = (c) => (c?.flags?.[TM_LV_OPEN_FLAG] ? TM_LV_MAX : TM_LV_STORY_CAP);

export const TM_DEEP_FROM = 26;

export const TM_C7_FROM = 36;

export const TM_C8_FROM = 41;

export const TM_END8_FROM = 46;
export const TM_BOSS_LV = 10; // 主の データの レベル（monsters-tm.js）



export const TM_THEMES = TM_THEME_DEFS;
export const THEME_KEYS = Object.keys(TM_THEMES);



const MON_FROM = new Map([
...[...C7I_MINIONS, ...C8A_MINIONS].map((sp) => [sp, TM_C8_FROM]),
...[...C8B_MINIONS, ...C8C_MINIONS, ...C8R_MINIONS].map((sp) => [sp, TM_END8_FROM]),
]);
export const tmMonFrom = (sp) => MON_FROM.get(sp) ?? 1;


export const SPOT_MAPS = { o: 'overworld', s: 'sea' };
const SPOT_CODE = { overworld: 'o', sea: 's' };

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const seed36 = (seed) => (seed >>> 0).toString(36);


export function caveKey(tm) {
return `tm_${seed36(tm.seed)}_${tm.lv}_${SPOT_CODE[tm.map] || 'o'}${tm.x}x${tm.y}`;
}
export function floorMapId(tm, floor) {
return `${caveKey(tm)}_${floor}`;
}
const FLOOR_ID = /^tm_([0-9a-z]{1,7})_(\d{1,2})_([os])(\d{1,3})x(\d{1,3})_(\d{1,2})$/;
export function isTreasureMapId(id) {
return typeof id === 'string' && id.startsWith('tm_');
}

export function parseFloorId(id) {
const m = typeof id === 'string' ? FLOOR_ID.exec(id) : null;
if (!m) return null;
const seed = parseInt(m[1], 36);
const lv = Number(m[2]);
const floor = Number(m[6]);
if (!Number.isFinite(seed) || seed < 0 || seed > 0x7fffffff || lv < 1 || lv > TM_LV_MAX || floor < 1) return null;
return { seed, lv, spot: { map: SPOT_MAPS[m[3]], x: Number(m[4]), y: Number(m[5]) }, floor };
}

export const clearedFlag = (seed) => `tmc_${seed36(seed)}`;
export const foundFlag = (seed) => `tmf_${seed36(seed)}`;
export const chestPrefix = (seed) => `tm_${seed36(seed)}_`;



export function tmFlagsOf(seed) {
const r = makeRng(((seed | 0) ^ 0x3c6ef372) >>> 0);
return { gold: r.chance(TM_GOLD_RATE), mystery: r.chance(TM_MYSTERY_RATE), extra: r.chance(0.3), hidden: r.chance(0.5), hiddenAt: r.next() };
}

export function tmFloorsOf(lv, extra = false) {
return clamp(2 + Math.floor((lv - 1) / 12) + (extra ? 1 : 0), 2, 5);
}
export function caveInfo(seed, lv) {
const r = makeRng((seed ^ 0x5bd1e995) >>> 0);
const theme = THEME_KEYS[Math.floor(r.next() * THEME_KEYS.length)];
const th = TM_THEMES[theme];
const name = r.pick(th.names);

const word = th.words ? r.pick(th.words) : th.label;
const f = tmFlagsOf(seed);
const floors = tmFloorsOf(lv, f.extra) + (f.gold ? 1 : 0);
const boss = f.gold ? th.gold : r.pick(th.bosses);

const hiddenFloor = f.hidden ? 1 + Math.floor(f.hiddenAt * (floors - 1)) : 0;
const mapName = f.mystery ? (f.gold ? '謎の金の地図' : '謎の地図') : f.gold ? `${name}の金の地図` : `${name}の地図`;
return { seed, lv, theme, word, name, floors, boss, gold: f.gold, mystery: f.mystery, hiddenFloor, caveName: name, mapName };
}


export function tmMapName(tm) {
const cave = caveInfo(tm.seed, tm.lv);
if (cave.mystery && tm.known) return cave.gold ? `${cave.name}の金の地図` : `${cave.name}の地図`;
return cave.mapName;
}
export function tmTitle(tm) {
return `${tmMapName(tm)} Lv${tm.lv}`;
}

export function tmThemeLabel(tm) {
const cave = caveInfo(tm.seed, tm.lv);
return cave.mystery && !tm.known ? '？' : TM_THEMES[cave.theme].label;
}


export const TM_CAVE_POW = 1.15;



export const TM_DEEP_POW = 0.95;

export const TM_END8_POW = 0.9;
export const tmCavePow = (lv) => (lv >= TM_END8_FROM ? TM_END8_POW : lv >= TM_DEEP_FROM ? TM_DEEP_POW : TM_CAVE_POW);

export function enemyLvOf(lv, floor = 1) {
return 9 + lv * 2 + (floor - 1) * 0.6;
}



export const tmRefFloors = (lv) => Math.min(6, 2 + Math.floor((lv - 1) / 2) + 1);
export function bossLvOf(seed, lv) {
return enemyLvOf(lv, tmRefFloors(lv)) + 1.5 + (tmFlagsOf(seed).gold ? TM_GOLD_LV : 0);
}
















export const TM_BOSS_POW = [[1, 1.35], [4, 1.35], [8, 1.19], [12, 0.97], [16, 0.86], [20, 0.77], [25, 0.66], [26, 0.74], [30, 0.74], [33, 0.70], [35, 0.70], [38, 0.70], [40, 0.68], [42, 0.67], [45, 0.65], [46, 0.64], [48, 0.62], [50, 0.61]];
export const TM_BOSS_ADJ = { tm_golem: 0.85, tm_dragon: 0.9, tm_king: 0.97, tm_knight: 0.97, tm_serpent: 1.06, tm_panther: 1.06 };


Object.assign(TM_BOSS_ADJ, {
tm_lava_genie: 1.06, tm_hellhound: 1.07, tm_sun_bird: 0.89, tm_yeti_king: 1.07, tm_frost_drake: 1.11, tm_ice_queen: 1.04,
tm_rock_titan: 0.96, tm_grand_worm: 1.01, tm_gold_statue: 0.86, tm_thunder_tiger: 0.96, tm_thunder_cloud: 1.2, tm_thunder_wyvern: 0.96,
tm_thunder_knight: 0.89, tm_deep_dragon: 0.99, tm_crab_king: 0.99, tm_sea_queen: 0.93, tm_storm_roc: 0.99, tm_gale_weasel: 1.06,
tm_sky_serpent: 1, tm_wind_king: 0.91, tm_lich: 1.13, tm_bone_lord: 0.87, tm_old_treant: 0.96, tm_poison_flower: 0.99,
tm_moss_stag: 1.03, tm_forest_king: 0.89, tm_light_knight: 0.99, tm_star_ram: 1, tm_heaven_eye: 1.06, tm_holy_dragon: 0.82,
tm_killer_x: 0.96, tm_gear_golem: 1, tm_clock_captain: 1.07, tm_gold_gear: 0.86,
});
export const TM_POW_FROM = 8;
export function tmBossPow(lv, species) {
const t = TM_BOSS_POW;
const L = clamp(lv, t[0][0], t[t.length - 1][0]);
let base = t[t.length - 1][1];
for (let i = 0; i + 1 < t.length; i++) {
const [a, pa] = t[i], [b, pb] = t[i + 1];
if (L >= a && L <= b) { base = pa + (pb - pa) * ((L - a) / (b - a)); break; }
}
return Math.round(base * (TM_BOSS_ADJ[species] ?? 1) * 100) / 100;
}

export function tmBossPowOf(seed, lv, species) {
const p = tmBossPow(lv, species);
return tmFlagsOf(seed).gold ? Math.round(p * TM_GOLD_POW * 100) / 100 : p;
}



export function encounterZone(lv, theme) {
return `tm${lv}_${theme}`;
}






export const TM_NEAR_BELOW = 12;
export const TM_NEAR_ABOVE = 2;
export function tmPoolOf(lv, theme) {
const th = TM_THEMES[theme];
if (!th) return [];
const L = enemyLvOf(lv, 1);
const ok = (sp) => !!MONSTERS[sp] && lv >= tmMonFrom(sp);
const near = (sp) => MONSTERS[sp].lv <= L + TM_NEAR_ABOVE && MONSTERS[sp].lv >= L - TM_NEAR_BELOW;
const dist = (sp) => Math.abs(MONSTERS[sp].lv - L);
const own = th.mons.filter(ok);
const pick = own.filter(near);
if (pick.length < 3) {
for (const k of th.mates || []) for (const sp of (TM_THEMES[k]?.mons || []).filter(ok).filter(near)) if (!pick.includes(sp)) pick.push(sp);
}
if (pick.length < 4) {

const mates = (th.mates || []).flatMap((k) => (TM_THEMES[k]?.mons || []).filter(ok));
const score = (sp) => dist(sp) + (own.includes(sp) ? 0 : 8);
const rest = [...new Set([...own, ...mates])].filter((sp) => !pick.includes(sp))
.sort((a, b) => score(a) - score(b) || MONSTERS[a].lv - MONSTERS[b].lv);
pick.push(...rest.slice(0, 4 - pick.length));
}
return pick.sort((a, b) => dist(a) - dist(b) || MONSTERS[b].lv - MONSTERS[a].lv).slice(0, 6).sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv || (a < b ? -1 : 1));
}


export const TM_RARE_W = 0.6;
export const tmRareOf = (pick) => (pick.length ? registerVariant(pick[pick.length - 1], 'gold') : null);


export function ensureEncounterTable(lv, theme) {
const zone = encounterZone(lv, theme);
if (ENCOUNTER_TABLES[zone]) return zone;
const pick = tmPoolOf(lv, theme);
const max = (sp) => (MONSTERS[sp].size === 'l' ? 2 : 3);
const table = pick.map((sp) => ({ w: 3, group: [[sp, 1, max(sp)]] }));
for (let i = 0; i + 1 < pick.length; i += 2) table.push({ w: 2, group: [[pick[i + 1], 1, 2], [pick[i], 1, 1]] });
const rare = tmRareOf(pick);
if (rare) table.push({ w: TM_RARE_W, group: [[rare, 1, 1]], rare: true });
ENCOUNTER_TABLES[zone] = table;
ZONE_BG[zone] = TM_THEMES[theme].bg;
return zone;
}







export function scaleEnemy(m, L, pow = 1, { curve = false } = {}) {
const L0 = m.lv || 1;
if (Number.isFinite(pow) && pow > 0 && pow !== 1) powerUp(m, pow);
if (!Number.isFinite(L) || Math.abs(L - L0) < 0.01) {
if (m.powK) m.rewardK = m.powK;
return m;
}
if (curve) return curveScale(m, L0, L);
const k = (L + 6) / (L0 + 6);
const hk = Math.pow(k, m.boss ? 1.3 : 1.15);
m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * hk));
m.maxMp = m.mp = Math.round(m.maxMp * k);
m.atk = Math.round(m.atk * k);
m.dfn = Math.round(m.dfn * k);
m.mag = Math.round(m.mag * k);
m.healPow = Math.round(m.healPow * k);
m.agi = Math.round(m.agi * Math.sqrt(k));
m.lv = Math.round(L);
m.rewardK = k * (m.powK || 1);
return m;
}

function curveScale(m, L0, L) {
const K = (key) => curveK(key, L0, L);
const kHp = K('hp'), kStr = K('str'), kMag = K('mag');
m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * kHp));
m.maxMp = m.mp = Math.round(m.maxMp * Math.max(kStr, kMag));
m.atk = Math.round(m.atk * kStr);
m.dfn = Math.round(m.dfn * K('def'));
m.mag = Math.round(m.mag * kMag);
m.healPow = Math.round(m.healPow * kMag);
m.agi = Math.round(m.agi * K('agi'));
m.lv = Math.round(L);
const pk = m.powK || 1;
m.rewardK = kStr * pk;
m.rewardExpK = K('exp') * pk;
m.rewardGoldK = K('gold') * pk;
return m;
}

function powerUp(m, pow) {
const up = (v) => Math.round((v || 0) * pow);
m.maxHp = m.hp = Math.max(1, up(m.maxHp));
m.atk = up(m.atk);
m.dfn = Math.round((m.dfn || 0) * Math.sqrt(pow));
m.mag = up(m.mag);
m.healPow = up(m.healPow);
m.powK = Math.sqrt(Math.max(1, pow));
}


export function scaledRewardBonus(battle) {
let exp = 0, gold = 0;
for (const c of battle.combatants) {
if (c.side !== 'enemy' || c.alive || c.fled || !(c.rewardK || c.rewardExpK)) continue;
const m = MONSTERS[c.species];
if (!m) continue;
exp += Math.round((m.exp || 0) * ((c.rewardExpK ?? Math.pow(c.rewardK, 1.2)) - 1));
gold += Math.round((m.gold || 0) * ((c.rewardGoldK ?? c.rewardK) - 1));
}
return { exp, gold };
}





export function equipRankOf(lv) {
return clamp(tmGearRank(lv) - 1, 3, 9);
}
let equipCache = null;
function equipPools() {
if (equipCache) return equipCache;
const all = Object.entries(ITEMS).filter(([, it]) => SLOTS.includes(it.type) && !it.unique && it.rank && !it.base);
equipCache = {
shop: (rank) => all.filter(([, it]) => !it.star && !it.rarity && it.price > 0 && it.rank >= rank - 1 && it.rank <= rank).map(([id]) => id),
};
return equipCache;
}

const CONSUMABLES = [
['herb', 4, 1, 3], ['moonherb', 3, 1, 99], ['antidote', 1, 1, 2], ['magic_water', 3, 1, 99], ['holy_water', 1, 1, 99],
['return_wing', 2, 1, 99], ['revive_flower', 1, 1, 99], ['smoke_ball', 1, 1, 99],
];

const TM_GOODIES = ['elf_drink', 'revive_flower'];


const TM_STONES = ['fire_stone', 'water_stone', 'thunder_stone', 'moon_stone', 'color_stone'];




export const TM_LIMIT_LV = 30;



export function chestLoot(rng, lv, kind = 'normal', cave = null) {
if (kind === 'hidden') return hiddenLoot(rng, lv, cave);
if (kind === 'bossA' && cave && TM_THEMES[cave.theme]?.mat) {
const k = rng.weighted(tmBossRewards(lv, cave)).k;
if (k === 'mat') return { item: TM_THEMES[cave.theme].mat, n: tmMatCount(lv, cave) };
if (k === 'star5') {
const id = pickTmStar5(rng, lv, cave);


if (id) return { item: id, job5: { theme: cave.theme, lv, gold: !!cave.gold } };
}
}
return r88TmLoot(rng, lv, kind, chestLootBase(rng, lv, kind, gearCave(cave)));
}






export const TM_STAR5_FROM = 26;
export function tmBossRewards(lv, cave = {}) {
const s5 = lv >= TM_STAR5_FROM;
if (cave.gold) return [{ k: 'mat', w: 40 }, { k: 'star5', w: s5 ? 30 : 0 }, { k: 'gear', w: 30 }].filter((x) => x.w > 0);
if (cave.mystery) return [{ k: 'mat', w: 45 }, { k: 'star5', w: s5 ? 10 : 0 }, { k: 'gear', w: 45 }].filter((x) => x.w > 0);
return [{ k: 'mat', w: 45 }, { k: 'star5', w: s5 ? 5 : 0 }, { k: 'gear', w: 50 }].filter((x) => x.w > 0);
}

export const tmMatCount = (lv, cave = {}) => 1 + (lv >= TM_STAR5_FROM ? 1 : 0) + (cave.gold ? 2 : cave.mystery ? 1 : 0);

export function pickTmStar5(rng, lv, cave) {
const list = (TM_THEMES[cave?.theme]?.star5 || []).filter((id) => ITEMS[id]);
if (!list.length) return null;
const step = tmGearStepOf(lv) + (cave.gold ? 1 : 0);
const ok = list.filter((id) => (ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0) <= step);
if (ok.length) return rng.pick(ok);
const low = Math.min(...list.map((id) => ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0));
return rng.pick(list.filter((id) => (ITEMS[id].tmStep ?? ITEMS[id].rank ?? 0) === low));
}
const tmGearStepOf = (lv) => (lv >= 46 ? 15 : lv >= 41 ? 14 : lv >= 36 ? 13 : lv >= 33 ? 12 : lv >= 30 ? 11 : lv >= 26 ? 10 : 9);

function gearCave(cave) {
if (!cave) return null;
const th = TM_THEMES[cave.theme];
return th?.gearTheme ? { theme: th.gearTheme, word: th.gearTheme === cave.theme ? cave.word : undefined } : cave;
}

function hiddenLoot(rng, lv, cave) {
const r = rng.next();
const mat = TM_THEMES[cave?.theme]?.mat;
if (r < 0.3 && mat) return { item: mat, n: 1 };
if (r < 0.55) return { item: 'elf_drink', n: 1 };
if (r < 0.7 && lv >= 3) return { item: rng.pick(TM_STONES) };
return { gold: Math.round((300 + lv * 160) * rng.float(0.9, 1.3) * REWARD_GOLD_RATE / 10) * 10 };
}
function chestLootBase(rng, lv, kind = 'normal', cave = null) {
const pools = equipPools();
const rank = equipRankOf(lv);
const rare = () => {
const shoes = luckyShoesRate(lv, kind);
if (shoes > 0 && rng.chance(shoes)) return { item: LUCKY_SHOES };
const id = pickTmGear(rng, lv, cave, kind);
return id ? { item: id } : { item: 'revive_flower' };
};
const equip = () => {
const list = pools.shop(rank);
return list.length ? { item: rng.pick(list) } : { gold: 100 };
};

const mat = () => {
const pool = lv >= 5 ? [['star_shard', 1], ['silver_shard', 2]] : lv >= 3 ? [['silver_shard', 1], ['star_shard', 1], ['iron_shard', 3]] : [['iron_shard', 2], ['beast_fang', 2], ['magic_powder', 2]];
const [item, n] = rng.pick(pool);
return { item, n };
};

const stone = () => (lv >= TM_LIMIT_LV && rng.chance(0.6) ? { item: 'limit_stone', n: 1 } : mat());
if (kind === 'bossA') return rng.chance(0.5) ? rare() : stone();
if (kind === 'bossB') {
const r = rng.next();
if (r < 0.45) return { gold: Math.round((400 + lv * 220) * rng.float(0.9, 1.2) * REWARD_GOLD_RATE / 10) * 10 };
if (r < 0.75) return lv >= 3 && rng.chance(0.5) ? { item: rng.pick(TM_STONES) } : { item: rng.pick(TM_GOODIES), n: 2 };
return { item: rng.pick(['revive_flower', 'magic_water']), n: 2 };
}
const r = rng.next();


const rareP = 0.04 + Math.min(lv, TM_RARE_LV_CAP) * 0.004;
if (r < rareP) return rare();
if (r < rareP + 0.05) return equip();
if (r < rareP + 0.15) return mat();

if (r < rareP + 0.28) return lv >= 3 && rng.chance(0.15) ? { item: rng.pick(TM_STONES) } : { item: rng.pick(TM_GOODIES) };
if (r < rareP + 0.57) return { gold: Math.round((50 + lv * 40) * rng.float(0.7, 1.4) * REWARD_GOLD_RATE / 10) * 10 };
const list = CONSUMABLES.filter(([, , a, b]) => lv >= a && lv <= b).map(([id, w]) => ({ id, w }));
const id = rng.weighted(list).id;
return { item: id, n: id === 'herb' ? 3 : 1 };
}





export const TM_DROP_NORMAL = 1 / 500;
export const TM_DROP_STRONG = 1 / 300;
export const TM_DROP_CAVE = 1 / 250;
export function mapDropRate({ inCave = false, boss = false, fixed = false, maxEnemyLv = 1, playerLv = 1 } = {}) {
if (fixed) return boss ? 0.5 : 0;
if (inCave) return TM_DROP_CAVE;
if (maxEnemyLv >= playerLv - 2) return TM_DROP_STRONG;
return TM_DROP_NORMAL;
}

export const TM_BOSS_NEXT = 0.5;
export const tmBossNextRate = (seed) => (tmFlagsOf(seed).gold ? 1 : TM_BOSS_NEXT);

export function dropMapLevel(rng, enemyLv) {
const base = Math.round((enemyLv - 8) / 2);
return clamp(base + (rng.chance(0.3) ? 1 : 0) - (rng.chance(0.2) ? 1 : 0), 1, TM_LV_MAX);
}

export function nextMapLevel(rng, lv) {
const r = rng.next();
return clamp(lv + (r < 0.45 ? 0 : r < 0.9 ? 1 : 2), 1, TM_LV_MAX);
}




export function repairTreasureMaps(c) {
if (!c || (c.treasureMaps === undefined && c.tmPending === undefined)) return;
const seen = new Set();
const fix = (list) => {
const out = [];
for (const tm of Array.isArray(list) ? list : []) {
if (!tm || typeof tm !== 'object') continue;
const seed = Number(tm.seed);
if (!Number.isInteger(seed) || seed < 0 || seed > 0x7fffffff || seen.has(seed)) continue;
if (!SPOT_CODE[tm.map] || !Number.isInteger(tm.x) || !Number.isInteger(tm.y) || tm.x < 0 || tm.y < 0 || tm.x > 999 || tm.y > 999) continue;
seen.add(seed);
const rec = { id: seed36(seed), seed, lv: clamp(Math.floor(Number(tm.lv) || 1), 1, TM_LV_MAX), map: tm.map, x: tm.x, y: tm.y, found: !!tm.found, cleared: !!tm.cleared };
if (tm.known) rec.known = true;
if (Number.isFinite(tm.at)) rec.at = tm.at;
out.push(rec);
}
return out;
};
if (c.treasureMaps !== undefined && !Array.isArray(c.treasureMaps)) delete c.treasureMaps;
const held = c.treasureMaps === undefined ? undefined : fix(c.treasureMaps);

const pend = fix(c.tmPending).map((t) => ({ ...t, found: false, cleared: false }));
delete c.tmPending;
if (held || pend.length) c.treasureMaps = [...(held || []), ...pend].slice(0, TM_MAX);
}


export function mergeTreasureMaps(b, a, t) {
const list = (x) => (Array.isArray(x) ? x.filter((e) => e && e.id) : []);
const B = new Map(list(b).map((e) => [e.id, e]));
const A = new Map(list(a).map((e) => [e.id, e]));
const T = new Map(list(t).map((e) => [e.id, e]));
if (!A.size && !T.size && !B.size) return undefined;
const out = [];
for (const [id, e] of [...A, ...T]) {
if (out.some((x) => x.id === id)) continue;
if (B.has(id) && (!A.has(id) || !T.has(id))) continue;
const ea = A.get(id), et = T.get(id);
const m = { ...(ea || et) };
m.found = !!(ea?.found || et?.found);
m.cleared = !!(ea?.cleared || et?.cleared);
if (ea?.known || et?.known) m.known = true;
out.push(JSON.parse(JSON.stringify(m)));
}
return out.slice(0, TM_MAX);
}
