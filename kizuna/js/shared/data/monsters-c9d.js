




















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C9D_MU = 'c9d_mu';
export const C9D_MUMU = 'c9d_mumu';
export const C9D_BOSSES = [C9D_MU, C9D_MUMU];
export const MU_NAME = '遊びたい魔人ムウ';
export const MUMU_NAME = 'ムウムウ';

export const C9D_TWIN = 'c9d_twins';
export const C9D_KAGE = 'c9d_kage';
export const C9D_LANE_MON = [C9D_TWIN, 'c9d_spider', 'c9d_moth', 'c9d_goat'];
export const C9D_DARK_MON = [C9D_KAGE];
export const C9D_MINIONS = [...C9D_LANE_MON, ...C9D_DARK_MON];

export const C9D_RECOLOR_BASE = { c9d_spider: 'clock_spider', c9d_moth: 'amber_moth' };

export const C9D_NEW_ART = [C9D_TWIN, 'c9d_goat', C9D_KAGE];

export const MONSTERS_C9D = {


[C9D_TWIN]: {
name: 'こだまのふたご', lv: 102, hp: 1180, mp: 200, str: 400, def: 320, agi: 300, mag: 330, exp: 3500, gold: 1180,
race: 'spirit', size: 's', flying: true, hit: 'magic', region: 6,
resist: { light: 0.8, dark: 1.35, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['moon_drop', 16], rare: ['c7i_snow_hat', 80] },
actions: [{ w: 3, id: 'm9d_tw_bump' }, { w: 2, id: 'm9d_tw_echo', cond: 'notRecent:m9d_tw_echo' }, { w: 1, id: 'm9d_tw_hum', cond: 'notRecent:m9d_tw_hum' }, { w: 1, id: 'attack' }],
desc: 'いつも二人で手をつないでいる、こだまの精。片方が言ったことを、もう片方がまねをする。闇がよく効く。',
},

c9d_spider: {
name: '谷渡りグモ', lv: 102, hp: 2020, mp: 160, str: 428, def: 340, agi: 280, mag: 240, exp: 6760, gold: 2240,
race: 'beast', size: 'm', hit: 'bite', region: 6,
resist: { fire: 1.4, ice: 0.9, wind: 1.0, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm9d_sp_bite' }, { w: 2, id: 'm9d_sp_web', cond: 'notRecent:m9d_sp_web' }, { w: 1, id: 'm9d_sp_swing' }, { w: 1, id: 'attack' }],
desc: '双子の道の、深い谷に糸の橋をかけるクモ。橋の上から、ぶらんと降りてくる。炎がよく効く。',
},

c9d_moth: {
name: '星明かりのガ', lv: 102, hp: 1940, mp: 220, str: 404, def: 310, agi: 320, mag: 320, exp: 6720, gold: 2220,
race: 'beast', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 1.4, wind: 1.2, ice: 0.9, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm9d_mt_wing' }, { w: 2, id: 'm9d_mt_dust', cond: 'notRecent:m9d_mt_dust' }, { w: 1, id: 'm9d_mt_light', cond: 'notRecent:m9d_mt_light' }, { w: 1, id: 'attack' }],
desc: 'はねの模様が、星空のようなガ。暗い道で、スピカの光に集まってくる。炎と風がよく効く。',
},

c9d_goat: {
name: 'つりばしヤギ', lv: 103, hp: 2300, mp: 140, str: 446, def: 400, agi: 230, mag: 200, exp: 6980, gold: 2360,
race: 'beast', size: 'l', hit: 'smash', region: 6,
resist: { bolt: 1.35, ice: 0.8, fire: 1.0, wind: 0.9, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm9d_gt_horn' }, { w: 2, id: 'm9d_gt_bell', cond: 'notRecent:m9d_gt_bell' }, { w: 1, id: 'm9d_gt_jump' }, { w: 1, id: 'attack' }],
desc: 'つのに小さなかねをつけた、山のヤギ。がけからがけへ、ぴょんととんで、カランと鳴らす。雷がよく効く。',
},



[C9D_KAGE]: {
name: 'かげぼうしネコ', lv: 103, hp: 2250, mp: 180, str: 440, def: 330, agi: 360, mag: 280, exp: 7050, gold: 2400,
race: 'beast', size: 'm', hit: 'claw', region: 6, darkOnly: true, c9b: { hide: 0.25 },
resist: { light: 1.4, dark: 0.5, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, poison: 0.4, sleep: 0.3, confuse: 0.4 }, drops: { common: ['moon_drop', 16], rare: ['c7i_snow_sword', 80] },
actions: [{ w: 3, id: 'm9d_kg_claw' }, { w: 2, id: 'm9d_kg_shadow', cond: 'notRecent:m9d_kg_shadow' }, { w: 1, id: 'm9d_kg_eyes', cond: 'notRecent:m9d_kg_eyes' }, { w: 1, id: 'attack' }],
desc: '暗闇に溶け込む、黒いネコ。光る目だけが見える。暗い所にしか出てこない。光がよく効く。',
},








[C9D_MU]: {
name: MU_NAME, short: 'ムウ', lv: 104, hp: 45600, mp: 9999, str: 2900, def: 360, agi: 230, mag: 1000, exp: 70000, gold: 23000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 0.6, hit: 'smash', artScale: 0.5,
drops: { boss: ['c9db_star_brooch'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, light: 1.0, dark: 0.9, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0 },


c9d: {
kind: 'mu', split: 0.75, part: 0.6, wake: 0.4, wakeUp: 0.2, wakeOn: false, apart: 0.25, angry: 1,
beam: { every: 3, wait: 1, turns: 2, taken: 1.5 },
doon: { every: 3, wait: 1, mult: 3.6, guardCut: 0.15 },











few: { hp: [0.4, 0.55, 0.75, 0.5, 0.55], atk: [0.72, 0.8, 0.85, 1.25, 1.25], doonK: [0.5, 0.5, 1, 1, 1] },
bare: { hp: [0.4, 0.55], atk: [0.68, 0.9], doonK: [0.5, 0.65] },
solo: { hp: 0.11, atk: 0.3, beamEvery: 6, doonEvery: 99, wake: 0.6, wakeUp: 0.5 },
monK: { hp: -0.069576, atk: -0.011042 },
},
actions: [{ w: 3, id: 'm9m_pat' }, { w: 2, id: 'm9m_bounce' }, { w: 1, id: 'm9m_yawn', cond: 'notRecent:m9m_yawn' }, { w: 1, id: 'm9m_spin', cond: 'notRecent:m9m_spin' }],
desc: '星の墓場で、一人で遊んでいた魔人。丸くて、ねむそうな目をしている。ねむる星たちの夢から生まれたらしい。',
},

[C9D_MUMU]: {
name: MUMU_NAME, short: 'ムウムウ', lv: 104, hp: 27360, mp: 9999, str: 2900, def: 360, agi: 230, mag: 1000, exp: 64000, gold: 21000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 0.6, hit: 'smash', artScale: 0.5,

drops: { boss: 'c9db_star_brooch' },
resist: { ...BOSS_STATUS, light: 1.0, dark: 0.9, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0 },
c9d: { kind: 'mumu' },
actions: [{ w: 3, id: 'm9m_pat' }, { w: 2, id: 'm9m_bounce' }, { w: 1, id: 'm9m_yawn', cond: 'notRecent:m9m_yawn' }, { w: 1, id: 'm9m_spin', cond: 'notRecent:m9m_spin' }],
desc: 'ムウが、ぽんっと分かれて出てきた、もうひとりのムウ。ムウと一緒に遊ぶのが、大好き。',
},
};


export const C9D_MAT_DROPS = {
[C9D_TWIN]: ['magic_powder', 3],
c9d_spider: ['beast_fang', 3],
c9d_moth: ['star_sand', 3],
c9d_goat: ['land_shard', 3],
[C9D_KAGE]: ['silver_shard', 3],
};
