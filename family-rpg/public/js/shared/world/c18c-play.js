// 第6部 第1章 第3幕「帆の下の町」の しかけ（サーバー。しかけの 係が ここを 書く。いまは 口だけ ＝ 物語の 係の 下じき）※ ネタバレ注意（docs/part6/plan-c18c.md の 3章・serifu-c18c.txt の 9-4・寄り道2・寄り道3）
//   world.js・traps.js から よぶ 形は ここで 決まり（かえる 時は 両方）。何も しない 時の 返りは、下の とおり
//   しるし（地図の 絵・とびらが 見る。セーブしない）: '@tn<番号>' … 帆の 面が はじめと 反対（張る ⇔ ゆるめる）・'@yane18' … 夜の 屋根番の 間
export function play18cFlag(world, s, f, has) { return undefined; } // わからない しるしは undefined
export function play18cSnap(world, s) { return null; } // 画面へ（snap の sc18c）
export function tick18c(world, dt) {} // いつも
export function mapTick18c(world, ms, players, dt) {} // 人の いる 地図ごと
export const syms18c = (world, s, syms) => syms; // その 人に 見せる 魔物
export const touch18c = (world, s, sym) => false; // ふれても ふつうの 戦いに しない 時 true
export const TEAR18C_MAPS = new Set(); // 破れ目が ある 地図の id（traps.js が 先に 見る）
export function stepTear18c(world, s, map) { return false; } // 破れ目に 立った（痛く して 下の 階へ）時 true
// 台本（data/story-c18c-play.js）から つかう 物（world.play18c）
export const PLAY18C = {};
