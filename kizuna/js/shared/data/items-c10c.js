
















const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C10C_K = { i2: 2.34, i5: 2.36, f3: 2.36, f6: 2.38 };
export const C10C_SHOP_K = { lo: 2.24, mid: 2.25, hi: 2.26 };
const K = C10C_K, SK = C10C_SHOP_K;


const SHOP = {
c10cs_mail: { ...A('heavy', 0, SK.lo), name: 'むらさきのよろい', price: 47200, bonus: { hp: 24 }, desc: 'むらさきの星の音の色にそめた、よろい。HPが少し上がる。' },
c10cs_robe: { ...A('robe', 0, SK.mid), name: 'むらさきのローブ', price: 45000, bonus: { mag: 10 }, desc: 'むらさきの糸で、丁寧におったローブ。魔力が少し上がる。' },
c10cs_shield: { ...S(0, SK.mid), name: 'むらさきのたて', price: 44200, desc: 'むらさきの星が1つ、真ん中にかがやく、丸いたて。' },
c10cs_helm: { ...H(true, 0, SK.hi), name: 'むらさきのかぶと', price: 45600, bonus: { def: 8 }, desc: 'むらさきのはねかざりのついたかぶと。守りが少し上がる。' },
};

const TI = { src: 'c10i' };
const TF = { src: 'c10f' };
const TREASURE = {

c10it_cloud_helm: { ...H(true, 4, K.i2), ...TI, name: '雲の上のかぶと', bonus: { hp: 54, agi: 14 }, resist: { wind: 0.85, bolt: 0.9 }, desc: 'ふわふわの雲のかざりがついた、軽いかぶと。HPと素早さが上がる。風に少し強い。' },
c10it_bridge_gi: { ...A('gi', 4, K.i5), ...TI, name: '音の橋の道着', bonus: { agi: 20, str: 14 }, resist: { bolt: 0.85 }, desc: '5色の光の糸で、ぬいとった道着。素早さと力が上がる。雷に少し強い。' },

c10ft_belt_mail: { ...A('heavy', 4, K.f3), ...TF, name: '工場の鋼よろい', bonus: { hp: 62, def: 10 }, resist: { fire: 0.85, blind: 0.8 }, desc: 'ベルトの工場の、鋼でできたよろい。HPと守りが上がる。炎に少し強い。' },
c10ft_star_shield: { ...S(4, K.f6), ...TF, name: '星明かりのたて', bonus: { hp: 58, heal: 14 }, resist: { dark: 0.85, light: 0.9 }, desc: 'びんの中の星の光を、閉じ込めたたて。HPと回復の力が上がる。闇に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c10cb_badge: {
...C(3), ...PB, boss: 'c10c_muscari', unique: true, name: '花のしるしのバッジ', bonus: { hp: 128, str: 34, def: 32, mag: 30, agi: 33, heal: 30 }, resist: { bolt: 0.85, paralyze: 0.6 },
desc: 'たいさのぼうしについていた、花のしるしのバッジ。だれでも装備でき、全ての力が大きく上がる。雷に強い。',
},

c10cb_gray_star: {
...C(3), ...PB, boss: 'c10c_algol', unique: true, name: '灰色の星のかけら', bonus: { hp: 126, str: 30, def: 32, mag: 36, agi: 33, heal: 30 }, resist: { dark: 0.85, silence: 0.6 },
desc: '少年のマントから、こぼれおちた小さな星のかけら。だれでも装備でき、全ての力が大きく上がる。闇に強い。',
},
};


export const NOTE_SI = 'note_si';
const KEY = {
[NOTE_SI]: {
name: '星の音（シ）', type: 'key',
desc: '少年のとりでで、取り返した、むらさきの光の玉。耳をすますと「シ」の音がする。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C10C = { ...SHOP, ...TREASURE, ...BOSS, ...KEY };


export const C10C_TREASURE = {

c10c_ic1: ['toku_herb', 3],
c10c_ic2: ['c10it_cloud_helm', 1],
c10c_ic3: ['magic_water', 3],
c10c_ic4: ['star_sand', 3],
c10c_ic5: ['c10it_bridge_gi', 1],
c10c_ic6: ['elf_drink', 2],

c10c_fc1: ['jou_herb', 4],
c10c_fc2: ['silver_shard', 3],
c10c_fc3: ['c10ft_belt_mail', 1],
c10c_fc4: ['revive_flower', 2],
c10c_fc5: ['moon_drop', 3],
c10c_fc6: ['c10ft_star_shield', 1],
};
export const C10C_CHEST_LIST = Object.keys(C10C_TREASURE);

export const C10C_GEAR_CHESTS = { isles: ['c10c_ic2', 'c10c_ic5'], fort: ['c10c_fc3', 'c10c_fc6'] };

export function c10cChest(id) {
const e = C10C_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C10C_DROPS = { c10c_muscari: ['c10cb_badge'], c10c_algol: ['c10cb_gray_star'] };


export const C10C_SHOP_ADD = ['c10cs_mail', 'c10cs_robe', 'c10cs_shield', 'c10cs_helm'];


export const C10C_ITEM_KANA = {
c10cs_mail: 'むらさきのよろい', c10cs_robe: 'むらさきのろーぶ', c10cs_shield: 'むらさきのたて', c10cs_helm: 'むらさきのかぶと',
c10it_cloud_helm: 'くものうえのかぶと', c10it_bridge_gi: 'おとのはしのどうぎ',
c10ft_belt_mail: 'こうじょうのはがねよろい', c10ft_star_shield: 'ほしあかりのたて',
c10cb_badge: 'はなのしるしのばっじ', c10cb_gray_star: 'はいいろのほしのかけら',
[NOTE_SI]: 'ほしのおとし',
};
