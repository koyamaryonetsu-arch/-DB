// 第6部 第1章 第1幕（土地の 絵の 係）: 船の山の 頂上から 見た 一枚絵 c18_birds ※ ネタバレ注意
//   帆柱という 帆柱に、世界中の 鳥が とまって いる。鳴かない。全部が 外（画面の 右上。嵐の 切れ目の 明かり）を 向く ＝ 見えるのは 背中と、右を 向いた 頭
//   おくから: 流れた 形の 雲 → 嵐の かべと 切れ目 → もや → 帆柱の 林（7だん。遠いほど 空の 色）→ 手前の 帆げたの 鳥
//   ぜんぶ 1回だけ かいて おく（paintBirds18 の base）。1コマごとに かくのは、首を 動かす 1羽と、落ちる 羽 1枚だけ
import { makeCanvas } from './pixel.js';
import { backStitch } from './c18a-stitch.js'; // 手前の 帆の ぬい目（返しぬいは どこでも 同じ 絵）

const TAU = Math.PI * 2;
const rnd = (i, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7 + 1.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const blob = (g, P, c) => { const n = P.length; g.beginPath(); const m = (i) => { const [a, b] = P[i % n], [d, e] = P[(i + 1) % n]; return [(a + d) / 2, (b + e) / 2]; }; g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...P[i % n], ...m(i)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } };
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); if (P.length === 3) g.quadraticCurveTo(...P[1], ...P[2]); else for (const p of P.slice(1)) g.lineTo(...p); g.stroke(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };

// ═════ 鳥（うしろ姿）═════  0,0 … とまる 所。上が マイナス。1 … カモメの 背の 高さ。t … 首の 向き（-1 左 〜 1 右）
// 形は どの 鳥も back18 が かく: 足 → 尾 → 体 → つばさ（こまかい 羽の 列と、長い 羽）→ せなか → 首と 頭
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), tone = (c, k) => { const v = hex(c); return `rgb(${v.map((q) => Math.round(cl(k < 0 ? q * (1 + k) : q + (255 - q) * k, 0, 255))).join()})`; };
const leaf = (g, x, y, a, l, w, c, e, lw) => { const s = Math.sin(a), k = Math.cos(a), P = (u, v) => [x + s * u + k * v, y + k * u - s * v]; g.beginPath(); g.moveTo(...P(0, -w * 0.3)); g.quadraticCurveTo(...P(l * 0.5, -w * 0.62), ...P(l * 0.86, -w * 0.4)); g.quadraticCurveTo(...P(l * 1.04, 0), ...P(l * 0.86, w * 0.4)); g.quadraticCurveTo(...P(l * 0.5, w * 0.62), ...P(0, w * 0.3)); g.closePath(); g.fillStyle = c; g.fill(); if (e) { g.strokeStyle = e; g.lineWidth = lw; g.beginPath(); g.moveTo(...P(l * 0.55, -w * 0.54)); g.quadraticCurveTo(...P(l * 0.86, -w * 0.46), ...P(l * 0.97, 0)); g.quadraticCurveTo(...P(l * 0.86, w * 0.46), ...P(l * 0.55, w * 0.54)); g.stroke(); } };
function back18(g, t, o) {
  const { H, w, tail: T, wing: G, head: D, seed = 1 } = o, U = Math.max(w, 0.1);
  for (const d of [-1, 1]) for (const k of [-0.05, 0, 0.05]) line(g, [[d * w * 0.34, -0.03], [d * w * 0.34 + k * U * 1.6, 0.03 * (H < -0.5 ? 1.6 : 1)]], U * 0.075, o.feet || '#8a6a44');
  for (let i = 0; i < T.n; i++) { const u = T.n > 1 ? i / (T.n - 1) * 2 - 1 : 0, L = T.l * (1 + (T.fork || 0) * Math.abs(u) ** 1.6), a = u * T.s; leaf(g, u * w * 0.16, -0.06, a, L + 0.06, T.w, tone(T.c, (i & 1 ? -0.08 : 0.04)), T.e, U * 0.03); if (T.tip) leaf(g, u * w * 0.16 + Math.sin(a) * L * 0.78, -0.06 + Math.cos(a) * L * 0.78, a, L * 0.3, T.w * 0.86, T.tip); }
  blob(g, [[-w * 0.5, H * 1.02], [w * 0.5, H * 1.02], [w * 0.97, H * 0.8], [w * 0.98, H * 0.5], [w * 0.6, H * 0.12], [0, 0.02], [-w * 0.6, H * 0.12], [-w * 0.98, H * 0.5], [-w * 0.97, H * 0.8]], o.body);
  // つばさ: かたから 尾の まん中へ すぼむ
  const [tx, ty] = G.tip; for (const d of [-1, 1]) { g.save(); blob(g, [[d * w * 0.06, H * 1.0], [d * w * 0.62, H * 1.03], [d * w * 1.06, H * 0.78], [d * w * 1.04, H * 0.42], [d * w * 0.62, H * 0.04], [d * tx + d * w * 0.16, ty * 0.6], [d * tx, ty], [d * tx - d * w * 0.14, ty * 0.5], [d * w * 0.03, H * 0.2]], tone(G.c, d < 0 ? 0.02 : -0.06)); g.clip();
    for (let i = 0; i < G.n; i++) { const v = i / (G.n - 1), x0 = d * w * (1.0 - v * 0.74), y0 = H * (0.5 - v * 0.12), x1 = d * tx * (1 - v * 0.5), y1 = ty * (1 - v * 0.86) + H * 0.02 * v, a = Math.atan2(x1 - x0, y1 - y0), L = Math.hypot(x1 - x0, y1 - y0); leaf(g, x0, y0, a, L, w * 0.24, tone(G.p, (i & 1 ? 0.05 : -0.04) - v * 0.02), G.pe, U * 0.026); if (G.dot) oval(g, x1 - Math.sin(a) * w * 0.12, y1 - Math.cos(a) * w * 0.12, w * 0.05, w * 0.06, G.dot); }
    for (let r = G.rows - 1; r >= 0; r--) { const v = r / G.rows, y = H * (0.98 - v * 0.62), n = 5; for (let i = n; i >= 0; i--) { const u = (i + (r & 1) * 0.5) / n, x = d * w * (0.06 + u * 1.0), a = -d * (0.1 + v * 0.34 + u * 0.12); leaf(g, x, y + u * U * 0.12, a, -H * (0.13 + v * 0.1), w * 0.25, tone(G.c, (rnd(seed + r * 9 + i, d) - 0.5) * 0.13 - v * 0.05), G.e, U * 0.022); } }
    if (G.bar) line(g, [[d * w * 1.0, H * 0.4], [d * w * 0.72, H * 0.12], [d * w * 0.2, -H * 0.04]], w * 0.09, G.bar); g.restore(); }
  for (let r = 3; r >= 0; r--) for (const k of [-1, 0, 1]) leaf(g, k * w * 0.17, H * (0.98 - r * 0.15), -k * 0.08, -H * 0.2, w * 0.26, tone(o.back || G.c, (rnd(seed + r, k + 5) - 0.5) * 0.1), G.e, U * 0.02);
  // 首と 頭
  t = cl(t * (D.turn || 1), -1, 1); const x = t * (D.lean || D.r * 0.8), y = D.y, nw = D.nw, m = D.lean ? x * 0.22 : D.sway ? t * D.r * 0.9 : 0; g.beginPath(); g.moveTo(-w * 0.62, H * 0.96); g.bezierCurveTo(-w * 0.3, H * 1.04, -nw + m * 0.2, H * 1.08, -nw + m, mix(H, y, 0.5)); g.quadraticCurveTo(x * 0.6 - nw, mix(H, y, 0.86), x - D.r * 0.9, y); g.lineTo(x + D.r * 0.9, y); g.quadraticCurveTo(x * 0.6 + nw, mix(H, y, 0.86), nw + m, mix(H, y, 0.5)); g.bezierCurveTo(nw + m * 0.2, H * 1.08, w * 0.3, H * 1.04, w * 0.62, H * 0.96); g.quadraticCurveTo(0, H * 0.84, -w * 0.62, H * 0.96); g.closePath(); g.fillStyle = D.nc || D.c; g.fill();
  if (D.st) for (let i = 0; i < 15; i++) { const v = (Math.floor(i / 3) + rnd(i, seed) * 0.6) / 5, u = (i % 3) - 1, a = mix(H * 0.98, y, v); leaf(g, mix(0, x, v) + u * mix(w * 0.3, D.r * 0.5, Math.min(1, v * 1.4)) + m * (1 - Math.abs(v * 2 - 1)), a, 0, -H * 0.075, D.r * 0.3, D.st); }
  if (Math.abs(t) > 0.3) { const d = Math.sign(t), k = (Math.abs(t) - 0.3) / 0.7, B = D.beak, bx = x + d * D.r * 0.72, L = B.l * (0.2 + 0.8 * k); g.save(); g.translate(x, y); g.rotate(-d * (B.up || 0)); g.translate(-x, -y); g.beginPath(); g.moveTo(bx, y - B.h * 0.6); g.quadraticCurveTo(bx + d * L * 0.7, y - B.h * 0.5, bx + d * L, y + B.h * (B.hook ? 0.8 : 0.2)); g.quadraticCurveTo(bx + d * L * 0.6, y + B.h * 0.5, bx, y + B.h * 0.6); g.closePath(); g.fillStyle = B.c; g.fill(); g.restore(); }
  oval(g, x, y, D.r, D.r * 0.98, D.c); if (D.cap) { g.save(); g.beginPath(); g.ellipse(x, y, D.r, D.r * 0.98, 0, 0, TAU); g.clip(); oval(g, x - t * D.r * 0.3, y - D.r * 0.3, D.r * 0.86, D.r * 0.76, D.cap); g.restore(); }
  if (D.face && Math.abs(t) > 0.3) { g.save(); g.beginPath(); g.ellipse(x, y, D.r, D.r * 0.98, 0, 0, TAU); g.clip(); oval(g, x + Math.sign(t) * D.r * (1.35 - Math.abs(t) * 0.5), y + D.r * 0.15, D.r * 0.6, D.r * 0.62, D.face); g.restore(); }
  if (Math.abs(t) > 0.55) { const d = Math.sign(t), ex = x + d * D.r * (0.86 - (Math.abs(t) - 0.55) * 0.7); oval(g, ex, y - D.r * 0.16, D.r * 0.13, D.r * 0.16, '#17141a'); oval(g, ex - D.r * 0.03, y - D.r * 0.22, D.r * 0.04, D.r * 0.045, '#f4f0e6'); }
  if (D.crest) for (const [a, L] of D.crest) line(g, [[x, y - D.r * 0.7], [x - t * L * 0.3 + a * L * 0.6, y - D.r * 0.6 - L * 0.6], [x - t * L * 0.8 + a * L * 1.5, y - D.r * 0.2 - L * 0.5]], D.r * 0.13, D.cc);
}
const K18 = (h, w, far, o) => ({ h, w: w * 2.12, far, draw: (g, t) => back18(g, t, { ...o, w }) });
const KIND = {
  gull: K18(0.96, 0.225, ['#8d99a4', '#eceae4', '#33343c'], { H: -0.62, body: '#e6e4de', back: '#93a0ab', tail: { n: 5, l: 0.2, s: 0.3, w: 0.08, c: '#eae7e0' }, wing: { c: '#8f9ca8', e: 'rgba(214,222,228,0.4)', p: '#33353e', pe: 'rgba(224,224,220,0.5)', n: 6, rows: 6, tip: [-0.05, 0.27], bar: '#e4e4df', dot: '#e8e6e0' }, head: { y: -0.8, r: 0.118, nw: 0.098, c: '#efede7', beak: { l: 0.15, h: 0.04, c: '#c79a48', hook: 1 } }, feet: '#b48a58' }), // カモメ
  swallow: K18(0.5, 0.115, ['#2a3750', '#34456a', '#1c2436'], { H: -0.34, body: '#2a3854', tail: { n: 4, l: 0.17, s: 0.26, w: 0.035, c: '#1f293f', fork: 1.3 }, wing: { c: '#2c3b5a', e: 'rgba(126,148,196,0.32)', p: '#1f283c', pe: 'rgba(120,136,170,0.4)', n: 5, rows: 4, tip: [-0.03, 0.26] }, head: { y: -0.415, r: 0.076, nw: 0.074, c: '#30415f', face: '#9a4c34', beak: { l: 0.05, h: 0.02, c: '#1a1a22' } }, feet: '#3a3030' }), // つばめ
  goose: K18(1.42, 0.31, ['#786858', '#51443c', '#cfc6b6'], { H: -0.76, body: '#8a7866', back: '#74655a', tail: { n: 7, l: 0.2, s: 0.4, w: 0.09, c: '#40362f', tip: '#ddd5c6' }, wing: { c: '#7a6a5b', e: 'rgba(222,206,180,0.62)', p: '#37302c', pe: 'rgba(206,192,168,0.5)', n: 6, rows: 6, tip: [-0.04, 0.2] }, head: { y: -1.335, r: 0.092, nw: 0.06, c: '#40352f', nc: '#574840', st: 'rgba(134,114,96,0.4)', lean: 0.27, turn: 1.45, face: '#e6dccb', beak: { l: 0.2, h: 0.075, up: 0.34, c: '#c98450' } }, feet: '#b27a50' }), // がん
  finch: K18(0.42, 0.118, ['#8a6a4c', '#8a6048', '#5c4636'], { H: -0.26, body: '#b8a184', tail: { n: 5, l: 0.13, s: 0.22, w: 0.045, c: '#5a4638' }, wing: { c: '#8a6a4d', e: 'rgba(60,42,32,0.5)', p: '#5a4536', pe: 'rgba(222,200,164,0.6)', n: 5, rows: 4, tip: [-0.0, 0.06], bar: '#d8c8aa' }, head: { y: -0.335, r: 0.083, nw: 0.086, c: '#8a5d43', face: '#ddd2bc', beak: { l: 0.055, h: 0.032, c: '#4a3c36' } }, feet: '#a07c60' }), // すずめ
  mejiro: K18(0.38, 0.106, ['#868f66', '#929c6e', '#646c4c'], { H: -0.24, body: '#a2a884', tail: { n: 5, l: 0.13, s: 0.2, w: 0.04, c: '#5c6446' }, wing: { c: '#7f8961', e: 'rgba(196,204,158,0.4)', p: '#565e44', pe: 'rgba(196,204,158,0.6)', n: 5, rows: 4, tip: [0, 0.06] }, head: { y: -0.305, r: 0.074, nw: 0.078, c: '#929d6d', beak: { l: 0.05, h: 0.018, c: '#3c3a34' } }, feet: '#7c7a70' }), // みどりの 小鳥
  eagle: K18(1.62, 0.4, ['#4e4036', '#7a634c', '#2e2622'], { H: -1.16, body: '#54443a', back: '#4c3d34', tail: { n: 7, l: 0.36, s: 0.26, w: 0.12, c: '#8c7c6a', e: 'rgba(60,46,40,0.5)', tip: '#cfc4b0' }, wing: { c: '#584639', e: 'rgba(186,156,122,0.5)', p: '#362c28', pe: 'rgba(140,118,98,0.5)', n: 7, rows: 9, tip: [0.06, 0.24] }, head: { y: -1.47, r: 0.128, nw: 0.15, c: '#8a6e50', nc: '#765c45', st: 'rgba(178,146,106,0.6)', beak: { l: 0.16, h: 0.09, c: '#3f3c40', hook: 1 } }, feet: '#b8944a' }), // わし
  heron: K18(1.95, 0.215, ['#8a959e', '#c4c8c8', '#4c545e'], { H: -1.12, body: '#a4adb2', tail: { n: 5, l: 0.13, s: 0.2, w: 0.08, c: '#7a858e' }, wing: { c: '#8b969f', e: 'rgba(206,214,218,0.45)', p: '#4a525d', pe: 'rgba(170,180,188,0.5)', n: 6, rows: 7, tip: [-0.0, 0.1] }, head: { y: -1.86, r: 0.07, nw: 0.042, c: '#4a525c', nc: '#b6bcbe', lean: 0.17, turn: 1.45, crest: [[-0.12, 0.2], [0.1, 0.24]], cc: '#343a44', beak: { l: 0.3, h: 0.04, up: 0.3, c: '#b89a5c' } }, feet: '#8c8468' }), // さぎ
  cloud: K18(1.08, 0.175, ['#cfc9d8', '#f0eeee', '#b4accb'], { H: -0.64, body: '#eeebea', back: '#dcd6e2', tail: { n: 4, l: 0.62, s: 0.085, w: 0.05, c: '#d6cfde', fork: 0.9, e: 'rgba(255,255,255,0.4)' }, wing: { c: '#d3ccdc', e: 'rgba(255,255,255,0.55)', p: '#b2a8c4', pe: 'rgba(250,248,250,0.6)', n: 6, rows: 6, tip: [-0.03, 0.24], bar: '#f2efee' }, head: { y: -0.86, r: 0.09, nw: 0.062, c: '#f2f0ee', crest: [[-0.25, 0.12], [0.05, 0.16], [0.3, 0.12]], cc: '#c8bfd4', beak: { l: 0.1, h: 0.026, c: '#8f86a0' } }, feet: '#9a90a8' }), // 雲の 上の 鳥
  crow: K18(0.9, 0.2, ['#2c2d36', '#363845', '#1e1e24'], { H: -0.58, body: '#2a2b34', tail: { n: 5, l: 0.27, s: 0.2, w: 0.09, c: '#22232b', e: 'rgba(110,120,150,0.3)' }, wing: { c: '#2d2f3b', e: 'rgba(118,130,164,0.36)', p: '#1f2028', pe: 'rgba(104,114,142,0.4)', n: 6, rows: 6, tip: [-0.02, 0.2] }, head: { y: -0.74, r: 0.112, nw: 0.098, c: '#31333f', beak: { l: 0.17, h: 0.05, c: '#191a20' } }, feet: '#222228' }), // からす
};
const BOX = { x: 0.85, up: 2.2, dn: 1.3 }; // 絵の 紙の 大きさ（1 … カモメの 背）
// 1羽の 絵: 明かりが むこうから 来る ＝ 頭と かたの ふちが 光り、背中は 少し 暗い
function birdArt(k, t, px) {
  const w = Math.ceil(BOX.x * 2 * px), h = Math.ceil((BOX.up + BOX.dn) * px), c = makeCanvas(w, h), g = c.getContext('2d'); g.translate(w / 2, BOX.up * px); g.scale(px, px); KIND[k].draw(g, t); g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-atop'; const top = (BOX.up - KIND[k].h) * px, q = g.createLinearGradient(0, top, 0, BOX.up * px); q.addColorStop(0, 'rgba(255,246,224,0.2)'); q.addColorStop(0.24, 'rgba(255,246,224,0)'); q.addColorStop(0.5, 'rgba(46,50,72,0.02)'); q.addColorStop(1, 'rgba(46,50,72,0.34)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over';
  const s = makeCanvas(w, h), r = s.getContext('2d'); r.drawImage(c, 0, 0); r.globalCompositeOperation = 'source-in'; r.fillStyle = '#f4e8cc'; r.fillRect(0, 0, w, h); // ふちの 光
  const o = makeCanvas(w, h), z = o.getContext('2d'), e = Math.max(0.5, px * 0.0075); z.globalAlpha = 0.45; for (const [a, b] of [[0, -1.25], [-0.8, -0.8], [0.8, -0.8]]) z.drawImage(s, a * e, b * e); z.globalAlpha = 1; z.drawImage(c, 0, 0); return o;
}
const arts = new Map();
function art(k, t, px) { const L = px > 60 ? 170 : px > 20 ? 56 : 22, i = Math.round(cl(t, -1, 1) * 4) / 4, key = `${k}|${i}|${L}`; if (!arts.has(key)) arts.set(key, { c: birdArt(k, i, L), L }); return arts.get(key); }
// とまって いる 1羽を おく（遠くて 小さい 時は だ円 2つ）
function put(g, k, x, y, px, t, rot = 0) {
  const K = KIND[k];
  if (px < 7) { const h = K.h * px, w = K.w * px; g.fillStyle = K.far[2]; g.fillRect(x - w * 0.16, y - h * 0.1, w * 0.32, h * 0.36); oval(g, x, y - h * 0.34, w * 0.46, h * 0.36, K.far[0]); oval(g, x + t * w * 0.1, y - h * 0.82, w * 0.26, h * 0.2, K.far[1]); return; }
  const a = art(k, t, px), z = px / a.L; g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(a.c, -a.c.width / 2 * z, -BOX.up * px, a.c.width * z, a.c.height * z); g.restore();
}

// ═════ 空と 嵐の かべ ═════  小さい 紙に 1点ずつ かいて のばす
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return mix(mix(hash(a, b), hash(a + 1, b), s), mix(hash(a, b + 1), hash(a + 1, b + 1), s), t); };
const fbm = (x, y, n = 4) => { let v = 0, a = 0.5; for (let i = 0; i < n; i++) { v += noise(x, y) * a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return v / (1 - 0.5 ** n); };
function sky(W, H, V) {
  const k = 3, w = Math.ceil(W / k), h = Math.ceil(H / k), c = makeCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, S = Math.max(W, H);
  const T = [178, 184, 188], M = [212, 214, 212], L = [243, 238, 225], G = [255, 247, 226];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = (x * k - V.x) / S, Y = (y * k - V.y) / S, up = -Y, r = Math.hypot(X, Y * 1.5) + 1e-4, an = Math.atan2(Y * 1.5, X), i = (y * w + x) * 4;
    // 雲: 切れ目の 一点へ むかって 流れた 形（すじは 細く、奥ほど こまかい）
    const lr = Math.log(r + 0.03), n0 = fbm(X * 3 + 9, Y * 6, 3), n1 = fbm(an * 3.1 + n0 * 1.1, lr * 2.3 + 3 + n0, 5), n2 = fbm(an * 9 + n1 * 2 + 40, lr * 4.4 + 11, 4), st = cl((n1 - 0.5) * 1.75 + (n2 - 0.5) * 0.6 + 0.5);
    const hi = sm(0, 0.62, up), near = Math.exp(-r * 7.5); let R = [0, 1, 2].map((j) => { let v = mix(mix(L[j], M[j], sm(0.02, 0.24, up)), T[j], hi * 0.9); v += (st - 0.5) * mix(30, 50, hi); return mix(v, G[j], near * 0.82); });
    // 嵐の かべ: 地平線から 立つ 灰色の 布（たての ひだ）。切れ目だけ 明るい
    const top = 0.235 + (fbm(X * 3.1 + 5, 2.2, 3) - 0.5) * 0.09 + X * X * 0.2, gap = Math.exp(-((X + up * 0.16 + (n0 - 0.5) * 0.05) ** 2) / (0.0016 + up * 0.007)), wall = (1 - sm(top * 0.66, top * 1.1, up)) * (1 - gap * 0.97);
    if (up > -0.03) { const f = fbm(X * 15 + fbm(X * 4, Y * 5, 3) * 2.6, Y * 2.4 + 30, 4), f2 = fbm(X * 46 + up * 9, Y * 5 + 60, 3), q = (f - 0.5) * 66 + (f2 - 0.5) * 24, B = [142, 150, 157]; R = R.map((v, j) => mix(v, B[j] + q + (1 - sm(0, 0.09, up)) * 34, wall * 0.9)); }
    // もや: 地平線の 下は 白く、下へ いくほど しずむ
    const lo = sm(-0.02, 0.06, -up); if (lo > 0) { const m = fbm(X * 5, Y * 13 + 80, 4), dn = sm(0.04, 0.5, -up), Q = [mix(214, 120, dn), mix(212, 118, dn), mix(204, 118, dn)]; R = R.map((v, j) => mix(v, Q[j] + (m - 0.5) * 40 + near * 34, lo)); }
    d[i] = R[0]; d[i + 1] = R[1]; d[i + 2] = R[2]; d[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return c;
}

// ═════ 帆柱の 林 ═════
const OUT = 0.6; // 外 … 画面の 右上（台本: フウラも、鳥も、さいごの ハルカも 同じ 方）。だれも ほかの 方を 見ない
const MIXES = [['gull', 'gull', 'gull', 'gull', 'swallow', 'crow'], ['finch', 'finch', 'finch', 'mejiro', 'swallow', 'mejiro'], ['goose', 'goose', 'gull', 'goose', 'heron'], ['swallow', 'swallow', 'swallow', 'swallow', 'finch'], ['cloud', 'gull', 'gull', 'finch', 'gull'], ['crow', 'crow', 'finch', 'eagle'], ['gull', 'goose', 'swallow', 'finch', 'heron', 'crow', 'mejiro']];
const WOOD = ['#5a4e45', '#6b5c50', '#4e453f', '#73665a'];
// 帆げたや 綱の 上に、すきまなく ならべる
function perch(g, f, len, u, seed, V, W, dense = 1, small = false) {
  const px = 0.62 * u; let d = rnd(seed, 1) * 0.2 * u, i = 0, set = MIXES[Math.floor(rnd(seed, 2) * MIXES.length)];
  while (d < len) { i++; if (rnd(seed + i, 3) < 0.05) set = MIXES[Math.floor(rnd(seed + i, 4) * MIXES.length)]; let k = set[Math.floor(rnd(seed + i, 5) * set.length)]; if (small && KIND[k].h > 0.6) k = rnd(seed + i, 8) < 0.6 ? 'swallow' : 'finch'; const w = KIND[k].w * px * (0.84 + rnd(seed + i, 6) * 0.2) + (rnd(seed + i, 7) > dense ? rnd(seed + i, 9) * 1.4 * u : 0); const [x, y, a] = f((d + w / 2) / len); if (d + w > len) break; put(g, k, x, y, px * (0.92 + rnd(seed + i, 10) * 0.16), OUT + (rnd(seed + i, 11) - 0.5) * 0.14, a * 0.3); d += w; }
}
function mast(g, q, V, W) { // q … { x 足もと, y0 足もと, y1 先, lean, u, seed }
  const { x, y0, y1, lean, u, seed } = q, th = 0.34 * u, at = (t) => [x + lean * (y0 - y1) * t, mix(y0, y1, t)], wood = WOOD[seed % 4], [tx, ty] = at(1), ang = Math.atan2(ty - y0, tx - x) + Math.PI / 2;
  g.fillStyle = wood; g.beginPath(); g.moveTo(x - th * 0.62, y0); g.lineTo(tx - th * 0.26, ty); g.lineTo(tx + th * 0.26, ty); g.lineTo(x + th * 0.62, y0); g.fill(); g.fillStyle = 'rgba(28,24,30,0.32)'; g.beginPath(); g.moveTo(x + th * 0.1, y0); g.lineTo(tx + th * 0.06, ty); g.lineTo(tx + th * 0.26, ty); g.lineTo(x + th * 0.62, y0); g.fill();
  if (u > 12) for (let i = 1; i < 7; i++) { const [a, b] = at(i / 7 + rnd(seed, i) * 0.05); g.fillStyle = 'rgba(196,184,160,0.5)'; g.save(); g.translate(a, b); g.rotate(ang); g.fillRect(-th * 0.5, 0, th, Math.max(1, u * 0.07)); g.restore(); }
  const n = q.yards, Y = []; for (let i = 0; i < n; i++) { const t = 0.94 - i * (0.2 + rnd(seed, 20 + i) * 0.05), [a, b] = at(t), L = u * (2.4 + i * 1.15 + rnd(seed, 30 + i) * 1.2), r = ang + (rnd(seed, 40 + i) - 0.5) * (rnd(seed, 50 + i) < 0.2 ? 0.9 : 0.22); Y.push({ a, b, L, r, i }); }
  // 綱（先から 下へ）・帆の のこり
  for (const s of [-1, 1]) { const e = [x + s * u * (3.6 + rnd(seed, 60) * 2), y0]; line(g, [[tx, ty], [(tx + e[0]) / 2 - s * u * 0.25, (ty + e[1]) / 2 + u * 0.4], e], Math.max(0.5, u * 0.035), 'rgba(74,66,62,0.75)'); }
  for (const y of Y) if (rnd(seed, 70 + y.i) < 0.42) { const s = rnd(seed, 80 + y.i) < 0.5 ? -1 : 1, L = y.L * (0.5 + rnd(seed, 81) * 0.45), D = u * (1.2 + rnd(seed, 90 + y.i) * 2.2); g.save(); g.translate(y.a, y.b); g.rotate(y.r); const P = [[s * L * 0.04, 0], [s * L, 0]], N = 9; for (let i = N; i >= 0; i--) P.push([s * L * (0.04 + 0.96 * i / N), D * (0.55 + 0.45 * Math.sin(i * 1.1 + seed) * 0.5 + rnd(seed, 100 + i) * 0.4)]); g.fillStyle = ['#cabfa8', '#b9ae9c', '#d4c9b2', '#a9a196'][(seed + y.i) % 4]; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.fill(); for (let i = 1; i < 5; i++) line(g, [[s * L * i / 5, 0], [s * L * (i / 5 + 0.01), D * 0.3], [s * L * i / 5, D * 0.55]], Math.max(0.5, u * 0.05), 'rgba(96,86,78,0.32)'); g.restore(); }
  for (const y of Y) { g.save(); g.translate(y.a, y.b); g.rotate(y.r); const h = th * 0.4; g.fillStyle = wood; g.beginPath(); g.moveTo(-y.L, -h * 0.35); g.lineTo(0, -h); g.lineTo(y.L, -h * 0.35); g.lineTo(y.L, h * 0.35); g.lineTo(0, h * 0.8); g.lineTo(-y.L, h * 0.35); g.fill(); g.fillStyle = 'rgba(255,240,212,0.26)'; g.fillRect(-y.L, -h * 0.5, y.L * 2, Math.max(0.6, h * 0.35)); g.restore();
    const co = Math.cos(y.r), si = Math.sin(y.r); perch(g, (v) => { const l = (v * 2 - 1) * y.L; return [y.a + co * l, y.b + si * l - h * 0.55, y.r]; }, y.L * 2, u, seed * 13 + y.i * 101, V, W, 0.93); }
  put(g, rnd(seed, 120) < 0.4 ? 'eagle' : rnd(seed, 121) < 0.6 ? 'gull' : 'heron', tx, ty, 0.66 * u, OUT); return [tx, ty];
}
// 1だん ずつ べつの 紙に かいて、空の 色へ 近づけて のせる。足もとは もやに 消える
function forest(g, W, H, V) {
  const F = Math.max(W, H) * 1.0, c = makeCanvas(W, H), q = c.getContext('2d'), out = {};
  [[150, 0.68, 4.2], [108, 0.58, 4.8], [76, 0.46, 5.8], [54, 0.34, 7.2], [37, 0.22, 8.8], [25, 0.12, 10.5], [16.5, 0.05, 12]].forEach(([z, haze, gapM], li) => {
    const u = F / z * 0.98, n = Math.ceil(W / (gapM * u)) + 3; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); let last = null; const list = [];
    for (let i = 0; i < n; i++) { const s = li * 57 + i * 7 + 5, x = V.x + (i - n / 2 + (rnd(s, 1) - 0.5) * 0.9 + 0.25) * gapM * u, off = Math.abs(x - V.x) / W; if (li > 2 && off < [0, 0, 0, 0.05, 0.1, 0.19, 0.31][li]) continue; const rise = (1.5 + rnd(s, 2) * 5.4 + off * 6 - (li > 4 ? 0.4 : 0)) * u * (li < 2 ? 1.15 : 1); list.push({ x, y0: V.y + u * (12 + rnd(s, 3) * 3), y1: V.y - rise, lean: (rnd(s, 4) - 0.5) * (rnd(s, 5) < 0.18 && li < 5 ? 0.8 : li > 4 ? 0.2 : 0.26), u, seed: s, yards: (li > 0 && li < 5 ? 3 : 2) + Math.floor(rnd(s, 6) * 3) }); }
    for (const m of list) { const tip = mast(q, m, V, W); if (last && Math.abs(last[0] - tip[0]) < gapM * u * 2.2) { const a = last, b = tip, sag = u * 2.1, f = (v) => [mix(a[0], b[0], v), mix(a[1], b[1], v) + Math.sin(v * Math.PI) * sag, 0]; line(q, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2], b], Math.max(0.5, u * 0.035), 'rgba(70,62,58,0.8)'); perch(q, f, Math.hypot(a[0] - b[0], a[1] - b[1]), u, m.seed * 3 + 1000, V, W, 0.8, true); } last = tip; }
    if (li === 4) { const m = list.find((e) => e.x > W * 0.06 && e.x < V.x - W * 0.1) || list[0]; if (m) kite(q, m.x + m.lean * (m.y0 - m.y1) * 0.62 + u * 0.9, mix(m.y0, m.y1, 0.62), u); } if (li === 5) { const m = [...list].reverse().find((e) => e.x < W * 0.96 && e.x > V.x + W * 0.1); if (m) hat(q, m.x + m.lean * (m.y0 - m.y1) * 0.5, mix(m.y0, m.y1, 0.5), u); }
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(206,206,200,${haze})`; q.fillRect(0, 0, W, H); const r = q.createRadialGradient(V.x, V.y, 0, V.x, V.y, Math.max(W, H) * 0.34); r.addColorStop(0, `rgba(255,244,218,${0.5 * (1 - haze * 0.6)})`); r.addColorStop(1, 'rgba(255,244,218,0)'); q.fillStyle = r; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-out'; const m = q.createLinearGradient(0, V.y + u * 5, 0, V.y + u * 13); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, 'rgba(0,0,0,1)'); q.fillStyle = m; q.fillRect(0, V.y + u * 5, W, H); q.globalCompositeOperation = 'source-over'; g.drawImage(c, 0, 0);
    const y = V.y + u * 8, b = g.createLinearGradient(0, y - u * 4, 0, y + u * 5); b.addColorStop(0, 'rgba(212,210,202,0)'); b.addColorStop(0.6, `rgba(206,204,197,${0.34 - li * 0.03})`); b.addColorStop(1, 'rgba(190,188,182,0)'); g.fillStyle = b; g.fillRect(0, y - u * 4, W, u * 9);
  });
  return out;
}
function kite(g, x, y, u) { g.save(); g.translate(x, y); g.rotate(0.5); const s = u * 1.25; g.fillStyle = '#b23c2c'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.72, 0); g.lineTo(0, s * 1.15); g.lineTo(-s * 0.72, 0); g.fill(); g.fillStyle = 'rgba(60,10,16,0.3)'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.72, 0); g.lineTo(0, s * 1.15); g.fill(); line(g, [[0, -s], [0, s * 1.15]], u * 0.06, '#5c3028'); line(g, [[-s * 0.72, 0], [s * 0.72, 0]], u * 0.06, '#5c3028'); g.strokeStyle = '#a84434'; g.lineWidth = u * 0.07; g.beginPath(); g.moveTo(0, s * 1.15); g.bezierCurveTo(s * 0.8, s * 1.8, -s * 0.6, s * 2.3, s * 0.3, s * 3.1); g.stroke(); g.restore(); }
function hat(g, x, y, u) { g.save(); g.translate(x, y); g.rotate(-0.2); const s = u * 0.52; blob(g, [[-s * 1.25, 0], [-s * 0.7, -s * 0.24], [s * 0.7, -s * 0.24], [s * 1.25, 0], [s * 0.7, s * 0.26], [-s * 0.7, s * 0.26]], '#264f86'); blob(g, [[-s * 0.66, 0], [-s * 0.62, -s * 0.8], [0, -s * 1.02], [s * 0.62, -s * 0.8], [s * 0.66, 0], [0, s * 0.14]], '#3468ac'); line(g, [[-s * 0.64, -s * 0.12], [0, s * 0.06], [s * 0.64, -s * 0.12]], s * 0.17, '#e4dcc6'); g.restore(); }

// ═════ 手前の 帆げた ═════
const ROW = ['finch', 'finch', 'gull', 'swallow', 'eagle', 'finch', 'mejiro', 'goose', 'goose', 'swallow', 'swallow', 'cloud', 'gull', 'finch', 'mejiro', 'heron', 'crow', 'swallow', 'gull', 'gull', 'finch', 'finch', 'eagle', 'goose', 'swallow', 'cloud', 'gull'];
function front(W, H, V, c) {
  const g = c.getContext('2d'), tall = H > W, px = tall ? W * 0.185 : H * 0.158, y0 = H * (tall ? 0.735 : 0.8), tilt = -0.045, at = (x) => y0 + (x - W / 2) * tilt + Math.sin(x / W * Math.PI) * px * 0.06, th = px * 0.2, info = [];
  // 下の 暗い 帆布と 綱（文字の 窓が 来る 所）
  const D = g.createLinearGradient(0, y0 - px * 0.4, 0, H); D.addColorStop(0, 'rgba(66,62,64,0)'); D.addColorStop(0.5, 'rgba(62,58,62,0.42)'); D.addColorStop(1, 'rgba(44,42,48,0.8)'); g.fillStyle = D; g.fillRect(0, y0 - px * 0.4, W, H);
  const N = 40, S = [[-10, at(0)]]; for (let i = 0; i <= N; i++) S.push([W * i / N, at(W * i / N) + px * 0.05]); for (let i = N; i >= 0; i--) { const v = i / N, hole = Math.sin(v * 9.4 + 1.3) * 0.32 + rnd(i, 501) * 0.24; S.push([W * v, y0 + px * (tall ? 9 : 1.6 + hole)]); }
  g.fillStyle = '#b9ae9a'; g.beginPath(); S.forEach((p) => g.lineTo(...p)); g.fill(); g.save(); g.clip(); for (let i = 0; i < 34; i++) { const x = W * (i + rnd(i, 510) * 0.8) / 34, q = px * (0.05 + rnd(i, 511) * 0.13); const l = g.createLinearGradient(x - q, 0, x + q, 0); l.addColorStop(0, 'rgba(70,64,66,0)'); l.addColorStop(0.5, `rgba(70,64,66,${0.16 + rnd(i, 512) * 0.2})`); l.addColorStop(1, 'rgba(236,226,204,0.12)'); g.fillStyle = l; g.fillRect(x - q, y0 - px, q * 2, px * 5); } for (const v of [0.17, 0.5, 0.83]) { line(g, [[W * v, y0 - px], [W * v + px * 0.06, y0 + px * 3]], px * 0.012, 'rgba(88,78,70,0.7)'); backStitch({ ink: (l, t, c) => line(g, l, px * 0.02, c) }, [[W * v + px * 0.035, y0 - px * 0.1], [W * v + px * 0.095, y0 + px * 3]], 44); } const sh = g.createLinearGradient(0, y0, 0, y0 + px * 2.2); sh.addColorStop(0, 'rgba(40,36,44,0.5)'); sh.addColorStop(0.3, 'rgba(40,36,44,0.12)'); sh.addColorStop(1, 'rgba(40,36,44,0.4)'); g.fillStyle = sh; g.fillRect(0, y0 - px, W, px * 5); g.restore();
  // 帆げた（太い 木）
  const Y = (k) => { g.beginPath(); for (let i = 0; i <= 24; i++) g.lineTo(W * i / 24, at(W * i / 24) + th * k[0]); for (let i = 24; i >= 0; i--) g.lineTo(W * i / 24, at(W * i / 24) + th * k[1]); g.closePath(); }; Y([-0.06, 1]); g.fillStyle = '#5d5047'; g.fill(); Y([-0.06, 0.16]); g.fillStyle = '#c9b797'; g.fill(); Y([0.16, 0.4]); g.fillStyle = '#7d6c5e'; g.fill(); Y([0.76, 1]); g.fillStyle = '#3e3633'; g.fill();
  for (let i = 0; i < 70; i++) { const x = rnd(i, 520) * W, l = px * (0.1 + rnd(i, 521) * 0.6), k = 0.2 + rnd(i, 522) * 0.6; line(g, [[x, at(x) + th * k], [x + l, at(x + l) + th * k]], Math.max(0.6, px * 0.008), rnd(i, 523) < 0.6 ? 'rgba(38,32,32,0.5)' : 'rgba(196,176,146,0.4)'); }
  for (const v of tall ? [0.1, 0.62] : [0.07, 0.36, 0.71, 0.93]) for (let i = 0; i < 6; i++) { const x = W * v + i * px * 0.05; line(g, [[x, at(x) - th * 0.14], [x + px * 0.012, at(x) + th * 0.5], [x, at(x) + th * 1.1]], px * 0.045, i % 2 ? '#a2937a' : '#b8a88c'); line(g, [[x - px * 0.012, at(x) - th * 0.1], [x, at(x) + th * 0.5], [x - px * 0.012, at(x) + th]], px * 0.01, 'rgba(70,58,50,0.7)'); }
  // 鳥: 大きい 鳥の 前に 小さい 鳥は 来ない ように、よこに ならべる
  let x = -px * 0.1, i = tall ? 2 : 0; while (x < W + px * 0.2) { const k = ROW[i % ROW.length], w = KIND[k].w * px * 1.02 + px * (0.015 + rnd(i, 530) * 0.07), t = OUT + (rnd(i, 531) - 0.5) * 0.12; info.push({ k, x: x + w / 2, y: at(x + w / 2) + th * 0.02, px: px * (0.96 + rnd(i, 532) * 0.08), t }); x += w; i++; }
  const movers = info.filter((b) => b.k === 'goose' && b.x > W * 0.1 && b.x < W * 0.9), mv = movers[0] || info[Math.floor(info.length / 2)];
  for (const b of info) { g.save(); g.globalAlpha = 0.34; oval(g, b.x, b.y + th * 0.5, KIND[b.k].w * px * 0.36, th * 0.34, '#241f28'); g.restore(); if (b !== mv) put(g, b.k, b.x, b.y, b.px, b.t); }
  const v = g.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.4, W / 2, H * 0.5, Math.max(W, H) * 0.72); v.addColorStop(0, 'rgba(40,40,56,0)'); v.addColorStop(1, 'rgba(40,40,56,0.26)'); g.fillStyle = v; g.fillRect(0, 0, W, H); return mv;
}

// ═════ 使う 所 ═════  W・H … 紙の ドット。へんじ { base, tick(g, 秒) }
export function paintBirds18(W, H) {
  const tall = H > W, V = { x: W * (tall ? 0.74 : 0.72), y: H * (tall ? 0.4 : 0.44) }, base = makeCanvas(W, H), g = base.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sky(W, H, V), 0, 0, W, H); forest(g, W, H, V); const mv = front(W, H, V, base);
  return { base, mv, V, tick(x, s) {
    // 1羽だけ: 少し 遠くを 見る（むきは 外の まま。ほかの 方は 見ない）
    const u = s % 17, look = sm(4, 5.4, u) - sm(9, 10.6, u), t = mix(mv.t - 0.24, 0.86, look); put(x, mv.k, mv.x, mv.y, mv.px, t);
    // 羽が 1まい、ゆれながら 落ちる
    const f = (s + 13) % 23, d = f / 15; if (d < 1) { const y = H * (0.16 + d * 0.66), sw = Math.sin(f * 1.15), z = mv.px * 0.2; x.save(); x.globalAlpha = sm(0, 0.06, d) * (1 - sm(0.9, 1, d)); x.translate(W * (tall ? 0.3 : 0.4) + sw * W * 0.045 + d * W * 0.05, y - Math.abs(Math.cos(f * 1.15)) * z * 0.6); x.rotate(sw * 0.75 + 0.5); blob(x, [[-z, 0], [-z * 0.3, -z * 0.3], [z * 0.7, -z * 0.24], [z, 0], [z * 0.5, z * 0.2], [-z * 0.4, z * 0.22]], '#f6f1e4'); line(x, [[-z * 1.3, z * 0.05], [0, z * 0.02], [z * 0.86, -z * 0.05]], z * 0.06, '#a89c88'); for (let i = 0; i < 4; i++) line(x, [[-z * 0.3 + i * z * 0.28, 0], [-z * 0.1 + i * z * 0.28, -z * 0.17]], z * 0.03, 'rgba(120,110,100,0.4)'); x.restore(); }
  } };
}
