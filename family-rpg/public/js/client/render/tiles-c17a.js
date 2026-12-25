// 第5部 第3章 第1幕「とびらの中」の じめん（1911〜1937。第159回）。render/tiles-c9a.js が まぜる
//   鉄の森 c17a_iron … 昔の 船の 背中。鉄の 板の 上に、こけと 草が つもって いる: GROUND（板と さび）・MOSS・PATH（ふまれた こけ）・FLOOR（広場）・PLATE（葉の 形の 鳴る 板）・DENT／DEEP（四角い 着地の あと）・LEAVES（落ちた 鉄の 葉）・WATER・CLIFF（船の ふち）
//   部屋 c17a_room … ROOM（あたたかい 木の 色の 板）・RUG（こけの 敷物）・WALL
//   ・variant = ばしょ（4×4マス）＋ 16 … まわりの こけが 多い、mask = となりの 地面の 入りこみ（作り方は tiles-c16d.js と おなじ）
//   ・立って いる 物の 絵は c17a-scene-parts.js。歯車・けむり・ベルトコンベアーは かかない（第3部と わける）
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, wide, mod, near, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { over, wallOf } from './tiles-c16bc.js';

const t = (k) => T[`C17A_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;

// 鉄の 地面: 大きな 板（よこ 64・たて 32）。やわらかい 灰緑。うすい さびの しみと、丸い こけの かたまりが つぎ目を かくす
const groundPx = (X, Y) => {
  const w = Y & 31, u = mod(X + (Y & 32 ? 32 : 0), 64), n = wide(X, Y, 16, 1701) * 0.6 + wide(X, Y, 8, 1703) * 0.4, m = wide(X, Y, 8, 1705) * 0.6 + wide(X, Y, 16, 1706) * 0.4, h = H(X, Y, 1707);
  if (m > 0.62) { const c = mossPx(X, Y); return m < 0.645 ? '#7a8a58' : m < 0.67 ? mix(c, '#7c8c5c', 0.4) : c; }
  if (u < 1 || w < 1) return '#767462'; if (u === 1 || w === 1) return '#b8b498'; for (const a of [5, 59]) for (const b of [5, 27]) { if (u === a && w === b) return '#ccc8aa'; if (u === a + 1 && w === b + 1) return '#726e5c'; }
  if (h > 0.988) return '#b4b092'; return n > 0.68 ? '#ac8e70' : n > 0.63 ? '#a49276' : n < 0.36 ? '#8c8a72' : '#98947a';
};
// こけ: ふかふか。丸い ふくらみが ならぶ
export const mossPx = (X, Y) => {
  const n = wide(X, Y, 16, 1711) * 0.6 + wide(X, Y, 8, 1713) * 0.4, k = n > 0.6 ? 2 : n < 0.4 ? 0 : 1, A = Math.floor(X / 4), B = Math.floor(Y / 4), x = mod(X, 4), y = mod(Y, 4), h = H(mod(A, 16), mod(B, 16), 1715);
  if (h > 0.4) { const ox = h > 0.7 ? 1 : 0; if (y === 0 && x === ox + 1) return h > 0.95 ? '#f4ffd0' : ['#98c068', '#aed078', '#c2e08c'][k]; if (y === 1 && x >= ox && x <= ox + 2) return ['#86b25e', '#9ac46c', '#acd27a'][k]; if (y === 2 && x >= ox && x <= ox + 2) return ['#669448', '#76a452', '#86b25e'][k]; }
  return ['#74a252', '#82ae5a', '#90ba64'][k];
};
const all = (px) => (p, v) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, px(X + x, Y + y)); };
const ground = over(groundPx, mossPx, ['#a6c878', 0.09, '#5c5844', 0.15]), mossG = all(mossPx);
// こけの 道: ふまれて 明るく なった こけの 間に、平らな 鉄の 板
const SLABS = [[3, 4, 13, 9], [20, 2, 10, 8], [35, 5, 14, 9], [53, 3, 9, 10], [10, 19, 11, 8], [27, 17, 13, 10], [45, 20, 10, 8], [59, 18, 12, 9], [2, 34, 10, 9], [17, 33, 14, 9], [37, 35, 9, 8], [51, 33, 12, 10], [9, 50, 14, 9], [29, 49, 10, 9], [44, 51, 13, 8], [62, 49, 9, 10]];
const pathPx = (X, Y) => {
  const n = wide(X, Y, 16, 1725) * 0.6 + wide(X, Y, 8, 1727) * 0.4; let k = 0;
  for (const [a, b, W, Q] of SLABS) { if (H(k++, 1, 1723) < 0.3) continue; const x = mod(X - a, 64), y = mod(Y - b, 64); if (x > W || y > Q + 1) continue; const e = Math.min(x, W - x) + Math.min(y, Math.max(0, Q - y)); if (e < 2) continue; return y > Q ? '#84885e' : y === 0 || x === 0 || e === 2 ? '#e8e2c2' : x === W || y === Q ? '#b0aa8a' : (x === 3 || x === W - 3) && y === 3 ? '#9a9476' : n > 0.6 ? '#dcd6b4' : '#d0caa8'; }
  return H(X, Y, 1729) > 0.97 ? '#dce0a0' : n > 0.62 ? '#bcc484' : n < 0.36 ? '#9ca868' : '#adb678';
};
const path = over(pathPx, [groundPx, mossPx], ['#8a9a58', 0.09, '#94a060', 0.14], 0.6);
// 広場の 床: 大きな 四角の 板（クリームと にぶい 緑の いちまつ）。かどに びょう
const floorPx = (X, Y) => {
  const A = X >> 4, B = Y >> 4, x = X & 15, y = Y & 15, k = (A + B) & 1, n = wide(X, Y, 16, 1731) * 0.6 + wide(X, Y, 8, 1733) * 0.4, m = wide(X, Y, 8, 1735), C = k ? ['#c6c2a2', '#d6d2b2', '#e8e4c6', '#a29e82'] : ['#9caa90', '#abb89e', '#c4ceb4', '#7e8c76'];
  if (x === 0 || y === 0) return m > 0.66 ? '#83a65a' : '#747a66'; if (x === 1 || y === 1) return C[2]; if (x === 15 || y === 15) return C[3];
  if ((x === 3 || x === 13) && (y === 3 || y === 13)) return C[3]; if ((x === 2 || x === 12) && (y === 2 || y === 12)) return '#f4f0d8'; if (n < 0.27) return '#b89a78'; return n > 0.6 ? C[1] : C[0];
};
const floor = over(floorPx, [groundPx, mossPx], ['#a6c878', 0.08, '#6c7058', 0.13]);
// 鳴る 板: 葉の 形の うすい 板が うく（ふむ 所だと 分かる ように、明るい）
const plate = (p, v, f, m) => {
  ground(p, v, f, m); const C = ['#4a5646', '#7c9a88', '#b4d2be', '#d8ecd6', '#f8fff0'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const a = (x - 7.5) / 7.2, b = (y - 7) / 6.2, d = Math.abs(a) ** 1.5 + Math.abs(b) ** 1.5; if (d < 1) p.set(x, y, d > 0.84 ? (a + b < 0 ? C[4] : C[1]) : a + b * 0.4 < -0.04 ? C[3] : a + b * 0.4 < 0.1 ? C[4] : C[2]); else if (Math.abs(a) ** 1.5 + Math.abs((y - 9) / 6.2) ** 1.5 < 1) p.set(x, y, C[0]); }
  p.set(7, 3, C[0]); p.set(8, 3, C[0]); p.set(7, 11, C[1]); p.set(8, 11, C[1]);
};
// 着地の あと: 広場の 床が 四角く へこむ（ふちが めくれる）。deep … 2だん ＋ よこに 小さな 線 1本
const dent = (deep) => (p, v, f, m) => {
  floor(p, v, f, m); const box = (a, b, c, d, C) => { p.rect(a, b, c - a + 1, d - b + 1, C[2]); p.hline(a, c, b, C[0]); p.hline(a, c, b + 1, C[1]); p.vline(a, b, d, C[0]); p.hline(a, c, d, C[3]); p.vline(c, b + 1, d, C[3]); };
  p.rect(1, 1, 14, 14, '#dcd8ba'); box(2, 2, 13, 13, ['#4e5444', '#626a56', '#7c846e', '#f2eed4']); if (deep) box(4, 4, 11, 11, ['#363c30', '#444a3c', '#565e4c', '#a8ae94']); else for (const [a, b] of [[5, 6], [10, 9]]) p.set(a, b, '#949c84');
  if (deep) p.vline(15, 5, 10, '#5a4a38'); else p.hline(5, 9, 11, '#8a927a');
};
// 落ちた 鉄の 葉
const LF = [[-2, 2, 0], [-1, 2, 0], [0, 2, 0], [1, 1, 0], [2, 0, 0], [-2, 1, 1], [-1, 1, 1], [0, 1, 1], [-1, 0, 1], [0, 0, 2], [1, 0, 1], [0, -1, 2], [1, -1, 1], [2, -1, 1], [1, -2, 2], [2, -2, 2]];
const leaves = (p, v, f, m) => { ground(p, v, f, m); const q = v & 15; for (let i = 0; i < 4; i++) { const x = 3 + Math.floor(H(i, q, 1741) * 10), y = 4 + Math.floor(H(i, q, 1742) * 9), d = H(i, q, 1743) > 0.5 ? 1 : -1, C = i % 3 === 2 ? ['#7a4a34', '#c08a5c', '#ecc48c'] : ['#54685c', '#a8c8b0', '#eefce0']; for (const [a, b, c] of LF) p.set(x + a * d, y + b, C[c]); } };
// 割れ目の 水（海の 水。ゆっくり）
const waterPx = (X, Y, f) => { const n = wide(X, Y, 8, 1751) * 0.6 + wide(X, Y, 16, 1753) * 0.4, a = Math.sin((n * 2.4 + f / 4) * TAU); return a > 0.98 ? '#f0fff8' : a > 0.9 ? '#a4e4dc' : n > 0.56 ? '#5cb0b8' : '#4698a8'; };
const water = over(waterPx, [groundPx, mossPx], ['#d4f4e4', 0.1, '#34788c', 0.14]);

// 船の ふち: にぶい 緑の 鉄の 板。クリーム色の 帯。上から こけが たれる
const cface = (X, Y, y) => {
  const L = 3 + Math.floor(H(X >> 1, 3, 1761) * 5) + Math.round(Math.sin(X * Math.PI / 16) * 1.4); if (y < L) return y < 1 ? '#c8e494' : y === L - 1 ? '#587c40' : X & 1 ? '#8cb660' : '#7ca654';
  const u = X & 31, n = wide(X, Y, 8, 1763); if (u === 0) return '#3c4a3c'; if (u === 1) return '#90a088'; if (y === 11) return '#ece4c0'; if (y === 12) return '#c0b48c'; if (y === 13) return '#4a5846'; if ((u === 4 || u === 27) && y === 9) return '#b4c0a4'; if ((u === 5 || u === 28) && y === 10) return '#46543f';
  if (n > 0.7) return '#a0725a'; return y > 13 ? '#4e5e4c' : n > 0.5 ? '#74866c' : '#687a62';
};
// 上の 面（歩けない 所・地図の 外）: 歩ける 所より ずっと くらい、厚い こけ。めくれた 所に 鉄の 板の つぎ目と びょう、太い 管が のぞく
const DM = ['#2c4636', '#34523e', '#3e6048'];
const dmoss = (X, Y) => { const n = wide(X, Y, 16, 1765) * 0.6 + wide(X, Y, 8, 1766) * 0.4, k = n > 0.6 ? 2 : n < 0.4 ? 0 : 1, A = mod(X >> 2, 16), B = mod(Y >> 2, 16), h = H(A, B, 1767), x = X & 3, y = Y & 3; return h > 0.62 && y === 0 && (x === 1 || x === 2) ? ['#3c5e46', '#4a7050', '#58825a'][k] : h > 0.62 && y === 2 ? ['#243a2e', '#2a4434', '#32503c'][k] : DM[k]; };
// 4×4マスの 絵を 6とおり: 板と 管の 場所・向き・長さが みんな ちがう（管は よこ・たて。何も のぞかない 所も ある）
const HULL = [{ plate: [15, 17, 12, 9], pipe: [0, 48, 26, 22] }, { pipe: [1, 41, 30, 26] }, {}, { plate: [44, 40, 9, 12] }, { pipe: [0, 14, 40, 12], plate: [14, 47, 8, 7] }, { pipe: [1, 18, 38, 15] }];
// 4×4マスの 所 → 何番めの 絵か。となりどうしは かならず ちがう（よこ +1〜3・たて +2〜4）。6つで ひとまわり
export const hull17 = (i, j) => mod(i * 2 + j * 3 + (H(mod(i, 6), mod(j, 6), 1770) > 0.5 ? 1 : 0), HULL.length);
const PIPE = ['#1a2620', '#6c7c6c', '#94a48c', '#7c8c78', '#66766a', '#52625a', '#44534c', '#36443e', '#18221e'];
const ctop = (X, Y, q = 0) => {
  const x = mod(X, 64), y = mod(Y, 64), w = (wide(X, Y, 8, 1768) - 0.5) * 9, { plate: a, pipe: b } = HULL[q];
  if (b) { const [v, at, mid, half] = b, l = v ? y : x, d = Math.round((v ? x : y) - at - Math.sin(l * Math.PI / 32 + q) * 2); if (d >= -4 && d <= 4 && Math.abs(l - mid) + w < half) { const c = PIPE[d + 4], r = mod(l + q * 5, 17); return r === 6 ? '#26322c' : r === 7 || r === 5 ? mix(c, '#a4b094', 0.45) : c; } } // 太い 管（つぎ目の わ）
  if (a) { const [cx, cy, rx, ry] = a, u = Math.max(Math.abs(x - cx) / rx, Math.abs(y - cy) / ry) * 11 + w; if (u < 11) { if (u > 9.4) return '#1c2a24'; const n = wide(X, Y, 8, 1769), e = x - cx, g = y - cy; if (e === 0 || g === 2) return '#26302c'; if (e === 1 || g === 3) return '#6c786a'; for (const o of [-5, 5]) for (const z of [-4, 6]) { if (e === o && g === z) return '#98a48e'; if (e === o + 1 && g === z + 1) return '#26302c'; } return n > 0.6 ? '#6a5044' : n < 0.36 ? '#465248' : '#505c50'; } } // めくれて 見える 鉄の 板
  return dmoss(X, Y);
};
// 部屋の かべ: あたたかい 明かりの あたる 板。よこの すじと びょう
const wface = (X, Y, y) => { const u = X & 31, n = wide(X, Y, 8, 1771); if (y < 2) return y ? '#a88a60' : '#ecd09c'; if (u === 0) return '#5a4030'; if (u === 1) return '#c49c6c'; if (y === 8) return '#6c4e38'; if (y === 9) return '#c8a070'; if ((u === 5 || u === 26) && (y === 4 || y === 12)) return '#e4c08c'; if ((u === 6 || u === 27) && (y === 5 || y === 13)) return '#5e4432'; return y > 13 ? '#5c4434' : n > 0.62 ? '#a27c56' : n < 0.34 ? '#7e5e44' : '#906e4e'; };
const wtop = (X, Y) => { const n = wide(X, Y, 8, 1773); return n > 0.62 ? '#5a4a3c' : n < 0.32 ? '#443830' : '#4e4036'; };
const cliffs = HULL.map((_, q) => q).map((q) => wallOf(cface, (X, Y) => ctop(X, Y, q), ['#c8e494', '#587c40', '#1c2820'])), cliff = (p, v, f, m) => cliffs[Math.min(HULL.length - 1, v >> 4)](p, v & 15, f, m), wall = wallOf(wface, wtop, ['#ecd09c', '#7c6044', '#2c221c']);
// 部屋の 床: 橙の 明かりの 色の 大きな 板
const roomPx = (X, Y) => { const r = Y >> 4, u = mod(X + (r & 1) * 16, 32), y = Y & 15, n = wide(X, Y, 16, 1781) * 0.6 + wide(X, Y, 8, 1783) * 0.4; if (u === 0 || y === 0) return '#8a6444'; if (u === 1 || y === 1) return '#e4bc88'; if ((u === 4 || u === 28) && (y === 4 || y === 12)) return '#ecc894'; if ((u === 5 || u === 29) && (y === 5 || y === 13)) return '#8c6648'; return n > 0.62 ? '#cea070' : n < 0.36 ? '#b08258' : '#c09264'; };
const rugPx = (X, Y) => mix(mossPx(X, Y), '#e0a85c', 0.16), room = over(roomPx, rugPx, ['#b8cc74', 0.1, '#7c5a3c', 0.14]), rug = all(rugPx);

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { g: (p, v) => ground(p, v & 15, 0, 0), m: (p, v) => mossG(p, v & 15), r: (p, v) => room(p, v & 15, 0, 0), w: (p) => p.rect(0, 0, 16, 16, '#906e4e'), p: (p) => p.rect(0, 0, 16, 16, '#c0c4dc') }, dots = (g, ...l) => (p, v) => { G[g](p, v); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const S16 = {
  TREE: dots('g', [8, 11, 1.8, 5, '#a05c40'], [8, 6, 7.2, 5, '#7c9c8c'], [6, 5, 4.4, 3, '#cce4cc']), TRUNK: dots('g', [8, 10, 4, 6, '#a05c40'], [7, 10, 1.6, 5, '#d08c60'], [8, 4, 7.4, 3.6, '#a8c8b0']), ROCK: dots('g', [8, 9, 6.6, 5.2, '#746c60'], [7, 7, 5, 3, '#90ba64']), WORD: dots('g', [8, 8, 7, 6.6, '#8c8474'], [8, 8, 4.6, 3.6, '#d0c8ac']), PILE: dots('m', [8, 9, 7.4, 5.4, '#669448'], [8, 7.6, 6, 4, '#aed078']),
  GATE: dots('g', [8, 8, 7.4, 7.4, '#5c6c58'], [8, 8, 5.8, 5.8, '#a8b498']), GATE_ON: dots('g', [8, 8, 7.4, 7.4, '#5c6c58'], [8, 8, 5.8, 5.8, '#ffc878']), LINES: dots('w', [4, 8, 0.6, 4, '#f4e4bc'], [7, 8, 0.6, 4, '#f4e4bc'], [10, 8, 0.6, 4, '#f4e4bc'], [13, 8, 0.6, 4, '#f4e4bc']), STONE: dots('r', [8, 9, 6.4, 5, '#a85838'], [8, 8, 4.4, 3.2, '#ffb070']), BASKET: dots('r', [8, 10, 6.4, 4.6, '#8c6440'], [8, 8, 5.4, 3, '#a8cc70']), LAMP: dots('r', [8, 10, 2, 5, '#7c8c74'], [8, 6, 4.6, 4.6, '#ffc46c'], [8, 6, 2.4, 2.4, '#fff4d0']), BACK: dots('w', [8, 8, 7, 7.4, '#98a48c'], [8, 8, 5.6, 6, '#c8d0b4']), OPEN: dots('p', [2, 8, 2, 7.4, '#7c84a0'], [14, 8, 2, 7.4, '#7c84a0'], [8, 8, 4, 7, '#fff4d8']), FILL: dots('g'),
};
const G16 = { GROUND: ground, MOSS: mossG, PATH: path, FLOOR: floor, PLATE: plate, DENT: dent(0), DEEP: dent(1), LEAVES: leaves, WATER: water, CLIFF: cliff, WALL: wall, ROOM: room, RUG: rug };
export const C17A_PAINTERS = Object.fromEntries([...Object.entries(S16), ...Object.entries(G16)].map(([k, f]) => [t(k), f])), C17A_FRAMES = { [t('WATER')]: 4 }, C17A_SPEED = { [t('WATER')]: 560 };

// ───── となりを 見て、絵を きめる ─────
const W = of('CLIFF', 'WALL'), SOIL = of('GROUND', 'LEAVES', 'PLATE'), WILD = of('GROUND', 'LEAVES', 'PLATE', 'MOSS', 'CLIFF'), IDS = new Set(Object.keys(G16).map(t));
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3);
  if (W.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !W.has(q) && !C16A_WALLS.has(q); }; const z = k === t('CLIFF') ? hull17(x >> 2, y >> 2) << 4 : 0; return [p | z, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (SOIL.has(k)) return [p, near(at, x, y, (q) => q === t('MOSS'))]; if (k === t('ROOM')) return [p, near(at, x, y, (q) => q === t('RUG'))]; if (k === t('MOSS') || k === t('RUG') || !IDS.has(k)) return [p, 0];
  let m = 0, g = 0.5; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const q = at(x + i, y + j); if (q === t('MOSS')) m++; else if (WILD.has(q)) g++; }
  return [p | (m > g ? 16 : 0), near(at, x, y, k === t('WATER') ? (q) => q !== -1 && q !== k : (q) => WILD.has(q))];
}
const prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 1911 && k <= 1960 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('GROUND', 'LEAVES', 'PLATE', 'CLIFF'), t('GROUND')], [of('FLOOR', 'DENT', 'DEEP'), t('FLOOR')], [of('ROOM', 'WALL'), t('ROOM')], ...['MOSS', 'PATH', 'RUG'].map((k) => [of(k), t(k)]));
for (const k of Object.keys(S16)) C15A_STAND.add(t(k)); C15A_MOVE.add(t('WATER')); for (const k of W) C16A_WALLS.add(k);

const HI = { [t('CLIFF')]: 1.8, [t('WALL')]: 2.2 };
export function c17aBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 127, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
