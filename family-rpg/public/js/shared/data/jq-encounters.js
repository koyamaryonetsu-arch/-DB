// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の きまった 戦い（data/encounters.js に 1行で まぜる）
// ほかの データを import しない
//
// ・jq_<系統>_road … 調べる 時に 道を ふさぐ 魔物（軽い 戦い。第1部 クリアの ころの 1人でも 勝てる。enemyLv・enemyPow で 合わせる）
// ・jq_<系統>_boss … クエストだけの ボス（data/jq-monsters.js。人数で 合わせる）。
//   にげられない・負けても 全滅に しない（loseOk … その場で 立ち上がって HP・MPが もどる。お金も へらない）。
//   だいほん（data/job-quests-scripts.js）が 勝ち・負けを 見て、負けた 時は「もう一度」に する
export const FIXED_JQ = {
  // 戦士: 雪原の 道を ふさぐ こおりオオカミ
  jq_war_road: { group: [['frost_wolf', 3, 3]], bg: 'snowfield', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
  jq_war_boss: { group: [['jq_b_yeti', 1, 1]], bg: 'snowfield', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 魔法使い: 雲の 道で ページを かかえた 火こぞう
  jq_mag_road: { group: [['fire_imp', 2, 2], ['lantern_ghost', 1, 1]], bg: 'hoshiyomi', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
  jq_mag_boss: { group: [['jq_b_candle', 1, 1]], bg: 'hoshiyomi', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 僧侶: 町の 外の 古い 墓地の がいこつ剣士・ミイラ兵
  jq_pri_road: { group: [['skeleton', 2, 2], ['mummy_soldier', 1, 1]], bg: 'grass', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
  jq_pri_boss: { group: [['jq_b_bone', 1, 1]], bg: 'cave_boss', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 武闘家: 町の 外の 岩場の 岩もぐら
  jq_mon_road: { group: [['rock_mole', 2, 2], ['mole_miner', 1, 1]], bg: 'snowfield', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
  jq_mon_boss: { group: [['jq_b_golem', 1, 1]], bg: 'mine', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 旅芸人: 村の 外の 砂の 道の 人形を かかえた 砂ガニ・サソリ兵
  jq_per_road: { group: [['sand_crab', 1, 1], ['scorpion_soldier', 2, 2]], bg: 'desert', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55 },
  jq_per_boss: { group: [['jq_b_doll', 1, 1]], bg: 'desert', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 会社員: 港の 外の 砂浜で 歯車を くわえた いたずらゴブリン・歯車カブト
  jq_biz_road: { group: [['gear_beetle', 1, 1], ['goblin', 2, 2]], bg: 'desert', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.5 },
  jq_biz_boss: { group: [['jq_b_karakuri', 1, 1]], bg: 'tokei', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
};
