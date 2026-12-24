// 第4部 第3章 第3幕「四つのほしがり」の 魔物・ボス（B: 戦い。docs/plan-part4.md の 18-2）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は C班。ボスの しかけは shared/battle-c14c.js
//
// ふつうの 魔物 4しゅ（どれも 仲間に なる。region: 7）… 国ごとに 1しゅ
// ボス 4たい「ほしがり」… もとは 同じ 影。しかけは 1たいに 1つずつ（前ぶれ → 返し方 → すきだらけ）
//   水がめ look  「見て！」                → だれか 1人が 防御して、見て あげる
//   荷車   hide  荷車の 中に かくれる      → 全体に きく 技で 見つける（なぐる だけでも knocks 回で 出て くる）
//   ランプ dark  まわりが まっ暗に なる    → 火・雷・光の 技か「スピカ：照らす」（その 間は かならず 使える）。何も しなくても 1回の 攻撃の あとに 明るさが もどる
//   風車   blame「○○の せいだ！」と 指さす → その 人が 防御・仲間が 守りの 技で かばう
//   うまく 返すと 攻撃が 来ない・すきだらけ（ダメージ calm 倍）。しくじると 大きい 攻撃
//   どれも たおさない: HP が 1 に なると 弱った すがた（勝ち）
// ・数（dmgK・hp・speed・人数の 表）は tools/sim-ch14.mjs で 合わせた（知って いる 4人で 3〜4分）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C14C_MINIONS = ['c14c_m_water', 'c14c_m_bread', 'c14c_m_lamp', 'c14c_m_wind'];
export const C14C_BOSSES = ['c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf'];
export const HOSHI = 'ほしがり';
// しかけの 名前（battle-c14c.js の PLAYS）→ ボス
export const C14C_KIND = { c14c_hw: 'look', c14c_hb: 'hide', c14c_hl: 'dark', c14c_hf: 'blame' };
// ボスの 小さな メダル（c.medalSpots の id）
export const C14C_MEDAL = Object.fromEntries(C14C_BOSSES.map((id) => [id, `boss_${id}`]));

// しかけの 数（battle-c14c.js の c14cConf）
//   first・every … 前ぶれまでの 本体の 番・wait … 前ぶれの 間 つぎの 番まで のびる ゲージ・all … しくじった 時の 力〈みんな〉・one … しくじった 時の 力〈1人〉・side … その 時 まわりの 人に 来る 力・
//   guardCut … 守って いた 人の わりあい・calm … すきだらけの 間の ダメージの 倍・knocks … 荷車を なぐる 回数〈1・2人の 時は knocks2〉・shut … かくれて いる 間の ダメージの 倍
//   few・bare・solo・monK … 人数で 合わせる（前の 幕と おなじ）
const CONF = (kind, o = {}) => ({
  kind, play: { first: 1, every: 3, wait: 420, all: 0.5, one: 0.72, side: 0.24, guardCut: 0.4, calm: 1.35, knocks: 3, knocks2: 2, shut: 0.4 },
  few: { hp: [0.9, 0.75, 0.82, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.5, 0.66], atk: [1, 1] },
  solo: { hp: 0.29, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const DMGK = (k = 1.25, o = {}) => ({ k, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.68, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 0.8, ...o });
const WILD = { race: 'material', region: 7 };
const boss = (id, name, lv, o) => ({
  name, short: HOSHI, lv, mp: 9999, def: 480, agi: 290, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', spdK: SPDK,
  drops: { bonus: ['star_iron', 'cloud_cotton'], medal: C14C_MEDAL[id] }, ...o,
});
// ふだんの 攻撃は 2つ（1人・みんな）
const acts = (one, all) => [{ w: 3, id: one }, { w: 2, id: all, cond: `notRecent:${all}` }];

export const MONSTERS_C14C = {
  c14c_m_water: {
    name: 'そこぬけバケツ', lv: 151, hp: 5480, mp: 200, str: 820, def: 580, agi: 280, mag: 560, exp: 14400, gold: 4900,
    ...WILD, size: 'm', hit: 'bash',
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm14_bk_splash' }, { w: 2, id: 'm14_bk_spin', cond: 'notRecent:m14_bk_spin' }, { w: 1, id: 'attack' }],
    desc: '底のぬけた、木のバケツ。くんでもくんでも、水がたまらない。それでも毎朝、一番に水をくみに行く。雷がよく効く。',
  },
  c14c_m_bread: {
    name: 'カチコチパン', lv: 151, hp: 5600, mp: 160, str: 880, def: 660, agi: 250, mag: 440, exp: 14420, gold: 4910,
    ...WILD, size: 'm', hit: 'smash',
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm14_pn_roll' }, { w: 2, id: 'm14_pn_flour', cond: 'notRecent:m14_pn_flour' }, { w: 1, id: 'attack' }],
    desc: '食べてもらえるのを待つうちに、石のように固くなったパン。スープにつけると、少しだけやわらかい顔をする。爆発がよく効く。',
  },
  c14c_m_lamp: {
    name: 'ねぼけランタン', lv: 152, hp: 5360, mp: 260, str: 740, def: 540, agi: 330, mag: 640, exp: 14600, gold: 4970,
    ...WILD, size: 'm', hit: 'magic',
    resist: { fire: 0.6, ice: 1.0, wind: 1.3, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0, sleep: 1.0, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm14_ln_spark' }, { w: 1, id: 'm14_ln_glow', cond: ['hpBelow:0.7', 'notRecent:m14_ln_glow'] }, { w: 2, id: 'attack' }],
    desc: '火が消えて、うとうとしている町のランタン。「あと5分…」と言ったまま、もう3日たった。風がよく効く。',
  },
  c14c_m_wind: {
    name: 'いとぎれダコ', lv: 152, hp: 5260, mp: 200, str: 860, def: 500, agi: 400, mag: 500, exp: 14620, gold: 4980,
    ...WILD, size: 'm', hit: 'claw',
    resist: { fire: 1.3, ice: 1.0, wind: 0.5, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm14_kt_dive' }, { w: 2, id: 'm14_kt_whirl', cond: 'notRecent:m14_kt_whirl' }, { w: 1, id: 'attack' }],
    desc: '糸の切れたたこ。どこへでも行けるようになったのに、糸の先に、だれもいないのがさびしい。炎がよく効く。',
  },

  // ── ほしがり 4たい ──
  c14c_hw: boss('c14c_hw', '水がめのほしがり', 152, {
    hp: 25500, str: 2520, mag: 1460, speed: 6, exp: 112000, gold: 40000, dmgK: DMGK(), resist: RES({ bolt: 1.2, water: 0.5 }), c14c: CONF('look'),
    actions: acts('m14h_w_throw', 'm14h_w_wave'),
    desc: '大きな水がめを、大事そうにかかえた影。こちらを、じっと見ている。何かを、見てほしいようだ。',
  }),
  c14c_hb: boss('c14c_hb', '荷車のほしがり', 152, {
    hp: 23000, str: 2520, mag: 1460, speed: 6, exp: 112000, gold: 40000, dmgK: DMGK(), resist: RES({ fire: 1.2 }), c14c: CONF('hide'),
    actions: acts('m14h_b_cart', 'm14h_b_straw'),
    desc: '空の荷車から、顔を出した影。見つめると、すぐに、かくれてしまう。',
  }),
  c14c_hl: boss('c14c_hl', 'ランプのほしがり', 153, {
    hp: 25500, str: 2560, mag: 1480, speed: 6, exp: 114000, gold: 41000, dmgK: DMGK(), resist: RES({ fire: 1.1 }), c14c: CONF('dark'),
    actions: acts('m14h_l_hand', 'm14h_l_smoke'),
    desc: '火の消えたランプを、にぎりしめた影。暗い所にいるのに、暗い所が、きらいらしい。',
  }),
  c14c_hf: boss('c14c_hf', '風車のほしがり', 153, {
    hp: 25500, str: 2560, mag: 1480, speed: 6, exp: 114000, gold: 41000, dmgK: DMGK(), resist: RES({ ice: 1.2, wind: 0.6 }), c14c: CONF('blame'),
    actions: acts('m14h_f_blade', 'm14h_f_gust'),
    desc: '折れた風車を持った影。だれかを指さしては、自分の足元を見る。',
  }),
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C14C_MAT_DROPS = {
  c14c_m_water: ['silver_shard', 3],
  c14c_m_bread: ['earth_root', 3],
  c14c_m_lamp: ['p6_old_gear', 3],
  c14c_m_wind: ['wind_feather', 3],
};
