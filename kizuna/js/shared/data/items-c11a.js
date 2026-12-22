


















import { C7_SHOP_TOOLS } from './items-c7.js?v=9507974a6014';


const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C11A_K = { c4: 2.42, c6: 2.44, c8: 2.46 };
export const C11A_SHOP_K = { lo: 2.32, mid: 2.33, hi: 2.34 };
const K = C11A_K, SK = C11A_SHOP_K;


const SHOP = {
c11as_mail: { ...A('heavy', 0, SK.lo), name: '星の海のよろい', price: 52400, bonus: { hp: 28 }, desc: '星の海のしずくで、青くそめたよろい。HPが少し上がる。' },
c11as_robe: { ...A('robe', 0, SK.mid), name: '星の海のローブ', price: 50800, bonus: { mag: 10 }, desc: '星の海の夜空の色の、ローブ。魔力が少し上がる。' },
c11as_gi: { ...A('gi', 0, SK.mid), name: '星の海の道着', price: 50200, bonus: { agi: 11 }, desc: 'しおかぜのように、軽い道着。素早さが少し上がる。' },
c11as_shield: { ...S(0, SK.mid), name: '止まり木のたて', price: 49000, desc: '止まり木の島の、古い木でできたたて。' },
c11as_helm: { ...H(true, 0, SK.hi), name: '星の海のかぶと', price: 49600, desc: '星の形のかざりがついた、青いかぶと。' },
};

const TD = { src: 'c11a' };
const TREASURE = {

c11at_isle_mail: { ...A('heavy', 4, K.c4), ...TD, name: '星座の島のよろい', bonus: { hp: 62, def: 12 }, resist: { light: 0.85, ice: 0.9 }, desc: '星座の線の模様が光る、よろい。HPと守りが上がる。光に少し強い。' },

c11at_isle_robe: { ...A('robe', 4, K.c6), ...TD, name: 'ひとふでのローブ', bonus: { mag: 23, heal: 15 }, resist: { light: 0.85, dark: 0.9 }, desc: '1本の光の糸で、ひとふでにおったローブ。魔力と回復の力が上がる。光に少し強い。' },

c11at_gate_shield: { ...S(4, K.c8), ...TD, name: '星座の門のたて', bonus: { hp: 62, def: 10 }, resist: { fire: 0.85, light: 0.9 }, desc: '星座の門のかけらでできた、丸いたて。HPと守りが上がる。炎に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c11ab_star_collar: {
...C(3), ...PB, boss: 'c11a_beast_head', unique: true, name: '星座のくびわ', bonus: { hp: 126, str: 33, def: 32, mag: 32, agi: 34, heal: 30 }, resist: { light: 0.85, sleep: 0.6 },
desc: '星座のけものの、首にかかっていた光のわ。だれでも装備でき、全ての力が大きく上がる。光に強い。',
},

c11ab_anchor_badge: {
...C(3), ...PB, boss: 'c11a_captain', unique: true, name: 'いかりのバッジ', bonus: { hp: 128, str: 34, def: 33, mag: 31, agi: 32, heal: 29 }, resist: { fire: 0.85, confuse: 0.6 },
desc: '船長がにげるときに、落としていったバッジ。だれでも装備でき、全ての力が大きく上がる。炎に強い。',
},
};


export const STAR_CHART = 'star_chart';
export const STAR_SHIP = 'star_ship';
const KEY = {
[STAR_CHART]: {
name: '星図', type: 'key',
desc: '灯台のレンズがうつした、空の海の地図。星座の島の場所が、光の点で書いてある。',
},
[STAR_SHIP]: {
name: '星の船', type: 'key',
desc: '窪地の職人たちが、星のかけらで作った船。7つの音で、星の海を進む。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C11A = { ...SHOP, ...TREASURE, ...BOSS, ...KEY };


export const C11A_TREASURE = {
c11a_c1: ['elf_drink', 2],
c11a_c2: ['star_sand', 3],
c11a_c3: ['jou_herb', 4],
c11a_c4: ['c11at_isle_mail', 1],
c11a_c5: ['magic_water', 3],
c11a_c6: ['c11at_isle_robe', 1],
c11a_c7: ['revive_flower', 2],
c11a_c8: ['c11at_gate_shield', 1],
};
export const C11A_CHEST_LIST = Object.keys(C11A_TREASURE);

export const C11A_GEAR_CHESTS = ['c11a_c4', 'c11a_c6', 'c11a_c8'];

export function c11aChest(id) {
const e = C11A_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C11A_DROPS = { c11a_beast_head: ['c11ab_star_collar'], c11a_captain: ['c11ab_anchor_badge'] };


export const C11A_PERCH_ARMS = ['c11as_mail', 'c11as_robe', 'c11as_gi', 'c11as_shield', 'c11as_helm'];
export const C11A_PERCH_TOOLS = [...C7_SHOP_TOOLS];


export const C11A_ITEM_KANA = {
c11as_mail: 'ほしのうみのよろい', c11as_robe: 'ほしのうみのろーぶ', c11as_gi: 'ほしのうみのどうぎ', c11as_shield: 'とまりぎのたて', c11as_helm: 'ほしのうみのかぶと',
c11at_isle_mail: 'せいざのしまのよろい', c11at_isle_robe: 'ひとふでのろーぶ', c11at_gate_shield: 'せいざのもんのたて',
c11ab_star_collar: 'せいざのくびわ', c11ab_anchor_badge: 'いかりのばっじ',
[STAR_CHART]: 'せいず', [STAR_SHIP]: 'ほしのふね',
};
