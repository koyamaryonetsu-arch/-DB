

















const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C11C_K = { c2: 2.5, c5: 2.52, c8: 2.54 };
export const C11C_SHOP_K = { lo: 2.4, mid: 2.41, hi: 2.42 };
const K = C11C_K, SK = C11C_SHOP_K;


const SHOP = {
c11cs_mail: { ...A('heavy', 0, SK.lo), name: 'はかりの間のよろい', price: 58400, bonus: { hp: 32 }, desc: '光のはかりの形を刻んだ、銀のよろい。HPが少し上がる。' },
c11cs_robe: { ...A('robe', 0, SK.mid), name: '二つ星のローブ', price: 56800, bonus: { mag: 12 }, desc: 'ならんだ2つの星のししゅうが入った、ローブ。魔力が少し上がる。' },
c11cs_shield: { ...S(0, SK.mid), name: 'カードのたて', price: 55200, desc: 'かたい紙を、何まいも重ねて作った、不思議なたて。' },
c11cs_helm: { ...H(true, 0, SK.hi), name: 'かいろうのかぶと', price: 55600, desc: '回廊のランプのような、青白いかざりがついたかぶと。' },
};

const TD = { src: 'c11c' };
const TREASURE = {

c11ct_scale_gi: { ...A('gi', 4, K.c2), ...TD, name: 'はかりの道着', bonus: { agi: 22, str: 14 }, resist: { light: 0.85, sleep: 0.7 }, desc: '光のはかりのように、つりあいのよい道着。素早さと力が上がる。光とねむりに少し強い。' },

c11ct_hall_robe: { ...A('robe', 4, K.c5), ...TD, name: 'かいろうのローブ', bonus: { mag: 25, heal: 15 }, resist: { dark: 0.85, light: 0.9 }, desc: '回廊のかげのような、こい青のローブ。魔力と回復の力が上がる。闇に少し強い。' },

c11ct_door_mail: { ...A('heavy', 4, K.c8), ...TD, name: '大とびらのよろい', bonus: { hp: 66, def: 12 }, resist: { light: 0.85, sleep: 0.8 }, desc: '王宮の大とびらと同じ、白い石の色のよろい。HPと守りが上がる。光に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c11cb_gear_badge: {
...C(3), ...PB, boss: 'c11c_mhead', unique: true, name: 'はぐるまバッジ', bonus: { hp: 129, str: 33, def: 32, mag: 32, agi: 31, heal: 30 }, resist: { bolt: 0.85, blast: 0.85 },
desc: 'ばらばらになったメカから、転がってきたはぐるま。だれでも装備でき、全ての力が大きく上がる。雷と爆発に強い。',
},

c11cb_ace_cape: {
...C(3), ...PB, boss: 'c11c_ace', unique: true, name: '近衛のマント', bonus: { hp: 130, str: 34, def: 32, mag: 31, agi: 31, heal: 29 }, resist: { sleep: 0.6, light: 0.85 },
desc: '隊長が散らばった時に、残っていた、カード模様のマント。だれでも装備でき、全ての力が大きく上がる。ねむりに強い。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C11C = { ...SHOP, ...TREASURE, ...BOSS };


export const C11C_TREASURE = {
c11c_c1: ['elf_drink', 2],
c11c_c2: ['c11ct_scale_gi', 1],
c11c_c3: ['star_sand', 3],
c11c_c4: ['jou_herb', 4],
c11c_c5: ['c11ct_hall_robe', 1],
c11c_c6: ['magic_water', 3],
c11c_c7: ['revive_flower', 2],
c11c_c8: ['c11ct_door_mail', 1],
};
export const C11C_CHEST_LIST = Object.keys(C11C_TREASURE);

export const C11C_GEAR_CHESTS = ['c11c_c2', 'c11c_c5', 'c11c_c8'];

export function c11cChest(id) {
const e = C11C_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C11C_DROPS = { c11c_mhead: ['c11cb_gear_badge'], c11c_ace: ['c11cb_ace_cape'] };


export const C11C_BACK_ADD = ['c11cs_mail', 'c11cs_robe', 'c11cs_shield', 'c11cs_helm'];


export const C11C_ITEM_KANA = {
c11cs_mail: 'はかりのまのよろい', c11cs_robe: 'ふたつぼしのろーぶ', c11cs_shield: 'かーどのたて', c11cs_helm: 'かいろうのかぶと',
c11ct_scale_gi: 'はかりのどうぎ', c11ct_hall_robe: 'かいろうのろーぶ', c11ct_door_mail: 'おおとびらのよろい',
c11cb_gear_badge: 'はぐるまばっじ', c11cb_ace_cape: 'このえのまんと',
};
