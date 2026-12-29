// 第6部 第1章 第4幕の 大写し: うろ（d_uro 77秒・d_futari・d_modosu・d_mittsu）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ
//   まぶしい 白い 帆の 丘。灰色の かべの 光。声も 音も ない 場面なので、絵も しずかに うごく
import { scene, fine, put, glow, vig, sm, mix, cl, rnd, so, full, box, lin, pg, TAU, thumbHand } from './c18d-cut-kit.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { standSide, standBack, neck, headSide } from './fuura-art.js';
import { shiroSit, shiroBack, shiroHead, shiroNeck, NECKS, OLD18, twig18 } from './c18d-bird.js';
import { turner, WBARK } from './c18d-cut-nest.js';

const { sin, cos, abs, sqrt, floor, min, max, PI } = Math;
// 場面10の 区切り（秒）
export const URO18D = { ho: 0, na: 6, chika: 10, tori: 18, heko: 23, suso: 27, aruku: 30, me: 40, oku: 45, mawasu: 48, tonari: 54, soto: 58, te: 70, iki: 73, end: 75, all: 77 };
const DRY = so(['#75706a', '#96918a', '#b6b1a8', '#d0ccc2', '#e6e3da', '#f8f6ee'], '#3e3a38');

// ───── 帆の 丘 ─────  まるく ふくらもうと して いる 布を、1ドットずつ ぬる
//   cx,cy … うろの まん中、A,B … うろの 口の 半分の はば・おくゆき、H … ふくらみの 高さ、P … つぎ布の 大きさ、dent … まん中の へこみ
const TINT = [[250, 249, 242], [240, 240, 234], [246, 241, 226], [232, 235, 236], [250, 246, 236], [236, 230, 218], [242, 244, 242], [244, 236, 228]];
const LV = 9;
export function dome(f, o) {
  const { cx = 0, cy, A, B, H, P = 0.16, dent = 0, rot = 0.24, light = [-0.3, -0.5], hem = 1 } = o, pw = Math.round(f.w * 4), ph = Math.round(f.h * 4), c = makeCanvas(pw, ph), g = c.getContext('2d'), im = g.createImageData(pw, ph), D = im.data, cr = cos(rot), sr = sin(rot);
  const inv = (x, y) => { const X = (x - cx) / A, q = cy - H * (1 - X * X) - y, d = B * B - 4 * H * q; if (d < 0) return null; const s = (-B + sqrt(d)) / (2 * H); return [X, s]; };
  const pt = (X, s) => [cx + X * A, cy + s * B - H * (1 - X * X - s * s)], du = 1 / A;
  const cell = (X, s) => { const p = X * cr + s * sr, q = -X * sr + s * cr, w = p + sin(q * 5) * 0.02, i = floor(w / P), u = w / P - i, j0 = q / (P * (1.5 + rnd(i, 7) * 0.9)) + rnd(i, 3) * 5, j = floor(j0); return [i, j, u * P, (1 - u) * P, (j0 - j) * P * 1.9, (1 - j0 + j) * P * 1.9, q]; };
  for (let py = 0; py < ph; py++) for (let px = 0; px < pw; px++) {
    const x = (px + 0.5 - pw / 2) / 4, y = (py + 0.5 - ph / 2) / 4, V = inv(x, y); if (!V) continue; const [X, s] = V, r = sqrt(X * X + s * s); if (r > hem) continue;
    const th = Math.atan2(s, X), k = 1.5 * H / max(A, B), C = cell(X, s), t = TINT[((C[0] * 5 + C[1] * 3) % 8 + 8) % 8];
    let v = 0.86 - (X * light[0] * -1.1 + s * light[1] * -1.1) * -k * 0.5; v += (s * -0.42) * min(1, k); // ふくらみの 明るさ
    v += sin(th * 17 + sin(r * 6) * 0.8) * 0.13 * r ** 3 + sin(th * 41 + r * 5) * 0.05 * r ** 2 + sin(X * 21 + s * 9 + sin(s * 13) * 1.4) * 0.028; // ひだ
    v += (0.5 - abs(C[2] / P - 0.5)) * 0.1 - 0.02; // つぎ布 1まいずつ、少し ふくらむ
    if (dent) { const e = sqrt((X / dent) ** 2 + ((s + 0.01) / (dent * 0.62)) ** 2); if (e < 2.4) v += e < 1 ? -0.16 * (1 - (s / dent) * 0.7) : -0.1 * (1 - (e - 1) / 1.4) * (0.6 + 0.4 * sin(th * 9)); }
    v += rnd(px * 0.37, py * 0.71) * 0.03; const e0 = min(C[2], C[3], C[4], C[5]) / du, seam = o.sw || 0.36; if (e0 < seam) v -= 0.17; else if (e0 < seam * 2.1) v += 0.06; else if (e0 > seam * 3 && e0 < seam * 4.4) { const L = (min(C[2], C[3]) < min(C[4], C[5]) ? C[6] : C[2]) / du / (seam * 5); if (L - floor(L) < 0.56) v -= 0.12; }
    const n = max(0, min(LV, Math.round(cl(v, 0, 1.02) * LV))) / LV, i = (py * pw + px) * 4, sh = [138, 148, 168]; for (let q = 0; q < 3; q++) D[i + q] = mix(sh[q], t[q], n ** 0.9) + (n > 0.92 ? 8 : 0); D[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); g.setTransform(4, 0, 0, 4, pw / 2, ph / 2);
  // 船の 名前（どれも 読めない）: 字の ような すじ
  if (o.names) for (let i = 0; i < o.names; i++) { const X0 = (rnd(i, 21) - 0.5) * 1.7, s0 = (rnd(i, 22) - 0.42) * 1.5; if (abs(X0) > 0.72 || s0 < -0.42 || X0 * X0 + s0 * s0 > 0.8 || X0 * X0 + s0 * s0 < (dent || 0.1) ** 2 * 5) continue; const n = 2 + floor(rnd(i, 23) * 3), z = P * (0.34 + rnd(i, 24) * 0.24), a = rot * -1 + (rnd(i, 25) - 0.5) * 0.3 + (i % 3 === 0 ? PI / 2 : 0); g.lineCap = 'round'; for (let k = 0; k < n; k++) for (let m = 0; m < 5; m++) { const u = (k * 1.25 + rnd(i * 9 + k, m) * 0.9 - n * 0.6) * z, w = (rnd(i * 9 + k, m + 9) - 0.5) * z, h = m % 2, l = z * (0.3 + rnd(i * 9 + k, m + 18) * 0.4), q = (U, W) => pt(X0 + U * cos(a) - W * sin(a), s0 + U * sin(a) + W * cos(a)), p0 = q(u - (h ? l / 2 : 0), w - (h ? 0 : l / 2)), p1 = q(u + (h ? l / 2 : l * 0.1), w + (h ? 0 : l / 2)); g.strokeStyle = `rgba(98,110,142,${(0.16 + rnd(i, 26) * 0.14) * cl((s0 + 0.9) * 1.1, 0.1, 1)})`; g.lineWidth = max(0.25, z * A * 0.1); g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke(); } }
  c.at = pt; return c;
}
// 灰色の かべの 光と、ながれる 雲
const wallSky = (g, f, s, y1, a = 1) => { box(g, f, lin(g, 0, f.y0, 0, y1, [0, '#c2cac8'], [0.55, '#e0e4dc'], [1, '#fdfcf0'])); g.save(); g.beginPath(); g.rect(f.x0, f.y0, f.w, f.h); g.clip(); for (let i = 0; i < 22; i++) { const w = 26 + rnd(i, 31) * 46, sp = (0.7 + rnd(i, 32) * 1.5) * a, span = f.w + w * 3, x = f.x0 - w * 1.5 + ((rnd(i, 33) * span + s * sp) % span), y = mix(f.y0, y1, rnd(i, 34)); glow(g, x, y, w, i % 3 ? '250,250,240' : '150,160,164', i % 3 ? 0.4 : 0.22, w * (0.16 + rnd(i, 35) * 0.16)); } g.restore(); };
const shine = (g, f, s, x, y, r, a = 0.3) => { g.save(); g.globalCompositeOperation = 'screen'; glow(g, x + sin(s * 0.13) * 4, y, r, '255,252,232', a + 0.05 * sin(s * 0.4)); g.restore(); };
const cool = (g, f) => { g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, '#fffdf6'], [0.6, '#f4f3ee'], [1, '#ccd0da'])); g.restore(); };
// まえもって ぜんぶ かかず、いる 時に 1まいずつ かく
const lazy = (n, fn) => { const m = []; return (i) => (m[cl(Math.round(i), 0, n - 1)] ||= fn(cl(Math.round(i), 0, n - 1) / max(1, n - 1))); }, one = (fn) => { let v; return () => (v ||= fn()); };
const mixP = (A, B, t) => A.map((p, i) => p.map((v, k) => mix(v, B[i][k], t)));

// ───── フウラ（よこ）─────  t … 0 立つ 〜 1 枝を 下に
const FN0 = [[-17, -50], [-26, -60], [-27, -71], [-21, -80], [-20, -87]], FN1 = [[-17, -50], [-32, -52], [-45, -44], [-50, -32], [-51, -22]], FH0 = [-22, -89, 0], FH1 = [-54, -16, -0.86];
const fuuraSide = (K, t, o = {}) => { const N = mixP(FN0, FN1, t), H = mixP([FH0], [FH1], t)[0]; const tip = [-21, 0.4], c = cos(H[2]), n = sin(H[2]); if (o.eda) twig18(K, H[0] + tip[0] * c - tip[1] * n, H[1] + tip[0] * n + tip[1] * c, H[2] + 0.1, 28, WBARK); standSide(K, { w: 0, lid: 0.24 }, { neck: N, head: H, pend: t > 0.3 ? [mixP([[-29, -58]], [[-31, -57]], t)[0], mixP([[-26, -49]], [[-30, -40]], t)[0], [-13, -56]] : undefined }); };
// すわる フウラ（目は あけて いる）。白い 鳥の となり
import { fuuraSuwaru } from './c18d-fuura-art.js';

// ───── 大写し ─────
const NEAR = (f) => (f.wide ? { cx: 6, cy: 150, A: 330, B: 150, H: 150, P: 0.085, sw: 0.5, rot: 0.3 } : { cx: 0, cy: 170, A: 260, B: 170, H: 158, P: 0.11, sw: 0.5, rot: 0.3 });
// 1. うろの ぜんぶ（木の ふち・石・帆の 丘・まん中に 白い 物）
function farShot(f) {
  const wide = f.wide, G = wide ? { cx: 0, cy: 22, A: 104, B: 24, H: 50 } : { cx: 0, cy: 34, A: 62, B: 26, H: 58 }, P = 0.13, hill = dome(f, { ...G, P, names: 60, dent: 0.055, sw: 0.26 }), top = G.cy - G.H, ay0 = top + 3, near = one(() => dome(f, { cx: 0, cy: ay0 + (G.cy - ay0) * 2, A: G.A * 2, B: G.B * 2, H: G.H * 2, P, names: 60, dent: 0.055, sw: 0.34 }));
  const rim = fine(f.w + 6, f.h, (K) => { // 木の ふち（手前）と、おもしの 石
    const N = 34; for (const q of [0, 1]) for (let i = 0; i <= N; i++) { const t = mix(-0.12, PI + 0.12, i / N), R = 1.02 + q * 0.09, x = G.cx + cos(t) * G.A * R, y = G.cy + sin(t) * G.B * R + q * 5, w = 6 + rnd(i, 41 + q) * 5, h = 9 + rnd(i, 43 + q) * 9; K.poly([[x - w, y + h], [x - w * 1.1, y - h * 0.1], [x - w * 0.5, y - h * (0.16 + rnd(i, 45 + q) * 0.16)], [x + w * 0.1, y - h * 0.1, 1], [x + w * 0.5, y - h * (0.2 + rnd(i, 46 + q) * 0.2)], [x + w * 1.1, y], [x + w, y + h * 2]], RIMB, { cast: true, bias: q ? -0.12 : 0.06, sph: [x - 2, y, w * 1.6, h * 2] }, 3); for (let k = 0; k < 3; k++) K.crease([[x - w * 0.6 + k * 3.4, y - h * 0.04], [x - w * 0.3 + k * 3.4, y + h * 0.4], [x - w * 0.5 + k * 3, y + h]], 0.5, -0.34); }
    K.poly([[-f.w, f.y1 + 20], [-f.w, G.cy + G.B + 20], [0, G.cy + G.B * 1.36 + 12], [f.w, G.cy + G.B + 20], [f.w, f.y1 + 20]], RIMB, { bias: -0.3, cast: false }, 4);
    for (let i = 0; i < 17; i++) { const t = mix(0.1, PI - 0.1, (i + rnd(i, 47) * 0.5) / 17), x = G.cx + cos(t) * G.A * 0.985, y = G.cy + sin(t) * G.B * 0.985, r = 2.2 + rnd(i, 48) * 1.6; K.ball(x, y - r * 0.3, r * 1.2, r * 0.86, RIMS, { cast: true }); } });
  const bird = fine(64, 48, (K) => shiroSit(K.sub(-3, 18, 0, 0.36), { shut: 1, eda: 1 })), im = (g, c, k, x, y) => { g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, x - c.width / 8 * k, y - c.height / 8 * k, c.width / 4 * k, c.height / 4 * k); g.restore(); };
  return { top, G, draw(g, s, z = 0, o = {}) { // z … 近づく 0〜1
    const k = mix(1, 1.9, z), ax = 0, ay = top + 3, br = sin(s * 1.1) * 0.0016; wallSky(g, f, s, top + 26); if (o.edge) { glow(g, 0, top + 16, 120, '255,253,236', 0.5 * o.edge, 26); }
    g.save(); g.translate(ax, mix(ay, 4, z)); g.scale(k, k * (1 + br)); g.translate(-ax, -ay); if (k > 1.4) { const c = near(); g.drawImage(c, -c.width / 16, ay - (ay + c.height / 8) / 2, c.width / 8, c.height / 8); } else g.drawImage(hill, -hill.width / 8, -hill.height / 8, hill.width / 4, hill.height / 4); g.drawImage(rim, -rim.width / 8, -rim.height / 8, rim.width / 4, rim.height / 4); if (o.edge) { g.lineWidth = 0.7; g.strokeStyle = `rgba(255,254,244,${0.75 * o.edge})`; g.beginPath(); for (let X = -1; X <= 1.001; X += 0.04) { const S0 = -G.B / (2 * G.H); g.lineTo(G.cx + X * G.A, G.cy + S0 * G.B - G.H * (1 - X * X - S0 * S0)); } g.stroke(); }
    g.save(); g.globalCompositeOperation = 'multiply'; glow(g, 0, ay + 3, 9, '120,130,154', 0.55, 2.6); g.restore(); im(g, bird, 0.3, 0, ay - 2.4); if (o.pair) im(g, o.pair(), 0.3, -7, ay - 2);
    g.restore(); cool(g, f); shine(g, f, s, wide ? -20 : -6, top - 4, wide ? 90 : 70, 0.42 + (o.hot || 0)); vig(g, f, '46,52,66', 0.4, 0.7); } };
}
const RIMB = so(['#362c26', '#4e4036', '#6a5a4a', '#887660', '#aa987e', '#d2c4a8'], '#1e1815'), RIMS = so(['#4a4c50', '#64676a', '#828584', '#a2a49e', '#c4c5bc', '#e8e8dc'], '#26282c');
// 2. 顔の 大写し: 目を とじて いる。すりへった くちばしに、枝が 1本
function headShot(f) {
  const wide = f.wide, k = wide ? 2.5 : 1.7, gnd = dome(f, { ...NEAR(f), cy: wide ? 176 : 200 }), c = fine(f.w + 6, f.h + 6, (K) => { const Q = K.sub(wide ? 84 : 62, wide ? 152 : 116, 0, k); shiroSit(Q, { shut: 1, lid: 0.5, eda: 1 }); });
  return (g, s) => { wallSky(g, f, s, 20); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); const b = sin(s * 1.1) * 0.35; g.drawImage(c, -c.width / 8, -c.height / 8 + b, c.width / 4, c.height / 4); cool(g, f); shine(g, f, s, wide ? 40 : 10, f.y0, 90, 0.34); vig(g, f, '46,52,66', 0.4, 0.7); };
}
// 3. ひきの 1わ: すわって いる 所だけ、帆が へこんで いる
function dentShot(f) {
  const wide = f.wide, k = wide ? 0.72 : 0.5, y = wide ? 24 : 20, N = NEAR(f), gnd = dome(f, N), c = fine(f.w, wide ? 80 : 70, (K) => shiroSit(K.sub(wide ? -6 : -7, wide ? 26 : 18, 0, k), { shut: 1, eda: 1 })), cy = y - (wide ? 26 : 18), wx = (wide ? -6 : -7) + 1;
  return (g, s) => { wallSky(g, f, s, 0); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); hollow(g, wx, y + 1, 45 * k, 13 * k); g.drawImage(c, -c.width / 8, cy - c.height / 8 + sin(s * 1.1) * 0.16, c.width / 4, c.height / 4); lip(g, wx, y + 1, 45 * k, 13 * k); cool(g, f); shine(g, f, s, 0, f.y0 + 10, 100, 0.3); vig(g, f, '46,52,66', 0.36, 0.7); };
}
// 体の 形の へこみ: 中の かげ・手前の ふち（布が もり上がる）・よった しわ
const hollow = (g, x, y, a, b) => { g.save(); g.globalCompositeOperation = 'multiply'; glow(g, x, y - b * 0.4, a * 1.3, '112,122,148', 0.8, b * 1.7); glow(g, x, y, a, '96,106,134', 0.5, b); g.restore(); g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const t = (i + rnd(i, 50) * 0.6) / 15 * TAU, r1 = 1.3 + rnd(i, 51) * 0.4, dy = -b * 0.3, P = (q, e) => [x + cos(t) * a * q + e, y + dy + sin(t) * b * 1.2 * q + e]; for (const [e, c] of [[0.5, 'rgba(255,255,250,0.5)'], [0, 'rgba(128,138,164,0.42)']]) { g.strokeStyle = c; g.lineWidth = 0.6; g.beginPath(); g.moveTo(...P(1.04, e)); g.quadraticCurveTo(...P(mix(1.04, r1, 0.5), e + 0.8), ...P(r1, e)); g.stroke(); } } };
// 手前の ふち: 布が もり上がって、体の 下を かくす
const lip = (g, x, y, a, b) => { const T = (i) => mix(0.16, PI - 0.16, i / 28), up = [], lo = []; for (let i = 0; i <= 28; i++) { const t = T(i), k = sin((t - 0.16) / (PI - 0.32) * PI) ** 0.6, w = sin(i * 1.3) * 0.4 * k; up.push([x + cos(t) * a, y - b * 0.62 + sin(t) * b * 0.9 - 1.8 * k + w]); lo.push([x + cos(t) * a * 1.1, y - b * 0.4 + sin(t) * b * 1.2 + 3 * k]); } const q = g.createLinearGradient(0, y - b * 0.6, 0, y + b * 1.2); q.addColorStop(0, '#f0f0ea'); q.addColorStop(0.5, '#fbfaf2'); q.addColorStop(0.72, 'rgba(236,237,234,0.9)'); q.addColorStop(1, 'rgba(226,228,230,0)'); g.fillStyle = q; g.beginPath(); up.forEach((p) => g.lineTo(...p)); lo.reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); g.lineCap = g.lineJoin = 'round'; for (const [d, w, c] of [[0, 0.7, 'rgba(92,102,130,0.8)'], [0.8, 0.8, 'rgba(255,255,252,0.95)']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); up.forEach(([X, Y]) => g.lineTo(X, Y + d)); g.stroke(); } for (let i = 3; i < 26; i += 4) { const p = up[i], r = lo[28 - i]; g.strokeStyle = 'rgba(128,138,164,0.36)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(p[0], p[1] + 1.4); g.quadraticCurveTo(mix(p[0], r[0], 0.4), mix(p[1], r[1], 0.5), mix(p[0], r[0], 0.9), mix(p[1], r[1], 0.8)); g.stroke(); } };
// 4. すそで 止まって いる みんな（後ろすがた・逆光）。まん中が トワ
const FIG = [[-46, 1, 'p'], [-31, 1.12, 'n'], [-17, 0.94, 'h'], [0, 0.98, 't'], [15, 0.8, 's'], [29, 1.06, 'q'], [43, 0.9, 'r']];
const SHA = so(['#1c1e28', '#222530', '#2a2d39', '#343844', '#454a55', '#7c8286'], '#14151c'), SHB = so(['#23222b', '#2a2933', '#33313c', '#403d47', '#54505a', '#8a878a'], '#16151c'), SHW = so(['#3a3c48', '#474a56', '#585b66', '#6e727a', '#8e9296', '#d0d2ca'], '#1c1d26');
function figure(K, x, y, z, w, sag = 0) {
  const T = K.sub(x, y, 0, z), man = w === 'n' || w === 'q' || w === 'p', B = man ? SHA : SHB, sh = man ? 5.6 : 4.2, skirt = w === 't' || w === 's';
  for (const d of [-1, 1]) T.tube([[d * 2, -15], [d * 2.2, -8], [d * 2.4, -1]], [2.3, 1.8, 1.5], SHA); for (const d of [-1, 1]) T.poly([[d * 0.8, -1.6], [d * 3.8, -1.6], [d * 4.4, 0.6], [d * 0.8, 0.6]], SHA, { cast: false }, 2);
  if (w === 'h') for (const d of [-1, 1]) { T.poly([[d * 1, -27], [d * 5, -31], [d * 8.6, -27], [d * 9, -18], [d * 7.4, -8, 1], [d * 5.6, -12], [d * 3.6, -9, 1], [d * 2, -16]], SHW, {}, 3); T.crease([[d * 5, -28], [d * 6.6, -20], [d * 7, -11]], 0.6, -0.4); }
  T.poly(skirt ? [[-sh, -28], [-1.8, -30], [1.8, -30], [sh, -28], [3.4, -20], [6.2, w === 't' ? -4 : -9], [0, w === 't' ? -3 : -8], [-6.2, w === 't' ? -4 : -9], [-3.4, -20]] : [[-sh, -28], [-1.8, -30], [1.8, -30], [sh, -28], [sh * 0.86, -19], [sh * 0.94, -11.6], [0, -11], [-sh * 0.94, -11.6], [-sh * 0.86, -19]], B, {}, 4);
  for (const d of [-1, 1]) { const e = w === 't' ? [[d * (sh - 0.4), -27.4], [d * 6, -21.6], [d * 2, -18.4]] : [[d * (sh - 0.4), -27.4 + sag], [d * (sh + 1.2), -21 + sag], [d * (sh + 0.6), -14.6 + sag * 0.6]]; T.tube(e, [1.8, 1.5, 1.2], B); if (w !== 't') T.ball(d * (sh + 0.5), -13.8 + sag * 0.6, 1.3, 1.5, B); }
  if (w === 't') { T.tube([[-3.4, -20], [0, -19.4], [3.4, -20]], 0.7, SHW, { cast: false }); for (const d of [-1, 1]) T.lock([0, -19.4], [d * 1.8, -16.6], [d * 2, -12.6], 0.9, SHW); }
  const hy = -35 + sag * 0.7; T.tube([[0, -30], [0, hy + 2]], 1.7, B); T.ball(0, hy, 3.9, 4.5, w === 't' ? SHW : B); if (w === 't') T.ball(0, hy + 2.4, 2.4, 2.1, SHW); if (w === 's') for (const d of [-1, 1]) T.lock([d * 3, hy - 1], [d * 6, hy + 1.6], [d * 6.6, hy + 8], 1.7, B); if (w === 'h') T.lock([0, hy - 2], [2.4, hy + 5], [0.8, hy + 13], 3, B); if (w === 'n') { T.poly([[-6.4, hy - 0.4], [0, hy - 1.8], [6.4, hy - 0.4], [0, hy + 1]], B, {}, 3); T.poly([[-3.6, hy - 1], [-3, hy - 6], [3, hy - 6], [3.6, hy - 1]], B, {}, 3); } if (w === 'q' || w === 'p') for (const a of [-2.4, -1.9, -1.4, -0.9]) T.lock([cos(a) * 2, hy + sin(a) * 2], [cos(a) * 4.4, hy + sin(a) * 4.8], [cos(a) * 5.4 + 0.6, hy + sin(a) * 6], 1.3, B); if (w === 'r') T.poly([[-4.2, hy + 1], [-4.4, hy - 3], [0, hy - 5], [4.4, hy - 3], [4.2, hy + 1], [3.6, hy + 5], [-3.6, hy + 5]], B, {}, 3);
}
function hemShot(f, iki) {
  const wide = f.wide, N = { cx: 0, cy: 60, A: wide ? 190 : 130, B: 60, H: wide ? 92 : 104, P: 0.1, dent: 0.05, sw: 0.4, names: 40 }, gnd = dome(f, N), top = N.cy - N.H, z = wide ? 1.02 : 0.76, L = wide ? FIG : FIG.filter((q) => q[2] !== 'p' && q[2] !== 'r'), y = wide ? 46 : 74;
  const row = lazy(iki ? 4 : 1, (t) => fine(f.w, 60, (K) => L.forEach(([x, k, w], i) => figure(K, x * (wide ? 1.5 : 1.12), 24 + (i % 2) * 1.6 + abs(x) * 0.04, z * k, w, iki && w === 's' ? t * 1.7 : 0)))), bird = fine(64, 30, (K) => shiroSit(K.sub(-2, 12, 0, 0.26), { shut: 1 })), rim = fine(f.w + 6, 100, (K) => { K.poly([[-f.w, 60], [-f.w, -5], [-f.w * 0.2, -9], [0, -8], [f.w * 0.3, -10], [f.w, -4], [f.w, 60]], RIMB, { bias: -0.2, n: [0, -0.3] }, 4); for (let i = 0; i < 26; i++) { const x = mix(f.x0, f.x1, i / 25); K.crease([[x, -7 + rnd(i, 3) * 3], [x + 4, 0], [x + 2, 10]], 0.7, -0.3); } for (let i = 0; i < 9; i++) K.ball(mix(f.x0, f.x1, (i + rnd(i, 5) * 0.6) / 9), -8, 3.4 + rnd(i, 6) * 2, 2.6 + rnd(i, 7), RIMS); });
  return (g, s) => { wallSky(g, f, s, top + 30); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); put(g, bird, 3, top + 2); cool(g, f); shine(g, f, s, 0, top, 90, 0.5); put(g, rim, 0, y + 8); const u = iki ? sm(0.2, 1.2, s) : 0, r = row(u * 3); put(g, r, 0, y - 22); g.save(); g.globalCompositeOperation = 'screen'; if (iki) { const q = L.find((v) => v[2] === 's'), v = cl((s - 0.4) / 1.5); glow(g, q[0] * (wide ? 1.5 : 1.12) + 3 + v * 8, y - 24 - v * 5, 3 + v * 7, '250,252,250', 0.6 * sin(v * PI)); } g.restore(); g.save(); g.globalCompositeOperation = 'screen'; glow(g, 0, y - 34, wide ? 100 : 60, '255,252,232', 0.3, 30); g.restore(); vig(g, f, '26,30,44', 0.46, 0.66); };
}
// 5. フウラが 歩いて 行く（10秒）。足あとが 1つずつ のこる
function walkShot(f) {
  const wide = f.wide, N = { cx: 0, cy: 54, A: wide ? 170 : 96, B: 70, H: wide ? 84 : 104, P: 0.12, dent: 0.075, sw: 0.4, names: 46 }, gnd = dome(f, N), top = N.cy - N.H, bird = fine(100, 44, (K) => shiroSit(K.sub(-3, 18, 0, 0.42), { shut: 1, eda: 1 }));
  const Y = (u) => mix(f.y1 + 6, top + 17, 1 - (1 - u) ** 1.5), Z = (u) => mix(wide ? 0.68 : 0.74, 0.2, 1 - (1 - u) ** 1.5), X = (u) => (wide ? -22 : -14) + sin(u * 3) * 3 + u * (wide ? 8 : 4), S = 10, im = []; const get = (u, w) => { const i = min(S - 1, floor(u * S)), k = i * 2 + w; return (im[k] ||= [fine(80, 110, (K) => { const Q = K.sub(0, 50, w ? 0.03 : -0.03, Z(i / (S - 1))); twig18(Q, 0, -82, 0.06, 30, WBARK); standBack(Q, { w: w ? 1 : -1 }, { step: w ? 1 : -1 }); }), 0])[0]; };
  return (g, s) => { const u = cl(s / 9.6), n = 21, p = u * n; wallSky(g, f, s, top + 30); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); put(g, bird, wide ? 6 : 4, top + 0.6);
    for (let i = 0; i < p; i++) { const v = i / n, k = Z(v), d = i % 2 ? 1 : -1, x = X(v) + d * 6.4 * k, y = Y(v) - 1; g.save(); g.translate(x, y); g.scale(k * 1.5, k * 0.9); for (const [q, c] of [[0.7, 'rgba(255,255,250,0.9)'], [0, 'rgba(92,100,130,0.8)']]) { g.strokeStyle = c; g.lineWidth = 1.3; g.lineCap = 'round'; for (const a of [-2.2, -1.57, -0.94]) { g.beginPath(); g.moveTo(0, q); g.lineTo(cos(a) * 5, sin(a) * 5 + q); g.stroke(); } } g.restore(); }
    const w = floor(p) % 2, hop = abs(sin(p * PI)) * 0.8 * Z(u), c = get(u, w); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, X(u) + 4 * Z(u), Y(u) + 1, 24 * Z(u), '90,98,130', 0.7, 6 * Z(u)); g.restore(); put(g, c, X(u), Y(u) - 50 - hop); cool(g, f); shine(g, f, s, 0, top, 90, 0.42); vig(g, f, '46,52,66', 0.4, 0.7); };
}
// 6. 二羽の 前: 目が あく（me）・枝を 置く（oku）・となりに すわる（tonari）
const W0 = NECKS.me, W1 = NECKS.oku;
function faceShot(f) {
  const wide = f.wide, k = wide ? 1.02 : 0.66, fk = k * 0.56, wx = wide ? 48 : 29, wy = wide ? 45 : 32, fx = wide ? -57 : -36, fy = wide ? 40 : 30, gnd = dome(f, { ...NEAR(f), cy: wide ? 168 : 178 }), W_ = (S) => fine(f.w + 60, f.h, (K) => shiroSit(K.sub(wx, wy, 0, k), S));
  const eye = lazy(4, (t) => W_({ pose: 'me', shut: t < 0.1, lid: mix(0.86, 0.2, t), eda: 1, look: [-0.5, 0.2] })), put2 = lazy(7, (t) => W_({ pose: 'me', neck: mixP(W0[0], W1[0], t), head: mixP([W0[1]], [W1[1]], t)[0], lid: 0.34, look: [-0.5, 0.4] })), tw = (l, m) => fine(60, 16, (K) => twig18(K, 0, 0, 0, l, m)), t1 = one(() => tw(30 * fk, WBARK)), t2 = one(() => tw(34 * k, DRY));
  const fu = lazy(7, (t) => flipCanvas(fine(120, 90, (K) => fuuraSide(K.sub(-10, 40, 0, fk), t, { eda: 1 })))), fu2 = lazy(7, (t) => flipCanvas(fine(120, 90, (K) => fuuraSide(K.sub(-10, 40, 0, fk), t))));
  const at1 = [fx + (54 + 12) * fk - 10, fy - 2], tipW = [wx + (W1[1][0] - 8) * k, wy - 1.4];
  const bg = (g, s) => { wallSky(g, f, s, 14); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); hollow(g, wx + k, wy + 1, 45 * k, 13 * k); }, fin = (g, s) => { lip(g, wx + k, wy + 1, 45 * k, 13 * k); cool(g, f); shine(g, f, s, wide ? -10 : 0, f.y0, 90, 0.32); vig(g, f, '46,52,66', 0.36, 0.7); }, W = (g, c, s) => g.drawImage(c, -c.width / 8, -c.height / 8 + sin(s * 1.1) * 0.2, c.width / 4, c.height / 4), F = (g, c) => { g.save(); g.globalCompositeOperation = 'multiply'; glow(g, fx, fy + 1, 26 * fk / 0.56, '86,96,126', 0.6, 6); g.restore(); put(g, c, fx, fy - 40); };
  return { me(g, s) { bg(g, s); W(g, eye(sm(1.6, 3.4, s) * 3), s); F(g, fu(0)); fin(g, s); },
    // 0〜1.5 フウラが 置く。1.5〜3 白い 鳥が、自分の 枝を 置く
    oku(g, s) { const a = sm(0, 0.7, s), b = sm(0.9, 1.5, s), c = sm(1.3, 2.1, s), d = sm(2.35, 3, s); bg(g, s); if (s >= 0.8) put(g, t1(), at1[0] + 1, at1[1] + 1, 0.18); if (s >= 2.2) put(g, t2(), tipW[0], tipW[1], -0.05); const q = s < 2.2 ? c : 1 - d; if (q < 0.02 && s < 2.2) W(g, eye(3), s); else W(g, put2(q * 6), s); if (s < 2.2 && q > 0.02) { const H = mixP([W0[1]], [W1[1]], Math.round(q * 6) / 6)[0], cc = cos(H[2]), n = sin(H[2]), tp = [-10.6 * 1.12, 2 * 1.12]; put(g, t2(), wx + (H[0] + tp[0] * cc - tp[1] * n) * k, wy + (H[1] + tp[0] * n + tp[1] * cc) * k + sin(s * 1.1) * 0.2, 0.1); } F(g, s < 0.8 ? fu(a * 6) : fu2((1 - b) * 6)); fin(g, s); } };
}
// 7. 白い 大鳥が、枝の 向きを 直す（巣の フウラと おなじ）
function turnShot(f) {
  const wide = f.wide, gnd = dome(f, { cx: 0, cy: 260, A: 420, B: 240, H: 330, P: 0.13, sw: 0.7, rot: -0.12 }), O = OLD18, own = fine(100, 24, (K) => { const Q = K.sub(0, 0, 0, 1); twig18(Q.sub(0, 0, 0, 2.2), 0, 0, 0, 30, DRY); });
  const T = turner(f, { k: 3.4, tip: [-11, 2], far: 1.36, sh: 0.4, neck: (K) => shiroNeck(K, [[52, 8], [38, 11], [24, 11], [12, 6], [4, 1]], 11, 5), head: (K, op) => shiroHead(K, { lid: 0.32, look: [-0.5, 0.6], open: op * 1.4 }), beak: (K) => K.poly([[-9.2, -2.4], [-11.6, -0.9], [-12.4, 1], [-11.8, 2.3], [-10.4, 2.2], [-8.6, 1.7]], O.B, { cast: false }, 4) });
  return (g, u, s) => { box(g, f, '#e8e8e2'); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, wide ? -12 : -14, wide ? 29 : 31, 40, '80,90,120', 0.4, 6); g.restore(); put(g, own, wide ? -12 : -12, wide ? 26 : 28, 0.16); T(g, u, s); cool(g, f); shine(g, f, s, wide ? 40 : 10, f.y0 + 6, 80, 0.26); vig(g, f, '46,52,66', 0.4, 0.62); };
}
// 8. となりに すわる → 9. 二羽が 外を 向く（後ろから）
function sideShot(f) {
  const wide = f.wide, k = wide ? 0.76 : 0.5, fk = k * 0.6, wx = wide ? 14 : 7, y = wide ? 27 : 20, gnd = dome(f, NEAR(f)), w = fine(f.w + 40, 90, (K) => shiroSit(K.sub(wx, 36, 0, k), { pose: 'me', lid: 0.3 })), fx = wide ? -56 : -29, st = one(() => fine(90, 80, (K) => fuuraSide(K.sub(6, 36, 0, fk), 0))), si = one(() => fine(90, 80, (K) => fuuraSuwaru(K.sub(6, 36, 0, fk), { w: 0 })));
  return (g, s) => { wallSky(g, f, s, 0); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); hollow(g, wx + k, y + 1, 45 * k, 13 * k); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, fx + 4, y + 3, 24 * k, '86,96,126', 0.7, 5); g.restore(); g.drawImage(w, -w.width / 8, y - 36 - w.height / 8 + sin(s * 1.1) * 0.16, w.width / 4, w.height / 4); lip(g, wx + k, y + 1, 45 * k, 13 * k); const u = sm(0.5, 1.5, s), c = s < 1 ? st() : si(); put(g, c, fx, y + 2 - 36 + (s < 1 ? u * 3 : (1 - u) * -3)); cool(g, f); shine(g, f, s, 0, f.y0 + 10, 100, 0.3); vig(g, f, '46,52,66', 0.36, 0.7); };
}
function backShot(f) {
  const wide = f.wide, k = wide ? 0.8 : 0.64, y = wide ? 33 : 32, gnd = dome(f, { ...NEAR(f), cy: wide ? 160 : 172 }), c = fine(f.w, 110, (K) => { shiroBack(K.sub(wide ? 15 : 11, 40, 0, k), { pose: 'soto', lid: 0.26, look: [-0.4, -0.1] }); fuuraBackSit(K.sub(wide ? -38 : -27, 42, 0, k * 0.6)); });
  return (g, s) => { wallSky(g, f, s, 16, 2.4); g.save(); g.globalCompositeOperation = 'screen'; const L = 0.5 + 0.5 * sin(s * 0.52 - 1); for (let i = 0; i < 4; i++) { const x = (wide ? 70 : 36) - i * 16 + sin(s * 0.16 + i) * 6; pg(g, [[x, f.y0], [x + 9, f.y0], [x - 34, 40], [x - 62, 40]], `rgba(255,250,226,${(0.08 + 0.12 * L) * (1 - i * 0.16)})`); } g.restore(); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); g.save(); g.globalCompositeOperation = 'multiply'; for (const [x, r] of [[wide ? 13 : 9, 46 * k], [wide ? -39 : -28, 24 * k]]) glow(g, x, y + 1, r, '80,90,122', 0.8, r * 0.2); g.restore(); g.drawImage(c, -c.width / 8, y - 40 - c.height / 8, c.width / 4, c.height / 4); cool(g, f); shine(g, f, s, wide ? 66 : 30, f.y0 + 4, 80, 0.3 + 0.16 * L); vig(g, f, '46,52,66', 0.36, 0.7); };
}
import { fuuraBackSit } from './c18d-fuura-art.js';
// 10. 前かけの はしを にぎって いた トワの 手が、はなす
import { TSK, TNL, sleeveT } from './c18c-cut-art.js';
const APR = so(['#747684', '#9698a0', '#b8babc', '#d6d7d2', '#eeede4', '#ffffff'], '#3c3e4a'), DRS = so(['#22283c', '#2e3650', '#3e4864', '#56627c', '#7a869a', '#b0bac4'], '#141826');
function handShot(f) {
  const wide = f.wide, bg = fine(f.w + 6, f.h + 6, (K) => { K.poly([[-150, -150], [150, -150], [150, 150], [-150, 150]], DRS, { cast: false, n: 'flat', bias: -0.1 }); for (const x of [-96, -66, 62, 88]) K.crease([[x, -90], [x + 4, -10], [x - 2, 90]], 2.4, -0.24); });
  const cloth = (t) => fine(f.w + 6, f.h + 6, (K) => { const w = wide ? 58 : 44, id = K.poly([[-w * 0.9, -130], [w * 0.8, -130], [w, 20], [w * 1.04, 46], [w * 0.5, mix(40, 48, t)], [mix(9, 14, t), mix(14, 47, t)], [mix(-3, -6, t), mix(6, 46, t)], [-w * 0.5, mix(38, 49, t)], [-w, 46], [-w * 0.98, 0]], APR, { cast: true, bias: 0.06 }, 4); const c = [mix(4, 6, t), mix(4, 26, t)]; for (let i = 0; i < 11; i++) { const a = -PI + 0.24 + i / 10 * (PI - 0.48), L = 28 + rnd(i, 61) * 26; K.crease([[c[0] + cos(a) * 9, c[1] + sin(a) * 7], [c[0] + cos(a) * L * 0.6 + 1, c[1] + sin(a) * L * 0.7], [c[0] + cos(a) * L * mix(1.1, 1.3, t), c[1] + sin(a) * L * 1.3]], mix(2, 1.1, t), i % 2 ? -0.2 : 0.16, [id]); } for (const y of [mix(44, 44, t)]) K.crease([[-w, y - 2], [-w * 0.5, y - mix(12, 1, t)], [w * 0.5, y - mix(10, 1, t)], [w, y - 2]], 0.8, -0.3, [id]); });
  const cs = lazy(4, cloth), hand = (t) => fine(240, 200, (K) => { const M = TSK, N = TNL, T = K.sub(4, 6, -0.12, 1.24); // 手の 甲を 見せて、布の はしを にぎる
    T.tube([[48, 34], [34, 20], [20, 8]], [9.8, 8.8, 9], M); T.tube([[120, 96], [70, 54], [42, 28]], [19, 17, 13.6], DRS); T.tube([[33, 37], [41, 28], [51, 18]], 1.8, DRS, { cast: false, bias: 0.16 }); const p = T.poly([[24, 16], [14, 19], [2, 14], [-6, 5], [-6, -4], [2, -9], [13, -9], [24, -1]], M, { sph: [6, 0, 21, 19], cast: false }, 5);
    for (let i = 3; i >= 0; i--) { const x = [-7, -3.6, 1.6, 7.6][i], y = [2, -4, -8, -10][i], L = [12.4, 14.4, 14, 11.4][i] * mix(1, 1.24, t), a = mix([2.3, 2.44, 2.6, 2.8][i], [2.36, 2.62, 2.86, 3.14][i], t), b = mix(a - 1.5, a - 0.24, t), q = [x + cos(a) * L * 0.62, y + sin(a) * L * 0.62], e = [q[0] + cos(b) * L * 0.62, q[1] + sin(b) * L * 0.62]; T.tube([[x + 5, y + 4], [x, y], q], [4.6, 4.5, 4], M); T.tube([q, [(q[0] + e[0]) / 2 + 0.2, (q[1] + e[1]) / 2], e], [4, 3.7, 3.1], M, { ol: 'soft' }); if (t > 0.5) { const n = T.sub(mix(q[0], e[0], 0.86), mix(q[1], e[1], 0.86) - 0.8, b); n.poly([[-1.8, -1.6], [1.6, -1.4], [2.4, 0], [1.6, 1.4], [-1.8, 1.4]], N, { cast: false }, 4); } T.crease([[x - 1.6, y - 1.6], [x + 0.2, y - 2.8], [x + 2, y - 2]], 0.7, -0.24); }
    T.tube([[16, 12], [8, 15], [mix(-1, 1, t), mix(12, 20, t)]], [5.4, 5, 4], M); for (const l of [[[4, -4], [10, 2], [17, 6]], [[-1, 0], [6, 6], [14, 10]]]) { T.crease(l.map(([x, y]) => [x + 1, y + 1]), 1.1, -0.2, [p]); T.crease(l, 0.8, 0.2, [p]); } for (const [x, y] of [[10, 6], [17, 1], [4, 9]]) T.glow(x, y, 1.6, 1.2, '#8a5648', 0.4); });
  const hs = lazy(5, hand); void thumbHand; void sleeveT;
  return (g, s) => { const t = sm(0.9, 1.9, s), d = sm(1.6, 3, s); full(g, bg); full(g, cs(sm(1, 1.7, s) * 3)); g.save(); g.globalCompositeOperation = 'multiply'; glow(g, 10, 14 + d * 6, 34, '60,64,92', 0.5, 24); g.restore(); put(g, hs(t * 4), 2 + d * 5, 4 + d * 5 + (s < 0.9 ? sin(s * 19) * 0.12 : 0), d * 0.08); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0, f.y0, f.x1, f.y1, [0, '#fffef6'], [1, '#b0b4c8'])); g.restore(); shine(g, f, s, -40, -50, 80, 0.3); vig(g, f, '30,34,52', 0.4, 0.6); };
}

export function uro(W, H) {
  return scene(W, H, (f) => {
    const far = one(() => farShot(f)), head = one(() => headShot(f)), dent = one(() => dentShot(f)), hem = one(() => hemShot(f, 0)), hem2 = one(() => hemShot(f, 1)), walk = one(() => walkShot(f)), face = one(() => faceShot(f)), turn = one(() => turnShot(f)), side = one(() => sideShot(f)), back = one(() => backShot(f)), hand = one(() => handShot(f)), U = URO18D;
    const pair = one(() => fine(46, 40, (K) => fuuraSuwaru(K.sub(0, 17, 0, 0.21), { w: 0 })));
    return { paint() {}, tick(g, s) {
      if (s < U.na) { far().draw(g, s, 0, { hot: 0.5 * (1 - sm(0, 2.4, s)) }); const w = 1 - sm(0, 1.8, s); if (w) box(g, f, `rgba(255,254,246,${w})`); } // まぶしい
      else if (s < U.chika) far().draw(g, s, 0.34, { edge: sm(6, 7, s) }); else if (s < U.tori) far().draw(g, s, mix(0.34, 1.6, sm(10, 18, s)));
      else if (s < U.heko) head()(g, s); else if (s < U.suso) dent()(g, s); else if (s < U.aruku) hem()(g, s - U.suso); else if (s < U.me) walk()(g, s - U.aruku); else if (s < U.oku) face().me(g, s - U.me); else if (s < U.mawasu) face().oku(g, s - U.oku); else if (s < U.tonari) turn()(g, s - U.mawasu, s); else if (s < U.soto) side()(g, s - U.tonari); else if (s < U.te) back()(g, s - U.soto); else if (s < U.iki) hand()(g, s - U.te); else if (s < U.end) hem2()(g, s - U.iki); else far().draw(g, s, 0.9, { pair });
      const E = [U.chika, U.tori]; void E;
    } };
  });
}
// 二羽だけ（6秒ずつ）
export function futari(W, H, o = {}) {
  return scene(W, H, (f) => { const face = one(() => faceShot(f)), turn = one(() => turnShot(f)), back = one(() => backShot(f)), p = o.step || 'me'; return { paint() {}, tick(g, s) { if (p === 'me') face().me(g, s); else if (p === 'oku') face().oku(g, s); else if (p === 'mawasu') turn()(g, s, s); else back()(g, s); } }; });
}
// もう 一針の あと: 体を 起こす → 羽を 半分 開く → 前より 低く すわる（11-3）
export function modosu(W, H) {
  return scene(W, H, (f) => { const wide = f.wide, k = wide ? 0.72 : 0.5, y = wide ? 30 : 26, gnd = dome(f, NEAR(f)), P = {}, c = (p, o) => (P[p] ||= fine(f.w + 20, 130, (K) => shiroSit(K.sub(wide ? -4 : -6, 50, 0, k), { pose: p, ...o })));
    return { paint() {}, tick(g, s) { const u = s < 1.4 ? 'me' : s < 3 ? 'okosu' : s < 5.4 ? 'hane' : s < 6 ? 'okosu' : 'low', wind = sm(0.4, 2.4, s) * (1 - sm(5.8, 7.4, s)), im = c(u, { lid: u === 'low' ? 0.5 : 0.1 }), j = u === 'low' ? 1.4 * (1 - sm(6, 6.5, s)) : 0; wallSky(g, f, s, 0, 1 + wind * 4); g.save(); g.translate(0, -wind * 3); g.drawImage(gnd, f.x0, f.y0, f.w, f.h + 4); g.restore(); if (u === 'me' || u === 'low') hollow(g, wide ? -3 : -5, y + 1, 45 * k * (u === 'low' ? 1.1 : 1), (u === 'low' ? 17 : 13) * k); else { g.save(); g.globalCompositeOperation = 'multiply'; glow(g, 0, y + 1, 40 * k, '86,96,126', 0.7, 6); g.restore(); } g.drawImage(im, -im.width / 8, y - 50 - im.height / 8 - wind * 3 + j + (u === 'hane' ? sin(s * 9) * 0.3 : 0), im.width / 4, im.height / 4); if (u === 'me' || u === 'low') lip(g, wide ? -3 : -5, y + 1, 45 * k * (u === 'low' ? 1.1 : 1), (u === 'low' ? 17 : 13) * k);
      if (wind > 0) { g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const v = (s * (0.7 + rnd(i, 71) * 0.5) + rnd(i, 72)) % 1, x = mix(f.x0, f.x1, rnd(i, 73)), yy = mix(f.y1, f.y0, v); g.strokeStyle = `rgba(255,255,250,${0.5 * wind * sin(v * PI)})`; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 5, yy - 9, x + 2, yy - 20); g.stroke(); } g.restore(); } cool(g, f); shine(g, f, s, 0, f.y0 + 10, 100, 0.3); vig(g, f, '46,52,66', 0.4, 0.7); } }; });
}
// 三つ、並んで すわって いる: 白い 鳥・フウラ・ねむる トワ（12-4。夕方の 光）
import { towaNemuru } from './c18d-people.js';
export function mittsu(W, H) {
  return scene(W, H, (f) => { const wide = f.wide, k = wide ? 0.72 : 0.48, y = wide ? 28 : 20, gnd = dome(f, NEAR(f)), wx = wide ? 26 : 11, c = fine(f.w + 30, 150, (K) => { shiroSit(K.sub(wx, 40, 0, k), { pose: 'me', lid: 0.42 }); fuuraSuwaru(K.sub(wx - 64 * k, 41.6, 0, k * 0.6), { w: 0, lid: 0.4 }); towaNemuru(K.sub(wx - (wide ? 119 : 86) * k, wide ? 43 : 70, 0, wide ? 0.92 : 0.8)); });
    return { paint() {}, tick(g, s) { wallSky(g, f, s, 0); g.save(); g.translate(0, sin(s * 1.1) * 0.5); g.drawImage(gnd, f.x0, f.y0, f.w, f.h); hollow(g, wx + k, y + 1, 45 * k, 13 * k); g.save(); g.globalCompositeOperation = 'multiply'; for (const [x, r] of [[wx - 62 * k, 24 * k], [wx - (wide ? 119 : 86) * k, 16 * k]]) glow(g, x, y + (wide || r > 14 * k + 3 ? 2 : 29), r, '86,90,120', 0.7, r * 0.22); g.restore(); g.drawImage(c, -c.width / 8, y - 40 - c.height / 8, c.width / 4, c.height / 4); lip(g, wx + k, y + 1, 45 * k, 13 * k); g.restore(); g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x1, f.y0, f.x0, f.y1, [0, '#ffeccc'], [0.5, '#f8dcc4'], [1, '#a8a2be'])); g.restore(); shine(g, f, s, wide ? 60 : 26, f.y0 + 8, 90, 0.3); vig(g, f, '50,42,66', 0.44, 0.68); } }; });
}
void neck; void headSide;
