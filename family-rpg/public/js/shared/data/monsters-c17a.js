// 第5部「名もない大地」第3章「落ちてきた星」第1幕「とびらの中」の 魔物・ボス「ピカピカン」（戦いの 係。docs/plan-part5-ch3.md の 第1幕・docs/part5-c17a.md）
// ※ ネタバレ注意。monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない
// 姿の 絵は 絵の 係。ボスの しかけは shared/battle-c17a.js（第3章の 4つの ボスの 土台は battle-c17.js）
//   ピカピカン … 泡で 洗われると、すべって おくれるが、次の 技が 大きく なる。みんな ぴかぴかに なると 自分の よごれに 気づいて 大チャンス（わるものでは ない。まじめな そうじ係）
//   たおさない（HP が 1 に なると、手が 止まる ＝ 勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C17A_MINIONS = ['c17a_moss', 'c17a_rust', 'c17a_chime'];
export const C17A_PIKA = 'c17a_pikapikan';
// ボスの 小さな メダル（c.medalSpots の id）
export const C17A_MEDAL = { [C17A_PIKA]: 'boss_c17a_pikapikan' };

// ピカピカンの しかけ（battle-c17a.js）
//   warn … first・every … 「お次の方、どうぞ」までの 本体の 番・wait … その あと のびる ゲージ／ foam … rounds 泡の 番の 数・wash 1つの 番に 洗う 人数〈戦う 人 1〜5人〉・slip 洗われた 人の おくれる ゲージ・heal 自分から 手を 上げた 人の もどる 体力
//   big … ぴかぴかの 人の 次の 技の 倍／ rest … 自分を 磨く 番の 数・restWait … その 間 のびる ゲージ・rested … その 間の ダメージの 倍
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const PIKA = {
  kind: 'cleaner', warn: { first: 2, every: 3, wait: 520 }, foam: { rounds: 2, wash: [1, 1, 1, 1, 2], slip: 220, heal: 0.5 }, big: 1.6, rest: 4, restWait: 110, rested: 1.9,
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C17A = {
  // ── 鉄の森（Lv171）──
  c17a_moss: {
    name: 'コケボット', lv: 171, hp: 7180, mp: 260, str: 980, def: 800, agi: 310, mag: 660, exp: 30400, gold: 6130,
    race: 'material', size: 'm', hit: 'smash', region: 8,
    resist: el({ wind: 0.7, bolt: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m17a_ms_nap', 'm17a_ms_pillow'),
    desc: '頭にこけのふとんを乗せた、四角いロボット。歩きながらねむれる。木にぶつかると、木にあやまる。雷がよく効く。',
  },
  c17a_rust: {
    name: 'サビマル', lv: 171, hp: 6940, mp: 240, str: 1010, def: 760, agi: 430, mag: 600, exp: 30400, gold: 6130,
    race: 'beast', size: 'm', hit: 'claw', region: 8,
    resist: el({ dark: 0.7, fire: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: act('m17a_rs_munch', 'm17a_rs_polish'),
    desc: 'さびを食べる、まるい虫。通った所は、ぴかぴかになる。食べすぎると、おなかがカランと鳴る。炎がよく効く。',
  },
  c17a_chime: {
    name: 'チリンバサ', lv: 171, hp: 6780, mp: 310, str: 900, def: 680, agi: 500, mag: 750, exp: 30600, gold: 6160,
    race: 'dragon', size: 'm', hit: 'magic', region: 8,
    resist: el({ light: 0.7, ice: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: act('m17a_ch_ring', 'm17a_ch_lull'),
    desc: '鉄の葉にとまる、小さな鳥竜。羽が葉とふれて、ちりんと鳴る。止まる枝を、音で選ぶ。氷がよく効く。',
  },

  // ── ボス「ピカピカン」（明かりの部屋の 前）──
  [C17A_PIKA]: {
    name: 'ピカピカン', lv: 173, hp: 74000, mp: 9999, str: 3080, def: 640, agi: 330, mag: 1680, exp: 176000, gold: 55000,
    speed: 4.8, race: 'material', size: 'l', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 2.35, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.35 },
    drops: { bonus: ['c17a_soap', 'star_iron'], medal: C17A_MEDAL[C17A_PIKA] }, resist: RES({}), c17: PIKA,
    actions: [{ w: 3, id: 'm17p_brush' }, { w: 2, id: 'm17p_mop', cond: 'notRecent:m17p_mop' }, { w: 1, id: 'm17p_shower', cond: 'notRecent:m17p_shower' }],
    desc: 'ブラシが10本ある、まるいそうじロボット。船の中を、何百年も磨いてきた。自分の鼻のよごれにだけ、気づいていない。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C17A_MAT_DROPS = { c17a_moss: ['c17a_iron_leaf', 3], c17a_rust: ['c17a_iron_leaf', 2], c17a_chime: ['c17a_iron_leaf', 3] };
