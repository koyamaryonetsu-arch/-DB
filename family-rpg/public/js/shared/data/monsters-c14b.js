// 第4部 第3章 第2幕「五つめの国」の 魔物・中ボス・幕の ボス（B: 戦い。docs/plan-part4.md の 17-3）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は C班。ボスの しかけは shared/battle-c14b.js
//
// 出現表（encounters-c14b.js）: t14b_stalk（豆の木。Lv149）・t14b_house（雲の上の屋敷。Lv150）
// ふつうの 魔物 6しゅ（どれも 仲間に なる。region: 7）
//   豆の木 … はじけマメ・のびのびヅル・葉っぱかじり ／ 屋敷 … ポットばあや・ふかふかザブ・ボンボンじいや
//
// ・中ボス「金の卵の大ガチョウ」（屋敷の 番。Lv150。イソップの 金の卵の もじり）
//   1. 前ぶれ「おしりを、ふりはじめた」（攻撃 しない）→ つぎの 番に 金の卵を 1つ 産む（3つまで）
//   2. 卵は、ねらって なぐると 1回で われて 消える（全体の 技では われない）。とっておいて、かえる 前に 勝つと 1つ 1こ もらえる
//   3. ただし 産んでから 大ガチョウの 4つの 番の あと、ひなが かえって さわぐ（みんなに 小さな ダメージ・大ガチョウが はりきる）。
//      ひなは 4回 さわぐと ねむる。ねらって なぐると 1回で にげる。かえった 分は もらえない ＝ 欲ばると あぶない
//   4. HP が 1 に なると 座りこむ（たおさない。勝ち）
// ・幕の ボス「ドン・ガリガン」（屋敷の 奥。Lv151。ジャックと豆の木の 大男の もじり）
//   1. 前ぶれ「○○を、手に取った！」（攻撃 しない）→ つぎの 番に それで 攻撃: なべ＝全員（みんなで 守る）・さじ＝名前の 1人（その 人だけ 守る）・まめ＝だれかに 何回も（HP を 満タンに）
//   2. HP が へった 時など、大皿を さっと かばう。かばって いる 間（ガリガンの 2つの 番）は 攻撃して こない。
//      この 間に 敵を ねらう 行動を すると しかられる（行動は 出ない・MP も へらない・自分に 大きな ダメージ。HP 1 は のこる）。待つのが 正しい
//   3. だれも なぐらずに 待つと、大皿を 置いた あと ほっとして すきだらけ（つぎの 番まで ダメージが 上がる）
//   4. HP が 1 に なると 座りこむ（たおさない。勝ち）
// ・ボスの 数（dmgK・hp・speed・人数の 表）は 第110回の 物さしで tools/sim-ch14.mjs を 使って 合わせた（知って いる 4人で 5〜6分・7〜8わり5分）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

// ───── ふつうの 魔物 ─────
export const C14B_STALK_MON = ['c14b_bean', 'c14b_vine', 'c14b_beetle'];
export const C14B_HOUSE_MON = ['c14b_teapot', 'c14b_cushion', 'c14b_clock'];
export const C14B_MINIONS = [...C14B_STALK_MON, ...C14B_HOUSE_MON];

export const C14B_GOOSE = 'c14b_goose';
export const C14B_EGG = 'c14b_egg'; // 金の卵（数えない 形）
export const C14B_GOSLING = 'c14b_gosling'; // 金のひな（数えない 形。卵が かわる）
export const C14B_GIANT = 'c14b_giant';
export const GOOSE_NAME = '金の卵の大ガチョウ';
export const GOOSE_SHORT = '大ガチョウ';
export const GIANT_NAME = 'ドン・ガリガン';
export const GIANT_SHORT = 'ガリガン';
export const C14B_BOSSES = [C14B_GOOSE, C14B_GIANT];
// ガリガンが 手に取る 物（battle-c14b.js の TOOLS）
export const C14B_TOOLS = ['nabe', 'saji', 'mame'];
// ボスの 小さな メダル（c.medalSpots の id）
export const C14B_MEDAL = { [C14B_GOOSE]: 'boss_c14b_goose', [C14B_GIANT]: 'boss_c14b_giant' };

// 大ガチョウの しかけ（battle-c14b.js の goose）
//   egg … first … はじめの 前ぶれまでの 本体の 番・every … その あと・wait … おしりを ふって いる 間 つぎの 番まで のびる ゲージ・
//     hatch … かえるまでの 本体の 番・max … 卵と ひなの 数・cheer … ひなが さわぐと 本体の 力が 上がる 倍（重ならない）・noise … ひなの さわぐ 声〈みんなに。最大HP の わりあい〉・cries … 何回 さわぐと ねむるか
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const GOOSE = (o) => ({
  kind: 'goose', egg: { first: 2, every: 5, wait: 160, hatch: 4, max: 3, cheer: 1.35, noise: 0.09, cries: 4 },
  few: { hp: [0.8, 0.72, 0.81, 0.9, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.44, 0.55], atk: [0.8, 0.95] },
  solo: { hp: 0.32, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const GOOSE_DMGK = { k: 1.06, few: [0.95, 1, 1, 1, 1.06], bare: [0.65, 0.82], solo: 0.65 };
const GOOSE_SPDK = { solo: 0.5 };
const GOOSE_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 0.8, blast: 1.0, bolt: 1.2, light: 1.0, dark: 1.0 };

// ガリガンの しかけ（battle-c14b.js の giant）
//   take … 手に取る（first・every・wait … 上と おなじ・nabe … なべの 力〈物理。みんな〉・saji … さじの 力〈物理。1人〉・mame … まめ 1つの 力・mameN … まめの 数〈人数に よらない〉・guardCut … 守った 人の わりあい）
//   plate … 大皿を かばう（at … HP の わりあい〈切ったら 1回ずつ〉・turns … かばう 番の 数・scold … しかられた 時の ダメージ〈最大HP の わりあい〉・relax … ほっとして いる 間の ダメージの 倍）
const GIANT = (o) => ({
  kind: 'giant', take: { first: 2, every: 3, wait: 340, nabe: 0.6, saji: 0.72, mame: 0.17, mameN: 7, guardCut: 0.35 }, plate: { at: [0.75, 0.45, 0.2], turns: 2, scold: 0.35, relax: 1.3 },
  few: { hp: [0.9, 0.7, 0.8, 0.9, 0.95], atk: [1, 0.9, 0.95, 1, 1], mameN: [4, 5, 6, 7, 8] },
  bare: { hp: [0.58, 0.65], atk: [1, 1], mameN: [4, 6] },
  solo: { hp: 0.42, atk: 1, mameN: 3 },
  monK: { hp: 0.06, atk: 0.04 },
  ...o,
});
const GIANT_DMGK = { k: 1.13, few: [0.95, 1, 1, 1, 1], bare: [0.65, 0.85], solo: 0.7 };
const GIANT_SPDK = { solo: 0.5 };
const GIANT_RES = { ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.2, bolt: 1.0, light: 1.0, dark: 1.0 };

export const MONSTERS_C14B = {
  // ── 豆の木（1・2。Lv149）──
  c14b_bean: {
    name: 'はじけマメ', lv: 149, hp: 5120, mp: 200, str: 810, def: 500, agi: 370, mag: 470, exp: 13960, gold: 4760,
    race: 'plant', size: 's', hit: 'bash', region: 7,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm14_bn_pop' }, { w: 2, id: 'm14_bn_sprout', cond: 'notRecent:m14_bn_sprout' }, { w: 1, id: 'attack' }],
    desc: '1つのさやで暮らす、豆の三兄弟。だれが真ん中になるかで、毎朝もめている。炎がよく効く。',
  },
  c14b_vine: {
    name: 'のびのびヅル', lv: 149, hp: 5380, mp: 180, str: 850, def: 520, agi: 270, mag: 440, exp: 14000, gold: 4780,
    race: 'plant', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.4, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm14_vn_wrap' }, { w: 2, id: 'm14_vn_sky', cond: 'notRecent:m14_vn_sky' }, { w: 1, id: 'attack' }],
    desc: '朝のあくび1回で、家より高くのびるつる。昨日どこに根をはったのか、もう思い出せない。氷がよく効く。',
  },
  c14b_beetle: {
    name: '葉っぱかじり', lv: 149, hp: 5260, mp: 180, str: 800, def: 620, agi: 300, mag: 460, exp: 13980, gold: 4770,
    race: 'beast', size: 's', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.6, sleep: 0.5, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm14_bt_toss' }, { w: 2, id: 'm14_bt_umbrella', cond: 'notRecent:m14_bt_umbrella' }, { w: 1, id: 'attack' }],
    desc: '葉っぱをかさにして歩く、丸い虫。雨の日はかさ、晴れの日はおやつにする。風がよく効く。',
  },

  // ── 雲の上の屋敷（1・2。Lv150）──
  c14b_teapot: {
    name: 'ポットばあや', lv: 150, hp: 5480, mp: 280, str: 740, def: 560, agi: 260, mag: 600, exp: 14180, gold: 4840,
    race: 'material', size: 'm', hit: 'magic', region: 7,
    resist: { fire: 0.5, ice: 1.3, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm14_pt_boil' }, { w: 1, id: 'm14_pt_tea', cond: ['hpBelow:0.7', 'notRecent:m14_pt_tea'] }, { w: 2, id: 'attack' }],
    desc: '大きな屋敷の、大きなポットのおばあさん。おこると、頭のふたがかたかた鳴る。氷がよく効く。',
  },
  c14b_cushion: {
    name: 'ふかふかザブ', lv: 150, hp: 5620, mp: 180, str: 800, def: 500, agi: 320, mag: 520, exp: 14160, gold: 4830,
    race: 'material', size: 'm', hit: 'bash', region: 7,
    resist: { fire: 1.3, ice: 1.0, wind: 0.8, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0, sleep: 0.2, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_hp', 160] },
    actions: [{ w: 3, id: 'm14_cs_sleepy' }, { w: 2, id: 'm14_cs_feather', cond: 'notRecent:m14_cs_feather' }, { w: 1, id: 'attack' }],
    desc: 'いつも上に座られているので、一度でいいから、だれかの上に座ってみたい。炎がよく効く。',
  },
  c14b_clock: {
    name: 'ボンボンじいや', lv: 150, hp: 5340, mp: 220, str: 860, def: 580, agi: 240, mag: 500, exp: 14220, gold: 4860,
    race: 'spirit', size: 'm', hit: 'smash', region: 7,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0, sleep: 0.3, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm14_ck_pendulum' }, { w: 2, id: 'm14_ck_bong', cond: 'notRecent:m14_ck_bong' }, { w: 1, id: 'attack' }],
    desc: '何百年も時を知らせてきた、ふりこ時計のおじいさん。お昼ごはんの時だけ、少し早めに鳴る。雷がよく効く。',
  },

  // ── 中ボス: 金の卵の大ガチョウ（屋敷の 番。Lv150）──
  [C14B_GOOSE]: {
    name: GOOSE_NAME, short: GOOSE_SHORT, lv: 150, hp: 17000, mp: 9999, str: 2480, def: 480, agi: 300, mag: 1440, exp: 106000, gold: 38000,
    race: 'beast', size: 'xl', boss: true, turns: 1, speed: 5.2, hit: 'bite',
    dmgK: GOOSE_DMGK, spdK: GOOSE_SPDK,
    drops: { bonus: ['star_iron', 'cloud_cotton'], medal: C14B_MEDAL[C14B_GOOSE] }, resist: GOOSE_RES,
    c14b: GOOSE({ role: 'goose' }),
    actions: [{ w: 3, id: 'm14o_peck' }, { w: 2, id: 'm14o_sit', cond: 'notRecent:m14o_sit' }, { w: 2, id: 'm14o_flap', cond: 'notRecent:m14o_flap' }, { w: 2, id: 'm14o_honk', cond: 'notRecent:m14o_honk' }],
    desc: '雲の上の屋敷を守る、家より大きなガチョウ。泥棒が来ると、だれより大きな声で鳴く。おしりをふりはじめたら、金の卵を産むしるし。',
  },

  // ── 幕の ボス: ドン・ガリガン（屋敷の 奥。Lv151）──
  [C14B_GIANT]: {
    name: GIANT_NAME, short: GIANT_SHORT, lv: 151, hp: 21700, mp: 9999, str: 2540, def: 480, agi: 290, mag: 1470, exp: 208000, gold: 61000,
    race: 'human', size: 'xl', boss: true, turns: 1, speed: 5.9, hit: 'smash',
    dmgK: GIANT_DMGK, spdK: GIANT_SPDK,
    drops: { bonus: ['c14b_big_button', 'star_iron'], medal: C14B_MEDAL[C14B_GIANT] }, resist: GIANT_RES,
    c14b: GIANT({ role: 'giant' }),
    actions: [{ w: 3, id: 'm14d_flick' }, { w: 2, id: 'm14d_crumb', cond: 'notRecent:m14d_crumb' }, { w: 2, id: 'm14d_snort', cond: 'notRecent:m14d_snort' }, { w: 1, id: 'm14d_stomp', cond: 'notRecent:m14d_stomp' }],
    desc: '雲の上の屋敷に、一人で住んでいる大男。なべもさじも、家くらい大きい。大皿だけは、だれにもさわらせない。',
  },
};

// 数えない 形の 魔物（図鑑・魔物の 数・配合に 出ない。monsters.js が addC14bHidden を よぶ）
//   HP・とくべつな うごきは battle-c14b.js が 決める。noArea … 全体・グループの 攻撃の 的に ならない（ねらった 時だけ 当たる。battle.js の targetsFor）
const PART = { noBefriend: true, hidden: true, noArea: true, exp: 0, gold: 0, drops: {}, boss: false, turns: 1, resist: { fire: 1, ice: 1, wind: 1, blast: 1, bolt: 1, light: 1, dark: 1, poison: 0, sleep: 0, paralyze: 0, confuse: 0, blind: 0, silence: 0 } };
export const C14B_HIDDEN = {
  [C14B_EGG]: {
    name: '金の卵', lv: 150, hp: 1, mp: 0, str: 0, def: 0, agi: 1, mag: 0, race: 'material', size: 's', speed: 0.00001, hit: 'bash', ...PART,
    actions: [{ w: 1, id: 'm14o_egg' }],
    desc: '大ガチョウが産んだ、ずっしり重い金の卵。中から、ことこと音がする。',
  },
  [C14B_GOSLING]: {
    name: '金のひな', lv: 150, hp: 1, mp: 0, str: 900, def: 0, agi: 300, mag: 800, race: 'beast', size: 's', speed: 1.2, hit: 'bite', ...PART,
    dmgK: 1, actions: [{ w: 1, id: 'm14o_piyo' }],
    desc: '金の卵から出てきたひな。生まれてすぐ、お母さんのまねをして、大声でさわぐ。',
  },
};
export function addC14bHidden(table) {
  for (const [id, v] of Object.entries(C14B_HIDDEN)) {
    if (Object.prototype.hasOwnProperty.call(table, id)) continue;
    Object.defineProperty(table, id, { value: v, enumerable: false, configurable: true, writable: true });
  }
}

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C14B_MAT_DROPS = {
  c14b_bean: ['earth_root', 3],
  c14b_vine: ['wind_feather', 3],
  c14b_beetle: ['beast_fang', 3],
  c14b_teapot: ['silver_shard', 3],
  c14b_cushion: ['cloud_cotton', 3],
  c14b_clock: ['p6_old_gear', 3],
};
