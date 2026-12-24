// 第5部 第1章 第2幕「草の海」（第151回 絵の 係）: 地面に しく 大きな 1まいの 絵（map.prints の art つき。c15-scenery.js の printCanvas から よぶ。2D と 2.5D で おなじ 絵）
//   art: 'look' … 見はらし岩（平らな 岩の 上・南の がけ）／'rock' … 渡り鳥の 岩（高い 岩の 上。南は がけ・下は 流れる けしきと おなじ 草の 海）／'nest' … うずまきに たおれた 草
//   x・y … まん中の マス、w・h … 大きさ（マス）、cells … 岩の マス（[x, y] の ならび。rock だけ）・drop(x, y) … 南が 高い がけの マス・edge … 地図の 南の はしの 列
//   ※ 12/24 に 消えた。岩（rockSheet）は 記録の とおり、がけの しあげ・うずまきの 草は 合格した 画像を 見本に 作り直した もの
import { hash2, fbm } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const TOP = ['#a88c68', '#c4a67e', '#d6bc92', '#e4cda6', '#f0dfbc', '#fbf0d6'].map(hex), FACE = ['#c89a64', '#a87448', '#dab684', '#94643e', '#bc8a56'].map(hex), CRACK = hex('#a08260'), INK = hex('#4c3a34'), MOSS = ['#5c9c46', '#86c25a', '#b4dc78'].map(hex), LICH = ['#d8cf8a', '#c4c878'].map(hex);
const PR = 16;
// 岩の 板: いちばん 近い 点と 2ばんめの 点の 差（ひび）
function plates(x, y, k) {
  const X = Math.floor(x / k), Y = Math.floor(y / k); let a = 9, b = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const cx = X + i, cy = Y + j, px = (cx + 0.15 + hash2(cx, cy, 511) * 0.7) * k, py = (cy + 0.15 + hash2(cx, cy, 512) * 0.7) * k, d = Math.hypot(x - px, (y - py) * 1.25) / k; if (d < a) { b = a; a = d; id = hash2(cx, cy, 513); } else if (d < b) b = d; }
  return [b - a, id];
}
// inside(x, y) … マスで はかった きょり（内がわが マイナス）、cliff(x) … 南の がけの 高さ（ドット）、fall … がけの 下の かげ
function rockSheet(W, H, inside, o) {
  const cv = makeCanvas(W * PR, H * PR), g = cv.getContext('2d'), im = g.createImageData(W * PR, H * PR), q = im.data, w = W * PR, h = H * PR, D = new Float32Array(w * h), k = o.k || 2.3;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) D[y * w + x] = inside((x + 0.5) / PR, (y + 0.5) / PR) + (fbm(x / 11, y / 11, 21, 2) - 0.5) * (o.rough || 0.5);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 9 : D[y * w + x]), crack = (x, y) => plates((x + (fbm(x / 13, y / 13, 31, 2) - 0.5) * 22) / PR, (y + (fbm(x / 13, y / 13, 33, 2) - 0.5) * 22) / PR, k), last = new Int32Array(w).fill(-999), put = (i, c, a = 255) => { q[i] = c[0]; q[i + 1] = c[1]; q[i + 2] = c[2]; q[i + 3] = a; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = D[y * w + x], i = (y * w + x) * 4;
    if (d < 0) { // 上の 面
      last[x] = y;
      const [e, id] = crack(x, y), n = fbm(x / 23, y / 17, 41, 3), t = hash2(x, y, 43), ls = fbm(x / 9, y / 9, 47, 2);
      let c = mixc(TOP[2], TOP[4], Math.max(0, Math.min(1, n * 1.7 - 0.5 + (id - 0.5) * 0.7)));
      if (t > 0.985) c = mixc(c, TOP[5], 0.7); else if (t < 0.02) c = mixc(c, TOP[0], 0.5);
      if (ls > 0.64 && n > 0.4) c = mixc(c, LICH[t > 0.5 ? 1 : 0], 0.75);
      if (e < 0.046) c = CRACK; else { const [u] = crack(x - 2, y - 2), [v] = crack(x + 2, y + 2); if (u < 0.055) c = mixc(c, TOP[5], 0.75); else if (v < 0.055) c = mixc(c, TOP[0], 0.45); }
      const s = at(x, y + 3) >= 0, nw = at(x, y - 3) >= 0 || at(x - 3, y) >= 0; if (s) c = TOP[5]; else if (nw) c = mixc(c, TOP[5], 0.55); else if (at(x + 3, y) >= 0) c = TOP[1];
      if (d > -0.5 && fbm(x / 7, y / 7, 53, 2) > 0.58) c = MOSS[t > 0.7 ? 2 : t > 0.25 ? 1 : 0]; // ふちの こけ
      put(i, c);
      continue;
    }
    const rim = o.edge && y >= o.edge * PR + Math.round((fbm(x / 9, 5, 63, 2) - 0.5) * 6); // 地図の 南の はし: 草の ふちから がけ
    const dy = rim ? y - o.edge * PR + 4 : y - last[x], ht = (rim ? 34 : o.cliff((x + 0.5) / PR, last[x] / PR)) * (0.86 + fbm(x / 15, 3, 61, 2) * 0.36);
    if (dy > 0 && dy < ht) { // 南の がけ: 地そうの しま・たての われ目
      const v = dy + Math.sin(x / 13) * 1.6 + fbm(x / 9, dy / 9, 67, 2) * 5, b = Math.floor(v / 6.2), f = v / 6.2 - b, col = hash2(Math.floor((x + Math.sin(dy / 9) * 3) / 11), 7, 69), r = ((x + Math.sin(dy / 9) * 3) % 11 + 11) % 11;
      let c = FACE[((b % 5) + 5) % 5]; if (f < 0.2) c = mixc(c, TOP[5], 0.5); else if (f > 0.84) c = mixc(c, INK, 0.42);
      if (col > 0.45 && r < 1.4) c = mixc(c, INK, 0.5); else if (col > 0.45 && r < 2.6) c = mixc(c, TOP[5], 0.3);
      if (dy < 3) c = TOP[5]; else if (dy < 5 + fbm(x / 5, 9, 71, 2) * 3 && fbm(x / 12, 4, 73, 2) > 0.44) c = MOSS[(x >> 1) & 1]; // 上の ふちの 光・たれる こけ
      if (dy > 4 && dy < 6 + (fbm(x / 7, 11, 75, 2) - 0.42) * 44 && fbm(x / 9, y / 3, 77, 2) > 0.57) c = MOSS[dy & 1];
      c = mixc(c, INK, 0.34 * (dy / ht) ** 1.6); if (dy > ht - 1.6) c = INK;
      put(i, c);
      continue;
    }
    // がけの 下の かげ（やわらかく きえる）
    const e = dy - ht; if (last[x] >= 0 && e >= 0 && e < o.fall) put(i, [24, 58, 40], Math.round(120 * (1 - e / o.fall)));
    else if (d < 0.1) put(i, INK, 200);
  }
  g.putImageData(im, 0, 0);
  cv.pr = PR;
  return cv;
}
// 岩の マス → きょり（内がわが マイナス）: まわりの マスを ぼかして、かどを まるく する
function shapeOf(cells, w, h) {
  const on = new Uint8Array(w * h), N = 4, GW = w * N + 1, G = new Float32Array(GW * (h * N + 1)); for (const [x, y] of cells) if (x >= 0 && y >= 0 && x < w && y < h) on[y * w + x] = 1;
  const at = (x, y) => (x < 0 || x >= w || y >= h ? 0 : on[Math.max(0, y) * w + x]);
  for (let j = 0; j <= h * N; j++) for (let i = 0; i < GW; i++) { const x = i / N, y = j / N; let a = 0, t = 0; for (let v = Math.floor(y) - 2; v <= y + 2; v++) for (let u = Math.floor(x) - 2; u <= x + 2; u++) { const k = Math.exp(-((u + 0.5 - x) ** 2 + (v + 0.5 - y) ** 2) / 1.5); t += k; if (at(u, v)) a += k; } G[j * GW + i] = a / t; }
  return (x, y) => { const X = Math.min(w * N - 1, Math.floor(x * N)), Y = Math.min(h * N - 1, Math.floor(y * N)), u = x * N - X, v = y * N - Y, k = Y * GW + X; return (0.42 - ((G[k] * (1 - u) + G[k + 1] * u) * (1 - v) + (G[k + GW] * (1 - u) + G[k + GW + 1] * u) * v)) * 2.2; };
}
// うずまきに たおれた 草: 外から 内へ、おなじ 向きに ねた 葉を 1まいずつ。まん中は 土
function nestSheet(p) {
  const R = 26, cv = makeCanvas(p.w * R, p.h * R), g = cv.getContext('2d'), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, ry = (H / 2) / (W / 2), rnd = (i, s) => hash2(i, s, 515);
  g.lineCap = 'round'; const dab = (x, y, rx, q, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, rx * q, 0, 0, 7); g.fill(); };
  for (let i = 0; i < 6; i++) dab(cx, cy, W / 2 * (0.985 - i * 0.012), ry, `rgba(146, 156, 74, ${0.28 + i * 0.1})`); dab(cx, cy, W / 2 * 0.9, ry, '#a4a854');
  for (let i = 0; i < 260; i++) { const a = rnd(i, 1) * 6.283, r = Math.sqrt(rnd(i, 2)) * W * 0.46; dab(cx + Math.cos(a) * r, cy + Math.sin(a) * r * ry, 14 + rnd(i, 3) * 26, 0.6, i % 2 ? 'rgba(196, 192, 108, 0.12)' : 'rgba(104, 120, 48, 0.12)'); }
  const COL = ['#c8c878', '#b4b45c', '#a0a84c', '#d8d490', '#92a044', '#bcb868', '#86a850'], leaf = (x, y, a, L, w, c) => { const bx = Math.cos(a), by = Math.sin(a) * 0.94, nx = -by * w, ny = bx * w, k = Math.sin(L) * 2; for (const [e, col] of [[1.1, '#5f6a2c'], [0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x - nx * (1 + e * 0.5 / w), y - ny * (1 + e * 0.5 / w)); g.quadraticCurveTo(x + bx * L * 0.5 - nx * (1 + e / w) + k, y + by * L * 0.5 - ny * (1 + e / w), x + bx * (L + e * 1.5), y + by * (L + e * 1.5)); g.quadraticCurveTo(x + bx * L * 0.5 + nx * (1 + e / w) + k, y + by * L * 0.5 + ny * (1 + e / w), x + nx * (1 + e * 0.5 / w), y + ny * (1 + e * 0.5 / w)); g.fill(); } g.strokeStyle = 'rgba(240, 236, 170, 0.5)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(x, y - 0.6); g.lineTo(x + bx * L * 0.7, y + by * L * 0.7 - 0.6); g.stroke(); };
  for (let q = 0; q < 58; q++) { const r = W / 2 * (0.955 - q / 58 * 0.655), n = Math.round(r * 6.283 / 21); for (let i = 0; i < n; i++) { const a = (i + rnd(i, q)) / n * 6.283, rr = r + (rnd(i, q + 70) - 0.5) * 9, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * ry, t = Math.atan2(Math.cos(a) * ry, -Math.sin(a)) + 0.1 + (rnd(i, q + 140) - 0.5) * 0.42; leaf(x, y, t, 17 + rnd(i, q + 210) * 13, 2 + rnd(i, q + 280) * 1.1, COL[Math.floor(rnd(i, q + 350) * COL.length)]); } }
  // まん中の 土（ふちは ほつれる）
  for (let i = 0; i < 8; i++) dab(cx, cy, W / 2 * (0.325 - i * 0.012), ry * 0.98, `rgba(182, 156, 96, ${0.1 + i * 0.045})`); dab(cx, cy, W / 2 * 0.24, ry, 'rgba(186, 156, 98, 0.45)'); dab(cx, cy - 4, W / 2 * 0.19, ry, 'rgba(206, 180, 122, 0.45)');
  for (let i = 0; i < 620; i++) { const a = rnd(i, 501) * 6.283, r = Math.sqrt(rnd(i, 502)) * W * 0.15, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * ry, t = Math.atan2(Math.cos(a) * ry, -Math.sin(a)) + 0.1, L = 5 + rnd(i, 503) * 8; g.strokeStyle = ['#8e7040', '#cbb078', '#a08a44', '#7c6236'][i & 3]; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(t) * L, y + Math.sin(t) * L); g.stroke(); }
  // 小さな 花・石
  for (let i = 0; i < 46; i++) { const a = i * 2.399 + rnd(i, 601), r = W / 2 * (0.36 + rnd(i, 602) * 0.54), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * ry; if (i % 4 === 3) { dab(x, y, 6.4, 0.7, '#5c6250'); dab(x, y - 0.6, 5.2, 0.68, '#a4a69a'); dab(x - 1.4, y - 1.8, 2.4, 0.6, '#d0d2c6'); continue; } const c = ['#ffffff', '#f48cb4', '#f8b83c'][i % 3]; for (const [e, col] of [[1.1, '#7a6a4c'], [0, c]]) for (let k = 0; k < 5; k++) { g.fillStyle = col; g.beginPath(); g.arc(x + Math.cos(k * 1.257 - 1.57) * 3.6, y + Math.sin(k * 1.257 - 1.57) * 3, 2.6 + e, 0, 7); g.fill(); } g.fillStyle = i % 3 === 2 ? '#c8602c' : '#f4c040'; g.beginPath(); g.arc(x, y, 1.9, 0, 7); g.fill(); }
  cv.pr = R;
  return cv;
}
const mem = new Map();
export function groundArt(p) {
  const key = `${p.art}|${p.w}|${p.h}|${p.id || ''}`;
  let c = mem.get(key);
  if (!c) {
    if (p.art === 'nest') c = nestSheet(p);
    else if (p.art === 'look') c = rockSheet(p.w, p.h, (x, y) => (Math.hypot((x - p.w / 2) / (p.w / 2 - 0.5), (y - p.h / 2 + 0.5) / (p.h / 2 - 1)) - 1) * 3, { cliff: () => 13, fall: 9, k: 2.1 });
    else c = rockSheet(p.w, p.h, shapeOf(p.cells, p.w, p.h), { cliff: (x, y) => { let a = 0; for (let i = -4; i <= 4; i++) a += p.drop(Math.floor(x + i * 0.3), Math.floor(y)) ? 1 : 0; return 6 + 48 * (a / 9); }, fall: 26, k: 2.7, rough: 0.34, edge: p.edge });
    if (mem.size > 4) mem.delete(mem.keys().next().value);
    mem.set(key, c);
  }
  return [c];
}
