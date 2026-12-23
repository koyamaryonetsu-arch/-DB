// よろいの 肩当て（res 8）の つづき: 門・星・月・歯車・石・日・波・貝・ほのお・皮。hero-fine-gear-armor.js から（ほかの 形は hero-fine-regal-armor.js の pauldron）
import { edge, jewel, bez, arc, DEG, cloth6 } from './hero-fine-regal-kit.js';
import { shine } from './hero-fine-regal-armor.js';
import { stitch } from './hero-fine-canvas.js';
import { crescent } from './hero-fine-gear-kit.js';

// 肩の 上に 立つ かざり（かさなる 板より 奥）。T: 肩の ざひょう（u は 外がわ ＋）、side: よこむき
const TOP = {
  star(cv, T, C, side) { const p = Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36 + (side ? 0 : 14)) * DEG, r = i % 2 ? 1.5 : 3.7; return [(side ? 0.2 : 1.6) + Math.cos(a) * r, -1.7 + Math.sin(a) * r]; }); cv.part({ ol: 'line' }); cv.poly(T(p), C.trim, { n: 'bevel', bw: 0.9, bs: 0.95 }); },
  moon(cv, T, C, side) { const r = 3.5, a = side ? 0 : 0.5, c = Math.cos(a), s = Math.sin(a); cv.part({ ol: 'line' }); cv.poly(T(crescent(r, 0.8, 0.1, -1.25).map(([u, v]) => [(side ? 0 : 1.2) + u * c - v * s, -1.9 + u * s + v * c])), C.trim, { n: 'bevel', bw: 0.7, bs: 0.95 }); },
  gear(cv, T, C, side) { const o = [], n = 9, u0 = side ? 0 : 0.9; for (let i = 0; i < n; i++) for (const [d, r] of [[0, 2.7], [0.16, 3.7], [0.5, 3.7], [0.66, 2.7]]) { const a = ((i + d) / n) * Math.PI * 2; o.push([u0 + Math.cos(a) * r * 0.92, -0.9 + Math.sin(a) * r]); } cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T(o), C.trim, { n: 'bevel', bw: 0.6, bs: 0.9 }); cv.crease(T(arc(u0, -0.9, 2.2, 2.3, 180, 360, 10)), 0.18, -0.5, { parts: [id] }); },
  sun(cv, T, C, side) { for (const [a, l] of side ? [[-52, 0.8], [-22, 0.94], [8, 1], [38, 0.86]] : [[-24, 0.8], [6, 0.98], [36, 1], [66, 0.88]]) { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG), u0 = side ? 0 : 0.6, r = 5.6 * l; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T([[u0 + s * 1.6 - c * 0.86, -0.7 + c * 1.6 + s * 0.86], [u0 + s * r, -0.7 + c * r], [u0 + s * 1.6 + c * 0.86, -0.7 + c * 1.6 - s * 0.86]]), C.trim, { n: 'bevel', bw: 0.6, bs: 0.9 }); void id; } },
  flame(cv, T, C, side) { const M = C.fl || (C.fl = [cloth6('#5c1c8c'), cloth6('#b04ae8'), cloth6('#f0b8ff')]); for (const [m, k] of [[0, 1], [1, 0.72], [2, 0.42]]) { cv.part({ ol: m ? 'none' : 'line' }); cv.poly(T((side ? [[-2.4, 0], [-2.8, -2.4], [-1.4, -2.0], [-1.0, -5.0], [0.5, -2.8], [1.6, -5.6], [2.4, -2.6], [3.4, -3.4], [2.8, 0]] : [[-1.6, -0.4], [-1.2, -3.2], [0.2, -2.6], [1.0, -5.8], [2.1, -3.4], [3.8, -5.2], [3.7, -2.4], [5.2, -2.4], [3.6, 0.6]]).map(([u, v]) => [u * (0.4 + 0.6 * k) + (side ? 0 : 0.6 * (1 - k)), v * k])), M[m], { cx: 0.6, cy: 0.5 }); } },
  wave(cv, T, C, side) { const p = side ? [[-2.4, 0.4], [-2.4, -2.6], [-0.6, -5.0], [2.2, -5.2], [3.8, -3.6], [3.5, -2.0], [2.2, -3.2], [0.9, -2.6], [1.2, -0.6], [2.6, 0.6]] : [[-1.4, 0.2], [-0.8, -3.0], [1.2, -5.2], [3.8, -5.0], [5.2, -3.2], [4.7, -1.8], [3.6, -3.0], [2.4, -2.4], [2.8, -0.8], [3.8, 0.6]]; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T(p), C.p2, { n: 'bevel', bw: 1.0, bs: 0.9 }); edge(cv, T(p.slice(1, 6)), id, C.trim, 0.36); cv.crease(T(side ? [[-1.4, -0.4], [-1.2, -2.4], [0.4, -3.8]] : [[0.0, -0.4], [0.6, -2.6], [2.2, -3.8]]), 0.2, 0.5, { parts: [id] }); },
};
export function pads2(cv, P, A, C, kind) {
  if (!['gate', 'star', 'moon', 'gear', 'stone', 'sun', 'wave', 'shell', 'flame', 'leather', 'shellback', 'pads'].includes(kind)) return false;
  if (P.side && !A.near) return true;
  const K = C.pad || {}, z = K.size || 1, side = P.side, s = side ? -P.facing : A.s, x0 = A.sh[0], cx = side ? x0 : x0 + s * 0.95 * z, cy = A.sh[1] - 0.95;
  const T = (l) => l.map(([u, v]) => [cx + u * s * z, cy + v * z]), m = C.plate, tr = C.trim;
  if (kind === 'leather' || kind === 'pads') {
    const h = C.hide || m;
    cv.part({ ol: 'line' }); let id = cv.cur;
    if (kind === 'leather') { cv.ell(cx, cy + 1.0, 2.4, 1.7, C.hide2 || h, { bulge: 0.8 }); cv.part({ ol: 'line' }); id = cv.cur; }
    cv.ell(cx, cy + 0.1, (kind === 'pads' ? 3.3 : 2.5), kind === 'pads' ? 2.0 : 1.75, h, { bulge: 0.9 });
    shine(cv, cx - 0.8, cy - 0.7, 0.8, 0.4, id, 0.4, -0.4);
    if (kind === 'leather') stitch(cv, bez([cx - 2.1, cy + 0.7], [cx, cy + 2.3], [cx + 2.1, cy + 0.7], 5), id, '#e8c890', 0.8); else edge(cv, bez([cx - 3.2, cy + 0.5], [cx, cy + 2.7], [cx + 3.2, cy + 0.5], 7), id, tr, 0.3);
    return true;
  }
  if (kind === 'stone') { // けずった 岩
    const L = side ? [[[-2.9, 1.8], [-3.1, -0.6], [-1.6, -2.7], [0.8, -3.2], [2.8, -1.6], [3.1, 0.8], [1.6, 2.5], [-1.0, 2.7]], [[-0.6, -2.6], [-0.2, -4.6], [1.8, -4.2], [2.6, -1.8], [0.8, -0.9]]] : [[[-2.4, 1.0], [-2.2, -1.6], [0.2, -2.9], [2.8, -2.6], [4.1, -0.6], [3.8, 1.8], [1.6, 3.0], [-1.0, 2.6]], [[0.4, -2.4], [1.2, -4.8], [3.2, -4.6], [4.4, -1.8], [2.4, -0.8]]];
    for (const [i, p] of [[1, L[1]], [0, L[0]]]) { cv.part({ ol: 'line' }); const id = cv.cur, c = [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length]; cv.poly(T(p), i ? C.p2 : m, { n: 'bevel', bw: 1.3, bs: 1 }); for (const j of [0, 2, 4]) if (p[j]) cv.crease(T([c, p[j]]), 0.13, j === 2 ? 0.4 : -0.42, { parts: [id] }); if (!i && C.surf) C.surf(cv, cx - 2.6, cx + 2.6, cy - 2, cy + 2.2, id, 'pad'); }
    jewel(cv, cx + (side ? 0 : s * 0.5), cy + 0.3, 0.62, 0.7, C.gem, null, tr);
    return true;
  }
  if (kind === 'shell' || kind === 'shellback') { // 帆立貝（すじの ある おうぎ）/ カメの こうら
    cv.part({ ol: 'line' }); const lo = cv.cur; cv.ell(cx + (side ? 0 : s * 0.4), cy + 1.7 * z, 2.7 * z, 1.5 * z, C.p2, { bulge: 0.9 }); edge(cv, bez([cx - 2.6 * z, cy + 2.2 * z], [cx + s * 0.4, cy + 4.0 * z], [cx + 3.0 * z, cy + 2.2 * z], 6), lo, tr, 0.26);
    cv.part({ ol: 'line' }); const id = cv.cur;
    if (kind === 'shellback') { cv.ell(cx, cy, 3.4 * z, 2.7 * z, m, { bulge: 1 }); for (const q of [[[-1.2, -0.9], [1.2, -0.9], [1.8, 0.7], [0, 1.6], [-1.8, 0.7], [-1.2, -0.9]], [[-1.2, -0.9], [-2.2, -1.9]], [[1.2, -0.9], [2.2, -1.9]], [[1.8, 0.7], [3.1, 1.1]], [[-1.8, 0.7], [-3.1, 1.1]], [[0, 1.6], [0, 2.6]]]) cv.crease(T(q), 0.17, -0.55, { parts: [id] }); edge(cv, arc(cx, cy, 3.3 * z, 2.6 * z, 0, 180, 10), id, tr, 0.36); return true; }
    const a0 = side ? 0 : 18, F = []; for (let i = 0; i <= 14; i++) { const a = (-112 + i * 16 + a0) * DEG, r = i % 2 ? 4.1 : 3.8; F.push([Math.sin(a) * r * 0.92 + (side ? 0 : 0.4), 1.5 - Math.cos(a) * r]); }
    cv.poly(T([...F, [side ? 0 : 0.6, 2.6]]), m, { n: 'sphere', cx: 0.9, cy: 0.8 });
    for (let i = 1; i < 14; i += 2) { const q = T([[side ? 0 : 0.5, 2.0], F[i]]); cv.crease(q, 0.15, -0.5, { parts: [id] }); cv.crease(q.map(([x, y]) => [x - 0.3, y]), 0.12, 0.4, { parts: [id] }); }
    edge(cv, T(F).map(([x, y]) => [x, y + 0.24]), id, tr, 0.3);
    jewel(cv, T([[side ? 0 : 0.5, 1.9]])[0][0], cy + 1.8 * z, 0.62, 0.66, C.gem, null, tr);
    return true;
  }
  if (kind === 'gate') { // 門・塔の かたちの 四角い 板
    for (const [i, w, y0, y1] of [[2, 2.5, 1.4, 3.6], [1, 2.8, -0.2, 2.2], [0, 2.9, -2.4, 0.7]]) {
      cv.part({ ol: 'line' }); const id = cv.cur, o = side ? 0 : 0.5 + i * 0.2;
      cv.poly(T([[o - w, y0], [o + w * 0.96, y0 - (side ? 0 : 0.5)], [o + w * 1.14, y1 - 0.2], [o - w * 0.98, y1 + 0.2]]), i % 2 ? C.p2 : m, { n: 'bevel', bw: 0.7, bs: 0.9 });
      edge(cv, T([[o - w, y1 - 0.05], [o + w * 1.12, y1 - 0.45]]), id, tr, 0.3);
      if (!i) for (const u of [-1.7, 0, 1.7]) { cv.part({ ol: 'line' }); cv.poly(T([[o + u - 0.62, y0 + 0.2], [o + u - 0.62, y0 - 1.3], [o + u + 0.62, y0 - 1.4], [o + u + 0.62, y0 + 0.2]]), tr, { n: 'bevel', bw: 0.4, bs: 0.8 }); }
    }
    jewel(cv, cx + (side ? 0 : s * 0.5), cy - 0.7, 0.66, 0.74, C.gem, null, tr);
    return true;
  }
  TOP[kind](cv, T, C, side);
  // 下の 板 → まるい 板
  cv.part({ ol: 'line' }); const lo = cv.cur, ex = cx + (side ? 0 : s * 0.32), ey = cy + 1.2 * z;
  cv.ell(ex, ey, 2.55 * z, 1.55 * z, C.p2, { bulge: 0.9 }); edge(cv, bez([ex - 2.7 * z, ey + 0.5 * z], [ex, ey + 2.3 * z], [ex + 2.7 * z, ey + 0.5 * z], 7), lo, tr, 0.26);
  cv.part({ ol: 'line' }); const id = cv.cur; cv.ell(cx, cy + 0.2, 2.8 * z, 2.0 * z, m, { bulge: 1 });
  if (C.surf) C.surf(cv, cx - 2.4, cx + 2.4, cy - 1.4, cy + 1.6, id, 'pad');
  shine(cv, cx - 1.0 * z, cy - 0.7 * z, 0.9 * z, 0.46 * z, id, 0.75, -0.4);
  edge(cv, bez([cx - 2.8 * z, cy + 0.5 * z], [cx, cy + 3.2 * z], [cx + 2.8 * z, cy + 0.5 * z], 9), id, tr, 0.4);
  jewel(cv, cx + (side ? 0 : s * 0.3), cy + 0.3, 0.6, 0.66, C.gem, null, tr);
  return true;
}
