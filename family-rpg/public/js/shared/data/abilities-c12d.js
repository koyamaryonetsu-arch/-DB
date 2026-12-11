// 第4部 第1章 第4幕「みなもとの約束」の 魔物・ポケットロボ・ガブリュウの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（c12dLean … 湖に 口を 近づける〈前ぶれ。攻撃 しない〉・c12dDrink … 湖の 水を 飲む・c12dCough … せきこむ〈何も しない〉）は shared/battle-c12d.js の c12dEffect
// ロボから 出て きた ポケット団（ムーサ・コージ・ニャンジ）は 第1幕の 技（abilities-c12a.js の m12m_・m12k_・m12n_）を そのまま 使う
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c12d_〜（ふつうの 魔物）・c12r_〜（ポケットロボ）・c12g_〜（ガブリュウ）。client/render/battlefx-c12d.js
export const LEAN = 'm12g_lean';
export const DRINK = 'm12g_drink';
export const COUGH = 'm12g_cough';
export const C12D_ABILITIES = {
  // ── たきうらコウモリ ──
  m12d_bt_fang: {
    name: 'しぶきのキバ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、水しぶきの中から、{t}にかみついた！', anim: 'c12d_fang',
    desc: '水しぶきにまぎれてかみつき、1人に大きなダメージ。',
  },
  m12d_bt_echo: {
    name: 'こだまの声', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'status', status: 'confuse', chance: 0.1, turns: [2, 2] }] }, cast: '{a}の声が、洞窟じゅうに、キィーンとひびいた！', anim: 'c12d_echo',
    desc: 'ひびく声で、敵みんなに風のダメージ。混乱させることがある。',
  },
  // ── こけむしゴーレム ──
  m12d_gl_punch: {
    name: 'こけのこぶし', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、こけだらけの大きなこぶしで、{t}をなぐった！', anim: 'c12d_punch',
    desc: '大きなこぶしで、1人に大きなダメージ。',
  },
  m12d_gl_moss: {
    name: 'こけのよろい', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}の体のこけが、もこもこと、ふくらんだ！', anim: 'c12d_moss',
    desc: 'こけをふくらませて、自分の守りを上げる。',
  },
  // ── いわしみずモグラ ──
  m12d_ml_claw: {
    name: 'ほりあなヅメ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、岩をほるツメで、{t}をひっかいた！', anim: 'c12d_claw',
    desc: '岩をほるツメで、1人に大きなダメージ。',
  },
  m12d_ml_spout: {
    name: 'わき水ふき出し', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', base: [250, 276], thr: 99, element: 'water' }, cast: '{a}が、地面をほると、{t}の足元から、水がふき出した！', anim: 'c12d_spout',
    desc: 'ふき出すわき水で、1人に水のダメージ。',
  },
  // ── みなもとぷるりん ──
  m12d_sl_bounce: {
    name: 'ぷるぷるアタック', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}が、ぷるんと、はずんで、{t}に体当たりした！', anim: 'c12d_bounce',
    desc: 'はずんで体当たりし、1人に大きなダメージ。',
  },
  m12d_sl_mist: {
    name: 'みずけむり', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'water' }, { type: 'status', status: 'blind', chance: 0.12, turns: [2, 2] }] }, cast: '{a}が、つめたい水のけむりを、ぶわっとはき出した！', anim: 'c12d_mist',
    desc: '水のけむりで、敵みんなに水のダメージ。目をくらませることがある。',
  },
  // ── みずうみガニ ──
  m12d_cr_pinch: {
    name: 'おおバサミ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、大きなハサミで、{t}をはさんだ！', anim: 'c12d_pinch',
    desc: '大きなハサミで、1人に大きなダメージ。',
  },
  m12d_cr_shell: {
    name: 'こうらにこもる', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}は、こうらに、ぎゅっと、体をしまいこんだ！', anim: 'c12d_shell',
    desc: 'こうらにこもって、自分の守りを上げる。',
  },
  // ── あおぬしウオ ──
  m12d_fs_bite: {
    name: 'ぬしのキバ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、水からとび上がって、{t}にかみついた！', anim: 'c12d_bite',
    desc: '水からとび上がってかみつき、1人に大きなダメージ。',
  },
  m12d_fs_splash: {
    name: 'みずはね', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [120, 134], thr: 99, element: 'water' }, cast: '{a}が、大きな尾びれで、湖の水を、ざっぱーんとはね上げた！', anim: 'c12d_splash',
    desc: 'はね上げた水で、敵みんなに水のダメージ。',
  },

  // ── 中ボス: ポケットロボ ──
  m12r_punch: {
    name: 'ロボパンチ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: 'ムーサ「いけーっ！」ロボの大きなうでが、ギギギッとのびて、{t}をなぐった！', anim: 'c12r_punch',
    desc: '大きなうでで、1人にダメージ。',
  },
  m12r_spin: {
    name: 'ぐるぐるアーム', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [720, 780], thr: 99, element: 'wind' }, cast: 'コージ「回れ、回れ～っ！」ロボのうでが、ぐるぐる回って、風を起こした！', anim: 'c12r_spin',
    desc: 'うでを回して、敵みんなに風のダメージ。',
  },
  m12r_bomb: {
    name: 'まどからばくだん', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [700, 760], thr: 99, element: 'blast' }, cast: 'ニャンジ「おまけだニャ！」ロボのまどから、ばくだんが、ぽいぽい飛んできた！', anim: 'c12r_bomb',
    desc: 'ロボのまどから爆弾を投げて、敵みんなにダメージ。',
  },

  // ── 幕の ボス: 水のみ竜 ガブリュウ ──
  m12g_bite: {
    name: 'かみつく', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.15 }, cast: '{a}が、大きな口をあけて、{t}にがぶりとかみついた！', anim: 'c12g_bite',
    desc: '大きな口でかみついて、1人にダメージ。',
  },
  m12g_tail: {
    name: 'しっぽではらう', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.05 }, cast: '{a}が、太いしっぽを、ぶうんとふって、{t}をはらった！', anim: 'c12g_tail',
    desc: '太いしっぽで、1人にダメージ。',
  },
  m12g_breath: {
    name: 'みずのいき', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [650, 700], thr: 99, element: 'water' }, cast: '{a}が、口から、いきおいよく水をはき出した！', anim: 'c12g_breath',
    desc: '口から水をはき出して、敵みんなに水のダメージ。',
  },
  m12g_wave: {
    name: 'おおなみ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [600, 650], thr: 99, element: 'water' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、湖の水面を、しっぽでたたいた！大きな波が、おしよせる！', anim: 'c12g_wave',
    desc: '大きな波で、敵みんなに水のダメージ。素早さを下げることがある。',
  },
  // ── とくべつ ──
  [LEAN]: {
    name: '湖に口を近づける', kind: 'monster', target: 'self',
    effect: { type: 'c12dLean' }, cast: '', anim: 'c12g_lean',
    desc: '湖の水に、口を近づける。つぎの番に、水を飲むつもりだ。',
  },
  [DRINK]: {
    name: '湖の水を飲む', kind: 'monster', target: 'self',
    effect: { type: 'c12dDrink' }, cast: '', anim: 'c12g_drink',
    desc: '湖の水を飲んで、HPを回復し、攻撃が強くなる。',
  },
  [COUGH]: {
    name: 'せきこむ', kind: 'monster', target: 'self',
    effect: { type: 'c12dCough' }, cast: '', anim: 'c12g_cough',
    desc: '水を飲みそこねて、せきこんでいる。何もしない。',
  },
};
