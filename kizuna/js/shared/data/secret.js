

























import { MONSTERS } from './monsters.js?v=920969a41edb';
import { registerVariant, variantFits, variantId } from './variants.js?v=920969a41edb';
import { ITEMS, SLOTS } from './items.js?v=920969a41edb';
import { ENCOUNTER_TABLES, ZONE_BG, FIXED_ENCOUNTERS } from './encounters.js?v=920969a41edb';
import { makeRng } from '../rng.js?v=920969a41edb';
import { rewardGold } from './difficulty.js?v=920969a41edb';
import { pickSdGear, SD_GEAR_FROM } from './rare-loot.js?v=920969a41edb';
import { sdGuardStrength } from './secret-guard.js?v=920969a41edb';

import { dqKeyDue } from './companions-dqm.js?v=920969a41edb';

import { newPackedSeed } from './secret-themes.js?v=920969a41edb';

export const SD_GATE = 'sd_gate';
export const SD_NAME = '秘密のダンジョン';
export const SD_OPEN_FLAG = 'c1_town'; // ルミナの町に 着いたら 入口が 開く
export const SD_REST_EVERY = 5; // 5階ごとに 休み所
export const SD_GUARD_EVERY = 10; // 10階ごとの 休み所に 番人
export const SD_MAX = 999; // 階の 番号の 上限（ID の 形のため。ほんとうは 終わりが ない）
export const SD_BOARD_MAX = 10; // 記録の 板に 出す 人数

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));


export const SD_SEED_MAX = 0x7fffffff;
const okSeed = (v) => Number.isInteger(v) && v > 0 && v <= SD_SEED_MAX;

export const sdFloorId = (f, seed = 0) => (okSeed(seed) ? `sd_${f}_${seed.toString(36)}` : `sd_${f}`);
const FLOOR_ID = /^sd_([1-9]\d{0,2})(?:_([0-9a-z]{1,6}))?$/;
function parseId(id) {
const m = typeof id === 'string' ? FLOOR_ID.exec(id) : null;
if (!m) return null;
const seed = m[2] ? parseInt(m[2], 36) : 0;
if (m[2] && !okSeed(seed)) return null;
return { f: Number(m[1]), seed };
}

export function sdFloorOf(id) {
return parseId(id)?.f || 0;
}

export function sdRunSeedOf(id) {
return parseId(id)?.seed || 0;
}


export function newSdSeed(rng, mask = 0) {
return newPackedSeed(rng, mask);
}
export const isSdFloorId = (id) => sdFloorOf(id) > 0;
export const isSdMapId = (id) => id === SD_GATE || isSdFloorId(id);
export const isRestFloor = (f) => f > 0 && f % SD_REST_EVERY === 0;
export const isGuardFloor = (f) => f > 0 && f % SD_GUARD_EVERY === 0;


export function sdSeed(f) {
let h = Math.imul(f + 0x2545, 0x9e3779b1) ^ 0x5d1c0de;
h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
return (h ^ (h >>> 16)) & 0x7fffffff;
}

export function sdFloorSeed(f, seed = 0) {
if (!okSeed(seed)) return sdSeed(f);
let h = Math.imul(seed ^ 0x51ed27, 0x9e3779b1) ^ Math.imul(f + 0x2545, 0x85ebca6b);
h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
return (h ^ (h >>> 16)) & 0x7fffffff;
}




export const SD_SPECIAL_FROM = 6;
export const SD_SPECIAL_RATE = 0.6;
export function sdSpecialOf(f, seed = 0) {
if (!okSeed(seed) || f < SD_SPECIAL_FROM || f % SD_REST_EVERY === 0) return null;
const block = Math.floor(f / SD_REST_EVERY);
const r = makeRng((sdFloorSeed(block * SD_REST_EVERY, seed) ^ 0x5bec1a1) >>> 0);
if (!r.chance(SD_SPECIAL_RATE)) return null;
const at = block * SD_REST_EVERY + r.int(1, SD_REST_EVERY - 1);
const kind = r.chance(0.5) ? 'inn' : 'shop';
return at === f ? kind : null;
}

export const sdInnPrice = (f) => Math.round((15 + 5 * Math.max(1, f)) / 10) * 10;




export function sdEnemyLv(f) {
return 3 + f;
}


export function sdPower(f) {
return f <= 30 ? 1 : Math.round((1 + (f - 30) * 0.03) * 100) / 100;
}

export function sdRecommendLv(f) {
return sdEnemyLv(f) + 1;
}

export function sdLayoutLv(f) {
return clamp(1 + Math.floor(f / 12), 1, 4);
}


export const SD_BANDS = [
{ from: 1, theme: 'sd_moss', bg: 'sd_moss', dark: false, label: 'こけむした石の階' },
{ from: 10, theme: 'sd_aqua', bg: 'sd_aqua', dark: false, label: '青いすいしょうの階' },
{ from: 20, theme: 'sd_violet', bg: 'sd_violet', dark: true, label: 'むらさきのきりの階' },
{ from: 30, theme: 'sd_crimson', bg: 'sd_crimson', dark: true, label: '赤い炎の階' },
{ from: 40, theme: 'sd_gold', bg: 'sd_gold', dark: true, label: '黄金の古代の階' },
{ from: 50, theme: 'sd_star', bg: 'sd_star', dark: true, label: '星空のはての階' },
];
export function sdBand(f) {
let b = SD_BANDS[0];
for (const x of SD_BANDS) if (f >= x.from) b = x;
return b;
}



const NOT_IN_POOL = new Set([
'rock_shard', 'shadow_soldier', 'kirakira', 'gold_beetle', 'water_prison', 'prison_guard', 'utsushimi', 'royal_mummy',
]);
let poolCache = null;
export function sdMonsterPool() {
if (!poolCache) {
poolCache = Object.entries(MONSTERS)
.filter(([id, m]) => !m.boss && !m.breedOnly && !NOT_IN_POOL.has(id) && !id.startsWith('tm_') && (m.exp || 0) > 0 && Array.isArray(m.actions))
.map(([id]) => id)
.sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv || (a < b ? -1 : 1));
}
return poolCache;
}

export const sdZone = (f) => `sd${f}`;


function sdCandidates(f) {
const L = sdEnemyLv(f);
const pool = sdMonsterPool();
const cand = pool.filter((sp) => MONSTERS[sp].lv <= L + 1 && MONSTERS[sp].lv >= L - 8);
if (cand.length >= 6) return cand;
return pool.slice().sort((a, b) => Math.abs(MONSTERS[a].lv - L) - Math.abs(MONSTERS[b].lv - L) || (a < b ? -1 : 1)).slice(0, 8);
}



export const SD_VARIANT_FROM = 40;
export const sdVariantRate = (f) => (f < SD_VARIANT_FROM ? 0 : Math.min(0.45, 0.15 + (f - SD_VARIANT_FROM) * 0.006));

export function sdVariantKinds(f) {
if (f < SD_VARIANT_FROM) return [];
return ['dark', ...(f >= 50 ? ['shadow'] : []), ...(f >= 60 ? ['red'] : [])];
}

let variantBaseCache = null;
export function sdVariantBases() {
if (!variantBaseCache) {
const set = new Set(sdCandidates(SD_VARIANT_FROM));
const top = sdMonsterPool().slice().sort((a, b) => MONSTERS[b].lv - MONSTERS[a].lv || (a < b ? -1 : 1)).slice(0, 8);
for (const sp of sdMonsterPool()) if (MONSTERS[sp].lv >= sdEnemyLv(SD_VARIANT_FROM) - 8) set.add(sp);
for (const sp of top) set.add(sp);
variantBaseCache = [...set].sort();
}
return variantBaseCache;
}
export function registerSdVariants() {
const out = [];
for (const sp of sdVariantBases()) for (const k of ['dark', 'shadow', 'red', 'gold']) if (variantFits(sp, k) && registerVariant(sp, k)) out.push(variantId(sp, k));
return out;
}


export function ensureSdTable(f) {
const zone = sdZone(f);
if (ENCOUNTER_TABLES[zone]) return zone;
const cand = sdCandidates(f);
const r = makeRng((sdSeed(f) ^ 0x6d0b5) >>> 0);
const pick = r.shuffle(cand.slice()).slice(0, 5).sort((a, b) => MONSTERS[a].lv - MONSTERS[b].lv);
const max = (sp) => (MONSTERS[sp].size === 'l' ? 2 : 3);
const table = pick.map((sp) => ({ w: 3, group: [[sp, 1, max(sp)]] }));
for (let i = 0; i + 1 < pick.length; i += 2) table.push({ w: 2, group: [[pick[i + 1], 1, 2], [pick[i], 1, 1]] });

const rate = sdVariantRate(f);
if (rate > 0) {
const W = table.reduce((t, e) => t + e.w, 0);
const VW = (W * rate) / (1 - rate);
const kinds = sdVariantKinds(f);
const vs = [];
for (const sp of r.shuffle(pick.slice())) {
const k = r.pick(kinds);
if (variantFits(sp, k) && MONSTERS[variantId(sp, k)]) vs.push([sp, variantId(sp, k)]);
if (vs.length >= 2) break;
}
const gold = pick.map((sp) => variantId(sp, 'gold')).find((id) => MONSTERS[id]);
const each = (gold ? VW * 0.85 : VW) / Math.max(1, vs.length);
for (const [sp, v] of vs) {
table.push({ w: each * 0.6, group: [[v, 1, max(sp) - 1]] });
table.push({ w: each * 0.4, group: [[v, 1, 1], [sp, 1, 2]] });
}
if (gold) table.push({ w: vs.length ? VW * 0.15 : VW, group: [[gold, 1, 1]] });
}
ENCOUNTER_TABLES[zone] = table;
ZONE_BG[zone] = sdBand(f).bg;
return zone;
}



export const SD_GUARDS = [
'tm_golem', 'giant_squid', 'tm_panther', 'blizzard_mammoth', 'tm_knight', 'flame_knight', 'tm_dragon',
'trial_guardian', 'tm_serpent', 'armor_scorpion', 'tm_king', 'storm_general', 'magma_golem', 'sand_whale',
];
export function sdGuardian(f) {
const i = Math.max(0, Math.floor(f / SD_GUARD_EVERY) - 1);
return SD_GUARDS[i % SD_GUARDS.length];
}
export const sdGuardLv = (f) => sdGuardStrength(f).lv; // 強さの 数式は data/secret-guard.js（第32回 A）

export function sdGuardEncounter(f) {
const id = `sdguard_${f}`;
const g = sdGuardStrength(f, sdGuardian(f));
FIXED_ENCOUNTERS[id] = {
group: [[sdGuardian(f), 1, 1]], bg: 'sd_guard', bgm: 'boss', canFlee: false, boss: true,
enemyLv: g.lv, enemyPow: g.pow,
};
return id;
}



const SD_GOODIES = ['elf_drink', 'revive_flower'];
let equipCache = null;
function equipPools() {
if (equipCache) return equipCache;
const all = Object.entries(ITEMS).filter(([id, it]) => SLOTS.includes(it.type) && !it.unique && it.rank && !id.includes('+') && !it.src);
equipCache = {
shop: (rank) => all.filter(([, it]) => !it.star && it.price > 0 && it.rank === rank).map(([id]) => id).sort(),
star: (rank) => all.filter(([, it]) => it.star && it.rank <= rank && it.rank >= rank - 2).map(([id]) => id).sort(),
};
return equipCache;
}

export const sdEquipRank = (f) => clamp(1 + Math.ceil(f / 10), 2, 7);
export const sdStarRank = (f) => clamp(3 + Math.floor(f / 20), 4, 7);


export const SD_MEW_FLOOR = 50;



export const SD_LIMIT_FROM = 30;
export function sdBigReward(f) {
const r = makeRng((sdSeed(f) ^ 0xb16b00b) >>> 0);
const out = [{ gold: rewardGold(Math.min(50000, 100 * f)) }];
out.push({ item: r.pick(SD_GOODIES), n: f >= 30 ? 2 : 1 });
if (f % 10 === 0) out.push({ medal: true });
if (f % 10 === 5) {
const list = equipPools().shop(sdEquipRank(f));
if (list.length) out.push({ item: r.pick(list), n: 1 });
}
if (f % 20 === 0) {
const list = equipPools().star(sdStarRank(f));
if (list.length) out.push({ item: r.pick(list), n: 1 });
}
if (f >= 50 && f % 10 === 0) out.push({ item: 'revive_flower', n: 2 });

if (f >= SD_LIMIT_FROM) out.push({ item: 'limit_stone', n: f % 10 === 0 ? 2 : 1 });

if (f >= SD_GEAR_FROM) {
const id = pickSdGear(r, f);
if (id) out.push({ item: id, n: 1 });
}

if (f === SD_MEW_FLOOR) out.push({ item: 'mew_gene', n: 1 });
return out;
}


export const SD_KOYOMI_FLOOR = 40;


export function sdKeyRewards(f, c) {
return f === SD_KOYOMI_FLOOR && dqKeyDue(c, 'koyomi_book') ? [{ item: 'koyomi_book', n: 1 }] : [];
}


export function sdSmallReward(f, rng) {
const list = [
{ k: 'gold', w: 4 },
{ k: 'herb', w: f < 15 ? 3 : 1 },
{ k: 'magic_water', w: 3 },
{ k: 'elf_drink', w: 1 + Math.floor(f / 25) },
{ k: 'revive_flower', w: f >= 10 ? 2 : 0 },
{ k: 'star_shard', w: f >= 15 ? 1 : 0 },

{ k: 'sdgear', w: f >= 30 ? 1 : 0 },

{ k: 'limit_stone', w: f >= SD_LIMIT_FROM ? 1 : 0 },
].filter((x) => x.w > 0);
const k = rng.weighted(list).k;
if (k === 'gold') return { gold: rewardGold(Math.min(20000, 20 * f)) };
if (k === 'herb') return { item: 'herb', n: 3 };
if (k === 'sdgear') return { item: pickSdGear(rng, f) || 'revive_flower', n: 1 };
return { item: k, n: 1 };
}


export function rewardText(e) {
if (e.gold) return `${e.gold}ゴールド`;
if (e.medal) return '小さなメダル';
const name = ITEMS[e.item]?.name || e.item;
return e.n > 1 ? `${name}を${e.n}個` : name;
}

export const sdMedalId = (f) => `sd${f}`;


const names = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && x).map((x) => x.slice(0, 16)))].slice(0, 4) : []);
const floorList = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => Number.isInteger(x) && x > 0 && x <= SD_MAX))].sort((a, b) => a - b) : []);


export function repairSecret(c) {
if (!c || c.sd === undefined) return;
const s = c.sd;
if (!s || typeof s !== 'object' || Array.isArray(s)) {
delete c.sd;
return;
}
const best = Math.floor(Number(s.best));
const out = { best: Number.isFinite(best) ? clamp(best, 0, SD_MAX) : 0 };
if (out.best > 0 && Number.isFinite(s.at)) out.at = s.at;
if (out.best > 0) out.with = names(s.with);
out.got = floorList(s.got).filter(isRestFloor);
const tries = Math.floor(Number(s.tries));
out.tries = Number.isFinite(tries) ? Math.max(0, tries) : 0;

const sv = s.save === undefined ? out.best : Math.floor(Number(s.save));
out.save = Number.isFinite(sv) ? sdSaveFloor(clamp(sv, 0, SD_MAX)) : 0;
const r = s.run;
const rf = Math.floor(Number(r?.f));
if (r && typeof r === 'object' && Number.isFinite(rf) && rf >= 0 && rf <= SD_MAX) {
out.run = { f: rf, took: floorList(r.took) };
if (r.mid) out.run.mid = true;
if (okSeed(r.seed)) out.run.seed = r.seed;
}
c.sd = out;
}

export function sdRecordOf(c) {
const s = c?.sd;
return {
best: Number.isFinite(s?.best) ? s.best : 0, at: s?.at || null, with: Array.isArray(s?.with) ? s.with : [], got: Array.isArray(s?.got) ? s.got : [], tries: s?.tries || 0,
save: sdSaveOf(c),
};
}



export const sdSaveFloor = (f) => Math.max(0, Math.floor((Number(f) || 0) / SD_REST_EVERY) * SD_REST_EVERY);

export function sdSaveOf(c) {
const v = c?.sd?.save;
if (v === undefined) return sdSaveFloor(c?.sd?.best); // 前の 版の セーブ（repairSecret の 前）
return Number.isFinite(v) ? sdSaveFloor(clamp(v, 0, SD_MAX)) : 0;
}

export function noteSdSave(c, f) {
c.sd = c.sd && typeof c.sd === 'object' ? c.sd : { best: 0, got: [], tries: 0 };
const now = sdSaveOf(c);
const v = isRestFloor(f) ? f : 0;
c.sd.save = Math.max(now, v);
return v > now;
}

export function sdStartFloors(...saves) {
const top = saves.length ? Math.min(...saves.map((v) => sdSaveFloor(v))) : 0;
const out = [1];
for (let f = SD_REST_EVERY; f <= top; f += SD_REST_EVERY) out.push(f);
return out;
}

export function sdStartText(save) {
const s = sdSaveFloor(save);
if (!s) return '地下1階から始められる（休み所で記録すると、その階からも始められる）';
return `地下1階・${s === SD_REST_EVERY ? `${s}階` : `${SD_REST_EVERY}〜${s}階（5階ごと）`}から始められる`;
}


export function noteSdFloor(c, f, withNames, now) {
c.sd = c.sd && typeof c.sd === 'object' ? c.sd : { best: 0, got: [], tries: 0 };
if (!(f > (c.sd.best || 0))) return false;
c.sd.best = f;
c.sd.at = now;
c.sd.with = names(withNames);
return true;
}


export function mergeSecret(b, a, t) {
if (!a && !t) return undefined;
const A = a || {}, T = t || {}, B = b || {};
const top = (T.best || 0) > (A.best || 0) || ((T.best || 0) === (A.best || 0) && (T.at || 0) && (!A.at || T.at < A.at)) ? T : A;
const out = { best: top.best || 0 };
if (out.best > 0) {
if (Number.isFinite(top.at)) out.at = top.at;
out.with = Array.isArray(top.with) ? top.with.slice() : [];
}
out.got = [...new Set([...(A.got || []), ...(T.got || [])])].sort((x, y) => x - y);
out.tries = Math.max(0, (A.tries || 0) + (T.tries || 0) - (B.tries || 0), A.tries || 0, T.tries || 0);

out.save = Math.max(sdSaveOf({ sd: A }), sdSaveOf({ sd: T }));
const run = (a ? A.run : T.run) || A.run || T.run;
if (run) out.run = JSON.parse(JSON.stringify(run));
return out;
}


export function sdBoardRows(characters, limit = SD_BOARD_MAX) {
const rows = [];
for (const c of Object.values(characters || {})) {
if (!c || c.species) continue;
const r = sdRecordOf(c);
if (!(r.best > 0)) continue;
rows.push({ id: c.id, name: c.name, best: r.best, at: r.at, with: r.with, level: c.level, job: c.job });
}
rows.sort((x, y) => y.best - x.best || (x.at || 9e15) - (y.at || 9e15) || (x.name < y.name ? -1 : 1));
return rows.slice(0, limit).map((r, i) => ({ ...r, rank: i + 1 }));
}


export function sdDate(t) {
if (!Number.isFinite(t)) return '';
const d = new Date(t);
return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export function sdRecordText(r) {
if (!(r?.best > 0)) return 'まだ記録がない';
const parts = [sdDate(r.at), r.with?.length ? `${r.with.join('・')}と一緒` : ''].filter(Boolean);
return `地下${r.best}階${parts.length ? `（${parts.join('・')}）` : ''}`;
}


registerSdVariants();
