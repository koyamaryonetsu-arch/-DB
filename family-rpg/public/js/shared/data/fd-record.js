// 家族ダンジョンの 記録（どの ダンジョンも 同じ 形）: クリアした いちばん 上の ★ と、★ごとの いちばん 速い タイム
//   使い方 … clearedOf(c, d)・markClear(c, d, ★)・bestOf(c, d, ★)・markBest(c, d, ★, ミリ秒)。d は FD_LIST の 1行（no・id・lv を 見る。★の 数 = lv の 数）
//   しまう 所（c.quests。どれも ない 人は 0。足すだけで、版は 上げない）
//     fdStar … { race: 5, side: 4 } ★の 新しい 入れ物（★の 数に きまりは ない）
//     fdClr  … 前からの 入れ物（ダンジョンごとに 0〜3）。消さずに 今も 書く: 前の 版へ もどしても、★3までは そのまま 見える
//     fdBest … { side1: 63, race5: 108 }（id＋★ → 秒）。前から 同じ
//   読む 時は、fdClr と fdStar の 大きい ほう（前の 版で すすめた 分も、新しい 版で すすめた 分も なくならない）
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const int = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0);
const OLD = 3, place = (no) => 4 ** no, oldOf = (c, d) => Math.floor(int(c?.quests?.fdClr) / place(d.no)) % 4;
export const starsOf = (d) => d.lv?.length || OLD;
export const clearedOf = (c, d) => { const m = obj(c?.quests?.fdStar); return Math.min(starsOf(d), Math.max(oldOf(c, d), Object.hasOwn(m, d.id) ? int(m[d.id]) : 0)); };
export function markClear(c, d, star) {
  const n = Math.min(starsOf(d), int(star)), old = oldOf(c, d);
  if (n <= clearedOf(c, d)) return false;
  c.quests = { ...obj(c.quests), fdClr: int(c.quests?.fdClr) + (Math.max(old, Math.min(OLD, n)) - old) * place(d.no), fdStar: { ...obj(c.quests?.fdStar), [d.id]: n } };
  return true;
}
// 遊びの 作りが 大きく 変わって、前の タイムと くらべられない 時は、FD_LIST の 行に rec（新しい 名前）を 書く: 前の タイムは セーブに のこり、新しい 名前で 1から 記録する
const keyOf = (d, star) => (d.rec || d.id) + star;
// いちばん 速い タイム（秒）。ない・おかしな 値は 0（何も 出さない）
const DAY = 86400, sec = (v) => (typeof v === 'number' && v > 0 && v < DAY ? Math.round(v) : 0);
export const bestOf = (c, d, star) => { const b = obj(c?.quests?.fdBest), k = keyOf(d, star); return Object.hasOwn(b, k) ? sec(b[k]) : 0; };
export const timeText = (s) => `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒`;
// クリアした 時: 前より 速ければ 書いて true（はじめての 時も）
export function markBest(c, d, star, ms) {
  const v = Math.max(1, Math.round(ms / 1000)), old = bestOf(c, d, star);
  if (!(v < DAY) || (old && v >= old)) return false;
  c.quests = { ...obj(c.quests), fdBest: { ...obj(c.quests?.fdBest), [keyOf(d, star)]: v } };
  return true;
}
// 2つの セーブを 1つに する 時（world/merge.js）: ★は（前の 入れ物 fdClr も）上の ほう・タイムは 速い ほう。ほかの 項目は undefined（いつもの きまりで）
export function mergeFdRecord(key, a, t) {
  if (key === 'fdClr') { let n = 0; for (let k = 0, p = 1; k < 20; k++, p *= 4) n += Math.max(Math.floor(int(a) / p) % 4, Math.floor(int(t) / p) % 4) * p; return n || undefined; } // 前の 入れ物: ダンジョンごとに 多い ほう
  if (key !== 'fdStar' && key !== 'fdBest') return undefined;
  const A = obj(a), B = obj(t), out = {};
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const l = [A, B].filter((o) => Object.hasOwn(o, k)).map((o) => (key === 'fdStar' ? int(o[k]) : sec(o[k]))).filter(Boolean); if (l.length) out[k] = key === 'fdStar' ? Math.max(...l) : Math.min(...l); }
  return out;
}
