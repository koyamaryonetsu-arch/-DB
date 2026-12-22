






















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const NO_STATUS = { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0, debuff: 0 };

export const C12C_FIELD_MON = ['c12c_frog', 'c12c_vulture', 'c12c_bonefish'];
export const C12C_DAM_MON = ['c12c_guard', 'c12c_beetle', 'c12c_spider'];
export const C12C_MINIONS = [...C12C_FIELD_MON, ...C12C_DAM_MON];

export const C12C_RECOLOR_BASE = { c12c_frog: 'dry_frog', c12c_vulture: 'sand_vulture', c12c_bonefish: 'bone_fish', c12c_guard: 'clockwork_guard', c12c_beetle: 'gear_beetle', c12c_spider: 'clock_spider' };
export const C12C_RECOLOR_SCALE = { c12c_frog: 1.2, c12c_bonefish: 1.2 };


export const C12C_BUBBLEBOY = 'c12c_bubbleboy';
export const C12C_BALL = 'c12c_bubble_ball';
export const BUBBLE_NAME = 'バブルボーイ';
export const BALL_NAME = 'あわ';

export const C12C_WAIDAM = 'c12c_waidam';
export const WAIDAM_NAME = 'ワイダム';
export const DOCTOR_NAME = 'ドクター・ワイダム';
export const MACHINE_NAME = 'ワイダムマシン';
export const C12C_BOSSES = [C12C_BUBBLEBOY, C12C_WAIDAM];


export const C12C_MEDAL = { [C12C_BUBBLEBOY]: 'boss_c12c_bubble', [C12C_WAIDAM]: 'boss_c12c_waidam' };







const BUBBLE = (o) => ({
kind: 'bubble', trap: { first: 2, every: 3 }, hold: 3, ballHp: 900,
few: { hp: [0.8, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
bare: { hp: [0.5, 0.72], atk: [1, 1] },
solo: { hp: 0.42, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const BUBBLE_DMGK = { k: 0.345, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const BUBBLE_SPDK = { solo: 0.5 };
const BUBBLE_RES = { ...BOSS_STATUS, fire: 1.0, ice: 0.8, wind: 1.0, blast: 1.0, bolt: 1.25, light: 1.0, dark: 1.0 };
const BALL_RES = { ...NO_STATUS, fire: 1.0, ice: 1.0, water: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };




const WAIDAM = (o) => ({
kind: 'waidam', at: [2 / 3, 1 / 3],
few: { hp: [0.8, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
bare: { hp: [0.5, 0.72], atk: [1, 1] },
solo: { hp: 0.42, atk: 1 },
monK: { hp: 0.06, atk: 0.04 },
...o,
});
const WAIDAM_DMGK = { k: 0.3, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const WAIDAM_SPDK = { solo: 0.5 };
const WAIDAM_BASE = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, water: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };


export const WAIDAM_COLORS = [
{ key: 'red', name: '赤', glow: '赤く', weak: 'water', hint: '水に弱そうだ', res: { water: 2.0, ice: 1.3, fire: 0.5 } },
{ key: 'blue', name: '青', glow: '青く', weak: 'bolt', hint: '雷に弱そうだ', res: { bolt: 2.0, water: 0.5, fire: 0.8 } },
{ key: 'yellow', name: '黄', glow: '黄色く', weak: 'ice', hint: '氷に弱そうだ', res: { ice: 2.0, bolt: 0.5, wind: 0.8 } },
];

export const WAIDAM_ACTIONS = {
red: [{ w: 3, id: 'm12y_heat_arm' }, { w: 2, id: 'm12y_heat_wave', cond: 'notRecent:m12y_heat_wave' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
blue: [{ w: 3, id: 'm12y_cutter' }, { w: 2, id: 'm12y_flood', cond: 'notRecent:m12y_flood' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
yellow: [{ w: 3, id: 'm12y_spark' }, { w: 2, id: 'm12y_thunder', cond: 'notRecent:m12y_thunder' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
};

export const MONSTERS_C12C = {


c12c_frog: {
name: 'ひでりガエル', lv: 131, hp: 4520, mp: 200, str: 660, def: 460, agi: 260, mag: 420, exp: 11340, gold: 3860,
race: 'beast', size: 'm', hit: 'bite', region: 7,
resist: { fire: 0.8, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
actions: [{ w: 3, id: 'm12c_fr_tongue' }, { w: 2, id: 'm12c_fr_dust', cond: 'notRecent:m12c_fr_dust' }, { w: 1, id: 'attack' }],
desc: '水のなくなった川で、ひからびかけているカエル。水がよく効く。',
},

c12c_vulture: {
name: 'かれ谷ハゲタカ', lv: 131, hp: 4440, mp: 160, str: 690, def: 440, agi: 300, mag: 360, exp: 11320, gold: 3850,
race: 'beast', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.1, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
actions: [{ w: 3, id: 'm12c_vu_claw' }, { w: 2, id: 'm12c_vu_wind', cond: 'notRecent:m12c_vu_wind' }, { w: 1, id: 'attack' }],
desc: 'かれた谷の空を、ぐるぐる回って、えものを探すハゲタカ。水がよく効く。',
},

c12c_bonefish: {
name: 'ひからびウオ', lv: 132, hp: 4600, mp: 180, str: 680, def: 480, agi: 240, mag: 440, exp: 11420, gold: 3880,
race: 'undead', size: 'm', hit: 'bite', region: 7,
resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.3, dark: 0.6, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['holy_water', 10], rare: ['seed_def', 160] },
actions: [{ w: 3, id: 'm12c_bf_bite' }, { w: 2, id: 'm12c_bf_curse', cond: 'notRecent:m12c_bf_curse' }, { w: 1, id: 'attack' }],
desc: '川がかれて、骨だけになっても、まだ泳いでいるつもりの魚。水と光がよく効く。',
},



c12c_guard: {
name: 'ダムの番兵ロボ', lv: 132, hp: 4680, mp: 120, str: 700, def: 530, agi: 220, mag: 300, exp: 11460, gold: 3890,
race: 'material', size: 'm', hit: 'slash', region: 7,
resist: { fire: 1.0, ice: 0.9, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3, blind: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
actions: [{ w: 3, id: 'm12c_gd_slash' }, { w: 1, id: 'm12c_gd_guard', cond: 'notRecent:m12c_gd_guard' }, { w: 2, id: 'attack' }],
desc: 'ワイダムが作った、ダムの見張りのロボット。雷がよく効く。',
},

c12c_beetle: {
name: 'ポンプカブト', lv: 133, hp: 4620, mp: 160, str: 720, def: 510, agi: 230, mag: 380, exp: 11560, gold: 3920,
race: 'beast', size: 'm', hit: 'smash', region: 7,
resist: { fire: 0.9, ice: 0.9, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_def', 160] },
actions: [{ w: 3, id: 'm12c_bt_horn' }, { w: 2, id: 'm12c_bt_jet', cond: 'notRecent:m12c_bt_jet' }, { w: 1, id: 'attack' }],
desc: 'ダムの水をくみ上げる、ポンプの虫。つのから、水を勢いよく吹き出す。雷がよく効く。',
},

c12c_spider: {
name: 'バルブグモ', lv: 133, hp: 4480, mp: 240, str: 650, def: 470, agi: 290, mag: 500, exp: 11540, gold: 3910,
race: 'beast', size: 'm', hit: 'bite', region: 7,
resist: { fire: 1.2, ice: 0.9, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
actions: [{ w: 3, id: 'm12c_sp_bite' }, { w: 1, id: 'm12c_sp_steam', cond: 'notRecent:m12c_sp_steam' }, { w: 2, id: 'attack' }],
desc: 'ダムのパイプにすむ、バルブの体のクモ。熱い蒸気を吹き出す。雷と炎がよく効く。',
},



[C12C_BUBBLEBOY]: {
name: BUBBLE_NAME, short: BUBBLE_NAME, lv: 132, hp: 3000, mp: 9999, str: 2150, def: 450, agi: 270, mag: 1150, exp: 36000, gold: 13000,
race: 'material', size: 'l', boss: true, turns: 1, speed: 3.7, hit: 'smash', artScale: 0.5,
dmgK: BUBBLE_DMGK, spdK: BUBBLE_SPDK,
drops: { bonus: ['p6_old_gear'], medal: C12C_MEDAL[C12C_BUBBLEBOY] }, resist: BUBBLE_RES,
c12c: BUBBLE({ role: 'body' }),
actions: [{ w: 3, id: 'm12q_shot' }, { w: 2, id: 'm12q_rain', cond: 'notRecent:m12q_rain' }, { w: 2, id: 'm12q_kick', cond: 'notRecent:m12q_kick' }],
desc: 'ワイダムが作った、あわのロボット。大きなあわで、人を包んでしまう。',
},




[C12C_WAIDAM]: {
name: MACHINE_NAME, short: MACHINE_NAME, lv: 133, hp: 11000, mp: 9999, str: 2300, def: 460, agi: 260, mag: 1350, exp: 150000, gold: 48000,
race: 'material', size: 'xl', boss: true, turns: 1, speed: 4.6, hit: 'smash', artScale: 0.5,
dmgK: WAIDAM_DMGK, spdK: WAIDAM_SPDK,
drops: { bonus: ['c12c_waidam_gear', 'star_iron'], medal: C12C_MEDAL[C12C_WAIDAM] }, resist: WAIDAM_BASE,
c12c: WAIDAM({ role: 'machine' }),
actions: WAIDAM_ACTIONS.red,
desc: 'ドクター・ワイダムが乗る、大きなダムの機械。ボディの色が変わると、弱点も変わる。',
},
};





export const C12C_HIDDEN = {
[C12C_BALL]: {
name: BALL_NAME, lv: 132, hp: 900, mp: 0, str: 1, def: 300, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'material', size: 'm', speed: 0.001, hit: 'smash', artScale: 0.5, noBefriend: true, hidden: true,
drops: {}, resist: BALL_RES,
actions: [{ w: 1, id: 'm12q_float' }],
desc: 'バブルボーイの、大きなあわ。中に人が閉じ込められている。こわせば、出られる。',
},
c12c_waidam_blue: { name: MACHINE_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
c12c_waidam_yellow: { name: MACHINE_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
c12c_capsule: { name: WAIDAM_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
c12c_doctor: { name: WAIDAM_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC12cHidden(table) {
for (const [id, v] of Object.entries(C12C_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}


export const C12C_MAT_DROPS = {
c12c_frog: ['star_sand', 3],
c12c_vulture: ['shade_drop', 4],
c12c_bonefish: ['silver_shard', 3],
c12c_guard: ['iron_shard', 3],
c12c_beetle: ['p6_old_gear', 4],
c12c_spider: ['silver_shard', 3],
};
