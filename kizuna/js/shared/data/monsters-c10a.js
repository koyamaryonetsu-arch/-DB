
















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C10R_TAMAGON = 'c10r_tamagon';
export const C10G_MOLD = 'c10g_mold';
export const C10A_BOSSES = [C10R_TAMAGON, C10G_MOLD];
export const TAMAGON_NAME = 'ドクター・タマゴン';
export const MOLD_NAME = 'カビだんしゃくモルド';
export const DRILL_NAME = 'グルグルドリル号';
export const KABI_NAME = 'カビカビ号';

export const C10R_MON = ['c10r_lizard', 'c10r_slime', 'c10r_turtle', 'c10r_pot'];
export const C10G_MON = ['c10g_spore', 'c10g_vine', 'c10g_beetle', 'c10g_bag'];
export const C10A_MINIONS = [...C10R_MON, ...C10G_MON];

export const C10A_RECOLOR_BASE = { c10r_lizard: 'lava_lizard', c10r_slime: 'magma_slime', c10g_spore: 'nemuri', c10g_vine: 'karamizuta' };

export const C10A_NEW_ART = ['c10r_turtle', 'c10r_pot', 'c10g_beetle', 'c10g_bag'];

export const MONSTERS_C10A = {


c10r_lizard: {
name: '古道のマグマトカゲ', lv: 105, hp: 2080, mp: 140, str: 452, def: 380, agi: 250, mag: 260, exp: 7120, gold: 2420,
race: 'dragon', size: 'm', hit: 'bite', region: 6,
resist: { fire: 0.3, ice: 1.4, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm10r_lz_bite' }, { w: 2, id: 'm10r_lz_spit', cond: 'notRecent:m10r_lz_spit' }, { w: 1, id: 'm10r_lz_tail' }, { w: 1, id: 'attack' }],
desc: '古い道の、石のすきまにすむマグマトカゲ。背中のひびが、昔より赤く光っている。氷がよく効く。',
},

c10r_slime: {
name: 'ねっぷうぷるりん', lv: 105, hp: 1960, mp: 200, str: 420, def: 360, agi: 220, mag: 320, exp: 7040, gold: 2400,
race: 'slime', size: 's', hit: 'smash', region: 6,
resist: { fire: 0.2, ice: 1.4, wind: 1.1, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm10r_sl_body' }, { w: 2, id: 'm10r_sl_wind', cond: 'notRecent:m10r_sl_wind' }, { w: 1, id: 'behoimi', cond: 'allyHurt' }, { w: 1, id: 'attack' }],
desc: 'あつい風を吹き出す、黄色いぷるりん。仲間が傷つくと、ベホイミで治す。氷がよく効く。',
},

c10r_turtle: {
name: 'ようがんガメ', lv: 106, hp: 2400, mp: 120, str: 470, def: 470, agi: 150, mag: 220, exp: 7380, gold: 2520,
race: 'beast', size: 'l', hit: 'smash', region: 6,
resist: { fire: 0.4, ice: 1.35, wind: 0.9, bolt: 1.2, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.4 }, drops: { common: ['land_shard', 12], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm10r_tt_bash' }, { w: 2, id: 'm10r_tt_shell', cond: 'notRecent:m10r_tt_shell' }, { w: 1, id: 'm10r_tt_quake' }, { w: 1, id: 'attack' }],
desc: '背中に、黒い石のこうらをしょったカメ。こうらのすきまから、溶岩が光っている。氷と雷がよく効く。',
},

c10r_pot: {
name: 'ほのおのつぼ', lv: 106, hp: 2200, mp: 240, str: 400, def: 420, agi: 200, mag: 360, exp: 7300, gold: 2500,
race: 'material', size: 'm', hit: 'magic', region: 6,
resist: { fire: 0.2, ice: 1.2, wind: 1.0, bolt: 1.0, blast: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['magic_water', 14], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm10r_pt_bonk' }, { w: 2, id: 'm10r_pt_fire', cond: 'notRecent:m10r_pt_fire' }, { w: 1, id: 'm10r_pt_smoke', cond: 'notRecent:m10r_pt_smoke' }, { w: 1, id: 'attack' }],
desc: '昔の人が、古い道においた火のつぼ。中から、小さな火の顔がのぞいている。爆発が効く。',
},



c10g_spore: {
name: 'ほうしキノコ', lv: 106, hp: 2020, mp: 220, str: 420, def: 360, agi: 200, mag: 340, exp: 7220, gold: 2460,
race: 'plant', size: 's', hit: 'smash', region: 6,
resist: { fire: 1.4, ice: 1.0, wind: 1.1, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.2, sleep: 0, confuse: 0.4 }, drops: { common: ['moon_drop', 16], rare: ['c7i_snow_hat', 80] },
actions: [{ w: 3, id: 'm10g_sp_bump' }, { w: 2, id: 'm10g_sp_puff', cond: 'notRecent:m10g_sp_puff' }, { w: 1, id: 'm10g_sp_glow', cond: 'notRecent:m10g_sp_glow' }, { w: 1, id: 'attack' }],
desc: '根の国で、光るほうしをまきちらすキノコ。ほうしをすうと、ねむくなる。炎がよく効く。',
},

c10g_vine: {
name: 'ねっこヅタ', lv: 106, hp: 2120, mp: 160, str: 448, def: 380, agi: 230, mag: 240, exp: 7260, gold: 2480,
race: 'plant', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.4, ice: 0.9, wind: 1.2, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_sword', 80] },
actions: [{ w: 3, id: 'm10g_vn_whip' }, { w: 2, id: 'm10g_vn_bind', cond: 'notRecent:m10g_vn_bind' }, { w: 1, id: 'm10g_vn_sap' }, { w: 1, id: 'attack' }],
desc: '大きな根からのびた、ツタの魔物。足元から、するするとからみつく。炎と風がよく効く。',
},

c10g_beetle: {
name: 'ねっこカブト', lv: 107, hp: 2380, mp: 120, str: 476, def: 460, agi: 210, mag: 200, exp: 7460, gold: 2560,
race: 'beast', size: 'l', hit: 'smash', region: 6,
resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_axe', 80] },
actions: [{ w: 3, id: 'm10g_bt_horn' }, { w: 2, id: 'm10g_bt_charge', cond: 'notRecent:m10g_bt_charge' }, { w: 1, id: 'm10g_bt_guard', cond: 'notRecent:m10g_bt_guard' }, { w: 1, id: 'attack' }],
desc: '大きな根をかじって育った、カブトムシ。つのが、木の根のように枝分かれしている。炎と雷がよく効く。',
},

c10g_bag: {
name: 'はっぱミノムシ', lv: 107, hp: 2160, mp: 200, str: 430, def: 400, agi: 240, mag: 320, exp: 7380, gold: 2520,
race: 'beast', size: 'm', hit: 'smash', region: 6, flying: true,
resist: { fire: 1.4, ice: 1.0, wind: 1.2, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm10g_bg_swing' }, { w: 2, id: 'm10g_bg_leaf', cond: 'notRecent:m10g_bg_leaf' }, { w: 1, id: 'm10g_bg_hide', cond: 'notRecent:m10g_bg_hide' }, { w: 1, id: 'attack' }],
desc: '大きな葉をくるくるまいて、根からぶら下がるミノムシ。ゆらゆらゆれて、ぶつかってくる。炎と風がよく効く。',
},








[C10R_TAMAGON]: {
name: TAMAGON_NAME, short: 'タマゴン', lv: 107, hp: 44000, mp: 9999, str: 5600, def: 380, agi: 230, mag: 1100, exp: 78000, gold: 26000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'smash', artScale: 0.5,
drops: { boss: ['c10rb_goggles'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 },


c10: {
kind: 'tamagon',
heat: { on: false, max: 5, back: 2, act: 1, strong: 2, fire: 1, cool: 3, nobose: 0.12 },
mecha: { max: 6, fire: 1, ice: -1, over: 1.5 },
drill: { every: 5, half: 3, wait: 1, mult: 2.4, guardCut: 0.3 },
coolAt: 0.5,






few: { hp: [0.4, 0.62, 0.8, 0.6, 0.5], atk: [0.7, 1.05, 0.9, 1, 1.25], drillK: [0.45, 0.8, 1, 1, 1] },

bare: { hp: [0.35, 0.55], atk: [0.72, 0.85], drillK: [0.6, 0.8] },
solo: { hp: 0.15, atk: 0.2, drillK: 0.5, nobose: 0.35 },

monK: { hp: -0.1263, atk: 0.0422 },
},
actions: [{ w: 2, id: 'm10t_arm' }, { w: 3, id: 'm10t_steam' }, { w: 2, id: 'm10t_flame' }],
desc: '卵の形の体に、大きなゴーグル。ばねのようなひげの科学者。ドリルのメカで、熱の間の岩をほっていた。',
},






[C10G_MOLD]: {
name: MOLD_NAME, short: 'モルド', lv: 108, hp: 30000, mp: 9999, str: 3400, def: 380, agi: 240, mag: 1100, exp: 80000, gold: 27000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 0.8, hit: 'smash', artScale: 0.5,
drops: { boss: ['c10gb_monocle'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.2, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.2, dark: 0.8 },


c10: {
kind: 'mold',
kabi: { max: 3, heal: 0.25, atk: 0.1 },
mist: { on: false, n: 2, half: 3 },
wall: 1,
bomb: { every: 4, wait: 1, mult: 2.2, guardCut: 0.35 },



few: { hp: [0.68, 0.9, 0.75, 0.6, 0.5], atk: [0.88, 1.3, 0.85, 1.4, 2.5], bombK: [0.6, 0.8, 1, 1.3, 1.2], spd: [0.875, 0.875, 1, 1, 0.875] },

bare: { hp: [0.32, 0.6], atk: [0.7, 0.82], mistN: [1, 1], mistHalf: [1, 2], bombK: [0.6, 0.8], spd: [0.875, 0.875] },
solo: { hp: 0.07, atk: 0.28, bombK: 0.6, mistN: 1, mistHalf: 1, kinokoTurns: 2, spd: 0.875 },
monK: { hp: -0.17, atk: -0.09 },
},
actions: [{ w: 3, id: 'm10m_cane' }, { w: 2, id: 'm10m_prop', cond: 'notRecent:m10m_prop' }, { w: 2, id: 'm10m_damp' }],
desc: 'きのこのかさのぼうしに、しめったマント。小さな丸い空飛ぶメカで、根の国の大木をカビだらけにしていた。',
},
};


export const C10A_MAT_DROPS = {
c10r_lizard: ['beast_fang', 3],
c10r_slime: ['magic_powder', 3],
c10r_turtle: ['land_shard', 3],
c10r_pot: ['star_sand', 3],
c10g_spore: ['magic_powder', 3],
c10g_vine: ['land_shard', 3],
c10g_beetle: ['silver_shard', 3],
c10g_bag: ['beast_fang', 3],
};
