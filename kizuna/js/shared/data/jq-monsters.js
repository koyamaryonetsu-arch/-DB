









const BOSS_STATUS = { sleep: 0.15, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };





const JOKER_ADJ = { hp: 0.2, spd: 1.2, k: [[80, 1.61], [100, 1.4], [120, 1.34], [130, 1.26], [142, 1.19], [180, 0.95]] };

export const JQ_MON = {
war: 'jq_b_yeti',
mag: 'jq_b_candle',
pri: 'jq_b_bone',
mon: 'jq_b_golem',
per: 'jq_b_doll',
biz: 'jq_b_karakuri',
pol: 'jq_b_thief',
kid: 'jq_b_monkey',
cook: 'jq_b_mole',
ball: 'jq_b_frog',
rail: 'jq_b_rat',
idol: 'jq_b_siren',
jester: 'jq_b_joker',
gamer: 'jq_b_pico',
okan: 'jq_b_squid',
kishou: 'jq_b_cloud',
};

export const MONSTERS_JQ = {


[JQ_MON.war]: {
name: '雪山の暴れ大将', short: '暴れ大将', lv: 58, hp: 8950, mp: 200, str: 320, def: 180, agi: 120, mag: 140, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'yeti', artScale: 1.3, drops: {},
lvAdj: { hp: -0.3, spd: 1.2, k: [[80, 1.38], [100, 1.37], [120, 1.33], [130, 1.27], [142, 1.17], [180, 0.98]] },
people: { hp: [0.36, 0.54, 0.78, 1, 1.26], atk: [0.6, 0.73, 0.88, 1, 1.12], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.36, 0.7, 0.85, 1, 1.21], atk: [0.7, 0.86, 0.92, 1, 1.19] },
tint: { hueTo: 18, sat: 1.5, light: 0.9 },
resist: { ...BOSS_STATUS, fire: 0.6, ice: 0.3, wind: 0.6, bolt: 0.6, blast: 0.6, light: 0.7, dark: 0.7 },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_yeti_punch' }, { w: 1, id: 'm_snow_quake' }, { w: 2, id: 'm_inhale', cond: 'notRecent:m_inhale' }],
desc: '雪山から下りてきた、大きなイエティの大将。呪文がききにくい。大きく息を吸ったら、岩なだれがくる。',
},


[JQ_MON.mag]: {
name: '魔導書の炎おばけ', short: '炎おばけ', lv: 58, hp: 8600, mp: 400, str: 280, def: 330, agi: 125, mag: 275, exp: 9000, gold: 3000,
race: 'undead', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'candle_ghost', artScale: 1.6, drops: {},
lvAdj: { hp: 0.2, atk: 0.3, spd: 1.2, tell: 1.5, k: [[80, 5.36], [100, 6.34], [120, 5.89], [130, 4.94], [142, 4.76], [180, 4.33]] },
people: { hp: [0.07, 0.26, 0.75, 1, 1.3], atk: [0.2, 0.51, 0.87, 1, 1.12], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.25, 0.42, 0.72, 1, 1.4], atk: [0.58, 0.83, 0.93, 1, 1.17] },
peopleDmg: true,
tint: { hueTo: 210, sat: 1.3, light: 1.15 },
resist: { ...BOSS_STATUS, fire: 0.2, ice: 1.6, wind: 1, bolt: 1.2, blast: 1.2, light: 1, dark: 0.8 },
actions: [{ w: 3, id: 'm_cg_flame' }, { w: 2, id: 'attack' }, { w: 1, id: 'm_cg_wax', cond: 'notRecent:m_cg_wax' }, { w: 2, id: 'm_blaze_charge', cond: 'notRecent:m_blaze_charge' }],
desc: '古い魔導書のページから出てきた、青白いろうそくのおばけ。ろうの体はかたいが、氷に、とても弱い。',
},


[JQ_MON.pri]: {
name: 'ねむれぬ墓のがいこつ王', short: 'がいこつ王', lv: 58, hp: 9800, mp: 300, str: 320, def: 190, agi: 120, mag: 220, exp: 9000, gold: 3000,
race: 'undead', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'slash', art: 'skeleton_king', artScale: 1.4, drops: {},
lvAdj: { hp: -0.3, spd: 1.05, tell: 1.3, k: [[80, 3.09], [100, 2.65], [120, 2.69], [130, 3.03], [142, 2.91], [180, 2.38]] },
people: { hp: [0.24, 0.47, 0.76, 1, 1.19], atk: [0.59, 0.74, 0.95, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.16, 0.6, 0.75, 1, 1.4], atk: [0.53, 0.71, 0.9, 1, 1.13] },
tint: { hueTo: 280, sat: 1.4, light: 1.05 },
resist: { ...BOSS_STATUS, poison: 0, fire: 1, ice: 1, wind: 1.2, bolt: 1, blast: 1, light: 1.7, dark: 0.2 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm_darkslash' }, { w: 2, id: 'm_bone_breath', cond: 'notRecent:m_bone_breath' }, { w: 2, id: 'mjq_pri_curse_charge', cond: 'notRecent:mjq_pri_curse_charge' }],
desc: '古いお墓の下で目をさました、がいこつの王。呪いで毒とマヌーサをまく。聖なる光に、とても弱い。',
},


[JQ_MON.mon]: {
name: '岩くい大ゴーレム', short: '大ゴーレム', lv: 58, hp: 9500, mp: 200, str: 391, def: 330, agi: 100, mag: 140, exp: 9000, gold: 3000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 1, hit: 'bash', art: 'sand_golem', artScale: 1.3, drops: {},
lvAdj: { hp: 0, spd: 1.05, tell: 0.6, k: [[80, 3.31], [100, 3.29], [120, 3.35], [130, 3.52], [142, 3.22], [180, 2.47]] },
people: { hp: [0.13, 0.27, 0.64, 1, 1.12], atk: [0.37, 0.63, 0.78, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.16, 0.42, 0.55, 1, 1.5], atk: [0.41, 0.59, 0.84, 1, 1.23] },
tint: { hueTo: 30, sat: 0.35, light: 0.9 },
resist: { ...BOSS_STATUS, poison: 0, fire: 0.8, ice: 0.8, wind: 1.4, bolt: 1, blast: 0.8, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'm6_sgl_fist' }, { w: 3, id: 'm_stomp', cond: 'notRecent:m_stomp' }, { w: 2, id: 'm_golem_windup', cond: 'notRecent:m_golem_windup' }, { w: 1, id: 'm_golem_harden', cond: 'notRecent:m_golem_harden' }],
desc: '坑道の岩を食べて、大きくなったゴーレム。とてもかたいが、会心の一撃と、風には弱い。',
},


[JQ_MON.per]: {
name: '操り人形ピエロット', short: 'ピエロット', lv: 58, hp: 9210, mp: 300, str: 320, def: 120, agi: 140, mag: 160, exp: 9000, gold: 3000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.1, hit: 'bash', art: 'lonely_doll', artScale: 1.5, drops: {},
lvAdj: { hp: 0.2, spd: 1.1, k: [[80, 1.62], [100, 1.52], [120, 1.37], [130, 1.37], [142, 1.21], [180, 1.13]] },
people: { hp: [0.08, 0.32, 0.65, 1, 1.12], atk: [0.29, 0.57, 0.81, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.12, 0.38, 0.71, 1, 1.22], atk: [0.32, 0.62, 0.83, 1, 1.32] },
tint: { hueTo: 350, sat: 1.5, light: 1.05 },
resist: { ...BOSS_STATUS, sleep: 0.7, confuse: 0.7, blind: 0.8, fire: 1.4, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'm_doll_spin' }, { w: 1, id: 'm_doll_stare', cond: 'notRecent:m_doll_stare' }, { w: 2, id: 'm_doll_mend', cond: 'hpBelow:0.4,notRecent:m_doll_mend' }],
desc: 'キャラバンの人形劇の人形たちを、操っていた人形。傷を、つぎあてで直す。ねむりや混乱が、よくきく。',
},


[JQ_MON.biz]: {
name: '暴走仕分けからくり', short: '仕分けからくり', lv: 58, hp: 8460, mp: 200, str: 320, def: 200, agi: 130, mag: 120, exp: 9000, gold: 3000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'slash', art: 'killer_karakuri', artScale: 1.5, drops: {},
lvAdj: { hp: 0.55, spd: 1.1, k: [[80, 1.57], [100, 1.63], [120, 1.35], [130, 1.37], [142, 1.28], [180, 1.07]] },
people: { hp: [0.17, 0.39, 0.67, 1, 1.15], atk: [0.41, 0.63, 0.82, 1, 1.07], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.3, 0.51, 0.8, 1, 1.05], atk: [0.52, 0.79, 0.92, 1, 1.12] },
tint: { hueTo: 45, sat: 1.4, light: 1.15 },
resist: { ...BOSS_STATUS, poison: 0, sleep: 0.8, debuff: 1.3, fire: 1, ice: 1, wind: 1, bolt: 1.2, blast: 1, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'dq_killer_slash' }, { w: 1, id: 'dq_killer_arrow' }, { w: 2, id: 'm6_gd_press_charge', cond: 'notRecent:m6_gd_press_charge' }],
desc: '荷物を仕分ける、大きなからくり。止まらなくなって、暴れている。難しい説明を聞くと、ねむくなる。',
},




[JQ_MON.pol]: {
name: '夜歩きの大泥棒', short: '大泥棒', lv: 58, hp: 7800, mp: 200, str: 330, def: 170, agi: 140, mag: 150, exp: 9000, gold: 3000,
race: 'human', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'slash', art: 'black_agent', artScale: 1.35, drops: {},
lvAdj: { hp: -0.3, spd: 1.1, k: [[80, 1.92], [100, 1.81], [120, 1.54], [130, 1.55], [142, 1.29], [180, 0.84]] },
people: { hp: [0.11, 0.43, 0.69, 1, 1.13], atk: [0.34, 0.66, 0.83, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.11, 0.43, 0.69, 1, 1.13], atk: [0.59, 0.73, 0.85, 1, 1.25] },
tint: { hueTo: 275, sat: 1.3, light: 0.95 },
resist: { ...BOSS_STATUS, paralyze: 0.35, confuse: 0.3, fire: 1, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1.2, dark: 0.6 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_pol_kick' }, { w: 1, id: 'mjq_pol_sack' }, { w: 3, id: 'mjq_pol_call', cond: ['callHelp', 'notRecent:mjq_pol_call'] }],
desc: '夜な夜な、王都の宝物を盗んでいた大泥棒。口笛で、子分を呼ぶ。マヒと混乱が、少しきく。',
},

jq_m_kobun: {
name: '泥棒の子分', short: '子分', lv: 58, hp: 1000, mp: 0, str: 225, def: 120, agi: 120, mag: 60, exp: 300, gold: 100,
race: 'human', size: 'm', turns: 1, speed: 1, hit: 'slash', art: 'goblin', drops: {},
helperPeople: { hp: [0.17, 0.51, 0.74, 1, 1.03], atk: [0.34, 0.66, 0.83, 1, 1.02] },
tint: { hueTo: 260, sat: 0.6, light: 0.7 },
resist: { sleep: 0.8, confuse: 0.8, paralyze: 0.8 },
actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'mjq_pol_kick' }],
desc: '大泥棒の子分。口笛で、どこからともなく現れる。',
},



[JQ_MON.kid]: {
name: 'いたずら大ザル', short: '大ザル', lv: 58, hp: 8800, mp: 200, str: 300, def: 160, agi: 150, mag: 120, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 1, speed: 1.15, hit: 'slash', art: 'c13c_monkey', artScale: 1.3, drops: {},
lvAdj: { hp: -0.4, spd: 1.6, k: [[100, 3.43], [120, 3.1], [130, 2.91], [142, 2.59], [180, 2.0]] },
people: { hp: [0.2, 0.53, 0.85, 1, 1.22], atk: [0.45, 0.73, 0.93, 1, 1.1], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.2, 0.53, 0.85, 1, 1.22], atk: [0.46, 0.64, 0.83, 1, 1.18] },
tint: { hueTo: 30, sat: 1.2, light: 1 },
resist: { ...BOSS_STATUS, sleep: 0.35, confuse: 0.2, fire: 1.2, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1, dark: 1 },
mirage: {
cycle: 3, mirror: 3, laugh: [6, 10], cloneAtk: 0.5, cloneActions: [{ w: 1, id: 'attack' }],
remake: 'mjq_kid_mirage', laughBy: '大ザルの笑い声', downMsg: '分身のサルたちも、ぽんっと消えた！',
intro: ['いたずら大ザルが、3びきに増えた！', '（どれか1ぴきだけが本物。よく見ると、何かがちがうような…）'],
},
actions: [{ w: 3, id: 'attack' }, { w: 3, id: 'mjq_kid_scratch' }, { w: 2, id: 'mjq_kid_peel', cond: 'notRecent:mjq_kid_peel' }],
desc: '村の子どもたちの宝物を隠した、いたずら大ザル。分身の術で3びきに増える。本物の足元にだけ、小さな影がある。',
},


[JQ_MON.cook]: {
name: 'くいしんぼうの大モグラ', short: '大モグラ', lv: 58, hp: 10200, mp: 200, str: 340, def: 210, agi: 110, mag: 140, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1, hit: 'bash', art: 'c9b_mole_pot', artScale: 1.4, drops: {},
lvAdj: { hp: 1, spd: 1.1, k: [[100, 2.52], [120, 2.28], [130, 2.3], [142, 1.8], [180, 1.41]] },
people: { hp: [0.28, 0.61, 0.79, 1, 1.13], atk: [0.53, 0.79, 0.9, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.28, 0.61, 0.79, 1, 1.13], atk: [0.46, 0.68, 0.86, 1, 1.19] },
tint: { hueTo: 20, sat: 1.3, light: 1.05 },
resist: { ...BOSS_STATUS, fire: 1.6, ice: 0.8, wind: 1, bolt: 1, blast: 1, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_cook_lid' }, { w: 1, id: 'mjq_cook_dig' }, { w: 2, id: 'mjq_cook_eat', cond: 'notRecent:mjq_cook_eat' }],
desc: '里の食料庫の材料を、全部食べてしまった大モグラ。人の元気まで、つまみ食いする。炎に、とても弱い。',
},


[JQ_MON.ball]: {
name: '魔物チームの大ガエル', short: '大ガエル', lv: 58, hp: 9600, mp: 200, str: 350, def: 190, agi: 120, mag: 120, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'c12c_frog', artScale: 1.4, drops: {},
lvAdj: { hp: 0.8, spd: 1.1, k: [[142, 1.41], [180, 1.24]] },
people: { hp: [0.34, 0.82, 0.89, 1, 1.05], atk: [0.58, 0.91, 0.94, 1, 1.02], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.34, 0.82, 0.89, 1, 1.05], atk: [0.67, 0.87, 0.96, 1, 1.32] },
tint: { hueTo: 210, sat: 1.3, light: 1 },
resist: { ...BOSS_STATUS, fire: 1, ice: 1.2, wind: 1, bolt: 1.2, blast: 1, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_ball_bat' }, { w: 1, id: 'mjq_ball_liner' }, { w: 2, id: 'mjq_ball_windup', cond: 'notRecent:mjq_ball_windup' }],
desc: '魔物の野球チームの、四番でエースの大ガエル。大きくふりかぶったら、大魔球が来る。その前に大きなダメージを与えれば、止められる。',
},



[JQ_MON.rail]: {
name: 'トロッコ線の大ネズミ', short: '大ネズミ', lv: 58, hp: 9000, mp: 200, str: 340, def: 300, agi: 130, mag: 120, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'c13a_rat', artScale: 1.5, drops: {},
lvAdj: { hp: 0.4, spd: 1.1, tell: 0.92, k: [[142, 1.55], [180, 1.31]] },
people: { hp: [0.12, 0.76, 0.89, 1, 1.02], atk: [0.35, 0.88, 0.94, 1, 1.01], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.12, 0.76, 0.89, 1, 1.02], atk: [0.64, 0.73, 0.94, 1, 1.17] },
tint: { hueTo: 40, sat: 0.4, light: 0.85 },
resist: { ...BOSS_STATUS, fire: 1.2, ice: 1, wind: 1, bolt: 1, blast: 0.8, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_rail_bite' }, { w: 1, id: 'mjq_rail_tail' }, { w: 2, id: 'mjq_rail_dig', cond: 'notRecent:mjq_rail_dig' }],
desc: '線路の下を穴だらけにした、大ネズミ。地面にもぐると、攻撃が届かない。体がとてもかたい。',
},


[JQ_MON.idol]: {
name: '光をぬすむかげの歌い手', short: '影の歌い手', lv: 58, hp: 9000, mp: 300, str: 300, def: 170, agi: 130, mag: 230, exp: 9000, gold: 3000,
race: 'spirit', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'foam_siren', artScale: 1.4, drops: {},
peopleDmg: true,
lvAdj: { hp: 0, atk: 0.3, spd: 1.05, k: [[142, 9.64], [180, 9.12]] },
people: { hp: [0.11, 0.46, 0.74, 1, 1.13], atk: [0.33, 0.68, 0.86, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.11, 0.46, 0.74, 1, 1.13], atk: [0.55, 0.75, 0.95, 1, 1.17] },
tint: { hueTo: 260, sat: 0.7, light: 0.6 },
resist: { ...BOSS_STATUS, confuse: 0.3, fire: 1, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1.6, dark: 0.2 },
actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'mjq_idol_note' }, { w: 2, id: 'mjq_idol_chorus' }, { w: 2, id: 'mjq_idol_stance', cond: 'notRecent:mjq_idol_stance' }],
desc: '大ランプの光と歌をぬすんだ、影の歌い手。マイクを構えたら、なぐると歌い返される。光に、とても弱い。',
},





[JQ_MON.jester]: {
name: 'いたずらジョーカー', short: 'ジョーカー', lv: 58, hp: 6000, mp: 200, str: 260, def: 160, agi: 140, mag: 150, exp: 9000, gold: 3000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.1, hit: 'slash', art: 'card_soldier', artScale: 1.5, drops: {},
lvAdj: JOKER_ADJ,
people: { hp: [0.05, 0.45, 0.67, 1, 1.35], atk: [0.4, 0.66, 0.8, 1, 1.15], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.08, 0.45, 0.95, 1, 1.1], atk: [0.37, 0.63, 0.86, 1, 1.16] },
tint: { hueTo: 290, sat: 1.4, light: 1.05 },
resist: { ...BOSS_STATUS, confuse: 0.3, sleep: 0.3, fire: 1.2, ice: 1, wind: 1, bolt: 1, blast: 1, light: 1, dark: 0.8 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_jest_card' }, { w: 1, id: 'mjq_jest_juggle' }, { w: 4, id: 'mjq_jest_shuffle_charge', cond: ['deadFriend:jq_m_card', 'notRecent:mjq_jest_shuffle_charge'] }],
desc: 'カジノの古いトランプから飛び出した、いたずら好きのジョーカー。トランプをシャッフルすると、倒れた兵がよみがえる。その前に大きなダメージを与えれば、止められる。',
},

jq_m_card: {
name: 'トランプの兵', short: 'トランプ兵', lv: 58, hp: 1100, mp: 0, str: 185, def: 130, agi: 115, mag: 60, exp: 300, gold: 100,
race: 'material', size: 'm', turns: 1, speed: 1, hit: 'slash', art: 'card_soldier', drops: {},
lvAdj: JOKER_ADJ,
helperPeople: { hp: [0.05, 0.55, 0.72, 1, 1.3], atk: [0.3, 0.66, 0.8, 1, 1.12] },
tint: { hueTo: 350, sat: 1.2, light: 1 },
resist: { sleep: 0.8, confuse: 0.8, paralyze: 0.8, fire: 1.2 },
actions: [{ w: 3, id: 'attack' }, { w: 1, id: 'mjq_jest_cut' }],
desc: 'ジョーカーの家来のトランプ。倒しても、ジョーカーのシャッフルでよみがえる。',
},


[JQ_MON.gamer]: {
name: 'ピコピコ大魔王', short: '大魔王', lv: 58, hp: 8800, mp: 200, str: 345, def: 190, agi: 130, mag: 150, exp: 9000, gold: 3000,
race: 'material', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'buriki_koopa', artScale: 1.3, drops: {},
lvAdj: { hp: -0.5, spd: 1.3, k: [[80, 2.72], [100, 2.68], [120, 2.2], [130, 2.47], [142, 2.29], [180, 1.98]] },
people: { hp: [0.08, 0.38, 0.75, 1, 1.45], atk: [0.32, 0.58, 0.87, 1, 1.25], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.15, 0.7, 0.85, 1, 1.12], atk: [0.47, 0.58, 0.8, 1, 1.6] },
tint: { hueTo: 120, sat: 1.3, light: 1.05 },
resist: { ...BOSS_STATUS, poison: 0, fire: 0.8, ice: 1, wind: 1, bolt: 1.4, blast: 1, light: 1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_game_stomp' }, { w: 1, id: 'mjq_game_fire' }, { w: 2, id: 'mjq_game_pause', cond: 'notRecent:mjq_game_pause' }],
desc: 'からくりゲームの中から出てきた、ゲームの大魔王。ポーズボタンをおすと、みんなの動きが止まる。からくりの体は、雷に弱い。',
},


[JQ_MON.okan]: {
name: 'すみはきの大イカ', short: '大イカ', lv: 58, hp: 9400, mp: 200, str: 340, def: 190, agi: 120, mag: 120, exp: 9000, gold: 3000,
race: 'beast', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'c12b_squid', artScale: 1.5, drops: {},
lvAdj: { hp: -0.2, spd: 1.1, k: [[142, 1.5], [180, 1.23]] },
people: { hp: [0.11, 0.55, 0.82, 1, 1.15], atk: [0.33, 0.72, 0.89, 1, 1.08], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.11, 0.55, 0.82, 1, 1.15], atk: [0.42, 0.71, 0.94, 1, 1.17] },
tint: { hueTo: 270, sat: 0.6, light: 0.7 },
resist: { ...BOSS_STATUS, blind: 0.1, fire: 1, ice: 0.8, wind: 1, bolt: 1.4, blast: 1, light: 1, dark: 0.8 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_okan_leg' }, { w: 1, id: 'mjq_okan_wrap' }, { w: 2, id: 'mjq_okan_ink', cond: 'notRecent:mjq_okan_ink' }],
desc: '港じゅうをすみだらけにした、大イカ。すみをためこむと、大しぶきで、みんなの守りを下げてくる。雷に弱い。',
},


[JQ_MON.kishou]: {
name: '嵐雲の大入道', short: '大入道', lv: 58, hp: 8800, mp: 400, str: 290, def: 180, agi: 130, mag: 240, exp: 9000, gold: 3000,
race: 'spirit', size: 'xl', boss: true, turns: 2, speed: 1.05, hit: 'bash', art: 'thunder_puff', artScale: 1.6, drops: {},
peopleDmg: true,
lvAdj: { hp: 0.2, atk: 0.3, spd: 1.05, k: [[142, 4.23], [180, 3.94]] },
people: { hp: [0.065, 0.48, 0.85, 1, 1.12], atk: [0.24, 0.7, 0.91, 1, 1.06], spd: [1, 1, 1, 1, 1] },
peopleHi: { hp: [0.065, 0.48, 0.85, 1, 1.12], atk: [0.49, 0.78, 0.94, 1, 1.13] },
tint: { hueTo: 220, sat: 0.4, light: 0.75 },
resist: { ...BOSS_STATUS, fire: 1, ice: 0.6, wind: 1.5, bolt: 0.5, blast: 1, light: 1.1, dark: 1 },
actions: [{ w: 3, id: 'attack' }, { w: 2, id: 'mjq_kishou_bolt' }, { w: 1, id: 'mjq_kishou_rain' }, { w: 2, id: 'mjq_kishou_gust', cond: 'notRecent:mjq_kishou_gust' }],
desc: '都の空に居座って、天気をめちゃくちゃにした、嵐雲の大入道。大つむじ風で、強くした力を吹き飛ばす。風で、雲を散らせる。',
},
};


export function addJqHidden(table) {
for (const [id, v] of Object.entries(MONSTERS_JQ)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
}
}














export const JQ_BASE_LV = 58;

const JQ_SLOW_LV = 66;
export const JQ_LV_K = [
[58, 1, 1, 0, 1, 1],

[66, 1.02, 1.06, 25, 1.1, 1.05],
[80, 1.25, 1.35, 350, 1.46, 1.2],
[100, 1.45, 1.7, 500, 1.75, 1.4],
[120, 1.6, 1.85, 620, 2.04, 1.6],
[131, 1.7, 2, 680, 2.2, 1.7],
[150, 1.85, 2.1, 740, 2.48, 2],
[180, 2.1, 2.25, 820, 2.91, 2.6],
];

const JQ_REWARD_K = [[58, 1], [80, 1.14], [100, 1.21], [120, 1.32], [131, 1.5], [140, 1.64], [150, 1.67], [180, 1.75]];
export function jqLvK(L) {
const t = JQ_LV_K;
const x = Math.max(t[0][0], Math.min(t[t.length - 1][0], Number(L) || t[0][0]));
let i = 1;
while (i < t.length - 1 && x > t[i][0]) i++;
const [a, b] = [t[i - 1], t[i]];
const f = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
const at = (k) => a[k] + (b[k] - a[k]) * f;
return { hp: at(1), def: at(2), atkAdd: at(3), agi: at(4), dmg: at(5) };
}

export function jqAdjK(k, L) {
if (Array.isArray(k) && k.length) {
const pts = [[JQ_BASE_LV, 1], ...(k[0][0] > JQ_SLOW_LV ? [[JQ_SLOW_LV, 1]] : []), ...k];
const x = Math.max(JQ_BASE_LV, Math.min(pts[pts.length - 1][0], L));
let i = 1;
while (i < pts.length - 1 && x > pts[i][0]) i++;
const [a, b] = [pts[i - 1], pts[i]];
return a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
}
return 1 + ((k ?? 1) - 1) * Math.max(0, Math.min(1, (L - JQ_SLOW_LV) / 14));
}


export function jqLvScale(m, L, adj = MONSTERS_JQ[m.species]?.lvAdj) {
const from = m.lv || JQ_BASE_LV;
if (!(L > from)) return m;
const a = jqLvK(from), b = jqLvK(L);
const hk = Math.pow(b.hp / a.hp, adj?.hp ?? 1);
const ramp = (x) => jqAdjK(adj?.k, x);
const dk = Math.pow(b.dmg / a.dmg, adj?.dmg ?? 1) * ramp(L) / ramp(from);
m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * hk));
m.dfn = Math.round(m.dfn * b.def / a.def);
m.atk = Math.round(m.atk + (b.atkAdd - a.atkAdd) * (adj?.atk ?? 1));
m.agi = Math.round(m.agi * b.agi / a.agi);
if (adj?.spd) m.speed = (m.speed || 1) * jqAdjK(adj.spd, L) / jqAdjK(adj.spd, from);
m.dmgK = (m.dmgK > 0 ? m.dmgK : 1) * dk;
m.lv = Math.round(L);
m.rewardK = jqAdjK(JQ_REWARD_K.slice(1), L) / jqAdjK(JQ_REWARD_K.slice(1), from);
return m;
}

export const JQ_SOFT = { from: 0.6, k: 0.4, top: 0.9 };


export function jqBattleMod(L, n) {
return (m) => {
jqLvScale(m, L);

m.soft = JQ_SOFT;
m.rest = true; // 味方の 番が 来る 前に 4回も 5回も つづけて 動かない（battle-pace.js の foeRest）
const tell = MONSTERS_JQ[m.species]?.lvAdj?.tell;
if (tell) m.tellK = jqAdjK(tell, L);

const me0 = MONSTERS_JQ[m.species];
if (me0?.peopleHi && me0.people && n >= 1 && L > JQ_BASE_LV) {
const i = Math.min(5, n) - 1, b = Math.min(1, (L - JQ_BASE_LV) / 42);
const r = (key) => {
const lo = Number(me0.people[key]?.[i]) || 1, hi = Number(me0.peopleHi[key]?.[i]) || 1;
return (lo * (1 - b) + hi * b) / lo;
};
m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * r('hp')));
m.atk = Math.round(m.atk * r('atk'));
m.mag = Math.round(m.mag * r('atk'));
}

const me = MONSTERS_JQ[m.species];
if (me?.peopleDmg && me.people && m.dmgK > 0 && n >= 1) {
const i = Math.min(5, n) - 1, b = me.peopleHi ? Math.min(1, (L - JQ_BASE_LV) / 42) : 0;
m.dmgK *= (Number(me.people.atk?.[i]) || 1) * (1 - b) + (Number(me.peopleHi?.atk?.[i]) || 1) * b;
}
const t = me?.helperPeople;
if (t && n >= 1) {
const k = (key) => Number(t[key]?.[Math.min(5, Math.max(1, n)) - 1]) || 1;
m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * k('hp')));
m.atk = Math.round(m.atk * k('atk'));
}
return m;
};
}

export function jqPartyLv(chars, min = JQ_BASE_LV) {
const lv = (chars || []).filter((c) => c && !c.species && c.level > 0).map((c) => c.level);
if (!lv.length) return min;
return Math.max(min, Math.round(lv.reduce((s, x) => s + x, 0) / lv.length));
}






export const JQ_ROAD = { k: [[58, 900, 0.5], [80, 2000, 1], [100, 2800, 1.2], [130, 3900, 1.4], [150, 4300, 1.6], [180, 4800, 1.9]], atk: 250, def: 110, agi: 110, people: { hp: [0.18, 0.45, 0.76, 1, 1.2], atk: [0.25, 0.5, 0.85, 1, 1.05] } };

export function jqRoadMod(L, n, hpK = 1) {
const at = (j) => { const k = JQ_ROAD.k, x = Math.max(k[0][0], Math.min(k[k.length - 1][0], L)); const t = Math.max(1, k.findIndex(([l]) => l >= x)); const [a, b] = [k[t - 1], k[t]]; return a[j] + (b[j] - a[j]) * ((x - a[0]) / (b[0] - a[0])); };
const c = jqLvK(L), R = JQ_ROAD, hp = at(1), dmg = at(2), i = Math.max(1, Math.min(5, n)) - 1;
return (m) => {
m.maxHp = m.hp = Math.max(1, Math.round(hp * hpK * R.people.hp[i]));
m.atk = Math.round(R.atk + c.atkAdd);
m.dfn = Math.round(R.def * c.def);
m.agi = Math.round(R.agi * c.agi);
m.dmgK = dmg * R.people.atk[i];
m.lv = Math.round(L);
return m;
};
}
