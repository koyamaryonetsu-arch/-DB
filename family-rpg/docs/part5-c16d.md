# 第5部 第2章 第4幕「燃える氷」 世界と物語（第158回）— 作業メモ

枝 `p5-c16d-story`。旗 `PART5_C16D_OPEN = false`（閉じている間は、入る道・目標・台本・谷の引き金が無い）。

## ファイル
- 地図 `maps/c16d-flags.js`（印）・`c16d-names.js`（小さな印・2つの山の名前）・`c16d-rows.js`・`c16d.js`
- 物語 `data/c16d-objective.js`・`data/story-c16d.js`／遊び `world/qv-scenes-c16d.js`（暗い沢・太鼓）
- つなぎ `data/story-c16bc.js`・`data/c16bc-objective.js`・`maps/index.js`・`world/world.js`・`world/c15a-steps.js`（`c16d_side` で5段め）
- 名前の1組 `land-names.js`（`LAND[a].pair`）・`world/land.js`・`client/ui/name-land.js`
- 画面 `render/c16d-steps.js`（光の輪・沢の足跡）・`render/c15-light.js`（`under16`）・`render/c16a-bg.js`（役者 `far16bow` … 湯気と虹）・`c15-view.js`（役者 `bd` がいる間、後ろを歩く相棒をかくす）
- テスト `test/c16d-a.test.js`・`test/c16d-play.mjs`（`one two four drum cut lose name`）

## 流れ（印）
両方の山 `c16_act2` `c16_act3` → 根の口 → `c16d_start` → `c16d_meet` → `c16d_forest` →（`c16d_m1` 沢）`c16d_dark` → `c16d_heart` → 太鼓（`c16d_m2` 3分の1・`c16d_m3` 3分の2）→ `c16d_beat` → `c16d_side` → 戦い → `c16d_m4` → `c16d_boss` → 谷で名前 `c16d_name` → `c16_act4`
どこで切れても、広間（名前の前は谷でも）を歩けば続きから。

## 戦いの係への約束
- 戦い `c16d_hiemoe`（`FIXED_ENCOUNTERS`）。台本 `c16d_boss_event` が呼ぶ。負けると `c16d_side` までのこり、短い始まりでもう一度。相棒は `c16d_side` が立った後（buddyStage 5）から、となりで戦う
- 出る表 `t16d_root`（根の道）・`t16d_forest`（光る森）。表が無い間は魔物は出ない。強さの目安 `C16D_LV`、店 `C16D_SHOP_OPEN = c16d_start`、背景 `C16D_BG`
- 戦いの前後の絵は場面が出す（`monf:c16d_hiemoe` `~red` `~blue` `~steam` `~calm`）

## まとめる時に
- 谷と2つの山と根の道は、枝 `p5-int2` でつながった（行き来の確かめは `test/c16-int.test.js`）
- 発見帳の続きの地下1つは、より道の係の `maps/c16side.js` が `c16d_2` の (33,9) に置く（下の3マスも空けておく）。第2章は別の10こ（`FIND2_KEYS`）。第4幕が閉じている間は9こまで
- 2つの山の名前の立て札は谷の (39,36)（`c16d_x_plate`。1回だけ・2つ一緒に変える。野営地の立て札からも同じ）
