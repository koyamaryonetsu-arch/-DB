// 第5部 第1章 第3幕「ドンドコ村」（第153回）の マップの 形（maps/c15c.js が 読む）※ ネタバレ注意（docs/plan-part5.md の 6）
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
const put = (g, list, ch) => { for (const p of list) { const [x, y] = Array.isArray(p) ? p : [p.x, p.y]; g[y][x] = ch; } };
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const big = (g, x, y, w, h, ch) => { fill(g, x, y, x + w - 1, y + h - 1, 'F'); g[y][x] = ch; }; // 2マス以上の 物（絵は 左上・のこりは 足もと）
const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;
export { grid, toRows, fill, put, disc, big, rnd };

// ───── 太鼓の 村（50×56）─────
// 北（y 0〜22）木の 上: c 葉 / d 板の 床 / = よこの つり橋 / | たての つり橋 / H はしご
// 南（y 23〜55）木の 下: W しげみ / m こけ / * 花の こけ / e 土 / r 根の 道 / T 木 / B 大きな 葉 / O 花 / w 水 / p 板 / D 大太鼓 / S 太鼓の 列 / t 食卓 / P なべ / 1 2 3 家 / G 畑 / b かご / i 合図の 札 / L 明かり / o くい / F 足もと / k 宝箱
export const VIL15C = { w: 50, h: 56 };
export const VIL_POS15C = {
  south: [23, 24, 25, 26].map((x) => ({ x, y: 55 })), arrive: { x: 24, y: 53 },
  east: [38, 39, 40].map((y) => ({ x: 49, y })), eastIn: { x: 46, y: 39 },
  tree: { x: 25, y: 31 }, // 村の まん中の 大木（根もと）
  ladders: [{ low: { x: 18, y: 32 }, up: { x: 11, y: 21 } }, { low: { x: 32, y: 32 }, up: { x: 38, y: 21 } }],
  decks: { west: { x: 11, y: 16 }, mid: { x: 24, y: 8 }, east: { x: 38, y: 16 } },
  drum: { x: 24, y: 38 }, // 大太鼓（3×2 の 左上）
  tables: [{ x: 16, y: 36 }, { x: 16, y: 41 }, { x: 31, y: 36 }, { x: 31, y: 41 }],
  pot: { x: 25, y: 44 },
  // 合図を おぼえる 所（先生の 立つ マス・絵の 札 3まいの マス）
  sig: {
    1: { x: 22, y: 49, stands: [{ x: 23, y: 51 }, { x: 25, y: 51 }, { x: 27, y: 50 }] },
    2: { x: 36, y: 39, stands: [{ x: 34, y: 41 }, { x: 36, y: 41 }, { x: 38, y: 41 }] },
    3: { x: 41, y: 15, stands: [{ x: 38, y: 13 }, { x: 38, y: 16 }, { x: 40, y: 18 }] },
    4: { x: 33, y: 17, stands: [{ x: 34, y: 15 }, { x: 35, y: 19 }, { x: 37, y: 19 }] },
    5: { x: 27, y: 45, stands: [{ x: 23, y: 46 }, { x: 25, y: 47 }, { x: 28, y: 47 }] },
  },
  fruits: [{ x: 33, y: 38 }, { x: 38, y: 37 }, { x: 34, y: 43 }, { x: 39, y: 42 }], // 転がった 木の 実
  hide: [{ x: 19, y: 34 }, { x: 12, y: 15 }, { x: 24, y: 8 }, { x: 41, y: 15 }], // ドコが 走って いく 所（下 → 西の 床 → 北の 床 → 東の 床）
  bridge: { x0: 18, x1: 31, y: 17, mid: 25 }, // 長い つり橋
};
export const VIL_ROWS15C = (() => {
  const { w: W, h: H } = VIL15C, g = grid(W, H, 'W'), P = VIL_POS15C, D = P.decks;
  fill(g, 0, 0, W - 1, 22, 'c');
  disc(g, D.west.x + 0.5, D.west.y + 0.5, 6.6, 3.9, 'd'); disc(g, D.east.x + 0.5, D.east.y + 0.5, 6.6, 3.9, 'd'); disc(g, D.mid.x + 0.5, D.mid.y + 0.5, 6.4, 3.9, 'd');
  fill(g, P.bridge.x0, P.bridge.y, P.bridge.x1, P.bridge.y, '=');
  for (const x of [D.west.x, D.east.x]) { fill(g, x, 9, x, 12, '|'); g[8][x] = 'd'; }
  fill(g, D.west.x + 1, 8, 17, 8, '='); fill(g, 31, 8, D.east.x - 1, 8, '=');
  for (const l of P.ladders) { g[20][l.up.x] = 'd'; g[l.up.y][l.up.x] = 'H'; }
  // 木の 下
  disc(g, 25, 40.5, 19, 11.5, 'm'); disc(g, 25, 40.5, 13, 7.6, 'e'); fill(g, 21, 47, 28, 55, 'm'); fill(g, 23, 46, 26, 55, 'r'); fill(g, 38, 37, 49, 41, 'm'); fill(g, 37, 38, 49, 40, 'r');
  disc(g, 25, 33, 9, 3.4, 'r', ['m', 'W', 'e']);
  for (const l of P.ladders) { fill(g, l.low.x - 1, l.low.y, l.low.x + 1, l.low.y + 2, 'r'); g[l.low.y][l.low.x] = 'H'; }
  fill(g, 22, 29, 28, 31, 'F'); // 大木の みき
  big(g, P.drum.x, P.drum.y, 3, 2, 'D'); for (const t of P.tables) big(g, t.x, t.y, 3, 1, 't'); g[P.pot.y][P.pot.x] = 'P';
  big(g, 9, 34, 3, 2, '1'); big(g, 38, 34, 3, 2, '2'); big(g, 8, 42, 3, 2, '3'); big(g, 12, 47, 3, 2, '1'); // 家
  big(g, 7, 13, 3, 2, '2'); big(g, 40, 12, 3, 2, '3'); // 木の 上の 家
  disc(g, 36, 48.4, 4.2, 1.7, 'w'); fill(g, 35, 45, 35, 46, 'p');
  fill(g, 38, 37, 38, 37, 'm'); put(g, [[13, 38], [13, 39], [14, 38], [14, 39]], 'G');
  put(g, [[21, 38], [29, 38]], 'S'); put(g, [[14, 36], [36, 36], [20, 45], [30, 45], [21, 50], [28, 52], [44, 36], [8, 17], [21, 6], [28, 6], [42, 18]], 'L');
  put(g, [[37, 36], [13, 43], [27, 6]], 'b'); put(g, [[29, 49]], 'i');
  for (let y = 24; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    if (g[y][x] === 'm') { const r = rnd(x, y), rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => g[y + b][x + a] === 'W').length; if (rim >= 2 && r < 60) g[y][x] = r < 24 ? 'B' : r < 36 ? 'O' : 'm'; else if (r > 82) g[y][x] = '*'; }
  }
  return toRows(g);
})();

// ───── 船の 入江（64×44。夜）─────
// a すな / n ぬれた すな / ~ 海 / W しげみ / p さんばし / A おり（2×2）/ Q つんだ たる（2×1）/ q たる / x 荷物 / l 灯りの 台 / y いかり / R はり紙 / F 足もと
export const COVE15C = { w: 64, h: 44 };
export const COVE_POS15C = {
  arrive: { x: 4, y: 20 }, west: [19, 20, 21].map((y) => ({ x: 0, y })),
  cages: [{ x: 15, y: 9 }, { x: 22, y: 29 }, { x: 33, y: 11 }, { x: 41, y: 27 }, { x: 54, y: 14 }], // 2×2 の 左上
  hides: [[11, 15], [17, 21], [25, 16], [24, 24], [31, 20], [36, 25], [39, 16], [46, 20], [49, 27], [28, 10], [48, 12]], // つんだ たる（この 南がわの かげに かくれる）
  ship: { x: 54, y: 41 },
  // 見はりの 灯り: base … 台（2マス 北の 上から てらす）・path … まわる 道（おりの 前を かならず 通る）。さいごの 2つは 真ん中の 道を 行ったり 来たり
  lamps: [
    { base: [15, 16], path: [[10, 12], [21, 12], [21, 18], [10, 18]], v: 2.5, r: 2.5 },
    { base: [22, 27], path: [[17, 26], [28, 26], [28, 32], [18, 32]], v: 2.5, r: 2.5 },
    { base: [33, 17], path: [[28, 14], [39, 14], [39, 19], [28, 19]], v: 2.7, r: 2.5 },
    { base: [41, 21], path: [[36, 24], [48, 24], [48, 30], [37, 30]], v: 2.8, r: 2.6 },
    { base: [52, 9], path: [[46, 12], [58, 12], [58, 17], [46, 17]], v: 3, r: 2.6 },
    { base: [15, 16], path: [[12, 22], [32, 22]], v: 3, r: 2.4 },
    { base: [41, 21], path: [[52, 21], [34, 21]], v: 3.2, r: 2.4 },
  ],
};
export const COVE_ROWS15C = (() => {
  const { w: W, h: H } = COVE15C, g = grid(W, H, 'W'), P = COVE_POS15C;
  disc(g, 32, 20, 29, 15.5, 'a'); fill(g, 0, 18, 8, 22, 'a');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const d = y - (33.5 + Math.sin(x / 5) * 1.3 - Math.max(0, x - 44) * 0.12); if (x > 5 && d > 0) g[y][x] = d > 1.4 ? '~' : 'n'; }
  fill(g, 0, 33, 6, H - 1, 'W');
  fill(g, 44, 31, 46, 38, 'p');
  for (const c of P.cages) big(g, c.x, c.y, 2, 2, 'A'); for (const [x, y] of P.hides) big(g, x, y, 2, 1, 'Q');
  put(g, [[13, 25], [20, 16], [34, 28], [52, 22], [43, 13], [8, 24]], 'q'); put(g, [[18, 9], [36, 11], [52, 13], [25, 30], [44, 27], [30, 24]], 'x'); put(g, [[15, 16], [22, 27], [33, 17], [41, 21], [52, 9]], 'l'); put(g, [[48, 31]], 'y'); put(g, [[7, 17], [39, 10]], 'R');
  return toRows(g);
})();

// ───── 密林（60×64）─────
// W しげみ / m こけ / * 花 / r 根の 道 / T 木 / B 大きな 葉 / O 花 / C がけ / w 川 / v つる / f 乗れる 花 / R はり紙 / b 食べ物の わな / k 宝箱
export const JUN15C = { w: 60, h: 64 };
export const JUN_POS15C = {
  west: [49, 50, 51].map((y) => ({ x: 0, y })), arrive: { x: 3, y: 50 }, north: [34, 35, 36, 37].map((x) => ({ x, y: 0 })), northIn: { x: 35, y: 3 },
  // つる: 川の 両がわ（a … 南/西・b … 北/東。立つ マス）
  vines: [{ a: { x: 20, y: 50, vx: 21 }, b: { x: 27, y: 50, vx: 26 }, dir: 'h' }, { a: { x: 29, y: 23, vy: 22 }, b: { x: 29, y: 14, vy: 15 }, dir: 'v' }],
  // 乗れる 花: to … 向きと 行き先（左・上・右）。name … 札の 言葉
  blooms: [
    { x: 38, y: 44, to: [['left', 14, 30, '宝の岩'], ['up', 38, 32, 'がけの上'], ['right', 53, 34, '宝の岩']] },
    { x: 14, y: 28, to: [['right', 30, 50, '川の向こう']] }, { x: 53, y: 32, to: [['left', 42, 47, 'がけの下']] },
    { x: 33, y: 33, to: [['down', 34, 46, 'がけの下']] },
    { x: 44, y: 26, to: [['up', 43, 13, '川の向こう'], ['right', 55, 18, '宝の岩'], ['left', 16, 15, '宝の岩']] },
    { x: 55, y: 16, to: [['left', 46, 12, '川の向こう']] }, { x: 16, y: 13, to: [['right', 28, 11, '川の向こう']] },
  ],
  clues: [{ x: 13, y: 45 }, { x: 42, y: 52 }, { x: 37, y: 27 }], // 手がかり: はり紙・甘い 団子・引きずった あと
  scene: { x: 32, y: 6, w: 8, h: 1 },
};
export const JUN_CHESTS15C = [[13, 31], [52, 35], [56, 19], [15, 16], [8, 57]];
export const JUN_ROWS15C = (() => {
  const { w: W, h: H } = JUN15C, g = grid(W, H, 'W'), P = JUN_POS15C;
  disc(g, 10.5, 50.5, 9.6, 8.6, 'm'); fill(g, 0, 48, 6, 52, 'm'); disc(g, 38, 50, 12, 8.6, 'm'); disc(g, 37, 28, 11.6, 6.4, 'm'); disc(g, 37, 11, 12, 5.4, 'm'); fill(g, 32, 0, 39, 8, 'm');
  fill(g, 17, 48, 21, 53, 'm'); fill(g, 26, 48, 29, 53, 'm'); fill(g, 27, 22, 31, 25, 'm'); fill(g, 27, 12, 31, 14, 'm');
  // 宝の 岩（花で とぶ 所。まわりは がけ）
  for (const [x, y] of [[14, 30], [53, 34], [55, 18], [16, 15]]) { disc(g, x + 0.5, y + 0.5, 5, 4, 'C'); disc(g, x + 0.5, y + 0.5, 3.4, 2.6, 'm'); }
  // 川 2本
  fill(g, 22, 40, 25, 63, 'w'); fill(g, 20, 15, 52, 22, 'W'); fill(g, 26, 16, 50, 21, 'w'); for (const x of [24, 25, 51]) for (let y = 16; y < 22; y++) if (rnd(x, y) < 70) g[y][x] = 'w'; for (let y = 38; y < 40; y++) for (let x = 22; x < 26; x++) g[y][x] = 'w';
  fill(g, 26, 35, 49, 38, 'C'); fill(g, 28, 34, 46, 34, 'C');
  // 根の 道
  fill(g, 0, 49, 19, 51, 'r'); fill(g, 28, 49, 40, 51, 'r'); fill(g, 34, 0, 37, 12, 'r');
  for (const v of P.vines) for (const s of [v.a, v.b]) g[s.vy ?? s.y][s.vx ?? s.x] = 'v';
  for (const f of P.blooms) g[f.y][f.x] = 'f';
  put(g, [P.clues[0]], 'R'); put(g, [P.clues[1]], 'b'); put(g, JUN_CHESTS15C, 'k');
  put(g, [[6, 46], [16, 55], [33, 44], [46, 46], [44, 55], [31, 30], [43, 30], [30, 8], [45, 9]], 'T'); put(g, [[4, 55], [17, 46], [31, 55], [48, 51], [28, 27], [46, 28], [27, 11], [47, 12]], 'B'); put(g, [[9, 44], [18, 57], [36, 57], [48, 48], [40, 23], [33, 14]], 'O');
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === 'm' && rnd(x, y) > 84) g[y][x] = '*';
  return toRows(g);
})();

// ───── 滝（84×56。左 … 滝つぼ / 右 … 滝の うら）─────
// w 水 / ~ あわ / s とび石 / m こけ / W しげみ / C がけ / g ぬれた 岩 / X 岩かべ / k 宝箱
export const FALL15C = { w: 84, h: 56 };
export const FALL_POS15C = {
  south: [20, 21, 22, 23].map((x) => ({ x, y: 55 })), arrive: { x: 21, y: 52 },
  start: { x: 21, y: 36 }, rests: [{ x: 21, y: 36 }, { x: 21, y: 29 }, { x: 21, y: 22 }], // 石の 道の 休み場（ぬれたら、ここへ もどる）
  gush: [34, 32, 27, 25].map((y) => ({ x: 22, y: y + 0.5 })), // 水の 柱が 落ちる 所
  into: [21, 22].map((x) => ({ x, y: 17 })), cave: { x: 56, y: 47 }, out: [55, 56, 57].map((x) => ({ x, y: 49 })), back: { x: 21, y: 20 },
  east: [9, 10, 11].map((y) => ({ x: 83, y })), eastIn: { x: 80, y: 10 }, spring: [72, 73, 74].map((x) => ({ x, y: 7 })), scene: { x: 74, y: 8, w: 1, h: 5 },
};
export const FALL_CHESTS15C = [[8, 40], [64, 38], [70, 22]];
export const FALL_ROWS15C = (() => {
  const { w: W, h: H } = FALL15C, g = grid(W, H, 'W'), P = FALL_POS15C;
  fill(g, 44, 0, W - 1, H - 1, 'X');
  disc(g, 22, 40, 17, 9.6, 'm'); fill(g, 19, 46, 24, 55, 'm'); fill(g, 21, 44, 22, 55, 'r');
  disc(g, 22, 25, 15, 11.6, 'w'); fill(g, 8, 8, 35, 16, 'C'); fill(g, 12, 17, 31, 19, '~');
  for (let y = 17; y < 36; y++) { g[y][21] = 's'; g[y][22] = 's'; } fill(g, 20, 28, 23, 30, 'g'); fill(g, 20, 21, 23, 23, 'g'); fill(g, 20, 36, 23, 37, 'm');
  // 滝の うら
  disc(g, 57, 44, 7, 5, 'g'); fill(g, 55, 44, 58, 49, 'g'); disc(g, 64, 36, 6, 4.6, 'g'); fill(g, 58, 38, 64, 42, 'g'); disc(g, 60, 26, 7, 5, 'g'); fill(g, 60, 26, 64, 36, 'g'); disc(g, 70, 21, 6, 4.4, 'g'); fill(g, 62, 21, 70, 25, 'g'); disc(g, 73, 11, 7, 5, 'g'); fill(g, 71, 10, 74, 21, 'g'); fill(g, 72, 6, 74, 7, '~'); put(g, [[71, 7], [75, 7]], '*'); /* 休める 水場（入江の 手前）*/ fill(g, 73, 8, 83, 12, 'g');
  put(g, FALL_CHESTS15C, 'k'); put(g, [[10, 37], [33, 38], [14, 46], [30, 46]], 'T'); put(g, [[16, 47], [36, 42]], 'B'); put(g, [[12, 43], [31, 35]], 'O');
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < 43; x++) if (g[y][x] === 'm' && rnd(x, y) > 84) g[y][x] = '*';
  return toRows(g);
})();
