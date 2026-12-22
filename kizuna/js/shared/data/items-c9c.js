


















const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;

const W = (cat, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.round(SWORD[R] * CAT_K[cat] * RAR_K[rarity] * k) });
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C9C_K = { r2: 2.18, q3: 2.19, q6: 2.2, q8: 2.22 };
export const C9C_SHOP_K = { lo: 2.1, mid: 2.11, hi: 2.12 };
const K = C9C_K, SK = C9C_SHOP_K;


const SHOP = {
c9cs_dagger: { ...W('dagger', 0, SK.lo), name: '流れ星の短剣', price: 36800, bonus: { agi: 8 }, desc: '流れ星の鉄をうすく鍛えた短剣。素早さが少し上がる。' },
c9cs_boomerang: { ...W('boomerang', 0, SK.mid), name: '流れ星の鉄ブーメラン', price: 37600, desc: '流れ星の鉄の、よくもどってくるブーメラン。' },
c9cs_gi: { ...A('gi', 0, SK.mid), name: '流れ星の道着', price: 39400, bonus: { agi: 6 }, desc: '流れ星の糸でぬった、動きやすい道着。素早さが少し上がる。' },
c9cs_hat: { ...H(false, 0, SK.hi), name: '流れ星のぼうし', price: 34600, bonus: { mag: 8 }, desc: '流れ星の形のかざりがついた、ぼうし。魔力が少し上がる。' },
};

const TK = { src: 'c9c' };
const TREASURE = {

c9ct_river_whip: { ...W('whip', 4, K.r2), ...TK, name: '地下の川のムチ', bonus: { str: 16, agi: 16 }, resist: { bolt: 0.85 }, desc: '地下の川の、長い水草をよりあわせて作ったムチ。力と素早さが上がる。雷に少し強い。' },

c9ct_scarab_gi: { ...A('gi', 4, K.q3), ...TK, name: 'こがねスカラベの道着', bonus: { agi: 14, str: 10 }, resist: { dark: 0.85 }, desc: '金色の虫のはねのように、きらきら光る道着。素早さと力が上がる。闇に少し強い。' },

c9ct_upside_helm: { ...H(true, 4, K.q6), ...TK, name: '逆さ王のかぶと', bonus: { hp: 52, def: 10 }, resist: { wind: 0.85 }, desc: '天井に逆さにかざられていた、王様のかぶと。HPと守りが上がる。風に少し強い。' },

c9ct_star_robe: { ...A('robe', 4, K.q8), ...TK, name: '逆さの星のローブ', bonus: { mag: 18, heal: 14 }, resist: { light: 0.8, dark: 0.85 }, desc: '夜空の星が、下から上へ流れるもようのローブ。魔力と回復の力が上がる。光に強く、闇に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c9cb_riddle_charm: {
...C(3), ...PB, boss: 'c9c_nazokake', unique: true, name: 'なぞの番人のくびかざり', bonus: { hp: 124, str: 33, def: 35, mag: 37, agi: 30, heal: 28 }, resist: { wind: 0.8, confuse: 0.6 },
desc: 'ナゾカケが、くびにさげていた石のくびかざり。だれでも装備でき、全ての力が大きく上がる。混乱しにくい。',
},
c9cb_riddle_boomerang: {
...W('boomerang', 5, 2.06), ...PB, boss: 'c9c_nazokake', name: 'なぞなぞブーメラン', bonus: { agi: 18, mag: 10 }, crit: 0.02, resist: { wind: 0.85 },
desc: 'ナゾカケの、逆さの三角のブーメラン。今までのどのブーメランよりも強い。',
},

c9cb_trio_goggles: {
...C(3), ...PB, boss: 'c9c_hikkuri', unique: true, name: 'ホシドロ一味のゴーグル', bonus: { hp: 130, str: 36, def: 32, mag: 33, agi: 32, heal: 24 }, resist: { bolt: 0.75, blind: 0.6 },
desc: 'ホシドロ一味が、メカの中でかけていたゴーグル。だれでも装備でき、全ての力が大きく上がる。雷に強い。',
},
c9cb_sand_dagger: {
...W('dagger', 5, 2.08), ...PB, boss: 'c9c_hikkuri', name: '砂時計の短剣', bonus: { agi: 20, str: 12 }, crit: 0.03,
desc: 'メカの砂時計の、かけらでできた短剣。今までのどの短剣よりも強い。会心が出やすい。',
},
};


export const NOTE_MI = 'note_mi';
const KEY = {
[NOTE_MI]: {
name: '星の音（ミ）', type: 'key',
desc: 'さかさのピラミッドの、音の間にうかんでいた、黄色い光の玉。耳をすますと「ミ」の音がする。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C9C = { ...SHOP, ...TREASURE, ...BOSS, ...KEY };


export const C9C_TREASURE = {
c9c_r1: ['toku_herb', 3],
c9c_r2: ['c9ct_river_whip', 1],
c9c_r3: ['magic_powder', 3],
c9c_q1: ['elf_drink', 2],
c9c_q2: ['silver_shard', 3],
c9c_q3: ['c9ct_scarab_gi', 1],
c9c_q4: ['revive_flower', 2],
c9c_q5: ['star_sand', 4],
c9c_q6: ['c9ct_upside_helm', 1],
c9c_q7: ['land_shard', 3],
c9c_q8: ['c9ct_star_robe', 1],
};
export const C9C_CHEST_LIST = Object.keys(C9C_TREASURE);

export const C9C_GEAR_CHESTS = ['c9c_r2', 'c9c_q3', 'c9c_q6', 'c9c_q8'];

export function c9cChest(id) {
const e = C9C_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C9C_DROPS = { c9c_nazokake: ['c9cb_riddle_charm', 'c9cb_riddle_boomerang'], c9c_hikkuri: ['c9cb_trio_goggles', 'c9cb_sand_dagger'] };


export const C9C_SHOP_WEAPONS = ['c9cs_dagger', 'c9cs_boomerang'];
export const C9C_SHOP_ARMOR = ['c9cs_gi', 'c9cs_hat'];
export const C9C_SHOP_ADD = [...C9C_SHOP_WEAPONS, ...C9C_SHOP_ARMOR];


export const C9C_ITEM_KANA = {
c9cs_dagger: 'ながれぼしのたんけん', c9cs_boomerang: 'ながれぼしのてつぶーめらん', c9cs_gi: 'ながれぼしのどうぎ', c9cs_hat: 'ながれぼしのぼうし',
c9ct_river_whip: 'ちかのかわのむち', c9ct_scarab_gi: 'こがねすからべのどうぎ', c9ct_upside_helm: 'さかさおうのかぶと', c9ct_star_robe: 'さかさのほしのろーぶ',
c9cb_riddle_charm: 'なぞのばんにんのくびかざり', c9cb_riddle_boomerang: 'なぞなぞぶーめらん', c9cb_trio_goggles: 'ほしどろいちみのごーぐる', c9cb_sand_dagger: 'すなどけいのたんけん',
[NOTE_MI]: 'ほしのおとみ',
};
