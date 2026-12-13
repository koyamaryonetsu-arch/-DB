// 第4部 第2章 第4幕「四つの王の約束」（第127回 A班）の マップの 形（maps/c13d.js が 読む）
// ※ ネタバレ注意（docs/plan-part4.md の 14）
// きまり: 新しい なぞの しくみは 入れない（宝箱・階段・船の ワープ・フラグで 開く 門。塔は「しるしを 台に のせると 階段が 出る」だけ）。
//   道は 2マス いじょう（1マス はばの 曲がりかどを 作らない。test/c13d-a.test.js で 見る。階段・とびらが 開いた あとも）

const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
  for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
  for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}
const cellsOf = (list) => list.map(([x, y]) => ({ x, y }));
const cellsWith = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));

// ───── 水の 都の 南の 門（第3幕の 都の 南の かべ。幕が 開くと 石だたみ）─────
export const CAPITAL_SOUTH13D = [{ x: 16, y: 31 }, { x: 17, y: 31 }];
export const CAPITAL_BACK13D = { x: 16, y: 29 }; // 湖から もどって 着く 所
export const CAPITAL_GUARD13D = { x: 13, y: 30 }; // 南の 門の 番兵

// ───── まんなかの 湖（56×50。大陸の まんなか。水の 都の 南）─────
//   北の はし … 水の 都の 南の 門へ / 北の 岸の さん橋 → 船 → 話し合いの 島（四つ角の 塔）/
//   南の 岸 … 山の きれめの 白い きりの 向こうに からっぽの 谷（まだ 入れない。見える だけ）
// M 山 / . 草 / , 花 / T 木 / R 岩 / = 土の 道 / s すな / c 宝箱 / w 水 / W 深い 水 / d さん橋 / b 船（のると 向こう岸へ）
// K 外から 見た 四つ角の 塔 / k 塔の とびら（入口）/ F からっぽの 谷の 白い きり（入れない）/ v からっぽの 谷の 地面
export const LAKE13D = { w: 56, h: 50 };
export const LAKE_OVAL13D = { cx: 28, cy: 24, rx: 21, ry: 13 }; // 湖
export const ISLAND_OVAL13D = { cx: 28, cy: 24, rx: 8, ry: 5 }; // 話し合いの 島
export const TOWER_BLOCK13D = { x0: 25, y0: 23, x1: 31, y1: 26 }; // 四つ角の 塔（外から 見た かべ）
export const VALLEY_BLOCK13D = { x0: 2, y0: 44, x1: 53, y1: 47 }; // からっぽの 谷（見える だけ）
export const LAKE_POS13D = {
  arrive: { x: 27, y: 3 }, // 水の 都から 来て 着く 所
  north: [{ x: 27, y: 0 }, { x: 28, y: 0 }], // 北の はし（ふむと 水の 都の 南の 門へ）
  boatN: [{ x: 27, y: 14 }, { x: 28, y: 14 }], // 北の さん橋の 船（のると 島へ）
  pierN: { x: 27, y: 12 }, // 島から 船で もどって 着く 所
  boatI: [{ x: 27, y: 16 }, { x: 28, y: 16 }], // 島の さん橋の 船（のると 北の 岸へ）
  pierI: { x: 27, y: 18 }, // 北の 岸から 船で 着く 所
  scene: { x: 27, y: 20, w: 2, h: 1 }, // 島に 上がった マス（場面 1）
  door: [{ x: 27, y: 23 }, { x: 28, y: 23 }], // 四つ角の 塔の とびら（ふむと 塔の 1階へ）
  doorBack: { x: 27, y: 21 }, // 塔から 出て 着く 所
  kings: [{ x: 29, y: 21 }, { x: 30, y: 21 }, { x: 29, y: 22 }, { x: 30, y: 22 }], // 4人の 王（場面 1 の あと・塔の とびらの 東で 待つ。水・実り・明かり・風）
  gang: [{ x: 33, y: 23 }, { x: 34, y: 24 }, { x: 33, y: 25 }], // ポケット団（中ボスの あと 島に のこる）
  ferry: { x: 25, y: 10 }, // 渡し守（北の 岸。お仕事いらい 67）
  view: { x: 27, y: 40 }, // 南の 岸（からっぽの 谷が 見える 所。場面 5）
  mist: [{ x: 26, y: 42 }, { x: 27, y: 42 }, { x: 28, y: 42 }, { x: 29, y: 42 }], // しらべられる きり
};
const inOval = (o, x, y, k = 1) => ((x - o.cx) / (o.rx * k)) ** 2 + ((y - o.cy) / (o.ry * k)) ** 2 <= 1;
export const LAKE_ROWS13D = (() => {
  const { w: W, h: H } = LAKE13D;
  const g = grid(W, H, '.');
  // ふちの 山（2マス）。北の まん中だけ 都への 道
  fill(g, 0, 0, W - 1, 1, 'M'); fill(g, 0, H - 2, W - 1, H - 1, 'M');
  fill(g, 0, 0, 1, H - 1, 'M'); fill(g, W - 2, 0, W - 1, H - 1, 'M');
  // 湖（ふちは すな）
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (inOval(LAKE_OVAL13D, x, y)) g[y][x] = inOval(LAKE_OVAL13D, x, y, 0.82) && !inOval(LAKE_OVAL13D, x, y, 0.5) ? 'W' : 'w';
    else if (inOval(LAKE_OVAL13D, x, y, 1.12) && g[y][x] === '.') g[y][x] = 's';
  }
  // 話し合いの 島
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inOval(ISLAND_OVAL13D, x, y)) g[y][x] = inOval(ISLAND_OVAL13D, x, y, 0.8) ? '.' : 's';
  const B = TOWER_BLOCK13D;
  fill(g, B.x0, B.y0, B.x1, B.y1, 'K');
  put(g, [[27, 23], [28, 23]], 'k');
  // 北の 道・さん橋・船
  fill(g, 27, 0, 28, 10, '=');
  fill(g, 27, 11, 28, 13, 'd'); fill(g, 27, 14, 28, 14, 'b');
  fill(g, 27, 17, 28, 19, 'd'); fill(g, 27, 16, 28, 16, 'b');
  // 南の 岸の 先: 山の 尾根と 白い きり・からっぽの 谷
  fill(g, 2, 42, W - 3, 43, 'M');
  fill(g, 26, 42, 29, 43, 'F');
  const V = VALLEY_BLOCK13D;
  fill(g, V.x0, V.y0, V.x1, V.y1, 'v');
  // 木・花・岩（岸の かざり。道は ふさがない）
  put(g, [[4, 4], [9, 3], [14, 5], [40, 4], [46, 3], [51, 6], [3, 18], [52, 20], [3, 33], [52, 34], [6, 40], [49, 40]], 'T');
  put(g, [[20, 4], [34, 6], [8, 8], [47, 9], [12, 40], [43, 39], [22, 39], [33, 40]], ',');
  put(g, [[17, 7], [38, 8], [5, 28], [51, 27]], 'R');
  // 宝箱（西の 岸・東の 岸・島の 西）
  put(g, [[4, 24], [51, 30], [22, 24]], 'c');
  return toRows(g);
})();

// ───── 四つ角の 塔（1〜3階。4つの 国の 思い出の 間）─────
// # かべ / . ゆか / r 四つの 色の じゅうたん / c 宝箱 / > 下への 階段 / E 外への とびら
// P しるしの 台（水・実り・明かり）/ Q 風の しるしの 台 / S 閉じた 階段の 石（しるしを のせると 上への 階段）/ D とびら（明かりの しるしで 開く）
// f 水の 思い出（ふん水）/ h 実りの 思い出（麦の かご）/ l 明かりの 思い出（ランプ）/ m 風の 思い出（小さな 風車）
// 1階（22×16）: 入り口 → 西の 水の 台 → 北の 階段
export const TOWER1_ROWS13D = (() => {
  const g = grid(22, 16, '.');
  outline(g, 0, 0, 21, 15);
  fill(g, 10, 4, 11, 14, 'r');
  put(g, [[4, 4], [17, 4], [4, 11], [17, 11]], 'f');
  put(g, [[3, 7]], 'P');
  put(g, [[10, 2], [11, 2]], 'S');
  put(g, [[10, 15], [11, 15]], 'E');
  put(g, [[20, 1], [1, 14]], 'c');
  return toRows(g);
})();
// 2階（28×14）: 西の 階段 → ろうか（ポケット団が 先回り）→ 東の 実りの 台 → 北東の 階段
export const TOWER2_ROWS13D = (() => {
  const g = grid(28, 14, '.');
  outline(g, 0, 0, 27, 13);
  fill(g, 3, 6, 25, 7, 'r');
  put(g, [[6, 3], [6, 10], [10, 3], [10, 10]], 'h');
  put(g, [[1, 1], [2, 1]], '>');
  put(g, [[24, 11]], 'P');
  put(g, [[25, 1], [26, 1]], 'S');
  put(g, [[1, 12]], 'c');
  return toRows(g);
})();
// 3階（26×18）: 西の 間（明かりの 台 → まん中の とびら）→ 東の 間（風の 台 → 塔の 上への 階段）
export const TOWER3_ROWS13D = (() => {
  const g = grid(26, 18, '.');
  outline(g, 0, 0, 25, 17);
  fill(g, 13, 1, 13, 16, '#');
  put(g, [[13, 8], [13, 9]], 'D');
  put(g, [[4, 3], [9, 3], [4, 12]], 'l');
  put(g, [[17, 4], [23, 4], [23, 13]], 'm');
  put(g, [[1, 16], [2, 16]], '>');
  put(g, [[7, 8]], 'P');
  put(g, [[19, 12]], 'Q');
  put(g, [[18, 1], [19, 1]], 'S');
  put(g, [[12, 16], [24, 8]], 'c');
  return toRows(g);
})();
export const TOWER_ROWS13D = [TOWER1_ROWS13D, TOWER2_ROWS13D, TOWER3_ROWS13D];
// 階ごとの 場所（up … 上への 階段・down … 下への 階段・arrive … 下から 上って 来て 着く 所・back … 上から 下りて 来て 着く 所）
//   ped … しるしの 台（[しるしの 種類, x, y]）/ door … とびら（明かりの しるしで 開く）
export const TOWER_POS13D = [
  { up: cellsWith(TOWER1_ROWS13D, 'S'), down: [], out: cellsWith(TOWER1_ROWS13D, 'E'), arrive: { x: 10, y: 14 }, back: { x: 10, y: 3 },
    ped: [['water', 3, 7]], door: [] },
  { up: cellsWith(TOWER2_ROWS13D, 'S'), down: cellsWith(TOWER2_ROWS13D, '>'), arrive: { x: 1, y: 2 }, back: { x: 25, y: 2 },
    ped: [['food', 24, 11]], door: [], gang: [{ x: 19, y: 5 }, { x: 19, y: 7 }, { x: 20, y: 6 }], scene: { x: 15, y: 1, w: 2, h: 12 } },
  { up: cellsWith(TOWER3_ROWS13D, 'S'), down: cellsWith(TOWER3_ROWS13D, '>'), arrive: { x: 1, y: 15 }, back: { x: 18, y: 2 },
    ped: [['light', 7, 8], ['wind', 19, 12]], door: cellsWith(TOWER3_ROWS13D, 'D') },
];

// ───── 塔の 上の 円い 部屋（18×16。話し合いの 机。ボス）─────
// O 円い 部屋の かべ / . ゆか / r じゅうたん / Y y Z z 話し合いの 机（2×2。左上・右上・左下・右下）/ x 窓（湖が 見える）/ c 宝箱 / > 下への 階段
export const TOP13D = { w: 18, h: 16 };
const ROUND = { cx: 8.5, cy: 7.5, rx: 7.6, ry: 7.6 };
export const TOP_ROWS13D = (() => {
  const { w: W, h: H } = TOP13D;
  const g = grid(W, H, 'O');
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (((x + 0.5 - ROUND.cx) / ROUND.rx) ** 2 + ((y + 0.5 - ROUND.cy) / ROUND.ry) ** 2 <= 1) g[y][x] = '.';
  put(g, [[8, 6]], 'Y'); put(g, [[9, 6]], 'y'); put(g, [[8, 7]], 'Z'); put(g, [[9, 7]], 'z');
  fill(g, 8, 8, 9, 13, 'r');
  put(g, [[8, 14], [9, 14]], '>');
  put(g, [[1, 7], [16, 7], [8, 0], [9, 0]], 'x');
  put(g, [[14, 4]], 'c');
  return toRows(g);
})();
export const TOP_POS13D = {
  down: [{ x: 8, y: 14 }, { x: 9, y: 14 }], // 下への 階段（ふむと 3階へ）
  arrive: { x: 8, y: 13 }, // 3階から 上って 着く 所
  scene: { x: 2, y: 11, w: 14, h: 1 }, // 話し合いの 場面（部屋の はば ぜんぶ）
  boss: { x: 8, y: 3 }, // ほしがりの 影（机の 北。大きな すがた）
  table: { x: 8, y: 6 }, // 話し合いの 机
  kings: [{ x: 6, y: 6 }, { x: 11, y: 6 }, { x: 6, y: 8 }, { x: 11, y: 8 }], // クリアの あとの 4人の 王（水・実り・明かり・風）
};
export const TOP_TABLE13D = ['Y', 'y', 'Z', 'z'].flatMap((ch) => cellsWith(TOP_ROWS13D, ch));
export const LAKE_BOATS13D = cellsOf([[27, 14], [28, 14], [27, 16], [28, 16]]);
