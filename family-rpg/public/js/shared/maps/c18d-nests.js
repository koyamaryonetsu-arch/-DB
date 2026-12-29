// 第6部 第1章 第4幕 より道1「落ちた巣」の 所（物語の 係）※ ネタバレ注意（docs/part6/serifu-c18d.txt の 寄り道1）
//   LOST … 落ちた 巣（ふめる。背負うと 消える）・HOME … 元の 枝（番号が 答え）・DECOY … よく 似た 枝（番号 11〜17。大きさ・作り・羽の どれかが ちがう）
//   しるし: '@lo<n>' まだ 地面に ある（しかけ world/c18d-play.js が 出す）
const L = (n, map, x, y, w = 1) => ({ n, map, x, y, w });
export const LOST18D = [L(1, 1, 27, 40), L(2, 0, 33, 34), L(3, 1, 16, 23), L(4, 2, 27, 47), L(5, 0, 15, 27), L(6, 2, 15, 45), L(7, 2, 15, 32)];
export const HOME18D = [L(1, 0, 10, 38), L(2, 0, 10, 33), L(3, 1, 12, 17), L(4, 1, 28, 41), L(5, 0, 30, 27), L(6, 0, 36, 21), L(7, 2, 29, 4, 3)];
export const DECOY18D = [L(11, 0, 34, 27), L(12, 0, 10, 26), L(13, 1, 36, 17), L(14, 1, 11, 41), L(15, 2, 26, 39), L(16, 2, 12, 34), L(17, 2, 17, 4, 3)];
export const decoNests18 = (n) => [
  ...LOST18D.filter((q) => q.map === n).map((q) => [`dlost${q.n}`, q.x, q.y, 0, { flag: `@lo${q.n}` }]),
  ...HOME18D.filter((q) => q.map === n).flatMap((q) => [[`dhome${q.n}`, q.x, q.y, q.w, { not: `c18d_s_${q.n}` }], [`dback${q.n}`, q.x, q.y, q.w, { flag: `c18d_s_${q.n}`, not: 'c18d_s_next' }], [`dbackn${q.n}`, q.x, q.y, q.w, { flag: 'c18d_s_next' }]]),
  ...DECOY18D.filter((q) => q.map === n).map((q) => [`dhome${q.n - 10}`, q.x, q.y, q.w]),
];
