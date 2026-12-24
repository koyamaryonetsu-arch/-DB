// 第5部 第1章 第4幕「大あごの王」（第154回）の マップの 形（maps/c15d.js が 読む）※ ネタバレ注意（docs/plan-part5.md の 7）
const grid = (w, h, ch) => Array.from({ length: h }, () => Array(w).fill(ch));
const toRows = (g) => g.map((r) => r.join(''));
const fill = (g, x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y]?.[x] !== undefined) g[y][x] = ch; };
const put = (g, list, ch) => { for (const p of list) { const [x, y] = Array.isArray(p) ? p : [p.x, p.y]; g[y][x] = ch; } };
const big = (g, x, y, n, ch) => { g[y][x] = ch; for (let i = 1; i < n; i++) g[y][x + i] = 'F'; };
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < g.length; y++) for (let x = 0; x < g[0].length; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const rnd = (x, y) => ((x * 73 + y * 151 + x * y * 19 + (x ^ y) * 7) >>> 0) % 101;

// ───── 骨の 谷（120×76）─────
// W がけ / d 砂 / p 骨の かけらの 道 / f 化石の 地面 / s かれ草 / b あばら / v 背骨 / E 長い 骨（2）/ H かくれる 骨の 板（2）/ A うずまき化石 / T 赤い 葉の 木 / u しげみ / r 岩 / K 空へ のびる 骨 / S 頭の 化石（3）/ l 明かり / i 立て札 / c 宝箱の 下 / F 足もと / g 草
export const BONE15D = { w: 120, h: 76 };
export const BONE_POS15D = {
  south: [19, 20, 21, 22].map((x) => ({ x, y: 75 })), arrive: { x: 20, y: 72 },
  gate: { x: 21, y: 63 }, // 骨の 門（まん中の 足もと）
  ribs: [{ x: 21, y: 56 }, { x: 21, y: 51 }, { x: 21, y: 46 }, { x: 21, y: 41 }], // あばら骨の 道
  gateScene: { x: 19, y: 59, w: 4, h: 1 },
  // 足音の 道: 王は 北がわ（lane）を 歩く。かくれる 骨は 南がわ
  road: { x0: 14, x1: 101, y0: 12, y1: 28 }, lane: 16.6, roadIn: { x: 21, y: 25 }, roadScene: { x: 14, y: 30, w: 16, h: 1 },
  hides: [[17, 20], [28, 19], [38, 22], [48, 19], [57, 22], [67, 19], [76, 22], [86, 19], [95, 21]],
  goal: { x: 103, y: 17 }, // ここから 東は 足音が 来ない（谷の せまい 所）
  north: [109, 110, 111, 112].map((x) => ({ x, y: 0 })), northIn: { x: 110, y: 3 },
  ship: { x: 88, y: 42 }, // 船団の 荷車が はまって いる くぼ地（足音の 道の 南。巣を 見た あと）
  shipIn: { x: 88, y: 32 },
  pack: { x: 110.5, y: 6.5 }, packScene: { x: 107, y: 9, w: 8, h: 2 }, // カゲバシリの 群れが 道を ふさぐ（谷の 奥の 手前）
  skull: { x: 10, y: 57 }, shell: { x: 28, y: 68 }, // 見た目の 品（頭の 化石・うずまき化石）
};
export const BONE_CHESTS15D = [[7, 58], [35, 50], [8, 43], [50, 40], [112, 30], [98, 43]];
export const BONE_ROWS15D = (() => {
  const { w: W, h: H } = BONE15D, g = grid(W, H, 'W'), P = BONE_POS15D;
  // 南: 草の 海の はし → 骨の 門
  disc(g, 21, 70, 12, 7, 'd'); fill(g, 19, 70, 22, 75, 'd');
  // 門の 北: あばら骨の 道と 左右の ふくらみ
  fill(g, 14, 34, 28, 62, 'd'); disc(g, 10, 57, 6.4, 4.6, 'd'); disc(g, 32, 50, 7, 5, 'd'); disc(g, 10, 43, 6.4, 4.4, 'd');
  fill(g, 14, 63, 28, 64, 'd');
  // 足音の 道（東西）
  fill(g, 12, 9, 103, 29, 'd'); disc(g, 14, 19, 6, 10.4, 'd'); fill(g, 14, 29, 28, 35, 'd');
  for (let x = 12; x < 104; x++) { const n = Math.round(1.2 + Math.sin(x / 5.3) * 1.1), s = Math.round(1 + Math.sin(x / 4.1 + 2) * 1.2); fill(g, x, 9, x, 8 + n, 'W'); if (x > 30) fill(g, x, 30 - s, x, 30, 'W'); }
  fill(g, 14, 27, 28, 31, 'd');
  // 東の はし → 北（谷の 奥）
  fill(g, 103, 12, 116, 26, 'd'); fill(g, 107, 0, 114, 14, 'd'); disc(g, 110, 28, 6, 6, 'd');
  // 船団の くぼ地
  disc(g, 90, 41, 13, 7, 'd'); fill(g, 85, 27, 91, 36, 'd'); disc(g, 50, 38, 8, 5, 'd'); fill(g, 47, 27, 51, 34, 'd');
  // 道
  fill(g, 20, 34, 21, 74, 'p'); for (let x = 22; x < 112; x++) { const y = Math.round(24.5 + Math.sin(x / 9) * 1.4); fill(g, x, y, x, y + 1, g[y][x] === 'd' ? 'p' : g[y][x]); } fill(g, 20, 25, 21, 34, 'p'); fill(g, 110, 1, 111, 26, 'p');
  // もよう
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === 'd') { const r = rnd(x, y); if (r < 4) g[y][x] = 'f'; else if (rnd(x >> 2, y >> 1) < 16) g[y][x] = 's'; }
  fill(g, 9, 72, 33, 75, 'g'); disc(g, 21, 75, 14, 4, 'g', ['d', 's', 'f']); for (let y = 71; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && (x < 10 || x > 32)) g[y][x] = 'W'; fill(g, 20, 71, 21, 75, 'p');
  // 骨の 門（足もとの 列は 左右を ふさぐ）
  fill(g, 14, P.gate.y, 18, P.gate.y, 'F'); fill(g, 23, P.gate.y, 28, P.gate.y, 'F');
  for (const r of P.ribs) put(g, [[r.x - 3, r.y], [r.x + 2, r.y]], 'F');
  // かくれる 骨
  for (const [x, y] of P.hides) { big(g, x - 1, y, 2, 'H'); big(g, x + 1, y, 2, 'H'); } // 2まい ならび（相棒も いっしょに かくれられる）
  // 立って いる 物
  for (const [x, y] of [[7, 60], [33, 53], [6, 45], [36, 47], [44, 40], [100, 43], [115, 24]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'T';
  for (const [x, y] of [[13, 55], [29, 48], [13, 41], [55, 38], [80, 42], [106, 32], [106, 14]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'u';
  for (const [x, y] of [[16, 60], [26, 58], [15, 48], [27, 44], [16, 38], [53, 42], [95, 45], [115, 15], [24, 27], [43, 27], [62, 27]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'b';
  for (const [x, y] of [[26, 53], [15, 52], [27, 37], [46, 36], [82, 46]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'v';
  for (const [x, y] of [[13, 68], [28, 68], [9, 40], [34, 54], [113, 20]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'A';
  for (const [x, y] of [[12, 66], [30, 66], [106, 9], [115, 9], [15, 35], [28, 35]]) if ('dsf'.includes(g[y][x])) g[y][x] = 'K';
  big(g, 30, 46, 2, 'E'); big(g, 96, 37, 2, 'E'); big(g, 104, 31, 3, 'S'); big(g, 10, 57, 3, 'S');
  put(g, [[18, 66], [25, 66], [23, 34], [107, 18], [114, 6], [108, 6]], 'l'); put(g, [[24, 69]], 'i');
  for (const [x, y] of BONE_CHESTS15D) g[y][x] = 'c';
  return toRows(g);
})();

// ───── 谷の 奥（48×44。王の 巣）─────
// D がけ / k 岩の 地面 / t 草の 床 / o 泉 / n 巣の ふち / G ひかる きのこ / b あばら / K 骨 / l 明かり / c 宝箱 / F 足もと
export const DEEP15D = { w: 48, h: 44 };
export const DEEP_POS15D = {
  south: [22, 23, 24, 25].map((x) => ({ x, y: 43 })), arrive: { x: 23, y: 40 },
  nest: { x: 24, y: 14 }, // 巣の まん中
  fish: { x: 24, y: 19.4 }, // 魚を おく 所
  iron: [{ x: 32, y: 20 }, { x: 34, y: 16 }], // 四角い 足あと
  king: { x: 30, y: 21.4 }, // 王の 立つ 所（戦い）
  peek: { x: 17, y: 31 }, peekZone: { x: 12, y: 33, w: 24, h: 2 }, // 骨の かげから のぞく
  stand: { x: 23.5, y: 26 },
};
export const DEEP_CHESTS15D = [[7, 27], [40, 26]];
export const DEEP_ROWS15D = (() => {
  const { w: W, h: H } = DEEP15D, g = grid(W, H, 'D'), P = DEEP_POS15D;
  disc(g, 24, 21, 20, 14, 'k'); fill(g, 19, 32, 28, 43, 'k'); fill(g, 21, 32, 26, 43, 'k');
  disc(g, 38, 13, 5, 3, 'o', ['k']);
  // 巣: 9×5 の 草の 床。前（南）が あいて いる
  fill(g, P.nest.x - 5, P.nest.y - 3, P.nest.x + 4, P.nest.y + 2, 't');
  fill(g, P.nest.x - 5, P.nest.y - 3, P.nest.x + 4, P.nest.y - 3, 'n'); fill(g, P.nest.x - 6, P.nest.y - 3, P.nest.x - 6, P.nest.y + 2, 'n'); fill(g, P.nest.x + 5, P.nest.y - 3, P.nest.x + 5, P.nest.y + 2, 'n'); fill(g, P.nest.x - 6, P.nest.y + 3, P.nest.x - 3, P.nest.y + 3, 'n'); fill(g, P.nest.x + 2, P.nest.y + 3, P.nest.x + 5, P.nest.y + 3, 'n');
  put(g, [[6, 19], [8, 15], [42, 20], [41, 23], [9, 29], [39, 29], [18, 37], [29, 37]], 'G'); put(g, [[12, 12], [35, 9], [14, 33], [33, 33]], 'K'); put(g, [[10, 24], [38, 25], [13, 17]], 'b'); put(g, [[20, 40], [27, 40], [14, 21], [36, 19]], 'l');
  for (const [x, y] of [[16, 30], [30, 30]]) { g[y][x] = 'H'; g[y][x + 1] = 'F'; }
  for (const [x, y] of [[12, 23], [16, 22], [14, 25]]) { g[y][x] = 'E'; g[y][x + 1] = 'F'; } // 柱みたいな 長い 骨（戦いで 立てる 物）
  for (const [x, y] of DEEP_CHESTS15D) g[y][x] = 'c';
  return toRows(g);
})();

// ───── 朝の 草の 海（480×44。相棒の 背中で、西から 東へ 走る）─────
//   けしきが かわって いく（x）: 〜66 夜明け前の 原っぱ → 〜150 花の 帯 → 〜222 小川 3本（とびこえる）→ 〜312 草の 海の 道（高い 草の 間）→ 〜402 首長の 群れ → 丘
// K 入れない 深い 草 / a 背より 高い 草 / g 草 / * 花 / t 草の 中の 道 / ~ 小川（相棒は とびこえる）/ U かさの 木 / R 岩 / b つぼみ
export const RUN15D = { w: 480, h: 44 };
export const runMid = (x) => 23 + Math.sin(x / 25) * 2.6 + Math.sin(x / 9 + 1) * 0.8; // 走る 道の まん中
export const RUN_POS15D = {
  arrive: { x: 9, y: Math.round(runMid(9)) }, saddles: [{ x: 12, y: 0 }, { x: 14, y: 0 }, { x: 16, y: 0 }].map((p) => ({ x: p.x, y: Math.round(runMid(p.x)) - 2 })),
  line: 19, goal: 458, hill: { x: 463, y: Math.round(runMid(463)) },
  flowers: { x0: 68, x1: 150 }, streams: [166, 186, 207], grassRoad: { x0: 226, x1: 312 }, herdX: { x0: 306, x1: 420 },
  birds: [36, 60, 112, 158, 196, 218, 318, 352, 398, 436].map((x, i) => ({ x, y: runMid(x) + (i % 2 ? 3 : -3) })), // いっせいに 飛び立つ 鳥
  friends: [[28, -4, 'c15a_runner'], [31, 4, 'c15b_ostrich'], [118, 5, 'c15a_runner'], [121, -4, 'c15b_ostrich'], [214, -5, 'c15a_runner'], [217, 4, 'c15a_dome'], [330, 5, 'c15b_ostrich'], [334, -3, 'c15a_runner'], [410, 4, 'c15a_dome'], [413, -4, 'c15b_ostrich']].map(([x, d, m]) => ({ x, y: runMid(x) + d, m })), // いっしょに 走る 竜
  herd: { y: 18 }, // 首長の 群れ（足の 間も くぐれる）
};
export const RUN_ROWS15D = (() => {
  const { w: W, h: H } = RUN15D, g = grid(W, H, 'K'), P = RUN_POS15D, G = P.grassRoad, F = P.flowers;
  const ease = (x, a, b, w) => Math.max(0, Math.min(1, (x - a) / w, (b - x) / w));
  // 南の はしは 遠くに（手前の 草で 相棒が かくれない ように）。草の 海の 道だけ せまい
  for (let x = 2; x < W - 2; x++) {
    const m = runMid(x), k = ease(x, G.x0, G.x1, 12), n = 15 + Math.sin(x / 13 + 2) * 1.2 - k * 9.4, q = 13 + Math.sin(x / 11) - k * 6;
    for (let y = 2; y < H - 2; y++) { const d = y + 0.5 - m; if (d > -n && d < q) g[y][x] = d < 1.6 - n || d > q - 1.2 ? 'a' : 'g'; else if (k > 0.2 && d > -n - 6 && d < q + 4) g[y][x] = 'a'; }
  }
  for (let y = 2; y < H - 2; y++) for (let x = F.x0; x < F.x1; x++) if (g[y][x] === 'g') { const band = Math.sin((y + Math.sin(x / 8) * 1.6) * 1.05 + x / 30); if (band > -0.25 || rnd(x, y) < 12) g[y][x] = '*'; } // 花の 帯
  for (const [cx, dy, rx, ry] of [[44, -9, 3, 1.2], [58, 9, 3, 1], [160, -9, 3, 1.2], [196, -8, 3, 1.2], [328, 9, 3, 1], [372, 9, 3, 1], [408, -9, 3, 1.2]]) disc(g, cx, runMid(cx) + dy, rx, ry, 'a', ['g']);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (g[y][x] === 'g' && rnd(x, y) < 8) g[y][x] = '*';
  for (let x = G.x0 - 8; x < G.x1 + 8; x++) for (let y = 2; y < H - 2; y++) if (Math.abs(y + 0.5 - runMid(x)) < 1.7 && 'g*'.includes(g[y][x])) g[y][x] = 't';
  for (const sx of P.streams) for (let y = 2; y < H - 2; y++) { const c = Math.round(sx + Math.sin(y / 5 + sx) * 1.6); for (let x = c - 1; x <= c + 1; x++) if (g[y][x] !== 'K') g[y][x] = '~'; }
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) if (g[y][x] === 'K' && y < runMid(x) && (x < G.x0 - 6 || x > G.x1 + 6) && rnd(x, y) > 95) g[y][x] = 'U';
  put(g, [[424, 12], [431, 34], [446, 13], [452, 33], [470, 14], [468, 32], [438, 11]], 'R'); put(g, [[428, 13], [442, 33]], 'b');
  fill(g, 6, P.arrive.y - 2, 20, P.arrive.y + 2, 'g'); fill(g, 452, P.hill.y - 3, 472, P.hill.y + 3, 'g'); for (let x = 452; x < 474; x++) for (let y = P.hill.y - 6; y < P.hill.y + 7; y++) if (g[y][x] === 'g' && rnd(x, y) < 30) g[y][x] = '*';
  return toRows(g);
})();
