// 第4部 第1章 第4幕「みなもとの約束」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 9-1・9-3・9-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは 名前の 約束（monsters-c12a.js の ポケット団の 名前）の ほかは 読まない（じゅんかんを さける）
// え は client/render/c12d-art.js。ボスの しかけは shared/battle-c12d.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c12d.js）: t12d_mt（みなもとの 山の 洞窟。Lv133〜134）・t12d_lake（みなもと湖の まわり。Lv134〜135）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   山の 洞窟（滝の うら・水の 流れる 道）… たきうらコウモリ（つららコウモリ）・こけむしゴーレム（ストーンゴーレム）・いわしみずモグラ（岩もぐら）
//   みなもと湖の まわり … みなもとぷるりん（マリンぷるりん）・みずうみガニ（よろいガニを 1.2ばい）・あおぬしウオ（しずくウオ）
//     … 湖の 3しゅは 雷が よく 効く（水の 魔物）
//
// ・中ボス「ポケット団」ふたたび（みなもとの 山の とちゅう。Lv134）… ワイダムの 古い ロボに 3人で 乗って いる
//   1. はじめは ロボ（c12d_robo。ねらえる 部分）だけ。ロボに 乗って いる 間は、中の 3人には 攻撃が とどかない（守りが 高い）
//   2. ロボを こわす（HP 1 で 止まって、こわれる）と、3人（ムーサ・コージ・ニャンジ）が 出て くる（しくみは これ 1つ）
//   3. 3人とも たおれない（HP 1 で 目を 回して 下がる）。3人 そろって 下がると、また にげて いく（勝ち）
//   第1幕の ポケット団（monsters-c12a.js）の 名前・え・技の 形を 使う（もとの 作品の 名前・決めぜりふは 使わない）
// ・幕の ボス「水のみ竜 ガブリュウ」（みなもと湖。Lv135。もとの お話の ない オリジナル）
//   1. 前ぶれ「湖の水に、口を近づけた…！」→ つぎの 番に 湖の 水を 飲んで、HP が 回復して 攻撃が 強く なる
//   2. 前ぶれの 間に ある 量（drink.stop × さいだいHP）の ダメージを 当てると、飲むのを 止められる（むせて、つぎの 番は せきこむ）
//   3. HP が 1 に なると 満足して ねむる（たおさない。勝ち）。しくみは これ 1つ
// ・ボスの え は 2倍の こまかさ（size は 2倍・artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch12.mjs を 使って 合わせた
import { MUSA_NAME, KOJI_NAME, NYANJI_NAME, POCKET_NAME } from './monsters-c12a.js?v=a6da5a1da926';

export { MUSA_NAME, KOJI_NAME, NYANJI_NAME, POCKET_NAME };

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C12D_MT_MON = ['c12d_bat', 'c12d_golem', 'c12d_mole'];
export const C12D_LAKE_MON = ['c12d_slime', 'c12d_crab', 'c12d_fish'];
export const C12D_MINIONS = [...C12D_MT_MON, ...C12D_LAKE_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍（1 … その まま）
export const C12D_RECOLOR_BASE = { c12d_bat: 'ice_bat', c12d_golem: 'golem', c12d_mole: 'rock_mole', c12d_slime: 'marine_slime', c12d_crab: 'armor_crab', c12d_fish: 'c10b_fish' };
export const C12D_RECOLOR_SCALE = { c12d_crab: 1.2 };

// 中ボス: ポケット団の ロボ（はじめの 1体）と、出て くる 3人（数えない 形の 魔物 … addC12dHidden）
export const C12D_ROBO = 'c12d_robo';
export const C12D_MUSA = 'c12d_musa';
export const C12D_KOJI = 'c12d_koji';
export const C12D_NYANJI = 'c12d_nyanji';
export const C12D_TRIO = [C12D_MUSA, C12D_KOJI, C12D_NYANJI];
export const ROBO_NAME = 'ポケットロボ';
// 幕の ボス: 水のみ竜 ガブリュウ（ねむった すがたの え … c12d_gabryu_sleep）
export const C12D_GABRYU = 'c12d_gabryu';
export const C12D_GABRYU_SLEEP = 'c12d_gabryu_sleep';
export const GABRYU_NAME = 'ガブリュウ';
export const GABRYU_FULL = '水のみ竜ガブリュウ';
export const C12D_BOSSES = [C12D_ROBO, C12D_GABRYU];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
//   ポケット団は ロボが こわれた 時（ロボは たおした 数に 入る）
export const C12D_MEDAL = { [C12D_ROBO]: 'boss_c12d_pocket', [C12D_GABRYU]: 'boss_c12d_gabryu' };

// ポケット団の しかけ（battle-c12d.js の pocket）
//   role … 'robo' | 'musa' | 'koji' | 'nyanji'
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const POCKET = (o) => ({
  kind: 'pocket',
  few: { hp: [0.8, 0.8, 0.9, 1, 1.3], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.4, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const ROBO_DMGK = { k: 0.354, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const TRIO_DMGK = { k: 0.36, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.75], solo: 0.7 };
const POCKET_SPDK = { solo: 0.5 };
const ROBO_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.25, light: 1.0, dark: 1.0 };
const TRIO_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.1, light: 1.0, dark: 1.0 };

// ガブリュウの しかけ（battle-c12d.js の gabryu）
//   drink … 水を 飲む（first … はじめの 前ぶれまでの 本体の 番・every … その あとの 間。前ぶれの つぎの 本体の 番に 飲む）
//     stop … 前ぶれの 間に この わりあい（さいだいHP の）の ダメージを 当てると 止まる
//     heal … 飲んだ 時に 回復する HP（さいだいHP の わりあい）・atkUp … 飲む たびに 与える ダメージが ふえる わりあい（max 回まで）
const GABRYU = (o) => ({
  kind: 'gabryu', drink: { first: 2, every: 4, wait: 150, stop: 0.07, heal: 0.12, atkUp: 0.2, max: 3 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const GABRYU_DMGK = { k: 0.4, few: [0.95, 1, 1, 1, 1], bare: [0.55, 0.75], solo: 0.75 };
const GABRYU_SPDK = { solo: 0.5 };
const GABRYU_RES = { ...BOSS_STATUS, fire: 0.8, ice: 1.2, wind: 1.0, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };

export const MONSTERS_C12D = {
  // ── みなもとの 山の 洞窟（滝の うら・水の 流れる 道。Lv133〜134）──
  // たきうらコウモリ: つららコウモリの 色がえ（こい 青みどり）
  c12d_bat: {
    name: 'たきうらコウモリ', lv: 133, hp: 4560, mp: 200, str: 690, def: 440, agi: 320, mag: 440, exp: 11580, gold: 3920,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 0.8, wind: 1.2, bolt: 1.0, light: 1.1, dark: 0.8, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm12d_bt_fang' }, { w: 2, id: 'm12d_bt_echo', cond: 'notRecent:m12d_bt_echo' }, { w: 1, id: 'attack' }],
    desc: '滝のうらの、冷たい洞窟にすむコウモリ。水しぶきの音にまぎれて、飛びかかる。風がよく効く。',
  },
  // こけむしゴーレム: ストーンゴーレムの 色がえ（こけの みどり）
  c12d_golem: {
    name: 'こけむしゴーレム', lv: 134, hp: 4820, mp: 120, str: 730, def: 540, agi: 200, mag: 300, exp: 11700, gold: 3960,
    race: 'material', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3, blind: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm12d_gl_punch' }, { w: 1, id: 'm12d_gl_moss', cond: 'notRecent:m12d_gl_moss' }, { w: 2, id: 'attack' }],
    desc: '長いあいだ、湧き水を浴びて、こけだらけになった石の人形。爆発がよく効く。',
  },
  // いわしみずモグラ: 岩もぐらの 色がえ（しめった 茶色）
  c12d_mole: {
    name: 'いわしみずモグラ', lv: 133, hp: 4640, mp: 160, str: 710, def: 500, agi: 240, mag: 380, exp: 11600, gold: 3930,
    race: 'beast', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.2, wind: 1.0, bolt: 0.9, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm12d_ml_claw' }, { w: 2, id: 'm12d_ml_spout', cond: 'notRecent:m12d_ml_spout' }, { w: 1, id: 'attack' }],
    desc: '岩のすきまから、湧き水をほり当てるモグラ。氷がよく効く。',
  },

  // ── みなもと湖の まわり（Lv134〜135）──
  // みなもとぷるりん: マリンぷるりんの 色がえ（すんだ 水色）
  c12d_slime: {
    name: 'みなもとぷるりん', lv: 134, hp: 4500, mp: 260, str: 650, def: 470, agi: 300, mag: 520, exp: 11680, gold: 3950,
    race: 'slime', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 0.9, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm12d_sl_bounce' }, { w: 2, id: 'm12d_sl_mist', cond: 'notRecent:m12d_sl_mist' }, { w: 1, id: 'attack' }],
    desc: 'みなもと湖の、すんだ水からうまれたぷるりん。体の中が、すけて見える。雷がよく効く。',
  },
  // みずうみガニ: よろいガニを 少し 大きく・色がえ（あお むらさき）
  c12d_crab: {
    name: 'みずうみガニ', lv: 135, hp: 4800, mp: 140, str: 740, def: 560, agi: 210, mag: 320, exp: 11800, gold: 3990,
    race: 'beast', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 0.9, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm12d_cr_pinch' }, { w: 1, id: 'm12d_cr_shell', cond: 'notRecent:m12d_cr_shell' }, { w: 2, id: 'attack' }],
    desc: 'みなもと湖のほとりで、大きなハサミを振り上げるカニ。こうらがかたい。雷がよく効く。',
  },
  // あおぬしウオ: しずくウオの 色がえ（こい あい色）
  c12d_fish: {
    name: 'あおぬしウオ', lv: 135, hp: 4660, mp: 220, str: 700, def: 480, agi: 280, mag: 480, exp: 11780, gold: 3980,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 0.9, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm12d_fs_bite' }, { w: 2, id: 'm12d_fs_splash', cond: 'notRecent:m12d_fs_splash' }, { w: 1, id: 'attack' }],
    desc: 'みなもと湖のぬしと言われる、大きな青い魚。湖の水を、はねあげてくる。雷がよく効く。',
  },

  // ── 中ボス: ポケット団の ロボ（みなもとの 山の とちゅう。Lv134）──
  // ロボパンチ（1人）・ぐるぐるアーム（みんな）・ニャンジの ばくだん（みんな。ロボの まどから）
  [C12D_ROBO]: {
    name: ROBO_NAME, short: ROBO_NAME, lv: 134, hp: 4000, mp: 9999, str: 2200, def: 470, agi: 260, mag: 1150, exp: 16000, gold: 6000,
    race: 'material', size: 'l', boss: true, turns: 1, speed: 3.6, hit: 'smash', artScale: 0.5,
    dmgK: ROBO_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['p6_old_gear'], medal: C12D_MEDAL[C12D_ROBO] }, resist: ROBO_RES,
    c12d: POCKET({ role: 'robo' }),
    actions: [{ w: 3, id: 'm12r_punch' }, { w: 2, id: 'm12r_spin', cond: 'notRecent:m12r_spin' }, { w: 2, id: 'm12r_bomb', cond: 'notRecent:m12r_bomb' }],
    desc: 'ポケット団が、ワイダムから借りた、古いロボット。中に3人が乗っていて、こわすまで3人に攻撃が届かない。',
  },

  // ── 幕の ボス: 水のみ竜 ガブリュウ（みなもと湖。Lv135）──
  // かみつく（1人）・しっぽで はらう（1人）・みずの いき（みんな）・おおなみ（みんな）／ とくべつ … 湖の 水を 飲む（前ぶれの つぎの 番）
  [C12D_GABRYU]: {
    name: GABRYU_NAME, short: GABRYU_NAME, lv: 135, hp: 23500, mp: 9999, str: 2350, def: 470, agi: 260, mag: 1350, exp: 160000, gold: 50000,
    race: 'dragon', size: 'xl', boss: true, turns: 1, speed: 4.4, hit: 'bite', artScale: 0.5,
    dmgK: GABRYU_DMGK, spdK: GABRYU_SPDK,
    drops: { bonus: ['c12d_spring_drop', 'star_iron'], medal: C12D_MEDAL[C12D_GABRYU] }, resist: GABRYU_RES,
    c12d: GABRYU({ role: 'body' }),
    actions: [{ w: 3, id: 'm12g_bite' }, { w: 2, id: 'm12g_tail', cond: 'notRecent:m12g_tail' }, { w: 2, id: 'm12g_breath', cond: 'notRecent:m12g_breath' }, { w: 1, id: 'm12g_wave', cond: 'notRecent:m12g_wave' }],
    desc: 'みなもと湖でねむる、大きな水の竜。のどがかわくと目をさまし、湖の水を、ごくごくと飲んでしまう。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC12dHidden を よぶ）
//   c12d_musa・c12d_koji・c12d_nyanji … ロボから 出て くる ポケット団（え は 第1幕の ポケット団と 同じ）
//   c12d_gabryu_sleep … ねむった ガブリュウの え（台本の showMon でも 使える）
const TRIO = (o) => ({
  lv: 134, mp: 9999, def: 440, mag: 1100,
  race: 'human', size: 'l', boss: true, turns: 1, hit: 'slash', artScale: 0.5, noBefriend: true, hidden: true,
  dmgK: TRIO_DMGK, spdK: POCKET_SPDK, resist: TRIO_RES,
  ...o,
});
export const C12D_HIDDEN = {
  [C12D_MUSA]: TRIO({
    name: MUSA_NAME, short: MUSA_NAME, hp: 700, str: 2100, agi: 270, speed: 1.4, exp: 8000, gold: 2600,
    drops: { bonus: ['star_iron'] }, c12d: POCKET({ role: 'musa' }),
    actions: [{ w: 3, id: 'm12m_whip' }, { w: 1, id: 'm12m_kiss', cond: 'notRecent:m12m_kiss' }, { w: 2, id: 'attack' }],
    desc: 'ポケット団の、気の強いリーダー。ロボがこわれて、飛び出してきた。',
  }),
  [C12D_KOJI]: TRIO({
    name: KOJI_NAME, short: KOJI_NAME, hp: 700, str: 2050, agi: 260, speed: 1.35, hit: 'smash', exp: 8000, gold: 2600,
    drops: { bonus: ['cloud_cotton'] }, c12d: POCKET({ role: 'koji' }),
    actions: [{ w: 2, id: 'm12k_petal', cond: 'notRecent:m12k_petal' }, { w: 3, id: 'm12k_kick' }, { w: 1, id: 'attack' }],
    desc: 'ポケット団の、かっこつけの相棒。ロボがこわれて、飛び出してきた。',
  }),
  [C12D_NYANJI]: TRIO({
    name: NYANJI_NAME, short: NYANJI_NAME, hp: 600, str: 2000, agi: 320, speed: 1.45, race: 'beast', size: 'm', exp: 7000, gold: 2200,
    drops: { bonus: ['magic_powder'] }, c12d: POCKET({ role: 'nyanji' }),
    actions: [{ w: 2, id: 'm12n_bomb', cond: 'notRecent:m12n_bomb' }, { w: 2, id: 'm12n_net', cond: 'notRecent:m12n_net' }, { w: 2, id: 'm12n_peel', cond: 'notRecent:m12n_peel' }, { w: 2, id: 'm12n_scratch' }],
    desc: 'ポケット団の、しゃべるねこ。ロボがこわれて、飛び出してきた。',
  }),
  [C12D_GABRYU_SLEEP]: { name: GABRYU_NAME, lv: 135, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC12dHidden(table) {
  for (const [id, v] of Object.entries(C12D_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C12D_MAT_DROPS = {
  c12d_bat: ['shade_drop', 4],
  c12d_golem: ['earth_root', 3],
  c12d_mole: ['iron_shard', 3],
  c12d_slime: ['pretty_shell', 3],
  c12d_crab: ['pretty_shell', 3],
  c12d_fish: ['silver_shard', 3],
};
