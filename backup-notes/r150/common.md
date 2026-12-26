# 第150回 第5部「名もない大地」第1章 第1幕「大きな足あと」(c15a) 係の共通の決まり
先に読む: family-rpg/docs/plan-part5.md（全部）、docs/plan-part4.md の 0・3-3・6 と「実装メモ（Z班 … 第4部の下じき）」・15〜17の実装メモ、scratchpad/r140/common.md の「字と言葉」、docs/plan-r142-quests.md（歩いて遊ぶ作り方）。
土台: ブランチ r146-int の最新から、新しいブランチ worktree-r150-<係>。push しない。全部のテストは流さない（関係する物だけ）。機械は4コアで、ほかに7つの係が動いている。自分の出した物だけ止める。
コミットは英語。末尾に2行（ほかのモデル名は書かない）:
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WNDLpmkPLCNGayg5MDEqZN
家族の決まり: メニューの並びを変えない・大きい新しいしくみは「名前をつける」だけ・有名な作品に似せない（恐竜は、化石で知られる形を元に、このゲームだけの姿に）・家族の戦いは選ぶ間も止めない・漢字の決まり（tools/kanji-check.mjs が0）・人の性別を決めつける言葉を報告に書かない。
## 約束の名前
- 開ける印 `PART5_C15A_OPEN`（false）・`hideC15a`。始まる条件 `c14d_act4` の代わりの仮 `c14_clear`（第4部の終わりの印。まだ無いので、flags に定数で置く）
- 幕の印 `c15a_start` `c15a_land` `c15a_camp` `c15a_hatch` `c15a_grass` `c15a_mid` `c15a_boss` `c15_act1`
- マップ: 遠い海 `c15a_sea`・はじまりの海岸 `c15a_beach`（96×72くらいのフィールド。野営地をふくむ）・草の海の入口 `c15a_grass`（80×60）・貝がらのどうくつ `c15a_cave_1`〜`3`
- 名前をつける所: `beach`（海岸）`camp`（野営地）`river` `hill` `cave`。セーブは世界（家族みんな）の `w.names = { beach: { n, by } … }`。相棒は `w.buddy = { name, by, stage }`
- 相棒 `c15_buddy`（子ども。stage 1〜4）。種類はユーザーに聞いている（決まるまでは三本角の子で進める。首長に変わるかもしれないので、絵の部品を分けておく）
- 魔物8: 海岸 `c15a_runner`（小さな走り竜の群れ）`c15a_shellback`（貝をせおったカメ竜）`c15a_gullsaur`（魚をねらう飛ぶ竜）／草原 `c15a_dome`（石頭の竜）`c15a_armor`（しっぽがこぶのよろい竜）`c15a_bug`（馬ほどの虫）／貝 `c15a_snail` `c15a_jelly`。中ボス `c15a_twin`（きょうだいの大ガニ）・ボス `c15a_hermit`（巻き貝の主、大ヤドカリ）。日本語の名前は戦いの係が決める
- 景色の恐竜 `c15_longneck`（首長。体が画面の半分。足・体・首を分けて歩く。人が足の間を通れる）
- 曲: `c15_land` `c15_camp` `c15_grass` `c15_shell` `c15_hermit` `c15_buddy` `c15_title`
- 背景: `c15a_beach` `c15a_grass` `c15a_shell`（昼と夜）
- タイル: 絵の係 1301〜1400（`C15A_`）・物語の係 1401〜1440（`C15AX_`）
- ポート: 物語 3840〜・絵 3850〜・戦い 3860〜・曲 3870〜。置き場 scratchpad/r150/<係>/
報告は日本語で短く。画像は4枚まで（絶対パス）。

## 魔物とボスの 名前（B班が 決めた。メインが 認めた。12/24）
- c15a_runner「タタタリュウ」/ c15a_shellback「カイガメリュウ」/ c15a_gullsaur「ヨコドリュウ」/ c15a_dome「ゴッツンリュウ」/ c15a_armor「コブンブン」/ c15a_bug「ウマバッタ」/ c15a_snail「マキマイマイ」/ c15a_jelly「フワランプ」
- 中ボス ['battle','c15a_twin']: c15a_twin「大ガニのチョキ」（赤・右の はさみが 大きい）と c15a_twin2「大ガニのパチ」（青・左の はさみが 大きい。左右反対＋色ちがい）。しかけ「はさみうち」。絵 ~up（はさみを ふり上げる）・~dizzy（目を 回す）。さいごは 仲直りして 道を あける
- ボス ['battle','c15a_hermit']: 「大ヤドカリのヤドロック」。しかけ「貝の 着がえ」。絵: ふつう＝石の貝・~mirror かがみの貝・~naked はだか・~tight 貝が きゅうくつ。さいごは 座りこんで 貝の 笛を 鳴らす
- どちらの ボスも たおさない（座りこむ 形）
