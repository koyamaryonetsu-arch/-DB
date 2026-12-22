






















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };

export const C13B_ROAD_MON = ['c13b_bat', 'c13b_owl'];
export const C13B_VILLAGE_MON = ['c13b_candle', 'c13b_cat'];
export const C13B_CASTLE_MON = ['c13b_armor', 'c13b_gargoyle'];
export const C13B_MINIONS = [...C13B_ROAD_MON, ...C13B_VILLAGE_MON, ...C13B_CASTLE_MON];

export const C13B_RECOLOR_BASE = { c13b_bat: 'dark_bat', c13b_owl: 'night_owl', c13b_candle: 'candle_ghost', c13b_cat: 'c9d_kage', c13b_armor: 'castle_armor', c13b_gargoyle: 'gargoyle' };
export const C13B_RECOLOR_SCALE = { c13b_bat: 1.5, c13b_owl: 1.4, c13b_candle: 1.3, c13b_cat: 1.1, c13b_armor: 1.15, c13b_gargoyle: 1.2 };


export const C13B_FRANKEN = 'c13b_franken';
export const FRANKEN_NAME = 'フランケボルト';
export const FRANKEN_FULL = '城の門番フランケボルト';

export const C13B_DRACUL = 'c13b_dracul';
export const C13B_DRACUL_HIDE = 'c13b_dracul_hide';
export const DRACUL_NAME = 'ドラキュロン';
export const DRACUL_FULL = '夜の伯爵ドラキュロン';

export const C13B_SWARM = 'c13b_swarm';
export const SWARM_NAME = '伯爵のこうもり';
export const C13B_SWARM_BASE = 'koumorin';
export const C13B_SWARM_SCALE = 1.6;
export const C13B_BOSSES = [C13B_FRANKEN, C13B_DRACUL];


export const C13B_MEDAL = { [C13B_FRANKEN]: 'boss_c13b_franken', [C13B_DRACUL]: 'boss_c13b_dracul' };





const FRANKEN = (o) => ({
kind: 'franken', bolt: { first: 2, every: 3, wait: 450, mult: 0.9 },
few: { hp: [0.8, 0.8, 0.9, 1, 1.3], atk: [1, 0.9, 0.95, 1, 1] },
bare: { hp: [0.6, 0.7], atk: [1, 1] },
solo: { hp: 0.42, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const FRANKEN_DMGK = { k: 0.8, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.7], solo: 0.75 };
const FRANKEN_SPDK = { solo: 0.5 };
const FRANKEN_RES = { ...BOSS_STATUS, fire: 1.2, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 0.8 };







const DRACUL = (o) => ({
kind: 'dracul', cloak: { first: 2, every: 4, wait: 40 },
swarm: { n: 3, hp: 0.06, wait: 360, drain: 1, dazeDef: 0.6, dazeLeft: 2, dawnHit: 0.3, dawnRest: 0 },
few: { hp: [0.8, 0.8, 0.9, 1, 1.3], atk: [1, 0.9, 0.95, 1, 1] },
bare: { hp: [0.6, 0.8], atk: [1, 1] },
solo: { hp: 0.42, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const DRACUL_DMGK = { k: 1.0, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.75], solo: 0.75 };
const DRACUL_SPDK = { solo: 0.5 };
const DRACUL_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.3, dark: 0.6 };
const SWARM_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.2, dark: 0.6 };

export const MONSTERS_C13B = {


c13b_bat: {
name: 'よいやみコウモリ', lv: 139, hp: 4740, mp: 200, str: 730, def: 450, agi: 340, mag: 460, exp: 12280, gold: 4120,
race: 'beast', size: 'm', hit: 'bite', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.25, dark: 0.7, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
actions: [{ w: 3, id: 'm13b_bt_bite' }, { w: 2, id: 'm13b_bt_sonic', cond: 'notRecent:m13b_bt_sonic' }, { w: 1, id: 'attack' }],
desc: '暗い道を、群れで飛びまわるコウモリ。明かりを見ると、まぶしそうに目をほそめる。光がよく効く。',
},

c13b_owl: {
name: 'よふかしフクロウ', lv: 139, hp: 4820, mp: 240, str: 720, def: 470, agi: 300, mag: 500, exp: 12300, gold: 4130,
race: 'beast', size: 'm', hit: 'claw', region: 7,
resist: { fire: 1.25, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.2, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13b_ow_claw' }, { w: 2, id: 'm13b_ow_hoot', cond: 'notRecent:m13b_ow_hoot' }, { w: 1, id: 'attack' }],
desc: '夜しかない国で、ずっと起きているフクロウ。ホーホーと鳴くと、周りの者がねむくなる。炎がよく効く。',
},



c13b_candle: {
name: 'きえかけろうそく', lv: 140, hp: 4800, mp: 260, str: 700, def: 470, agi: 290, mag: 560, exp: 12400, gold: 4170,
race: 'undead', size: 'm', hit: 'smash', region: 7,
resist: { fire: 0.6, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13b_cd_drip' }, { w: 2, id: 'm13b_cd_flame', cond: 'notRecent:m13b_cd_flame' }, { w: 1, id: 'attack' }],
desc: '今にも消えそうな、ろうそくのおばけ。明かりがほしくて、村の周りをさまよっている。氷がよく効く。',
},

c13b_cat: {
name: 'くらやみネコ', lv: 140, hp: 4860, mp: 180, str: 750, def: 480, agi: 330, mag: 420, exp: 12420, gold: 4180,
race: 'beast', size: 'm', hit: 'claw', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.25, light: 1.0, dark: 0.7, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
actions: [{ w: 3, id: 'm13b_ct_scratch' }, { w: 2, id: 'm13b_ct_eyes', cond: 'notRecent:m13b_ct_eyes' }, { w: 1, id: 'attack' }],
desc: '暗闇に溶け込む、真っ黒なネコ。金色の目だけが、ぴかりと光る。雷がよく効く。',
},



c13b_armor: {
name: 'さびたよろい', lv: 140, hp: 5100, mp: 120, str: 790, def: 600, agi: 210, mag: 300, exp: 12560, gold: 4240,
race: 'material', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
actions: [{ w: 3, id: 'm13b_ar_slash' }, { w: 1, id: 'm13b_ar_guard', cond: 'notRecent:m13b_ar_guard' }, { w: 2, id: 'attack' }],
desc: '伯爵の城のろうかに立つ、古いよろい。だれも入っていないのに、ギシギシと動く。雷がよく効く。',
},

c13b_gargoyle: {
name: 'ねむらずガーゴイル', lv: 141, hp: 5020, mp: 220, str: 770, def: 540, agi: 260, mag: 480, exp: 12580, gold: 4250,
race: 'demon', size: 'm', hit: 'claw', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.2, dark: 0.7, poison: 0.3, sleep: 0.2, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
actions: [{ w: 3, id: 'm13b_gg_dive' }, { w: 2, id: 'm13b_gg_breath', cond: 'notRecent:m13b_gg_breath' }, { w: 1, id: 'attack' }],
desc: '城の屋根で、夜通し見張りをする石の魔物。朝が来ないので、ずっとねむれない。爆発がよく効く。',
},




[C13B_FRANKEN]: {
name: FRANKEN_NAME, short: FRANKEN_NAME, lv: 140, hp: 33000, mp: 9999, str: 2400, def: 480, agi: 240, mag: 1380, exp: 120000, gold: 38000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 5.6, hit: 'smash', artScale: 0.5,
dmgK: FRANKEN_DMGK, spdK: FRANKEN_SPDK,
drops: { bonus: ['star_iron', 'magic_powder'], medal: C13B_MEDAL[C13B_FRANKEN] }, resist: FRANKEN_RES,
c13b: FRANKEN({ role: 'franken' }),
actions: [{ w: 3, id: 'm13f_punch' }, { w: 2, id: 'm13f_stomp', cond: 'notRecent:m13f_stomp' }, { w: 2, id: 'm13f_spark', cond: 'notRecent:m13f_spark' }, { w: 1, id: 'm13f_roar', cond: 'notRecent:m13f_roar' }],
desc: '伯爵の城の門を守る、つぎはぎの大男。頭のボルトに、雷を集めて力にする。',
},




[C13B_DRACUL]: {
name: DRACUL_NAME, short: DRACUL_NAME, lv: 141, hp: 12000, mp: 9999, str: 2420, def: 480, agi: 280, mag: 1400, exp: 180000, gold: 54000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 3.7, hit: 'bite', artScale: 0.5,
dmgK: DRACUL_DMGK, spdK: DRACUL_SPDK,
drops: { bonus: ['c13b_cape', 'star_iron'], medal: C13B_MEDAL[C13B_DRACUL] }, resist: DRACUL_RES,
c13b: DRACUL({ role: 'body' }),
actions: [{ w: 3, id: 'm13d_fang' }, { w: 2, id: 'm13d_cape', cond: 'notRecent:m13d_cape' }, { w: 2, id: 'm13d_wave', cond: 'notRecent:m13d_wave' }, { w: 1, id: 'm13d_song', cond: 'notRecent:m13d_song' }],
desc: '城の塔にすむ、夜の伯爵。昔、光の国の明かりを、一つ残らず消して回ったと言われている。',
},
};




export const C13B_HIDDEN = {
[C13B_DRACUL_HIDE]: { name: DRACUL_NAME, lv: 141, artScale: 0.5, noBefriend: true, hidden: true },

[C13B_SWARM]: {
name: SWARM_NAME, short: 'こうもり', lv: 141, hp: 1500, mp: 999, str: 1700, def: 380, agi: 300, mag: 900, exp: 0, gold: 0,
race: 'beast', size: 'm', boss: false, turns: 1, speed: 2.6, hit: 'bite', noBefriend: true,
dmgK: { k: 1.16, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.75], solo: 0.45 }, spdK: { solo: 0.5 },
drops: {}, resist: SWARM_RES,
actions: [{ w: 3, id: 'm13d_suck' }, { w: 2, id: 'm13d_flock', cond: 'notRecent:m13d_flock' }],
desc: '夜の伯爵が、マントを広げて化けた、こうもりの群れの1ぴき。まとめてたおすと、伯爵の体にもどる。',
},
};
export function addC13bHidden(table) {
for (const [id, v] of Object.entries(C13B_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}


export const C13B_MAT_DROPS = {
c13b_bat: ['cloud_cotton', 4],
c13b_owl: ['magic_powder', 4],
c13b_candle: ['magic_powder', 4],
c13b_cat: ['iron_shard', 3],
c13b_armor: ['silver_shard', 3],
c13b_gargoyle: ['earth_root', 3],
};
