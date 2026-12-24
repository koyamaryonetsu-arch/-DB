// 第5部「名もない大地」第1章 第4幕「大あごの王」の 魔物・ボス（戦いの 係。docs/plan-part5.md の 7・さいごの「実装メモ（第1章 第4幕 戦いと 品）」）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない
// 姿の 絵は 絵の 係（mon-fine-c15d.js・mon-fine-c15d-boss.js）。ボスの しかけは shared/battle-c15d.js
//
// 中ボス「カゲバシリの長」（c15d.kind 'pack'）… 群れが まわりを 走る → 背中が あいて いる 人へ 飛びかかる。「背中を合わせる」で 2人ずつ 守る
// ボス「大あごの王」（'king'）… 大口の 間に「骨を立てる」。HP が 半分で 王が ほえ、相棒が ほえ返す
//   どちらも たおさない: HP が 1 に なると、頭を 下げる（勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C15D_MINIONS = ['c15d_skull', 'c15d_club', 'c15d_vulture', 'c15d_dust', 'c15d_beetle', 'c15d_raptor'];
export const C15D_PACK = 'c15d_pack';
export const C15D_KING = 'c15d_king';
export const C15D_BOSSES = [C15D_PACK, C15D_KING];
// ボスの 小さな メダル（c.medalSpots の id）
export const C15D_MEDAL = { [C15D_PACK]: 'boss_c15d_pack', [C15D_KING]: 'boss_c15d_king' };

// 長の しかけ（battle-c15d.js の pack）
//   call … first・every … 仲間を 呼ぶまでの 本体の 番・wait … 走って いる 間 のびる ゲージ・hit … 飛びかかりの 力・rest … 休み・restWait … 休みの 間 のびる ゲージ・rested … 休みの 間の ダメージの 倍
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const PACK = {
  kind: 'pack', call: { first: 2, every: 4, wait: 420, hit: 0.6, rest: 2, restWait: 120, rested: 1.45 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// 王の しかけ（battle-c15d.js の king）
//   jaw … first・every … 大口までの 本体の 番・wait … 開いて いる 間 のびる ゲージ・needBy … 骨が 立つまでの 数〈戦う 人 1〜5人〉・hit … がぶりの 力（1人）・near … まわりの 人・rest・restWait・rested
//   half … at … 王が ほえる HP の わりあい・floor … 相棒の 場面が すむまで これより 下がらない・soon … ほえた あと、相棒の 番までの ゲージ・heal … 相棒の 声の 回復（最大HP の わりあい）・weak … その あとの 王の 力・wait … その あと のびる ゲージ・look … 巣の ほうを 見る 間かく（本体の 番）
const KING = {
  kind: 'king', jaw: { first: 2, every: 3, wait: 520, needBy: [1, 2, 2, 3, 3], hit: 0.85, near: 0.22, rest: 3, restWait: 110, rested: 1.5 },
  half: { at: 0.5, floor: 0.4, soon: 78, heal: 0.4, weak: 0.82, wait: 120, look: 4 },
  few: { hp: [0.85, 0.72, 0.8, 0.92, 0.88], atk: [1, 0.9, 0.92, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.36, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };

export const MONSTERS_C15D = {
  // ── 骨の 谷（Lv161）──
  c15d_skull: {
    name: 'ホネカブリ', lv: 161, hp: 6260, mp: 220, str: 900, def: 700, agi: 240, mag: 540, exp: 18900, gold: 5520,
    race: 'dragon', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 0.8, ice: 1.3, wind: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_sk_drop' }, { w: 1, id: 'm15_sk_house', cond: 'notRecent:m15_sk_house' }, { w: 2, id: 'attack' }],
    desc: '大きなあばら骨を、家のようにかぶった小さな竜。せまい道では、必ずつかえる。氷がよく効く。',
  },
  c15d_club: {
    name: 'ガラガラシッポ', lv: 161, hp: 6040, mp: 240, str: 930, def: 580, agi: 460, mag: 540, exp: 18860, gold: 5500,
    race: 'beast', size: 'm', hit: 'slash', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_cl_spin' }, { w: 2, id: 'm15_cl_rattle', cond: 'notRecent:m15_cl_rattle' }, { w: 1, id: 'attack' }],
    desc: 'しっぽの先の骨を、ガラガラ鳴らして走るトカゲ竜。こっそり近づくのは、とても苦手。氷がよく効く。',
  },
  c15d_vulture: {
    name: 'ソラノソウジヤ', lv: 161, hp: 5940, mp: 280, str: 860, def: 600, agi: 400, mag: 640, exp: 18940, gold: 5530,
    race: 'beast', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 0.7, bolt: 1.3, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_vu_sweep' }, { w: 1, id: 'm15_vu_check', cond: 'notRecent:m15_vu_check' }, { w: 2, id: 'attack' }],
    desc: '骨の谷を、毎日きれいにはいている大きな鳥。とてもまじめで、足跡を見つけると、すぐ消してしまう。雷がよく効く。',
  },
  c15d_dust: {
    name: 'スナケムリン', lv: 161, hp: 6120, mp: 260, str: 840, def: 620, agi: 300, mag: 640, exp: 18920, gold: 5520,
    race: 'spirit', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 0.6, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_du_sneeze' }, { w: 1, id: 'm15_du_hide', cond: 'notRecent:m15_du_hide' }, { w: 2, id: 'attack' }],
    desc: '鼻がむずむずしている、砂ぼこりのかたまり。くしゃみをすると、自分がどこにいるか、分からなくなる。風がよく効く。',
  },
  // ── 谷の 奥（Lv162）──
  c15d_beetle: {
    name: 'ホネミガキ', lv: 162, hp: 6180, mp: 260, str: 900, def: 720, agi: 280, mag: 620, exp: 19100, gold: 5570,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_bt_tackle' }, { w: 2, id: 'm15_bt_shine', cond: 'notRecent:m15_bt_shine' }, { w: 1, id: 'attack' }],
    desc: '骨をぴかぴかにみがくのが好きな虫。みがいた骨にうつる自分を見て、うっとりしている。炎がよく効く。',
  },
  c15d_raptor: {
    name: 'カゲバシリ', lv: 162, hp: 5980, mp: 240, str: 960, def: 580, agi: 540, mag: 560, exp: 19160, gold: 5590,
    race: 'dragon', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.3, dark: 0.6, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_rp_dash' }, { w: 2, id: 'm15_rp_glare', cond: 'notRecent:m15_rp_glare' }, { w: 1, id: 'attack' }],
    desc: '夜の色をした走り竜。こわい顔でにらんでくるが、大きな音がすると、一番に逃げる。光がよく効く。',
  },

  // ── 中ボス「カゲバシリの長」（骨の 谷の 奥の 入口）──
  [C15D_PACK]: {
    name: 'カゲバシリの長', short: '長', lv: 162, hp: 30000, mp: 9999, str: 2760, def: 580, agi: 380, mag: 1540, exp: 138000, gold: 47000,
    speed: 5.0, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'claw', region: 8, spdK: SPDK, dmgK: { k: 1.62, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c15d_night_mane', 'star_iron'], medal: C15D_MEDAL[C15D_PACK] }, resist: RES({ light: 1.2, dark: 0.7 }), c15d: PACK,
    actions: [{ w: 3, id: 'm15p_claw' }, { w: 2, id: 'm15p_tail', cond: 'notRecent:m15p_tail' }, { w: 1, id: 'm15p_cry', cond: 'notRecent:m15p_cry' }],
    desc: 'カゲバシリの群れの長。こわがりの仲間たちが安心して走れるように、いつも一番前に立っている。',
  },
  // ── ボス「大あごの王」（王の 巣）──
  [C15D_KING]: {
    name: '大あごの王', short: '王', lv: 163, hp: 66000, mp: 9999, str: 2820, def: 580, agi: 280, mag: 1580, exp: 268000, gold: 78000,
    speed: 4.6, race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'bite', region: 8, spdK: SPDK, dmgK: { k: 1.62, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c15d_king_scale', 'star_iron'], medal: C15D_MEDAL[C15D_KING] }, resist: RES({}), c15d: KING,
    actions: [{ w: 3, id: 'm15k_tail' }, { w: 2, id: 'm15k_step', cond: 'notRecent:m15k_step' }, { w: 1, id: 'm15k_breath', cond: 'notRecent:m15k_breath' }],
    desc: 'この大地で一番大きな声の竜。体には、古いきずがたくさんある。毎日、空っぽの巣の前に、魚を1ぴき置いている。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C15D_MAT_DROPS = {
  c15d_skull: ['earth_stone', 3], c15d_club: ['beast_fang', 3], c15d_vulture: ['wind_feather', 3],
  c15d_dust: ['cloud_cotton', 3], c15d_beetle: ['silver_shard', 3], c15d_raptor: ['dragon_scale', 3],
};
