// より道 2.0（攻めの クエスト。docs/plan-quests-v2.md）の きまった 戦い（data/encounters.js に 1行で まぜる）
// ほかの データを import しない（import の ない qv-tiers.js だけ 読む）
//
// ・qv_w1〜qv_w4 … 手配の 魔物（フィールドで ふれると 始まる。にげられる。ボスの 曲）。強さは tools/sim-quests-v2.mjs で はかった
// ・qv_w1_1〜qv_w4_4 … 手配の 魔物の 上の 段（上級〜幻。H 係。魔物は qv-monsters.js の QV_TIER_STATS。下の さいごで 作る）
// ・qv_a1_bug … 出会いクエスト 1（灯台の 機械の 中の 歯車カブト）。完全オートでも 勝てる 軽い 戦い
import { QV_TIER_TOP, tierEnc, tierMon } from './qv-tiers.js';

export const FIXED_QV = {
  qv_w1: { group: [['qv_w_deer', 1, 1]], bg: 'snowforest', bgm: 'boss', canFlee: true, boss: true },
  qv_w2: { group: [['qv_w_bird', 1, 1]], bg: 'desert', bgm: 'boss', canFlee: true, boss: true },
  qv_w3: { group: [['qv_w_frog', 1, 1]], bg: 'c12c_valley', bgm: 'boss', canFlee: true, boss: true },
  qv_w4: { group: [['qv_w_crab', 1, 1]], bg: 'c12d_lake', bgm: 'boss', canFlee: true, boss: true },
  // 第140回 A班: 第4部 第3章 第1幕の いらい（お弁当を つかんだ カラス・けむり出しの コウモリ）。負けても その 場で やり直せる。people … ひとりでも 勝てる ように 人数で 合わせる（encounters-c14a-gift.js と 同じ）
  qv_a7_crow: { group: [['c13c_crow', 2, 2]], bg: 'c13c_road', bgm: 'battle', canFlee: false, loseOk: true, people: { hp: [0.4, 0.8, 0.9, 1, 1], atk: [0.6, 0.9, 1, 1, 1], spd: [0.85, 1, 1, 1, 1] } },
  qv_a8_bat: { group: [['c13b_bat', 3, 3]], bg: 'c13b_castle', bgm: 'battle', canFlee: false, loseOk: true, people: { hp: [0.3, 0.7, 0.85, 1, 1], atk: [0.6, 0.9, 1, 1, 1], spd: [0.85, 1, 1, 1, 1] } },
  // 第142回 Q: しゃべる宝箱の にせ物（強さは いっしょに 戦う 人の Lv に 合わせる。負けても その 場で やり直せる）
  qv_b1_box: { group: [['mimic', 1, 1]], bg: 'cave', bgm: 'battle', canFlee: false, loseOk: true, enemyLv: 12, enemyPow: 0.6 },
  qv_b1_box2: { group: [['mimic', 1, 1]], bg: 'cave', bgm: 'battle', canFlee: false, loseOk: true, enemyLv: 56, enemyPow: 0.55, roadLv: 58 }, // Lv50 から
  qv_a1_bug: { group: [['gear_beetle', 2, 2]], bg: 'beach', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
};

// 手配の 魔物の 上の 段（上級〜幻）の 戦い（もとの 戦いの 写し。魔物だけ その 段の 魔物）
for (const id of ['qv_w1', 'qv_w2', 'qv_w3', 'qv_w4']) {
  const e = FIXED_QV[id];
  for (let t = 1; t <= QV_TIER_TOP; t++) FIXED_QV[tierEnc(id, t)] = { ...e, group: e.group.map(([sp, a, b]) => [tierMon(sp, t), a, b]) };
}
