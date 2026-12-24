// 第5部「名もない大地」第1章 第1幕「大きな足跡」の 魔物・ボス（戦いの 係。docs/plan-part5.md の 3・さいごの「実装メモ（第1章 第1幕 戦いと 品）」）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は 絵の 係。ボスの しかけは shared/battle-c15a.js
//
// ふつうの 魔物 8しゅ（どれも 仲間に なる。region: 8 … 名もない大地）
//   海岸 Lv155 タタタリュウ・カイガメリュウ・ヨコドリュウ ／ 草の 海の 入口 Lv156 ゴッツンリュウ・コブンブン・ウマバッタ ／ どうくつ Lv157 マキマイマイ・フワランプ
// 中ボス「大ガニの きょうだい」（チョキ … 赤・右の はさみが 大きい／パチ … 青・左の はさみが 大きい）
//   2ひきの 番 合わせて every 回ごとに 前ぶれ「はさみを 振り上げた」→ つぎの 番に 名前の 人を はさむ。その 前に 攻撃を 当てると ぶつかって 目を 回す
// ボス「大ヤドカリのヤドロック」
//   石の貝（呪文が 効く）と 鏡の貝（武器が 効く）を 着がえる。貝を ぬぐ 前ぶれ → はだか（攻めどき）→ 空から 新しい 貝が どーん（守る）
//   どちらも たおさない: HP が 1 に なると 砂に もぐる・座りこむ（勝ち）
// ・数（dmgK・hp・speed・人数の 表）は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C15A_MINIONS = ['c15a_runner', 'c15a_shellback', 'c15a_gullsaur', 'c15a_dome', 'c15a_armor', 'c15a_bug', 'c15a_snail', 'c15a_jelly'];
export const C15A_TWIN = 'c15a_twin';
export const C15A_TWIN2 = 'c15a_twin2';
export const C15A_HERMIT = 'c15a_hermit';
export const TWIN_NAME = 'チョキとパチ';
export const TWIN_SHORT = { [C15A_TWIN]: 'チョキ', [C15A_TWIN2]: 'パチ' };
export const HERMIT_SHORT = 'ヤドロック';
export const C15A_BOSSES = [C15A_TWIN, C15A_TWIN2, C15A_HERMIT];
// ボスの 小さな メダル（c.medalSpots の id。大ガニは 2ひきで 1つ）
export const C15A_MEDAL = { [C15A_TWIN]: 'boss_c15a_twin', [C15A_HERMIT]: 'boss_c15a_hermit' };

// 大ガニの しかけ（battle-c15a.js の twin）
//   clash … first … はじめの 前ぶれまでの 2ひきの 番〈合わせて〉・every … その あと・wait … 前ぶれの 間 つぎの 番まで のびる ゲージ・
//     pinch … はさまれた 力〈最大HP の わりあい。1人〉・guardCut … 守った 人の わりあい・dizzy … 目を 回して いる 間の ダメージの 倍・rest … 目を 回す 長さ〈ゲージ〉・rush … 1ぴきに なった 時の 早さの 倍
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const TWIN = (o = {}) => ({
  kind: 'twin', clash: { first: 4, every: 6, wait: 480, pinch: 0.78, guardCut: 0.34, dizzy: 1.4, rest: 150, rush: 1.7 },
  few: { hp: [0.8, 0.72, 0.82, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.66, 0.78], atk: [0.9, 0.95] },
  solo: { hp: 0.46, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const TWIN_DMGK = { k: 1.52, few: [0.95, 1, 1, 1, 1], bare: [0.62, 0.8], solo: 0.4 };
const TWIN_SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const TWIN_RES = { ...BOSS_STATUS, fire: 1.1, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };
const crab = (name, side, o) => ({
  name, lv: 156, mp: 9999, hp: 14600, str: 2560, def: 500, agi: 300, mag: 1480, speed: 4.4, exp: 60000, gold: 21000,
  race: 'beast', size: 'l', boss: true, turns: 1, hit: 'slash', region: 8, spdK: TWIN_SPDK, dmgK: TWIN_DMGK, resist: TWIN_RES, c15a: { ...TWIN(), side }, ...o,
});

// ヤドロックの しかけ（battle-c15a.js の hermit）
//   shell … every … 着がえまでの 本体の 番・wait … きゅうくつの 間 のびる ゲージ・bare … はだかの 間 のびる ゲージ〈1回 攻撃して、1回 守れる 長さ〉・
//     weak・hard … 貝に 合う 攻撃・合わない 攻撃の 倍・naked … はだかの 倍・drop … ドスーンの 力〈最大HP の わりあい。みんな〉・guardCut … 守った 人の わりあい
const HERMIT = (o = {}) => ({
  kind: 'hermit', shell: { every: 4, wait: 60, bare: 440, weak: 1.15, hard: 0.7, naked: 1.5, drop: 0.65, guardCut: 0.45 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.8, 0.72], atk: [0.95, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});

export const MONSTERS_C15A = {
  // ── はじまりの 海岸（Lv155）──
  c15a_runner: {
    name: 'タタタリュウ', lv: 155, hp: 5420, mp: 160, str: 900, def: 520, agi: 430, mag: 420, exp: 15200, gold: 5120,
    race: 'dragon', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_rn_kick' }, { w: 2, id: 'm15_rn_dash', cond: 'notRecent:m15_rn_dash' }, { w: 1, id: 'attack' }],
    desc: '波打ちぎわを、タタタと走り回る、足の早い竜。止まると転ぶので、止まらない。氷がよく効く。',
  },
  c15a_shellback: {
    name: 'カイガメリュウ', lv: 155, hp: 5860, mp: 180, str: 840, def: 740, agi: 220, mag: 500, exp: 15240, gold: 5140,
    race: 'dragon', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_sb_roll' }, { w: 1, id: 'm15_sb_shut', cond: 'notRecent:m15_sb_shut' }, { w: 2, id: 'attack' }],
    desc: '背中に、大きな二枚貝を乗せた竜。雨がふると、中に入って、ふたをする。雷がよく効く。',
  },
  c15a_gullsaur: {
    name: 'ヨコドリュウ', lv: 155, hp: 5260, mp: 200, str: 860, def: 500, agi: 410, mag: 480, exp: 15220, gold: 5130,
    race: 'dragon', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 0.6, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.6, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_gs_snatch' }, { w: 2, id: 'm15_gs_flock', cond: 'notRecent:m15_gs_flock' }, { w: 1, id: 'attack' }],
    desc: '海鳥のような顔の、小さな翼竜。お弁当を横から取るのが、とても上手。爆発がよく効く。',
  },
  // ── 草の 海の 入口（Lv156）──
  c15a_dome: {
    name: 'ゴッツンリュウ', lv: 156, hp: 5780, mp: 160, str: 940, def: 640, agi: 280, mag: 420, exp: 15400, gold: 5190,
    race: 'dragon', size: 'm', hit: 'bash', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm15_dm_bump' }, { w: 2, id: 'm15_dm_quake', cond: 'notRecent:m15_dm_quake' }, { w: 1, id: 'attack' }],
    desc: '頭が、石のように固くて丸い竜。あいさつは、いつも頭突き。風がよく効く。',
  },
  c15a_armor: {
    name: 'コブンブン', lv: 156, hp: 6020, mp: 140, str: 910, def: 760, agi: 200, mag: 420, exp: 15440, gold: 5210,
    race: 'dragon', size: 'l', hit: 'smash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_ar_club' }, { w: 2, id: 'm15_ar_swing', cond: 'notRecent:m15_ar_swing' }, { w: 1, id: 'attack' }],
    desc: 'しっぽの先に、大きなこぶがある、よろいの竜。うれしいと、こぶをブンブン回す。近付かない方がいい。炎がよく効く。',
  },
  c15a_bug: {
    name: 'ウマバッタ', lv: 156, hp: 5180, mp: 160, str: 880, def: 500, agi: 460, mag: 420, exp: 15420, gold: 5200,
    race: 'beast', size: 'm', hit: 'bash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.6, sleep: 0.5, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_bg_hop' }, { w: 2, id: 'm15_bg_chirp', cond: 'notRecent:m15_bg_chirp' }, { w: 1, id: 'attack' }],
    desc: '馬くらい大きなバッタ。乗せてもらうと、一歩目で空、二歩目で草の中。炎がよく効く。',
  },
  // ── 貝がらの どうくつ（Lv157）──
  c15a_snail: {
    name: 'マキマイマイ', lv: 157, hp: 5700, mp: 260, str: 800, def: 700, agi: 180, mag: 620, exp: 15620, gold: 5270,
    race: 'slime', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 0.8, poison: 0.4, sleep: 0.6, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_sn_spin' }, { w: 2, id: 'm15_sn_uzu', cond: 'notRecent:m15_sn_uzu' }, { w: 1, id: 'attack' }],
    desc: 'うずまきの貝を背負った、のんびり屋。急いでいる日も、見た目では分からない。雷がよく効く。',
  },
  c15a_jelly: {
    name: 'フワランプ', lv: 157, hp: 5340, mp: 300, str: 760, def: 520, agi: 320, mag: 680, exp: 15600, gold: 5260,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 0.6, light: 0.6, dark: 1.0, poison: 0.2, sleep: 0.4, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_jl_zap' }, { w: 1, id: 'm15_jl_glow', cond: ['hpBelow:0.7', 'notRecent:m15_jl_glow'] }, { w: 2, id: 'attack' }],
    desc: '洞窟をふわふわ飛ぶ、光るクラゲ。暗い道で会うと、少しほっとする。風がよく効く。',
  },

  // ── 中ボス「大ガニの きょうだい」（2ひき いっしょ。どうくつ 2階）──
  [C15A_TWIN]: crab('大ガニのチョキ', 'right', {
    short: 'チョキ', drops: { bonus: ['c15a_big_pearl', 'star_iron'], medal: C15A_MEDAL[C15A_TWIN] },
    actions: [{ w: 3, id: 'm15t_choki' }, { w: 2, id: 'm15t_foam', cond: 'notRecent:m15t_foam' }],
    desc: '赤い大ガニの兄。右のはさみが、とても大きい。じゃんけんでは、チョキしか出せない。弟とは、一度も勝負がついていない。',
  }),
  [C15A_TWIN2]: crab('大ガニのパチ', 'left', {
    short: 'パチ', agi: 310, drops: { bonus: ['cloud_cotton'] },
    actions: [{ w: 3, id: 'm15t_pachi' }, { w: 2, id: 'm15t_sand', cond: 'notRecent:m15t_sand' }],
    desc: '青い大ガニの弟。左のはさみが、とても大きい。うれしいと、はさみをパチパチ鳴らす。じゃんけんは、いつもあいこ。',
  }),

  // ── ボス「大ヤドカリのヤドロック」（どうくつ 3階）──
  [C15A_HERMIT]: {
    name: '大ヤドカリのヤドロック', short: HERMIT_SHORT, lv: 157, mp: 9999, hp: 23500, str: 2640, def: 520, agi: 300, mag: 1500, speed: 5.2, exp: 126000, gold: 44000,
    race: 'beast', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: { solo: 0.5, bare: [0.75, 0.9] },
    dmgK: { k: 1.77, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.78], solo: 0.51 },
    resist: { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 }, c15a: HERMIT(),
    drops: { bonus: ['c15a_shell_flute', 'star_iron'], medal: C15A_MEDAL[C15A_HERMIT] },
    actions: [{ w: 3, id: 'm15h_punch' }, { w: 2, id: 'm15h_spin', cond: 'notRecent:m15h_spin' }],
    desc: '洞窟のてっぺんに住む、大きなヤドカリ。石の貝と鏡の貝を、その日の気分で着がえる。はだかを見られるのが、はずかしい。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C15A_MAT_DROPS = {
  c15a_runner: ['dragon_scale', 3],
  c15a_shellback: ['pretty_shell', 3],
  c15a_gullsaur: ['wind_feather', 3],
  c15a_dome: ['earth_stone', 3],
  c15a_armor: ['iron_shard', 3],
  c15a_bug: ['beast_fang', 3],
  c15a_snail: ['pretty_shell', 3],
  c15a_jelly: ['star_sand', 3],
};
