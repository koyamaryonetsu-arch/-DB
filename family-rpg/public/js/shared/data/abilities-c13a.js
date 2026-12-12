// 第4部 第2章 第1幕「食べ物の国」の 魔物・つまみぐい 3きょうだい・みどりの グリンチョの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c13a.js の c13aEffect）:
//   c13aReach … パンの 山に 手を のばす（3きょうだいの 前ぶれ。攻撃 しない）・c13aEat … パンを 食べる（HP 回復）
//   c13aLift … ごちそうの 山を 抱えあげる（グリンチョの 前ぶれ。攻撃 しない）・c13aThrow … ごちそうの 山を 投げる（みんな。身を 守ると へる）
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c13a_〜（ふつうの 魔物）・c13s_〜（3きょうだい）・c13g_〜（グリンチョ）。client/render/battlefx-c13a.js
export const REACH = 'm13s_reach';
export const EAT = 'm13s_eat';
export const LIFT = 'm13g_lift';
export const THROW = 'm13g_throw';
export const C13A_ABILITIES = {
  // ── むぎつぶドリ ──
  m13a_bd_peck: {
    name: 'むぎつぶつつき', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、かたいくちばしで、{t}をつついた！', anim: 'c13a_peck',
    desc: 'かたいくちばしでつつき、1人に大きなダメージ。',
  },
  m13a_bd_wind: {
    name: 'むぎかぜ', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [122, 136], thr: 99, element: 'wind' }, cast: '{a}が、翼で、麦畑の風を、まきおこした！', anim: 'c13a_wind',
    desc: '麦畑の風で、敵みんなに風のダメージ。',
  },
  // ── ころがりイモ ──
  m13a_pt_roll: {
    name: 'ごろごろ体当たり', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、ごろごろと転がって、{t}にぶつかった！', anim: 'c13a_roll',
    desc: '転がってぶつかり、1人に大きなダメージ。',
  },
  m13a_pt_skin: {
    name: '皮を固める', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}の皮が、かちかちに、かたくなった！', anim: 'c13a_skin',
    desc: '皮を固めて、自分の守りを上げる。',
  },
  // ── チーズネズミ ──
  m13a_rt_bite: {
    name: 'チーズかじり', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、チーズをかじる歯で、{t}にかみついた！', anim: 'c13a_bite',
    desc: 'するどい前歯でかみつき、1人に大きなダメージ。',
  },
  m13a_rt_smell: {
    name: 'くさいにおい', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'dark' }, { type: 'status', status: 'poison', chance: 0.12, turns: [3, 3] }] }, cast: '{a}が、古いチーズの、くさーいにおいを、ふりまいた！', anim: 'c13a_smell',
    desc: 'くさいにおいで、敵みんなに闇のダメージ。毒にすることがある。',
  },
  // ── ジャムぷるりん ──
  m13a_jm_splat: {
    name: 'べちゃっとアタック', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}が、べちゃっと、{t}に飛びついた！', anim: 'c13a_splat',
    desc: 'べたべたの体で飛びつき、1人に大きなダメージ。',
  },
  m13a_jm_goo: {
    name: 'ジャムのあめ', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'water' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、あまいジャムを、雨のように、ふらせた！', anim: 'c13a_goo',
    desc: 'べたべたのジャムで、敵みんなに水のダメージ。素早さを下げることがある。',
  },
  // ── もりもりキノコ ──
  m13a_ms_bonk: {
    name: 'かさあたま', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、大きなかさで、{t}に頭つきをした！', anim: 'c13a_bonk',
    desc: '大きなかさで頭つきをし、1人に大きなダメージ。',
  },
  m13a_ms_spore: {
    name: 'ねむりのこな', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'status', status: 'sleep', chance: 0.12, turns: [2, 2] }] }, cast: '{a}が、かさから、ふわふわの、こなをとばした！', anim: 'c13a_spore',
    desc: 'ふわふわのこなで、敵みんなに風のダメージ。ねむらせることがある。',
  },
  // ── ぬすみばこ ──
  m13a_bx_chomp: {
    name: 'がぶりばこ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、ふたをガバッと開けて、{t}にかみついた！', anim: 'c13a_chomp',
    desc: 'ふたを開けてかみつき、1人に大きなダメージ。',
  },
  m13a_bx_lid: {
    name: 'ふたをしめる', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、ふたを、ぴったりとしめた！', anim: 'c13a_lid',
    desc: 'ふたをしめて、自分の守りを上げる。',
  },

  // ── 中ボス: つまみぐい 3きょうだい ──
  // パック（いちばん上の 兄）
  m13s_fork: {
    name: 'フォークでつつく', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}が、大きなフォークで、{t}を、ちくっとつついた！', anim: 'c13s_fork',
    desc: '大きなフォークで、1人にダメージ。',
  },
  m13s_dish: {
    name: 'おさらなげ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [560, 620], thr: 99, element: 'blast' }, cast: '{a}が、食料庫のおさらを、ぽいぽい投げてきた！', anim: 'c13s_dish',
    desc: 'おさらを投げて、敵みんなにダメージ。',
  },
  // モグ（まん中の よく 食べる 子）
  m13s_belly: {
    name: 'おなかタックル', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.32 }, cast: '{a}が、まんまるのおなかで、{t}にどすんとぶつかった！', anim: 'c13s_belly',
    desc: '丸いおなかでぶつかり、1人にダメージ。',
  },
  m13s_burp: {
    name: 'おおげっぷ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [540, 600], thr: 99, element: 'wind' }, { type: 'status', status: 'confuse', chance: 0.1, turns: [2, 2] }] }, cast: '{a}が、ゲェ〜ップ！と、大きなげっぷをした！', anim: 'c13s_burp',
    desc: '大きなげっぷで、敵みんなに風のダメージ。混乱させることがある。',
  },
  // ペロ（いちばん 下の すばしこい 子）
  m13s_scratch: {
    name: '素早いひっかき', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.25 }, cast: '{a}が、ちょろちょろ動いて、{t}をひっかいた！', anim: 'c13s_scratch',
    desc: '素早くひっかいて、1人にダメージ。',
  },
  m13s_pepper: {
    name: 'こしょうふりかけ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [520, 580], thr: 99, element: 'fire' }, { type: 'status', status: 'blind', chance: 0.15, turns: [2, 2] }] }, cast: '{a}が、こしょうのびんを、ばさばさふりまわした！', anim: 'c13s_pepper',
    desc: 'こしょうをふりかけて、敵みんなに炎のダメージ。目をくらませることがある。',
  },
  // とくべつ（3きょうだい みんな）
  [REACH]: {
    name: 'パンの山に手を伸ばす', kind: 'monster', target: 'self',
    effect: { type: 'c13aReach' }, cast: '', anim: 'c13s_reach',
    desc: 'パンの山に、手を伸ばす。つぎの番に、パンを食べるつもりだ。',
  },
  [EAT]: {
    name: 'パンを食べる', kind: 'monster', target: 'self',
    effect: { type: 'c13aEat' }, cast: '', anim: 'c13s_eat',
    desc: 'パンを食べて、HPを回復する。',
  },

  // ── 幕の ボス: みどりの グリンチョ ──
  m13g_claw: {
    name: 'みどりのツメ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.65 }, cast: '{a}が、長いみどりのツメで、{t}をひっかいた！', anim: 'c13g_claw',
    desc: '長いツメで、1人にダメージ。',
  },
  m13g_sack: {
    name: '袋ぶんまわし', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.63 }, cast: '{a}が、大きな袋を、ぶんぶんふりまわして、{t}にぶつけた！', anim: 'c13g_sack',
    desc: '大きな袋をふりまわして、1人にダメージ。',
  },
  m13g_crumb: {
    name: 'パンくず吹雪', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [428, 466], thr: 99, element: 'wind' }, cast: '{a}が、袋のパンくずを、吹雪のように、まきちらした！', anim: 'c13g_crumb',
    desc: 'パンくずの吹雪で、敵みんなに風のダメージ。',
  },
  m13g_laugh: {
    name: 'いじわる高笑い', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [418, 462], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ケッケッケ！」と、いじわるに高笑いした！', anim: 'c13g_laugh',
    desc: 'いじわるな高笑いで、敵みんなに闇のダメージ。力を下げることがある。',
  },
  // ── とくべつ ──
  [LIFT]: {
    name: 'ごちそうをかかえあげる', kind: 'monster', target: 'self',
    effect: { type: 'c13aLift' }, cast: '', anim: 'c13g_lift',
    desc: 'ごちそうの山を、全部抱えあげる。つぎの番に、投げつけるつもりだ。',
  },
  [THROW]: {
    name: 'ごちそうなげ', kind: 'monster', target: 'enemies',
    effect: { type: 'c13aThrow' }, cast: '', anim: 'c13g_throw',
    desc: 'ごちそうの山を投げつけて、敵みんなに大きなダメージ。身を守っていると、減らせる。',
  },
};
