// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1。J2 の 6体・J3 の 4体）の ボスの 技（abilities.js で まぜる）。ほかの データを import しない
//
// ・どの ボスも しかけは 1つ（既存の しくみ … 手下を 呼ぶ・まぼろしの 分身・元気を 吸い取る・前ぶれと 止められる 大技・もぐる・反撃の 構え。
//   J3: よみがえりの 呪文〈telegraph の chant ＋ reviveAll〉・ゲージを へらす〈atbSet〉・ためて 守り下げ〈debuff〉・強くした 力を 消す〈dispel〉）。
//   文と 名前だけ その クエストに 合わせた
// ・呪文の ダメージは base（thr: 99 で 魔力に よらない）。Lv に 合わせた 強さは 戦いの ダメージの 倍率（data/jq-monsters.js の jqLvScale）
// ・desc は 1文めで 何を するか わかる ように（スマホの たて持ちは 1文めだけ 出る）
export const JQ_ABILITIES = {
  // ── 地方公務員: 夜歩きの大どろぼう（子分を 呼ぶ）──
  mjq_pol_kick: {
    name: 'どろぼうげり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}は、くるりと回って、{t}をけとばした！', anim: 'tackle',
    desc: '回しげりで、1人に大きなダメージ。',
  },
  mjq_pol_sack: {
    name: '袋回し', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.7 }, cast: '{a}は、重いふくろを、ぶんぶん振り回した！', anim: 'quake',
    desc: '重いふくろを振り回して、敵みんなにダメージ。',
  },
  mjq_pol_call: {
    name: '子分を呼ぶ', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'callHelp', species: 'jq_m_kobun', count: 2 }, cast: '{a}は、ピューッと口笛をふいた！', anim: 'none',
    desc: '口笛で、子分を2人呼ぶ。子分は、まとめてたおそう。',
  },
  // ── 小学生: いたずら大ザル（まぼろしの 分身）──
  mjq_kid_mirage: {
    name: '分身の術', kind: 'monster', target: 'self',
    effect: { type: 'mirage' }, cast: '{a}は、くるりと宙返りした！\nサルが、また3びきに増えた！', anim: 'none',
    desc: '分身の術で、3びきに増える。本物の足元にだけ、小さな影がある。',
  },
  mjq_kid_scratch: {
    name: 'ひっかき', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.3 }, cast: '{a}は、{t}を、キキッとひっかいた！', anim: 'slash_multi',
    desc: '長いつめで、1人をひっかく。',
  },
  mjq_kid_peel: {
    name: 'バナナの皮まき', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.6 }, cast: '{a}は、バナナの皮を、辺りいっぱいにまいた！\nみんな、つるりとすべった！', anim: 'hit_all',
    desc: 'バナナの皮をまいて、敵みんなを転ばせる。',
  },
  // ── 料理人: くいしんぼうの大モグラ（元気を 吸い取る）──
  mjq_cook_lid: {
    name: 'なべぶたアタック', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、大きななべぶたで、{t}をたたいた！\nガーン！', anim: 'slash_heavy',
    desc: 'なべぶたで、1人に大きなダメージ。',
  },
  mjq_cook_eat: {
    name: 'つまみ食い', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'drainHp', mult: 1.3 }, cast: '{a}は、{t}の元気を、もぐもぐと食べてしまった！', anim: 'a7_drain',
    desc: '1人の元気を食べて、自分のHPを回復する。',
  },
  mjq_cook_dig: {
    name: '土けむり', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.65 }, cast: '{a}は、ものすごい速さで、地面を掘り返した！', anim: 'quake',
    desc: '土を掘り返して、敵みんなにダメージ。',
  },
  // ── プロ野球選手: 魔物チームの大ガエル（前ぶれの 魔球。大きな ダメージで 止められる）──
  mjq_ball_bat: {
    name: 'フルスイング', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、大きなバットを、{t}に向かってフルスイング！', anim: 'bat_swing',
    desc: 'バットを振り回して、1人に大きなダメージ。',
  },
  mjq_ball_liner: {
    name: 'ライナーの打球', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.7 }, cast: 'カキーン！{a}の打球が、ものすごい速さで飛んできた！', anim: 'ball',
    desc: '強い打球で、敵みんなにダメージ。',
  },
  mjq_ball_windup: {
    name: '魔球の構え', kind: 'monster', target: 'self',
    effect: { type: 'telegraph', next: 'mjq_ball_magic', chant: 0.1, windup: 45 }, cast: '{a}は、片足を高く上げて、大きくふりかぶった…！', anim: 'charge',
    desc: '大きくふりかぶって、次の番に大魔球を投げる。それまでに大きなダメージを与えれば、止められる。',
  },
  mjq_ball_magic: {
    name: '大魔球', kind: 'monster', target: 'enemies',
    effect: { type: 'phys', mult: 1.35, ignoreDef: 0.3 }, cast: '{a}の大魔球！\nうなりを上げるボールが、みんなに向かって分かれて飛んできた！', anim: 'ball',
    desc: '分かれて飛ぶ魔球で、敵みんなにとても大きなダメージ。',
  },
  // ── 鉄道員: トロッコ線の大ネズミ（地面に もぐる）──
  mjq_rail_bite: {
    name: '大きな前歯', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、大きな前歯で、{t}にかみついた！', anim: 'slash_heavy',
    desc: '大きな前歯で、1人にかみつく。',
  },
  mjq_rail_tail: {
    name: 'しっぽの鞭', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.65 }, cast: '{a}は、長いしっぽを、びゅんびゅん振り回した！', anim: 'hit_all',
    desc: 'しっぽを振り回して、敵みんなにダメージ。',
  },
  mjq_rail_dig: {
    name: '線路の下にもぐる', kind: 'monster', target: 'self',
    effect: { type: 'burrow', next: 'mjq_rail_burst', place: 'ground', warnLines: ['線路の下の地面が、もこもことふくらんだ…！'] }, cast: '{a}は、線路の下の地面に、ずぼっともぐった！', anim: 'burrow',
    desc: '地面にもぐる。次の番まで、攻撃が届かない。地面がふくらんだら、飛び出してくる。',
  },
  mjq_rail_burst: {
    name: '飛び出し体当たり', kind: 'monster', target: 'enemies',
    effect: { type: 'phys', mult: 1.35, ignoreDef: 0.3 }, cast: '{a}が、地面の下から、ものすごいいきおいで飛び出した！', anim: 'whale_jump',
    desc: '地面の下から飛び出して、敵みんなにとても大きなダメージ。身を守ると半分になる。',
  },
  // ── アイドル: 光をぬすむかげの歌い手（反撃の 構え）──
  mjq_idol_note: {
    name: '黒い音符', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'magic', element: 'dark', base: [100, 116], thr: 99 }, cast: '{a}の口から、黒い音符が飛び出して、{t}を包んだ！', anim: 'dark_slash',
    desc: '黒い音符で、1人に闇のダメージ。',
  },
  mjq_idol_chorus: {
    name: '影の合唱', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'dark', base: [50, 60], thr: 99 }, cast: '{a}の歌声が、ひびきわたった！\n町じゅうの影が、一斉に歌い出した！', anim: 'breath',
    desc: '影の歌で、敵みんなに闇のダメージ。',
  },
  mjq_idol_stance: {
    name: '歌い返しの構え', kind: 'monster', target: 'self',
    effect: { type: 'stance', stance: 'counter', mult: 1.6, ignoreDef: 0.2 }, cast: '{a}は、マイクを構えて、じっとこちらを見ている…！', anim: 'guard',
    desc: 'マイクを構えて、反撃の構え。次の番まで、物理で攻撃してきた相手に、歌い返す。',
  },
  // ═════ 3回目の 4体（J3）═════
  // ── 遊び人: いたずらジョーカー（よみがえりの シャッフル。前ぶれの 間に 大きな ダメージで 止められる）──
  mjq_jest_card: {
    name: 'トランプ手裏剣', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.4 }, cast: '{a}は、トランプを、シュシュッと{t}に投げつけた！', anim: 'slash_multi',
    desc: 'トランプを投げて、1人に大きなダメージ。',
  },
  mjq_jest_juggle: {
    name: 'ボールのお手玉', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.7 }, cast: '{a}は、たくさんのボールを、ぽんぽんお手玉して、投げつけてきた！', anim: 'hit_all',
    desc: 'お手玉のボールで、敵みんなにダメージ。',
  },
  mjq_jest_shuffle_charge: {
    name: 'シャッフルの構え', kind: 'monster', target: 'self',
    effect: { type: 'telegraph', next: 'mjq_jest_shuffle', chant: 0.1, windup: 45 }, cast: '{a}は、トランプの山を、パラパラとシャッフルし始めた…！', anim: 'charge',
    desc: 'トランプをシャッフルして、次の番に、倒れた兵をよみがえらせる。それまでに大きなダメージを与えれば、止められる。',
  },
  mjq_jest_shuffle: {
    name: 'よみがえりのシャッフル', kind: 'monster', target: 'self',
    effect: { type: 'reviveAll', species: 'jq_m_card', hpRatio: 1 }, cast: '{a}のシャッフル！\nトランプの山から、倒れた兵が、ぴょんと飛び出した！', anim: 'revive',
    desc: '倒れたトランプの兵を、みんな生き返らせる。',
  },
  mjq_jest_cut: {
    name: 'カードの刃', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.2 }, cast: '{a}は、カードのふちで、{t}を切りつけた！', anim: 'slash_fast',
    desc: 'カードのふちで、1人を切りつける。',
  },
  // ── ゲーマー: ピコピコ大魔王（ポーズボタン … みんなの 行動の ゲージを へらす）──
  mjq_game_stomp: {
    name: 'ふみつけジャンプ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.5 }, cast: '{a}は、ピョーンと高くとんで、{t}をふみつけた！', anim: 'whale_jump',
    desc: '高くとんで、1人をふみつける。',
  },
  mjq_game_fire: {
    name: 'ドットの炎', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'fire', base: [50, 60], thr: 99 }, cast: '{a}は、四角い炎を、ボッボッと吐き出した！', anim: 'fire_wave',
    desc: '四角い炎をはいて、敵みんなに炎のダメージ。',
  },
  mjq_game_pause: {
    name: 'ポーズボタン', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'atbSet', sub: 60, chance: 0.75, msg: '{t}は、ぴたっと止まってしまった！', failMsg: '{t}は、止まらなかった！' },
    cast: '{a}の、ポーズボタン！ポチッ！\n画面が、ぴたっと止まった！', anim: 'void',
    desc: 'ポーズボタンをおして、敵みんなの動きを、しばらく止める。',
  },
  // ── おかん: すみはきの大イカ（すみを ためて → 大しぶきで 守り下げ）──
  mjq_okan_leg: {
    name: 'イカの足ビンタ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 1.45 }, cast: '{a}は、長い足で、{t}をビターンとたたいた！', anim: 'slash_heavy',
    desc: '長い足で、1人に大きなダメージ。',
  },
  mjq_okan_wrap: {
    name: '足のうず巻き', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.65 }, cast: '{a}は、10本の足を、ぐるぐる振り回した！', anim: 'hit_all',
    desc: '10本の足を振り回して、敵みんなにダメージ。',
  },
  mjq_okan_ink: {
    name: 'すみをためる', kind: 'monster', target: 'self',
    effect: { type: 'telegraph', next: 'mjq_okan_splash' }, cast: '{a}は、体をぷくーっとふくらませて、すみをためこんだ…！', anim: 'charge',
    desc: 'すみをためこんで、次の番に、すみの大しぶきをはく。',
  },
  mjq_okan_splash: {
    name: 'すみの大しぶき', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.95 }, { type: 'debuff', stat: 'def', mult: 0.7, dur: 40, chance: 0.9 }] },
    cast: '{a}の、すみの大しぶき！\n辺りが、真っ黒になった！', anim: 'breath',
    desc: 'すみをはいて、敵みんなにダメージ。守りも下がる。',
  },
  // ── 僧侶: ねむれぬ墓のがいこつ王（王の呪い … ミイラの王の 物に ダメージを 足した 物。前ぶれの ある 大技らしく。第135回 F6）──
  mjq_pri_curse_charge: {
    name: '王の呪いの前触れ', kind: 'monster', mp: 0, target: 'self',
    effect: { type: 'telegraph', next: 'mjq_pri_curse' }, cast: '{a}の目が、あやしく光り始めた…！\n周りに、黒いもやがうずをまいている…！', anim: 'charge',
    desc: '次の番に「王の呪い」。身を守って、備えよう。',
  },
  mjq_pri_curse: {
    name: '王の呪い', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1, element: 'dark' }, { type: 'status', status: 'poison', chance: 0.65, quiet: true, also: { status: 'blind', chance: 0.45, turns: [2, 3], quiet: true } }] },
    cast: '{a}の「王の呪い」！\n黒いもやが、みんなを包み込んだ！', anim: 'dark1',
    desc: '黒いもやで、敵みんなにダメージ。毒とマヌーサにすることもある。',
  },
  // ── 気象予報士: あらし雲の大入道（大つむじ風 … 強くした 力を 吹き飛ばす）──
  mjq_kishou_bolt: {
    name: 'いなずま', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'magic', element: 'bolt', base: [100, 116], thr: 99 }, cast: '{a}の体が光って、{t}に、稲妻が落ちた！', anim: 'bolt2',
    desc: '稲妻を落として、1人に雷のダメージ。',
  },
  mjq_kishou_rain: {
    name: '大つぶのひょう', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', element: 'ice', base: [50, 60], thr: 99 }, cast: '{a}の雲から、大つぶのひょうが、ばらばらとふってきた！', anim: 'ice2',
    desc: 'ひょうをふらせて、敵みんなに氷のダメージ。',
  },
  mjq_kishou_gust: {
    name: '大つむじ風', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', element: 'wind', base: [55, 65], thr: 99 }, { type: 'dispel', quiet: true }] },
    cast: '{a}は、ほっぺたをふくらませて、ごうっと息をふいた！\n大つむじ風だ！', anim: 'wind2',
    desc: '大つむじ風で、敵みんなに風のダメージ。強くした力も、吹き飛ばしてしまう。',
  },
};
