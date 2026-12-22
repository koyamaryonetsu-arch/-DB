































const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const PART_RESIST = { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0 };
export const C8_KAMEK = 'c8_kamek';
export const C8_BOWSER = 'c8_bowser';
export const C8_AXE = 'c8_axe';
export const C8C_BOSSES = [C8_KAMEK, C8_BOWSER];

export const C8C_MINIONS = ['mera_bubble', 'tonkachi_bro', 'buriki_koopa', 'dosshiin', 'dodeka_killer'];

export const KAMEK_KIDS = ['tonkachi_bro', 'buriki_koopa'];

export const GIGA_ACTIONS = [
{ w: 3, id: 'm8b_gstomp' }, { w: 2, id: 'm8b_gbreath', cond: 'notRecent:m8b_gbreath' }, { w: 1, id: 'm8b_groar', cond: 'notRecent:m8b_groar' }, { w: 1, id: 'attack' },
];
export const BOWSER_ACTIONS = [
{ w: 3, id: 'm8b_claw' }, { w: 2, id: 'm8b_breath', cond: 'notRecent:m8b_breath' }, { w: 2, id: 'm8b_shell', cond: 'notRecent:m8b_shell' }, { w: 1, id: 'attack' },
];

export const GIGA_KID_ACTION = { w: 3, id: 'm8k_kstomp' };
export const GIGA_NAME = 'ギガクッパード';

export const MONSTERS_C8C = {


mera_bubble: {
name: 'メラバブル', lv: 86, hp: 2240, mp: 260, str: 256, def: 236, agi: 250, mag: 400, exp: 4200, gold: 1420,
race: 'spirit', size: 's', flying: true, hit: 'claw', region: 6, art: 'fire_imp', artScale: 1.0, tint: { hueTo: 28, sat: 1.1, light: 1.18 },
resist: { fire: 0.3, ice: 1.35, wind: 1.0, bolt: 1.0, light: 1.0, dark: 0.9, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_robe', 80] },
actions: [{ w: 3, id: 'm8n_mb_hop' }, { w: 2, id: 'm8n_mb_magma', cond: 'notRecent:m8n_mb_magma' }, { w: 1, id: 'm8n_mb_bounce', cond: 'notRecent:m8n_mb_bounce' }, { w: 1, id: 'attack' }],
desc: '要塞のマグマのかまから、ぴょーんと飛び出す火の玉。あつくて、さわれない。氷がよく効く。',
},

tonkachi_bro: {
name: 'トンカチブロス', lv: 86, hp: 2300, mp: 120, str: 300, def: 268, agi: 214, mag: 200, exp: 4240, gold: 1430,
race: 'dragon', size: 'm', hit: 'bash', region: 6,
resist: { bolt: 1.3, fire: 1.0, ice: 1.0, wind: 1.0, dark: 1.0, light: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.6 }, drops: { common: ['toku_herb', 10], rare: ['c7i_snow_helm', 80] },
actions: [{ w: 3, id: 'm8n_tb_throw' }, { w: 2, id: 'm8n_tb_jump', cond: 'notRecent:m8n_tb_jump' }, { w: 1, id: 'm8n_tb_rain', cond: 'notRecent:m8n_tb_rain' }, { w: 1, id: 'attack' }],
desc: 'トンカチを、次々に投げてくるカメの兄弟。ぴょんぴょんはねながら、こちらの様子を見ている。雷がよく効く。',
},

buriki_koopa: {
name: 'ブリキクッパ', lv: 87, hp: 2280, mp: 100, str: 308, def: 300, agi: 190, mag: 160, exp: 4300, gold: 1450,
race: 'dragon', size: 's', hit: 'bite', region: 6,
resist: { bolt: 1.4, fire: 0.8, ice: 1.0, wind: 1.0, dark: 1.0, light: 1.0, poison: 0, sleep: 0, confuse: 0.4 }, drops: { common: ['holy_water', 12], rare: ['c7i_snow_mail', 80] },
actions: [{ w: 3, id: 'm8n_bk_bite' }, { w: 2, id: 'm8n_bk_dash', cond: 'notRecent:m8n_bk_dash' }, { w: 1, id: 'm8n_bk_wind', cond: 'notRecent:m8n_bk_wind' }, { w: 1, id: 'attack' }],
desc: '背中のゼンマイで、カタカタ走る大魔王のおもちゃ。何でもガブガブかじる。ゼンマイが切れると止まる。雷がよく効く。',
},



dosshiin: {
name: 'ドッシーン', lv: 88, hp: 2420, mp: 80, str: 326, def: 360, agi: 120, mag: 120, exp: 4480, gold: 1500,
race: 'material', size: 'm', flying: true, hit: 'bash', region: 6,
resist: { blast: 1.35, fire: 0.8, ice: 0.8, bolt: 1.0, wind: 1.0, dark: 1.0, light: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['moon_drop', 18], rare: ['c7i_snow_gi', 80] },
actions: [{ w: 3, id: 'm8n_ds_drop' }, { w: 2, id: 'm8n_ds_quake', cond: 'notRecent:m8n_ds_quake' }, { w: 1, id: 'm8n_ds_glare', cond: 'notRecent:m8n_ds_glare' }, { w: 1, id: 'attack' }],
desc: '天井から、ドッシーンと落ちてくる石の塊。いつも、おこった顔をしている。爆発がよく効く。',
},

dodeka_killer: {
name: 'ドデカキラー', lv: 89, hp: 2480, mp: 60, str: 332, def: 320, agi: 200, mag: 100, exp: 4700, gold: 1560,
race: 'material', size: 'l', flying: true, hit: 'bash', region: 6, art: 'killer', artScale: 1.45, tint: { hueTo: 230, sat: 0.35, light: 0.8 },
resist: { bolt: 1.35, fire: 0.9, ice: 1.0, wind: 1.0, dark: 0.8, light: 1.0, poison: 0, sleep: 0, confuse: 0.3 }, drops: { common: ['elf_drink', 30], rare: ['c7i_snow_dagger', 80] },
actions: [{ w: 3, id: 'm8n_dk_rush' }, { w: 2, id: 'm8n_dk_boom', cond: 'notRecent:m8n_dk_boom' }, { w: 1, id: 'm8n_dk_aim', cond: 'notRecent:m8n_dk_aim' }, { w: 1, id: 'attack' }],
desc: '要塞の大砲から、真っ直ぐとんでくる大きな黒いたま。キラーの何ばいも大きい。めったに姿を見せない。雷がよく効く。',
},






[C8_KAMEK]: {
name: 'マジカメック', lv: 88, hp: 124000, mp: 6000, str: 1180, def: 300, agi: 250, mag: 960, exp: 76000, gold: 22000,
race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 1.1, hit: 'bash', artScale: 0.5,
drops: { boss: ['c8k_magic_charm'], bonus: ['limit_stone'], rare: ['c8k_magic_staff', 1] },
resist: { ...BOSS_STATUS, bolt: 1.2, light: 1.15, dark: 0.7, fire: 1.0, ice: 1.0, wind: 1.0 },
minionsFall: KAMEK_KIDS, fallMsg: '子分たちは、あわてて、にげていった！',
c8c: {
kind: 'kamek',
grow: { every: 4, broomEvery: 3, aimAt: 2, hp: 21000, atk: 1700, def: 1.2, soft: 2 },
tiny: { turns: 2, k: 2 },
summon: { kids: KAMEK_KIDS, cd: 2, hp: 1.15 },
broomAt: 0.5,
},
actions: [
{ w: 3, id: 'm8k_shapes' }, { w: 2, id: 'm8k_spark', cond: 'notRecent:m8k_spark' }, { w: 1, id: 'm8k_shrink', cond: 'notRecent:m8k_shrink' }, { w: 1, id: 'attack' },
],
desc: '大魔王の手下の魔法使い。めがねをかけて、ほうきで空を飛ぶ。魔法で、子分を大きくしてしまう。',
},






[C8_BOWSER]: {
name: '初代大魔王クッパード', short: 'クッパード', lv: 90, hp: 109000, mp: 6000, str: 1520, def: 320, agi: 200, mag: 900, exp: 90000, gold: 30000,
race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 0.95, hit: 'bash', artScale: 0.5,
drops: { boss: ['c8w_king_charm'], bonus: ['limit_stone'], rare: ['c8w_king_claw', 1] },

resist: { ...BOSS_STATUS, fire: 0.5, ice: 1.25, bolt: 1.1, light: 1.1, dark: 0.8, wind: 1.0 },
minionsFall: [C8_AXE], fallMsg: 'クッパードが倒れて、橋のオノも、ガラガラとくずれおちた！',
c8c: {
kind: 'bowser',
pound: { every: 3, mult: 1.0, ignoreDef: 0.3 },
gigaAt: 0.5,
giga: { atk: 1.12, cut: 0.7, every: 3, base: [560, 600], regrow: 5, fall: 0.05, axeHits: 3 },
},
actions: BOWSER_ACTIONS,
phases: [
{ hpBelow: 0.2, msg: ['クッパードが、ほえた！「ワガハイは、絶対に、負けんのだー！」', 'クッパードの攻撃力が上がった！'], buff: { atk: 1.05 } },
],
desc: '千年前の、空の大魔王。くろがねの空中要塞の王様。いばりんぼで、ちょっとそそっかしい。黒い星のかけらの力で、ギガクッパードになる。',
},
};


export const C8C_HIDDEN = {

[C8_AXE]: {
name: '橋のオノ', lv: 90, hp: 3, mp: 0, str: 0, def: 9999, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'material', size: 'm', speed: 0.001, hit: 'bash', noBefriend: true, c8axe: true,
resist: { ...PART_RESIST, fire: 1.0, ice: 1.0, bolt: 1.0, wind: 1.0, light: 1.0, dark: 1.0 },
drops: {}, actions: [{ w: 1, id: 'm8b_axe_wait' }],
desc: '要塞の大橋を支える、大きなオノ。ぶきで3回たたくと、橋が落ちる。呪文では動かない。',
},
};


export function addC8cHidden(table) {
for (const [id, m] of Object.entries(C8C_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { ...m }, enumerable: false, configurable: true, writable: true });
}
}



export const C8C_MAT_DROPS = {
mera_bubble: ['flame_stone', 3],
tonkachi_bro: ['iron_shard', 4],
buriki_koopa: ['p6_old_gear', 3],
dosshiin: ['land_shard', 3],
dodeka_killer: ['cs_ember_stone', 3],
};
