// 第5部 第2章 第3幕（第157回）: 地面に しく 絵（map.prints の art 'melt16'。c15-scenery.js の printCanvas から よぶ）
//   { art: 'melt16', x, y, w, h, seed, flag } … 灯りで 雪が とけた 所。ふちは やわらかい 雪 → うすい 氷の 青 → ぬれた 土。まん中ほど 草の 芽が ふえる
import { hash2, fbm } from '../../shared/rng.js';
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const C = Object.fromEntries(Object.entries({ snow: '#ffffff', ice: '#a9d4ee', deep: '#6f9cc0', mud: '#9c7c68', wet: '#7e6254', dry: '#b8977c', pool: '#5a9ecc', lite: '#a8e0f6', leaf: '#5aa850', tip: '#9ade6c', petal: '#fff2a8', core: '#ffc850' }).map(([k, v]) => [k, hex(v)])), PR = 16;
export function meltSheet(p, makeCanvas) {
  const W = (p.w || 7) * PR, H = (p.h || 4) * PR, S = p.seed || 0, cv = makeCanvas(W, H), g = cv.getContext('2d'), im = g.createImageData(W, H); cv.pr = PR;
  const set = (x, y, c, a = 1) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 4; for (let k = 0; k < 3; k++) im.data[i + k] = c[k]; im.data[i + 3] = a * 255; };
  const D = (x, y) => Math.hypot((x - W / 2) / (W / 2 - 5), (y - H / 2) / (H / 2 - 5)) + (fbm(x / 15, y / 15, 301 + S, 3) - 0.5) * 0.5; // 1 … ふち
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = D(x, y); if (d > 1.06) continue;
    if (d > 0.92) { set(x, y, C.snow, 1 - sm(0.98, 1.06, d)); continue; }
    if (d > 0.84) { set(x, y, mixc(C.ice, C.deep, sm(0.92, 0.84, d) * (y < H / 2 ? 1 : 0.5))); continue; } // 上の ふちは 雪の かげ
    const n = fbm(x / 10, y / 7, 311 + S, 2), q = hash2(x >> 1, y >> 1, 313 + S), u = fbm(x / 13, y / 8, 317 + S, 2);
    let c = d > 0.74 || n < 0.42 ? C.wet : n > 0.6 ? C.dry : C.mud; if (q > 0.95) c = mixc(c, C.dry, 0.7); else if (q < 0.05) c = mixc(c, C.wet, 0.8);
    if (u > 0.64 && d < 0.76) c = u > 0.665 ? (hash2(x >> 2, y, 319) > 0.86 ? C.lite : C.pool) : C.deep;
    set(x, y, c);
  }
  for (let i = 0; i < W * H / 90; i++) { // 草の 芽と 小さな 花
    const x = Math.floor(hash2(i, 1, 331 + S) * W), y = Math.floor(hash2(i, 2, 331 + S) * H); if (D(x, y) > 0.3 + hash2(i, 3, 331) * 0.4 || fbm(x / 13, y / 8, 317 + S, 2) > 0.62) continue;
    set(x, y, C.leaf); set(x, y - 1, C.leaf); set(x - 1, y - 2, C.tip); set(x + 1, y - 2, C.tip); if (i % 7 === 0) { set(x, y - 3, C.petal); set(x, y - 2, C.core); }
  }
  g.putImageData(im, 0, 0); return [cv];
}
