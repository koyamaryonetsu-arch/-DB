// 第4部 第1章 第1幕「流れついた手紙」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 6-1・6-3・6-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける）
// え は client/render/c12a-art.js。ボスの しかけは shared/battle-c12a.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c12a.js）: t12a_forest（ミドリナの 森の おく。Lv127）・t12a_ship1〜2（砂に うもれた 船。Lv128）・t12a_isle（月の わたの 島。Lv129）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色ちがい）
//   森の おく … もりのこだま（古木の子どもの 色ちがい）・もりかげオオカミ（ほしかげオオカミの 色ちがい）
//   砂の 船 … ふなのりミイラ（ミイラ兵の 色ちがい）・すなぶねサソリ（サソリ兵の 色ちがい）
//   月の わたの 島 … つきわたひつじ（雲ひつじの 色ちがい）・つきうさぎ（ときうさぎの 色ちがい）
//
// ・森の 長老（ミドリナの 森の おく。Lv128。中ボスでは ない 軽い 戦い）… こけの 生えた 大きな しかの 長老と 力くらべ。
//   HP が 1 に なると「みとめた」（たおれない。勝ち。竜骨の 大木を ゆずって くれる … A班の 台本）。しくみは ない
// ・中ボス「ポケット団」（砂に うもれた 船の 船倉。Lv128）… ムーサ・コージ・しゃべる ねこの ニャンジ（3体の 敵）
//   ねこは 道具を 投げる。ムーサと コージは ときどき「名乗り」（前ぶれ → 名乗りの 間だけ 2人の 守りが 上がる）。
//   3人とも たおれない（HP 1 で 目を 回して 下がる）。3人 そろって 下がると、にげて いく（勝ち）
//   もとは ポケモンの ロケット団（ムサシ・コジロウ・ニャース）。名前・せりふは もじり（もとの 決めぜりふ・Rの しるしは 使わない）
// ・幕の ボス「ポケット団と 大ダコ」（カモメ港の 進水式。Lv129）… 大ダコの 本体 ＋ 足 4本（5体の 敵）
//   足を たおすと、1本ごとに 本体の 攻撃が へる（しくみは これ 1つ）。本体の HP が 1 に なると 勝ち（大ダコは 海へ 帰り、ポケット団は 空の かなたへ）
// ・ボスの え は 2倍の こまかさ（size は 2倍・artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch12.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C12A_FOREST_MON = ['c12a_kodama', 'c12a_wolf'];
export const C12A_SHIP_MON = ['c12a_mummy', 'c12a_scorp'];
export const C12A_ISLE_MON = ['c12a_sheep', 'c12a_hare'];
export const C12A_MINIONS = [...C12A_FOREST_MON, ...C12A_SHIP_MON, ...C12A_ISLE_MON];
// 色ちがいの もと（今 いる 魔物の 絵）
export const C12A_RECOLOR_BASE = { c12a_kodama: 'elder_sprout', c12a_wolf: 'star_wolf', c12a_mummy: 'mummy_soldier', c12a_scorp: 'scorpion_soldier', c12a_sheep: 'cloud_sheep', c12a_hare: 'toki_hare' };

// ポケット団
export const C12A_MUSA = 'c12a_musa';
export const C12A_KOJI = 'c12a_koji';
export const C12A_NYANJI = 'c12a_nyanji';
export const C12A_TRIO = [C12A_MUSA, C12A_KOJI, C12A_NYANJI];
export const POCKET_NAME = 'ポケット団';
export const MUSA_NAME = 'ムーサ';
export const KOJI_NAME = 'コージ';
export const NYANJI_NAME = 'ニャンジ';
// 大ダコ
export const C12A_TAKO = 'c12a_octopus';
export const C12A_LEG = 'c12a_tako_leg';
export const TAKO_NAME = '大ダコ';
export const LEG_NAME = '大ダコの足';
export const C12A_ELDER = 'c12a_elder';
export const ELDER_NAME = '森の長老';
export const C12A_BOSSES = [C12A_ELDER, ...C12A_TRIO, C12A_TAKO, C12A_LEG];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
export const C12A_MEDAL = { [C12A_MUSA]: 'boss_c12a_pocket', [C12A_TAKO]: 'boss_c12a_octopus' };

// ポケット団の しかけ（battle-c12a.js の pocket）
//   role … 'musa' | 'koji' | 'nyanji'
//   nanori … 名乗り（every … ムーサと コージが あわせて この 回数 動く ごとに 前ぶれ → つぎの 2人の 番から 名乗り。
//            lines … 名乗りの 文の 数〈2人の 番で 1つずつ〉。guardK … 名乗りの 間 2人が 受ける ダメージ）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const POCKET = (o) => ({
  kind: 'pocket', nanori: { every: 6, first: 3, lines: 2, guardK: 0.3 },
  few: { hp: [0.85, 0.8, 0.9, 1, 1.3], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.42, 0.7], atk: [1, 1] },
  solo: { hp: 0.38, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const POCKET_DMGK = { k: 0.37, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.75], solo: 0.7 };
const POCKET_SPDK = { solo: 0.5 };
const TRIO_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.1, light: 1.0, dark: 1.0 };

// 大ダコの しかけ（battle-c12a.js の octo）
//   legCut … 足 1本 たおす ごとに 本体の 与える ダメージが この わりあい へる（4本で 4ばい）
const OCTO = (o) => ({
  kind: 'octo', legCut: 0.15,
  few: { hp: [0.85, 0.8, 0.9, 1, 1.5], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.5, 0.7], atk: [1, 1] },
  solo: { hp: 0.45, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const OCTO_DMGK = { k: 0.22, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const OCTO_SPDK = { solo: 0.5 };
const OCTO_RES = { ...BOSS_STATUS, fire: 1.2, ice: 0.9, wind: 1.0, bolt: 1.25, light: 1.0, dark: 0.8 };

export const MONSTERS_C12A = {
  // ── ミドリナの 森の おく（Lv127）──
  // もりのこだま: 古木の子どもの 色ちがい（こい 緑に 白い こけ）
  c12a_kodama: {
    name: '森のこだま', lv: 127, hp: 4180, mp: 220, str: 610, def: 440, agi: 250, mag: 460, exp: 10760, gold: 3660,
    race: 'plant', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.35, ice: 0.9, wind: 1.1, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 80] },
    actions: [{ w: 3, id: 'm12a_kd_branch' }, { w: 2, id: 'm12a_kd_echo', cond: 'notRecent:m12a_kd_echo' }, { w: 1, id: 'attack' }],
    desc: '森の一番奥で、古い木の声をまねする、小さな木の子。炎がよく効く。',
  },
  // もりかげオオカミ: ほしかげオオカミの 色ちがい（こい 緑と 茶色）
  c12a_wolf: {
    name: 'もりかげオオカミ', lv: 127, hp: 4080, mp: 120, str: 660, def: 420, agi: 320, mag: 300, exp: 10780, gold: 3670,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.1, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['elf_drink', 80] },
    actions: [{ w: 3, id: 'm12a_wf_fang' }, { w: 1, id: 'm12a_wf_howl', cond: 'notRecent:m12a_wf_howl' }, { w: 2, id: 'attack' }],
    desc: '森の木陰を、音もなく走るオオカミ。とても素早い。雷がよく効く。',
  },

  // ── 砂に うもれた 大昔の 船（Lv128）──
  // ふなのりミイラ: ミイラ兵の 色ちがい（しおで 白っぽい ほうたい・青い スカーフ）
  c12a_mummy: {
    name: 'ふなのりミイラ', lv: 128, hp: 4260, mp: 160, str: 640, def: 460, agi: 230, mag: 380, exp: 10840, gold: 3700,
    race: 'undead', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.35, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.35, dark: 0.5, poison: 0, sleep: 0.2, confuse: 0.4 }, drops: { common: ['holy_water', 10], rare: ['revive_flower', 80] },
    actions: [{ w: 3, id: 'm12a_mm_rope' }, { w: 2, id: 'm12a_mm_sand', cond: 'notRecent:m12a_mm_sand' }, { w: 1, id: 'attack' }],
    desc: '砂にうもれた船で、今も見張りをしている船乗り。炎と光がよく効く。',
  },
  // すなぶねサソリ: サソリ兵の 色ちがい（さびた 鉄の 色）
  c12a_scorp: {
    name: 'すなぶねサソリ', lv: 128, hp: 4200, mp: 120, str: 670, def: 480, agi: 260, mag: 300, exp: 10860, gold: 3710,
    race: 'beast', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 1.35, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['antidote', 12], rare: ['seed_mp', 80] },
    actions: [{ w: 3, id: 'm12a_sc_tail' }, { w: 2, id: 'm12a_sc_pinch' }, { w: 1, id: 'attack' }],
    desc: '船の底の砂に、住みついたサソリ。しっぽの毒に気をつけよう。氷がよく効く。',
  },

  // ── 月の わたの 島（Lv129）──
  // つきわたひつじ: 雲ひつじの 色ちがい（月の 光の 金色の 毛）
  c12a_sheep: {
    name: 'つきわたひつじ', lv: 129, hp: 4300, mp: 200, str: 620, def: 450, agi: 240, mag: 420, exp: 10920, gold: 3730,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.3, ice: 0.8, wind: 1.1, bolt: 1.0, light: 0.9, dark: 1.0, poison: 0.5, sleep: 0.2, confuse: 0.6 }, drops: { common: ['magic_water', 12], rare: ['seed_hp', 80] },
    actions: [{ w: 3, id: 'm12a_sh_tackle' }, { w: 1, id: 'm12a_sh_fluff', cond: 'notRecent:m12a_sh_fluff' }, { w: 2, id: 'attack' }],
    desc: '月のわたを、たっぷり背負ったひつじ。ふわふわの毛で、ねむらせてくる。炎がよく効く。',
  },
  // つきうさぎ: ときうさぎの 色ちがい（白と 月の 金色）
  c12a_hare: {
    name: 'つきうさぎ', lv: 129, hp: 4040, mp: 260, str: 600, def: 410, agi: 340, mag: 480, exp: 10940, gold: 3740,
    race: 'beast', size: 's', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 1.0, light: 0.6, dark: 1.3, poison: 0.5, sleep: 0.4, confuse: 0.4 }, drops: { common: ['jou_herb', 10], rare: ['elf_drink', 80] },
    actions: [{ w: 3, id: 'm12a_hr_kick' }, { w: 2, id: 'm12a_hr_moon', cond: 'notRecent:m12a_hr_moon' }, { w: 1, id: 'attack' }],
    desc: '月のわたの島で、ぴょんぴょんはねるうさぎ。風と闇がよく効く。',
  },

  // ── 森の 長老（ミドリナの 森の おく。Lv128。力くらべ）── こけむしツノジカの 絵を 白っぽく・大きく
  //   ふつうの 魔物より 少し 強い くらい（知って いる 人なら ほぼ 勝てる）。人数で 合わせる（few・bare・solo）
  [C12A_ELDER]: {
    name: ELDER_NAME, short: '長老', lv: 128, hp: 11000, mp: 9999, str: 720, def: 460, agi: 260, mag: 480, exp: 24000, gold: 6000,
    race: 'beast', size: 'l', boss: true, turns: 1, speed: 2.0, hit: 'smash', art: 'moss_deer', artScale: 1.5, tint: { hueTo: 45, sat: 0.3, light: 1.2 },
    dmgK: { k: 1, few: [0.8, 0.85, 0.95, 1, 1.05], bare: [0.7, 0.8], solo: 0.7 }, spdK: { solo: 0.7 },
    drops: { bonus: ['earth_root'] }, resist: { ...BOSS_STATUS, fire: 1.2, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.9, dark: 1.0 },
    c12a: { kind: 'elder', few: { hp: [0.6, 0.65, 0.8, 1, 1.15], atk: [1, 1, 1, 1, 1] }, bare: { hp: [0.55, 0.75], atk: [1, 1] }, solo: { hp: 0.45, atk: 1 }, monK: { hp: 0.05, atk: 0.03 } },
    actions: [{ w: 3, id: 'm12e_horn' }, { w: 2, id: 'm12e_stomp', cond: 'notRecent:m12e_stomp' }, { w: 1, id: 'm12e_call', cond: 'notRecent:m12e_call' }, { w: 2, id: 'attack' }],
    desc: 'ミドリナの森の奥にすむ、こけの生えた大きなしかの長老。力比べで、相手の心をはかる。',
  },

  // ── 中ボス: ポケット団（砂に うもれた 船の 船倉。Lv128）──
  // ムーサ … リボンの ムチ（1人）・なげキッス（1人の 力を 下げる）／ コージ … 花びらの あらし（みんな）・まわしげり（1人）／
  // ニャンジ … 道具を 投げる（ばくだん … みんな・あみ … 1人〈おそく なる〉・バナナの 皮 … 1人〈ころぶ〉）・ひっかく
  [C12A_MUSA]: {
    name: MUSA_NAME, short: MUSA_NAME, lv: 128, hp: 3800, mp: 9999, str: 2000, def: 430, agi: 270, mag: 1100, exp: 31000, gold: 11400,
    race: 'human', size: 'l', boss: true, turns: 1, speed: 2.3, hit: 'slash', artScale: 0.5,
    dmgK: POCKET_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['star_iron'], medal: C12A_MEDAL[C12A_MUSA] }, resist: TRIO_RES,
    c12a: POCKET({ role: 'musa' }),
    actions: [{ w: 3, id: 'm12m_whip' }, { w: 1, id: 'm12m_kiss', cond: 'notRecent:m12m_kiss' }, { w: 2, id: 'attack' }],
    desc: 'ポケット団の、気の強いリーダー。リボンのムチをふるう。',
  },
  [C12A_KOJI]: {
    name: KOJI_NAME, short: KOJI_NAME, lv: 128, hp: 3800, mp: 9999, str: 1950, def: 420, agi: 260, mag: 1100, exp: 31000, gold: 11400,
    race: 'human', size: 'l', boss: true, turns: 1, speed: 2.25, hit: 'smash', artScale: 0.5,
    dmgK: POCKET_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['cloud_cotton'] }, resist: TRIO_RES,
    c12a: POCKET({ role: 'koji' }),
    actions: [{ w: 2, id: 'm12k_petal', cond: 'notRecent:m12k_petal' }, { w: 3, id: 'm12k_kick' }, { w: 1, id: 'attack' }],
    desc: 'ポケット団の、かっこつけの相棒。花びらをまきちらす。',
  },
  [C12A_NYANJI]: {
    name: NYANJI_NAME, short: NYANJI_NAME, lv: 128, hp: 3000, mp: 9999, str: 1900, def: 400, agi: 320, mag: 1100, exp: 26000, gold: 9800,
    race: 'beast', size: 'm', boss: true, turns: 1, speed: 2.4, hit: 'slash', artScale: 0.5,
    dmgK: POCKET_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['magic_powder'] }, resist: TRIO_RES,
    c12a: POCKET({ role: 'nyanji' }),
    actions: [{ w: 2, id: 'm12n_bomb', cond: 'notRecent:m12n_bomb' }, { w: 2, id: 'm12n_net', cond: 'notRecent:m12n_net' }, { w: 2, id: 'm12n_peel', cond: 'notRecent:m12n_peel' }, { w: 2, id: 'm12n_scratch' }],
    desc: 'ポケット団の、しゃべるねこ。袋から、色々な道具を出して投げる。',
  },

  // ── 幕の ボス: ポケット団と 大ダコ（カモメ港の 進水式。Lv129）──
  // 本体 … すみを はく（みんな・目くらまし）・のしかかる（1人）。足 … まきつく・たたきつける（1人）
  // 本体の 頭の 上に ポケット団（え だけ。的には ならない）
  [C12A_TAKO]: {
    name: TAKO_NAME, short: TAKO_NAME, lv: 129, hp: 7000, mp: 9999, str: 2200, def: 440, agi: 250, mag: 1200, exp: 126000, gold: 41000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 2.6, hit: 'smash', artScale: 0.5,
    dmgK: OCTO_DMGK, spdK: OCTO_SPDK,
    drops: { bonus: ['c12a_tako_ink', 'star_iron'], medal: C12A_MEDAL[C12A_TAKO] }, resist: OCTO_RES,
    c12a: OCTO({ role: 'body' }),
    actions: [{ w: 2, id: 'm12o_ink', cond: 'notRecent:m12o_ink' }, { w: 3, id: 'm12o_press' }, { w: 1, id: 'm12o_wave', cond: 'notRecent:m12o_wave' }],
    desc: 'ポケット団が連れてきた、港の大ダコ。足を倒すと、本体の攻撃が弱くなる。',
  },
  [C12A_LEG]: {
    name: LEG_NAME, lv: 129, hp: 1600, mp: 9999, str: 2000, def: 420, agi: 240, mag: 900, exp: 9000, gold: 2400,
    race: 'beast', size: 'l', boss: true, turns: 1, speed: 0.95, hit: 'smash', artScale: 0.5,
    dmgK: OCTO_DMGK, spdK: OCTO_SPDK,
    drops: {}, resist: OCTO_RES,
    c12a: OCTO({ role: 'leg' }),
    actions: [{ w: 3, id: 'm12l_slap' }, { w: 2, id: 'm12l_wrap', cond: 'notRecent:m12l_wrap' }],
    desc: '大ダコの、太い足。1本倒すごとに、大ダコの攻撃が弱くなる。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C12A_MAT_DROPS = {
  c12a_kodama: ['earth_root', 3],
  c12a_wolf: ['beast_fang', 3],
  c12a_mummy: ['silver_shard', 3],
  c12a_scorp: ['iron_shard', 4],
  c12a_sheep: ['cloud_cotton', 3],
  c12a_hare: ['star_sand', 3],
};
