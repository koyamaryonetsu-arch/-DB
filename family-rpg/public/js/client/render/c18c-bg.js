// 第6部 第1章 第3幕（第183回 人の 係）の 戦いの 背景 4まい（c18-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）※ ネタバレ注意
// ・c18c_town … 帆の 町: 影の ない やわらかい 光・空に つづく 布と ぬい目の 川・綱に つるした 家・みがいた 板
// ・c18c_hold … 町の 床下の 綱倉: 上の 床板の すき間から さす 細い 光・巻いた 綱の 山・灯 1つ
// ・c18c_sail … 夜の 帆の 上: 布の 丘・月・下から すける 町の 灯・ぬい目の 道・巻き上げ機
// ・c18c_top … 帆の てっぺん: まわりは 夜の 空だけ・手前に 大きな ぬい目・右に 破れ目（下の 灯と、上がって くる 風）
// まん中（x 70〜190）は 静かに。色は 土地の 絵（tiles-c18c.js・c18c-cloth.js）と、場面の 絵（c18c-cut-art.js の sora・oka）と おなじ
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth } from './c15d-bg-kit.js';
const BW = 256, BH = 144;
export const C18C_BGS = {
  c18c_town: { hi: 3, sky: ['#e9b47c', '#f2c890', '#f8dcb0', '#f6d6a4'], far: '#ecc48e', near: '#c8925a', ground: ['#dfc598', '#c3a070'], deco: 'c18c_town', foot: ['112,70,40', 0.3] },
  c18c_hold: { hi: 3, sky: ['#1a1110', '#2a1b16', '#3c281d', '#4a3020'], far: '#38241a', near: '#2c1c15', ground: ['#74502f', '#4e3320'], deco: 'c18c_hold', foot: ['18,10,8', 0.44] },
  c18c_sail: { hi: 3, sky: ['#0c1230', '#16204a', '#26346a', '#44558c'], far: '#3a4880', near: '#2c386c', ground: ['#5a6aa0', '#34406f'], deco: 'c18c_sail', foot: ['12,16,42', 0.42] },
  c18c_top: { hi: 3, sky: ['#080d26', '#101838', '#1c2850', '#30406e'], far: '#26325c', near: '#26325c', ground: ['#52629a', '#2c3866'], deco: 'c18c_top', foot: ['10,14,38', 0.44] },
};
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor), RP = ['#5e4226', '#c8a468', '#f0dcae'], RD = ['#1c110c', '#7a5a34', '#b8925a'];
const bar = (x, l, w, c = RP) => { line(x, l, w + 0.9, c[0]); line(x, l, w, c[1]); line(x, l.map(([a, b]) => [a - w * 0.2, b - w * 0.16]), w * 0.3, c[2]); };
const dash = (x, l, w, c, d) => { x.setLineDash(d); line(x, l, w, c); x.setLineDash([]); };
const path = (f, a, b, s = 2) => { const L = []; for (let i = a; i <= b; i += s) L.push([i, f(i)]); return L; };
const clip = (x, L, fn) => { x.save(); x.beginPath(); L.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip(); fn(); x.restore(); };
const box = (x, a, b, c, d, C) => poly(x, [[a, b], [c, b], [c, d], [a, d]], C);

// ───── 帆の 町 ─────
// 綱で つるした 家。k … 0 たるの 家・1 船の 屋根の 家。C … [ふち, かべ, 明るい かべ, 屋根, 屋根の 光, 窓]
const house = (x, a, y, z, k, C, rope) => {
  for (const s of [-1, 1]) (rope > 1 ? bar(x, [[a + s * 13 * z, y - 24 * z], [a + s * 8 * z, -4]], 1.5, [C[0], '#b08c5c', '#e6cc9a']) : line(x, [[a + s * 13 * z, y - 24 * z], [a + s * 8 * z, -4]], 0.7, C[0]));
  x.save(); x.translate(a, y); x.scale(z, z);
  if (k) {
    smooth(x, [[-16, -20], [16, -20], [17, -6], [12, 2], [-12, 2], [-17, -6]], C[0]); smooth(x, [[-15, -20], [15, -20], [16, -6.4], [11.4, 1], [-11.4, 1], [-16, -6.4]], C[1]); for (const v of [-13, -8, -3.4]) line(x, [[-14.6, v], [14.6, v]], 0.35, C[0]);
    poly(x, [[-21, -18], [-15, -30], [15, -30], [21, -18]], C[0]); poly(x, [[-19.6, -18.8], [-14.4, -29], [14.4, -29], [19.6, -18.8]], C[3]); poly(x, [[-16, -25.6], [-14.4, -29], [14.4, -29], [16, -25.6]], C[4]); line(x, [[-18, -22], [18, -22]], 0.4, C[0]);
    for (const u of [-7.4, 7.4]) { box(x, u - 5, -15, u + 5, -5, C[0]); box(x, u - 4.2, -14.2, u + 4.2, -5.8, C[5]); line(x, [[u, -14.2], [u, -5.8]], 0.7, C[1]); line(x, [[u - 4.2, -10], [u + 4.2, -10]], 0.7, C[1]); }
  } else {
    smooth(x, [[-12, -29], [12, -29], [17.4, -14], [12, 2], [-12, 2], [-17.4, -14]], C[0]); smooth(x, [[-11.4, -28], [11.4, -28], [16.2, -14], [11.4, 1], [-11.4, 1], [-16.2, -14]], C[1]); smooth(x, [[-11, -27], [-3, -27], [-5, -14], [-4, 0], [-10, 0], [-14.6, -14]], C[2]);
    for (const u of [-9, -3, 3.4, 9]) line(x, [[u * 0.84, -26], [u * 1.2, -13], [u * 0.84, 0.4]], 0.35, C[0]); for (const v of [-24, -3]) { line(x, [[-13.6, v], [0, v + 1.2], [13.6, v]], 2, C[0]); line(x, [[-13.6, v], [0, v + 1.2], [13.6, v]], 1.2, '#e8d2a6'); }
    disc(x, 0, -13.4, 6.8, C[0]); disc(x, 0, -13.4, 5.8, '#eed2a0'); disc(x, 0, -13.4, 4.6, C[5]); line(x, [[-2.4, -15.8], [0.6, -17]], 0.9, '#fffbe8');
  }
  x.restore();
};
const seam18 = (x, L, w, a) => { line(x, L, w + 1.1, `rgba(150,104,64,${a * 0.7})`); line(x, L, w, `rgba(255,246,220,${a})`); const T = []; L.forEach(([p, q], i) => { if (i % 2) T.push([[p - w * 0.9, q + w * 0.3], [p + w * 0.9, q - w * 0.3]]); }); for (const t of T) line(x, t, 0.4, `rgba(140,96,60,${a * 0.8})`); };
function townBack(x, hor, n) {
  sky(x, hor, n ? ['#4a3448', '#6e4a4a', '#94644c', '#a87850'] : C18C_BGS.c18c_town.sky); const A = n ? 0.4 : 1;
  for (const [a, b, r, k] of [[128, 34, 96, 0.5], [40, 10, 50, 0.24], [226, 16, 46, 0.24]]) glow(x, a, b, r, '255,244,214', k * A); // 布を とおった 光。どこからも おなじ
  for (let i = 0; i < 26; i++) { const a = rnd(i, 2.1) * 270 - 10, b = rnd(i, 2.2) * hor; line(x, [[a, b], [a + 5 + rnd(i, 2.3) * 9, b + 0.4]], 0.4, 'rgba(255,248,226,0.4)'); }
  for (const [p, q, w, a] of [[-6, 34, 1.7, 0.9], [26, 58, 1.5, 0.85], [62, 84, 1.2, 0.6], [104, 108, 0.9, 0.3], [150, 146, 0.9, 0.3], [196, 172, 1.2, 0.6], [232, 198, 1.5, 0.85], [264, 222, 1.7, 0.9]]) seam18(x, path((t) => t, 0, hor, 1.6).map(([t]) => [p + (q - p) * (t / hor) ** 0.8 + Math.sin(t * 0.075 + p) * 3.4, t]), w, a * (n ? 0.5 : 1)); // ぬい目が 川の ように 下りて くる
  for (const [a, b, c, d] of [[2, 20, 30, 17], [30, 40, 58, 43], [10, 56, 40, 60], [198, 22, 226, 26], [222, 46, 246, 42]]) line(x, [[a, b], [(a + c) / 2, (b + d) / 2 + 1.4], [c, d]], 0.6, 'rgba(160,112,70,0.45)');
  const F = n ? ['#6a4644', '#7c5448', '#8a5e4c', '#744c44', '#8c6450', '#f0b464'] : ['#d2a570', '#e6bd87', '#ecc794', '#dbae78', '#eac592', '#ffe9b0']; // 遠い 段（空に とける 色）
  for (const [a, y, z, k] of [[70, hor - 25, 0.5, 1], [94, hor - 27, 0.44, 0], [112, hor - 25, 0.42, 1], [144, hor - 26, 0.42, 0], [164, hor - 25, 0.46, 1], [188, hor - 26, 0.5, 0]]) house(x, a, y, z, k, F, 1);
  line(x, [[0, hor - 22], [BW, hor - 22]], 2, F[3]); line(x, [[0, hor - 23], [BW, hor - 23]], 0.6, F[4]);
  x.fillStyle = grad(x, hor - 30, hor, 'rgba(255,238,204,0)', n ? 'rgba(150,100,70,0.6)' : 'rgba(255,236,200,0.6)'); x.fillRect(0, hor - 30, BW, 31);
  const N = n ? ['#38242a', '#7a5040', '#946450', '#643e38', '#805244', '#ffc870'] : ['#6e4a2e', '#c0905c', '#dcb27c', '#aa7646', '#ca9660', '#ffdc90'];
  house(x, 57, hor - 8, 0.76, 1, N, 1); house(x, 200, hor - 9, 0.74, 0, N, 1); house(x, 25, hor + 1, 1.3, 0, N, 2); house(x, 232, hor + 1, 1.24, 1, N, 2);
}
const lamp = (x, a, y, h) => { const t = y - h; bar(x, [[a, y], [a, t]], 1.8); glow(x, a, t - 6, 15, '255,226,160', 0.6); poly(x, [[a - 4.4, t], [a - 3.8, t - 9.6], [a + 3.8, t - 9.6], [a + 4.4, t]], '#6e4a2e'); poly(x, [[a - 3.3, t - 1.2], [a - 2.9, t - 8.8], [a + 2.9, t - 8.8], [a + 3.3, t - 1.2]], '#ffe9ae'); disc(x, a, t - 4.4, 1.9, '#fffdf0'); line(x, [[a, t - 8.8], [a, t - 1.2]], 0.45, '#a87848'); poly(x, [[a - 5.4, t - 9.2], [a, t - 13.4], [a + 5.4, t - 9.2]], '#6e4a2e'); poly(x, [[a - 3.8, t - 9.8], [a, t - 12.6], [a + 3.8, t - 9.8]], '#b88452'); };
function townFloor(x, hor, n) {
  x.fillStyle = grad(x, hor, BH, ...(n ? ['#8a6248', '#64443a'] : ['#e3c99c', '#c4a272'])); x.fillRect(0, hor, BW, BH - hor); const E = n ? '#4c3230' : '#a98458';
  for (let i = 0; i < 9; i++) { const y = near(hor, i / 9), h = near(hor, (i + 1) / 9) - y, v = rnd(i, 71); x.fillStyle = v > 0.6 ? 'rgba(255,246,222,0.22)' : v < 0.3 ? 'rgba(140,96,56,0.1)' : 'rgba(0,0,0,0)'; x.fillRect(0, y, BW, h); line(x, [[0, y], [BW, y]], 0.4 + i * 0.05, E); line(x, [[0, y + 0.8], [BW, y + 0.8]], 0.35, 'rgba(255,248,226,0.5)'); for (let j = 0; j < 3; j++) { const a = (j * 0.34 + (i & 1) * 0.17 + 0.04) * BW; line(x, [[a, y], [a, y + h]], 0.5, E); disc(x, a - 2.2, y + h * 0.5, 0.35 + i * 0.03, E); disc(x, a + 2.2, y + h * 0.5, 0.35 + i * 0.03, E); } } // すき間が そろい、ごみ 1つ ない
  const m = (k, y) => 128 + k * (26 + (y - hor) * 0.62); clip(x, [[m(-1, hor + 1), hor + 1], [m(1, hor + 1), hor + 1], [m(1, BH), BH], [m(-1, BH), BH]], () => { x.globalAlpha = n ? 0.4 : 0.52; x.fillStyle = grad(x, hor, BH, '#dcaa82', '#c98862'); x.fillRect(0, hor, BW, BH); for (const k of [-0.9, 0.9]) line(x, [[m(k, hor), hor], [m(k, BH), BH]], 2.2, '#f6e8ca'); for (let y = hor; y < BH; y += 1.3) line(x, [[0, y], [BW, y]], 0.3, 'rgba(120,60,40,0.22)'); x.globalAlpha = 1; }); // しき布の 道
  // 手すり（まん中は あいて いる）と、灯の 柱
  for (const s of [-1, 1]) { const E0 = 128 + s * 52, O = 128 + s * 134; for (let i = 0; i < 9; i++) { const a = E0 + (O - E0) * i / 8; line(x, [[a, hor + 1], [a + s * 6, hor - 9]], 0.7, '#a07848'); line(x, [[a + s * 6, hor + 1], [a, hor - 9]], 0.7, '#a07848'); } for (const [y, w] of [[hor - 10, 2.2], [hor + 1.4, 1.6]]) bar(x, [[E0, y], [O, y]], w, ['#80582e', '#dfc294', '#fff0cc']); lamp(x, E0, hor + 4, 14); }
  // 左: ならべた 花の 鉢。右: たたんだ 布と、大きな 糸巻き。どちらも まっすぐに そろえて ある
  for (let i = 0; i < 3; i++) { const a = 13 + i * 15, y = hor + 37; oval(x, a, y + 0.4, 6.4, 1.6, 'rgba(120,76,44,0.2)'); for (const [u, v, c] of [[-3, -13, 0], [3, -13.4, 0], [0, -16, 1], [-4.6, -10.4, 1], [4.6, -10.6, 1]]) { disc(x, a + u, y + v, 2.9, '#5c7a4c'); disc(x, a + u - 0.4, y + v - 0.5, 2.2, '#86a468'); if (c) { disc(x, a + u, y + v - 1, 1.7, ['#d0704e', '#e8b04c', '#d87c8c'][i]); disc(x, a + u - 0.4, y + v - 1.3, 0.7, '#fff0d0'); } } poly(x, [[a - 6, y - 9], [a + 6, y - 9], [a + 4.4, y], [a - 4.4, y]], '#744a30'); poly(x, [[a - 5.2, y - 8.4], [a + 5.2, y - 8.4], [a + 3.8, y - 0.7], [a - 3.8, y - 0.7]], '#cc8e64'); line(x, [[a - 5.4, y - 7.6], [a + 5.4, y - 7.6]], 1.1, '#eebc94'); }
  { const a = 214, y = hor + 42; oval(x, a + 10, y + 0.6, 26, 2.4, 'rgba(120,76,44,0.2)'); [['#7e98ac', '#a8bcc8'], ['#d8a878', '#eec89c'], ['#ece2cc', '#fffaf0'], ['#9cae84', '#c0ccaa']].forEach(([c, d], i) => { const v = y - i * 4.6; poly(x, [[a - 12, v - 4.6], [a + 10, v - 4.6], [a + 10, v], [a - 12, v]], '#6e4e36'); poly(x, [[a - 11.3, v - 4], [a + 9.4, v - 4], [a + 9.4, v - 0.6], [a - 11.3, v - 0.6]], c); line(x, [[a - 10.8, v - 3.3], [a + 9, v - 3.3]], 0.9, d); });
    const b = 238; for (const v of [0, -19]) { oval(x, b, y + v - 1, 10.4, 2.8, '#6e4a2e'); oval(x, b, y + v - 1.6, 9.6, 2.3, '#d2a470'); if (!v) { box(x, b - 7, y - 19, b + 7, y - 2, '#4e6e88'); box(x, b - 6.4, y - 19, b + 6.4, y - 2, '#7a9cb4'); box(x, b - 5, y - 19, b - 2.4, y - 2, '#a8c2d0'); for (let i = 0; i < 9; i++) line(x, [[b - 6.6, y - 18 + i * 1.8], [b + 6.6, y - 17.2 + i * 1.8]], 0.4, '#4e6e88'); } } }
}

// ───── 床下の 綱倉 ─────
// 巻いた 綱: 1だんずつ まるく ふくらみ、上は うずまき。C … [ふち, 綱, 光]
const coil = (x, a, y, r, h, C = RD) => {
  const t = r * 0.27, e = 0.36, Y = (i) => y - i * t; for (let i = 0; i < h; i++) { const q = r * (1 - (i & 1) * 0.04), v = Y(i), side = (k) => Array.from({ length: 13 }, (_, n) => { const u = Math.PI * n / 12; return [a - Math.cos(u) * (q - k), v - t * 0.5 + Math.sin(u) * (q - k) * e]; }); line(x, side(0), t + 1, C[0]); line(x, side(0), t, C[1]); line(x, side(0).map(([p, w]) => [p, w - t * 0.22]), t * 0.34, C[2]); for (let n = 1; n < 12; n++) { const u = Math.PI * (n + (i & 1) * 0.5) / 12, p = a - Math.cos(u) * q, w = v - t * 0.5 + Math.sin(u) * q * e; line(x, [[p - t * 0.3, w + t * 0.42], [p + t * 0.3, w - t * 0.42]], 0.32, C[0]); } }
  const b = Y(h) + t * 0.3, w = t * 0.86; oval(x, a, b, r + 0.6, r * e + 0.6, C[0]); for (let q = r - w * 0.4, k = 0; q > w * 0.7; q -= w, k++) { for (const [z, c, d] of [[w + 0.5, C[0], 0], [w * 0.84, C[1], 0], [w * 0.3, C[2], -w * 0.16]]) { x.lineWidth = z; x.strokeStyle = c; x.beginPath(); x.ellipse(a, b + d, q, q * e, 0, 0, 7); x.stroke(); } } oval(x, a, b, w * 0.5, w * 0.24, C[0]);
};
function holdBack(x, hor) {
  sky(x, hor, C18C_BGS.c18c_hold.sky);
  for (let i = 0; i < 33; i++) { const a = i * 8, v = rnd(i, 41); box(x, a, 12, a + 8, hor + 2, v > 0.6 ? 'rgba(132,90,54,0.15)' : v < 0.3 ? 'rgba(8,4,4,0.24)' : 'rgba(0,0,0,0)'); line(x, [[a, 12], [a, hor + 2]], 0.6, 'rgba(12,6,6,0.62)'); }
  // 上の 床板。すき間から、町の 灯が 細く さす
  poly(x, [[0, -2], [BW, -2], [BW, 9], [0, 9]], '#140c0a'); for (let i = -9; i < 10; i++) { const a = 128 + i * 16, b = 128 + i * 12.6, m = Math.abs(i) < 5 ? 0.5 : 1; line(x, [[a, -1], [b, 8.6]], 0.9, `rgba(255,206,124,${0.85 * m})`); if (i % 3 === 0) { const g = x.createLinearGradient(0, 8, 0, hor + 24); g.addColorStop(0, `rgba(255,206,124,${0.24 * m})`); g.addColorStop(1, 'rgba(255,206,124,0)'); poly(x, [[b - 0.6, 8], [b + 0.6, 8], [b - i * 1.4 + 7, hor + 24], [b - i * 1.4 - 7, hor + 24]], g); } }
  bar(x, [[-4, 11], [BW + 4, 11]], 4.6, ['#120a08', '#5a3c26', '#86603c']);
  // 奥の 棚: 綱の 輪が ならぶ（暗い）
  for (const [y, k] of [[hor - 32, 0], [hor - 12, 1]]) { for (let i = 0; i < 17; i++) { const a = 8 + i * 15, m = Math.abs(a - 128) < 58, C = m ? ['#1c120e', '#40291c', '#4c3222'] : ['#1a100c', '#5c4026', '#7c5a36']; if (rnd(i, 43 + k) > 0.16) coil(x, a, y - 1.6, 6 + rnd(i, 44 + k) * 0.8, 2 + Math.floor(rnd(i, 45 + k) * 2.6), C); } line(x, [[0, y + 1], [BW, y + 1]], 2.4, '#1a100c'); line(x, [[0, y + 0.4], [BW, y + 0.4]], 0.6, '#5a3e28'); }
  for (const a of [26, 230]) bar(x, [[a, 10], [a, hor + 6]], 7, ['#120a08', '#62432a', '#926a42']);
  for (const [a, h, r] of [[46, 36, 8], [215, 30, 8], [62, 25, 6]]) { line(x, [[a, 11], [a, 12 + h - r * 1.5]], 1, RD[0]); for (const k of [-1, 0, 1]) for (const [w, c, d] of [[2.6, RD[0], 0], [1.8, RD[1], 0], [0.6, RD[2], -0.5]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.ellipse(a + k * r * 0.2 + d, 12 + h + Math.abs(k) * 0.8, r * 0.52, r * 1.3, k * -0.07, 0, 7); x.stroke(); } for (let i = 0; i < 4; i++) bar(x, [[a - r * 0.42, 12 + h - r * 0.86 + i * 1.7], [a + r * 0.42, 12 + h - r * 1.0 + i * 1.7]], 1.2, RD); } // 梁に かけた 綱の 束
  // 左の 柱の 灯
  { const a = 34, y = 40; glow(x, a, y, 46, '255,176,84', 0.44); line(x, [[27, y - 9], [a, y - 9], [a, y - 6]], 1.3, '#120a08'); smooth(x, [[a - 4, y + 5], [a - 3.6, y - 4], [a, y - 6.6], [a + 3.6, y - 4], [a + 4, y + 5]], '#120a08'); smooth(x, [[a - 2.8, y + 4], [a - 2.6, y - 3.4], [a, y - 5], [a + 2.6, y - 3.4], [a + 2.8, y + 4]], '#ffd890'); disc(x, a, y + 1, 1.6, '#fffbe4'); }
}
function holdFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#5c3e26', '#4a301f'); x.fillRect(0, hor, BW, BH - hor); const X = (i, k) => 128 + i * (13 + k * 20);
  for (let i = -11; i < 11; i++) { const v = rnd(i + 14, 51); poly(x, [[X(i, 0), hor], [X(i + 1, 0), hor], [X(i + 1, 1), BH], [X(i, 1), BH]], v > 0.62 ? 'rgba(196,140,84,0.14)' : v < 0.3 ? 'rgba(16,8,6,0.2)' : 'rgba(0,0,0,0)'); line(x, [[X(i, 0), hor], [X(i, 1), BH]], 0.8, '#26160f'); line(x, [[X(i, 0) + 0.7, hor], [X(i, 1) + 1.2, BH]], 0.35, 'rgba(230,176,112,0.24)'); const k = rnd(i + 14, 52), y = near(hor, k), q = (y - hor) / (BH - hor); line(x, [[X(i, q), y], [X(i + 1, q), y]], 0.6, '#26160f'); }
  x.save(); x.translate(128, hor + 44); x.scale(1, 0.24); glow(x, 0, 0, 118, '255,190,110', 0.24); x.restore(); x.save(); x.translate(34, hor + 8); x.scale(1, 0.3); glow(x, 0, 0, 60, '255,176,84', 0.34); x.restore();
  x.fillStyle = grad(x, hor - 1, hor + 7, 'rgba(12,6,6,0.6)', 'rgba(12,6,6,0)'); x.fillRect(0, hor - 1, BW, 9);
  // 左右に 巻いた 綱の 山。1本 ほどけて 手前を 通る
  const C = ['#1c110c', '#8a6638', '#c09a60'], D = ['#160d0a', '#664a2c', '#8c6a42']; for (const [a, y, r] of [[8, hor + 24, 20], [18, BH - 6, 26], [248, hor + 22, 20], [238, BH - 6, 27]]) oval(x, a, y + 3, r, r * 0.3, 'rgba(12,6,6,0.44)'); coil(x, 5, hor + 23, 14, 7, D); coil(x, 251, hor + 21, 14, 8, D); coil(x, 19, BH - 8, 16, 3, C); coil(x, 246, BH - 14, 13, 4, D); coil(x, 230, BH - 6, 15, 2, C);
  const L = []; for (let i = 0; i <= 44; i++) { const t = i / 44; L.push([34 + t * 183, BH - 5 + Math.sin(t * 8) * 2 - 4 * Math.max(0, 1 - t * 7) ** 2]); } bar(x, L, 2, C); for (let i = 1; i < 44; i++) line(x, [[L[i][0] - 0.6, L[i][1] + 0.9], [L[i][0] + 0.6, L[i][1] - 0.9]], 0.3, C[0]);
}

// ───── 帆の 上（夜） ─────
const starry = (x, y1, n, s) => { for (let i = 0; i < n; i++) { const m = rnd(i, s) * BW, q = Math.abs(m - 128) < 60 ? 0.6 : 1; disc(x, m, rnd(i, s + 1) * y1, (0.24 + rnd(i, s + 2) * 0.42) * q, `rgba(226,234,255,${(0.4 + rnd(i, s + 3) * 0.6) * q})`); } };
const moon18 = (x, a, b, r) => { glow(x, a, b, r * 6, '170,196,250', 0.42); glow(x, a, b, r * 2.2, '230,240,255', 0.5); disc(x, a, b, r, '#f6f4e6'); for (const [p, q, z] of [[-0.3, -0.24, 0.24], [0.3, 0.2, 0.3], [0.2, -0.44, 0.14]]) disc(x, a + p * r, b + q * r, z * r, 'rgba(196,200,206,0.6)'); };
// 布の 丘: f 高さ・y1 下・C [上, 下]・rim 月の ふち・灯 [x, y, r, 強さ]
const hill = (x, f, y1, C, rim, w, lamps, s) => {
  const L = path(f, -4, 260), P = [...L, [260, y1], [-4, y1]], top = Math.min(...L.map((p) => p[1])); poly(x, P, grad(x, top, y1, ...C));
  clip(x, P, () => { for (let i = 0; i < 12; i++) { const a = rnd(i, s) * 270 - 8; x.save(); x.translate(a, f(a) + rnd(i, s + 1) * 20); x.scale(1, 0.3); glow(x, 0, 0, 18 + rnd(i, s + 2) * 22, i % 2 ? '190,206,244' : '16,22,60', 0.2); x.restore(); }
    for (const [a, b, r, k] of lamps) { x.save(); x.translate(a, b); x.scale(1, 0.62); x.globalCompositeOperation = 'screen'; glow(x, 0, 0, r, '255,150,66', k); glow(x, 0, 0, r * 0.4, '255,206,130', k * 0.5); x.restore(); for (let i = 0; i < 4; i++) { const u = a + (rnd(i, a) - 0.5) * r * 0.9, v = b + (rnd(i, a + 1) - 0.5) * r * 0.5, z = 0.7 + rnd(i, a + 2) * 0.6; box(x, u - z, v - z, u + z, v + z, `rgba(255,228,160,${k * 0.5})`); } }
    for (let i = 0; i < 8; i++) { const a = (i + rnd(i, s + 4)) * 34 - 8, e = (a - 128) * 0.3, l = [[a, f(a)], [a + e * 0.3, f(a) + 10], [a + e, f(a) + 34]]; line(x, l, w * 0.6, 'rgba(20,26,66,0.4)'); line(x, l.map(([p, q]) => [p + w * 0.7, q]), w * 0.5, 'rgba(214,224,250,0.2)'); }
    line(x, L.map(([p, q]) => [p, q + w * 6]), w * 0.5, 'rgba(20,26,66,0.32)'); });
  line(x, L, w * 1.3, rim);
};
// 布の 地面: 遠くは 細かく、手前は 大きい つぎはぎ。ぬい目は 点線
const quilt = (x, hor, C, k) => { x.fillStyle = grad(x, hor, BH, ...C); x.fillRect(0, hor, BW, BH - hor); const X = (i, q) => 128 + i * (30 + q * 44); [0, 0.24, 0.52, 0.8, 1.1].forEach((a, r, R) => { if (r === 4) return; const y = near(hor, a), y2 = near(hor, R[r + 1]), q = (y - hor) / 66, q2 = (y2 - hor) / 66, o = r & 1 ? 0.5 : 0; for (let i = -5; i < 5; i++) { const v = rnd(i + 7 + r * 11, 61), P = [[X(i + o, q), y], [X(i + 1 + o, q), y], [X(i + 1 + o, q2), y2], [X(i + o, q2), y2]]; poly(x, P, v > 0.7 ? 'rgba(206,218,250,0.13)' : v > 0.5 ? 'rgba(214,190,160,0.08)' : v < 0.3 ? 'rgba(14,18,50,0.18)' : 'rgba(0,0,0,0)'); line(x, [P[0], P[3]], 0.7, 'rgba(18,22,56,0.5)'); dash(x, [[P[0][0] + 1.2, P[0][1]], [P[3][0] + 1.2 + r * 0.3, P[3][1]]], 0.45, 'rgba(224,230,246,0.36)', [1.6, 1.6]); } line(x, [[0, y], [BW, y]], 0.7, 'rgba(18,22,56,0.5)'); if (r) dash(x, [[0, y + 1.2], [BW, y + 1.2]], 0.45, 'rgba(224,230,246,0.36)', [1.6, 1.6]); }); for (let i = 0; i < 16; i++) { const a = rnd(i, 63) * BW, q = rnd(i, 64); x.save(); x.translate(a, near(hor, q)); x.scale(1, 0.22); glow(x, 0, 0, 16 + q * 34, i % 2 ? '200,214,250' : '12,16,48', k); x.restore(); } };
// 下から すける 町の 灯（窓の 四角が ぼんやり）
const under = (x, L) => { for (const [a, y, r, k] of L) { x.save(); x.translate(a, y); x.scale(1, 0.36); glow(x, 0, 0, r, '232,132,62', k * 0.9); x.globalCompositeOperation = 'screen'; glow(x, 0, 0, r * 0.6, '255,190,96', k * 0.7); x.restore(); for (let i = 0; i < 5; i++) { const u = a + (rnd(i, a) - 0.5) * r * 0.9, v = y + (rnd(i, a + 1) - 0.5) * r * 0.32, z = r * 0.05; x.save(); x.translate(u, v); x.scale(1, 0.6); glow(x, 0, 0, z * 4, '255,214,136', k * 0.7); x.restore(); poly(x, [[u - z, v - z * 0.6], [u + z, v - z * 0.6], [u + z * 1.15, v + z * 0.6], [u - z * 1.15, v + z * 0.6]], `rgba(255,238,186,${k * 0.36})`); } } };
// 大きな ぬい目の 道: 重ねた 布の 帯に 返しぬいが 2列。P(t) … [x, y, はば]
const road = (x, P, N) => { const T = Array.from({ length: 41 }, (_, i) => P(i / 40)), side = (k) => T.map(([a, b, w]) => [a + k * w, b]); for (const [k, c, d] of [[1.12, 'rgba(12,16,46,0.5)', 1], [1.03, '#62719f', 0], [0.94, '#8c9bca', 0]]) poly(x, [...side(-k), ...side(k).reverse()].map(([a, b]) => [a, b + d]), c); for (let i = 0; i < N; i++) for (const s of [-0.62, 0.62]) { const u = i / N, [a, b, w] = P(u), [c, d, z] = P(u + 0.55 / N); line(x, [[a + s * w + 0.4, b + 0.5], [c + s * z + 0.4, d + 0.5]], 0.5 + w * 0.12, 'rgba(26,32,72,0.6)'); line(x, [[a + s * w, b], [c + s * z, d]], 0.35 + w * 0.1, '#fff6e2'); } };
function sailBack(x, hor) {
  sky(x, hor, C18C_BGS.c18c_sail.sky); starry(x, hor - 26, 70, 81); moon18(x, 214, 17, 7.6);
  hill(x, (a) => hor - 17 - Math.sin(a * 0.03 + 1.2) * 4, hor + 3, ['#5a6aa2', '#3c4a80'], 'rgba(206,218,250,0.6)', 0.5, [[60, hor - 7, 16, 0.4], [196, hor - 9, 14, 0.36]], 91);
  hill(x, (a) => hor - 9 + Math.sin(a * 0.027 + 0.3) * 5 - Math.max(0, Math.abs(a - 128) - 70) * 0.13, hor + 3, ['#6474ac', '#424f88'], 'rgba(220,230,254,0.72)', 0.7, [[26, hor - 5, 30, 0.6], [232, hor - 7, 28, 0.56], [130, hor + 1, 20, 0.18]], 95);
  // 左: 帆から 出た 帆柱の 先と、細い 旗
  bar(x, [[40, hor + 2], [42, 20]], 2.6, ['#141630', '#7a6a60', '#c0ae96']); bar(x, [[24, 34], [60, 31]], 1.5, ['#141630', '#7a6a60', '#c0ae96']); for (const [p, q] of [[[24, 34], [4, hor]], [[60, 31], [74, hor - 4]]]) line(x, [p, q], 0.5, 'rgba(206,196,176,0.6)'); smooth(x, [[42, 20], [28, 18], [14, 23], [2, 21], [16, 27], [30, 24], [42, 25]], '#a04c44'); line(x, [[42, 21], [28, 19.4], [16, 23.4]], 0.6, '#e08a74');
}
function windlass(x, a, y) { // 巻き上げ機
  const W = ['#141630', '#6c5a50', '#a8927a']; oval(x, a, y + 1, 24, 4, 'rgba(10,14,40,0.5)'); for (const d of [-14, 14]) { bar(x, [[a + d - 5, y], [a + d, y - 19]], 2.6, W); bar(x, [[a + d + 5, y], [a + d, y - 19]], 2.6, W); } line(x, [[a - 13, y - 14], [a + 13, y - 14]], 12.4, W[0]); line(x, [[a - 12, y - 14], [a + 12, y - 14]], 11, '#7e6a58'); for (let i = 0; i < 9; i++) { const u = a - 13 + i * 3.2; line(x, [[u, y - 19.4], [u + 0.8, y - 8.6]], 2, i % 3 ? '#ac9c84' : '#c8baa0'); line(x, [[u + 1.6, y - 19.4], [u + 2.4, y - 8.6]], 0.4, '#44384a'); }
  const b = a + 20, c = y - 14; for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2 + 0.3; bar(x, [[b, c], [b + Math.cos(t) * 6.4, c + Math.sin(t) * 11.6]], 1.2, W); } for (const [w, k] of [[2.6, W[0]], [1.7, W[2]]]) { x.lineWidth = w; x.strokeStyle = k; x.beginPath(); x.ellipse(b, c, 5, 9, 0, 0, 7); x.stroke(); } disc(x, b, c, 1.8, W[2]);
}
function sailFloor(x, hor) {
  quilt(x, hor, ['#4e5d96', '#3a4678'], 0.16); under(x, [[34, hor + 15, 40, 0.62], [236, hor + 40, 44, 0.6], [250, hor + 10, 26, 0.44], [128, hor + 60, 40, 0.16]]);
  road(x, (t) => { const k = 1 - t; return [202 + Math.sin(t * 2.6) * 18 + k * k * 4, hor + 1 + (BH + 4 - hor) * k ** 1.6, 1.4 + 9.6 * k ** 1.6]; }, 17);
  bar(x, [[-2, hor + 50], [14, hor + 52]], 1.3, ['#141630', '#8e7e68', '#b4a68c']); x.save(); x.translate(20, hor + 63); x.scale(0.84, 0.84); windlass(x, 0, 0); x.restore();
}

// ───── 帆の てっぺん ─────
function topBack(x, hor) {
  sky(x, hor, C18C_BGS.c18c_top.sky); starry(x, hor - 16, 64, 101); moon18(x, 22, 20, 8.6);
  for (const [a, y, w, d, k] of [[236, 26, 34, -0.1, 0.3], [214, 46, 30, -0.08, 0.26], [30, 48, 36, 0.05, 0.22], [250, 58, 40, -0.06, 0.3], [6, 62, 34, 0.04, 0.24]]) { x.save(); x.translate(a, y); x.rotate(d); x.scale(1, 0.1); glow(x, 0, 0, w, '176,194,236', k); x.restore(); } // 風に のびる 雲
  hill(x, (a) => hor - 6 + Math.sin(a * 0.05) * 1.2, hor + 3, ['#33427a', '#26325c'], 'rgba(150,166,214,0.5)', 0.4, [[44, hor - 1, 12, 0.34], [84, hor, 9, 0.2], [176, hor, 9, 0.2], [212, hor - 1, 13, 0.34]], 105); // ずっと 下の、遠い 丘
}
function topFloor(x, hor) {
  quilt(x, hor, ['#46548c', '#323e6e'], 0.16); x.fillStyle = grad(x, hor, hor + 14, 'rgba(160,178,226,0.3)', 'rgba(160,178,226,0)'); x.fillRect(0, hor, BW, 14); line(x, path((a) => hor + Math.sin(a * 0.05 + 2) * 0.8, 0, 256), 1.1, 'rgba(226,234,254,0.8)');
  under(x, [[28, hor + 20, 34, 0.42]]);
  // 右の 破れ目: ぬい目が ここで 切れて いる。下は 町の 灯、ふちは ほつれた 布
  const T = [[256, hor + 20], [240, hor + 17], [231, hor + 22], [222, hor + 21], [214, hor + 28], [207, hor + 29], [201, hor + 37], [192, hor + 42], [203, hor + 45], [211, hor + 51], [221, hor + 50], [229, hor + 57], [241, hor + 56], [250, hor + 62], [256, hor + 61]];
  poly(x, T.map(([a, y]) => [a - (a < 256 ? 2.4 : 0), y + (y < hor + 40 ? -1.8 : 1.8)]), '#c2cdea'); poly(x, T, '#141226'); clip(x, T, () => { glow(x, 246, hor + 44, 44, '255,140,56', 0.72); glow(x, 250, hor + 46, 20, '255,206,120', 0.6); for (let i = 0; i < 7; i++) { const u = 214 + rnd(i, 3) * 40, v = hor + 32 + rnd(i, 4) * 20; box(x, u, v, u + 2, v + 1.7, 'rgba(255,232,170,0.85)'); } x.fillStyle = 'rgba(14,14,40,0.5)'; poly(x, T.slice(0, 8).concat([[204, hor + 42], [216, hor + 34], [232, hor + 28], [256, hor + 25]]), 'rgba(10,10,34,0.6)'); });
  for (let i = 0; i < 13; i++) { const [a, y] = T[1 + i], u = y < hor + 42, L = 5 + rnd(i, 7) * 8; line(x, [[a, y], [a - L * 0.4, y - L * (u ? 0.6 : 0.2)], [a - L, y - L * (u ? 0.5 : 0.36)]], 0.5, '#dfe6f6'); } // 風に ふかれる 糸
  for (const [a, y, z, k] of [[222, hor + 24, 30, 0.6], [238, hor + 14, 36, 0.5], [206, hor + 30, 26, 0.5], [250, hor - 4, 30, 0.42], [226, hor - 14, 24, 0.3]]) { const l = path((t) => t, 0, 1, 0.1).map(([t]) => [a - t * z, y - t * z * 0.5 - Math.sin(t * 3) * 4]); line(x, l, 0.7, `rgba(200,226,250,${k})`); const [p, q] = l[l.length - 1]; line(x, [[p, q], [p - 3, q + 0.6], [p - 3.4, q + 3.4], [p - 1, q + 3.6]], 0.6, `rgba(200,226,250,${k * 0.8})`); }
  // 手前の 大きな ぬい目: 左から 来て、破れ目の 手前で 終わる。針目は さいごの 1つだけ、ほどけて いる
  const S = (a) => BH - 9 + Math.sin((a + 8) / 196 * 3) * 1.6; line(x, path(S, -4, 190), 11.6, 'rgba(12,16,46,0.5)'); line(x, path((a) => S(a) - 0.8, -4, 188), 10.4, '#7888b8'); line(x, path((a) => S(a) - 1.2, -4, 187), 8.8, '#a6b4da'); line(x, path((a) => S(a) - 0.8, -4, 188), 0.5, '#4c5a90');
  for (let i = 0; i < 12; i++) { const a = 6 + i * 16, y = S(a) - 1; if (i === 11) break; line(x, [[a - 4.4, y + 3], [a + 4.4, y - 2]], 3, 'rgba(26,32,72,0.6)'); line(x, [[a - 4.4, y + 2.2], [a + 4.4, y - 2.8]], 2.1, '#fff6e2'); line(x, [[a - 3.8, y + 1.4], [a + 3.8, y - 3]], 0.6, '#ffffff'); }
  line(x, [[178, S(178) - 2], [186, S(186) - 7], [194, hor + 50], [199, hor + 54], [197, hor + 58]], 1.6, 'rgba(26,32,72,0.5)'); line(x, [[178, S(178) - 2.6], [186, S(186) - 7.8], [194, hor + 49], [199, hor + 53], [197, hor + 57]], 1, '#fff6e2');
}
const BACK = { c18c_town: townBack, c18c_hold: holdBack, c18c_sail: sailBack, c18c_top: topBack }, FLOOR = { c18c_town: townFloor, c18c_hold: holdFloor, c18c_sail: sailFloor, c18c_top: topFloor };
export const drawC18cBg = (x, d, hor) => BACK[d.deco](x, hor, !!d.night), drawC18cFloorBg = (x, d, hor) => FLOOR[d.deco](x, hor, !!d.night);
