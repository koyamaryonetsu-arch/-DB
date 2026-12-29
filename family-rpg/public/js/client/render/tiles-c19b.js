// 第6部 第2章 第2幕の じめん（2501〜2580）。render/tiles-c9a.js が まぜる。番号と 名前の 表は docs/part6-c19b.md の 2 ※ ネタバレ注意
//   音の 島: O〜 … 白い 塩の 原。金色の 先の 結晶が 草の ように（うしろに 2 … 音が 帰った 後。金色が 無い、白い 塩）。しかけ: OMARK 印の 石・OPLATE 板・OGATE 戸・OTHIN うすい 床・OSTEP 順に ふむ 石・OGAP／OBRIDGE
//   夕けむりの 島: K〜 … だいだい色の けむりに つかった 町（うしろに 2 … 晴れた 後）。しかけ: KRING 囲い・KCOURT 下の 道・KTHIN うすい けむり（よこの すじ）・KTHICK 濃い けむり（丸い もり上がり）・KFUIGO／宿: Y〜
//   64ドットの 1まい（sheet）を 先に かき、マスごとに 切り出す。点めつは しない
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, wide, mod, H, depth, near } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { wallOf } from './tiles-c16bc.js';
const { PI, sin, cos, floor, abs, hypot, min, max, round } = Math, TAU = PI * 2, TOP = 17, SIDE = 18;
const t = (k) => T[`C19B_${k}`], of = (...l) => new Set(l.map(t));
const at = (v) => [(v & 3) * 16, ((v >> 2) & 3) * 16], wob = (X, Y) => (wide(X, Y, 16, 3801) - 0.5) * 0.3;
const all = (px) => (p, v, f) => { const [X, Y] = at(v); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, px(X + x, Y + y, f)); };
const one = (fn) => (p, v, f, m) => { const [X, Y] = at(v); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, fn(x, y, X + x, Y + y, f || 0, m || 0)); }; // 1マスで 1つの 物
const edged = (a, over, rim, cut = 0.46) => (p, v, f, m) => { const [X, Y] = at(v), o = over[(v >> 4) & 3] || over[0]; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const q = m ? depth(m, x, y) + wob(X + x, Y + y) : -1; p.set(x, y, q > cut ? o(X + x, Y + y, f) : q > cut - 0.1 && rim[0] ? rim[0] : rim[1] && q > cut - 0.21 ? rim[1] : a(X + x, Y + y, f)); } };
const tri = (c, a, b, s) => (X, Y) => { const n = wide(X, Y, 4, s) * 0.6 + wide(X, Y, 8, s + 1) * 0.4, d = H(X & 63, Y & 63, s + 2); return n > 0.62 ? (d > 0.86 ? c : b) : n < 0.36 ? (d > 0.86 ? c : a) : d > 0.93 ? b : d < 0.07 ? a : c; };
// 64×64 の つながる 1まい。fn(set, base) … はしは 反対がわへ つながる
const sheet = (base, fn) => { let B = null; return (X, Y) => { if (!B) { B = Array.from({ length: 4096 }, (_, i) => base(i & 63, i >> 6)); fn?.((x, y, c) => { if (c) B[((round(y) & 63) << 6) | (round(x) & 63)] = c; }); } return B[((Y & 63) << 6) | (X & 63)]; }; };
const hexOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, k) => { const p = hexOf(a), q = hexOf(b); return '#' + p.map((n, i) => round(n + (q[i] - n) * k).toString(16).padStart(2, '0')).join(''); };
const PGS = [0, 1, 2, 3], paged = (f) => { const l = PGS.map(f); return (p, v, fr, m) => l[(v >> 4) & 3](p, v & 15, fr, m); };

// ═════ 音の 島 ═════
// 結晶の 草: 細い 結晶が 2〜4本ずつ、ばらばらの 向きに 立つ。先だけ 金色（on）
const GOLD = ['#a8741c', '#dba236', '#ffd569', '#fff3bd'];
const tufts = (n, s) => Array.from({ length: n }, (_, i) => [H(i, 1, s) * 64, H(i, 2, s) * 64, 2 + floor(H(i, 3, s) * 2.4), i]).sort((a, b) => a[1] - b[1]);
const blades = (set, n, s, on) => { const C = on ? ['#ffffff', '#ddd8e4', '#a7a0b6'] : ['#ffffff', '#e2e8e7', '#b4bfc2']; for (const [x, y, k, i] of tufts(n, s)) {
  for (let u = -4; u < 6; u++) for (let w = -1; w < 2; w++) if (abs(u - 1) + abs(w) * 2 < 5) set(x + u, y + w, on ? '#d3c7ac' : '#d3d9d8'); // 足もとの 影
  const J = Array.from({ length: k }, (_, j) => j).sort((a, b) => abs(b - (k - 1) / 2) - abs(a - (k - 1) / 2) || a - b).reverse(); // まん中が 高く、うしろ
  for (const j of J) { const d = j - (k - 1) / 2, l = round((on ? 7 : 4) + H(i, 10 + j, s) * (on ? 3 : 1.4) - abs(d) * 2), bx = x + d * 3 - 1, lean = d * 0.3;
    for (let q = 0; q < l; q++) { const X = round(bx + lean * q), Y = y - q, top = l - 1 - q, tip = on && top < 3; if (top) { set(X, Y, tip ? GOLD[2] : C[0]); set(X + 1, Y, tip ? GOLD[1] : C[1]); set(X + 2, Y, tip ? GOLD[0] : C[2]); } else set(X + 1, Y, tip ? GOLD[2] : C[0]); } } } };
const salt0 = tri('#f1ecdf', '#e6dfcd', '#fbf8ee', 3811), salt20 = (X, Y) => { const r = mod(Y + sin(X * TAU / 64) * 3 + sin(X * TAU / 32) * 1.2, 16), n = wide(X, Y, 8, 3813); return r < 1 && n > 0.42 ? '#d8dfdf' : r < 2 && n > 0.42 ? '#ffffff' : tri('#f3f4f1', '#e9ecea', '#fdfdfb', 3815)(X, Y); };
const osalt = sheet(salt0, (set) => blades(set, 12, 3817, true)), osalt2 = sheet(salt20, (set) => blades(set, 9, 3817, false));
// ふみ固めた 道: 平らな 塩の 板が われて ならぶ
const cells = (n, s) => Array.from({ length: n * n }, (_, i) => [((i % n) + 0.15 + H(i, 1, s) * 0.7) * 64 / n, (floor(i / n) + 0.15 + H(i, 2, s) * 0.7) * 64 / n, i]);
const voro = (L, X, Y, ky = 1) => { let a = 1e9, b = 1e9, id = 0, dx = 0, dy = 0; for (const [x, y, i] of L) { const u = mod(X - x + 32, 64) - 32, w = (mod(Y - y + 32, 64) - 32) * ky, d = hypot(u, w); if (d < a) { b = a; a = d; id = i; dx = u; dy = w; } else if (d < b) b = d; } return [b - a, id, dx, dy, a]; };
const slab = (C, s, n = 7) => { const L = cells(n, s); return sheet((X, Y) => { const [d, id, dx, dy] = voro(L, X, Y, 1.2), q = H(X, Y, s + 5); return d < 0.9 ? C[0] : d < 2 && dy > 0 ? C[1] : d < 2 && dy < 0 && dx < 0 ? C[4] : q > 0.985 ? C[0] : H(id, 7, s) > 0.6 ? C[3] : H(id, 7, s) < 0.24 ? C[1] : C[2]; }); };
const opath = slab(['#b6a583', '#cbbc9b', '#d8caab', '#e0d4b8', '#efe6cf'], 3821), opath2 = slab(['#b9beba', '#cfd3ce', '#dadcd6', '#e3e4de', '#f3f4ef'], 3821);
// 大きな 結晶の かべ: たてに われた 面が ならぶ。上は、上から 見た 先の 集まり
const CR = [['#6f6a80', '#9b96ab', '#c5c1d0', '#e6e3ec', '#ffffff'], ['#9aa3a8', '#bcc4c6', '#d6dbda', '#eaedea', '#ffffff']];
const colW = (k) => { const l = [0]; let i = 0; while (l[l.length - 1] < 56) l.push(l[l.length - 1] + 4 + floor(H(i++, k + 3, 3831) * 6)); l.push(64); return l; };
const crysF = (on, k) => { const W = colW(k), C = CR[on ? 0 : 1]; return (X, Y, y, f = 0) => { const x = X & 63; let i = 0; while (W[i + 1] <= x) i++; const w = W[i + 1] - W[i], u = x - W[i], h = H(i, k, 3833), pk = w * (0.25 + H(i, k, 3834) * 0.5), top = floor(h * 4 + abs(u - pk) * (0.7 + H(i, k, 3836) * 0.6)), q = Y & 63, lit = on && mod(i * 5 + k * 3 - f, 8) < 1; if (y < top) return y < top - 1 ? (on ? '#575269' : '#8d979b') : on ? GOLD[3] : '#ffffff'; if (on && y < top + 3 + (u > pk ? 0 : 1) && h > 0.2) return u < w * 0.4 ? GOLD[2] : u < w * 0.75 ? GOLD[1] : GOLD[0]; if (u === w - 1) return C[0]; if (y > 14) return C[0]; const j = mod(q * 0.7 + u + h * 40, 21); if (j < 1) return C[4]; return u === 0 ? C[4] : u < w * 0.42 ? (lit ? '#fff1c4' : C[3]) : u < w * 0.7 ? C[2] : C[1]; }; };
const crysT = (on, k) => { const L = cells(6, 3835 + k * 7).map(([x, y, i]) => [x, y, i]), F = cells(6, 3835); // ふちに かかる 結晶は どの 絵も 同じ
  for (let i = 0; i < 36; i++) if (i % 6 === 0 || i % 6 === 5 || i < 6 || i > 29) L[i] = F[i]; const C = CR[on ? 0 : 1]; let B = null; return (X, Y, f = 0) => { B ||= new Map(); const x = X & 63, y = Y & 63, key = (y << 6) | x; let r = B.get(key); if (!r) B.set(key, r = voro(L, x, y, 1.15)); const [d, id, dx, dy, a] = r, g = H(id, 9, 3837), lit = on && mod(id * 5 - f, 8) < 1; if (d < 1) return C[0]; if (on && g > 0.24 && a < 2.1) return dx < 0 ? GOLD[3] : GOLD[2]; if (on && g > 0.24 && a < 3.1) return dx + dy < 0 ? GOLD[2] : GOLD[1]; const s = floor(mod(Math.atan2(dy, dx) + g, TAU) / (TAU / 5)), l = cos((s + 0.5) * TAU / 5 - g + 2.3); return l > 0.6 ? (lit ? '#fff1c4' : C[4]) : l > 0 ? C[3] : l > -0.6 ? C[2] : C[1]; }; };
// wallOf は コマを わたさないので、コマごとに 作る
const wallA = (face, top, L) => { const memo = []; return (p, v, f, m) => { const F = f || 0; (memo[F] ||= wallOf((X, Y, y) => face(X, Y, y, F), (X, Y) => top(X, Y, F), L))(p, v, 0, m); }; };
const cliffF = (C) => (X, Y, y) => { const l = mod(Y + sin(X * TAU / 64) * 2 + sin(X * TAU / 32) * 0.8, 9), n = wide(X, Y, 8, 3841), j = mod(X + floor((Y & 63) / 9) * 11, 21); return y < 1 ? '#ffffff' : y < 2 ? C[4] : l < 1 || (j < 1 && n > 0.4) ? C[0] : l < 2.2 ? C[3] : n > 0.6 ? C[3] : n < 0.36 ? C[1] : C[2]; };
const CL = ['#7d7280', '#9a8e98', '#b3a7ab', '#cabfbd', '#e8dfd6'], CL2 = ['#8a9296', '#a4abac', '#bac0bf', '#d0d4d1', '#eceeea'];
const owater = (X, Y) => { const s = mod(Y + sin(X * TAU / 64) * 3 + sin(X * TAU / 32) * 1.4, 16), n = wide(X, Y, 8, 3843); return s < 1 && n > 0.46 ? '#eefaf6' : n > 0.62 ? '#a8d6d2' : n < 0.36 ? '#7bb4b8' : '#91c6c6'; };
const plank = (C, s) => (X, Y) => { const x = mod(X, 8), i = floor(mod(X, 64) / 8), d = H(X & 63, (Y & 63) >> 2, s), e = mod(Y + i * 27, 64); return x < 1 ? C[0] : e < 1 ? C[0] : e < 2 || x < 2 ? C[4] : d > 0.86 ? C[1] : i & 1 ? C[2] : C[3]; };
const odock = plank(['#7c705f', '#b3a68f', '#c9bda5', '#d5cab4', '#efe7d4'], 3845);
// 家の 床: フェルト（羊の 毛を 固めた 布）を、はし縫いで つないで しいた 物。音を すう
const ofloor = (X, Y) => { const u = mod(X, 32), w = mod(Y, 32), k = (floor(X / 32) + floor(Y / 32)) & 1, n = H((X & 63) >> 1, (Y & 63), 3847), e = min(u, w, 31 - u, 31 - w); return e < 1 ? '#6f6152' : e < 3 && e >= 2 && mod(u + w, 4) < 2 ? '#efe3c6' : n > 0.8 ? (k ? '#b6a184' : '#a7a092') : n < 0.18 ? (k ? '#a18c70' : '#928b7e') : k ? '#ac977a' : '#9c9587'; };
// 家の かべ: 塩の れんが。上に フェルトの たれ幕
const owallF = (X, Y, y) => { const r = floor((Y & 63) / 5.34), v = mod(Y & 63, 5.34), u = mod(X + (r & 1) * 6, 12.8), i = H(floor(mod(X + (r & 1) * 6, 64) / 12.8), r, 3849); if (y < 1) return '#fffdf4'; if (v < 1 || u < 1) return '#b0a694'; if (v < 2) return '#fffdf6'; if (y > 14) return '#a2977f'; return i > 0.7 ? '#e0d6c2' : i < 0.2 ? '#d1c7b4' : '#ebe3d3'; }, owallT = (X, Y) => { const n = H((X & 63) >> 1, Y & 63, 3851), s = mod(X, 16); return s < 1 ? '#5d5146' : s < 2 ? '#9a8a74' : n > 0.8 ? '#8b7c68' : n < 0.2 ? '#75685a' : '#807261'; };
// 下の 段: 上から 落ちた 結晶の かけらが ちらばる、青い 日かげ
const olow = sheet(tri('#a3abba', '#939cad', '#b3bac7', 3853), (set) => { for (let i = 0; i < 26; i++) { const x = H(i, 1, 3855) * 64, y = H(i, 2, 3855) * 64, l = 2 + H(i, 3, 3855) * 3, a = H(i, 4, 3855) * PI; for (let q = -1; q < l; q++) { set(x + cos(a) * q + 1, y + sin(a) * q * 0.7 + 1, '#7a8396'); } for (let q = 0; q < l; q++) set(x + cos(a) * q, y + sin(a) * q * 0.7, i % 5 ? '#e8ecf3' : '#e9c878'); } });
// くぼ地: 塩が、まん中へ 向かって すべった すじ
const bowl = (C, s) => (X, Y) => { const n = wide(X, Y, 8, s) * 0.6 + wide(X, Y, 16, s + 1) * 0.4, r = mod(Y * 0.8 + X * 0.35 + sin(X * TAU / 32) * 2, 12.8); return r < 1 && n > 0.42 ? C[0] : r < 2 && n > 0.42 ? C[4] : n > 0.62 ? C[3] : n < 0.36 ? C[1] : C[2]; };
const obowl = bowl(['#a08f76', '#bbab91', '#c9bba2', '#d6cab3', '#ece2cd'], 3861), obowl2 = bowl(['#bac1c2', '#d0d5d4', '#dce0de', '#e7eae7', '#f8f9f6'], 3861);

// ───── 音の 島の しかけ（1マスで 1つの 物）─────
const D = (x, y) => hypot(x - 7.5, y - 7.5);
// 印の 石: 丸く 平らな 石に、金色の 輪。まん中に、かかとを そろえる くぼみ 2つ（ここに 立つ）
const mark = (on) => one((x, y, X, Y, f) => { const d = hypot(x - 7.5, (y - 7.2) * 1.04), a = mod(Math.atan2(y - 7.2, x - 7.5) + PI / 2, TAU); if (d > 7.9) return y > 8 && hypot(x - 7.5, (y - 8.4) * 1.04) < 7.9 ? '#8d8478' : salt0(X, Y); if (d > 7) return y < 7 ? '#ffffff' : '#a89d8d'; if (d > 4.7 && d < 6.6) { const s = a / TAU * 8, q = floor(s); if (on && abs(s - q - 0.5) > 0.38) return '#8b6a2a'; return on ? (mod(q - f, 8) < 2 ? '#fff9d8' : GOLD[2]) : d > 5.9 && y > 7 ? GOLD[0] : d < 5.4 && y < 7 ? GOLD[0] : GOLD[1]; } if (abs(abs(x - 7.5) - 1.5) < 1.1 && y > 4 && y < 11 && !(abs(abs(x - 7.5) - 1.5) > 0.9 && (y < 5 || y > 9))) return on ? '#f3dc9a' : y < 6 ? '#8f8577' : '#b3a998'; return on ? '#e9dcbc' : x + y < 13 ? '#ddd5c6' : '#cdc4b4'; });
// 板: 上がっている … 手前に 厚み。ふまれている … 沈んで、上に 影、まわりが 金色に 光る
const plate = (on) => one((x, y, X, Y) => { const e = min(x, 15 - x); if (e < 1 || y < 1 || (!on && y > 14)) return opath(X, Y); if (!on) { if (y > 11) return y > 13 ? '#4b4456' : e < 2 ? '#5f576c' : '#7a7188'; if (e < 2 || y < 2) return '#f8f2ff'; if (y === 11) return '#9a90aa'; } else { if (y > 14 || e < 2 || y < 2) return GOLD[2]; if (y < 4) return '#6b6280'; } const oy = on ? 1 : 0, u = abs(abs(x - 7.5) - 2.5), w = y - oy; if (u < 1.6 && w > 3 && w < 10 && !(u > 0.9 && (w < 5 || w > 8))) return on ? GOLD[1] : '#8c82a0'; return on ? '#c9bfd6' : '#c2b8d0'; });
// 戸: 2まいの 結晶の 板が、まん中で 合わさる（耳の 形の 引き手）。開くと、左右の みぞへ 入って、道が 見える
const gateF = (X, Y, y) => { const x = X & 15, u = x < 8 ? 7 - x : x - 8; if (y < 1) return '#fffbe8'; if (u === 0) return '#3f394e'; if (u === 7) return '#6a6379'; if (y > 14) return '#4d465d'; if (u > 1 && u < 5 && y > 5 && y < 11 && hypot(u - 3, (y - 8) * 0.8) > 1) return hypot(u - 3, (y - 8) * 0.8) < 2.3 ? GOLD[1] : '#a79fbb'; return (y + u) % 9 < 1 ? '#e2dcee' : u < 5 ? '#b3aac6' : '#938aa8'; };
const gate = wallOf(gateF, (X, Y) => { const x = X & 15, y = Y & 15; return x === 7 || x === 8 ? '#4c455b' : y < 3 || y > 12 ? '#8b82a0' : (x + y) % 9 < 1 ? '#f3eefb' : '#c3bbd4'; }, ['#fffbe8', '#a79fbb', '#3f394e']);
const gateOn = one((x, y, X, Y) => { const e = min(x, 15 - x); return e < 1 ? '#4c455b' : e < 2 ? '#c3bbd4' : e < 3 ? '#7a7188' : y === 7 || y === 8 ? (y === 7 ? '#a8977a' : '#efe6cf') : opath(X, Y); });
// うすい 床: 氷の ように すけて、下の 暗い 所が 見える。細い ひび。残り足が 通ると、ひびが 金色の つなぎに なって、板に なる
const TC = cells(9, 3871), thin = (on) => one((x, y, X, Y, f, m) => { const [d, id, dx, dy] = voro(TC, X, Y, 1.1), e = m & 15, q = min(e & 1 ? y : 9, e & 4 ? 15 - y : 9, e & 8 ? x : 9, e & 2 ? 15 - x : 9), s = mod((X + Y) * 0.5 + id * 3, 16); if (on) { if (q < 1) return GOLD[2]; const g = mod((X - Y) / 8 + f, 8) < 1.4; return d < 1.1 ? (g ? GOLD[3] : GOLD[1]) : d < 2 && dy > 0 ? '#d9c79c' : H(id, 3, 3873) > 0.5 ? '#fbf3dd' : '#f0e6cb'; } if (q < 1) return '#f4fbff'; if (d < 0.7) return '#e8f4fb'; const h = H(id, 3, 3873); if (h < 0.16) return d < 1.7 ? '#8fa3bd' : '#3c4763'; return s < 1.6 ? '#c9dcea' : h > 0.7 ? '#8ea6bf' : dx + dy < 0 ? '#a3b8cd' : '#7f97b3'; });
const pit = (X, Y) => { const n = wide(X, Y, 8, 3875); return n > 0.6 ? '#3a4460' : n < 0.38 ? '#272e46' : '#303852'; };
const thinOut = one((x, y, X, Y, f, m) => { const e = m & 15, j = 1.2 + H((X & 63) >> 1, (Y & 63) >> 1, 3877) * 2.2, q = min(e & 1 ? y : 9, e & 4 ? 15 - y : 9, e & 8 ? x : 9, e & 2 ? 15 - x : 9); if (q < j) return q < j - 1 ? '#b4c8da' : '#f4fbff'; if (e & 1 && y < 6) return '#1c2236'; const h = H((X & 63) >> 1, (Y & 63) >> 1, 3879); return h > 0.965 ? '#8ea6bf' : pit(X, Y); });
// 順に ふむ 石: 六角の 結晶の 台。ふむと、内がわから 金色に うまる（形も 変わる: 小さい 六角 → いっぱい）
const hex6 = (x, y, r) => { const u = abs(x - 7.5), w = abs(y - 7.2) * 1.06; return max(u, u * 0.5 + w * 0.866) - r; };
const step = (on) => one((x, y, X, Y) => { const q = hex6(x, y, 7.4); if (q > 0) return hex6(x, y - 1.6, 7.4) <= 0 ? '#5b5470' : salt0(X, Y); if (q > -1) return y < 7 ? '#ffffff' : '#8f87a4'; const k = hex6(x, y, 5.4); if (k <= 0) return k > -1 ? (on ? GOLD[0] : y < 7 ? '#857c9b' : '#efeaf7') : on ? (hex6(x, y, 2.4) <= 0 ? '#ffffff' : x + y < 13 ? GOLD[3] : GOLD[2]) : (x + y) % 5 < 1 ? '#a69dba' : '#978eac'; return x + y < 13 ? '#dcd6e8' : '#bcb4cd'; });
const gap = one((x, y, X, Y, f, m) => { const e = m & 15; if (e & 1 && y < 5) return y < 1 ? '#ffffff' : y < 2 ? '#c5c1d0' : mod(X * 1.3 + y, 6) < 1 ? '#5a5670' : '#7d788f'; if (e & 8 && x < 1) return '#e6e3ec'; if (e & 2 && x > 14) return '#e6e3ec'; if (e & 4 && y > 14) return '#ffffff'; return pit(X, Y); });
// 結晶の 橋: 両がわから のびた 長い 結晶が、指を 組む ように かみ合う。v & 16 … たてに わたる
const bridge = sheet(() => '#a59cba', (set) => { for (let r = 0; r < 12; r++) for (let j = 0; j < 3; j++) { const d = r & 1 ? 1 : -1, l = 25 + H(r, j, 3881) * 5, x = j * 21.33 + H(r, 9, 3881) * 21, cy = (r + 0.5) * 5.333; for (let q = 0; q <= l; q++) { const w = q > l - 6 ? 2.5 * (l - q) / 6 : 2.5, tip = q > l - 7; for (let u = -2; u <= 2; u++) if (abs(u) <= w) set(x + q * d, floor(cy) + u, u === 2 ? (tip ? GOLD[0] : '#a097b6') : u === -2 ? (tip ? GOLD[3] : '#ffffff') : tip ? (u < 1 ? GOLD[2] : GOLD[1]) : u < 0 ? '#faf7ff' : u < 1 ? '#e9e3f2' : '#cfc6de'); } } });
const obridge = one((x, y, X, Y, f, m) => { const v = m & 16, e = v ? (m & 8 && x < 1) || (m & 2 && x > 14) : (m & 1 && y < 1) || (m & 4 && y > 14); return e ? (v ? '#5b5470' : y < 1 ? '#fff6d0' : '#5b5470') : v ? bridge(Y, X) : bridge(X, Y); });

// ═════ 夕けむりの 島 ═════
const ksoil0 = tri('#b27a50', '#a06a46', '#c38b5e', 3901), soot = (n, s, c) => (set) => { for (let i = 0; i < n; i++) { const x = H(i, 1, s) * 64, y = H(i, 2, s) * 64, r = 1 + H(i, 3, s) * 2; for (let u = -3; u < 4; u++) for (let w = -2; w < 3; w++) if (hypot(u, w * 1.5) < r && H(i * 9 + u, w, s + 1) > 0.3) set(x + u, y + w, c[i % c.length]); } };
const ksoil = sheet(ksoil0, (set) => { soot(16, 3903, ['#8a5a40', '#946248'])(set); for (let i = 0; i < 9; i++) { const x = H(i, 4, 3905) * 64, y = H(i, 5, 3905) * 64; set(x, y, '#d9643a'); set(x + 1, y, '#e99a62'); set(x, y + 1, '#8c3f28'); set(x + 1, y + 1, '#b4512f'); } }); // れんがの かけら
const ksoil2 = sheet(tri('#b39a78', '#a28968', '#c4ad8b', 3901), (set) => { soot(10, 3903, ['#94795c'])(set); for (let i = 0; i < 15; i++) { const x = H(i, 6, 3907) * 64, y = H(i, 7, 3907) * 64, n = 2 + (i % 3); for (let j = 0; j < n; j++) { const u = (j - (n - 1) / 2) * 1.6, l = 2 + (i + j) % 3; for (let q = 0; q < l; q++) set(x + u + (u > 0 ? q * 0.4 : -q * 0.4), y - q, q === l - 1 ? '#c5dd86' : q ? '#8fb158' : '#5f8240'); } } });
// れんがの 道: よこ 2つ、たて 2つの あみ目
const brickP = (C, s) => sheet((X, Y) => { const u = mod(X, 16), w = mod(Y, 16), v = ((floor(X / 8) + floor(Y / 8)) & 1), a = v ? mod(u, 4) : mod(w, 4), b = v ? mod(w, 8) : mod(u, 8), i = v ? floor(X / 4) * 31 + floor(Y / 8) : floor(X / 8) * 17 + floor(Y / 4) * 7 + 400, h = H(i, 3, s), q = H(X, Y, s + 2); return a < 1 || b < 1 ? C[0] : a < 2 && !v ? C[5] : q > 0.96 ? C[1] : h > 0.86 ? C[4] : h > 0.5 ? C[3] : h < 0.16 ? C[1] : C[2]; });
const kpath = brickP(['#6b3a2a', '#94492f', '#ac5738', '#ba6442', '#cf8052', '#d9885e'], 3911), kpath2 = brickP(['#7e6456', '#a4705a', '#b9826a', '#c69078', '#d8ab92', '#e0b8a2'], 3911);
// れんがの かべ（えんとつの 根もと）: 下は すすで 黒い
const kwallF = (C, k) => (X, Y, y) => { const r = floor((Y & 63) / 4), v = Y & 3, o = (r & 1) * 5, u = mod(X + o, 10.667), i = H(floor(mod(X + o, 64) / 10.667), r, 3921 + k); if (y < 2) return y < 1 ? C[5] : C[4]; if (y === 2) return C[0]; if (y > 14) return C[0]; if (v === 0 || u < 1) return C[0]; return i > 0.9 ? C[6] : v === 1 ? C[4] : i > 0.55 ? C[3] : i < 0.2 ? C[1] : C[2]; };
// 上から 見た 所: えんとつの 口（丸・四角）が ならぶ。前は 口から 中まで けむりが つまっている
const flues = (k) => { const L = []; for (let i = 0; L.length < 5 && i < 99; i++) { const r = 5.4 + H(i, 3, 3923 + k) * 4, x = 11 + H(i, 1, 3923 + k) * 42, y = 11 + H(i, 2, 3923 + k) * 42; if (L.every(([a, b, q]) => hypot(a - x, b - y) > q + r + 2)) L.push([x, y, r, H(i, 4, 3923 + k) > 0.62]); } return L; };
const kwallT = (C, k, on) => { const L = flues(k); return sheet((X, Y) => { for (const [x, y, r, sq] of L) { const d = sq ? max(abs(X - x), abs(Y - y)) + 0.6 : hypot(X - x, Y - y); if (d > r) continue; if (d > r - 1) return X + Y < x + y ? C[5] : C[0]; if (d > r - 3) { const a = sq ? (X + Y) : (Math.atan2(Y - y, X - x) + PI) * r * 0.8; return mod(a, 4) < 1 ? C[0] : C[3]; } if (d > r - 4) return '#3a221c'; return on ? (Y < y - r * 0.2 ? '#c9743f' : '#f0ad6c') : Y < y ? '#1f1614' : '#33241e'; } const n = wide(X, Y, 8, 3925), w = mod(Y, 8), u = mod(X + (floor(Y / 8) & 1) * 8, 16); return w < 1 || u < 1 ? C[0] : n > 0.62 ? C[3] : n < 0.36 ? C[1] : C[2]; }); };
const KW = ['#4d2620', '#74382a', '#8c4632', '#a0543b', '#bb6c4b', '#f0aa74', '#5c3a34'], KW2 = ['#5e4740', '#8a5f4e', '#a26f5a', '#b5806a', '#cb9a83', '#f4d9c2', '#74594f'];
// けむりの 海: 丸い かたまりが、ゆっくり ふくらんで しぼむ。8コマで 1回り
const puffs = (n, s, r0, r1) => Array.from({ length: n }, (_, i) => [H(i, 1, s) * 64, H(i, 2, s) * 64, r0 + H(i, 3, s) * (r1 - r0), H(i, 4, s) * TAU]).sort((a, b) => a[1] - b[1]);
const smokeOf = (L, C) => { const memo = []; return (X, Y, f = 0) => { const B = memo[f] ||= (() => { const o = new Array(4096), a = f / 8 * TAU, M = L.map(([x, y, r, q]) => [x + cos(a + q) * 1.3, y + sin(a + q) * 0.9, r * (1 + sin(a + q * 2) * 0.06)]); for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let c = C[1]; for (const [x, y, r] of M) { const u = mod(i - x + 32, 64) - 32, w = (mod(j - y + 32, 64) - 32) * 1.35, d = hypot(u, w) / r; if (d > 1) continue; const l = (u * 0.35 + w) / r + (H(i, j, 3931) - 0.5) * 0.16; c = l > 0.62 ? C[0] : l > 0.2 ? C[1] : l > -0.3 ? C[2] : l > -0.72 ? C[3] : C[4]; } o[(j << 6) | i] = c; } return o; })(); return B[((Y & 63) << 6) | (X & 63)]; }; };
const ksea = smokeOf(puffs(30, 3933, 8, 15), ['#c87b48', '#db9159', '#e9a86e', '#f5c189', '#ffdcae']), ksea2 = sheet(tri('#c3ae8f', '#b5a081', '#d0bc9e', 3935), (set) => { for (let i = 0; i < 9; i++) { const x = H(i, 6, 3937) * 64, y = H(i, 7, 3937) * 64; set(x, y, '#8fae66'); set(x + 1, y - 1, '#b3cb84'); set(x - 1, y, '#a0896a'); } });
// 高い 道と 石段
const KU = ['#7d5f4c', '#a78468', '#bb977a', '#cba98b', '#e8caa8'], kup = slab(KU, 3941, 5);
const kstair = (X, Y) => { const y = mod(Y, 5.34), j = mod(X + floor((Y & 63) / 5.34) * 13, 32), n = H((X & 63) >> 1, Y & 63, 3943); return y < 1 ? '#f6dcba' : y < 2 ? KU[3] : y > 4.3 ? '#5f4636' : j < 1 ? KU[0] : n > 0.86 ? KU[3] : KU[2]; };
const kdock = plank(['#4f3527', '#7c573f', '#96694b', '#a5775a', '#c99a74'], 3945);
// 灰の 広場: 灰の 下で、赤く 残る 火（光は うごかない）
const kash = sheet((X, Y) => { const n = wide(X, Y, 8, 3951) * 0.6 + wide(X, Y, 16, 3952) * 0.4, d = H(X, Y, 3953); return d > 0.985 ? '#e6dcd2' : n > 0.62 ? '#a69a92' : n < 0.36 ? '#7a6f6a' : '#90857e'; }, (set) => { for (let i = 0; i < 13; i++) { let x = H(i, 1, 3955) * 64, y = H(i, 2, 3955) * 64, a = H(i, 3, 3955) * TAU; const l = 3 + H(i, 4, 3955) * 5; for (let q = 0; q < l; q++) { set(x, y + 1, '#54433e'); set(x, y, i % 3 ? '#b0502f' : '#e07a3c'); x += cos(a); y += sin(a) * 0.7; a += (H(i, 9 + q, 3955) - 0.5) * 1.4; } } });
// ───── 夕けむりの しかけ ─────
// 囲いの ふち: 丸く つんだ 石。手前の 面は 暗く
const ringF = (X, Y, y) => { const u = mod(X + (y > 7 ? 5 : 0), 10.667), w = y > 7 ? y - 8 : y, i = H(floor(mod(X + (y > 7 ? 5 : 0), 64) / 10.667), y > 7 ? 1 : 0, 3961), e = min(u, 9.6 - u, w, 7 - w); return y < 1 ? '#f2d6b4' : e < 0.7 ? '#3d2c26' : w < 2.4 ? '#a98b74' : i > 0.6 ? '#84695a' : '#745b4e'; }, RC = cells(8, 3963), ringT = sheet((X, Y) => { const [d, id, dx, dy] = voro(RC, X, Y); return d < 1.1 ? '#6a5040' : d < 2.2 && dx + dy < 0 ? '#fbe3c2' : H(id, 5, 3963) > 0.5 ? '#d9b795' : '#c9a685'; });
// 囲いの 中: 下の 道。きわに かべの 影が 落ちて、低い 所と 分かる
const court0 = brickP(['#4a332b', '#654539', '#745042', '#7f5a4a', '#8c6653', '#94705c'], 3965);
const court = one((x, y, X, Y, f, m) => { const e = m & 15; if (e & 1 && y < 5) return y < 3 ? '#2f211d' : mix(court0(X, Y), '#2f211d', 0.5); if ((e & 8 && x < 2) || (e & 2 && x > 13)) return mix(court0(X, Y), '#2f211d', 0.55); return court0(X, Y); });
// うすい けむり: 下の 道が すけて 見える、よこに たなびく 長い すじ（乗れない・先が 見えない）
const STK = Array.from({ length: 17 }, (_, i) => [H(i, 1, 3971) * 64, (i + H(i, 2, 3971) * 0.8) * 64 / 17, 13 + H(i, 3, 3971) * 15, 1.5 + H(i, 4, 3971) * 1.5, H(i, 5, 3971) * TAU]), strk = (() => { const memo = []; return (X, Y, f) => { const B = memo[f] ||= (() => { const o = new Float32Array(4096), a = f / 8 * TAU; for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { let v = 0; for (const [x, y, l, h, q] of STK) { const u = (mod(i - x - cos(a + q) * 3 + 32, 64) - 32) / l; if (abs(u) > 1) continue; const w = (mod(j - y - sin(u * 2.6 + q + a) * 1.5 + 32, 64) - 32) / (h * (1 - u * u * 0.7)); v = max(v, (1 - w * w) * (1 - u ** 4)); } o[(j << 6) | i] = v; } return o; })(); return B[((Y & 63) << 6) | (X & 63)]; }; })();
const kthin = one((x, y, X, Y, f, m) => { const b = mix(court0(X, Y), '#7f5a4a', 0.55), v = strk(X, Y, f), e = m & 15, u = e & 1 && y < 3 ? mix(b, '#2f211d', 0.6) : b; return v > 0.8 ? mix(u, '#ffe0b8', 0.88) : v > 0.55 ? mix(u, '#fbcd9c', 0.82) : v > 0.28 ? mix(u, '#f3bd8a', 0.76) : mix(u, '#e8ad7a', 0.7); });
// 濃い けむり: 白くて 丸い もり上がりが、囲いの ふちまで つまる。きわに 影（床より 高い。乗れる）
const thickP = smokeOf(puffs(44, 3973, 6, 9.5), ['#d9c0a6', '#eddac2', '#f8ecd9', '#fffaf0', '#ffffff']);
const kthick = one((x, y, X, Y, f, m) => { const e = m & 15, b = (n) => 1.2 + abs(sin((n + 2) * PI / 9.14)) * -1.6 + 1.6, q = min(e & 1 ? y - b(X) : 9, e & 4 ? 15 - y - b(X + 3) : 9, e & 8 ? x - b(Y) : 9, e & 2 ? 15 - x - b(Y + 5) : 9); return q < -0.6 ? '#3b2a24' : q < 0.4 ? '#8f6f58' : q < 1.6 ? '#ceb294' : thickP(X, Y, f); });
const kfuigo = one((x, y, X, Y, f, m) => { const e = m & 15, q = min(e & 1 ? y : 9, e & 4 ? 15 - y : 9, e & 8 ? x : 9, e & 2 ? 15 - x : 9); return q < 1 ? '#5b4334' : q < 2 ? '#f0cda4' : kup(X, Y); });
// ═════ 宿 ═════
const yfloor = (X, Y) => { const y = mod(Y, 8), i = floor(mod(Y, 64) / 8), e = mod(X + i * 23, 64), d = H((X & 63) >> 3, Y & 63, 3981); return y < 1 ? '#5d3c28' : e < 1 ? '#6d4830' : y < 2 ? '#c69564' : d > 0.88 ? '#8f623f' : i % 3 ? '#a87650' : '#b28058'; };
const ywallF = (X, Y, y) => { const r = mod(X, 32), n = H((X & 63) >> 1, (Y & 63) >> 1, 3983); return y < 1 ? '#ffe9c6' : r < 4 ? (r < 1 ? '#8d6446' : r > 2 ? '#3f281d' : '#6b4731') : y > 12 ? (y === 13 ? '#a07550' : '#5b3b29') : n > 0.9 ? '#e8caa0' : n < 0.1 ? '#cda87c' : '#dcba8e'; }, ywallT = (X, Y) => { const l = mod(X, 8), n = wide(X, Y, 8, 3985); return l < 1 ? '#38241b' : l < 2 ? '#7b553c' : n > 0.6 ? '#66452f' : '#583a29'; };

const G = {
  OSALT: all(osalt), OSALT2: all(osalt2), OPATH: edged(opath, [osalt], ['#fdfaf0', '#b9aa8a'], 0.68), OPATH2: edged(opath2, [osalt2], ['#ffffff', '#c1c6c3'], 0.68),
  OCRYS: paged((k) => wallA(crysF(true, k), crysT(true, k), ['#fff6d0', '#c5c1d0', '#4c4860'])), OCRYS2: paged((k) => wallA(crysF(false, k), crysT(false, k), ['#ffffff', '#d6dbda', '#7f898e'])),
  OCLIFF: wallOf(cliffF(CL), (X, Y) => osalt(X + 21, Y + 13), ['#ffffff', '#e8dfd6', '#5f5564']), OCLIFF2: wallOf(cliffF(CL2), (X, Y) => osalt2(X + 21, Y + 13), ['#ffffff', '#eceeea', '#737c81']),
  OWATER: edged(owater, [salt0], ['#ffffff', '#cfeae6'], 0.44), ODOCK: all(odock), OFLOOR: all(ofloor), OWALL: wallOf(owallF, owallT, ['#fffdf4', '#cbbfa8', '#6f6152']), OLOW: all(olow), OBOWL: edged(obowl, [osalt], ['#fdfaf0', '#b3a287']), OBOWL2: edged(obowl2, [osalt2], ['#ffffff', '#c6cccc']),
  OMARK: mark(false), OMARKON: mark(true), OPLATE: plate(false), OPLATEON: plate(true), OGATE: gate, OGATEON: gateOn, OTHIN: thin(false), OTHINON: thin(true), OTHINOUT: thinOut, OSTEP: step(false), OSTEPON: step(true), OGAP: gap, OBRIDGE: obridge,
  KSOIL: all(ksoil), KSOIL2: all(ksoil2), KPATH: edged(kpath, [ksoil], ['#7a4a34', '#8d5238'], 0.68), KPATH2: edged(kpath2, [ksoil2], ['#94795c', '#a08470'], 0.68),
  KWALL: paged((k) => wallOf(kwallF(KW, k), kwallT(KW, k, true), ['#f0aa74', '#bb6c4b', '#2f1814'])), KWALL2: paged((k) => wallOf(kwallF(KW2, k), kwallT(KW2, k, false), ['#fbe6d2', '#cb9a83', '#3f2f2a'])),
  KSEA: edged(ksea, [ksoil], ['#d68f5c', '#ffdcae'], 0.5), KSEA2: edged(ksea2, [ksoil2], [null, null], 0.5), KSTAIR: all(kstair), KUP: all(kup), KDOCK: all(kdock), KASH: edged(kash, [ksoil, ksoil2], ['#6d5a50', '#b8aca2']),
  KRING: wallOf(ringF, ringT, ['#fbe3c2', '#c9a685', '#2f211d']), KCOURT: court, KTHIN: kthin, KTHICK: kthick, KFUIGO: kfuigo,
  YFLOOR: all(yfloor), YWALL: wallOf(ywallF, ywallT, ['#ffe9c6', '#a07550', '#2a1a14']) };
const STAND = { OPROP: osalt, KPROP: ksoil, YPROP: yfloor };
export const C19B_PAINTERS = Object.fromEntries([...Object.entries(G), ...Object.entries(STAND).map(([k, px]) => [k, all(px)])].map(([k, f]) => [t(k), f]));
const MV = { OCRYS: [8, 900], KSEA: [8, 520], KTHIN: [8, 520], KTHICK: [8, 620], OMARKON: [8, 500], OTHINON: [8, 420] };
export const C19B_FRAMES = Object.fromEntries(Object.entries(MV).map(([k, [n]]) => [t(k), n])), C19B_SPEED = Object.fromEntries(Object.entries(MV).map(([k, [, s]]) => [t(k), s]));

// ───── となりを 見て、絵を きめる ─────
const W = of('OCRYS', 'OCRYS2', 'OCLIFF', 'OCLIFF2', 'OWALL', 'OGATE', 'KWALL', 'KWALL2', 'KRING', 'YWALL'), PAGED = of('OCRYS', 'OCRYS2', 'KWALL', 'KWALL2'), LOW = of('OCLIFF', 'OCLIFF2', 'KRING', 'OGATE'), THIN = of('OTHIN', 'OTHINON', 'OTHINOUT'), COURT = of('KCOURT', 'KTHIN', 'KTHICK'), PIT = of('OGAP', 'OBRIDGE');
const SALT = of('OSALT', 'OPROP', 'OMARK', 'OMARKON', 'OSTEP', 'OSTEPON'), SALT2 = of('OSALT2'), SOIL = of('KSOIL', 'KPROP'), SOIL2 = of('KSOIL2');
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3), nb = (ok) => near(at, x, y, (q) => q !== -1 && ok(q)), side = (ok) => { const o = (i, j) => { const q = at(i, j); return q !== -1 && ok(q); }; return (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0); };
  if (W.has(k)) return [p | (PAGED.has(k) ? (floor(hash2(x >> 2, y >> 2, 3991) * 4) << 4) : 0), 64 | side(LOW.has(k) ? (q) => q !== k : (q) => !W.has(q) || LOW.has(q))];
  if (THIN.has(k)) return [p, side((q) => !THIN.has(q))]; if (k === t('OGAP')) return [p, side((q) => !PIT.has(q))];
  if (k === t('OBRIDGE')) { const o = (i, j) => { const q = at(i, j); return q !== -1 && q !== t('OGAP'); }, l = (i, j) => { let n = 1; while (n < 9 && !(o(x + i * n, y + j * n) && at(x + i * n, y + j * n) !== k)) n++; return n; }, v = l(0, -1) + l(0, 1) < l(-1, 0) + l(1, 0); return [p, (v ? 16 : 0) | side((q) => q === t('OGAP'))]; }
  if (k === t('KTHICK')) return [p, side((q) => q !== k)]; if (COURT.has(k)) return [p, side((q) => !COURT.has(q))]; if (k === t('KFUIGO')) return [p, side((q) => q !== k)];
  if (k === t('OPATH') || k === t('OBOWL')) return [p, nb((q) => SALT.has(q))]; if (k === t('OPATH2') || k === t('OBOWL2')) return [p, nb((q) => SALT2.has(q) || q === t('OPROP'))];
  if (k === t('KPATH')) return [p, nb((q) => SOIL.has(q))]; if (k === t('KASH')) { const s = nb((q) => SOIL2.has(q)); return s ? [p | 16, s] : [p, nb((q) => SOIL.has(q))]; } if (k === t('KPATH2')) return [p, nb((q) => SOIL2.has(q))];
  if (k === t('KSEA')) return [p, nb((q) => SOIL.has(q))]; if (k === t('KSEA2')) return [p, nb((q) => SOIL2.has(q))];
  if (k === t('OWATER')) { return [p, nb((q) => SALT.has(q) || SALT2.has(q))]; }
  return [p, 0];
}
const prev = C15A_EXT.look; C15A_EXT.look = (k, a, x, y) => (k >= 2501 && k <= 2580 ? look(k, a, x, y) : prev?.(k, a, x, y));
C15A_EXT.under.push([of('OSALT', 'OCRYS', 'OCLIFF', 'OPATH', 'OMARK', 'OMARKON', 'OSTEP', 'OSTEPON'), t('OSALT')], [of('OSALT2', 'OCRYS2', 'OCLIFF2', 'OPATH2'), t('OSALT2')], [of('OFLOOR', 'OWALL'), t('OFLOOR')], [of('KSOIL', 'KWALL', 'KPATH', 'KRING'), t('KSOIL')], [of('KSOIL2', 'KWALL2', 'KPATH2'), t('KSOIL2')], [of('YFLOOR', 'YWALL'), t('YFLOOR')], ...['OWATER', 'OLOW', 'OBOWL', 'OBOWL2', 'KASH', 'KUP', 'KSEA', 'KSEA2'].map((k) => [of(k), t(k)]));
for (const k of Object.keys(STAND)) C15A_STAND.add(t(k)); for (const k of Object.keys(MV)) C15A_MOVE.add(t(k)); for (const k of W) C16A_WALLS.add(k);
const HI = { OCRYS: 1.5, OCRYS2: 1.4, OCLIFF: 1, OCLIFF2: 1, OWALL: 1.7, OGATE: 1.3, KWALL: 1.5, KWALL2: 1.2, KRING: 0.45, YWALL: 1.9 }, HID = Object.fromEntries(Object.entries(HI).map(([k, h]) => [t(k), h]));
export function c19bBlockSpec(id, v) { const h = HID[id]; return h ? { h, top: ['t', id, v & 63, TOP], side: ['t', id, v & 63, SIDE], south: ['t', id, v & 63, SIDE] } : null; }
