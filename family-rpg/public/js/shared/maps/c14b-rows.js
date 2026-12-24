// 第4部 第3章 第2幕「五つめの国」（第146回 A班）の マップの 形（maps/c14b.js が 読む）
// ※ ネタバレ注意（docs/plan-part4.md の 17）
// きまり: 新しい なぞの しくみは 入れない（豆を 拾う → 土に 植える → つるが のびて 渡れる ＝ 大倉の 台と 同じ「しらべると フラグ・フラグで 開く 門」）。
//   道は 2マス いじょう（1マス はばの 曲がりかどを 作らない。test/c14b-a.test.js で 見る。つるが のびた あとも）
import { TOWN_ROWS14A, TOWN_POS14A, TABLES14A } from './c14a-rows.js';

const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
const cellsWith = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
const outline = (g, ch) => { const H = g.length, W = g[0].length; for (let x = 0; x < W; x++) { g[0][x] = ch; g[H - 1][x] = ch; } for (let y = 0; y < H; y++) { g[y][0] = ch; g[y][W - 1] = ch; } };

// ───── 50年前の ナカツ（44×42。第1幕の 村と 同じ 形。かざり・屋台・人だけ ふえる）─────
//   ふえる 文字: 1 水の国の 旗 / 2 食べ物の国の 旗 / 3 明かりの国の 旗 / 4 風の国の 旗 / o 大なべ / t 太鼓 / 5・6 屋台（パン・まとあて）/ 7 小旗の ひも・8 ちょうちんの ひも（絵の はばは 3マス。まん中に 1つ）/ k くだものの 木箱
//   L ちょうちん（明かりの 遊び。昼は 消えて いる）/ V 風車（風の 遊び）/ J 大きな 水さし（水の 遊び）/ F 村の 南の 畑（ふかふかの 土）
export const TOWN_POS14B = {
  land: { x: 21, y: 18 }, // 今から 来て 着く 所（大皿の 台の 前 … 食卓の 間）
  soil: [{ x: 21, y: 39 }, { x: 22, y: 39 }], // 村の 南の 畑（夕方からは 谷の おくへの 道）
  footBack: { x: 21, y: 37 }, // 谷の おくから もどって 着く 所
  well: { x: 13, y: 27 }, // 水の 遊び: 水がめを くむ 井戸（第1幕の 井戸）
  jug: { x: 30, y: 17 }, // 大きな 水さし（水の 遊びの 行き先）
  oven: { x: 14, y: 11 }, // パンの 遊び: 焼きたての かご
  lanterns: [{ x: 10, y: 27 }, { x: 14, y: 31 }, { x: 20, y: 31 }, { x: 25, y: 34 }, { x: 31, y: 35 }, { x: 36, y: 32 }, { x: 40, y: 31 }], // 明かりの 遊び: ちょうちん（しるしの じゅん）
  torch: { x: 10, y: 30 }, // 種火
  mills: [{ x: 33, y: 11 }, { x: 40, y: 11 }, { x: 40, y: 7 }, { x: 31, y: 14 }], // 風の 遊び: 風車 4つ
  kids: { water: { x: 14, y: 26 }, bread: { x: 15, y: 11 }, lamp: { x: 9, y: 31 }, wind: { x: 36, y: 12 } }, // 四つの 国の 子
};
export const TOWN_ROWS14B = (() => {
  const g = TOWN_ROWS14A.map((r) => [...r]);
  const P = TOWN_POS14B;
  // 大倉の 前の 屋台・荷物は 今の ポケット団の 物。宝箱も ない
  for (const [y, r] of g.entries()) for (const [x, c] of r.entries()) if (c === 'A' || c === 'b') g[y][x] = '.'; else if (c === 'c') g[y][x] = '*';
  put(g, [[13, 1], [16, 1]], '.');
  // 祭りの かざり
  put(g, [[13, 3]], '1'); put(g, [[16, 3]], '2'); put(g, [[13, 6]], '3'); put(g, [[16, 6]], '4');
  put(g, [[32, 29], [35, 30]], '5'); put(g, [[39, 29]], '6'); put(g, [[25, 38]], '.');
  put(g, [[10, 14], [10, 17]], 'k');
  put(g, [[12, 15]], 'o'); put(g, [[12, 18]], 't');
  put(g, [[25, 10], [36, 13]], '7'); put(g, [[12, 23], [29, 24], [26, 30]], '8');
  put(g, [[P.jug.x, P.jug.y]], 'J');
  put(g, [[27, 25], [24, 25]], '.');
  put(g, P.lanterns.map((p) => [p.x, p.y]), 'L');
  put(g, P.mills.map((p) => [p.x, p.y]), 'V');
  return toRows(g);
})();
export { TABLES14A as TABLES14B, TOWN_POS14A };

// ───── 谷の おく（24×22。今も 昔も 同じ 場所。まん中に 豆の木）─────
//   F 白い 霧 / . 草 / , 花 / = 道 / # 豆の木の まわり（入れない）/ S 土（場面 3 で 豆を 植える 所。夕方からは つるの はしご）
export const FOOT_POS14B = {
  north: [{ x: 4, y: 0 }, { x: 5, y: 0 }], // 北の はし（ふむと 村の 南へ）
  arrive: { x: 4, y: 2 }, // 村から 来て 着く 所
  root: [{ x: 12, y: 12 }, { x: 13, y: 12 }], // 幹の 根もと（登り口）
  back: { x: 12, y: 14 }, // 豆の木から 下りて 着く 所
  watch: { x: 12, y: 16 }, // 場面 3・8 で 立つ 所
};
export const FOOT_ROWS14B = (() => {
  const g = grid(24, 22, 'F');
  fill(g, 2, 1, 7, 18, '.'); fill(g, 2, 13, 21, 19, '.'); fill(g, 8, 13, 17, 13, '.');
  fill(g, 4, 0, 5, 16, '='); fill(g, 4, 15, 13, 16, '='); fill(g, 12, 13, 13, 16, '=');
  put(g, FOOT_POS14B.root.map((p) => [p.x, p.y]), 'S');
  for (let y = 1; y < 20; y++) for (let x = 2; x < 22; x++) if (g[y][x] === '.' && (x * 31 + y * 57) % 7 === 0) g[y][x] = ',';
  return toRows(g);
})();

// ───── 豆の木 1・2 ─────
// v 空（落ちない。入れない）/ . 葉の 足場 / = つるの 道 / | 太い 幹 / P 土（豆を 植える 所）/ g つるの とぎれた 所（植えると つるが のびて 渡れる）/ < 上へ / > 下へ / c 宝箱 / o 雲 / D 屋敷の 門
const brushTool = (g, ch) => {
  const H = g.length, W = g[0].length;
  const brush = (cx, cy, r) => { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) g[y][x] = ch; };
  const line = (pts, r) => { for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2); for (let k = 0; k <= n; k++) brush(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, r); } };
  return { brush, line };
};
// 1マス はばの 曲がりかどを なくす（ななめの 内がわを うめる）
const WALK = new Set(['.', 'o', 'g', '<', '>', 'D', 'c']);
function round(g, ch) {
  const ok = (x, y) => WALK.has(g[y]?.[x]);
  for (let k = 0, more = true; more && k < 12; k++) {
    more = false;
    for (let y = 1; y < g.length - 1; y++) for (let x = 1; x < g[0].length - 1; x++) {
      if (!ok(x, y)) continue;
      const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
      if (N + S + E + W === 1) { const c = g[y][x]; if (c === '.' || c === 'o') { g[y][x] = 'v'; more = true; } continue; }
      if (N + S + E + W !== 2 || !((N || S) && (E || W))) continue;
      const ex = x + (E ? 1 : -1), ey = y + (S ? 1 : -1);
      if (!ok(ex, ey)) { g[ey][ex] = ch(ex, ey); more = true; }
    }
  }
}
// 1（30×38）: 下の はし → 西の 葉（宝箱）・東の 葉（豆）→ まん中の 土 → とぎれた つる → 上の 葉 → 上へ
export const STALK1_ROWS14B = (() => {
  const g = grid(30, 38, 'v');
  const { line, brush } = brushTool(g, '.');
  brush(15, 33, 4.2); line([[15, 33], [15, 28]], 2.1);
  brush(15, 25, 4.4);
  line([[15, 26], [6, 27]], 1.9); brush(5, 26, 3); line([[5, 26], [5, 20]], 1.9); brush(6, 18, 3.2);
  line([[15, 25], [24, 23]], 1.9); brush(24, 22, 3.4); line([[24, 22], [24, 31]], 1.9); brush(24, 32, 3);
  brush(15, 12, 5); line([[15, 12], [6, 9]], 1.9); brush(5.5, 7.5, 3); line([[15, 12], [23, 11]], 1.9); brush(24, 9, 3.2);
  line([[24, 9], [20, 4]], 1.9); line([[20, 4], [14, 4]], 1.9);
  // つるの 道（はば 2）
  for (let y = 0; y < 38; y++) for (const x of [14, 15]) if (g[y][x] === 'v' && y >= 17 && y <= 21) g[y][x] = 'g';
  put(g, [[14, 36], [15, 36]], '>');
  put(g, [[13, 3], [14, 3]], '<');
  put(g, [[13, 23]], 'P');
  put(g, [[5, 17], [25, 33], [5, 7]], 'c');
  round(g, () => '.');
  return toRows(g);
})();
// 2（30×36）: 下 → 東の 葉 → 西の 葉（豆）→ 土 → とぎれた つる → 雲の 上 → 門の 前（中ボス）→ 屋敷へ
export const STALK2_ROWS14B = (() => {
  const g = grid(30, 36, 'v');
  const { line, brush } = brushTool(g, '.');
  brush(15, 31, 4); line([[15, 31], [23, 29]], 1.9); brush(24, 28, 3.2); line([[24, 28], [24, 22]], 1.9); brush(23.5, 20.5, 3);
  line([[23, 21], [14, 23]], 1.9); brush(13, 23, 3.6); line([[13, 23], [5, 25]], 1.9); brush(5, 25, 3.2); line([[5, 25], [5, 31]], 1.9); brush(5, 31, 2.8);
  for (let y = 16; y <= 19; y++) for (const x of [12, 13]) g[y][x] = 'g';
  // 雲の 上（広い）
  for (let y = 2; y <= 15; y++) for (let x = 3; x <= 26; x++) if (((x + 0.5 - 15) / 12) ** 2 + ((y + 0.5 - 8.8) / 7) ** 2 <= 1) g[y][x] = 'o';
  fill(g, 11, 13, 14, 15, 'o');
  put(g, [[14, 33], [15, 33]], '>');
  fill(g, 7, 1, 22, 2, '#'); put(g, [[9, 2], [11, 2], [18, 2], [20, 2]], 'w'); // 屋敷の 正面の かべと 窓
  put(g, [[14, 2], [15, 2]], 'D');
  put(g, [[15, 24]], 'P');
  put(g, [[24, 20], [6, 9]], 'c');
  round(g, (x, y) => (y < 16 ? 'o' : '.'));
  return toRows(g);
})();
export const STALK_ROWS14B = [STALK1_ROWS14B, STALK2_ROWS14B];
export const STALK_POS14B = [
  { up: cellsWith(STALK1_ROWS14B, '<'), down: cellsWith(STALK1_ROWS14B, '>'), arrive: { x: 14, y: 34 }, back: { x: 14, y: 5 },
    item: { x: 24, y: 31 }, soil: cellsWith(STALK1_ROWS14B, 'P')[0], gap: cellsWith(STALK1_ROWS14B, 'g') },
  { up: cellsWith(STALK2_ROWS14B, 'D'), down: cellsWith(STALK2_ROWS14B, '>'), arrive: { x: 14, y: 31 }, back: { x: 14, y: 4 },
    item: { x: 5, y: 31 }, soil: cellsWith(STALK2_ROWS14B, 'P')[0], gap: cellsWith(STALK2_ROWS14B, 'g'), scene: { x: 3, y: 8, w: 24, h: 1 }, boss: { x: 15, y: 5 }, dew: { x: 17, y: 12 } }, // dew … 朝つゆの つぼ（ぜんぶ 回復。中ボスの 手前）
];

// 屋敷の 大きな 物（絵は 人の しくみで 大きい まま 出す … maps/c14b.js）: [物, まん中の x, 足もとの y, 足もとの はば, おくゆき]
export const HOUSE_BIG14B = [
  [['table', 8, 15, 6, 2], ['chair', 8, 20, 3, 2], ['cat', 21, 15, 5, 2], ['cheese', 21, 20, 3, 1], ['boot', 2, 21, 2, 1], ['bread', 10, 5, 4, 2], ['chair', 20, 6, 3, 2]],
  [['book', 9, 6, 3, 1], ['chair', 19, 7, 3, 2], ['table', 8, 11, 6, 1], ['boot', 19, 11, 2, 1], ['cheese', 8, 19, 3, 1], ['bread', 20, 20, 4, 1]],
];
const bigThings = (g, list) => { for (const [, x, y, w, d] of list) { const x0 = x - Math.floor(w / 2); fill(g, x0, y - d + 1, x0 + w - 1, y, 'B'); } };
// ───── 雲の上の 屋敷 1・2 ─────
// # かべ / . 大きな 板の ゆか / r じゅうたん / L 大きな 足 / s 大きな さじ / u 大きな カップ / l 大きな ろうそく / P 大きな 植木ばち / g 机の 上へ（植えると つるが のびて 渡れる）/ E 外への 戸 / < 奥へ / > 手前へ / c 宝箱 / w 窓 / B 大きな 物の 足もと
// 1（30×26）: 南の 戸 → 台所（西の すみの 豆）→ 植木ばち → 机の 上 → 奥への 戸
export const HOUSE1_ROWS14B = (() => {
  const g = grid(30, 26, '.');
  outline(g, '#');
  fill(g, 1, 9, 28, 10, '#'); // 高い 机の ふち（つるで こえる）
  put(g, [[14, 9], [15, 9], [14, 10], [15, 10]], 'g');
  put(g, [[14, 25], [15, 25]], 'E'); put(g, [[14, 0], [15, 0]], '<');
  fill(g, 12, 14, 17, 22, 'r');
  bigThings(g, HOUSE_BIG14B[0]);
  put(g, [[18, 12]], 'P');
  put(g, [[5, 6], [25, 23]], 'u'); put(g, [[11, 2], [18, 2], [11, 12], [24, 12]], 'l'); put(g, [[25, 5], [7, 23]], 's');
  put(g, [[1, 1], [28, 1], [28, 24]], 'c');
  return toRows(g);
})();
// 2（28×24）: 南から → 長い 廊下 → 奥の 広間（ボス）
export const HOUSE2_ROWS14B = (() => {
  const g = grid(28, 24, '.');
  outline(g, '#');
  fill(g, 1, 14, 10, 14, '#'); fill(g, 17, 14, 26, 14, '#');
  fill(g, 12, 2, 15, 21, 'r');
  put(g, [[13, 23], [14, 23]], '>');
  bigThings(g, HOUSE_BIG14B[1]);
  put(g, [[10, 2], [17, 2], [10, 13], [17, 13], [10, 16], [17, 16]], 'l'); put(g, [[11, 18]], 'u'); put(g, [[4, 16]], 's');
  put(g, [[6, 0], [7, 0], [20, 0], [21, 0]], 'w');
  put(g, [[1, 22], [26, 1]], 'c');
  return toRows(g);
})();
export const HOUSE_ROWS14B = [HOUSE1_ROWS14B, HOUSE2_ROWS14B];
export const HOUSE_POS14B = [
  { up: cellsWith(HOUSE1_ROWS14B, '<'), down: [], out: cellsWith(HOUSE1_ROWS14B, 'E'), arrive: { x: 14, y: 23 }, back: { x: 14, y: 2 },
    item: { x: 2, y: 22 }, soil: cellsWith(HOUSE1_ROWS14B, 'P')[0], gap: cellsWith(HOUSE1_ROWS14B, 'g') },
  { up: [], down: cellsWith(HOUSE2_ROWS14B, '>'), arrive: { x: 13, y: 21 }, back: { x: 13, y: 21 }, scene: { x: 11, y: 14, w: 6, h: 1 }, boss: { x: 13, y: 5 } },
];
