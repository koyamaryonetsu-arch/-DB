// 第5部 第1章 第1幕「大きな足跡」（第150回 物語の 係）の マップの 形と 場所（maps/c15a.js・data/story-c15a.js・quests-c15a が 読む）
// ※ ネタバレ注意（docs/plan-part5.md）。字の 意味は それぞれの マップの はじめに
// きまり: 1マス はばの 道を 作らない（smooth）・PALM・TREE・UMBRELLA は 北 5〜7マスを かくすので、人や 調べる 物の すぐ 下（南）に 置かない
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
const put = (g, list, ch) => { for (const p of list) { const [x, y] = Array.isArray(p) ? p : [p.x, p.y]; g[y][x] = ch; } };
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;
function smooth(g, walk, wall) {
  const ok = (x, y) => walk.includes(g[y]?.[x]);
  for (let k = 0; k < 14; k++) {
    let n = 0;
    for (let y = 1; y < g.length - 1; y++) for (let x = 1; x < g[0].length - 1; x++) {
      if (!ok(x, y)) continue;
      const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
      if (N + S + E + W <= 1 || (N + S + E + W === 2 && (N || S) && (E || W) && !ok(x + (E ? 1 : -1), y + (S ? 1 : -1)))) { g[y][x] = wall; n++; }
    }
    if (!n) return;
  }
}

// ───── 遠い 海（60×40。西 … カモメ港 / 東 … はじまりの 海岸）─────
// % 深い 海 / ~ 海 / f 波 / . 白い 砂 / T 大シダ
export const SEA15A = { w: 60, h: 40 };
export const SEA_POS15A = {
  arrive: { x: 4, y: 20 }, // 港から 来て 着く 所
  chart: { x: 16, y: 0, w: 2, h: 40 }, // 海図の はし（場面 1）
  shadow: { x: 32, y: 0, w: 2, h: 40 }, // 島ほどの かげ（場面 1）
  shore: { x: 53, y: 0, w: 2, h: 40 }, // 海岸へ（ふむと 上陸）
  back: { x: 49, y: 20 }, // 海岸から 船で 出て 着く 所
};
export const SEA_ROWS15A = (() => {
  const { w: W, h: H } = SEA15A;
  const g = grid(W, H, '%');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const shore = 55 + Math.round(1.6 * Math.sin(y / 5));
    if (x >= shore + 2) g[y][x] = x >= shore + 3 && rnd(x, y) < 40 ? 'T' : '.';
    else if (x >= shore) g[y][x] = 'f';
    else if (x >= shore - 5) g[y][x] = '~';
  }
  return toRows(g);
})();

// ───── はじまりの 海岸（96×72）─────
// ~ 海 / f 波打ちぎわ / w ぬれた 砂 / . 白い 砂 / , 小さい 貝がら / i 小さな 足跡 / g 草 / * 花 / r 岸の 草 / F 大シダ / T 太い 木 / P ヤシ / U かさの 木 / R 岩 / C がけ
// v 川 / s とび石 / p 大足跡の 水たまり / m そのふち / t ふみ分け道 / d 流木（かざり）/ 2 ひっくり返った 貝 / B 大きな 巻き貝 / X 入れない 砂（どうくつの 塔の 下）/ b 大きな つぼみ / c 宝箱
export const BEACH15A = { w: 96, h: 72 };
// 大きな 足跡（海から 上がって、草の 海の 方へ。s … はば・rot … 向き〈0 が 上・右まわり。ラジアン〉）
export const PRINTS15A = [
  { x: 31, y: 30, s: 10, rot: 1.08 }, { x: 45, y: 20, s: 10, rot: 1.01 }, { x: 58, y: 23, s: 10, rot: 1.05 }, { x: 71, y: 13, s: 10, rot: 0.87 },
];
export const BEACH_POS15A = {
  arrive: { x: 18, y: 33 }, // 上陸した 所（船の となり）
  ship: { x: 12, y: 34 }, // とまって いる 船（話すと、カモメ港へ）
  land: { x: 21, y: 22, w: 3, h: 24 }, // 場面 2（砂はまを 上がる 時）
  view: { x: 31, y: 30 }, // 足跡の 水たまりの まん中
  // 野営地（たき火の まわり）
  fire: { x: 44, y: 41 }, tent: { x: 39, y: 37 }, tent2: { x: 47, y: 36 }, board: { x: 43, y: 37 }, nest: { x: 46, y: 43 }, stall: { x: 51, y: 39 }, crates: [{ x: 50, y: 42 }, { x: 53, y: 39 }],
  logs: [{ x: 42, y: 42 }, { x: 42, y: 41 }, { x: 45, y: 39 }], bath: { x: 38, y: 43 }, line: { x: 37, y: 40 }, drum: { x: 48, y: 44 }, ropes: [{ x: 38, y: 39 }, { x: 41, y: 39 }],
  campRect: { x: 35, y: 34, w: 21, h: 13 },
  sit: { x: 44, y: 43 }, // 夜の 場面で すわる 所
  people: { orca: { x: 40, y: 43 }, chizu: { x: 45, y: 37 }, musa: { x: 51, y: 41 }, koji: { x: 49, y: 40 }, nyanji: { x: 48, y: 40 } },
  // 火の 用意（まき 3・水 1）
  woods: [{ x: 27, y: 19 }, { x: 29, y: 46 }, { x: 55, y: 33 }], water: { x: 44, y: 50 },
  river: { x: 43, y: 48, w: 8, h: 2 }, // 川を 見つけた
  ford: { x0: 45, x1: 46 }, // とび石（2マス はば）
  // 貝がらの どうくつ（海岸の 南。大きな 巻き貝）
  tower: { x: 33, y: 65 }, caveDoor: [{ x: 33, y: 66 }, { x: 34, y: 66 }], caveBack: { x: 33, y: 68 }, caveFront: { x: 30, y: 67, w: 8, h: 2 },
  // 北東の はし（草の 海へ）
  north: [{ x: 82, y: 0 }, { x: 83, y: 0 }, { x: 84, y: 0 }, { x: 85, y: 0 }], northBack: { x: 83, y: 2 },
  finds: { flower1: { x: 64, y: 40 }, bug1: { x: 60, y: 56 }, fish1: { x: 33, y: 29 }, fish2: { x: 21, y: 55 }, bug3: { x: 40, y: 45 } },
};
export const BEACH_CHESTS15A = [[24, 9], [88, 30], [58, 64], [21, 66]];
export const BEACH_ROWS15A = (() => {
  const { w: W, h: H } = BEACH15A;
  const g = grid(W, H, '.');
  const coast = (y) => 17 + 2.6 * Math.sin(y / 8) + 1.3 * Math.sin(y / 3.1);
  const dune = (y) => 50 + 4 * Math.sin(y / 9 + 1) + 1.5 * Math.sin(y / 2.7);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = coast(y);
    if (x < c) g[y][x] = '~';
    else if (x < c + 1.4) g[y][x] = 'f';
    else if (x < c + 3.6) g[y][x] = 'w';
    else if (x > dune(y)) g[y][x] = 'g';
    else if (x > dune(y) - 2) g[y][x] = rnd(x, y) < 55 ? 'r' : '.';
  }
  // 北の はしの 大シダ・東の はし（北 … 大シダ / 南 … がけ）・岩の かど
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = coast(y);
    if (x < c) continue;
    if (y < 2.5 + 1.16 * Math.sin(x / 4 + 0.8)) g[y][x] = 'F';
    if (y < 3 && x < c + 3) g[y][x] = 'R';
    if (x >= 92.5 + 1.16 * Math.sin(y / 4 + 1.1)) g[y][x] = y < 41 ? 'F' : 'C';
  }
  // 南の はし: 東は がけ、巻き貝の 前は 砂はまと 波（2.5D で 手前の がけが 巻き貝を かくさない ように）
  for (let x = 20; x < W; x++) {
    if (x > 52) { const b = 69.1 + 1.2 * Math.sin(x / 4 + 0.2); for (let y = 67; y < H; y++) if (y >= b) g[y][x] = 'C'; continue; }
    const b = 69.4 + 0.5 * Math.sin(x / 5);
    for (let y = 69; y < H; y++) if (g[y][x] !== '~') g[y][x] = y < b ? 'w' : y < b + 1.2 ? 'f' : '~';
  }
  fill(g, 52, 69, 54, 71, 'R');
  // 草の 海へ つづく ふみ分け道（足跡の 向いて いる 方）
  const path = [[82.5, -1], [82.5, 9], [80, 14], [74, 20], [66, 26], [57.5, 34]];
  for (let i = 1; i < path.length; i++) for (let k = 0; k <= 40; k++) {
    const x = path[i - 1][0] + (path[i][0] - path[i - 1][0]) * k / 40, y = path[i - 1][1] + (path[i][1] - path[i - 1][1]) * k / 40;
    disc(g, x + 0.5, y + 0.5, 3.1, 2.3, 't', ['g', '.', 'r', 'F']);
  }
  // 草の 花・木・シダ、砂の 貝がら
  for (let y = 2; y < H; y++) for (let x = 0; x < W; x++) {
    const r = rnd(x, y);
    if (g[y][x] === 'g') g[y][x] = r < 7 ? '*' : r > 97 ? 'T' : r > 94 ? 'F' : 'g';
    else if (g[y][x] === '.' && r < 4) g[y][x] = ',';
  }
  // 川（西の 海へ）。まん中に とび石
  const mid = [[14, 57], [21, 57], [26, 56], [31, 54.5], [35, 53], [40, 52], [47, 51], [53, 50.5], [58, 48.4], [64, 46.4], [70, 47.2], [77, 48.8], [82, 48.2], [88, 47], [96, 45.8]];
  const river = (x) => { const i = Math.max(1, mid.findIndex((p) => p[0] >= x)), [a, b] = [mid[i - 1], mid[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
  for (let x = 17; x < W; x++) for (let y = 40; y < 62; y++) {
    const d = y + 0.5 - river(x);
    if (Math.abs(d) < 2.15) { if (x >= coast(y)) g[y][x] = 'v'; } else if (Math.abs(d) < 3.1 && x > 32 && '.,g*rTFC'.includes(g[y][x])) g[y][x] = 'r';
  }
  for (let y = 46; y < 56; y++) for (let x = BEACH_POS15A.ford.x0; x <= BEACH_POS15A.ford.x1; x++) if (g[y][x] === 'v') g[y][x] = 's'; else if (g[y][x] === 'r') g[y][x] = '.';
  // 大足跡の 水たまり（形は 絵の 方で 指 3本に。ここは 入れる 所）
  for (const p of PRINTS15A) { disc(g, p.x + 0.5, p.y + 0.5, 5.6, 4.4, '.', ['T', 'F', '*', 'r', ',']); disc(g, p.x + 0.5, p.y + 0.5, 4.6, 3.4, 'p'); }
  // 野営地（ひらけた 砂）と、巻き貝の 塔の まわり
  const C = BEACH_POS15A.campRect, D = BEACH_POS15A.tower;
  fill(g, C.x, C.y, C.x + C.w - 1, C.y + C.h - 1, '.');
  fill(g, D.x - 5, D.y - 7, D.x + 6, D.y + 3, '.'); fill(g, D.x - 4, D.y - 6, D.x + 5, D.y + 1, 'X');
  for (const d of BEACH_POS15A.caveDoor) g[d.y][d.x] = 'X';
  // 置く 物
  put(g, [[27, 11], [28, 11], [36, 13], [41, 31], [24, 49], [26, 53], [24, 62], [44, 62], [45, 62], [56, 60], [57, 60], [92, 9], [92, 10], [88, 19], [87, 20], [88, 20], [89, 20], [87, 21], [86, 67], [70, 60]], 'R');
  put(g, [[31, 13], [40, 34], [34, 48], [26, 60], [50, 57], [43, 58]], 'P');
  put(g, [[66, 34], [78, 30], [70, 56], [84, 58]], 'b');
  put(g, [[36, 25], [26, 52], [37, 49]], 'd');
  put(g, [[28, 39]], '2'); put(g, [[26, 14], [33, 40]], 'B');
  put(g, [[70, 38], [84, 40], [62, 55], [80, 64], [90, 26]], 'U');
  // 船から 上がった 所の 小さな 足跡（自分たちの 分だけ）
  put(g, [[16, 34], [17, 33], [18, 34], [19, 33], [20, 34]], 'i');
  for (const [x, y] of BEACH_CHESTS15A) g[y][x] = 'c';
  for (const p of [BEACH_POS15A.arrive, ...BEACH_POS15A.woods, BEACH_POS15A.water, BEACH_POS15A.finds.flower1, BEACH_POS15A.finds.bug1, BEACH_POS15A.northBack]) if (!'.,gtws*'.includes(g[p.y][p.x])) g[p.y][p.x] = '.';
  smooth(g, ['.', ',', 'g', '*', 'r', 't', 'p', 'm', 'w', 'f', 's', 'i', 'c'], 'R');
  return toRows(g);
})();
// ───── 草の 海の 入口（80×60。南 … 海岸 / まん中 … 首長の 通り道 / 北 … 見晴らしの 丘）─────
// K もっと 深い 草（かべ）/ t ふみ分け道 / a 背より 高い 草 / g 草 / * 花 / h 丘 / q 草原の 大足跡 / N 古い 骨 / U かさの 木 / b 大きな 花 / c 宝箱
export const GRASS15A = { w: 80, h: 60 };
export const HERD15A = {
  y: 31, x0: -26, x1: 106, dir: 'left',
  // ひとまわり ぶん ならんで 歩く（いつ 来ても、だれかが 頭の 上を 通って いる）
  list: [{ s: 0.86, off: 0, dy: 0 }, { s: 0.7, off: 19, dy: -0.4 }, { s: 0.3, off: 30, dy: 0.9 }, { s: 0.78, off: 43, dy: 0.2 }, { s: 0.72, off: 62, dy: -0.3 }, { s: 0.32, off: 73, dy: 0.8 }, { s: 0.84, off: 86, dy: 0.1 }, { s: 0.7, off: 106, dy: -0.3 }, { s: 0.28, off: 117, dy: 0.9 }],
};
export const GRASS_PRINTS15A = [{ x: 24, y: 28, s: 7, rot: 4.71, dry: true }, { x: 56, y: 34, s: 7, rot: 4.71, dry: true }];
export const GRASS_POS15A = {
  south: [{ x: 38, y: 59 }, { x: 39, y: 59 }, { x: 40, y: 59 }, { x: 41, y: 59 }], arrive: { x: 39, y: 57 },
  first: { x: 36, y: 54, w: 8, h: 1 }, // 入って すぐ
  edge: { x: 22, y: 36, w: 24, h: 1 }, // 通り道の 手前（群れが 見える）
  over: { x: 34, y: 25, w: 12, h: 1 }, // くぐりぬけた 所
  top: { x: 36, y: 8, w: 9, h: 5 }, // 見晴らしの 丘
  board: { x: 43, y: 8 }, // 丘の 立て札
  deep: [{ x: 39, y: 2 }, { x: 40, y: 2 }], // 北の 深い 草（続きは 次の 幕）
  // 相棒が 鼻で 教える 所（この 中に いる 間、to の 方を 向いて くんくん）
  sniff: [
    { x: 35, y: 46, w: 9, h: 7, to: { x: 28, y: 45 } }, { x: 24, y: 42, w: 8, h: 7, to: { x: 32, y: 39 } },
    { x: 34, y: 20, w: 11, h: 5, to: { x: 49, y: 21 } }, { x: 48, y: 13, w: 8, h: 7, to: { x: 45, y: 12 } },
  ],
  finds: { flower2: { x: 18, y: 19 }, flower3: { x: 30, y: 33 }, bug2: { x: 62, y: 29 } },
};
export const GRASS_CHESTS15A = [[14, 41], [57, 40], [17, 18], [65, 15]];
export const GRASS_ROWS15A = (() => {
  const { w: W, h: H } = GRASS15A, g = grid(W, H, 'K'), P = GRASS_POS15A;
  const line = (list, rx, ry, ch, only) => { for (let i = 1; i < list.length; i++) for (let k = 0; k <= 60; k++) disc(g, list[i - 1][0] + (list[i][0] - list[i - 1][0]) * k / 60, list[i - 1][1] + (list[i][1] - list[i - 1][1]) * k / 60, rx, ry, ch, only); };
  // ふみ分け道（まわりは かき分けて 通れる 草）: 南の 口 → 首長の 通り道 → 見晴らしの 丘。わき道の おくに 宝箱
  const roads = [
    [[40, 61], [40, 53], [33.6, 48.4], [27.6, 45.4], [28, 41.6], [33, 40], [37, 38], [40, 36]],
    [[40, 26], [40, 22], [30, 22], [24, 20.6], [18, 18.4]],
    [[40, 22], [50, 21.4], [52, 16.4], [47, 13]],
    [[52, 15.6], [60, 15.4], [65, 15.4]],
    [[40, 51], [49, 50.4], [55.6, 50.2], [57.4, 45], [57.4, 40.6]],
    [[33.6, 48.4], [24, 47.6], [15, 49], [14.4, 45], [14.4, 41.4]],
  ];
  for (const r of roads) line(r, 3, 2.6, 'a');
  // 首長の 通り道（短い 草。まん中を 北から 南へ ぬける）
  for (let x = 0; x < W; x++) { const t = 26.4 + 0.9 * Math.sin(x / 3.3) + 0.6 * Math.sin(x / 1.9), b = 36.2 + 0.6 * Math.sin(x / 4.1); for (let y = 20; y < 40; y++) if (y + 0.5 > t && y + 0.5 < b) g[y][x] = 'g'; }
  fill(g, 34, 25, 45, 30, 'g'); fill(g, 34, 34, 45, 37, 'g');
  // 丘（北は 深い 草へ）
  disc(g, 40.5, 10, 8.6, 6.4, 'h'); fill(g, 38, 1, 41, 4, 'a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && rnd(x, y) < 8) g[y][x] = '*';
  for (const r of roads) line(r, 1.02, 1.02, 't', ['a', 'g', '*']);
  // 相棒の 鼻の 出番: 道が 草に かくれる
  for (const r of P.sniff) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (g[y][x] === 't') g[y][x] = 'a';
  for (const p of GRASS_PRINTS15A) disc(g, p.x + 0.5, p.y + 0.5, 3, 2.4, 'q', ['g', '*', 'K']);
  put(g, [[17, 33], [67, 29]], 'N'); put(g, [[12, 30], [70, 34]], 'b');
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if (g[y][x] === 'K' && rnd(x, y) > 98) g[y][x] = 'U';
  for (const p of P.south) g[p.y][p.x] = 't';
  g[59][37] = 'a'; g[59][42] = 'a';
  put(g, GRASS_CHESTS15A, 'c');
  for (const p of Object.values(P.finds)) g[p.y][p.x] = p.y > 24 ? 'g' : 'a';
  smooth(g, ['a', 't', 'g', '*', 'h', 'q', 'c'], 'K');
  return toRows(g);
})();

// ───── 貝がらの どうくつ（1・2階 38×34 … うずまき / てっぺん 34×30）─────
// # 貝の かべ / . 貝の 床 / = うずの みぞ / o 光る 真珠 / k サンゴ / < 上へ / > 下へ / E 外へ / A たき火の あと / D 小さな 太鼓 / L 貝の ふた / I かべの 絵 / G ふたの 前の 太鼓 / : てっぺんの 床 / S 空 / W 貝の 笛の 口 / c 宝箱
// うず: まん中から t まわりした 所（t … まわった 数。外の 口が T_OUT）。1・2階は 同じ 形
const SP = { cx: 19, cy: 17, ax: 1.06, gap: 5.7 }, T_OUT = 2.5;
const spiralAt = (t, k = 0) => { const a = t * Math.PI * 2 - Math.PI / 2, r = t * SP.gap + k; return [SP.cx + Math.cos(a) * r * SP.ax, SP.cy + Math.sin(a) * r]; };
export const spiral15a = (t) => { const [x, y] = spiralAt(t); return { x: Math.floor(x), y: Math.floor(y) }; };
const SPIRAL = [
  '######################################',
  '######################################',
  '######################################',
  '######################################',
  '###############..........#############',
  '#############....======....###########',
  '###########...====....====...#########',
  '##########..===..........===..########',
  '#########..==...########...==..#######',
  '########..==..####....####...=..######',
  '#######..==..###.........###..=..#####',
  '#######..=..##...======...###.==..####',
  '#######.=..##..==......==..##..=..####',
  '######..=..##.==...##...==..##..=.####',
  '######..=.##..=..#..###..==.##..=..###',
  '######.==.##..=.#....###..=..##.=..###',
  '######.==.##..=........##.=..##..=.###',
  '######..=.##..=........##.=..##..=.###',
  '######..=.###.==....=..##.=..##..=.###',
  '######..=..##..======.###.=..##.==.###',
  '#######.==..##........##..=..##.=..###',
  '#######..==..###....###..==.##..=..###',
  '########..==..########..==..##..=.####',
  '#########..==..........==..##..=..####',
  '##########..===......===..###.==.#####',
  '###########....======....###.==..#####',
  '#############..........###..==..######',
  '#########################..==..#######',
  '######################....==..########',
  '##################.....===...#########',
  '#################..=====....##########',
  '#################.........############',
  '##################.....###############',
  '######################################',
];
const spiralGrid = () => SPIRAL.map((r) => [...r]);
// t の 所の 道から、外がわ（1）・内がわ（-1）の かべ
function wallNear(g, t, side) {
  for (let k = 0; k < 6; k += 0.25) { const [x, y] = spiralAt(t, side * k).map(Math.floor); if (g[y][x] === '#') return [x, y]; }
  return spiralAt(t).map(Math.floor);
}
function nearWalk(g, [px, py]) {
  let best = null;
  for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if ('.='.includes(g[y][x])) { const d = (x - px) ** 2 + (y - py) ** 2; if (!best || d < best.d) best = { d, x, y }; }
  return { x: best.x, y: best.y };
}
export const CAVE_POS15A = (() => {
  const out1 = spiral15a(T_OUT), mid = { x: SP.cx - 1, y: SP.cy - 1 };
  return [
    { // 1階（外の 口 → うずの まん中）
      out: [{ x: out1.x, y: out1.y }, { x: out1.x + 1, y: out1.y }], arrive: spiral15a(T_OUT - 0.035), up: [{ x: mid.x, y: mid.y }, { x: mid.x + 1, y: mid.y }], back: { x: SP.cx, y: SP.cy + 1 }, down: [],
    },
    { // 2階（まん中 → 外がわの 上への 口）
      down: [{ x: mid.x, y: mid.y }, { x: mid.x + 1, y: mid.y }], arrive: { x: SP.cx, y: SP.cy + 1 }, up: [{ x: out1.x, y: out1.y }, { x: out1.x + 1, y: out1.y }], back: spiral15a(T_OUT - 0.035),
      band: [1.78, 1.84], boss: spiral15a(1.95), before: spiral15a(1.72),
    },
    { // 3階（てっぺん）
      down: [{ x: 5, y: 26 }, { x: 5, y: 25 }], arrive: { x: 8, y: 26 }, up: [], lid: [{ x: 16, y: 18 }, { x: 17, y: 18 }], drum: { x: 13, y: 20 }, picture: { x: 13, y: 18 },
      scene: { x: 9, y: 13, w: 16, h: 2 }, boss: { x: 17, y: 8 }, horn: { x: 17, y: 3 }, stand: { x: 17, y: 11 }, iron: { x: 25, y: 11 },
    },
  ];
})();
// 場面の わく: うずの 道を 横に ふさぐ マス（t0〜t1 の あたり）
export const caveBand15a = (rows, [t0, t1]) => {
  const out = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => {
    if ('#okS'.includes(ch)) return;
    const dx = (x + 0.5 - SP.cx) / SP.ax, dy = y + 0.5 - SP.cy, r0 = Math.hypot(dx, dy) / SP.gap;
    let f = (Math.atan2(dy, dx) + Math.PI / 2) / (Math.PI * 2);
    if (f < 0) f += 1;
    const t = Math.round(r0 - f) + f;
    if (t >= t0 && t <= t1) out.push({ x, y });
  }));
  return out;
};
const pearls = (g, ts) => { for (const [t, side] of ts) { const [x, y] = wallNear(g, t, side); g[y][x] = 'o'; } };
export const CAVE_FINDS15A = { fish3: spiral15a(1.5), flower4: { x: 27, y: 9 } };
const CH1 = [], CH2 = [];
const chestAt = (g, t, side, list) => { const p = nearWalk(g, wallNear(g, t, side)); g[p.y][p.x] = 'c'; list.push([p.x, p.y]); };
export const CAVE_ROWS15A = [
  (() => {
    const g = spiralGrid(), P = CAVE_POS15A[0];
    pearls(g, [[2.42, -1], [2.1, 1], [1.8, -1], [1.45, 1], [1.12, -1], [0.75, 1]]);
    chestAt(g, 2.0, 1, CH1); chestAt(g, 1.3, 1, CH1);
    for (const p of P.out) g[p.y][p.x] = 'E';
    for (const p of P.up) g[p.y][p.x] = '<';
    return toRows(g);
  })(),
  (() => {
    const g = spiralGrid(), P = CAVE_POS15A[1];
    put(g, [[22, 14], [25, 25], [12, 18], [11, 19], [23, 3], [28, 23]], 'o');
    for (const p of [[28, 16], [34, 21]]) { g[p[1]][p[0]] = 'c'; CH2.push(p); }
    for (const p of P.up) g[p.y][p.x] = '<';
    for (const p of P.down) g[p.y][p.x] = '>';
    P.ash = { x: 20, y: 9 }; g[P.ash.y][P.ash.x] = 'A';
    P.drum = { x: 15, y: 11 }; g[P.drum.y][P.drum.x] = 'D';
    return toRows(g);
  })(),
  (() => {
    const g = grid(34, 30, '#'), P = CAVE_POS15A[2];
    fill(g, 5, 19, 24, 27, '.'); fill(g, 20, 19, 28, 24, '.'); disc(g, 14, 23.5, 5, 1, '=');
    // てっぺん（まるい 床。まわりは 空）
    fill(g, 1, 1, 32, 16, 'S');
    disc(g, 17.5, 9.5, 13.5, 7.2, ':'); fill(g, 14, 14, 20, 17, ':'); fill(g, 0, 17, 33, 17, '#'); fill(g, 16, 17, 17, 17, ':');
    for (const p of P.lid) g[p.y][p.x] = 'L';
    g[P.drum.y][P.drum.x] = 'G'; g[P.picture.y][P.picture.x] = 'I'; g[P.horn.y][P.horn.x] = 'W';
    for (const p of P.down) g[p.y][p.x] = '>';
    put(g, [[9, 18], [22, 18], [26, 18]], 'o'); put(g, [[28, 19], [5, 19], [24, 27], [28, 24]], 'k');
    put(g, [[26, 22], [9, 6]], 'c');
    smooth(g, ['.', '=', ':', '>', 'c'], '#');
    for (let y = 0; y < 17; y++) for (let x = 0; x < 34; x++) if (g[y][x] === '#') g[y][x] = 'S';
    return toRows(g);
  })(),
];
export const CAVE_CHESTS15A = [CH1, CH2, [[9, 6], [26, 22]]];
