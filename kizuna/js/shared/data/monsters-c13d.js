
























const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };

export const C13D_LAKE_MON = ['c13d_gull', 'c13d_jelly', 'c13d_serpent'];
export const C13D_TOWER_MON = ['c13d_wisp', 'c13d_gargoyle', 'c13d_knight'];
export const C13D_MINIONS = [...C13D_LAKE_MON, ...C13D_TOWER_MON];

export const C13D_RECOLOR_BASE = { c13d_gull: 'wild_gull', c13d_jelly: 'glow_jelly', c13d_serpent: 'sea_serpent', c13d_wisp: 'wisp_lamp', c13d_gargoyle: 'stone_gargoyle', c13d_knight: 'clockwork_knight' };
export const C13D_RECOLOR_SCALE = { c13d_gull: 1.3, c13d_jelly: 1.4, c13d_serpent: 1.1, c13d_wisp: 1.4, c13d_gargoyle: 1.1, c13d_knight: 1.15 };


export const C13D_MUSA = 'c13d_musa';
export const C13D_KOJI = 'c13d_koji';
export const C13D_NYANJI = 'c13d_nyanji';
export const C13D_TRIO = [C13D_MUSA, C13D_KOJI, C13D_NYANJI];

export const C13D_POCKET_ART = 'c13d_pocket';
export const POCKET_NAME = 'ポケット団';
export const MUSA_NAME = 'ムーサ';
export const KOJI_NAME = 'コージ';
export const NYANJI_NAME = 'ニャンジ';

export const C13D_TOOL_KINDS = ['bread', 'lamp', 'mill', 'flask'];

export const C13D_SHADOW = 'c13d_shadow';
export const C13D_SHADOW_FLEE = 'c13d_shadow_flee';
export const SHADOW_NAME = 'ほしがりの影';

export const C13D_SEALS = ['water', 'harvest', 'light', 'wind'];
export const C13D_BOSSES = [...C13D_TRIO, C13D_SHADOW];



export const C13D_MEDAL = { [C13D_MUSA]: 'boss_c13d_pocket', [C13D_SHADOW]: 'boss_c13d_shadow' };








const POCKET = (o) => ({
kind: 'pocket',
tool: { first: 3, every: 4, wait: 260, drop: 0.45, heal: 0.3, blind: 0.6, agi: 1.6, def: 1.8, acts: 4 },
few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1.05] },
bare: { hp: [0.5, 0.66], atk: [1.1, 1.05] },
solo: { hp: 0.42, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const POCKET_DMGK = { k: 0.41, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.7], solo: 0.55 };

const KOJI_DMGK = { ...POCKET_DMGK, k: 0.45 };
const NYANJI_DMGK = { ...POCKET_DMGK, k: 0.52 };
const POCKET_SPDK = { solo: 0.5 };
const TRIO_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.1, light: 1.0, dark: 1.0 };








const SHADOW = (o) => ({
kind: 'shadow', seal: { first: 2, every: 3, wait: 300, stop: 0.16, heal: 0.035, atk: 1.25, blind: 0.6, spd: 1.25, full: 0.06 },
few: { hp: [0.95, 0.8, 0.9, 1, 1.1], atk: [1, 0.9, 0.95, 1, 1.2], pow: [1, 1, 1, 1, 0.72] },
bare: { hp: [0.6, 0.8], atk: [1.29, 1.26], pow: [0.4, 0.5] },
solo: { hp: 0.65, atk: 1, pow: 0.6 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const SHADOW_DMGK = { k: 1.34, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.85 };
const SHADOW_SPDK = { solo: 0.5 };
const SHADOW_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.2, dark: 0.6 };

export const MONSTERS_C13D = {


c13d_gull: {
name: 'みずうみカモメ', lv: 144, hp: 4980, mp: 220, str: 770, def: 470, agi: 350, mag: 480, exp: 13100, gold: 4440,
race: 'beast', size: 'm', hit: 'claw', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.25, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.3, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_agi', 160] },
actions: [{ w: 3, id: 'm13q_gl_dive' }, { w: 2, id: 'm13q_gl_call', cond: 'notRecent:m13q_gl_call' }, { w: 1, id: 'attack' }],
desc: 'まんなかの湖の上を、くるくる飛んでいるカモメ。島の塔の周りで、ずっと何かを見張っている。雷がよく効く。',
},

c13d_jelly: {
name: 'しずくぷるりん', lv: 144, hp: 4900, mp: 260, str: 700, def: 460, agi: 300, mag: 560, exp: 13120, gold: 4450,
race: 'slime', size: 'm', hit: 'smash', region: 7,
resist: { fire: 0.8, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13q_jl_sting' }, { w: 2, id: 'm13q_jl_glow', cond: 'notRecent:m13q_jl_glow' }, { w: 1, id: 'attack' }],
desc: '湖のしずくが集まって生まれた、透き通ったぷるりん。月の夜には、湖いっぱいに光る。雷がよく効く。',
},

c13d_serpent: {
name: 'ぬしヘビ', lv: 145, hp: 5280, mp: 200, str: 820, def: 560, agi: 260, mag: 460, exp: 13300, gold: 4520,
race: 'dragon', size: 'm', hit: 'bite', region: 7,
resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.3 }, drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
actions: [{ w: 3, id: 'm13q_sp_coil' }, { w: 2, id: 'm13q_sp_wave', cond: 'notRecent:m13q_sp_wave' }, { w: 1, id: 'attack' }],
desc: '湖の底にすむ、長いヘビ。湖のぬしと呼ばれて、島に近づく船を、じろりとにらむ。氷がよく効く。',
},



c13d_wisp: {
name: '約束ランプ', lv: 145, hp: 4960, mp: 280, str: 690, def: 470, agi: 330, mag: 580, exp: 13340, gold: 4530,
race: 'spirit', size: 'm', hit: 'smash', region: 7,
resist: { fire: 0.6, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.3, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13q_wp_flame' }, { w: 2, id: 'm13q_wp_flash', cond: 'notRecent:m13q_wp_flash' }, { w: 1, id: 'attack' }],
desc: '四つ角の塔のろうかを、ふわふわ照らす小さな明かり。昔の約束の言葉を、ぼそぼそとつぶやいている。闇がよく効く。',
},

c13d_gargoyle: {
name: '四つ角ガーゴイル', lv: 145, hp: 5300, mp: 120, str: 830, def: 620, agi: 230, mag: 300, exp: 13420, gold: 4560,
race: 'demon', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
actions: [{ w: 3, id: 'm13q_gg_claw' }, { w: 1, id: 'm13q_gg_stone', cond: 'notRecent:m13q_gg_stone' }, { w: 2, id: 'attack' }],
desc: '塔の四つ角に、一ぴきずつ座っている石の番人。王たちの話し合いを、じっと守ってきた。爆発がよく効く。',
},

c13d_knight: {
name: '塔の見張り騎士', lv: 146, hp: 5240, mp: 240, str: 810, def: 580, agi: 280, mag: 500, exp: 13460, gold: 4570,
race: 'material', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.2, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
actions: [{ w: 3, id: 'm13q_kn_slash' }, { w: 2, id: 'm13q_kn_rally', cond: 'notRecent:m13q_kn_rally' }, { w: 1, id: 'attack' }],
desc: '話し合いの島の塔を、昔から見張っている、からくりの騎士。4つの国の色のよろいを着ている。雷がよく効く。',
},




[C13D_MUSA]: {
name: MUSA_NAME, short: MUSA_NAME, lv: 145, hp: 9200, mp: 9999, str: 2120, def: 450, agi: 290, mag: 1150, exp: 34400, gold: 12800,
race: 'human', size: 'l', boss: true, turns: 1, speed: 2.25, hit: 'slash', artScale: 0.5,
dmgK: POCKET_DMGK, spdK: POCKET_SPDK,
drops: { bonus: ['star_iron'], medal: C13D_MEDAL[C13D_MUSA] }, resist: TRIO_RES,
c13d: POCKET({ role: 'musa' }),
actions: [{ w: 3, id: 'm12m_whip' }, { w: 1, id: 'm12m_kiss', cond: 'notRecent:m12m_kiss' }, { w: 2, id: 'attack' }],
desc: 'ポケット団の、気の強いリーダー。4つの国で集めた道具を持って、最後の勝負をいどんでくる。',
},
[C13D_KOJI]: {
name: KOJI_NAME, short: KOJI_NAME, lv: 145, hp: 9200, mp: 9999, str: 2080, def: 440, agi: 280, mag: 1150, exp: 34400, gold: 12800,
race: 'human', size: 'l', boss: true, turns: 1, speed: 2.2, hit: 'smash', artScale: 0.5,
dmgK: KOJI_DMGK, spdK: POCKET_SPDK,
drops: { bonus: ['cloud_cotton'] }, resist: TRIO_RES,
c13d: POCKET({ role: 'koji' }),
actions: [{ w: 2, id: 'm12k_petal', cond: 'notRecent:m12k_petal' }, { w: 3, id: 'm12k_kick' }, { w: 1, id: 'attack' }],
desc: 'ポケット団の、かっこつけの相棒。4つの国の道具を、どれもかっこよく使いこなす（つもり）。',
},
[C13D_NYANJI]: {
name: NYANJI_NAME, short: NYANJI_NAME, lv: 145, hp: 8000, mp: 9999, str: 2000, def: 420, agi: 340, mag: 1150, exp: 30000, gold: 11000,
race: 'beast', size: 'm', boss: true, turns: 1, speed: 2.35, hit: 'slash', artScale: 0.5,
dmgK: NYANJI_DMGK, spdK: POCKET_SPDK,
drops: { bonus: ['magic_powder'] }, resist: TRIO_RES,
c13d: POCKET({ role: 'nyanji' }),
actions: [{ w: 2, id: 'm12n_bomb', cond: 'notRecent:m12n_bomb' }, { w: 2, id: 'm12n_net', cond: 'notRecent:m12n_net' }, { w: 2, id: 'm12n_peel', cond: 'notRecent:m12n_peel' }, { w: 2, id: 'm12n_scratch' }],
desc: 'ポケット団の、しゃべるねこ。袋の中は、4つの国のお土産で、ぱんぱんだ。',
},




[C13D_SHADOW]: {
name: SHADOW_NAME, short: '影', lv: 146, hp: 34000, mp: 9999, str: 2460, def: 480, agi: 290, mag: 1440, exp: 196000, gold: 58000,
race: 'spirit', size: 'xl', boss: true, turns: 1, speed: 4.0, hit: 'claw', artScale: 0.5,
dmgK: SHADOW_DMGK, spdK: SHADOW_SPDK,
drops: { bonus: ['c13d_shadow_shard', 'star_iron'], medal: C13D_MEDAL[C13D_SHADOW] }, resist: SHADOW_RES,
c13d: SHADOW({ role: 'shadow' }),
actions: [{ w: 3, id: 'm13h_claw' }, { w: 2, id: 'm13h_hand', cond: 'notRecent:m13h_hand' }, { w: 2, id: 'm13h_swirl', cond: 'notRecent:m13h_swirl' }, { w: 1, id: 'm13h_voice', cond: 'notRecent:m13h_voice' }],
desc: '湖の底から、上ってきた黒い影。人の大事な物を見ると、ほしくて、ほしくて、たまらなくなる。',
},
};




export const C13D_HIDDEN = {
[C13D_POCKET_ART]: { name: POCKET_NAME, lv: 145, artScale: 0.5, noBefriend: true, hidden: true },
[C13D_SHADOW_FLEE]: { name: SHADOW_NAME, lv: 146, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC13dHidden(table) {
for (const [id, v] of Object.entries(C13D_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}


export const C13D_MAT_DROPS = {
c13d_gull: ['wind_feather', 3],
c13d_jelly: ['pretty_shell', 3],
c13d_serpent: ['dragon_scale', 3],
c13d_wisp: ['star_sand', 3],
c13d_gargoyle: ['land_shard', 3],
c13d_knight: ['iron_shard', 3],
};
