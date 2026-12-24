// 第4部 第3章 第4幕「わけあう日」の 魔物・大きなほしがりの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c14d.js の c14dEffect）:
//   c14dWord … 四つの 言葉の 1つ（前ぶれ。攻撃 しない。絵は 第3幕の 前ぶれ … ev.fxAs）・c14dHush … 返して もらえた 番（攻撃 しない・すきだらけ）・c14dCry … 返して もらえなかった 番の 大きい 攻撃
//   c14dQuiet … 静かに 見て いる（わける 番）・c14dShare … 命令「わける」（1人 1回）
// 絵は client/render/skfx-m7.js（言葉の 絵は skfx-m6.js）
export const WORD = 'm14b_word', HUSH = 'm14b_hush', CRY = 'm14b_cry', QUIET = 'm14b_quiet', SHARE = 'm14b_share';
const M = { kind: 'monster', mp: 0 };

export const C14D_ABILITIES = {
  // ── よろよろタワー ──
  m14_tw_lean: {
    name: 'たおれこみ', kana: 'たおれこみ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.46, idn: { recoil: 'slow' } }, cast: 'よろ、よろ、よろ…ガッシャーン！{a}が、{t}の上に倒れこんだ！', anim: 'smash',
    desc: '重なったお皿ごと倒れこんで、1体に大きなダメージ。重ね直すのに、少し時間がかかる。',
  },
  m14_tw_spin: {
    name: 'お皿くるくる', kana: 'おさらくるくる', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.84 }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.28 }] }, cast: '{a}の上のお皿が、くるくる回って、飛んでいった！', anim: 'slash_heavy',
    desc: 'お皿を回しながら飛ばして、敵みんなにダメージ。守りを下げることがある。',
  },
  // ── ひらりページ ──
  m14_pg_slash: {
    name: 'ひとひら斬り', kana: 'ひとひらぎり', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 0.7, hits: 2, critBonus: 0.1 }, cast: 'ひらり…ひらり。{a}が、{t}の横を、すりぬけた！', anim: 'slash_heavy',
    desc: '紙のふちで、行きと帰りの2回切る。会心が、少し出やすい。',
  },
  m14_pg_flock: {
    name: '紙の鳥の群れ', kana: 'かみのとりのむれ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [112, 126], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.28 }] }, cast: '{a}が、羽をふると、紙の鳥が、いっせいに飛び立った！', anim: 'wind_petal',
    desc: '紙の鳥をたくさん飛ばして、敵みんなに風のダメージ。素早さを下げることがある。',
  },
  // ── まちぼうけイス ──
  m14_ch_kick: {
    name: '四本足キック', kana: 'よんほんあしきっく', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.37, hits: 4 }, cast: 'パカラッ、パカラッ！{a}が、4本の足で、{t}を順番にけとばした！', anim: 'punch',
    desc: '4本の足で走ってきて、1体を4回けとばす。',
  },
  m14_ch_sit: {
    name: 'さあ、座って！', kana: 'さあすわって', kind: 'monster', mp: 9, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [84, 100], thr: 75 }, { type: 'buff', stat: 'def', mult: 1.18, dur: 26 }] }, cast: '{a}が、うれしそうに、いすをならべた！「さあ、どうぞ！」', anim: 'heal1',
    desc: 'みんなにいすをすすめて、味方みんなのHPを回復する。守りも少し上がる。',
  },
  // ── もやもやっ子 ──
  m14_my_hug: {
    name: 'もやもやだっこ', kana: 'もやもやだっこ', kind: 'monster', mp: 7, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [180, 200], thr: 99, element: 'dark' }, { type: 'status', status: 'confuse', chance: 0.2, turns: [1, 2] }] }, cast: '「だっこ…」{a}が、{t}に、ぎゅうっとだきついた！', anim: 'void',
    desc: 'もやの体でだきついて、1体に大きな闇のダメージ。混乱させることがある。',
  },
  m14_my_lamp: {
    name: 'おなかの灯り', kana: 'おなかのあかり', kind: 'monster', mp: 10, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [92, 108], thr: 75 }, { type: 'regen', base: [22, 28], thr: 70, dur: 18 }] }, cast: '{a}のおなかの灯りが、ぽうっと大きくなった。みんなを、あたためる！', anim: 'heal1',
    desc: 'おなかの灯りで、味方みんなのHPを回復する。しばらく、少しずつ回復する。',
  },

  // ── 大きなほしがり ──
  m14b_hand: { name: 'ほしがる手', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.36 }, cast: '「ほしい！」{a}の大きな手が、{t}の上に、ずしんと下りてきた！', anim: 'smash', desc: '大きな手をのばして、1人にダメージ。' },
  m14b_sigh: { name: '大きなため息', ...M, target: 'enemies', effect: { type: 'magic', base: [236, 258], thr: 99, element: 'wind' }, cast: '「はあ………」{a}のため息が、部屋じゅうにふきあれた！', anim: 'wind_petal', desc: '大きなため息をついて、敵みんなに風のダメージ。' },
  m14b_belly: { name: 'おなかの音', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.26 }, cast: 'ぐうううう～～っ！{a}のおなかの音で、ゆかの大皿が、はね上がった！', anim: 'quake', desc: 'とても大きなおなかの音で、敵みんなにダメージ。' },
  [WORD]: { name: '小さな声', ...M, target: 'self', effect: { type: 'c14dWord' }, cast: '', anim: 'charge', desc: '大きな声にまざった、小さな言葉。四つの国で覚えた返し方で、返してあげよう。' },
  [HUSH]: { name: 'しずまる', ...M, target: 'self', effect: { type: 'c14dHush' }, cast: '', anim: 'charge', desc: '言葉を受け止めてもらって、少し静かになる。攻撃してこない。すきだらけ。' },
  [CRY]: { name: '届かない声', ...M, target: 'enemies', effect: { type: 'c14dCry' }, cast: '', anim: 'void', desc: '言葉を返してもらえずに、泣きさけぶ。敵みんなに大きなダメージ。' },
  [QUIET]: { name: '静かに見ている', ...M, target: 'self', effect: { type: 'c14dQuiet' }, cast: '', anim: 'charge', desc: '大皿を、静かに見ている。もう、おそってこない。' },
  // だれでも（わける 番に）。cmdOnly … コマンドの いちばん 上に 出る（client/battle-c14d.js）
  [SHARE]: { name: 'わける', kana: 'わける', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c14dShare' }, cast: '', anim: 'charge', desc: '自分の一品を、大皿にのせて、わけてあげる。1人1回。' },
};
