// 第4部 第2章 第4幕「四つの王の約束」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 14-3・14-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// え は client/render/c13d-art.js。ボスの しかけは shared/battle-c13d.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c13d.js）: t13d_lake（まんなかの湖。Lv144〜145）・t13d_tower（四つ角の塔。Lv145〜146）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   湖 … みずうみカモメ（あばれカモメ）・しずくぷるりん（夜光ぷるりん）・ぬしヘビ（海蛇）
//   塔 … 約束ランプ（ひとだまランプ）・四つ角ガーゴイル（石のガーゴイル）・塔の見張り騎士（からくり騎士）
//
// ・中ボス「ポケット団」さいごの 挑戦（塔の とちゅう。Lv145。ムーサ・コージ・ニャンジ。え は 第1章の ポケット団）
//   1. 3人が tool.first（その あと tool.every）回 動くと、つぎに 動く 1人が 前ぶれ（4つの 国の 道具を 1つ 出す。攻撃 しない）
//      「大きなパンを出した」… 回復 ／「ランプを掲げた」… 目くらまし ／「風車の羽を回した」… すばやさ ／「水筒を振った」… 守り
//   2. その 人の つぎの 番に、その 道具を 使う
//   3. 前ぶれの 間に その 人を 大きく へらす（さいだいHP の tool.drop）か、目を 回させると、道具を 落として 使えない（しくみは これ 1つ）
//   4. 3人とも たおれない（HP 1 で 目を 回して 下がる）。3人 そろって 下がると 降参（にげない）
// ・幕の ボス「ほしがりの影」（塔の 上の 円い 部屋。Lv146。オリジナル）
//   1. 前ぶれ「影が、約束のしるしに 手を のばした…」（攻撃 しない）→ つぎの 番に しるしを 1つ うばって、その 国の 力を 使う
//      水 … 回復（番ごとに HP が もどる）・実り … 攻撃（与える ダメージが ふえる）・明かり … 目くらまし（番ごとに 1人を まぼろしで 包む）・
//      風 … すばやさ（はやく 動く）。4つまで
//   2. 前ぶれの 間に 味方が 当てた ダメージの 合計が さいだいHP の seal.stop に なると、手を はらいのけて しるしを 取りもどす
//      （うばう はずの しるしは とられない。もう うばった しるしが あれば、それも 1つ 取りもどす）。つぎの 番は ひるむ（何も しない）
//   3. HP が 1 に なると、うばった しるしを 落として、湖の 底へ にげる（たおさない。勝ち）
// ・ボスの え は 2倍の こまかさ（artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch13.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C13D_LAKE_MON = ['c13d_gull', 'c13d_jelly', 'c13d_serpent'];
export const C13D_TOWER_MON = ['c13d_wisp', 'c13d_gargoyle', 'c13d_knight'];
export const C13D_MINIONS = [...C13D_LAKE_MON, ...C13D_TOWER_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍
export const C13D_RECOLOR_BASE = { c13d_gull: 'wild_gull', c13d_jelly: 'glow_jelly', c13d_serpent: 'sea_serpent', c13d_wisp: 'wisp_lamp', c13d_gargoyle: 'stone_gargoyle', c13d_knight: 'clockwork_knight' };
export const C13D_RECOLOR_SCALE = { c13d_gull: 1.3, c13d_jelly: 1.4, c13d_serpent: 1.1, c13d_wisp: 1.4, c13d_gargoyle: 1.1, c13d_knight: 1.15 };

// 中ボス: ポケット団（3人。え は 第1章の ポケット団 … c12a_musa・c12a_koji・c12a_nyanji）
export const C13D_MUSA = 'c13d_musa';
export const C13D_KOJI = 'c13d_koji';
export const C13D_NYANJI = 'c13d_nyanji';
export const C13D_TRIO = [C13D_MUSA, C13D_KOJI, C13D_NYANJI];
// 3人 そろった え（数えない 形。台本の showMon）
export const C13D_POCKET_ART = 'c13d_pocket';
export const POCKET_NAME = 'ポケット団';
export const MUSA_NAME = 'ムーサ';
export const KOJI_NAME = 'コージ';
export const NYANJI_NAME = 'ニャンジ';
// 4つの 国の 道具（前ぶれで 出す 物 … battle-c13d.js の TOOLS）
export const C13D_TOOL_KINDS = ['bread', 'lamp', 'mill', 'flask'];
// 幕の ボス: ほしがりの影（湖へ にげる すがた … c13d_shadow_flee）
export const C13D_SHADOW = 'c13d_shadow';
export const C13D_SHADOW_FLEE = 'c13d_shadow_flee';
export const SHADOW_NAME = 'ほしがりの影';
// 約束の しるし（うばう じゅんは 水 → 実り → 明かり → 風 … ほかの じゅんでは ない。前ぶれで どの しるしか 言う）
export const C13D_SEALS = ['water', 'harvest', 'light', 'wind'];
export const C13D_BOSSES = [...C13D_TRIO, C13D_SHADOW];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
//   ポケット団は ムーサが 持つ（3人 下がっても 1まい）
export const C13D_MEDAL = { [C13D_MUSA]: 'boss_c13d_pocket', [C13D_SHADOW]: 'boss_c13d_shadow' };

// ポケット団の しかけ（battle-c13d.js の pocket）
//   tool … 道具（first … はじめの 前ぶれまでの 3人の 番の 数・every … その あとの 間・wait … 前ぶれの あと つぎの 番まで のびる ゲージ・
//     drop … 前ぶれの 間に この わりあい〈その 人の さいだいHP〉 へらすと 道具を 落とす・
//     heal … パン（3人の HP が この わりあい もどる）・blind … ランプ（味方 みんなが まぼろしに 包まれる 率）・
//     agi … 風車の羽（3人の すばやさの 倍・acts … 3人の 行動 この 回数）・def … 水筒（3人の 守りの 倍・acts）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const POCKET = (o) => ({
  kind: 'pocket',
  tool: { first: 3, every: 4, wait: 260, drop: 0.45, heal: 0.3, blind: 0.6, agi: 1.6, def: 1.8, acts: 4 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1.05] },
  bare: { hp: [0.5, 0.66], atk: [1.1, 1.05] },
  solo: { hp: 0.42, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const POCKET_DMGK = { k: 0.41, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.7], solo: 0.55 };
// コージ・ニャンジは 1回の 技が 弱い ので 倍率を 少し 上げる（いちばん 強い 単体の 技が 4わり6分 より 下）
const KOJI_DMGK = { ...POCKET_DMGK, k: 0.45 };
const NYANJI_DMGK = { ...POCKET_DMGK, k: 0.52 };
const POCKET_SPDK = { solo: 0.5 };
const TRIO_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.1, light: 1.0, dark: 1.0 };

// ほしがりの影の しかけ（battle-c13d.js の shadow）
//   seal … しるしを うばう（first … はじめの 前ぶれまでの 本体の 番・every … その あと。前ぶれの つぎの 本体の 番に うばう・
//     wait … 手を のばして いる 間 つぎの 番まで のびる ゲージ〈攻撃を 集める ための 間〉・stop … 取りもどす ダメージ〈さいだいHP の わりあい〉・
//     heal … 水の しるし（本体の 番ごとに もどる HP の わりあい）・atk … 実りの しるし（与える ダメージの 倍）・
//     blind … 明かりの しるし（本体の 番ごとに 1人を まぼろしで 包む 率）・spd … 風の しるし（速さの 倍）・
//     full … 4つ とも うばった あとの 前ぶれが すんだ 時に もどる HP の わりあい）
//   pow … しるしの 力の 強さ（人数の 表 few・bare・solo。少ない 人数では 水の 回復・明かりの 目くらましが 重く なりすぎない ように 弱める）
const SHADOW = (o) => ({
  kind: 'shadow', seal: { first: 2, every: 3, wait: 300, stop: 0.16, heal: 0.035, atk: 1.25, blind: 0.6, spd: 1.25, full: 0.06 },
  few: { hp: [0.95, 0.8, 0.9, 1, 1.1], atk: [1, 0.9, 0.95, 1, 1.2], pow: [1, 1, 1, 1, 0.72] },
  bare: { hp: [0.6, 0.8], atk: [1.29, 1.26], pow: [0.4, 0.5] },
  solo: { hp: 0.65, atk: 1, pow: 0.6 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const SHADOW_DMGK = { k: 1.34, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.85 };
const SHADOW_SPDK = { solo: 0.5 };
const SHADOW_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.2, dark: 0.6 };

export const MONSTERS_C13D = {
  // ── まんなかの湖（Lv144〜145）──
  // みずうみカモメ: あばれカモメの 色がえ（湖の 青みがかった 白）
  c13d_gull: {
    name: 'みずうみカモメ', lv: 144, hp: 4980, mp: 220, str: 770, def: 470, agi: 350, mag: 480, exp: 13100, gold: 4440,
    race: 'beast', size: 'm', hit: 'claw', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.25, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.3, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm13q_gl_dive' }, { w: 2, id: 'm13q_gl_call', cond: 'notRecent:m13q_gl_call' }, { w: 1, id: 'attack' }],
    desc: 'まんなかの湖の上を、くるくる飛んでいるカモメ。島の塔の周りで、ずっと何かを見張っている。雷がよく効く。',
  },
  // しずくぷるりん: 夜光ぷるりんの 色がえ（すんだ 水色）
  c13d_jelly: {
    name: 'しずくぷるりん', lv: 144, hp: 4900, mp: 260, str: 700, def: 460, agi: 300, mag: 560, exp: 13120, gold: 4450,
    race: 'slime', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 0.8, ice: 1.0, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm13q_jl_sting' }, { w: 2, id: 'm13q_jl_glow', cond: 'notRecent:m13q_jl_glow' }, { w: 1, id: 'attack' }],
    desc: '湖のしずくが集まって生まれた、透き通ったぷるりん。月の夜には、湖いっぱいに光る。雷がよく効く。',
  },
  // ぬしヘビ: 海蛇の 色がえ（深い みどり）
  c13d_serpent: {
    name: 'ぬしヘビ', lv: 145, hp: 5280, mp: 200, str: 820, def: 560, agi: 260, mag: 460, exp: 13300, gold: 4520,
    race: 'dragon', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.3, confuse: 0.3 }, drops: { common: ['moonherb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm13q_sp_coil' }, { w: 2, id: 'm13q_sp_wave', cond: 'notRecent:m13q_sp_wave' }, { w: 1, id: 'attack' }],
    desc: '湖の底にすむ、長いヘビ。湖のぬしと呼ばれて、島に近づく船を、じろりとにらむ。氷がよく効く。',
  },

  // ── 四つ角の塔（Lv145〜146）──
  // 約束ランプ: ひとだまランプの 色がえ（金色の 明かり）
  c13d_wisp: {
    name: '約束ランプ', lv: 145, hp: 4960, mp: 280, str: 690, def: 470, agi: 330, mag: 580, exp: 13340, gold: 4530,
    race: 'spirit', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 0.6, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.3, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm13q_wp_flame' }, { w: 2, id: 'm13q_wp_flash', cond: 'notRecent:m13q_wp_flash' }, { w: 1, id: 'attack' }],
    desc: '四つ角の塔のろうかを、ふわふわ照らす小さな明かり。昔の約束の言葉を、ぼそぼそとつぶやいている。闇がよく効く。',
  },
  // 四つ角ガーゴイル: 石のガーゴイルの 色がえ（こけの 生えた 灰みどり）
  c13d_gargoyle: {
    name: '四つ角ガーゴイル', lv: 145, hp: 5300, mp: 120, str: 830, def: 620, agi: 230, mag: 300, exp: 13420, gold: 4560,
    race: 'demon', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm13q_gg_claw' }, { w: 1, id: 'm13q_gg_stone', cond: 'notRecent:m13q_gg_stone' }, { w: 2, id: 'attack' }],
    desc: '塔の四つ角に、一ぴきずつ座っている石の番人。王たちの話し合いを、じっと守ってきた。爆発がよく効く。',
  },
  // 塔の見張り騎士: からくり騎士の 色がえ（4つの 国の 色の よろい）
  c13d_knight: {
    name: '塔の見張り騎士', lv: 146, hp: 5240, mp: 240, str: 810, def: 580, agi: 280, mag: 500, exp: 13460, gold: 4570,
    race: 'material', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.2, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm13q_kn_slash' }, { w: 2, id: 'm13q_kn_rally', cond: 'notRecent:m13q_kn_rally' }, { w: 1, id: 'attack' }],
    desc: '話し合いの島の塔を、昔から見張っている、からくりの騎士。4つの国の色のよろいを着ている。雷がよく効く。',
  },

  // ── 中ボス: ポケット団 さいごの 挑戦（四つ角の 塔の とちゅう。Lv145。3人）──
  // 技は 第1章の ポケット団と おなじ（ムーサ … リボンの ムチ・なげキッス ／ コージ … 花びらの あらし・まわしげり ／
  //   ニャンジ … 爆弾・あみ・バナナの 皮・ひっかく）。とくべつ … 4つの 国の 道具を 出す（前ぶれ）→ 使う
  [C13D_MUSA]: {
    name: MUSA_NAME, short: MUSA_NAME, lv: 145, hp: 9200, mp: 9999, str: 2120, def: 450, agi: 290, mag: 1150, exp: 34400, gold: 12800,
    race: 'human', size: 'l', boss: true, turns: 1, speed: 2.25, hit: 'slash', artScale: 0.5,
    dmgK: POCKET_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['star_iron'], medal: C13D_MEDAL[C13D_MUSA] }, resist: TRIO_RES,
    c13d: POCKET({ role: 'musa' }),
    actions: [{ w: 3, id: 'm12m_whip' }, { w: 1, id: 'm12m_kiss', cond: 'notRecent:m12m_kiss' }, { w: 2, id: 'attack' }],
    desc: 'ポケット団の、気の強いリーダー。4つの国で集めた道具を持って、最後の勝負をいどんでくる。',
  },
  [C13D_KOJI]: {
    name: KOJI_NAME, short: KOJI_NAME, lv: 145, hp: 9200, mp: 9999, str: 2080, def: 440, agi: 280, mag: 1150, exp: 34400, gold: 12800,
    race: 'human', size: 'l', boss: true, turns: 1, speed: 2.2, hit: 'smash', artScale: 0.5,
    dmgK: KOJI_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['cloud_cotton'] }, resist: TRIO_RES,
    c13d: POCKET({ role: 'koji' }),
    actions: [{ w: 2, id: 'm12k_petal', cond: 'notRecent:m12k_petal' }, { w: 3, id: 'm12k_kick' }, { w: 1, id: 'attack' }],
    desc: 'ポケット団の、かっこつけの相棒。4つの国の道具を、どれもかっこよく使いこなす（つもり）。',
  },
  [C13D_NYANJI]: {
    name: NYANJI_NAME, short: NYANJI_NAME, lv: 145, hp: 8000, mp: 9999, str: 2000, def: 420, agi: 340, mag: 1150, exp: 30000, gold: 11000,
    race: 'beast', size: 'm', boss: true, turns: 1, speed: 2.35, hit: 'slash', artScale: 0.5,
    dmgK: NYANJI_DMGK, spdK: POCKET_SPDK,
    drops: { bonus: ['magic_powder'] }, resist: TRIO_RES,
    c13d: POCKET({ role: 'nyanji' }),
    actions: [{ w: 2, id: 'm12n_bomb', cond: 'notRecent:m12n_bomb' }, { w: 2, id: 'm12n_net', cond: 'notRecent:m12n_net' }, { w: 2, id: 'm12n_peel', cond: 'notRecent:m12n_peel' }, { w: 2, id: 'm12n_scratch' }],
    desc: 'ポケット団の、しゃべるねこ。袋の中は、4つの国のお土産で、ぱんぱんだ。',
  },

  // ── 幕の ボス: ほしがりの影（塔の 上の 円い 部屋。Lv146）──
  // かげの爪（1人）・のびる手（1人）・黒いうず（みんな）・ほしがりの声（みんな）／
  // とくべつ … しるしに 手を のばす（前ぶれ）→ しるしを うばう（その 国の 力）。前ぶれの 間に 攻撃を 集めると 取りもどせる
  [C13D_SHADOW]: {
    name: SHADOW_NAME, short: '影', lv: 146, hp: 34000, mp: 9999, str: 2460, def: 480, agi: 290, mag: 1440, exp: 196000, gold: 58000,
    race: 'spirit', size: 'xl', boss: true, turns: 1, speed: 4.0, hit: 'claw', artScale: 0.5,
    dmgK: SHADOW_DMGK, spdK: SHADOW_SPDK,
    drops: { bonus: ['c13d_shadow_shard', 'star_iron'], medal: C13D_MEDAL[C13D_SHADOW] }, resist: SHADOW_RES,
    c13d: SHADOW({ role: 'shadow' }),
    actions: [{ w: 3, id: 'm13h_claw' }, { w: 2, id: 'm13h_hand', cond: 'notRecent:m13h_hand' }, { w: 2, id: 'm13h_swirl', cond: 'notRecent:m13h_swirl' }, { w: 1, id: 'm13h_voice', cond: 'notRecent:m13h_voice' }],
    desc: '湖の底から、上ってきた黒い影。人の大事な物を見ると、ほしくて、ほしくて、たまらなくなる。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC13dHidden を よぶ）
//   c13d_shadow_flee … 湖へ にげて いく 影の え（台本の showMon でも 使える）
//   c13d_pocket … ポケット団 3人 そろった え（台本の showMon。A班の maps/c13d-names.js の C13D_BOSS_MON.pocket）
export const C13D_HIDDEN = {
  [C13D_POCKET_ART]: { name: POCKET_NAME, lv: 145, artScale: 0.5, noBefriend: true, hidden: true },
  [C13D_SHADOW_FLEE]: { name: SHADOW_NAME, lv: 146, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC13dHidden(table) {
  for (const [id, v] of Object.entries(C13D_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C13D_MAT_DROPS = {
  c13d_gull: ['wind_feather', 3],
  c13d_jelly: ['pretty_shell', 3],
  c13d_serpent: ['dragon_scale', 3],
  c13d_wisp: ['star_sand', 3],
  c13d_gargoyle: ['land_shard', 3],
  c13d_knight: ['iron_shard', 3],
};
