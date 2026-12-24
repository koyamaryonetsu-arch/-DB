// 第5部「名もない大地」第2章「燃える氷」第4幕「燃える氷」の 魔物・ボス「ヒエモエ」（戦いの 係。docs/plan-part5-ch2.md の 第4幕・docs/part5-c16d.md）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない
// 姿の 絵は 絵の 係（mon-fine-c16d.js・mon-fine-c16d-boss.js）。ボスの しかけは shared/battle-c16d.js・相棒の 助けは shared/battle-pal16.js
//   ヒエモエ … 赤い 時は 冷たい 物・青い 時は 熱い 物。赤 → 青と つづけて 落ち着くと「湯気」で 大チャンス（わるものでは ない。生まれて おどろいて いるだけ）
//   たおさない（HP が 1 に なると、まるい 湯気に なる ＝ 勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C16D_MINIONS = ['c16d_mouse', 'c16d_shroom', 'c16d_moleling', 'c16d_jelly'];
export const C16D_HIEMOE = 'c16d_hiemoe';
// ボスの 小さな メダル（c.medalSpots の id）
export const C16D_MEDAL = { [C16D_HIEMOE]: 'boss_c16d_hiemoe' };

// ヒエモエの しかけ（battle-c16d.js）
//   hue … first・every … 色が 出るまでの 本体の 番・wait … 色が 出て いる 間 のびる ゲージ・flip … 色が かわった 時に のびる ゲージ・needBy … 1つの 色を 落ち着かせる 数〈戦う 人 1〜5人〉
//         hit … 色が あふれる 力（全員）・rest … 休み・restWait … 休みの 間 のびる ゲージ・rested … 休みの 間の ダメージの 倍・good／bad … 色に 合う／合わない 技の ダメージの 倍
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const HIEMOE = {
  kind: 'hiemoe', hue: { first: 2, every: 3, wait: 520, flip: 420, needBy: [1, 1, 2, 2, 2], hit: 0.44, rest: 3, restWait: 110, rested: 1.6, good: 1.2, bad: 0.6 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };
const st = { poison: 0.5, sleep: 0.5, confuse: 0.5 }, el = (o) => ({ fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o, ...st });
const act = (a, b, wb = 1, wa = 2) => [{ w: 3, id: a }, { w: wb, id: b, cond: `notRecent:${b}` }, { w: wa, id: 'attack' }];

export const MONSTERS_C16D = {
  // ── 根の 道（Lv167）──
  c16d_mouse: {
    name: 'アトツケ', lv: 167, hp: 6560, mp: 260, str: 970, def: 670, agi: 470, mag: 620, exp: 29200, gold: 5920,
    race: 'beast', size: 'm', hit: 'claw', region: 8,
    resist: el({ light: 0.7, bolt: 1.3 }), drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: act('m16d_ms_step', 'm16d_ms_trail'),
    desc: 'だれかの足あとのうしろを、ぬき足でついてくる光るネズミ。ふり向くと、いないふりをする。しっぽは、かくせていない。雷がよく効く。',
  },
  c16d_shroom: {
    name: 'ボワット', lv: 167, hp: 6900, mp: 290, str: 900, def: 730, agi: 300, mag: 710, exp: 29200, gold: 5920,
    race: 'plant', size: 'm', hit: 'magic', region: 8,
    resist: el({ fire: 1.3, light: 0.6 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m16d_sh_spore', 'm16d_sh_lamp'),
    desc: 'さわると、ぼわっと明るくなる大きなきのこ。くすぐったいだけなのに、みんなが喜ぶので、がまんしている。炎がよく効く。',
  },
  // ── 光る 森（Lv168）──
  c16d_moleling: {
    name: 'モグホタル', lv: 168, hp: 6980, mp: 260, str: 1000, def: 770, agi: 340, mag: 620, exp: 29600, gold: 5990,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: el({ light: 0.7, ice: 1.3 }), drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: act('m16d_ml_pop', 'm16d_ml_glow'),
    desc: '鼻の先が、ほたるのように光るモグラ。自分の鼻がまぶしくて、いつも目を細めている。氷がよく効く。',
  },
  c16d_jelly: {
    name: 'ユラリン', lv: 168, hp: 6720, mp: 310, str: 880, def: 680, agi: 420, mag: 750, exp: 29600, gold: 5990,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: el({ ice: 0.7, wind: 1.3 }), drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: act('m16d_jl_zap', 'm16d_jl_sway'),
    desc: '空気の中を泳ぐ、光るクラゲ。どこへ行くかは、風にまかせている。だから、待ち合わせには、いつもおくれる。風がよく効く。',
  },

  // ── ボス「ヒエモエ」（山の 心ぞう）──
  [C16D_HIEMOE]: {
    name: 'ヒエモエ', lv: 169, hp: 57000, mp: 9999, str: 3020, def: 620, agi: 330, mag: 1640, exp: 168000, gold: 53000,
    speed: 4.8, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'magic', region: 8, spdK: SPDK, dmgK: { k: 1.54, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c16d_warm_ice', 'star_iron'], medal: C16D_MEDAL[C16D_HIEMOE] }, resist: RES({}), c16d: HIEMOE,
    actions: [{ w: 3, id: 'm16h_tail' }, { w: 2, id: 'm16h_wing', cond: 'notRecent:m16h_wing' }, { w: 1, id: 'm16h_breath', cond: 'notRecent:m16h_breath' }],
    desc: '熱いのに冷たい、青い炎の竜。火の山と氷の山の心臓が、いっしょに見た夢。生まれたばかりで、自分が一番おどろいている。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる）
export const C16D_MAT_DROPS = { c16d_mouse: ['c16d_glow_moss', 3], c16d_shroom: ['c16d_glow_moss', 2], c16d_moleling: ['c16d_glow_moss', 3], c16d_jelly: ['cloud_cotton', 3] };
