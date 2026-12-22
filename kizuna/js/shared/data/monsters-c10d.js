

















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const GATE_STATUS = { sleep: 0.15, poison: 0.4, confuse: 0.15, blind: 0.4, silence: 0.3, paralyze: 0.1 };
export const C10D_SHARD = 'c10d_shard';
export const C10D_SHARD_W = 'c10d_shard_w';
export const C10D_SHARD_M = 'c10d_shard_m';
export const C10D_SHARD_S = 'c10d_shard_s';
export const C10D_GUARDS = [C10D_SHARD, C10D_SHARD_W, C10D_SHARD_M, C10D_SHARD_S];
export const C10D_MIRARE = 'c10d_mirare';
export const C10D_COPY = 'c10d_copy';
export const MIRARE_NAME = 'ミラーレ';
export const MIRARE_TITLE = '光をはかる鏡';

export const C10D_RECOLOR_BASE = { [C10D_SHARD_W]: C10D_SHARD, [C10D_SHARD_M]: C10D_SHARD };

export const C10D_NEW_ART = [C10D_SHARD, C10D_SHARD_S];










const GATE = (o) => ({ kind: 'gate', open: 3, veilK: 0.2, regen: 0.04, shift: 0, mark: 0, markK: 0.6, ...o, veil: false });

export const MONSTERS_C10D = {

[C10D_SHARD]: {
name: '鏡の番兵', lv: 115, hp: 15000, mp: 999, str: 3500, def: 380, agi: 230, mag: 900, exp: 32000, gold: 9000,
race: 'material', size: 'l', speed: 1.0, hit: 'slash', region: 6,
resist: { ...GATE_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.2 }, drops: { common: ['magic_water', 8], rare: ['c7i_snow_mail', 64] },
actions: [{ w: 3, id: 'm10d_sd_slash' }, { w: 2, id: 'm10d_sd_flash', cond: 'notRecent:m10d_sd_flash' }, { w: 1, id: 'attack' }],
c10d: GATE({ few: { hp: [0.7, 0.8, 1, 1, 1.1], atk: [0.85, 0.9, 1, 1, 1] }, bare: { hp: [0.4, 0.8], atk: [0.55, 0.8] }, solo: { hp: 0.18, atk: 0.3, open: 6, regen: 0.1 }, monK: { hp: 0.03, atk: 0 } }),
desc: '鏡のかけらを、よろいのようにまとった兵。色のまくをまとって、攻撃をはじく。同じ色の音で、まくがわれる。',
},

[C10D_SHARD_W]: {
name: '鏡の門番', lv: 116, hp: 6000, mp: 999, str: 2700, def: 390, agi: 240, mag: 920, exp: 22000, gold: 6400,
race: 'material', size: 'l', speed: 0.8, hit: 'slash', region: 6,
resist: { ...GATE_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.2 }, drops: { common: ['elf_drink', 10], rare: ['c7i_snow_shield', 64] },
actions: [{ w: 3, id: 'm10d_sd_slash' }, { w: 2, id: 'm10d_sw_cross', cond: 'notRecent:m10d_sw_cross' }, { w: 1, id: 'm10d_sd_flash', cond: 'notRecent:m10d_sd_flash' }],
c10d: GATE({ few: { hp: [0.7, 0.8, 1, 1, 1.1], atk: [0.85, 0.9, 1, 1, 1] }, bare: { hp: [0.5, 0.8], atk: [0.55, 0.8] }, solo: { hp: 0.12, atk: 0.3, open: 6, regen: 0.14 }, monK: { hp: 0.03, atk: 0 } }),
desc: '門を守る、鏡の兵。2人で、ちがう色のまくをまとう。どちらのまくから、わるか考えよう。',
},

[C10D_SHARD_M]: {
name: 'まどいの門番', lv: 116, hp: 5600, mp: 999, str: 2700, def: 390, agi: 250, mag: 940, exp: 23000, gold: 6600,
race: 'material', size: 'l', speed: 0.8, hit: 'slash', region: 6,
resist: { ...GATE_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.2 }, drops: { common: ['moon_drop', 10], rare: ['c7i_snow_helm', 64] },
actions: [{ w: 3, id: 'm10d_sd_slash' }, { w: 2, id: 'm10d_sm_wave', cond: 'notRecent:m10d_sm_wave' }, { w: 1, id: 'attack' }],
c10d: GATE({ shift: 3, mark: 3, few: { hp: [0.7, 0.8, 1, 1, 1.1], atk: [0.85, 0.9, 1, 1, 1] }, bare: { hp: [0.5, 0.8], atk: [0.55, 0.8] }, solo: { hp: 0.12, atk: 0.3, open: 6, regen: 0.1, mark: 0 }, monK: { hp: 0.03, atk: 0 } }),
desc: 'まくの色を、くるくるかえる鏡の兵。仲間に色のしるしをつけて、動きをおそくする。しるしと同じ色の音で、消える。',
},

[C10D_SHARD_S]: {
name: 'かがみのかけら', lv: 117, hp: 3200, mp: 999, str: 2400, def: 360, agi: 270, mag: 960, exp: 13000, gold: 4000,
race: 'material', size: 'm', speed: 0.7, flying: true, hit: 'magic', region: 6,
resist: { ...GATE_STATUS, fire: 1.0, ice: 1.0, wind: 1.1, bolt: 1.0, light: 0.8, dark: 1.2 }, drops: { common: ['star_sand', 8], rare: ['c7i_snow_gi', 64] },
actions: [{ w: 2, id: 'm10d_ss_rain' }, { w: 2, id: 'm10d_ss_poke' }, { w: 1, id: 'attack' }],
c10d: GATE({ regen: 0.07, few: { hp: [0.7, 0.8, 1, 1, 1.1], atk: [0.8, 0.85, 1, 1, 1] }, bare: { hp: [0.5, 0.8], atk: [0.55, 0.8] }, solo: { hp: 0.17, atk: 0.3, open: 6, regen: 0.1 }, monK: { hp: 0.03, atk: 0 } }),
desc: '星の階段の一番上を守る、小さな鏡のかけら。3つで、光の雨をふらせる。早くわって、数を減らそう。',
},







[C10D_MIRARE]: {
name: MIRARE_NAME, short: 'ミラーレ', lv: 118, hp: 28000, mp: 9999, str: 7300, def: 410, agi: 260, mag: 1160, exp: 94000, gold: 32000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.2, hit: 'magic', artScale: 0.5, flying: true,
drops: { boss: ['c10db_hand_mirror'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.1 },
c10d: {


kind: 'mirror',
colors: 2, window: 2, open: 4, veilK: 0.5,
measure: { every: 4, first: 3, mult: 1.9, guardCut: 0.35 },
copy: { at: 0, hp: 0.4, atk: 0.55 },



few: { hp: [0.82, 0.62, 0.65, 0.6, 0.32], atk: [0.81, 0.66, 0.8, 1, 1.1], colors: [1, 2, 2, 2, 2], window: [2, 4, 2, 2, 2], measureK: [1, 1, 1, 1, 1], open: [4, 4, 4, 6, 7] },

bare: { hp: [0.27, 0.52], atk: [0.43, 0.67], colors: [1, 2], open: [5, 4], measureK: [0.6, 0.8] },
solo: { hp: 0.06, atk: 0.2, colors: 1, measureK: 2 },

monK: { hp: 0.043, atk: 0.13 },
},
actions: [{ w: 3, id: 'm10d_mr_glare' }, { w: 2, id: 'm10d_mr_hands', cond: 'notRecent:m10d_mr_hands' }, { w: 2, id: 'm10d_mr_frame' }],
desc: '金のふちの、大きな鏡。いつもねむそうで、いばっている。光の強さをはかって、弱い光をばかにする。',
},

[C10D_COPY]: {
name: 'うつし身', lv: 118, hp: 3000, mp: 300, str: 2000, def: 300, agi: 200, mag: 600, exp: 0, gold: 0,
race: 'material', size: 'm', hit: 'slash', region: 6, fake: true,
resist: { ...GATE_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.3, dark: 1.0 },
drops: {},
actions: [{ w: 1, id: 'attack' }],
desc: '鏡にうつった、だれかの姿。スピカの光で、消えてしまう。',
},
};
