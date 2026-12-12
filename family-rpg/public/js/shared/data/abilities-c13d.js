// 第4部 第2章 第4幕「四つの王の約束」の 魔物・ポケット団・ほしがりの影の 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// ポケット団の ふだんの 技は 第1章の 物（abilities-c12a.js の m12m_・m12k_・m12n_）を そのまま 使う
// とくべつな こうか（shared/battle-c13d.js の c13dEffect）:
//   c13dTool … 4つの 国の 道具を 1つ 出す（ポケット団の 前ぶれ。攻撃 しない）・c13dUse … その 道具を 使う
//   c13dReach … しるしに 手を のばす（ほしがりの影の 前ぶれ。攻撃 しない）・c13dSteal … しるしを うばう・c13dFlinch … ひるむ（取りもどされた つぎの 番）
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c13q_〜（ふつうの 魔物）・c13p_〜（ポケット団の 道具）・c13h_〜（ほしがりの影）。client/render/battlefx-c13d.js
//   （c13d_〜 は 第2幕の ドラキュロンの えんしゅつ・c13s_〜 は 第1幕の 3きょうだい なので 使わない）
export const TOOL = 'm13p_tool';
export const USE = 'm13p_use';
export const REACH = 'm13h_reach';
export const STEAL = 'm13h_steal';
export const FLINCH = 'm13h_flinch';
export const C13D_ABILITIES = {
  // ── みずうみカモメ ──
  m13q_gl_dive: {
    name: 'みずうみダイブ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、空から、{t}めがけて飛びこんだ！', anim: 'c13q_dive',
    desc: '空から飛びこんで、1人に大きなダメージ。',
  },
  m13q_gl_call: {
    name: 'カモメのさけび', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ミャア！ミャア！」と、さけびながら飛びまわった！', anim: 'c13q_call',
    desc: 'さけびながら飛びまわって、敵みんなに風のダメージ。守りを下げることがある。',
  },
  // ── しずくぷるりん ──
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
  // ── ぬしヘビ ──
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
  // ── 約束ランプ ──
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
  // ── 四つ角ガーゴイル ──
  m13q_gg_claw: {
    name: '石のつめ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、石のつめで、{t}をひっかいた！', anim: 'c13q_claw',
    desc: '石のつめでひっかいて、1人に大きなダメージ。',
  },
  m13q_gg_stone: {
    name: '石のすがた', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、じっと動かずに、石のすがたになった！', anim: 'c13q_stone',
    desc: '石のすがたになって、自分の守りを上げる。',
  },
  // ── 塔の見はり騎士 ──
  m13q_kn_slash: {
    name: '見はりの剣', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、ぎぎっと、{t}に剣をふり下ろした！', anim: 'c13q_slash',
    desc: '剣をふり下ろして、1人に大きなダメージ。',
  },
  m13q_kn_rally: {
    name: '見はりのかけ声', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'bolt' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ここから先は、通さぬ！」と、大きな声を上げた！', anim: 'c13q_rally',
    desc: '大きなかけ声で、敵みんなに雷のダメージ。素早さを下げることがある。',
  },

  // ── 中ボス: ポケット団（とくべつ。ふだんの 技は 第1章の 物）──
  [TOOL]: {
    name: '道具を出す', kind: 'monster', target: 'self',
    effect: { type: 'c13dTool' }, cast: '', anim: 'c13p_tool',
    desc: '4つの国で集めた道具を、1つ取り出す。つぎの番に、その道具を使うつもりだ。',
  },
  [USE]: {
    name: '道具を使う', kind: 'monster', target: 'self',
    effect: { type: 'c13dUse' }, cast: '', anim: 'c13p_use',
    desc: '取り出した道具を使う（パン … 回復・ランプ … 目くらまし・風車の羽 … すばやさ・水筒 … 守り）。',
  },

  // ── 幕の ボス: ほしがりの影 ──
  m13h_claw: {
    name: 'かげの爪', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.36 }, cast: '{a}が、黒い爪で、{t}をひっかいた！', anim: 'c13h_claw',
    desc: '黒い爪でひっかいて、1人にダメージ。',
  },
  m13h_hand: {
    name: 'のびる手', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.36 }, cast: '{a}の手が、にゅうっとのびて、{t}をつかんだ！', anim: 'c13h_hand',
    desc: '長くのびる手でつかんで、1人にダメージ。',
  },
  m13h_swirl: {
    name: '黒いうず', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [270, 294], thr: 99, element: 'dark' }, cast: '{a}のまわりに、黒いうずが、ぐるぐると広がった！', anim: 'c13h_swirl',
    desc: '黒いうずを広げて、敵みんなに闇のダメージ。',
  },
  m13h_voice: {
    name: 'ほしがりの声', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [262, 290], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ほしい…ほしい…ぜんぶ、ほしい…」と、ささやいた！', anim: 'c13h_voice',
    desc: 'あやしい声で、敵みんなに闇のダメージ。力を下げることがある。',
  },
  // ── とくべつ ──
  [REACH]: {
    name: 'しるしに手をのばす', kind: 'monster', target: 'self',
    effect: { type: 'c13dReach' }, cast: '', anim: 'c13h_reach',
    desc: '約束のしるしに、手をのばす。つぎの番に、しるしを1つうばう。その前に攻撃を集めると、取りもどせる。',
  },
  [STEAL]: {
    name: 'しるしをうばう', kind: 'monster', target: 'self',
    effect: { type: 'c13dSteal' }, cast: '', anim: 'c13h_steal',
    desc: '約束のしるしを1つうばって、その国の力を使う（水 … 回復・実り … 攻撃・明かり … 目くらまし・風 … すばやさ）。',
  },
  [FLINCH]: {
    name: 'ひるむ', kind: 'monster', target: 'self',
    effect: { type: 'c13dFlinch' }, cast: '', anim: 'c13h_flinch',
    desc: 'しるしを取りもどされて、ひるんでいる。',
  },
};
