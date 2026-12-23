# このリポジトリでの約束（Claude 向け）

- 小山さんが「データ移行」と言ったら、案件アプリ「空調サポートリスト」（2026-12-23 に改名。前の名前は シネマ案件管理）を会社の環境（会社の GitHub・Supabase・Cloudflare・会社のドメイン）へ移す作業のこと。
  まず docs/データ移行.md を読み、「今できていること」「次にやること」を答える。進んだらそのファイルを更新する。
- 日々の進み具合は line-bot/稼働ログ.md に書く。

## 作業の進め方（2026-12-01 から。パソコンの Claude Code ＋ Claude in Chrome で、直す→本番に入れる→確かめる までを1つのセッションで）
- ブランチ
  - 本番（Vercel の cinema-cases）＝ `claude/nifty-lamport-YPlSX`。アプリ（app.js・index.html・style.css・api/・lib/ など）はここから作業用のブランチを切って直し、PR のマージ先もここ。**main にはしない**。
  - このブランチ（`claude/serene-hopper-AZnbq`）＝ GAS（mail-intake/*.gs）・稼働ログ・docs・この CLAUDE.md。GAS はここで直して push する。
- 2026-12-01 小山さん「クレジット消費が一番少ないやり方で」→ **PR のマージと Vercel の確認は Claude Code が gh api でする**（`gh api -X PUT repos/koyamaryonetsu-arch/-DB/pulls/<番号>/merge -f merge_method=merge`、確認は `gh api repos/koyamaryonetsu-arch/-DB/commits/<マージのsha>/status` の Vercel が success）。
  Claude in Chrome への指示文は、SQL か GAS の貼り替えがある時だけ（短く）。画面の確認は、小山さんが頼んだ時だけ Chrome に。
- 本番に入れる順番
  1. SQL があれば、マージより前に Supabase の SQL Editor で「New query」に変えずに貼って実行（結果の表を小山さんに見せる）
  2. PR を「Create a merge commit」でマージ（Squash にしない）→ Vercel の Deployments の一番上が Ready になるのを確かめる
  3. GAS があれば、GAS「シネマ 案件自動登録」の該当ファイル（例: コード.gs＝Code.gs）を GitHub の Raw の全文で貼り替えて保存。**関数は実行しない**（小山さんが頼んだテスト関数だけ別）。トリガー・スクリプトのプロパティは触らない
  4. アプリは見るだけで確かめる（案件を直さない。直すと通知メールの予定が積まれる）
- 守ること
  - 秘密情報（トークン・APIキー・x-webhook-secret・Supabase のキー）の値は読まない・書かない・記録しない
  - ブラウザの確認ダイアログ（OK／キャンセル）や Google の許可の画面が出たら、押さずに小山さんに聞く。Supabase の SQL Editor を閉じる時の「このサイトを離れますか？」だけは「離れる」（保存しない）
  - Supabase の注意の画面は「Run query」（無ければ「Run without RLS」）。SQL は変えずに実行する
  - 「🆕 登録確認」の画面・「打合せモードを終わる」は押さない
  - Gmail は読むだけ。個人のメールアドレス・電話番号はリポジトリに書かない
  - コミット・PR に、使っているモデルの名前を書かない
- SQL で表を作る時は、写し・バックアップの表でも必ず鍵（`enable row level security`）を付ける
- アプリが出すファイル（Excel・CSV・ZIP・印刷→PDF）の名前は、いつも【店舗名】YYMMDD_書類の名前_件名_菱熱工業。app.js の `outFileName`（ほかの部品は `CINEMA_DB.fileName()`）で付ける
- 小山さんへの返事はやさしい日本語で。聞くことは選べる形で。進んだら line-bot/稼働ログ.md に書いて push する
