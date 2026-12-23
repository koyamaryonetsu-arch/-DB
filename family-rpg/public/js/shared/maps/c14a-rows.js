// 第4部 第3章 第1幕「霧の向こう」（第140回 A班）の マップの 形（maps/c14a.js が 読む）
// ※ ネタバレ注意（docs/plan-part4.md の 16）
// きまり: 新しい なぞの しくみは 入れない（宝箱・階段・フラグで 開く 門。大倉は「台に 物を のせると とびらが 開く」だけ）。
//   道は 2マス いじょう（1マス はばの 曲がりかどを 作らない。test/c14a-a.test.js で 見る。とびらが 開いた あとも）

const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
const put = (g, list, ch) => { for (const [x, y] of list) g[y][x] = ch; };
function outline(g, x0, y0, x1, y1, ch = '#') {
  for (let x = x0; x <= x1; x++) { g[y0][x] = ch; g[y1][x] = ch; }
  for (let y = y0; y <= y1; y++) { g[y][x0] = ch; g[y][x1] = ch; }
}
const cellsWith = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));

// ───── まんなかの 湖（第2章 第4幕の マップ）の 南の 岸に 足す 物 ─────
//   石の 台 4つ（霧の 前。場面 0 の あと 見える）・霧が 晴れた あとの 細い 道（2マス はば）
export const LAKE_POS14A = {
  stands: [{ x: 23, y: 41, k: 'water' }, { x: 25, y: 41, k: 'bread' }, { x: 30, y: 41, k: 'lamp' }, { x: 32, y: 41, k: 'wind' }],
  path: [{ x: 27, y: 42 }, { x: 28, y: 42 }, { x: 27, y: 43 }, { x: 28, y: 43 }], // 霧が 晴れて 通れる 所
  out: [{ x: 27, y: 43 }, { x: 28, y: 43 }], // ふむと 谷の 道へ
  back: { x: 27, y: 40 }, // 谷の 道から もどって 着く 所
};

// ───── 谷の 道（40×44。北 … 湖の 南の 岸 / 南 … 谷の 村）─────
// M 山 / F 白い 霧（入れない）/ . 草 / , 花 / " せの 高い 草 / = 土の 道 / m 石の 道しるべ（しらべる）/ p 四つの うでの 道しるべ / b 四つ ならんだ 石の いす / c 宝箱
export const ROAD14A = { w: 40, h: 44 };
export const ROAD_POS14A = {
  arrive: { x: 19, y: 2 }, // 湖から 来て 着く 所
  north: [{ x: 19, y: 0 }, { x: 20, y: 0 }], // 北の はし（ふむと 湖の 南の 岸へ）
  south: [{ x: 19, y: 43 }, { x: 20, y: 43 }], // 南の はし（ふむと 谷の 村へ）
  townBack: { x: 19, y: 41 }, // 村から もどって 着く 所
  // 石の 道しるべ（北から 南へ 1〜4）
  miles: [{ x: 17, y: 5 }, { x: 8, y: 19 }, { x: 32, y: 28 }, { x: 17, y: 39 }],
  post: { x: 13, y: 12 }, // 四つの うでの 道しるべ
  bench: [{ x: 23, y: 21 }, { x: 24, y: 21 }, { x: 25, y: 21 }, { x: 26, y: 21 }], // 石の いす
};
export const ROAD_ROWS14A = (() => {
  const { w: W, h: H } = ROAD14A;
  const g = grid(W, H, 'M');
  const brush = (cx, cy, r) => { for (let y = 1; y < H - 1; y++) for (let x = 2; x < W - 2; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) g[y][x] = '.'; };
  const line = (pts, r) => {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
      for (let k = 0; k <= n; k++) brush(ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n, r);
    }
  };
  // 谷の 底（うねる 道）と、わき道 3つ
  line([[20, 2], [20, 7], [12, 13], [11, 19], [18, 24], [27, 27], [28, 32], [20, 37], [20, 42]], 3.6);
  line([[18, 8], [28, 9], [32, 12]], 3);
  line([[13, 19], [7, 26], [7, 31]], 3);
  line([[28, 30], [34, 36]], 3);
  // 土の 道（2マス はば）
  const road = (x, y) => { for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (g[y + dy]?.[x + dx] === '.') g[y + dy][x + dx] = '='; };
  const roadLine = (pts) => { for (let i = 1; i < pts.length; i++) { let [x, y] = pts[i - 1]; const [bx, by] = pts[i]; while (x !== bx || y !== by) { road(x, y); if (y !== by) y += Math.sign(by - y); else x += Math.sign(bx - x); } road(x, y); } };
  roadLine([[19, 1], [19, 8], [11, 8], [11, 21], [18, 21], [18, 25], [27, 25], [27, 34], [19, 34], [19, 41]].map(([x, y]) => [x, y]));
  // 出入り口
  put(g, [[19, 0], [20, 0], [19, 43], [20, 43]], '=');
  // 霧（谷の ふち。道の となりの 山は 霧に かくれて 見える）
  const near = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const c = g[y + dy]?.[x + dx]; if (c && c !== 'M' && c !== 'F') return true; } return false; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'M' && near(x, y) && (Math.floor(x / 3) * 7 + Math.floor(y / 2) * 5) % 3 !== 0) g[y][x] = 'F';
  // 花と 草（南へ 行くほど 花が ふえる）
  for (let y = 3; y < H - 1; y++) for (let x = 2; x < W - 2; x++) {
    if (g[y][x] !== '.') continue;
    const h = (x * 37 + y * 101 + x * y * 13) % 97;
    if (h < 5 + Math.floor(y / 2)) g[y][x] = ','; else if (h > 88) g[y][x] = '"';
  }
  const P = ROAD_POS14A;
  put(g, P.miles.map((p) => [p.x, p.y]), 'm');
  put(g, [[P.post.x, P.post.y]], 'p');
  put(g, P.bench.map((p) => [p.x, p.y]), 'b');
  put(g, [[33, 12], [6, 32], [34, 37]], 'c');
  return toRows(g);
})();

// ───── 谷の 村 ナカツ（44×44）─────
// H いけがき / T 木 / . 草 / , 花 / : 石だたみ / = 土の 道 / W 家の かべ / _ ゆか / D 戸
// n 長い 食卓（お皿が ならぶ）/ N ぬれた お皿の 席 / i いす / G 大皿の 台（3×3。左上から）/ F 谷の おくの 霧
// f かまど / o なべ・つぼ / S たな / k 本だな / B ベッド / t つくえ / P 背くらべの 柱 / x おもちゃ箱 / u かさ立て / z 洗い場 / y ふみ台 / j ふきんの ほし場 / a エプロンの かべ / v はた織り / q かがみ
// w 井戸 / e 小さな かね / g 手紙の 箱 / s 村の 立て札 / K 大倉（外から 見た かべ）/ d 大倉の 戸 / A 屋台 / c 宝箱
export const TOWN14A = { w: 44, h: 44 };
export const TABLES14A = [{ x0: 17, x1: 18, y0: 8, y1: 25 }, { x0: 24, x1: 25, y0: 8, y1: 25 }]; // 長い 食卓 2つ
const HOUSES14A = [
  { id: 'pot', x: 3, y: 4, color: 'red' }, { id: 'kids', x: 33, y: 4, color: 'orange' },
  { id: 'book', x: 3, y: 13, color: 'green' }, { id: 'inn', x: 33, y: 13, color: 'clay' },
  { id: 'wash', x: 3, y: 22, color: 'brown' }, { id: 'cloth', x: 3, y: 31, color: 'orange' },
];
export const TOWN_POS14A = {
  arrive: { x: 20, y: 2 }, // 谷の 道から 来て 着く 所
  north: [{ x: 20, y: 0 }, { x: 21, y: 0 }, { x: 22, y: 0 }], // 北の 入口（ふむと 谷の 道へ）
  first: { x: 19, y: 3, w: 5, h: 1 }, // 入って すぐ（場面 2 の つづき。だれも いない 村）
  wet: { x: 18, y: 25 }, // ぬれた お皿（しらべると 場面 3）
  lamp: { x: 18, y: 23 }, // 食卓の ランプ（場面 3 の あと 灯る）
  child: { x: 16, y: 25 }, // ひとりの 子（食卓の 西）
  feast: { x: 19, y: 26, w: 5, h: 2 }, // 夜の 食卓（場面 6 の つづき。ボスの あと 切れた 時）
  feastSpot: { x: 20, y: 26 }, // 大倉から もどって 着く 所
  bowl: { x: 24, y: 24 }, // ふた付きの おわんの 席（第1幕の あと）
  big: { x: 20, y: 29 }, // 大皿の 台（3×3 の 左上）
  mist: [{ x: 20, y: 42 }, { x: 21, y: 42 }, { x: 22, y: 42 }], // 谷の おくの 霧（しらべられる）
  storeDoor: [{ x: 34, y: 31 }, { x: 35, y: 31 }], // 大倉の 戸
  storeBack: { x: 34, y: 33 }, // 大倉から 出て 着く 所
  gang: { boss: { x: 31, y: 35 }, mate: { x: 38, y: 35 }, cat: { x: 34, y: 37 } }, // ポケット団（屋台・荷物番）
  rat: { x: 28, y: 21 }, // ガブロク（中ボスの あと。食卓の そばの そうじ）
  plate: { x: 28, y: 6 }, // お皿の 持ち主さがしの 人（出会いクエスト。食卓の 北）
  cat2: { x: 28, y: 6 },
  roofs: [...HOUSES14A.map((h) => [h.x, h.y, 8, 6, h.color]), [29, 23, 13, 9, 'brown']],
};
export const TOWN_ROWS14A = (() => {
  const { w: W, h: H } = TOWN14A;
  const g = grid(W, H, '.');
  outline(g, 0, 0, W - 1, H - 1, 'T');
  outline(g, 1, 1, W - 2, H - 2, 'H');
  // 北の 入口 → まん中の 道 → 広場 → 南の 霧
  fill(g, 20, 0, 22, 41, '=');
  fill(g, 14, 5, 28, 28, ':');
  fill(g, 19, 27, 23, 33, ':');
  fill(g, 20, 41, 22, 43, 'F');
  // 横の 道（家へ・大倉へ）
  fill(g, 6, 10, 38, 11, '='); fill(g, 6, 19, 38, 20, '='); fill(g, 6, 28, 23, 28, '='); fill(g, 6, 29, 19, 29, '=');
  fill(g, 6, 37, 22, 38, '='); fill(g, 23, 33, 41, 38, '.'); fill(g, 23, 33, 38, 34, '=');
  fill(g, 14, 5, 28, 28, ':');
  // 長い 食卓（2マス はば × 18）と いす
  for (const t of TABLES14A) {
    fill(g, t.x0, t.y0, t.x1, t.y1, 'n');
    for (let y = t.y0; y <= t.y1; y++) { g[y][t.x0 - 1] = 'i'; g[y][t.x1 + 1] = 'i'; }
  }
  g[TOWN_POS14A.wet.y][TOWN_POS14A.wet.x] = 'N';
  g[TOWN_POS14A.child.y][TOWN_POS14A.child.x] = ':';
  // 大皿の 台
  fill(g, 20, 29, 22, 31, 'G');
  // 家（8×6。戸は 南の まん中）
  for (const h of HOUSES14A) {
    outline(g, h.x, h.y, h.x + 7, h.y + 5, 'W');
    fill(g, h.x + 1, h.y + 1, h.x + 6, h.y + 4, '_');
    g[h.y + 5][h.x + 3] = 'D'; g[h.y + 5][h.x + 4] = 'D';
  }
  // 1 なべの 家（かまど・大なべ 2・たな）
  put(g, [[4, 5]], 'f'); put(g, [[5, 5], [6, 5]], 'o'); put(g, [[9, 5]], 'S'); put(g, [[4, 8]], 't');
  // 2 子どもの 家（ベッド 2・背くらべの 柱・おもちゃ箱）
  put(g, [[34, 5], [35, 5]], 'B'); put(g, [[39, 5]], 'P'); put(g, [[39, 8]], 'x'); put(g, [[34, 8]], 't');
  // 3 本の 家（本だな・つくえ・こよみ・絵は かべ）
  put(g, [[4, 14], [5, 14]], 'k'); put(g, [[9, 14]], 't'); put(g, [[4, 17]], 'S');
  // 4 旅の 人の 家（ベッド 4・かさ立て）
  put(g, [[34, 14], [35, 14], [38, 14], [39, 14]], 'B'); put(g, [[39, 17]], 'u');
  // 5 洗い場の 家（洗い場・ふみ台・ふきん・たな）
  put(g, [[4, 23], [5, 23]], 'z'); put(g, [[4, 24]], 'y'); put(g, [[8, 23], [9, 23]], 'j'); put(g, [[4, 26]], 'S');
  // 6 布の 家（エプロンの かべ・はた織り・かがみ）
  put(g, [[4, 32], [5, 32], [6, 32]], 'a'); put(g, [[9, 32]], 'v'); put(g, [[9, 35]], 'q');
  // 大倉（南東。外から 見た かべ・戸）
  fill(g, 29, 23, 41, 31, 'K');
  put(g, [[34, 31], [35, 31]], 'd');
  fill(g, 33, 32, 36, 32, '=');
  // 屋台（大倉の 前）
  put(g, [[30, 35], [32, 35]], 'A');
  put(g, [[37, 35], [39, 35]], 'x');
  // 外の 物: 井戸・かね・手紙の 箱・立て札・花だん・宝箱
  put(g, [[12, 24]], 'w'); put(g, [[30, 7]], 'e'); put(g, [[13, 15]], 'g'); put(g, [[24, 3]], 's');
  put(g, [[13, 7], [13, 8], [13, 17], [13, 18], [29, 13], [29, 14], [29, 17], [14, 31], [15, 31], [16, 31], [14, 32], [15, 32], [16, 32], [26, 39], [27, 39], [28, 39]], ',');
  put(g, [[40, 21]], 'c');
  put(g, [[12, 3], [31, 3], [12, 34], [26, 36], [40, 38]], 'T');
  return toRows(g);
})();
export const HOUSE_POS14A = Object.fromEntries(HOUSES14A.map((h) => [h.id, h]));

// ───── 空っぽの 大倉（1〜3階）─────
// # かべ / . ゆか / x から の 木箱 / P 台（物を のせると とびらが 開く）/ D 閉じた とびら / < 上への 階段 / > 下への 階段 / E 外への 戸 / c 宝箱
// 2階: r ネズミの かじった 板かべ / 3階: ^ 屋根うらの かべ / _ 屋根うらの ゆか / p 太い はり / w 窓
// 1階（30×20）: 南の 戸 → 西の はしの 木の お皿 → 台 → 北の とびら → 階段
export const STORE1_ROWS14A = (() => {
  const g = grid(30, 20, '.');
  outline(g, 0, 0, 29, 19);
  fill(g, 1, 6, 28, 6, '#');
  put(g, [[14, 6], [15, 6]], 'D');
  put(g, [[14, 1], [15, 1]], '<');
  put(g, [[14, 19], [15, 19]], 'E');
  put(g, [[18, 8]], 'P');
  // から の 木箱の 山（2マス いじょうの 通り道を のこす）
  for (const [x0, y0, x1, y1] of [[4, 9, 7, 10], [10, 11, 11, 14], [4, 14, 6, 16], [20, 11, 23, 12], [20, 15, 21, 17], [25, 14, 26, 15], [5, 2, 8, 3], [21, 2, 24, 3]]) fill(g, x0, y0, x1, y1, 'x');
  put(g, [[1, 1], [28, 1], [28, 18]], 'c');
  return toRows(g);
})();
// 2階（30×22）: 南西の 階段 → くねくねの ネズミの 道 → 北西の チーズ → 台 → 東の とびら → 中ボス → 北東の 階段
export const STORE2_ROWS14A = (() => {
  const g = grid(30, 22, '.');
  outline(g, 0, 0, 29, 21);
  fill(g, 13, 1, 13, 20, '#');
  fill(g, 1, 7, 9, 7, 'r'); fill(g, 4, 14, 12, 14, 'r');
  put(g, [[13, 10], [13, 11]], 'D');
  put(g, [[11, 9]], 'P');
  put(g, [[1, 20], [2, 20]], '>');
  put(g, [[27, 1], [28, 1]], '<');
  for (const [x0, y0, x1, y1] of [[5, 3, 7, 4], [4, 10, 6, 11], [7, 17, 10, 18], [15, 3, 16, 5], [15, 16, 16, 18], [24, 15, 26, 16]]) fill(g, x0, y0, x1, y1, 'x');
  put(g, [[12, 1], [28, 20]], 'c');
  return toRows(g);
})();
// 3階 屋根うら（28×22）: 南西の 階段 → 東の はしの おわん → 台 → まん中の とびら → 屋根うらの 広間（ボス）
export const STORE3_ROWS14A = (() => {
  const g = grid(28, 22, '_');
  outline(g, 0, 0, 27, 21, '^');
  fill(g, 1, 12, 26, 12, '^');
  put(g, [[13, 12], [14, 12]], 'D');
  put(g, [[17, 14]], 'P');
  put(g, [[1, 20], [2, 20]], '>');
  put(g, [[13, 0], [14, 0], [6, 0], [21, 0]], 'w');
  put(g, [[7, 15], [7, 18], [20, 17], [5, 4], [22, 4], [5, 9], [22, 9]], 'p');
  fill(g, 11, 17, 13, 18, 'x');
  put(g, [[1, 14], [25, 2]], 'c');
  return toRows(g);
})();
export const STORE_ROWS14A = [STORE1_ROWS14A, STORE2_ROWS14A, STORE3_ROWS14A];
// 階ごとの 場所（up … 上への 階段・down … 下への 階段・arrive … 下から 来て 着く 所・back … 上から 来て 着く 所）
//   item … 台に のせる 物が ある 所 / stand … 台 / door … とびら / scene … 中ボス・ボスの 場面の マス / boss … その すがた
export const STORE_POS14A = [
  { up: cellsWith(STORE1_ROWS14A, '<'), down: [], out: cellsWith(STORE1_ROWS14A, 'E'), arrive: { x: 14, y: 18 }, back: { x: 14, y: 2 },
    item: { x: 2, y: 17 }, stand: { x: 18, y: 8 }, door: cellsWith(STORE1_ROWS14A, 'D') },
  { up: cellsWith(STORE2_ROWS14A, '<'), down: cellsWith(STORE2_ROWS14A, '>'), arrive: { x: 1, y: 19 }, back: { x: 27, y: 2 },
    item: { x: 2, y: 2 }, stand: { x: 11, y: 9 }, door: cellsWith(STORE2_ROWS14A, 'D'), scene: { x: 18, y: 1, w: 2, h: 20 }, boss: { x: 23, y: 10 } },
  { up: [], down: cellsWith(STORE3_ROWS14A, '>'), arrive: { x: 1, y: 19 }, back: { x: 1, y: 19 },
    item: { x: 25, y: 19 }, stand: { x: 17, y: 14 }, door: cellsWith(STORE3_ROWS14A, 'D'), scene: { x: 1, y: 8, w: 26, h: 1 }, boss: { x: 13, y: 3 } },
];
