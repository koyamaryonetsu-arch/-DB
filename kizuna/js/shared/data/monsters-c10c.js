















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C10C_COLONEL = 'c10c_muscari';
export const C10C_ALGOL = 'c10c_algol';
export const C10C_BOSSES = [C10C_COLONEL, C10C_ALGOL];
export const COLONEL_NAME = 'たいさムスカリ';
export const ALGOL_NAME = 'アルゴル';

export const C10C_ISLE_MON = ['c10c_sheep', 'c10c_ray', 'c10c_puff', 'c10c_jelly'];
export const C10C_FORT_MON = ['c10c_carrier', 'c10c_mole', 'c10c_lamp', 'c10c_haniwa'];
export const C10C_MINIONS = [...C10C_ISLE_MON, ...C10C_FORT_MON];

export const C10C_RECOLOR_BASE = { c10c_sheep: 'cloud_sheep', c10c_ray: 'sky_ray', c10c_puff: 'thunder_puff', c10c_mole: 'rock_mole', c10c_haniwa: 'haniwa_soldier' };

export const C10C_NEW_ART = ['c10c_jelly', 'c10c_carrier', 'c10c_lamp'];

export const MONSTERS_C10C = {


c10c_sheep: {
name: 'むらさき雲ひつじ', lv: 113, hp: 1820, mp: 160, str: 480, def: 380, agi: 200, mag: 320, exp: 8500, gold: 2900,
race: 'beast', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { wind: 1.35, bolt: 1.15, ice: 0.7, fire: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.2, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm10c_sh_tackle' }, { w: 1, id: 'm10c_sh_mist', cond: 'notRecent:m10c_sh_mist' }, { w: 2, id: 'attack' }],
desc: 'むらさきの光を浴びて、毛がうすむらさきになった雲ひつじ。ねむり雲をはく。風がよく効く。',
},

c10c_ray: {
name: 'よぞらエイ', lv: 113, hp: 1760, mp: 140, str: 500, def: 360, agi: 280, mag: 340, exp: 8560, gold: 2920,
race: 'beast', size: 'm', flying: true, hit: 'slash', region: 6,
resist: { bolt: 0.5, ice: 1.3, wind: 0.8, fire: 1.0, light: 1.0, dark: 1.0, poison: 0.6, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm10c_ry_glide' }, { w: 2, id: 'm10c_ry_sting', cond: 'notRecent:m10c_ry_sting' }, { w: 1, id: 'attack' }],
desc: '夜空の色の、大きなエイ。うかぶ小島の間を、すいすいおよぐ。氷がよく効く。',
},

c10c_puff: {
name: 'ゴロゴロぐも', lv: 114, hp: 1640, mp: 240, str: 420, def: 340, agi: 260, mag: 380, exp: 8600, gold: 2940,
race: 'spirit', size: 's', flying: true, region: 6,
resist: { bolt: 0, wind: 1.4, ice: 1.1, fire: 0.8, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm10c_pf_bolt' }, { w: 2, id: 'm10c_pf_rain', cond: 'notRecent:m10c_pf_rain' }, { w: 1, id: 'attack' }],
desc: 'むらさきにゴロゴロ鳴る、小さな雷雲。稲妻を落としてくる。風がよく効き、雷はまったく効かない。',
},

c10c_jelly: {
name: 'うき石クラゲ', lv: 114, hp: 1880, mp: 120, str: 490, def: 400, agi: 220, mag: 300, exp: 8640, gold: 2960,
race: 'beast', size: 'm', flying: true, hit: 'slash', region: 6,
resist: { fire: 1.3, ice: 0.9, wind: 1.1, bolt: 1.2, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['antidote', 12], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm10c_jl_sting' }, { w: 2, id: 'm10c_jl_stone', cond: 'notRecent:m10c_jl_stone' }, { w: 1, id: 'm10c_jl_glow', cond: 'notRecent:m10c_jl_glow' }, { w: 1, id: 'attack' }],
desc: '小さなうき石をかかえて、空にふわふわうかぶクラゲ。石を落としてくる。炎がよく効く。',
},



c10c_carrier: {
name: 'ほしくずはこび', lv: 114, hp: 1800, mp: 120, str: 490, def: 390, agi: 230, mag: 280, exp: 8680, gold: 2980,
race: 'beast', size: 's', hit: 'smash', region: 6,
resist: { fire: 1.0, ice: 1.2, wind: 1.0, bolt: 1.3, light: 0.8, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['star_sand', 12], rare: ['c7i_snow_dagger', 80] },
actions: [{ w: 3, id: 'm10c_cr_box' }, { w: 2, id: 'm10c_cr_throw', cond: 'notRecent:m10c_cr_throw' }, { w: 1, id: 'm10c_cr_rest', cond: 'hpBelow:0.5' }, { w: 1, id: 'attack' }],
desc: '星のかけらのはこを、せっせと運ぶ小さな働き者。ほめられると、すぐにやる気を出す。雷がよく効く。',
},

c10c_mole: {
name: 'ほしほりモグラ', lv: 114, hp: 1860, mp: 60, str: 510, def: 420, agi: 210, mag: 200, exp: 8700, gold: 3000,
race: 'beast', size: 's', hit: 'slash', region: 6,
resist: { ice: 1.3, bolt: 1.2, blast: 0.8, fire: 1.0, wind: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_gi', 80] },
actions: [{ w: 3, id: 'm10c_ml_drill' }, { w: 2, id: 'm10c_ml_dust', cond: 'notRecent:m10c_ml_dust' }, { w: 1, id: 'attack' }],
desc: '大地の下で、星のかけらを掘り出すもぐら。つめが、きらきら光る。氷がよく効く。',
},

c10c_lamp: {
name: 'みはりランタン', lv: 115, hp: 1740, mp: 240, str: 440, def: 380, agi: 250, mag: 380, exp: 8780, gold: 3020,
race: 'material', size: 'm', flying: true, hit: 'magic', region: 6,
resist: { fire: 0.4, ice: 1.35, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.2, poison: 0, sleep: 0, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_helm', 80] },
actions: [{ w: 3, id: 'm10c_lp_beam' }, { w: 2, id: 'm10c_lp_flare', cond: 'notRecent:m10c_lp_flare' }, { w: 1, id: 'm10c_lp_alarm', cond: 'notRecent:m10c_lp_alarm' }],
desc: 'とりでのろうかを見張る、大きな目のランタン。見つけると、ジリリリ！と鳴る。氷がよく効く。',
},

c10c_haniwa: {
name: 'とりでのはにわ兵', lv: 115, hp: 1960, mp: 80, str: 520, def: 460, agi: 180, mag: 220, exp: 8820, gold: 3040,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { ice: 1.3, blast: 1.2, fire: 0.6, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm10c_hw_spear' }, { w: 2, id: 'm10c_hw_march', cond: 'notRecent:m10c_hw_march' }, { w: 1, id: 'm10c_hw_guard', cond: 'notRecent:m10c_hw_guard' }, { w: 1, id: 'attack' }],
desc: '少年のとりでを守る、こいむらさきの土の人形の兵。かたいが、氷がよく効く。',
},








[C10C_COLONEL]: {
name: COLONEL_NAME, short: 'ムスカリ', lv: 114, hp: 37000, mp: 9999, str: 5400, def: 390, agi: 240, mag: 1120, exp: 86000, gold: 30000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.32, hit: 'smash', artScale: 0.5,
drops: { boss: ['c10cb_badge'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 0.5, light: 1.0, dark: 1.0 },



c10c: {
kind: 'colonel', move: false,
lit: { n: 1, half: 2 },
bolt: { mult: 0.35, guardCut: 0.3 },
tight: 99, tightK: 0.5,
miss: { taken: 1.5 },
crack: { every: 999, turns: 2 },



few: { hp: [0.6, 0.72, 0.7, 0.65, 0.55], atk: [0.65, 0.76, 0.85, 1.05, 1.1], boltK: [1.05, 1, 1, 1, 1], spd: [1, 1, 1, 1, 1] },

bare: { hp: [0.55, 0.62], atk: [0.6, 0.68] },

solo: { hp: 0.15, atk: 0.3, boltK: 3, spd: 0.7, litN: 2, litHalf: 2 },
monK: { hp: 0, atk: -0.06 },
},
actions: [{ w: 3, id: 'm10k_slab' }, { w: 2, id: 'm10k_spark', cond: 'notRecent:m10k_spark' }, { w: 2, id: 'm10k_flash' }],
desc: 'むらさきの軍服に、丸いゴーグル。花のしるしのぼうしの、星くいの一族のたいさ。雷の石板で、うき石に雷を落とす。',
},







[C10C_ALGOL]: {
name: ALGOL_NAME, short: 'アルゴル', lv: 116, hp: 58000, mp: 9999, str: 6200, def: 400, agi: 260, mag: 1140, exp: 90000, gold: 31000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.25, hit: 'magic', artScale: 0.5, flying: true,
drops: { boss: ['c10cb_gray_star'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.1, dark: 0.5 },



c10c: {
kind: 'algol',
eat: { every: 3, heal: 0, atkUp: 0, atkMax: 1.8 },
veil: { every: 5, first: 2, turns: 3, k: 1 },
ring: { every: 4, first: 3, mult: 0.65, guardCut: 0.3 },
end: 0.3,



few: { hp: [0.65, 0.73, 0.7, 0.65, 0.55], atk: [0.7, 0.77, 0.8, 1.03, 1.15], ringK: [1, 1, 1, 1, 1], ringEvery: [5, 5, 5, 4, 4], spd: [1, 1, 1, 1, 1] },

bare: { hp: [0.42, 0.6], atk: [0.66, 0.72], ringEvery: [5, 5] },
solo: { hp: 0.15, atk: 0.3, ringK: 2 },

monK: { hp: 0.0055, atk: -0.0034 },
},
actions: [{ w: 3, id: 'm10y_cold' }, { w: 2, id: 'm10y_shard', cond: 'notRecent:m10y_shard' }, { w: 2, id: 'm10y_mantle' }],
desc: '銀の髪に、こい色のマント。額に、小さな灰色の星。星の光を集める、不思議な少年。',
},
};


export const C10C_MAT_DROPS = {
c10c_sheep: ['cloud_cotton', 3],
c10c_ray: ['cloud_cotton', 4],
c10c_puff: ['magic_powder', 3],
c10c_jelly: ['star_sand', 3],
c10c_carrier: ['star_sand', 3],
c10c_mole: ['land_shard', 3],
c10c_lamp: ['magic_powder', 3],
c10c_haniwa: ['land_shard', 3],
};
