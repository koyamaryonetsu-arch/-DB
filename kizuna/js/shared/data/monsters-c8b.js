





























const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C8_PAIN = 'c8_painpanic';
export const C8_PANIC = 'c8_panicle';
export const C8_HADES = 'c8_hades';
export const C8B_BOSSES = [C8_PAIN, C8_HADES];

export const C8B_MINIONS = ['kerberos', 'bone_fish', 'biri_jelly', 'blue_soul', 'hydran'];


export const HADES_BLUE = { fire: 0.5, ice: 1.5 };
export const HADES_RED = { fire: 1.5, ice: 0.5 };

export const RED_ACTIONS = [
{ w: 3, id: 'm8h_fist' }, { w: 2, id: 'm8h_flare', cond: 'notRecent:m8h_flare' }, { w: 1, id: 'm8h_shout', cond: 'notRecent:m8h_shout' }, { w: 1, id: 'attack' },
];

const IMPS = { every: 6, plot: 3, breakAt: 0.025, fuse: { mult: 1.3, ignoreDef: 0.3 }, panic: { turns: 2, k: 1.5 }, rage: { atk: 1.5, spd: 1.3, every: 2, mult: 0.9 } };

export const MONSTERS_C8B = {


kerberos: {
name: 'ケロベロス', lv: 83, hp: 2180, mp: 120, str: 294, def: 268, agi: 190, mag: 210, exp: 3700, gold: 1290,
race: 'demon', size: 'm', hit: 'bite', region: 6,
resist: { ice: 1.3, fire: 0.6, dark: 0.8, light: 1.0, poison: 0.5, sleep: 0.6, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_axe', 80] },
actions: [{ w: 3, id: 'm8n_kb_bite' }, { w: 2, id: 'm8n_kb_fire', cond: 'notRecent:m8n_kb_fire' }, { w: 1, id: 'm8n_kb_howl', cond: 'notRecent:m8n_kb_howl' }, { w: 1, id: 'attack' }],
desc: 'よみの国の番犬の子ども。頭が3つあって、いつも3つの頭でけんかしている。青い火の息をはく。氷がよく効く。',
},

bone_fish: {
name: 'ホネギョ', lv: 83, hp: 2060, mp: 100, str: 300, def: 240, agi: 220, mag: 180, exp: 3720, gold: 1300,
race: 'undead', size: 'm', flying: true, hit: 'bite', region: 6,
resist: { light: 1.4, dark: 0.5, fire: 1.0, ice: 1.0, bolt: 1.0, poison: 0, sleep: 0.4, confuse: 0.6 }, drops: { common: ['holy_water', 12], rare: ['c7i_snow_sword', 80] },
actions: [{ w: 3, id: 'm8n_bf_bite' }, { w: 2, id: 'm8n_bf_dash', cond: 'notRecent:m8n_bf_dash' }, { w: 1, id: 'm8n_bf_rattle', cond: 'notRecent:m8n_bf_rattle' }, { w: 1, id: 'attack' }],
desc: '海の底を、ホネだけで泳ぐ魚。目が青く光り、真っ直ぐにつっこんでくる。光がよく効く。',
},

biri_jelly: {
name: 'ビリクラゲ', lv: 84, hp: 2120, mp: 240, str: 250, def: 250, agi: 160, mag: 360, exp: 3800, gold: 1320,
race: 'slime', size: 'm', flying: true, hit: 'claw', region: 6, art: 'mirror_jelly', artScale: 1.0, tint: { hueTo: 190, sat: 0.9, light: 1.15 },
resist: { fire: 1.35, bolt: 0.3, ice: 1.0, wind: 1.0, light: 1.0, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['antidote', 14], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm8n_bj_zap' }, { w: 2, id: 'm8n_bj_sting', cond: 'notRecent:m8n_bj_sting' }, { w: 1, id: 'm8n_bj_glow', cond: 'notRecent:m8n_bj_glow' }, { w: 1, id: 'attack' }],
desc: 'ふわふわとただよう、しびれるクラゲ。さわると、ビリビリとしびれる。炎がよく効く。',
},



blue_soul: {
name: '青火の魂', lv: 85, hp: 1960, mp: 320, str: 236, def: 226, agi: 240, mag: 410, exp: 3900, gold: 1340,
race: 'spirit', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { ice: 1.0, fire: 0.3, light: 1.35, dark: 0.4, wind: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_fan', 80] },
actions: [{ w: 3, id: 'm8n_bs_flame' }, { w: 2, id: 'm8n_bs_wail', cond: 'notRecent:m8n_bs_wail' }, { w: 2, id: 'm8n_bs_drain' }, { w: 1, id: 'attack' }],
desc: 'よみの国をさまよう、青い火の魂。さびしそうな声で、人の元気を吸い取る。光がよく効く。',
},

hydran: {
name: 'ヒドラン', lv: 86, hp: 2240, mp: 260, str: 318, def: 290, agi: 200, mag: 300, exp: 4100, gold: 1400,
race: 'dragon', size: 'm', hit: 'bite', region: 6, art: 'sky_serpent', artScale: 0.8, tint: { hueTo: 150, sat: 0.75, light: 0.85 },
resist: { fire: 1.35, ice: 0.8, bolt: 1.0, wind: 1.0, dark: 0.9, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['moon_drop', 20], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm8n_hy_bite' }, { w: 2, id: 'm8n_hy_heads', cond: 'notRecent:m8n_hy_heads' }, { w: 1, id: 'm8n_hy_regrow', cond: 'notRecent:m8n_hy_regrow' }, { w: 1, id: 'attack' }],
desc: '頭がいくつもある、海の底の大へび。頭を倒しても、すぐにまた生えてくる。めったに姿を見せない。炎がよく効く。',
},






[C8_PAIN]: {
name: 'ペイニック', short: 'ペイニック', lv: 84, hp: 44000, mp: 3000, str: 1100, def: 300, agi: 150, mag: 700, exp: 70000, gold: 20000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 0.8, hit: 'bash', artScale: 0.5,
drops: { boss: ['c8i_imp_charm'], bonus: ['limit_stone'], rare: ['c8i_imp_club', 1] },
resist: { ...BOSS_STATUS, light: 1.2, dark: 0.7, fire: 0.9, ice: 1.1, bolt: 1.0, wind: 1.0 },
c8b: { kind: 'imps', role: 'pain', partner: C8_PANIC, imps: IMPS },
actions: [{ w: 3, id: 'm8i_pound' }, { w: 2, id: 'm8i_belly', cond: 'notRecent:m8i_belly' }, { w: 1, id: 'm8i_tease', cond: 'notRecent:m8i_tease' }, { w: 1, id: 'attack' }],
desc: 'よみの王の手下の、ずんぐりした小おに。ちょっと気が弱い。パニクルと一緒に、なんにでも、ばけることができる。',
},

[C8_PANIC]: {
name: 'パニクル', short: 'パニクル', lv: 84, hp: 34000, mp: 3000, str: 970, def: 260, agi: 260, mag: 880, exp: 0, gold: 0,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.1, hit: 'claw', artScale: 0.5, drops: {},
resist: { ...BOSS_STATUS, light: 1.2, dark: 0.7, fire: 1.0, ice: 0.9, bolt: 1.1, wind: 1.0 },
c8b: { kind: 'imps', role: 'panic', partner: C8_PAIN, imps: IMPS },
actions: [{ w: 3, id: 'm8i_scratch' }, { w: 2, id: 'm8i_bluefire', cond: 'notRecent:m8i_bluefire' }, { w: 1, id: 'm8i_trip', cond: 'notRecent:m8i_trip' }, { w: 1, id: 'attack' }],
desc: 'よみの王の手下の、ひょろりとした小おに。すぐにあわてて、騒ぎ出す。ペイニックと一緒だと、ちょうしにのる。',
},







[C8_HADES]: {
name: 'よみの王ハデロス', lv: 86, hp: 115000, mp: 6000, str: 1550, def: 300, agi: 220, mag: 940, exp: 80000, gold: 24000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'bash', artScale: 0.5,
drops: { boss: ['c8h_flame_charm'], bonus: ['limit_stone'], rare: ['c8h_bident', 1] },

resist: { ...BOSS_STATUS, ...HADES_BLUE, light: 1.15, dark: 0.6, bolt: 1.0, wind: 1.0 },
c8b: {
kind: 'hades',
contract: { every: 3, turns: 3, drain: 0.12, heal: 0.008, soulHeal: 0.04 },
p2At: 0.5,
red: { atk: 1.08 },
erupt: { every: 3, p3At: 0.2, p3Every: 2, base: [640, 680], chillAt: 2 },
},
actions: [
{ w: 3, id: 'm8h_bluefire' }, { w: 2, id: 'm8h_skull', cond: 'notRecent:m8h_skull' }, { w: 1, id: 'm8h_talk', cond: 'notRecent:m8h_talk' }, { w: 1, id: 'attack' },
],
phases: [
{ hpBelow: 0.2, msg: ['ハデロスの炎の髪が、ぼうぼうと、燃えさかる…！', 'よみの大噴火が、はやくなった…！'], buff: { atk: 1.04 } },
],
desc: 'よみの国の王。青い炎の髪をした、おしゃべりな王様。おこると、髪の毛が赤くもえ上がり、弱点も変わる。',
},
};



export const C8B_MAT_DROPS = {
kerberos: ['beast_fang', 4],
bone_fish: ['pretty_shell', 4],
biri_jelly: ['cs_black_pearl', 5],
blue_soul: ['shade_drop', 3],
hydran: ['dragon_scale', 3],
};
