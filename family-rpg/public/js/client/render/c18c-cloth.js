// 第6部 第1章 第3幕（土地の 係）: 布の 絵。帆の 上（夜の 布の 丘・ぬい目・下から すける 灯・張った 面と ゆるんだ 面・破れ目）と、町の 段・吹きぬけ・階段 ※ ネタバレ注意
//   sail18(p)  … 下の 面（part floor）と 丘の 上（part hill）。つぎはぎの 大きさ・色・返しぬいは、第2幕の 遠景（c18b-town.js）と 同じ 帆
//   panel18(p) … 張った 面（tight: 明るい・まっすぐな すじが 四すみへ・はりつめた ふち）／ゆるんだ 面（暗い・大きな ひだが ふくろに なる・波うつ ふち）。色と 形の 両方で 見分ける
//   tear18 … 破れ目（2コマで はためく）／tier18 段の 正面・stair18 階段・under18 吹きぬけの 底（下の 段の 屋根と 灯）
//   影は 計算しない。面の 明るさは、1マス 4点の 小さな 絵を 引きのばして 1回だけ かく
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { tearAt } from '../../shared/c18c-rules.js';
const R = (i, s) => hash2(i, s, 1961), H2 = (i, j, s) => hash2(i, j, 1970 + s), TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, Z = 28, K = 4;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(H2(i, j, s), H2(i + 1, j, s), a), mix(H2(i, j + 1, s), H2(i + 1, j + 1, s), a), b); };
const glow = (g, x, y, r, c, a, sq = 1) => { g.save(); g.translate(x, y); g.scale(1, sq); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.45, `rgba(${c},${a * 0.45})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
const warm = (L, x, y) => { let a = 0; for (const [cx, cy, r] of L || []) a += Math.exp(-(((x - cx) ** 2 + ((y - cy) * 1.25) ** 2) / (r * r))); return Math.min(1, a); };
// 面の 明るさ: 高さ h(x, y)（マス）から、北西の 月の 光で。c … [暗い, 明るい]。下の 灯は、うすい 布だけ すける
function shade(g, w, h, height, C, lamps, ox = 0, oy = 0, k = 0.55, thru = 0.62) {
  const c = makeCanvas(w * K, h * K), q = c.getContext('2d'), [A, B] = C.map(hex), W = hex('#ffc27c'), e = 0.25;
  for (let j = 0; j < h * K; j++) for (let i = 0; i < w * K; i++) { const x = ox + (i + 0.5) / K, y = oy + (j + 0.5) / K, z = height(x, y), l = cl(0.52 - ((height(x + e, y) - z) * 0.62 + (height(x, y + e) - z) * 0.78) / e * -k), t = warm(lamps, x, y) * thru * (0.62 + 0.38 * vn(x * 0.23, y * 0.27, 3)); q.fillStyle = css(blend(blend(A, B, l), W, t)); q.fillRect(i, j, 1, 1); }
  g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, w * Z, h * Z);
}
const HILL = (x, y) => vn(x * 0.15, y * 0.17, 1) * 3.4 + Math.sin(x * 0.42 + y * 0.8 + vn(x * 0.3, y * 0.3, 2) * 5) * 0.13;
// つぎはぎの 布: 5×4マスほどの 四角を ぬい合わせる。1まいずつ 色と 厚さが ちがう
const CLOTH = ['226,218,202', '238,232,218', '206,204,200', '196,206,212', '230,214,186', '222,190,170'], CW = 5, CH = 3.8;
const corner = (i, j) => [(i + (H2(i, j, 5) - 0.5) * 0.24 + (j & 1 ? 0.36 : 0)) * CW, (j + (H2(i, j, 6) - 0.5) * 0.2) * CH];
function patches(g, x0, y0, w, h, night) {
  const path = (l) => { g.beginPath(); for (const [x, y] of l) g.lineTo((x - x0) * Z, (y - y0) * Z); g.closePath(); };
  for (let j = Math.floor(y0 / CH) - 1; j <= (y0 + h) / CH + 1; j++) for (let i = Math.floor(x0 / CW) - 2; i <= (x0 + w) / CW + 1; i++) {
    const l = [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)], v = H2(i, j, 7), C = CLOTH[v > 0.93 ? 5 : Math.floor(v * 5.3)]; path(l); g.fillStyle = `rgba(${C},${night ? 0.1 : 0.34})`; g.fill(); g.fillStyle = `rgba(24,28,56,${H2(i, j, 8) * (night ? 0.26 : 0.1)})`; g.fill();
    g.setLineDash([]); g.strokeStyle = night ? 'rgba(18,22,44,0.5)' : 'rgba(96,74,62,0.4)'; g.lineWidth = 1.6; g.stroke(); g.save(); g.translate(0, 3); g.setLineDash([5, 5]); g.strokeStyle = night ? 'rgba(224,230,246,0.5)' : 'rgba(255,250,236,0.8)'; g.lineWidth = 1.5; g.stroke(); g.restore(); g.setLineDash([]);
    if (H2(i, j, 9) > 0.72) { const [a, b] = corner(i, j), X = a + 1.2 + H2(i, j, 10) * 1.6, Y = b + 1 + H2(i, j, 11) * 1, r = (H2(i, j, 12) - 0.5) * 0.9, s = 0.6 + H2(i, j, 13) * 0.6; path([[-s, -s * 0.8], [s, -s * 0.7], [s * 0.9, s * 0.8], [-s, s * 0.7]].map(([p, q]) => [X + p * Math.cos(r) - q * Math.sin(r), Y + p * Math.sin(r) + q * Math.cos(r)])); g.fillStyle = `rgba(${CLOTH[Math.floor(H2(i, j, 14) * 6)]},${night ? 0.24 : 0.6})`; g.fill(); g.setLineDash([4, 3]); g.strokeStyle = night ? 'rgba(236,240,250,0.6)' : 'rgba(120,84,66,0.7)'; g.lineWidth = 1.6; g.stroke(); g.setLineDash([]); } // 上から 当てた つぎ
  }
}
// マスの 集まりの ふち（なめらかな 線）
function outline(w, h, on) {
  const E = new Map(), add = (a, b) => E.set(a.join(), b); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (on(x, y)) { if (!on(x, y - 1)) add([x, y, 0], [x + 1, y]); if (!on(x + 1, y)) add([x + 1, y, 1], [x + 1, y + 1]); if (!on(x, y + 1)) add([x + 1, y + 1, 2], [x, y + 1]); if (!on(x - 1, y)) add([x, y + 1, 3], [x, y]); }
  const out = []; while (E.size) { let [k, b] = E.entries().next().value, d = +k.split(',')[2]; const l = []; while (b) { E.delete(k); l.push(b); b = null; for (const t of [(d + 1) % 4, d, (d + 3) % 4]) { const q = `${l[l.length - 1].join()},${t}`; if (E.has(q)) { k = q; d = t; b = E.get(q); break; } } } if (l.length > 3) out.push(l); }
  return out;
}
const smooth = (g, l) => { const n = l.length, m = (i) => [(l[i % n][0] + l[(i + 1) % n][0]) / 2 * Z, (l[i % n][1] + l[(i + 1) % n][1]) / 2 * Z]; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(l[i % n][0] * Z, l[i % n][1] * Z, ...m(i)); g.closePath(); };
// 大きな ぬい目の 道: 重ねた 布の 帯に、太い 返しぬいが 2列。いつも 安全（言葉では 言わない）
function seam(g, l) {
  g.lineJoin = g.lineCap = 'round'; const line = (w, c, dx = 0, dy = 0) => { g.strokeStyle = c; g.lineWidth = w * Z; g.beginPath(); for (const [x, y] of l) g.lineTo((x + 1 + dx) * Z, (y + 0.5 + dy) * Z); g.stroke(); };
  line(2.02, 'rgba(14,18,40,0.42)', 0.05, 0.1); line(1.86, '#9aa6c8'); line(1.72, '#c3cce2'); line(1.2, '#d6ddee', -0.03, -0.05); line(0.09, 'rgba(60,70,104,0.75)');
  for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], L = Math.hypot(c - a, d - b), ux = (c - a) / L, uy = (d - b) / L, n = Math.floor(L / 0.56); for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const t = (k + (s > 0 ? 0.65 : 0.25)) * 0.56, x = (a + 1 + ux * t - uy * s * 0.5) * Z, y = (b + 0.5 + uy * t + ux * s * 0.5) * Z, e = (R(k, i + 9) - 0.5) * 1.6; g.strokeStyle = 'rgba(26,32,62,0.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - ux * 4.6 + 1, y - uy * 4.6 + 2 + e); g.lineTo(x + ux * 4.6 + 1, y + uy * 4.6 + 2 - e); g.stroke(); g.strokeStyle = '#fff8e8'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - ux * 4.6, y - uy * 4.6 + e); g.lineTo(x + ux * 4.6, y + uy * 4.6 - e); g.stroke(); } }
}
const UP18 = (c) => c === 'W' || c === 'H' || c === 'O';
// 行き先の しるし（ぬい取りの 山形。s … -1 上へ はずむ・1 下へ おりる）
const chevron = (g, x, y, s, col) => { g.lineJoin = g.lineCap = 'round'; for (let i = 0; i < 3; i++) for (const [c, lw, d] of [['rgba(26,32,66,0.55)', 7, 2], [col, 4, 0]]) { const Y = y + (i - 1) * 9 + d; g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x - 13, Y - s * 4); g.lineTo(x, Y + s * 4); g.lineTo(x + 13, Y - s * 4); g.stroke(); } };
export function sail18(p) {
  const w = p.w, h = p.h, c = makeCanvas(w * Z, h * Z), g = c.getContext('2d'), hill = p.part === 'hill', at = (x, y) => (y < 0 || x < 0 || y >= h || x >= w ? 'y' : p.mask[y][x]);
  if (hill) { g.beginPath(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (UP18(at(x, y))) g.rect(x * Z - 0.4, y * Z - 0.4, Z + 0.8, Z + 0.8); g.clip(); shade(g, w, h, (x, y) => HILL(x, y) * 1.3, ['#5a6894', '#eaeffa'], p.lamps, 0, 0, 0.5, 0.34); patches(g, 0, 0, w, h, true); // 丘の 上は 月の 光が よく 当たる
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (UP18(at(x, y))) { if (!UP18(at(x, y - 1))) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x * Z, y * Z, Z, 3); } if (!UP18(at(x - 1, y))) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x * Z, y * Z, 3, Z); } if (!UP18(at(x, y + 1))) { g.fillStyle = 'rgba(30,38,74,0.3)'; g.fillRect(x * Z, (y + 1) * Z - 7, Z, 7); } }
    const flat = outline(w, h, (x, y) => at(x, y) === 'H' || at(x, y) === 'O'); for (const l of flat) { g.beginPath(); smooth(g, l); g.fillStyle = 'rgba(255,252,240,0.5)'; g.fill(); g.setLineDash([7, 6]); g.lineCap = 'round'; for (const [col, lw, d] of [['rgba(40,48,86,0.5)', 5, 2], ['#fff8e8', 3.4, 0]]) { g.save(); g.translate(0, d); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); smooth(g, l); g.stroke(); g.restore(); } g.setLineDash([]); }
    for (const d of p.drops || []) chevron(g, (d.x + d.w / 2) * Z, (d.y + d.h / 2) * Z, 1, '#e08a52'); c.pr = Z; return [c]; }
  const O = outline(w, h, (x, y) => at(x, y) !== 'y'); g.save(); g.beginPath(); O.forEach((l) => smooth(g, l)); g.clip('evenodd'); shade(g, w, h, HILL, ['#33406a', '#bcc8e4'], p.lamps); patches(g, 0, 0, w, h, true);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!UP18(at(x, y)) && UP18(at(x, y - 1))) { const q = g.createLinearGradient(0, y * Z, 0, (y + 0.9) * Z); q.addColorStop(0, 'rgba(16,20,46,0.42)'); q.addColorStop(1, 'rgba(16,20,46,0)'); g.fillStyle = q; g.fillRect(x * Z, y * Z, Z, Z * 0.9); } // 丘の 根もと
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [t, x, y, a, s] of p.names || []) { g.save(); g.translate((x + 0.5) * Z, (y + 0.5) * Z); g.rotate(a); g.font = `700 ${s * Z}px KizunaRound, "Hiragino Mincho ProN", serif`; g.fillStyle = 'rgba(26,34,72,0.42)'; g.fillText(t, 0, 0); g.restore(); } // 帆に のこる 船の 名前
  for (const [x, y, w2, h2, r] of p.covers || []) { g.save(); g.translate((x + 0.5) * Z, (y + 0.5) * Z); g.rotate(r); g.fillStyle = '#cfd6e6'; g.fillRect(-w2 / 2 * Z, -h2 / 2 * Z, w2 * Z, h2 * Z); g.setLineDash([6, 5]); g.strokeStyle = '#fff8e8'; g.lineWidth = 3; g.strokeRect(-w2 / 2 * Z + 5, -h2 / 2 * Z + 5, w2 * Z - 10, h2 * Z - 10); g.setLineDash([]); g.restore(); } // 名前の 所の 当て布
  for (const l of p.seams || []) seam(g, l); g.restore();
  g.lineJoin = 'round'; for (const [d, W, col] of [[0, 7, '#26305a'], [0, 4, '#dfe6f4']]) { g.strokeStyle = col; g.lineWidth = W; g.beginPath(); O.forEach((l) => smooth(g, l)); g.stroke(); } c.pr = Z; return [c]; // ふちの 綱
}
export function panel18(p) {
  const w = p.w, h = p.h, c = makeCanvas(w * Z, h * Z), g = c.getContext('2d'), W = w * Z, H = h * Z, T = p.tight, cx = p.px + w / 2, cy = p.py + h / 2, u = (x) => (x - cx) / (w / 2), v = (y) => (y - cy) / (h / 2);
  g.save(); g.beginPath(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p.mask[y][x] === p.ch) g.rect(x * Z - 0.4, y * Z - 0.4, Z + 0.8, Z + 0.8); g.clip();
  if (T) shade(g, w, h, (x, y) => -((u(x) ** 2 + v(y) ** 2) * 0.35), ['#7f8ebc', '#eef3fd'], p.lamps, p.px, p.py, 0.5, 0.5);
  else shade(g, w, h, (x, y) => { const a = u(x), b = v(y), r = Math.hypot(a, b); return -2.7 * Math.max(0, 1 - r * r * 0.72) + 0.2 * Math.sin(r * 15 + vn(x * 0.4, y * 0.4, 15) * 5) * (0.35 + r); }, ['#161d3c', '#93a0c8'], p.lamps, p.px, p.py, 0.44, 0.7);
  g.globalAlpha = T ? 0.7 : 1; patches(g, p.px, p.py, w, h, true); g.globalAlpha = 1; g.lineCap = 'round';
  if (T) { for (const [X, Y, a0] of [[0, 0, 0], [W, 0, Math.PI / 2], [W, H, Math.PI], [0, H, Math.PI * 1.5]]) for (let i = 0; i < 9; i++) { const a = a0 + (i + 0.7) / 9.4 * Math.PI / 2, L = Math.min(W, H) * (0.5 + R(i, a0 * 9 + 31) * 0.46); for (const [d, col] of [[0, 'rgba(255,255,255,0.55)'], [2.4, 'rgba(66,80,130,0.4)']]) { const q = g.createLinearGradient(X, Y, X + Math.cos(a) * L, Y + Math.sin(a) * L); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 2; g.beginPath(); g.moveTo(X + d, Y + d); g.lineTo(X + Math.cos(a) * L + d, Y + Math.sin(a) * L + d); g.stroke(); } } glow(g, W * 0.38, H * 0.34, W * 0.34, '255,255,255', 0.34, 0.5); for (const q of p.hop || []) chevron(g, (q.x - p.px + q.w / 2) * Z, (q.y - p.py + q.h / 2) * Z, -1, '#e08a52'); }
  else for (let i = 0; i < 7; i++) { const r = 0.3 + i * 0.13, l = []; for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU, e = r * (1 + 0.07 * Math.sin(a * 5 + i * 1.9) + 0.05 * Math.sin(a * 3 + i)); l.push([W / 2 + Math.cos(a) * e * W * 0.52, H * 0.53 + Math.sin(a) * e * H * 0.52]); } for (const [d, col, lw] of [[0, 'rgba(10,13,32,0.5)', 5], [-3, 'rgba(206,216,242,0.4)', 2]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y + d)); g.stroke(); } } // ふくろの ひだ
  g.restore();
  // ふち: 張った 面は まっすぐな 綱と 等間隔の 結び、ゆるんだ 面は たれた 綱
  const side = [[0, 0, W, 0], [W, 0, W, H], [W, H, 0, H], [0, H, 0, 0]], pt = ([a, b, x, y], t) => { const s = T ? 0 : Math.abs(Math.sin(t * Math.PI * 4)) * 9, nx = -(y - b), ny = x - a, L = Math.hypot(nx, ny); return [mix(a, x, t) + nx / L * (6 + s), mix(b, y, t) + ny / L * (6 + s)]; };
  for (const e of side) { for (const [lw, col] of [[8, '#1c2346'], [4.6, T ? '#fff2cc' : '#8d8872']]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 48; i++) g.lineTo(...pt(e, i / 48)); g.stroke(); } const n = Math.round(Math.hypot(e[2] - e[0], e[3] - e[1]) / Z); for (let i = 0; i <= n; i++) { const [x, y] = pt(e, i / n); g.fillStyle = '#1c2346'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); g.fillStyle = T ? '#ffd98c' : '#6d6a62'; g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); } }
  c.pr = Z; return [c];
}
// 破れ目: 下から 町の 灯と 風。コマ 0 静か（切れはしが ほとんど 口を とじて いる）・1／2 はためく・3 風が 落ちる（大きく 開き、白い すじが 下へ）。時間は しかけの きまり tearAt
const tearPick = (f, p) => { const t = p.tear; if (!t) return 1 + (Math.floor(f.time / 420) & 1); const s = tearAt(t, f.game?.sky?.now?.() ?? Date.now()); return s === 0 ? 0 : s === 2 ? 3 : 1 + (Math.floor(f.time / 110) & 1); };
export function tear18(p) {
  const L = [0, 1, 2, 3].map((F) => { const f = F === 1, close = [0.3, 0.6, 0.6, 0.95][F]; const W = p.w * Z, H = p.h * Z, c = makeCanvas(W, H), g = c.getContext('2d'), N = 22, P = [], X = (a, r) => W / 2 + Math.cos(a) * r * W * 0.44, Y = (a, r) => H / 2 + Math.sin(a) * r * H * 0.4; for (let i = 0; i < N; i++) { const a = i / N * TAU; P.push([a, i & 1 ? 0.56 + R(i, p.seed + 41) * 0.2 : 0.86 + R(i, p.seed + 43) * 0.16]); } const path = (k) => { g.beginPath(); for (const [a, r] of P) g.lineTo(X(a, r * k), Y(a, r * k)); g.closePath(); };
    path(1.12); g.fillStyle = 'rgba(20,24,52,0.5)'; g.fill(); path(1); g.fillStyle = '#2b1a1c'; g.fill(); g.save(); g.clip(); glow(g, W / 2, H * 0.62, W * 0.5, '255,164,82', 0.95, 0.7); for (let i = 0; i < 9; i++) { g.fillStyle = i & 1 ? 'rgba(84,44,30,0.9)' : 'rgba(58,32,30,0.9)'; const x = W * (0.1 + i * 0.1), y = H * (0.5 + R(i, 47) * 0.3); g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x, y - 7); g.lineTo(x + 9, y); g.lineTo(x + 7, y + 14); g.lineTo(x - 7, y + 14); g.fill(); g.fillStyle = '#ffd07c'; g.fillRect(x - 2, y + 3, 4, 5); } g.restore();
    P.forEach(([a, r], i) => { if (i & 1) return; const b = P[(i + 1) % N], d = (f ? 1 : -1) * (i % 4 ? 0.1 : -0.12); g.fillStyle = i % 4 ? '#c9d2e8' : '#9ca8ca'; g.strokeStyle = '#2a3460'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(a, r * 1.04), Y(a, r * 1.04)); g.lineTo(X(b[0], b[1] * 1.26), Y(b[0], b[1] * 1.26)); g.lineTo(X((a + b[0]) / 2 + d, r * (close + d)), Y((a + b[0]) / 2 + d, r * (close + d))); g.closePath(); g.fill(); g.stroke(); }); if (F === 3) { g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const x = W * (0.2 + R(i, p.seed + 71) * 0.6), y = H * (0.18 + R(i, p.seed + 72) * 0.4), q = g.createLinearGradient(0, y, 0, y + H * 0.36); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,0.85)'); g.strokeStyle = q; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (W / 2 - x) * 0.2, y + H * 0.36); g.stroke(); } } c.pr = Z; return c; });
  L[0].pick = tearPick; return L;
}
export function mend18(p) { const c = makeCanvas(p.w * Z, p.h * Z), g = c.getContext('2d'), m = (p.h - 1) / 2; seam(g, [[-0.4, m + 0.25], [p.w * 0.3, m - 0.2], [p.w * 0.6, m + 0.2], [p.w - 1.6, m - 0.15]]); c.pr = Z; return [c]; } // ぬい終わった 裂け目: 長い もどる ぬい目
// ───── 町 ─────
const WOODS = [['#e4cba0', '#f2dfba', '#b7966a'], ['#dcc094', '#ecd6ae', '#ad8b60'], ['#ead4ae', '#f8e9ca', '#c0a076'], ['#d3b78e', '#e4cba4', '#a48359']];
export function tier18(p) { // 段の 正面: 組んだ 柱と 筋かい。おくに だいだいの 灯。下へ いくほど 深い
  const W = p.w * Z, H = p.h * Z, c = makeCanvas(W, H), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5a3c28'); q.addColorStop(0.6, '#8a5a34'); q.addColorStop(1, '#b57c48'); g.fillStyle = q; g.fillRect(0, 0, W, H); const n = Math.round(p.w / 2.4), d = W / n;
  for (let i = 0; i < n; i++) { const x = (i + 0.5) * d; if (R(i, p.seed + 51) > 0.4) { glow(g, x, H * 0.62, d * 0.8, '255,190,104', 0.75, 0.8); g.fillStyle = '#4a2f20'; g.fillRect(x - 9, H * 0.34, 18, H * 0.5); g.fillStyle = '#ffdc94'; g.fillRect(x - 6.5, H * 0.4, 13, H * 0.26); g.fillStyle = '#7a4c2c'; g.fillRect(x - 1, H * 0.4, 2, H * 0.26); g.fillRect(x - 6.5, H * 0.52, 13, 2); } }
  const beam = (a, b, x, y, w, C) => { g.lineCap = 'butt'; for (const [e, col, o] of [[w + 4, '#4a3322', 0], [w, C[0], 0], [w * 0.3, C[1], -w * 0.28]]) { g.strokeStyle = col; g.lineWidth = e; g.beginPath(); g.moveTo(a + (Math.abs(x - a) < 2 ? o : 0), b + (Math.abs(x - a) < 2 ? 0 : o)); g.lineTo(x + (Math.abs(x - a) < 2 ? o : 0), y + (Math.abs(x - a) < 2 ? 0 : o)); g.stroke(); } };
  for (let i = 0; i < n; i++) if (i % 3 === 1) { beam(i * d + 6, H - 3, (i + 1) * d - 6, 8, 5, WOODS[3]); beam(i * d + 6, 8, (i + 1) * d - 6, H - 3, 5, WOODS[1]); } for (let i = 0; i <= n; i++) beam(cl(i * d, 6, W - 6), 0, cl(i * d, 6, W - 6), H, 9, WOODS[i % 4]); beam(0, 6, W, 6, 10, WOODS[2]); beam(0, H - 5, W, H - 5, 8, WOODS[1]);
  for (let i = 0; i < p.w; i += 1) { const x = (i + 0.5) * Z; g.strokeStyle = 'rgba(255,248,226,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - Z / 2, 13); g.quadraticCurveTo(x, 24 + (i % 3) * 2, x + Z / 2, 13); g.stroke(); } // のき先の ひも
  const s = g.createLinearGradient(0, 0, 0, H * 0.4); s.addColorStop(0, 'rgba(50,28,20,0.4)'); s.addColorStop(1, 'rgba(50,28,20,0)'); g.fillStyle = s; g.fillRect(0, 12, W, H * 0.4); c.pr = Z; return [c];
}
export function stair18(p) { const W = p.w * Z, H = p.h * Z, c = makeCanvas(W, H), g = c.getContext('2d'), n = p.h * 3, d = H / n; for (let i = 0; i < n; i++) { const C = WOODS[i % 4], y = i * d; g.fillStyle = C[2]; g.fillRect(0, y, W, d); g.fillStyle = C[0]; g.fillRect(0, y, W, d * 0.66); g.fillStyle = C[1]; g.fillRect(0, y, W, 2); g.fillStyle = 'rgba(206,120,92,0.6)'; g.fillRect(W * 0.2, y, W * 0.6, d * 0.66); g.fillStyle = 'rgba(255,244,220,0.7)'; g.fillRect(W * 0.2 + 4, y + 1.4, W * 0.6 - 8, 1.4); } for (const x of [0, W - 6]) { g.fillStyle = '#5e4229'; g.fillRect(x, 0, 6, H); g.fillStyle = '#e4cba0'; g.fillRect(x + 1.4, 0, 3, H); } c.pr = Z; return [c]; }
export function under18(p) { // 吹きぬけ: 下の 段の 屋根と 灯。明るい かすみの 中
  const Q = 14, W = p.w * Q, H = p.h * Q, c = makeCanvas(W, H), g = c.getContext('2d'); g.beginPath(); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.mask[y][x] === 'h') g.rect(x * Q, y * Q, Q, Q); g.clip(); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#d9a56a'); q.addColorStop(1, '#c98f58'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const N = 420; for (let i = 0; i < N; i++) { const x = R(i, 61) * W, y = i / N * H, s = 7 + R(i, 62) * 6, C = ['#a86a42', '#8f5a3c', '#b67a4c', '#7f5540'][Math.floor(R(i, 63) * 4)]; g.fillStyle = C; g.beginPath(); g.moveTo(x - s * 1.3, y); g.lineTo(x - s * 0.6, y - s * 0.8); g.lineTo(x + s * 0.6, y - s * 0.8); g.lineTo(x + s * 1.3, y); g.fill(); g.fillStyle = '#6b452f'; g.fillRect(x - s, y, s * 2, s * 1.2); if (R(i, 64) > 0.4) { g.fillStyle = '#ffd98e'; g.fillRect(x - 2, y + s * 0.3, 4, 4); } }
  g.fillStyle = 'rgba(240,206,156,0.4)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) glow(g, R(i, 65) * W, R(i, 66) * H, 40, '255,224,168', 0.3, 0.6);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.mask[y][x] === 'h' && p.mask[y - 1]?.[x] !== 'h') { const s = g.createLinearGradient(0, y * Q, 0, (y + 1.6) * Q); s.addColorStop(0, 'rgba(70,38,24,0.62)'); s.addColorStop(1, 'rgba(70,38,24,0)'); g.fillStyle = s; g.fillRect(x * Q, y * Q, Q, Q * 1.6); } c.pr = Q; return [c];
}
export { shade, patches, outline, smooth, seam, vn, HILL }; // 第4幕（c18d-ground.js）も つかう
