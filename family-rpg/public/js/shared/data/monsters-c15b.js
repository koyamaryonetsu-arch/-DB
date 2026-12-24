// 第5部「名もない大地」第1章 第2幕「草の海」の 魔物・ボス（戦いの 係。docs/plan-part5.md の 5・さいごの「実装メモ（第1章 第2幕 戦いと 品）」）
// monsters.js（MONSTERS）・loot.js（MAT_DROPS）が まぜる。ここは ほかの データを 読まない（じゅんかんを さける）
// 姿の 絵は 絵の 係。ボスの しかけは shared/battle-c15b.js
//
// 中ボス「風切りのオオツバサ」（c15b.kind 'wing'）
//   1. 空へ 舞い上がる → 地面に 大きな 影。影は ねらわれた 1人の 上（空に いる 間は 攻撃が とどきにくい）
//   2. 影の 人が 守って いると、くちばしが 地面に ささって 1回 休み
//   3. 命令「声を出す」（だれでも・自分も 身を 守る）を 2人（1人だけの 時は 1人）で すると、びっくりして 落ちて きて、2回 休み（攻撃 なし）
//   4. HP が 半分を 切ると、影が 1度だけ べつの 人の 上へ 動く
// ボス「草山のドスン」（'dosun'）
//   丸まる（かたい）→ ぐらぐら → 転がって くる。命令「横へ飛ぶ」（中みは 防御と 同じ。1度 用意すれば つづく）で 当たらない・みんな よけると 長く 目を 回す
//   HP が 半分を 切ると、跳ね返って もう 1回
//   どちらも たおさない: HP が 1 に なると、下りて くる・また ねむる（勝ち）
// ・数は tools/sim-ch15.mjs で 合わせた

const BOSS_STATUS = { poison: 0.3, sleep: 0, paralyze: 0, confuse: 0, blind: 0.35, silence: 0 };

export const C15B_MINIONS = ['c15b_ostrich', 'c15b_lizard', 'c15b_flower', 'c15b_mole', 'c15b_seed', 'c15b_kite'];
export const C15B_WING = 'c15b_wing';
export const C15B_DOSUN = 'c15b_dosun';
export const WING_SHORT = 'オオツバサ';
export const DOSUN_SHORT = 'ドスン';
export const C15B_BOSSES = [C15B_WING, C15B_DOSUN];
// ボスの 小さな メダル（c.medalSpots の id）
export const C15B_MEDAL = { [C15B_WING]: 'boss_c15b_wing', [C15B_DOSUN]: 'boss_c15b_dosun' };

// オオツバサの しかけ（battle-c15b.js の wing）
//   sky … first・every … 舞い上がるまでの 本体の 番・wait … 影が 出て いる 間 のびる ゲージ・far … 空に いる 間の ダメージの 倍・dive … 急降下の 力〈最大HP の わりあい。1人〉・guardCut … 守った 人の わりあい・
//     voices … びっくりさせる 声の 数・stuck … ささった 時の 休み・scare … びっくりした 時の 休み・open … 休みの 間の ダメージの 倍・move … 影が 動く HP の わりあい
//   few・bare・solo・monK・dmgK・spdK … 前の 幕と おなじ（人数で 合わせる）
const WING = {
  kind: 'wing', sky: { first: 3, every: 5, wait: 340, far: 0.5, dive: 0.82, guardCut: 0.3, voices: 2, stuck: 1, scare: 2, open: 1.4, move: 0.5 },
  few: { hp: [0.85, 0.72, 0.82, 0.92, 1.18], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.66, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
// ドスンの しかけ（battle-c15b.js の dosun）
//   ball … first・every … 丸まるまでの 本体の 番・wait … 丸まって いる 間 のびる ゲージ・rock … ぐらぐらの 間 のびる ゲージ・hard … 丸まって いる 間の ダメージの 倍・roll … 転がる 力〈最大HP の わりあい。よけて いない 人〉・
//     guardCut … よけられない 時に 身を 守って いた 人の わりあい・rest … 目を 回す 番の 数・restAll … みんな よけた 時・open … 目を 回して いる 間の ダメージの 倍・back … 跳ね返る HP の わりあい
const DOSUN = {
  kind: 'dosun', ball: { first: 4, every: 5, wait: 260, rock: 240, hard: 0.3, roll: 0.44, guardCut: 0.35, rest: 1, restAll: 2, open: 1.7, back: 0.5 },
  few: { hp: [0.85, 0.72, 0.82, 0.92, 1], atk: [1, 0.9, 0.95, 1, 1] },
  bare: { hp: [0.55, 0.68], atk: [0.9, 1] },
  solo: { hp: 0.43, atk: 1 },
  monK: { hp: 0.06, atk: 0.04 },
};
const RES = (o) => ({ ...BOSS_STATUS, fire: 1.0, ice: 1.0, wind: 1.0, blast: 1.0, bolt: 1.0, light: 1.0, dark: 1.0, ...o });
const SPDK = { solo: 0.5, bare: [0.75, 0.9] };

export const MONSTERS_C15B = {
  // ── 草の 海（Lv157）──
  c15b_ostrich: {
    name: 'スタコラドリ', lv: 157, hp: 5600, mp: 160, str: 900, def: 540, agi: 460, mag: 420, exp: 15640, gold: 5280,
    race: 'dragon', size: 'm', hit: 'bash', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 0.8, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_os_peck' }, { w: 2, id: 'm15_os_dust', cond: 'notRecent:m15_os_dust' }, { w: 1, id: 'attack' }],
    desc: 'いつも急いでいる、足の長い竜。どこへ急いでいるのかは、本人も知らない。氷がよく効く。',
  },
  c15b_lizard: {
    name: 'カクレンボウ', lv: 157, hp: 5520, mp: 180, str: 860, def: 560, agi: 380, mag: 480, exp: 15620, gold: 5270,
    race: 'beast', size: 'm', hit: 'smash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 1.0, dark: 0.8, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_def', 160] },
    actions: [{ w: 3, id: 'm15_lz_tongue' }, { w: 2, id: 'm15_lz_boo', cond: 'notRecent:m15_lz_boo' }, { w: 1, id: 'attack' }],
    desc: '葉っぱを1まいかぶって、すっかりかくれたつもりのトカゲ。しっぽは、いつも丸見え。炎がよく効く。',
  },
  c15b_flower: {
    name: 'ハナセオイ', lv: 157, hp: 5980, mp: 260, str: 800, def: 640, agi: 220, mag: 620, exp: 15680, gold: 5300,
    race: 'plant', size: 'l', hit: 'smash', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 1.0, bolt: 1.0, light: 0.8, dark: 1.0, poison: 0.3, sleep: 0.7, confuse: 0.4 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_fl_storm' }, { w: 1, id: 'm15_fl_nap', cond: ['hpBelow:0.7', 'notRecent:m15_fl_nap'] }, { w: 2, id: 'attack' }],
    desc: '背中が花畑になっている、おっとりした竜。自分の花粉で、よくくしゃみをする。炎がよく効く。',
  },
  c15b_mole: {
    name: 'モグモグラン', lv: 157, hp: 5820, mp: 160, str: 920, def: 620, agi: 280, mag: 420, exp: 15660, gold: 5290,
    race: 'beast', size: 'm', hit: 'claw', region: 8,
    resist: { fire: 1.0, ice: 1.0, wind: 1.3, bolt: 0.6, light: 1.2, dark: 1.0, poison: 0.5, sleep: 0.5, confuse: 0.5 }, drops: { common: ['jou_herb', 10], rare: ['seed_str', 160] },
    actions: [{ w: 3, id: 'm15_ml_upper' }, { w: 2, id: 'm15_ml_spit', cond: 'notRecent:m15_ml_spit' }, { w: 1, id: 'attack' }],
    desc: 'ほっぺがいつもいっぱいの、大きなモグラ竜。話しかけても、「もぐもぐ」としか返ってこない。風がよく効く。',
  },
  // ── 首長の 背中・渡り鳥の 岩（Lv158）──
  c15b_seed: {
    name: 'ワタゲマル', lv: 158, hp: 5460, mp: 260, str: 760, def: 540, agi: 340, mag: 660, exp: 15820, gold: 5340,
    race: 'plant', size: 'm', hit: 'magic', region: 8,
    resist: { fire: 1.3, ice: 1.0, wind: 0.6, bolt: 1.0, light: 1.0, dark: 1.0, poison: 0.3, sleep: 0.6, confuse: 0.5 }, drops: { common: ['magic_water', 12], rare: ['seed_mag', 160] },
    actions: [{ w: 3, id: 'm15_wt_trip' }, { w: 1, id: 'm15_wt_soft', cond: 'notRecent:m15_wt_soft' }, { w: 2, id: 'attack' }],
    desc: '綿毛でできた、真ん丸な子。強い風がふくと、あいさつの途中でも、どこかへ飛んでいく。炎がよく効く。',
  },
  c15b_kite: {
    name: 'スケルトンボ', lv: 158, hp: 5360, mp: 220, str: 880, def: 500, agi: 480, mag: 540, exp: 15840, gold: 5350,
    race: 'beast', size: 'm', hit: 'slash', region: 8,
    resist: { fire: 1.0, ice: 1.3, wind: 1.0, bolt: 1.0, light: 0.6, dark: 1.0, poison: 0.5, sleep: 0.4, confuse: 0.6 }, drops: { common: ['moonherb', 10], rare: ['seed_agi', 160] },
    actions: [{ w: 3, id: 'm15_tn_cut' }, { w: 2, id: 'm15_tn_prism', cond: 'notRecent:m15_tn_prism' }, { w: 1, id: 'attack' }],
    desc: 'ガラスのような羽が4まいある、腕より長いトンボ。羽がきれいすぎて、本人がどこにいるか分からない。氷がよく効く。',
  },

  // ── 中ボス「風切りのオオツバサ」（渡り鳥の 岩）──
  [C15B_WING]: {
    name: '風切りのオオツバサ', short: WING_SHORT, lv: 158, mp: 9999, hp: 14800, str: 2660, def: 500, agi: 340, mag: 1500, speed: 5.8, exp: 128000, gold: 45000,
    race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'claw', region: 8, spdK: SPDK, dmgK: { k: 1.27, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.54 },
    drops: { bonus: ['c15b_big_feather', 'star_iron'], medal: C15B_MEDAL[C15B_WING] }, resist: RES({ bolt: 1.2, wind: 0.7 }), c15b: WING,
    actions: [{ w: 3, id: 'm15w_beak' }, { w: 2, id: 'm15w_gust', cond: 'notRecent:m15w_gust' }, { w: 1, id: 'm15w_cry', cond: 'notRecent:m15w_cry' }],
    desc: '翼を広げると、家より大きい翼竜。岩の上の巣を守っている。高い空は平気なのに、急な大声には、とても弱い。',
  },
  // ── ボス「草山のドスン」（草が たおれた 丸い 所）──
  [C15B_DOSUN]: {
    name: '草山のドスン', short: DOSUN_SHORT, lv: 159, mp: 9999, hp: 23000, str: 2700, def: 560, agi: 260, mag: 1520, speed: 5.4, exp: 132000, gold: 46000,
    race: 'dragon', size: 'xl', boss: true, turns: 1, hit: 'smash', region: 8, spdK: SPDK, dmgK: { k: 1.15, few: [0.95, 1, 1, 1, 1], bare: [0.64, 0.82], solo: 0.6 },
    drops: { bonus: ['c15b_back_flower', 'star_iron'], medal: C15B_MEDAL[C15B_DOSUN] }, resist: RES({ ice: 1.2 }), c15b: DOSUN,
    actions: [{ w: 3, id: 'm15d_tail' }, { w: 2, id: 'm15d_stomp', cond: 'notRecent:m15d_stomp' }, { w: 1, id: 'm15d_sneeze', cond: 'notRecent:m15d_sneeze' }],
    desc: '草山だと思ったら、ねていた竜。背中には、木も、花も、鳥の巣もある。ねおきが、とても悪い。',
  },
};

// 素材の ドロップ（loot.js の MAT_DROPS に まぜる。今の 素材だけ）
export const C15B_MAT_DROPS = {
  c15b_ostrich: ['wind_feather', 3],
  c15b_lizard: ['beast_fang', 3],
  c15b_flower: ['earth_root', 3],
  c15b_mole: ['earth_stone', 3],
  c15b_seed: ['cloud_cotton', 3],
  c15b_kite: ['silver_shard', 3],
};
