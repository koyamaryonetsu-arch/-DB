// 第5部 第3章 第1幕（第159回）の マップの 形（maps/c17a.js が 読む）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   # 船の ふち（がけ）/ g 鉄の 地面 / m こけ / p こけの 道（2マス いじょう）/ f 広場の 鉄の 床 / k ふむと 鳴る 板 / n 四角い へこみ / N 特に 深い へこみ / b 落ちた 鉄の 葉
//   T 鉄の 木 / U 太い 幹 / r 岩 / R 字の ほって ある 岩 / K こけの 山 / w 割れ目の 水 / G 部屋の 入り口 / . 足もと
//   部屋: % かべ / o 床 / h こけの 敷物 / L 線の ある かべ / S 温かい 石 / B こけの かご / l 灯り / D 奥の 戸（よこ3の まん中）
import { grid, toRows, fill, put, disc, rnd } from './c16b-rows.js';

// ───── 鉄の森（62×84）: 南の とびら → はじめの ロボット → 広場（まわりが 毛布くばり）→ 北の 部屋・北東の 奥・西の 割れ目 ─────
const CX = 31;
export const IRON_POS17A = {
  south: [29, 30, 31, 32, 33].map((x) => ({ x, y: 83 })), arrive: { x: 31, y: 80 }, scene: { x: 24, y: 77, w: 15, h: 1 }, stand: { x: 31, y: 72 },
  robotScene: { x: 14, y: 65, w: 35, h: 1 }, robotStand: { x: 29, y: 63 }, first: { x: 24, y: 61 },
  plazaScene: { x: 2, y: 51, w: 56, h: 1 }, plaza: { x: CX, y: 42 }, land: { x: CX, y: 38 }, plazaRect: [19, 32, 25, 17],
  door: { x: CX, y: 20 }, doorIn: { x: CX, y: 23 },
  pikaScene: { x: 45, y: 20, w: 11, h: 1 }, pikaStand: { x: 50, y: 16 }, pika: { x: 50, y: 11 },
  shop: { x: 38, y: 36 }, bug: { x: 37, y: 60 }, hat: { x: 6, y: 52 }, word: { x: 5, y: 46 }, crack: [{ x: 3, y: 48 }, { x: 3, y: 49 }, { x: 3, y: 50 }], crackRect: [0, 43, 10, 12],
  leaf: { x: 36, y: 70 }, trunk: { x: 22, y: 70 }, folds: [{ x: 45, y: 12 }, { x: 55, y: 13 }], after: { x: 41, y: 30 },
};
export const DECOR17A = [{ x: 39, y: 67 }, { x: 19, y: 68 }, { x: 41, y: 73 }]; // はじめの 広い 所の ねむる ロボット（かざり）
export const ROBOS17A = [[20, 30], [13, 35], [13, 47], [20, 53], [42, 53], [49, 47], [54, 36], [42, 29], [25, 26], [37, 26]].map(([x, y]) => ({ x, y })); // 毛布を まつ ロボット
export const PILES17A = [{ x: 25, y: 37 }, { x: 37, y: 44 }, { x: 10, y: 39 }, { x: 52, y: 42 }]; // こけの 山
export const PLATES17A = [[18, 32], [22, 28], [15, 37], [14, 44], [18, 50], [23, 53], [38, 53], [45, 50], [48, 44], [50, 34], [45, 31], [39, 28], [34, 27], [27, 27], [16, 41], [46, 40]];
export const DENTS17A = [[28, 37], [34, 36], [28, 44], [34, 41], [30, 35]], DEEP17A = { x: 32, y: 46 };
export const IRON_CHESTS17A = [[17, 73], [8, 34], [56, 45], [57, 10]];
export const IRON_ROWS17A = (() => {
  const W = 62, H = 84, g = grid(W, H, '#'), P = IRON_POS17A, c = CX + 0.5;
  disc(g, c, 69, 17, 9.4, 'g'); fill(g, 26, 52, 36, 83, 'g', ['#']); // はじめの 広い 所
  disc(g, c, 40.5, 26.5, 18, 'g', ['#']); // 森
  disc(g, 50.5, 12.5, 9.4, 7.4, 'g', ['#']); fill(g, 46, 17, 55, 30, 'g', ['#']); // 森の 奥
  fill(g, 27, 21, 35, 26, 'g', ['#']); // 部屋の 前
  disc(g, 6, 49, 5.4, 5, 'g', ['#']); fill(g, 4, 47, 12, 51, 'g', ['#']); fill(g, 0, 47, 2, 51, 'w'); // 海への 割れ目
  for (const [a, b, r] of [[20, 70, 5], [40, 68, 5], [14, 33, 5], [16, 48, 5], [47, 50, 5], [48, 32, 5], [31, 27, 5], [50, 10, 5]]) disc(g, a, b, r, r * 0.75, 'm', ['g']);
  // こけの 道
  const G = ['g', 'm'];
  fill(g, 30, 52, 32, 83, 'p', G); fill(g, 30, 21, 32, 32, 'p', G); fill(g, 8, 41, 20, 42, 'p', G); fill(g, 42, 39, 51, 40, 'p', G); fill(g, 50, 17, 51, 40, 'p', G); fill(g, 7, 42, 8, 49, 'p', G); fill(g, 4, 49, 8, 50, 'p', G);
  disc(g, c, 40.5, 12, 8.4, 'f'); fill(g, 30, 48, 32, 52, 'f'); put(g, DENTS17A, 'n'); g[DEEP17A.y][DEEP17A.x] = 'N';
  put(g, PLATES17A, 'k'); put(g, PILES17A.map((q) => [q.x, q.y]), 'K');
  // 木・落ちた 葉（道・場面・ロボットの 所は あける）
  const free = (x, y) => { for (let b = -1; b < 3; b++) for (let a = -1; a < 3; a++) if ('pfkK'.includes(g[y + b]?.[x + a])) return false; return true; };
  const quiet = [[P.stand.x, 71, 4, 7], [28, 63, 8, 3], [P.first.x, 61, 3, 3], [P.pika.x, 14, 6, 5], [P.shop.x, P.shop.y, 2, 2], [P.hat.x, 49, 6, 6], [P.leaf.x, P.leaf.y, 1, 2], [P.trunk.x, P.trunk.y, 2, 2], [P.after.x, P.after.y, 2, 2], [CX, 23, 4, 3],
    ...[...DECOR17A, ...ROBOS17A].map((q) => [q.x, q.y, 2, 2]), ...[P.first, P.leaf, P.shop, ...PILES17A, ...DECOR17A, ...ROBOS17A].map((q) => [q.x, q.y + 3, 1, 3]), // 手前（南）の 高い 木で かくれないように
    ...IRON_CHESTS17A.map(([x, y]) => [x, y, 2, 2])];
  for (let y = 4; y < H - 1; y++) for (let x = 2; x < W - 2; x++) {
    if (!G.includes(g[y][x]) || !free(x, y) || quiet.some(([a, b, u, v]) => Math.abs(x - a) <= u && Math.abs(y - b) <= v)) continue;
    const r = rnd(x, y); if (r < 49 && (x + y) % 2 && ![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([a, b]) => 'TU'.includes(g[y + b][x + a]))) g[y][x] = 'T'; else if (r > 90) g[y][x] = 'b'; else if (r === 52 || r === 53) g[y][x] = 'r';
  }
  // ロボットの うしろの 木（根元で 寝て いる）
  for (const q of [P.first, ...DECOR17A, ...ROBOS17A]) if (G.includes(g[q.y - 1]?.[q.x])) g[q.y - 1][q.x] = 'T';
  g[P.leaf.y][P.leaf.x] = 'T'; g[P.trunk.y][P.trunk.x] = 'U'; g[P.word.y][P.word.x] = 'R';
  fill(g, P.door.x - 1, P.door.y, P.door.x + 1, P.door.y, '.'); g[P.door.y][P.door.x] = 'G';
  return toRows(g);
})();
export const TREES17A = IRON_ROWS17A.flatMap((r, y) => [...r].flatMap((ch, x) => (ch === 'T' || ch === 'U' ? [{ x, y }] : [])));

// ───── 卵番の 部屋（27×22）─────
export const ROOM_POS17A = {
  south: [12, 13, 14].map((x) => ({ x, y: 21 })), arrive: { x: 13, y: 18 }, scene: { x: 2, y: 16, w: 23, h: 1 }, stand: { x: 13, y: 13 },
  hole: { x: 13, y: 9 }, seat: { x: 11, y: 10 }, lines: { x: 6, y: 4 }, stones: [{ x: 19, y: 9 }, { x: 20, y: 9 }], basket: { x: 17, y: 10 }, back: { x: 13, y: 4 },
};
export const ROOM_CHESTS17A = [[22, 14]];
export const ROOM_ROWS17A = (() => {
  const W = 27, H = 22, g = grid(W, H, '%'), P = ROOM_POS17A;
  fill(g, 2, 5, 24, 17, 'o'); for (const [x, y] of [[2, 5], [24, 5], [2, 17], [24, 17]]) g[y][x] = '%'; fill(g, 11, 17, 15, 21, 'o'); disc(g, 13.5, 11, 7, 4.4, 'h', ['o']);
  fill(g, P.lines.x - 2, P.lines.y, P.lines.x + 2, P.lines.y, 'L'); put(g, P.stones.map((q) => [q.x, q.y]), 'S'); g[P.basket.y][P.basket.x] = 'B'; put(g, [[4, 8], [22, 6], [9, 16], [17, 16]], 'l');
  fill(g, P.back.x - 1, P.back.y, P.back.x + 1, P.back.y, '.'); g[P.back.y][P.back.x] = 'D';
  return toRows(g);
})();
