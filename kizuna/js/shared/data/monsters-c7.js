






















const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
export const C7_GATE = 'c7_gate';
export const C7_GATE_B = 'c7_gate_b';
export const C7_TEMPLE = 'c7_temple';
export const C7_SHELL = 'c7_shell';
export const C7_BOSSES = [C7_GATE, C7_TEMPLE];

export const C7_MINIONS = ['nokonoko', 'pakkun', 'card_soldier', 'crow_messenger', 'uzu_eel', 'march_broom', 'gesso', 'teresa', 'water_youma', 'curse_lump'];

export const MONSTERS_C7 = {


nokonoko: {
name: 'ノコノコ', lv: 68, hp: 1640, mp: 60, str: 250, def: 262, agi: 118, mag: 120, exp: 1980, gold: 800,
race: 'dragon', size: 's', hit: 'bash', region: 6,
resist: { ice: 1.3, fire: 0.9, bolt: 1.0, poison: 0.5, sleep: 0.6, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['c7_kingdom_shield', 80] },
actions: [{ w: 3, id: 'm7_nk_shell' }, { w: 1, id: 'm7_nk_hide', cond: 'notRecent:m7_nk_hide' }, { w: 2, id: 'attack' }],
desc: '緑のこうらのカメ。こうらに頭と手足をしまい、くるくるころがって体当たりしてくる。氷がよく効く。',
},

pakkun: {
name: 'パックンフラワー', lv: 68, hp: 1760, mp: 120, str: 268, def: 200, agi: 104, mag: 230, exp: 2020, gold: 820,
race: 'plant', size: 'm', hit: 'bite', region: 6,
resist: { fire: 0.7, ice: 1.35, wind: 1.1, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7_kingdom_whip', 80] },
actions: [{ w: 3, id: 'm7_pk_bite' }, { w: 2, id: 'm7_pk_fire', cond: 'notRecent:m7_pk_fire' }, { w: 1, id: 'attack' }],
desc: '大きな口の花。パクパクとかみついて、口から火の玉をはく。氷がよく効く。',
},

card_soldier: {
name: 'トランプの兵', lv: 69, hp: 1620, mp: 60, str: 266, def: 226, agi: 142, mag: 140, exp: 2000, gold: 840,
race: 'material', size: 'm', hit: 'slash', region: 6,
resist: { fire: 1.35, wind: 1.2, dark: 0.9, poison: 0, sleep: 0.5, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_spear', 80] },
actions: [{ w: 3, id: 'm7_cs_spear' }, { w: 2, id: 'm7_cs_march', cond: 'notRecent:m7_cs_march' }, { w: 1, id: 'attack' }],
desc: 'トランプの体に、やりを持った兵。ハートの女王の命令で、ずらりとならんで突き進む。炎がよく効く。',
},

crow_messenger: {
name: '使いのカラス', lv: 68, hp: 1460, mp: 160, str: 240, def: 176, agi: 214, mag: 262, exp: 1960, gold: 800,
race: 'demon', size: 's', flying: true, hit: 'claw', region: 6, art: 'crow', artScale: 1.15, tint: { hueTo: 150, sat: 0.55, light: 0.62 },
resist: { light: 1.35, dark: 0.5, wind: 0.9, poison: 0.5, sleep: 0.5, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_fan', 80] },
actions: [{ w: 3, id: 'm7_cw_peck' }, { w: 2, id: 'm7_cw_hex', cond: 'notRecent:m7_cw_hex' }, { w: 1, id: 'm7_cw_caw', cond: 'notRecent:m7_cw_caw' }, { w: 1, id: 'attack' }],
desc: '魔女の知らせを運ぶ、黒いカラス。目が、あやしい緑色に光る。光がよく効く。',
},



uzu_eel: {
name: 'うずしおウツボ', lv: 70, hp: 1880, mp: 140, str: 282, def: 208, agi: 150, mag: 230, exp: 2120, gold: 860,
race: 'dragon', size: 'l', hit: 'bite', region: 6, art: 'sea_serpent', artScale: 1.05, tint: { hueTo: 78, sat: 0.7, light: 0.82 },
resist: { bolt: 1.35, fire: 0.8, ice: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['c7_kingdom_mail', 80] },
actions: [{ w: 3, id: 'm7_ue_bite' }, { w: 2, id: 'm7_ue_swirl', cond: 'notRecent:m7_ue_swirl' }, { w: 1, id: 'attack' }],
desc: '神殿の水路にすむ、大きなウツボ。黄色い目で、じっと見つめてくる。雷がよく効く。',
},

march_broom: {
name: '行進のほうき', lv: 70, hp: 1680, mp: 120, str: 264, def: 198, agi: 168, mag: 220, exp: 2080, gold: 850,
race: 'spirit', size: 'm', hit: 'bash', region: 6,
resist: { fire: 1.4, wind: 0.9, bolt: 1.0, poison: 0, sleep: 0.3, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['c7_river_robe', 80] },
actions: [{ w: 3, id: 'm7_mb_bucket' }, { w: 2, id: 'm7_mb_sweep', cond: 'notRecent:m7_mb_sweep' }, { w: 1, id: 'm7_mb_more', cond: 'notRecent:m7_mb_more' }, { w: 1, id: 'attack' }],
desc: '魔法で動き出した、水くみのほうき。バケツを持って、ザッザッと行進する。わると、増えることも。炎がよく効く。',
},

gesso: {
name: 'ゲッソー', lv: 70, hp: 1620, mp: 140, str: 256, def: 188, agi: 204, mag: 246, exp: 2060, gold: 850,
race: 'slime', size: 's', flying: true, hit: 'bash', region: 6,
resist: { bolt: 1.35, ice: 0.9, fire: 0.9, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_hat', 80] },
actions: [{ w: 3, id: 'm7_gs_dash' }, { w: 2, id: 'm7_gs_ink', cond: 'notRecent:m7_gs_ink' }, { w: 1, id: 'attack' }],
desc: '水の中を、ふわっ、ふわっと泳ぐ白いイカ。上からまっすぐおりてきて、すみをはく。雷がよく効く。',
},

teresa: {
name: 'テレサ', lv: 71, hp: 1700, mp: 160, str: 262, def: 200, agi: 182, mag: 280, exp: 2160, gold: 880,
race: 'undead', size: 'm', flying: true, hit: 'claw', region: 6, art: 'lonely_ghost', artScale: 1.0, tint: { hueTo: 210, sat: 0.15, light: 1.35 },
resist: { light: 1.4, dark: 0.3, ice: 0.9, poison: 0, sleep: 0.3, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_dagger', 80] },
actions: [{ w: 3, id: 'm7_tr_boo' }, { w: 2, id: 'm7_tr_shy', cond: 'notRecent:m7_tr_shy' }, { w: 1, id: 'm7_tr_tongue', cond: 'notRecent:m7_tr_tongue' }, { w: 1, id: 'attack' }],
desc: '丸い白いおばけ。見られるとはずかしがって顔を隠すが、目をはなすと、後ろからおどかしてくる。光がよく効く。',
},

water_youma: {
name: '水のようま', lv: 71, hp: 1820, mp: 220, str: 248, def: 208, agi: 176, mag: 322, exp: 2200, gold: 900,
race: 'spirit', size: 'm', flying: true, hit: 'claw', region: 6, art: 'water_spirit', artScale: 1.08, tint: { hueTo: 172, sat: 0.85, light: 0.7 },
resist: { bolt: 1.3, light: 1.2, dark: 0.7, poison: 0.3, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_staff', 80] },
actions: [{ w: 3, id: 'm7_wy_lash' }, { w: 2, id: 'm7_wy_drain', cond: 'notRecent:m7_wy_drain' }, { w: 1, id: 'm7_wy_mist', cond: 'notRecent:m7_wy_mist' }, { w: 1, id: 'attack' }],
desc: '神殿の水にひそむ、ようま。水のムチで打ち、人の元気を吸い取る。雷がよく効く。',
},

curse_lump: {
name: 'のろいだま', lv: 72, hp: 2080, mp: 200, str: 288, def: 228, agi: 148, mag: 330, exp: 2600, gold: 980,
race: 'undead', size: 'm', flying: true, hit: 'claw', region: 6, art: 'soul_eater', artScale: 1.12, tint: { hueTo: 290, sat: 1.1, light: 1.0 },
resist: { light: 1.4, dark: 0.2, fire: 1.1, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['c7_kingdom_sword', 80] },
actions: [{ w: 3, id: 'm7_cl_hands' }, { w: 2, id: 'm7_cl_eye', cond: 'notRecent:m7_cl_eye' }, { w: 2, id: 'm7_cl_storm', cond: 'notRecent:m7_cl_storm' }, { w: 1, id: 'attack' }],
desc: '人のいやな思いが固まった、呪いの塊。たくさんの手と目がある。めったに姿を見せない。光がよく効く。',
},





[C7_GATE]: {
name: 'ウツボのザブン', short: 'ザブン', lv: 70, hp: 29700, mp: 2000, str: 1340, def: 236, agi: 118, mag: 600, exp: 42000, gold: 12000,
race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 0.6, hit: 'bite', drops: { boss: ['c7g_twin_charm'], bonus: ['limit_stone'], rare: ['c7g_eel_whip', 1] },
resist: { ...BOSS_STATUS, bolt: 1.15, light: 1.0, dark: 0.9, ice: 0.95, fire: 0.85, wind: 1.0 },
c7: { kind: 'twin', twin: { partner: C7_GATE_B, call: 4, callHp: 0.4, rage: 1.1, rageMax: 2, sync: 6, swirl: { mult: 1.0, ignoreDef: 0.35 } } },
actions: [{ w: 3, id: 'm7g_bite' }, { w: 2, id: 'm7g_tail', cond: 'notRecent:m7g_tail' }, { w: 1, id: 'm7g_spark', cond: 'notRecent:m7g_spark' }, { w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.3, msg: ['ザブン「ドブン！負けるなよ…！」', 'ザブンの目が、ぎらりと光った！'], buff: { atk: 1.08 } }],
desc: '水門を守る、ウツボの兄弟の兄。かたほうが倒れても、もうかたほうが、すぐによびもどしてしまう。2ひきがそろうと、ぐるぐる回って、大渦潮を起こす。',
},

[C7_GATE_B]: {
name: 'ウツボのドブン', short: 'ドブン', lv: 70, hp: 29700, mp: 2000, str: 1340, def: 236, agi: 122, mag: 600, exp: 0, gold: 0,
race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 0.6, hit: 'bite', art: C7_GATE, tint: { hueTo: 180, sat: 0.8, light: 0.95 }, drops: {},
resist: { ...BOSS_STATUS, bolt: 1.15, light: 1.0, dark: 0.9, ice: 0.95, fire: 0.85, wind: 1.0 },
c7: { kind: 'twin', twin: { partner: C7_GATE, call: 4, callHp: 0.4, rage: 1.1, rageMax: 2, sync: 6, swirl: { mult: 1.0, ignoreDef: 0.35 } } },
actions: [{ w: 3, id: 'm7g_bite' }, { w: 2, id: 'm7g_tail', cond: 'notRecent:m7g_tail' }, { w: 1, id: 'm7g_spark', cond: 'notRecent:m7g_spark' }, { w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.3, msg: ['ドブン「にいちゃん…まだまだ！」', 'ドブンの目が、ぎらりと光った！'], buff: { atk: 1.08 } }],
desc: '水門を守る、ウツボの兄弟の弟。兄とそっくりだが、しっぽの色が青い。2ひきは、一緒に倒さないと、おたがいをよびもどす。',
},






[C7_TEMPLE]: {
name: 'オクタリア', lv: 72, hp: 77000, mp: 4000, str: 1280, def: 258, agi: 132, mag: 760, exp: 46000, gold: 13000,
race: 'demon', size: 'xl', boss: true, turns: 1, speed: 1.0, hit: 'bash', drops: { boss: ['c7t_witch_charm'], bonus: ['limit_stone'], rare: ['c7t_trident', 1] },
resist: { ...BOSS_STATUS, light: 1.15, bolt: 1.1, dark: 0.7, ice: 0.95, fire: 0.95, wind: 1.0 },
minionsFall: [C7_SHELL], fallMsg: '声の貝も、くだけて消えた！',
c7: {
kind: 'witch',
witch: { every: 3, p2At: 0.5, p2Every: 2, chorusAt: 2, chorus: { base: [350, 380], per: 0.45 }, regrow: 4, stagger: 0.8 },
},
actions: [
{ w: 2, id: 'attack' }, { w: 3, id: 'm7t_arms' }, { w: 2, id: 'm7t_wave', cond: 'notRecent:m7t_wave' },
{ w: 1, id: 'm7t_ink', cond: 'notRecent:m7t_ink' }, { w: 1, id: 'm7t_curse', cond: 'notRecent:m7t_curse' },
],
phases: [
{ hpBelow: 0.5, msg: ['オクタリア「…よくも、あたしの神殿で！」', 'オクタリアの体が、ぐんぐん大きくなった！', '（声をうばうのが、はやくなった…！）'], buff: { atk: 1.1 }, addActions: [{ w: 2, id: 'm7t_trident', cond: 'notRecent:m7t_trident' }] },
{ hpBelow: 0.2, msg: ['オクタリアの足が、ぐらりとよろけた…！', '守りが弱くなった！'], debuff: { def: 0.85 } },
],
desc: '緑の水の神殿をのっとった、うずの魔女。人の声をうばって、首の「声の貝」にためこむ。声がたまると大合唱。貝をこわせば、声はもどる。',
},
};


export const C7_HIDDEN = {

[C7_SHELL]: {
name: '声の貝', lv: 72, hp: 3600, mp: 0, str: 0, def: 220, agi: 1, mag: 0, exp: 0, gold: 0,
race: 'material', size: 's', speed: 0.001, hit: 'bash', noBefriend: true, c7shell: true,
resist: { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0 },
drops: {}, actions: [{ w: 1, id: 'm7t_shell_glow' }],
desc: 'オクタリアの首の、大きな貝のペンダント。うばった声が、中でないている。こわすと、声がもどる。',
},
};


export function addC7Hidden(table) {
for (const [id, m] of Object.entries(C7_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { noBefriend: true, ...m }, enumerable: false, configurable: true, writable: true });
}
}



export const C7_MAT_DROPS = {
nokonoko: ['p6_old_gear', 4],
pakkun: ['p6_time_sand', 4],
card_soldier: ['p6_old_gear', 4],
crow_messenger: ['p6_time_sand', 4],
uzu_eel: ['p6_time_sand', 3],
march_broom: ['p6_old_gear', 3],
gesso: ['p6_time_sand', 3],
teresa: ['p6_old_gear', 3],
water_youma: ['p6_time_sand', 3],
curse_lump: ['p6_old_gear', 2],
};
