// 第4部 第3章 第2幕「五つめの国」の 魔物・大ガチョウ・ガリガンの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c14b.js の c14bEffect）:
//   c14bShake … おしりを ふる（大ガチョウの 前ぶれ。攻撃 しない）・c14bLay … 金の卵を 産む・c14bPiyo … 金のひなが さわぐ
//   c14bTake … 台所の 物を 手に取る（ガリガンの 前ぶれ。攻撃 しない。どれかは battle-c14b.js が 決める）・c14bNabe・c14bSaji・c14bMame … それで なぐる
//   c14bCover … 大皿を かばう（はじめ）・c14bPolish … かばった まま みがく・c14bPut … 大皿を そっと 下に 置く（おわり）
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m5.js）。anim は それが 使えない 時の かわり
export const SHAKE = 'm14o_shake';
export const LAY = 'm14o_lay';
export const PIYO = 'm14o_piyo';
export const TAKE = 'm14d_take';
export const TAKE_ACT = { nabe: 'm14d_nabe', saji: 'm14d_saji', mame: 'm14d_mame' };
export const COVER = 'm14d_cover';
export const POLISH = 'm14d_polish';
export const PUT = 'm14d_put';
export const C14B_ABILITIES = {
  // ── はじけマメ ──
  m14_bn_pop: {
    name: '豆のはじけ飛び', kana: 'まめのはじけとび', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.41, hits: 4 }, cast: 'ぱんっ！{a}のさやがはじけて、豆の兄弟が、次々と飛び出した！', anim: 'slash_heavy',
    desc: '豆の兄弟が次々に飛んで、1体に4回ダメージ。',
  },
  m14_bn_sprout: {
    name: 'にょきにょき芽', kana: 'にょきにょきめ', kind: 'monster', mp: 7, target: 'allies', role: 'heal',
    effect: { type: 'regen', base: [40, 50], thr: 70, dur: 30 }, cast: 'にょきにょきっ！{a}が芽を出して、みんなの足元に、緑の葉が広がった！', anim: 'heal_dance',
    desc: '足元に元気な葉を広げて、味方みんなのHPを少しずつ回復する。',
  },
  // ── のびのびヅル ──
  m14_vn_wrap: {
    name: 'ぐるぐる巻きつけ', kana: 'ぐるぐるまきつけ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.26 }, { type: 'atbSet', sub: 25, chance: 0.35, msg: '{t}は、つるがからまって、動きにくい！', failMsg: '{t}は、つるをふりほどいた！' }] }, cast: '{a}が、{t}をぐるぐる巻きにした！', anim: 'smash',
    desc: 'つるで巻きついて、1体にダメージ。次の番を、遅らせることがある。',
  },
  m14_vn_sky: {
    name: '雲までひと伸び', kana: 'くもまでひとのび', kind: 'monster', mp: 8, target: 'enemy',
    effect: { type: 'phys', mult: 1.72, idn: { recoil: 'slow' } }, cast: 'ぐーーーん！{a}が雲の上まで伸びて…上から、どすん！', anim: 'gigabreak',
    desc: '雲の上まで伸びて、上から1体にとても大きなダメージ。疲れて、次の番がおそくなる。',
  },
  // ── 葉っぱかじり ──
  m14_bt_toss: {
    name: '角ですくい投げ', kana: 'つのですくいなげ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.38, debuff: { stat: 'atk', mult: 0.85, dur: 25, chance: 0.3 } }, cast: '{a}が、{t}を角に乗せて、ぽーんと投げた！', anim: 'smash',
    desc: '角ですくい上げて投げ、1体に大きなダメージ。力を下げることがある。',
  },
  m14_bt_umbrella: {
    name: '葉っぱのかさ', kana: 'はっぱのかさ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.2, dur: 26 }, { type: 'buff', stat: 'eva', add: 0.12, dur: 26 }] }, cast: '{a}が、大きな葉っぱのかさを、みんなの上に広げた！', anim: 'heal_dance',
    desc: '大きな葉っぱで、味方みんなをおおう。守りが上がって、攻撃もよけやすくなる。',
  },
  // ── ポットばあや ──
  m14_pt_tea: {
    name: '熱々のお茶', kana: 'あつあつのおちゃ', kind: 'monster', mp: 9, target: 'allies', role: 'heal',
    effect: { type: 'heal', base: [105, 125], thr: 75 }, cast: '「まあまあ、お茶でも、おあがり」{a}が、みんなにお茶をついだ！', anim: 'heal1',
    desc: '心までほっとするお茶をついで、味方みんなのHPを回復する。',
  },
  m14_pt_boil: {
    name: 'ふっとうピーッ', kana: 'ふっとうぴーっ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'magic', base: [126, 140], thr: 99, element: 'fire' }, cast: 'ピーーーッ！{a}の頭から、熱い湯気が吹き出した！', anim: 'fire2',
    desc: '熱い湯気を吹き出して、敵みんなに炎のダメージ。',
  },
  // ── ふかふかザブ ──
  m14_cs_sleepy: {
    name: 'ふんわりのしかかり', kana: 'ふんわりのしかかり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.2 }, { type: 'status', status: 'sleep', chance: 0.25, turns: [1, 2] }] }, cast: '{a}が、{t}の上に、ふんわりと落ちてきた…ふかふかだ！', anim: 'smash',
    desc: 'ふかふかの体でのしかかり、1体にダメージ。気持ちよくて、ねむらせることがある。',
  },
  m14_cs_feather: {
    name: '羽毛の大吹雪', kana: 'うもうのおおふぶき', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: 'ばふんっ！{a}のぬい目がほどけて、中の羽が飛び散った！', anim: 'wind_petal',
    desc: '中の羽を飛び散らせて、敵みんなに風のダメージ。素早さを下げることがある。',
  },
  // ── ボンボンじいや ──
  m14_ck_pendulum: {
    name: '大きなひとふり', kana: 'おおきなひとふり', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.34, critBonus: 0.12 }, cast: 'コッチ、コッチ…{a}のふりこが、{t}に、ごつんと当たった！', anim: 'smash',
    desc: '大きなふりこを当てて、1体に大きなダメージ。会心が出やすい。',
  },
  m14_ck_bong: {
    name: '十二時の知らせ', kana: 'じゅうにじのしらせ', kind: 'monster', mp: 10, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stats: ['atk', 'mag'], mult: 1.2, dur: 28 }, { type: 'atbSet', add: 20, msg: '{t}は、しゃきっと背筋を伸ばした！' }] }, cast: 'ボーン、ボーン…{a}が、十二時を知らせた！「お昼ですぞ！」', anim: 'heal_dance',
    desc: '十二時を知らせて、味方みんなの力と魔力を上げる。次の番も、少し早く来る。',
  },

  // ── 中ボス: 金の卵の大ガチョウ ──
  m14o_peck: {
    name: 'つつきまわし', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.4 }, cast: '{a}が、大きなくちばしで、{t}をつつきまわした！', anim: 'slash_heavy',
    desc: '大きなくちばしでつついて、1人にダメージ。',
  },
  m14o_sit: {
    name: '大しりもち', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.41 }, cast: '{a}が、どっこいしょ！{t}の上に、しりもちをついた！', anim: 'smash',
    desc: '大きなおしりで、1人をおしつぶす。',
  },
  m14o_flap: {
    name: 'ばたばた羽ばたき', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [242, 264], thr: 99, element: 'wind' }, cast: '{a}が、ばたばたと羽ばたいた！家具が飛んでくる！', anim: 'wind_petal',
    desc: '大きな羽で風を起こして、敵みんなに風のダメージ。',
  },
  m14o_honk: {
    name: 'ガアガア大声', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [226, 246], thr: 99, element: 'light' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.2 }] }, cast: '{a}「ガアーーッ！ガアーーッ！」\n屋敷じゅうが、びりびりとふるえた！', anim: 'void',
    desc: '泥棒よけの大声で、敵みんなに光のダメージ。守りを下げることがある。',
  },
  [SHAKE]: {
    name: 'おしりをふる', kind: 'monster', target: 'self',
    effect: { type: 'c14bShake' }, cast: '', anim: 'charge',
    desc: 'おしりを、ふりはじめる。次の番に、金の卵を産む。',
  },
  [LAY]: {
    name: '金の卵を産む', kind: 'monster', target: 'self',
    effect: { type: 'c14bLay' }, cast: '', anim: 'charge',
    desc: '金の卵を産む。わると消える。かえる前に勝てば、もらえる。とっておきすぎると、ひなが出てきて、さわぐ。',
  },
  [PIYO]: {
    name: 'ピヨピヨさわぐ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'c14bPiyo' }, cast: '', anim: 'void',
    desc: 'ピヨピヨさわいで、敵みんなに小さなダメージ。お母さんが、はりきってしまう。',
  },
  m14o_egg: {
    name: 'ことこと', kind: 'monster', target: 'self',
    effect: { type: 'nothing' }, cast: '{a}が、ことこと動いている。', anim: 'charge',
    desc: 'ことこと動いているだけ。何もしない。',
  },

  // ── 幕の ボス: ドン・ガリガン ──
  m14d_flick: {
    name: '大きなでこぴん', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.4 }, cast: '{a}の、丸太のような指が…{t}に、ぴんっ！', anim: 'smash',
    desc: '太い指ではじいて、1人にダメージ。',
  },
  m14d_snort: {
    name: '鼻息', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [240, 262], thr: 99, element: 'wind' }, cast: '{a}「フンーーッ！」\n鼻息が、嵐のようにふきつけた！', anim: 'wind_petal',
    desc: '嵐のような鼻息で、敵みんなに風のダメージ。',
  },
  m14d_stomp: {
    name: '足踏み', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.29 }, cast: 'ドスン！ドスン！{a}の足踏みで、床が波のようにゆれた！', anim: 'quake',
    desc: '大きな足で床をゆらして、敵みんなにダメージ。',
  },
  m14d_crumb: {
    name: 'パンくず投げ', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.37 }, cast: '{a}が、パンくずを投げた！…パンくずなのに、{t}より大きい！', anim: 'smash',
    desc: '岩のように大きなパンくずを投げて、1人にダメージ。',
  },
  [TAKE]: {
    name: '手に取る', kind: 'monster', target: 'self',
    effect: { type: 'c14bTake' }, cast: '', anim: 'charge',
    desc: '台所の物を手に取る。なべは全員、さじは1人、まめは何回も。次の番に、それで攻撃してくる。',
  },
  [TAKE_ACT.nabe]: {
    name: 'なべのひとふり', kind: 'monster', target: 'enemies',
    effect: { type: 'c14bNabe' }, cast: '', anim: 'quake',
    desc: '家のように大きななべで、みんなに大ダメージ。守っていれば、小さくなる。',
  },
  [TAKE_ACT.saji]: {
    name: 'さじの一発', kind: 'monster', target: 'enemy',
    effect: { type: 'c14bSaji' }, cast: '', anim: 'smash',
    desc: '丸太のように長いさじで、ねらった1人に、とても大きなダメージ。守っていれば、小さくなる。',
  },
  [TAKE_ACT.mame]: {
    name: 'まめの雨', kind: 'monster', target: 'enemies',
    effect: { type: 'c14bMame' }, cast: '', anim: 'quake',
    desc: '岩のようなまめをばらまいて、だれかに何回もダメージ。だれに当たるかは、分からない。',
  },
  [COVER]: {
    name: '大皿をかばう', kind: 'monster', target: 'self',
    effect: { type: 'c14bCover' }, cast: '', anim: 'charge',
    desc: '大皿を、両手でかばう。この間は攻撃してこない。なぐると、しかられる。',
  },
  [POLISH]: {
    name: '大皿を磨く', kind: 'monster', target: 'self',
    effect: { type: 'c14bPolish' }, cast: '', anim: 'charge',
    desc: '大皿をかばったまま、きゅっきゅと磨く。この間も、なぐると、しかられる。',
  },
  [PUT]: {
    name: '大皿を下に置く', kind: 'monster', target: 'self',
    effect: { type: 'c14bPut' }, cast: '', anim: 'charge',
    desc: '大皿を、そっと下に置く。待ってもらえた時は、ほっとして、すきだらけになる。',
  },
};
