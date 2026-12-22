















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };

export const C11C_HALL1_MON = ['c11c_tmoon', 'c11c_tstar', 'c11c_bird'];
export const C11C_HALL2_MON = ['c11c_tcomet', 'c11c_lamp'];
export const C11C_HALL3_MON = ['c11c_tsun', 'c11c_moth'];
export const C11C_MINIONS = [...C11C_HALL1_MON, ...C11C_HALL2_MON, ...C11C_HALL3_MON];

export const C11C_CARD_MON = ['c11c_tmoon', 'c11c_tstar', 'c11c_tcomet', 'c11c_tsun'];

export const C11C_RECOLOR_BASE = { c11c_tstar: 'c11c_tmoon', c11c_tcomet: 'c11c_tmoon', c11c_tsun: 'c11c_tmoon', c11c_lamp: 'c11b_lamp', c11c_moth: 'amber_moth' };

export const C11C_NEW_ART = ['c11c_tmoon', 'c11c_bird'];


export const C11C_HEAD = 'c11c_mhead';
export const C11C_ARM = 'c11c_marm';
export const C11C_LEG = 'c11c_mleg';
export const C11C_PARTS = [C11C_HEAD, C11C_ARM, C11C_LEG];
export const MECHA_NAME = 'バラバラン3号';
export const PART_NAME = { head: '頭', arm: '腕', leg: '足' };

export const C11C_ACE = 'c11c_ace';
export const C11C_GUARD = 'c11c_guard';
export const ACE_NAME = '近衛の隊長エース';
export const ACE_SHORT = 'エース';
export const GUARD_NAME = 'トランプのへいたい';
export const C11C_BOSSES = [...C11C_PARTS, C11C_ACE, C11C_GUARD];










const MECHA = {
kind: 'mecha', hard: 1, autoHard: 1, autoHeal: 0, fix: 0, autoFix: 0, fixHp: 1,
rocket: { every: 3, first: 2, mult: 2.4, guardCut: 0.35 },
few: { hp: [0.8, 0.85, 0.9, 0.7, 0.85], atk: [0.75, 0.85, 0.9, 1.23, 1.25] },
bare: { hp: [0.55, 0.75], atk: [0.7, 0.85] },
solo: { hp: 0.5, atk: 0.51, spd: 0.7, rocketMult: 1.6 },
monK: { hp: 0.1, atk: 0.02 },
};
const PART_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0 };
const PART = { race: 'material', size: 'l', boss: true, turns: 1, hit: 'smash', artScale: 0.5, mp: 9999, def: 420, agi: 240, mag: 1100, gold: 4000 };

export const MONSTERS_C11C = {


c11c_tmoon: {
name: 'つきのトランプへい', lv: 122, hp: 3900, mp: 160, str: 600, def: 420, agi: 270, mag: 360, exp: 10000, gold: 3440,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.35, ice: 1.0, wind: 1.1, bolt: 1.0, light: 0.9, dark: 0.9, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm11c_tm_spear' }, { w: 2, id: 'm11c_tm_moon', cond: 'notRecent:m11c_tm_moon' }, { w: 1, id: 'attack' }],
desc: 'はかりの回廊を見回る、月のマークのトランプの兵隊。紙なので、炎がよく効く。',
},

c11c_tstar: {
name: 'ほしのトランプへい', lv: 122, hp: 3820, mp: 200, str: 580, def: 410, agi: 280, mag: 400, exp: 10020, gold: 3450,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.35, ice: 1.0, wind: 1.0, bolt: 1.1, light: 0.8, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['star_sand', 12], rare: ['c7i_snow_helm', 80] },
actions: [{ w: 3, id: 'm11c_ts_spear' }, { w: 2, id: 'm11c_ts_star', cond: 'notRecent:m11c_ts_star' }, { w: 1, id: 'attack' }],
desc: '星のマークのトランプの兵隊。やりの先から、星を飛ばす。炎がよく効く。',
},

c11c_bird: {
name: 'てんびんどり', lv: 122, hp: 3760, mp: 240, str: 560, def: 380, agi: 320, mag: 430, exp: 10040, gold: 3460,
race: 'beast', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm11c_bd_peck' }, { w: 2, id: 'm11c_bd_weigh', cond: 'notRecent:m11c_bd_weigh' }, { w: 1, id: 'attack' }],
desc: '光のはかりを、背中にせおった鳥。重い方の人を、くちばしでつつく。雷がよく効く。',
},



c11c_tcomet: {
name: 'ほうきぼしのトランプへい', lv: 123, hp: 3960, mp: 160, str: 630, def: 420, agi: 300, mag: 340, exp: 10120, gold: 3480,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.35, ice: 0.9, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_dagger', 80] },
actions: [{ w: 3, id: 'm11c_tc_dash' }, { w: 1, id: 'm11c_tc_tail', cond: 'notRecent:m11c_tc_tail' }, { w: 2, id: 'attack' }],
desc: 'ほうき星のマークのトランプの兵隊。長いしっぽを引いて、ものすごい速さでつっこんでくる。炎がよく効く。',
},

c11c_lamp: {
name: 'かいろうランプ', lv: 123, hp: 3720, mp: 260, str: 530, def: 400, agi: 260, mag: 440, exp: 10140, gold: 3490,
race: 'material', size: 's', flying: true, hit: 'magic', region: 6,
resist: { fire: 0.5, ice: 1.35, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.2, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_powder', 12], rare: ['c7i_snow_gi', 80] },
actions: [{ w: 3, id: 'm11c_lp_beam' }, { w: 2, id: 'm11c_lp_fence', cond: 'notRecent:m11c_lp_fence' }, { w: 1, id: 'attack' }],
desc: '回廊のかべにともる、青白いランプ。光のさくを、ぱっと作る。氷がよく効く。',
},



c11c_tsun: {
name: 'たいようのトランプへい', lv: 123, hp: 4100, mp: 200, str: 620, def: 460, agi: 240, mag: 380, exp: 10180, gold: 3500,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.1, ice: 1.3, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.1, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm11c_tu_spear' }, { w: 1, id: 'm11c_tu_sun', cond: 'notRecent:m11c_tu_sun' }, { w: 2, id: 'attack' }],
desc: '太陽のマークのトランプの兵隊。お日様の光で、仲間の傷を治す。氷がよく効く。',
},

c11c_moth: {
name: 'さくのひかりガ', lv: 124, hp: 3800, mp: 220, str: 570, def: 390, agi: 300, mag: 420, exp: 10260, gold: 3520,
race: 'beast', size: 'm', flying: true, hit: 'magic', region: 6,
resist: { fire: 1.35, ice: 0.9, wind: 1.1, bolt: 1.0, light: 0.7, dark: 1.0, poison: 0.5, sleep: 0.3, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm11c_mt_dust' }, { w: 2, id: 'm11c_mt_flit', cond: 'notRecent:m11c_mt_flit' }, { w: 1, id: 'attack' }],
desc: '光のさくの周りを、ひらひらとぶガ。はねのこなが、ちくちくする。炎がよく効く。',
},



[C11C_HEAD]: {
...PART, name: 'バラバランのあたま', lv: 123, hp: 5200, str: 2000, exp: 12000, speed: 0.62,
drops: { boss: ['c11cb_gear_badge'], bonus: ['limit_stone'] }, resist: PART_RES,
c11c: { ...MECHA, role: 'head' },
actions: [{ w: 3, id: 'm11h_beam' }, { w: 1, id: 'm11h_horn', cond: 'notRecent:m11h_horn' }],
desc: 'バラバラン3号の頭。目から、ビームを出す。',
},
[C11C_ARM]: {
...PART, name: 'バラバランのうで', lv: 123, hp: 4300, str: 2350, exp: 12000, speed: 0.66,
drops: { boss: ['c11cb_gear_badge'] }, resist: PART_RES,
c11c: { ...MECHA, role: 'arm' },
actions: [{ w: 3, id: 'm11r_punch' }, { w: 1, id: 'm11r_grab', cond: 'notRecent:m11r_grab' }],
desc: 'バラバラン3号の腕。ぐるぐる回ったあと、ロケットパンチがとんでくる。',
},
[C11C_LEG]: {
...PART, name: 'バラバランのあし', lv: 123, hp: 4300, str: 2200, exp: 12000, speed: 0.6,
drops: { boss: ['c11cb_gear_badge'] }, resist: PART_RES,
c11c: { ...MECHA, role: 'leg' },
actions: [{ w: 3, id: 'm11l_stomp' }, { w: 1, id: 'm11l_kick' }],
desc: 'バラバラン3号のあし。じだんだをふんで、みんなをゆらす。',
},













[C11C_ACE]: {
name: ACE_NAME, short: ACE_SHORT, lv: 124, hp: 12000, mp: 9999, str: 2450, def: 440, agi: 260, mag: 1200, exp: 108000, gold: 37000,
race: 'human', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'slash', artScale: 0.5,
drops: { boss: ['c11cb_ace_cape'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.1, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0 },
c11c: {



kind: 'ace', cards: 3, plus: 0,
comet: { mult: 2.6, guardCut: 0.35 },
star: { base: [760, 800], guardCut: 0.5 },
moon: { base: [260, 300], turns: 2, slow: 0.5, sleep: false },
sun: { heal: 0.08 },
two: 0, back: 0, aoeK: 1, aoeBoss: 1, autoK: 1,
few: { hp: [0.72, 0.72, 0.95, 0.85, 1.0], atk: [0.7, 0.74, 0.95, 0.88, 0.92] },
bare: { hp: [0.27, 0.6], atk: [0.42, 0.6] },
solo: { hp: 0.65, atk: 0.45, cards: 2, guards: 1, comet: 3.2, open: 1 },
monK: { hp: 0.1, atk: 0 },
},
actions: [{ w: 1, id: 'm11a_lay' }],
desc: '王宮の大とびらを守る、近衛の隊長。これから使うわざのカードを、先に並べる。',
},

[C11C_GUARD]: {
name: GUARD_NAME, lv: 124, hp: 1500, mp: 9999, str: 2600, def: 400, agi: 270, mag: 900, exp: 8200, gold: 2100, speed: 0.9,
race: 'material', size: 'm', boss: true, turns: 1, hit: 'slash', artScale: 0.5, region: 6,

drops: { boss: ['c11cb_ace_cape'] },
resist: { ...BOSS_STATUS, fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 },
c11c: { kind: 'guard' },
actions: [{ w: 3, id: 'm11g_spear' }, { w: 1, id: 'm11g_salute', cond: 'notRecent:m11g_salute' }],
desc: '隊長の周りを固める、トランプの兵隊。やりで、つついてくる。',
},
};


export const C11C_MAT_DROPS = {
c11c_tmoon: ['magic_powder', 3],
c11c_tstar: ['star_sand', 3],
c11c_bird: ['cloud_cotton', 3],
c11c_tcomet: ['star_sand', 4],
c11c_lamp: ['magic_powder', 4],
c11c_tsun: ['silver_shard', 3],
c11c_moth: ['cloud_cotton', 3],
};
