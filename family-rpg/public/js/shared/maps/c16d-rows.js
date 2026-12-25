// 第5部 第2章 第4幕「燃える氷」（第158回）の マップの 形（maps/c16d.js が 読む）※ ネタバレ注意（docs/plan-part5-ch2.md）
//   # がけ / % かべ / g 森の 土 / m 光る こけ / p こけの 道（2マス いじょう）/ 1 赤い 根・2 青い 根・3 より合った 根（はば5）/ h 広間の 床 / f 水晶の かけらの 床 / e 光の 下の 床 / w 暗い 水
//   S 大きな きのこ / s 小さな きのこ / F しだ / b 光る つりがね草 / r 岩 / M 赤い 水晶 / B 青い 水晶 / t 2色の 水晶 / P 根の 柱 / l きのこの 灯り / o 打つ 石 / H 心ぞう（よこ5・たて2の 下の まん中）/ G とびら（よこ3の まん中）/ . 足もと
import { grid, toRows, fill, put, disc, rnd, road } from './c16b-rows.js';
const mirror = (g) => { const W = g[0].length; for (const r of g) for (let x = 0; x < (W - 1) / 2; x++) r[W - 1 - x] = r[x] === '1' ? '2' : r[x] === 'M' ? 'B' : r[x]; };

// ───── 根の 道（47×66）: 左上 … 赤い 山から・右上 … 青い 山から。まん中で いっしょに なる ─────
const RC = 23, RJ = 41; // まん中の 列・合わせ目の 絵の まん中の 行
export const ROOT_POS16D = {
  red: [8, 9, 10, 11].map((x) => ({ x, y: 0 })), redIn: { x: 9, y: 3 }, redScene: { x: 4, y: 6, w: 13, h: 1 },
  blue: [35, 36, 37, 38].map((x) => ({ x, y: 0 })), blueIn: { x: 37, y: 3 }, blueScene: { x: 30, y: 6, w: 13, h: 1 },
  join: { x: RC, y: RJ }, meetScene: { x: 11, y: 37, w: 25, h: 1 }, stand: { x: RC, y: RJ + 3 },
  south: [21, 22, 23, 24, 25].map((x) => ({ x, y: 65 })), southIn: { x: 23, y: 62 },
  arch: [{ k: 'grootr', x: 12, y: 13 }, { k: 'grootb', x: 34, y: 13 }],
};
export const ROOT_CHESTS16D = [[5, 22], [41, 22]];
export const ROOT_ROWS16D = (() => {
  const W = 47, H = 66, g = grid(W, H, '#');
  disc(g, 10, 9, 7, 6, 'g'); fill(g, 8, 0, 11, 6, 'g'); disc(g, 12.5, 18, 7, 5.4, 'g'); disc(g, 6.5, 22, 4, 2.8, 'g'); fill(g, 14, 18, 20, 36, 'g'); disc(g, 15, 30, 4, 5, 'g');
  fill(g, 16, 20, 20, RJ - 4, '1'); // 赤い 根（合わせ目の 絵の 上から 2行めまで）
  put(g, [[7, 13], [5, 9]], 'M', ['g']); put(g, [[13, 27], [16, 12]], 'M', ['g']); put(g, [[6, 6], [14, 32], [9, 20]], 'F', ['g']); put(g, [[15, 7], [8, 17]], 's', ['g']); put(g, [[12, 23]], 'r', ['g']);
  mirror(g);
  disc(g, RC + 0.5, RJ + 0.5, 11.4, 6.6, 'g', ['#']); fill(g, 16, RJ - 5, 30, RJ + 5, 'g', ['#']); // 合わせ目の 絵の 下
  fill(g, RC - 7, RJ + 4, RC + 7, H - 2, 'g', ['#']); fill(g, RC - 2, RJ + 5, RC + 2, H - 1, '3');
  put(g, [[RC - 5, 50], [RC + 5, 50], [RC - 5, 58], [RC + 5, 58]], 'P'); put(g, [[RC - 9, RJ]], 'M', ['g']); put(g, [[RC + 9, RJ]], 'B', ['g']); put(g, [[RC - 6, 53], [RC + 6, 62], [RC + 6, 47]], 'F', ['g']); put(g, [[RC - 6, 62], [RC + 6, 54]], 'b', ['g']); put(g, [[RC - 7, 47]], 's', ['g']);
  return toRows(g);
})();

// ───── 光る 森（58×72）: 北から 入り、暗い 沢を わたって、東へ ─────
export const SWAMP16D = { y0: 36, y1: 45, cells: road([20, 36], [20, 38], [27, 38], [27, 42], [22, 42], [22, 45]), near: { x: 21, y: 35.3 }, far: { x: 23, y: 46.7 } }; // 浅い 所（2マス はば）
export const FOREST_POS16D = {
  north: [27, 28, 29, 30].map((x) => ({ x, y: 0 })), arrive: { x: 28, y: 3 }, scene: { x: 7, y: 9, w: 44, h: 1 }, stand: { x: 28, y: 11 },
  swampScene: { x: 3, y: 32, w: 52, h: 1 }, darkScene: { x: 3, y: 48, w: 52, h: 1 }, darkStand: { x: 24, y: 49 },
  mouse: { x: 33, y: 13 }, nap: { x: 27, y: 49 },
  east: [58, 59, 60].map((y) => ({ x: 57, y })), eastIn: { x: 54, y: 59 },
};
export const FOREST_CHESTS16D = [[9, 14], [50, 24], [8, 62]];
export const LAMPS16D = [{ x: 19, y: 14 }, { x: 40, y: 18 }, { x: 14, y: 28 }, { x: 34, y: 53 }, { x: 47, y: 63 }];
export const FOREST_ROWS16D = (() => {
  const W = 58, H = 72, g = grid(W, H, '#'), S = SWAMP16D;
  disc(g, 28.5, 13, 21, 9, 'g'); disc(g, 9, 15, 6, 5, 'g'); disc(g, 28.5, 26, 24, 8.4, 'g'); disc(g, 28.5, 32, 25, 4.6, 'g'); fill(g, 24, 0, 33, 8, 'g'); fill(g, 5, 31, 52, 35, 'g');
  disc(g, 28.5, 57, 25, 12, 'g'); fill(g, 5, 46, 52, 50, 'g'); fill(g, 48, 56, 57, 62, 'g'); disc(g, 10, 62, 6, 4, 'g');
  for (const [a, b, r] of [[16, 11, 4], [38, 14, 5], [12, 26, 4.6], [42, 28, 5], [27, 21, 3.4], [16, 56, 5], [38, 60, 5], [30, 65, 3.6]]) disc(g, a, b, r, r * 0.8, 'm', ['g']);
  fill(g, 3, S.y0, W - 4, S.y1, 'w');
  // こけの 道
  const path = (l) => { for (let i = 1; i < l.length; i++) for (const [x, y] of road(l[i - 1], l[i])) fill(g, x, y, x + 1, y + 1, 'p', ['g', 'm']); };
  path([[28, 0], [28, 16], [24, 16], [24, 24], [30, 24], [30, 30], [20, 30], [20, 34]]); path([[22, 46], [22, 52], [28, 52], [28, 58], [55, 58]]);
  // きのこ・しだ（道と 場面の 所は あける）
  const free = (x, y) => { for (let b = -1; b < 3; b++) for (let a = -1; a < 3; a++) if (g[y + b]?.[x + a] === 'p') return false; return true; };
  const quiet = [[28, 11, 8, 4], [33, 13, 2, 2], [25, 50, 7, 3], [21, 34, 6, 2], [54, 59, 5, 4], ...FOREST_CHESTS16D.map(([x, y]) => [x, y, 2, 2]), ...LAMPS16D.map((q) => [q.x, q.y, 1, 1.4])];
  for (let y = 5; y < H - 1; y++) for (let x = 4; x < W - 4; x++) {
    if (!'gm'.includes(g[y][x]) || !free(x, y) || quiet.some(([a, b, u, v]) => Math.abs(x - a) <= u && Math.abs(y - b) <= v)) continue;
    const r = rnd(x, y); if (r < 5 && (x + y) % 2) g[y][x] = 'S'; else if (r < 9) g[y][x] = 's'; else if (r > 91) g[y][x] = 'F'; else if (r > 87) g[y][x] = 'b'; else if (r === 50 || r === 51) g[y][x] = 'r';
  }
  put(g, LAMPS16D.map((q) => [q.x, q.y]), 'l'); fill(g, 28, 0, 29, 1, 'p');
  return toRows(g);
})();

// ───── 山の 心ぞう（45×42）─────
export const HEART_POS16D = {
  west: [28, 29, 30].map((y) => ({ x: 0, y })), arrive: { x: 3, y: 29 }, scene: { x: 9, y: 8, w: 1, h: 30 },
  heart: { x: 22, y: 15 }, drums: [{ x: 16, y: 22 }, { x: 28, y: 22 }, { x: 20, y: 25 }, { x: 24, y: 25 }], stand: { x: 22, y: 27 },
  born: { x: 10, y: 19, w: 25, h: 13 }, // そろった あと（とちゅうで 切れて もどった 時）
  north: [20, 21, 22, 23, 24].map((x) => ({ x, y: 0 })), northIn: { x: 22, y: 3 }, light: { x: 19, y: 5, w: 7, h: 1 }, sleep: { x: 30, y: 17 },
};
export const HEART_CHESTS16D = [[38, 26]];
export const HEART_ROWS16D = (() => {
  const W = 45, H = 42, g = grid(W, H, '%'), P = HEART_POS16D, C = P.heart;
  disc(g, 22.5, 20, 18.5, 14, 'f'); disc(g, 22.5, 20, 16, 12, 'h'); fill(g, 0, 28, 10, 30, 'f'); fill(g, 0, 27, 4, 31, 'f'); fill(g, 19, 0, 25, 9, 'f'); fill(g, 20, 0, 24, 10, 'h'); disc(g, 37, 26, 3.4, 2.6, 'f', ['%']);
  fill(g, C.x - 2, C.y - 1, C.x + 2, C.y, '.'); g[C.y][C.x] = 'H'; put(g, P.drums.map((q) => [q.x, q.y]), 'o');
  put(g, [[7, 15], [9, 11], [12, 31], [6, 24]], 'M', ['f', 'h']); put(g, [[37, 15], [35, 11], [32, 31], [38, 21]], 'B', ['f', 'h']); put(g, [[14, 9], [30, 9], [15, 32], [29, 32]], 't', ['f', 'h']); put(g, [[12, 14], [32, 14], [10, 26], [34, 26]], 'P', ['f', 'h']);
  return toRows(g);
})();

// ───── 光の 下・とびら（31×38）─────
export const DOOR_POS16D = {
  south: [13, 14, 15, 16, 17].map((x) => ({ x, y: 37 })), arrive: { x: 15, y: 34 }, scene: { x: 4, y: 24, w: 23, h: 1 }, stand: { x: 15, y: 15 },
  door: { x: 15, y: 9 }, iron: [[14.2, 31], [16, 28.6], [14.2, 26.2], [16, 23.8], [14.2, 21.4], [16, 19], [14.2, 16.6], [15.8, 14.2], [14.4, 12]],
};
export const DOOR_ROWS16D = (() => {
  const W = 31, H = 38, g = grid(W, H, '#'), P = DOOR_POS16D;
  disc(g, 15.5, 18, 10.4, 11, 'g'); disc(g, 15.5, 17, 8, 9, 'e'); fill(g, 12, 25, 18, 37, 'g'); fill(g, 13, 24, 17, 37, 'e'); fill(g, 0, 0, 30, 8, '#'); fill(g, 14, 9, 16, 9, '.'); g[P.door.y][P.door.x] = 'G';
  put(g, [[7, 14], [24, 15], [8, 22]], 's', ['g']); put(g, [[23, 22], [6, 18]], 'F', ['g']); put(g, [[24, 19], [9, 11]], 'b', ['g']); put(g, [[6, 16], [25, 17]], 'S', ['g']);
  return toRows(g);
})();

export const VALLEY_POS16D = { stand: { x: 36, y: 24 }, scene: { x: 29, y: 20, w: 14, h: 11 }, plate: { x: 39, y: 36 } }; // 谷で 2つの 山を 見る 所・2つの 山の 名前の 立て札（谷の 立て札と 道を はさんで 反対がわ）
