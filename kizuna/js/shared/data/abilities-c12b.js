// 第4部 第1章 第2幕「大うずの帯」の 魔物・ヌルリと ニュルリ・海の魔女ウズーラの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（c12bSteal … 声を うばう・c12bGlow … 首かざりの 番〈何も しない〉）は shared/battle-c12b.js の c12bEffect
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c12b_〜（ふつうの 魔物）・c12w_〜（うつぼ）・c12u_〜（ウズーラ）。client/render/battlefx-c12b.js
export const STEAL = 'm12u_steal';
export const GLOW = 'm12u_glow';
export const C12B_ABILITIES = {
  // ── うずまきクラゲ ──
  m12b_jl_sting: {
    name: 'ビリビリ触手', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.25 }, { type: 'status', status: 'paralyze', chance: 0.12, turns: [1, 1] }] }, cast: '{a}が、ビリビリする触手で、{t}にまきついた！', anim: 'c12b_sting',
    desc: 'しびれる触手で、1人にダメージ。しばらく動けなくすることがある。',
  },
  m12b_jl_spin: {
    name: 'うずまきダンス', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [120, 134], thr: 99, element: 'bolt' }, cast: '{a}が、くるくる回って、光るうずを起こした！', anim: 'c12b_spin',
    desc: '回って光るうずを起こし、敵みんなに雷のダメージ。',
  },
  // ── うずしおイカ ──
  m12b_sq_grab: {
    name: '10本足しめつけ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、10本の足で、{t}をぎゅうっとしめつけた！', anim: 'c12b_grab',
    desc: 'たくさんの足でしめつけて、1人に大きなダメージ。',
  },
  m12b_sq_ink: {
    name: 'すみでっぽう', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.0 }, { type: 'status', status: 'blind', chance: 0.35, turns: [2, 3] }] }, cast: '{a}が、{t}の顔に、すみをぷしゅっとふきかけた！', anim: 'c12b_ink',
    desc: 'すみをふきかけて、1人にダメージ。目をくらませることがある。',
  },
  // ── うずしお魚人 ──
  m12b_mm_spear: {
    name: 'うずしおのやり', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、うずの中から飛び出して、{t}をやりでついた！', anim: 'c12b_spear',
    desc: 'うずの中から飛び出してついて、1人に大きなダメージ。',
  },
  m12b_mm_wave: {
    name: 'しおなみ', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [120, 134], thr: 99, element: 'ice' }, cast: '{a}が、やりをふって、冷たい波を起こした！', anim: 'c12b_wave',
    desc: '冷たい波で、敵みんなに氷のダメージ。',
  },
  // ── まき貝の番兵 ──
  m12b_cn_spin: {
    name: 'からまわりアタック', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、からごとぐるぐる回って、{t}にぶつかった！', anim: 'c12b_roll',
    desc: '回ってぶつかって、1人に大きなダメージ。',
  },
  m12b_cn_shell: {
    name: 'からにこもる', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、からの中に、すっぽりとこもった！', anim: 'c12b_shell',
    desc: 'からにこもって、自分の守りを上げる。',
  },
  // ── 真珠ゴーレム ──
  m12b_cr_punch: {
    name: '真珠パンチ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.45 }, cast: '{a}が、真珠のこぶしで、{t}をなぐった！', anim: 'c12b_punch',
    desc: 'かたいこぶしで、1人に大きなダメージ。',
  },
  m12b_cr_flash: {
    name: '真珠のかがやき', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [116, 130], thr: 99, element: 'light' }, { type: 'status', status: 'blind', chance: 0.12, turns: [2, 2] }] }, cast: '{a}の体の真珠が、ぴかーっと光った！', anim: 'c12b_flash',
    desc: '真珠の光で、敵みんなに光のダメージ。目をくらませることがある。',
  },
  // ── うずの歌姫 ──
  m12b_sr_bubble: {
    name: 'あわの矢', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', base: [250, 276], thr: 99, element: 'ice' }, cast: '{a}が、あわを矢のようにして、{t}に飛ばした！', anim: 'c12b_bubble',
    desc: 'あわの矢で、1人に氷のダメージ。',
  },
  m12b_sr_song: {
    name: 'うずの子守歌', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'status', status: 'sleep', chance: 0.15, turns: [1, 2] }, cast: '{a}が、ゆらゆらゆれる、不思議な歌を歌った…', anim: 'c12b_song',
    desc: '不思議な歌で、敵みんなをねむらせることがある。',
  },

  // ── 中ボス: ヌルリと ニュルリ ──
  m12w_bite: {
    name: 'ぬるぬるかみつき', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.2 }, cast: '{a}が、ぬるりとすべるように近づいて、{t}にかみついた！', anim: 'c12w_bite',
    desc: 'すべるように近づいてかみつき、1人にダメージ。',
  },
  m12w_coil: {
    name: 'しめつける', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.08 }, { type: 'debuff', stat: 'agi', mult: 0.8, chance: 0.5 }] }, cast: '{a}が、長い体で、{t}をぐるぐるまきにした！', anim: 'c12w_coil',
    desc: '長い体でしめつけて、1人にダメージ。素早さを下げることがある。',
  },
  m12w_tail: {
    name: 'しっぽうち', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.18 }, cast: '{a}が、しっぽをぶるんとしならせて、{t}を打った！', anim: 'c12w_tail',
    desc: 'しっぽで打って、1人にダメージ。',
  },
  m12w_glare: {
    name: 'あやしい目の光', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [460, 500], thr: 99, element: 'dark' }, cast: '{a}の目が、暗闇の中で、あやしく光った！', anim: 'c12w_glare',
    desc: 'あやしい目の光で、敵みんなに闇のダメージ。',
  },

  // ── 幕の ボス: 海の魔女ウズーラ（はじめ）──
  m12u_whip: {
    name: '触手のムチ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}「おだまり！」むらさきの触手が、{t}をびしっと打った！', anim: 'c12u_whip',
    desc: '触手で打って、1人にダメージ。',
  },
  m12u_dark: {
    name: 'くらい海の魔法', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [720, 780], thr: 99, element: 'dark' }, cast: '{a}が、つえを振り上げた！くらい海の水が、みんなを飲み込んだ！', anim: 'c12u_dark',
    desc: 'くらい海の水で、敵みんなに闇のダメージ。',
  },
  m12u_bubble: {
    name: 'あわのつぶて', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [960, 1040], thr: 99, element: 'ice' }, { type: 'status', status: 'blind', chance: 0.3, turns: [2, 3] }] }, cast: '{a}が、黒いあわを、{t}にぶつけた！', anim: 'c12u_bubble',
    desc: '黒いあわをぶつけて、1人に氷のダメージ。目をくらませることがある。',
  },
  // ── 幕の ボス: 大きく なった あと ──
  m12u_slam: {
    name: '触手たたきつけ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.65 }, cast: '{a}の大きな触手が、{t}を、どーんとたたきつけた！', anim: 'c12u_slam',
    desc: '大きな触手で、1人に大きなダメージ。',
  },
  m12u_wave: {
    name: '大波', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [750, 810], thr: 99, element: 'ice' }, cast: '{a}「海は、あたしのものさ！」大きな波が、ざっぱーんとおそいかかった！', anim: 'c12u_wave',
    desc: '大きな波で、敵みんなに氷のダメージ。',
  },
  m12u_whirl: {
    name: 'うずしお', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [680, 740], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.3 }] }, cast: '{a}が、つえをぐるぐる回した！足元に、大きなうずが起こった！', anim: 'c12u_whirl',
    desc: '大きなうずで、敵みんなに風のダメージ。素早さを下げることがある。',
  },
  // ── とくべつ ──
  [STEAL]: {
    name: '声をうばう', kind: 'monster', target: 'self',
    effect: { type: 'c12bSteal' }, cast: '', anim: 'c12u_steal',
    desc: '1人の声を、貝の首飾りに入れてしまう。声をうばわれた人は、呪文が使えない。',
  },
  [GLOW]: {
    name: 'あやしく光る', kind: 'monster', target: 'self',
    effect: { type: 'c12bGlow' }, cast: '', anim: 'c12u_glow',
    desc: '貝の首飾りが、あやしく光っている。何もしない。',
  },
};
