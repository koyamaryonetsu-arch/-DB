// 第4部 第2章 第2幕「明かりの国」の 魔物・城の門番 フランケボルト・夜の伯爵 ドラキュロンの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c13b.js の c13bEffect）:
//   c13bCharge … かみなりを ためる（フランケボルトの 前ぶれ。攻撃 しない）・c13bSmash … いなずまハンマー（みんな）・c13bStun … しびれて 動けない
//   c13bCloak … マントを 広げる（ドラキュロンの 前ぶれ。攻撃 しない）・c13bBats … こうもりの むれに なる・c13bGather … こうもりが 集まって もどる・
//   c13bDaze … ふらついて 動けない・c13bSuck … ちを すう（すった ぶん 本体が 回復）
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c13b_〜（ふつうの 魔物）・c13f_〜（フランケボルト）・c13d_〜（ドラキュロンと こうもり）。client/render/battlefx-c13b.js
export const CHARGE = 'm13f_charge';
export const SMASH = 'm13f_smash';
export const STUN = 'm13f_stun';
export const CLOAK = 'm13d_cloak';
export const BATS = 'm13d_bats';
export const GATHER = 'm13d_gather';
export const DAZE = 'm13d_daze';
export const SUCK = 'm13d_suck';
export const C13B_ABILITIES = {
  // ── よいやみコウモリ ──
  m13b_bt_bite: {
    name: 'よいやみがみ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、暗闇から、{t}にかみついた！', anim: 'c13b_bite',
    desc: '暗闇からかみつき、1人に大きなダメージ。',
  },
  m13b_bt_sonic: {
    name: 'ちょうおんぱ', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, { type: 'status', status: 'confuse', chance: 0.1, turns: [2, 2] }] }, cast: '{a}が、キーンと、高い音を出した！', anim: 'c13b_sonic',
    desc: '高い音で、敵みんなに風のダメージ。混乱させることがある。',
  },
  // ── よふかしフクロウ ──
  m13b_ow_claw: {
    name: 'よふかしづめ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、音もなく飛んで、{t}をつかんだ！', anim: 'c13b_claw',
    desc: '音もなく飛んでつかみ、1人に大きなダメージ。',
  },
  m13b_ow_hoot: {
    name: 'ホーホーのうた', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'dark' }, { type: 'status', status: 'sleep', chance: 0.12, turns: [2, 2] }] }, cast: '{a}が、ホー、ホー…と、低い声で鳴いた！', anim: 'c13b_hoot',
    desc: '低い鳴き声で、敵みんなに闇のダメージ。ねむらせることがある。',
  },
  // ── きえかけろうそく ──
  m13b_cd_drip: {
    name: 'あついろう', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.36 }, cast: '{a}が、とけたろうを、{t}にたらした！', anim: 'c13b_drip',
    desc: 'あついろうをたらし、1人に大きなダメージ。',
  },
  m13b_cd_flame: {
    name: 'ゆらゆらび', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [122, 136], thr: 99, element: 'fire' }, cast: '{a}の青白い火が、ゆらゆらと、広がった！', anim: 'c13b_flame',
    desc: '青白い火で、敵みんなに炎のダメージ。',
  },
  // ── くらやみネコ ──
  m13b_ct_scratch: {
    name: 'かげひっかき', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、影の中から、{t}をひっかいた！', anim: 'c13b_scratch',
    desc: '影の中からひっかき、1人に大きなダメージ。',
  },
  m13b_ct_eyes: {
    name: '光る目', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'dark' }, { type: 'status', status: 'blind', chance: 0.15, turns: [2, 2] }] }, cast: '{a}の金色の目が、ぴかりと光った！', anim: 'c13b_eyes',
    desc: '光る目で、敵みんなに闇のダメージ。目をくらませることがある。',
  },
  // ── さびたよろい ──
  m13b_ar_slash: {
    name: 'さびた大剣', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、さびた大剣を、{t}にふりおろした！', anim: 'c13b_slash',
    desc: 'さびた大剣をふりおろし、1人に大きなダメージ。',
  },
  m13b_ar_guard: {
    name: 'たてをかまえる', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、古いたてを、ギギッと構えた！', anim: 'c13b_guard',
    desc: 'たてを構えて、自分の守りを上げる。',
  },
  // ── ねむらずガーゴイル ──
  m13b_gg_dive: {
    name: '石の翼', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、屋根から、{t}めがけて、まいおりた！', anim: 'c13b_dive',
    desc: '屋根からまいおりて、1人に大きなダメージ。',
  },
  m13b_gg_breath: {
    name: 'ねむれないため息', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ねむれない…」と、深いため息をついた！', anim: 'c13b_breath',
    desc: '深いため息で、敵みんなに闇のダメージ。素早さを下げることがある。',
  },

  // ── 中ボス: 城の門番 フランケボルト ──
  m13f_punch: {
    name: 'ボルトパンチ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.55 }, cast: '{a}が、大きなこぶしで、{t}をなぐりつけた！', anim: 'c13f_punch',
    desc: '大きなこぶしで、1人にダメージ。',
  },
  m13f_stomp: {
    name: 'どすこいふみつけ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.53 }, cast: '{a}が、大きな足で、{t}を、どすんとふみつけた！', anim: 'c13f_stomp',
    desc: '大きな足でふみつけて、1人にダメージ。',
  },
  m13f_spark: {
    name: 'びりびりほうでん', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [375, 408], thr: 99, element: 'bolt' }, cast: '{a}の体から、びりびりと、電気が飛び散った！', anim: 'c13f_spark',
    desc: '体の電気を飛ばして、敵みんなに雷のダメージ。',
  },
  m13f_roar: {
    name: 'うおーっとほえる', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [366, 404], thr: 99, element: 'blast' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「うおおーっ！」と、城がゆれるほど、ほえた！', anim: 'c13f_roar',
    desc: '大きな声でほえて、敵みんなにダメージ。守りを下げることがある。',
  },
  // ── とくべつ ──
  [CHARGE]: {
    name: '雷をためる', kind: 'monster', target: 'self',
    effect: { type: 'c13bCharge' }, cast: '', anim: 'c13f_charge',
    desc: '頭のボルトに、雷をためる。つぎの番に、大きな一撃が来る。雷を当てると、ためすぎてしびれる。',
  },
  [SMASH]: {
    name: 'いなずまハンマー', kind: 'monster', target: 'enemies',
    effect: { type: 'c13bSmash' }, cast: '', anim: 'c13f_smash',
    desc: 'ためたかみなりをこぶしにこめて、敵みんなに大きなダメージ。',
  },
  [STUN]: {
    name: 'しびれる', kind: 'monster', target: 'self',
    effect: { type: 'c13bStun' }, cast: '', anim: 'c13f_stun',
    desc: '雷をためすぎて、しびれて動けない。',
  },

  // ── 幕の ボス: 夜の伯爵 ドラキュロン ──
  m13d_fang: {
    name: '夜のきば', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.44 }, cast: '{a}が、するどいきばで、{t}にかみついた！', anim: 'c13d_fang',
    desc: 'するどいきばで、1人にダメージ。',
  },
  m13d_cape: {
    name: 'マントばさり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.43 }, cast: '{a}が、黒いマントを、ばさりと{t}にたたきつけた！', anim: 'c13d_cape',
    desc: '黒いマントをたたきつけて、1人にダメージ。',
  },
  m13d_wave: {
    name: '闇のはどう', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [300, 326], thr: 99, element: 'dark' }, cast: '{a}の赤い目が光り、闇のはどうが、広がった！', anim: 'c13d_wave',
    desc: '闇のはどうで、敵みんなに闇のダメージ。',
  },
  m13d_song: {
    name: '真夜中の歌', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [292, 322], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、「ふふふ…夜は、ずっと続くのだ。」と、低く歌った！', anim: 'c13d_song',
    desc: '低い歌声で、敵みんなに風のダメージ。力を下げることがある。',
  },
  // こうもり
  [SUCK]: {
    name: 'ちをすう', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'c13bSuck', mult: 0.45 }, cast: '', anim: 'c13d_suck',
    desc: '1人にかみついてダメージ。すった分、伯爵のHPが回復する。',
  },
  m13d_flock: {
    name: 'こうもりのうず', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [160, 176], thr: 99, element: 'wind' }, cast: '{a}たちが、うずをまいて、飛びまわった！', anim: 'c13d_flock',
    desc: 'うずをまいて飛びまわり、敵みんなに風のダメージ。',
  },
  // ── とくべつ ──
  [CLOAK]: {
    name: 'マントを広げる', kind: 'monster', target: 'self',
    effect: { type: 'c13bCloak' }, cast: '', anim: 'c13d_cloak',
    desc: '黒いマントを、大きく広げる。つぎの番に、こうもりの群れに化けるつもりだ。',
  },
  [BATS]: {
    name: 'こうもりに化ける', kind: 'monster', target: 'self',
    effect: { type: 'c13bBats' }, cast: '', anim: 'c13d_bats',
    desc: 'こうもりの群れに化ける。全体攻撃で、まとめてたおすと、元にもどる。',
  },
  [GATHER]: {
    name: 'こうもりが集まる', kind: 'monster', target: 'self',
    effect: { type: 'c13bGather' }, cast: '', anim: 'c13d_gather',
    desc: 'こうもりが集まって、元の体にもどる。',
  },
  [DAZE]: {
    name: 'ふらつく', kind: 'monster', target: 'self',
    effect: { type: 'c13bDaze' }, cast: '', anim: 'c13d_daze',
    desc: '元の体にもどったばかりで、ふらふらして動けない。',
  },
};
