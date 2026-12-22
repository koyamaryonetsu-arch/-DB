








export const TOOL = 'm13p_tool';
export const USE = 'm13p_use';
export const REACH = 'm13h_reach';
export const STEAL = 'm13h_steal';
export const FLINCH = 'm13h_flinch';
export const C13D_ABILITIES = {

m13q_gl_dive: {
name: 'みずうみダイブ', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、空から、{t}めがけて飛び込んだ！', anim: 'c13q_dive',
desc: '空から飛び込んで、1人に大きなダメージ。',
},
m13q_gl_call: {
name: 'カモメのさけび', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ミャア！ミャア！」と、さけびながら飛びまわった！', anim: 'c13q_call',
desc: 'さけびながら飛びまわって、敵みんなに風のダメージ。守りを下げることがある。',
},

m13q_jl_sting: {
name: 'しずくの体当たり', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.36 }, cast: '{a}が、ぷるんと、{t}に体当たりした！', anim: 'c13q_sting',
desc: 'ぷるんとした体で体当たりして、1人に大きなダメージ。',
},
m13q_jl_glow: {
name: '湖のきらめき', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'light' }, { type: 'status', status: 'blind', chance: 0.15, turns: [2, 2] }] }, cast: '{a}の体が、湖の水のように、きらきらと光った！', anim: 'c13q_glow',
desc: 'きらきら光って、敵みんなに光のダメージ。目をくらませることがある。',
},

m13q_sp_coil: {
name: 'ぬしの巻きつき', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、長い体で、{t}に巻きついた！', anim: 'c13q_coil',
desc: '長い体で巻きついて、1人に大きなダメージ。',
},
m13q_sp_wave: {
name: '湖の大波', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'magic', base: [124, 138], thr: 99, element: 'ice' }, cast: '{a}が、しっぽで湖をたたくと、冷たい大波が起きた！', anim: 'c13q_wave',
desc: '冷たい大波を起こして、敵みんなに氷のダメージ。',
},

m13q_wp_flame: {
name: 'ランプの火', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'magic', base: [210, 232], thr: 99, element: 'fire' }, cast: '{a}が、小さな火を、{t}にぽっとはなった！', anim: 'c13q_flame',
desc: '小さな火をはなって、1人に炎のダメージ。',
},
m13q_wp_flash: {
name: 'まぶしい明かり', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'light' }, { type: 'status', status: 'blind', chance: 0.15, turns: [2, 2] }] }, cast: '{a}が、ぱあっと、まぶしく光った！', anim: 'c13q_flash',
desc: 'まぶしく光って、敵みんなに光のダメージ。目をくらませることがある。',
},

m13q_gg_claw: {
name: '石のつめ', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、石のつめで、{t}をひっかいた！', anim: 'c13q_claw',
desc: '石のつめでひっかいて、1人に大きなダメージ。',
},
m13q_gg_stone: {
name: '石の姿', kind: 'monster', mp: 3, target: 'self',
effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、じっと動かずに、石の姿になった！', anim: 'c13q_stone',
desc: '石の姿になって、自分の守りを上げる。',
},

m13q_kn_slash: {
name: '見張りの剣', kind: 'monster', mp: 2, target: 'enemy',
effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、ぎぎっと、{t}に剣をふり下ろした！', anim: 'c13q_slash',
desc: '剣をふり下ろして、1人に大きなダメージ。',
},
m13q_kn_rally: {
name: '見張りの掛け声', kind: 'monster', mp: 4, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'bolt' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ここから先は、通さぬ！」と、大きな声を上げた！', anim: 'c13q_rally',
desc: '大きな掛け声で、敵みんなに雷のダメージ。素早さを下げることがある。',
},


[TOOL]: {
name: '道具を出す', kind: 'monster', target: 'self',
effect: { type: 'c13dTool' }, cast: '', anim: 'c13p_tool',
desc: '4つの国で集めた道具を、1つ取り出す。つぎの番に、その道具を使うつもりだ。',
},
[USE]: {
name: '道具を使う', kind: 'monster', target: 'self',
effect: { type: 'c13dUse' }, cast: '', anim: 'c13p_use',
desc: '取り出した道具を使う（パンは回復・ランプは目くらまし・風車の羽は素早さ・水筒は守り）。',
},


m13h_claw: {
name: '影の爪', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 0.34 }, cast: '{a}が、黒い爪で、{t}をひっかいた！', anim: 'c13h_claw',
desc: '黒い爪でひっかいて、1人にダメージ。',
},
m13h_hand: {
name: '伸びる手', kind: 'monster', mp: 0, target: 'enemy',
effect: { type: 'phys', mult: 0.34 }, cast: '{a}の手が、にゅうっと伸びて、{t}をつかんだ！', anim: 'c13h_hand',
desc: '長くのびる手でつかんで、1人にダメージ。',
},
m13h_swirl: {
name: '黒いうず', kind: 'monster', mp: 0, target: 'enemies',
effect: { type: 'magic', base: [246, 268], thr: 99, element: 'dark' }, cast: '{a}の周りに、黒いうずが、ぐるぐると広がった！', anim: 'c13h_swirl',
desc: '黒いうずを広げて、敵みんなに闇のダメージ。',
},
m13h_voice: {
name: 'ほしがりの声', kind: 'monster', mp: 0, target: 'enemies',
effect: { type: 'multi', parts: [{ type: 'magic', base: [240, 264], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ほしい…ほしい…ぜんぶ、ほしい…」と、ささやいた！', anim: 'c13h_voice',
desc: 'あやしい声で、敵みんなに闇のダメージ。力を下げることがある。',
},

[REACH]: {
name: 'しるしに手を伸ばす', kind: 'monster', target: 'self',
effect: { type: 'c13dReach' }, cast: '', anim: 'c13h_reach',
desc: '約束のしるしに、手を伸ばす。つぎの番に、しるしを1つうばう。その前に攻撃を集めると、取り戻せる。',
},
[STEAL]: {
name: 'しるしをうばう', kind: 'monster', target: 'self',
effect: { type: 'c13dSteal' }, cast: '', anim: 'c13h_steal',
desc: '約束のしるしを1つうばって、その国の力を使う（水は回復・実りは攻撃・明かりは目くらまし・風は素早さ）。',
},
[FLINCH]: {
name: 'ひるむ', kind: 'monster', target: 'self',
effect: { type: 'c13dFlinch' }, cast: '', anim: 'c13h_flinch',
desc: 'しるしを取り戻されて、ひるんでいる。',
},
};
