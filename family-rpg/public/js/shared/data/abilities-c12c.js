// 第4部 第1章 第3幕「水をためる国」の 魔物・バブルボーイ・ワイダムマシンの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（c12cTrap … あわで つつむ・c12cFloat … あわの 番〈何も しない〉）は shared/battle-c12c.js の c12cEffect
// desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
// anim は c12c_〜（ふつうの 魔物）・c12q_〜（バブルボーイ）・c12y_〜（ワイダムマシン）。client/render/battlefx-c12c.js
export const TRAP = 'm12q_trap';
export const FLOAT = 'm12q_float';
export const C12C_ABILITIES = {
  // ── ひでりガエル ──
  m12c_fr_tongue: {
    name: 'からからベロ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.35 }, cast: '{a}が、かわいた長いベロを、{t}にびしっとぶつけた！', anim: 'c12c_tongue',
    desc: 'かわいたベロをぶつけて、1人に大きなダメージ。',
  },
  m12c_fr_dust: {
    name: 'すなけむり', kind: 'monster', mp: 3, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'status', status: 'blind', chance: 0.12, turns: [2, 2] }] }, cast: '{a}が、かわいた地面を、どすんどすんとふみ鳴らした！', anim: 'c12c_dust',
    desc: '砂けむりで、敵みんなに風のダメージ。目をくらませることがある。',
  },
  // ── かれ谷ハゲタカ ──
  m12c_vu_claw: {
    name: 'つかみかかる', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、空からまいおりて、{t}にするどいつめでつかみかかった！', anim: 'c12c_claw',
    desc: '空からつかみかかって、1人に大きなダメージ。',
  },
  m12c_vu_wind: {
    name: 'からっ風', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, cast: '{a}が、大きな羽で、かわいた風を起こした！', anim: 'c12c_wind',
    desc: 'かわいた風で、敵みんなに風のダメージ。',
  },
  // ── ひからびウオ ──
  m12c_bf_bite: {
    name: 'ほねのキバ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、空中を泳いで、{t}にほねのキバでかみついた！', anim: 'c12c_bite',
    desc: 'ほねのキバでかみついて、1人に大きなダメージ。',
  },
  m12c_bf_curse: {
    name: 'のどがかわく', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [116, 130], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.2 }] }, cast: '{a}が「水…水をくれ…」と、うらめしそうにつぶやいた…', anim: 'c12c_curse',
    desc: 'うらめしい声で、敵みんなに闇のダメージ。素早さを下げることがある。',
  },
  // ── ダムの番兵ロボ ──
  m12c_gd_slash: {
    name: 'アームカッター', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.42 }, cast: '{a}が、うでのカッターを回して、{t}に切りかかった！', anim: 'c12c_slash',
    desc: 'うでのカッターで、1人に大きなダメージ。',
  },
  m12c_gd_guard: {
    name: 'てっぺきモード', kind: 'monster', mp: 3, target: 'self',
    effect: { type: 'buff', stat: 'def', mult: 1.3 }, cast: '{a}の目が、ピピッと光った！「ケイカイモード、オン。」', anim: 'c12c_guard',
    desc: '守りのモードになって、自分の守りを上げる。',
  },
  // ── ポンプカブト ──
  m12c_bt_horn: {
    name: 'ポンプづの', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、つのをふり回して、{t}にとっしんした！', anim: 'c12c_horn',
    desc: 'つので突進して、1人に大きなダメージ。',
  },
  m12c_bt_jet: {
    name: 'みずでっぽう', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'magic', base: [250, 276], thr: 99, element: 'water' }, cast: '{a}が、つのから、{t}に水をいきおいよくふき出した！', anim: 'c12c_jet',
    desc: 'いきおいのよい水で、1人に水のダメージ。',
  },
  // ── バルブグモ ──
  m12c_sp_bite: {
    name: 'さびたキバ', kind: 'monster', mp: 2, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.3 }, { type: 'status', status: 'poison', chance: 0.25, turns: [3, 4] }] }, cast: '{a}が、さびたキバで、{t}にかみついた！', anim: 'c12c_rust',
    desc: 'さびたキバでかみついて、1人にダメージ。毒にすることがある。',
  },
  m12c_sp_steam: {
    name: 'じょう気ふき出し', kind: 'monster', mp: 4, target: 'enemies',
    effect: { type: 'magic', base: [120, 134], thr: 99, element: 'fire' }, cast: '{a}の体のバルブが開いて、熱いじょう気が、シューッとふき出した！', anim: 'c12c_steam',
    desc: '熱いじょう気で、敵みんなに炎のダメージ。',
  },

  // ── 中ボス: バブルボーイ ──
  m12q_shot: {
    name: 'あわでっぽう', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'magic', base: [880, 950], thr: 99, element: 'water' }, cast: '{a}が、うでのホースから、{t}にあわのたまをうった！', anim: 'c12q_shot',
    desc: 'あわのたまをうって、1人に水のダメージ。',
  },
  m12q_rain: {
    name: 'あわの雨', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [670, 730], thr: 99, element: 'water' }, cast: '{a}「バブバブ～！」たくさんのあわが、雨のようにふってきた！', anim: 'c12q_rain',
    desc: 'あわの雨で、敵みんなに水のダメージ。',
  },
  m12q_kick: {
    name: 'ジャンプキック', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}が、ぴょーんと高く飛んで、{t}をけとばした！', anim: 'c12q_kick',
    desc: '高く飛んでけとばし、1人にダメージ。',
  },
  // ── 幕の ボス: ワイダムマシン（赤）──
  m12y_heat_arm: {
    name: 'ヒートアーム', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}の赤いうでが、真っ赤に焼けて、{t}をなぐりつけた！', anim: 'c12y_heat',
    desc: '焼けたうでで、1人にダメージ。',
  },
  m12y_heat_wave: {
    name: 'ねっぷう', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [720, 780], thr: 99, element: 'fire' }, cast: 'ワイダム「熱いじゃろう！」マシンから、ものすごい熱風がふき出した！', anim: 'c12y_wave',
    desc: '熱風で、敵みんなに炎のダメージ。',
  },
  // ── 青 ──
  m12y_cutter: {
    name: '水圧カッター', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}の青いうでから、ものすごいいきおいの水が、{t}をズバッと切った！', anim: 'c12y_cutter',
    desc: 'いきおいのよい水で切りつけて、1人にダメージ。',
  },
  m12y_flood: {
    name: 'だくりゅう', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [720, 780], thr: 99, element: 'water' }, cast: 'ワイダム「ダムの水をくらえ！」にごった水が、どどどーっとおしよせた！', anim: 'c12y_flood',
    desc: 'にごった水で、敵みんなに水のダメージ。',
  },
  // ── 黄 ──
  m12y_spark: {
    name: 'でんげきパンチ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}の黄色いうでが、バチバチ光って、{t}をなぐりつけた！', anim: 'c12y_spark',
    desc: '電気のこぶしで、1人にダメージ。',
  },
  m12y_thunder: {
    name: 'ほうでん', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [720, 780], thr: 99, element: 'bolt' }, cast: 'ワイダム「発電所も、わしのものじゃ！」マシンから、いなずまがほとばしった！', anim: 'c12y_thunder',
    desc: 'いなずまで、敵みんなに雷のダメージ。',
  },
  // ── どの 色も ──
  m12y_missile: {
    name: 'ワイダムミサイル', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'magic', base: [960, 1040], thr: 99, element: 'blast' }, cast: 'ワイダム「スイッチ、オン！」マシンの頭から、ミサイルが{t}めがけて飛んできた！', anim: 'c12y_missile',
    desc: 'ミサイルで、1人にばく発のダメージ。',
  },
  // ── とくべつ ──
  [TRAP]: {
    name: 'あわでつつむ', kind: 'monster', target: 'self',
    effect: { type: 'c12cTrap' }, cast: '', anim: 'c12q_trap',
    desc: '大きなあわで、1人をつつんでしまう。つつまれた人は、動けない。',
  },
  [FLOAT]: {
    name: 'ふわふわ', kind: 'monster', target: 'self',
    effect: { type: 'c12cFloat' }, cast: '', anim: 'c12q_float',
    desc: 'あわが、ふわふわういている。何もしない。',
  },
};
