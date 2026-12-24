// 霧の海（第140回 A班。第4部 第3章 第1幕の 谷）: 足もとに ひろがる 霧。かべの ように 立てない
//   map.fogSea = { tiles: [タイル …] } の ある マップだけ（ほかの マップの 雪・海・雲は かわらない）
//   ・下の じめんは つづいて いて、その上に 霧の え を 1まい（マップの 形に 合わせて 1回だけ 焼く。ふちは むらの ある うすい 霧で とける）
//   clear … しらべる 物の マス（まわりの 霧を うすく）・more … 霧を 足す マス・hole { flag, cells } … その フラグで 晴れる マス・
//   inside … マップの 外は 霧に しない（まんなかの湖の 南の 岸。第145回）
//   ・もう 1まい、ゆっくり 流れる むら（白い すじと うすい かげ）
//   2D … drawFogSea2d（field.js）／ 2.5D … fogSeaCanvases を 平らな 板 2まいに（field3d.js）
import { hash2, fbm } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';

export const FOG_RES = 8; // 1マスの ドット
export const FOG_PAD = 6; // まわりに 足す マス（いちばん 外は ぜんぶ 霧）
export const FLOW_TILES = 10; // 流れる むらの 1まわりの マス
export const FLOW_SPEED = [0.00022, 0.00006]; // 1ミリ秒に 流れる マス（東へ・南へ）
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// 霧の こさの もと（0 … 晴れた 道 〜 1 … 霧の 中。0.5 が 通れる・通れないの さかい）
//   マップの はしの 出口は、外へ 1マスだけ 道が つづいて 霧に 消える
export function fogField(map, open = false) {
  const { w, h } = map, set = new Set(map.fogSea.tiles), more = new Set((map.fogSea.more || []).map((c) => c.y * w + c.x)), hole = new Set(open ? map.fogSea.hole.cells.map((c) => c.y * w + c.x) : []), P = FOG_PAD, S = FOG_RES, W = (w + P * 2) * S, H = (h + P * 2) * S;
  const cell = (x, y) => {
    const cx = Math.max(0, Math.min(w - 1, x)), cy = Math.max(0, Math.min(h - 1, y)), out = Math.max(Math.abs(cx - x), Math.abs(cy - y));
    if (map.fogSea.inside) { if (out) return 0; } else if (out > 1) return 1;
    if (hole.has(cy * w + cx)) return 0;
    if (set.has(map.tiles[cy * w + cx]) || more.has(cy * w + cx)) return 1;
    return 0;
  };
  let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = cell(Math.floor(x / S) - P, Math.floor(y / S) - P);
  // 四角い 角を とる（はば 1.4マスの ぼかしを 2回）
  const R = Math.round(S * 0.7), N = R * 2 + 1;
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < H; y++) { let s = 0; for (let x = -R; x <= R; x++) s += a[y * W + Math.max(0, x)]; for (let x = 0; x < W; x++) { b[y * W + x] = s / N; s += a[y * W + Math.min(W - 1, x + R + 1)] - a[y * W + Math.max(0, x - R)]; } }
    for (let x = 0; x < W; x++) { let s = 0; for (let y = -R; y <= R; y++) s += b[Math.max(0, y) * W + x]; for (let y = 0; y < H; y++) { a[y * W + x] = s / N; s += b[Math.min(H - 1, y + R + 1) * W + x] - b[Math.max(0, y - R) * W + x]; } }
  }
  // しらべる 物の まわりは うすく（2D でも 霧に うもれない）
  for (const c of map.fogSea.clear || []) {
    const X = (c.x + 0.5 + P) * S, Y = (c.y + 0.4 + P) * S, Q = S * 2;
    for (let y = Math.max(0, Math.floor(Y - Q)); y <= Y + Q && y < H; y++) for (let x = Math.max(0, Math.floor(X - Q)); x <= X + Q && x < W; x++) a[y * W + x] *= 0.3 + 0.7 * sm(0.15, 1, Math.hypot(x - X, (y - Y) * 1.2) / Q);
  }
  return { W, H, v: a };
}
const canvasOf = (W, H, f) => {
  const c = makeCanvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
  for (let j = 0, i = 0; j < H; j++) for (let k = 0; k < W; k++, i += 4) { const p = f(k, j); d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] * 255; }
  x.putImageData(im, 0, 0);
  return c;
};
// 霧の こさ（その ドットの 0〜1。むらで ふちが 波うつ）
export const fogAlpha = (v, x, y) => sm(0.14, 0.6, v + (fbm(x / 13, y / 9, 71, 3) - 0.5) * 0.42);

const cache = new WeakMap();
// base … 霧の え / mask … 流れる むらを 出す 所（アルファ）/ gray … その 白黒（2.5D の alphaMap）/ flow … くり返しの むら
export function fogSeaCanvases(map, has = null) {
  const open = !!(map.fogSea.hole && has?.(map.fogSea.hole.flag));
  let mine = cache.get(map);
  if (!mine) cache.set(map, (mine = {}));
  if (mine[open]) return mine[open];
  const { W, H, v } = fogField(map, open);
  const base = canvasOf(W, H, (x, y) => {
    const q = v[y * W + x];
    if (q < 0.005) return [240, 244, 252, 0];
    const t = sm(0.25, 0.8, fbm(x / 34, y / 17, 9, 3)), deep = sm(0.5, 1, q) * 0.5;
    return [245 - 24 * t * (0.5 + deep), 247 - 20 * t * (0.5 + deep), 251 - 12 * t, fogAlpha(q, x, y)];
  });
  const mask = canvasOf(W, H, (x, y) => [255, 255, 255, sm(0.1, 0.62, v[y * W + x])]);
  const gray = makeCanvas(W, H), g = gray.getContext('2d');
  g.fillStyle = '#000000'; g.fillRect(0, 0, W, H); g.drawImage(mask, 0, 0);
  const out = { base, mask, gray, flow: flowCanvas(), w: W, h: H };
  mine[open] = out;
  return out;
}
let flow = null;
function flowCanvas() {
  if (flow) return flow;
  const N = FLOW_TILES * FOG_RES;
  // つなぎ目の ない むら（よこに 長い すじ）
  const vn = (x, y, px, py, s) => { const X = Math.floor(x), Y = Math.floor(y), u = sm(0, 1, x - X), w = sm(0, 1, y - Y), h = (i, j) => hash2(i % px, j % py, s); return (h(X, Y) * (1 - u) + h(X + 1, Y) * u) * (1 - w) + (h(X, Y + 1) * (1 - u) + h(X + 1, Y + 1) * u) * w; };
  return (flow = canvasOf(N, N, (x, y) => {
    const n = vn((x / N) * 3, (y / N) * 6, 3, 6, 5) * 0.55 + vn((x / N) * 6, (y / N) * 13, 6, 13, 6) * 0.3 + vn((x / N) * 13, (y / N) * 26, 13, 26, 7) * 0.15;
    return n > 0.5 ? [255, 255, 255, sm(0.5, 0.72, n) * 0.85] : [184, 194, 212, sm(0.5, 0.26, n) * 0.38];
  }));
}

// ───── 2D（じめんの 上・人の 下）─────
let scratch = null;
export function drawFogSea2d(ctx, map, camX, camY, vw, vh, t, still = false, has = null, TS = 16) {
  const f = fogSeaCanvases(map, has), k = TS / FOG_RES, ox = -FOG_PAD * TS - camX, oy = -FOG_PAD * TS - camY;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  // 焼いた 分より 外は べた ぬり
  ctx.fillStyle = map.bg2d || '#e6ecf6';
  const x1 = ox + f.w * k, y1 = oy + f.h * k;
  if (!map.fogSea.inside) {
    if (ox > 0) ctx.fillRect(0, 0, ox, vh);
    if (oy > 0) ctx.fillRect(0, 0, vw, oy);
    if (x1 < vw) ctx.fillRect(x1, 0, vw - x1, vh);
    if (y1 < vh) ctx.fillRect(0, y1, vw, vh - y1);
  }
  ctx.drawImage(f.base, ox, oy, f.w * k, f.h * k);
  if (still) { ctx.imageSmoothingEnabled = smooth; return; } // おそい きかいでは 流さない
  // 流れる むら（半分の こまかさで 作って のばす）
  const W = Math.ceil(vw / k), H = Math.ceil(vh / k);
  if (!scratch || scratch.width !== W || scratch.height !== H) scratch = makeCanvas(W, H);
  const s = scratch.getContext('2d'), N = f.flow.width, wrap = (q) => ((q % N) + N) % N;
  s.globalCompositeOperation = 'source-over';
  s.clearRect(0, 0, W, H);
  const fx = wrap(t * FLOW_SPEED[0] * FOG_RES + ox / k) - N, fy = wrap(t * FLOW_SPEED[1] * FOG_RES + oy / k) - N;
  for (let y = fy; y < H; y += N) for (let x = fx; x < W; x += N) s.drawImage(f.flow, x, y);
  s.globalCompositeOperation = 'destination-in';
  s.drawImage(f.mask, ox / k, oy / k);
  ctx.drawImage(scratch, 0, 0, W * k, H * k);
  ctx.imageSmoothingEnabled = smooth;
}
