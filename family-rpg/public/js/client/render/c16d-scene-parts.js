// 第5部 第2章 第4幕「燃える氷」（第158回）: 立って いる 物の こまかい 絵。c15-scene-parts.js の SCENE_PARTS に まざる（1マス = 16、原点は 根もとの まん中。光は ひだりうえ）
//   森: gshroom0〜2（大きな きのこ）・gcaps0〜1・gfern0〜1・gbell0〜1・gstone0〜1・glamp／glampon0〜1・gsign16／根の 道: gpillar・grootr・grootb（大きな 根の アーチ。map.scenery で おく）
//   心ぞう: gtwin・gdrum／gdrumon0〜1・hearta0〜3（ばらばら: 赤と 青が かわりばんこ）・heartb0〜3（だんだん 合う）・heartc0〜3（そろう: いっしょに 光る）／光の 下: gdoor
//   水晶だけの 1本は 火の 山・氷の 山の fgem・icegem を つかう
import { M6, at } from './mon-fine-kit.js';
import { hash2 } from '../../shared/rng.js';
import { kit } from './c15-buddy-art.js';

const R = (i, s) => hash2(i, s, 158), so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]), TAU = Math.PI * 2, kOf = (cv) => kit(cv, at(0, 0, 0, 1)), mirr = (l) => [...l, ...l.slice().reverse().filter(([x]) => x).map(([x, y]) => [-x, y])];
const clip = (K, id, l, m, o = {}, n = 4) => K.poly(l, m, { ol: 'none', clip: id, cast: false, ...o }, n);
const TEAL = so(['#1c6c8c', '#2c94ac', '#4cc0c8', '#84ecdc', '#ccfff0', '#ffffff'], '#123c5c'), ROSE = so(['#a03c88', '#c85ca4', '#f088c0', '#ffb8d8', '#ffe4ec', '#ffffff'], '#581c54'), LILA = so(['#5c48b0', '#7c68d4', '#a494f4', '#ccc0ff', '#f0e8ff', '#ffffff'], '#302468');
const STEM = so(['#8c84b4', '#b0a8d0', '#d8d0ec', '#f4f0ff', '#ffffff', '#ffffff'], '#48406c'), GILL = so(['#48a8a8', '#74d4c4', '#acf8dc', '#e4fff0', '#ffffff', '#ffffff'], '#205c68'), SPOT = so(['#c8a848', '#ecd068', '#fff09c', '#fffcd4', '#ffffff', '#ffffff'], '#6c5a2c'), GOLD = so(['#d08c30', '#f0b84c', '#ffdc7c', '#fff4bc', '#ffffff', '#ffffff'], '#744418');
const FERN = so(['#1c6070', '#2c8884', '#48b498', '#80e0b0', '#c8ffd4', '#ffffff'], '#103c50'), MOSS = so(['#28788c', '#3c9c98', '#60ccac', '#9cf4c8', '#e0ffe8', '#ffffff'], '#184860'), ROCK = so(['#30345c', '#444a78', '#606894', '#848cb4', '#b4bcd8', '#e8ecfc'], '#1a1c3c'), DARK = so(['#241f44', '#342e5c', '#484078', '#605898', '#8880bc', '#c0b8e4'], '#141030');
const RROOT = so(['#54283c', '#783c48', '#9c5454', '#c07864', '#e8a884', '#ffe0c0'], '#30142a'), BROOT = so(['#2c4480', '#3c64a8', '#5488c8', '#80b4e4', '#b8e0fa', '#ffffff'], '#182858'), RG = so(['#8c1838', '#b82844', '#e04450', '#fc7468', '#ffb0a0', '#fff0e4'], '#500c2c'), BG = so(['#2058ac', '#3884d4', '#68b8f0', '#a8e4fc', '#e8fbff', '#ffffff'], '#143878');
const VIO = so(['#3c2870', '#5c3c98', '#8458bc', '#b088dc', '#e0c4f8', '#ffffff'], '#201448'), SILV = so(['#6c7490', '#8c94ac', '#acb4c8', '#ccd2e0', '#e8ecf4', '#ffffff'], '#3c4260'), SILD = so(['#545c7c', '#707894', '#9098b0', '#b0b8cc', '#d4dae8', '#ffffff'], '#30365a'), WOOD = so(['#5c4870', '#7c6490', '#a088b0', '#c4acd0', '#e8d4ec', '#ffffff'], '#342848');
const tuft = (K, x, y, n = 3, m = MOSS) => { for (let i = 0; i < n; i++) K.ball(x + (i - (n - 1) / 2) * 3.6, y + (i % 2) * 0.8, 3, 2.2, m, { cast: false }); };

// ═════ 光る 森 ═════
// 大きな きのこ（人より 高い）: 0 ひらたい 水色・1 つりがねの もも色・2 2本の うすむらさき
const capOf = (K, x, y, w, h, m, a = 0, s = 0) => {
  const T = K.sub(x, y, a); T.ball(0, 0, w * 0.92, h * 0.24, GILL); const g = K.cv.cur; for (let i = -5; i < 6; i++) T.crease([[i * w * 0.05, -h * 0.1], [i * w * 0.17, h * 0.3]], 0.7, -0.24, [g]); K.glow(x, y + 2, w * 1.1, h * 0.5, '#a8ffe0', 0.34);
  const id = T.poly(mirr([[0, -h], [w * 0.42, -h * 0.94], [w * 0.8, -h * 0.6], [w, -h * 0.12], [w * 0.9, h * 0.1], [w * 0.5, 0], [0, h * 0.08]]), m, { sph: [-w * 0.2, -h * 0.4, w * 1.2, h * 1.1] }, 5);
  for (let i = 0; i < 7; i++) { const u = (R(i, 21 + s) - 0.5) * 1.6, v = R(i, 23 + s), r = w * (0.07 + R(i, 25 + s) * 0.07); T.ball(u * w, -h * (0.12 + v * 0.72 * (1 - Math.abs(u) * 0.5)), r, r * 0.8, SPOT, { ol: 'soft', clip: id, cast: false }); } return id;
};
const gshroom = (s) => (cv) => {
  const K = kOf(cv), stem = (x, h, w, b) => { const id = K.poly([[x - w * 1.8, 1.4], [x - w, -6], [x - w * 0.8 + b * 0.5, -h * 0.5], [x - w * 0.7 + b, -h], [x + w * 0.7 + b, -h], [x + w * 0.8 + b * 0.5, -h * 0.5], [x + w, -6], [x + w * 1.8, 1.4], [x, 3]], STEM, {}, 4); for (const q of [-0.3, 0.3]) K.crease([[x + q * w * 1.6, -3], [x + q * w + b * 0.5, -h * 0.5], [x + q * w + b, -h]], 0.7, -0.2, [id]); };
  K.glow(0, -46, 38, 34, s === 1 ? '#ffb0e0' : s ? '#c8b8ff' : '#80fff0', 0.24);
  if (s === 0) { stem(0, 44, 5.4, 1); K.ball(1, -30, 7.6, 2.4, GILL, { cast: false }); capOf(K, 1, -44, 28, 20, TEAL, 0.05, 0); }
  else if (s === 1) { stem(-1, 40, 4.6, 0); capOf(K, -1, -36, 19, 34, ROSE, -0.04, 10); }
  else { stem(9, 30, 3.8, 3); capOf(K, 12, -30, 16, 15, LILA, 0.1, 30); stem(-6, 48, 4.8, -2); capOf(K, -8, -48, 21, 20, LILA, -0.08, 20); }
  tuft(K, -8, 1.4, 3); tuft(K, 9, 2, 2); for (const [x, h, m] of [[14, 6, ROSE], [-15, 7, TEAL]]) { K.tube([[x, 1.4], [x, -h + 2]], 1.3, STEM, { cast: false }); K.poly(mirr([[0, -h - 3], [2.6, -h - 1.6], [3.8, -h + 1.8], [0, -h + 2]]).map(([a, b]) => [a + x, b]), m, { cast: false }, 4); }
};
const gcaps = (s) => (cv) => { const K = kOf(cv); K.glow(0, -9, 17, 12, s ? '#ffb0e0' : '#90ffe8', 0.24); for (const [x, h, w, m] of s ? [[-8, 9, 5.4, ROSE], [7, 14, 6.4, ROSE], [0, 6, 4.4, LILA], [12, 5, 3.6, ROSE]] : [[8, 9, 5.4, TEAL], [-4, 15, 7, TEAL], [3, 6, 4.4, LILA], [-12, 6, 4, TEAL]]) { K.tube([[x * 0.86, 1.4], [x, -h + 2]], [2, 1.5], STEM); const id = K.poly(mirr([[0, -w * 0.9], [w * 0.7, -w * 0.62], [w, 0.6], [w * 0.4, 1.4], [0, 1]]).map(([a, b]) => [a + x, b - h]), m, {}, 4); for (const [p, q] of [[-0.4, -0.3], [0.3, -0.5]]) K.dot(x + p * w, -h + q * w, 0.9, 0.7, '#fffcd4'); void id; } tuft(K, 1, 2, 3); };
// しだ: ゆみなりの 葉。先が 光る
const gfern = (s) => (cv) => { const K = kOf(cv); for (const [a, L] of s ? [[-1.15, 20], [1.1, 21], [-0.6, 26], [0.55, 25], [0, 23]] : [[-1.2, 22], [1.16, 20], [-0.5, 24], [0.62, 27], [0.06, 28]]) {
  const P = (u) => [Math.sin(a * (0.5 + u * 0.7)) * L * u, 1 - Math.cos(a * (0.5 + u * 0.7)) * L * u * 1.05]; for (let i = 1; i < 8; i++) { const u = 0.2 + i * 0.1, [x, y] = P(u), [q, w] = P(u + 0.04), n = Math.atan2(w - y, q - x), z = (1 - u) * 9 + 2.6; for (const d of [-1, 1]) { const e = n + d * 1.05; K.poly([[x, y], [x + Math.cos(e - 0.3 * d) * z * 0.6, y + Math.sin(e - 0.3 * d) * z * 0.6], [x + Math.cos(e) * z, y + Math.sin(e) * z], [x + Math.cos(e + 0.4 * d) * z * 0.5, y + Math.sin(e + 0.4 * d) * z * 0.5]], FERN, { ol: 'soft', cast: false, bias: d < 0 ? 0.16 : -0.14 }, 0); } } K.tube([P(0), P(0.35), P(0.7), P(1)], [1.3, 1.1, 0.9, 0.7], FERN, { cast: false }); const [x, y] = P(1); K.dot(x, y, 1.5, 1.4, '#d8ffd0'); K.glow(x, y, 4, 4, '#a0ffd0', 0.4); } };
// 光る つりがね草
const gbell = (s) => (cv) => { const K = kOf(cv), m = s ? GOLD : LILA; for (const [x, h, d] of s ? [[-5, 18, -1], [6, 22, 1]] : [[5, 19, 1], [-3, 24, -1], [-10, 13, -1]]) { K.tube([[x * 0.4, 1], [x * 0.8, -h * 0.6], [x, -h], [x + d * 4, -h - 1.4], [x + d * 6, -h + 1.4]], [1.1, 1, 0.8, 0.8, 0.7], FERN, { cast: false }); const a = x + d * 6, b = -h + 1; K.glow(a, b + 4, 9, 9, s ? '#ffe890' : '#c8b0ff', 0.36); K.poly([[a - 1.6, b], [a + 1.6, b], [a + 3, b + 4], [a + 4.6, b + 7.4], [a + 1.6, b + 6.4], [a, b + 8.2], [a - 1.6, b + 6.4], [a - 4.6, b + 7.4], [a - 3, b + 4]], m, {}, 0); K.dot(a, b + 8.4, 1.1, 1, '#ffffff'); } for (const [x, d] of [[-4, -1], [4, 1]]) K.poly([[x * 0.2, 2], [x + d * 3, -5], [x + d * 7, -4.6], [x + d * 3, 0.6]], FERN, { cast: false }, 3); };
const gstone = (s) => (cv) => { const K = kOf(cv), id = K.poly(s ? [[-15, 1], [-16, -7], [-9, -14], [2, -16], [12, -12], [16, -4], [11, 2.6], [-6, 2.6]] : [[-14, 1], [-14, -10], [-6, -20], [6, -19], [14, -9], [15, -2], [9, 2.6], [-6, 2.6]], ROCK, {}, 0); for (const l of [[[-12, -5], [-3, -7], [2, -3]], [[6, -12], [9, -6]]]) K.crease(l, 1, -0.28, [id]); K.part({ cast: false, clip: id }); for (const [x, y, r] of s ? [[-9, -13, 7], [1, -15, 7], [10, -12, 6]] : [[-7, -18, 6], [2, -20, 7], [10, -14, 5]]) K.cv.ell(x, y, r, r * 0.62, MOSS, { bulge: 0.8 }); for (const [x, y] of [[-4, -17], [6, -15], [-9, -12]]) K.dot(x, y + (s ? 1 : 0), 0.9, 0.8, '#f0ffd0'); tuft(K, s ? -11 : 11, 2, 2); };
// きのこの 灯り: さわると つく
const glamp = (on, f = 0) => (cv) => { const K = kOf(cv); if (on) K.glow(0, -24, 24, 21, '#ffe890', f ? 0.4 : 0.32); K.poly([[-8, 2], [-6, -3], [-3, -8], [-2.6, -20], [2.6, -20], [3, -8], [6, -3], [8, 2], [0, 3.4]], on ? STEM : ROCK, {}, 3); const m = on ? GOLD : DARK; K.ball(0, -20, 11.4, 3.4, on ? SPOT : ROCK); const id = K.poly(mirr([[0, -36], [6, -34.6], [11.6, -28], [13.4, -20.6], [7, -21.6], [0, -20.6]]), m, { sph: [-3, -27, 16, 15] }, 5); for (const [x, y, r] of [[-5, -29, 2.2], [4, -31, 1.8], [8, -25, 2], [-1, -24.6, 1.6]]) K.ball(x, y, r, r * 0.8, on ? SPOT : ROCK, { ol: 'soft', clip: id, cast: false }); if (on) { K.glow(0, -27, 10, 9, '#ffffe0', 0.4); for (const [x, y] of [[-14, -34], [15, -30], [2, -42]]) K.dot(x, y - f * 2, 1, 1, '#fff4b0'); } tuft(K, -7, 2, 2); tuft(K, 7, 2.4, 2); };
// 立て札: きのこの しるし（文字は ない）
function gsign(cv) { const K = kOf(cv); for (const x of [-8, 8]) K.tube([[x, 1], [x, -24]], 1.9, WOOD); const id = K.poly([[-16, -10], [-17, -27], [-6, -29], [16, -28], [16, -11], [2, -10]], WOOD, {}, 0); K.crease([[-15, -16], [0, -15], [15, -17]], 0.6, -0.2, [id]); K.tube([[0, -13], [0, -19]], 1.6, STEM, { cast: false }); K.poly(mirr([[0, -26], [4, -24.6], [6.4, -19.4], [0, -18.6]]), TEAL, { cast: false }, 4); K.part({ cast: false }); for (const [x, y, r] of [[-12, -29, 5], [-4, -30, 5], [12, -29, 4.6]]) K.cv.ell(x, y, r, r * 0.5, MOSS, { bulge: 0.8 }); }

// ═════ 根の 道 ═════
const rope = (K, l, w, m, c, v = 1) => { K.tube(l, w, m, { bias: -0.2 }); const id = K.cv.cur; for (let i = 0; i < l.length - 1; i++) { const [a, b] = l[i], [p, q] = l[i + 1]; K.crease([[a + 2, b + 1], [(a + p) / 2 + 2.4, (b + q) / 2 + 1], [p + 2, q + 1]], 1, -0.3, [id]); } if (!v) return; const L = l.map(([a, b]) => [a - 0.8, b - 0.8]); K.ink(L, 7, c[0], 0); K.ink(L, 3, c[1], 0); };
const HOT = ['#e4603c', '#ffd48c'], CLD = ['#48b4e8', '#e4ffff'];
// 2色の 根が より合った 柱。上は 細い 根に 分かれる
function gpillar(cv) {
  const K = kOf(cv); K.glow(-9, -34, 18, 34, '#ff8c60', 0.18); K.glow(9, -34, 18, 34, '#70d4ff', 0.2); const P = (s, y) => [Math.sin(y * 0.115 + (s ? Math.PI : 0)) * (6.8 - y * 0.03), -y], W = (y) => 5.6 - y * 0.03, seg = (s, a, b) => { const l = [], w = []; for (let y = a; y <= b; y += 3) { l.push(P(s, y)); w.push(W(y)); } rope(K, l, w, s ? BROOT : RROOT, s ? CLD : HOT); };
  for (const [s, l, w] of [[1, [[-3, -56], [-10, -64], [-19, -68], [-23, -64]], [3.6, 2.8, 2, 0.8]], [0, [[4, -56], [11, -66], [20, -70], [24, -66]], [3.6, 2.8, 2, 0.8]], [0, [[1, -58], [-4, -69], [-10, -77]], [3.4, 2.4, 0.8]], [1, [[0, -58], [4, -70], [11, -78]], [3.4, 2.4, 0.8]]]) rope(K, l, w, s ? BROOT : RROOT, s ? CLD : HOT, 0);
  seg(1, 0, 60); seg(0, 0, 60); seg(1, 30, 51); for (const [x, m] of [[-13, RROOT], [13, BROOT]]) { K.tube([[x * 0.4, -7], [x * 0.9, -2], [x * 1.5, 1.6]], [4.4, 3, 1.2], m, { bias: -0.2 }); K.tube([[x * 0.2, -3], [x * 0.6, 2], [x * 0.95, 4]], [3, 2.4, 1], m, { bias: -0.2 }); }
}
// 上の 土から 下りて くる 大きな 根の アーチ（左から … 赤、右から … 青）。人は 下を くぐれる
const arch = (d, m, c, g) => (cv) => {
  const K = kOf(cv), X = (l) => l.map(([x, y]) => [x * d, y]); K.glow(-6 * d, -44, 34, 26, g, 0.16); rope(K, X([[-46, -66], [-34, -60], [-22, -50], [-14, -36], [-15, -20]]), [6, 5, 4, 2.6, 0.8], m, c, 0); rope(K, X([[-46, -76], [-32, -72], [-14, -64], [3, -53], [16, -39], [24, -21], [27, -1]]), [10.4, 10, 9.2, 8.4, 7.6, 7, 7.6], m, c);
  rope(K, X([[4, -50], [2, -36], [5, -22], [1, -10]]), [4.4, 3.4, 2.2, 0.7], m, c, 0); rope(K, X([[-10, -66], [2, -72], [10, -70], [15, -62]]), [4, 3, 2, 0.7], m, c, 0); for (const [x, y] of [[42, 3], [15, 4], [34, 5]]) K.tube(X([[27, -7], [(27 + x) / 2, -1.6], [x, y]]), [5.4, 3.6, 1], m, { bias: -0.2 });
  // 根もとの 土の かたまり と こけ
  const e = K.poly(X([[-60, -58], [-62, -74], [-54, -88], [-42, -90], [-33, -84], [-36, -74], [-33, -64], [-40, -54], [-50, -50]]), ROCK, {}, 0); K.crease(X([[-56, -62], [-48, -66], [-46, -76]]), 1.2, -0.3, [e]); K.part({ cast: true }); for (const [x, y, r] of [[-53, -84, 9], [-44, -90, 9], [-36, -83, 6], [-56, -76, 6]]) K.cv.ell(x * d, y, r, r * 0.6, MOSS, { bulge: 0.8 }); for (const [x, y] of [[-46, -90], [-54, -84], [-38, -83]]) K.dot(x * d, y, 1, 0.9, '#f0ffd0');
};

// ═════ 山の 心ぞう ═════
const shard = (K, x, y, a, h, w, m, b = 0) => { const T = K.sub(x, y, a), id = T.poly([[-w * 0.8, 0], [-w * 1.04, -h * 0.72], [-w * 0.2, -h], [w * 0.96, -h * 0.76], [w * 0.8, 0]], m, { bias: b }, 0); clip(T, id, [[-w * 1.2, 2], [-w * 1.2, -h * 0.74], [-w * 0.2, -h], [-w * 0.34, -h * 0.66], [-w * 0.36, 2]], m, { bias: 0.34 + b }, 0); clip(T, id, [[w * 0.4, 2], [w * 0.36, -h * 0.66], [-w * 0.2, -h * 1.02], [w * 1.2, -h * 0.78], [w * 1.2, 2]], m, { bias: -0.3 + b }, 0); T.ink([[-w * 0.7, -h * 0.64], [-w * 0.72, -h * 0.28]], 3, '#ffffff', 0); return id; };
function gtwin(cv) { const K = kOf(cv); K.glow(-7, -18, 18, 20, '#ff7468', 0.24); K.glow(7, -18, 18, 20, '#70c8ff', 0.26); for (const [x, a, h, w, m] of [[-12, -0.44, 20, 3.8, RG], [12, 0.44, 21, 3.8, BG], [5, -0.24, 40, 5, RG], [-5, 0.24, 42, 5, BG], [-6, -0.14, 26, 4, RG], [6, 0.12, 24, 4, BG]]) shard(K, x, 1, a, h, w, m); for (let i = 0; i < 5; i++) K.ball(i * 6 - 12, 1.8, 4, 2.6, DARK, { cast: false }); }
// 打つ 石: 平らな 丸い 石。わの もようが ひびく（左が 赤・右が 青）
const gdrum = (on, f = 0) => (cv) => { const K = kOf(cv); if (on) K.glow(0, -10, 25, 17, '#ffe8c0', f ? 0.4 : 0.32); K.poly([[-14, 1], [-16, -8], [16, -8], [14, 1], [7, 4], [-7, 4]], ROCK, {}, 3); K.ink([[-15, -4], [-6, -1.6], [0, -1.2]], 4, '#e04450', 0); K.ink([[0, -1.2], [6, -1.6], [15, -4]], 4, '#4ca4e4', 0); K.ball(0, -9, 16.6, 6, SILD); K.ball(0, -9.6, 14, 4.6, on ? SPOT : SILV, { ol: 'soft', cast: false }); const ring = (r, c) => { const l = (a, b) => Array.from({ length: 9 }, (_, i) => { const t = a + (b - a) * i / 8; return [Math.cos(t) * r, -9.6 + Math.sin(t) * r * 0.33]; }); K.ink(l(Math.PI / 2, Math.PI * 1.5), 3, c[0], 0); K.ink(l(-Math.PI / 2, Math.PI / 2), 3, c[1], 0); }; ring(4.4, ['#e04450', '#3884d4']); ring(9.4, ['#e04450', '#3884d4']); if (on) for (const [x, y] of [[-12, -20], [12, -21], [0, -25]]) K.ink([[x * 0.8, y + 5 - f], [x, y - f * 2]], 4, '#fff4c0'); };
// 心ぞう（よこ 5マス）: 赤と 青の 水晶の 帯が、なわの ように からみあう。脈は 下から 上へ 走る（q・w … 赤・青の 脈の 高さ 0〜1。−1 なら なし）、z … ふくらみ、both … そろった 時の 白い 光
const heart = (q, w, z, both) => (cv) => {
  const K0 = kOf(cv), K = K0.sub(0, 1, 0, 1 + z * 0.02), N = 13, lit = (c, u) => { const p = c ? w : q; return p < 0 ? 0 : Math.max(0, 1 - Math.abs(u - p) * 2.6); }, col = (c) => (c ? BG : RG);
  K0.glow(-14, -42, 38, 44, '#ff6858', q < 0 ? 0.1 : 0.34); K0.glow(14, -42, 38, 44, '#58b8ff', w < 0 ? 0.1 : 0.36); if (both) K0.glow(0, -48, 36, 44, '#fff4ff', z * 0.36);
  for (let i = 0; i < 9; i++) { const u = i / 4 - 1; K.ball(u * 36, 1 - (1 - Math.abs(u)) * 6, 8, 5.4, DARK); }
  for (const [x, y, a, h, v, c] of [[-24, -3, -0.66, 44, 6.4, 0], [24, -3, 0.66, 44, 6.4, 1], [-15, -5, -0.32, 56, 6.4, 1], [15, -5, 0.32, 56, 6.4, 0]]) shard(K, x, y, a, h, v, col(c), -0.42 + lit(c, 0.3) * 0.3);
  // まん中の しん（むらさき）: 2色が とけ合う 所
  const g = Math.max(q < 0 ? 0 : 0.5, w < 0 ? 0 : 0.5), c0 = both ? z * 0.6 : g * 0.3; for (const [x, a, h, v] of [[-8, -0.1, 66, 9], [9, 0.1, 62, 9], [0, 0, 82, 10]]) shard(K, x, -2, a, h, v, VIO, -0.34 + c0); K.glow(0, -40, 17, 30, both ? '#ffe8ff' : '#d0a0ff', 0.16 + c0 * 0.5);
  // 2本の 帯: うしろの ふし → まえの ふし
  const at1 = (c, u) => { const t = u * Math.PI * 2.5 + (c ? Math.PI : 0) + 0.5, A = 17 * Math.sin(Math.PI * (0.16 + u * 0.72)); return [Math.sin(t) * A, -4 - u * 74, Math.cos(t)]; }, L = [];
  for (const c of [0, 1]) for (let i = 0; i < N; i++) { const u = i / (N - 1), [x, y, d] = at1(c, u), [x2, y2] = at1(c, Math.min(1, u + 0.05)), [x1, y1] = at1(c, Math.max(0, u - 0.05)); L.push({ c, u, x, y, d, a: Math.atan2(x2 - x1, y1 - y2) }); }
  L.sort((a, b) => a.d - b.d); for (const { c, u, x, y, d, a } of L) { const T = K.sub(x, y, a), W1 = (9.4 - Math.abs(u - 0.45) * 5) * (0.86 + d * 0.14), h = 8.4, b = -0.34 + d * 0.12 + lit(c, u) * 0.62, id = T.poly([[-W1, 4], [-W1 * 0.92, -h * 0.7], [-W1 * 0.1, -h * 1.12], [W1 * 0.92, -h * 0.66], [W1, 4], [W1 * 0.1, h * 0.7]], col(c), { bias: b }, 0); clip(T, id, [[-W1 * 1.1, 6], [-W1 * 1.1, -h * 0.7], [-W1 * 0.1, -h * 1.2], [-W1 * 0.3, 7]], col(c), { bias: b + 0.24 }, 0); clip(T, id, [[W1 * 0.45, 8], [W1 * 0.4, -h], [W1 * 1.2, -h * 0.7], [W1 * 1.2, 6]], col(c), { bias: b - 0.22 }, 0); if (lit(c, u) > 0.5) T.dot(-W1 * 0.2, -1, W1 * 0.34, 3, '#fffaf0'); }
  // てっぺん・まえの 水晶
  for (const [x, y, a, h, v, c] of [[-5, -76, -0.36, 20, 4.4, 1], [6, -76, 0.34, 21, 4.4, 0], [0, -76, 0, 26, 5, 2]]) shard(K, x, y, a, h, v, c === 2 ? VIO : col(c), c === 2 ? -0.1 + c0 * 0.6 : -0.28 + lit(c, 1) * 0.5);
  for (const [x, y, a, h, v, c] of [[-35, 2, -0.8, 23, 4.6, 1], [35, 2, 0.8, 23, 4.6, 0], [-24, 3, -0.42, 25, 5, 0], [24, 3, 0.42, 25, 5, 1], [-12, 4, -0.24, 17, 4.4, 1], [12, 4, 0.24, 17, 4.4, 0]]) shard(K, x, y, a, h, v, col(c), -0.3 + lit(c, 0) * 0.5);
  if (both && z > 0.5) for (const [x, y] of [[-36, -56], [38, -60], [-24, -84], [26, -88]]) K0.dot(x, y, 1.3, 1.3, '#fff8d8');
};
const BEAT = { a: [[0.15, -1, 0.3], [0.8, -1, 0], [-1, 0.15, 0.3], [-1, 0.8, 0]], b: [[0.1, -1, 0.3], [0.5, 0.1, 0.6], [0.9, 0.5, 0.5], [-1, 0.9, 0.1]], c: [[0.08, 0.08, 0.4], [0.5, 0.5, 1], [0.92, 0.92, 0.8], [-1, -1, 0]] };

// ═════ 光の 下 ═════
// とびら: くもった 銀色の まるい 板が、岩に はまって いる。取っ手も しるしも 文字も ない。まん中に ほそい 合わせ目だけ
const disc = (r, y, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU; return [Math.cos(t) * r, y + Math.sin(t) * r]; });
function gdoor(cv) {
  const K = kOf(cv), Y = -30; K.glow(0, Y, 46, 42, '#e8f0ff', 0.18);
  const w = K.poly([[-38, 3], [-41, -14], [-38, -36], [-29, -54], [-14, -66], [4, -68], [21, -62], [35, -47], [41, -26], [38, 3], [18, 5], [-18, 5]], ROCK, { bias: -0.16 }, 0); for (const l of [[[-38, -30], [-33, -34], [-30, -46]], [[-14, -64], [-10, -60]], [[24, -58], [30, -46], [37, -40]], [[-39, -8], [-34, -10]], [[34, -14], [40, -18]]]) K.crease(l, 1.2, -0.3, [w]);
  K.poly(disc(31, Y), SILD, { bias: -0.2 }, 0); K.poly(disc(28.4, Y), SILV, { cast: false, bias: 0.06 }, 0); const a = K.poly(disc(25.4, Y), SILD, { cast: false, bias: -0.34 }, 0); clip(K, a, disc(25.4, Y + 1.8), SILV, { bias: -0.12 }, 0);
  // くもり: ぼんやりした よこの むら（なにも うつらない）
  for (const [x, y, u, v, q] of [[-7, -44, 17, 5, 0.3], [6, -33, 20, 4.4, 0.2], [-9, -22, 14, 4, 0.22], [9, -13, 12, 3.4, 0.16]]) K.glow(x, y, u, v, '#ffffff', q); K.crease([[0, Y - 25], [0, Y + 25]], 0.6, -0.3, [K.cv.cur, a]); K.ink([[0, Y - 23.4], [0, Y + 25]], 2, '#7880a0', 0); K.ink([[0.8, Y - 23], [0.8, Y + 25]], 1, '#eef2fa', 0);
  K.part({ cast: true }); for (const [x, y, r] of [[-30, -53, 7], [-20, -62, 8], [-8, -67, 8], [27, -57, 6]]) K.cv.ell(x, y, r, r * 0.55, MOSS, { bulge: 0.8 }); K.poly([[-26, 5], [-24, -2], [24, -2], [26, 5], [0, 7]], SILD, {}, 0);
}

const S = (w, h, paint, o = {}) => ({ w, h: h + 6, x: w / 2, y: h - 6, paint, c: 1, ...o }), set = (n, k, w, h, fn, o) => Object.fromEntries(Array.from({ length: k }, (_, f) => [`${n}${f}`, S(w, h, fn(f), o)]));
export const SCENE_PARTS_16D = {
  ...set('gshroom', 3, 70, 86, gshroom), ...set('gcaps', 2, 40, 34, gcaps), ...set('gfern', 2, 64, 42, gfern, { sway: 0.05 }), ...set('gbell', 2, 48, 40, gbell, { sway: 0.05 }), ...set('gstone', 2, 40, 36, gstone), glamp: S(40, 50, glamp(0)), ...set('glampon', 2, 56, 58, (f) => glamp(1, f)), gsign16: S(44, 44, gsign),
  gpillar: S(60, 90, gpillar), grootr: S(134, 106, arch(1, RROOT, HOT, '#ff8c60')), grootb: S(134, 106, arch(-1, BROOT, CLD, '#70d4ff')),
  gtwin: S(48, 58, gtwin), gdrum: S(44, 30, gdrum(0)), ...set('gdrumon', 2, 56, 42, (f) => gdrum(1, f)), ...Object.fromEntries(['a', 'b', 'c'].flatMap((k) => Object.entries(set(`heart${k}`, 4, 116, 116, (f) => heart(...BEAT[k][f], k === 'c'))))), gdoor: S(94, 84, gdoor),
};
