














const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const RAR_K = [1, 1, 1.04, 1.08, 1.12, 1.15];
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const R = 10;

const A = (armorType, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * RAR_K[rarity] * k) });
const H = (helm, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * RAR_K[rarity] * k) });
const S = (rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * RAR_K[rarity] * k) });
const C = (rarity = 4) => ({ type: 'acc', rank: R, rarity });


export const C9D_K = { c2: 2.22, c4: 2.23, c6: 2.24, c8: 2.26 };
const K = C9D_K;

const TK = { src: 'c9d' };
const TREASURE = {

c9dt_echo_hat: { ...H(false, 4, K.c2), ...TK, name: 'こだまのぼうし', bonus: { hp: 50, mag: 16, heal: 14 }, resist: { wind: 0.8 }, desc: '耳のところが、ラッパのように開いたぼうし。小さな声も、よく聞こえる。風に強い。' },
c9dt_twin_shield: { ...S(4, K.c4), ...TK, name: '双子星のたて', bonus: { hp: 52 }, resist: { light: 0.85, dark: 0.85 }, desc: 'ならんだ2つの星がかがやく、丸いたて。光と闇に少し強い。' },

c9dt_valley_gi: { ...A('gi', 4, K.c6), ...TK, name: '谷風の道着', bonus: { agi: 16, str: 12 }, resist: { wind: 0.85 }, desc: '深い谷をふきぬける風のように、軽い道着。素早さと力が上がる。風に少し強い。' },
c9dt_sleep_mail: { ...A('heavy', 4, K.c8), ...TK, name: 'ねむり星のよろい', bonus: { hp: 56, agi: -2 }, resist: { dark: 0.8, confuse: 0.8 }, desc: '灰色の石のように、静かに光るよろい。闇に強く、混乱しにくい。' },
};


const PB = { src: 'pastboss' };
const BOSS = {

c9db_star_brooch: {
...C(3), ...PB, boss: 'c9d_mu', unique: true, name: 'ねむり星のブローチ', bonus: { hp: 130, str: 33, def: 33, mag: 33, agi: 30, heal: 28 }, resist: { sleep: 0.5, dark: 0.85 },
desc: 'ムウとムウムウが、おそろいでつけていた、星の形のブローチ。だれでも装備でき、全ての力が大きく上がる。ねむりにくい。',
},
};

for (const it of [...Object.values(TREASURE), ...Object.values(BOSS)]) {
it.price = 0;
it.sell = Math.round(SELL[Math.min(10, it.rank)] * (0.7 + 0.15 * it.rarity) / 10) * 10;
}
export const ITEMS_C9D = { ...TREASURE, ...BOSS };


export const C9D_TREASURE = {
c9d_c1: ['toku_herb', 3],
c9d_c2: ['c9dt_echo_hat', 1],
c9d_c3: ['silver_shard', 3],
c9d_c4: ['c9dt_twin_shield', 1],
c9d_c5: ['elf_drink', 2],
c9d_c6: ['c9dt_valley_gi', 1],
c9d_c7: ['revive_flower', 2],
c9d_c8: ['c9dt_sleep_mail', 1],
};
export const C9D_CHEST_LIST = Object.keys(C9D_TREASURE);

export const C9D_GEAR_CHESTS = ['c9d_c2', 'c9d_c4', 'c9d_c6', 'c9d_c8'];

export function c9dChest(id) {
const e = C9D_TREASURE[id];
return e ? { item: e[0], n: e[1] || 1 } : null;
}


export const C9D_DROPS = { c9d_mu: ['c9db_star_brooch'] };


export const C9D_ITEM_KANA = {
c9dt_echo_hat: 'こだまのぼうし', c9dt_twin_shield: 'ふたごぼしのたて', c9dt_valley_gi: 'たにかぜのどうぎ', c9dt_sleep_mail: 'ねむりぼしのよろい',
c9db_star_brooch: 'ねむりぼしのぶろーち',
};
