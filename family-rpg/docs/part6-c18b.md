# 第6部 第1章 第2幕（c18b）戦いと品の約束

ネタバレ注意。設計は `part6/plan-c18b.md`、せりふは `part6/serifu-c18b.txt`。旗は `maps/c18b-flags.js` の `PART6_C18B_OPEN`（閉じている）。
閉じている間は、魔物・品・技・店・配合・図鑑のどれにも出ない（`test/c18b-hidden.test.js`）。土台（倒さない終わり方・人数合わせ）は `part6-c18a.md` と同じ。

## ファイル
| ファイル | 中み |
|---|---|
| `data/monsters-c18b.js` | 魔物6・綱切り・声集め。**ボスの数は全部ここの `c18`**（まだ測っていない下の案） |
| `data/abilities-c18b.js`・`companions-c18b.js`・`encounters-c18b.js`・`boss-hints-c18b.js`・`items-c18b.js` | 技25・仲間・出現表2と決まった戦い・ヒント・品 |
| `shared/battle-c18b.js` | 2つのしかけ `TSUNA_KIT`・`KOE_KIT`（`battle-c18.js` の `KITS` に入る） |
| `client/battle-c18.js` | 画面（頭の上の荷・三本のびん・毎回の一行・人のまどの字・命令・知らせ） |
| `client/render/skfx-m17.js`・`skfx-m17-props.js` | 技の絵と、小物・背景・荷とびんの仮の絵 |
| `tools/sim-ch18.mjs` | 強さの測り（`tsuna`・`koe`・`zako N b [組の数]`） |
| `test/c18b-b.test.js`（中みは `c18b-b-open.mjs`） | 確かめ |

## 綱切り「荷を重ねる」
- 動くごとに、だれかの頭の上へ荷を1つつるす（1回りに2つ。1〜2人の時は1つ）。
- つるし終わると刃を上げ（前ぶれ）、次の番に全部落とす。人の上は重い。防御で半分ほど。
- 命令「引く」: 荷を1つ、綱切りの上へ送る。どの荷かは自動（弱っている人の上から）。荷が無い番は選べない。
- 綱切りの上に落ちると、ふらつく。**重ねた数だけ、大きく効く**。

## 声集め「三本のびん」
- 栓を抜いた次の番に、**最後に動いた人の声**が1本入る。攻め・いやし・守りの3つ。技は取られない。
- ちがう声が3本 → 響き合い（休み・よく効く）。そろわない3本 → 次の番に開く（攻めは跳ね返る・いやしは傷をふさぐ・守りは何も起きない）。
- 自動の仲間は、歌の前に最後に動く1人だけが、足りない声を出す。

## 画面と絵へ渡す名前（かえない）
- 共通 `c18Kind`（`tsuna`・`koe`）・`open18`（今だ）・`down18`・`rest18`
- 綱切り `load18 {id: 1たる 2いかり 3石}`・`over18`・`blade18`・`left18`・`heavy18`
- 声集め `jars18[]`・`last18 {id, name, v}`・`want18[]`・`call18`・`full18`・`left18`（声は `atk`・`heal`・`def`）
- 姿の絵 `c18b_tsuna~hang／~blade／~cut／~dizzy／~down`、`c18b_koe~call／~sing／~crack／~down`（無い間はふつうの絵）
- 荷 `c18b_load`・`~ikari`・`~ishi`／びん `c18b_vial`・`~atk`・`~heal`・`~def`／響き合い `c18b_chord`（わくは荷40×42・びん28×30・響き合い62×50ドット。無い間は `m17…` の仮の絵）
- 曲のきっかけ `b.tell`: `tsuna`・`blade18`・`koe`・`call18`・`full18`
- 背景: 綱切り `C18B_BG.rope`・声集め `C18B_BG.shelf`（山の上）

## 品
- 店ランク27（`C18B_SHOP_ADD` 10こ・97000〜103200G）: 店 `c18b_shop`（`['shop', 'c18b_shop']`）
- 合わせの品2（`C18B_RECIPES`）: 響きびんのつえ・月びんのたて
- 見た目4（強さ無し・売れない・1人1回）: `c18bf_obi`・`c18bf_megane`・`c18bf_maekake`・`c18bf_kanzashi`。**渡す場面は物語の係**
- 素材: 海みがきのガラス（山の魔物）／大ばさみのかけら（綱切り）／響きの栓（声集め）
- メダル: `boss_c18b_tsuna`・`boss_c18b_koe`

## 物語の係へ
- 台本からは `['battle', 'c18b_tsuna']`・`['battle', 'c18b_koe']`。どちらも逃げられない。
- 「もう一度」の行き先は `mergeBossHints` の `retry` で足す（ヒントの文は `boss-hints-c18b.js` にある）。
- 店の仕組みには、買った後・買わずに出る時の文の口が無い（出るのは、はじめのあいさつだけ）。
