// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1。J2 の 6体）の ボスの 技（abilities.js で まぜる）。ほかの データを import しない
//
// ・どの ボスも しかけは 1つ（既存の しくみ … 手下を 呼ぶ・まぼろしの 分身・元気を 吸い取る・前ぶれと 止められる 大技・もぐる・反撃の 構え）。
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
    effect: { type: 'burrow', next: 'mjq_rail_burst', warnLines: ['線路の下の地面が、もこもことふくらんだ…！'] }, cast: '{a}は、線路の下の地面に、ずぼっともぐった！', anim: 'burrow',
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
};
