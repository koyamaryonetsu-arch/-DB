// 第4部 第3章 第3幕「四つのほしがり」の 魔物・ほしがり 4たいの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c14c.js の c14cEffect）: c14cTell … 前ぶれ（攻撃 しない）・c14cCalm … うまく 返して もらえた（攻撃 しない・すきだらけ）・c14cBad … しくじった 時の 大きい 攻撃
// 絵は ぜんぶ client/render/skfx-m6.js
export const TELL = { look: 'm14h_w_look', hide: 'm14h_b_hide', dark: 'm14h_l_dark', blame: 'm14h_f_blame' };
export const BAD = { look: 'm14h_w_flood', hide: 'm14h_b_boo', dark: 'm14h_l_night', blame: 'm14h_f_storm' };
export const CALM = 'm14h_calm';
const M = { kind: 'monster', mp: 0 };
const one = (name, mult, cast, anim, desc) => ({ name, ...M, target: 'enemy', effect: { type: 'phys', mult }, cast, anim, desc });
const all = (name, base, element, cast, anim, desc) => ({ name, ...M, target: 'enemies', effect: { type: 'magic', base, thr: 99, element }, cast, anim, desc });
const tell = (name, desc) => ({ name, ...M, target: 'self', effect: { type: 'c14cTell' }, cast: '', anim: 'charge', desc });
const bad = (name, target, anim, desc) => ({ name, ...M, target, effect: { type: 'c14cBad' }, cast: '', anim, desc });

export const C14C_ABILITIES = {
  // ── そこぬけバケツ ──
  m14_bk_splash: {
    name: 'ザバーッとひとくみ', kana: 'ざばーっとひとくみ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'magic', base: [176, 196], thr: 99, element: 'water' }, cast: '{a}が、体いっぱいの水を、{t}にザバーッ！…半分は、足もとにこぼれた。', anim: 'ice2',
    desc: 'くんだ水を勢いよくかけて、1体に大きな水のダメージ。',
  },
  m14_bk_spin: {
    name: 'ぐるぐるしぶき', kana: 'ぐるぐるしぶき', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'water' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、取っ手を軸に、ぐるぐる回り出した！しぶきが飛び散る！', anim: 'wind_petal',
    desc: 'ぐるぐる回ってしぶきを飛ばし、敵みんなに水のダメージ。力を下げることがある。',
  },
  // ── カチコチパン ──
  m14_pn_roll: {
    name: 'カチコチころがり', kana: 'かちこちころがり', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.45, idn: { recoil: 'slow' } }, cast: 'ゴロゴロゴロ…ゴツンッ！{a}が、{t}に体当たり！', anim: 'smash',
    desc: '石のように固い体で転がって、1体に大きなダメージ。止まるのに、少し時間がかかる。',
  },
  m14_pn_flour: {
    name: '粉まみれ', kana: 'こなまみれ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.62 }, { type: 'status', status: 'blind', chance: 0.3, turns: [2, 3] }] }, cast: 'ぱふっ！{a}が体をたたくと、真っ白な粉が、もうもうとまい上がった！', anim: 'void',
    desc: '粉をまい上げて、敵みんなにダメージ。目が見えにくくなることがある。',
  },
  // ── ねぼけランタン ──
  m14_ln_spark: {
    name: '寝ぼけ火花', kana: 'ねぼけひばな', kind: 'monster', mp: 7, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [92, 104], thr: 99, element: 'fire' }, { type: 'magic', base: [92, 104], thr: 99, element: 'light' }] }, cast: '「むにゃ…もえろ…」{a}から、寝言といっしょに、火花が飛び出した！', anim: 'fire2',
    desc: '寝言といっしょに火花を飛ばして、1体に炎と光のダメージ。',
  },
  m14_ln_glow: {
    name: 'ぽっと明かり', kana: 'ぽっとあかり', kind: 'monster', mp: 10, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [88, 104], thr: 75 }, { type: 'buff', stat: 'mag', mult: 1.15, dur: 26 }] }, cast: '{a}の中に、ぽっと小さな火がともった。みんなの顔が、明るくなる！', anim: 'heal1',
    desc: '小さな火をともして、味方みんなのHPを回復する。魔力も少し上がる。',
  },
  // ── いとぎれダコ ──
  m14_kt_dive: {
    name: 'まっさか落とし', kana: 'まっさかおとし', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.3, critBonus: 0.14 }, cast: 'ひゅーーーっ！{a}が、{t}めがけて、まっすぐ落ちてきた！', anim: 'slash_heavy',
    desc: '高い空から急降下して、1体に大きなダメージ。会心が出やすい。',
  },
  m14_kt_whirl: {
    name: 'しっぽつむじ風', kana: 'しっぽつむじかぜ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [112, 126], thr: 99, element: 'wind' }, { type: 'atbSet', sub: 15, chance: 0.3, msg: '{t}は、目が回って、動きが止まった！', failMsg: '{t}は、ふみとどまった！' }] }, cast: '{a}が、長いしっぽをふり回して、つむじ風を起こした！', anim: 'wind_petal',
    desc: 'しっぽで風を起こして、敵みんなに風のダメージ。次の番を、遅らせることがある。',
  },

  // ── 水がめのほしがり ──
  m14h_w_throw: one('水玉投げ', 0.39, '{a}が、水がめから、大きな水玉を、{t}に投げつけた！', 'smash', '重い水玉を投げて、1人にダメージ。'),
  m14h_w_wave: all('あふれる水', [236, 258], 'water', '{a}の水がめから、水が、どっとあふれ出した！', 'ice2', '水がめの水をあふれさせて、敵みんなに水のダメージ。'),
  [TELL.look]: tell('見て！', '水がめを高く上げて、見てほしがる。だれかが防御して見てあげると、よろこんで、すきだらけになる。'),
  [BAD.look]: bad('なみだの大水', 'enemies', 'ice2', 'だれにも見てもらえずに、大水を流す。敵みんなに大きなダメージ。'),
  // ── 荷車のほしがり ──
  m14h_b_cart: one('荷車つっこみ', 0.39, 'ガラガラガラッ！{a}が、荷車ごと、{t}につっこんできた！', 'smash', '荷車ごとぶつかって、1人にダメージ。'),
  m14h_b_straw: all('わらぼこり', [236, 258], 'wind', '{a}が、荷車のわらを、ばさばさとまき上げた！', 'wind_petal', 'わらをまき上げて、敵みんなに風のダメージ。'),
  [TELL.hide]: tell('かくれる', '荷車の中にかくれる。全体にきく技で見つかると、転がり出て、すきだらけになる。なぐるだけでも、何回かで出てくる。'),
  [BAD.hide]: bad('ばあっ！', 'enemies', 'quake', '荷車から急に飛び出して、敵みんなに大きなダメージ。'),
  // ── ランプのほしがり ──
  m14h_l_hand: one('黒いつめ', 0.39, '{a}の長いつめが、{t}を引っかいた！', 'slash_heavy', '長いつめで引っかいて、1人にダメージ。'),
  m14h_l_smoke: all('黒いけむり', [236, 258], 'dark', '消えたランプから、黒いけむりが、もくもくと出てきた！', 'void', '黒いけむりで包んで、敵みんなに闇のダメージ。'),
  [TELL.dark]: tell('明かりが消える', 'まわりを真っ暗にする。火・雷・光の技か、スピカの光で明るくすると、ひるんで、すきだらけになる。'),
  [BAD.dark]: bad('暗がりの手', 'enemies', 'void', '真っ暗な中から、たくさんの手をのばす。敵みんなに大きなダメージ。その後、明るさがもどる。'),
  // ── 風車のほしがり ──
  m14h_f_blade: one('折れた羽根', 0.39, '{a}が、折れた風車の羽根を、{t}にびゅんと投げた！', 'slash_heavy', '風車の羽根を投げて、1人にダメージ。'),
  m14h_f_gust: all('からっ風', [236, 258], 'wind', '{a}の風車が、ギシギシと回って、冷たい風がふきあれた！', 'wind_petal', '冷たい風をふかせて、敵みんなに風のダメージ。'),
  [TELL.blame]: tell('指さし', '1人を指さして、「せいだ！」とせめる。その人が防御するか、仲間が守りの技でかばうと、しずかになる。'),
  [BAD.blame]: bad('せめる嵐', 'enemies', 'wind_petal', '指さした1人を、嵐でふき飛ばす。その人に、とても大きなダメージ。周りの人にも、少しダメージ。'),
  // ── 4たい とも ──
  [CALM]: { name: 'しずまる', ...M, target: 'self', effect: { type: 'c14cCalm' }, cast: '', anim: 'charge', desc: '気もちを受け止めてもらって、しずかになる。攻撃してこない。すきだらけ。' },
};
