# 第109回: テレビの ブラウザで「読みこみ中…」から 進まない（原因を 見える ように する）

## ユーザーの 声
「ソニーのテレビのインターネットブラウザでは見れないの？ 読み込み中になって進みません」

## 考え
- ゲームは 新しい 書き方（`?.`・`??`・`||=`・`??=`・クラスの フィールド・`catch {}`・`import()`）と
  新しい 関数（`.at()`・`Object.hasOwn`・`replaceAll`・`Object.fromEntries`・`.flat()`・`globalThis`）を 使う。
  目安は **Chrome 93 より 新しい ブラウザ**（`.at` 92・`Object.hasOwn` 93・`||=`／`replaceAll` 85・`?.`／`??` 80）。
- 古い ブラウザでは module の 読みこみの とちゅうで 止まり（書き方の エラー）、画面は「読みこみ中…」の まま。
- テレビの ブラウザが 何かは まだ 分からない → 今回は「何が 足りないか」を テレビの 画面で 見える ように する。
- 注意: クラスの `#private` は 今の ゲームでは 使って いない（`this.#` は 0か所）。check.html では「あると よい 物（参考）」に 入れた。

## 1. たしかめの ページ `public/check.html`
- ES5 だけ（`type="module"` の タグ・アロー関数・`let`/`const`・テンプレート文字列 なし）。CSS と JS は 1つの html の 中。
- 1行 32px（10フィートの 画面）。テレビの 見えない ふち（オーバースキャン）を よけて 左右 5% あける。
- リモコンの 上下（PageUp/PageDown も）で 次・前の 行へ 動き、見える ところまで スクロール。行は tabindex で えらべる。
- 出す 物
  - まとめの 1行:「○ このブラウザで遊べるはず」／「× このブラウザでは遊べない（足りない物: …）」と 目安（Chrome 93〜）
  - 「ゲームを開く」（同じ フォルダの index.html）
  - ブラウザ: 名前の 目安（Chrome 系 ○○・Opera 系（Vewd）・Firefox 系・Safari 系・WebKit 系・テレビ）・userAgent・画面の 大きさ・
    devicePixelRatio・deviceMemory・CPU の 数・開いた アドレス
  - 遊ぶのに いる 物（まとめに 使う）: module（`noModule` と、JS で 作った 小さな module が 動いたか）・`?.`・`??`・`||=`・`??=`・
    `import()`・クラスの フィールド・`catch {}`・`.at`・`Object.hasOwn`・`replaceAll`・`Object.fromEntries`・`.flat`・`globalThis`・
    Promise・fetch・canvas 2d・localStorage
  - 家族サーバーで 遊ぶ 時に いる 物: WebSocket（ない 時は「ひとりで遊ぶサイトで 遊べる」と 出す）
  - あると よい 物（なくても 遊べる）: Web Audio・Gamepad・WebGL2・WebGL・indexedDB・ResizeObserver・Service Worker・`#private`
- 書き方は `new Function` で 文を 読ませて、動かして 答えが 合うかを 見る（読めなければ ×）。
- 中みは `window.KzCheck`（テスト用）、結果は `window.kzCheckResult`。

## 2. 「読みこみ中…」で 止まった 時の わけ（`public/index.html`）
- module の script より 前に ES5 の 小さな script（家族サーバー・公開サイトの 版入れ `stampHtml` の あとも そのまま 残る）。
  - `error`（とらえる 向きで 登録 → script・css の 読みこみ エラーも 入る）・`unhandledrejection` を `window.kizunaErrors` に ためる。
  - 始まった しるし: `main.js` が `#boot` を 消す 所に `window.kizunaStarted = true` を 足した。どちらかが あれば 何も しない。
  - 20秒 たっても 始まって いなければ、「読みこみ中…」を 少し 上に 上げ、その 下に「うまく読みこめませんでした」・エラーの 1〜3行・
    「たしかめのページ（check.html）を開く」を 出す。
    - ただし エラーが なく、「読みこみ中（42%）」の 数字が 8秒 以内に かわって いる 間（おそい 回線で パックを 読んでいる）は まつ（90秒まで）。
  - 後から 始まったら 出した わけは 消す。
- `<script nomodule>`（module が 動かない ブラウザ）: すぐに「このブラウザは古いため、遊べません」と check.html への リンク。
- ふつうの ブラウザでは 何も 出ない（見た目・動きは 今と 同じ）。main.js の 中で エラーに なった 時は 今までどおり main.js が 出す。

## 3. 公開サイト・家族サーバー
- 公開サイト: `tools/build-site.mjs` は `public/` を 全部 コピーするので `check.html` も 出る → `https://koyamaryonetsu-arch.github.io/-DB/kizuna/check.html`
- 家族サーバー: `server/main.js` は public の ファイルを 合言葉 なしで 出す（合言葉は WebSocket で 聞く）→ `https://<Funnel の アドレス>/check.html`
- サービスワーカー（`public/sw.js`）: ページを 開く 時は 見るだけ（しまわない）。check.html も ふつうに ネットから 出る。

## 漢字の きまり
- `tools/kanji-check.mjs` の 対象に `public/check.html` を 足した。html は 行ごとに 調べるので、コメントも スペースなしで 書く。

## テスト `test/tv-check-r109.test.js`
- ES5 の 見分け（文字列・コメント・正規表現の 中は 見ない）
- check.html が ES5・外の JS/CSS なし・「ゲームを開く」の リンク
- check.html の JS を node の vm で 動かし、調べる 物・まとめの 1行・ブラウザの 名前（ソニーの テレビの userAgent など）
- index.html の 小さな script が ES5・module より 前・nomodule・20秒・check.html・main.js の しるし・stampHtml の あとも 残る
- 見はりの script を にせの ページで 動かす（始まれば 何も 出ない・始まらなければ 20秒で わけ・nomodule は すぐ）
- build-site の 出力に check.html・家族サーバーの 出し方（createStatic）で check.html が 200
- 漢字の きまり

## ブラウザで 見た 物（Playwright・Chromium）
- check.html（1280×720）: ぜんぶ ○、まとめ「○ このブラウザで遊べるはず」。リモコンの 下で 行が 動き スクロールする。
- 古い ブラウザの まね（`.at`・`Object.hasOwn`・`replaceAll` を 消す）: 3つ ×、まとめ「× このブラウザでは遊べない（足りない物: …）」。
- index.html で `js/main.js` を 止める: 約 22秒で「うまく読みこめませんでした」・「読みこめないファイル: kizuna/js/main.js（script）」・リンク。リンクで check.html へ。
- nomodule の まね: すぐに「このブラウザは古いため、遊べません」。
- ふつうに 開く: タイトル画面。23秒 まっても 何も 出ない。
- 家族サーバー（server/main.js）: `/check.html` が 200 で 開ける。index.html も ふつうに 始まる。

## 次（メインが 決める）
- テレビで check.html を 開いた 写真（userAgent と × の 行）を もらって、足りない 物を 見てから 直し方を 決める。
