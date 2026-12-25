// 第5部 第3章 第2幕（第159回 物語の 係）: 船の 小物・1024番の ゆりかごと 相棒・ご先祖の 影・昔の 夜の 物の【仮の 形】。本物の 絵は 絵の 係が 同じ 名前で かく（一覧は docs/part5-c17b.md）
//   c17bx_try_… … 一番 奥の ゆりかごに 入ろうと する 相棒。相棒の 絵（c15_buddy_5。まえ・よこ・うしろ・ふせ）を 本物の ままの 大きさで つかい、ゆりかごの 手前の ふちを 上に かさねる
//     paw1 前足 1つ / paw2 前足 2つ / front まえ向きに すわろうと する / push おして みる / back うしろ向き / sink おしりを しずめる / chin ふちに あごだけ
import { Painter } from './pixel.js';
import { paintC15Buddy } from './c15-buddy-art.js';
import { paintC17bFine, tryLayers } from './c17b-npc-art.js';

const Q = 4; // 1たんい ＝ 4ドット（相棒の 絵と おなじ こまかさ）
const IN = ['#2c3a38', '#3a4a46', '#4c5e56'], RIM = ['#7c8c7c', '#a4b29a', '#ccd6b8', '#eef2da'], LEAF = ['#4c7c44', '#6c9c50', '#94c06c', '#c0dc94'], SHELL = ['#cfc8b4', '#ece6d2', '#fffaf0'], LINE = '#2a362e';
const mk = (w, h) => { const p = new Painter(w * Q, h * Q); p.res = Q; return p; };
const el = (p, x, y, rx, ry, c) => p.ellipse(x * Q, y * Q, rx * Q, ry * Q, c);
const poly = (p, l, c) => { const P = l.map(([x, y]) => [x * Q, y * Q]), y0 = Math.floor(Math.min(...P.map((q) => q[1]))), y1 = Math.ceil(Math.max(...P.map((q) => q[1]))); for (let y = y0; y <= y1; y++) { const xs = []; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [d, e] = P[(i + 1) % P.length]; if ((b <= y + 0.5) !== (e <= y + 0.5)) xs.push(a + ((y + 0.5 - b) / (e - b)) * (d - a)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) p.set(x, y, c); } };
// なめらかな 線で むすんだ 形
const smooth = (l, n = 6) => l.flatMap((_, i) => { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => l[(i + k + l.length) % l.length]); return Array.from({ length: n }, (_v, j) => { const t = j / n, u = t * t, v = u * t; return [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v)); }); });

// ───── ゆりかご（よこ 25・たて 13）─────  (x, y) … 足もとの まん中。part 'back' おく … 'front' 手前の ふち（相棒の 上に かさねる）
const RX = 12.4, RY = 5;
function cradle(p, x, y, part, { on = 0, dent = 0 } = {}) {
  const c = y - 7;
  if (part !== 'front') {
    el(p, x, c, RX + 0.4, RY + 0.4, LINE); el(p, x, c, RX, RY, RIM[1]); el(p, x, c - 0.3, RX - 0.4, RY - 0.4, RIM[2]); el(p, x, c + 0.2, RX - 1.8, RY - 1.2, IN[0]); el(p, x, c + 1, RX - 2.4, RY - 1.8, IN[1]);
    el(p, x, c + 1.2, 8.4, 2.9, LEAF[0]); el(p, x, c + 0.8, 8.2, 2.7, LEAF[1]); el(p, x - 0.6, c + 0.3, 7, 1.9, LEAF[2]); for (const d of [-5, -1.6, 2, 5.2]) poly(p, [[x + d, c - 1], [x + d + 0.4, c - 1], [x + d + 1.4, c + 2.4], [x + d + 1, c + 2.4]], LEAF[0]); // 小さな 毛布
    if (dent) { el(p, x + 1, c + 0.6, 4.2, 1.5, LEAF[0]); el(p, x + 1.2, c + 0.9, 3.4, 1, LEAF[1]); }
  }
  if (part !== 'back') { // 手前の かべと ふち
    for (let i = -RX * Q; i <= RX * Q; i++) { const u = i / (RX * Q), a = c + RY * Math.sqrt(Math.max(0, 1 - u * u)), b = a + 7 - 1.6 * u * u * u * u - (1 - Math.sqrt(Math.max(0, 1 - u * u))) * 2.2; for (let j = Math.round((a - 1.1) * Q); j < b * Q; j++) { const v = j / Q - a, edge = Math.abs(u) > 0.975 || j >= b * Q - 1.6; p.set(x * Q + i, j, edge ? LINE : v < -0.4 ? RIM[3] : v < 0.6 ? RIM[2] : v < 1 ? RIM[0] : u < -0.55 ? RIM[2] : u > 0.5 ? RIM[0] : RIM[1]); } }
    for (const d of [-9.4, 9.4]) { el(p, x + d, c + 6.2, 0.7, 0.7, LINE); el(p, x + d - 0.1, c + 6.1, 0.5, 0.5, RIM[3]); }
    // 番号札（字は かかない。まるい しるしだけ）
    poly(p, [[x - 4, c + 6.6], [x + 4, c + 6.6], [x + 4, c + 10.4], [x - 4, c + 10.4]], LINE); poly(p, [[x - 3.6, c + 7], [x + 3.6, c + 7], [x + 3.6, c + 10], [x - 3.6, c + 10]], on ? '#fff0c0' : '#c8bfa0'); el(p, x + 2.4, c + 8.5, 0.8, 0.8, on ? '#ff9c40' : '#8c846c'); for (const d of [-2.8, -1.5, -0.2]) poly(p, [[x + d, c + 7.8], [x + d + 0.7, c + 7.8], [x + d + 0.7, c + 9.2], [x + d, c + 9.2]], on ? '#a8783c' : '#8c846c');
  }
}
const buds = new Map();
const buddy = (word, dir, f) => { const k = `${word}|${dir}|${f}`; if (!buds.has(k)) buds.set(k, paintC15Buddy(`c15_buddy_5${word}`, dir, f).done); return buds.get(k); };
// (x, y) … 相棒の 足もとの まん中・sy … つぶれ
//   lift … 頭の がわ（左）だけ 持ち上げる（あごを ふちに のせる）
function stampB(p, s, x, y, sy = 1, sx = 1, lift = 0) { const w = s.w * sx, h = s.h * sy, X = Math.round(x * Q - w / 2), Y = Math.round(y * Q - h); const up = Array.from({ length: Math.ceil(w) }, (_, i) => { const u = Math.max(0, Math.min(1, (w * 0.5 - i) / (w * 0.13))); return Math.round(lift * Q * u * u * (3 - 2 * u)); }); for (let j = 0; j < h; j++) { const v = Math.min(s.h - 1, Math.floor(j / sy)) * s.w; for (let i = 0; i < w; i++) { const c = s.px[v + Math.min(s.w - 1, Math.floor(i / sx))]; if (c) p.set(X + i, Y + j - up[i], c); } } }
const TW = 172, TH = 96, TX = TW / 2, TY = TH - 1;
// [ことば, むき, ずれ よこ, ずれ たて, つぶれ, コマ2の ずれ〈よこ・たて・つぶれ〉]
const TRY = {
  paw1: ['', 'left', 13, -1, 1, [0, 0, 0.005]], paw2: ['', 'left', 5, -2.4, 1, [0, 0, 0.005]],
  front: ['', 'down', 0, -5, 1, [0.4, 0, -0.012]], push: ['_sit', 'down', 0, -3.4, 0.95, [-0.5, 0.4, -0.02]],
  back: ['', 'up', 0, -5, 1, [0.3, 0, -0.012]], sink: ['_sit', 'up', 0, -3.2, 0.95, [-0.4, 0.4, -0.02]],
  chin: ['_fuse', 'left', 25, 0, 1, [0, 0, 0.022]],
};
function tryArt(k, f) { const [w, d, x, y, s, [a, b, e]] = TRY[k], p = mk(TW, TH), g = f % 2; tryLayers(p, k, TX, TY + 1, () => (k === 'chin' ? stampB(p, buddy(w, d, g), TX + x, TY + y, s + e * g, 1, 7.4) : stampB(p, buddy(w, d, k.startsWith('paw') ? 0 : g), TX + x + a * g, TY + y + b * g, s + e * g))); return p; }

// ───── ご先祖の 影（形だけ）─────
const SH = '#2a3440', SHL = '#ffd890';
const SHAPE = {
  neck: (p) => { poly(p, smooth([[13, 29], [15, 22], [20, 19], [22, 13], [23, 6], [26, 2.4], [31, 2.6], [34, 5], [33, 7], [28, 7.4], [27.4, 13], [28, 20], [27, 25], [22, 28]]), SH); poly(p, smooth([[1, 27], [7, 24], [12, 21], [19, 19], [25, 22], [26, 28], [20, 30], [11, 30], [6, 28]]), SH); for (const x of [10, 14, 19, 23]) poly(p, [[x, 27], [x + 3, 27], [x + 3, 35], [x, 35]], SH); },
  dorodon: (p) => { poly(p, smooth([[3, 26], [5, 18], [11, 13], [20, 12], [28, 15], [31, 21], [31, 28], [24, 31], [9, 31]]), SH); poly(p, smooth([[27, 21], [33, 19], [36, 23], [35, 28], [29, 29]]), SH); for (const [x, y] of [[7, 15], [13, 11.6], [20, 10.6], [26, 13]]) poly(p, [[x - 2.4, y + 4], [x, y - 3.4], [x + 2.4, y + 4]], SH); for (const x of [8, 13, 21, 26]) poly(p, [[x, 28], [x + 4, 28], [x + 4, 35], [x, 35]], SH); poly(p, [[33.6, 20], [36, 14], [35.4, 21]], SH); },
  king: (p) => { poly(p, smooth([[1, 21], [8, 20], [14, 16], [19, 12], [23, 14], [23, 23], [18, 28], [11, 26], [5, 23]]), SH); poly(p, smooth([[18, 14], [19, 5], [25, 2], [34, 4], [37, 8], [36, 10], [28, 11]]), SH); poly(p, smooth([[19, 13], [27, 13.4], [35, 13], [35, 16], [27, 18.4], [20, 18]]), SH); for (const x of [28, 31, 34]) { poly(p, [[x, 9], [x + 2, 9], [x + 1, 12]], SH); poly(p, [[x - 1, 14], [x + 1, 14], [x, 11.8]], SH); } poly(p, [[22, 19], [26, 21], [25, 23], [21, 21]], SH); poly(p, smooth([[10, 23], [18, 24], [17, 30], [18, 35], [12, 35], [12, 30]]), SH); poly(p, [[18, 25], [22, 25], [24, 35], [19, 35]], SH); },
  mofu: (p) => { for (const [x, y, r] of [[9, 22, 6.6], [15, 17, 7.6], [22, 17, 7.6], [27, 22, 6.6], [12, 27, 6], [18.5, 26, 7.6], [25, 27, 6], [18.5, 12, 6.4]]) el(p, x, y, r, r * 0.92, SH); for (const d of [-1, 1]) poly(p, smooth([[18.5 + d * 4, 10], [18.5 + d * 9, 7], [18.5 + d * 13, 8.6], [18.5 + d * 14, 4], [18.5 + d * 16, 9.6], [18.5 + d * 11, 12]]), SH); for (const x of [10, 15, 20, 25]) poly(p, [[x, 30], [x + 3.2, 30], [x + 3.2, 35], [x, 35]], SH); },
};
function shade(k) { const p = mk(39, 37), q = mk(39, 37); SHAPE[k](q); for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) if (q.px[y * q.w + x]) for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) p.set(x + a, y + b, SHL); for (let i = 0; i < q.px.length; i++) if (q.px[i]) p.px[i] = q.px[i]; return p; }

// ───── 木の ふりを した 数え係（葉の かたまりは、ぜんぶ 腕）─────
function armtree(f) {
  const p = mk(52, 62), g = f ? 0.6 : 0; poly(p, smooth([[21, 61], [23, 46], [21, 36], [31, 36], [29, 46], [32, 61]]), '#5c4a5c'); poly(p, smooth([[23, 60], [25, 46], [24, 38], [27, 38], [27, 46], [28, 60]]), '#7c6878');
  for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 4 + (i % 7) * 2.3, x = 26 + Math.cos(a) * r * 1.2, y = 23 + Math.sin(a) * r * 0.95 + (i % 2 ? g : -g), c = [['#4c3c74', '#7058a4', '#a890d4'], ['#3c4c78', '#5a74a8', '#90acd8']][i % 2]; el(p, x, y, 6, 5.2, c[0]); el(p, x - 0.5, y - 0.6, 5, 4.2, c[1]); el(p, x - 1.6, y - 1.8, 2, 1.4, c[2]); for (let k = 0; k < 3; k++) el(p, x - 3 + k * 2.6, y + 4.4, 1, 1.5, c[1]); }
  for (const d of [-4, 4]) poly(p, [[26 + d - 1.8, 30], [26 + d + 1.8, 30], [26 + d + 1.8, 30.8], [26 + d - 1.8, 30.8]], '#2a2040'); return p;
}
// ───── 小物 ─────
const ART = {
  bed: () => { const p = mk(28, 16); cradle(p, 14, 15.6, '', {}); return p; }, bed_on: () => { const p = mk(28, 16); cradle(p, 14, 15.6, '', { on: 1, dent: 1 }); return p; },
  dust: (f) => { const p = mk(14, 13); for (const x of [3.4, 10.4]) el(p, x, 11.4, 1.8, 1.4, LINE); el(p, 7, 7.6, 5.6, 4.6, LINE); el(p, 7, 7.4, 5, 4.1, RIM[1]); el(p, 6, 6, 3, 2, RIM[2]); el(p, 5, 7.6, 0.8, 1.1, '#ffb858'); el(p, 8.6, 7.6, 0.8, 1.1, '#ffb858'); el(p, 7, 2.4 - f * 0.4, 1.9, 1.3, '#d8d0dc'); return p; },
  light: (f) => { const p = mk(16, 26), y = 9 + f * 0.6; el(p, 8, y, 7.4, 7.4, 'rgba(255,214,130,0.16)'); el(p, 8, y, 5.4, 5.4, 'rgba(255,224,150,0.34)'); el(p, 8, y, 3.6, 3.6, '#ffdc90'); el(p, 7.4, y - 0.8, 2.2, 2, '#fff8e0'); return p; },
  glow: (f) => { const p = mk(12, 12); el(p, 6, 6, 5.6, 5.6, 'rgba(255,214,130,0.18)'); el(p, 6, 6, 3.8 + f * 0.2, 3.8 + f * 0.2, 'rgba(255,224,150,0.45)'); el(p, 6, 6, 2, 2, '#fff4d0'); return p; },
  garden: (f) => { const p = mk(24, 24), t = f; for (const x of [6.4, 13]) poly(p, [[x, 19], [x + 3.4, 19], [x + 3.4, 23], [x, 23]], LINE); poly(p, [[4, 6 + t * 0.3], [18, 6 + t * 0.3], [18, 20], [4, 20]], LINE); poly(p, [[4.6, 6.6 + t * 0.3], [17.4, 6.6 + t * 0.3], [17.4, 19.4], [4.6, 19.4]], RIM[1]); poly(p, [[4.6, 6.6 + t * 0.3], [17.4, 6.6 + t * 0.3], [17.4, 8.6], [4.6, 8.6]], RIM[3]); el(p, 11, 4.4, 8.6, 2, '#d8c088'); el(p, 11, 3, 4.4, 2.2, '#ecd8a0'); el(p, 8, 12, 1.1, 1.6, '#ffb858'); el(p, 14, 12, 1.1, 1.6, '#ffb858'); poly(p, [[17, 13], [22, 12], [22, 17], [17.6, 17]], '#6c90b0'); for (let i = 0; i < 3; i++) el(p, 22.4 + (i % 2) * 0.8, 18.4 + i * 1.8 + t * 0.6, 0.4, 0.7, '#b8e0f8'); return p; },
  bug: (f) => { const p = mk(16, 24), y = 8 + f; for (const d of [-1, 1]) el(p, 8 + d * 4, y - 2 - f, 3.2, 1.8, 'rgba(230,240,255,0.75)'); el(p, 8, y, 3, 2.6, LINE); el(p, 8, y, 2.5, 2.1, '#e8a0c8'); el(p, 6.8, y - 0.4, 0.5, 0.7, LINE); el(p, 9.2, y - 0.4, 0.5, 0.7, LINE); for (let i = 0; i < 5; i++) el(p, 8 + Math.cos(i * 1.257) * 1.8, y + 5 + Math.sin(i * 1.257) * 1.5, 1.2, 1.1, '#ffe08c'); el(p, 8, y + 5, 0.9, 0.9, '#ff9c60'); return p; },
  star: (f) => { const p = mk(22, 14); for (let i = 0; i < 4; i++) { const a = i * 1.57 + f * 0.5, x = 11 + Math.cos(a) * 7.6, y = 7 + Math.sin(a) * 3.6, l = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1 : 2.4, b = k * 0.628 - 1.57; l.push([x + Math.cos(b) * r, y + Math.sin(b) * r]); } poly(p, l, i % 2 ? '#ffe070' : '#fff6c0'); } return p; },
  rock: () => { const p = mk(40, 22); poly(p, smooth([[1, 21], [4, 11], [12, 6], [24, 5.6], [34, 9], [39, 21]]), '#2c3444'); poly(p, smooth([[2, 20.4], [5, 12], [13, 7], [24, 6.4], [33, 10], [37.6, 20.4]]), '#5c6880'); poly(p, smooth([[7, 11.6], [14, 7.8], [24, 7.2], [30, 9.4], [22, 11], [12, 12]]), '#8894a8'); return p; },
  nest: () => { const p = mk(24, 18); el(p, 12, 14.4, 10.6, 3.2, LINE); el(p, 12, 14, 10, 2.8, LEAF[1]); el(p, 12, 9.6, 5.4, 6.6, LINE); el(p, 12, 9.6, 4.9, 6.1, SHELL[1]); el(p, 10.6, 7.4, 2.4, 2.6, SHELL[2]); for (const [x, y, c] of [[9.4, 11, '#78ceae'], [13.8, 7.6, '#ffaaa6'], [13.6, 12, '#78ceae']]) el(p, x, y, 1.3, 1.1, c); el(p, 12, 15.2, 8.6, 2, LEAF[2]); return p; },
  boat: (f, n = 1) => { const k = n === 1 ? 1 : n === 2 ? 0.6 : 0.34, p = mk(60, 32), X = 30, Y = 25 + f * 0.4, z = (x, y) => [X + x * k, Y + y * k]; poly(p, smooth([z(-28, -9), z(-22, 0), z(-8, 5), z(10, 5), z(23, 0), z(29, -10), z(20, -5), z(0, -1), z(-20, -4)]), '#2c5040'); poly(p, smooth([z(-26, -7.6), z(-20, -0.6), z(-7, 3.8), z(9, 3.8), z(21.6, -0.8), z(27, -8), z(19, -4), z(0, 0.2), z(-19, -3)]), '#88bc7c'); poly(p, smooth([z(-18, -2.4), z(0, 0.6), z(18, -3), z(8, 1.6), z(-8, 1.6)]), '#b8dc98'); el(p, ...z(0, -7), 6 * k, 7.4 * k, LINE); el(p, ...z(0, -7), 5.4 * k, 6.8 * k, SHELL[1]); el(p, ...z(-1.6, -9.4), 2.4 * k, 2.8 * k, SHELL[2]); if (n < 3) for (const [x, y, c] of [[-2.6, -5, '#78ceae'], [2, -9.6, '#ffaaa6'], [1.6, -4, '#78ceae']]) el(p, ...z(x, y), 1.5 * k, 1.2 * k, c); poly(p, smooth([z(-9, -1), z(0, -3), z(9, -1), z(5, 2.4), z(-5, 2.4)]), '#6fa860'); return p; },
  clod: (f) => { const p = mk(14, 12); el(p, 7, 6.4, 6.2, 5, '#3c3428'); el(p, 6.6, 6, 5.4, 4.2, '#7c6448'); el(p, 5, 4.4, 2.4, 1.6, '#a08460'); el(p, 10 - f, 3, 1.8, 1.2, '#6fa860'); return p; },
  none: () => new Painter(2, 2),
};
export function paintC17bxSpecial(kind, dir, f0) {
  if (!kind.startsWith('c17bx_')) return null; const f = (f0 || 0) % 2, k = kind.slice(6), fine = paintC17bFine(k, f0 || 0); if (fine) return fine;
  if (k.startsWith('try_')) return TRY[k.slice(4)] ? { done: tryArt(k.slice(4), f) } : null; if (k.startsWith('sh_')) return SHAPE[k.slice(3)] ? { done: shade(k.slice(3)) } : null;
  if (k === 'armtree') return { done: armtree(f) }; if (k === 'boat2' || k === 'boat3') return { done: ART.boat(f, +k.slice(4)) };
  return ART[k] ? { done: ART[k](f) } : null;
}
export const C17BX_HIDDEN = ['c17bx_none']; // わざと 見えない 役者（下の 一覧とは 別。c9a-npc-art.js の HIDDEN_SPECIALS）
export const C17BX_SPECIALS = [...Object.keys(TRY).map((k) => `try_${k}`), ...Object.keys(SHAPE).map((k) => `sh_${k}`), 'armtree', 'boat2', 'boat3', ...Object.keys(ART).filter((k) => k !== 'none')].map((k) => `c17bx_${k}`);
