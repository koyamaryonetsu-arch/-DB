



















const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C11D_K = { c2: 2.54, c4: 2.55, c6: 2.56, c8: 2.58 };
export const C11D_SHOP_K = { lo: 2.44, mid: 2.45, hi: 2.46 };
const K = C11D_K, SK = C11D_SHOP_K;


const SHOP = {
c11ds_mail: { ...A('heavy', 0, SK.lo), name: 'かがやきのよろい', price: 61200, bonus: { hp: 34 }, desc: '塔の白い石のように、かがやくよろい。HPが少し上がる。' },
c11ds_robe: { ...A('robe', 0, SK.mid), name: '八つ星のローブ', price: 59600, bonus: { mag: 13 }, desc: '8つの星のししゅうが、ぐるりと入ったローブ。魔力が少し上がる。' },
c11ds_shield: { ...S(0, SK.mid), name: '星の橋のたて', price: 58000, desc: '星の橋の模様を、打ち出した、軽いたて。' },
c11ds_helm: { ...H(true, 0, SK.hi), name: 'ランプのかぶと', price: 58400, desc: '名前のランプのような、暖かい色のかざりがついたかぶと。' },
};

const TD = { src: 'c11d' };
const TREASURE = {

c11dt_prism_gi: { ...A('gi', 4, K.c2), ...TD, name: 'プリズムの道着', bonus: { agi: 23, str: 15 }, resist: { light: 0.85, blind: 0.7 }, desc: 'にじ色に光る、軽い道着。素早さと力が上がる。光と目潰しに少し強い。' },

c11dt_moon_robe: { ...A('robe', 4, K.c4), ...TD, name: '月影のローブ', bonus: { mag: 26, heal: 16 }, resist: { dark: 0.85, confuse: 0.8 }, desc: '月のかげの色をした、静かなローブ。魔力と回復の力が上がる。闇に少し強い。' },

c11dt_shadow_shield: { ...S(4, K.c6), ...TD, name: 'かげぼしのたて', bonus: { def: 12, hp: 30 }, resist: { light: 0.85, dark: 0.85 }, desc: 'となりに並ぶ、影の星をかたどったたて。守りとHPが上がる。光と闇に少し強い。' },

c11dt_eight_mail: { ...A('heavy', 4, K.c8), ...TD, name: '八つの音のよろい', bonus: { hp: 72, def: 14, agi: 10 }, resist: { light: 0.8, sleep: 0.8, confuse: 0.8 }, desc: '8つの音の色が、光の線でつながったよろい。HPと守りと素早さが上がる。光に強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c11db_duo_ribbon: {
...C(3), ...PB, boss: 'c11d_mirror', unique: true, name: '鏡と月のリボン', bonus: { hp: 130, str: 33, def: 33, mag: 32, agi: 30, heal: 29 }, resist: { light: 0.85, confuse: 0.6 },
desc: 'ミラーレとオボロが、引いていくときに、残していったリボン。だれでも装備でき、全ての力が大きく上がる。光に強い。',
},

c11db_queen_tiara: {
...C(3), ...PB, boss: 'c11d_queen', unique: true, name: '北の星のティアラ', bonus: { hp: 131, str: 33, def: 33, mag: 32, agi: 30, heal: 28 }, resist: { light: 0.8, sleep: 0.6 },
desc: '女王が、手を下ろした時に、そっとわたしてくれた小さなティアラ。だれでも装備でき、全ての力が大きく上がる。光とねむりに強い。',
},
};


export const NOTE_EIGHT = 'note_eight';
const KEY = {
[NOTE_EIGHT]: {
name: '八つめの音', type: 'key',
desc: '窪地の8つめの台から、上ってきた、小さな光。耳をすますと、優しい音がする。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C11D = { ...SHOP, ...TREASURE, ...BOSS, ...KEY };


export const C11D_TREASURE = {
c11d_c1: ['elf_drink', 2],
c11d_c2: ['c11dt_prism_gi', 1],
c11d_c3: ['star_sand', 3],
c11d_c4: ['c11dt_moon_robe', 1],
c11d_c5: ['jou_herb', 4],
c11d_c6: ['c11dt_shadow_shield', 1],
c11d_c7: ['revive_flower', 2],
c11d_c8: ['c11dt_eight_mail', 1],
};
export const C11D_CHEST_LIST = Object.keys(C11D_TREASURE);

export const C11D_GEAR_CHESTS = ['c11d_c2', 'c11d_c4', 'c11d_c6', 'c11d_c8'];
export const C11D_BEST = 'c11dt_eight_mail';

export function c11dChest(id) {
const e = C11D_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C11D_DROPS = { c11d_mirror: ['c11db_duo_ribbon'], c11d_queen: ['c11db_queen_tiara'] };


export const C11D_FRONT_ADD = ['c11ds_mail', 'c11ds_robe', 'c11ds_shield', 'c11ds_helm'];


export const C11D_ITEM_KANA = {
c11ds_mail: 'かがやきのよろい', c11ds_robe: 'やつぼしのろーぶ', c11ds_shield: 'ほしのはしのたて', c11ds_helm: 'らんぷのかぶと',
c11dt_prism_gi: 'ぷりずむのどうぎ', c11dt_moon_robe: 'つきかげのろーぶ', c11dt_shadow_shield: 'かげぼしのたて', c11dt_eight_mail: 'やっつのおとのよろい',
c11db_duo_ribbon: 'かがみとつきのりぼん', c11db_queen_tiara: 'きたのほしのてぃあら', note_eight: 'やっつめのおと',
};
