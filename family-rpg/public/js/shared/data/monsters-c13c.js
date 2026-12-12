// 第4部 第2章 第3幕「風の国」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 13-3・13-4）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// え は client/render/c13c-art.js。ボスの しかけは shared/battle-c13c.js（battle-c9b.js から よぶ）
//
// 出現表（encounters-c13c.js）: t13c_road（風の ない 高原。Lv141）・t13c_village（粉ひき村の まわり。Lv142）・t13c_tower（たつまきの 塔。Lv142〜143）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7。今 ある 絵の 色・大きさを かえた もの）
//   高原 … 高原ヒツジ（雲ひつじ）・かざみガラス（大ガラス）
//   村の まわり … 粉ひきネズミ（ひのこネズミ）・つむじこぞう（風こぞう）
//   塔 … 風車カブト（歯車カブト）・暴れつむじ（塔のつむじ風）
//
// ・中ボス「空とぶ猿の兵たち」（塔の とちゅう。Lv142。3びき。もとの お話の 名前は 使わない もじり）
//   1. 3びきが grab.first（その あと grab.every）回 動くと、つぎに 動く 1ぴきが 前ぶれ「○○を、つかんで飛び上がった！」（攻撃 しない）
//   2. その さるの つぎの 番に、つかんだ 仲間を 戦いの 外へ 運ぶ（その 人の 番 grab.away 回の 間 いない。その あと もどる）
//   3. 前ぶれの 間に その さるを たおすか、大きく へらす（さいだいHP の grab.drop）と、手を はなす（しくみは これ 1つ）
// ・幕の ボス「西の魔女 ウエスティア」（塔の 上。Lv143）
//   1. 前ぶれ「ほうきを、くるくる回し始めた…」（攻撃 しない）→ つぎの 番に たつまき（みんなに 大きな ダメージ ＋ 1人が 1回 休み）
//   2. 前ぶれの 間に 風の 攻撃を 当てると、たつまきが 弱まる（ダメージ spin.weakMult ばい・だれも 休まない）
//   3. 金のくつ（先回りの 品）を 使うと、その たつまきが 消える（つぎの 番は ほうきが 止まって 何も しない）。1つの 戦いで 1回
//   4. HP が 1 に なると、ほうきが おれて 落ちて くる（たおさない。勝ち）
// ・ボスの え は 2倍の こまかさ（artScale: 0.5）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さし（docs/plan-r110-power.md の 3）で tools/sim-ch13.mjs を 使って 合わせた

const BOSS_STATUS = { sleep: 0, poison: 0.3, confuse: 0, blind: 0.3, silence: 0.2, paralyze: 0 };
// ふつうの 魔物（仲間に なる 6しゅ）
export const C13C_ROAD_MON = ['c13c_sheep', 'c13c_crow'];
export const C13C_VILLAGE_MON = ['c13c_mouse', 'c13c_imp'];
export const C13C_TOWER_MON = ['c13c_beetle', 'c13c_whirl'];
export const C13C_MINIONS = [...C13C_ROAD_MON, ...C13C_VILLAGE_MON, ...C13C_TOWER_MON];
// 色がえの もと（今 いる 魔物の 絵）と 大きさの 倍
export const C13C_RECOLOR_BASE = { c13c_sheep: 'cloud_sheep', c13c_crow: 'crow', c13c_mouse: 'hinezumi', c13c_imp: 'wind_imp', c13c_beetle: 'gear_beetle', c13c_whirl: 'tower_wind' };
export const C13C_RECOLOR_SCALE = { c13c_sheep: 1.2, c13c_crow: 1.4, c13c_mouse: 1.4, c13c_imp: 1.5, c13c_beetle: 1.2, c13c_whirl: 1.5 };

// 中ボス: 空とぶ猿の兵たち（1しゅ 3びき。名前は 戦いで A・B・C が つく）
export const C13C_MONKEY = 'c13c_monkey';
export const MONKEY_NAME = '空飛ぶ猿の兵';
export const MONKEYS_NAME = '空飛ぶ猿の兵たち';
export const C13C_MONKEY_N = 3;
// 運ばれた 人の しるし（status.rift の kind。battle-c13c.js・client/battle-c13c.js）
export const C13C_CARRY_KIND = 'c13ccarry';
// 幕の ボス: 西の魔女 ウエスティア（ほうきが おれて 落ちた すがた … c13c_witch_fall）
export const C13C_WITCH = 'c13c_witch';
export const C13C_WITCH_FALL = 'c13c_witch_fall';
export const WITCH_NAME = 'ウエスティア';
export const WITCH_FULL = '西の魔女ウエスティア';
export const C13C_BOSSES = [C13C_MONKEY, C13C_WITCH];

// ボスの 小さな メダル（world/battles.js … たおした 人が まだ もらって いなければ 1まい。c.medalSpots の id）
//   猿の兵は 1しゅ なので、3びき たおしても 1まい
export const C13C_MEDAL = { [C13C_MONKEY]: 'boss_c13c_monkeys', [C13C_WITCH]: 'boss_c13c_witch' };

// 猿の兵たちの しかけ（battle-c13c.js の monkeys）
//   grab … つかんで 運ぶ（first … はじめの 前ぶれまでの 3びきの 番の 数・every … その あとの 間・wait … 前ぶれの あと つぎの 番まで のびる ゲージ・
//     away … 運ばれた 人が いない 番の 数・drop … 前ぶれの 間に この わりあい〈その さるの さいだいHP〉 へらすと 手を はなす）
//   few … 人数（家族の キャラの 数）で 合わせる [1人, 2人, 3人, 4人, 5人]（hp・atk）・bare … 仲間なしの 2人・3人・solo … 仲間なしの ひとり・monK … 魔物の 仲間 1体ごと
//   dmgK … ボスの ダメージの 倍率（battle.js の damage。人数の 表 few・bare・solo）・spdK … 人数で かわる 速さ
const MONKEYS = (o) => ({
  kind: 'monkeys',
  grab: { first: 3, every: 3, wait: 260, away: 3, drop: 0.25 },
  few: { hp: [0.8, 0.8, 0.9, 1, 1.15], atk: [1, 0.9, 0.95, 1, 1.05] },
  bare: { hp: [0.42, 0.6], atk: [1, 1] },
  solo: { hp: 0.18, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const MONKEY_DMGK = { k: 0.42, few: [0.95, 1, 1, 1, 1.05], bare: [0.5, 0.7], solo: 0.55 };
const MONKEY_SPDK = { solo: 0.5 };
const MONKEY_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 0.8, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };

// ウエスティアの しかけ（battle-c13c.js の witch）
//   spin … ほうきを 回す（first … はじめの 前ぶれまでの 本体の 番・every … その あと。前ぶれの つぎの 本体の 番に たつまき・
//     wait … 回して いる 間 つぎの 番まで のびる ゲージ〈風を 当てる ための 間〉・mult … たつまきの 力〈物理。みんな〉・
//     weakMult … 風で 弱まった たつまきの 力の 倍・rest … たつまきで 休む 人の 数・
//     stop … 金のくつで ほうきが 止まって 何も しない 本体の 番の 数・
//     stopDef・stopLeft … 金のくつで ほうきが 止まった 時の 守りの 倍と、その のこり〈本体の 行動の 回数〉）
const WITCH = (o) => ({
  kind: 'witch', spin: { first: 2, every: 4, wait: 320, mult: 0.7, weakMult: 0.45, rest: 1, stop: 3, stopDef: 0.6, stopLeft: 4 },
  few: { hp: [0.95, 0.8, 0.9, 1, 1.2], atk: [1, 0.9, 0.95, 1, 1.1] },
  bare: { hp: [0.6, 0.9], atk: [1, 1] },
  solo: { hp: 0.55, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const WITCH_DMGK = { k: 1.21, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.85 };
const WITCH_SPDK = { solo: 0.5 };
const WITCH_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.2, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.1, dark: 0.6 };

export const MONSTERS_C13C = {
  // ── 風の ない 高原（西の 山道。Lv141）──
  // 高原ヒツジ: 雲ひつじの 色がえ（日に やけた 麦わら色）
  c13c_sheep: {
    name: '高原ヒツジ', lv: 141, hp: 4900, mp: 200, str: 740, def: 470, agi: 300, mag: 460, exp: 12700, gold: 4300,
    race: 'beast', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.25, ice: 1.0, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm13c_sh_ram' }, { w: 2, id: 'm13c_sh_wool', cond: 'notRecent:m13c_sh_wool' }, { w: 1, id: 'attack' }],
    desc: '風の止まった高原で、ぼんやり草を食べているヒツジ。毛がもこもこにふくらんで、前が見えない。炎がよく効く。',
  },
  // かざみガラス: 大ガラスの 色がえ（屋根の 風見の 青銅色）
  c13c_crow: {
    name: 'かざみガラス', lv: 141, hp: 4820, mp: 220, str: 760, def: 450, agi: 340, mag: 480, exp: 12720, gold: 4310,
    race: 'beast', size: 'm', hit: 'claw', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.25, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.3, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm13c_cr_peck' }, { w: 2, id: 'm13c_cr_caw', cond: 'notRecent:m13c_cr_caw' }, { w: 1, id: 'attack' }],
    desc: '止まった風見の上に、いつも止まっているカラス。風が来ないので、どっちを向けばいいか、分からない。雷がよく効く。',
  },

  // ── 粉ひき村の まわり（Lv142）──
  // 粉ひきネズミ: ひのこネズミの 色がえ（小麦粉で まっ白）
  c13c_mouse: {
    name: '粉ひきネズミ', lv: 142, hp: 4880, mp: 240, str: 720, def: 470, agi: 320, mag: 540, exp: 12820, gold: 4350,
    race: 'beast', size: 'm', hit: 'bite', region: 7,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm13c_ms_bite' }, { w: 2, id: 'm13c_ms_flour', cond: 'notRecent:m13c_ms_flour' }, { w: 1, id: 'attack' }],
    desc: '粉ひき小屋に住みついたネズミ。粉がひけないので、小麦のつぶを、こっそりかじっている。氷がよく効く。',
  },
  // つむじこぞう: 風こぞうの 色がえ（すなぼこりの 黄土色）
  c13c_imp: {
    name: 'つむじこぞう', lv: 142, hp: 4800, mp: 260, str: 700, def: 460, agi: 350, mag: 560, exp: 12840, gold: 4360,
    race: 'spirit', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 0.5, bolt: 1.0, light: 1.25, dark: 1.0, poison: 0.3, sleep: 0.4, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm13c_im_spin' }, { w: 2, id: 'm13c_im_dust', cond: 'notRecent:m13c_im_dust' }, { w: 1, id: 'attack' }],
    desc: '村の外で、くるくる回っている小さな風の子。たつまきの塔から、こぼれ落ちてきたらしい。光がよく効く。',
  },

  // ── たつまきの 塔（Lv142〜143）──
  // 風車カブト: 歯車カブトの 色がえ（古い 木の 茶色）
  c13c_beetle: {
    name: '風車カブト', lv: 142, hp: 5140, mp: 120, str: 800, def: 600, agi: 220, mag: 300, exp: 12960, gold: 4400,
    race: 'beast', size: 'm', hit: 'slash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.3 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm13c_bt_horn' }, { w: 1, id: 'm13c_bt_turn', cond: 'notRecent:m13c_bt_turn' }, { w: 2, id: 'attack' }],
    desc: '塔の大きな風車の、歯車にすむカブト。角で、ぎしぎしと歯車を回そうとしている。爆発がよく効く。',
  },
  // 暴れつむじ: 塔のつむじ風の 色がえ（うすい みどり）
  c13c_whirl: {
    name: '暴れつむじ', lv: 143, hp: 5060, mp: 240, str: 780, def: 540, agi: 280, mag: 500, exp: 12980, gold: 4410,
    race: 'spirit', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 0.5, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.3, poison: 0.3, sleep: 0.2, confuse: 0.4 }, drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm13c_wh_slam' }, { w: 2, id: 'm13c_wh_gust', cond: 'notRecent:m13c_wh_gust' }, { w: 1, id: 'attack' }],
    desc: '魔女のたつまきから、はぐれた小さなつむじ風。塔の中を、ごうごうと暴れまわる。闇がよく効く。',
  },

  // ── 中ボス: 空とぶ猿の兵たち（たつまきの 塔の とちゅう。Lv142。3びき）──
  // するどいツメ（1人）・急降下（1人）・つばさの風（みんな）／ とくべつ … つかんで 飛び上がる（前ぶれ）→ 戦いの 外へ 運ぶ
  [C13C_MONKEY]: {
    name: MONKEY_NAME, short: '猿の兵', lv: 142, hp: 6700, mp: 9999, str: 2080, def: 450, agi: 300, mag: 1120, exp: 34000, gold: 12600,
    race: 'beast', size: 'm', boss: true, turns: 1, speed: 2.2, hit: 'claw', artScale: 0.5,
    dmgK: MONKEY_DMGK, spdK: MONKEY_SPDK,
    drops: { bonus: ['star_iron', 'cloud_cotton'], medal: C13C_MEDAL[C13C_MONKEY] }, resist: MONKEY_RES,
    c13c: MONKEYS({ role: 'monkey' }),
    actions: [{ w: 3, id: 'm13m_claw' }, { w: 2, id: 'm13m_dive', cond: 'notRecent:m13m_dive' }, { w: 2, id: 'm13m_wing', cond: 'notRecent:m13m_wing' }],
    desc: '西の魔女に仕える、翼のある猿の兵。小さな赤いぼうしをかぶって、空から人をさらっていく。',
  },

  // ── 幕の ボス: 西の魔女 ウエスティア（塔の 上。Lv143）──
  // ほうきでバシッ（1人）・とんがりぐつキック（1人）・つむじ風（みんな）・ひっひっひの呪い（みんな）／
  // とくべつ … ほうきを 回す（前ぶれ）→ たつまき（みんな ＋ 1人 休み）。前ぶれの 間に 風を 当てると 弱まる・金のくつで 消える
  [C13C_WITCH]: {
    name: WITCH_NAME, short: WITCH_NAME, lv: 143, hp: 28600, mp: 9999, str: 2440, def: 480, agi: 290, mag: 1420, exp: 190000, gold: 57000,
    race: 'human', size: 'xl', boss: true, turns: 1, speed: 4.0, hit: 'smash', artScale: 0.5,
    dmgK: WITCH_DMGK, spdK: WITCH_SPDK,
    drops: { bonus: ['c13c_broom', 'star_iron'], medal: C13C_MEDAL[C13C_WITCH] }, resist: WITCH_RES,
    c13c: WITCH({ role: 'witch' }),
    actions: [{ w: 3, id: 'm13w_broom' }, { w: 2, id: 'm13w_kick', cond: 'notRecent:m13w_kick' }, { w: 2, id: 'm13w_gust', cond: 'notRecent:m13w_gust' }, { w: 1, id: 'm13w_hex', cond: 'notRecent:m13w_hex' }],
    desc: 'たつまきの塔のてっぺんにすむ、西の魔女。国じゅうの風を、ほうきで集めてしまったと言われている。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない … Object.keys に 出ない。monsters.js が addC13cHidden を よぶ）
//   c13c_witch_fall … ほうきが おれて 落ちた 魔女の え（台本の showMon でも 使える）
export const C13C_HIDDEN = {
  [C13C_WITCH_FALL]: { name: WITCH_NAME, lv: 143, artScale: 0.5, noBefriend: true, hidden: true },
};
export function addC13cHidden(table) {
  for (const [id, v] of Object.entries(C13C_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C13C_MAT_DROPS = {
  c13c_sheep: ['cloud_cotton', 4],
  c13c_crow: ['iron_shard', 3],
  c13c_mouse: ['magic_powder', 4],
  c13c_imp: ['cloud_cotton', 4],
  c13c_beetle: ['silver_shard', 3],
  c13c_whirl: ['magic_powder', 4],
};
