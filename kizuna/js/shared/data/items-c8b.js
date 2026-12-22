

















const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;

const W = (cat, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.round(SWORD[R] * CAT_K[cat] * RAR_K[rarity] * k) });
const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C8B_K = { 1: 1.87, 2: 1.88, 3: 1.89, 4: 1.90, 5: 1.91, 6: 1.92, 7: 1.93, 8: 1.94 };
export const C8B_LETTER_K = 1.88;
const K = C8B_K, LK = C8B_LETTER_K;

const TK = { src: 'c8b' };
const TREASURE = {

c8bt_blue_pendant: { ...C(), ...TK, name: '青火のペンダント', bonus: { mag: 17, heal: 17, agi: 11, hp: 38 }, resist: { fire: 0.85, dark: 0.85 }, desc: '小さな青い火を、ガラスの中に閉じ込めたペンダント。だれでも装備でき、魔力と回復の力が上がる。' },

c8bt_temple_helm: { ...H(true, 4, K[2]), ...TK, name: '海底神殿のかぶと', bonus: { hp: 34, str: 6 }, resist: { fire: 0.85, paralyze: 0.7 }, desc: '海の底の神殿を守っていた兵士のかぶと。炎に少し強く、しびれにくい。' },

c8bt_pearl_fan: { ...W('fan', 4, K[3]), ...TK, name: '白真珠のおうぎ', bonus: { agi: 13, mag: 10 }, resist: { dark: 0.85 }, desc: '大きな白いしんじゅを、たくさんならべたおうぎ。闇に少し強い。' },

c8bt_soul_robe: { ...A('robe', 4, K[4]), ...TK, name: 'よみの青火のローブ', bonus: { mag: 23, heal: 14 }, resist: { fire: 0.8, dark: 0.85 }, desc: '青い火の模様が、ゆらゆらうかぶローブ。炎に強く、闇に少し強い。' },

c8bt_flame_shield: { ...S(4, K[5]), ...TK, name: '青い炎のたて', bonus: { hp: 40 }, resist: { fire: 0.8, dark: 0.85 }, desc: 'ふちに、消えない青い炎がともったたて。炎に強く、闇に少し強い。' },

c8bt_temple_mail: { ...A('heavy', 4, K[6]), ...TK, name: '海底神殿のよろい', bonus: { hp: 40, agi: -2 }, resist: { fire: 0.85, dark: 0.8 }, desc: '海の底の神殿の、番兵のよろい。闇に強く、炎に少し強い。' },

c8bt_lantern_staff: { ...W('staff', 4, K[7]), ...TK, name: 'たましいのランタンのつえ', bonus: { mag: 39, heal: 33 }, mpRegen: 1, resist: { dark: 0.8 }, desc: '先に、青いランタンをさげたつえ。魔力と回復の力が上がる。行動するたびにMPが1もどる。' },

c8bt_yomi_dagger: { ...W('dagger', 4, K[8]), ...TK, name: 'よみの青火の短剣', bonus: { agi: 16, str: 10 }, crit: 0.03, resist: { fire: 0.85 }, desc: '青い火のように、透き通った刀身の短剣。今までのどの短剣よりも強い。会心が出やすい。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c8i_imp_charm: {
...C(3), ...PB, boss: 'c8_painpanic', unique: true, name: '小おにのつのかざり', bonus: { hp: 110, str: 30, def: 28, mag: 28, agi: 30, heal: 22 }, resist: { fire: 0.8, paralyze: 0.6, confuse: 0.7 },
desc: 'ペイニックとパニクルが、落としていった小さなつののかざり。だれでも装備でき、全ての力が大きく上がる。しびれにくい。',
},
c8i_imp_club: {
...W('bat', 5, 1.92), ...PB, boss: 'c8_painpanic', name: '小おにのばけばけこんぼう', bonus: { str: 16, agi: 12 }, crit: 0.03, resist: { fire: 0.85 },
desc: '小おにたちが、ばけるときに振り回していたこんぼう。今までのどのこんぼうよりも強い。会心が出やすい。',
},

c8h_flame_charm: {
...C(3), ...PB, boss: 'c8_hades', unique: true, name: 'よみの王の青い炎', bonus: { hp: 112, str: 31, def: 28, mag: 32, agi: 28, heal: 24 }, resist: { fire: 0.6, dark: 0.6 },
desc: 'ハデロスの髪の毛からこぼれた、小さな青い炎。もう、あつくない。だれでも装備でき、全ての力が大きく上がる。炎と闇に強い。',
},
c8h_bident: {
...W('spear', 5, 1.94), ...PB, boss: 'c8_hades', name: 'よみの王の二またのやり', bonus: { str: 20, mag: 14 }, resist: { fire: 0.8, dark: 0.8 },
desc: 'ハデロスの、先が2つにわかれたやり。今までのどのやりよりも強い。炎と闇に少し強い。',
},
};


const LT = { src: 'letter7' };
const LETTER = {
c8bl_coral_necklace: { ...C(4), ...LT, name: '赤さんごの首飾り', bonus: { hp: 48, str: 14, mag: 15, agi: 14, heal: 13 }, resist: { fire: 0.85 }, desc: '千年前の手紙と一緒に、埋めてあった赤いさんごの首飾り。だれでも装備でき、全ての力が上がる。' },
c8bl_tide_gi: { ...A('gi', 4, LK), ...LT, name: 'しおさいの道着', bonus: { str: 15, agi: 15, hp: 36 }, resist: { bolt: 0.85, paralyze: 0.7 }, desc: '波の音のような、青いもようの道着。力と素早さが上がる。しびれにくい。' },
c8bl_shell_crown: { ...H(false, 4, LK), ...LT, name: '大貝のかんむり', bonus: { hp: 42, mag: 10, heal: 8 }, resist: { fire: 0.85, dark: 0.8 }, desc: '千年前の海の、村長の家に伝わるかんむり。闇に強く、炎に少し強い。' },
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS), ...Object.values(LETTER)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C8B = { ...TREASURE, ...BOSS, ...LETTER };


export const C8B_TREASURE = {
1: ['c8bt_blue_pendant', 'star_sand'],
2: ['c8bt_temple_helm', 'toku_herb'],
3: ['c8bt_pearl_fan', 'pretty_shell'],
4: ['c8bt_soul_robe', 'elf_drink'],
5: ['c8bt_flame_shield', 'cs_black_pearl'],
6: ['c8bt_temple_mail', 'magic_powder'],
7: ['c8bt_lantern_staff', 'revive_flower'],
8: ['c8bt_yomi_dagger', 'star_iron'],
};

export const C8B_TREASURE_N = { 1: [1, 3], 2: [1, 3], 3: [1, 4], 4: [1, 1], 5: [1, 3], 6: [1, 3], 7: [1, 2], 8: [1, 1] };

export function c8bChest(floor, k) {
const item = C8B_TREASURE[floor]?.[k];
return item ? { item, n: C8B_TREASURE_N[floor]?.[k] || 1 } : null;
}


export const C8B_LETTER_REWARDS = {
1: [['c8bl_coral_necklace', 1], ['cs_black_pearl', 3]],
2: [['c8bl_tide_gi', 1], ['magic_powder', 3]],
3: [['c8bl_shell_crown', 1], ['star_shard', 3]],
};


export const C8B_DROPS = { c8_painpanic: ['c8i_imp_charm', 'c8i_imp_club'], c8_hades: ['c8h_flame_charm', 'c8h_bident'] };


export const C8B_ITEM_KANA = {
c8bt_blue_pendant: 'あおびのぺんだんと', c8bt_temple_helm: 'かいていしんでんのかぶと', c8bt_pearl_fan: 'しろしんじゅのおうぎ', c8bt_soul_robe: 'よみのあおびのろーぶ',
c8bt_flame_shield: 'あおいほのおのたて', c8bt_temple_mail: 'かいていしんでんのよろい', c8bt_lantern_staff: 'たましいのらんたんのつえ', c8bt_yomi_dagger: 'よみのあおびのたんけん',
c8i_imp_charm: 'こおにのつのかざり', c8i_imp_club: 'こおにのばけばけこんぼう', c8h_flame_charm: 'よみのおうのあおいほのお', c8h_bident: 'よみのおうのふたまたのやり',
c8bl_coral_necklace: 'あかさんごのくびかざり', c8bl_tide_gi: 'しおさいのどうぎ', c8bl_shell_crown: 'おおがいのかんむり',
};
