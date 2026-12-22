
















const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };
export const PHANTOM_STORM = 'phantom_storm';
export const PHANTOM_IGNIA = 'phantom_ignia';
export const PHANTOM_MORGANA = 'phantom_morgana';
export const PHANTOMS = [PHANTOM_STORM, PHANTOM_IGNIA, PHANTOM_MORGANA];
export const PHANTOM_SOLDIER = 'phantom_soldier';
export const PHANTOM_FLAME = 'phantom_flame';

export const MONSTERS_PHANTOM = {


gale_crow: {
name: 'あらしガラス', lv: 52, hp: 1180, mp: 120, str: 188, def: 138, agi: 150, mag: 190, exp: 1260, gold: 560,
race: 'beast', size: 'm', flying: true, hit: 'claw', region: 6,
resist: { bolt: 1.35, wind: 0.3, ice: 1.1, dark: 0.8, poison: 0.6, sleep: 0.6, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['seed_agi', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_gc_wing', cond: 'notRecent:m_gc_wing' }, { w: 2, id: 'm_gc_dive' }, { w: 2, id: 'm_gc_feather' }],
desc: '黒い雲をまとった、大きなカラス。風の翼で、みんなをあおぐ。雷の羽にさされると、体がしびれる。雷がよく効く。',
},

mill_keeper: {
name: '風車の番人', lv: 52, hp: 1560, mp: 80, str: 206, def: 196, agi: 62, mag: 150, exp: 1320, gold: 600,
race: 'material', size: 'l', hit: 'bash', region: 6,
resist: { fire: 1.3, wind: 0.4, bolt: 0.9, dark: 0.7, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['seed_def', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_mk_blade', cond: 'notRecent:m_mk_blade' }, { w: 2, id: 'm_mk_gust', cond: 'notRecent:m_mk_gust' }, { w: 1, id: 'm_mk_brace', cond: 'notRecent:m_mk_brace' }],
desc: '影の城の風車を守る、石と木の番人。風車のはねのようなうでを、ぐるぐる回してなぎはらう。炎がよく効く。',
},

wind_weasel: {
name: 'かまいたち', lv: 52, hp: 980, mp: 90, str: 196, def: 120, agi: 196, mag: 130, exp: 1180, gold: 520,
race: 'beast', size: 's', hit: 'claw', region: 6,
resist: { wind: 0.2, fire: 1.3, ice: 1.1, poison: 0.7, sleep: 0.7, confuse: 0.6 }, drops: { common: ['herb', 4], rare: ['seed_str', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_ww_cut' }, { w: 1, id: 'm_ww_dance', cond: 'notRecent:m_ww_dance' }],
desc: 'つむじ風にのって走る、小さなけもの。見えない風のやいばで、何回も切りつけてくる。とても素早い。炎がよく効く。',
},



ember_wolf: {
name: '火の粉オオカミ', lv: 53, hp: 1380, mp: 90, str: 222, def: 150, agi: 120, mag: 160, exp: 1340, gold: 600,
race: 'beast', size: 'm', hit: 'bite', region: 6,
resist: { fire: 0.1, ice: 1.4, wind: 1.1, poison: 0.6, sleep: 0.6, confuse: 0.6 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_ew_breath', cond: 'notRecent:m_ew_breath' }, { w: 2, id: 'm_ew_fang' }, { w: 1, id: 'm_ew_howl', cond: 'notRecent:m_ew_howl' }],
desc: '燃える毛並みのオオカミ。火の粉のいきをはき、もえるキバでかみつく。氷がよく効く。',
},

candle_ghost: {
name: 'ろうそくおばけ', lv: 53, hp: 1120, mp: 160, str: 170, def: 128, agi: 96, mag: 214, exp: 1300, gold: 640,
race: 'undead', size: 's', flying: true, region: 6,
resist: { fire: 0, ice: 1.3, light: 1.3, dark: 0.3, poison: 0, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 10], rare: ['seed_mag', 108] },
actions: [{ w: 3, id: 'm_cg_flame' }, { w: 2, id: 'm_cg_wax', cond: 'notRecent:m_cg_wax' }, { w: 2, id: 'm_cg_sway', cond: 'notRecent:m_cg_sway' }, { w: 1, id: 'attack' }],
desc: '影の城のろうそくの火に宿った、小さなおばけ。とけたろうをたらして、足をとめてくる。氷と光がよく効く。',
},

blackflame_knight: {
name: '黒炎の騎士', lv: 53, hp: 1620, mp: 100, str: 232, def: 204, agi: 70, mag: 170, exp: 1400, gold: 660,
race: 'demon', size: 'l', hit: 'slash', region: 6,
resist: { fire: 0.2, ice: 1.3, dark: 0.5, light: 1.1, poison: 0.3, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 108] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_bk_slash' }, { w: 2, id: 'm_bk_wall', cond: 'notRecent:m_bk_wall' }],
desc: '黒い炎をまとった、よろいの騎士。黒い炎の剣で切りかかり、炎のかべでみんなを包む。氷がよく効く。',
},



mirror_jelly: {
name: '鏡くらげ', lv: 54, hp: 1240, mp: 160, str: 186, def: 150, agi: 90, mag: 210, exp: 1360, gold: 640,
race: 'slime', size: 'm', flying: true, region: 6,
resist: { bolt: 1.4, ice: 0.6, fire: 0.6, light: 0.6, poison: 0, sleep: 0.4, confuse: 0.3 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 108] },
actions: [{ w: 3, id: 'm_mj_sting' }, { w: 2, id: 'm_mj_bubble', cond: 'notRecent:m_mj_bubble' }, { w: 2, id: 'attack' }, { w: 2, id: 'm_mj_glow', cond: ['notRecent:m_mj_glow', 't:noReflect'] }],
desc: '鏡のように光る、透き通ったくらげ。体が光ったら、次の番まで呪文を跳ね返す。しびれる手にも気をつけよう。雷がよく効く。',
},

shade_serpent: {
name: '水かげの大へび', lv: 54, hp: 1680, mp: 90, str: 236, def: 176, agi: 92, mag: 160, exp: 1440, gold: 680,
race: 'dragon', size: 'l', hit: 'bite', region: 6,
resist: { bolt: 1.3, ice: 0.5, fire: 0.6, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 120] },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_ss_bite' }, { w: 2, id: 'm_ss_coil', cond: 'notRecent:m_ss_coil' }, { w: 2, id: 'm_ss_tide', cond: 'notRecent:m_ss_tide' }],
desc: '水の階の水路にひそむ、大きなへび。かみつき、しめつけて、渦潮を起こす。雷がよく効く。',
},

foam_siren: {
name: 'あわの歌姫', lv: 54, hp: 1060, mp: 200, str: 160, def: 130, agi: 110, mag: 220, exp: 1380, gold: 700,
race: 'spirit', size: 'm', region: 6,
resist: { bolt: 1.3, ice: 0.5, fire: 0.7, dark: 0.8, poison: 0, sleep: 0, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 108] },
actions: [{ w: 3, id: 'm_fsi_shot' }, { w: 2, id: 'm_fsi_lull', cond: 'notRecent:m_fsi_lull' }, { w: 2, id: 'm_fsi_mend', cond: ['allyHurt', 'notRecent:m_fsi_mend'] }, { w: 1, id: 'attack' }],
desc: '水のあわから生まれた、透き通った歌姫。ねむりの歌で敵をねむらせ、いやしの歌で仲間を回復する。雷がよく効く。',
},



[PHANTOM_STORM]: {
name: 'ストルムのまぼろし', lv: 52, hp: 24200, mp: 3000, str: 617, def: 176, agi: 100, mag: 400, exp: 20000, gold: 7000,
race: 'demon', size: 'xl', boss: true, turns: 2, speed: 0.68, hit: 'slash', phantom: true, drops: { boss: ['ph_storm_bangle'], rare: ['seed_agi', 9] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, paralyze: 0, wind: 0.3, bolt: 0.6, light: 1.3, dark: 0.6 },
castle: { kind: 'storm', wall: { cut: 0.2, back: 0.15, acts: 3 } },

minionsFall: [PHANTOM_SOLDIER], fallMsg: '嵐の兵のまぼろしも、風になって消えていった…！',
actions: [
{ w: 3, id: 'attack' }, { w: 3, id: 'm_ps_blade' }, { w: 2, id: 'm_ps_thunder', cond: 'notRecent:m_ps_thunder' },
{ w: 1, id: 'm_warcry', cond: 'notRecent:m_warcry' },
{ w: 2, id: 'm_ps_tornado_charge', cond: ['notRecent:m_ps_tornado_charge', 'c5:psCalm'] },

{ w: 2, id: 'm_ps_wall', cond: ['c5:psWall', 'notRecent:m_ps_wall', 'notRecent:m_ps_tornado_charge'] },
],
phases: [
{ hpBelow: 0.7, msg: ['ストルムのまぼろし「出よ、嵐の兵たちよ！」'], summon: [PHANTOM_SOLDIER, PHANTOM_SOLDIER] },
{ hpBelow: 0.4, msg: ['ストルムのまぼろし「まだだ…嵐の兵よ、もう一度！」'], summon: [PHANTOM_SOLDIER, PHANTOM_SOLDIER] },
{
hpBelow: 0.25, msg: ['嵐のよろいのまぼろしが、くだけた！', 'ストルムのまぼろし「嵐は…ここからだ！」'], debuff: { def: 0.75 }, buff: { atk: 1.2 },
addActions: [{ w: 2, id: 'm_ps_tornado_charge', cond: ['notRecent:m_ps_tornado_charge', 'c5:psCalm'] }],
},
],
desc: '影の城が写した、嵐の将軍ストルムのまぼろし。前よりずっと強い。マントがふくらんだら、大竜巻の前触れ。風のかべをまとうと、物理の攻撃は跳ね返される。そのときは呪文で戦おう。',
},


[PHANTOM_IGNIA]: {
name: 'イグニアのまぼろし', lv: 53, hp: 22500, mp: 3000, str: 624, def: 170, agi: 104, mag: 504, exp: 21000, gold: 7400,
race: 'demon', size: 'xl', boss: true, turns: 2, speed: 0.68, phantom: true, drops: { boss: ['ph_ignia_earring'], rare: ['seed_mag', 9] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, fire: 0, ice: 1.25, light: 1.2, dark: 0.5 },
castle: { kind: 'ignia', fuel: { per: 0.8 }, call: 2, max: 4 },
minionsFall: [PHANTOM_FLAME], fallMsg: 'かげ火のまぼろしも、ふっと消えていった…！',
actions: [
{ w: 3, id: 'm_pi_fire' }, { w: 2, id: 'm_pi_hellfire', cond: 'notRecent:m_pi_hellfire' }, { w: 2, id: 'attack' },
{ w: 1, id: 'm_pi_haze', cond: 'notRecent:m_pi_haze' },

{ w: 3, id: 'm_pi_call', cond: ['c5:piCall', 'notRecent:m_pi_call'] },

{ w: 1, id: 'm_pi_inferno_charge', cond: 'notRecent:m_pi_inferno_charge' },
{ w: 4, id: 'm_pi_inferno_charge', cond: ['c5:piFuel', 'notRecent:m_pi_inferno_charge', 'notRecent:m_pi_call'] },
],
phases: [
{ hpBelow: 0.5, msg: ['イグニアのまぼろし「ふふ…この炎で、燃やしつくしてあげる！」'], buff: { atk: 1.15 }, summon: [PHANTOM_FLAME, PHANTOM_FLAME] },
{ hpBelow: 0.2, msg: ['イグニアのまぼろしの炎の翼が、ゆらぎ始めた…！', '守りが弱くなった！'], debuff: { def: 0.75 } },
],
desc: '影の城が写した、炎の魔女イグニアのまぼろし。かげ火を呼び出す。翼を広げたら大炎の前触れ。そのとき、残っているかげ火を吸い込んで、大炎が強くなる。かげ火は氷がよく効く。',
},


[PHANTOM_MORGANA]: {
name: 'モルガナのまぼろし', lv: 54, hp: 23400, mp: 3000, str: 648, def: 176, agi: 100, mag: 504, exp: 22000, gold: 7800,
race: 'demon', size: 'l', boss: true, turns: 2, speed: 0.8, hit: 'slash', phantom: true, drops: { boss: ['ph_morgana_pendant'], rare: ['seed_hp', 9] },
resist: { ...BOSS_STATUS, sleep: 0, confuse: 0, bolt: 1.2, fire: 0.6, ice: 0.6, dark: 0.6 },


mirage: {
cycle: 6, mirror: 10, heal: 0.006, cloneAtk: 0.6, cloneActions: [{ w: 2, id: 'attack' }, { w: 2, id: 'm_pm_splash' }],
remake: 'm_morgana_mirage', dazzled: 'm_pm_dazzled', laughBy: 'モルガナのまぼろしの笑い声',
downMsg: 'まぼろしの分身も、水になって消えていった…！',
intro: ['モルガナのまぼろしが、3人に増えた！', '（どれが本物…？よく見ると、何かがちがうような…）'],
},
veil: { cut: 0.8, block: ['fire'], breakBy: 'bolt', wait: 1 },
mirrorCopy: true,
castle: { kind: 'morgana', tide: { max: 6, down: 2 } },
actions: [
{ w: 2, id: 'attack' }, { w: 3, id: 'm_pm_blade' }, { w: 3, id: 'm_pm_whirl', cond: 'notRecent:m_pm_whirl' }, { w: 1, id: 'm_pm_splash' },
{ w: 2, id: 'm_morgana_song', cond: 'notRecent:m_morgana_song' }, { w: 2, id: 'm_pm_heal', cond: ['hpBelow:0.6', 'notRecent:m_pm_heal'], limit: 2 },
{ w: 4, id: 'm_morgana_veil_charge', cond: ['t:noVeil', 'notRecent:m_morgana_veil_charge'] },

{ w: 99, id: 'm_pm_wave_charge', cond: 'c5:pmTide' },
],
phases: [
{ hpBelow: 0.5, msg: ['モルガナのまぼろしの目が、あやしく青く光った！', '攻撃力が上がった！'], buff: { atk: 1.15 } },
{ hpBelow: 0.2, msg: ['モルガナのまぼろしの姿が、ゆらぎ始めた…！', '守りが弱くなった！'], debuff: { def: 0.75 } },
],
desc: '影の城が写した、水鏡の魔人モルガナのまぼろし。3人のうち1人が本物で、分身に当てるとキズがいえる。水の衣は雷で破れる。同じ呪文を続けると、跳ね返される。モルガナが動くたびに水かさが上がり、いっぱいになると大波。水の衣を雷ではじくと、水かさが下がる。',
},
};



export const PHANTOM_HIDDEN = {
[PHANTOM_SOLDIER]: {
name: '嵐の兵のまぼろし', lv: 51, hp: 2400, mp: 0, str: 330, def: 150, agi: 96, mag: 120, exp: 600, gold: 0,
race: 'demon', size: 'm', hit: 'slash', noBefriend: true, art: 'storm_soldier', tint: { hueTo: 196, sat: 0.55, light: 0.95 },
resist: { ...BOSS_STATUS, wind: 0.4, bolt: 0.8, light: 1.3 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_pss_slash' }],
desc: 'ストルムのまぼろしが呼び出した、嵐の兵のまぼろし。風のやいばで切りかかる。',
},
[PHANTOM_FLAME]: {
name: 'かげ火のまぼろし', lv: 52, hp: 1500, mp: 0, str: 220, def: 110, agi: 110, mag: 260, exp: 500, gold: 0,
race: 'undead', size: 's', noBefriend: true, art: 'shadow_flame', tint: { hueTo: 292, sat: 0.9, light: 1.05 },
resist: { ...BOSS_STATUS, fire: 0, dark: 0.3, light: 1.6, ice: 2 },
actions: [{ w: 3, id: 'm_pf_fire' }, { w: 1, id: 'attack' }],
desc: 'イグニアのまぼろしが呼び出した、むらさきのかげ火。大炎のときに、吸い込まれてしまう。氷がとてもよく効く。',
},
};
export function addPhantomHidden(table) {
for (const [id, m] of Object.entries(PHANTOM_HIDDEN)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: m, enumerable: false, configurable: true, writable: true });
}
}



export const PHANTOM_MAT_DROPS = {
gale_crow: ['cs_wind_feather', 3],
mill_keeper: ['cs_wind_feather', 4],
wind_weasel: ['cs_wind_feather', 4],
ember_wolf: ['cs_ember_stone', 3],
candle_ghost: ['cs_ember_stone', 4],
blackflame_knight: ['cs_ember_stone', 4],
mirror_jelly: ['cs_black_pearl', 4],
shade_serpent: ['cs_black_pearl', 3],
foam_siren: ['cs_black_pearl', 4],
};
