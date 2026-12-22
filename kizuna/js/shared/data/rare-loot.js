





import { ITEMS, baseItemId } from './items.js?v=a8f9a6908581';
import { MONSTERS } from './monsters.js?v=a8f9a6908581';
import { RARITY_OVERRIDE, defaultRarity, starsFor, isShopGear } from './items-rare.js?v=a8f9a6908581';

export const RARITY_MAX = 5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EQUIP_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];


export function rarityOf(id) {
const bid = baseItemId(id);
const it = ITEMS[bid];
if (!it || !EQUIP_TYPES.includes(it.type)) return 0;
if (Number.isInteger(it.rarity)) return clamp(it.rarity, 0, RARITY_MAX);

return RARITY_OVERRIDE[bid] ?? defaultRarity(it);
}

export function starsOf(id) {
return starsFor(ITEMS[baseItemId(id)]);
}
export const rarityStars = (id) => '★'.repeat(starsOf(id));

export const isShopItem = (id) => isShopGear(ITEMS[baseItemId(id)]);


const SRC_TEXT = {
tm: '宝の洞窟でしか手に入らない', boss: 'ボスからしか手に入らない', region: '魔物がまれに落とす', sd: '秘密のダンジョンでしか手に入らない',
alchemy: '錬金でしか作れない', reborn: '普通には手に入らない', ruin: '神殿の宝箱でしか手に入らない', memory: '迷宮の宝箱でしか手に入らない',

earth: '大地の神殿の宝箱でしか手に入らない', bossrare: 'ボスがまれに落とす', gift: 'たくされた品（ほかでは手に入らない）',

castle: '影の城の宝箱でしか手に入らない', phantom: 'まぼろしからしか手に入らない',

past: '千年前の宝箱でしか手に入らない', pastboss: '時の魔物からしか手に入らない',

road: '星めぐりの古道の宝箱でしか手に入らない',

tokei: '時計塔の宝箱でしか手に入らない',

clear6: '時計塔のてっぺんでしか手に入らない',

c7: '緑の水の神殿の宝箱でしか手に入らない', letter7: '時を越える手紙でしか手に入らない',

c7s: 'しずむ前の島の灯台の宝箱でしか手に入らない',

c7i: '氷の竜の城の宝箱でしか手に入らない',

c8a: '月の王宮の地下迷宮の宝箱でしか手に入らない',

c8b: 'よみの海底神殿の宝箱でしか手に入らない',

c8c: 'くろがねの空中要塞の宝箱でしか手に入らない',

c8r: '時のはざまの宝箱でしか手に入らない',

c9a: '星ふるえの夜の宝箱でしか手に入らない',

c9b: '鉱山の底の先の宝箱でしか手に入らない',

c9c: 'さかさのピラミッドの宝箱でしか手に入らない',

c9d: '双子の道の宝箱でしか手に入らない',

c10r: '炎の山の下の古い道の宝箱でしか手に入らない',
c10g: '根の国の宝箱でしか手に入らない',

c10b: '水鏡のうらの宝箱でしか手に入らない',
c10w: '氷の下の道の宝箱でしか手に入らない',

c10i: '空の小島の宝箱でしか手に入らない',
c10f: '少年のとりでの宝箱でしか手に入らない',

c10d: '星の階段の宝箱でしか手に入らない',

c11a: '星の海の宝箱でしか手に入らない',

c11b: '月の都の宝箱でしか手に入らない',

c11c: 'はかりの回廊の宝箱でしか手に入らない',

c11d: 'かがやきの塔の宝箱でしか手に入らない',

casino: 'カジノの景品でしか手に入らない', sugoroku: 'すごろくでしか手に入らない',

arena: '闘技場のごほうびでしか手に入らない',

final: '魔王ソリトゥスからしか手に入らない',

r88: '普通には手に入らない',

job5: '宝の地図の主からしか手に入らない',

c12d: '水の国の王からしか手に入らない',

c13d: '四つの国の王からしか手に入らない',
};


export const GONE_CHEST_SRC = new Set(['ruin', 'memory', 'earth', 'castle', 'past', 'road', 'tokei', 'c7', 'c7s', 'c7i', 'c8a', 'c8b', 'c8c', 'c8r',
'c9a', 'c9b', 'c9c', 'c9d', 'c10r', 'c10g', 'c10b', 'c10w', 'c10i', 'c10f', 'c10d', 'c11a', 'c11b', 'c11c', 'c11d']);
export const GONE_ALCHEMY = new Set(['et_alch_sword', 'et_alch_mail', 'cs_alch_sword', 'cs_alch_mail', 'cs_alch_crown', 'p6_alch_sword', 'p6_alch_mail']);
export function rareWhereText(id) {
const it = ITEMS[baseItemId(id)];
if (!it || !EQUIP_TYPES.includes(it.type) || isShopGear(it)) return '';
if (GONE_CHEST_SRC.has(it.src) && SRC_TEXT[it.src]) return `前は${SRC_TEXT[it.src].replace('でしか手に入らない', '')}にあった品（今は手に入らない）`;
if (it.src === 'alchemy') return GONE_ALCHEMY.has(baseItemId(id)) ? '前は錬金で作った品（今は手に入らない）' : '不思議な鍛冶で作る';
if (SRC_TEXT[it.src]) return SRC_TEXT[it.src];
if (it.forge) return '不思議な鍛冶で作る';
return '店では買えない';
}


const EL = { fire: '炎', ice: '氷', water: '水', wind: '風', blast: '爆発', bolt: '雷', light: '光', dark: '闇', void: '消滅' };
const ST = { sleep: 'ねむり', paralyze: 'マヒ', confuse: '混乱', blind: 'マヌーサ', silence: 'マホトーン', poison: '毒' };
export function traitText(id) {
const it = ITEMS[id];
if (!it) return '';
const out = [];
const res = Object.entries(it.resist || {});
const els = res.filter(([k, v]) => EL[k] && v < 1).map(([k]) => EL[k]);
if (els.length) out.push(`${els.join('・')}に強い`);
const sts = res.filter(([k, v]) => ST[k] && v < 1).map(([k]) => ST[k]);
if (sts.length) out.push(`${sts.join('・')}にかかりにくい`);
if (it.crit > 0) out.push(`会心が出やすい（+${Math.round(it.crit * 100)}%）`);
if (it.mpRegen > 0) out.push(`行動するたびにMP+${it.mpRegen}`);
if (it.onHit && ST[it.onHit.status]) out.push(`時々敵を${ST[it.onHit.status]}に`);
return out.join('・');
}


let cache = null;
function lists() {
if (cache) return cache;
const all = Object.entries(ITEMS).filter(([, it]) => it && it.src && !it.base && EQUIP_TYPES.includes(it.type));
cache = {
tm: all.filter(([, it]) => it.src === 'tm').map(([id]) => id),
boss: all.filter(([, it]) => it.src === 'boss').map(([id]) => id),
region: all.filter(([, it]) => it.src === 'region').map(([id]) => id),
sd: all.filter(([, it]) => it.src === 'sd').map(([id]) => id),
};
return cache;
}
export const rareIds = (src) => lists()[src] || [];



export const TM_WORD_GROUP = { 大地: 'rock', 岩: 'rock', まぼろし: 'mirage', ねむり: 'sleep', ひみつ: 'secret', 古代: 'ancient' };

export const TM_THEME_GROUP = { ice: 'ice', lava: 'fire' };

export const TM_THEME_GROUPS = { earth: ['rock', 'mirage', 'sleep', 'secret', 'ancient'], ice: ['ice'], lava: ['fire'] };
export function tmGroupOf(theme, word) {
return TM_THEME_GROUP[theme] || TM_WORD_GROUP[word] || 'rock';
}



export const TM_GEAR_DEEP = 26;
export const tmGearRank = (lv) => ((lv || 1) >= TM_GEAR_DEEP ? 10 : clamp(2 + Math.floor((lv || 1) / 2), 2, 8));



export const TM_GEAR_C7 = 36;

export const TM_GEAR_C8 = 41;

export const TM_GEAR_END8 = 46;
export const tmGearStep = (lv) => ((lv || 1) >= TM_GEAR_END8 ? 15 : (lv || 1) >= TM_GEAR_C8 ? 14 : (lv || 1) >= TM_GEAR_C7 ? 13 : (lv || 1) >= 33 ? 12 : (lv || 1) >= 30 ? 11 : tmGearRank(lv));
export const tmStepOf = (it) => it?.tmStep ?? it?.rank ?? 0;


export function tmRarityWeights(lv, kind = 'normal') {
if (lv >= TM_GEAR_DEEP) return kind === 'bossA' ? [{ k: 3, w: 2 }, { k: 4, w: 3 }] : [{ k: 3, w: 3 }, { k: 4, w: lv >= 30 ? 2 : 1 }];
if (kind === 'bossA') return [{ k: 2, w: 2 }, { k: 3, w: 5 }, { k: 4, w: lv >= 6 ? 3 : 1 }];
return [{ k: 2, w: 6 }, { k: 3, w: lv >= 4 ? 3 : 1 }, { k: 4, w: lv >= 8 ? 1 : 0 }].filter((x) => x.w > 0);
}

export function pickTmGear(rng, lv, cave = null, kind = 'normal') {
const theme = cave?.theme && TM_THEME_GROUPS[cave.theme] ? cave.theme : 'earth';
const grp = tmGroupOf(theme, cave?.word);

const R = tmGearStep(lv);
const weights = tmRarityWeights(lv, kind);
const rar = rng.weighted(weights).k;
const top = Math.max(...weights.map((x) => x.k));

const ids = R >= 10 ? rareIds('tm').filter((id) => ITEMS[id].tmStep) : rareIds('tm');
const inTheme = (it) => TM_THEME_GROUPS[theme].includes(it.grp);
const near = (it, d) => tmStepOf(it) >= R - d && tmStepOf(it) <= R;

const tries = [
(it) => it.grp === grp && it.rarity === rar && near(it, 1),
(it) => it.grp === grp && Math.abs(it.rarity - rar) <= 1 && it.rarity <= top && near(it, 1),
(it) => it.grp === grp && it.rarity <= top && near(it, 2),
(it) => inTheme(it) && it.rarity <= top && near(it, 1),
(it) => inTheme(it) && tmStepOf(it) <= R,
(it) => tmStepOf(it) <= R,
];
for (const ok of tries) {
const list = ids.filter((id) => ok(ITEMS[id]));
if (list.length) return rng.pick(list);
}
return null;
}

export const TM_RARE_LV_CAP = 25;

export const LUCKY_SHOES = 'koufuku_kutsu';

export function luckyShoesRate(lv, kind = 'normal') {
if (!ITEMS[LUCKY_SHOES]) return 0;
if (kind === 'bossA') return lv >= 4 ? 0.04 + Math.min(lv, TM_RARE_LV_CAP) * 0.005 : 0;
return lv >= 6 ? 0.03 : 0;
}



export const BOSS_RARE_N = 1;
export function bossRareOf(species) {
return rareIds('boss').find((id) => ITEMS[id].boss === species) || null;
}

export const REGION_RARE_N = 500;



export const REGION_NAMES = { 1: 'ミドリナ', 2: '海', 3: 'シロガネ', 4: 'コガネ', 5: '星の塔', 6: '空', 7: 'まだ見ぬ大陸' };
export function regionOf(species) {
const m = MONSTERS[species];
if (!m || m.boss || m.breedOnly || !(m.exp > 0) || String(species).startsWith('tm_')) return 0;

if (m.region) return m.region;
const lv = m.lv || 1;
return lv <= 9 ? 1 : lv <= 16 ? 2 : lv <= 28 ? 3 : lv <= 38 ? 4 : 5;
}
export function regionRareList(species) {
const r = regionOf(species);
return r ? rareIds('region').filter((id) => ITEMS[id].region === r) : [];
}



export const SD_GEAR_FROM = 20;
export const sdGearRank = (f) => (f >= SD_GEAR_FROM ? clamp(5 + Math.floor((f - SD_GEAR_FROM) / 10), 5, 10) : 0);

export function sdRarityWeights(f) {
const R = sdGearRank(f);
if (R <= 7) return [{ k: 4, w: 1 }];
if (R === 8) return [{ k: 4, w: 3 }, { k: 5, w: 1 }];
return [{ k: 5, w: 1 }];
}
export function pickSdGear(rng, f) {
const R = sdGearRank(f);
if (!R) return null;
const rar = rng.weighted(sdRarityWeights(f)).k;
const ids = rareIds('sd');
const tries = [
(it) => it.rarity === rar && it.rank >= R - 1 && it.rank <= R,
(it) => it.rank >= R - 1 && it.rank <= R,
(it) => it.rank <= R,
];
for (const ok of tries) {
const list = ids.filter((id) => ok(ITEMS[id]));
if (list.length) return rng.pick(list);
}
return null;
}

export const SD_DROP_N = 250; // 第64回 ⑥d: 150 → 250（装備が 手に入りすぎる）
export const SD_GUARD_DROP_N = 4; // 第64回 ⑥d: 3 → 4
