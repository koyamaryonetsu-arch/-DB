// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1）の きまった 戦い（data/encounters.js に 1行で まぜる）
// ほかの データを import しない
//
// ・jq_<系統>_road … 調べる 時に 道を ふさぐ 魔物（軽い 戦い）。第135回: ボスと 同じく いっしょに 戦う 人の 平均Lv（最低 roadLv）に
//   強さを 合わせる（data/jq-monsters.js の jqRoadMod）。enemyLv・enemyPow は もらえる 経験値・お金の もと（前と 同じ。Lv が 高くても ふえない）
// ・jq_<系統>_boss … クエストだけの ボス（data/jq-monsters.js。人数で 合わせる）。
//   にげられない・負けても 全滅に しない（loseOk … その場で 立ち上がって HP・MPが もどる。お金も へらない）。
//   だいほん（data/job-quests-scripts.js）が 勝ち・負けを 見て、負けた 時は「もう一度」に する
export const FIXED_JQ = {
  // 戦士: 雪原の 道を ふさぐ こおりオオカミ
  jq_war_road: { group: [['frost_wolf', 3, 3]], bg: 'snowfield', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58, roadHp: 0.75 },
  jq_war_boss: { group: [['jq_b_yeti', 1, 1]], bg: 'snowfield', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 魔法使い: 雲の 道で ページを かかえた 火こぞう
  jq_mag_road: { group: [['fire_imp', 2, 2], ['lantern_ghost', 1, 1]], bg: 'hoshiyomi', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58, roadHp: 1.2 },
  jq_mag_boss: { group: [['jq_b_candle', 1, 1]], bg: 'hoshiyomi', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 僧侶: 町の 外の 古い 墓地の がいこつ剣士・ミイラ兵
  jq_pri_road: { group: [['skeleton', 2, 2], ['mummy_soldier', 1, 1]], bg: 'grass', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58, roadHp: 1.3 },
  jq_pri_boss: { group: [['jq_b_bone', 1, 1]], bg: 'cave_boss', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 武闘家: 町の 外の 岩場の 岩もぐら
  jq_mon_road: { group: [['rock_mole', 2, 2], ['mole_miner', 1, 1]], bg: 'snowfield', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58 },
  jq_mon_boss: { group: [['jq_b_golem', 1, 1]], bg: 'mine', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 旅芸人: 村の 外の 砂の 道の 人形を かかえた 砂ガニ・サソリ兵
  jq_per_road: { group: [['sand_crab', 1, 1], ['scorpion_soldier', 2, 2]], bg: 'desert', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58 },
  jq_per_boss: { group: [['jq_b_doll', 1, 1]], bg: 'desert', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 会社員: 港の 外の 砂浜で 歯車を くわえた いたずらゴブリン・歯車カブト
  jq_biz_road: { group: [['gear_beetle', 1, 1], ['goblin', 2, 2]], bg: 'desert', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.5, roadLv: 58 },
  jq_biz_boss: { group: [['jq_b_karakuri', 1, 1]], bg: 'tokei', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // ── 2回目の 6こ（J2。partyLv … いっしょに 戦う 人の 平均Lv に 合わせる 時の いちばん 低い Lv ＝ その 町の ころの めやす）──
  // 地方公務員: 王都の 北の 門の 外の 砂漠で 金貨を くわえた 砂ハゲタカ
  jq_pol_road: { group: [['sand_vulture', 3, 3]], bg: 'desert', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58 },
  jq_pol_boss: { group: [['jq_b_thief', 1, 1]], bg: 'palace_night', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // 小学生: 村の 北の 野原で なぞなぞの 紙を くわえた カラス
  jq_kid_road: { group: [['crow', 2, 2], ['gale_crow', 1, 1]], bg: 'grass', bgm: 'battle', canFlee: false, enemyLv: 94, enemyPow: 0.55, roadLv: 96 },
  jq_kid_boss: { group: [['jq_b_monkey', 3, 3]], bg: 'grass', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 96 },
  // 料理人: 光る こけの 原で キノコを かかえた モグラ
  jq_cook_road: { group: [['c9b_mole_spear', 2, 2], ['c9b_kinoko', 1, 1]], bg: 'c9b_under', bgm: 'battle', canFlee: false, enemyLv: 98, enemyPow: 0.55, roadLv: 100 },
  jq_cook_boss: { group: [['jq_b_mole', 1, 1]], bg: 'c9b_feast', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 100 },
  // プロ野球選手: 村の 外の 道で ボールを うばった ハゲタカ
  jq_ball_road: { group: [['c12c_vulture', 3, 3]], bg: 'c12c_valley', bgm: 'battle', canFlee: false, enemyLv: 131, enemyPow: 0.55, roadLv: 133 },
  jq_ball_boss: { group: [['jq_b_frog', 1, 1]], bg: 'c12c_valley', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 133 },
  // 鉄道員: 実りの 道で レバーの 取っ手を かじる ネズミ
  jq_rail_road: { group: [['c13a_rat', 3, 3]], bg: 'grass', bgm: 'battle', canFlee: false, enemyLv: 134, enemyPow: 0.55, roadLv: 136 },
  jq_rail_boss: { group: [['jq_b_rat', 1, 1]], bg: 'c13a_store', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 136 },
  // アイドル: 町の 外の 暗い 道で 楽譜を くわえた コウモリ
  jq_idol_road: { group: [['c13b_bat', 3, 3]], bg: 'village_night', bgm: 'battle', canFlee: false, enemyLv: 136, enemyPow: 0.55, roadLv: 138 },
  jq_idol_boss: { group: [['jq_b_siren', 1, 1]], bg: 'palace_night', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 138 },
  // ── 3回目の 4こ（J3）──
  // 遊び人: 港の さん橋の 先で トランプを 持った あばれカモメ。ボスは トランプの兵 2人と いっしょ
  jq_jester_road: { group: [['wild_gull', 2, 2], ['marine_slime', 1, 1]], bg: 'beach', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58 },
  jq_jester_boss: { group: [['jq_b_joker', 1, 1], ['jq_m_card', 2, 2]], bg: 'arena', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // ゲーマー: 里の 南の 雪の 道で ゲームの ボタンを 持った つららコウモリ
  jq_gamer_road: { group: [['ice_bat', 2, 2], ['snowman', 1, 1]], bg: 'snowfield', bgm: 'battle', canFlee: false, enemyLv: 56, enemyPow: 0.55, roadLv: 58 },
  jq_gamer_boss: { group: [['jq_b_pico', 1, 1]], bg: 'snowforest', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 58 },
  // おかん: 港の さん橋で 大なべを 持った 渦潮魚人・うずまきクラゲ
  jq_okan_road: { group: [['c12b_merman', 1, 1], ['c12b_jelly', 2, 2]], bg: 'beach', bgm: 'battle', canFlee: false, enemyLv: 128, enemyPow: 0.55, roadLv: 130 },
  jq_okan_boss: { group: [['jq_b_squid', 1, 1]], bg: 'beach', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 130 },
  // 気象予報士: 都の 外の 西の 山道で 雨量計を 持った かざみガラス・つむじこぞう
  jq_kishou_road: { group: [['c13c_crow', 2, 2], ['c13c_imp', 1, 1]], bg: 'c13c_road', bgm: 'battle', canFlee: false, enemyLv: 139, enemyPow: 0.55, roadLv: 141 },
  jq_kishou_boss: { group: [['jq_b_cloud', 1, 1]], bg: 'peak', bgm: 'boss', canFlee: false, boss: true, loseOk: true, partyLv: 141 },
};
