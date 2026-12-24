// 第5部 第1章 第2幕「草の海」の 魔物・オオツバサ・ドスンの 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c15b.js の c15bEffect）:
//   c15bRise … 舞い上がる（前ぶれ）・c15bDive … 急降下・c15bTired … 息切れ・c15bShout … 命令「声を出す」
//   c15bBall … 丸まる（前ぶれ）・c15bRock … ぐらぐら（前ぶれ）・c15bRoll … 転がる・c15bDizzy … 目を 回して いる
// 絵は ぜんぶ client/render/skfx-m9.js
export const RISE = 'm15w_rise', DIVE = 'm15w_dive', TIRED = 'm15w_tired', SHOUT = 'm15w_shout';
export const BALL = 'm15d_ball', ROCK = 'm15d_rock', ROLL = 'm15d_roll', DIZZY_B = 'm15d_dizzy';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });

export const C15B_ABILITIES = {
  // ── スタコラドリ ──
  m15_os_peck: {
    name: 'せかせかつつき', kana: 'せかせかつつき', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 0.5, hits: 3 }, cast: 'ツンツンツンッ！{a}が、足踏みしながら、{t}を3回つついた！', anim: 'slash_multi',
    desc: 'せかせかと、1体を3回つつく。',
  },
  m15_os_dust: {
    name: 'スタコラ大急ぎ', kana: 'すたこらおおいそぎ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.62 }, { type: 'status', status: 'blind', chance: 0.3, turns: [2, 3] }] }, cast: 'スタコラスタコラ！{a}が、行ったり来たりして、砂ぼこりが舞い上がった！', anim: 'quake',
    desc: '行ったり来たり走り回って、敵みんなにダメージ。目が見えにくくなることがある。',
  },
  // ── カクレンボウ ──
  m15_lz_tongue: {
    name: 'びよーんとベロ', kana: 'びよーんとべろ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.2 }, { type: 'atbSet', sub: 20, chance: 0.4, msg: '{t}は、べたべたして、動きが止まった！', failMsg: '{t}は、ベロをふりほどいた！' }] }, cast: '草の中から、長いベロが、びよーん！{t}に、ぺたっとくっついた！', anim: 'whip',
    desc: '長いベロで、1体にダメージ。次の番が遅れることがある。',
  },
  m15_lz_boo: {
    name: 'ここだよ！', kana: 'ここだよ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.6 }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.3 }] }, cast: '…がさっ。「ここだよ！」{a}が、いきなり飛び出した！', anim: 'void',
    desc: 'かくれた所から飛び出して、敵みんなをおどかす。力を下げることがある。',
  },
  // ── ハナセオイ ──
  m15_fl_storm: {
    name: '花吹雪くしゃみ', kana: 'はなふぶきくしゃみ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, { type: 'status', status: 'sleep', chance: 0.18, turns: [1, 2] }] }, cast: 'は…は…はーっくしょん！{a}の背中から、花びらが、一斉に飛び散った！', anim: 'wind_petal',
    desc: '大きなくしゃみで、敵みんなに風のダメージ。花粉で、ねむくなることがある。',
  },
  m15_fl_nap: {
    name: '花畑で一休み', kana: 'はなばたけでひとやすみ', kind: 'monster', mp: 10, target: 'allies', role: 'heal',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [94, 110], thr: 75 }, { type: 'buff', stat: 'def', mult: 1.12, dur: 26 }] }, cast: '{a}がしゃがむと、足元に、花畑が広がった。みんなで、一休み。', anim: 'heal1',
    desc: '花畑を広げて、味方みんなのHPを回復する。守りも、少し上がる。',
  },
  // ── モグモグラン ──
  m15_ml_upper: {
    name: 'もぐもぐアッパー', kana: 'もぐもぐあっぱー', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.35 }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.3 }] }, cast: 'ずずず…ぼこーんっ！{t}の足元から、{a}が飛び出した！', anim: 'smash',
    desc: '土の中から飛び出して、1体に大きなダメージ。守りを下げることがある。',
  },
  m15_ml_spit: {
    name: 'ほっぺの連射', kana: 'ほっぺのれんしゃ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'phys', mult: 0.7 }, cast: 'ぷぷぷぷぷっ！{a}が、ほっぺの木の実を、いっぺんに飛ばした！…少し、もったいなさそうだ。', anim: 'smash',
    desc: 'ほっぺにためた木の実を飛ばして、敵みんなにダメージ。',
  },
  // ── ワタゲマル ──
  m15_wt_trip: {
    name: '綿毛の旅立ち', kana: 'わたげのたびだち', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'light' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.3 }] }, cast: '「いってらっしゃい！」{a}の綿毛が、ふわふわと旅立った！ぱちぱちっ！', anim: 'wind_petal',
    desc: '光る綿毛を飛ばして、敵みんなに光のダメージ。素早さを下げることがある。',
  },
  m15_wt_soft: {
    name: 'ふわふわクッション', kana: 'ふわふわくっしょん', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.25, dur: 28 }, { type: 'heal', base: [40, 48], thr: 75 }] }, cast: '{a}が、ぽんぽんはねると、足元が、ふわふわの綿毛になった！', anim: 'buff',
    desc: '綿毛のクッションで、味方みんなの守りを上げる。HPも、少し回復する。',
  },
  // ── スケルトンボ ──
  m15_tn_cut: {
    name: 'すれちがい斬り', kana: 'すれちがいぎり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.72, hits: 2, critBonus: 0.08 }, cast: 'ぴたっ…すいーっ！{a}が、{t}の横を、行きと帰りで2回通り過ぎた！', anim: 'slash_multi',
    desc: '行きと帰りで、1体を2回切る。会心が、少し出やすい。',
  },
  m15_tn_prism: {
    name: 'しずくのプリズム', kana: 'しずくのぷりずむ', kind: 'monster', mp: 9, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [196, 218], thr: 99, element: 'light' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.3 }] }, cast: '{a}の羽を通った光が、七色になって、{t}に集まった！', anim: 'holy',
    desc: '透き通った羽で光を集めて、1体に大きな光のダメージ。守りを下げることがある。',
  },

  // ── 風切りのオオツバサ ──
  m15w_beak: { name: '大きなくちばし', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: '{a}の、やりのようなくちばしが、{t}をつついた！', anim: 'slash_heavy', desc: '長いくちばしで、1人にダメージ。' },
  m15w_gust: { name: '風切りの嵐', ...M, target: 'enemies', effect: { type: 'magic', base: [226, 248], thr: 99, element: 'wind' }, cast: 'ゴオオオッ！{a}が、大きな翼で、嵐を起こした！', anim: 'wind_petal', desc: '大きな翼で風を起こして、敵みんなに風のダメージ。' },
  m15w_cry: { name: '岩山のさけび', ...M, target: 'enemies', effect: { type: 'multi', parts: [{ type: 'magic', base: [150, 166], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.3 }] }, cast: 'ギャアアアーッ！{a}の声が、岩山にひびきわたった！', anim: 'void', desc: '大きな声で、敵みんなにダメージ。力を下げることがある。' },
  [RISE]: me('舞い上がる', 'c15bRise', '空高く舞い上がる。影の下の人が、次にねらわれる。影の人が身を守るか、2人で「声を出す」と、びっくりさせられる。'),
  [DIVE]: { name: '急降下', ...M, target: 'enemy', effect: { type: 'c15bDive' }, cast: '', anim: 'gigabreak', desc: '影の下の人めがけて、真っ直ぐ落ちてくる。とても大きなダメージ。身を守れば、くちばしが地面にささる。' },
  [TIRED]: me('息切れ', 'c15bTired', '地面に下りて、はあはあと息を切らしている。攻撃してこない。今が攻めどき。'),
  // だれでも（オオツバサとの 戦いの 間。影が 出て いる 時）。cmdOnly … 特技の 一覧には 出さない（コマンドの いちばん 上から。client/battle-c15b.js）
  [SHOUT]: {
    name: '声を出す', kana: 'こえをだす', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c15bShout' }, cast: '', anim: 'charge',
    desc: '大きな声を出して、空の相手をびっくりさせる。声を出しながら、自分の身も守る。',
  },

  // ── 草山のドスン ──
  m15d_tail: { name: '草しっぽ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.38 }, cast: 'ブオン！{a}の草だらけのしっぽが、{t}をなぎはらった！', anim: 'smash', desc: '重いしっぽで、1人にダメージ。' },
  m15d_stomp: { name: 'ドスンドスン', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.22 }, cast: 'ドスン！ドスン！{a}の足踏みで、地面が波のようにゆれた！', anim: 'quake', desc: '大きな足で地面をゆらして、敵みんなにダメージ。' },
  m15d_sneeze: { name: 'たねのくしゃみ', ...M, target: 'enemies', effect: { type: 'magic', base: [230, 252], thr: 99, element: 'wind' }, cast: 'ふぁ…ふぁ…ぶえーっくしょん！{a}の背中のたねが、一斉に飛んできた！', anim: 'wind_petal', desc: '大きなくしゃみで、背中のたねを飛ばす。敵みんなに風のダメージ。' },
  [BALL]: me('丸まる', 'c15bBall', '丸くなって、大きな草の玉になる。とてもかたい。もうすぐ転がってくるので、「横へ飛ぶ」用意をしよう。'),
  [ROCK]: me('ぐらぐら', 'c15bRock', '前と後ろにゆれて、転がる用意をしている。次の番に、転がってくる。'),
  [ROLL]: { name: '草玉ころがり', ...M, target: 'enemies', effect: { type: 'c15bRoll' }, cast: '', anim: 'quake', desc: '草の玉になって、転がってくる。横へ飛ぶ用意ができていれば、当たらない。みんなよけると、長く目を回す。' },
  [DIZZY_B]: me('目を回す', 'c15bDizzy', '転がりすぎて、目を回している。攻撃してこない。今が攻めどき。'),
};
