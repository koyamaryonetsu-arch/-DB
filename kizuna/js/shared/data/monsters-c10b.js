















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C10B_GECKO = 'c10b_gecko';
export const C10B_OWL = 'c10b_owl';
export const C10B_OWL_FAKE = 'c10b_owl_fake';
export const C10B_BOSSES = [C10B_GECKO, C10B_OWL];
export const GECKO_NAME = 'サー・ゲッコー';
export const OWL_NAME = '怪盗シロフクロウ';

export const C10B_BLUE_MON = ['c10b_spirit', 'c10b_crab', 'c10b_fish', 'c10b_sand'];
export const C10B_WHITE_MON = ['c10b_iceowl', 'c10b_wolf', 'c10b_armor'];
export const C10B_MINIONS = [...C10B_BLUE_MON, ...C10B_WHITE_MON];

export const C10B_RECOLOR_BASE = { c10b_spirit: 'water_spirit', c10b_crab: 'sand_crab', c10b_iceowl: 'star_owl', c10b_wolf: 'frost_wolf', c10b_armor: 'castle_armor' };

export const C10B_NEW_ART = ['c10b_fish', 'c10b_sand'];


const OWL_BASE = {
name: OWL_NAME, short: 'シロフクロウ', lv: 113, mp: 9999, def: 380, agi: 260, mag: 1100,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 1.6, hit: 'slash', artScale: 0.5, flying: true,
resist: { ...BOSS_STATUS, poison: 0, fire: 1.1, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0 },
actions: [{ w: 3, id: 'm10o_feather' }, { w: 2, id: 'm10o_wing', cond: 'notRecent:m10o_wing' }, { w: 2, id: 'm10o_moon' }],
desc: '白い羽のマントに、フクロウの仮面。羽かざりのぼうしの、怪盗。いつも3人いて、本物は1人だけ。',
};

export const MONSTERS_C10B = {


c10b_spirit: {
name: 'みかがみの精', lv: 109, hp: 1600, mp: 240, str: 410, def: 360, agi: 240, mag: 360, exp: 7600, gold: 2600,
race: 'spirit', size: 'm', flying: true, hit: 'magic', region: 6,
resist: { fire: 0.5, ice: 0.6, wind: 1.0, bolt: 1.4, light: 1.0, dark: 1.0, poison: 0, sleep: 0.5, confuse: 0.6 }, drops: { common: ['magic_water', 14], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm10b_sp_shot' }, { w: 2, id: 'm10b_sp_rain', cond: 'notRecent:m10b_sp_rain' }, { w: 2, id: 'behoimi', cond: 'allyHurt' }, { w: 1, id: 'attack' }],
desc: '水鏡のうらに住む、水の精。裏返しの水の中を、逆さまに泳ぐ。雷がよく効く。',
},

c10b_crab: {
name: 'うら砂ガニ', lv: 109, hp: 1720, mp: 80, str: 470, def: 470, agi: 170, mag: 180, exp: 7660, gold: 2620,
race: 'beast', size: 'm', hit: 'slash', region: 6,
resist: { fire: 0.8, ice: 1.2, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm10b_cr_pinch' }, { w: 2, id: 'm10b_cr_sand', cond: 'notRecent:m10b_cr_sand' }, { w: 1, id: 'm10b_cr_guard', cond: 'notRecent:m10b_cr_guard' }, { w: 1, id: 'attack' }],
desc: '水のぬけた砂の上を、横歩きするカニ。こい青のこうらは、とてもかたい。雷と氷がよく効く。',
},

c10b_fish: {
name: 'しずくウオ', lv: 110, hp: 1660, mp: 200, str: 440, def: 380, agi: 260, mag: 330, exp: 7720, gold: 2640,
race: 'beast', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { fire: 0.7, ice: 0.9, wind: 1.1, bolt: 1.4, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm10b_fs_bite' }, { w: 2, id: 'm10b_fs_jet', cond: 'notRecent:m10b_fs_jet' }, { w: 1, id: 'm10b_fs_bubble', cond: 'notRecent:m10b_fs_bubble' }, { w: 1, id: 'attack' }],
desc: '大きな水のしずくの中を、くるくるおよぐ魚。しずくごと、空中にうかんでいる。雷がよく効く。',
},

c10b_sand: {
name: 'すなぼうず', lv: 110, hp: 1760, mp: 160, str: 460, def: 420, agi: 190, mag: 280, exp: 7760, gold: 2660,
race: 'material', size: 'm', hit: 'smash', region: 6,
resist: { fire: 1.0, ice: 1.2, wind: 0.8, bolt: 0.9, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_axe', 80] },
actions: [{ w: 3, id: 'm10b_sd_punch' }, { w: 2, id: 'm10b_sd_storm', cond: 'notRecent:m10b_sd_storm' }, { w: 1, id: 'm10b_sd_sink', cond: 'notRecent:m10b_sd_sink' }, { w: 1, id: 'attack' }],
desc: '水がすっかりぬけた所に、もこもこ生まれる砂の山。かわいた砂を、まきちらす。水と氷がよく効く。',
},



c10b_iceowl: {
name: 'つららフクロウ', lv: 111, hp: 1620, mp: 200, str: 470, def: 390, agi: 300, mag: 360, exp: 8200, gold: 2800,
race: 'beast', size: 'm', flying: true, hit: 'slash', region: 6,
resist: { fire: 1.35, ice: 0.3, wind: 0.6, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.3, confuse: 0.3 }, drops: { common: ['moon_drop', 14], rare: ['c7i_snow_fan', 80] },
actions: [{ w: 3, id: 'm10b_ow_claw' }, { w: 2, id: 'm10b_ow_blow', cond: 'notRecent:m10b_ow_blow' }, { w: 1, id: 'm10b_ow_glare', cond: 'notRecent:m10b_ow_glare' }, { w: 1, id: 'attack' }],
desc: '氷の柱に止まって、氷の下の道を見張るフクロウ。目が合うと、仲間をよぶ。炎がよく効く。',
},

c10b_wolf: {
name: 'ゆきあかりオオカミ', lv: 111, hp: 1760, mp: 120, str: 500, def: 400, agi: 290, mag: 220, exp: 8260, gold: 2820,
race: 'beast', size: 'm', hit: 'bite', region: 6,
resist: { fire: 1.35, ice: 0.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_gi', 80] },
actions: [{ w: 3, id: 'm10b_wf_fang' }, { w: 2, id: 'm10b_wf_howl', cond: 'notRecent:m10b_wf_howl' }, { w: 1, id: 'm10b_wf_breath', cond: 'notRecent:m10b_wf_breath' }, { w: 1, id: 'attack' }],
desc: '月明かりの白い毛の、大きなオオカミ。雪の上でも、足音をたてない。炎がよく効く。',
},

c10b_armor: {
name: '氷のよろい', lv: 112, hp: 1900, mp: 60, str: 520, def: 500, agi: 170, mag: 200, exp: 8380, gold: 2860,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.3, ice: 0.3, wind: 1.0, bolt: 1.3, blast: 1.25, light: 1.0, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3, blind: 0.5 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm10b_ar_slash' }, { w: 2, id: 'm10b_ar_sweep', cond: 'notRecent:m10b_ar_sweep' }, { w: 1, id: 'm10b_ar_guard', cond: 'notRecent:m10b_ar_guard' }, { w: 1, id: 'attack' }],
desc: '氷の下の道を守る、透き通ったよろい。中は、空っぽ。炎と雷がよく効く。',
},








[C10B_GECKO]: {
name: GECKO_NAME, short: 'ゲッコー', lv: 111, hp: 50000, mp: 9999, str: 5200, def: 380, agi: 240, mag: 1100, exp: 82000, gold: 28000,
race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 0.9, hit: 'smash', artScale: 0.5,
drops: { boss: ['c10bb_hourglass'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, water: 1, wind: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 },


c10b: {
kind: 'gecko',
water: { on: false, start: 2, max: 3, ring: 2, elem: 1 },
dry: { every: 3, skip: 3 },
sand: 0.1,
storm: { mult: 0.35 },
wet: 1.3, bolt: 1.3,
big: { mult: 2.3, guardCut: 0.35 },




few: { hp: [0.55, 0.75, 0.75, 0.65, 0.6], atk: [0.62, 0.62, 0.8, 1.12, 1.4], bigK: [0.35, 0.4, 1, 1, 1], spd: [1, 1, 1, 1, 1] },


bare: { hp: [0.13, 0.45], atk: [0.75, 0.8], bigK: [0.4, 0.6], sand: [0.15, 0.25] },
solo: { hp: 0.12, atk: 0.25, bigK: 0.4, sand: 0.02 },
monK: { hp: -0.15, atk: 0.17 },
},
actions: [{ w: 3, id: 'm10x_cane' }, { w: 2, id: 'm10x_sand', cond: 'notRecent:m10x_sand' }, { w: 2, id: 'm10x_tail' }],
desc: '砂色の長いコートを着た、トカゲのしんし。砂時計の形のステッキ。体から、さらさら砂がこぼれる。水が大のにがて。',
},









[C10B_OWL]: {
...OWL_BASE, hp: 14000, str: 6000, exp: 84000, gold: 29000,
drops: { boss: ['c10bb_owl_plume'], bonus: ['limit_stone'] },



c10b: {
kind: 'owl', seeAll: true,
n: 3, half: 4,
shuffle: 2, halfShuffle: 1,
aoe: 1,
tease: { dmg: 0, delay: 0 },
steal: { every: 3 },


few: { hp: [1.1, 0.8, 0.9, 0.71, 0.9], atk: [0.85, 1.0, 0.85, 1.06, 0.97], spd: [0.9, 0.9, 1, 1, 1] },

bare: { hp: [0.6, 0.8], atk: [0.55, 0.7] },
solo: { hp: 0.12, atk: 0.28, spd: 0.75 },
monK: { hp: 0.15, atk: -0.01 },
},
},


[C10B_OWL_FAKE]: {
...OWL_BASE, hp: 14000, str: 6000, exp: 0, gold: 0, fake: true,
drops: { boss: ['c10bb_owl_plume'] },
c10b: { kind: 'owlFake' },
},
};


export const C10B_MAT_DROPS = {
c10b_spirit: ['magic_powder', 3],
c10b_crab: ['silver_shard', 3],
c10b_fish: ['beast_fang', 3],
c10b_sand: ['land_shard', 3],
c10b_iceowl: ['star_sand', 3],
c10b_wolf: ['beast_fang', 3],
c10b_armor: ['silver_shard', 3],
};
