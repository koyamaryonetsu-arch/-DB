// 第6部 第1章 第2幕 9-2 の 帳面（大写し cut_b_book）: 61行・丸 44・丸なし 17 ※ ネタバレ注意。絵（client/render/c18b-book-art.js）と 台本が おなじ 数を 使う
//   ざひょうは 大写しの たんい（短い 辺が 100・原点は まん中）。頁は 4つ（見ひらき 0 ＝ 頁 0・1、見ひらき 1 ＝ 頁 2・3）
export const BOOK_ROWS = [16, 16, 16, 13]; // 頁ごとの 行
export const BOOK_BLANK = [5, 12, 20, 27, 28, 35, 38, 39, 42, 46, 48, 50, 51, 54, 56, 59, 61]; // 丸の 無い 行（1〜61）
export const PG = { w: 47, y0: -42, y1: 42, top: -35.6, step: 4.6, head: 4.4 }; // 頁の はば・上・下、1行めの 高さ、行の 間、丸の まん中（頁の 左はしから）
export function bookRow(n) {
  let p = 0, i = n - 1; while (i >= BOOK_ROWS[p]) i -= BOOK_ROWS[p++];
  return { n, page: p, spread: p >> 1, x: (p % 2 ? 1.6 : -PG.w) + PG.head, y: PG.top + i * PG.step, blank: BOOK_BLANK.includes(n) }; // x, y … 行の 頭（丸が 付く 所）
}
// カメラが 1つずつ 通る 所。at … 画面の まん中に する 所（行の 頭と 名前の 線が いっしょに 入る）
export const BOOK_STOPS = BOOK_BLANK.map((n) => { const r = bookRow(n); return { n, spread: r.spread, at: [+(r.x + 9).toFixed(1), +r.y.toFixed(1)] }; });
