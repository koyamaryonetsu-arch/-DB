// 第6部 第1章 第3幕の 大写し（画面 いっぱいの 絵）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ: (W, H) → { base, tick(g, 秒) }。短い 辺が 100たんい・原点は まん中・大事な 物は まん中の 90たんい
//   c_hari 握りが 指の 形に すりへった、三本の 針（11）・c_hitohari 一針 もどって いない ぬい目（12）・c_mado 全部 開いた 窓（7の おわり）
import { scene, fine, put, glow, vig, tone, weave, so, mix, sm, cl, rnd, holdHand, rr, THR, IRON, FELT, SAIL } from './c18a-cut-art.js';
import { backStitch } from './c18a-stitch.js';
import { makeCanvas } from './pixel.js';
import { AI } from './c18c-towa-art.js';

const { sin, cos, min, abs, PI } = Math, TAU = PI * 2;
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const box = (g, f, c) => { g.fillStyle = c; g.fillRect(f.x0, f.y0, f.w, f.h); };
const full = (g, c) => g.drawImage(c, -c.width / 8, -c.height / 8, c.width / 4, c.height / 4);
const pg = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const circ = (x, y, r, n = 18, b = r) => Array.from({ length: n }, (_, i) => [x + cos(i / n * TAU) * r, y + sin(i / n * TAU) * b]);
// 画面を よこぎる 長い しわ（crease の 点の 上限に かからない ように、わくの 中だけを ほそく かく）
const across = (K, f, L, ids) => { for (const [ys, w = 1] of L) { const P = ys.map((y, i) => [mix(f.x0 - 6, f.x1 + 15, i / (ys.length - 1)), y]); K.crease(P.map(([x, y]) => [x, y + 1.6]), 1.5 * w, -0.1, ids); K.crease(P, 0.8 * w, -0.24, ids); K.crease(P.map(([x, y]) => [x, y - 1.3]), 0.5 * w, 0.16, ids); } };
const cuff = (K) => { K.tube([[84, 88], [66, 67], [55, 53]], [17, 16, 14.6], AI); K.tube([[45, 60], [54, 53.4], [63, 44]], [3.8, 4.2, 3.8], AI, { cast: true, bias: 0.12 }); K.crease([[70, 62], [66, 70], [68, 78]], 1.6, -0.3); };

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
// 手の かげ（布に 落ちる だけ。手は かかない）: 形を ぬりつぶし、少しずつ ずらして うすく かさねる
const handShade = (o, al) => {
  const c = fine(200, 200, (K) => holdHand(K, { x: 0, y: 0, a: 0.2, k: 0.96, sleeve: cuff, ...o })), g = c.getContext('2d'), n = 17; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#3c3450'; g.fillRect(0, 0, c.width, c.height); g.restore();
  const b = makeCanvas(c.width, c.height), q = b.getContext('2d'); q.globalAlpha = al / n * 1.3; for (let i = 0; i < n; i++) { const d = i ? (i > 8 ? 9 : 4.5) : 0, t = i / 8 * TAU; q.drawImage(c, cos(t) * d, sin(t) * d); } return b;
};
const shade = (g, c, x, y, k = 1) => { g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(c, x - 100 * k, y - 100 * k, 200 * k, 200 * k); g.restore(); };

// ═════ 一針（12）═════
//   hitohari 左から もどって 重なる ぬい目。さいごの 1つだけ 真っ直ぐ 先へ（止まった 絵）
//   massugu 古い もどる ぬい目の となりに、真っ直ぐな 線が のびて 行く（10秒で 8針。その あと 止まる）
//   hodoku 真っ直ぐな 線を、先から 一針ずつ ほどく（8秒。小さな 穴だけ のこる）・ana 穴の 列と、一針だけ もどった ぬい目（布が 一度だけ 息を する）
const LS = 11.6, X8 = -50, P8 = 13; // もどる 針の 長さ・真っ直ぐな 線の はじまりと 間
function hitohari(W, H, mode) {
  return scene(W, H, (f) => {
    const A = -0.07, one = mode === 'hitohari', ox = one ? (f.wide ? 0 : -9) : 0, y0 = one ? 0 : -15, y1 = 12, st = fine(f.w, f.h, (K) => {
      const T = K.sub(ox, one ? -4 : 0, A), lo = T.poly([[-150, -20], [150, -20], [150, 160], [-150, 160]], SAIL, { n: [-0.08, -0.16], cast: true }, 0);
      weave(T, lo, -124, y0 + 5, 126, 126, 0, 2.6);
      const e = []; for (let x = 150; x >= -150; x -= 10) e.push([x, y0 + 3.4 + sin(x * 0.11) * 0.4 + (one && x > 0 ? min(1, x * 0.06) : 0)]);
      const up = T.poly([[-150, -160], [150, -160], ...e], SAIL, { n: [-0.16, -0.3], bias: 0.05, cast: true }, 2); weave(T, up, -124, -126, 126, y0 + 2, 0, 2.6);
      across(T, f, [[[-37, -31, -40, -34].map((y) => y + (one ? 0 : -8)), 1.1], [[-72, -64, -76]]], [up]); across(T, f, [[[46, 52, 45, 50], 1.1], [[84, 78, 88]]], [lo]);
      const n = f.wide ? (one ? 13 : 22) : (one ? 8 : 11), x1 = one ? -6 : f.wide ? 126 : 62; backStitch(T, [[x1 - n * LS, y0 + 0.2], [x1 - n * LS * 0.5, y0 - 0.1], [x1, y0]], n, { big: 3.1, m: THR, pucker: 1 });
      for (let i = 0; i < n; i++) { const x = x1 - i * LS; T.crease([[x - 1.6, y0 - 3.4], [x - 2.6, y0 - 8.4 - rnd(i, 1) * 3]], 1.1, -0.26, [up]); T.crease([[x - 0.2, y0 - 3.6], [x - 0.8, y0 - 8 - rnd(i, 2) * 3]], 0.7, 0.16, [up]); T.crease([[x - 1.2, y0 + 4], [x - 2, y0 + 9 + rnd(i, 3) * 2]], 0.9, -0.24); }
      if (one) {
        // 先へ 行った 一針: ぬい目の 線の 上に、重ならず、よらず、2倍の 長さで
        const a = 3.4, b = 31; for (const x of [a, b]) { T.dot(x, 0.4, 1.9, 1.5, '#37353d'); T.crease([[x - 2.6, 1.9], [x, 2.5], [x + 2.6, 1.9]], 0.7, 0.2); } straight(T, a, b, 0.3);
        T.tube([[b, 0.4], [b + 1.4, 8.6], [b + 4, 13.4], [b + 8.6, 15]], [1.1, 1, 1, 0.85], THR, { cast: true, ol: 'soft' }); // 糸: 一度だけ たるんで 針へ
        const N = T.sub(b + 7.6, 14.8, f.wide ? 0.5 : 1.1); sailNeedle(N, 0, 0, f.wide ? 46 : 38, 1.15);
      } else for (let i = 0; i <= 8; i++) for (const d of i < 8 && mode !== 'massugu' ? [0, P8 * 0.72] : []) { const x = X8 + i * P8 + d; T.dot(x, y1, 0.95, 0.75, '#4a4650'); T.crease([[x - 1.4, y1 + 1], [x, y1 + 1.4], [x + 1.4, y1 + 1]], 0.4, 0.2); }
      if (mode === 'ana') backStitch(T, [[X8 - LS * 0.2, y1], [X8 + LS * 0.8, y1]], 1, { big: 3.1, m: THR, pucker: 1 });
    }), sh = handShade(one ? { pose: 'lay', a: 0.5 } : { pose: 'pinch' }, one ? 0.36 : 0.4), na = f.wide ? 0.44 : 1.08, sp = one ? null : fine(24, 12, (K) => straight(K, -P8 * 0.36, P8 * 0.36, 0)), nd = one ? null : fine(60, 14, (K) => sailNeedle(K, -22, 0, 44, 1.15));
    const dawn = (g) => { g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.6, f.y0, f.x1 * 0.7, f.y1, [0, '#fff0d2'], [0.42, '#f2d4b4'], [1, '#8088ac'])); g.restore(); vig(g, f, '26,24,48', 0.5); };
    return { paint(g) { full(g, st); if (one) { shade(g, sh, f.wide ? -12 : -10, f.wide ? 31 : 36, 0.86); dawn(g); } },
      tick(g, s) {
        g.save(); g.translate(ox, one ? -4 : 0); g.rotate(A);
        if (one) { const u = cl((s - 0.8) / 4.2), x = mix(-60, 17, sm(0, 1, u)); g.globalCompositeOperation = 'screen'; glow(g, x, 0, 24, '255,226,170', 0.36 * sm(0, 0.12, u), 9); g.restore(); return; } // 朝の 光が ぬい目を たどって、先へ 行った 一針で 止まる
        const v = mode === 'massugu' ? cl(s / 10) * 8 : mode === 'hodoku' ? 8 - cl(s / 8) * 8 : 0, k = Math.floor(v), u = v - k; for (let i = 0; i < k; i++) put(g, sp, X8 + i * P8 + P8 * 0.36, y1);
        if (mode === 'massugu') { // すっ。次へ。— 針は 前へ しか 行かない
          const q = k >= 8 ? 1 : sm(0, 0.8, u), i = min(k, 7), xa = X8 + i * P8, len = P8 * 0.72 * q; if (k < 8 && q > 0.05) { g.save(); g.beginPath(); g.rect(xa - 2, y1 - 6, len + 2, 12); g.clip(); put(g, sp, xa + P8 * 0.36, y1); g.restore(); }
          const xe = k >= 8 ? X8 + 7 * P8 + P8 * 0.72 : xa + len, X = xe + 7, Y = y1 + 8 - sin(q * PI) * 3 * (k < 8 ? 1 : 0); line(g, [[xe, y1], [xe + 1.4, Y - 1], [X - 0.6, Y]]); put(g, nd, X + cos(na) * 21, Y + sin(na) * 21, na); shade(g, sh, X + 6, Y + 20, 0.9);
        } else if (mode === 'hodoku' && v > 0) { const xa = X8 + k * P8, q = 1 - u; if (u > 0.02) { g.save(); g.globalAlpha = 1; g.beginPath(); g.rect(xa - 2, y1 - 6, 2 + P8 * 0.72 * u, 12); g.clip(); put(g, sp, xa + P8 * 0.36, y1); g.restore(); } const X = xa + P8 * 0.72 * u, h = sin(q * PI) * 5; line(g, [[X, y1], [X + 4, y1 - 4 - h], [X + 13, y1 + 1 - h], [X + 21, y1 + 9]]); put(g, nd, X + 20, y1 - 5 - h * 0.7, PI - 0.4); shade(g, sh, X + 24, y1 + 18, 0.9); }
        g.restore();
        if (mode === 'ana') { const q = sin(cl((s - 1.4) / 2.4) * PI); g.save(); g.globalCompositeOperation = 'screen'; glow(g, mix(f.x0, f.x1, cl((s - 1.4) / 2.4)), 10, 60, '255,240,206', 0.3 * q, 90); g.restore(); }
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
const CUTS = { c_hari: hari, ...Object.fromEntries(['hitohari', 'massugu', 'hodoku', 'ana'].map((k) => [`c_${k}`, (w, h) => hitohari(w, h, k)])), c_mado: (w, h) => mado(w, h, 1), c_mado0: (w, h) => mado(w, h, 0) };
export const CUTS18C = Object.keys(CUTS);
export const paintCut18c = (id, W, H) => CUTS[id]?.(W, H) || null;
