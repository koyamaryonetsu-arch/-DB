// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の きまった 戦い（data/encounters.js に 1行で まぜる）
// ほかの データを import しない
//
// ・qv_w1〜qv_w4 … 手配の 魔物（フィールドで ふれると 始まる。にげられる。ボスの 曲）。強さは tools/sim-quests-v2.mjs で はかった
// ・qv_a1_bug … 出会いクエスト 1（灯台の 機械の 中の 歯車カブト）。完全オートでも 勝てる 軽い 戦い
export const FIXED_QV = {
  qv_w1: { group: [['qv_w_deer', 1, 1]], bg: 'snowforest', bgm: 'boss', canFlee: true, boss: true },
  qv_w2: { group: [['qv_w_bird', 1, 1]], bg: 'desert', bgm: 'boss', canFlee: true, boss: true },
  qv_w3: { group: [['qv_w_frog', 1, 1]], bg: 'c12c_valley', bgm: 'boss', canFlee: true, boss: true },
  qv_w4: { group: [['qv_w_crab', 1, 1]], bg: 'c12d_lake', bgm: 'boss', canFlee: true, boss: true },
  qv_a1_bug: { group: [['gear_beetle', 2, 2]], bg: 'beach', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
};
