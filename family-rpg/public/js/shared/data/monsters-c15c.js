// 第5部「名もない大地」第1章 第3幕「ドンドコ村」の 魔物・ボス（戦いの 係。docs/plan-part5.md の 6・さいごの「実装メモ（第1章 第3幕 戦いと 品）」）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは c15c-crew.js の ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は 絵の 係。ボスの しかけは shared/battle-c15c.js。船長の 名前・文は c15c-crew.js の CREW_BATTLE（変わった 時は そこだけ 直す）
//
// 中ボス「からくりおり」（c15c.kind 'cage'）… 仲間を 1人 中に 入れる。中の 人も 行動 できる。外から なぐる・中から たたくと とびらが 開く。たたかなくても trap.hold 回で はき出す
// ボス「船長と 大だる船」（'captain'）… たるが 1人に 1つ。攻撃を えらんだ 人が 打ち返す・防御で 受け流す。HP が 半分で「チクタク」→ 船長が あわてて 失敗
//   どちらも たおさない: HP が 1 に なると、目を 回す・逃げて いく（勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた
import { CREW_BATTLE as CB } from './c15c-crew.js';

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C15C_MINIONS = ['c15c_frog', 'c15c_vine', 'c15c_flower', 'c15c_leaf', 'c15c_toucan', 'c15c_otter'];
export const C15C_CAGE = 'c15c_cage';
export const C15C_CAPTAIN = 'c15c_captain';
export const CAGE_NAME = 'からくりおり';
export const C15C_BOSSES = [C15C_CAGE, C15C_CAPTAIN];
// ボスの 小さな メダル（c.medalSpots の id）
export const C15C_MEDAL = { [C15C_CAGE]: 'boss_c15c_cage', [C15C_CAPTAIN]: 'boss_c15c_captain' };

// おりの しかけ（battle-c15c.js の cage）
//   trap … first・every … とびらを 開けるまでの 本体の 番・wait … 開いて いる 間 のびる ゲージ・open … 開いて いる 間の ダメージの 倍・hit … つかまえた 時・shake … 中を ゆらした 時・spit … はき出した 時の ダメージ（最大HP の わりあい。たおれない）・
//     hiss … 外へ 湯気の 力・slow … 中に いる 間 のびる ゲージ・hold … 中に いる 間の おりの 番（これで はき出す）・needBy … とびらが 開くまでの 数〈戦う 人 1〜5人〉・rest … 休み・restWait … 休みの 間 のびる ゲージ・
//     rested … 休みの 間の ダメージの 倍・song …「歌う」の 回復（最大HP の わりあい）
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const CAGE = {
  kind: 'cage', trap: { first: 2, every: 3, wait: 260, open: 1.25, hit: 0.12, shake: 0.08, hiss: 0.24, slow: 90, hold: 3, spit: 0.16, needBy: [2, 3, 4, 4, 5], rest: 2, restWait: 120, rested: 1.45, song: 0.16 },
  few: { hp: [0.85, 0.72, 0.82, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 船長の しかけ（battle-c15c.js の captain）
//   barrel … first・every … たるを 転がすまでの 本体の 番・wait … たるが 来て いる 間 のびる ゲージ・back … 打ち返した 時の ダメージの 倍・hit … 当たった 時の 力・rest … ぜんぶ 打ち返した 時の 休み・restWait … 休みの 間 のびる ゲージ
//   tick … at … 「チクタク」が はじまる HP の わりあい・wait … 次の 失敗までの ゲージ・rest … 失敗の あとの 休み・rested … 休みの 間の ダメージの 倍・ride … 自分の たるに 乗った 時の ダメージ（最大HP の わりあい）・juice … ジュースの 回復（最大HP の わりあい）
const CAPTAIN = {
  kind: 'captain', barrel: { first: 2, every: 3, wait: 560, back: 1.5, hit: 0.5, rest: 1, restWait: 200 },
  tick: { at: 0.5, wait: 80, rest: 2, rested: 1.5, ride: 0.03, juice: 0.3 },
  few: { hp: [0.85, 0.72, 0.82, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };

export const MONSTERS_C15C = {
  // ── 密林（Lv159）──
  c15c_frog: {
    name: 'タイコガエル', lv: 159, hp: 6080, mp: 220, str: 880, def: 600, agi: 320, mag: 520, exp: 17200, gold: 5400,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm15_fr_drum' }, { w: 1, id: 'm15_fr_beat', cond: 'notRecent:m15_fr_beat' }, { w: 2, id: 'attack' }],
    desc: 'おなかが太鼓になっている、大きなカエル。うれしい時も、おなかがすいた時も、同じ音で鳴る。氷がよく効く。',
  },
  c15c_vine: {
    name: 'ツルツルヅル', lv: 159, hp: 5780, mp: 200, str: 890, def: 560, agi: 440, mag: 480, exp: 17160, gold: 5380,
    race: 'plant', size: 'm', hit: 'slash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 0.8, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.6, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_vn_tickle' }, { w: 2, id: 'm15_vn_fruit', cond: 'notRecent:m15_vn_fruit' }, { w: 1, id: 'attack' }],
    desc: '枝からぶら下がる、いたずら好きのつる。通る人の帽子を取って、となりの人にかぶせる。炎がよく効く。',
  },
  c15c_flower: {
    name: 'パックンカサ', lv: 159, hp: 5860, mp: 280, str: 820, def: 620, agi: 280, mag: 600, exp: 17240, gold: 5410,
    race: 'plant', size: 'm', hit: 'bash', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0.6, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_ks_munch' }, { w: 2, id: 'm15_ks_rain', cond: 'notRecent:m15_ks_rain' }, { w: 1, id: 'attack' }],
    desc: '雨の日に、かさのように開く花。雨宿りをさせてくれるが、時々、うっかり口を閉じる。風がよく効く。',
  },
  c15c_leaf: {
    name: 'コノハガクレ', lv: 159, hp: 5900, mp: 200, str: 860, def: 660, agi: 300, mag: 500, exp: 17180, gold: 5390,
    race: 'beast', size: 'm', hit: 'slash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_lf_edge' }, { w: 1, id: 'm15_lf_hide', cond: 'notRecent:m15_lf_hide' }, { w: 2, id: 'attack' }],
    desc: '木の葉にそっくりな、大きな虫。上手にかくれすぎて、友達にも見つけてもらえない。炎がよく効く。',
  },
  // ── 滝・入江（Lv160）──
  c15c_toucan: {
    name: 'マネシドリュウ', lv: 160, hp: 5700, mp: 260, str: 870, def: 540, agi: 480, mag: 580, exp: 17380, gold: 5440,
    race: 'dragon', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 0.8, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_tc_peck' }, { w: 2, id: 'm15_tc_mimic', cond: 'notRecent:m15_tc_mimic' }, { w: 1, id: 'attack' }],
    desc: '人の声も、太鼓の音もまねする、小さな飛ぶ竜。「ごはんだよ」が一番上手で、村中がだまされる。雷がよく効く。',
  },
  c15c_otter: {
    name: 'タキスベリ', lv: 160, hp: 6020, mp: 260, str: 900, def: 580, agi: 420, mag: 560, exp: 17420, gold: 5450,
    race: 'dragon', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 0.8, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm15_ot_slide' }, { w: 2, id: 'm15_ot_splash', cond: 'notRecent:m15_ot_splash' }, { w: 1, id: 'attack' }],
    desc: '滝をすべって遊ぶ、つるつるした長い竜。登るのに半日、すべるのは一瞬。それでも、毎日やる。雷がよく効く。',
  },

  // ── 中ボス「からくりおり」（船団の 入江）──
  [C15C_CAGE]: {
    name: CAGE_NAME, short: CAGE_NAME, lv: 160, hp: 42000, mp: 9999, str: 2680, def: 560, agi: 280, mag: 1500, exp: 126000, gold: 45000,
    speed: 4.8, race: 'material', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.7, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c15c_screw', 'star_iron'], medal: C15C_MEDAL[C15C_CAGE] }, resist: RES({ bolt: 1.2 }), c15c: CAGE,
    actions: [{ w: 3, id: 'm15g_claw' }, { w: 2, id: 'm15g_steam', cond: 'notRecent:m15g_steam' }, { w: 1, id: 'm15g_spin', cond: 'notRecent:m15g_spin' }],
    desc: '足の生えた、からくりのおり。自分で歩いて、自分でつかまえる。つかまえたあとの事は、だれも考えていなかった。',
  },
  // ── ボス「船長と 大だる船」──
  [C15C_CAPTAIN]: {
    name: CB.name, short: CB.short, lv: 161, hp: 60000, mp: 9999, str: 2720, def: 540, agi: 300, mag: 1540, exp: 246000, gold: 72000,
    speed: 4.8, race: 'human', size: 'xl', boss: true, turns: 1, hit: 'slash', region: 8, spdK: SPDK, dmgK: { k: 1.7, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c15c_bent_hook', 'star_iron'], medal: C15C_MEDAL[C15C_CAPTAIN] }, resist: RES({}), c15c: CAPTAIN,
    actions: [{ w: 3, id: 'm15c_hook' }, { w: 2, id: 'm15c_net', cond: 'notRecent:m15c_net' }, { w: 1, id: 'm15c_rush', cond: 'notRecent:m15c_rush' }],
    desc: CB.desc,
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C15C_MAT_DROPS = {
  c15c_frog: ['beast_fang', 3], c15c_vine: ['earth_root', 3], c15c_flower: ['cloud_cotton', 3],
  c15c_leaf: ['wind_feather', 3], c15c_toucan: ['silver_shard', 3], c15c_otter: ['dragon_scale', 3],
};
