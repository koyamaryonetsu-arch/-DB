// 第5部 第3章の より道（第159回）の 絵 ※ ネタバレ注意
//   c17sx_leaf1〜5 … 鳴る 鉄の 葉（左から 大きい → 小さい。●▲■◆★ の しるしと 形が ぜんぶ ちがう）・_ring … 鳴って ゆれる・_glow … 次は ここ（ふわっと 明るい。点めつは しない）
//   c17sx_chime … 野営地に かける 風鈴・c17sx_chimer … 風鈴係の ロボ（小さい ロボ＋ぼうしの はしの 風鈴）・c17sx_wiper … 札ふきの ロボ
//   'shade17:<魔物>' … ご先祖の 影（その 魔物の 絵の 形だけ。細い 明かりの ふち）
import { Painter, makeCanvas } from './pixel.js';
import { kit, renderNpc } from './c15-buddy-art.js';
import { so, box, riv, moss, MET, LIMB, PANE, LEAFM } from './c17a-npc-art.js';
import { paintC17aRobo } from './c17a-robo-art.js';

const TAU = Math.PI * 2;
const TWIG = so(['#4c4440', '#6c6058', '#8c8074', '#b0a494', '#d8ceb8', '#fff8e8'], '#2c2624'), CLOTH = so(['#7c9cb8', '#9cbcd4', '#c0dcec', '#e0f2fa', '#ffffff', '#ffffff'], '#3c5468');
const GOLD = so(['#e8b040', '#f8cc58', '#ffe07c', '#fff0ac', '#fffadc', '#ffffff'], '#a87020');
const IRON = [['#3c6470', '#548490', '#74a8ac', '#9cccc4', '#ccece0', '#ffffff'], ['#48683c', '#648c50', '#88b068', '#b0d088', '#dcf0b8', '#ffffff'], ['#7c6434', '#a08444', '#c4a85c', '#e4cc80', '#faf0bc', '#ffffff'], ['#80543c', '#a87450', '#cc986c', '#e8bc90', '#fce4c4', '#ffffff'], ['#6c5080', '#8c70a4', '#b094c8', '#d0b8e4', '#f0e4fc', '#ffffff']].map((r, i) => so(r, ['#1c3840', '#243820', '#48381c', '#4c2c20', '#3c2850'][i]));
const RAD = [9.4, 8.4, 7.4, 6.6, 6];
// しるしの 形（1 ＝ 大きさ）
const star = (n = 5, r = 0.45) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU - TAU / 4, k = i % 2 ? r : 1; return [Math.cos(a) * k, Math.sin(a) * k]; });
const MARK = [Array.from({ length: 16 }, (_, i) => [Math.cos(i / 16 * TAU) * 0.86, Math.sin(i / 16 * TAU) * 0.86]), [[0, -1], [0.98, 0.72], [-0.98, 0.72]], [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]], [[0, -1.1], [0.8, 0], [0, 1.1], [-0.8, 0]], star()];
// 鉄の 葉 1枚（つるす 所が 0,0）。r … 大きさ・a … かたむき
function plate(K, i, r, a, glow) {
  const P = K.sub(0, 0, a); P.ink([[0, 0], [0, 3.4]], 3, '#4a4038', 0);
  const y = 3 + r, id = P.poly([[0, y - r * 1.06], [r * 0.72, y - r * 0.62], [r, y + r * 0.1], [r * 0.62, y + r * 0.86], [0, y + r * 1.3], [-r * 0.62, y + r * 0.86], [-r, y + r * 0.1], [-r * 0.72, y - r * 0.62]], IRON[i], { sph: [-r * 0.3, y - r * 0.2, r * 1.5, r * 1.7] }, 4);
  P.crease([[0, y - r * 0.9], [0, y + r * 1.2]], 0.5, -0.3, [id]); P.poly(MARK[i].map(([x, q]) => [x * r * 0.56, y + r * 0.08 + q * r * 0.56]), PANE, { ol: 'none', clip: id, cast: false, n: 'flat', bias: -0.1 }, 0); P.poly(MARK[i].map(([x, q]) => [x * r * 0.42, y + r * 0.08 + q * r * 0.42]), CLOTH, { ol: 'none', clip: id, cast: false, n: 'flat', bias: 0.4 }, 0);
  if (glow) P.glow(0, y, r * 1.5, r * 1.6, '#fff0b0', glow);
}
// まがった 枝の 台に つるした 葉
function stand(K, i, f, how) {
  const r = RAD[i], top = -(r * 2.3 + 9); K.ball(0, -0.4, 5.6, 2, LEAFM, { bias: -0.2 }); K.tube([[-r - 2.6, -0.6], [-r - 3.2, top * 0.6], [-r * 0.7, top - 1], [1.4, top]], [2.6, 2.1, 1.7, 1.3], TWIG); K.lock([-r - 3, top * 0.7], [-r - 5.4, top * 0.74], [-r - 6.8, top * 0.82], 1.5, LEAFM); K.ball(-r - 2.6, -0.6, 3.4, 1.7, LEAFM);
  if (how === 'glow') { K.ball(1, top + 3.4 + r, r + (f ? 3.2 : 2.6), r * 1.28 + (f ? 3.2 : 2.6), GOLD, { ol: 'none', cast: false, bias: 0.5 }); for (const d of [-2.4, 0, 2.4]) K.ink([[1 + d * 1.5, top - 3.4 - (d ? 0 : 1)], [1 + d * 2.1, top - 6.4 - (d ? 0 : 1)]], 5, '#ffcf50', 0); } // 次は ここ
  plate(K.sub(1, top + 0.4), i, r, how === 'ring' ? (f ? 0.24 : -0.24) : f ? 0.035 : -0.035, how === 'glow' ? (f ? 0.42 : 0.34) : how === 'ring' ? 0.3 : 0);
  if (how === 'ring') for (const e of [0, 2.6]) K.ink([[r + 3.4 + e, top + 5], [r + 5.6 + e, top + 7.4 + r * 0.6], [r + 3.8 + e, top + 10 + r * 1.2]], 5, '#ffcf50', 4);
}
function chime(K, f) { // 野営地: 流木の 台・小さな 葉が 5枚
  K.tube([[-11, -0.4], [-10, -26], [-8.4, -30]], [2.8, 2.3, 1.8], TWIG); K.tube([[11, -0.4], [10.4, -25], [9, -30.4]], [2.8, 2.3, 1.8], TWIG); K.tube([[-12.4, -28.6], [0, -30.6], [13, -28.8]], [2, 2.2, 1.8], TWIG); K.lock([12, -29.4], [14.6, -31.6], [16.6, -31.4], 1.5, LEAFM);
  for (let i = 0; i < 5; i++) plate(K.sub(-8 + i * 4, -29 - (i === 2 ? 0.8 : 0.3) + [0, 6.4, 0.6, 7, 1][i]), i, [4.4, 4, 3.8, 3.5, 3.4][i], (f ? 0.09 : -0.09) * (i % 2 ? 1 : -1), 0);
}
function wiper(K, f) { // まるい 体・大きな 目・ぬのを 持つ 手
  const b = f ? 0.4 : 0; for (const d of [-1, 1]) K.poly(box(2.6, -2.8, 0, 1).map(([x, y]) => [x + d * 4.6, y]), LIMB, {}, 2);
  const id = K.ball(0, -10.4 - b, 9.6, 8.6, MET); moss(K, [[-4, -18 - b, 4, 0.7], [3.6, -18.4 - b, 3.6, 0.6], [0, -19 - b, 4, 0.5]]); riv(K, -6.4, -7); riv(K, 6.4, -7);
  K.poly(box(6.6, -14.4 - b, -7 - b, 2.4), PANE, { ol: 'soft', clip: id, cast: false }, 3); for (const d of [-1, 1]) { K.dot(d * 3, -10.8 - b, 1.5, 1.9, '#ffc868'); K.dot(d * 3 - 0.4, -11.4 - b, 0.5, 0.6, '#ffffff'); }
  K.tube([[-9, -9], [-12, -7.6], [-12.4, -5]], [2, 1.8, 1.6], LIMB); K.tube([[9, -9], [12.4, -10.4], [13.6, -13 + b * 3]], [2, 1.8, 1.6], LIMB);
  K.poly([[10.6, -14 + b * 3], [17, -15.6 + b * 3], [18, -9.4 + b * 3], [15.4, -8 + b * 3], [13.4, -9.6 + b * 3], [11, -8.4 + b * 3]], CLOTH, {}, 3);
}
const at = (size, fn, f) => renderNpc(size, 2, (cv, F) => fn(kit(cv, F).sub(0, -0.6, 0, 2), f % 2));
// 風鈴係: 小さい ロボの 絵に、ぼうしの はしから さがる 葉を 1枚
function chimer(f) {
  const a = paintC17aRobo('c17x_robo4', 'down', f)?.done, b = at([14, 20], (K, g) => plate(K.sub(0, -16), 4, 4.6, g ? 0.12 : -0.12, 0), f); if (!a) return null;
  const k = Math.round(a.res / b.res) || 1, pad = Math.round(6 * a.res), p = new Painter(a.w + pad * 2, a.h); p.res = a.res; const put = (s, X, Y, m) => { for (let y = 0; y < s.h * m; y++) for (let x = 0; x < s.w * m; x++) { const c = s.px[Math.floor(y / m) * s.w + Math.floor(x / m)], u = X + x, v = Y + y; if (c && u >= 0 && v >= 0 && u < p.w && v < p.h) p.px[v * p.w + u] = c; } };
  put(a, pad, 0, 1); let ex = 0, ey = 0; for (let y = 0; y < a.h * 0.6; y++) for (let x = a.w - 1; x > ex; x--) if (a.px[y * a.w + x]) { ex = x; ey = y; break; } // ぼうしの 右の はし
  put(b, Math.round(pad + ex - (b.w * k) / 2 - 0.6 * a.res), Math.round(ey - 3 * a.res), k); return p;
}
export function paintC17sideSpecial(kind, dir, f = 0) {
  if (!kind.startsWith('c17sx_')) return null; const k = kind.slice(6);
  if (k === 'chimer') { const p = chimer(f % 2); return p && { done: p }; }
  if (k === 'chime') return { done: at([42, 38], chime, f) }; if (k === 'wiper') return { done: at([42, 26], wiper, f) };
  const m = /^leaf([1-5])(?:_(ring|glow))?$/.exec(k); return m ? { done: at([36, 38], (K, g) => stand(K, m[1] - 1, g, m[2]), f) } : null;
}
export const C17SIDE_SPECIALS = ['chimer', 'chime', 'wiper', ...[1, 2, 3, 4, 5].flatMap((i) => [`leaf${i}`, `leaf${i}_ring`, `leaf${i}_glow`])].map((k) => `c17sx_${k}`);

// ───── ご先祖の 影 ─────
const SW = 46, SR = 4, shades = new Map(); // よこ（ドット）・こまかさ
export function shade17(kind, sprite) { // sprite(名前) … その 魔物の 絵
  const had = shades.get(kind); if (had) return had;
  const src = sprite(`monf:${kind.slice(8)}@84`) || sprite(`mon:${kind.slice(8)}`); if (!src) return null;
  // いちばん 大きい かたまりだけ（音ぷ・汗・土けむりは のぞく）。地面の うすい かげも のぞく
  const w = Math.min(220, src.width), h = Math.round(src.height * w / src.width), t = makeCanvas(w, h), x = t.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.drawImage(src, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), id = new Int32Array(w * h); let best = 0, bn = 0;
  for (let s = 0, n = 0; s < w * h; s++) { if (id[s] || d.data[s * 4 + 3] < 150) continue; const q = [s]; id[s] = ++n; for (let i = 0; i < q.length; i++) { const a = q[i], u = a % w; for (const b of [u ? a - 1 : -1, u < w - 1 ? a + 1 : -1, a - w, a + w]) if (b >= 0 && b < w * h && !id[b] && d.data[b * 4 + 3] >= 150) { id[b] = n; q.push(b); } } if (q.length > bn) { bn = q.length; best = n; } }
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let i = 0; i < w * h; i++) { const o = i * 4, a = id[i] === best; d.data[o] = 42; d.data[o + 1] = 52; d.data[o + 2] = 64; d.data[o + 3] = a ? 255 : 0; if (a) { const u = i % w, v = (i - u) / w; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); } }
  x.putImageData(d, 0, 0);
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1, k = Math.min((SW - 4) / bw, 38 / bh) * SR, c = makeCanvas(SW * SR, Math.ceil(bh * k + 4 * SR)), g = c.getContext('2d'); c.res = SR; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const lit = makeCanvas(w, h), y = lit.getContext('2d'); y.drawImage(t, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#ffd890'; y.fillRect(0, 0, w, h);
  const X = (c.width - bw * k) / 2, Y = c.height - bh * k - 2 * SR, put = (im, a, b) => g.drawImage(im, x0, y0, bw, bh, X + a, Y + b, bw * k, bh * k);
  for (let i = 0; i < 12; i++) put(lit, Math.cos(i / 12 * TAU) * SR * 1.1, Math.sin(i / 12 * TAU) * SR * 1.1); put(t, 0, 0);
  shades.set(kind, c); return c;
}
