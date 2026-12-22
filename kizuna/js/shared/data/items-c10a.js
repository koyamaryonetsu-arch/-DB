
















const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;

const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C10A_K = { r2: 2.26, r5: 2.28, g3: 2.28, g6: 2.3, rBonus: 2.27, gBonus: 2.29 };
export const C10A_SHOP_K = { lo: 2.16, mid: 2.17, hi: 2.18 };
const K = C10A_K, SK = C10A_SHOP_K;


const SHOP = {
c10as_mail: { ...A('heavy', 0, SK.lo), name: 'ふた色のよろい', price: 43800, bonus: { hp: 20 }, desc: '赤と緑の、2つの星の音の色にそめた、よろい。HPが少し上がる。' },
c10as_robe: { ...A('robe', 0, SK.mid), name: 'ふた色のローブ', price: 41600, bonus: { mag: 8 }, desc: '赤と緑の糸で、丁寧におったローブ。魔力が少し上がる。' },
c10as_shield: { ...S(0, SK.mid), name: 'ふた色のたて', price: 40800, desc: '赤と緑の、2つの星がならんだ、丸いたて。' },
c10as_helm: { ...H(true, 0, SK.hi), name: 'ふた色のかぶと', price: 42200, bonus: { def: 6 }, desc: '赤と緑の、はねかざりのついたかぶと。守りが少し上がる。' },
};

const TR = { src: 'c10r' };
const TG = { src: 'c10g' };
const TREASURE = {

c10rt_lava_mail: { ...A('heavy', 4, K.r2), ...TR, name: '溶岩石のよろい', bonus: { hp: 56, def: 8 }, resist: { fire: 0.8 }, desc: '冷えたようがんの、黒い石をつないだよろい。HPと守りが上がる。炎に強い。' },
c10rt_road_helm: { ...H(true, 4, K.r5), ...TR, name: '古道の番人のかぶと', bonus: { hp: 50, str: 12 }, resist: { fire: 0.85 }, desc: '古い道を守っていた番人の、赤いかざりのかぶと。HPと力が上がる。炎に少し強い。' },

c10rt_vine_gi: { ...A('gi', 4, K.rBonus), ...TR, name: 'つるまきの道着', bonus: { agi: 16, str: 14 }, resist: { fire: 0.85, wind: 0.9 }, desc: '緑のつるが、くるくるまきついた道着。素早さと力が上がる。炎に少し強い。' },

c10gt_root_robe: { ...A('robe', 4, K.g3), ...TG, name: '根の国のローブ', bonus: { mag: 18, heal: 16 }, resist: { poison: 0.7, sleep: 0.8 }, desc: '光るほうしの模様の、やわらかいローブ。魔力と回復の力が上がる。毒とねむりに強い。' },
c10gt_tree_shield: { ...S(4, K.g6), ...TG, name: '大木のたて', bonus: { hp: 54 }, resist: { wind: 0.85, light: 0.9 }, desc: '根の国の大木の、かたい木の皮でできたたて。HPが上がる。風に少し強い。' },

c10gt_flower_hat: { ...H(false, 4, K.gBonus), ...TG, name: '火の花のぼうし', bonus: { hp: 48, mag: 14, heal: 12 }, resist: { ice: 0.85 }, desc: '凍ったつぼみが、ぱっと開いた火の花のぼうし。HPと魔力が上がる。氷に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c10rb_goggles: {
...C(3), ...PB, boss: 'c10r_tamagon', unique: true, name: 'はつめいゴーグル', bonus: { hp: 128, str: 34, def: 32, mag: 33, agi: 32, heal: 28 }, resist: { fire: 0.8, blind: 0.6 },
desc: 'タマゴンが、落としていった大きなゴーグル。だれでも装備でき、全ての力が大きく上がる。炎に強い。',
},

c10gb_monocle: {
...C(3), ...PB, boss: 'c10g_mold', unique: true, name: 'だんしゃくのかためがね', bonus: { hp: 126, str: 32, def: 34, mag: 35, agi: 30, heal: 30 }, resist: { poison: 0.6, dark: 0.85 },
desc: 'モルドが、落としていった金のふちの固めがね。だれでも装備でき、全ての力が大きく上がる。毒に強い。',
},
};


export const NOTE_RE = 'note_re';
export const NOTE_FA = 'note_fa';
const KEY = {
[NOTE_RE]: {
name: '星の音（レ）', type: 'key',
desc: '炎の山の下の、熱の間にうかんでいた、赤い光の玉。耳をすますと「レ」の音がする。',
},
[NOTE_FA]: {
name: '星の音（ファ）', type: 'key',
desc: '根の国の大木の、うろの中にあった、緑の光の玉。耳をすますと「ファ」の音がする。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C10A = { ...SHOP, ...TREASURE, ...BOSS, ...KEY };


export const C10A_TREASURE = {

c10r_c1: ['toku_herb', 3],
c10r_c2: ['c10rt_lava_mail', 1],
c10r_c3: ['magic_water', 3],
c10r_c4: ['land_shard', 3],
c10r_c5: ['c10rt_road_helm', 1],
c10r_c6: ['elf_drink', 2],

c10g_c1: ['jou_herb', 4],
c10g_c2: ['star_sand', 3],
c10g_c3: ['c10gt_root_robe', 1],
c10g_c4: ['revive_flower', 2],
c10g_c5: ['silver_shard', 3],
c10g_c6: ['c10gt_tree_shield', 1],

c10r_bonus: ['c10rt_vine_gi', 1],
c10g_bonus: ['c10gt_flower_hat', 1],
};
export const C10A_CHEST_LIST = Object.keys(C10A_TREASURE);

export const C10A_GEAR_CHESTS = { red: ['c10r_c2', 'c10r_c5'], green: ['c10g_c3', 'c10g_c6'], bonus: ['c10r_bonus', 'c10g_bonus'] };

export function c10aChest(id) {
const e = C10A_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C10A_DROPS = { c10r_tamagon: ['c10rb_goggles'], c10g_mold: ['c10gb_monocle'] };


export const C10A_SHOP_ADD = ['c10as_mail', 'c10as_robe', 'c10as_shield', 'c10as_helm'];


export const C10A_ITEM_KANA = {
c10as_mail: 'ふたいろのよろい', c10as_robe: 'ふたいろのろーぶ', c10as_shield: 'ふたいろのたて', c10as_helm: 'ふたいろのかぶと',
c10rt_lava_mail: 'ようがんせきのよろい', c10rt_road_helm: 'こどうのばんにんのかぶと', c10rt_vine_gi: 'つるまきのどうぎ',
c10gt_root_robe: 'ねのくにのろーぶ', c10gt_tree_shield: 'たいぼくのたて', c10gt_flower_hat: 'ひのはなのぼうし',
c10rb_goggles: 'はつめいごーぐる', c10gb_monocle: 'だんしゃくのかためがね',
[NOTE_RE]: 'ほしのおとれ', [NOTE_FA]: 'ほしのおとふぁ',
};
