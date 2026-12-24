// 第5部「名もない大地」第2章「燃える氷」第1幕の 魔物・中ボス（戦いの 係。docs/plan-part5-ch2.md の 第1幕）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない
// 姿の 絵は 絵の 係（mon-fine-c16a.js）。中ボスの しかけは shared/battle-c16a.js
//
// 中ボス「ノボセ」（c16a.kind 'nobose'）… 熱い 湯気と 冷たい 湯気を かわりばんこに ためる → 反対の 技か「湯おけ」で「湯かげん」を 合わせる
//   たおさない: HP が 1 に なると、すっきりして 浮かぶ（勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C16A_MINIONS = ['c16a_pebble', 'c16a_icicle', 'c16a_half', 'c16a_bird', 'c16a_steam', 'c16a_toad'];
export const C16A_NOBOSE = 'c16a_nobose';
export const C16A_BOSSES = [C16A_NOBOSE];
// ボスの 小さな メダル（c.medalSpots の id）
export const C16A_MEDAL = { [C16A_NOBOSE]: 'boss_c16a_nobose' };

// ノボセの しかけ（battle-c16a.js）
//   heat … first・every … 湯気を ためるまでの 本体の 番・wait … たまって いる 間 のびる ゲージ・needBy … ちょうどよく なるまでの 数〈戦う 人 1〜5人〉・hit … 湯気ぶわっの 力（全員）・rest … 休み・restWait … 休みの 間 のびる ゲージ・rested … 休みの 間の ダメージの 倍
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const NOBOSE = {
  kind: 'nobose', heat: { first: 2, every: 3, wait: 520, needBy: [1, 2, 2, 3, 3], hit: 0.42, rest: 3, restWait: 110, rested: 1.5 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };

export const MONSTERS_C16A = {
  // ── 北への 道・湯けむりの 谷（Lv163）──
  c16a_pebble: {
    name: 'ヤケイシ', lv: 163, hp: 6360, mp: 240, str: 910, def: 720, agi: 260, mag: 560, exp: 27200, gold: 5640,
    race: 'material', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 0.6, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm16_pb_roll' }, { w: 1, id: 'm16_pb_warm', cond: 'notRecent:m16_pb_warm' }, { w: 2, id: 'attack' }],
    desc: 'ほかほかに焼けた丸い石の親子。いつもならんで歩く。だれかが寒そうだと、そっと近くに来る。氷がよく効く。',
  },
  c16a_icicle: {
    name: 'ツララン', lv: 163, hp: 6080, mp: 260, str: 900, def: 640, agi: 380, mag: 620, exp: 27200, gold: 5630,
    race: 'spirit', size: 'm', hit: 'slash', region: 8,
    resist: { fire: 1.3, ice: 0.6, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm16_ic_drop' }, { w: 2, id: 'm16_ic_drip', cond: 'notRecent:m16_ic_drip' }, { w: 1, id: 'attack' }],
    desc: 'さかさまにぶら下がっている、つららの子。みんなのほうが、さかさまだと思っている。炎がよく効く。',
  },
  c16a_half: {
    name: 'ハンブンコ', lv: 163, hp: 6120, mp: 260, str: 920, def: 620, agi: 440, mag: 600, exp: 27300, gold: 5650,
    race: 'beast', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 0.8, ice: 0.8, wind: 1.0, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm16_hf_tail' }, { w: 1, id: 'm16_hf_which', cond: 'notRecent:m16_hf_which' }, { w: 2, id: 'attack' }],
    desc: '体の左半分が夏毛、右半分が冬毛のきつね。毎ばん、どっちがわで寝るか、なやんでいる。雷がよく効く。',
  },
  c16a_bird: {
    name: 'ユザメドリ', lv: 163, hp: 6040, mp: 280, str: 860, def: 610, agi: 420, mag: 650, exp: 27300, gold: 5650,
    race: 'beast', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 0.7, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm16_bd_sneeze' }, { w: 1, id: 'm16_bd_wing', cond: 'notRecent:m16_bd_wing' }, { w: 2, id: 'attack' }],
    desc: '湯につかりすぎて、羽がしわしわになった鳥。上がると寒いので、また入る。そのくり返し。氷がよく効く。',
  },
  // ── 湯気の 洞くつ（Lv164）──
  c16a_steam: {
    name: 'ユゲマル', lv: 164, hp: 6240, mp: 280, str: 860, def: 620, agi: 340, mag: 660, exp: 27500, gold: 5700,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 0.6, ice: 1.0, wind: 1.3, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm16_st_fog' }, { w: 1, id: 'm16_st_cheek', cond: 'notRecent:m16_st_cheek' }, { w: 2, id: 'attack' }],
    desc: '白くて丸い湯気の子。人のほっぺにくっついて、赤くなるのを見るのが好き。風がよく効く。',
  },
  c16a_toad: {
    name: 'ノボセガエル', lv: 164, hp: 6480, mp: 260, str: 940, def: 680, agi: 280, mag: 600, exp: 27600, gold: 5720,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 0.8, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm16_td_towel' }, { w: 2, id: 'm16_td_croak', cond: 'notRecent:m16_td_croak' }, { w: 1, id: 'attack' }],
    desc: '長湯が大好きな赤いカエル。頭に手ぬぐいをのせて、「あと百数えたら出る」と、もう3回言った。氷がよく効く。',
  },

  // ── 中ボス「ノボセ」（湯気の 洞くつの いちばん 奥）──
  [C16A_NOBOSE]: {
    name: 'ノボセ', lv: 165, hp: 52000, mp: 9999, str: 2860, def: 580, agi: 320, mag: 1600, exp: 148000, gold: 48500,
    speed: 4.8, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.6, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c16a_steam_pearl', 'star_iron'], medal: C16A_MEDAL[C16A_NOBOSE] }, resist: RES({}), c16a: NOBOSE,
    actions: [{ w: 3, id: 'm16n_tail' }, { w: 2, id: 'm16n_spin', cond: 'notRecent:m16n_spin' }, { w: 1, id: 'm16n_breath', cond: 'notRecent:m16n_breath' }],
    desc: '湯気でできた竜。熱い風と冷たい風がまざる所で、ずっと、のぼせている。おこっているのではない。本当は、いい湯かげんになりたいだけ。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C16A_MAT_DROPS = {
  c16a_pebble: ['flame_stone', 3], c16a_icicle: ['silver_shard', 3], c16a_half: ['beast_fang', 3],
  c16a_bird: ['wind_feather', 3], c16a_steam: ['cloud_cotton', 3], c16a_toad: ['earth_stone', 3],
};
