
























const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const PART_RESIST = { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0 };
export const C9A_SUITORU = 'c9a_suitoru';
export const C9A_HOSHIMORI = 'c9a_hoshimori';
export const C9A_NOZZLE = 'c9a_suikomi';
export const C9A_BOSSES = [C9A_SUITORU, C9A_HOSHIMORI];

export const C9A_FOREST_MON = ['c9a_star_wolf', 'c9a_star_kinoko', 'c9a_star_lamp'];
export const C9A_CAVE_MON = ['c9a_yamimushi', 'c9a_kokedama', 'c9a_ishinoko'];
export const C9A_MINIONS = [...C9A_FOREST_MON, ...C9A_CAVE_MON];

export const C9A_FOREST_BASE = { c9a_star_wolf: 'wolf', c9a_star_kinoko: 'nemuri', c9a_star_lamp: 'lamp' };
export const SUITORU_NAME = 'スイトール1号';
export const HOSHIMORI_NAME = 'ホシモリ';

export const TRIO = { group: 'ホシドロ一味', leader: 'キラジョ', maker: 'ボヤッチ', strong: 'ズラッカ' };

export const MONSTERS_C9A = {


c9a_star_wolf: {
name: '星くずウルフ', lv: 96, hp: 2680, mp: 120, str: 364, def: 300, agi: 300, mag: 140, exp: 5500, gold: 1820,
race: 'beast', size: 'm', hit: 'bite', region: 6,
resist: { fire: 1.35, ice: 0.7, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm9n_wf_fang' }, { w: 2, id: 'm9n_wf_dash', cond: 'notRecent:m9n_wf_dash' }, { w: 1, id: 'm9n_wf_howl', cond: 'notRecent:m9n_wf_howl' }, { w: 1, id: 'attack' }],
desc: '流れ星の光を浴びた、はぐれウルフ。毛並みに、星くずがきらきら光る。炎がよく効く。',
},

c9a_star_kinoko: {
name: '星くずキノコ', lv: 96, hp: 2760, mp: 200, str: 340, def: 320, agi: 220, mag: 300, exp: 5520, gold: 1830,
race: 'plant', size: 'm', hit: 'claw', region: 6,
resist: { fire: 1.35, ice: 0.9, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0, confuse: 0.4 }, drops: { common: ['moon_drop', 18], rare: ['c7i_snow_hat', 80] },
actions: [{ w: 3, id: 'm9n_kn_bonk' }, { w: 2, id: 'm9n_kn_spore', cond: 'notRecent:m9n_kn_spore' }, { w: 1, id: 'm9n_kn_glow', cond: 'hpBelow:0.6' }, { w: 1, id: 'attack' }],
desc: '流れ星の光で、大きくなったねむりキノコ。かさの星模様が、ちかちか光る。炎がよく効く。',
},

c9a_star_lamp: {
name: '星くずランプの精', lv: 97, hp: 2150, mp: 360, str: 280, def: 270, agi: 290, mag: 440, exp: 5600, gold: 1860,
race: 'spirit', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 0.3, ice: 1.35, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm9n_lp_fire' }, { w: 2, id: 'm9n_lp_flare', cond: 'notRecent:m9n_lp_flare' }, { w: 1, id: 'm9n_lp_dazzle', cond: 'notRecent:m9n_lp_dazzle' }, { w: 1, id: 'attack' }],
desc: '流れ星の光を吸い込んだ、ランプの精。炎の中に、小さな星がまたたく。氷がよく効く。',
},



c9a_yamimushi: {
name: '暗闇虫', lv: 97, hp: 2620, mp: 160, str: 372, def: 310, agi: 280, mag: 200, exp: 5650, gold: 1880,
race: 'beast', size: 'm', hit: 'bite', region: 6, darkOnly: true,
resist: { light: 1.4, dark: 0.5, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm9n_ym_bite' }, { w: 2, id: 'm9n_ym_dust', cond: 'notRecent:m9n_ym_dust' }, { w: 1, id: 'm9n_ym_drain', cond: 'notRecent:m9n_ym_drain' }, { w: 1, id: 'attack' }],
desc: '暗いところにだけすむ、大きな虫。目だけが光って見える。明るいところには、入ってこない。光がよく効く。',
},

c9a_kokedama: {
name: 'こけ玉', lv: 97, hp: 2300, mp: 220, str: 330, def: 340, agi: 200, mag: 320, exp: 5700, gold: 1900,
race: 'plant', size: 'm', hit: 'claw', region: 6, mossGlow: true,
resist: { fire: 1.4, ice: 0.8, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm9n_kd_roll' }, { w: 2, id: 'm9n_kd_moss', cond: 'notRecent:m9n_kd_moss' }, { w: 1, id: 'm9n_kd_glow', cond: 'allyHurt' }, { w: 1, id: 'attack' }],
desc: '光るこけが、まんまるに固まった魔物。ころころ転がってくる。倒すと、周りのこけが光る。炎がよく効く。',
},

c9a_ishinoko: {
name: '石の子ども', lv: 98, hp: 2350, mp: 200, str: 384, def: 380, agi: 220, mag: 240, exp: 5900, gold: 1960,
race: 'material', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { bolt: 1.35, fire: 0.8, ice: 0.9, wind: 1.0, light: 0.8, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3 }, drops: { common: ['elf_drink', 30], rare: ['c7i_snow_sword', 80] },
actions: [{ w: 3, id: 'm9n_is_peck' }, { w: 2, id: 'm9n_is_harden', cond: 'notRecent:m9n_is_harden' }, { w: 1, id: 'm9n_is_gaze', cond: 'notRecent:m9n_is_gaze' }, { w: 1, id: 'attack' }],
desc: '星の石の根を守る、ホシモリの小さな石像。小さなはねで、ぱたぱた飛ぶ。めったに姿を見せない。雷がよく効く。',
},





[C9A_SUITORU]: {
name: SUITORU_NAME, short: 'スイトール', lv: 96, hp: 61600, mp: 6000, str: 1700, def: 330, agi: 230, mag: 900, exp: 99000, gold: 33000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'claw', artScale: 0.5,
drops: { boss: ['c9b_trio_badge'], bonus: ['limit_stone'], rare: ['c9b_kirajo_fan', 1] },
resist: { ...BOSS_STATUS, bolt: 1.2, fire: 1.0, ice: 1.0, wind: 0.9, light: 1.0, dark: 1.0 },


c9a: {
kind: 'trio', aim: 0, suck: { mult: 2.1 }, lost: { heal: 0.2, up: 1.4 }, fix: 3, light: 3,






few: { guard: [0.55, 0.6, 0.72, 0.85, 0.85], nozzle: [0.7, 0.75, 0.8, 0.85, 0.9], wait: [2, 2, 2, 1, 1], hp: [0.6, 0.6, 0.55, 0.4, 0.4], atk: [0.6, 0.85, 1.25, 1.4, 1.65] },

bare: { hp: [0.27, 0.38], atk: [0.58, 0.85], guard: [0.45, 0.6], nozzle: [0.5, 0.7], wait: [3, 3] },
solo: { hp: 0.1, atk: 0.3, guard: 0.4, nozzle: 0.3, wait: 0 },
monK: { hp: 0.05, atk: 0.45 },
},
actions: [{ w: 3, id: 'm9t_punch' }, { w: 2, id: 'm9t_hose' }, { w: 2, id: 'm9t_bomb', cond: 'notRecent:m9t_bomb' }, { w: 1, id: 'm9t_pochi', cond: 'notRecent:m9t_pochi' }],
desc: 'ホシドロ一味のキラジョ・ボヤッチ・ズラッカが乗る、掃除きの形の大きなメカ。星の光を、吸い込もうとねらっている。',
},







[C9A_HOSHIMORI]: {
name: HOSHIMORI_NAME, short: 'ホシモリ', lv: 98, hp: 120000, mp: 9999, str: 1665, def: 340, agi: 240, mag: 960, exp: 108000, gold: 36000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 0.55, hit: 'claw', artScale: 0.5,
drops: { boss: ['c9b_dawn_feather'], bonus: ['limit_stone'], rare: ['c9b_owl_staff', 1] },
resist: { ...BOSS_STATUS, light: 0.8, dark: 0.6, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0 },


c9a: {
kind: 'trial', dawn: 16, every: 1, big: 9000, half: 0.75, lose: false, spicaEvery: 6, two: 0.5, breath: [420, 450],







few: { dawn: [9, 11, 13, 12, 11], every: [1, 1, 1, 1, 1], two: [0.5, 0.5, 0, 0, 0], bwait: [0, 0, 1, 1, 2], atk: [1, 1.1, 1.2, 1.6, 3.2] },
bare: { dawn: [8, 13], every: [1, 1], two: [0, 0.5], bwait: [2, 1], atk: [0.6, 0.9] },
solo: { atk: 0.45, dawn: 10, every: 2 },
monK: { atk: 0.15 },
},
actions: [{ w: 3, id: 'm9h_wing' }, { w: 1, id: 'm9h_hoot' }, { w: 1, id: 'm9h_gaze', cond: 'notRecent:m9h_gaze' }, { w: 1, id: 'attack' }],
desc: '千年の間、星の石の根を守ってきた、石の袋う。明かりを消さずに夜明けまでたえられるか、ためしてくる。',
},
};


export const C9A_HIDDEN = {

[C9A_NOZZLE]: {
name: '吸い込み口', lv: 96, hp: 9000, mp: 0, str: 0, def: 280, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'material', size: 'm', speed: 0.00001, hit: 'claw', noBefriend: true,
resist: { ...PART_RESIST, bolt: 1.2, fire: 1.0, ice: 1.0, wind: 1.0, light: 1.0, dark: 1.0 },
drops: {}, actions: [{ w: 1, id: 'm9t_hum' }],
desc: 'スイトール1号の、大きなすいこみ口。こわすと、吸い込みが止まる。',
},
};


export function addC9aHidden(table) {
for (const [id, m] of Object.entries(C9A_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { ...m }, enumerable: false, configurable: true, writable: true });
}
}


export const C9A_MAT_DROPS = {
c9a_star_wolf: ['beast_fang', 3],
c9a_star_kinoko: ['magic_powder', 3],
c9a_star_lamp: ['star_sand', 3],
c9a_yamimushi: ['land_shard', 3],
c9a_kokedama: ['magic_powder', 4],
c9a_ishinoko: ['silver_shard', 3],
};
