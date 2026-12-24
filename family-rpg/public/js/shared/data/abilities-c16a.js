// 第5部「名もない大地」第2章「燃える氷」第1幕「熱いおとなり、寒いおとなり」の 魔物・ノボセの 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c16a.js の c16aEffect）:
//   c16aHeat 赤い 湯気／青い 湯気を ためる（前ぶれ）・c16aBurst 湯気ぶわっ・c16aCalm いい湯かげん（休み）・c16aOke 命令「湯おけ」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m12.js）

export const HOT = 'm16n_hot', COLD = 'm16n_cold', BURST = 'm16n_burst', CALM = 'm16n_calm', OKE = 'm16n_oke', OKE_HOT = 'm16n_okehot';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });

export const C16A_ABILITIES = {
  // ── ヤケイシ ──
  m16_pb_roll: {
    name: 'あちち転がり', kana: 'あちちころがり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 1.44, element: 'fire' }, cast: 'ころころ…ころころ…{a}が、ほかほかの体で、{t}にぶつかった！', anim: 'smash',
    desc: '温まった体で転がって、1体に火のダメージ。当たると、「あちち」と言ってしまう。',
  },
  m16_pb_warm: {
    name: '親子でぽかぽか', kana: 'おやこでぽかぽか', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [30, 38], thr: 70, dur: 18 }, { type: 'buff', stat: 'def', mult: 1.18, dur: 28 }] }, cast: '{a}が、小さな石たちと、みんなのまわりにならんだ！ぽかぽか…。', anim: 'heal_dance',
    desc: '味方みんなを温める。HPが少しずつ回復して、守りも上がる。冬の朝に、はなれられなくなる。',
  },
  // ── ツララン ──
  m16_ic_drop: {
    name: 'さかさつらら', kana: 'さかさつらら', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.74, hits: 2, element: 'ice', critBonus: 0.08 }, cast: 'ひゅーん…すとん！{a}が、さかさまのまま、{t}に落ちてきた！', anim: 'slash_heavy',
    desc: '高い所から落ちて、1体に氷のダメージを2回。会心が、少し出やすい。',
  },
  m16_ic_drip: {
    name: 'ひやっとしずく', kana: 'ひやっとしずく', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'ice' }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.28 }] }, cast: 'ぴちょん。{a}のしずくが、みんなの首すじに落ちた！「ひゃっ！」', anim: 'void',
    desc: '冷たいしずくを落として、敵みんなに氷のダメージ。素早さを下げることがある。',
  },
  // ── ハンブンコ ──
  m16_hf_tail: {
    name: '半分こしっぽ', kana: 'はんぶんこしっぽ', kind: 'monster', mp: 6, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 0.74, element: 'fire' }, { type: 'phys', mult: 0.74, element: 'ice' }] }, cast: 'ぽふっ、ひやっ！{a}が、夏毛と冬毛のしっぽで、{t}をはたいた！', anim: 'slash_heavy',
    desc: '夏毛と冬毛が半分ずつのしっぽで、1体に火のダメージと、氷のダメージ。',
  },
  m16_hf_which: {
    name: 'どっちで寝よう', kana: 'どっちでねよう', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'agi', mult: 1.22, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 28 }] }, cast: '夏がわ…冬がわ…夏がわ…{a}が、寝る所を決められずに、みんなの間を行ったり来たりした！', anim: 'heal_dance',
    desc: '味方みんなの間を行ったり来たりして、素早さと魔力を上げる。結局、真ん中で寝る。',
  },
  // ── ユザメドリ ──
  m16_bd_sneeze: {
    name: '湯ざめのくしゃみ', kana: 'ゆざめのくしゃみ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.25 }] }, cast: 'は…は…くちゅん！湯から上がったばかりの{a}が、大きなくしゃみをした！', anim: 'wind_petal',
    desc: 'くしゃみで風を起こして、敵みんなに風のダメージ。力を下げることがある。早くふけばいいのに。',
  },
  m16_bd_wing: {
    name: '湯気のつばさ', kana: 'ゆげのつばさ', kind: 'monster', mp: 9, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'agi', mult: 1.12, dur: 26 }] }, cast: 'ふわあ…{a}が、ほかほかのつばさで、みんなをつつんだ！', anim: 'heal_dance',
    desc: '湯気の立つつばさで、味方みんなをつつむ。HPが回復して、素早さも少し上がる。',
  },
  // ── ユゲマル ──
  m16_st_fog: {
    name: 'もわもわ湯気', kana: 'もわもわゆげ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'fire' }, { type: 'status', status: 'blind', chance: 0.2, turns: [2, 3] }] }, cast: 'もわ…もわ…もわあん！{a}が、広がって、何も見えなくなった！', anim: 'void',
    desc: '熱い湯気になって、敵みんなに火のダメージ。目が見えにくくなることがある。メガネの人は、特に。',
  },
  m16_st_cheek: {
    name: 'ほっぺぽっぽ', kana: 'ほっぺぽっぽ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.16, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.16, dur: 28 }] }, cast: '{a}が、みんなのほっぺに、ぽふっ、ぽふっとくっついた！', anim: 'heal_dance',
    desc: '味方みんなのほっぺを温めて、力と魔力を上げる。みんな、いい顔になる。',
  },
  // ── ノボセガエル ──
  m16_td_towel: {
    name: '手ぬぐいビンタ', kana: 'てぬぐいびんた', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.76, hits: 2 }, cast: 'ぺちん！ぺちん！{a}が、頭の手ぬぐいで、{t}をはたいた！', anim: 'slash_heavy',
    desc: 'ぬれた手ぬぐいをふり回して、1体に2回ダメージ。いい音がする。',
  },
  m16_td_croak: {
    name: 'のぼせゲコゲコ', kana: 'のぼせげこげこ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [112, 126], thr: 99 }, { type: 'atbSet', sub: 12, chance: 0.22, msg: '{t}まで、ぽーっとしてきた！', failMsg: '{t}は、しっかりしている！' }] }, cast: 'げこぉ…げこぉ…{a}が、真っ赤な顔で、のんびり歌いだした！', anim: 'void',
    desc: 'のぼせた声で歌って、敵みんなにダメージ。聞いた人の、次の番が遅くなることがある。',
  },

  // ── ノボセ（湯気の 竜）──
  m16n_tail: { name: 'ふらふらしっぽ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'ふら…ふら…ぺちん！{a}のしっぽが、{t}に当たった！', anim: 'smash', desc: 'ふらふらゆれるしっぽが、1人に当たる。ねらっては、いない。' },
  m16n_breath: { name: '湯けむりブレス', ...M, target: 'enemies', effect: { type: 'magic', base: [228, 250], thr: 99 }, cast: 'もわああん…！{a}の口から、湯けむりがあふれた！', anim: 'void', desc: '大きなため息のような湯けむりで、全員にダメージ。' },
  m16n_spin: { name: 'のぼせ回り', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'くらくら…くるくる…{a}が、目を回して、洞くつの中を回りだした！', anim: 'quake', desc: 'ふらふらと回って、全員にぶつかる。' },
  [HOT]: me('熱い湯気', 'c16aHeat', '体じゅうに、熱い赤い湯気をためる。次の番に、あふれ出す。氷の技か「湯おけ」で、冷ませる。'),
  [COLD]: me('冷たい湯気', 'c16aHeat', '体じゅうに、冷たい青い湯気をためる。次の番に、あふれ出す。炎の技か「湯おけ」で、温められる。'),
  [BURST]: { ...me('湯気ぶわっ', 'c16aBurst', 'ためた湯気が、一気にあふれる。全員にダメージ。'), target: 'enemies' },
  [CALM]: me('いい湯かげん', 'c16aCalm', 'ちょうどよい湯かげんになって、うっとりしている。攻撃してこない。今が攻めどき。'),
  [OKE]: { name: '湯おけ', kana: 'ゆおけ', kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type: 'c16aOke' }, cast: '', anim: 'charge', desc: '熱い時は水を、冷たい時は湯を、ざぶんとかける。だれでも使える。足りなくても、かけた分は、次に残る。' },
};
