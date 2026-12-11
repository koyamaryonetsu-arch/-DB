// 第4部 第1章 第2幕「大うずの帯」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 7-1・7-3・7-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける）
// え は client/render/c12b-art.js。ボスの しかけは shared/battle-c12b.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c12b.js）: t12b_sea（大うずの 海。船の 上。Lv129〜130）・t12b_shell（うず巻き貝の 館。Lv130〜131）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   大うずの 海 … うずまきクラゲ（鏡くらげ）・うずしおイカ（大王イカを 小さく）・うずしお魚人（魚人の海賊）
//   うず巻き貝の 館 … まき貝の番兵（うずまきガイ）・真珠ゴーレム（サンゴゴーレム）・うずの歌姫（あわの歌姫）
//
// ・中ボス「ヌルリと ニュルリ」（館の とちゅう。Lv130）… 海の 魔女の 手下の うつぼ 2ひき（2体の 敵。海蛇の 絵を 大きく 色がえ）
//   いつも いっしょに 動く。1ぴき だけ 先に たおすと、のこった 1ぴきが おこって 強く なる（しくみは これ 1つ）。
//   2ひきの HP が 大きく ちがって くると 前ぶれ（のこる 方が 目を つり上げる）
// ・幕の ボス「海の魔女ウズーラ」（魔女の 広間。Lv131）… 本体 ＋ むねの 貝の首かざり（2体の 敵。首かざりは ねらえる 部分）
//   声を うばう: 前ぶれ → つぎの 番に 1人の 声を 貝に 入れる（その 人は 呪文が 使えない ＝ マホトーン）。
//   首かざりを こわすと 声が もどる。こわれた 首かざりは、本体が regrow 回 動くと また つける（それまで 声は うばえない）。
//   HP が 半分で 大きく なる（え と 技の 種類が かわる だけ）。本体の HP が 1 に なると 勝ち（もとの 大きさに しぼむ）
//   もとは リトル・マーメイドの アースラ（名前・せりふは もじり。そのまま 写さない）
// ・ボスの え は 2倍の こまかさ（size は 2倍・artScale: 0.5）。うつぼは 今 ある 絵の 色がえ（え の 方で 大きく）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch12.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C12B_SEA_MON = ['c12b_jelly', 'c12b_squid', 'c12b_merman'];
export const C12B_SHELL_MON = ['c12b_conch', 'c12b_coral', 'c12b_siren'];
export const C12B_MINIONS = [...C12B_SEA_MON, ...C12B_SHELL_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍（1 … その まま）
export const C12B_RECOLOR_BASE = { c12b_jelly: 'mirror_jelly', c12b_squid: 'giant_squid', c12b_merman: 'fish_pirate', c12b_conch: 'uzumaki_gai', c12b_coral: 'coral_golem', c12b_siren: 'foam_siren' };
export const C12B_RECOLOR_SCALE = { c12b_squid: 0.5, c12b_conch: 1.2 };

// 中ボス: ヌルリと ニュルリ
export const C12B_NURURI = 'c12b_nururi';
export const C12B_NYURURI = 'c12b_nyururi';
export const C12B_EELS = [C12B_NURURI, C12B_NYURURI];
export const NURURI_NAME = 'ヌルリ';
export const NYURURI_NAME = 'ニュルリ';
export const EELS_NAME = 'ヌルリとニュルリ';
// 幕の ボス: 海の魔女ウズーラ・貝の首かざり
export const C12B_UZURA = 'c12b_uzura';
export const C12B_NECK = 'c12b_necklace';
export const UZURA_NAME = 'ウズーラ';
export const UZURA_FULL = '海の魔女ウズーラ';
export const NECK_NAME = '貝の首飾り';
export const C12B_BOSSES = [...C12B_EELS, C12B_UZURA, C12B_NECK];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
export const C12B_MEDAL = { [C12B_NURURI]: 'boss_c12b_eels', [C12B_UZURA]: 'boss_c12b_uzura' };

// うつぼの しかけ（battle-c12b.js の eels）
//   mad … 1ぴき だけ たおれた 時、のこった 方の 与える ダメージ（atk）・速さ（spd）の 倍
//   warnGap … 2ひきの HP の わりあいが これ いじょう ちがうと 前ぶれ（1回）・warnLow … 前ぶれは HP の 少ない 方が これ いか の 時
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const EELS = (o) => ({
  kind: 'eels', mad: { atk: 1.75, spd: 1.5 }, warnGap: 0.3, warnLow: 0.65,
  few: { hp: [0.75, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.5, 0.75], atk: [1, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const EELS_DMGK = { k: 0.385, few: [0.95, 1, 1, 1, 1.05], bare: [0.55, 0.75], solo: 0.6 };
const EELS_SPDK = { solo: 0.5 };
const EELS_RES = { ...BOSS_STATUS, fire: 1.0, ice: 0.8, wind: 1.0, bolt: 1.25, light: 1.0, dark: 0.9 };

// ウズーラの しかけ（battle-c12b.js の uzura）
//   steal … 声を うばう（first … はじめの 前ぶれまでの 本体の 番・every … その あとの 間）。前ぶれの つぎの 本体の 番に うばう
//   regrow … 首かざりが こわれてから、本体が この 回数 動くと また つける・bigAt … HP の わりあいが これ いか で 大きく なる
const UZURA = (o) => ({
  kind: 'uzura', steal: { first: 2, every: 4 }, regrow: 6, bigAt: 0.5,
  few: { hp: [0.8, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const UZURA_DMGK = { k: 0.268, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const UZURA_SPDK = { solo: 0.5 };
const UZURA_RES = { ...BOSS_STATUS, fire: 1.0, ice: 0.8, wind: 1.0, bolt: 1.25, light: 1.15, dark: 0.7 };
const NECK_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };

// 大きく なった あとの 技（battle-c12b.js が 本体の actions を かえる）
export const UZURA_BIG_ACTIONS = [{ w: 3, id: 'm12u_slam' }, { w: 2, id: 'm12u_wave', cond: 'notRecent:m12u_wave' }, { w: 1, id: 'm12u_whirl', cond: 'notRecent:m12u_whirl' }];

export const MONSTERS_C12B = {
  // ── 大うずの 海（船の 上。Lv129〜130）──
  // うずまきクラゲ: 鏡くらげの 色がえ（うすい 水色に むらさきの うず）
  c12b_jelly: {
    name: 'うずまきクラゲ', lv: 129, hp: 4360, mp: 240, str: 630, def: 450, agi: 270, mag: 480, exp: 11000, gold: 3760,
    race: 'slime', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.1, ice: 0.8, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mp', 160] },
    actions: [{ w: 3, id: 'm12b_jl_sting' }, { w: 2, id: 'm12b_jl_spin', cond: 'notRecent:m12b_jl_spin' }, { w: 1, id: 'attack' }],
    desc: '大うずの海を、くるくる回りながらただようクラゲ。雷がよく効く。',
  },
  // うずしおイカ: 大王イカを 小さく・色がえ（こい 青むらさき）
  c12b_squid: {
    name: '渦潮イカ', lv: 130, hp: 4420, mp: 160, str: 670, def: 460, agi: 280, mag: 360, exp: 11080, gold: 3790,
    race: 'beast', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 0.9, wind: 1.0, bolt: 1.35, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm12b_sq_grab' }, { w: 2, id: 'm12b_sq_ink', cond: 'notRecent:m12b_sq_ink' }, { w: 1, id: 'attack' }],
    desc: 'うずにのって、船に飛びついてくるイカ。10本の足で、しめつける。雷がよく効く。',
  },
  // うずしお魚人: 魚人の海賊の 色がえ（青緑の うろこ）
  c12b_merman: {
    name: '渦潮魚人', lv: 130, hp: 4480, mp: 200, str: 690, def: 470, agi: 260, mag: 420, exp: 11120, gold: 3800,
    race: 'dragon', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 0.8, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm12b_mm_spear' }, { w: 2, id: 'm12b_mm_wave', cond: 'notRecent:m12b_mm_wave' }, { w: 1, id: 'attack' }],
    desc: 'うずの中から、やりを持って飛び出してくる魚人。雷がよく効く。',
  },

  // ── うず巻き貝の 館（海の 底。Lv130〜131）──
  // まき貝の番兵: うずまきガイを 少し 大きく・色がえ（真珠色）
  c12b_conch: {
    name: 'まき貝の番兵', lv: 130, hp: 4560, mp: 120, str: 660, def: 520, agi: 220, mag: 300, exp: 11140, gold: 3810,
    race: 'material', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 0.9, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm12b_cn_spin' }, { w: 1, id: 'm12b_cn_shell', cond: 'notRecent:m12b_cn_shell' }, { w: 2, id: 'attack' }],
    desc: 'うず巻き貝の館の、ろうかを見張る貝。からにこもると、とてもかたい。雷がよく効く。',
  },
  // 真珠ゴーレム: サンゴゴーレムの 色がえ（白い 真珠色）
  c12b_coral: {
    name: '真珠ゴーレム', lv: 131, hp: 4600, mp: 160, str: 700, def: 500, agi: 200, mag: 420, exp: 11300, gold: 3850,
    race: 'material', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.35, light: 0.8, dark: 1.2, poison: 0, sleep: 0.2, confuse: 0.3 }, drops: { common: ['holy_water', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm12b_cr_punch' }, { w: 2, id: 'm12b_cr_flash', cond: 'notRecent:m12b_cr_flash' }, { w: 1, id: 'attack' }],
    desc: '館のかべの真珠が集まって、動き出した。雷と闇がよく効く。',
  },
  // うずの歌姫: あわの歌姫の 色がえ（むらさき）
  c12b_siren: {
    name: 'うずの歌姫', lv: 131, hp: 4300, mp: 280, str: 610, def: 430, agi: 300, mag: 520, exp: 11280, gold: 3840,
    race: 'spirit', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.3, ice: 0.8, wind: 1.0, bolt: 1.2, light: 1.2, dark: 0.8, poison: 0.5, sleep: 0.3, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm12b_sr_bubble' }, { w: 1, id: 'm12b_sr_song', cond: 'notRecent:m12b_sr_song' }, { w: 2, id: 'attack' }],
    desc: '魔女の館で、うずの歌を歌う歌姫。歌を聞くと、ねむくなる。炎と光がよく効く。',
  },

  // ── 中ボス: ヌルリと ニュルリ（うず巻き貝の 館の とちゅう。Lv130）──
  // ヌルリ … かみつく（1人）・しめつける（1人の 素早さを 下げる）・あやしい目の光（みんな）／
  // ニュルリ … かみつく（1人）・しっぽうち（1人）・あやしい目の光（みんな）
  [C12B_NURURI]: {
    name: NURURI_NAME, short: NURURI_NAME, lv: 130, hp: 3000, mp: 9999, str: 2100, def: 440, agi: 280, mag: 1100, exp: 34000, gold: 12000,
    race: 'dragon', size: 'l', boss: true, turns: 1, speed: 2.3, hit: 'bite',
    dmgK: EELS_DMGK, spdK: EELS_SPDK,
    drops: { bonus: ['pretty_shell'], medal: C12B_MEDAL[C12B_NURURI] }, resist: EELS_RES,
    c12b: EELS({ role: 'nururi' }),
    actions: [{ w: 3, id: 'm12w_bite' }, { w: 2, id: 'm12w_coil', cond: 'notRecent:m12w_coil' }, { w: 2, id: 'm12w_glare', cond: 'notRecent:m12w_glare' }],
    desc: '海の魔女の手下の、黄色い目のうつぼ。いつもニュルリと一緒。',
  },
  [C12B_NYURURI]: {
    name: NYURURI_NAME, short: NYURURI_NAME, lv: 130, hp: 3000, mp: 9999, str: 2100, def: 440, agi: 280, mag: 1100, exp: 34000, gold: 12000,
    race: 'dragon', size: 'l', boss: true, turns: 1, speed: 2.3, hit: 'bite',
    dmgK: EELS_DMGK, spdK: EELS_SPDK,
    drops: { bonus: ['ice_crystal'] }, resist: EELS_RES,
    c12b: EELS({ role: 'nyururi' }),
    actions: [{ w: 3, id: 'm12w_bite' }, { w: 2, id: 'm12w_tail', cond: 'notRecent:m12w_tail' }, { w: 2, id: 'm12w_glare', cond: 'notRecent:m12w_glare' }],
    desc: '海の魔女の手下の、青い目のうつぼ。いつもヌルリと一緒。',
  },

  // ── 幕の ボス: 海の魔女ウズーラ（魔女の 広間。Lv131）──
  // はじめ … しょく手のムチ（1人）・くらい海の魔法（みんな）・あわのつぶて（1人。目くらまし）
  // 大きく なった あと（UZURA_BIG_ACTIONS）… しょく手たたきつけ（1人）・大波（みんな）・うずしお（みんな。素早さを 下げる）
  // とくべつ … 声をうばう（前ぶれの つぎの 番。1人を マホトーンに）
  [C12B_UZURA]: {
    name: UZURA_NAME, short: UZURA_NAME, lv: 131, hp: 5500, mp: 9999, str: 2250, def: 450, agi: 260, mag: 1300, exp: 140000, gold: 45000,
    race: 'human', size: 'xl', boss: true, turns: 1, speed: 3.85, hit: 'smash', artScale: 0.5,
    dmgK: UZURA_DMGK, spdK: UZURA_SPDK,
    drops: { bonus: ['c12b_uzura_shell', 'cs_black_pearl'], medal: C12B_MEDAL[C12B_UZURA] }, resist: UZURA_RES,
    c12b: UZURA({ role: 'body' }),
    actions: [{ w: 3, id: 'm12u_whip' }, { w: 2, id: 'm12u_dark', cond: 'notRecent:m12u_dark' }, { w: 1, id: 'm12u_bubble', cond: 'notRecent:m12u_bubble' }],
    desc: '大うずの奥の館にすむ、海の魔女。人魚たちの声を、貝の首飾りに入れてしまった。',
  },
  [C12B_NECK]: {
    name: NECK_NAME, lv: 131, hp: 600, mp: 0, str: 1, def: 380, agi: 200, mag: 0, exp: 6000, gold: 1500,
    race: 'material', size: 'm', boss: true, turns: 1, speed: 0.6, hit: 'smash', artScale: 0.5,
    drops: {}, resist: NECK_RES,
    c12b: UZURA({ role: 'neck' }),
    actions: [{ w: 1, id: 'm12u_glow' }],
    desc: 'ウズーラの胸の、大きな貝の首飾り。こわすと、中の声がもどる。',
  },
};

// 大きく なった ウズーラの え（client/render/c12b-art.js の c12b_uzura_big）の 細かさだけを 持つ、数えない 形の 魔物
//   （図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC12bHidden を よぶ。render/monsters.js の artScale を 使う ため）
export const C12B_UZURA_BIG = 'c12b_uzura_big';
export function addC12bHidden(table) {
  if (Object.prototype.hasOwnProperty.call(table, C12B_UZURA_BIG)) return;
  Object.defineProperty(table, C12B_UZURA_BIG, { value: { name: UZURA_NAME, lv: 131, artScale: 0.5, noBefriend: true, hidden: true }, enumerable: false, configurable: true, writable: true });
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C12B_MAT_DROPS = {
  c12b_jelly: ['ice_crystal', 3],
  c12b_squid: ['shade_drop', 4],
  c12b_merman: ['pretty_shell', 3],
  c12b_conch: ['pretty_shell', 3],
  c12b_coral: ['silver_shard', 3],
  c12b_siren: ['star_sand', 3],
};
