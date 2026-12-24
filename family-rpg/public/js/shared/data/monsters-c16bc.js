// 第5部「名もない大地」第2章「燃える氷」第2幕「火の山」・第3幕「氷の山」の 魔物・ボス（戦いの 係。docs/plan-part5-ch2.md）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない
// 姿の 絵は 絵の 係（mon-fine-c16b.js・mon-fine-c16c.js・〜-boss.js）。ボスの しかけは shared/battle-c16bc.js
//
// 2つの 山は 好きな 順に 行ける ＝ レベル・強さは 同じ 段
//   ドロドン（kind 'dorodon'）… 赤い 所を たたくと われる・黒い 所は かたい。われる たびに 身軽に なって、よろこんで 速く なる
//   モフ大王（'mofu'）… うれしくて ふるえる → なだれ。となりの 人と くっつくか、毛の 中に とびこむ（とびこむと 雪を はらえて 大チャンス）
//   どちらも たおさない（HP が 1 に なると、さいごの 岩・雪が 落ちる ＝ 勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C16B_MINIONS = ['c16b_coal', 'c16b_crystal', 'c16b_popper', 'c16b_moth'];
export const C16C_MINIONS = ['c16c_yeti', 'c16c_seal', 'c16c_lantern', 'c16c_owl'];
export const C16B_DORODON = 'c16b_dorodon', C16C_MOFU = 'c16c_mofu';
// ボスの 小さな メダル（c.medalSpots の id）
export const C16BC_MEDAL = { [C16B_DORODON]: 'boss_c16b_dorodon', [C16C_MOFU]: 'boss_c16c_mofu' };

// ドロドンの しかけ（battle-c16bc.js）
//   red … first・every … 赤い 所が 出るまでの 本体の 番・wait … 出て いる 間 のびる ゲージ・needBy … われるまでの 数〈戦う 人 1〜5人。命令は 2・ふつうの 攻撃は 1〉・hit … どすんの 力（全員）・rest … 休み・restWait … 休みの 間 のびる ゲージ・rested … 休みの 間の ダメージの 倍・soft … 赤い 所の ある 間の 倍
//   crack … われた 数（0〜2）ごと: hard 黒い こうらの ダメージの 倍・soon 番の あとに 残る ゲージ（速く なる）・dash 何回に 1回 走るか
const DORODON = {
  kind: 'dorodon', red: { first: 2, every: 3, wait: 520, needBy: [2, 4, 4, 6, 6], hit: 0.42, rest: 3, restWait: 110, rested: 1.45, soft: 1.1 },
  crack: { hard: [0.86, 0.98, 1.08], soon: [0, 14, 28], dash: [0, 4, 3] },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// モフ大王の しかけ
//   shake … first・every・wait … おなじ・needBy … 雪を ぜんぶ はらうまでに とびこむ 数・hit … なだれの 力（くっついて いない 人）・rest・restWait・rested … おなじ・pole … 何回に 1回 柱に おじぎ するか
const MOFU = {
  kind: 'mofu', shake: { first: 2, every: 3, wait: 520, needBy: [1, 2, 2, 2, 3], hit: 0.72, rest: 3, restWait: 110, rested: 1.5, pole: 5 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C16B = {
  // ── ふもと・赤い 水晶の 林（Lv165）──
  c16b_coal: {
    name: 'スミッコ', lv: 165, hp: 6480, mp: 250, str: 950, def: 700, agi: 360, mag: 600, exp: 28400, gold: 5790,
    race: 'material', size: 'm', hit: 'magic', region: 8,
    resist: el({ fire: 0.6, ice: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m16b_cl_spark', 'm16b_cl_nook'),
    desc: 'とてもはずかしがりな、すみの子。岩のすみから半分だけ顔を出す。目が合うと、かくれる。氷がよく効く。',
  },
  c16b_crystal: {
    name: 'アカリトカゲ', lv: 165, hp: 6620, mp: 280, str: 920, def: 730, agi: 320, mag: 680, exp: 28500, gold: 5800,
    race: 'dragon', size: 'm', hit: 'claw', region: 8,
    resist: el({ fire: 0.6, light: 0.7, ice: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m16b_cr_shine', 'm16b_cr_lamp'),
    desc: '背中に赤い水晶が生えたトカゲ。水晶は、気分がいいと明るくなる。暗い時は、そっとしておこう。氷がよく効く。',
  },
  // ── よう岩の 川（Lv166）──
  c16b_popper: {
    name: 'ポンガン', lv: 166, hp: 6760, mp: 240, str: 980, def: 760, agi: 380, mag: 600, exp: 28800, gold: 5860,
    race: 'material', size: 'm', hit: 'smash', region: 8,
    resist: el({ fire: 0.6, wind: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m16b_pp_bounce', 'm16b_pp_pop', 2, 1),
    desc: 'ぽんっとはねる、丸い岩。中に熱い空気が入っていて、ときどきはじける。毎回、本人が一番おどろく。風がよく効く。',
  },
  c16b_moth: {
    name: 'ヒノコガ', lv: 166, hp: 6420, mp: 300, str: 880, def: 640, agi: 460, mag: 720, exp: 28700, gold: 5850,
    race: 'beast', size: 'm', hit: 'magic', region: 8,
    resist: el({ fire: 0.6, ice: 1.3, wind: 1.2 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m16b_mt_dance', 'm16b_mt_powder'),
    desc: '羽のふちが赤く光る、やさしいガ。寒そうな竜の子を見つけると、そっとそばを飛んであげる。氷がよく効く。',
  },

  // ── ボス「ドロドン」（主の 広間）──
  [C16B_DORODON]: {
    name: 'ドロドン', lv: 167, hp: 54000, mp: 9999, str: 2940, def: 600, agi: 320, mag: 1600, exp: 156000, gold: 50500,
    speed: 4.8, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.54, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c16b_red_shell', 'star_iron'], medal: C16BC_MEDAL[C16B_DORODON] }, resist: RES({}), c16bc: DORODON,
    actions: [{ w: 3, id: 'm16k_sit' }, { w: 2, id: 'm16k_rock', cond: 'notRecent:m16k_rock' }, { w: 1, id: 'm16k_sigh', cond: 'notRecent:m16k_sigh' }],
    desc: 'よう岩ガメの主。背中でよう岩が固まって、固まって、もう何十年も立てずにいる。おこっているのではない。ただ、とても重い。',
  },
};

export const MONSTERS_C16C = {
  // ── 灯りの 坂（Lv165）──
  c16c_yeti: {
    name: 'ユキノコ', lv: 165, hp: 6600, mp: 250, str: 940, def: 710, agi: 300, mag: 620, exp: 28400, gold: 5790,
    race: 'plant', size: 'm', hit: 'smash', region: 8,
    resist: el({ ice: 0.6, fire: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m16c_yk_drop', 'm16c_yk_kasa'),
    desc: '雪をかぶったきのこの子。かさに積もった雪の高さが、じまん。おじぎをすると、全部落ちてしまう。炎がよく効く。',
  },
  c16c_seal: {
    name: 'スベリン', lv: 165, hp: 6700, mp: 240, str: 970, def: 660, agi: 440, mag: 580, exp: 28500, gold: 5800,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: el({ ice: 0.6, bolt: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m16c_sl_slide', 'm16c_sl_floor', 2, 1),
    desc: 'おなかですべるアザラシ。一度すべり出すと、かべに当たるまで止まれない。いつも「どいてー！」と言っている。雷がよく効く。',
  },
  // ── 息の 文字の 洞くつ（Lv166）──
  c16c_lantern: {
    name: 'コオリビ', lv: 166, hp: 6460, mp: 300, str: 880, def: 700, agi: 340, mag: 720, exp: 28800, gold: 5860,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: el({ ice: 0.6, fire: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m16c_ln_flame', 'm16c_ln_quiet'),
    desc: '氷の灯ろうの中に、青い小さな火がいる。熱くない火なので、氷はとけない。静かな所が好き。炎がよく効く。',
  },
  c16c_owl: {
    name: 'フブクロウ', lv: 166, hp: 6560, mp: 280, str: 920, def: 650, agi: 420, mag: 690, exp: 28700, gold: 5850,
    race: 'beast', size: 'm', hit: 'claw', region: 8,
    resist: el({ ice: 0.6, wind: 0.8, bolt: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m16c_ow_snow', 'm16c_ow_futon'),
    desc: '羽ばたくと、小さなふぶきが起きるフクロウ。昼も夜もねむい。今も、半分ねている。雷がよく効く。',
  },

  // ── ボス「モフ大王」（大王の 広間）──
  [C16C_MOFU]: {
    name: 'モフ大王', lv: 167, hp: 54000, mp: 9999, str: 2940, def: 600, agi: 320, mag: 1600, exp: 156000, gold: 50500,
    speed: 4.8, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.54, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c16c_white_fur', 'star_iron'], medal: C16BC_MEDAL[C16C_MOFU] }, resist: RES({}), c16bc: MOFU,
    actions: [{ w: 3, id: 'm16m_bow' }, { w: 2, id: 'm16m_tail', cond: 'notRecent:m16m_tail' }, { w: 1, id: 'm16m_breath', cond: 'notRecent:m16m_breath' }],
    desc: '大きな毛の竜の王様。頭に雪が積もりすぎて、もう長い間、前が見えない。お客が大好き。うれしいと、体がふるえてしまう。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）。山ごとの かけらは「合わせの品」に 使う（items-c16bc.js）
export const C16B_MAT_DROPS = { c16b_coal: ['flame_stone', 3], c16b_crystal: ['c16b_red_crystal', 2], c16b_popper: ['c16b_red_crystal', 3], c16b_moth: ['c16b_red_crystal', 3] };
export const C16C_MAT_DROPS = { c16c_yeti: ['ice_crystal', 3], c16c_seal: ['c16c_blue_ice', 3], c16c_lantern: ['c16c_blue_ice', 2], c16c_owl: ['c16c_blue_ice', 3] };
