// 宝の洞窟（宝の地図の seed から 毎回 おなじ 形に つくる。サーバーと 画面で おなじ）
//
// つくりかた（1つの 階）
//  1) かべで うめる → へや（まるい 形）を いくつか ほる
//  2) へやを いちばん みじかい 道で ぜんぶ つなぐ（プリム法）＋ 回り道を 1〜2本。道は すこし くねくね
//  3) かべの ふちを すこし けずって 洞窟らしく（ゆかを ふやす だけ なので つながりは こわれない）
//  4) のぼり階段の へや → いちばん 遠い へやに くだり階段（さいごの 階は 主の 大広間）
//  5) 宝箱・水たまり（ようがん）・水晶・がれき・たいまつ。置くたびに ぜんぶの ゆかへ 行けるか たしかめる
//
// 第117回 T班: テーマごとに 形と かざりを かえる（data/tm-themes.js の shape・SHAPES・DECOR）
//   cave（溶岩洞・岩窟。前の 作り方の まま）・forest（大森林: 広い 洞窟 ＋ 木）・maze（氷河迷宮）・tower（雷鳴の塔: まるい 階）・
//   temple（深海の神殿・光の神殿: 左右 おなじ 形）・corridor（天空の回廊: 長い よこの 回廊）・crypt（地下墓地: 小さな へやが たくさん）・
//   factory（からくりの工場: 大きな へや ＋ レールの 道 ＋ 歯車）
//   1)〜3) の かわりに 形の 作り方（SHAPES）で へやと 道を ほる。4) から あとは どの 形も おなじ
//   かくし部屋（ときどき。1つの 地図に 1つ）: かべの 中の 小べやに 宝箱。入り口は がれき（data/treasure.js の caveInfo の hiddenFloor）
//   ひみつのダンジョン（maps/secret-floors.js）は earth の 洞窟の 形を 使う（前と まったく おなじ 形）
import { T } from '../tiles.js';
import { makeRng, hash2 } from '../rng.js';
import { npc } from './npc.js';
import { MONSTERS } from '../data/monsters.js';
import {
  parseFloorId, caveInfo, floorMapId, enemyLvOf, clearedFlag, chestPrefix, chestLoot, ensureEncounterTable, TM_THEMES, tmCavePow,
} from '../data/treasure.js';

// 歩ける マス（第117回: 工場の レールも）
const WALK = new Set([T.CAVE_FLOOR, T.RUBBLE, T.BOSS_FLOOR, T.STAIRS_UP, T.STAIRS_DOWN, T.RAIL]);
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const HALL_W = 13, HALL_H = 9;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function floorRng(seed, floor, salt) {
  return makeRng((Math.imul(seed | 0, 0x9e3779b1) ^ Math.imul(floor + 1, 0x85ebca6b) ^ salt) >>> 0);
}

// ───────────── 第117回 T班: テーマごとの 形（洞窟 いがい）─────────────
// どの 形も「へや」（{ cx, cy, rx, ry }。四角い へやは x0・y0・x1・y1 も）を かえす。
//   へやは 階段・主の 大広間・水たまりの 場所に 使う（下の makeLayout の 4) から あとは どの 形も おなじ）
//   g … { w, h, t, I, at, dig, rng, lv, lanes（道の マス。工場の レール）}
const rectRoom = (x0, y0, x1, y1, extra = {}) => ({ cx: Math.floor((x0 + x1) / 2), cy: Math.floor((y0 + y1) / 2), rx: Math.ceil((x1 - x0) / 2), ry: Math.ceil((y1 - y0) / 2), x0, y0, x1, y1, ...extra });
function digRect(g, x0, y0, x1, y1, v = T.CAVE_FLOOR) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.dig(x, y, v);
}
// L 字の 道（a・b … へや。wide … 2マス はば）。道の マスを g.lanes に 入れる（へやの 中は 入れない）
function lane(g, a, b, wide = false) {
  const inRoom = (x, y) => g.rooms.some((r) => r.x0 !== undefined && x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1);
  const put = (x, y) => {
    if (g.at(x, y) !== T.CAVE_WALL && g.at(x, y) !== T.CAVE_FLOOR) return;
    g.dig(x, y);
    if (!inRoom(x, y)) g.lanes.add(g.I(x, y));
  };
  const carve = (x, y) => {
    put(x, y);
    if (wide) { put(x + 1, y); put(x, y + 1); put(x + 1, y + 1); }
  };
  let x = a.cx, y = a.cy;
  const hFirst = g.rng.chance(0.5);
  const goX = () => { while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); } };
  const goY = () => { while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); } };
  if (hFirst) { goX(); goY(); } else { goY(); goX(); }
  carve(x, y);
}
// へやを 格子に ならべて つなぐ（木の 形 ＋ 回り道）。cell … (c, r) → へや か null
function linkGrid(g, grid, cols, rows, { wide = 0, loops = 1 } = {}) {
  const at = (c, r) => (c >= 0 && r >= 0 && c < cols && r < rows ? grid[r * cols + c] : null);
  const start = grid.findIndex(Boolean);
  const seen = new Set([start]);
  const stack = [start];
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (stack.length) {
    const k = stack[stack.length - 1];
    const c = k % cols, r = Math.floor(k / cols);
    const nb = g.rng.shuffle(D.map(([dx, dy]) => [c + dx, r + dy]).filter(([cc, rr]) => at(cc, rr) && !seen.has(rr * cols + cc)));
    if (!nb.length) { stack.pop(); continue; }
    const [cc, rr] = nb[0];
    seen.add(rr * cols + cc);
    lane(g, grid[k], at(cc, rr), g.rng.chance(wide));
    stack.push(rr * cols + cc);
  }
  for (let n = 0; n < loops; n++) {
    const k = g.rng.int(0, grid.length - 1);
    if (!grid[k]) continue;
    const [dx, dy] = g.rng.pick(D);
    const b = at((k % cols) + dx, Math.floor(k / cols) + dy);
    if (b) lane(g, grid[k], b, g.rng.chance(wide));
  }
}
// 四角い へやの 格子（cols × rows。へやの 大きさは min〜max）
function roomGrid(g, cols, rows, { minW, maxW, minH, maxH, x0 = 3, y0 = 4, x1 = g.w - 4, y1 = g.h - 4 }) {
  const cw = Math.floor((x1 - x0 + 1) / cols), ch = Math.floor((y1 - y0 + 1) / rows);
  const grid = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rw = clamp(g.rng.int(minW, maxW), 3, cw - 2), rh = clamp(g.rng.int(minH, maxH), 3, ch - 2);
      const bx = x0 + c * cw + g.rng.int(0, Math.max(0, cw - rw - 1)), by = y0 + r * ch + g.rng.int(0, Math.max(0, ch - rh - 1));
      const room = rectRoom(bx, by, bx + rw - 1, by + rh - 1, { c, r });
      digRect(g, room.x0, room.y0, room.x1, room.y1);
      g.rooms.push(room);
      grid.push(room);
    }
  }
  return grid;
}

const SHAPES = {
  // 氷河迷宮: 2マス はばの 迷路（迷路の 道 ＋ ところどころ 広い へや）
  maze(g) {
    const P = 3; // 1つの マスめ ＝ 2マスの 道 ＋ 1マスの かべ
    const cols = Math.floor((g.w - 6) / P), rows = Math.floor((g.h - 7) / P);
    const ox = 3, oy = 4;
    const cx = (c) => ox + c * P, cy = (r) => oy + r * P;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) digRect(g, cx(c), cy(r), cx(c) + 1, cy(r) + 1);
    const seen = new Uint8Array(cols * rows);
    const stack = [[g.rng.int(0, cols - 1), g.rng.int(0, rows - 1)]];
    seen[stack[0][1] * cols + stack[0][0]] = 1;
    const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const open = (c, r, dx, dy) => {
      if (dx) digRect(g, cx(Math.max(c, c + dx)) - 1, cy(r), cx(Math.max(c, c + dx)) - 1, cy(r) + 1);
      else digRect(g, cx(c), cy(Math.max(r, r + dy)) - 1, cx(c) + 1, cy(Math.max(r, r + dy)) - 1);
    };
    while (stack.length) {
      const [c, r] = stack[stack.length - 1];
      const nb = D.filter(([dx, dy]) => c + dx >= 0 && r + dy >= 0 && c + dx < cols && r + dy < rows && !seen[(r + dy) * cols + c + dx]);
      if (!nb.length) { stack.pop(); continue; }
      const [dx, dy] = g.rng.pick(nb);
      open(c, r, dx, dy);
      seen[(r + dy) * cols + c + dx] = 1;
      stack.push([c + dx, r + dy]);
    }
    // 回り道（かべを すこし こわす）
    for (let k = 0; k < Math.floor(cols * rows / 9); k++) {
      const c = g.rng.int(0, cols - 2), r = g.rng.int(0, rows - 2);
      const [dx, dy] = g.rng.pick([[1, 0], [0, 1]]);
      open(c, r, dx, dy);
    }
    // 広い へや（2×2 マスめ ＝ 5×5。いくつか）
    const want = Math.min(7, 4 + Math.floor(g.lv / 10));
    for (let tries = 0; tries < 200 && g.rooms.length < want; tries++) {
      const c = g.rng.int(0, cols - 2), r = g.rng.int(0, rows - 2);
      const room = rectRoom(cx(c), cy(r), cx(c + 1) + 1, cy(r + 1) + 1);
      if (g.rooms.some((o) => Math.abs(o.cx - room.cx) < 7 && Math.abs(o.cy - room.cy) < 7)) continue;
      digRect(g, room.x0, room.y0, room.x1, room.y1);
      g.rooms.push(room);
    }
    return g.rooms;
  },

  // 雷鳴の塔: まるい 塔の 階（まわりの わの 道・まん中の 広間・わに そった へや・まん中へ のびる 道）
  tower(g) {
    const ccx = g.w >> 1, ccy = (g.h >> 1) + 1;
    const RX = g.w / 2 - 3.5, RY = g.h / 2 - 3.5;
    const d = (x, y) => Math.hypot((x - ccx) / RX, (y - ccy) / RY);
    // わの 道（2〜3マス はば）
    for (let y = 3; y < g.h - 2; y++) for (let x = 2; x < g.w - 2; x++) if (d(x, y) >= 0.78 && d(x, y) <= 0.93) g.dig(x, y);
    // まん中の 広間
    const hub = rectRoom(ccx - 4, ccy - 3, ccx + 4, ccy + 3);
    digRect(g, hub.x0, hub.y0, hub.x1, hub.y1);
    g.rooms.push(hub);
    // わに そった へや
    const n = g.rng.int(5, 7);
    const a0 = g.rng.next() * Math.PI * 2;
    const ring = [];
    for (let k = 0; k < n; k++) {
      const a = a0 + (k / n) * Math.PI * 2;
      const x = Math.round(ccx + Math.cos(a) * RX * 0.72), y = Math.round(ccy + Math.sin(a) * RY * 0.72);
      const room = rectRoom(clamp(x - 3, 3, g.w - 10), clamp(y - 2, 4, g.h - 8), clamp(x + 3, 9, g.w - 4), clamp(y + 2, 8, g.h - 4));
      digRect(g, room.x0, room.y0, room.x1, room.y1);
      g.rooms.push(room);
      ring.push(room);
    }
    // へやを わの 道へ（外がわへ まっすぐ）・まん中へ のびる 道（3本）
    for (const room of ring) {
      const ax = Math.sign(room.cx - ccx), ay = Math.sign(room.cy - ccy);
      let x = room.cx, y = room.cy;
      for (let s = 0; s < 12 && !(d(x, y) >= 0.8); s++) {
        g.dig(x, y);
        if (Math.abs(room.cx - ccx) / RX > Math.abs(room.cy - ccy) / RY) x += ax; else y += ay;
      }
    }
    for (const room of g.rng.shuffle(ring.slice()).slice(0, 3)) lane(g, hub, room, true);
    return g.rooms;
  },

  // 神殿: 左右が おなじ 形（左半分を 作って 鏡うつし）。四角い へやを 3れつ × 3だん
  temple(g) {
    const half = Math.floor(g.w / 2);
    const rows = 3;
    const ch = Math.floor((g.h - 8) / rows);
    const cols = [];
    for (let r = 0; r < rows; r++) {
      const y0 = 4 + r * ch + g.rng.int(0, 1);
      const rh = clamp(g.rng.int(5, 7), 4, ch - 2);
      // 左の へや
      const lw = g.rng.int(6, 8);
      const lx0 = 3 + g.rng.int(0, 2);
      const left = rectRoom(lx0, y0, lx0 + lw - 1, y0 + rh - 1, { c: 0, r });
      // まん中の へや（左右 おなじ はば）
      const mw = g.rng.int(3, 4);
      const mid = rectRoom(half - mw, y0 + g.rng.int(0, 1), g.w - 1 - (half - mw), y0 + rh - 1, { c: 1, r });
      cols.push([left, mid]);
    }
    for (const [left, mid] of cols) {
      digRect(g, left.x0, left.y0, left.x1, left.y1);
      digRect(g, mid.x0, mid.y0, mid.x1, mid.y1);
    }
    // つなぐ: 左の へや → まん中の へや（どの だんも）・たての つなぎ（左の れつ と まん中の れつ を 1つずつ ちがう だんで）
    for (const [left, mid] of cols) lane(g, left, { cx: mid.x0, cy: left.cy }, g.rng.chance(0.5));
    for (let r = 0; r + 1 < rows; r++) {
      const [la, ma] = cols[r], [lb, mb] = cols[r + 1];
      if (r === 0 || g.rng.chance(0.6)) lane(g, la, lb, false);
      lane(g, { cx: ma.cx, cy: ma.cy }, { cx: mb.cx, cy: mb.cy }, true);
    }
    // 鏡うつし（左半分 → 右半分）
    for (let y = 0; y < g.h; y++) for (let x = g.w - half; x < g.w; x++) g.t[g.I(x, y)] = g.t[g.I(g.w - 1 - x, y)];
    for (const [left, mid] of cols) {
      g.rooms.push(left, mid, rectRoom(g.w - 1 - left.x1, left.y0, g.w - 1 - left.x0, left.y1, { c: 2, r: left.r }));
    }
    g.mirror = true;
    return g.rooms;
  },

  // 天空の回廊: 長い よこの 回廊（3マス はば）を ジグザグに つなぐ。回廊の とちゅうに 広い 足場
  corridor(g) {
    const step = 7;
    const x0 = 3, x1 = g.w - 4;
    const ys = [];
    for (let y = 5; y + 2 <= g.h - 5; y += step) ys.push(y);
    let side = g.rng.chance(0.5) ? 1 : -1;
    for (let k = 0; k < ys.length; k++) {
      const y = ys[k];
      digRect(g, x0, y, x1, y + 2);
      g.rooms.push(rectRoom(x0, y, x1, y + 2, { lane: true }));
      // 広い 足場（上か 下へ ふくらむ）
      for (let n = g.rng.int(1, 2); n > 0; n--) {
        const px = g.rng.int(x0 + 4, x1 - 9), up = g.rng.chance(0.5);
        const room = rectRoom(px, up ? y - 3 : y, px + g.rng.int(5, 7), up ? y + 2 : y + 5);
        if (room.y0 < 4 || room.y1 > g.h - 4) continue;
        digRect(g, room.x0, room.y0, room.x1, room.y1);
        g.rooms.push(room);
      }
      if (k + 1 < ys.length) {
        const inset = g.rng.int(2, 6);
        const cxx = side > 0 ? x1 - inset - 1 : x0 + inset;
        digRect(g, cxx, y + 3, cxx + 1, ys[k + 1] - 1);
        side = -side;
      }
    }
    return g.rooms;
  },

  // 地下墓地: 小さな 四角い へやが たくさん（1マス はばの 細い 道）
  crypt(g) {
    const cols = g.w >= 44 ? 5 : 4, rows = g.h >= 36 ? 4 : 3;
    const grid = roomGrid(g, cols, rows, { minW: 4, maxW: 6, minH: 3, maxH: 4 });
    linkGrid(g, grid, cols, rows, { wide: 0, loops: 3 });
    return g.rooms;
  },

  // からくりの工場: 大きな 四角い へや（2マス はばの まっすぐな 道。道には レール）
  factory(g) {
    const cols = 3, rows = g.h >= 34 ? 3 : 2;
    const grid = roomGrid(g, cols, rows, { minW: 7, maxW: 10, minH: 5, maxH: 7 });
    linkGrid(g, grid, cols, rows, { wide: 1, loops: 2 });
    return g.rooms;
  },
};

// 第117回: テーマの かざりの 数（[少ない, 多い]）。前の 3つ（earth・ice・lava）は 前と おなじ 数（makeLayout の 6)・7) の 式）
//   pillar … 柱（へやの 中）/ tree … 木（森）/ gear … 大きな 歯車（工場。かべぎわ）/ rail … 道に レール（工場）
const DECOR = {
  bolt: { pools: [0, 1], crystal: [6, 10], rubble: [2, 4], torch: [0, 2], pillar: [4, 8] },
  water: { pools: [2, 4], crystal: [2, 4], rubble: [0, 2], torch: [2, 4], pillar: [6, 10] },
  wind: { pools: [2, 3], crystal: [1, 3], rubble: [0, 1], torch: [0, 0], pillar: [2, 4] },
  dark: { pools: [0, 1], crystal: [1, 2], rubble: [4, 8], torch: [6, 10], pillar: [10, 16] },
  forest: { pools: [1, 3], crystal: [0, 0], rubble: [3, 6], torch: [0, 0], tree: [22, 34] },
  light: { pools: [1, 2], crystal: [6, 10], rubble: [0, 1], torch: [4, 6], pillar: [6, 10] },
  machine: { pools: [0, 1], crystal: [0, 1], rubble: [4, 8], torch: [3, 6], pillar: [2, 4], gear: [5, 9], rail: true },
};

// ───────────── 形（タイル・階段・宝箱の 場所）─────────────
const layoutCache = new Map();

// hidden … 第117回: この 階に かくし部屋を 作る（宝の洞窟の caveInfo の hiddenFloor。ひみつのダンジョンは 作らない）
export function layoutFloor(seed, lv, floor, floors, theme, hidden = false) {
  const key = `${seed}:${lv}:${floor}:${floors}:${theme}:${hidden ? 1 : 0}`;
  const hit = layoutCache.get(key);
  if (hit) return hit;
  const lay = makeLayout(seed, lv, floor, floors, theme, hidden);
  if (layoutCache.size > 64) layoutCache.delete(layoutCache.keys().next().value);
  layoutCache.set(key, lay);
  return lay;
}

function makeLayout(seed, lv, floor, floors, theme, hidden = false) {
  const rng = floorRng(seed, floor, 0x51ed);
  const L6 = Math.min(lv, 6);
  const w = 36 + L6 * 2 + rng.int(0, 4), h = 28 + L6 * 2 + rng.int(0, 3);
  // 第117回: 歯車（298）など 255 より 大きい タイルも 置くので 16ビット
  const t = new Uint16Array(w * h).fill(T.CAVE_WALL);
  const I = (x, y) => y * w + x;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? T.CAVE_WALL : t[I(x, y)]);
  const inner = (x, y) => x >= 2 && y >= 3 && x < w - 2 && y < h - 2;
  const dig = (x, y, v = T.CAVE_FLOOR) => { if (inner(x, y)) t[I(x, y)] = v; };
  const isBoss = floor === floors;
  const th = TM_THEMES[theme] || TM_THEMES.earth;
  const shape = th.shape || 'cave';
  const cave = shape === 'cave' || shape === 'forest';
  // 森は 広い へや・回り道が 多い・道は いつも 2マス はば（ほかは 前の 洞窟と おなじ 数）
  const CP = shape === 'forest' ? { rx: [4, 7], ry: [3, 5], loops: 2, wide: 1 } : { rx: [3, 6], ry: [2, 4], loops: 0, wide: 0.35 };

  // 1) へや（第117回: 洞窟・森 いがいは 形の 作り方〈SHAPES〉）
  let rooms = [];
  const g = { w, h, t, I, at, dig, rng, lv, rooms, lanes: new Set() };
  if (!cave) rooms = SHAPES[shape](g);
  const want = cave ? Math.min(10, 5 + Math.floor(lv / 2) + rng.int(0, 1)) : 0;
  for (let tries = 0; tries < 500 && rooms.length < want; tries++) {
    const rx = rng.int(CP.rx[0], CP.rx[1]), ry = rng.int(CP.ry[0], CP.ry[1]);
    const cx = rng.int(3 + rx, w - 4 - rx), cy = rng.int(4 + ry, h - 4 - ry);
    if (rooms.some((r) => Math.abs(r.cx - cx) < r.rx + rx + 3 && Math.abs(r.cy - cy) < r.ry + ry + 3)) continue;
    rooms.push({ cx, cy, rx, ry });
  }
  if (cave && rooms.length < 2) {
    rooms.length = 0;
    rooms.push({ cx: 8, cy: h - 8, rx: 4, ry: 3 }, { cx: w - 9, cy: 8, rx: 4, ry: 3 });
  }
  const blob = rng.int(0, 1e6);
  for (const r of cave ? rooms : []) {
    for (let y = r.cy - r.ry - 1; y <= r.cy + r.ry + 1; y++) {
      for (let x = r.cx - r.rx - 1; x <= r.cx + r.rx + 1; x++) {
        const d = ((x - r.cx) / (r.rx + 0.5)) ** 2 + ((y - r.cy) / (r.ry + 0.5)) ** 2;
        if (d < 1 + (hash2(x, y, blob) - 0.5) * 0.45) dig(x, y);
      }
    }
  }

  // 2) 道（プリム法で ぜんぶ つなぐ ＋ 回り道）
  const edges = [];
  const linked = [0];
  const d2 = (a, b) => (a.cx - b.cx) ** 2 + (a.cy - b.cy) ** 2;
  while (cave && linked.length < rooms.length) {
    let best = null;
    for (const i of linked) {
      for (let j = 0; j < rooms.length; j++) {
        if (linked.includes(j)) continue;
        const d = d2(rooms[i], rooms[j]);
        if (!best || d < best.d) best = { i, j, d };
      }
    }
    linked.push(best.j);
    edges.push([best.i, best.j]);
  }
  const loops = cave && rooms.length > 3 ? 1 + (lv >= 4 ? 1 : 0) + CP.loops : 0;
  for (let k = 0; k < loops; k++) {
    const i = rng.int(0, rooms.length - 1), j = rng.int(0, rooms.length - 1);
    if (i !== j && !edges.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) edges.push([i, j]);
  }
  for (const [i, j] of edges) {
    const a = rooms[i], b = rooms[j];
    const wide = rng.chance(CP.wide);
    const carve = (x, y) => {
      dig(x, y);
      if (wide) { dig(x + 1, y); dig(x, y + 1); dig(x + 1, y + 1); }
    };
    let x = a.cx, y = a.cy;
    for (let step = 0; step < 800 && (x !== b.cx || y !== b.cy); step++) {
      carve(x, y);
      const dx = b.cx - x, dy = b.cy - y;
      if (rng.chance(0.14)) {
        // よりみち（くねくね）
        if (dy !== 0 && rng.chance(0.5)) x = clamp(x + (rng.chance(0.5) ? 1 : -1), 3, w - 4);
        else if (dx !== 0) y = clamp(y + (rng.chance(0.5) ? 1 : -1), 4, h - 4);
        continue;
      }
      if (dx !== 0 && (dy === 0 || rng.next() < Math.abs(dx) / (Math.abs(dx) + Math.abs(dy)))) x += Math.sign(dx);
      else y += Math.sign(dy);
    }
    while (x !== b.cx) { carve(x, y); x += Math.sign(b.cx - x); }
    while (y !== b.cy) { carve(x, y); y += Math.sign(b.cy - y); }
    carve(x, y);
  }

  // 3) かべの ふちを けずる（洞窟・森だけ）
  const rough = rng.int(0, 1e6);
  for (let y = 4; y < h - 3 && cave; y++) {
    for (let x = 3; x < w - 3; x++) {
      if (t[I(x, y)] !== T.CAVE_WALL) continue;
      let nf = 0;
      for (const [dx, dy] of DIRS) if (t[I(x + dx, y + dy)] === T.CAVE_FLOOR) nf++;
      if (nf && hash2(x, y, rough) < 0.08 * nf) t[I(x, y)] = T.CAVE_FLOOR;
    }
  }
  // へやの ふちに ぽつんと できた ゆか（どこにも つながらない）は かべに もどす
  {
    const seen = new Uint8Array(w * h);
    const q = [I(rooms[0].cx, rooms[0].cy)];
    seen[q[0]] = 1;
    while (q.length) {
      const i = q.pop();
      const x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of DIRS) {
        const j = I(x + dx, y + dy);
        if (!seen[j] && t[j] === T.CAVE_FLOOR) { seen[j] = 1; q.push(j); }
      }
    }
    for (let i = 0; i < t.length; i++) if (t[i] === T.CAVE_FLOOR && !seen[i]) t[i] = T.CAVE_WALL;
  }

  // 階段を 置く ところ: 下が ゆか。上が かべだと なお よい。へやの まんなかに ちかい ほど よい
  const stairSpot = (r, avoid = []) => {
    let best = null;
    for (let y = r.cy - r.ry - 1; y <= r.cy + r.ry; y++) {
      for (let x = r.cx - r.rx; x <= r.cx + r.rx; x++) {
        if (at(x, y) !== T.CAVE_FLOOR || at(x, y + 1) !== T.CAVE_FLOOR) continue;
        if (avoid.some((p) => Math.abs(p.x - x) + Math.abs(p.y - y) < 4)) continue;
        const score = (at(x, y - 1) === T.CAVE_WALL ? 0 : 3) + Math.abs(x - r.cx) * 0.5 + Math.abs(y - r.cy) * 0.3 + hash2(x, y, blob + 7) * 0.2;
        if (!best || score < best.score) best = { x, y, score };
      }
    }
    if (best) return { x: best.x, y: best.y };
    // へやの 中に なければ 地図の どこかで いちばん ちかい ところ
    let far = null;
    for (let y = 3; y < h - 3; y++) {
      for (let x = 2; x < w - 2; x++) {
        if (at(x, y) !== T.CAVE_FLOOR || at(x, y + 1) !== T.CAVE_FLOOR) continue;
        if (avoid.some((p) => Math.abs(p.x - x) + Math.abs(p.y - y) < 4)) continue;
        const d = Math.abs(x - r.cx) + Math.abs(y - r.cy);
        if (!far || d < far.d) far = { x, y, d };
      }
    }
    return far ? { x: far.x, y: far.y } : { x: r.cx, y: r.cy };
  };

  // 4) のぼり階段 → いちばん 遠い へや
  const entry = floor === 1 ? rooms.reduce((bi, r, i) => (r.cy > rooms[bi].cy ? i : bi), 0) : rng.int(0, rooms.length - 1);
  const up = stairSpot(rooms[entry]);
  t[I(up.x, up.y)] = T.STAIRS_UP;
  t[I(up.x, up.y + 1)] = T.CAVE_FLOOR;
  // 階段の 2つ下（かべなら 1つ下）に 着く（階段が 人に かくれない ように）
  const below = (p) => ({ x: p.x, y: at(p.x, p.y + 2) === T.CAVE_FLOOR ? p.y + 2 : p.y + 1 });
  const arrive = below(up);
  const bfs = (blocked) => {
    const dist = new Int32Array(w * h).fill(-1);
    const q = new Int32Array(w * h);
    let qh = 0, qt = 0;
    const s0 = I(arrive.x, arrive.y);
    dist[s0] = 0;
    q[qt++] = s0;
    while (qh < qt) {
      const i = q[qh++];
      const x = i % w, y = (i / w) | 0;
      for (const [dx, dy] of DIRS) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (dist[j] >= 0 || !WALK.has(t[j]) || blocked?.has(j)) continue;
        dist[j] = dist[i] + 1;
        q[qt++] = j;
      }
    }
    return dist;
  };
  // ゆかの ぜんぶに 行けるか（blocked … 宝箱・主の いる ところ）
  const blocked = new Set();
  const allReachable = () => {
    const dist = bfs(blocked);
    for (let i = 0; i < t.length; i++) if (WALK.has(t[i]) && !blocked.has(i) && dist[i] < 0) return false;
    return true;
  };
  let dist = bfs();
  const order = rooms.map((r, i) => ({ r, i, d: dist[I(r.cx, r.cy)] })).filter((o) => o.i !== entry).sort((a, b) => b.d - a.d);
  const target = order[0] || { r: rooms[entry], i: entry };

  let down = null, hall = null, boss = null, exitGate = null;
  const bossChests = [];
  if (!isBoss) {
    down = stairSpot(target.r, [up, arrive]);
    t[I(down.x, down.y)] = T.STAIRS_DOWN;
    t[I(down.x, down.y + 1)] = T.CAVE_FLOOR;
  } else {
    // 主の 大広間（のぼり階段と かさならない へや）
    for (const o of order.length ? order : [target]) {
      const x0 = clamp(o.r.cx - 6, 2, w - 2 - HALL_W), y0 = clamp(o.r.cy - 4, 3, h - 3 - HALL_H);
      const overlap = up.x >= x0 - 2 && up.x <= x0 + HALL_W + 1 && up.y >= y0 - 2 && up.y <= y0 + HALL_H + 1;
      if (overlap && o !== order[order.length - 1]) continue;
      hall = { x: x0, y: y0, w: HALL_W, h: HALL_H };
      break;
    }
    for (let y = hall.y; y < hall.y + hall.h; y++) for (let x = hall.x; x < hall.x + hall.w; x++) t[I(x, y)] = T.BOSS_FLOOR;
    t[I(up.x, up.y)] = T.STAIRS_UP;
    boss = { x: hall.x + 6, y: hall.y + 2 };
    for (let y = boss.y - 1; y <= boss.y; y++) for (let x = boss.x - 1; x <= boss.x + 1; x++) blocked.add(I(x, y));
    for (const bx of [hall.x + 2, hall.x + 10]) {
      bossChests.push({ x: bx, y: hall.y + 2 });
      blocked.add(I(bx, hall.y + 2));
    }
    exitGate = { x: boss.x, y: hall.y + 6 };
    // はしら（道を ふさぐ ときは 置かない）
    for (const [px, py] of [[hall.x + 1, hall.y + 5], [hall.x + 11, hall.y + 5], [hall.x + 1, hall.y + 1], [hall.x + 11, hall.y + 1]]) {
      const old = t[I(px, py)];
      t[I(px, py)] = T.PILLAR;
      if (!allReachable()) t[I(px, py)] = old;
    }
    if (TM_THEMES[theme].dark) {
      for (const tx of [hall.x + 3, hall.x + 9]) if (at(tx, hall.y - 1) === T.CAVE_WALL) t[I(tx, hall.y - 1)] = T.TORCH;
    }
  }
  const inHall = (x, y, pad = 0) => !!hall && x >= hall.x - pad && y >= hall.y - pad && x < hall.x + hall.w + pad && y < hall.y + hall.h + pad;
  const downArrive = down && below(down);
  const keyPts = [up, arrive, { x: up.x, y: up.y + 1 }, down, downArrive, down && { x: down.x, y: down.y + 1 }].filter(Boolean);
  const nearKey = (x, y, r) => keyPts.some((p) => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r);
  dist = bfs(blocked);

  // 5) 宝箱（すみっこ・行き止まり。遠い ところから）
  const wallsAround = (x, y) => DIRS.filter(([dx, dy]) => at(x + dx, y + dy) === T.CAVE_WALL).length;
  const chests = [];
  const nChest = isBoss ? rng.int(1, 2) : rng.int(2, 3) + (lv >= 5 ? 1 : 0);
  // すみっこ（かべ 2つ いじょう）→ たりなければ かべぎわ でも
  for (const [minWalls, gap] of [[2, 7], [1, 4]]) {
    const spots = [];
    for (let y = 3; y < h - 2; y++) {
      for (let x = 2; x < w - 2; x++) {
        const i = I(x, y);
        if (t[i] !== T.CAVE_FLOOR || blocked.has(i) || dist[i] < 5 || inHall(x, y, 1) || nearKey(x, y, 2) || wallsAround(x, y) < minWalls) continue;
        spots.push({ x, y, s: dist[i] + rng.next() * 18 });
      }
    }
    spots.sort((a, b) => b.s - a.s);
    for (const sp of spots) {
      if (chests.length >= nChest) break;
      if (chests.some((c) => Math.abs(c.x - sp.x) + Math.abs(c.y - sp.y) < gap)) continue;
      const i = I(sp.x, sp.y);
      blocked.add(i);
      if (allReachable()) chests.push({ x: sp.x, y: sp.y });
      else blocked.delete(i);
    }
  }
  const nearThing = (x, y, r) => nearKey(x, y, r) || chests.some((c) => Math.abs(c.x - x) <= r && Math.abs(c.y - y) <= r) || inHall(x, y, 1);

  // 6) 水たまり（炎の 洞窟は ようがん。とおれない。第117回: 回廊は 雲・森は 沼の 色。DECOR）
  const DC = DECOR[theme] || null;
  const pools = DC ? rng.int(DC.pools[0], DC.pools[1]) : theme === 'earth' ? rng.int(0, 1) : rng.int(1, 2);
  // 第117回: 新しい テーマは 四角い へやにも（少し 小さい へやでも 置く。神殿の 水路・回廊の 雲）
  const poolOk = (r) => (DC ? r.rx >= 3 && r.ry >= 2 && !r.lane : r.rx >= 4 && r.ry >= 3);
  const poolRooms = rng.shuffle(rooms.filter((r, i) => i !== entry && r !== target.r && poolOk(r)));
  for (const r of poolRooms.slice(0, pools)) {
    const changed = [];
    const px = r.cx + rng.int(-1, 1), py = r.cy + rng.int(-1, 1);
    const prx = r.rx - (DC ? 1.2 : 1.8), pry = r.ry - (DC ? 0.7 : 1.2);
    for (let y = r.cy - r.ry; y <= r.cy + r.ry; y++) {
      for (let x = r.cx - r.rx; x <= r.cx + r.rx; x++) {
        if (at(x, y) !== T.CAVE_FLOOR || nearThing(x, y, 2)) continue;
        if (((x - px) / prx) ** 2 + ((y - py) / pry) ** 2 >= 1) continue;
        changed.push(I(x, y));
        t[I(x, y)] = T.CAVE_WATER;
      }
    }
    if (!allReachable()) for (const i of changed) t[i] = T.CAVE_FLOOR;
  }

  // 7) 水晶（かべぎわ。とおれない）・がれき・たいまつ
  const nCrystal = DC ? rng.int(DC.crystal[0], DC.crystal[1]) : theme === 'ice' ? rng.int(8, 14) : theme === 'lava' ? rng.int(3, 6) : rng.int(2, 5);
  for (let k = 0, tries = 0; k < nCrystal && tries < 300; tries++) {
    const x = rng.int(3, w - 4), y = rng.int(4, h - 4);
    if (at(x, y) !== T.CAVE_FLOOR || wallsAround(x, y) < 1 || nearThing(x, y, 2)) continue;
    t[I(x, y)] = T.CRYSTAL;
    if (allReachable()) k++;
    else t[I(x, y)] = T.CAVE_FLOOR;
  }
  const nRubble = DC ? rng.int(DC.rubble[0], DC.rubble[1]) : theme === 'ice' ? rng.int(2, 4) : rng.int(7, 13);
  for (let k = 0, tries = 0; k < nRubble && tries < 300; tries++) {
    const x = rng.int(3, w - 4), y = rng.int(4, h - 4);
    if (at(x, y) !== T.CAVE_FLOOR || nearThing(x, y, 1)) continue;
    t[I(x, y)] = T.RUBBLE;
    k++;
  }
  const nTorch = DC ? rng.int(DC.torch[0], DC.torch[1]) : th.dark ? rng.int(4, 8) : rng.int(0, 2);
  for (let k = 0, tries = 0; k < nTorch && tries < 400; tries++) {
    const x = rng.int(2, w - 3), y = rng.int(3, h - 4);
    if (at(x, y) !== T.CAVE_WALL || !WALK.has(at(x, y + 1))) continue;
    if (inHall(x, y, 1)) continue;
    t[I(x, y)] = T.TORCH;
    k++;
  }

  // 8) 第117回: テーマの かざり（柱・木・歯車・レール）。前の 3つの テーマには ない（前と おなじ 形）
  if (DC) {
    // 置いて、ぜんぶの ゆかへ 行けなく なったら もどす。mirror … 神殿は 左右 おなじ 所にも
    const place = (x, y, v) => {
      const pts = g.mirror && w - 1 - x !== x ? [[x, y], [w - 1 - x, y]] : [[x, y]];
      if (pts.some(([px, py]) => at(px, py) !== T.CAVE_FLOOR || nearThing(px, py, 1))) return false;
      for (const [px, py] of pts) t[I(px, py)] = v;
      if (allReachable()) return true;
      for (const [px, py] of pts) t[I(px, py)] = T.CAVE_FLOOR;
      return false;
    };
    // 柱（へやの 中。かべから 1マス はなれた 所。地下墓地では 墓石の ように ならぶ）
    if (DC.pillar) {
      const n = rng.int(DC.pillar[0], DC.pillar[1]);
      const inRooms = rooms.filter((r) => r.x0 !== undefined && r.x1 - r.x0 >= 4 && r.y1 - r.y0 >= 3 && !r.lane);
      for (let k = 0, tries = 0; k < n && tries < 400 && inRooms.length; tries++) {
        const r = rng.pick(inRooms);
        const x = r.x0 + 1 + 2 * rng.int(0, Math.floor((r.x1 - r.x0 - 2) / 2)), y = r.y0 + 1 + rng.int(0, Math.max(0, r.y1 - r.y0 - 2));
        if (inHall(x, y, 1)) continue;
        if (place(x, y, T.PILLAR)) k++;
      }
    }
    // 木（森。どこでも。道を ふさがない）
    if (DC.tree) {
      const n = rng.int(DC.tree[0], DC.tree[1]);
      for (let k = 0, tries = 0; k < n && tries < 600; tries++) {
        const x = rng.int(3, w - 4), y = rng.int(4, h - 4);
        if (inHall(x, y, 1)) continue;
        if (place(x, y, T.TREE)) k++;
      }
    }
    // 大きな 歯車（工場。かべぎわ）
    if (DC.gear) {
      const n = rng.int(DC.gear[0], DC.gear[1]);
      for (let k = 0, tries = 0; k < n && tries < 400; tries++) {
        const x = rng.int(3, w - 4), y = rng.int(4, h - 4);
        if (wallsAround(x, y) < 1 || inHall(x, y, 1)) continue;
        if (place(x, y, T.BIG_GEAR)) k++;
      }
    }
    // レール（工場の 道。歩ける）
    if (DC.rail) {
      for (const i of g.lanes) {
        const x = i % w, y = (i / w) | 0;
        if (t[i] === T.CAVE_FLOOR && !inHall(x, y, 1) && !nearKey(x, y, 1)) t[i] = T.RAIL;
      }
    }
  }

  // 9) 第117回: かくし部屋（かべの 中の 小べや。入り口は がれき。宝箱 1つ）
  const hiddenChest = hidden && !isBoss ? hiddenRoom() : null;
  function hiddenRoom() {
    for (let tries = 0; tries < 400; tries++) {
      const cx = rng.int(5, w - 6), cy = rng.int(6, h - 5);
      let solid = true;
      for (let y = cy - 2; y <= cy + 2 && solid; y++) for (let x = cx - 2; x <= cx + 2; x++) if (at(x, y) !== T.CAVE_WALL) { solid = false; break; }
      if (!solid) continue;
      for (const [dx, dy] of rng.shuffle(DIRS.slice())) {
        // 小べやの ふちから まっすぐ 進んで、2〜5マスで ゆかに 出る 道
        const path = [];
        let x = cx + dx * 2, y = cy + dy * 2, ok = false;
        for (let k = 0; k < 6; k++) {
          const v = at(x, y);
          if (WALK.has(v) && v !== T.BOSS_FLOOR && !inHall(x, y, 1) && !blocked.has(I(x, y)) && !nearThing(x, y, 0)) { ok = path.length >= 1; break; }
          if (v !== T.CAVE_WALL) break;
          // 道の 横は かべ（ほかの ゆかに ふれない）
          if (WALK.has(at(x + dy, y + dx)) || WALK.has(at(x - dy, y - dx))) break;
          path.push([x, y]);
          x += dx;
          y += dy;
        }
        if (!ok || path.length > 4) continue;
        for (let y2 = cy - 1; y2 <= cy + 1; y2++) for (let x2 = cx - 1; x2 <= cx + 1; x2++) t[I(x2, y2)] = T.CAVE_FLOOR;
        path.forEach(([px, py], k) => { t[I(px, py)] = k === path.length - 1 ? T.RUBBLE : T.CAVE_FLOOR; });
        return { x: cx, y: cy };
      }
    }
    return null;
  }

  let walkable = 0;
  for (let i = 0; i < t.length; i++) if (WALK.has(t[i])) walkable++;
  return { w, h, tiles: t, up, arrive, down, downArrive, hall, boss, exitGate, chests, bossChests, hiddenChest, walkable, shape };
}

// 第142回 T: 主を たおした あと、その 人が まだ 開けて いない 宝箱（卵は べつに 数える）の 数。chests … c.chests
export function caveLeft(chests, rec) {
  const out = { chests: 0, eggs: 0 };
  const { floors } = caveInfo(rec.seed, rec.lv);
  for (let f = 1; f <= floors; f++) for (const ch of buildTreasureFloor(floorMapId(rec, f))?.chests || []) if (!chests?.[ch.id]) out[ch.egg ? 'eggs' : 'chests']++;
  return out;
}

// ───────────── マップ（MAPS に 入れる 形）─────────────
export function buildTreasureFloor(id) {
  const p = parseFloorId(id);
  if (!p) return null;
  const info = caveInfo(p.seed, p.lv);
  if (p.floor > info.floors) return null;
  const { seed, lv, floor } = p;
  const theme = info.theme;
  const th = TM_THEMES[theme];
  // 第117回: かくし部屋の ある 階（caveInfo の hiddenFloor）。となりの 階の 形も おなじ きまりで 引く
  const layOf = (f) => layoutFloor(seed, lv, f, info.floors, theme, f === info.hiddenFloor);
  const lay = layOf(floor);
  const tm = { seed, lv, map: p.spot.map, x: p.spot.x, y: p.spot.y };
  const flag = clearedFlag(seed);
  // 第117回: 塔・回廊は 上へ のぼる（「〇階」）。ほかは 地下
  const name = th.up ? `${info.caveName}　${floor}階` : `${info.caveName}　地下${floor}階`;
  const zone = ensureEncounterTable(lv, theme);

  const warps = [], triggers = [], npcs = [], chests = [], gates = [];
  if (floor === 1) {
    // 出口（地上の 地図の 場所へ もどる。world/treasure.js）
    triggers.push({ id: 'tm_exit', x: lay.up.x, y: lay.up.y, w: 1, h: 1, script: 'tm_exit' });
  } else {
    const prev = layOf(floor - 1);
    warps.push({ x: lay.up.x, y: lay.up.y, to: { map: floorMapId(tm, floor - 1), x: prev.downArrive.x + 0.5, y: prev.downArrive.y + 0.5, dir: 'down' } });
  }
  if (lay.down) {
    const next = layOf(floor + 1);
    warps.push({ x: lay.down.x, y: lay.down.y, to: { map: floorMapId(tm, floor + 1), x: next.arrive.x + 0.5, y: next.arrive.y + 0.5, dir: 'down' } });
  }
  const pre = chestPrefix(seed);
  lay.chests.forEach((c, i) => {
    chests.push({ id: `${pre}${floor}_${i}`, x: c.x, y: c.y, ...chestLoot(floorRng(seed, floor, 0xc0 + i), lv, 'normal', info) });
  });
  // 第117回: かくし部屋の 宝箱
  if (lay.hiddenChest) chests.push({ id: `${pre}h`, x: lay.hiddenChest.x, y: lay.hiddenChest.y, ...chestLoot(floorRng(seed, floor, 0xa7), lv, 'hidden', info) });
  if (lay.hall) {
    const h = lay.hall;
    lay.bossChests.forEach((c, i) => {
      chests.push({ id: `${pre}b${i}`, x: c.x, y: c.y, ...chestLoot(floorRng(seed, floor, 0xb0 + i), lv, i ? 'bossB' : 'bossA', info), show: { all: [flag] } });
    });
    // 第117回: 魔物の 卵の 宝箱（主の いた 所。1人 1こ。中みは 開けた 時に きまる〈world/eggs.js〉）
    chests.push({ id: `${pre}e`, x: lay.boss.x, y: lay.boss.y, egg: { theme, gold: info.gold, mystery: info.mystery, lv }, show: { all: [flag] } });
    npcs.push(npc('tm_boss', MONSTERS[info.boss]?.name || '洞窟の主', [lay.boss.x, lay.boss.y], `mon:${info.boss}`, 'tm_boss', { big: true, show: { not: [flag] } }));
    triggers.push({ id: 'tm_boss_room', x: h.x, y: h.y, w: h.w, h: 6, script: 'tm_boss', show: { not: [flag] } });
    // 主を たおすと 出口が あらわれる
    gates.push({ x: lay.exitGate.x, y: lay.exitGate.y, closed: T.BOSS_FLOOR, open: T.STAIRS_UP, flag });
    triggers.push({ id: 'tm_exit_boss', x: lay.exitGate.x, y: lay.exitGate.y, w: 1, h: 1, script: 'tm_exit', show: { all: [flag] } });
  }
  const safe = (x, y) => (lay.hall && x >= lay.hall.x - 1 && y >= lay.hall.y - 1 && x <= lay.hall.x + lay.hall.w && y <= lay.hall.y + lay.hall.h)
    || (Math.abs(x - lay.arrive.x) <= 2 && Math.abs(y - lay.arrive.y) <= 2);
  return {
    // theme … 画面の 色の かえかた（第117回: テーマの palette。洞窟の テーマは tm.theme）
    id, name, kind: 'dungeon', bgm: 'cave', dark: th.dark,
    theme: th.palette || undefined, enemyLv: enemyLvOf(lv, floor), enemyCurve: true, enemyPow: tmCavePow(lv),
    w: lay.w, h: lay.h, tiles: lay.tiles.slice(), gates,
    npcs, chests, signs: [], warps, triggers, sparkles: [], roofs: [],
    zoneAt: (x, y) => (safe(x, y) ? 'safe:tm' : zone),
    areaName: () => name,
    spawnCounts: { [zone]: clamp(4 + Math.round(lay.walkable / 110), 5, 11) },
    tm: {
      seed, lv, floor, floors: info.floors, theme, boss: info.boss, spot: p.spot, gold: info.gold, mystery: info.mystery, shape: th.shape,
      arrive: { x: lay.arrive.x + 0.5, y: lay.arrive.y + 0.5 },
    },
  };
}
