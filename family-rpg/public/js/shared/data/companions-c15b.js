// 第5部 第1章 第2幕「草の海」の 魔物の 仲間（companions.js で まぜる。きまりは companions-c15a.js と おなじ）
// ・どの 魔物も 自分だけの 技 2つ（m15_〜）・覚え方は 1ぴきずつ ちがう 形・まぜ配合で 生まれる（mix）・系統配合の 子には ならない（noFamily）
// ・ここは ほかの データを import しない
export const FRIENDS_C15B = {
  // とても 早い・何回も
  c15b_ostrich: {
    rate: 1 / 12, mix: ['plant'], names: ['スタコ', 'イソグ', 'せかまる', 'あしなが'],
    growth: { hp: 1.0, mp: 0.5, str: 1.3, def: 0.75, agi: 1.75, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_bite'], [6, 'm15_os_peck'], [16, 'piorimu'], [32, 'mikawashi'], [44, 'm15_os_dust'], [73, 'issen']],
    gear: { weapons: ['claw'], armor: ['cloth'], shield: false, head: false },
    note: 'スタコラドリ。仲間になると、出発の1時間前から、げんかんで足踏みをして待っている。',
  },
  // おどかす・遅らせる
  c15b_lizard: {
    rate: 1 / 12, mix: ['spirit'], names: ['モウイイヨ', 'かくれん', 'ハッパー', 'チラリ'],
    growth: { hp: 1.05, mp: 0.7, str: 1.25, def: 0.95, agi: 1.35, mag: 0.4, heal: 0.4 },
    learn: [[1, 'mikawashi'], [7, 'm15_lz_tongue'], [24, 'manusa'], [38, 'chikaratame'], [53, 'm15_lz_boo']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'カクレンボウ。仲間になると、かくれんぼの鬼を、一度もやったことがない。すぐ見つかるのに。',
  },
  // 回復・ねむらせる
  c15b_flower: {
    rate: 1 / 24, mix: ['dragon'], names: ['ハナコロ', 'おはな', 'ポプリ', 'くしゃん'],
    growth: { hp: 1.3, mp: 1.2, str: 0.6, def: 1.15, agi: 0.45, mag: 1.2, heal: 1.4 },
    learn: [[1, 'hoimi'], [10, 'm15_fl_storm'], [22, 'behoimi'], [35, 'kiarii'], [47, 'm15_fl_nap'], [60, 'sukara'], [82, 'behomara']],
    gear: { weapons: [], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'ハナセオイ。仲間になると、毎朝、背中の花を1本ずつくれる。水やりは、交代でする。',
  },
  // 力・守りを くずす
  c15b_mole: {
    rate: 1 / 16, mix: ['material'], names: ['モグタン', 'ほっぺ', 'ゴハンツブ', 'もぐろう'],
    growth: { hp: 1.4, mp: 0.4, str: 1.55, def: 1.1, agi: 0.7, mag: 0.4, heal: 0.4 },
    learn: [[1, 'm_tackle'], [9, 'm15_ml_upper'], [28, 'chikaratame'], [50, 'm15_ml_spit'], [69, 'm_avalanche']],
    gear: { weapons: ['claw'], armor: ['cloth', 'heavy'], shield: false, head: false },
    note: 'モグモグラン。仲間になると、おやつを分けてくれる。ただし、ほっぺの中から出てくる。',
  },
  // 光の 呪文・守りを 上げる
  c15b_seed: {
    rate: 1 / 14, mix: ['slime'], names: ['フワタロ', 'ぽぽん', 'ワタワタ', 'タビオ'],
    growth: { hp: 0.95, mp: 1.35, str: 0.4, def: 1.0, agi: 1.15, mag: 1.4, heal: 0.9 },
    learn: [[1, 'mera'], [5, 'hoimi'], [14, 'm15_wt_trip'], [27, 'sukara'], [40, 'm15_wt_soft'], [55, 'behoimi'], [78, 'kiarii']],
    gear: { weapons: ['staff'], armor: ['cloth'], shield: false, head: false },
    note: 'ワタゲマル。仲間になると、風の強い日は、だれかがひもを持って歩く事になっている。',
  },
  // 早い・切る・光
  c15b_kite: {
    rate: 1 / 20, mix: ['undead'], names: ['スイスイ', 'トンジロウ', 'きらはね', 'ピタリ'],
    growth: { hp: 0.9, mp: 0.8, str: 1.35, def: 0.7, agi: 1.75, mag: 0.6, heal: 0.4 },
    learn: [[1, 'm_bite'], [8, 'm15_tn_cut'], [21, 'piorimu'], [34, 'baikiruto'], [48, 'm15_tn_prism'], [63, 'mikawashi'], [84, 'issen']],
    gear: { weapons: ['dagger'], armor: ['cloth'], shield: false, head: false },
    note: 'スケルトンボ。仲間になると、出した人差し指に、必ずとまってくれる。重いので、すぐつかれる。',
  },
};
for (const sp of Object.keys(FRIENDS_C15B)) FRIENDS_C15B[sp].noFamily = true;
