




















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


export const C9A_K = { forest: 2.10, b1: 2.11, b2: 2.12, b3: 2.13, b4: 2.14 };
const K = C9A_K;

const TK = { src: 'c9a' };
const TREASURE = {

c9at_star_claw: { ...W('claw', 4, K.forest), ...TK, name: '星くずのツメ', bonus: { str: 20, agi: 14 }, resist: { bolt: 0.85 }, desc: '流れ星のかけらをとがらせたツメ。力と素早さが上がる。雷に少し強い。' },

c9at_moss_robe: { ...A('robe', 4, K.b1), ...TK, name: '光ごけのローブ', bonus: { mag: 26, heal: 18 }, resist: { dark: 0.8 }, desc: '光るこけをおりこんだ、うす緑のローブ。魔力と回復の力が上がる。闇に強い。' },

c9at_stone_shield: { ...S(4, K.b2), ...TK, name: '星の石のたて', bonus: { hp: 46 }, resist: { bolt: 0.85, dark: 0.85 }, desc: '星の石をけずって作ったたて。雷と闇に少し強い。' },

c9at_owl_hat: { ...H(false, 4, K.b3), ...TK, name: '袋うの夜ぼうし', bonus: { hp: 48, mag: 13, heal: 11 }, resist: { dark: 0.8 }, desc: '袋うの耳のような、とんがりぼうし。暗闇でも、よく見える気がする。闇に強い。' },

c9at_dawn_mail: { ...A('heavy', 4, K.b4), ...TK, name: '夜明けのよろい', bonus: { hp: 48, agi: -2 }, resist: { dark: 0.8, bolt: 0.85 }, desc: '夜明けの光の色をした、かたいよろい。闇に強く、雷に少し強い。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c9b_trio_badge: {
...C(3), ...PB, boss: 'c9a_suitoru', unique: true, name: 'ホシドロ一味のバッジ', bonus: { hp: 126, str: 35, def: 32, mag: 35, agi: 30, heal: 26 }, resist: { bolt: 0.7, fire: 0.85 },
desc: 'ホシドロ一味が、にげるときに落としていった、星の形のバッジ。だれでも装備でき、全ての力が大きく上がる。雷に強い。',
},
c9b_kirajo_fan: {
...W('fan', 5, 2.04), ...PB, boss: 'c9a_suitoru', name: 'キラジョのおうぎ', bonus: { mag: 20, agi: 18, heal: 12 }, crit: 0.03, resist: { bolt: 0.85 },
desc: 'キラジョが、いつも持っているきらきらのおうぎ。今までのどのおうぎよりも強い。会心が出やすい。',
},

c9b_dawn_feather: {
...C(3), ...PB, boss: 'c9a_hoshimori', unique: true, name: '夜明けのはね', bonus: { hp: 128, str: 35, def: 33, mag: 35, agi: 30, heal: 26 }, resist: { dark: 0.7, light: 0.85 },
desc: 'ホシモリが、うなずいてくれた夜明けに、そっと落ちてきた石のはね。だれでも装備でき、全ての力が大きく上がる。闇に強い。',
},
c9b_owl_staff: {
...W('staff', 5, 2.02), ...PB, boss: 'c9a_hoshimori', name: 'ホシモリのつえ', bonus: { mag: 48, heal: 36 }, mpRegen: 1, resist: { dark: 0.85 },
desc: '先に、小さなふくろうの石像がついたつえ。今までのどのつえよりも強い。行動するたびにMPが1もどる。',
},
};


export const STAR_FORK = 'star_fork';
const KEY = {
[STAR_FORK]: {
name: '星の音さ', type: 'key',
desc: '星の石の根で見つけた、不思議な音さ。鳴らすと、遠くの星の音が応える。かくれた物も光らせる。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C9A = { ...TREASURE, ...BOSS, ...KEY };


export const C9A_TREASURE = {
c9a_f1: ['c9at_star_claw', 1],
c9a_f2: ['star_sand', 4],
c9a_b1a: ['c9at_moss_robe', 1],
c9a_b1b: ['toku_herb', 3],
c9a_b2a: ['c9at_stone_shield', 1],
c9a_b2b: ['silver_shard', 3],
c9a_b3a: ['c9at_owl_hat', 1],
c9a_b3b: ['elf_drink', 2],
c9a_b4a: ['c9at_dawn_mail', 1],
c9a_b4b: ['star_iron', 1],
c9a_s1: ['revive_flower', 2],
c9a_s2: ['limit_stone', 1],
c9a_fork1: ['star_shard', 3],
};
export const C9A_CHEST_IDS = Object.keys(C9A_TREASURE);

export const C9A_GEAR_CHESTS = ['c9a_f1', 'c9a_b1a', 'c9a_b2a', 'c9a_b3a', 'c9a_b4a'];

export function c9aChest(id) {
const e = C9A_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C9A_DROPS = { c9a_suitoru: ['c9b_trio_badge', 'c9b_kirajo_fan'], c9a_hoshimori: ['c9b_dawn_feather', 'c9b_owl_staff'] };


export const C9A_ITEM_KANA = {
c9at_star_claw: 'ほしくずのつめ', c9at_moss_robe: 'ひかりごけのろーぶ', c9at_stone_shield: 'ほしのいしのたて', c9at_owl_hat: 'ふくろうのよぼうし', c9at_dawn_mail: 'よあけのよろい',
c9b_trio_badge: 'ほしどろいちみのばっじ', c9b_kirajo_fan: 'きらじょのおうぎ', c9b_dawn_feather: 'よあけのはね', c9b_owl_staff: 'ほしもりのつえ',
[STAR_FORK]: 'ほしのおんさ',
};
