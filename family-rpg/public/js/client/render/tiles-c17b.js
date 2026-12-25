// 第5部 第3章 第2幕「ねむる卵の船」の じめん（1941〜1960。第159回）。render/tiles-c9a.js が まぜる
//   ゆりかごの 間 c17b_cradle … 寝る 前の 部屋の 静けさ: FLOOR（つぎはぎの 布団のような、ふかふかの 床）・AISLE（通り道の 板。はしに 足もとの 灯りの 玉）・CLEAR（一番 奥の、丸い 部屋の 敷物）・SHELL（からの かけら。うすい 虹色）・WALL・RIB（船の あばら）
//   船の 庭 c17b_garden … GRASS・FLOWER・WAY・SKY（うその 空の 板の かべ）
//   ・variant = ばしょ（4×4マス）＋ 64 … 足もとの 灯りの 玉、mask = となりの 地面の 入りこみ（tiles-c17a.js と おなじ）
//   ・立って いる 物の 絵は c17b-scene-parts.js。灯りの 光は c17b-air.js
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, wide, mod, near, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { over, wallOf } from './tiles-c16bc.js';

const t = (k) => T[`C17B_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18;

// ═════ ゆりかごの 間 ═════
// 布団の 床: 16×16の 四角の つぎはぎ。ぬい目と、ふっくらした かげ。色は 近い 4つ（青緑・こけ・藍・灰）
const QUILT = [['#54707a', '#5e7c84', '#6a8a90', '#435c68'], ['#5a7668', '#648272', '#72907e', '#486056'], ['#586a86', '#627692', '#7084a0', '#465672'], ['#607078', '#6a7c84', '#788a92', '#4e5c66']];
const quiltPx = (C, star) => (X, Y) => {
  const A = mod(X >> 4, 4), B = mod(Y >> 4, 4), q = C[Math.floor(H(A, B, 1801) * C.length)], x = X & 15, y = Y & 15, n = wide(X, Y, 16, 1803);
  if (x === 0 || y === 0) return q[3]; if (x === 15 || y === 15) return mix(q[3], q[0], 0.5); if ((x === 2 || x === 13) && y % 4 === 1 && y > 1 && y < 14) return q[2]; if ((y === 2 || y === 13) && x % 4 === 1 && x > 1 && x < 14) return q[2];
  if (star) { const h = H(A, B, 1805), a = Math.abs(x - 8), b = Math.abs(y - 8); if (h > 0.9) { const d = Math.hypot(x - 7.6, y - 8), e = Math.hypot(x - 9.6, y - 7); if (d < 4.2 && e > 3.6) return star[1]; } else if (h > 0.72 && Math.sqrt(a) + Math.sqrt(b) < 1.9) return star[a + b < 2 ? 0 : 1]; } // ぬいとりの 月と 星
  const e = Math.min(x, 15 - x) + Math.min(y, 15 - y); return x + y < 9 && e > 3 ? q[1] : x + y > 22 ? mix(q[0], q[3], 0.4) : n > 0.66 ? q[1] : q[0];
};
const floorPx = quiltPx(QUILT), clearPx = quiltPx([['#746c92', '#8078a0', '#8e88ae', '#5e5878'], ['#667a8e', '#72889a', '#8298aa', '#526476'], ['#7c7490', '#8a829e', '#9a94ae', '#645c78']], ['#fff0c0', '#d8c49c']);
// 通り道: 細長い 板（よこ 32・たて 16）。すあしで 歩けそうな、あたたかい 灰いろ
const aislePx = (X, Y) => { const r = Y >> 4, u = mod(X + (r & 1) * 16, 32), y = Y & 15, n = wide(X, Y, 16, 1811) * 0.6 + wide(X, Y, 8, 1813) * 0.4; if (u === 0 || y === 0) return '#6c6a66'; if (u === 1 || y === 1) return '#b8b09c'; if ((u === 4 || u === 28) && (y === 4 || y === 12)) return '#cac2ac'; if ((u === 5 || u === 29) && (y === 5 || y === 13)) return '#74706a'; return n > 0.62 ? '#a69e8c' : n < 0.36 ? '#8e887c' : '#9a9384'; };
const EDGE = ['#a8b0a4', 0.08, '#4c5458', 0.13], floor = over(floorPx, [aislePx, clearPx], EDGE), clearG = over(clearPx, [aislePx, floorPx], ['#d8c49c', 0.08, '#4c4868', 0.12]), aisleG = over(aislePx, [floorPx, clearPx], EDGE);
// 足もとの 灯りの 玉（灯って いない 時の 形。光は c17b-air.js が 足す）
const aisle = (p, v, f, m) => { aisleG(p, v & 63, f, m); if (v & 64) { p.ellipse(7.5, 8.5, 3.6, 3.2, '#5c5850'); p.ellipse(7.5, 7.6, 3.4, 3, '#c8b48c'); p.ellipse(7.5, 7.4, 2.4, 2, '#e8d4a4'); p.set(6, 6, '#fff8e0'); p.set(7, 6, '#fff8e0'); } };
// からの かけら: 内がわが 虹色
const SH = [['#8c94a0', '#f4f0f4', '#ffd8e4'], ['#8c94a0', '#ecf4f8', '#c8ecf8'], ['#8c94a0', '#f8f4e8', '#fff0b8'], ['#8c94a0', '#f0ecfc', '#dcd0ff']];
const shell = (p, v, f, m) => { floor(p, v, f, m); const q = v & 15; for (let i = 0; i < 4; i++) { const x = 3 + Math.floor(H(i, q, 1821) * 9), y = 3 + Math.floor(H(i, q, 1822) * 10), c = SH[Math.floor(H(i, q, 1823) * 4)], w = i & 1 ? 1 : 2; p.hline(x, x + w + 1, y + 2, '#40505c'); p.hline(x - 1, x + w, y + 1, c[1]); p.hline(x, x + w, y, c[2]); p.set(x + w + 1, y, '#ffffff'); p.set(x + w + 1, y + 1, c[0]); } };
// かべ: 夜の 青緑の 板。上の ほうに、ねむる 前の 灯りの ような 金の 細い 線。腰の 高さまで 布ばり
const wface = (X, Y, y) => { const u = X & 31, n = wide(X, Y, 8, 1831); if (y < 1) return '#a8b0a0'; if (y === 3) return '#e8c888'; if (y === 4) return '#5c5a50'; if (y > 8) { const k = X & 7; return y === 9 ? '#8c98a0' : k === 0 ? '#3c4e5c' : k < 3 ? '#5e7484' : '#506474'; } if (u === 0) return '#344650'; if (u === 1) return '#7a8e90'; return n > 0.6 ? '#5a6e74' : '#4e6068'; };
const wtop = (X, Y) => { const n = wide(X, Y, 8, 1833) * 0.6 + wide(X, Y, 16, 1834) * 0.4; return n > 0.6 ? '#2c3a48' : n < 0.4 ? '#222e3a' : '#273441'; };
// 船の あばら: まるい 太い 骨組みが 床から 立つ（やさしい クリーム色。竜の あばら骨にも 見える）
const rface = (X, Y, y) => {
  const u = X & 31, n = wide(X, Y, 8, 1841), C = ['#5c584e', '#9c9480', '#c4baa0', '#dcd2b4', '#d0c6a8', '#b8ae94', '#a0967e', '#7c7464', '#4c4a44']; if (y < 2) return y ? '#b8ae94' : '#ece2c4';
  const top = Math.max(0, 9 - Math.sqrt(Math.max(0, 144 - (u - 20) ** 2))) + 2.2; if (u >= 8 && y > top + 1.6) { const k = u & 3; return y > 13 ? '#3c4e5c' : k === 0 ? '#465a66' : n > 0.6 ? '#647a86' : '#566c78'; } // 骨の 間は 布ばり。上は まるい
  if (u >= 8) return y > top ? '#5c584e' : y > top - 1.6 ? '#a0967e' : '#c4baa0'; return y === 8 && u > 1 && u < 7 ? '#8c8470' : C[u];
};
const rtop = (X, Y) => { const y = Y & 15, n = wide(X, Y, 8, 1843); if (mod(X, 16) === 8) return y > 2 && y < 13 ? '#8c8470' : '#5c584e'; const c = ['#5c584e', '#8c8470', '#b4aa90', '#d0c6a8', '#e4dabc', '#e0d6b8', '#d4caac', '#c8bea0', '#bcb296', '#b0a68c', '#a49a82', '#989078', '#8c8470', '#7c7464', '#686256', '#4c4a44'][y]; return n > 0.7 ? mix(c, '#8cb06c', 0.4) : c; };
const wall = wallOf(wface, wtop, ['#a8b0a0', '#4c5c64', '#1a242e']), rib = wallOf(rface, rtop, ['#ece2c4', '#a0967e', '#2c3038']);

// ═════ 船の 庭 ═════（GRASS 紫の 草・FLOWER 小さな 花・WAY 月の 色の 石の 道・SKY はって ある 夜空の 板）
const PG = ['#4c3f80', '#5d4e96', '#7262ac', '#8b7cc2', '#ab9cda'];
const grassP = (X, Y) => { const n = wide(X, Y, 8, 1851) * 0.55 + wide(X, Y, 16, 1853) * 0.45, h = H(X, Y >> 2, 1855), b = Y & 3; let c = n > 0.62 ? PG[2] : n < 0.36 ? '#54478a' : PG[1]; if (h > 0.93) c = b === 0 ? PG[4] : b < 3 ? PG[3] : PG[0]; else if (h > 0.8) c = b < 2 ? PG[2] : c; else if (h < 0.05) c = '#50438a'; else if (n > 0.7 && h > 0.6) c = '#6474b4'; return c; };
const PET = [['#f4e8ff', '#c8b0f0'], ['#ffe8a8', '#e8b870'], ['#c8ecff', '#88b8e8'], ['#ffd0e8', '#e098c8']];
const flowerP = (X, Y) => { const A = mod(X >> 3, 8), B = mod(Y >> 3, 8), h = H(A, B, 1861); if (h > 0.4) { const c = PET[Math.floor(H(A, B, 1862) * 4)], x = (X & 7) - 2 - Math.floor(H(A, B, 1863) * 3), y = (Y & 7) - 2 - Math.floor(H(A, B, 1864) * 2), a = Math.abs(x), b = Math.abs(y); if (!a && !b) return '#fff8d0'; if (a + b === 1) return c[0]; if (a === 1 && b === 1) return c[1]; if (!x && (y === 2 || y === 3)) return '#5c8c7c'; if (x === 1 && y === 2) return PG[0]; } return grassP(X, Y); };
// 石の 道: まるい 平らな 石を しきつめる。目地に 紫の 草
const wayP = (X, Y) => { let a = 99, b = 99, id = 0, dx = 0, dy = 0; const cx = X >> 4, cy = Math.floor(Y / 12.8); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = cx + i, w = cy + j, A = mod(u, 4), B = mod(w, 5), px = u * 16 + 8 + (H(A, B, 1871) - 0.5) * 7 + (B & 1) * 4, py = w * 12.8 + 6.4 + (H(A, B, 1872) - 0.5) * 5, ex = X + 0.5 - px, ey = (Y + 0.5 - py) * 1.25, d = Math.hypot(ex, ey); if (d < a) { b = a; a = d; id = A * 5 + B; dx = ex; dy = ey; } else if (d < b) b = d; } const e = b - a; if (e < 1.4) return H(X >> 1, Y >> 1, 1873) > 0.6 ? PG[2] : '#4a4474'; const n = wide(X, Y, 8, 1874), T = [['#a8a4c0', '#c4c0d4', '#dcd8e6', '#8884a4'], ['#a09cb4', '#bcb8c8', '#d4d0dc', '#807c98'], ['#acb0c8', '#c8ccdc', '#e0e4ee', '#8c90ac']][id % 3]; if (e < 3) return dx + dy < 0 ? T[2] : T[3]; return dx + dy < -5 || n > 0.66 ? T[1] : T[0]; };
const GE = ['#ab9cda', 0.07, '#3c3468', 0.13], grassG = over(grassP, [wayP, flowerP], GE), flowerG = over(flowerP, [grassP, wayP], GE), wayG = over(wayP, [grassP, flowerP], ['#5d4e96', 0.06, '#5c587c', 0.13]);
// うその 空: 夜空の 絵の 板。32ドットごとに つぎ目と、かどの 金の びょう
const skyF = (X, Y, y) => { const u = X & 31, n = wide(X, Y, 16, 1881), a = mod(X >> 3, 8), h = H(a, 3, 1882); if (u === 0) return '#1c1848'; if (u === 1) return '#7468b0'; if ((u === 4 || u === 28) && y === 2) return '#ffe8a8'; if ((u === 4 || u === 28) && y === 3) return '#9c7848'; if (h > 0.45) { const x = (X & 7) - 3, q = y - 4 - Math.floor(H(a, 5, 1883) * 9); if (!x && !q) return '#ffffff'; if (h > 0.8 && Math.abs(x) + Math.abs(q) === 1) return '#c8c0f8'; } return n > 0.6 ? '#443a88' : n < 0.36 ? '#322a6c' : '#3a317a'; };
const skyT = (X, Y) => { const n = wide(X, Y, 16, 1885), h = H(X, Y, 1886); return h > 0.994 ? '#c8c0f8' : n > 0.6 ? '#241e50' : n < 0.38 ? '#19153c' : '#1e1946'; }, sky = wallOf(skyF, skyT, ['#8c80c8', '#4c4290', '#141030']);

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { o: (p, v) => floor(p, v & 15, 0, 0), a: (p, v) => aisle(p, v & 15, 0, 0), w: (p) => p.rect(0, 0, 16, 16, '#4e6068'), g: (p, v) => grassG(p, v & 15, 0, 0), y: (p, v) => wayG(p, v & 15, 0, 0), k: (p) => p.rect(0, 0, 16, 16, '#3a317a') }, dots = (g, ...l) => (p, v) => { G[g](p, v); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const S16 = {
  CRADLE: dots('o', [8, 10, 6.6, 4.4, '#4c5450'], [8, 9, 6, 3.6, '#b4b29a'], [8, 8.4, 4.6, 2.4, '#fff4ec'], [8, 13, 2, 1, '#f4e4b8']), LAMP: dots('a', [8, 11, 2, 4, '#7c8c84'], [8, 6, 4.4, 4.4, '#ffc878'], [8, 6, 2.2, 2.2, '#fff4d0']), FILL: (p, v) => G.a(p, v),
  DOOR: dots('w', [8, 8, 7, 7.4, '#8c98a0'], [8, 8, 5.6, 6, '#ccd4cc']), DOOR_ON: dots('w', [8, 8, 7, 7.4, '#8c98a0'], [8, 8, 5.6, 6, '#6c5cb0'], [8, 10, 5, 3, '#b48cd0']),
  BED: dots('g', [8, 11, 7, 3.4, '#5c4a64'], [8, 9, 6.4, 3, '#6c9c84'], [4, 8, 2, 2, '#fff0b0'], [8, 7, 2, 2, '#ffd0e8'], [12, 8, 2, 2, '#c8ecff']), TREE: dots('g', [8, 13, 2, 3, '#7c6878'], [8, 6.6, 7, 6, '#7058a4'], [6, 5, 3.6, 3, '#a890d4']), MOON: dots('k', [8, 8, 6.6, 6.6, '#e0c498'], [7.4, 7.4, 5.6, 5.6, '#fff4d4']), BUMP: dots('k', [8, 8, 6, 5, '#1c1848'], [8.6, 8.6, 4, 3, '#5c50a0']), SLAB: dots('y', [8, 9, 7, 6, '#7c7890'], [8, 8, 6, 5, '#c4c0d4']),
};
const G16 = { GRASS: grassG, FLOWER: flowerG, WAY: wayG, SKY: sky, FLOOR: floor, AISLE: aisle, CLEAR: clearG, SHELL: shell, WALL: wall, RIB: rib };
export const C17B_PAINTERS = Object.fromEntries([...Object.entries(S16), ...Object.entries(G16)].filter(([k]) => t(k)).map(([k, f]) => [t(k), f]));

// ───── となりを 見て、絵を きめる ─────
const W = of('WALL', 'RIB', 'SKY'), PAD = of('FLOOR', 'SHELL', 'CRADLE'), LAWN = of('GRASS', 'BED', 'TREE');
// 足もとの 灯りの 玉: 通り道の はしの、3マスごと（c17b-air.js も つかう）
export const stud17 = (x, y, soft) => mod(x * 2 + y, 3) === 0 && (soft(x - 1, y) || soft(x + 1, y) || soft(x, y - 1) || soft(x, y + 1));
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3);
  if (W.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !W.has(q) && !C16A_WALLS.has(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  // さかい目は 片ほうだけが 入りこむ（両ほうだと、すじが 2本に なる）: 道と 花の マスへ 草が、板の 道へ 布団の 床が
  if (k === t('GRASS')) return [p, 0]; if (k === t('FLOWER')) return [p, near(at, x, y, (q) => LAWN.has(q))]; if (k === t('WAY')) return [p | (near(at, x, y, (q) => q === t('FLOWER')) ? 16 : 0), near(at, x, y, (q) => LAWN.has(q) || q === t('FLOWER'))];
  if (PAD.has(k)) return [p | 16, near(at, x, y, (q) => q === t('CLEAR'))]; if (k === t('CLEAR')) return [p, near(at, x, y, (q) => q === t('AISLE'))]; if (k !== t('AISLE')) return [p, 0];
  return [p | (stud17(x, y, (i, j) => PAD.has(at(i, j))) ? 64 : 0), near(at, x, y, (q) => PAD.has(q))];
}
const prev = C15A_EXT.look; C15A_EXT.look = (k, at, x, y) => (k >= 1941 && k <= 1960 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('FLOOR', 'SHELL', 'CRADLE', 'RIB', 'WALL'), t('FLOOR')], [of('AISLE'), t('AISLE')], [of('CLEAR'), t('CLEAR')], [of('GRASS', 'FLOWER'), t('GRASS')], [of('WAY'), t('WAY')]);
for (const k of Object.keys(S16)) if (t(k)) C15A_STAND.add(t(k)); for (const k of W) C16A_WALLS.add(k);

const HI = { [t('WALL')]: 2.4, [t('RIB')]: 1.5, [t('SKY')]: 1.8 };
export function c17bBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 15, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
