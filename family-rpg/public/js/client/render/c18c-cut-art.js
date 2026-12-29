// 第6部 第1章 第3幕の 大写し（画面 いっぱいの 絵）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ: (W, H) → { base, tick(g, 秒) }。短い 辺が 100たんい・原点は まん中・大事な 物は まん中の 90たんい
//   c_hari 握りが 指の 形に すりへった、三本の 針（11）・c_massugu → c_hodoku → c_ana 真っ直ぐな ぬい目・ほどく・一針 もどった ぬい目（12）・c_mado0・c_mado 窓の 町（7-3まで・7-4）
import { scene, fine, put, glow, vig, tone, weave, so, mix, sm, cl, rnd, rr, thumbHand, holdHand, THR, IRON, FELT, SAIL } from './c18a-cut-art.js';
import { backStitch } from './c18a-stitch.js';
import { makeCanvas } from './pixel.js';
import { AI } from './c18c-towa-art.js';
import { drawFolk, poseFolk, umbrella } from './c18c-folk-art.js';
import { drawC18b, lantern, ROPE, WOOD } from './c18b-npc-art.js';

const { sin, cos, abs, PI } = Math, TAU = PI * 2;
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const box = (g, f, c) => { g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); };
const full = (g, c) => g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
const pg = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const circ = (x, y, r, n = 18, b = r) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * r, y + sin(i / n * TAU) * b]);
// 画面を よこぎる 長い しわ（crease の 点の 上限に かからない ように、わくの 中だけを ほそく かく）
const across = (K, f, L, ids) => { for (const [ys, w = 1] of L) { const P = ys.map((y, i) => [mix(f.x0 - 6, f.x1 + 15, i / (ys.length - 1)), y]); K.crease(P.map(([x, y]) => [x, y + 1.6]), 1.5 * w, -0.1, ids); K.crease(P, 0.8 * w, -0.24, ids); K.crease(P.map(([x, y]) => [x, y - 1.3]), 0.5 * w, 0.16, ids); } };

// ───── 帆ぬい針（丸い じく・三角の 刃の 先・丸い 頭）─────  x0 … 穴の はし・L 長さ・r じくの 太さ
const DARKI = so(['#2a2e38', '#3e4450', '#565e6a', '#747d88', '#9aa3ab', '#d0d7db'], '#181a22'), POL = so(['#8a939c', '#aab3ba', '#c8d0d4', '#e2e8ea', '#f8fbfb', '#ffffff'], '#3a404c');
function sailNeedle(K, x0, y, L, r, z = 0, cut = 1) {
  const b0 = x0 + L * 0.6, b1 = x0 + L * 0.7, X1 = x0 + L, B = r * 1.42, G = [[x0 + L * 0.2 + z, -0.5, 4.6], [x0 + L * 0.285 + z, -0.5, 4.8], [x0 + L * 0.242 + z, 0.5, 6]]; // にぎる 所（人さし指・中指・親指）
  const e = (x, s) => r * (1 - G.reduce((a, [c, d, w]) => a + (d * s > 0 ? 0.13 * Math.exp(-(((x - c) / w) ** 2)) : 0), 0)), T = [], U = []; for (let x = x0 + 5; x < b0; x += 3) { T.push([x, y - e(x, -1)]); U.unshift([x, y + e(x, 1)]); }
  const id = cut ? K.poly([[x0 - r * 0.5, y], [x0, y - r * 0.8], [x0 + r * 1.2, y - r], ...T, [b0, y - r], [b1, y - B, 1], [mix(b1, X1, 0.55), y - B * 0.62], [X1, y, 1], [mix(b1, X1, 0.55), y + B * 0.62], [b1, y + B, 1], [b0, y + r], ...U, [x0 + r * 1.2, y + r], [x0, y + r * 0.8]], DARKI, { cast: true, n: 'row' }, 2) : 0;
  // 三角の 刃: まん中の すじの 上は 明るく、下は 暗い
  K.poly([[b0 + 2, y], [b1, y - B, 1], [mix(b1, X1, 0.55), y - B * 0.62], [X1, y, 1]], POL, { clip: id, cast: false, ol: 'none', bias: -0.3, n: 'flat' }, 0); K.poly([[b0 + 2, y], [b1, y + B, 1], [mix(b1, X1, 0.55), y + B * 0.62], [X1, y, 1]], DARKI, { clip: id, cast: false, ol: 'none', bias: -0.16, n: 'flat' }, 0); K.ink([[b0 + 2, y], [X1 - 3, y]], 2, '#ffffff', 0);
  for (const q of [-1, 1]) K.ink([[b0 - 1, y + q * r], [b1, y + q * B], [mix(b1, X1, 0.55), y + q * B * 0.62], [X1, y]], r > 2 ? 3 : 2, '#22252e', 0);
  // 穴（ほそ長い）・じくの 光
  K.poly(rr(x0 + r * 0.7, y - r * 0.36, x0 + r * 4.4, y + r * 0.36, r * 0.36), FELT, { cast: false, bias: -0.4, ol: 'soft' }, 0);
  K.ink([[x0 + L * 0.35, y - r * 0.5], [b0 - 2, y - r * 0.5]], 2, '#d8dfe3', 0); K.ink([[x0 + r * 5, y - r * 0.5], [x0 + L * 0.15, y - r * 0.5]], 2, '#b4bcc3', 0);
  // 指の あたる 所だけ、黒い さびどめが はげて、角が 丸く、つやが 出て いる
  for (const [c, d, w] of G) { const cy = y + d * r * 0.9; K.poly(circ(c, cy, w, 18, r * 0.5), POL, { clip: id, cast: false, ol: 'none', bias: -0.3 }, 0); K.poly(circ(c, cy, w * 0.76, 18, r * 0.36), POL, { clip: id, cast: false, ol: 'none', bias: 0.1 }, 0); K.ink([[c - w * 0.4, cy - r * 0.08], [c + w * 0.3, cy - r * 0.08]], 2, '#ffffff', 0); }
  return id;
}
// 手の かげ（布に 落ちる だけ。手は かかない）: 人さし指と 親指の 2本が 向き合う 形を、少しずつ ずらして うすく かさねる。原点は 2本の 指先の 間
const handShade = () => {
  const a = makeCanvas(480, 480), g = a.getContext('2d'); g.setTransform(4, 0, 0, 4, 120, 160); g.fillStyle = g.strokeStyle = '#3c3450'; g.lineCap = g.lineJoin = 'round';
  const L = (w, ...P) => { g.lineWidth = w; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.stroke(); };
  L(7.4, [2, -11], [16, -19], [32, -10]); L(9.4, [16, -19], [32, -10], [40, 6]); L(8.4, [3, 9], [17, 15], [34, 18]); L(10.6, [17, 15], [34, 18]); L(26, [42, 8], [48, 18]); L(23, [48, 18], [96, 80]);
  const b = makeCanvas(480, 480), q = b.getContext('2d'); q.globalAlpha = 0.014; for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) { const t = (i + r * 0.5) / 8 * TAU, d = r * 3.4; q.drawImage(a, cos(t) * d, sin(t) * d); } return b;
};
const shade = (g, c, x, y, k = 1) => { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(c, x - 30 * k, y - 40 * k, 120 * k, 120 * k); g.restore(); };

// ═════ 一針（12）═════  massugu → hodoku → ana の 順
//   massugu 古い もどる ぬい目の となりに、真っ直ぐな 線が のびて 行く（10秒で 8針。その あと 止まる）
//   hodoku 真っ直ぐな 線を、先から 一針ずつ ほどく（8秒。小さな 穴だけ のこる）・ana 穴の 列と、一針だけ もどった ぬい目（布が 一度だけ 息を する）
const LS = 11.6; // もどる 針の 長さ
function nuime(W, H, mode) {
  return scene(W, H, (f) => {
    const X8 = f.wide ? -50 : -43, P8 = f.wide ? 13 : 9.4, A = -0.07, y0 = -15, y1 = 12, st = fine(f.w, f.h, (K) => {
      const T = K.sub(0, 0, A), lo = T.poly([[-150, -20], [150, -20], [150, 160], [-150, 160]], SAIL, { n: [-0.08, -0.16], cast: true }, 0);
      weave(T, lo, -124, y0 + 5, 126, 126, 0, 2.6);
      const e = []; for (let x = 150; x >= -150; x -= 10) e.push([x, y0 + 3.4 + sin(x * 0.11) * 0.4]);
      const up = T.poly([[-150, -160], [150, -160], ...e], SAIL, { n: [-0.16, -0.3], bias: 0.05, cast: true }, 2); weave(T, up, -124, -126, 126, y0 + 2, 0, 2.6);
      across(T, f, [[[-45, -39, -48, -42], 1.1], [[-72, -64, -76]]], [up]); across(T, f, [[[46, 52, 45, 50], 1.1], [[84, 78, 88]]], [lo]);
      const n = f.wide ? 22 : 11, x1 = f.wide ? 126 : 62; backStitch(T, [[x1 - n * LS, y0 + 0.2], [x1 - n * LS * 0.5, y0 - 0.1], [x1, y0]], n, { big: 3.1, m: THR, pucker: 1 });
      for (let i = 0; i < n; i++) { const x = x1 - i * LS; T.crease([[x - 1.6, y0 - 3.4], [x - 2.6, y0 - 8.4 - rnd(i, 1) * 3]], 1.1, -0.26, [up]); T.crease([[x - 0.2, y0 - 3.6], [x - 0.8, y0 - 8 - rnd(i, 2) * 3]], 0.7, 0.16, [up]); T.crease([[x - 1.2, y0 + 4], [x - 2, y0 + 9 + rnd(i, 3) * 2]], 0.9, -0.24); }
      if (mode !== 'massugu') for (let i = 0; i < 8; i++) for (const d of [0, P8 * 0.72]) { const x = X8 + i * P8 + d; T.dot(x, y1, 0.95, 0.75, '#4a4650'); T.crease([[x - 1.4, y1 + 1], [x, y1 + 1.4], [x + 1.4, y1 + 1]], 0.4, 0.2); }
      if (mode === 'ana') backStitch(T, [[X8 - LS * 0.2, y1], [X8 + LS * 0.8, y1]], 1, { big: 3.1, m: THR, pucker: 1 });
    }), work = mode !== 'ana', sh = work && handShade(), na = f.wide ? 0.44 : 1.08, sp = work && fine(24, 12, (K) => straight(K, -P8 * 0.36, P8 * 0.36, 0)), nd = work && fine(60, 14, (K) => sailNeedle(K, -22, 0, 44, 1.15));
    const dawn = (g) => { g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.6, f.y0, f.x1 * 0.7, f.y1, [0, '#fff0d2'], [0.42, '#f2d4b4'], [1, '#8088ac'])); g.restore(); vig(g, f, '26,24,48', 0.5); };
    const part = (g, xa, w) => { if (w < 0.3) return; g.save(); g.beginPath(); g.rect(xa - 2, y1 - 6, w + 2, 12); g.clip(); put(g, sp, xa + P8 * 0.36, y1); g.restore(); };
    return { paint(g) { full(g, st); },
      tick(g, s) {
        g.save(); g.rotate(A); const v = mode === 'massugu' ? cl(s / 10) * 8 : mode === 'hodoku' ? 8 - cl(s / 8) * 8 : 0, k = Math.floor(v), u = v - k, xa = X8 + k * P8; for (let i = 0; i < k; i++) put(g, sp, X8 + i * P8 + P8 * 0.36, y1);
        if (mode === 'massugu') { // すっ。次へ。— 針は 前へ しか 行かない
          const q = k >= 8 ? 1 : sm(0, 0.8, u), len = P8 * 0.72 * q; if (k < 8) part(g, xa, len);
          const xe = k >= 8 ? X8 + 7 * P8 + P8 * 0.72 : xa + len, X = xe + 7, Y = y1 + 8 - sin(q * PI) * 3 * (k < 8 ? 1 : 0); line(g, [[xe, y1], [xe + 1.4, Y - 1], [X - 0.6, Y]]); shade(g, sh, X + cos(na) * 17, Y + sin(na) * 17 + 6, 0.8); put(g, nd, X + cos(na) * 21, Y + sin(na) * 21, na);
        } else if (mode === 'hodoku' && v > 0) { part(g, xa, P8 * 0.72 * u); const X = xa + P8 * 0.72 * u, h = sin((1 - u) * PI) * 5; shade(g, sh, X + 21, y1 - 1 - h * 0.7, 0.8); line(g, [[X, y1], [X + 4, y1 - 4 - h], [X + 13, y1 + 1 - h], [X + 21, y1 + 9]]); put(g, nd, X + 20, y1 - 5 - h * 0.7, PI - 0.4); }
        g.restore();
        if (mode === 'ana') { const u2 = cl((s - 1.4) / 2.4); g.save(); g.globalCompositeOperation = 'screen'; glow(g, mix(f.x0, f.x1, u2), 10, 60, '255,240,206', 0.3 * sin(u2 * PI), 90); g.restore(); }
        dawn(g);
      } };
  });
}
const straight = (T, a, b, y) => { T.tube([[a, y], [mix(a, b, 0.5), y - 0.4], [b, y]], [1.35, 1.6, 1.35], THR, { cast: true, ol: 'soft' }); const n = Math.round((b - a) / 2.6); for (let i = 1; i < n; i++) { const x = mix(a, b, i / n); T.ink([[x - 0.9, y + 1], [x + 0.6, y - 1.4]], 2, '#2e4864', 0); } };
const line = (g, P) => { for (const [c, w] of [['#1c2c44', 1.9], ['#5c80a2', 1.1]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...P[0]); if (P.length === 3) g.quadraticCurveTo(...P[1], ...P[2]); else g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); } };

// ═════ 三本の 針（11）═════
const NEED = [[-64, -13.6, 126, 2.5, 0], [-66, 0, 131, 2.75, 1], [-62, 13.4, 122, 2.45, 0]], NA = (f) => (f.wide ? -0.4 : -1.02);
const CROSS = [[[-44, -47, -41, -48, -42], 1.2], [[44, 40, 48, 43, 50], 1.2], [[-84, -78, -88]], [[82, 90, 84]]];
function hari(W, H) {
  return scene(W, H, (f) => {
    const a = NA(f), st = fine(f.w, f.h, (K0) => {
      const c = K0.poly([[-160, -160], [160, -160], [160, 160], [-160, 160]], SAIL, { n: [-0.1, -0.2], bias: -0.1 }, 0); weave(K0, c, f.x0 - 4, f.y0 - 4, f.x1 + 4, f.y1 + 4, 0, 2.8); across(K0, f, CROSS, [c]);
      const K = K0.sub(0, 0, a); for (const n of NEED) sailNeedle(K, ...n);
      // まん中の 1本の 穴に、あいぞめの 糸が のこって いる
      K.tube([[-58, 0.3], [-64, 4], [-71, 3], [-76, 7.4], [-84, 6]], [0.8, 0.8, 0.8, 0.7, 0.4], THR, { cast: true, ol: 'soft' }); K.tube([[-58, 0], [-65, -3.4], [-73, -2.6], [-79, -5]], [0.8, 0.8, 0.7, 0.4], THR, { cast: true, ol: 'soft' });
    });
    return { paint(g) { full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.5, f.y0, f.x1 * 0.6, f.y1, [0, '#ffeccc'], [0.5, '#ead0ba'], [1, '#8088ac'])); g.restore(); vig(g, f, '24,22,46', 0.5); },
      tick(g, s) { const u = (s % 7) / 2.6; g.save(); g.rotate(a); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const [x, y, L] = NEED[i]; glow(g, x + L * 0.24, y, 15, '255,240,210', 0.42 + 0.06 * sin(s * 1.1 + i), 4.6); if (u < 1) { const t = cl(u * 1.24 - i * 0.1), q = sin(t * PI); if (q > 0) glow(g, mix(x, x + L, t), y - 0.6, 11, '255,250,236', 0.75 * q, 2.6); } } g.restore(); } };
  });
}

// ═════ 全部 開いた 窓（7-4）═════  帆の 下の 3段の 町。手前が 窓の 家。家という 家の 窓が、指 2本分 だけ 開いて、細い 灯が もれる。人は 見えない
//   mado 全部 開いて いる・mado0 その 前（窓の 家だけ 指 2本分。ほかは しまって いて、灯も もれない）
const PLK = so(['#4a3028', '#664638', '#866048', '#a67e5e', '#c8a07a', '#eccca0'], '#241618'), HUL = so(['#3c2c30', '#54403f', '#705750', '#8e7264', '#ae927e', '#d6bea4'], '#1f1519'), ROF = so(['#5a4238', '#765a48', '#94755c', '#b29274', '#d0b292', '#f0d8b6'], '#2a1c1c'), RP = so(['#5c4a34', '#7a6444', '#9a8258', '#b8a074', '#d6c098', '#f2e4c0'], '#2a2018'), INS = so(['#e89c4c', '#f4b45c', '#fccc78', '#ffe09c', '#fff0c4', '#fffbe8'], '#6a3c20');
const planks = (K, id, x0, x1, y0, y1, n) => { for (let i = 1; i < n; i++) { const y = mix(y0, y1, i / n); K.crease([[x0, y], [(x0 + x1) / 2, y + 0.8], [x1, y]], 0.7, -0.4, [id]); for (let j = 0; j < 4; j++) { const x = mix(x0, x1, rnd(i, j + y0)); K.crease([[x, y + 1.2], [x + 4, y + 1.3]], 0.4, 0.14, [id]); } } };
const rope2 = (K, a, b, r = 0.8) => K.tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], r, RP, { cast: false });
const pulley = (K, x, y, r = 3) => { K.ball(x, y, r, r, PLK, { cast: true }); K.ball(x, y, r * 0.42, r * 0.42, IRON, { cast: false }); K.crease([[x - r * 0.7, y], [x, y - r * 0.7], [x + r * 0.7, y]], 0.5, -0.3); };
// ほかの 家: t 0 船室・1 たる・2 ひっくり返した 小舟。窓の 戸は 2枚。すき間は HW（家の 形ごと [x, y, はば/2, 高さ/2, 丸い]）の まん中に、あとから 灯で かく
const HW = [[[-6, 1.6, 3.2, 3.8, 0], [6, 1.6, 3.2, 3.8, 0]], [[0, -1.6, 4.2, 4.2, 1]], [[-6, 2.6, 3.2, 3.8, 0], [6, 2.6, 3.2, 3.8, 0], [0, -10, 2.2, 2.2, 1]]];
function shutHouse(K, x, y, k, t) {
  const T = K.sub(x, y, 0, k); rope2(T, [-9, -14], [-7, -34], 0.6); rope2(T, [9, -14], [7, -34], 0.6);
  if (t === 1) { const b = T.poly([[-9, -13], [9, -13], [12, 0], [9, 14], [-9, 14], [-12, 0]], HUL, { sph: [-4, -2, 16, 18], cast: true }, 5); for (const q of [-7, 7]) T.crease([[q * 0.8, -13], [q * 1.2, 0], [q * 0.8, 14]], 0.7, -0.36, [b]); for (const q of [-9, 8.6]) T.tube([[-10.6, q], [0, q + 1], [10.6, q]], 0.8, IRON, { cast: false }); }
  else { const b = T.poly(t ? [[-13, -6], [13, -6], [12, 12], [-12, 12]] : [[-13, -8], [13, -8], [12.4, 9], [8, 14], [-8, 14], [-12.4, 9]], HUL, { n: [-0.1, -0.1], cast: true }, t ? 0 : 2); planks(T, b, -12.6, 12.6, -7, 13, 5); T.poly(t ? [[-16, -4, 1], [-12, -13], [0, -17], [12, -13], [16, -4, 1]] : [[-15.6, -6, 1], [-11, -14], [11, -14], [15.6, -6, 1]], ROF, { cast: true }, t ? 4 : 0); }
  for (const [a, b, w, h, rd] of HW[t]) { if (rd) { T.ball(a, b, w + 1.1, w + 1.1, PLK, { cast: true, bias: 0.1 }); T.ball(a, b, w, w, HUL, { cast: false, bias: -0.1 }); } else { T.poly([[a - w - 1, b - h - 1], [a + w + 1, b - h - 1], [a + w + 1, b + h + 1], [a - w - 1, b + h + 1]], PLK, { cast: true, bias: 0.1 }, 0); T.poly([[a - w, b - h], [a + w, b - h], [a + w, b + h], [a - w, b + h]], HUL, { cast: false, bias: 0.06 }, 0); for (const q of [-2.2, 0, 2.2]) T.ink([[a - w, b + q], [a + w, b + q]], 2, '#3a2826', 0); } T.ink([[a, b - h], [a, b + h]], 3, '#241618', 0); }
}
// 3つの 段（板の 道）。段ごとに 家の 列。手前ほど 大きい。窓の 家の うしろは あける
const TIER = [[-33, 0.5, 19.5, 3], [-7, 0.64, 25, 11], [29, 0.86, 33, 7]];
const town = (f) => { const o = [], rows = [...TIER]; if (f.tall) rows.unshift([-88, 0.36, 15, 5], [-60, 0.42, 17, 8]); if (f.tall) rows.push([72, 1.05, 40, 20], [112, 1.2, 46, 0]); rows.forEach(([y, k, d, z], r) => { for (let i = -7; i <= 7; i++) { const x = i * d + z - d / 2 + (rnd(i + 20, r) - 0.5) * d * 0.2; if (x < f.x0 - 20 || x > f.x1 + 20) continue; if (y > -20 && y < 52 && abs(x - HX) < 27 + k * 14) continue; o.push([x, y + (rnd(i + 9, r + 3) - 0.5) * 7 * k, k, Math.floor(rnd(i + 4, r + 5) * 3)]); } }); return o; };
const HX = 0, HY = 17, HK = 0.94; // 手前の 窓の 家
const gapOf = 0.62; // すき間の 半分（たんい × 家の 大きさ）。どの 家も おなじ 開き方
// 窓 [x, y, はば/2, 高さ/2, 丸い]
const WIN = [[-12, -3, 7.4, 7.8, 0], [12, -3, 7.4, 7.8, 0], [0, -22.4, 4.4, 4.4, 1], [-10, 18, 3.6, 3.6, 1], [10, 18, 3.6, 3.6, 1]];
function openHouse(K) {
  for (const d of [-1, 1]) { rope2(K, [d * 21, -14], [d * 6, -47], 0.9); rope2(K, [d * 6, -47], [d * 7, -152], 0.9); } rope2(K, [0, -28], [0, -47], 0.7); K.tube([[-9, -47], [9, -47]], 1.7, PLK, { cast: true }); pulley(K, -6, -47, 3.1); pulley(K, 6, -47, 3.1); rope2(K, [23, 12], [27, 130], 0.7);
  const hu = K.poly([[-27, 9], [27, 9], [23.4, 21], [13, 28.6], [-13, 28.6], [-23.4, 21]], HUL, { sph: [-8, 8, 36, 26] }, 3); planks(K, hu, -25, 25, 9, 29, 5); K.tube([[-27.6, 9.4], [0, 10.4], [27.6, 9.4]], 1.3, PLK, { cast: true });
  const w = K.poly([[-24, -16], [24, -16], [25, 9], [-25, 9]], PLK, { cast: false, n: [-0.1, -0.16] }, 0); planks(K, w, -24, 24, -16, 9, 6); for (const x of [-22.8, 0, 22.8]) K.tube([[x, -15], [x * 1.03, 9]], 1.2, PLK, { cast: true, bias: 0.06 });
  const r = K.poly([[-30, -13.4, 1], [-25, -22], [-13, -29.6], [0, -32], [13, -29.6], [25, -22], [30, -13.4, 1], [0, -15.4]], ROF, { cast: true, sph: [-9, -22, 34, 22] }, 4); for (const q of [-1, 1]) { K.crease([[q * 26, -17], [q * 14, -24], [0, -26.4]], 0.7, -0.34, [r]); K.crease([[q * 20, -15.4], [q * 11, -18.6], [q * 6, -19.6]], 0.7, -0.34, [r]); } K.tube([[0, -33.4], [0, -30]], 1.2, PLK);
  for (const [x, y, a, b, c] of WIN) {
    if (c) { K.ball(x, y, a + 1.7, a + 1.7, PLK, { cast: true, bias: 0.1 }); K.ball(x, y, a, a, HUL, { cast: false, bias: 0.04 }); K.ink([[x, y - a], [x, y + a]], 4, '#241618', 0); K.crease([[x - a * 0.7, y - a * 0.3], [x - a * 0.2, y - a * 0.75]], 0.7, 0.3); continue; }
    K.poly([[x - a - 1.4, y - b - 1.4], [x + a + 1.4, y - b - 1.4], [x + a + 1.4, y + b + 1.4], [x - a - 1.4, y + b + 1.4]], PLK, { cast: true, bias: 0.14 }, 0); K.poly([[x - a, y - b], [x + a, y - b], [x + a, y + b], [x - a, y + b]], INS, { cast: false, n: 'flat', bias: 0.2 }, 0);
    for (const d of [-1, 1]) { const g = gapOf / HK + 0.1, s = K.poly([[x + d * a, y - b], [x + d * g, y - b - 0.5], [x + d * g, y + b + 0.5], [x + d * a, y + b]], PLK, { cast: true, bias: d < 0 ? 0.04 : -0.12 }, 0); for (let i = 1; i < 7; i++) { const q = mix(y - b, y + b, i / 7); K.crease([[x + d * (a - 0.8), q], [x + d * (g + 0.9), q]], 0.6, -0.36, [s]); } K.ball(x + d * (g + 1.5), y + 1, 0.55, 0.7, IRON, { cast: false }); }
    K.poly([[x - a - 2.4, y + b + 0.4], [x + a + 2.4, y + b + 0.4], [x + a + 2, y + b + 2.6], [x - a - 2, y + b + 2.6]], ROF, { cast: true, bias: 0.12 }, 0);
  }
}
function mado(W, H, all) {
  return scene(W, H, (f) => {
    const HS = town(f), rowsY = [...new Set(HS.map((h) => h[2]))], bg = fine(f.w, f.h, (K) => {
      for (const k of rowsY) { // 段ごとに: 綱 → 板の 道 → 家
        const L = HS.filter((h) => h[2] === k), y = (f.tall ? [[-88, 0.36], [-60, 0.42], ...TIER, [72, 1.05], [112, 1.2]] : TIER).find((t) => t[1] === k)[0] + 17 * k; for (const [x, yy] of L) for (const d of [-1, 1]) rope2(K, [x + d * 6.6 * k, yy - 30 * k], [x + d * 5 * k, yy - 200], 0.42 * k + 0.1);
        const b = K.tube([[f.x0 - 8, y - 1.4 * k], [0, y + 1.6 * k], [f.x1 + 8, y - 1.4 * k]], 1.7 * k, PLK, { cast: true, bias: -0.1 }); void b; K.tube([[f.x0 - 8, y - 7 * k], [0, y - 4 * k], [f.x1 + 8, y - 7 * k]], 0.4 * k + 0.1, RP, { cast: false }); for (const [x, yy, kk, t] of L) shutHouse(K, x, yy, kk, t); }
    }), me = fine(70, 304, openHouse);
    // すき間の 灯。k … 家の 大きさ
    const slit = (g, x, y, h, k, q = 1) => { g.fillStyle = `rgba(255,196,104,${q})`; g.fillRect(x - gapOf * k, y - h, gapOf * 2 * k, h * 2); g.fillStyle = `rgba(255,240,196,${q})`; g.fillRect(x - gapOf * 0.45 * k, y - h * 0.94, gapOf * 0.9 * k, h * 1.88); };
    const leak = (g, x, y, h, k, q = 1) => { glow(g, x, y, 9 * k, '255,160,70', 0.56 * q, 12 * k); glow(g, x, y, 3 * k, '255,214,140', 0.75 * q, h * 1.6); pg(g, [[x - gapOf * k, y], [x + gapOf * k, y], [x + 5 * k, y + h + 15 * k], [x - 5 * k, y + h + 15 * k]], lin(g, 0, y, 0, y + h + 15 * k, [0, `rgba(255,206,130,${0.46 * q})`], [1, 'rgba(255,180,100,0)'])); };
    const mine = (g, fn, q) => WIN.forEach(([x, y, a, b, c]) => fn(g, HX + x * HK, HY + y * HK, (c ? a * 0.86 : b) * HK, HK, q));
    return {
      paint(g) {
        // 帆の 空: 布の 丸みと、つぎ目の 線
        box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#b07a52'], [0.34, '#cc8850'], [0.62, '#a0603e'], [1, '#4a2c34']));
        const seam = (P, w, a) => { g.save(); g.lineCap = 'round'; for (const [c, d, W2] of [['rgba(50,30,34,', 0.5, w], ['rgba(236,190,140,', -0.5, w * 0.5]]) { g.strokeStyle = `${c}${a})`; g.lineWidth = W2 * 1.3; g.beginPath(); g.moveTo(P[0], P[1] + d); g.bezierCurveTo(P[2], P[3] + d, P[4], P[5] + d, P[6], P[7] + d); g.stroke(); } g.restore(); };
        const v = f.y0 + 50; for (const P of [[-130, -30, -60, -64, 40, -40, 130, -66], [-130, -70, -40, -50, 20, -96, 130, -92], [-60, f.y0, -40, v - 34, -66, v - 10, -52, v + 30], [40, f.y0, 66, v - 24, 30, v, 60, v + 30], [-130, -110, 0, -84, 60, -128, 130, -112]]) seam(P, 1.1, 0.7);
        for (let i = 0; i < 40; i++) { const x = mix(f.x0, f.x1, rnd(i, 1)), y = mix(f.y0, 0, rnd(i, 2)); glow(g, x, y, 14 + rnd(i, 3) * 16, rnd(i, 4) < 0.5 ? '60,36,36' : '200,140,96', 0.1); }
        full(g, bg); tone(g, f, 'rgba(170,122,124,1)', 'multiply');
        if (all) { for (const [x, y, k, t] of HS) for (const [a, b, , h, c] of HW[t]) slit(g, x + a * k, y + b * k, h * k * (c ? 0.84 : 1), k); g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, k, t] of HS) for (const [a, b, , h] of HW[t]) leak(g, x + a * k, y + b * k, h * k, k); g.restore(); }
        g.save(); g.globalCompositeOperation = 'multiply'; glow(g, HX, HY + 4, 62, '60,34,40', 0.6, 52); g.restore();
        put(g, me, HX, HY, 0, HK); mine(g, slit); g.save(); g.globalCompositeOperation = 'screen'; mine(g, leak, 1.1); g.restore(); vig(g, f, '22,12,28', 0.58, 0.62);
      },
      // 何も 動かない。3.4びょうに 1度だけ、窓の 家の 左の 窓の うすい 布が、すき間から 少し ゆれて 出る
      tick(g, s) { const u = sm(3.4, 4.6, s) * (1 - sm(5.4, 7, s)), [x, y, , b] = WIN[0], X = HX + x * HK, Y = HY + y * HK, h = b * HK; if (u <= 0) return; g.save(); g.fillStyle = 'rgba(255,236,196,0.95)'; g.strokeStyle = 'rgba(96,60,44,0.8)'; g.lineWidth = 0.4; g.beginPath(); g.moveTo(X - 0.5, Y - h * 0.8); g.quadraticCurveTo(X - 1.4 * u, Y - h * 0.2, X - (3.4 + 0.5 * sin(s * 3)) * u - 0.5, Y + h * 0.5); g.quadraticCurveTo(X - 1.6 * u, Y + h * 0.42, X + 0.5, Y + h * 0.7); g.lineTo(X + 0.5, Y - h * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); },
    };
  });
}

// ═════ 桟橋の 全員（5-7）═════  2幕の b_pier と おなじ 向き（町の ほうから 見る。海は 向こう。船は 一せきも ない）。全員が 海に 背を 向けて、こちらを 見る
const PIERW = so(['#42424c', '#585860', '#727078', '#8e8a8a', '#aea6a0', '#d4ccc2'], '#262630');
// [人, 形, x, y, 大きさ, 気もち, 旗や つえは 2幕の 絵]
const ALLW = [
  ['kasago', '', -44.6, 5, 0.5, 'nayamu'], ['inada', '!kata', -57, 4.4, 0.5, '', 0.7], ['bungo', '!bou', -31, 4, 0.5, 'warau'], ['gamon', 'mochi', -15, 5, 0.5, 'warau'], ['yonaga', 'mochi', 13.6, 4.4, 0.5], ['kanna', '', 28, 5, 0.52], ['ude', '', 52, 4, 0.54],
  ['sawara', '', -66, 24, 0.66], ['*nakama', '', -51, 25, 0.66, 'warau'], ['*chichi', 'tsue', -34, 24, 0.66, 'warau'], ['haze', '', -18, 25, 0.66, 'warau'], ['marina', '', 0, 24, 0.7], ['*haha', '', 22, 24, 0.66, 'warau'], ['*ko', 'furu', 38, 26, 0.68, 'warau'], ['kozue', '', 62, 25, 0.66], ['shigure', '!muki', 75, 25.6, 0.66, 'warau', -1],
  ['taizo', 'mochi', -64, 47, 0.84], ['oyaji', '!kaga', -42, 47, 0.84, 'warau'], ['bento', '!muki_te', 21, 47, 0.84, 'warau', 1], ['yohei', '!muki_mochi', 41, 47.4, 0.84, 'warau', -1],
], ALLT = [
  ['kasago', '', -18.6, -17, 0.42, 'nayamu'], ['inada', '!kata', -29, -17.6, 0.42, '', 0.7], ['bungo', '!bou', -6, -18, 0.42, 'warau'], ['kanna', '', 8, -17, 0.44], ['ude', '', 29, -17, 0.44],
  ['sawara', '', -36, 4, 0.54], ['*nakama', '', -22, 5, 0.54, 'warau'], ['*chichi', 'tsue', -6, 4, 0.54, 'warau'], ['haze', '', 9, 5, 0.54, 'warau'], ['kozue', '', 24, 4, 0.54], ['shigure', '!muki', 35, 4.6, 0.54, 'warau', -1],
  ['gamon', 'mochi', -36, 28, 0.66, 'warau'], ['yonaga', 'mochi', -20, 28, 0.66], ['marina', '', 1, 27, 0.7], ['*haha', '', 22, 28, 0.66, 'warau'], ['*ko', 'furu', 34, 30, 0.68, 'warau'],
  ['taizo', 'mochi', -35, 58, 0.84], ['oyaji', '!kaga', -14, 58, 0.84, 'warau'], ['bento', '!muki_te', 12, 58, 0.84, 'warau', 1], ['yohei', '!muki_mochi', 32, 58.4, 0.84, 'warau', -1],
];
function sanbashi(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, HY = wide ? -16 : -36, yT = wide ? -5 : -27, yB = f.y1, h0 = wide ? 62 : 30, h1 = wide ? 116 : 66, half = (y) => mix(h0, h1, (y - yT) / (yB - yT)), row = (i, n) => mix(yT, yB + 6, (i / n) ** 1.5), N = wide ? 13 : 20, L = wide ? ALLW : ALLT;
    const st = fine(f.w, f.h, (K) => {
      for (let i = 0; i < N; i++) { const a = row(i, N), b = row(i + 1, N), j = (rnd(i, 1) - 0.5) * 2, c = K.poly([[-half(a) - j, a], [half(a) + j, a], [half(b) + j, b - 0.4], [-half(b) - j, b - 0.4]], PIERW, { n: [0, -0.24], bias: (rnd(i, 2) - 0.5) * 0.2, cast: false, ol: b - a > 2 ? 'line' : 'soft' }, 0); for (let q = 0; q < 6 && b - a > 2.4; q++) { const x = (rnd(i, 10 + q) - 0.5) * 1.8 * half(a), y = mix(a, b, 0.25 + rnd(i, 20 + q) * 0.5), l = 8 + rnd(i, 30 + q) * 14; K.crease([[x, y], [x + l * 0.5, y + 0.3], [x + l, y]], 0.5, q % 3 ? -0.2 : 0.14, [c]); } }
    });
    // 1人ずつの 絵 → 光は 後ろ（海）から: 体の 前は 暗く 青く、頭と かたの ふちに 暖かい 線。奥の 人ほど 海の 空気の 色。かげは こちらへ 長く うすく
    const sil = (c, col) => { const m = makeCanvas(c.width, c.height), g = m.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col(g); g.fillRect(0, 0, c.width, c.height); return m; };
    const lit = (c, haze) => { const w = c.width, h = c.height, m = makeCanvas(w, h), g = m.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#aab0d6'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(70,84,140,0.1)'; g.fillRect(0, 0, w, h); if (haze) { g.fillStyle = `rgba(196,186,190,${haze})`; g.fillRect(0, 0, w, h); }
      for (const [dx, dy, a] of [[0, 5, 0.3], [2, 1, 0.7], [-2, 1, 0.7], [0, 2, 1]]) { const r = makeCanvas(w, h), q = r.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(c, dx, dy); q.globalCompositeOperation = 'source-in'; q.fillStyle = lin(q, 0, h * 0.1, 0, h * 0.74, [0, `rgba(255,226,168,${a})`], [0.5, `rgba(255,204,140,${a * 0.8})`], [1, 'rgba(255,190,130,0)']); q.fillRect(0, 0, w, h); g.drawImage(r, 0, 0); } return m; };
    const one = (w, h, k, x, y, haze, fn, sh = 1) => ({ c: fine(w * k, h * k, (K) => fn(K.sub(0, h * k / 2 - 3 * k, 0, k))), x, y, k, h, haze, sh }), far = (y) => 0.34 * cl((mix(yT, yB, wide ? 0.86 : 0.7) - y) / (mix(yT, yB, wide ? 0.86 : 0.7) - yT)), all = [], kui = [];
    for (const y of [yT + 1, mix(yT, yB, 0.24), mix(yT, yB, 0.62)]) for (const d of [-1, 1]) { const k = mix(0.3, 0.8, (y - yT) / (yB - yT)); kui.push(one(16, 70, k, d * (half(y) + 2 * k), y + 40 * k, far(y), (T) => { T.poly([[-5, -62], [5, -62], [5, 0], [-5, 0]], PIERW, { n: 'row', bias: -0.12 }, 0); T.ball(0, -62, 5, 2, PIERW, { bias: 0.12, cast: false }); for (const q of [54, 51]) T.tube([[-5.2, -q], [0, 1.4 - q], [5.2, -q]], 1.5, ROPE, { cast: false }); }, 0)); } // くい
    { const [x, y, k] = wide ? [40.4, 5.4, 0.52] : [18.6, -16, 0.44]; all.push(one(26, 50, k, x, y, far(y), (T) => { T.poly([[-9, -42], [9, -42], [9, 0], [-9, 0]], WOOD, { cast: true, bias: -0.24, n: 'flat' }, 0); for (const q of [-42, -28, -14, 0]) T.poly([[-10, q - 1.6], [10, q - 1.6], [10, q + 0.8], [-10, q + 0.8]], WOOD, { cast: true }, 0); for (const d of [-1, 1]) T.poly([[d * 8.4, -43], [d * 10.6, -43], [d * 10.6, 1], [d * 8.4, 1]], WOOD, { cast: true, bias: d * -0.06 }, 0); })); } // カンナの 大きな たな（2人の 間）
    for (const [who, act, x, y, k, mood = '', turn = 0] of L) { if (who === 'shigure') all.push(one(52, 72, k, x - 10 * k, y, far(y), (T) => umbrella(T, 0, -33, -0.03, 1.22), 0.7)); all.push(one(who === '*ko' ? 58 : 50, 66, k, x, y, far(y), (T) => { if (who[0] === '*') drawC18b(T, who.slice(1), act, 'down', 0, { mood }); else if (act[0] === '!') poseFolk(T, who, act.slice(1), { mood, turn, look: [turn * 0.5, 0], nohat: act === '!bou' }); else drawFolk(T, who, act, 'down', 0, { mood }); })); }
    { const [x, y, k] = wide ? [-10, 49, 0.8] : [-1, 78, 0.84]; all.push(one(38, 24, k, x, y, 0, (T) => { T.poly([[-15, -13], [15, -13], [15, 0], [-15, 0]], WOOD, { cast: true }, 0); for (const q of [-8.6, -4.3]) T.crease([[-14.6, q], [14.6, q]], 0.7, -0.34); for (const d of [-1, 1]) T.poly([[d * 12, -13], [d * 15, -13], [d * 15, 0], [d * 12, 0]], WOOD, { cast: false, bias: 0.12 }, 0); T.poly([[-15.6, -15.4], [15.6, -15.4], [16.4, -12.4], [-16.4, -12.4]], WOOD, { cast: true, bias: 0.16 }, 0); for (const a of [-11, -5.4, 0.4, 6, 11.4]) T.ink([[a - 1.9, -14], [a, -14.7], [a + 1.9, -14], [a, -13.3], [a - 1.9, -14]], 2, '#5a3c2c', 0); })); } // 木箱。茶わんは 一つも 余って いない（丸い ぬれた あとだけ）
    return {
      paint(g) { // 明け方。空は 低い 所から だいだいに
        box(g, f, lin(g, 0, f.y0, 0, HY, [0, '#486c98'], [0.45, '#8ea6bc'], [0.82, '#e8c8a4'], [1, '#fbdcae'])); for (let i = 0; i < 14; i++) glow(g, mix(f.x0, f.x1, rnd(i, 71)), mix(f.y0, HY - 4, rnd(i, 70)), 16 + rnd(i, 72) * 26, i % 3 ? '255,226,200' : '90,116,152', 0.2, 1.6 + rnd(i, 73) * 2.2);
        g.fillStyle = lin(g, 0, HY, 0, f.y1, [0, '#e8d0b4'], [0.08, '#a8acb0'], [0.4, '#5c7c9a'], [1, '#2e4a70']); g.fillRect(f.x0, HY, f.w, f.y1 - HY); glow(g, 0, HY, 80, '255,232,190', 0.8, 16);
        for (let i = 0; i < 80; i++) { const t = rnd(i, 1) ** 1.6, y = mix(HY + 0.8, f.y1, t), w = mix(1.6, 14, t) * (0.6 + rnd(i, 3)), x = mix(f.x0 - 8, f.x1 + 8, rnd(i, 2)); g.fillStyle = `rgba(${i % 3 ? '255,232,206' : '50,74,104'},${(0.3 + 0.7 * rnd(i, 4)) * (0.14 + 0.2 * (1 - t))})`; g.fillRect(x - w / 2, y, w, mix(0.25, 0.8, t)); }
        const stand = (o) => put(g, lit(o.c, o.haze), o.x, o.y + 3 * o.k - o.h * o.k / 2); kui.forEach(stand); full(g, st); g.save(); g.beginPath(); g.moveTo(-half(yT), yT); g.lineTo(half(yT), yT); g.lineTo(half(yB + 6), yB + 6); g.lineTo(-half(yB + 6), yB + 6); g.closePath(); g.clip(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, 0, yT, 0, f.y1, [0, '#ffeeda'], [0.4, '#eadfe2'], [1, '#b6b6d0']); g.fillRect(f.x0, yT, f.w, f.y1 - yT); g.globalCompositeOperation = 'screen'; g.fillStyle = lin(g, 0, yT, 0, mix(yT, yB, 0.7), [0, 'rgba(255,206,150,0.42)'], [1, 'rgba(255,190,140,0)']); g.fillRect(f.x0, yT, f.w, f.y1 - yT);
        g.globalCompositeOperation = 'source-over'; for (const o of all) { const c = sil(o.c, (q) => lin(q, 0, o.c.height, 0, 0, [0, `rgba(34,34,72,${0.46 * o.sh})`], [0.45, `rgba(34,34,72,${0.24 * o.sh})`], [1, 'rgba(34,34,72,0)'])), w = c.width / 4, h = c.height / 4; g.save(); g.transform(1, 0, cl(o.x / 90, -1, 1) * -0.5, -1.15, o.x, o.y - 1.6 * o.k); g.globalAlpha = 0.8; g.drawImage(c, -w / 2, -h + 1.4 * o.k, w, h); g.restore(); } g.restore();
        all.forEach(stand);
        g.save(); g.globalCompositeOperation = 'screen'; glow(g, 0, HY - 1, wide ? 90 : 50, '255,216,164', 0.26, 13); g.restore(); vig(g, f, '30,34,62', 0.4);
      },
      tick() {},
    };
  });
}
// ═════ ぬった 字 ═════  1字は 10×10 の ますの 中の 線（どの スマホでも おなじ 形に 見える ように、字の データは 使わない）
const ZI = {
  ヨ: '1.8,1.8 8,1.8! 8,8.8|2.2,5.1 7.8,5.1|1.6,8.4 8,8.4', ヘ: '.8,6 3.8,2.8! 9.2,7.8', イ: '7.6,.8 5,4 1.4,6|5.2,4 5.2,9.4', タ: '4,.8 3,3.2 1.2,5|3.6,2.2 8,2.2! 6.4,6 2.4,9.4|3.6,4.6 6.6,6.4', ゾ: '1.4,2.4 2.6,4.8|7,2.2 6.2,6 2.8,9.4|7.8,.6 8.4,1.8|9.2,.2 9.8,1.4', ウ: '5,.6 5,2.4|1.6,2.6 1.6,5|1.6,2.6 8.4,2.6! 7.4,6.4 3.6,9.4', カ: '1.2,3 8,3! 7.4,8.8! 5.8,8.2|4.6,.8 4,5.4 1.4,9.2', ン: '1.6,2.2 4,3.8|1.8,8.8 5.6,7.4 8.8,3', ナ: '1,3.4 9,3.4|5.4,.8 5,5.6 2.4,9.4', サ: '1,3.2 9,3.2|3.2,1.2 3.2,6|6.8,1 6.6,6 4,9.4', ワ: '1.8,1.8 1.8,4.6|1.8,1.8 8.2,1.8! 7.4,6 3.8,9.4', ラ: '2.4,1.4 7.6,1.4|1.6,4.2 8.2,4.2! 7,7 3.2,9.4', ハ: '3.4,2.4 2.8,5.6 1,8.6|6.4,2 7.6,5 9.2,8.4', ゼ: '1,4.4 8.2,3.4! 6.4,6|3.6,1 3.6,8.4! 8.4,8.6|8,.4 8.6,1.6|9.4,.1 9.9,1.2', コ: '1.8,2 8,2! 8,8.4|1.6,8.2 8,8.2', ズ: '2,1.8 7.4,1.8! 5.4,5.6 1.2,9.2|5.4,5.8 8.6,9|8.2,.3 8.8,1.5|9.5,0 9.9,1.1', エ: '2,2 8,2|5,2 5,8.4|1.2,8.4 8.8,8.4', ブ: '1.6,2.2 7.8,2.2! 6.4,6.4 2.8,9.4|8.3,.3 8.8,1.4|9.5,0 9.9,1.1', ゴ: '1.6,2.4 7.6,2.4! 7.6,8.6|1.4,8.4 7.6,8.4|8.2,.5 8.8,1.6|9.4,.1 9.9,1.2', ダ: '4,1 3,3.4 1.2,5.2|3.6,2.4 7.8,2.4! 6.4,6.2 2.4,9.4|3.6,4.8 6.4,6.6|8.4,.3 8.9,1.4|9.5,0 9.9,1.1', ガ: '1.2,3.2 7.6,3.2! 7,8.8! 5.6,8.2|4.4,1 3.8,5.4 1.4,9.2|8.4,.6 8.9,1.7|9.5,.2 9.9,1.3',
};
// 線 1本 → なめらかな 点の 列（! は 角）
const strokes = (c) => (ZI[c] || '').split('|').map((q) => { const P = q.split(' ').map((p) => { const k = p.endsWith('!'), [x, y] = p.replace('!', '').split(',').map(Number); return [x, y, k]; }), o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], p = a[2] || !i ? a : P[i - 1], n = b[2] || i === P.length - 2 ? b : P[i + 2], N = Math.max(3, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5)); for (let j = 0; j < N; j++) { const t = j / N, h = (u, v, w, z) => 0.5 * (2 * v + (w - u) * t + (2 * u - 5 * v + 4 * w - z) * t * t + (3 * v - u - 3 * w + z) * t * t * t); o.push([h(p[0], a[0], b[0], n[0]), h(p[1], a[1], b[1], n[1])]); } } o.push(P[P.length - 1].slice(0, 2)); return o; });

// ═════ 手紙（7-2）═════  三十八年前の 紙だけ。字は 描かない（ゲームが 上に 出す）。動くのは 灯だけ
//   字を 置く 所。たんい … 画面の 短い 辺 ÷ 100、原点は 画面の まん中、右と 下が ＋（よこ画面も たて画面も おなじ）。紙と いっしょに 少し かたむく
export const TEGAMI18C = { rot: -2, lines: [[0, -31], [0, -20], [0, -9]], size: 7, wide: 60, date: [0, 27], dateSize: 3.6, ink: '#3a2a24' }; // 折り目は 0 の よこ 1本と たて 1本。行は よこの 折り目より 上
const TBL = so(['#3a2620', '#52382c', '#6e4e3a', '#8c684c', '#ac8864', '#d2b088'], '#1e1414');
function tegami(W, H) {
  return scene(W, H, (f) => {
    const PW = 76, PH = 88, Q = 10, desk = fine(f.w, f.h, (K) => { for (let i = -5; i < 6; i++) { const y = i * 21 + 6, a = K.poly([[-160, y], [160, y + 1], [160, y + 20.6], [-160, y + 19.6]], TBL, { n: [-0.05, -0.2], bias: (rnd(i + 9, 1) - 0.5) * 0.16, cast: false }, 0); for (let q = 0; q < 7; q++) { const x = mix(f.x0, f.x1, rnd(i + 9, 10 + q)), v = y + 4 + rnd(i + 9, 20 + q) * 13, l = 14 + rnd(i + 9, 30 + q) * 26; K.crease([[x, v], [x + l * 0.5, v + 0.8], [x + l, v + 0.2]], 0.6, q % 3 ? -0.2 : 0.14, [a]); } } });
    const pap = makeCanvas(PW * Q, PH * Q); { const g = pap.getContext('2d'); g.scale(Q, Q); const E = []; const side = (x0, y0, x1, y1, s) => { for (let i = 0; i < 40; i++) { const t = i / 40, d = (rnd(i, s) - 0.5) * 0.7 + sin(t * 9 + s) * 0.5; E.push([mix(x0, x1, t) + (x0 === x1 ? d : 0), mix(y0, y1, t) + (y0 === y1 ? d : 0)]); } }; side(1.6, 1.6, PW - 1.6, 1.6, 1); side(PW - 1.6, 1.6, PW - 1.6, PH - 1.6, 2); side(PW - 1.6, PH - 1.6, 1.6, PH - 1.6, 3); side(1.6, PH - 1.6, 1.6, 1.6, 4);
      g.beginPath(); E.forEach((p) => g.lineTo(...p)); g.closePath(); g.clip(); g.fillStyle = '#e2d3ac'; g.fillRect(0, 0, PW, PH);
      for (let i = 0; i < 60; i++) glow(g, rnd(i, 11) * PW, rnd(i, 12) * PH, 5 + rnd(i, 13) * 14, i % 3 ? '190,160,108' : '250,242,216', 0.16, 4 + rnd(i, 14) * 10); for (let i = 0; i < 700; i++) { const x = rnd(i, 15) * PW, y = rnd(i, 16) * PH, a = rnd(i, 17) * PI, l = 0.6 + rnd(i, 18) * 2; g.strokeStyle = i % 2 ? 'rgba(140,108,62,0.2)' : 'rgba(255,250,230,0.28)'; g.lineWidth = 0.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }
      for (const [a, b, c, d] of [[0, 0, 9, 0], [PW, 0, PW - 9, 0], [0, 0, 0, 9], [0, PH, 0, PH - 11]]) { g.fillStyle = lin(g, a, b, c, d, [0, 'rgba(112,66,28,0.72)'], [0.3, 'rgba(140,90,42,0.36)'], [1, 'rgba(150,104,56,0)']); g.fillRect(0, 0, PW, PH); } for (let i = 0; i < 26; i++) { const e = i % 4, t = rnd(i, 21); glow(g, e === 0 ? t * PW : e === 1 ? PW : e === 2 ? t * PW : 0, e === 0 ? 0 : e === 2 ? PH : t * PH, 3 + rnd(i, 22) * 5, '108,62,26', 0.3); } // ふちが 茶色い
      // 折り目（四つに たたんだ あと）
      for (const [x0, y0, x1, y1] of [[PW / 2, 0, PW / 2 + 0.4, PH], [0, PH / 2, PW, PH / 2 + 0.6]]) { const v = x1 - x0 < 1; for (const [d, w, c] of [[-1.4, 3, 'rgba(120,86,46,0.2)'], [0, 0.4, 'rgba(92,60,34,0.6)'], [0.5, 0.36, 'rgba(255,248,226,0.7)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + (v ? d : 0), y0 + (v ? 0 : d)); g.lineTo(x1 + (v ? d : 0), y1 + (v ? 0 : d)); g.stroke(); } }
      glow(g, PW / 2, PH / 2 + 27, 15, '250,238,204', 0.55, 5); // 日付の 所
      glow(g, 60, 74, 9, '150,110,62', 0.24); glow(g, 61, 75, 6.4, '232,216,178', 0.3); }
    return { paint(g) { box(g, f, '#241612'); full(g, desk); g.save(); g.rotate(-0.035); g.globalCompositeOperation = 'multiply'; for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(58,34,34,0.2)'; g.fillRect(-PW / 2 + 1 + i * 0.4, -PH / 2 + 2 + i * 0.5, PW, PH); } g.globalCompositeOperation = 'source-over'; g.drawImage(pap, -PW / 2, -PH / 2, PW, PH); g.restore(); },
      tick(g, s) { const k = 1 + 0.03 * sin(s * 2.3) + 0.02 * sin(s * 5.1); g.save(); g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(8, -16, 10, 0, 0, 96 * k); q.addColorStop(0, '#fff4dc'); q.addColorStop(0.5, '#f0cfa4'); q.addColorStop(1, '#5a4660'); g.fillStyle = q; g.fillRect(f.x0, f.y0, f.w, f.h); g.restore(); vig(g, f, '26,14,28', 0.5); } };
  });
}

// ═════ 布の 名札の 列（2-1）═════  くぎの 列。字は 全部 ぬって ある。はしの くぎは、すりへって いて、何も かかって いない
const TAGS = ['ヨヘイ', 'タイゾウ', 'カンナ', 'サワラ', 'ハゼ', 'コズエ', 'ブンゴ', 'イナダ', 'カサゴ', 'ヨナガ'], WALL = so(['#6a5240', '#856a52', '#a28668', '#bea284', '#d8c0a2', '#f0dec4'], '#3a2a24'), PEG = so(['#5a3e2c', '#7a583e', '#9c7652', '#bc966c', '#d8b68c', '#f2dab4'], '#2e1e18');
function nafuda(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, n = wide ? 11 : 6, dx = wide ? 16 : 16.4, rows = wide ? [-22] : [-50, 14], k = wide ? 1.12 : 1.2, st = fine(f.w, f.h, (K) => {
      for (let i = -8; i < 9; i++) { const a = K.poly([[i * 15 - 7.4, f.y0 - 4], [i * 15 + 7.4, f.y0 - 4], [i * 15 + 7.4, f.y1 + 4], [i * 15 - 7.4, f.y1 + 4]], WALL, { n: [-0.1, -0.16], bias: (rnd(i + 9, 1) - 0.5) * 0.12, cast: false }, 0); for (let q = 0; q < 5; q++) { const y = mix(f.y0, f.y1, rnd(i + 9, 5 + q)), x = i * 15 - 5 + rnd(i + 9, 12 + q) * 9; K.crease([[x, y], [x + 0.6, y + 9], [x, y + 17]], 0.5, q % 2 ? -0.18 : 0.12, [a]); } }
      rows.forEach((y, r) => { K.poly([[f.x0 - 6, y - 5], [f.x1 + 6, y - 5], [f.x1 + 6, y + 3.6], [f.x0 - 6, y + 3.6]], PEG, { cast: true, n: 'row' }, 0); K.crease([[f.x0, y + 1.6], [f.x1, y + 1.8]], 0.5, -0.24);
        for (let i = 0; i < n; i++) { const j = r * n + i, x = (i - (n - 1) / 2) * dx; if (!wide && j > 10) continue; const name = TAGS[j];
          if (!name) { K.ball(x, y - 0.6, 2.4, 2.4, PEG, { cast: true, bias: 0.24 }); K.ball(x - 0.3, y - 0.9, 1.4, 1.3, PEG, { cast: false, ol: 'none', bias: 0.5 }); continue; } // すりへった くぎ
          K.ball(x, y - 0.8, 1.9, 1.9, PEG, { cast: true }); const T = K.sub(x, y + 0.6, (rnd(j, 3) - 0.5) * 0.09, k), len = [...name].length, h = 9 + len * 5.4, c = T.poly([[-4.9, 6.6, 1], [-4.7 + rnd(j, 5) * 0.4, h], [4.9, h + (rnd(j, 6) - 0.5) * 1.2, 1], [4.8, 6.4, 1], [0, 5.6]], SAIL, { cast: true, n: [-0.1, -0.14], bias: (rnd(j, 4) - 0.5) * 0.22 }, 1); T.tube([[-3.4, 7], [-0.8, -1.4], [0.8, -1.4], [3.4, 7]], 0.42, ROPE, { cast: true }); T.crease([[-3, 8], [-3.4, h * 0.6], [-2.8, h - 1]], 0.7, -0.14, [c]); T.crease([[3.6, 9], [3.2, h * 0.7]], 0.7, 0.12, [c]);
          for (const q of [-1, 1]) for (let e = 8; e < h - 1; e += 2.2) T.ink([[q * 4, e], [q * 4, e + 1.1]], 2, '#a89c84', 0); // ふちの ぬい目
          [...name].forEach((ch, m) => strokes(ch).forEach((P) => { const X = (p) => [-2.4 + p[0] * 0.5, 8.2 + m * 5.4 + p[1] * 0.5], L = P.map(X); T.ink(L, 4, '#6a86a0', 0); for (let e = 0; e < L.length - 1; e += 4) T.ink(L.slice(e, e + 3), 4, '#26425e', 0); })); } });
      const by = f.y1 - 11; K.poly([[f.x0 - 6, by], [f.x1 + 6, by - 0.6], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], so(['#5c7088', '#7288a0', '#8ea4b8', '#acbfcc', '#cad8de', '#eaf2f2'], '#2c3a4c'), { cast: true, n: 'row' }, 0); for (let i = 0; i < 9; i++) { const x = mix(f.x0, f.x1, (i + 0.5) / 9); K.crease([[x, by + 1], [x + 1.4, by + 8], [x, f.y1]], 0.9, i % 2 ? -0.2 : 0.16); } K.tube([[f.x0 - 6, by], [f.x1 + 6, by - 0.6]], 1.1, SAIL, { cast: false });
    });
    return { paint(g) { box(g, f, '#6a4e3e'); full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0, f.y0, f.x1 * 0.8, f.y1, [0, '#fffaf0'], [0.6, '#fbe8cc'], [1, '#c8a8a0'])); g.restore(); g.save(); g.globalCompositeOperation = 'screen'; for (const d of [0, 34]) pg(g, [[f.x0 + d, f.y0], [f.x0 + d + 22, f.y0], [f.x0 + d + 78, f.y1], [f.x0 + d + 48, f.y1]], 'rgba(255,240,206,0.13)'); g.restore(); vig(g, f, '70,44,40', 0.3); },
      tick(g, s) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 12; i++) { const x = f.x0 + 20 + rnd(i, 60) * 70 + sin(s * 0.3 + i) * 4, y = mix(f.y0, f.y1, (rnd(i, 61) + s * 0.012) % 1); g.fillStyle = `rgba(255,246,222,${0.2 + 0.2 * sin(s + i)})`; g.fillRect(x, y, 0.5, 0.5); } g.restore(); } };
  });
}
// ═════ からの いすの 列と、くつの 跡（4-6）═════  夜。灯は 一つ。外（こちら）へ 向いた いす 11。だれも いない。前の 砂に くつの 跡（どれも 前の 方が 深い）。一組だけ 両足が そろって いる
const STN = so(['#4c4e5c', '#646672', '#80828a', '#9e9ea2', '#bebcba', '#e0dcd2'], '#262632'), SANDN = so(['#5c5260', '#786a6e', '#96867e', '#b29e8e', '#ccb8a0', '#e6d4b8'], '#2e2636'), CHW = [WALL, PEG, so(['#4c4440', '#665a52', '#847468', '#a29080', '#beae9c', '#dccfbe'], '#241e20')], MOFU = [['#4a5a7c', '#64769a', '#8294b4', '#a4b2c8'], ['#7c4a48', '#9c6660', '#b8867c', '#d0a89c'], ['#5a6a50', '#768868', '#96a686', '#b6c2a6']].map((c) => so(['#2e2c40', c[0], c[1], c[2], c[3], '#e6e4da'], '#1e1a2a'));
function chair(K, i, k) { // こちら向き。足もとの まん中が 原点
  const T = K.sub(0, 0, 0, k), M = CHW[i % 3], b = (P, o = {}) => T.poly(P, M, { cast: true, ...o }, 0);
  for (const d of [-1, 1]) b([[d * 5 - 0.8, -25], [d * 5 + 0.8, -25], [d * 4.8 + 0.8, -2.4], [d * 4.8 - 0.8, -2.4]], { bias: -0.1 }); // 後ろの 足と 背
  if (i % 3 === 1) for (const x of [-2.4, 0, 2.4]) b([[x - 0.6, -23], [x + 0.6, -23], [x + 0.6, -11], [x - 0.6, -11]], { bias: -0.08 }); else b([[-4.6, -17.6], [4.6, -17.6], [4.6, -15], [-4.6, -15]]);
  b(i % 3 === 2 ? [[-5.6, -25.4], [0, -27.2], [5.6, -25.4], [5.6, -21.8], [-5.6, -21.8]] : [[-5.6, -25.6], [5.6, -25.6], [5.6, -21.8], [-5.6, -21.8]], { bias: 0.1 });
  for (const d of [-1, 1]) b([[d * 5.8 - 0.95, -9], [d * 5.8 + 0.95, -9], [d * 5.8 + 0.8, 0], [d * 5.8 - 0.8, 0]]); b([[-5.6, -4.6], [5.6, -4.6], [5.6, -3.4], [-5.6, -3.4]], { bias: -0.14 });
  b([[-5.6, -12.6], [5.6, -12.6], [7, -9.4], [-7, -9.4]], { bias: 0.24, n: 'flat' }); b([[-7, -9.4], [7, -9.4], [7, -7.6], [-7, -7.6]], { bias: -0.04 }); return T;
}
// くつの 跡 1つ: かかとは 浅く、つま先（こちら）は 深い。前に 砂が 少し もり上がる
const FT = [[-1.2, -1.5], [1.2, -1.5], [2, 1.6], [1.5, 4.2], [0, 5], [-1.5, 4.2], [-2, 1.6]], sole = (K, x, y, a, k = 1.55) => { const T = K.sub(x, y, a, k), o = { cast: false, ol: 'none', n: 'flat' }, P = (p, b, q = 3) => T.poly(p, SANDN, { ...o, bias: b }, q); P([[-2.5, 1.6], [-1.9, 4.6], [0, 6.2], [1.9, 4.6], [2.5, 1.6], [1.6, 3.4], [-1.6, 3.4]], 0.62); P([[-1.2, -5], [1.2, -5], [1.35, -3.4], [1, -2.2], [-1, -2.2], [-1.35, -3.4]], -0.34); P(FT, -0.62); T.poly([[-1.8, 1.6], [1.8, 1.6], [1.5, 4.2], [0, 5], [-1.5, 4.2]], so(['#241e30', '#2c2538', '#352d42', '#40364c', '#4c4058', '#5a4c64'], '#1c1828'), o, 3); };
// [まん中からの 所, いすの 形, 0 立つ・1 たおれた・2 毛布が かかる, 名札]。間の 23 は、いすを 1つ 出した あと
const ROWI = [[-84, 0, 0, 1], [-69, 2, 0, 1], [-54, 1, 0, 1], [-39, 0, 1, 0], [-23.6, 2, 0, 1], [-7.4, 1, 0, 0], [7.4, 0, 0, 1], [39, 2, 2, 1], [54, 1, 1, 0], [69, 0, 0, 1], [84, 2, 0, 1]];
function isu(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, G = wide ? -8 : -6, HY = G - 13, LX = 24, LY = G - 3, st = fine(f.w, f.h, (K) => {
      K.poly([[f.x0 - 6, HY - 2], [f.x1 + 6, HY - 2], [f.x1 + 6, f.y1 + 6], [f.x0 - 6, f.y1 + 6]], SANDN, { n: [0, -0.2], cast: false, ol: 'none' }, 0); for (let i = 0; i < 26; i++) { const y = mix(HY + 5, f.y1, rnd(i, 1) ** 0.8), x = mix(f.x0, f.x1, rnd(i, 2)), l = 7 + rnd(i, 3) * 14; K.crease([[x, y], [x + l * 0.5, y - 0.7], [x + l, y + 0.2]], 0.7, i % 2 ? -0.13 : 0.12); }
      // 後ろは 帆の すそ。大きな 石で 押さえて ある
      const top = f.y0 - 6, hem = Array.from({ length: 25 }, (_, i) => [mix(f.x1 + 6, f.x0 - 6, i / 24), HY - 1.4 + sin(i * 1.7) * 0.9]), sl = K.poly([[f.x0 - 6, top], [f.x1 + 6, top], ...hem], SAIL, { cast: true, n: [-0.1, -0.1], bias: -0.1 }, 2); for (let i = 0; i < 13; i++) { const x = mix(f.x0, f.x1, (i + 0.5) / 13), d = (rnd(i, 5) - 0.5) * 8; K.crease([[x + d, top + 6], [x + d * 0.4, (top + HY) / 2], [x, HY - 3]], 1.2, i % 2 ? -0.24 : 0.14, [sl]); } backStitch(K, [[f.x0 - 4, HY - 5.4], [0, HY - 4.6], [f.x1 + 4, HY - 5.4]], wide ? 40 : 24, { t: 2, c: '#7e90a8' });
      for (const [x, r] of [[-76, 7], [-47, 6], [-15, 7.4], [15, 5.6], [47, 7], [75, 6]]) K.poly([[x - r, HY + 2.4], [x - r * 0.8, HY - r * 0.6], [x - r * 0.1, HY - r * 0.86], [x + r * 0.8, HY - r * 0.5], [x + r, HY + 2.2], [x, HY + 3.2]], STN, { cast: true }, 3);
      // くつの 跡: 立ち上がって 前へ 出る 一歩（左右が ずれる）
      const steps = (x, i) => { const s = rnd(i, 7) < 0.5 ? 1 : -1; const y = G + 17 + rnd(i, 8) * 3; sole(K, x - 3.4, y + (s > 0 ? 0 : 9), (rnd(i, 9) - 0.3) * 0.24); sole(K, x + 3.4, y + (s > 0 ? 9 : 0), (rnd(i, 11) - 0.7) * 0.24); };
      ROWI.forEach(([x], i) => { if (i === 5) for (const d of [-1, 1]) sole(K, x + d * 3.3, G + 18, 0); else if (i !== 6) steps(x, i); }); steps(23.6, 20); 
      const cloth = (x, y, i, k = 1) => { const T = K.sub(x, y, 0, k), c = T.poly([[-8, 1.6], [-7, -1.6], [-3, -3.4], [1.4, -2.2], [5, -3.6], [8, -0.8], [8.6, 2], [4, 3.2], [0, 2.2], [-4, 3.4]], MOFU[i], { cast: true }, 3); T.crease([[-6, 0.6], [-2, -1.6], [2, 0.4], [6, -1.8]], 0.8, -0.3, [c]); T.crease([[-3, 2], [1, 0.6], [6, 1.6]], 0.7, 0.24, [c]); };
      ROWI.forEach(([x, i, how], n) => {
        if (how === 1) { const T = K.sub(x + (n === 3 ? 7 : -8), G - 1, n === 3 ? -1.46 : 1.42, 1); chair(T, i, 0.98); cloth(x + (n === 3 ? 2 : -3), G + 3.2, n === 3 ? 0 : 2, 0.92); return; }
        const T = chair(K.sub(x, G, (rnd(n, 12) - 0.5) * 0.03), i, 1.04);
        if (how === 2) { const c = T.poly([[-6.4, -12.6], [3.4, -13], [5.2, -9.8], [5.6, -3], [6.4, 1.4], [1.4, 2.4], [-1.4, 0], [-1, -6], [-6.8, -9.4]], MOFU[1], { cast: true }, 3); T.crease([[1, -11], [2.4, -5], [3, 1]], 0.9, -0.3, [c]); T.crease([[-1, -10], [0.4, -4], [0.6, 0]], 0.7, 0.24, [c]); } });
      cloth(-61, G + 4, 1, 0.8);
      lantern(K, LX, LY - 9.6, 0, 0.92);
    });
    // 布の 名札は、夜の 色を かけた あとに のせる（生成りの 色が 残る ように）。四つに たたんだ 1枚が いちばん 明るい
    const tags = fine(f.w, f.h, (K) => ROWI.forEach(([x, , , tag], n) => { if (!tag) return; const T = K.sub(x, G, (rnd(n, 12) - 0.5) * 0.03, 1.04).sub(0, -25.6, (rnd(n, 13) - 0.5) * 0.1), h = 11.6 + (n % 3) * 0.7; for (const d of [-1, 1]) T.ink([[0, -0.6], [d * 1.8, 3.8]], 2, '#c8b08a', 0); T.poly([[-2.2, 3.6], [2.2, 3.5], [2.3, h], [-2.1, h + 0.2]], SAIL, { cast: true, n: 'flat', bias: 0.1 }, 0); for (let y = 5; y < h - 1; y += 2.1) { T.ink([[-0.9, y], [0.9, y - 0.1]], 3, '#3e5c7c', 0); T.ink([[0.1, y], [-0.5, y + 1.2]], 3, '#3e5c7c', 0); } })),
      fold = fine(16, 10, (K) => { K.poly([[-3.9, -2.4], [3.7, -2.6], [4.4, 0], [-4.4, 0.2]], SAIL, { cast: true, bias: 0.5, n: 'flat' }, 0); for (const q of [0, 0.9]) K.poly([[-4.4, 0.2 + q], [4.4, q], [4.4, 0.8 + q], [-4.4, 1 + q]], SAIL, { cast: false, bias: 0.16 - q * 0.2 }, 0); K.ink([[-1.8, -1.6], [0.4, -1.7]], 3, '#3e5c7c', 0); K.ink([[-0.6, -0.9], [1.6, -1]], 3, '#3e5c7c', 0); });
    return { paint(g) { full(g, st); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, '#5c6696'); g.restore(); const q = makeCanvas(tags.width, tags.height), z = q.getContext('2d'); z.drawImage(tags, 0, 0); z.globalCompositeOperation = 'source-atop'; z.fillStyle = lin(z, 0, 0, q.width, 0, [0, 'rgba(56,58,92,0.5)'], [0.36, 'rgba(84,70,80,0.36)'], [0.62, 'rgba(96,70,60,0.22)'], [1, 'rgba(56,58,92,0.5)']); z.fillRect(0, 0, q.width, q.height); full(g, q); put(g, fold, -7.4, G - 12.2); },
      tick(g, s) { const k = 1 + 0.04 * sin(s * 2.1) + 0.02 * sin(s * 5.3), R = wide ? 74 : 58; g.save(); g.globalCompositeOperation = 'lighter'; glow(g, LX - 4, G + 2, R * k, '176,104,44', 0.42, R * 0.52); glow(g, LX, LY - 1.6, 20 * k, '255,190,100', 0.34); glow(g, LX, LY - 1.6, 5.4, '255,226,160', 0.6); glow(g, -7.4, G - 12, 6, '255,226,190', 0.16); g.restore(); vig(g, f, '10,12,30', 0.72, 0.36); } };
  });
}

// ═════ 折れた 針（10-3）═════  太い 針が 二つに 折れて いる。頭の 方は 布の 上に のこり、先の 方が 布を すべって 裂け目へ 落ちて 行く（4秒で 見えなく なる。その あと 止まる）
const SHN = new WeakMap(), RIP = [[-150, 30], [-70, 27], [-34, 22], [0, 18], [28, 20], [60, 15], [150, 8]];
function oreta(W, H) {
  return scene(W, H, (f) => {
    const z = f.wide ? 1 : 0.76, cloth = fine(f.w, f.h, (K) => { const c = K.poly([[-160, -160], [160, -160], ...[...RIP].reverse()], SAIL, { n: [-0.14, -0.26], bias: -0.02, cast: true }, 2); weave(K, c, f.x0 - 4, f.y0 - 4, f.x1 + 4, 32, 0, 2.8); across(K, f, [[[-30, -34, -26, -32]], [[-6, -12, -2, -14], 0.8], [[12, 4, 10, 0], 0.8]], [c]);
        for (let i = 0; i < 44; i++) { const t = (i + 0.5) / 44, x = mix(-130, 130, t), j = RIP.findIndex((p) => p[0] > x), a = RIP[j - 1], b = RIP[j], y = mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])), l = 2.4 + rnd(i, 1) * 5; K.lock([x, y - 0.6], [x + (rnd(i, 2) - 0.5) * 3, y + l * 0.5], [x + (rnd(i, 3) - 0.5) * 5, y + l], 0.5, SAIL, { cast: false }); }
        K.sub(0, 0, 0, z).tube([[-20, -34], [-32, -38], [-44, -30], [-40, -20], [-54, -20], [-58, -12], [-50.4, -11.4]], 0.8, THR, { cast: true }); }), // 糸は 頭の 穴に 通った まま
      low = fine(f.w, f.h, (K) => { const c = K.poly([[-160, 52], [-60, 47], [0, 44], [60, 40], [160, 32], [160, 160], [-160, 160]], SAIL, { n: [0, -0.3], bias: -0.24, cast: false }, 2); across(K, f, [[[62, 58, 60, 52]]], [c]); }),
      zig = [[7, -3.2], [5, -1.4], [8.4, 0.2], [4.6, 1.6], [7, 3.2]], half = (tip) => fine(76, 16, (K) => { sailNeedle(K, tip ? -45 : -31, 0, 76, 3, tip ? -400 : 0); }), cutN = (c, tip) => { const g = c.getContext('2d'), w = c.width, h = c.height; g.save(); g.setTransform(4, 0, 0, 4, w / 2, h / 2); g.globalCompositeOperation = 'destination-out'; g.beginPath(); const o = tip ? -14 : 0; if (tip) { zig.forEach(([x, y]) => g.lineTo(x + o, y * 1.3)); g.lineTo(-60, 9); g.lineTo(-60, -9); } else { zig.forEach(([x, y]) => g.lineTo(x + o, y * 1.3)); g.lineTo(60, 9); g.lineTo(60, -9); } g.closePath(); g.fill(); g.restore(); g.save(); g.setTransform(4, 0, 0, 4, w / 2, h / 2); g.globalCompositeOperation = 'source-atop'; g.strokeStyle = '#f4f8fa'; g.lineWidth = 0.7; g.beginPath(); zig.forEach(([x, y]) => g.lineTo(x + o + (tip ? 0.3 : -0.3), y * 1.3)); g.stroke(); g.restore(); return c; }, A = cutN(half(0), 0), B = cutN(half(1), 1);
    const sh = (g, c, x, y, a, k) => { g.save(); g.globalAlpha = k; const m = SHN.get(c) || (() => { const q = makeCanvas(c.width, c.height), z = q.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#2a2438'; z.fillRect(0, 0, c.width, c.height); SHN.set(c, q); return q; })(); put(g, m, x, y, a, z); g.restore(); };
    return { paint(g) { box(g, f, '#0c0c1c'); full(g, low); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, 0, 16, 0, 60, [0, '#1c1c34'], [1, '#54587c']); g.fillRect(f.x0, 0, f.w, f.y1); g.restore(); },
      tick(g, s) { // 先の 方: 少し 止まって（0.7秒）、すべり出し、ふちで 傾いて、落ちる
        const t = Math.max(0, s - 0.7), u = Math.min(1, t / 1.9), q = u * u * (3 - 2 * u) * 0.6 + u * u * 0.4, over = Math.max(0, t - 1.7), x = (22 + 15 * q + over * 3) * z, y = -6 * z + (28 - 6 * z) * q + over * over * 34, a = 0.16 + 0.5 * q + over * 0.9, gone = y > 100;
        if (!gone && over > 0) put(g, B, x, y, a, z); full(g, cloth); sh(g, A, -24.6 * z, -4.4 * z, 0.2, 0.4); put(g, A, -26 * z, -6 * z, 0.2, z); if (!gone && !over) { sh(g, B, x + 1.4, y + 1.6, a, 0.4); put(g, B, x, y, a, z); }
        g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.5, f.y0, f.x1 * 0.6, f.y1, [0, '#f4ecdc'], [0.5, '#c8bcc4'], [1, '#6a7096'])); g.restore(); vig(g, f, '14,14,34', 0.6); } };
  });
}
// ═════ 帆の 空と、町（0-2）═════  0〜3.8秒 真上は 白い 布だけ（つぎ目が 川の ように 流れ、向こうから 光が にじむ。影は どこにも ない）→ 6秒までに 下りて 来る → 3段の 町。家は 綱で つられて ゆっくり 上下し、1けんだけ となりへ 引っ越して 行く
const veil = (c, a, col = '250,216,166') => { const g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, 0, c.width, c.height); g.restore(); return c; };
const FOLKW = ['ichi', 'arai', 'machiko', 'kassha', 'nuno', 'kohaha', 'machiko2', 'mohei', 'akari', 'nabe', 'tokei', 'hatsuse'];
// 家の 窓に 灯（しまった 戸の 向こうが、うすく 明るい）。家の 右下にも 少し 暖かい 光
const lamp = (c, t, k, a = 1) => { const g = c.getContext('2d'); g.save(); g.setTransform(4, 0, 0, 4, c.width / 2, c.height / 2); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, -10 * k, 0, 27 * k, [0, 'rgba(255,190,110,0.2)'], [1, 'rgba(255,150,70,0.3)']); g.fillRect(-40, -60, 80, 120); for (const [x, y, w, h, rd] of HW[t]) { const X = x * k, Y = (y + 13) * k; glow(g, X, Y, 10 * k, '255,176,92', 0.2 * a); g.save(); g.beginPath(); if (rd) g.arc(X, Y, w * k, 0, TAU); else g.rect(X - w * k, Y - h * k, w * 2 * k, h * 2 * k); g.clip(); g.fillStyle = `rgba(236,150,84,${0.3 * a})`; g.fillRect(X - 9 * k, Y - 9 * k, 18 * k, 18 * k); glow(g, X, Y + h * k * 0.4, w * 1.2 * k, '255,196,120', 0.34 * a); g.restore(); } g.restore(); return c; };
function sora(W, H) {
  return scene(W, H, (f) => {
    const D = f.h * 0.9, HZ = f.y0 + f.h * 0.3, R = f.tall ? [[-54, 0.4, 0.56], [-24, 0.56, 0.36], [16, 0.78, 0.16], [68, 1.04, 0]] : [[-24, 0.4, 0.5], [-1, 0.56, 0.28], [31, 0.8, 0.05]], sky = makeCanvas(Math.round(f.w * 4), Math.round((f.h + D) * 4));
    { const g = sky.getContext('2d'); g.setTransform(4, 0, 0, 4, f.w * 2, -f.y0 * 4); const yb = f.y1 + D, hy = HZ + D; g.fillStyle = lin(g, 0, f.y0, 0, yb, [0, '#eeb67c'], [0.3, '#f6cc96'], [0.52, '#fbe2ba'], [0.7, '#f8d6a4'], [1, '#e2a468']); g.fillRect(f.x0, f.y0, f.w, f.h + D);
      for (let i = 0; i < 46; i++) glow(g, mix(f.x0, f.x1, rnd(i, 1)), mix(f.y0, yb, rnd(i, 2)), 16 + rnd(i, 3) * 30, i % 3 ? '255,238,204' : '222,158,100', i % 3 ? 0.36 : 0.2, 10 + rnd(i, 4) * 14); glow(g, f.w * 0.12, f.y0 + f.h * 0.42, 66, '255,246,220', 0.9, 48); // 布の 向こうの 光
      for (let i = 0; i < 260; i++) { const x = mix(f.x0, f.x1, rnd(i, 5)), y = mix(f.y0, yb, rnd(i, 6)); g.fillStyle = i % 2 ? 'rgba(168,146,116,0.16)' : 'rgba(255,255,250,0.34)'; g.fillRect(x, y, 1.6 + rnd(i, 7) * 2, 0.25); }
      // つぎ目の 川: 上（近く）は 広く、向こうへ 行くほど せまく
      const riv = (P, w) => { const L = (dx, W2, c) => { g.strokeStyle = c; g.lineWidth = W2; g.lineCap = 'round'; g.beginPath(); g.moveTo(P[0][0] + dx, P[0][1]); g.quadraticCurveTo(P[1][0] + dx, P[1][1], P[2][0] + dx, P[2][1]); g.stroke(); }; L(w * 0.9, w * 1.5, 'rgba(255,248,222,0.6)'); L(0, w, 'rgba(186,126,78,0.55)'); L(-w * 0.2, w * 0.34, 'rgba(130,80,56,0.5)'); };
      const N = f.wide ? 13 : 9; for (let j = 0; j < N; j++) { const a = (j - (N - 1) / 2) / ((N - 1) / 2), P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, y = mix(f.y0 - 4, hy, t), z = mix(1, 0.2, t ** 0.8); P.push([a * f.w * 0.72 * z + sin(t * 6 + j * 1.9) * 7 * z + sin(t * 15 + j) * 1.6 * z, y]); if (i) { const q = P[i - 1], p = P[i], w = 1.25 * z; for (const [dx, W2, c] of [[w * 0.9, w * 1.5, 'rgba(255,248,222,0.6)'], [0, w, 'rgba(186,126,78,0.58)'], [-w * 0.2, w * 0.34, 'rgba(130,80,56,0.46)']]) { g.strokeStyle = c; g.lineWidth = W2; g.beginPath(); g.moveTo(q[0] + dx, q[1]); g.lineTo(p[0] + dx, p[1]); g.stroke(); } if (i % 2 === 0) { g.strokeStyle = 'rgba(126,100,80,0.6)'; g.lineWidth = 0.34 * z; g.beginPath(); g.moveTo(p[0] - 1.5 * z, p[1] - 0.5); g.lineTo(p[0] + 1.5 * z, p[1] + 0.3); g.stroke(); } } }
        for (let i = 0; i < 4; i++) { const t = 0.08 + rnd(j, 20 + i) * 0.75, y = mix(f.y0, hy, t), z = mix(1, 0.2, t ** 0.8), x = a * f.w * 0.72 * z, w = f.w * 1.44 / (N - 1) * z; riv([[x + sin(t * 6 + j * 1.9) * 7 * z, y], [x + w * 0.5, y + 2 * z], [x + w + sin(t * 6 + (j + 1) * 1.9) * 7 * z, y - z]], 0.8 * z); } }
      g.fillStyle = lin(g, 0, hy - 30, 0, hy + 8, [0, 'rgba(255,226,176,0)'], [1, 'rgba(255,226,176,0.85)']); g.fillRect(f.x0, hy - 30, f.w, yb - hy + 30);
      for (let r = 0; r < 2; r++) for (let i = -9; i < 10; i++) { const k = 0.16 + r * 0.08, x = i * (12 + r * 5) + rnd(i + 20, r) * 6, y = hy + 1 + r * 9 + rnd(i + 20, r + 4) * 5; if (abs(x) > f.x1 + 8) continue; const c = veil(fine(38 * k, 54 * k, (K) => shutHouse(K, 0, 10 * k, k, abs(i * 7 + r) % 3)), 0.72 - r * 0.12); g.strokeStyle = 'rgba(150,124,100,0.35)'; g.lineWidth = 0.2; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + d * 7 * k, y - 30 * k); g.lineTo(x + d * 6 * k, y - 46); g.stroke(); } put(g, c, x, y - 10 * k); } } // 遠くの 家
    const hs = new Map(), house = (t, r) => { const k = R[r][1], id = t + r * 3; if (!hs.has(id)) hs.set(id, lamp(fine(40 * k, 60 * k, (K) => shutHouse(K, 0, 13 * k, k, t)), t, k)) && veil(hs.get(id), R[r][2]); return hs.get(id); };
    const LM = R.map(() => []), T = R.map(([y, k, a], r) => { const d = 38 * k, L = []; for (let i = -6; i <= 6; i++) { const x = i * d + (r % 2 ? d * 0.5 : 0) + (rnd(i + 20, r) - 0.5) * d * 0.16; if (abs(x) > f.x1 + 22 * k || (i + r * 2 + 12) % 5 === 4) continue; L.push({ x, y: y + (rnd(i + 9, r + 3) - 0.5) * 6 * k, t: Math.floor(rnd(i + 4, r + 5) * 3), p: rnd(i, r + 8) * TAU, mv: 0 }); } if (r === 1) { const m = L[f.wide ? 1 : 0]; m.mv = 1; m.t = 1; }
      const by = 34, bd = veil(fine(f.w + 10, 24, (K) => { K.poly([[f.x0 - 5, -2 * k], [f.x1 + 5, -2 * k], [f.x1 + 5, 1.6 * k], [f.x0 - 5, 1.6 * k]], PLK, { cast: true, n: 'row' }, 0); for (let x = f.x0; x < f.x1; x += 6 * k) K.ink([[x, -1.6 * k], [x, 1.4 * k]], 2, '#4a3028', 0); }), a);
      const fr = veil(fine(f.w + 10, 60, (K) => { const w = f.w / 2, n = Math.round(f.w / (21 * k)); K.tube([[-w - 5, 22 - 8 * k], [0, 22 - 6.6 * k], [w + 5, 22 - 8 * k]], 0.36 * k + 0.1, RP, { cast: false }); for (let i = 0; i < n; i++) { const x = mix(-w, w, (i + 0.5 + (rnd(i, r + 30) - 0.5) * 0.5) / n), c = Math.floor(rnd(i, r + 31) * 6); if (c > 4) continue; if (c < 3) drawFolk(K.sub(x, 22, 0, 0.36 * k), FOLKW[(i * 5 + r * 3) % FOLKW.length], '', ['down', 'left', 'right', 'down'][Math.floor(rnd(i, r + 32) * 4)] === 'left' ? 'left' : 'down', i % 2, { mood: i % 3 ? '' : 'warau' }); else if (c === 3) { K.tube([[x, 22], [x, 22 - 15 * k]], 0.5 * k, PLK, { cast: false }); lantern(K, x + 2.2 * k, 22 - 15 * k, 0, 0.62 * k); LM[r].push([x + 2.2 * k, -9.4 * k]); } else { for (const d of [-1, 1]) K.tube([[x + d * 8 * k, 22], [x + d * 8 * k, 22 - 14 * k]], 0.4 * k, PLK, { cast: false }); K.tube([[x - 8 * k, 22 - 13.6 * k], [x, 22 - 12.8 * k], [x + 8 * k, 22 - 13.6 * k]], 0.2 * k + 0.1, RP, { cast: false }); [MOFU[0], SAIL, MOFU[1], MOFU[2]].forEach((m, q) => K.poly([[x + (q * 3.6 - 7) * k, 22 - 13.2 * k], [x + (q * 3.6 - 4) * k, 22 - 13 * k], [x + (q * 3.6 - 4.2) * k, 22 - (7.6 - q % 2) * k], [x + (q * 3.6 - 6.8) * k, 22 - (7.2 - q % 2) * k]], m, { cast: false }, 0)); } } }), a * 0.8);
      return { y, k, a, L, bd, fr, by }; });
    return { paint() { }, tick(g, s) {
      const p = sm(3.6, 6.2, s), o = D * (1 - p); g.save(); g.translate(0, -D * p); g.drawImage(sky, f.x0, f.y0, f.w, f.h + D); g.restore(); if (p <= 0) return; g.save(); g.translate(0, o);
      T.forEach(({ y, k, a, L, bd, fr }, r) => { put(g, bd, 0, y + 19 * k); const at = L.map((h) => [h.x + (h.mv ? (s - 5) * 2.1 : 0), h.y + sin(s * (0.55 + (h.p % 1) * 0.3) + h.p) * 2.4 * k]); g.lineCap = 'round'; for (const [x, yy] of at) for (const d of [-1, 1]) for (const [c, w] of [[`rgba(70,50,42,${1 - a * 0.7})`, 1.7], [`rgba(196,166,118,${1 - a * 0.4})`, 0.95]]) { g.strokeStyle = c; g.lineWidth = w * k + 0.1; g.beginPath(); g.moveTo(x + d * 7 * k, yy - 33 * k); g.lineTo(x + d * 6 * k, y - D - 60); g.stroke(); }
        if (L.some((h) => h.mv)) { g.strokeStyle = 'rgba(96,72,56,0.8)'; g.lineWidth = 0.7 * k; g.beginPath(); g.moveTo(f.x0, y - 36 * k); g.lineTo(f.x1, y - 36 * k); g.stroke(); } L.forEach((h, i) => { const [x, yy] = at[i]; if (h.mv) { for (const d of [-1, 1]) { g.fillStyle = '#5a4034'; g.beginPath(); g.arc(x + d * 7 * k, y - 36 * k, 1.9 * k, 0, TAU); g.fill(); g.fillStyle = '#c8a07a'; g.beginPath(); g.arc(x + d * 7 * k, y - 36 * k, 0.8 * k, 0, TAU); g.fill(); } } put(g, house(h.t, r), x, yy - 13 * k); }); put(g, fr, 0, y + 19 * k - 22); g.save(); g.globalCompositeOperation = 'screen'; LM[r].forEach(([x, dy], i) => glow(g, x, y + 19 * k + dy, 13 * k, '255,170,76', (0.62 + 0.08 * sin(s * 3 + i * 2)) * (1 - a * 0.5))); at.forEach(([x, yy], i) => { for (const [wx, wy] of HW[L[i].t]) glow(g, x + wx * k, yy + wy * k, 9 * k, '255,160,70', 0.1 * (1 - a * 0.5)); }); g.restore(); });
      g.restore(); g.save(); g.globalAlpha = p; g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#fff4e4'], [1, '#ffdcb4'])); g.restore(); } };
  });
}

// ═════ 月の 下の 帆の 丘（9-3）═════  布の 丘に、大きな うすい 船の 名前が ぬって ある（春風・大漁・二代目大漁）。足の 下を 過ぎて 行く ように、とても ゆっくり 動く
const FUNE = { 春: '1.8,1.6 8.2,1.5|1.2,3 8.8,2.9|.6,4.5 9.4,4.3|5,.4 4,3.4 .8,7|5.6,4.4 9.4,6.8|3.2,5.8 3.2,9.6|3.2,5.8 6.9,5.7! 6.9,9.6|3.2,7.6 6.9,7.5|3.2,9.4 6.9,9.4', 風: '2,1.2 1.9,6 .8,9.4|2,1.2 8,1.2! 8.1,7 9.4,9.4 9.8,7.8|6.4,2.4 3.4,3|3.4,4.3 3.4,6.3|3.4,4.3 6.6,4.3! 6.6,6.3|3.4,6.3 6.6,6.3|5,2.8 5,8.6|3,8.9 7,8.4|6.2,7.4 7.2,9.2', 大: '.8,3.6 9.2,3.4|5,.6 4.6,4.6 .8,9.4|5,3.8 6.4,6.8 9.4,9.2', 漁: '1,1.2 2.2,2.2|.5,4 1.8,4.8|.6,9.2 2.4,6.2|5.6,.4 3.2,3|5.2,1.4 7.4,1.4! 6.4,3|3.8,3.2 3.8,7|3.8,3.2 8.8,3.2! 8.8,7|3.8,5 8.8,5|3.8,6.9 8.8,6.9|6.3,3.2 6.3,6.9|3.4,8 2.8,9.4|5,8 5.2,9.3|6.8,8 7.2,9.2|8.6,7.8 9.4,9.2', 二: '1.8,2.6 8.2,2.4|.8,8.2 9.2,8', 代: '3,.6 .6,4.8|2.2,3.4 2.2,9.6|3.6,4 9.4,3.2|5.8,.8 6.6,6 9.2,9.2 9.6,7.6|7.6,.9 8.8,2.2', 目: '2.4,1 2.4,9.4|2.4,1 7.6,1! 7.6,9.4|2.4,3.8 7.6,3.8|2.4,6.5 7.6,6.5|2.4,9.2 7.6,9.2' };
Object.assign(ZI, FUNE);
function oka(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, Y = wide ? [-23, -15, -1, 17] : [-34, -22, -4, 30], M = [wide ? 46 : 22, wide ? -34 : -62], wv = [[0.03, 1.4, 3.4], [0.036, 3.1, 4], [0.026, 0.2, 5.4], [0.02, 2.2, 6.6]], crest = (j, x) => Y[j] + sin(x * wv[j][0] + wv[j][1]) * wv[j][2] + sin(x * wv[j][0] * 2.3 + j) * wv[j][2] * 0.3;
    // [丘, 字, まん中の x, 字の はば, 高さ, 下げ]
    const NM = wide ? [[1, '二代目大漁', 30, 54, 7, 1.8], [2, '大漁', -40, 50, 13, 3], [3, '春風', 26, 72, 23, 4.4]] : [[1, '二代目大漁', -8, 52, 11, 2], [2, '大漁', 14, 50, 21, 4], [3, '春風', -4, 74, 44, 7]];
    const lay = [0, 1, 2, 3].map((j) => { const pw = f.w + 24, c = makeCanvas(Math.round(pw * 4), Math.round(f.h * 4)), g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, pw * 2, f.h * 2); const x0 = -pw / 2, x1 = pw / 2, far = 1 - j / 3, top = Math.min(...Array.from({ length: 40 }, (_, i) => crest(j, mix(x0, x1, i / 39)))); g.beginPath(); g.moveTo(x0, f.y1); for (let x = x0; x <= x1; x += 1) g.lineTo(x, crest(j, x)); g.lineTo(x1, f.y1); g.closePath(); g.save(); g.clip();
      g.fillStyle = lin(g, 0, top, 0, top + (wide ? 40 : 70) * (0.4 + j * 0.24), [0, ['#7a8cba', '#8e9ec8', '#a4b2d6', '#b4c0de'][j]], [0.3, ['#5c6da0', '#6676a8', '#7080b0', '#7686b4'][j]], [1, ['#46548a', '#424e84', '#38437a', '#28305e'][j]]); g.fillRect(x0, f.y0, pw, f.h);
      for (let i = 0; i < 22; i++) { const x = mix(x0, x1, rnd(i, j + 40)), y = crest(j, x) + rnd(i, j + 41) * 34; glow(g, x, y, 14 + rnd(i, j + 42) * 18, i % 2 ? '206,218,246' : '30,38,84', 0.16, 4 + rnd(i, j + 43) * 5); }
      const flow = (d, a, w) => { for (const [q, c2] of [[0.5, `rgba(226,234,252,${a * 0.6})`], [0, `rgba(30,36,78,${a})`]]) { g.strokeStyle = c2; g.lineWidth = w; g.beginPath(); for (let x = x0; x <= x1; x += 2) g.lineTo(x, crest(j, x) + d + q * w + sin(x * 0.05 + d) * 0.6); g.stroke(); } }; for (const q of [1.9, 4.6]) flow(q * q * (0.7 + j * 0.62), 0.24, 0.3 + j * 0.12); for (let i = 0; i < 5 + far * 3; i++) { const x = mix(x0, x1, (i + rnd(i, j + 50)) / (5 + far * 3)), e = (x - (wide ? 0 : 0)) * 0.5, P = [[x, crest(j, x)], [x + e * 0.4 * (0.3 + j * 0.3), crest(j, x) + 14 + j * 6], [x + e * (0.3 + j * 0.3), crest(j, x) + 34 + j * 16]]; for (const [q, c2] of [[0.6, 'rgba(226,234,252,0.2)'], [0, 'rgba(30,36,78,0.3)']]) { g.strokeStyle = c2; g.lineWidth = 0.3 + j * 0.12; g.beginPath(); g.moveTo(P[0][0] + q, P[0][1]); g.quadraticCurveTo(P[1][0] + q, P[1][1], P[2][0] + q, P[2][1]); g.stroke(); } } // つぎ目
      const nm = NM.find((n) => n[0] === j); if (nm) { const [, t, cx, w, h, dy] = nm, n = [...t].length, cw = w / n, sc = cw / 10, at = (k, x, y) => { const v = y / 10, X = cx + ((k + 0.06 + x / 10 * 0.88) / n - 0.5) * w * mix(0.86, 1.06, v); return [X, crest(j, X) + dy + v * h]; }; g.lineCap = 'round'; g.lineJoin = 'round'; [...t].forEach((ch, k) => strokes(ch).forEach((P) => { const L = P.map(([x, y]) => at(k, x, y)), dr = (o, W2, c2, ds) => { g.setLineDash(ds); g.strokeStyle = c2; g.lineWidth = W2; g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y + o) : g.moveTo(x, y + o))); g.stroke(); }, b = Math.max(0.34, sc * 0.62) * (h / cw < 0.5 ? 0.8 : 1); dr(b * 0.5, b * 1.25, 'rgba(24,28,68,0.34)', []); dr(0, b, 'rgba(214,224,248,0.3)', []); dr(-b * 0.08, b * 0.56, 'rgba(244,248,255,0.4)', [b * 1.7, b * 1.3]); })); g.setLineDash([]); }
      g.restore(); g.lineWidth = 0.4 + j * 0.16; g.strokeStyle = 'rgba(236,242,255,0.85)'; g.beginPath(); for (let x = x0; x <= x1; x += 1) g.lineTo(x, crest(j, x) + 0.2); g.stroke(); return c; });
    return { paint(g) { box(g, f, lin(g, 0, f.y0, 0, Y[0] + 6, [0, '#0c1230'], [0.55, '#1e2a58'], [1, '#4c5e92'])); for (let i = 0; i < 90; i++) { const x = mix(f.x0, f.x1, rnd(i, 1)), y = mix(f.y0, Y[0], rnd(i, 2) ** 1.3), z = rnd(i, 3) < 0.15 ? 0.75 : 0.5; g.fillStyle = `rgba(226,234,255,${0.3 + rnd(i, 4) * 0.6})`; g.fillRect(x, y, z, z); } glow(g, ...M, 46, '170,196,250', 0.5); glow(g, ...M, 16, '230,240,255', 0.7); g.fillStyle = '#f6f4e6'; g.beginPath(); g.arc(...M, 7, 0, TAU); g.fill(); for (const [x, y, r] of [[-2, -1.6, 1.6], [2, 1.4, 2], [1.6, -3, 1]]) glow(g, M[0] + x, M[1] + y, r * 1.6, '196,200,206', 0.6); },
      tick(g, s) { const q = Math.min(s, 9); lay.forEach((c, j) => { const v = [0.15, 0.4, 0.9, 1.7][j]; g.drawImage(c, -c.width / 8 + 5 - q * v * 0.8, -c.height / 8 + q * v * 0.3, c.width / 4, c.height / 4); if (j === 3 || !j) return; g.fillStyle = 'rgba(120,140,196,0.1)'; g.fillRect(f.x0, Y[j] - 6, f.w, f.h); });
        g.fillStyle = '#28305e'; g.save(); g.globalCompositeOperation = 'screen'; const u = (s % 7) / 5; if (u < 1) glow(g, mix(f.x0, f.x1, u), Y[2] + 12, 50, '190,208,250', 0.2 * sin(u * PI), 16); glow(g, M[0], Y[0], 60, '150,176,236', 0.22, 22); g.restore(); vig(g, f, '6,8,30', 0.6); } };
  });
}

// ═════ 一針だけ、おそい（1-3）═════  トワの 手。すっ（0〜1）→ もどって、……すっ（1〜3.1。ここだけ おそい）→ また おなじ 速さ
const sleeveT = (K) => { K.tube([[84, 88], [66, 67], [55, 53]], [16, 15, 13.6], AI); K.tube([[45, 60], [54, 53.4], [63, 44]], [3.4, 3.8, 3.4], AI, { cast: true, bias: 0.14 }); K.crease([[70, 62], [66, 70], [68, 78]], 1.6, -0.3); K.crease([[60, 60], [66, 62], [74, 60]], 1.4, -0.26); };
const TSK = so(['#8a5648', '#ac7460', '#cc967c', '#e4b698', '#f4d4b8', '#fff0dc'], '#4a2826'), TNL = so(['#b88a78', '#d2a890', '#e8c6ae', '#f6dfcc', '#fff2e6', '#ffffff'], '#7a4a3c');
function osoi(W, H) {
  return scene(W, H, (f) => {
    const A = -0.07, L = 9.6, X = f.wide ? 18 : -8, o = { old: 2, skin: TSK, nails: TNL, sleeve: sleeveT }, st = fine(f.w, f.h, (K) => { const T = K.sub(0, 0, A), lo = T.poly([[-150, -6], [150, -6], [150, 160], [-150, 160]], SAIL, { n: [-0.08, -0.16], cast: true }, 0); weave(T, lo, -120, 0, 120, 100, 0, 2.6); const up = T.poly([[-150, -160], [150, -160], [150, 3], [60, 3.4], [0, 2.8], [-60, 3.4], [-150, 3]], SAIL, { n: [-0.16, -0.3], bias: 0.05, cast: true }, 2); weave(T, up, -120, -110, 120, 1, 0, 2.6); across(T, f, [[[-30, -24, -34, -28], 1.1], [[-58, -50, -62]]], [up]); across(T, f, [[[34, 40, 32, 38], 1.1], [[66, 60, 70]]], [lo]);
      const n = Math.ceil((f.x1 + 8 - X) / L); backStitch(T, [[X, 0], [X + n * L * 0.5, 0.1], [X + n * L, 0]], n, { big: 2.8, m: THR, pucker: 1 }); for (let i = 0; i < n; i++) { const x = X + i * L; T.crease([[x, -3.4], [x - 1, -8 - rnd(i, 1) * 3]].flatMap((p, q, a) => (q ? [p] : [p, [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2]])), 0.7, -0.12, [up]); }
      if (f.wide) holdHand(K, { ...o, x: -42, y: 17, a: 0.62, k: 0.8, pose: 'lay' }); }), one = fine(16, 8, (K) => backStitch(K, [[-L / 2, 0], [L / 2, 0]], 1, { big: 2.8, m: THR, pucker: 1 })),
      hd = fine(210, 210, (K) => { thumbHand(K, { ...o, part: 'back' }); { const a = [12.4, -9.9], b = [6.6, -7.3], n = [0.41, 0.91], q = (p, r, e = 0) => [p[0] + n[0] * r - e * 0.9, p[1] + n[1] * r + e * 0.42], LE = so(['#4a2c20', '#6a4430', '#8c6044', '#ac7e5a', '#caa07a', '#ecccaa'], '#2a1814'); K.poly([q(a, -5.5), q(b, -4.9), q(b, -2.6, 0.7), q(b, 0, 0.9), q(b, 2.6, 0.7), q(b, 4.9), q(a, 5.5), q(a, 2.8, 0.7), q(a, 0, 0.9), q(a, -2.8, 0.7)], LE, { cast: true, n: [-0.12, -0.3], bias: -0.04 }, 2); for (const [p, r, d] of [[a, 5, -1.1], [b, 4.5, 1]]) for (let i = -3; i < 4; i++) { const [x, y] = q([p[0] + d * 0.9 * -1, p[1] + d * 0.42], i * r / 3.6, 0.8 - abs(i) * 0.2); K.ink([[x - 0.3, y - 0.5], [x + 0.2, y + 0.5]], 2, '#f0d8b0', 0); } K.crease([q([9.6, -8.6], -4.4, 0.4), q([9.6, -8.6], -1.6, 0.9), q([9.6, -8.6], 1, 0.9)], 1, 0.26); } thumbHand(K, { ...o, part: 'thumb' }); }), nd = fine(60, 14, (K) => sailNeedle(K, -24, 0, 46, 1.25));
    const cyc = (s) => (s < 1 ? [0, s] : s < 3.1 ? [1, (s - 1) / 2.1] : [2 + Math.floor(s - 3.1), (s - 3.1) % 1]);
    return { paint(g) { full(g, st); }, tick(g, s0) { const [n, u] = cyc(Math.min(s0, 5.09)), m = Math.min(n, 4), d = sm(0, 0.2, u) * (1 - sm(0.2, 0.34, u)), up = sm(0.3, 0.72, u) * (1 - sm(0.8, 1, u)), nx = sm(0.8, 1, u), x0 = X - m * L; g.save(); g.rotate(A);
      for (let i = 0; i < m; i++) put(g, one, X - (i + 0.5) * L, 0); if (u > 0.3) { g.save(); const w = L * sm(0.3, 0.7, u); g.beginPath(); g.rect(x0 - w - 0.6, -5, w + 1, 10); g.clip(); put(g, one, x0 - L / 2, 0); g.restore(); }
      const px = x0 - L * mix(u < 0.3 ? 0 : 1, 1, nx) + 4 + up * 24 + (u < 0.3 ? 0 : 0) , py = 2 + d * 1.4 - up * 27, a = up * -0.16, S0 = [x0 - (u > 0.3 ? L : 0), 0.4], ex = px + 13, ey = py - 7, sag = 12 * (1 - up * 0.8);
      for (const [c, w] of [['#1c2c44', 1.7], ['#5c80a2', 0.95]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...S0); g.quadraticCurveTo(mix(S0[0], ex, 0.5) - 3, mix(S0[1], ey, 0.5) + sag, ex, ey); g.stroke(); }
      g.save(); g.globalCompositeOperation = 'multiply'; glow(g, px + 14, py + 16 + up * 8, 26, '70,54,70', 0.42 - up * 0.16, 17); g.restore(); put(g, nd, px - 0.4, py + 0.4, PI - 0.5 + a); put(g, hd, px + 4, py - 1, a); g.restore();
      g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.7, f.y0, f.x1 * 0.7, f.y1, [0, '#fffaf0'], [0.55, '#f6e6d2'], [1, '#c6b0b0'])); g.restore(); vig(g, f, '60,40,44', 0.3); } };
  });
}

const CUTS = { c_hari: hari, ...Object.fromEntries(['massugu', 'hodoku', 'ana'].map((k) => [`c_${k}`, (w, h) => nuime(w, h, k)])), c_mado: (w, h) => mado(w, h, 1), c_mado0: (w, h) => mado(w, h, 0), c_sanbashi: sanbashi, c_tegami: tegami, c_nafuda: nafuda, c_isu: isu, c_oreta: oreta, c_sora: sora, c_oka: oka, c_osoi: osoi };
export const CUTS18C = Object.keys(CUTS);
export const paintCut18c = (id, W, H) => CUTS[id]?.(W, H) || null;
strokes.zi = ZI; // 字を 足す 時（第4幕の かべ）
export { TSK, TNL, sleeveT, sailNeedle, shutHouse, TIER, HW, rope2, pulley, planks, PLK, HUL, ROF, RP, INS, strokes, handShade, shade };
