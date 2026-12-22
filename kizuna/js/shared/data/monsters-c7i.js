
























const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C7_WITCH = 'c7_witch';
export const C7_THORN = 'c7_thorn';
export const C7_SHADOW = 'c7_shadow';
export const C7I_BOSSES = [C7_WITCH, C7_SHADOW];

export const C7I_MINIONS = ['ice_bro', 'ice_pakkun', 'thorn_goblin', 'ice_mirror', 'blizzard'];

export const DRAGON_ACTIONS = [
{ w: 3, id: 'm7d_claw' }, { w: 2, id: 'm7d_tail', cond: 'notRecent:m7d_tail' }, { w: 2, id: 'm7d_fire', cond: 'notRecent:m7d_fire' },
{ w: 1, id: 'm7d_roar', cond: 'notRecent:m7d_roar' }, { w: 1, id: 'attack' },
];

export const MONSTERS_C7I = {


ice_bro: {
name: 'アイスブロス', lv: 76, hp: 1900, mp: 120, str: 264, def: 238, agi: 178, mag: 230, exp: 2680, gold: 1000,
race: 'dragon', size: 'm', hit: 'bash', region: 6,
resist: { fire: 1.35, ice: 0.5, bolt: 1.0, poison: 0.5, sleep: 0.6, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_spear', 80] },
actions: [{ w: 3, id: 'm7n_ib_ball' }, { w: 2, id: 'm7n_ib_barrage', cond: 'notRecent:m7n_ib_barrage' }, { w: 1, id: 'attack' }],
desc: 'ヘルメットをかぶった、カメの兄弟。氷のたまを、ぽんぽん投げてくる。当たると、凍りつく。炎がよく効く。',
},

ice_pakkun: {
name: 'こおりパックン', lv: 76, hp: 1960, mp: 140, str: 268, def: 226, agi: 120, mag: 250, exp: 2700, gold: 1010,
race: 'plant', size: 'm', hit: 'bite', region: 6, art: 'pakkun', artScale: 1.0, tint: { hueTo: 196, sat: 0.75, light: 1.18 },
resist: { fire: 1.4, ice: 0.4, bolt: 0.9, poison: 0.6, sleep: 0.6, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_staff', 80] },
actions: [{ w: 3, id: 'm7n_ip_bite' }, { w: 2, id: 'm7n_ip_breath', cond: 'notRecent:m7n_ip_breath' }, { w: 1, id: 'attack' }],
desc: '雪の中から顔を出す、青いパックンフラワー。凍った口でかみつき、つめたいいきをはく。炎がよく効く。',
},

thorn_goblin: {
name: 'いばらゴブリン', lv: 77, hp: 1990, mp: 100, str: 276, def: 236, agi: 160, mag: 200, exp: 2760, gold: 1030,
race: 'demon', size: 'm', hit: 'slash', region: 6, art: 'goblin', artScale: 1.15, tint: { hueTo: 100, sat: 0.55, light: 0.78 },
resist: { light: 1.35, dark: 0.6, fire: 1.1, ice: 0.9, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7i_snow_axe', 80] },
actions: [{ w: 3, id: 'm7n_tg_spear' }, { w: 2, id: 'm7n_tg_march', cond: 'notRecent:m7n_tg_march' }, { w: 1, id: 'm7n_tg_cheer', cond: 'notRecent:m7n_tg_cheer' }, { w: 1, id: 'attack' }],
desc: '茨の魔女の手下の、ゴブリンたち。とがったやりを持って、わいわいさわぎながらせめてくる。光がよく効く。',
},



ice_mirror: {
name: '氷の魔法鏡', lv: 78, hp: 2060, mp: 240, str: 240, def: 268, agi: 150, mag: 350, exp: 2900, gold: 1060,
race: 'material', size: 'm', flying: true, hit: 'bash', region: 6,
resist: { fire: 1.35, ice: 0.4, light: 0.8, dark: 1.1, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_shield', 80] },
actions: [{ w: 3, id: 'm7n_im_beam' }, { w: 2, id: 'm7n_im_frost', cond: 'notRecent:m7n_im_frost' }, { w: 1, id: 'm7n_im_shine', cond: 'notRecent:m7n_im_shine' }, { w: 1, id: 'attack' }],
desc: '女王のといかけに応える、魔法の鏡。氷のわくの中に、白いお面の顔がうかぶ。うつした者を、凍らせてしまう。炎がよく効く。',
},

blizzard: {
name: 'ブリザード', lv: 79, hp: 1820, mp: 300, str: 234, def: 222, agi: 236, mag: 380, exp: 3100, gold: 1100,
race: 'spirit', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { fire: 1.4, ice: 0, wind: 0.8, bolt: 1.0, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7i_snow_fan', 80] },
actions: [{ w: 3, id: 'm7n_bz_storm' }, { w: 2, id: 'm7n_bz_freeze', cond: 'notRecent:m7n_bz_freeze' }, { w: 2, id: 'm7n_bz_claw' }, { w: 1, id: 'attack' }],
desc: '氷でできた体の、精霊。うずまくふぶきをよびおこし、ふれたものを凍りつかせる。めったに姿を見せない。炎がよく効く。',
},







[C7_WITCH]: {
name: 'マレフィナ', lv: 78, hp: 73000, mp: 4000, str: 1250, def: 270, agi: 142, mag: 820, exp: 56000, gold: 16000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'bash', artScale: 0.5, drops: { boss: ['c7w_thorn_charm'], bonus: ['limit_stone'], rare: ['c7w_dragon_spear', 1] },
resist: { ...BOSS_STATUS, light: 1.15, fire: 0.9, ice: 1.1, bolt: 1.0, dark: 0.7, wind: 1.0 },
minionsFall: [C7_THORN], fallMsg: '茨のかべも、かれて消えた！',
c7i: {
kind: 'witch',
thorn: { cut: 0.25, regrow: 5 },
curse: { every: 5, turns: [2, 3] },
p2At: 0.5,
dragon: { every: 4, p3At: 0.25, p3Every: 3, breath: { mult: 1.6, ignoreDef: 0.3 }, atk: 1.08, speed: 1.0 },
},
actions: [
{ w: 3, id: 'm7m_whip' }, { w: 2, id: 'm7m_green', cond: 'notRecent:m7m_green' }, { w: 2, id: 'm7m_staff', cond: 'notRecent:m7m_staff' },
{ w: 1, id: 'm7m_laugh', cond: 'notRecent:m7m_laugh' }, { w: 1, id: 'attack' },
],
phases: [
{ hpBelow: 0.2, msg: ['黒い竜の翼が、ぼろぼろになってきた…！', '守りが弱くなった！'], debuff: { def: 0.85 } },
],
desc: '氷の竜の城にすむ、茨の魔女。茨のかべにかくれて、百年ねむりの呪いをかける。おこると、黒い竜に姿を変える。',
},






[C7_SHADOW]: {
name: 'カイの影', lv: 80, hp: 78000, mp: 5000, str: 1360, def: 280, agi: 200, mag: 800, exp: 62000, gold: 18000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.05, hit: 'slash', artScale: 0.5, drops: { boss: ['c7h_shadow_charm'], bonus: ['limit_stone'], rare: ['c7h_shadow_boomerang', 1] },
resist: { ...BOSS_STATUS, light: 1.25, dark: 0.5, fire: 1.0, ice: 1.0, bolt: 1.0, wind: 0.9 },
c7i: {
kind: 'shade',
shade: { every: 3, lead: 2, p2At: 0.5, p2Every: 2, hit: { mult: 1.3, ignoreDef: 0.3 }, back: { mult: 0.3, ignoreDef: 0.2 }, reflect: 0.03, stagger: 0.8 },
},
actions: [
{ w: 3, id: 'm7h_star' }, { w: 2, id: 'm7h_boomerang', cond: 'notRecent:m7h_boomerang' }, { w: 2, id: 'm7h_stitch', cond: 'notRecent:m7h_stitch' },
{ w: 1, id: 'm7h_hide', cond: 'notRecent:m7h_hide' }, { w: 1, id: 'attack' },
],
phases: [
{ hpBelow: 0.5, msg: ['カイの影「ひとりぼっちなら…何人いたって、同じことさ」', 'カイの影が、2つにわかれた！かげぶんしんの術だ！', '（2人を、一緒にねらってくるようになった…！）'], buff: { atk: 1.08 }, addActions: [{ w: 2, id: 'm7h_dark', cond: 'notRecent:m7h_dark' }] },
{ hpBelow: 0.2, msg: ['どこかで、カイの声がした…「みんな、負けるな！」', 'カイの影の姿が、うすくなってきた！守りが弱くなった！'], debuff: { def: 0.85 } },
],
desc: '星の光の届かない所から、現れたカイの影。カイと同じ動きで、影のブーメランを投げる。ねらわれた人が身を守ると、ブーメランを跳ね返せる。',
},
};


export const C7I_HIDDEN = {

[C7_THORN]: {
name: 'いばらのかべ', lv: 78, hp: 2600, mp: 0, str: 0, def: 240, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'plant', size: 'l', speed: 0.001, hit: 'bash', noBefriend: true, c7thorn: true,
resist: { fire: 2.0, ice: 0.6, bolt: 0.8, wind: 1.2, light: 1.0, dark: 0.6, sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0 },
drops: {}, actions: [{ w: 1, id: 'm7m_thorn_creak' }],
desc: 'マレフィナの前にはえる、黒いいばらのかべ。ある間は、魔女にダメージが届きにくい。炎でよくもえる。',
},
};


export function addC7iHidden(table) {
for (const [id, m] of Object.entries(C7I_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { noBefriend: true, ...m }, enumerable: false, configurable: true, writable: true });
}
}



export const C7I_MAT_DROPS = {
ice_bro: ['ice_crystal', 4],
ice_pakkun: ['white_snowball', 4],
thorn_goblin: ['iron_shard', 4],
ice_mirror: ['silver_shard', 3],
blizzard: ['magic_powder', 3],
};
