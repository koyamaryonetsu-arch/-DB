// 第6部 第1章 第2幕 宙づりの 船団の「つり合い」の きまり（しかけの 係。画面と サーバーで おなじ 計算）※ ネタバレ注意（docs/part6/plan-c18b.md）
//   ・かごは 5組（組1 … 1階、組2・3 … 2階、組4・5 … 3階）。かごに 入れる 物は 0 空・1 たる・2 いかり・3 石（重い ほど 大きい 数）
//   ・重く すると、かごの 付いた 船が 下がり、つながった 船が 上がる。同じ 高さの 船どうしにだけ、板が 渡る
//   ・かごの ようすは サーバーが もつ（world/c18b-play.js。冒険の 持ち主ごと・セーブしない）。画面へは snap の sc（'00000'）で とどく
//   ・とびらの しるし '@sc<組…>:<荷の 並び,…>'（'@sc1:1' … 組1が たる・'@sc45:01,12' … 組4が 空で 組5が たる、または 組4が たるで 組5が いかり）。うしろの '|<印>' … または その 印が ある 時
export const LOAD_NAMES18B = ['空', 'たる', 'いかり', '石'];
export const SCALES0 = '00000';
// 船の 高さ（1〜6階）。船の じゅんは maps/c18b-rows.js の SHIPS18B と 同じ。[名前, 組, はじめの 高さ, 荷 1つぶんで 動く 向き]
export const SHIPS_H18B = [
  [['手前の船', 1, 1, 1], ['東の船', 1, 3, -1], ['西の船', 0, 3, 0]],
  [['手前の船', 2, 1, 1], ['東の船', 2, 3, -1], ['奥の西の船', 3, 5, -1], ['奥の東の船', 3, 1, 1]],
  [['手前の船', 4, 1, 1], ['西の船', 4, 5, -1], ['奥の東の船', 0, 4, 0], ['大きな船', 5, 6, -1]],
];
export const PAIR_FLOOR18B = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 2 };
export const loadOf = (st, pair) => Number(String(st || SCALES0)[pair - 1]) || 0;
export const withLoad = (st, pair, load) => { const l = [...String(st || SCALES0)]; l[pair - 1] = String(load); return l.join(''); };
export function heightAt18b(floor, ship, st) { const [, pair, h, d] = SHIPS_H18B[floor][ship]; return Math.max(1, h + (pair ? loadOf(st, pair) * d : 0)); } // いちばん 下は 1階（c18b-rows.js の lv と 同じ）
// 渡る ことの ある 所 [船, 船]。板の マスは maps/c18b-rows.js の PLANKS18B
export const LINKS18B = [[[0, 1], [0, 2]], [[0, 1], [0, 2], [2, 3]], [[0, 1], [0, 2], [1, 3]]];
export const linked18b = (floor, [a, b], st) => heightAt18b(floor, a, st) === heightAt18b(floor, b, st);
// その 所の 板の しるし（地図の gates に 書く 字）
export function linkFlag18b(floor, [a, b], or = '') {
  const pairs = [...new Set([a, b].map((i) => SHIPS_H18B[floor][i][1]).filter(Boolean))].sort(), out = [];
  for (let n = 0; n < 4 ** pairs.length; n++) { const w = pairs.map((_, i) => Math.floor(n / 4 ** (pairs.length - 1 - i)) % 4); let st = SCALES0; pairs.forEach((p, i) => { st = withLoad(st, p, w[i]); }); if (linked18b(floor, [a, b], st)) out.push(w.join('')); }
  return `@sc${pairs.join('')}:${out.join(',')}${or ? `|${or}` : ''}`;
}
const parsed = new Map();
const parse = (f) => { let q = parsed.get(f); if (!q) { const m = /^@sc(\d+):([\d,]*)(?:\|(.+))?$/.exec(f); q = m ? { p: [...m[1]].map(Number), on: new Set(m[2].split(',')), or: m[3] } : null; parsed.set(f, q); } return q; };
// わからない しるしは undefined（world.js の hasFlagFn・client/field.js の hasFlag）
export function scaleFlag18(f, st, has) { if (!f.startsWith('@sc')) return undefined; const q = parse(f); if (!q) return undefined; return q.on.has(q.p.map((p) => loadOf(st, p)).join('')) || !!(q.or && has(q.or)); }
// 知らせの 文: 動いた 船の 高さと、渡った 板
const F = ['', '一', '二', '三', '四', '五', '六'], shipsOf = (pair) => SHIPS_H18B[PAIR_FLOOR18B[pair]].map((s, i) => [s, i]).filter(([s]) => s[1] === pair);
export const scaleNow18b = (pair, st) => { const fl = PAIR_FLOOR18B[pair]; return shipsOf(pair).map(([s, i]) => `${s[0]}は${F[heightAt18b(fl, i, st)]}階`).join('、'); };
export function scaleMoved18b(pair, was, st) {
  const fl = PAIR_FLOOR18B[pair], ships = shipsOf(pair), up = ships.filter(([, i]) => heightAt18b(fl, i, st) !== heightAt18b(fl, i, was)).map(([s, i]) => `${s[0]}が、${F[heightAt18b(fl, i, st)]}階へ${heightAt18b(fl, i, st) > heightAt18b(fl, i, was) ? '上がった' : '下がった'}。`);
  const on = LINKS18B[fl].filter((l) => linked18b(fl, l, st) && !linked18b(fl, l, was)); return [...up, ...(on.length ? ['同じ高さの船に、板が渡った！'] : [])].join('\n');
}
