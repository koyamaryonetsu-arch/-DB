





















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const PART_RESIST = { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0 };
export const C9B_DEDEDON = 'c9b_dededon';
export const C9B_DISHES = { meat: 'c9b_dish_meat', cake: 'c9b_dish_cake', soup: 'c9b_dish_soup' };
export const C9B_DISH_IDS = Object.values(C9B_DISHES);
export const C9B_MIMIZU = 'c9b_mimizu';
export const C9B_BOSSES = [C9B_DEDEDON];
export const DEDEDON_NAME = 'デデドン大王';

export const C9B_UNDER_MON = ['c9b_crab', 'c9b_kinoko', 'c9b_bat'];
export const C9B_HALL_MON = ['c9b_mole_spear', 'c9b_mole_pot'];
export const C9B_MINIONS = [...C9B_UNDER_MON, C9B_MIMIZU, ...C9B_HALL_MON];

export const C9B_RECOLOR_BASE = { c9b_crab: 'crab_star', c9b_kinoko: 'nemuri', c9b_bat: 'ice_bat' };

export const MONSTERS_C9B = {


c9b_crab: {
name: 'すいしょうのカニ', lv: 98, hp: 3020, mp: 120, str: 392, def: 420, agi: 150, mag: 220, exp: 6000, gold: 1980,
race: 'beast', size: 'l', hit: 'claw', region: 6,
resist: { bolt: 1.35, ice: 0.7, fire: 0.9, wind: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm9u_cr_pinch' }, { w: 2, id: 'm9u_cr_bubble', cond: 'notRecent:m9u_cr_bubble' }, { w: 1, id: 'm9u_cr_shell', cond: 'notRecent:m9u_cr_shell' }, { w: 1, id: 'attack' }],
desc: 'こうらに、透き通ったすいしょうが生えたカニ。とてもかたい。雷がよく効く。',
},

c9b_kinoko: {
name: '光るキノコ', lv: 98, hp: 2960, mp: 220, str: 360, def: 340, agi: 230, mag: 330, exp: 6020, gold: 1990,
race: 'plant', size: 'm', hit: 'claw', region: 6,
resist: { fire: 1.35, ice: 0.9, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0, confuse: 0.4 }, drops: { common: ['moon_drop', 18], rare: ['c7i_snow_hat', 80] },
actions: [{ w: 3, id: 'm9u_kn_bonk' }, { w: 2, id: 'm9u_kn_spore', cond: 'notRecent:m9u_kn_spore' }, { w: 1, id: 'm9u_kn_glow', cond: 'hpBelow:0.6' }, { w: 1, id: 'attack' }],
desc: '大地の下で、ぼうっと光るキノコ。暗い道の、目印になる。炎がよく効く。',
},

c9b_bat: {
name: 'どうくつコウモリ', lv: 99, hp: 2820, mp: 160, str: 400, def: 300, agi: 360, mag: 220, exp: 6100, gold: 2010,
race: 'beast', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { light: 1.35, dark: 0.7, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.3 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm9u_bt_fang' }, { w: 2, id: 'm9u_bt_wave', cond: 'notRecent:m9u_bt_wave' }, { w: 1, id: 'm9u_bt_dive' }, { w: 1, id: 'attack' }],
desc: '大地の下の、暗い空を飛ぶ大きなコウモリ。音で、周りを見ている。光がよく効く。',
},



[C9B_MIMIZU]: {
name: '暗闇の大ミミズ', lv: 100, hp: 4800, mp: 180, str: 420, def: 340, agi: 210, mag: 260, exp: 6400, gold: 2100,
race: 'beast', size: 'l', hit: 'bite', region: 6, darkOnly: true, c9b: { hide: 0.35 },
resist: { light: 1.4, dark: 0.5, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['elf_drink', 30], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm9u_mz_wrap' }, { w: 2, id: 'm9u_mz_dust', cond: 'notRecent:m9u_mz_dust' }, { w: 1, id: 'm9u_mz_dig', cond: 'notRecent:m9u_mz_dig' }, { w: 1, id: 'attack' }],
desc: '暗いところにだけいる、とても長いミミズ。暗闇にまぎれて、見えにくい。光がよく効く。',
},


c9b_mole_spear: {
name: 'もぐら兵（やり）', lv: 99, hp: 3040, mp: 140, str: 410, def: 360, agi: 260, mag: 200, exp: 6150, gold: 2030,
race: 'beast', size: 'm', hit: 'claw', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 1.25, bolt: 1.0, light: 1.2, dark: 0.9, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm9u_ms_poke' }, { w: 2, id: 'm9u_ms_line', cond: 'notRecent:m9u_ms_line' }, { w: 1, id: 'm9u_ms_ehhen', cond: 'notRecent:m9u_ms_ehhen' }, { w: 1, id: 'attack' }],
desc: '大王様の手下の、もぐらの兵隊。やりを持って、いばって歩く。本当は、こわがり。',
},
c9b_mole_pot: {
name: 'もぐら兵（なべ）', lv: 99, hp: 3200, mp: 160, str: 380, def: 420, agi: 200, mag: 260, exp: 6200, gold: 2050,
race: 'beast', size: 'm', hit: 'claw', region: 6,
resist: { fire: 0.8, ice: 1.0, wind: 1.25, bolt: 1.0, light: 1.2, dark: 0.9, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_helm', 80] },
actions: [{ w: 3, id: 'm9u_mp_ladle' }, { w: 2, id: 'm9u_mp_soup', cond: 'notRecent:m9u_mp_soup' }, { w: 1, id: 'm9u_mp_lid', cond: 'notRecent:m9u_mp_lid' }, { w: 1, id: 'attack' }],
desc: 'なべをかぶった、もぐらの兵隊。大王様のごちそうを作る係。おたまでたたいてくる。',
},






[C9B_DEDEDON]: {
name: DEDEDON_NAME, short: '大王', lv: 100, hp: 77000, mp: 9999, str: 1800, def: 340, agi: 240, mag: 960, exp: 116000, gold: 39000,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'claw', artScale: 0.5,
drops: { boss: ['c9bb_king_bib'], bonus: ['limit_stone'], rare: ['c9bb_king_mallet', 1] },
resist: { ...BOSS_STATUS, wind: 1.2, light: 1.1, dark: 0.8, fire: 0.9, ice: 1.0, bolt: 1.0 },
c9b: {


kind: 'king', watch: 3, back: 3, late: 6, jump: 5, jumpMult: 1.7, guardCut: 0.5, dark: false,
meat: { up: 1.2, max: 2 }, cake: 0.15, soup: [600, 640], lit: 3,










few: { dish: [0.45, 0.6, 0.9, 0.8, 0.9], watch: [5, 4, 3, 2, 2], wait: [3, 3, 3, 3, 3], jump: [7, 6, 4, 4, 4], hp: [0.55, 0.5, 0.45, 0.4, 0.35], atk: [0.9, 1.2, 1.5, 1.9, 2.15] },

bare: { hp: [0.22, 0.33], atk: [0.85, 1.1], watch: [4, 3], wait: [3, 3], jump: [7, 5], dish: [0.5, 0.7] },
solo: { hp: 0.12, atk: 0.45, dish: 0.25, watch: 3, jump: 8, wait: 2 },


monK: { hp: -0.05, atk: -0.02 },
},
actions: [{ w: 3, id: 'm9k_mallet' }, { w: 2, id: 'm9k_belly' }, { w: 1, id: 'm9k_ehhen', cond: 'notRecent:m9k_ehhen' }, { w: 1, id: 'm9k_spin', cond: 'notRecent:m9k_spin' }],
desc: '大地の下の、大きなもぐらの王様。赤いマントに、小さなかんむり。明かりとごちそうを、ひとりじめしている。',
},
};


const dish = (name, desc, extra = {}) => ({
name, lv: 100, hp: 3200, mp: 0, str: 0, def: 260, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'material', size: 'm', speed: 0.00001, hit: 'claw', noBefriend: true,
resist: { ...PART_RESIST, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 },
drops: {}, actions: [{ w: 1, id: 'm9k_dish' }], desc, ...extra,
});
export const C9B_HIDDEN = {
[C9B_DISHES.meat]: dish('にくの皿', '大王のごちそう。食べられると、大王の攻撃が強くなる。', { c9b: { dish: 'meat' } }),
[C9B_DISHES.cake]: dish('ケーキの皿', '大王のごちそう。食べられると、大王のHPが大きく回復する。', { c9b: { dish: 'cake' } }),
[C9B_DISHES.soup]: dish('からいスープの皿', '大王のごちそう。食べられると、次に炎をはかれる。', { c9b: { dish: 'soup' } }),
};
export const DISH_NAME = { meat: 'にく', cake: 'ケーキ', soup: 'からいスープ' };


export function addC9bHidden(table) {
for (const [id, m] of Object.entries(C9B_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { ...m }, enumerable: false, configurable: true, writable: true });
}
}


export const C9B_MAT_DROPS = {
c9b_crab: ['silver_shard', 3],
c9b_kinoko: ['magic_powder', 3],
c9b_bat: ['beast_fang', 3],
[C9B_MIMIZU]: ['land_shard', 3],
c9b_mole_spear: ['land_shard', 3],
c9b_mole_pot: ['star_sand', 3],
};
