





















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };

export const C13C_ROAD_MON = ['c13c_sheep', 'c13c_crow'];
export const C13C_VILLAGE_MON = ['c13c_mouse', 'c13c_imp'];
export const C13C_TOWER_MON = ['c13c_beetle', 'c13c_whirl'];
export const C13C_MINIONS = [...C13C_ROAD_MON, ...C13C_VILLAGE_MON, ...C13C_TOWER_MON];

export const C13C_RECOLOR_BASE = { c13c_sheep: 'cloud_sheep', c13c_crow: 'crow', c13c_mouse: 'hinezumi', c13c_imp: 'wind_imp', c13c_beetle: 'gear_beetle', c13c_whirl: 'tower_wind' };
export const C13C_RECOLOR_SCALE = { c13c_sheep: 1.2, c13c_crow: 1.4, c13c_mouse: 1.4, c13c_imp: 1.5, c13c_beetle: 1.2, c13c_whirl: 1.5 };


export const C13C_MONKEY = 'c13c_monkey';
export const MONKEY_NAME = '空飛ぶ猿の兵';
export const MONKEYS_NAME = '空飛ぶ猿の兵たち';
export const C13C_MONKEY_N = 3;

export const C13C_CARRY_KIND = 'c13ccarry';

export const C13C_WITCH = 'c13c_witch';
export const C13C_WITCH_FALL = 'c13c_witch_fall';
export const WITCH_NAME = 'ウエスティア';
export const WITCH_FULL = '西の魔女ウエスティア';
export const C13C_BOSSES = [C13C_MONKEY, C13C_WITCH];



export const C13C_MEDAL = { [C13C_MONKEY]: 'boss_c13c_monkeys', [C13C_WITCH]: 'boss_c13c_witch' };






const MONKEYS = (o) => ({
kind: 'monkeys',
grab: { first: 3, every: 3, wait: 260, away: 3, drop: 0.25 },
few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1.05] },
bare: { hp: [0.42, 0.6], atk: [1, 1] },
solo: { hp: 0.18, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const MONKEY_DMGK = { k: 0.42, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.7], solo: 0.55 };
const MONKEY_SPDK = { solo: 0.5 };
const MONKEY_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 0.8, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };







const WITCH = (o) => ({
kind: 'witch', spin: { first: 2, every: 4, wait: 320, mult: 0.7, weakMult: 0.45, rest: 1, stop: 3, stopDef: 0.6, stopLeft: 4 },
few: { hp: [0.95, 0.8, 0.9, 1, 1.2], atk: [1, 0.9, 0.95, 1, 1.1] },
bare: { hp: [0.6, 0.9], atk: [1, 1] },
solo: { hp: 0.55, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const WITCH_DMGK = { k: 1.21, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.85 };
const WITCH_SPDK = { solo: 0.5 };
const WITCH_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.2, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.1, dark: 0.6 };

export const MONSTERS_C13C = {


c13c_sheep: {
name: '高原ヒツジ', lv: 141, hp: 4900, mp: 200, str: 740, def: 470, agi: 300, mag: 460, exp: 12700, gold: 4300,
race: 'beast', size: 'm', hit: 'smash', region: 7,
resist: { fire: 1.25, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
actions: [{ w: 3, id: 'm13c_sh_ram' }, { w: 2, id: 'm13c_sh_wool', cond: 'notRecent:m13c_sh_wool' }, { w: 1, id: 'attack' }],
desc: '風の止まった高原で、ぼんやり草を食べているヒツジ。毛がもこもこにふくらんで、前が見えない。炎がよく効く。',
},

c13c_crow: {
name: 'かざみガラス', lv: 141, hp: 4820, mp: 220, str: 760, def: 450, agi: 340, mag: 480, exp: 12720, gold: 4310,
race: 'beast', size: 'm', hit: 'claw', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.25, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.3, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
actions: [{ w: 3, id: 'm13c_cr_peck' }, { w: 2, id: 'm13c_cr_caw', cond: 'notRecent:m13c_cr_caw' }, { w: 1, id: 'attack' }],
desc: '止まった風見の上に、いつも止まっているカラス。風が来ないので、どっちを向けばいいか、分からない。雷がよく効く。',
},



c13c_mouse: {
name: '粉ひきネズミ', lv: 142, hp: 4880, mp: 240, str: 720, def: 470, agi: 320, mag: 540, exp: 12820, gold: 4350,
race: 'beast', size: 'm', hit: 'bite', region: 7,
resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13c_ms_bite' }, { w: 2, id: 'm13c_ms_flour', cond: 'notRecent:m13c_ms_flour' }, { w: 1, id: 'attack' }],
desc: '粉ひき小屋に住みついたネズミ。粉がひけないので、小麦のつぶを、こっそりかじっている。氷がよく効く。',
},

c13c_imp: {
name: 'つむじこぞう', lv: 142, hp: 4800, mp: 260, str: 700, def: 460, agi: 350, mag: 560, exp: 12840, gold: 4360,
race: 'spirit', size: 'm', hit: 'smash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.5, bolt: 1.0, light: 1.25, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm13c_im_spin' }, { w: 2, id: 'm13c_im_dust', cond: 'notRecent:m13c_im_dust' }, { w: 1, id: 'attack' }],
desc: '村の外で、くるくる回っている小さな風の子。たつまきの塔から、こぼれ落ちてきたらしい。光がよく効く。',
},



c13c_beetle: {
name: '風車カブト', lv: 142, hp: 5140, mp: 120, str: 800, def: 600, agi: 220, mag: 300, exp: 12960, gold: 4400,
race: 'beast', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
actions: [{ w: 3, id: 'm13c_bt_horn' }, { w: 1, id: 'm13c_bt_turn', cond: 'notRecent:m13c_bt_turn' }, { w: 2, id: 'attack' }],
desc: '塔の大きな風車の、歯車にすむカブト。角で、ぎしぎしと歯車を回そうとしている。爆発がよく効く。',
},

c13c_whirl: {
name: '暴れつむじ', lv: 143, hp: 5060, mp: 240, str: 780, def: 540, agi: 280, mag: 500, exp: 12980, gold: 4410,
race: 'spirit', size: 'm', hit: 'smash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.5, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.3, poison: 0.3, sleep: 0.2, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
actions: [{ w: 3, id: 'm13c_wh_slam' }, { w: 2, id: 'm13c_wh_gust', cond: 'notRecent:m13c_wh_gust' }, { w: 1, id: 'attack' }],
desc: '魔女のたつまきから、はぐれた小さなつむじ風。塔の中を、ごうごうと暴れまわる。闇がよく効く。',
},



[C13C_MONKEY]: {
name: MONKEY_NAME, short: '猿の兵', lv: 142, hp: 6700, mp: 9999, str: 2080, def: 450, agi: 300, mag: 1120, exp: 34000, gold: 12600,
race: 'beast', size: 'm', boss: true, turns: 1, speed: 2.2, hit: 'claw', artScale: 0.5,
dmgK: MONKEY_DMGK, spdK: MONKEY_SPDK,
drops: { bonus: ['star_iron', 'cloud_cotton'], medal: C13C_MEDAL[C13C_MONKEY] }, resist: MONKEY_RES,
c13c: MONKEYS({ role: 'monkey' }),
actions: [{ w: 3, id: 'm13m_claw' }, { w: 2, id: 'm13m_dive', cond: 'notRecent:m13m_dive' }, { w: 2, id: 'm13m_wing', cond: 'notRecent:m13m_wing' }],
desc: '西の魔女に仕える、翼のある猿の兵。小さな赤いぼうしをかぶって、空から人をさらっていく。',
},




[C13C_WITCH]: {
name: WITCH_NAME, short: WITCH_NAME, lv: 143, hp: 28600, mp: 9999, str: 2440, def: 480, agi: 290, mag: 1420, exp: 190000, gold: 57000,
race: 'human', size: 'xl', boss: true, turns: 1, speed: 4.0, hit: 'smash', artScale: 0.5,
dmgK: WITCH_DMGK, spdK: WITCH_SPDK,
drops: { bonus: ['c13c_broom', 'star_iron'], medal: C13C_MEDAL[C13C_WITCH] }, resist: WITCH_RES,
c13c: WITCH({ role: 'witch' }),
actions: [{ w: 3, id: 'm13w_broom' }, { w: 2, id: 'm13w_kick', cond: 'notRecent:m13w_kick' }, { w: 2, id: 'm13w_gust', cond: 'notRecent:m13w_gust' }, { w: 1, id: 'm13w_hex', cond: 'notRecent:m13w_hex' }],
desc: 'たつまきの塔のてっぺんにすむ、西の魔女。国じゅうの風を、ほうきで集めてしまったと言われている。',
},
};



export const C13C_HIDDEN = {
[C13C_WITCH_FALL]: { name: WITCH_NAME, lv: 143, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC13cHidden(table) {
for (const [id, v] of Object.entries(C13C_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}


export const C13C_MAT_DROPS = {
c13c_sheep: ['cloud_cotton', 4],
c13c_crow: ['iron_shard', 3],
c13c_mouse: ['magic_powder', 4],
c13c_imp: ['cloud_cotton', 4],
c13c_beetle: ['silver_shard', 3],
c13c_whirl: ['magic_powder', 4],
};
