// 第5部「名もない大地」第3章「落ちてきた星」第4幕「名前をよぶ」の 魔物・ボス「ゼロバン」（戦いの 係。docs/plan-part5-ch3.md の 第4幕・docs/part5-ch3/serifu-c17cd.txt）
// ※ ネタバレ注意。monsters.js・loot.js が まぜる。ここは ほかの データを 読まない。姿の 絵は 絵の 係。ボスの しかけは shared/battle-c17d.js
//   ゼロバン … 船を 守る 機械の 竜。番号札で 名前が 番号に なる → 名前を よぶと 外れる。三段（わるものでは ない。「だれも いない 所に、卵は おいて 行けない」だけ）
// ・数は tools/sim-ch15.mjs で 合わせた（第5部の さいごなので 7〜8分まで）

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C17D_MINIONS = ['c17d_fuda'];
export const C17D_ZERO = 'c17d_zeroban';
export const C17D_MEDAL = { [C17D_ZERO]: 'boss_c17d_zeroban' };

// ゼロバンの しかけ（battle-c17d.js）
//   warn … first・every … 番号札までの 本体の 番・wait … その あと のびる ゲージ
//   tag … n 1回に 付ける 人数〈段 0・1・2〉〈戦う 人 1〜5人〉・weak 札の 人の 力
//   stages … 段が かわる HP の わりあい ／ friend … every 家族が（every ＋ 人数 − 1）回 動く たびに 友だちが 1人・hit ぶつかる ダメージ（最大HP の わりあい）・heal 回復
//   big よばれた 人の つぎの 技・rest 王が ほえた 時の 休み・restWait・rested・few・bare・solo・monK … ピカピカンと おなじ
const ZERO = {
  kind: 'zero', warn: { first: 1, every: 3, wait: 300 }, tag: { n: [[1, 1, 1, 1, 2], [1, 1, 1, 2, 2], [1, 1, 2, 2, 3]], weak: 0.5 }, stages: [0.68, 0.36], friend: { every: 3, hit: 0.008, heal: 0.4 },
  big: 2.5, rest: 1, restWait: 110, rested: 1.3,
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C17D = {
  // ── 星の 甲板（Lv179）──
  c17d_fuda: {
    name: 'フダヒラリ', lv: 179, hp: 7420, mp: 320, str: 1040, def: 770, agi: 520, mag: 790, exp: 34600, gold: 6860,
    race: 'spirit', size: 'm', hit: 'slash', region: 8,
    resist: el({ light: 0.7, dark: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m17d_fd_flap', 'm17d_fd_star'),
    desc: 'はがれた番号札が、星の風で、ひらひら飛んでいる。うらが白いので、何か書いてほしそうにする。闇がよく効く。',
  },

  // ── ボス「ゼロバン」（星の 甲板）──
  [C17D_ZERO]: {
    name: 'ゼロバン', lv: 180, hp: 42000, mp: 9999, str: 3260, def: 670, agi: 340, mag: 1780, exp: 260000, gold: 80000,
    speed: 4.8, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.8, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.45 },
    drops: { bonus: ['c17d_lamp', 'star_iron'], medal: C17D_MEDAL[C17D_ZERO] }, resist: RES({}), c17: ZERO,
    actions: [{ w: 3, id: 'm17z_nose' }, { w: 2, id: 'm17z_wing', cond: 'notRecent:m17z_wing' }, { w: 1, id: 'm17z_lamp', cond: 'notRecent:m17z_lamp' }],
    desc: '船を守る、首の長い機械の竜。体じゅうに、こけが生えている。胸の番号は、0。番号でよばれた事も、一度もない。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C17D_MAT_DROPS = { c17d_fuda: ['c17d_paper', 2] };
