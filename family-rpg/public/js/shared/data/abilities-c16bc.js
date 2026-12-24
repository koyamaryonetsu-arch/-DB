// 第5部「名もない大地」第2章「燃える氷」第2幕「火の山」・第3幕「氷の山」の 魔物・ドロドン・モフ大王の 技（戦いの 係。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c16bc.js の c16bcEffect）:
//   ドロドン … c16bRed 赤い 所が 出る（前ぶれ）・c16bThud 固まって どすん・c16bLight のびのび（休み）・c16bTap 命令「赤い所をたたく」
//   モフ大王 … c16cShake ぶるっ（前ぶれ）・c16cSlide 歓迎の なだれ・c16cSee きょろきょろ（休み）・c16cPole 柱に おじぎ・c16cHug 命令「となりとくっつく」・c16cDive 命令「毛の中にとびこむ」
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m13.js）

export const RED = 'm16k_red', THUD = 'm16k_thud', LIGHT = 'm16k_light', DASH = 'm16k_dash', TAP = 'm16k_tap';
export const SHAKE = 'm16m_shake', SLIDE = 'm16m_slide', SEE = 'm16m_see', POLE = 'm16m_pole', HUG = 'm16m_hug', HUG_PAL = 'm16m_hugpal', DIVE = 'm16m_dive';
const M = { kind: 'monster', mp: 0 };
const me = (name, type, desc) => ({ name, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const all = (o) => ({ ...o, target: 'enemies' });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });

// ═════════════ 第2幕「火の山」═════════════
export const C16B_ABILITIES = {
  // ── スミッコ ──
  m16b_cl_spark: {
    name: 'こっそり火の粉', kana: 'こっそりひのこ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 1.42, element: 'fire', critBonus: 0.1 }, cast: '岩のかげから、そーっと…ぽいっ！{a}が、{t}に火の粉を投げた！', anim: 'smash',
    desc: '岩のかげから火の粉を投げて、1体に火のダメージ。会心が、少し出やすい。投げたら、すぐかくれる。',
  },
  m16b_cl_nook: {
    name: 'すみっこ、どうぞ', kana: 'すみっこどうぞ', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.18, dur: 28 }, { type: 'buff', stat: 'agi', mult: 1.12, dur: 28 }] }, cast: '{a}は、もじもじしながら、一番好きなすみっこを、みんなにゆずった！', anim: 'heal_dance',
    desc: '味方みんなを、落ち着くすみっこに入れて、守りと素早さを上げる。自分は、はみ出している。',
  },
  // ── アカリトカゲ ──
  m16b_cr_shine: {
    name: '水晶きらりん', kana: 'すいしょうきらりん', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'light' }, { type: 'status', status: 'blind', chance: 0.2, turns: [2, 3] }] }, cast: '{a}の背中の水晶が、夕日のように、じわーっと光った！', anim: 'void',
    desc: '背中の赤い水晶を光らせて、敵みんなに光のダメージ。目が見えにくくなることがある。',
  },
  m16b_cr_lamp: {
    name: '赤いあかり', kana: 'あかいあかり', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'atk', mult: 1.16, dur: 28 }, { type: 'buff', stat: 'mag', mult: 1.16, dur: 28 }] }, cast: 'ぽっ…ぽっ…ぽっ。{a}が、みんなの足元に、赤いあかりをともした！', anim: 'heal_dance',
    desc: '味方みんなの足元を赤く照らして、力と魔力を上げる。夜の廊下でも、役に立つ。',
  },
  // ── ポンガン ──
  m16b_pp_bounce: {
    name: 'ぽんぽん体当たり', kana: 'ぽんぽんたいあたり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.76, hits: 2 }, cast: 'ぽんっ、ぽんっ！{a}が、はずんで、{t}にぶつかった！もう1回、はずんだ！', anim: 'smash',
    desc: 'ボールのようにはずんで、1体に2回ダメージ。本人は、止まり方を知らない。',
  },
  m16b_pp_pop: {
    name: 'びっくり大はじけ', kana: 'びっくりおおはじけ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [116, 130], thr: 99, element: 'blast' }, { type: 'atbSet', sub: 12, chance: 0.22, msg: '{t}も、びっくりした！', failMsg: '{t}は、びっくりしなかった！' }] }, cast: 'ぽんっ！！…{a}がはじけた！一番おどろいているのは、{a}だ！', anim: 'smash',
    desc: '大きな音ではじけて、敵みんなに爆発のダメージ。びっくりした人は、次の番が遅くなる。',
  },
  // ── ヒノコガ ──
  m16b_mt_dance: {
    name: '火の粉のおどり', kana: 'ひのこのおどり', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'fire' }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.25 }] }, cast: 'ひらり、ひらり。{a}がおどると、火の粉が、花びらのように舞った！', anim: 'wind_petal',
    desc: '火の粉を花びらのように散らして、敵みんなに火のダメージ。守りを下げることがある。',
  },
  m16b_mt_powder: {
    name: 'ぽかぽかりんぷん', kana: 'ぽかぽかりんぷん', kind: 'monster', mp: 9, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [155, 185], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.1, dur: 26 }] }, cast: 'ふわふわ…{a}の羽から、温かい粉が、みんなにふった！', anim: 'heal_dance',
    desc: '羽の温かい粉をふらせて、味方みんなのHPを回復する。守りも少し上がる。くしゃみは、出ない。',
  },

  // ── ドロドン（よう岩ガメの 主）──
  m16k_sit: { name: 'どっしんこ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'よっこい…どっしーん！{a}が、立とうとして、{t}の前に、しりもちをついた！', anim: 'smash', desc: '重いこうらで、しりもちをつく。前にいた1人が、ひっくり返る。' },
  m16k_rock: { name: 'こうらの岩ぽろぽろ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ごろごろごろ…！{a}がゆれると、こうらの岩が、いくつも転がり落ちた！', anim: 'quake', desc: 'こうらから落ちた岩が転がって、全員にぶつかる。' },
  m16k_sigh: { name: 'あついため息', ...M, target: 'enemies', effect: { type: 'magic', base: [228, 250], thr: 99, element: 'fire' }, cast: 'ふうううう…。{a}が、とても熱い、とても長いため息をついた！', anim: 'void', desc: '重くて、ついため息が出る。全員に火のダメージ。' },
  [RED]: me('赤い所', 'c16bRed', 'こうらの岩に、ひびが走って、赤くやわらかい所が見える。次の番には、黒くかたまる。'),
  [THUD]: all(me('固まって、どすん', 'c16bThud', '赤い所が固まって、重くなり、どすんとすわりこむ。全員にダメージ。')),
  [LIGHT]: me('のびのび', 'c16bLight', '岩が落ちて軽くなり、うーんと首をのばしている。攻撃してこない。今が攻めどき。'),
  [DASH]: { name: 'うれしい駆け足', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.22 }, cast: 'どどどどど！{a}は、体が軽いのがうれしくて、広間をぐるぐる走りだした！', anim: 'quake', desc: 'うれしくて、広間を走り回る。全員にぶつかる。止まり方は、わすれた。' },
  [TAP]: cmd('赤い所をたたく', 'あかいところをたたく', 'c16bTap', '赤くてやわらかい岩を、ねらってたたく。だれでも使える。ふつうの攻撃の2回分、岩がわれる。足りなくても、たたいた分は、次に残る。'),
};

// ═════════════ 第3幕「氷の山」═════════════
export const C16C_ABILITIES = {
  // ── ユキノコ ──
  m16c_yk_drop: {
    name: 'かさの雪どっさり', kana: 'かさのゆきどっさり', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'phys', mult: 1.4, element: 'ice' }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.28 }] }, cast: 'ぺこり…どさっ！{a}がおじぎをしたら、かさの雪が全部、{t}に落ちた！', anim: 'smash',
    desc: 'かさの上の雪を落として、1体に氷のダメージ。素早さを下げることがある。わざとでは、ない。',
  },
  m16c_yk_kasa: {
    name: '雪かさ、さして', kana: 'ゆきかささして', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'buff', stat: 'def', mult: 1.2, dur: 28 }, { type: 'regen', base: [28, 36], thr: 70, dur: 18 }] }, cast: '{a}が、みんなの頭の上に、きのこのかさを、ぽんぽんと開いた！', anim: 'heal_dance',
    desc: '味方みんなにきのこのかさをさして、守りを上げる。HPも少しずつ回復する。',
  },
  // ── スベリン ──
  m16c_sl_slide: {
    name: '止まれないタックル', kana: 'とまれないたっくる', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.75, hits: 2, element: 'ice' }, cast: 'つるーっ！「どいてどいてー！」{a}が、おなかですべって、{t}にぶつかった！…帰りも、ぶつかった！', anim: 'slash_heavy',
    desc: 'おなかですべって、行きと帰りで、1体に氷のダメージを2回。ブレーキは、まだ見つかっていない。',
  },
  m16c_sl_floor: {
    name: 'つるつる床', kana: 'つるつるゆか', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [114, 128], thr: 99, element: 'ice' }, { type: 'atbSet', sub: 12, chance: 0.24, msg: '{t}は、つるっとすべった！', failMsg: '{t}は、ふんばった！' }] }, cast: 'きゅっきゅっ。{a}が、おなかで床をみがいた！床が、鏡のようになった！', anim: 'void',
    desc: '床をつるつるにみがいて、敵みんなに氷のダメージ。すべった人は、次の番が遅くなる。',
  },
  // ── コオリビ ──
  m16c_ln_flame: {
    name: '青い火ゆらり', kana: 'あおいひゆらり', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [122, 136], thr: 99, element: 'ice' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.25 }] }, cast: 'ゆらり…{a}の青い火が、広がった！火なのに、とても冷たい！', anim: 'void',
    desc: '冷たい青い火を広げて、敵みんなに氷のダメージ。力を下げることがある。',
  },
  m16c_ln_quiet: {
    name: '静かなあかり', kana: 'しずかなあかり', kind: 'monster', mp: 9, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'mag', mult: 1.14, dur: 26 }] }, cast: 'しーん…。{a}が、青いあかりで、みんなを静かに照らした。', anim: 'heal_dance',
    desc: '静かな青いあかりで照らして、味方みんなのHPを回復する。魔力も上がる。つい、小声になる。',
  },
  // ── フブクロウ ──
  m16c_ow_snow: {
    name: 'ねむそうなふぶき', kana: 'ねむそうなふぶき', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [118, 132], thr: 99, element: 'wind' }, { type: 'status', status: 'sleep', chance: 0.17, turns: [1, 2] }] }, cast: 'ほー…ほわあ…。{a}が、あくびをしながら羽ばたいた！小さなふぶきだ！', anim: 'wind_petal',
    desc: '小さなふぶきを起こして、敵みんなに風のダメージ。あくびがうつって、ねむることがある。',
  },
  m16c_ow_futon: {
    name: 'ふかふか羽ぶとん', kana: 'ふかふかはねぶとん', kind: 'monster', mp: 8, target: 'allies', role: 'sup',
    effect: { type: 'multi', parts: [{ type: 'regen', base: [32, 40], thr: 70, dur: 20 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 26 }] }, cast: 'ふわっ…{a}が、大きな羽で、みんなをまとめてつつんだ！', anim: 'heal_dance',
    desc: '羽ぶとんのような羽で味方みんなをつつむ。HPが少しずつ回復して、守りも上がる。二度寝に注意。',
  },

  // ── モフ大王（大きな 毛の 竜）──
  m16m_bow: { name: 'ていねいなおじぎ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.37 }, cast: 'ぺこ…ごつん！{a}が、おじぎをしたら、大きな頭が、{t}に当たった！', anim: 'smash', desc: '深々とおじぎをする。頭が大きいので、前の1人に当たる。' },
  m16m_tail: { name: 'うれしいしっぽ', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.27 }, cast: 'ぶんぶん、ぶんぶん！{a}が、お客が来たのがうれしくて、しっぽをふった！', anim: 'quake', desc: 'うれしくてしっぽをふると、全員に当たる。本人は、気づいていない。' },
  m16m_breath: { name: '白い大息', ...M, target: 'enemies', effect: { type: 'magic', base: [228, 250], thr: 99, element: 'ice' }, cast: 'はああああ…。{a}が、「こんにちは」と、真っ白な息をはいた！', anim: 'void', desc: 'あいさつの白い息で、全員に氷のダメージ。' },
  [SHAKE]: me('ぶるっ', 'c16cShake', 'うれしくて、体がふるえる。次の番に、毛の上の雪が、全部なだれになって落ちてくる。'),
  [SLIDE]: all(me('歓迎のなだれ', 'c16cSlide', '体の雪が、どどっと落ちてくる。くっついていない人は、雪にうもれる。')),
  [SEE]: me('きょろきょろ', 'c16cSee', '雪がとれて、少しだけ前が見えた。びっくりして、きょろきょろしている。攻撃してこない。今が攻めどき。'),
  [POLE]: me('柱におじぎ', 'c16cPole', '柱をお客だと思って、ていねいにおじぎをする。だれにも当たらない。'),
  [HUG]: cmd('となりとくっつく', 'となりとくっつく', 'c16cHug', 'となりの人と、ぴったりくっついて、なだれから身を守る。だれでも使える。2人助かる。となりの人がいない時は、相棒とくっつく。'),
  [DIVE]: cmd('毛の中にとびこむ', 'けのなかにとびこむ', 'c16cDive', '大王の毛の中にとびこんで、なだれから身を守りながら、雪をはらう。雪が全部とれると、大チャンス。足りなくても、はらった分は、次に残る。'),
};
