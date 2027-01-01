# 機械の使い方（全員。12/24 04:30 UTC から）
4コアの機械に47の仕事が並んでいて、全員がおそくなっている。
1. 全部のテスト・たくさんのテストを流さない（全部のテストは、メインが1幕ごとに1回だけ流す）。自分が変えた所に関係する物だけ、多くて8ファイル
2. 重い物は必ず先頭に `nice -n 15`、`--test-concurrency=1`。test/mon-fine.test.js は2GB使って長いので流さない（メインが流す）
3. ブラウザは1人1つまで。撮り終わったらすぐ閉じる。サーバーも、使わない間は止める
4. 第2幕の組み立て（a14bb1436917fedc7）だけは nice なしでよい（いちばん急ぐ）
- nice has no effect across commands here (autogroup). Use: echo -12 > /proc/<pid>/autogroup for the delivery tests.
