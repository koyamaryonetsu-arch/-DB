// 第4部 第1章 第3幕「水をためる国」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 8-1・8-3・8-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを import しない（じゅんかんを さける）
// え は client/render/c12c-art.js。ボスの しかけは shared/battle-c12c.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c12c.js）: t12c_field（かれ川の 道。Lv131〜132）・t12c_dam（大ダムの 中。Lv132〜133）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   かれ川の 道（かわいた 谷）… ひでりガエル（からからガエル）・かれ谷ハゲタカ（砂ハゲタカ）・ひからびウオ（ホネギョ）
//     … どれも 水が よく 効く（かわいて いる ので）
//   大ダム（ワイダムの 機械）… ダムの番兵ロボ（からくりの守り手）・ポンプカブト（歯車カブト）・バルブグモ（とけいグモ）
//     … どれも 雷が よく 効く（機械 なので）
//
// ・中ボス「バブルボーイ」（ダムの とちゅう。Lv132）… ワイダムが 作った あわの ロボ（1体）
//   前ぶれ（大きく 息を すいこむ）→ つぎの 番に あわで 1人を つつむ（その 人は 動けない ＝ battle.js の status.prison の しくみ）。
//   あわは ねらえる 部分（べつの 敵 c12c_bubble_ball）。ほかの 人が あわを こわすと 出られる（しくみは これ 1つ）
//   もとは ロックマンの ロボットの もじり（名前・すがたは そのまま 写さない）
// ・幕の ボス「ドクター・ワイダムと ワイダムマシン」（ダムの 制御室。Lv133）… ワイダムが 乗った 大きな 機械（1体）
//   ボディの 色が HP の 区切りで かわる（赤 → 青 → 黄）。色ごとに 弱点が ある（赤＝水・青＝雷・黄＝氷）。
//   色が かわる 時に「ボディが 赤く 光った！（水に 弱そうだ）」と 出る。弱点を つくと 大きく へる（しくみは これ 1つ）。
//   HP が 1 に なると マシンが こわれて、ワイダムは 空とぶ カプセルで にげる（たおれない）
//   もとは ドクター ワイリーの もじり（名前・すがた・せりふは そのまま 写さない）
// ・ボスの え は 2倍の こまかさ（size は 2倍・artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch12.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
const NO_STATUS = { sleep: 0, poison: 0, confuse: 0, blind: 0, silence: 0, paralyze: 0, debuff: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C12C_FIELD_MON = ['c12c_frog', 'c12c_vulture', 'c12c_bonefish'];
export const C12C_DAM_MON = ['c12c_guard', 'c12c_beetle', 'c12c_spider'];
export const C12C_MINIONS = [...C12C_FIELD_MON, ...C12C_DAM_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍（1 … その まま）
export const C12C_RECOLOR_BASE = { c12c_frog: 'dry_frog', c12c_vulture: 'sand_vulture', c12c_bonefish: 'bone_fish', c12c_guard: 'clockwork_guard', c12c_beetle: 'gear_beetle', c12c_spider: 'clock_spider' };
export const C12C_RECOLOR_SCALE = { c12c_frog: 1.2, c12c_bonefish: 1.2 };

// 中ボス: バブルボーイ（本体）と あわ（ねらえる 部分。数えない 形の 魔物 … addC12cHidden）
export const C12C_BUBBLEBOY = 'c12c_bubbleboy';
export const C12C_BALL = 'c12c_bubble_ball';
export const BUBBLE_NAME = 'バブルボーイ';
export const BALL_NAME = 'あわ';
// 幕の ボス: ワイダムマシン（ワイダムが 乗って いる）
export const C12C_WAIDAM = 'c12c_waidam';
export const WAIDAM_NAME = 'ワイダム';
export const DOCTOR_NAME = 'ドクター・ワイダム';
export const MACHINE_NAME = 'ワイダムマシン';
export const C12C_BOSSES = [C12C_BUBBLEBOY, C12C_WAIDAM];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
export const C12C_MEDAL = { [C12C_BUBBLEBOY]: 'boss_c12c_bubble', [C12C_WAIDAM]: 'boss_c12c_waidam' };

// バブルボーイの しかけ（battle-c12c.js の bubble）
//   trap … あわで つつむ（first … はじめの 前ぶれまでの 本体の 番・every … その あとの 間）。前ぶれの つぎの 本体の 番に つつむ
//   hold … つつまれた 人の 番が この 回数 くると、あわは 自分で はじける（だれも こわさない 時の ため）
//   ballHp … あわの HP（人数で 合わせる 前）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const BUBBLE = (o) => ({
  kind: 'bubble', trap: { first: 2, every: 4 }, hold: 3, ballHp: 900,
  few: { hp: [0.8, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const BUBBLE_DMGK = { k: 0.345, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const BUBBLE_SPDK = { solo: 0.5 };
const BUBBLE_RES = { ...BOSS_STATUS, fire: 1.0, ice: 0.8, water: 0.5, wind: 1.0, blast: 1.0, bolt: 1.25, light: 1.0, dark: 1.0 };
const BALL_RES = { ...NO_STATUS, fire: 1.0, ice: 1.0, water: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };

// ワイダムマシンの しかけ（battle-c12c.js の waidam）
//   colors … ボディの 色の じゅん（赤 → 青 → 黄）・at … HP の わりあいが これ いか で つぎの 色（[青, 黄]）
//   1回の 攻撃で 色を 2つ とばさない（黄の 区切りの 少し 上で 止まる）
const WAIDAM = (o) => ({
  kind: 'waidam', at: [2 / 3, 1 / 3],
  few: { hp: [0.8, 0.8, 0.9, 1, 1.4], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.5, 0.72], atk: [1, 1] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const WAIDAM_DMGK = { k: 0.3, few: [0.95, 1, 1, 1, 1.1], bare: [0.55, 0.75], solo: 0.75 };
const WAIDAM_SPDK = { solo: 0.5 };
const WAIDAM_BASE = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, water: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0 };
// 色ごとの 弱点と 効きにくい 属性（battle-c12c.js が 色が かわる たびに 本体の resist を かえる）
//   weak … 弱点（大きく へる）・sub … 少し 効く・hard … 効きにくい。name … 色の 名前・hint … 色が かわった 時の 文の（ ）
export const WAIDAM_COLORS = [
  { key: 'red', name: '赤', glow: '赤く', weak: 'water', hint: '水に弱そうだ', res: { water: 2.0, ice: 1.3, fire: 0.5 } },
  { key: 'blue', name: '青', glow: '青く', weak: 'bolt', hint: '雷に弱そうだ', res: { bolt: 2.0, water: 0.5, fire: 0.8 } },
  { key: 'yellow', name: '黄', glow: '黄色く', weak: 'ice', hint: '氷に弱そうだ', res: { ice: 2.0, bolt: 0.5, wind: 0.8 } },
];
// 色ごとの 技（battle-c12c.js が 色が かわる たびに 本体の actions を かえる）
export const WAIDAM_ACTIONS = {
  red: [{ w: 3, id: 'm12y_heat_arm' }, { w: 2, id: 'm12y_heat_wave', cond: 'notRecent:m12y_heat_wave' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
  blue: [{ w: 3, id: 'm12y_cutter' }, { w: 2, id: 'm12y_flood', cond: 'notRecent:m12y_flood' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
  yellow: [{ w: 3, id: 'm12y_spark' }, { w: 2, id: 'm12y_thunder', cond: 'notRecent:m12y_thunder' }, { w: 1, id: 'm12y_missile', cond: 'notRecent:m12y_missile' }],
};

export const MONSTERS_C12C = {
  // ── かれ川の 道（かわいた 谷。Lv131〜132）──
  // ひでりガエル: からからガエルを 少し 大きく・色がえ（ひびわれた 土色）
  c12c_frog: {
    name: 'ひでりガエル', lv: 131, hp: 4520, mp: 200, str: 660, def: 460, agi: 260, mag: 420, exp: 11340, gold: 3860,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 0.8, ice: 1.0, water: 1.35, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm12c_fr_tongue' }, { w: 2, id: 'm12c_fr_dust', cond: 'notRecent:m12c_fr_dust' }, { w: 1, id: 'attack' }],
    desc: '水のなくなった川で、ひからびかけているカエル。水がよく効く。',
  },
  // かれ谷ハゲタカ: 砂ハゲタカの 色がえ（こげ茶）
  c12c_vulture: {
    name: 'かれ谷ハゲタカ', lv: 131, hp: 4440, mp: 160, str: 690, def: 440, agi: 300, mag: 360, exp: 11320, gold: 3850,
    race: 'beast', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 1.0, water: 1.35, wind: 0.7, bolt: 1.1, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm12c_vu_claw' }, { w: 2, id: 'm12c_vu_wind', cond: 'notRecent:m12c_vu_wind' }, { w: 1, id: 'attack' }],
    desc: 'かれた谷の空を、ぐるぐる回って、えものをさがすハゲタカ。水がよく効く。',
  },
  // ひからびウオ: ホネギョを 少し 大きく・色がえ（白っぽい 骨）
  c12c_bonefish: {
    name: 'ひからびウオ', lv: 132, hp: 4600, mp: 180, str: 680, def: 480, agi: 240, mag: 440, exp: 11420, gold: 3880,
    race: 'undead', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.0, water: 1.35, wind: 1.0, bolt: 1.0, light: 1.3, dark: 0.6, poison: 0, sleep: 0.4, confuse: 0.5 }, drops: { common: ['holy_water', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm12c_bf_bite' }, { w: 2, id: 'm12c_bf_curse', cond: 'notRecent:m12c_bf_curse' }, { w: 1, id: 'attack' }],
    desc: '川がかれて、骨だけになっても、まだ泳いでいるつもりの魚。水と光がよく効く。',
  },

  // ── 大ダム（ワイダムの 機械。Lv132〜133）──
  // ダムの番兵ロボ: からくりの守り手の 色がえ（はがね色）
  c12c_guard: {
    name: 'ダムの番兵ロボ', lv: 132, hp: 4680, mp: 120, str: 700, def: 530, agi: 220, mag: 300, exp: 11460, gold: 3890,
    race: 'material', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 0.9, water: 1.0, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0, confuse: 0.3, blind: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm12c_gd_slash' }, { w: 1, id: 'm12c_gd_guard', cond: 'notRecent:m12c_gd_guard' }, { w: 2, id: 'attack' }],
    desc: 'ワイダムが作った、ダムの見張りのロボット。雷がよく効く。',
  },
  // ポンプカブト: 歯車カブトの 色がえ（青い 金属）
  c12c_beetle: {
    name: 'ポンプカブト', lv: 133, hp: 4620, mp: 160, str: 720, def: 510, agi: 230, mag: 380, exp: 11560, gold: 3920,
    race: 'beast', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 0.9, ice: 0.9, water: 1.0, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm12c_bt_horn' }, { w: 2, id: 'm12c_bt_jet', cond: 'notRecent:m12c_bt_jet' }, { w: 1, id: 'attack' }],
    desc: 'ダムの水をくみ上げる、ポンプの虫。つのから、水をいきおいよくふき出す。雷がよく効く。',
  },
  // バルブグモ: とけいグモの 色がえ（赤さび色）
  c12c_spider: {
    name: 'バルブグモ', lv: 133, hp: 4480, mp: 240, str: 650, def: 470, agi: 290, mag: 500, exp: 11540, gold: 3910,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.2, ice: 0.9, water: 1.0, wind: 1.0, bolt: 1.35, light: 1.0, dark: 1.0, poison: 0, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm12c_sp_bite' }, { w: 1, id: 'm12c_sp_steam', cond: 'notRecent:m12c_sp_steam' }, { w: 2, id: 'attack' }],
    desc: 'ダムのパイプにすむ、バルブの体のクモ。熱いじょう気をふき出す。雷と炎がよく効く。',
  },

  // ── 中ボス: バブルボーイ（大ダムの とちゅう。Lv132）──
  // あわでっぽう（1人）・あわの雨（みんな）・ジャンプキック（1人）／ とくべつ … あわで つつむ（前ぶれの つぎの 番）
  [C12C_BUBBLEBOY]: {
    name: BUBBLE_NAME, short: BUBBLE_NAME, lv: 132, hp: 3000, mp: 9999, str: 2150, def: 450, agi: 270, mag: 1150, exp: 36000, gold: 13000,
    race: 'material', size: 'l', boss: true, turns: 1, speed: 3.6, hit: 'smash', artScale: 0.5,
    dmgK: BUBBLE_DMGK, spdK: BUBBLE_SPDK,
    drops: { bonus: ['p6_old_gear'], medal: C12C_MEDAL[C12C_BUBBLEBOY] }, resist: BUBBLE_RES,
    c12c: BUBBLE({ role: 'body' }),
    actions: [{ w: 3, id: 'm12q_shot' }, { w: 2, id: 'm12q_rain', cond: 'notRecent:m12q_rain' }, { w: 2, id: 'm12q_kick', cond: 'notRecent:m12q_kick' }],
    desc: 'ワイダムが作った、あわのロボット。大きなあわで、人をつつんでしまう。',
  },

  // ── 幕の ボス: ドクター・ワイダムと ワイダムマシン（ダムの 制御室。Lv133）──
  // 赤 … ヒートアーム（1人）・ねっぷう（みんな）／ 青 … 水圧カッター（1人）・だくりゅう（みんな）／
  // 黄 … でんげきパンチ（1人）・ほうでん（みんな）／ どの 色も … ワイダムミサイル（1人）
  [C12C_WAIDAM]: {
    name: MACHINE_NAME, short: MACHINE_NAME, lv: 133, hp: 11000, mp: 9999, str: 2300, def: 460, agi: 260, mag: 1350, exp: 150000, gold: 48000,
    race: 'material', size: 'xl', boss: true, turns: 1, speed: 4.5, hit: 'smash', artScale: 0.5,
    dmgK: WAIDAM_DMGK, spdK: WAIDAM_SPDK,
    drops: { bonus: ['c12c_waidam_gear', 'star_iron'], medal: C12C_MEDAL[C12C_WAIDAM] }, resist: WAIDAM_BASE,
    c12c: WAIDAM({ role: 'machine' }),
    actions: WAIDAM_ACTIONS.red,
    desc: 'ドクター・ワイダムが乗る、大きなダムの機械。ボディの色が変わると、弱点も変わる。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC12cHidden を よぶ）
//   c12c_bubble_ball … バブルボーイの あわ（戦いの 中で ふえる 敵。経験値・お金は ない）
//   c12c_waidam_blue・c12c_waidam_yellow … 色が かわった マシンの え（render/monsters.js の artScale を 使う ため）
//   c12c_capsule … にげる カプセル ・ c12c_doctor … ワイダム（台本の showMon でも 使える）
export const C12C_HIDDEN = {
  [C12C_BALL]: {
    name: BALL_NAME, lv: 132, hp: 900, mp: 0, str: 1, def: 300, agi: 1, mag: 0, exp: 0, gold: 0,
    race: 'material', size: 'm', speed: 0.001, hit: 'smash', artScale: 0.5, noBefriend: true, hidden: true,
    drops: {}, resist: BALL_RES,
    actions: [{ w: 1, id: 'm12q_float' }],
    desc: 'バブルボーイの、大きなあわ。中に人が閉じ込められている。こわせば、出られる。',
  },
  c12c_waidam_blue: { name: MACHINE_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
  c12c_waidam_yellow: { name: MACHINE_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
  c12c_capsule: { name: WAIDAM_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
  c12c_doctor: { name: WAIDAM_NAME, lv: 133, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC12cHidden(table) {
  for (const [id, v] of Object.entries(C12C_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C12C_MAT_DROPS = {
  c12c_frog: ['star_sand', 3],
  c12c_vulture: ['shade_drop', 4],
  c12c_bonefish: ['silver_shard', 3],
  c12c_guard: ['iron_shard', 3],
  c12c_beetle: ['p6_old_gear', 4],
  c12c_spider: ['silver_shard', 3],
};
