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
  stands: [{ x: 23, y: 39, k: 'water' }, { x: 25, y: 39, k: 'bread' }, { x: 30, y: 39, k: 'lamp' }, { x: 32, y: 39, k: 'wind' }],
  path: [{ x: 27, y: 42 }, { x: 28, y: 42 }, { x: 27, y: 43 }, { x: 28, y: 43 }], // 霧が 晴れて 通れる 所
  out: [{ x: 27, y: 43 }, { x: 28, y: 43 }], // ふむと 谷の 道へ
  back: { x: 27, y: 40 }, // 谷の 道から もどって 着く 所
};

// ───── 谷の 道（40×44。北 … 湖の 南の 岸 / 南 … 谷の 村）─────
// M 岩の かべ / F 白い 霧（入れない）/ ~ うすい 霧（歩ける）/ . 草 / , 花 / " のびた 麦 / = 古い 石の 道 / m 石の 道しるべ（しらべる）/ p 四つの うでの 道しるべ / b 四つ ならんだ 石の いす / c 宝箱
export const ROAD14A = { w: 40, h: 44 };
export const ROAD_POS14A = {
  arrive: { x: 19, y: 2 }, // 湖から 来て 着く 所
  north: [{ x: 19, y: 0 }, { x: 20, y: 0 }], // 北の はし（ふむと 湖の 南の 岸へ）
  south: [{ x: 19, y: 43 }, { x: 20, y: 43 }], // 南の はし（ふむと 谷の 村へ）
  townBack: { x: 19, y: 41 }, // 村から もどって 着く 所
  // 石の 道しるべ（北から 南へ 1〜4）
  miles: [{ x: 17, y: 5 }, { x: 7, y: 19 }, { x: 31, y: 28 }, { x: 17, y: 39 }],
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
  // 霧（谷の ふちは 白い 霧の 海）
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'M') g[y][x] = 'F';
  // 花と 草（南へ 行くほど 花が ふえる）
  for (let y = 3; y < H - 1; y++) for (let x = 2; x < W - 2; x++) {
    if (g[y][x] !== '.') continue;
    const h = (x * 37 + y * 101 + x * y * 13) % 97;
    if (h < 5 + Math.floor(y / 2)) g[y][x] = ','; else if (h > 88) g[y][x] = '"';
  }
  // 霧の きわは、足もとに うすい 霧（歩ける）
  const fog = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] === 'F');
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] !== 'F' && g[y][x] !== 'M' && g[y][x] !== '=' && fog(x, y)) g[y][x] = '~';
  const P = ROAD_POS14A;
  put(g, P.miles.map((p) => [p.x, p.y]), 'm');
  put(g, [[P.post.x, P.post.y]], 'p');
  put(g, P.bench.map((p) => [p.x, p.y]), 'b');
  put(g, [[34, 12], [4, 26], [36, 35]], 'c');
  return toRows(g);
})();

// ───── 谷の 村 ナカツ（44×42）─────
// T 木 / H いけがき / . 草 / , 花 / : 石だたみ / @ 四つの 色の 石だたみ / = 古い 石の 道 / W 家の かべ / X 家の まど / _ ゆか / D 戸
// < - > 長い 食卓（左はし・まん中・右はし）/ N ぬれた お皿の 席 / i 長い いす / G 大皿の 台（2×2）/ F 谷の おくの 霧
// f かまど / o なべ・つぼ / S たな / k 本だな / B ベッド / t つくえ / P 背くらべの 柱 / x おもちゃ箱 / u かさ立て / z 洗い場 / y ふみ台 / a エプロンの かべ / v はた織り / q かがみ
// h お皿の 山 / j ほした ふきん / * 花だん / w 井戸 / e 小さな かね / g 手紙の 箱 / s 村の 立て札 / K 大倉（外から 見た かべ）/ d 大倉の 戸 / A 屋台 / b 荷物の 箱 / c 宝箱
export const TOWN14A = { w: 44, h: 42 };
// 長い 食卓 2つ（横に 12マスと 14マス。間に 大皿の 空の 台。南北に 長い いす）… C班の 見本（第140回）と 同じ
export const TABLES14A = [{ y: 13, x0: 16, x1: 27 }, { y: 20, x0: 15, x1: 28 }];
const HOUSES14A = [
  { id: 'pot', x: 4, y: 4, color: 'teal' }, { id: 'kids', x: 18, y: 4, color: 'orange' }, { id: 'book', x: 32, y: 4, color: 'green' },
  { id: 'inn', x: 2, y: 13, color: 'orange' }, { id: 'wash', x: 2, y: 22, color: 'green' }, { id: 'cloth', x: 2, y: 31, color: 'teal' },
];
export const TOWN_POS14A = {
  arrive: { x: 14, y: 2 }, // 谷の 道から 来て 着く 所（北の 家と 家の 間）
  north: [{ x: 14, y: 0 }, { x: 15, y: 0 }], // 北の 入口（ふむと 谷の 道へ）
  first: { x: 12, y: 4, w: 6, h: 1 }, // 入って すぐ（場面 2 の つづき。だれも いない 村）
  wet: { x: 21, y: 20 }, // ぬれた お皿（南の 食卓の まん中。しらべると 場面 3）
  lamp: { x: 20, y: 20 }, // 食卓の ランプ（場面 3 の あと 灯る）
  child: { x: 21, y: 17 }, // ひとりの 子（大皿の 台の 前。食卓の 北）
  feast: { x: 10, y: 24, w: 21, h: 1 }, // 夜の 食卓（場面 6 の つづき。ボスの あと 切れた 時。大倉から 北へ 行く 道の はば）
  seat: { x: 21, y: 19 }, // 夜の 食卓の、子の 席（食卓の 北がわの まん中。第1幕の あとは たたんだ エプロン）
  feastSpot: { x: 21, y: 21 }, // 大倉から もどって 着く 所（食卓の 南がわ）
  bowl: { x: 25, y: 20 }, // ふた付きの おわんの 席（第1幕の あと）
  big: { x: 21, y: 15 }, // 大皿の 台（2×2 の 左上。食卓と 食卓の 間）
  mist: [{ x: 21, y: 39 }, { x: 22, y: 39 }], // 谷の おくの 霧（しらべられる）
  storeDoor: [{ x: 36, y: 25 }, { x: 37, y: 25 }], // 大倉の 戸
  storeBack: { x: 36, y: 27 }, // 大倉から 出て 着く 所
  gang: { boss: { x: 33, y: 29 }, mate: { x: 40, y: 29 } }, // ポケット団（屋台・荷物番。ニャンジは 食卓の 北 … 出会いクエスト a6 の 人）
  rat: { x: 26, y: 17 }, // ガブロク（中ボスの あと。食卓の あいだの そうじ）
  plate: { x: 28, y: 10 }, // お皿の 持ち主さがしの 人（出会いクエスト。食卓の 北）
  roofs: [...HOUSES14A.map((h) => [h.x, h.y, 8, 6, h.color]), [31, 16, 11, 10, 'brown']],
};
// 食卓の 文の 番号（0〜17）: 北の 食卓 … 北がわ 4・南がわ 4 / 南の 食卓 … 北がわ 5・南がわ 5（いすの 方から しらべる）
export function seatIndex14a(x, y) {
  const [A, B] = TABLES14A;
  if (y <= A.y + 1) return (y > A.y ? 4 : 0) + Math.min(3, Math.floor((x - A.x0) / 3));
  return (y > B.y ? 13 : 8) + Math.min(4, Math.floor((x - B.x0) / 3));
}
export const TOWN_ROWS14A = (() => {
  const { w: W, h: H } = TOWN14A;
  const g = grid(W, H, '.');
  outline(g, 0, 0, W - 1, H - 1, 'T');
  outline(g, 1, 1, W - 2, H - 2, 'H');
  // 北の 入口 → 広場 → 南の 霧
  fill(g, 14, 0, 15, 9, '=');
  fill(g, 21, 26, 22, 38, '='); fill(g, 21, 39, 22, 41, 'F');
  fill(g, 10, 10, 30, 25, ':'); fill(g, 5, 10, 38, 11, ':');
  // 家への 道・大倉への 道
  fill(g, 5, 28, 20, 29, '='); fill(g, 5, 37, 20, 38, '='); fill(g, 5, 19, 9, 20, '=');
  fill(g, 23, 27, 40, 28, '='); fill(g, 36, 26, 37, 26, '=');
  // 長い 食卓と いす（ぬれた お皿の 前と うしろは あける）
  const P = TOWN_POS14A;
  for (const t of TABLES14A) {
    fill(g, t.x0, t.y, t.x1, t.y, '-');
    g[t.y][t.x0] = '<'; g[t.y][t.x1] = '>';
    for (let x = t.x0 + 1; x < t.x1; x++) if (!(t.y === P.wet.y && x >= 20 && x <= 22)) { g[t.y - 1][x] = 'i'; g[t.y + 1][x] = 'i'; }
  }
  g[P.wet.y][P.wet.x] = 'N';
  // 大皿の 台（まわりは 四つの 色の 石だたみ）
  fill(g, P.big.x, P.big.y, P.big.x + 1, P.big.y + 1, 'G');
  for (const [x, y] of [[20, 15], [23, 15], [20, 16], [23, 16]]) g[y][x] = '@';
  // 家（8×6。戸は 南の まん中。まどは 戸の 両わき）
  for (const h of HOUSES14A) {
    outline(g, h.x, h.y, h.x + 7, h.y + 5, 'W');
    fill(g, h.x + 1, h.y + 1, h.x + 6, h.y + 4, '_');
    g[h.y + 5][h.x + 3] = 'D'; g[h.y + 5][h.x + 4] = 'D';
    g[h.y + 5][h.x + 1] = 'X'; g[h.y + 5][h.x + 6] = 'X';
  }
  // 家の 中（[家, よこ, たて, 文字]。左上の かべから）
  const at = Object.fromEntries(HOUSES14A.map((h) => [h.id, h]));
  for (const [id, dx, dy, ch] of [
    ['pot', 1, 1, 'f'], ['pot', 2, 1, 'o'], ['pot', 3, 1, 'o'], ['pot', 6, 1, 'S'], ['pot', 1, 4, 'h'], // なべの 家
    ['kids', 1, 1, 'B'], ['kids', 2, 1, 'B'], ['kids', 6, 1, 'P'], ['kids', 6, 4, 'x'], ['kids', 1, 4, 't'], // 子どもの 家
    ['book', 1, 1, 'k'], ['book', 2, 1, 'k'], ['book', 6, 1, 't'], ['book', 1, 4, 'S'], // 本の 家（こよみと 絵は かべ）
    ['inn', 1, 1, 'B'], ['inn', 2, 1, 'B'], ['inn', 5, 1, 'B'], ['inn', 6, 1, 'B'], ['inn', 6, 4, 'u'], // 旅の 人の 家
    ['wash', 1, 1, 'z'], ['wash', 2, 1, 'z'], ['wash', 1, 2, 'y'], ['wash', 5, 1, 'S'], ['wash', 6, 1, 'S'], ['wash', 6, 4, 't'], // 洗い場の 家
    ['cloth', 1, 0, 'a'], ['cloth', 2, 0, 'a'], ['cloth', 3, 0, 'a'], ['cloth', 6, 1, 'v'], ['cloth', 6, 4, 'q'], // 布の 家
  ]) g[at[id].y + dy][at[id].x + dx] = ch;
  // 大倉（東。外から 見た かべ・戸）
  fill(g, 31, 16, 41, 25, 'K');
  put(g, [[36, 25], [37, 25]], 'd');
  // 屋台（大倉の 前）
  put(g, [[32, 29], [34, 29]], 'A'); put(g, [[39, 29], [41, 29]], 'b');
  // 外の 物: 井戸・かね・手紙の 箱・立て札・ふきん・お皿の 山・花だん・宝箱・木
  put(g, [[13, 27]], 'w'); put(g, [[29, 10]], 'e'); put(g, [[17, 10]], 'g'); put(g, [[17, 2]], 's'); put(g, [[14, 33]], 'j');
  put(g, [[12, 9], [31, 9], [30, 25], [10, 25]], 'h');
  put(g, [[12, 8], [13, 8], [16, 9], [17, 9], [26, 9], [27, 9], [28, 9], [29, 9], [30, 9], [16, 27], [17, 27], [18, 27], [25, 30], [26, 30], [27, 30], [17, 34], [18, 34], [19, 34], [33, 13], [34, 13], [35, 13]], '*');
  put(g, [[40, 13]], 'c');
  put(g, [[12, 35], [27, 36], [34, 36], [39, 34], [16, 36], [30, 33], [24, 34]], 'T');
  for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (g[y][x] === '.' && (x * 31 + y * 57 + x * y * 7) % 11 === 0) g[y][x] = ',';
  return toRows(g);
})();
export const HOUSE_POS14A = Object.fromEntries(HOUSES14A.map((h) => [h.id, h]));

// ───── 空っぽの 大倉（1〜3階）─────
// # かべ / . ゆか / s わらの ちらばった ゆか / x から の 木箱 / X 高く つんだ 木箱 / b つぶれた 麦ぶくろ / o 空の たる / P 台（物を のせると とびらが 開く）/ D 閉じた とびら / < 上への 階段 / > 下への 階段 / E 外への 戸 / c 宝箱
// 2階: r ネズミの あなの ある かべ / 3階: ^ 屋根うらの かべ / _ 屋根うらの ゆか / m 月明かりの ゆか / p 太い はり / w 丸い まど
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
  fill(g, 4, 9, 4, 10, 'X'); fill(g, 10, 11, 11, 12, 'X'); fill(g, 22, 11, 23, 12, 'b'); fill(g, 25, 14, 26, 15, 'o'); fill(g, 4, 16, 6, 16, 'b'); fill(g, 5, 2, 6, 3, 'X'); fill(g, 23, 2, 24, 3, 'o');
  put(g, [[9, 9], [12, 15], [18, 12], [24, 9], [7, 14], [17, 16], [12, 3], [18, 4], [3, 12]], 's');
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
  fill(g, 6, 3, 7, 4, 'b'); fill(g, 4, 10, 4, 11, 'o'); fill(g, 9, 17, 10, 18, 'X'); fill(g, 15, 3, 16, 3, 'X'); fill(g, 24, 15, 26, 15, 'b'); fill(g, 15, 18, 16, 18, 'o');
  put(g, [[3, 5], [9, 5], [8, 10], [2, 12], [11, 17], [4, 19], [22, 6], [26, 8], [20, 14], [21, 18], [25, 12]], 's');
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
  for (const [x0, x1] of [[13, 14], [6, 6], [21, 21]]) fill(g, x0, 1, x1, 2, 'm');
  put(g, [[7, 15], [7, 18], [20, 17], [5, 4], [22, 4], [5, 9], [22, 9]], 'p');
  fill(g, 11, 17, 13, 18, 'x'); fill(g, 13, 17, 13, 18, 'b');
  put(g, [[1, 13], [26, 1]], 'c');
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
