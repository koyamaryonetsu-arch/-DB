# 第6部 第1章 第1幕（c18a）戦いと品の約束

ネタバレ注意。設計は `plan-part6.md`、せりふは `part6/serifu-c18a.txt`。旗は `maps/c18a-flags.js` の `PART6_C18A_OPEN`（第187版で開けた）。
閉じている間は、魔物・品・技・店・配合・図鑑のどれにも出ない（`test/c18a-hidden-r173.test.js`）。

## ファイル
| ファイル | 中み |
|---|---|
| `data/monsters-c18a.js` | 魔物6・錨鳴らし・船呑み。**ボスの数は全部ここの `c18`** |
| `data/abilities-c18a.js`・`companions-c18a.js`・`encounters-c18a.js`・`boss-hints-c18a.js`・`items-c18a.js` | 技27・仲間・出現表2と決まった戦い・ヒント・品 |
| `shared/battle-c18.js` | 土台（倒さない終わり方・人数合わせ・自動の判断の入口）。第2幕からのボスもここに `KITS` を足す |
| `shared/battle-c18a.js` | 2つのボスのしかけ `IKARI_KIT`・`NOMI_KIT` |
| `client/battle-c18.js` | 画面（床の三つの輪・札・人のまどの字・命令・知らせ） |
| `client/render/skfx-m16.js`・`skfx-m16-props.js` | 技の絵と小物・背景 |
| `tools/sim-ch18.mjs` | 強さの測り（旗を中だけで開ける） |
| `test/c18a-b.test.js`（中みは `c18a-b-open.mjs`） | 確かめ |

## 錨鳴らし
立つ → いかりを下ろす（とても固い・動けない）→ 引き上げる（胸が開く）→ 振り下ろす（全員に重い）→ 立つ。
悪者ではない。HP1で「ひざをついた」。「倒した」と書かない。

## 船呑み「引き寄せ」
- 人ごとに、遠い／近い／口の前。近いほど、与える分も受ける分も大きい。
- 決まった番ごとに「吸い始める」→ 次の番に全員が一歩引かれる。HPが半分を切ると、二歩の息がまじる（何歩かは先に出る）。
- 口の前より先へ引かれる人は飲まれる。倒れはしないが、休みになり、中で削れる。船呑みの傷もふさがる（1人で12%）。
- 仲間が強く打つと吐き出す（「遠い」へもどる・船呑みはむせて、すきだらけ）。だれも出せない時は自分で出る（出る所は「口の前」）。
- 命令「ふんばる」: 身を守りながら一歩もどる。吸い始めた後にふんばった人は、二歩の息でも飲まれない。
- 順番は止まらない。HP1で口を閉じ、雲の中へもぐって行く。

## 画面と絵へ渡す名前（かえない）
- 共通 `c18Kind`（`ikari`・`nomi`）・`open18`（今だ）・`down18`
- 錨鳴らし `mode18`（`stand`・`down`・`lift`）・`left18`／船呑み `pos18 {id: 0遠い 1近い 2口の前 3口の中}`・`left18`・`step18`・`air18`・`risk18[]`・`eat18[]`・`gut18`・`rest18`
- 姿の絵 `c18a_ikari~drop／~lift／~down`、`c18a_funanomi~inhale／~hold／~spit／~down`（無い間はふつうの絵）
- 曲のきっかけ `b.tell`: `ikari`・`down18`・`lift18`・`nomi`・`air18`・`eat18`

## 品
- 店ランク26（`C18A_SHOP_ADD` 10こ）: カモメ港の武具屋に `c18a_start` から（`data/shops.js`）
- 合わせの品2（`C18A_RECIPES`）: 錨星の剣・継ぎ帆の外とう。どちらも「錨のかけら」1つ
- 見た目4（`C18A_FUN`）: `c18af_coat`・`c18af_glove`・`c18af_mimi`・`c18af_hane`。人が手渡す（宝箱に入れると `data/chest-swap.js` が別の物にかえる）。コートは丘のオルカ（`data/gift18.js`）
- 素材: 嵐の帆布・古船の鉄（魔物）／錨のかけら（錨鳴らし）／飲まれた風（船呑み）
- メダル: `boss_c18a_ikari`・`boss_c18a_funanomi`

## 物語の係へ
- 台本からは `['battle', 'c18a_ikari']`・`['battle', 'c18a_funanomi']`。どちらも逃げられない。
- 「もう一度」の行き先と、ノクトの一言は `mergeBossHints` の `retry` で足す（ヒントの文は `boss-hints-c18a.js` にある）。
