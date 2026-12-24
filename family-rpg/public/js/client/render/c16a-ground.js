// 第5部 第2章 第1幕「湯けむりの谷」（第156回）: 地面に しく 絵（map.prints の art つき。c15-scenery.js の printCanvas から よぶ。2D と 2.5D で おなじ 絵）
//   { art: 'bath', x, y（まん中の マス）, w: 7, h: 5, step: 0 | 1 | 2, cool?: true, flag?, not? }
//      step 0 … あたたかい 地面（ひびから 湯気）／1 … ほった ばかりの 湯（熱すぎる ＝ だいだい色で あわ。cool で 冷たすぎる ＝ 青くて うすい 氷）／2 … ちょうど よい 湯（石の ふち・うすい 桃色と 水色が まざる）
//   { art: 'starhole', x, y, w: 15, h: 11 } … 星の 落ちた 穴（底から 光。かべの 岩だなに、下へ 向かう 四角い くぼみ）
//   { art: 'iron', …, rot: Math.PI } … 四角い 足あとを 下（南）へ 向ける（c15d-ground.js）
import { hash2, fbm } from '../../shared/rng.js';
import { sheet, mixc, sm, hex } from './c15d-ground.js';

const L = (s) => s.map(hex), pick = (r, t) => { const k = Math.max(0, Math.min(r.length - 1.001, t * (r.length - 1))), i = Math.floor(k); return mixc(r[i], r[i + 1], k - i); };
const EARTH = L(['#8c6248', '#a87c58', '#c49a70', '#dcb88c', '#f0d8b0']), ROCK = L(['#5c4a50', '#7c666a', '#a08a88', '#c4b0a8', '#e4d4c8', '#fff6ec']), HOT = L(['#e06a3c', '#f98e56', '#ffb478', '#ffdca4']), COLD = L(['#2c78b8', '#4ca4dc', '#84ccf0', '#d0f0fc']), MILKR = hex('#fbd6ca'), MILKM = hex('#f2f6ec'), MILKB = hex('#aee0ef'), INK = hex('#4a3638'), WHITE = [255, 255, 255];
const TAU = Math.PI * 2;
// ふちの 石: まるい 石を 輪に ならべる。返す のは [色, 高さ] か null
function ringStone(x, y, cx, cy, rx, ry, n, s) {
  let best = null, bd = 1;
  for (let i = 0; i < n; i++) {
    const a = (i + (hash2(i, s, 811) - 0.5) * 0.4) / n * TAU, r = 0.3 + hash2(i, s, 812) * 0.13, px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry, d = Math.hypot((x - px) / (r * 1.12), (y - py) / (r * 0.86));
    if (d < bd) { bd = d; best = [(x - px) / r, (y - py) / r, i]; }
  }
  if (!best) return null;
  const [u, v, i] = best; if (bd > 0.86) return INK;
  const li = 0.62 - u * 0.24 - v * 0.42 + (hash2(Math.floor(x * 16), Math.floor(y * 16), 813) - 0.5) * 0.08 + (hash2(i, s, 814) - 0.5) * 0.16;
  return pick(ROCK, li);
}
function bath(p, makeCanvas) {
  const w = p.w || 7, h = p.h || 5, cx = w / 2, cy = h / 2, st = p.step | 0, cool = !!p.cool, RX = w / 2 / (st === 2 ? 1.36 : 1.62) * (st ? 1 : 1.2), RY = h / 2 / (st === 2 ? 1.4 : 1.66) * (st ? 1 : 1.2);
  const wob = (x, y, s) => (fbm(x * 0.9 + 7, y * 0.9 + 3, 821 + s, 2) - 0.5) * (st === 2 ? 0.12 : 0.34);
  return [0, 1, 2, 3].slice(0, st ? 4 : 1).map((f) => sheet(w, h, 24, makeCanvas, (x, y, X, Y) => {
    const r = Math.hypot((x - cx) / RX, (y - cy) / RY) + wob(x, y, st), g = hash2(X >> 1, Y >> 1, 823), n = fbm(x * 2.2, y * 2.2, 825, 2);
    const soil = (d) => { let c = pick(EARTH, 0.42 + (n - 0.5) * 0.9 + d); if (g > 0.95) c = EARTH[4]; else if (g < 0.05) c = EARTH[0]; return c; };
    if (st === 0) { // しめった 土と、赤く あたたかい ひび
      if (r > 1.25) return null; const e = Math.abs(fbm(x * 1.3, y * 1.6, 827, 2) - 0.5), c = e < 0.022 && r < 0.9 ? hex('#ff9c5c') : e < 0.045 && r < 0.95 ? EARTH[0] : mixc(soil(0.05), hex('#a86848'), 0.35 * (1 - sm(0.2, 1, r)));
      return [...c, 1 - sm(0.98, 1.25, r + (g - 0.5) * 0.12)];
    }
    const water = () => { // f … 4コマの なみ
      const u = (x - cx) / RX, v = (y - cy) / RY, q = fbm(x * 0.8 + 5, y * 0.9, 829, 2) - 0.5, a = Math.atan2(v, u), t = u * 0.55 + 0.5 + q * 0.9 + Math.sin(a * 2 + r * 5) * 0.08, wv = Math.sin((r * 3.2 + q * 2 - f / 4) * TAU);
      let c = st === 2 ? (t < 0.5 ? mixc(MILKR, MILKM, sm(0.05, 0.5, t)) : mixc(MILKM, MILKB, sm(0.5, 0.95, t))) : pick(cool ? COLD : HOT, 0.38 + q * 0.7);
      if (wv > 0.93 && n > 0.5) c = WHITE; else if (wv > 0.6) c = mixc(c, WHITE, 0.24);
      if (st === 1 && !cool) { const bx = x * 1.7 + 0.3, by = y * 1.9, i = Math.floor(bx), j = Math.floor(by), z = hash2(i, j, 831), d = Math.hypot(bx - i - 0.5 - (z - 0.5) * 0.4, by - j - 0.5), R = 0.08 + ((z * 4 + f) % 4) * 0.055; if (z > 0.35) { if (d < R - 0.05) c = mixc(c, WHITE, 0.4); else if (d < R) c = hex('#fff4dc'); } } // あわ
      if (st === 1 && cool) { const e = Math.abs(fbm(x * 1.6, y * 1.8, 833, 2) - 0.5); if (r > 0.62 + q * 0.5) c = e < 0.02 ? WHITE : mixc(hex('#d4f0fc'), WHITE, n * 0.6); } // ふちから はる うすい 氷
      const dep = sm(0.7, 1, r) * (v < 0 ? 0.42 : 0.12); return mixc(c, st === 2 ? hex('#7ca4a8') : cool ? COLD[0] : HOT[0], dep); // 北の ふちの かげ
    };
    if (st === 2) { const s = ringStone(x, y, cx, cy, RX, RY, 24, 1); if (s) return [...s, 1]; if (r < 1) return [...water(), 1]; if (r > 1.34) return null; return [...soil(0.12), 1 - sm(1.12, 1.34, r + (g - 0.5) * 0.12)]; }
    if (r < 0.95) return [...water(), 1]; if (r < 1) return [...INK, 1];
    if (r > 1.5) return null; const hill = 1 - Math.abs(r - 1.2) / 0.3, li = (cy - y) / RY * 0.18 * (r < 1.2 ? -1 : 1); // ほった 土の もり上がり
    return [...soil(0.1 * hill + li), 1 - sm(1.3, 1.5, r + (g - 0.5) * 0.14)];
  }));
}
// 星の 落ちた 穴: 深い 所ほど 小さく、下（手前）へ ずれる ＝ 北の かべが 見える
const BURN = L(['#2c2238', '#443650', '#645468', '#8a7888', '#b4a4ac', '#dccfd0']), DEEP = L(['#5c4c68', '#44386a', '#322a66', '#2a2e78', '#3458a8', '#5ca4dc', '#b4ecf8', '#ffffff']);
function starhole(p, makeCanvas) {
  const w = p.w || 15, h = p.h || 11, cx = w / 2, cy = h / 2 - 0.2, RX = w / 2 - 1.7, RY = h / 2 - 1.5, N = 5;
  const R = (x, y, k) => { const s = 1 - k * 0.14, dy = k * 0.27, a = Math.atan2((y - cy - dy) / RY, (x - cx) / RX); return Math.hypot((x - cx) / (RX * s), (y - cy - dy) / (RY * s)) + (fbm(Math.cos(a) * 2.6 + k * 3 + 9, Math.sin(a) * 2.6 + 9, 841, 2) - 0.5) * (0.13 + k * 0.03); };
  // 岩だなの 道: うずを まいて 下る 四角い くぼみ
  const STEPS = Array.from({ length: 11 }, (_, i) => { const k = 0.4 + i * 0.36, a = -2.7 + i * 0.26, s = 1 - k * 0.14; return [cx + Math.cos(a) * RX * s * 0.95, cy + k * 0.27 + Math.sin(a) * RY * s * 0.95, 0.5 * (1 - i * 0.05), a + Math.PI / 2, i & 1 ? 1 : -1]; });
  return [0, 1, 2, 3].map((f) => { const beat = [0, 0.5, 1, 0.5][f]; return sheet(w, h, 20, makeCanvas, (x, y, X, Y) => {
    const g = hash2(X >> 1, Y >> 1, 843), n = fbm(x * 1.7, y * 1.7, 845, 3), r0 = R(x, y, 0);
    if (r0 >= 1) { // まわり: こげた 岩と、外へ のびる ひび
      if (r0 > 1.42) return null; const a = Math.atan2((y - cy) / RY, (x - cx) / RX), cr = Math.abs(((a / TAU * 17 + fbm(x, y, 847, 2) * 1.3) % 1 + 1) % 1 - 0.5);
      let c = pick(BURN, 0.46 + (n - 0.5) * 0.8 + (r0 < 1.07 ? (y > cy ? 0.34 : 0.2) : 0)); if (cr < 0.035 * (1.4 - r0) / 0.4 + 0.004) c = r0 < 1.2 ? mixc(hex('#7cc4ec'), BURN[0], 0.35 - beat * 0.2) : BURN[0]; else if (g > 0.988) c = BURN[5]; else if (g < 0.012) c = BURN[0]; if (r0 < 1.018) c = BURN[0];
      return [...c, 1 - sm(1.1, 1.42, r0 + (n - 0.5) * 0.5 + (g - 0.5) * 0.1)];
    }
    let k = 0; while (k < N && R(x, y, k + 1) < 1) k++; // なん段目
    const lo = R(x, y, k), edge = k < N ? R(x, y, k + 1) - 1 : 9, t = k / N; let c;
    if (k === N) { const d = Math.hypot((x - cx) / (RX * 0.32), (y - cy - N * 0.27) / (RY * 0.32)); c = mixc(pick(DEEP, 0.99 - d * (0.42 - beat * 0.05)), WHITE, 0.1 * beat); if (hash2(X >> 1, (Y + f * 6) >> 1, 849) > 0.985) c = WHITE; }
    else {
      const up = y < cy + k * 0.27, face = sm(0.02, 0.16, edge); // 岩だな: ふちの 上の 面（せまい）と、その 上の かべ（たての すじ）。下から てらされて、深い 所と 北の かべほど 明るい
      const a = Math.atan2((y - cy) / RY, (x - cx) / RX), st = fbm(a * 14 + k * 5, k * 3, 851, 2), lit = 0.1 + t * 0.52 + (up ? 0.07 : 0) + beat * 0.02;
      c = pick(DEEP, lit + (n - 0.5) * 0.12 + (st - 0.5) * 0.22 * face + (1 - face) * (0.1 + t * 0.1)); if (edge < 0.016) c = mixc(c, pick(DEEP, 0.62 + t * 0.38), 0.25 + t * 0.5 + beat * 0.1);
      if (lo > 0.955) c = mixc(c, [18, 12, 34], 0.55); else if (g > 0.992) c = mixc(c, DEEP[6], 0.5);
    }
    for (const [px, py, s, a, sd] of STEPS) { const ox = px - Math.sin(a) * sd * s * 0.55, oy = py + Math.cos(a) * sd * s * 0.4, u = ((x - ox) * Math.cos(a) + (y - oy) * Math.sin(a) / 0.8) / s, v = (-(x - ox) * Math.sin(a) + (y - oy) * Math.cos(a) / 0.8) / s; if (Math.abs(u) < 0.6 && Math.abs(v) < 0.42) { const e = Math.max(Math.abs(u) - 0.48, Math.abs(v) - 0.3); c = e > 0 ? mixc(c, hex('#a8dcf4'), v > 0 ? 0.75 : 0.35) : [16, 10, 34]; } }
    return [...c, 1];
  }); });
}
const mem = new Map();
export function land16(p, makeCanvas) {
  const k = `${p.art}|${p.w}|${p.h}|${p.step | 0}|${+!!p.cool}`; let c = mem.get(k);
  if (!c) { c = (p.art === 'bath' ? bath : starhole)(p, makeCanvas); if (mem.size > 5) mem.delete(mem.keys().next().value); mem.set(k, c); }
  return c;
}
