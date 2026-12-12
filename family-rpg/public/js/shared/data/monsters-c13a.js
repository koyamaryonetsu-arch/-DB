// 第4部 第2章 第1幕「食べ物の国」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 11-3・11-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// え は client/render/c13a-art.js。ボスの しかけは shared/battle-c13a.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c13a.js）: t13a_road（ハーベスタへの 道。Lv137）・t13a_store（大食料庫。Lv138）・t13a_cave（森の 洞窟。Lv139）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   道 … むぎつぶドリ（ひばなドリ）・ころころイモ（どんぐりん）
//   大食料庫 … チーズネズミ（ひのこネズミ）・ジャムぷるりん（ぷるりん）
//   森の 洞窟 … もりもりキノコ（こぶしキノコ）・ぬすみばこ（ばけばこ）
//
// ・中ボス「つまみぐい 3きょうだい」（大食料庫の とちゅう。Lv138）… グリンチョの 手下の 小鬼 3びき（パック・モグ・ペロ）
//   1. ときどき 1ぴきが 前ぶれ「パンの山に、手をのばした…」→ その 子の つぎの 番に パンを 食べて HP が 回復する
//   2. 前ぶれの 間に、その 子に 攻撃を 当てると 食べるのを 止められる（しくみは これ 1つ）
//   3. たおれない（HP 1 で おなかを かかえて にげて いく）。3びき そろって にげると 勝ち
//   え は いたずらゴブリンの 色がえ（3びき べつの 色）
// ・幕の ボス「みどりの グリンチョ」（森の 洞窟。Lv139。もとの お話の 名前・え は 使わない もじり）
//   1. 前ぶれ「ごちそうの山を、ぜんぶ抱えあげた！」（攻撃 しない）→ つぎの 番に ごちそうの 山を 投げる（みんなに 大きな ダメージ）
//   2. 前ぶれの 間に「防御」・守りの 技（守りを 上げる・かばう）を した 人は、大きく へらせる（しくみは これ 1つ）
//   3. HP が 1 に なると すわりこんで ないて しまう（たおさない。勝ち）
// ・グリンチョの え は 2倍の こまかさ（artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch13.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C13A_ROAD_MON = ['c13a_bird', 'c13a_potato'];
export const C13A_STORE_MON = ['c13a_rat', 'c13a_jam'];
export const C13A_CAVE_MON = ['c13a_mush', 'c13a_box'];
export const C13A_MINIONS = [...C13A_ROAD_MON, ...C13A_STORE_MON, ...C13A_CAVE_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍（1 … その まま）
export const C13A_RECOLOR_BASE = { c13a_bird: 'ember_bird', c13a_potato: 'donguri', c13a_rat: 'hinezumi', c13a_jam: 'pururin', c13a_mush: 'kobushi', c13a_box: 'mimic' };
export const C13A_RECOLOR_SCALE = { c13a_bird: 1.3, c13a_potato: 1.5, c13a_rat: 1.3, c13a_jam: 1.6, c13a_mush: 1.4, c13a_box: 1.25 };

// 中ボス: つまみぐい 3きょうだい（パック・モグ・ペロ）
export const C13A_PACK = 'c13a_pack';
export const C13A_MOG = 'c13a_mog';
export const C13A_PERO = 'c13a_pero';
export const C13A_SNACKS = [C13A_PACK, C13A_MOG, C13A_PERO];
export const PACK_NAME = 'パック';
export const MOG_NAME = 'モグ';
export const PERO_NAME = 'ペロ';
export const SNACK_NAME = 'つまみぐい3兄弟';
// 3きょうだいの え の もと（いたずらゴブリンの 色がえ）と 大きさの 倍
export const C13A_SNACK_BASE = 'goblin';
export const C13A_SNACK_SCALE = { [C13A_PACK]: 1.4, [C13A_MOG]: 1.55, [C13A_PERO]: 1.25 };
// 幕の ボス: みどりの グリンチョ（すわりこんだ すがたの え … c13a_grincho_sit）
export const C13A_GRINCHO = 'c13a_grincho';
export const C13A_GRINCHO_SIT = 'c13a_grincho_sit';
export const GRINCHO_NAME = 'グリンチョ';
export const GRINCHO_FULL = 'みどりのグリンチョ';
export const C13A_BOSSES = [...C13A_SNACKS, C13A_GRINCHO];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
//   3きょうだいは いちばん 上の パック（にげた 時に たおした 数に 入る）
export const C13A_MEDAL = { [C13A_PACK]: 'boss_c13a_snack', [C13A_GRINCHO]: 'boss_c13a_grincho' };

// 3きょうだいの しかけ（battle-c13a.js の snack）
//   role … 'pack' | 'mog' | 'pero'
//   eat … パンを 食べる（first … はじめの 前ぶれまでの 3びきの 番の 数・every … その あとの 間・wait … 前ぶれの あと つぎの 番まで のびる ゲージ・
//     heal … 食べた 時に 回復する HP〈その 子の さいだいHP の わりあい〉・hurt … HP が この わりあい より 少ない 子が 手を のばす）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const SNACK = (o) => ({
  kind: 'snack',
  eat: { first: 3, every: 3, wait: 140, heal: 0.4, hurt: 0.9 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.3], atk: [1, 0.9, 0.95, 1, 1.05] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.4, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const SNACK_DMGK = { k: 0.403, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.75], solo: 0.7 };
const SNACK_SPDK = { solo: 0.5 };
const SNACK_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.2, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.25, dark: 0.8 };

// グリンチョの しかけ（battle-c13a.js の grincho）
//   feast … ごちそうの 山を 投げる（first … はじめの 前ぶれまでの 本体の 番・every … その あと。前ぶれの つぎの 本体の 番に 投げる・
//     wait … 抱えあげて いる 間 つぎの 番まで のびる ゲージ・mult … 投げる 力〈物理。みんな〉・guardCut … 前ぶれの 間に 守った 人の ダメージの 倍）
const GRINCHO = (o) => ({
  kind: 'grincho', feast: { first: 2, every: 4, wait: 450, mult: 1.35, guardCut: 0.35 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const GRINCHO_DMGK = { k: 0.64, few: [0.95, 1, 1, 1, 1], bare: [0.55, 0.75], solo: 0.75 };
const GRINCHO_SPDK = { solo: 0.5 };
const GRINCHO_RES = { ...BOSS_STATUS, fire: 1.2, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.2, dark: 0.8 };

export const MONSTERS_C13A = {
  // ── ハーベスタへの 道（麦畑の 道。Lv137）──
  // むぎつぶドリ: ひばなドリの 色がえ（麦の 金色）
  c13a_bird: {
    name: 'むぎつぶドリ', lv: 137, hp: 4700, mp: 200, str: 710, def: 450, agi: 330, mag: 460, exp: 12000, gold: 4050,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 0.8, bolt: 1.25, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm13a_bd_peck' }, { w: 2, id: 'm13a_bd_wind', cond: 'notRecent:m13a_bd_wind' }, { w: 1, id: 'attack' }],
    desc: '実りの国の麦畑で、麦つぶをついばむ鳥。おなかいっぱいだと、気があらくなる。雷がよく効く。',
  },
  // ころころイモ: どんぐりんの 色がえ（イモの 茶色）
  c13a_potato: {
    name: 'ころころイモ', lv: 137, hp: 4900, mp: 120, str: 740, def: 540, agi: 200, mag: 300, exp: 12050, gold: 4060,
    race: 'plant', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.3, ice: 1.0, wind: 0.9, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm13a_pt_roll' }, { w: 1, id: 'm13a_pt_skin', cond: 'notRecent:m13a_pt_skin' }, { w: 2, id: 'attack' }],
    desc: '畑から転がり出た、大きなおイモ。坂道を見ると、ころころ転がりたくなる。炎がよく効く。',
  },

  // ── 大食料庫（たる・つぼ・パンの 山。Lv138）──
  // チーズネズミ: ひのこネズミの 色がえ（チーズの 黄色）
  c13a_rat: {
    name: 'チーズネズミ', lv: 138, hp: 4760, mp: 160, str: 730, def: 500, agi: 300, mag: 400, exp: 12120, gold: 4080,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.25, wind: 1.0, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm13a_rt_bite' }, { w: 2, id: 'm13a_rt_smell', cond: 'notRecent:m13a_rt_smell' }, { w: 1, id: 'attack' }],
    desc: '大食料庫のチーズを、こっそりかじるネズミ。体から、チーズのにおいがする。氷がよく効く。',
  },
  // ジャムぷるりん: ぷるりんの 色がえ（いちごジャムの 赤）
  c13a_jam: {
    name: 'ジャムぷるりん', lv: 138, hp: 4680, mp: 260, str: 680, def: 480, agi: 280, mag: 540, exp: 12100, gold: 4080,
    race: 'slime', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 0.9, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm13a_jm_splat' }, { w: 2, id: 'm13a_jm_goo', cond: 'notRecent:m13a_jm_goo' }, { w: 1, id: 'attack' }],
    desc: 'ジャムのびんから、飛び出したぷるりん。体が、あまずっぱい。雷がよく効く。',
  },

  // ── 森の 洞窟（グリンチョの すみか。Lv139）──
  // もりもりキノコ: こぶしキノコの 色がえ（森の 赤むらさき）
  c13a_mush: {
    name: 'もりもりキノコ', lv: 139, hp: 4880, mp: 220, str: 740, def: 520, agi: 220, mag: 480, exp: 12240, gold: 4120,
    race: 'plant', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.3, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm13a_ms_bonk' }, { w: 2, id: 'm13a_ms_spore', cond: 'notRecent:m13a_ms_spore' }, { w: 1, id: 'attack' }],
    desc: '森の洞窟で、もりもり育った大きなキノコ。かさから、ねむくなるこなを出す。炎がよく効く。',
  },
  // ぬすみばこ: ばけばこの 色がえ（こい 緑。グリンチョの ぬすんだ 物を 入れる はこ）
  c13a_box: {
    name: 'ぬすみばこ', lv: 139, hp: 5000, mp: 140, str: 770, def: 580, agi: 230, mag: 340, exp: 12300, gold: 4140,
    race: 'material', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.2, dark: 0.7, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm13a_bx_chomp' }, { w: 1, id: 'm13a_bx_lid', cond: 'notRecent:m13a_bx_lid' }, { w: 2, id: 'attack' }],
    desc: 'ぬすんだごちそうを、ためこむ箱。中から、いいにおいがする。爆発がよく効く。',
  },

  // ── 中ボス: つまみぐい 3きょうだい（大食料庫の とちゅう。Lv138）──
  // パック … フォークで つつく（1人）・おさらなげ（みんな）／ モグ … おなかタックル（1人）・おおげっぷ（みんな）／
  // ペロ … すばやい ひっかき（1人）・こしょうふりかけ（みんな）／ とくべつ … パンの 山に 手を のばす → パンを 食べる
  [C13A_PACK]: {
    name: PACK_NAME, short: PACK_NAME, lv: 138, hp: 4700, mp: 9999, str: 2050, def: 440, agi: 270, mag: 1100, exp: 32000, gold: 11800,
    race: 'demon', size: 'm', boss: true, turns: 1, speed: 2.2, hit: 'slash',
    dmgK: SNACK_DMGK, spdK: SNACK_SPDK,
    drops: { bonus: ['star_iron'], medal: C13A_MEDAL[C13A_PACK] }, resist: SNACK_RES,
    c13a: SNACK({ role: 'pack' }),
    actions: [{ w: 3, id: 'm13s_fork' }, { w: 2, id: 'm13s_dish', cond: 'notRecent:m13s_dish' }, { w: 1, id: 'attack' }],
    desc: 'つまみぐい3兄弟の、一番上の兄。大きなフォークを持っている。グリンチョの手下。',
  },
  [C13A_MOG]: {
    name: MOG_NAME, short: MOG_NAME, lv: 138, hp: 5100, mp: 9999, str: 2000, def: 460, agi: 240, mag: 1100, exp: 32000, gold: 11800,
    race: 'demon', size: 'm', boss: true, turns: 1, speed: 2.1, hit: 'smash',
    dmgK: SNACK_DMGK, spdK: SNACK_SPDK,
    drops: { bonus: ['cloud_cotton'] }, resist: SNACK_RES,
    c13a: SNACK({ role: 'mog' }),
    actions: [{ w: 3, id: 'm13s_belly' }, { w: 2, id: 'm13s_burp', cond: 'notRecent:m13s_burp' }, { w: 1, id: 'attack' }],
    desc: 'つまみぐい3兄弟の、真ん中の子。いつも、もぐもぐ食べている。グリンチョの手下。',
  },
  [C13A_PERO]: {
    name: PERO_NAME, short: PERO_NAME, lv: 138, hp: 4150, mp: 9999, str: 1950, def: 420, agi: 320, mag: 1100, exp: 28000, gold: 10200,
    race: 'demon', size: 'm', boss: true, turns: 1, speed: 2.35, hit: 'slash',
    dmgK: SNACK_DMGK, spdK: SNACK_SPDK,
    drops: { bonus: ['magic_powder'] }, resist: SNACK_RES,
    c13a: SNACK({ role: 'pero' }),
    actions: [{ w: 3, id: 'm13s_scratch' }, { w: 2, id: 'm13s_pepper', cond: 'notRecent:m13s_pepper' }, { w: 1, id: 'attack' }],
    desc: 'つまみぐい3兄弟の、一番下の子。すばしこくて、お皿をぺろりとなめる。グリンチョの手下。',
  },

  // ── 幕の ボス: みどりの グリンチョ（森の 洞窟。Lv139）──
  // みどりの ツメ（1人）・ふくろ ぶんまわし（1人）・パンくず ふぶき（みんな）・いじわる 高わらい（みんな）／
  // とくべつ … ごちそうを 抱えあげる（前ぶれ）→ ごちそうなげ（みんな。前ぶれの 間に 守った 人は へる）
  [C13A_GRINCHO]: {
    name: GRINCHO_NAME, short: GRINCHO_NAME, lv: 139, hp: 24000, mp: 9999, str: 2400, def: 480, agi: 260, mag: 1380, exp: 170000, gold: 52000,
    race: 'demon', size: 'xl', boss: true, turns: 1, speed: 5.4, hit: 'slash', artScale: 0.5,
    dmgK: GRINCHO_DMGK, spdK: GRINCHO_SPDK,
    drops: { bonus: ['c13a_feast_sack', 'star_iron'], medal: C13A_MEDAL[C13A_GRINCHO] }, resist: GRINCHO_RES,
    c13a: GRINCHO({ role: 'body' }),
    actions: [{ w: 3, id: 'm13g_claw' }, { w: 2, id: 'm13g_sack', cond: 'notRecent:m13g_sack' }, { w: 2, id: 'm13g_crumb', cond: 'notRecent:m13g_crumb' }, { w: 1, id: 'm13g_laugh', cond: 'notRecent:m13g_laugh' }],
    desc: '森の洞窟にすむ、緑の毛むくじゃら。昔、実りの国のごちそうを、全部ぬすんだと言われている。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC13aHidden を よぶ）
//   c13a_grincho_sit … すわりこんで ないて いる グリンチョの え（台本の showMon でも 使える）
export const C13A_HIDDEN = {
  [C13A_GRINCHO_SIT]: { name: GRINCHO_NAME, lv: 139, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC13aHidden(table) {
  for (const [id, v] of Object.entries(C13A_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C13A_MAT_DROPS = {
  c13a_bird: ['cloud_cotton', 4],
  c13a_potato: ['earth_root', 3],
  c13a_rat: ['iron_shard', 3],
  c13a_jam: ['magic_powder', 4],
  c13a_mush: ['earth_root', 3],
  c13a_box: ['silver_shard', 3],
};
