























const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C9C_NAZOKAKE = 'c9c_nazokake';
export const C9C_HIKKURI = 'c9c_hikkuri';
export const C9C_BOSSES = [C9C_NAZOKAKE, C9C_HIKKURI];
export const NAZOKAKE_NAME = 'なぞの番人ナゾカケ';
export const HIKKURI_NAME = 'ヒックリカエール2号';

export const C9C_RIVER_MON = ['c9c_namazu', 'c9c_gama'];
export const C9C_PYR_MON = ['c9c_bat', 'c9c_golem', 'c9c_scarab', 'c9c_mummy'];
export const C9C_MINIONS = [...C9C_RIVER_MON, ...C9C_PYR_MON];

export const C9C_RECOLOR_BASE = { c9c_gama: 'dry_frog', c9c_bat: 'pendulum_bat', c9c_scarab: 'gold_beetle', c9c_mummy: 'mummy_soldier' };

export const C9C_NEW_ART = ['c9c_namazu', 'c9c_golem'];

export const MONSTERS_C9C = {


c9c_namazu: {
name: '洞窟の大なまず', lv: 100, hp: 2000, mp: 160, str: 412, def: 360, agi: 170, mag: 260, exp: 6450, gold: 2120,
race: 'beast', size: 'l', hit: 'bite', region: 6, c9b: { hide: 0.25 },
resist: { bolt: 1.4, ice: 0.8, fire: 1.0, wind: 1.0, light: 1.1, dark: 0.8, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm9c_nz_gulp' }, { w: 2, id: 'm9c_nz_quake', cond: 'notRecent:m9c_nz_quake' }, { w: 1, id: 'm9c_nz_mud', cond: 'notRecent:m9c_nz_mud' }, { w: 1, id: 'attack' }],
desc: '地下の川の、どろの中にすむ大きななまず。暗い水にまぎれて、見えにくい。雷がよく効く。',
},

c9c_gama: {
name: '川べのガマ', lv: 100, hp: 1900, mp: 200, str: 396, def: 330, agi: 220, mag: 300, exp: 6380, gold: 2100,
race: 'beast', size: 'm', hit: 'bite', region: 6, c9b: { hide: 0.25 },
resist: { fire: 1.35, ice: 0.8, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['moon_drop', 18], rare: ['c7i_snow_hat', 80] },
actions: [{ w: 3, id: 'm9c_gm_tongue' }, { w: 2, id: 'm9c_gm_song', cond: 'notRecent:m9c_gm_song' }, { w: 1, id: 'm9c_gm_splash' }, { w: 1, id: 'attack' }],
desc: '地下の川べで、ゲコゲコ歌う大きなガマ。暗い川べにまぎれて、見えにくい。炎がよく効く。',
},



c9c_bat: {
name: 'さかさコウモリ', lv: 100, hp: 1850, mp: 160, str: 404, def: 300, agi: 370, mag: 230, exp: 6400, gold: 2110,
race: 'beast', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { light: 1.35, dark: 0.7, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.3 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm9c_bt_fang' }, { w: 2, id: 'm9c_bt_flip', cond: 'notRecent:m9c_bt_flip' }, { w: 1, id: 'm9c_bt_swoop' }, { w: 1, id: 'attack' }],
desc: 'ゆかにぶら下がる、逆さまのコウモリ。上と下が、全然気にならない。光がよく効く。',
},

c9c_golem: {
name: '砂時計ゴーレム', lv: 101, hp: 2300, mp: 120, str: 430, def: 430, agi: 150, mag: 200, exp: 6600, gold: 2180,
race: 'material', size: 'l', hit: 'smash', region: 6,
resist: { ice: 1.35, blast: 1.3, fire: 0.7, wind: 0.9, bolt: 0.9, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm9c_gl_punch' }, { w: 2, id: 'm9c_gl_sand', cond: 'notRecent:m9c_gl_sand' }, { w: 1, id: 'm9c_gl_turn', cond: 'notRecent:m9c_gl_turn' }, { w: 1, id: 'attack' }],
desc: '体が大きな砂時計になった、石の人形。時々自分をひっくり返して、元気になる。氷と爆発がよく効く。',
},

c9c_scarab: {
name: 'こがねスカラベ', lv: 100, hp: 1950, mp: 200, str: 398, def: 380, agi: 240, mag: 300, exp: 6420, gold: 2300,
race: 'beast', size: 's', hit: 'claw', region: 6,
resist: { fire: 1.35, ice: 0.9, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm9c_sc_horn' }, { w: 2, id: 'm9c_sc_roll', cond: 'notRecent:m9c_sc_roll' }, { w: 1, id: 'm9c_sc_shine', cond: 'notRecent:m9c_sc_shine' }, { w: 1, id: 'attack' }],
desc: '金色にかがやく、大きなこがね虫。砂の玉を転がして、ピラミッドを掃除している。炎がよく効く。',
},

c9c_mummy: {
name: 'さかさミイラ', lv: 101, hp: 2150, mp: 140, str: 424, def: 350, agi: 200, mag: 240, exp: 6550, gold: 2160,
race: 'undead', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.4, light: 1.4, dark: 0.4, poison: 0, ice: 0.9, wind: 1.0, bolt: 1.0, sleep: 0.3, confuse: 0.5 }, drops: { common: ['holy_water', 12], rare: ['c7i_snow_sword', 80] },
actions: [{ w: 3, id: 'm9c_mm_grab' }, { w: 2, id: 'm9c_mm_bandage', cond: 'notRecent:m9c_mm_bandage' }, { w: 1, id: 'm9c_mm_upside', cond: 'notRecent:m9c_mm_upside' }, { w: 1, id: 'attack' }],
desc: 'さかさのピラミッドを守るミイラ。包帯が、上へ上へとなびいている。炎と光がよく効く。',
},






[C9C_NAZOKAKE]: {
name: NAZOKAKE_NAME, short: 'ナゾカケ', lv: 101, hp: 92500, mp: 9999, str: 1940, def: 350, agi: 240, mag: 980, exp: 122000, gold: 41000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'claw', artScale: 0.5,
drops: { boss: ['c9cb_riddle_charm'], bonus: ['limit_stone'], rare: ['c9cb_riddle_boomerang', 1] },
resist: { ...BOSS_STATUS, light: 1.1, dark: 0.8, fire: 0.9, ice: 1.0, wind: 1.0, bolt: 1.1 },


c9c: {
kind: 'riddle', every: 3, limit: 2, guard: 1, wrong: 0, timeout: { mult: 0 }, hard: 0.5, slow: 0.5,












few: { hp: [0.45, 0.42, 0.4, 0.33, 0.35], atk: [1.6, 1.8, 1.85, 1.95, 2.2], limit: [2, 2, 2, 2, 2], timeoutK: [3.5, 3.5, 2, 2.5, 2.5] },
bare: { hp: [0.2, 0.25], atk: [1.65, 1.75], timeoutK: [3, 2.5] },
solo: { hp: 0.096, atk: 0.5, limit: 2, timeoutK: 4 },
monK: { hp: 0.063492, atk: 0.019907 },
},
actions: [{ w: 3, id: 'm9z_claw' }, { w: 2, id: 'm9z_tail' }, { w: 1, id: 'm9z_gaze', cond: 'notRecent:m9z_gaze' }, { w: 1, id: 'm9z_roar', cond: 'notRecent:m9z_roar' }],
desc: 'さかさのピラミッドの、なぞの番人。天井から、逆さに座っている石のけもの。なぞを出して、答えられない者を通さない。',
},






[C9C_HIKKURI]: {
name: HIKKURI_NAME, short: 'ヒックリカエール', lv: 102, hp: 109000, mp: 9999, str: 2240, def: 360, agi: 240, mag: 1000, exp: 128000, gold: 43000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'claw', artScale: 0.5,
drops: { boss: ['c9cb_trio_goggles'], bonus: ['limit_stone'], rare: ['c9cb_sand_dagger', 1] },
resist: { ...BOSS_STATUS, bolt: 1.2, ice: 1.1, fire: 0.9, wind: 1.0, light: 1.0, dark: 1.0 },


c9c: {
kind: 'sand', sand: 6, dizzyAt: 2, dizzyMult: 1.5, boom: { mult: 1.25, guardCut: 0.5 }, counter: { mult: 0 }, addAt: 0.5,
pochi: { every: 5, mult: 2.2 },









few: { hp: [0.55, 0.4, 0.4, 0.3, 0.3], atk: [1.25, 1.3, 1.4, 1.55, 1.7], boom: [1, 1, 1, 1, 1] },
bare: { hp: [0.14, 0.3], atk: [1.1, 1.3], boom: [1, 1] },
solo: { hp: 0.077, atk: 0.42, boom: 1 },
monK: { hp: 0.083334, atk: 0.051282 },
},
actions: [{ w: 3, id: 'm9s_punch' }, { w: 2, id: 'm9s_sandgun' }, { w: 1, id: 'm9s_drill', cond: 'notRecent:m9s_drill' }],
desc: 'ホシドロ一味のキラジョ・ボヤッチ・ズラッカが乗る、大きな砂時計のメカ。砂が落ちきると、爆発する。',
},
};


export const C9C_MAT_DROPS = {
c9c_namazu: ['land_shard', 3],
c9c_gama: ['magic_powder', 3],
c9c_bat: ['beast_fang', 3],
c9c_golem: ['star_sand', 3],
c9c_scarab: ['silver_shard', 3],
c9c_mummy: ['magic_powder', 3],
};
