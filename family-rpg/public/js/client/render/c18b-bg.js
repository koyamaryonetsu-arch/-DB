// 第6部 第1章 第2幕（土地の 係）の 戦いの 背景 3まい（c18-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）※ ネタバレ注意
// ・c18b_rope … 宙づりの 船団: 霧の 谷に、高さの ちがう 船が 綱で 下がる。足もとは 甲板。左に かご（c18b_kuga も この 絵）
// ・c18b_bottle … びんの 山の 斜面: おくに びんの 山、足もとの 砂に 青・緑・茶の 光
// ・c18b_shelf … 山の 上: 左右から びんの 尾根、おくは 嵐の かべの 切れ間（ボスの 場所）
// まん中（x 70〜190）は 静かに。びんは c18b-glass.js の 絵の 使い回し
import { makeCanvas } from './pixel.js';
import { rnd, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth } from './c15d-bg-kit.js';
import { stamp18, B18 } from './c18b-glass.js';
const BW = 256, BH = 144;
const ROPE = { hi: 3, sky: ['#7d97a4', '#9db4bd', '#bfced1', '#dde4e0'], far: '#a3b5ba', near: '#6d7f88', ground: ['#a98a66', '#6c5440'], deco: 'c18b_rope', foot: ['44,30,22', 0.36] };
export const C18B_BGS = {
  c18b_rope: ROPE, c18b_kuga: ROPE,
  c18b_bottle: { hi: 3, sky: ['#31506a', '#4f7488', '#84a4ac', '#bccbc6'], far: '#5c8494', near: '#3c6478', ground: ['#d6cbb0', '#9c9484'], deco: 'c18b_bottle', foot: ['44,52,64', 0.32] },
  c18b_shelf: { hi: 3, sky: ['#22304a', '#3c5068', '#6b8490', '#a9babb'], far: '#40586c', near: '#2c4458', ground: ['#bdb6a4', '#7c7c7c'], deco: 'c18b_shelf', foot: ['26,34,48', 0.36] },
};
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor), bar = (x, l, w, c = ['#3a281c', '#a07c58', '#dcc096']) => { line(x, l, w + 0.9, c[0]); line(x, l, w, c[1]); line(x, l.map(([a, b]) => [a - w * 0.2, b - w * 0.16]), w * 0.3, c[2]); }, RP = ['#4a3820', '#c2a068', '#ecd6a4'];
const mist = (x, y, n, s, c, a) => { for (let i = 0; i < n; i++) { x.save(); x.translate(rnd(i, s) * 290 - 17, y + (rnd(i, s + 1) - 0.5) * 10); x.scale(1, 0.16); glow(x, 0, 0, 30 + rnd(i, s + 2) * 34, c, a); x.restore(); } };
const pile = (x, l) => { for (const [a, y, z, r, s, c, lit] of l) stamp18(x, a, y, z, r, s % B18.n, c, lit); };

// 夜の 色: draw で かいた 物だけを、青く 暗く する（べつの 紙に かいてから 重ねる。地平線で 色が 切れない）
const dim = (x, draw, y0, y1, c0, c1) => { const K = 4, a = makeCanvas(BW * K, BH * K), b = makeCanvas(BW * K, BH * K), g = a.getContext('2d'), q = b.getContext('2d'); g.scale(K, K); draw(g); q.drawImage(a, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = grad(q, y0 * K, y1 * K, c0, c1); q.fillRect(0, 0, BW * K, BH * K); q.globalCompositeOperation = 'destination-in'; q.drawImage(a, 0, 0); x.drawImage(b, 0, 0, BW, BH); };
// 夜の 地面: 月の 光の 落ちる 所だけ 明るく（cx … 光の まん中）
const nightFloor = (x, hor, draw, cx, w) => { dim(x, draw, hor - 10, BH, '#7086b4', '#4a5c8a'); x.save(); x.beginPath(); x.rect(0, hor, BW, BH - hor); x.clip(); x.globalCompositeOperation = 'screen'; x.translate(cx, hor + 24); x.scale(1, 0.3); glow(x, 0, 0, w, '170,200,240', 0.4); glow(x, 0, 0, w * 0.7, '170,200,240', 0.24); x.restore(); };

// ───── 宙づりの 船団 ─────
const ship = (x, a, y, z, C, d = 1) => { for (const u of [-13, 13]) line(x, [[a + u * z, y - 6 * z], [a + u * z * 0.5, -4]], 0.7 * z + 0.25, C[3]); x.save(); x.translate(a, y); x.scale(z * d, z); smooth(x, [[-22, -7], [-14, -5], [10, -5], [24, -11], [19, 3], [10, 9], [-10, 9], [-19, 3]], C[0]); smooth(x, [[-20, -6], [-14, -4.4], [10, -4.4], [22, -9.4], [17.6, 2.4], [9, 7.6], [-9, 7.6], [-17.6, 2.4]], C[1]); for (const v of [-1, 2.4, 5.4]) line(x, [[-17 + v * 0.7, v], [0, v + 0.8], [18 - v, v - 1]], 0.5, C[0]); line(x, [[-20, -6.4], [-13, -5], [10, -5], [23, -10.4]], 1.4, C[2]); line(x, [[-2, -5], [-2, -13]], 0.9, C[0]); line(x, [[-2, -12.6], [3.4, -11], [-2, -9]], 1, C[4]); x.restore(); };
function ropeBack(x, hor, n) {
  sky(x, hor, n ? ['#1c2938', '#2c3e4e', '#46596a', '#66767e'] : ROPE.sky); const F = n ? '120,140,158' : '236,242,238', c1 = n ? '#4c5f6e' : '#a4b8bf', c2 = n ? '#3a4a58' : '#83989f';
  for (const [d, l] of [[1, [0, 26, 20, 44, 36, 60]], [-1, [256, 226, 236, 206, 218, 190]]]) { poly(x, [[d > 0 ? -2 : 258, -2], [l[1], -2], [l[2], hor * 0.3], [l[3], hor * 0.5], [l[4], hor * 0.75], [l[5], hor + 2], [d > 0 ? -2 : 258, hor + 2]], c1); for (let i = 0; i < 6; i++) line(x, [[d > 0 ? 2 : 254, 8 + i * 11], [l[1 + (i % 4)] - d * 12, 12 + i * 11]], 0.7, c2); }
  mist(x, hor - 26, 9, 3.1, F, 0.34); const far = [c2, c2, c2, c2, c2]; for (const [a, y, z, d] of [[84, 24, 0.5, 1], [118, 40, 0.6, -1], [156, 20, 0.48, 1], [186, 44, 0.62, 1], [64, 50, 0.56, -1], [146, 54, 0.6, 1]]) ship(x, a, y, z, far, d); mist(x, hor - 12, 10, 5.3, F, 0.44);
  const N = n ? ['#1c1c22', '#4a4640', '#7c7464', '#54503e', '#8c3a34'] : ['#3c2c22', '#8a6c4e', '#c6aa82', '#8e7850', '#b84c40']; ship(x, 36, 42, 1.06, N, 1); ship(x, 222, 28, 1.12, [...N.slice(0, 4), n ? '#a08030' : '#e0ac2c'], -1); mist(x, hor, 12, 7.7, F, 0.5);
}
function ropeFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#ae8f6a', '#6e5642'); x.fillRect(0, hor, BW, BH - hor); const X = (i, k) => 128 + i * (15 + k * 27);
  for (let i = -10; i < 10; i++) { const v = rnd(i + 14, 31); poly(x, [[X(i, 0), hor], [X(i + 1, 0), hor], [X(i + 1, 1), BH], [X(i, 1), BH]], v > 0.66 ? 'rgba(255,232,192,0.14)' : v < 0.3 ? 'rgba(48,26,16,0.16)' : 'rgba(0,0,0,0)'); line(x, [[X(i, 0), hor], [X(i, 1), BH]], 0.7, '#4c3626'); line(x, [[X(i, 0) + 0.7, hor], [X(i, 1) + 1.2, BH]], 0.35, 'rgba(255,230,186,0.4)'); const k = rnd(i + 14, 32), y = near(hor, k), q = (y - hor) / (BH - hor); line(x, [[X(i, q), y], [X(i + 1, q), y]], 0.6, '#4c3626'); }
  // 手すり: まん中が 板の 分だけ あいて いる。綱が 2本
  for (const s of [-1, 1]) { const E = 128 + s * 24, O = 128 + s * 134; for (const y of [hor - 8, hor - 3.6]) { const L = []; for (let i = 0; i <= 12; i++) { const u = i / 12; L.push([E + (O - E) * u, y + Math.abs(Math.sin(u * Math.PI * 4)) * 2]); } bar(x, L, 1.1, RP); } for (let i = 0; i <= 4; i++) { const a = E + (O - E) * i / 4; bar(x, [[a, hor + 2], [a, hor - 10]], 2.2); } }
  poly(x, [[106, hor + 1.6], [111, hor - 3], [145, hor - 3], [150, hor + 1.6]], '#4c3626'); poly(x, [[107.6, hor + 0.8], [112, hor - 2.4], [144, hor - 2.4], [148.4, hor + 0.8]], '#c8a67a'); for (const a of [119, 128, 137]) line(x, [[a, hor - 2.2], [128 + (a - 128) * 1.18, hor + 0.8]], 0.4, '#6c5038');
  // 左: たるの 入った かご。右: 綱の 輪
  const by = hor + 34; oval(x, 27, by + 1, 21, 3.6, 'rgba(40,26,18,0.4)'); for (const a of [11, 43]) bar(x, [[a, by - 14], [27, -4]], 1.2, RP); smooth(x, [[18, by - 12], [17, by - 24], [19, by - 33], [35, by - 33], [37, by - 24], [36, by - 12]], '#3a281c'); smooth(x, [[19, by - 12], [18.2, by - 24], [20, by - 32], [34, by - 32], [35.8, by - 24], [35, by - 12]], '#9a6c44'); for (const v of [18, 28]) line(x, [[18.6, by - v], [27, by - v + 1.4], [35.4, by - v]], 1.7, '#3e424a'); poly(x, [[8, by - 15], [46, by - 15], [41, by + 1], [13, by + 1]], '#5c4824'); poly(x, [[9.4, by - 14], [44.6, by - 14], [40, by], [14, by]], '#d2b47c'); for (let i = 0; i < 4; i++) line(x, [[10.4 + i, by - 11 + i * 3.4], [43.6 - i, by - 11 + i * 3.4]], 0.7, '#967644'); for (let i = 0; i < 6; i++) line(x, [[14 + i * 5.2, by - 13.4], [16.4 + i * 4.3, by - 0.6]], 0.5, '#ecd6a4'); bar(x, [[8, by - 14.6], [46, by - 14.6]], 1.9, RP);
  for (const [r, y] of [[15, 0], [11.6, -2.4], [8, -4.8]]) { x.lineWidth = 3.6; x.strokeStyle = RP[0]; x.beginPath(); x.ellipse(228, BH - 12 + y, r, r * 0.34, 0, 0, 7); x.stroke(); x.lineWidth = 2.4; x.strokeStyle = RP[1]; x.stroke(); }
}

// ───── びんの 山 ─────
const wallCloth = (x, hor, n, s, a) => { for (let i = 0; i < 40; i++) { const p = rnd(i, s) * 290 - 17, L = []; for (let j = 0; j <= 6; j++) L.push([p + Math.sin(j * 0.9 + i) * 3 + j * 2, j / 6 * hor]); line(x, L, 1 + rnd(i, s + 1) * 6, i & 1 ? `rgba(20,32,48,${a * (0.5 + rnd(i, s + 2))})` : `rgba(200,218,226,${a * (0.4 + rnd(i, s + 2)) * (n ? 0.5 : 1)})`); } };
const heap = (hor, N, s, f, z0, z1) => { const L = []; for (let i = 0; i < N; i++) { const a = rnd(i, s) * 276 - 10, h = f(a); if (h < 2) continue; const v = rnd(i, s + 1) ** 0.8, y = hor + 2 - h * (1 - v), b = Math.sin(y * 0.22 + a * 0.05) + (rnd(i, s + 2) - 0.5) * 1.7, c = b > 0.7 ? 2 : b > 0 ? 1 : b > -0.7 ? 0 : rnd(i, s + 3) > 0.6 ? 3 : 4; L.push([a, y + z0 * 0.3, z0 + (z1 - z0) * v, (rnd(i, s + 4) - 0.5) * 2.6, Math.floor(rnd(i, s + 5) * 6), c, rnd(i, s + 6) > 0.45 ? 1 : 0]); } return L.sort((p, q) => p[1] - q[1]); };
const TINT = ['88,176,228', '92,208,164', '232,170,84', '150,216,226'];
const sand = (x, hor, c0, c1, k) => { x.fillStyle = grad(x, hor, BH, c0, c1); x.fillRect(0, hor, BW, BH - hor); for (let i = 0; i < 60; i++) { const q = rnd(i, 61), y = near(hor, q), a = rnd(i, 62) * 290 - 20, L = 6 + q * 26; line(x, Array.from({ length: 9 }, (_, j) => [a + L * j / 8, y - Math.sin(j / 8 * 3.1) * (0.8 + q)]), 0.3 + q * 0.6, i % 2 ? 'rgba(255,250,230,0.34)' : 'rgba(90,88,96,0.26)'); } x.save(); x.beginPath(); x.rect(0, hor, BW, BH); x.clip(); for (let i = 0; i < 26; i++) { const q = rnd(i, 71), a = rnd(i, 72) * BW, m = a > 74 && a < 186 ? 0.5 : 1; x.save(); x.translate(a, near(hor, q)); x.rotate(-0.12); x.scale(1, 0.26); glow(x, 0, 0, 10 + q * 22, TINT[i % 4], k * m); x.restore(); } x.restore(); };
function bottleBack(x, hor, n) {
  sky(x, hor, n ? ['#0e1a30', '#1c3048', '#344e62', '#54707c'] : C18B_BGS.c18b_bottle.sky); wallCloth(x, hor, n, 11.1, 0.16);
  glow(x, 150, 10, 90, n ? '150,190,230' : '240,246,232', 0.34); const f = (a) => 60 * Math.max(0, 1 - Math.abs(a - 132) / 118) ** 1.15 + 6 + 3 * Math.sin(a * 0.12);
  const P = [[-6, hor + 2]]; for (let a = -6; a <= 262; a += 4) P.push([a, hor + 2 - f(a) * 0.94]); P.push([262, hor + 2]); poly(x, P, n ? '#143044' : '#2f6078'); pile(x, heap(hor, 1500, 21.3, f, 7, 13));
  x.save(); x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.clip(); x.fillStyle = grad(x, hor - 66, hor, n ? 'rgba(20,34,60,0.3)' : 'rgba(150,190,200,0.42)', n ? 'rgba(14,26,48,0.6)' : 'rgba(96,140,156,0.36)'); x.fillRect(0, 0, BW, hor + 2); x.restore(); // 遠いので、色を 空へ よせる（まん中を 静かに）
  mist(x, hor - 2, 8, 9.1, n ? '110,140,170' : '222,234,230', 0.4);
}
function bottleFloor(x, hor) {
  sand(x, hor, '#d8ceb6', '#a19a8c', 0.36);
  for (const [a, w] of [[-26, 78], [204, 78]]) { oval(x, a + w / 2, hor + 14, w * 0.5, 3.4, 'rgba(50,66,84,0.4)'); pile(x, heap(hor + 11, 640, a + 131, (p) => (p > a && p < a + w ? 27 * Math.sin((p - a) / w * Math.PI) + 1 : 0), 10, 16)); }
  pile(x, [[26, BH + 4, 46, -0.4, 0, 0, 2], [50, BH + 2, 26, 0.9, 3, 2, 1], [236, BH + 5, 50, 0.32, 2, 1, 2], [208, BH, 24, -1, 5, 4, 1]]); for (const [a, w] of [[26, 24], [50, 14], [236, 26], [208, 13]]) { oval(x, a, BH + 2, w, 5, '#b3aa98'); oval(x, a - 2, BH + 1, w * 0.7, 3, '#c4bba6'); }
}

// ───── 山の 上 ─────
function topBack(x, hor, n) {
  sky(x, hor, n ? ['#0c1424', '#1a2638', '#33465a', '#5a6e7a'] : C18B_BGS.c18b_shelf.sky); wallCloth(x, hor, n, 14.7, 0.3);
  // 嵐の かべの 切れ間: 光が さしこむ 縦の すき間（少し 右）
  for (const [r, sx, a] of [[96, 0.62, 0.34], [90, 0.3, 0.5], [84, 0.12, 0.6]]) { x.save(); x.translate(131, 24); x.scale(sx, 1); glow(x, 0, 0, r, '226,238,240', n ? a * 0.5 : a); x.restore(); }
  for (const [s, D] of [[-1, 0], [1, 256]]) { const f = (a) => { const u = Math.abs(a - D) / 92; return u < 1 ? 58 * (1 - u) ** 1.3 + 4 * Math.sin(a * 0.2) + 3 : 0; }; const P = [[D + s * 6, hor + 2]]; for (let i = 0; i <= 24; i++) { const a = D - s * i * 4; P.push([a, hor + 2 - f(a) * 0.92]); } P.push([D - s * 100, hor + 2]); poly(x, P, n ? '#12293c' : '#264e64'); const up = (g) => pile(g, heap(hor, 760, 33 + s, f, 9, 15)); if (n) dim(x, up, hor - 66, hor, '#9cb0dc', '#5c72a4'); else up(x); }
  mist(x, hor, 9, 17.1, n ? '100,124,150' : '200,214,216', 0.36);
}
function topFloor(x, hor) {
  sand(x, hor, '#bfb9a8', '#77777a', 0.4);
  for (let i = 0; i < 46; i++) { const q = rnd(i, 91), a = rnd(i, 92) * BW; if (a > 66 && a < 194) continue; const y = near(hor, q * 0.8); oval(x, a, y + 0.6, 4 + q * 5, 1 + q, 'rgba(30,40,56,0.3)'); stamp18(x, a - 3, y + 2, 9 + q * 12, 1.35 + (rnd(i, 93) - 0.5) * 0.5, i % 6, i % 5, i % 3 ? 1 : 0); } // ねかせた びん
  pile(x, [[16, BH + 6, 60, -0.2, 0, 1, 2], [44, BH + 4, 38, 0.36, 4, 0, 1], [244, BH + 6, 58, 0.18, 5, 0, 2], [216, BH + 4, 34, -0.44, 1, 2, 1]]); for (const [a, w] of [[16, 26], [44, 16], [244, 26], [216, 15]]) { oval(x, a, BH + 2, w, 5, '#8c8a86'); oval(x, a - 2, BH + 1, w * 0.7, 3, '#a09d94'); }
}
const BACK = { c18b_rope: ropeBack, c18b_bottle: bottleBack, c18b_shelf: topBack }, FLOOR = { c18b_rope: ropeFloor, c18b_bottle: bottleFloor, c18b_shelf: topFloor };
export const drawC18bBg = (x, d, hor) => BACK[d.deco](x, hor, !!d.night), drawC18bFloorBg = (x, d, hor) => (d.night ? nightFloor(x, hor, (g) => FLOOR[d.deco](g, hor), d.deco === 'c18b_shelf' ? 131 : 128, d.deco === 'c18b_shelf' ? 100 : 120) : FLOOR[d.deco](x, hor));
