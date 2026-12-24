// 第4部 第3章 第4幕「わけあう日」の 魔物・ボス（B: 戦い。docs/plan-part4.md の 19-1）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は C班。ボスの しかけは shared/battle-c14d.js
//
// ふつうの 魔物 4しゅ（どれも 仲間に なる。region: 7）… 谷の いちばん 下（t14d_deep。Lv154）
// ボス「大きなほしがり」（c14d_big。Lv155。たおさない）
//   1. grow  … 力で へらす（HP が grow.at を 切る）と 大きく なって HP が もどる。2回（~grow1・~grow2）。はじめの 力は grow.start 倍・大きく なる たびに grow.atk 倍
//   2. words … 四つの 言葉（見て・はずかしい・たすけて・ごめんね）。返し方は 第3幕の 4たいと 同じ。1つ 返すと 1つ 静まる。HP は まだの 言葉の 数だけ のこる
//   3. share … しずかに なる（~calm）。攻撃は もう ない。1人ずつ 1回「わける」→ みんな わけたら ~small（勝ち）
// ・数（dmgK・hp・speed・人数の 表）は tools/sim-ch14.mjs で 合わせた（知って いる 4人で 6〜7分）
import { C14D_BATTLE, C14D_BIG_NAME, C14D_BIG_SHORT, C14D_MON } from '../maps/c14d-flags.js';

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };
const WILD = { race: 'material', region: 7 };

export const C14D_MINIONS = Object.values(C14D_MON);
export const C14D_BIG = C14D_BATTLE.big;
// ボスの 小さな メダル（c.medalSpots の id）
export const C14D_MEDAL = { [C14D_BIG]: `boss_${C14D_BIG}` };

// しかけの 数（battle-c14d.js の c14dConf）
//   grow … at 大きく なる HP の わりあい・start はじめの 力・atk 大きく なる たびの 力の 倍
//   word … first・every 言葉までの 本体の 番・wait 言葉の あと つぎの 番まで のびる ゲージ・all しくじった 時の 力〈みんな〉・one〈名前の 1人〉・side〈その まわり〉・guardCut 守って いた 人の わりあい・
//          calm 返せた あとの ダメージの 倍・knocks もやを なぐる 回数〈1・2人の 時は knocks2〉
//   few・bare・solo・monK … 人数で 合わせる（前の 幕と おなじ）
const BIG = {
  grow: { at: 0.8, start: 0.5, atk: 1.36 },
  word: { first: 1, every: 4, wait: 420, all: 0.5, one: 0.72, side: 0.24, guardCut: 0.4, calm: 1.35, knocks: 3, knocks2: 2 },
  few: { hp: [0.7, 0.72, 0.8, 1, 1.12], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.57, 0.66], atk: [1, 1] },
  solo: { hp: 0.46, atk: 1 },
  monK: { hp: 0.1, atk: 0.04 },
};

export const MONSTERS_C14D = {
  c14d_m_plate: {
    name: 'よろよろタワー', lv: 154, hp: 5240, mp: 180, str: 900, def: 640, agi: 270, mag: 480, exp: 14980, gold: 5040,
    ...WILD, size: 'm', hit: 'smash',
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm14_tw_lean' }, { w: 2, id: 'm14_tw_spin', cond: 'notRecent:m14_tw_spin' }, { w: 1, id: 'attack' }],
    desc: '何十枚も重なったお皿。いつも倒れそうで、倒れない。あらった日の順に、きちんと重なっている。風がよく効く。',
  },
  c14d_m_page: {
    name: 'ひらりページ', lv: 154, hp: 4980, mp: 220, str: 880, def: 520, agi: 410, mag: 560, exp: 15000, gold: 5050,
    ...WILD, size: 'm', hit: 'claw',
    resist: { fire: 1.3, ice: 1.0, wind: 0.6, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm14_pg_slash' }, { w: 2, id: 'm14_pg_flock', cond: 'notRecent:m14_pg_flock' }, { w: 1, id: 'attack' }],
    desc: '帳面から抜け出して、鳥のように飛ぶ、一枚のページ。何が書いてあるのか、速すぎて、だれも読めない。炎がよく効く。',
  },
  c14d_m_chair: {
    name: 'まちぼうけイス', lv: 154, hp: 5160, mp: 160, str: 920, def: 600, agi: 340, mag: 460, exp: 15020, gold: 5060,
    ...WILD, size: 'm', hit: 'bash',
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm14_ch_kick' }, { w: 1, id: 'm14_ch_sit', cond: ['hpBelow:0.7', 'notRecent:m14_ch_sit'] }, { w: 2, id: 'attack' }],
    desc: 'だれかが座りに来るのを、ずっと待っているいす。待ちきれずに、四つ足で走り出した。氷がよく効く。',
  },
  c14d_m_mist: {
    name: 'もやもやっ子', lv: 154, hp: 5040, mp: 260, str: 780, def: 540, agi: 320, mag: 660, exp: 15040, gold: 5070,
    ...WILD, size: 'm', hit: 'magic',
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.3, dark: 0.6, poison: 0, sleep: 0.5, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm14_my_hug' }, { w: 1, id: 'm14_my_lamp', cond: ['hpBelow:0.7', 'notRecent:m14_my_lamp'] }, { w: 2, id: 'attack' }],
    desc: '霧の底に住む、もやの子。おなかの中に、小さな灯りを大事に持っている。だっこが大好き。光がよく効く。',
  },

  // ── 大きなほしがり ──
  [C14D_BIG]: {
    name: C14D_BIG_NAME, short: C14D_BIG_SHORT, lv: 155, mp: 9999, def: 480, agi: 290, race: 'spirit', size: 'xl', boss: true, turns: 1, hit: 'magic', spdK: { solo: 0.5, bare: [0.75, 0.9] },
    hp: 27600, str: 2600, mag: 1500, speed: 4.8, exp: 118000, gold: 44000, dmgK: { k: 1.2, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.68 },
    resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.1, dark: 0.8 }, c14d: BIG,
    drops: { bonus: ['star_iron', 'cloud_cotton'], medal: C14D_MEDAL[C14D_BIG] },
    actions: [{ w: 3, id: 'm14b_hand' }, { w: 2, id: 'm14b_sigh', cond: 'notRecent:m14b_sigh' }, { w: 2, id: 'm14b_belly', cond: 'notRecent:m14b_belly' }],
    desc: '谷の底から、天井まで届く、大きな影。何がほしいのかと聞くと、少しだけ、だまる。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C14D_MAT_DROPS = {
  c14d_m_plate: ['silver_shard', 3],
  c14d_m_page: ['wind_feather', 3],
  c14d_m_chair: ['earth_root', 3],
  c14d_m_mist: ['p6_old_gear', 3],
};
