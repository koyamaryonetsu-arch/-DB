














const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };

export const C11D_TOWER1_MON = ['c11d_knight', 'c11d_crown', 'c11d_dazzle'];
export const C11D_TOWER2_MON = ['c11d_hmirror', 'c11d_dawn'];
export const C11D_TOWER3_MON = ['c11d_shard', 'c11d_nmirror'];
export const C11D_MINIONS = [...C11D_TOWER1_MON, ...C11D_TOWER2_MON, ...C11D_TOWER3_MON];

export const C11D_RECOLOR_BASE = { c11d_dawn: 'c11d_knight', c11d_dazzle: 'c11c_bird', c11d_nmirror: 'c11d_hmirror' };

export const C11D_NEW_ART = ['c11d_knight', 'c11d_crown', 'c11d_hmirror', 'c11d_shard'];


export const C11D_MIRROR = 'c11d_mirror';
export const C11D_MOON = 'c11d_moon';
export const DUO_NAME = '鏡と月の使い';
export const MIRROR_SHORT = 'ミラーレ';
export const MOON_SHORT = 'オボロ';

export const C11D_DUO_ART = { [C11D_MIRROR]: 'c10d_mirare', [C11D_MOON]: 'c11b_oboro' };

export const C11D_QUEEN = 'c11d_queen';
export const QUEEN_NAME = 'かがやきの女王ポラリス';
export const QUEEN_SHORT = '女王';
export const C11D_BOSSES = [C11D_MIRROR, C11D_MOON, C11D_QUEEN];










const DUO = {
kind: 'duo', mech: false, swap: 3, backK: 1, veilK: 1, forgetK: 1, max: 3, autoK: 1,
few: { hp: [0.8, 0.85, 0.9, 0.75, 0.95], atk: [0.75, 0.85, 0.92, 1.3, 1.3] },
bare: { hp: [0.6, 0.85], atk: [0.9, 1.0] },
solo: { hp: 0.55, atk: 0.62, spd: 0.66 },
monK: { hp: 0.1, atk: 0.02 },
};













const QUEEN = {
kind: 'queen', link: 3,
measure: { every: 4, first: 3, away: 2, back: 0.5, sweep: false, mult: 0.5 },
shine: { every: 3, first: 2, loose: 0.8, held: 0.35, guardCut: 0.5 },
late: { shineK: 1.2, names: 4, heal: 0.03 },
eight: { uses: 2, lock: 0, heal: 0.15, hit: 0.06 },
glow: { ring: 0.03 },
autoK: 1,
few: { hp: [0.8, 0.85, 0.9, 0.75, 0.95], atk: [0.75, 0.85, 0.92, 1.2, 1.25] },
bare: { hp: [0.42, 0.75], atk: [0.86, 0.93], spd: [0.85, 1] },
solo: { hp: 0.45, atk: 0.73, spd: 0.85 },
monK: { hp: 0.1, atk: 0.02 },
};

export const MONSTERS_C11D = {


c11d_knight: {
name: 'プリズムナイト', lv: 124, hp: 4060, mp: 180, str: 640, def: 450, agi: 260, mag: 380, exp: 10340, gold: 3540,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.35, light: 0.6, dark: 1.2, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['silver_shard', 12], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm11d_kn_slash' }, { w: 2, id: 'm11d_kn_prism', cond: 'notRecent:m11d_kn_prism' }, { w: 1, id: 'attack' }],
desc: 'かがやきの塔を守る、光のかけらのよろいの騎士。雷がよく効く。',
},

c11d_crown: {
name: 'かんむりどり', lv: 124, hp: 3900, mp: 240, str: 590, def: 400, agi: 330, mag: 440, exp: 10360, gold: 3550,
race: 'beast', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 1.0, ice: 1.35, wind: 0.7, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.4 }, drops: { common: ['cloud_cotton', 12], rare: ['c7i_snow_helm', 80] },
actions: [{ w: 3, id: 'm11d_cr_peck' }, { w: 2, id: 'm11d_cr_proud', cond: 'notRecent:m11d_cr_proud' }, { w: 1, id: 'attack' }],
desc: '光のかんむりを、頭に乗せた鳥。いばって、胸をはる。氷がよく効く。',
},

c11d_dazzle: {
name: 'まばゆどり', lv: 124, hp: 3880, mp: 240, str: 580, def: 390, agi: 330, mag: 450, exp: 10380, gold: 3560,
race: 'beast', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.35, light: 0.7, dark: 1.1, poison: 0.5, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm11d_dz_peck' }, { w: 2, id: 'm11d_dz_flash', cond: 'notRecent:m11d_dz_flash' }, { w: 1, id: 'attack' }],
desc: 'まぶしい白いはねの鳥。はねを広げて、目をくらませる。雷がよく効く。',
},



c11d_hmirror: {
name: 'てかがみ', lv: 125, hp: 3820, mp: 280, str: 540, def: 420, agi: 280, mag: 470, exp: 10440, gold: 3580,
race: 'material', size: 's', flying: true, hit: 'magic', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.5, dark: 1.35, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_powder', 12], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm11d_hm_beam' }, { w: 2, id: 'm11d_hm_flash', cond: 'notRecent:m11d_hm_flash' }, { w: 1, id: 'attack' }],
desc: '宙にうかぶ、小さな手鏡。光を跳ね返して、ちくりとさす。闇がよく効く。',
},

c11d_dawn: {
name: 'あかつきナイト', lv: 124, hp: 4120, mp: 180, str: 650, def: 460, agi: 250, mag: 380, exp: 10420, gold: 3570,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 0.7, ice: 1.35, wind: 1.0, bolt: 1.0, light: 0.7, dark: 1.1, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_dagger', 80] },
actions: [{ w: 3, id: 'm11d_dw_slash' }, { w: 1, id: 'm11d_dw_sun', cond: 'notRecent:m11d_dw_sun' }, { w: 2, id: 'attack' }],
desc: '夜明けの色の、かけらのよろいの騎士。お日様の火をまとう。氷がよく効く。',
},



c11d_shard: {
name: 'ほしのかけら', lv: 126, hp: 3940, mp: 280, str: 560, def: 410, agi: 310, mag: 480, exp: 10520, gold: 3620,
race: 'spirit', size: 's', flying: true, hit: 'magic', region: 6,
resist: { fire: 1.0, ice: 1.0, wind: 1.35, bolt: 1.0, light: 0.6, dark: 1.1, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['star_sand', 12], rare: ['c7i_snow_gi', 80] },
actions: [{ w: 3, id: 'm11d_sh_beam' }, { w: 2, id: 'm11d_sh_rain', cond: 'notRecent:m11d_sh_rain' }, { w: 1, id: 'attack' }],
desc: '星の海から、まいおちてきた、ほうき星のかけら。きらきらの雨をふらせる。風がよく効く。',
},

c11d_nmirror: {
name: 'よるのかがみ', lv: 125, hp: 3860, mp: 280, str: 550, def: 420, agi: 290, mag: 480, exp: 10480, gold: 3600,
race: 'material', size: 's', flying: true, hit: 'magic', region: 6,
resist: { fire: 1.35, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.1, dark: 0.5, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['c7i_snow_boomerang', 80] },
actions: [{ w: 3, id: 'm11d_nm_beam' }, { w: 2, id: 'm11d_nm_sleep', cond: 'notRecent:m11d_nm_sleep' }, { w: 1, id: 'attack' }],
desc: '夜の色にくもった、小さな手鏡。ねむくなる光をうつす。炎がよく効く。',
},



[C11D_MIRROR]: {
name: MIRROR_SHORT, short: MIRROR_SHORT, lv: 125, hp: 9200, mp: 9999, str: 2380, def: 430, agi: 260, mag: 1200, exp: 56000, gold: 19000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 1.1, hit: 'magic', artScale: 0.5, flying: true,
drops: { boss: ['c11db_duo_ribbon'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.1 },
c11d: { ...DUO, role: 'mirror' },
actions: [{ w: 3, id: 'm11u_glare' }, { w: 2, id: 'm11u_hands', cond: 'notRecent:m11u_hands' }],
desc: '金のふちの、大きな鏡。前に出ている間は、色のまくをまとう。同じ色の「音を鳴らす」で、まくがわれる。',
},
[C11D_MOON]: {
name: MOON_SHORT, short: MOON_SHORT, lv: 125, hp: 9200, mp: 9999, str: 2380, def: 430, agi: 260, mag: 1200, exp: 56000, gold: 19000,
race: 'human', size: 'xl', boss: true, turns: 1, speed: 1.1, hit: 'magic', artScale: 0.5,
drops: { boss: ['c11db_duo_ribbon'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 0.9, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.2 },
c11d: { ...DUO, role: 'moon' },
actions: [{ w: 3, id: 'm11u_whip' }, { w: 2, id: 'm11u_moon', cond: 'notRecent:m11u_moon' }],
desc: '雲の車に乗った、月の迎えの使い。前に出ている間は、忘れの衣で、スピカの思い出を消そうとする。',
},



[C11D_QUEEN]: {
name: QUEEN_NAME, short: QUEEN_SHORT, lv: 126, hp: 52000, mp: 9999, str: 2500, def: 450, agi: 280, mag: 1250, exp: 124000, gold: 40000,
race: 'human', size: 'xl', boss: true, turns: 1, speed: 1.3, hit: 'magic', artScale: 0.5,
drops: { boss: ['c11db_queen_tiara'], bonus: ['limit_stone'] },
resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.5, dark: 1.0 },
c11d: QUEEN,
actions: [{ w: 3, id: 'm11q_strike' }, { w: 2, id: 'm11q_rain', cond: 'notRecent:m11q_rain' }],
desc: '月の都の、かがやきの女王。北の空で動かない星の名前を持つ。決まりを、1つもまげずに守ってきた。',
},
};


export const C11D_MAT_DROPS = {
c11d_knight: ['silver_shard', 3],
c11d_crown: ['cloud_cotton', 3],
c11d_dazzle: ['magic_powder', 3],
c11d_hmirror: ['silver_shard', 4],
c11d_dawn: ['star_sand', 3],
c11d_shard: ['star_sand', 4],
c11d_nmirror: ['magic_powder', 4],
};
