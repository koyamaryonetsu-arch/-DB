// 第5部「名もない大地」第3章「落ちてきた星」第2幕「ねむる卵の船」の 魔物・ボス「カゾエール」（戦いの 係。docs/plan-part5-ch3.md の 第2幕・docs/part5-ch3/serifu-c17ab.txt）
// ※ ネタバレ注意。monsters.js・loot.js が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c17b.js
//   カゾエール … 10から 数えて、0で 光る。だれかが 技を 使うと 数が ずれる。「ちがう数を言う」と、もっと ずれる。数が 分からなく なると 目を 回す（わるものでは ない。数が 合わないと ねむれない だけ）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C17B_MINIONS = ['c17b_lamp', 'c17b_dust', 'c17b_snip', 'c17b_petal'];
export const C17B_KAZO = 'c17b_kazoeru';
export const C17B_MEDAL = { [C17B_KAZO]: 'boss_c17b_kazoeru' };

// カゾエールの しかけ（battle-c17b.js）
//   warn … first・every … 数えはじめるまでの 本体の 番・wait … その あと のびる ゲージ
//   count … step 1つの 番に へる 数・wait 数えた あと のびる ゲージ・skill 技で もどる 数（1人 1回ずつ）・cmd 「ちがう数を言う」・歌や おたけびで もどる 数・need 目を 回すまでに ずれる 数〈戦う 人 1〜5人〉・light 0の 光の 強さ
//   rest … 目を 回して いる 番の 数・restWait・rested・few・bare・solo・monK … ピカピカンと おなじ
const KAZO = {
  kind: 'counter', warn: { first: 2, every: 3, wait: 260 }, count: { step: 3, wait: 200, skill: 1, cmd: 2, need: [3, 5, 8, 10, 12], light: 0.45 }, big: 1, rest: 3, restWait: 110, rested: 2,
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C17B = {
  // ── ゆりかごの間（Lv173）──
  c17b_lamp: {
    name: 'ミマワリン', lv: 173, hp: 7060, mp: 310, str: 930, def: 710, agi: 460, mag: 770, exp: 31600, gold: 6330,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: el({ light: 0.7, dark: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m17b_lp_glow', 'm17b_lp_night'),
    desc: '夜の見回りをする、ふわふわ浮く明かり。ねている子を見つけると、自分の光を、そっと小さくする。闇がよく効く。',
  },
  c17b_dust: {
    name: 'ホコリン', lv: 173, hp: 7360, mp: 260, str: 1000, def: 790, agi: 350, mag: 640, exp: 31600, gold: 6330,
    race: 'slime', size: 'm', hit: 'smash', region: 8,
    resist: el({ dark: 0.7, wind: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: act('m17b_ds_achoo', 'm17b_ds_fluff'),
    desc: 'すみっこで大きくなった、ほこりの玉。ふかふかなので、落とし物を大事に包んでいる。そうじの日は、かくれる。風がよく効く。',
  },
  // ── 船の庭（Lv174）──
  c17b_snip: {
    name: 'カリコット', lv: 174, hp: 7300, mp: 250, str: 1040, def: 780, agi: 440, mag: 610, exp: 32200, gold: 6430,
    race: 'material', size: 'm', hit: 'slash', region: 8,
    resist: el({ wind: 0.7, bolt: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_str', 160] },
    actions: act('m17b_sn_snip', 'm17b_sn_shape'),
    desc: '船の庭の、庭師ロボット。どんな木も、真ん丸に刈りこむ。丸くない物を見ると、手がむずむずする。雷がよく効く。',
  },
  c17b_petal: {
    name: 'ハナハコビ', lv: 174, hp: 6900, mp: 300, str: 920, def: 690, agi: 530, mag: 760, exp: 32200, gold: 6430,
    race: 'beast', size: 'm', hit: 'magic', region: 8,
    resist: el({ light: 0.7, fire: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_agi', 160] },
    actions: act('m17b_pt_storm', 'm17b_pt_honey'),
    desc: '花びらを、一枚ずつ運ぶ羽虫。ねている卵の横に、毎朝花を置く。だれにたのまれたかは、もう忘れた。炎がよく効く。',
  },

  // ── ボス「カゾエール」（出口の 前）──
  [C17B_KAZO]: {
    name: 'カゾエール', lv: 175, hp: 50000, mp: 9999, str: 3140, def: 650, agi: 330, mag: 1720, exp: 182000, gold: 57000,
    speed: 4.8, race: 'material', size: 'l', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 2.35, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c17b_bead', 'star_iron'], medal: C17B_MEDAL[C17B_KAZO] }, resist: RES({}), c17: KAZO,
    actions: [{ w: 3, id: 'm17k_stamp' }, { w: 2, id: 'm17k_memo', cond: 'notRecent:m17k_memo' }, { w: 1, id: 'm17k_beads', cond: 'notRecent:m17k_beads' }],
    desc: '庭の木のように背の高い、数え係のロボット。うでが、たくさんある。数が合わないと、ねむれない。もう何百年も、ねていない。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C17B_MAT_DROPS = { c17b_lamp: ['c17b_fluff', 3], c17b_dust: ['c17b_fluff', 2], c17b_snip: ['c17a_iron_leaf', 2], c17b_petal: ['c17b_fluff', 3] };
