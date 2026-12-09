// 第4部 第1章 第1幕「流れついた手紙」の 魔物・ポケット団・大ダコの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（c12aNanori … ムーサと コージの 名乗り〈ダメージ なし〉・c12aRest … 目を 回して 下がった 人の 番）は
//   shared/battle-c12a.js の c12aEffect
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c12a_〜（ふつうの 魔物）・c12p_〜（ポケット団）・c12o_〜（大ダコ）。client/render/battlefx-c12a.js
export const NANORI = 'm12p_nanori';
export const REST = 'm12p_rest';
export const C12A_ABILITIES = {
  // ── もりのこだま ──
  m12a_kd_branch: {
    name: 'えだのむち', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、長いえだを、{t}にびしっとふり下ろした！', anim: 'c12a_branch',
    desc: '長いえだで打って、1人に大きなダメージ。',
  },
  m12a_kd_echo: {
    name: 'こだまがえし', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'status', status: 'confuse', chance: 0.15, turns: [1, 2] }, cast: '{a}が「…おーい…おーい…」と、森の声をまねした！', anim: 'c12a_echo',
    desc: '森の声をまねして、敵みんなを混乱させることがある。',
  },
  // ── もりかげオオカミ ──
  m12a_wf_fang: {
    name: 'こかげのきば', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、木のかげから飛び出して、{t}にかみついた！', anim: 'c12a_fang',
    desc: '木のかげから飛び出してかみつき、1人に大きなダメージ。',
  },
  m12a_wf_howl: {
    name: '森のとおぼえ', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'atk', mult: 1.25 }, cast: '{a}が「ウオォーン！」と、森いっぱいに、とおぼえをした！', anim: 'c12a_howl',
    desc: 'とおぼえをして、自分の攻撃力を上げる。',
  },
  // ── ふなのりミイラ ──
  m12a_mm_rope: {
    name: 'ほうたいロープ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.2 }, { type: 'debuff', stat: 'agi', mult: 0.8, chance: 0.4 }] }, cast: '{a}が、包帯を、船のロープのように、{t}に投げつけた！', anim: 'c12a_rope',
    desc: '包帯を投げつけて、1人にダメージ。素早さを下げることがある。',
  },
  m12a_mm_sand: {
    name: '船底の砂嵐', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, cast: '{a}が、船の底の砂を、ぶわっとまき上げた！', anim: 'c12a_sand',
    desc: '砂をまき上げて、敵みんなに風のダメージ。',
  },
  // ── すなぶねサソリ ──
  m12a_sc_tail: {
    name: 'さびたどくばり', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.25 }, { type: 'status', status: 'poison', chance: 0.3, turns: [3, 4] }] }, cast: '{a}が、しっぽのはりで、{t}をさした！', anim: 'c12a_tail',
    desc: 'しっぽのはりでさして、1人にダメージ。毒にすることがある。',
  },
  m12a_sc_pinch: {
    name: 'てつのはさみ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、てつのようなはさみで、{t}をはさんだ！', anim: 'c12a_pinch',
    desc: 'かたいはさみで、1人に大きなダメージ。',
  },
  // ── つきわたひつじ ──
  m12a_sh_tackle: {
    name: 'わたわたタックル', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、ふわふわの体で、{t}にどーんとぶつかった！', anim: 'c12a_tackle',
    desc: 'ふわふわの体でぶつかって、1人に大きなダメージ。',
  },
  m12a_sh_fluff: {
    name: '月のわたぼうし', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'status', status: 'sleep', chance: 0.15, turns: [1, 2] }, cast: '{a}が、月のわたを、ふわふわとまきちらした！', anim: 'c12a_fluff',
    desc: 'やわらかいわたで、敵みんなをねむらせることがある。',
  },
  // ── つきうさぎ ──
  m12a_hr_kick: {
    name: 'ぴょんぴょんキック', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、高くはねて、{t}をけとばした！', anim: 'c12a_kick',
    desc: '高くはねてけって、1人に大きなダメージ。',
  },
  m12a_hr_moon: {
    name: '月の光のわ', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [118, 132], thr: 99, element: 'light' }, cast: '{a}が、月に向かって、ぴょんとはねた！月の光のわが、広がった！', anim: 'c12a_moon',
    desc: '月の光のわで、敵みんなに光のダメージ。',
  },

  // ── 森の 長老 ──
  m12e_horn: {
    name: 'こけのツノ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}が、こけの生えた大きなツノで、{t}をぐいっとおしかえした！', anim: 'c12e_horn',
    desc: '大きなツノでおして、1人にダメージ。',
  },
  m12e_stomp: {
    name: '大地ふみ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.6 }, cast: '{a}が、前足で、どしんと大地をふみならした！', anim: 'c12e_stomp',
    desc: '大地をふみならして、敵みんなにダメージ。',
  },
  m12e_call: {
    name: '森の声', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.25 }, cast: '{a}が、森に向かって、低く鳴いた。木々が、ざわざわと応えた…', anim: 'c12e_call',
    desc: '森の声を聞いて、自分の守りを上げる。',
  },

  // ── 中ボス: ポケット団 ──
  m12m_whip: {
    name: 'リボンのムチ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}「えいっ！」リボンのムチが、{t}をぴしゃりと打った！', anim: 'c12p_whip',
    desc: 'リボンのムチで、1人にダメージ。',
  },
  m12m_kiss: {
    name: 'なげキッス', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.6 }, cast: '{a}が、{t}に「チュッ♪」と、なげキッスをした！', anim: 'c12p_kiss',
    desc: 'なげキッスで、1人の攻撃力を下げることがある。',
  },
  m12k_petal: {
    name: '花びらの嵐', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [520, 565], thr: 99, element: 'wind' }, cast: '{a}「美しいだろう？」花びらの嵐が、みんなを包んだ！', anim: 'c12p_petal',
    desc: '花びらの嵐で、敵みんなに風のダメージ。',
  },
  m12k_kick: {
    name: 'くるくるまわしげり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}が、くるくる回って、{t}をけとばした！', anim: 'c12p_kick',
    desc: '回ってけって、1人にダメージ。',
  },
  m12n_bomb: {
    name: '爆弾を投げる', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [535, 580], thr: 99, element: 'blast' }, cast: '{a}「これでも、くらうニャ！」袋から出した爆弾を、ぽいっと投げた！', anim: 'c12n_bomb',
    desc: '爆弾を投げて、敵みんなにダメージ。',
  },
  m12n_net: {
    name: 'あみを投げる', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.9 }, { type: 'debuff', stat: 'agi', mult: 0.75, chance: 0.7 }] }, cast: '{a}「つかまえたニャ！」大きなあみを、{t}にばさっと投げた！', anim: 'c12n_net',
    desc: 'あみを投げて、1人にダメージ。素早さを下げることがある。',
  },
  m12n_peel: {
    name: 'バナナの皮を投げる', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.0 }, { type: 'status', status: 'paralyze', chance: 0.25, turns: [1, 1] }] }, cast: '{a}が、バナナの皮を、{t}の足元に投げた！{t}は、つるっとすべった！', anim: 'c12n_peel',
    desc: 'バナナの皮ですべらせて、1人にダメージ。しばらく動けなくすることがある。',
  },
  m12n_scratch: {
    name: 'ひっかく', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.15 }, cast: '{a}「シャーッ！」するどいツメで、{t}をひっかいた！', anim: 'c12n_scratch',
    desc: 'するどいツメで、1人にダメージ。',
  },
  [NANORI]: {
    name: '名乗り', kind: 'monster', target: 'self',
    effect: { type: 'c12aNanori' }, cast: '', anim: 'c12p_nanori',
    desc: 'ポーズを決めて、名乗る。名乗りの間は、守りがかたい。',
  },
  [REST]: {
    name: '目を回している', kind: 'monster', target: 'self',
    effect: { type: 'c12aRest' }, cast: '', anim: 'c12p_rest',
    desc: '目を回して、下がっている。何もしない。',
  },

  // ── 幕の ボス: 大ダコ ──
  m12o_ink: {
    name: 'すみをはく', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [920, 1000], thr: 99, element: 'dark' }, { type: 'status', status: 'blind', chance: 0.2, turns: [2, 3] }] }, cast: '{a}が、真っ黒なすみを、ぶはーっとはいた！', anim: 'c12o_ink',
    desc: 'すみをはいて、敵みんなに闇のダメージ。目をくらませることがある。',
  },
  m12o_press: {
    name: 'のしかかり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.6 }, cast: '{a}が、大きな体で、{t}にのしかかった！', anim: 'c12o_press',
    desc: '大きな体でのしかかって、1人にダメージ。',
  },
  m12o_wave: {
    name: 'うずまきの水', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [880, 960], thr: 99, element: 'ice' }, cast: '{a}が、足をぐるぐる回して、うずまきの水を起こした！', anim: 'c12o_wave',
    desc: 'うずまきの水で、敵みんなに氷のダメージ。',
  },
  m12l_slap: {
    name: 'たたきつける', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.6 }, cast: '{a}が、ぶるんとしなって、{t}をたたきつけた！', anim: 'c12l_slap',
    desc: '太い足で、1人にダメージ。',
  },
  m12l_wrap: {
    name: 'まきつく', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.3 }, { type: 'debuff', stat: 'agi', mult: 0.8, chance: 0.5 }] }, cast: '{a}が、{t}に、ぐるぐるとまきついた！', anim: 'c12l_wrap',
    desc: '足でまきついて、1人にダメージ。素早さを下げることがある。',
  },
};
