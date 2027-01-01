// こまかい 剣・刀・ナイフと 盾（はじめの ほうで 手に はいる 形から）
//   形・色・長さは hero-gear.js の weaponOf / shieldOf の ものを つかう。ここに ない 形は 今の 絵の まま
import { bez, fold, stitch, trim, tone, cloth6, gem6, blade6, metal6, fineMat } from './hero-fine-canvas.js';
import { ramp } from './hero-raster.js';
import { metalRamp } from './hero-outfit.js';
import { crest } from './hero-fine-cloth.js';

const BODY_SX = 1.2; // からだの よこ 1.2ばいを うちけす（むきで 太さが かわらない ように）
const metal = (k) => metal6(k, metalRamp(k));
const skins = new Map();
const leather6 = (c) => {
  let v = skins.get(c);
  if (!v) { const r = ramp(c, 5, { cool: 0.6 }); v = fineMat({ r, th: [-0.3, 0.24, 0.62, 0.9], ln: '#1c1016' }); skins.set(c, v); }
  return v;
};

const SWORDS = new Set(['wood', 'leaf', 'broad', 'long', 'rapier', 'katana', 'knife', 'dirk']);
export const hasFineSword = (W) => (W.cat === 'sword' || W.cat === 'dagger') && SWORDS.has(W.shape) && !W.edge;

// F: ぶきの むき（hero-gear.js の frame）。もどりち: やいばの パーツ（★の かざりを つける ため）
export function fineSword(cv, F, W) {
  const { c, s } = F, [hx, hy] = F.T(0, 0);
  const Q = (q) => q.map(([u, v]) => [hx + (u * c - v * s) / BODY_SX, hy + u * s + v * c]);
  const at = (u, v) => Q([[u, v]])[0];
  const nb = [-s, c], lit = nb[0] * -0.48 + nb[1] * -0.62 > 0 ? 1 : -1; // 1: v＋ が ひかりの がわ
  const sh = W.shape, kat = sh === 'katana', knife = sh === 'knife' || sh === 'dirk', wood = sh === 'wood';
  const L = (W.len || 12) + (knife ? 0.3 : 0.7);
  const bm = wood ? tone('wood') : W.blade ? blade6(W.blade) : metal(W.mk || 'iron');
  const gm = wood ? tone('leather') : W.gemc || sh === 'rapier' || kat || sh === 'broad' && W.mk !== 'iron' ? tone('gold') : tone(W.mk === 'bronze' || W.mk === 'iron' ? (W.mk === 'iron' ? 'bronze' : 'gold') : 'silver');
  const gem = gem6(W.gemc || '#e83848');
  const g0 = kat ? -3.2 : knife ? -1.5 : -2.0;
  // 柄（革ひもの まき）
  cv.part({ ol: 'line' });
  let id = cv.cur;
  cv.poly(Q([[g0, -0.56], [1.5, -0.56], [1.5, 0.56], [g0, 0.56]]), kat ? cloth6(W.wrap || '#3a3450') : W.dyeGrip ? cloth6(W.dyeGrip) : tone('leather'), { n: [-0.1, -0.2] });
  for (let i = g0 + 0.3; i < 1.5; i += 0.62) {
    cv.crease(Q([[i, -0.6], [i + 0.35, 0.6]]), 0.13, kat ? 0.5 : -0.5, { parts: [id] });
    if (kat) cv.crease(Q([[i, 0.6], [i + 0.35, -0.6]]), 0.13, 0.5, { parts: [id] });
  }
  if (!kat) {
    const pr = knife ? 0.72 : 0.96;
    cv.part({ ol: 'line' });
    cv.ell(...at(g0 - 0.6, 0), pr / 1.09, pr, gm, { bulge: 0.95 });
    if (!wood) { cv.part({ ol: 'soft' }); cv.ell(...at(g0 - 0.6, 0), pr * 0.44, pr * 0.5, W.gemc ? gem : gm, { bulge: 0.9, bias: W.gemc ? 0 : -0.2 }); }
  }
  // やいば（しのぎを さかいに あかるい 面と くらい 面・はの ひかり）
  const w = knife ? 1.1 : wood ? 1.25 : sh === 'rapier' ? 0.82 : kat ? 0.92 : 1.42;
  cv.part({ ol: 'line' });
  id = cv.cur;
  if (kat) {
    // そり: 先へ いくほど v＋ へ まがる
    const bend = (t) => 1.25 * t * t, ed = (k) => { const o = []; for (let i = 0; i <= 8; i++) { const t = i / 8; o.push([1.9 + (L - 2.3) * t, bend(t) + w * k * (1 - 0.2 * t)]); } return o; };
    const tip = [L, bend(1) + 0.25];
    cv.poly(Q([...ed(1), tip, ...ed(-1).reverse()]), bm, { n: [nb[0] * -0.5, nb[1] * -0.5] });
    // 刃もん（なみ）: は の がわが 白く
    const wavy = []; for (let i = 0; i <= 14; i++) { const t = i / 14; wavy.push([1.9 + (L - 2.4) * t, bend(t) + 0.18 + 0.16 * Math.sin(i * 1.9)]); }
    cv.part({ ol: 'none', cast: false, clip: id });
    cv.poly(Q([...ed(1.05), tip, ...wavy.reverse()]), bm, { n: [-0.4, -0.52], bias: 0.02 });
    const e2 = cv.cur;
    cv.crease(Q(ed(-0.42).slice(0, 8)), 0.14, -0.4, { parts: [id, e2] });
    cv.part({ ol: 'line' });
    cv.ell(...at(1.55, 0), 1.45, 1.6, gm, { n: 'sphere', bulge: 0.6 });
    cv.part({ ol: 'soft' });
    cv.poly(Q([[1.3, -0.62], [2.1, -0.62], [2.1, 0.62], [1.3, 0.62]]), tone('bronze'), { n: [-0.1, -0.3] });
    fx(cv, at, W, L, w);
    return id;
  }
  const half = sh === 'leaf' ? (k) => [[1.9, 0], [1.9, w * 0.78 * k], [L * 0.38, w * 0.86 * k], [L * 0.64, w * 1.2 * k], [L - 1.7, w * 0.8 * k], [L - 0.5, w * 0.3 * k], [L, 0]]
    : wood ? (k) => [[1.9, 0], [1.9, w * k], [L - 1.3, w * k], [L - 0.5, w * 0.72 * k], [L - 0.1, w * 0.3 * k], [L, 0]]
      : knife ? (k) => [[1.9, 0], [1.9, w * k], [L - 2.0, w * 0.86 * k], [L - 0.6, w * 0.36 * k], [L, 0]]
        : (k) => [[1.9, 0], [1.9, w * k], [L - 2.4, w * k * 0.92], [L - 0.9, w * k * 0.5], [L, 0]];
  const rim = (k, q) => half(k).slice(1).map(([u, v], i, a) => (i === 0 ? [u + 0.3, v * q] : i === a.length - 1 ? [u - 0.45, v] : [u - 0.12, v * q]));
  cv.poly(Q([...half(1), ...half(-1).reverse()]), bm, { n: [0, 0] });
  cv.part({ ol: 'none', cast: false, clip: id });
  cv.poly(Q(half(lit)), bm, { n: wood ? [-0.25, -0.3] : [-0.42, -0.55] });
  const l1 = cv.cur;
  cv.part({ ol: 'none', cast: false, clip: id });
  cv.poly(Q(half(-lit)), bm, { n: wood ? [0.2, 0.25] : [0.32, 0.36] });
  const l2 = cv.cur;
  if (wood) {
    // 木目・ふちの まるみ
    cv.crease(Q(rim(lit, 0.8)), 0.16, 0.34, { parts: [l1] });
    cv.crease(Q(rim(-lit, 0.82)), 0.16, -0.3, { parts: [l2] });
    for (const [a, b, v] of [[3.0, L * 0.55, 0.4], [L * 0.45, L - 1.8, -0.15], [4.2, L * 0.7, -0.55]]) cv.crease(Q(bez([a, v * lit], [(a + b) / 2, (v + 0.22) * lit], [b, v * lit], 5)), 0.13, -0.28, { parts: [l1, l2] });
  } else {
    cv.crease(Q(rim(lit, 0.86)), 0.15, 0.6, { parts: [l1] });
    cv.crease(Q(rim(-lit, 0.86)), 0.14, 0.55, { parts: [l2] });
    if (!knife) cv.crease(Q([[2.2, 0], [L - 3.6, 0]]), sh === 'rapier' ? 0.13 : 0.22, -0.45, { parts: [l1, l2] });
    if (w > 1.2) for (const u of [0.34, 0.6]) cv.crease(Q([[L * u, w * lit], [L * u + 1.3, 0]]), 0.26, 0.4, { parts: [l1] });
    cv.crease(Q([[L * 0.49, 0], [L * 0.49 + 1.2, -w * lit]]), 0.3, 0.32, { parts: [l2] });
  }
  // つば
  cv.part({ ol: 'line' });
  const G = wood ? [[1.2, -2.1], [2.2, -2.2], [2.35, 0], [2.2, 2.1], [1.2, 2.1], [1.1, 0]]
    : knife ? [[1.2, -1.75], [2.1, -1.9], [2.2, 0], [2.1, 1.9], [1.2, 1.75], [1.3, 0]]
      : sh === 'leaf' ? [[1.3, -2.6], [2.2, -2.9], [2.55, -2.2], [2.2, -0.9], [2.7, 0], [2.2, 0.9], [2.55, 2.2], [2.2, 2.9], [1.3, 2.6], [1.15, 0]]
        : W.gemc || W.mk !== 'iron' ? [[1.35, -2.6], [1.0, -3.3], [1.7, -3.7], [2.5, -3.2], [2.35, -2.2], [2.55, -0.9], [3.1, 0], [2.55, 0.9], [2.35, 2.2], [2.5, 3.2], [1.7, 3.7], [1.0, 3.3], [1.35, 2.6], [1.15, 0]]
          : [[1.2, -2.9], [1.9, -3.2], [2.5, -2.8], [2.3, -0.9], [2.7, 0], [2.3, 0.9], [2.5, 2.8], [1.9, 3.2], [1.2, 2.9], [1.15, 0]];
  cv.poly(Q(G), gm, { n: 'bevel', bw: 0.42, bs: 0.9 });
  if (sh === 'rapier') {
    // 手を まもる わ
    cv.part({ ol: 'line' });
    cv.stroke(Q(bez([1.7, 2.2 * lit], [-0.6, 2.7 * lit], [g0 - 0.3, 0.6 * lit], 8)), 0.26, gm, { n: [-0.2, -0.4] });
  }
  if (!wood) { cv.part({ ol: 'soft' }); cv.ell(...at(1.95, 0), 0.48, 0.56, W.gemc || W.mk !== 'iron' ? gem : gm, { bulge: 0.95 }); }
  fx(cv, at, W, L, w);
  return id;
}
// とくしゅな ちからの きらめき（★や ＋ の 光は hero-gear.js の ornate）
const FX_C = { star: '#9ad8ff', bolt: '#ffe46a', poison: '#7ae05a', fire: '#ff9a3a', holy: '#fff0a0', ice: '#a8ecff', dark: '#c080ff', wind: '#a0f0d0', shine: '#fff6b0' };
function fx(cv, at, W, L, w) {
  const c = FX_C[W.fx] || (W.star || W.plus ? '#fff6b0' : null);
  if (!c) return;
  cv.part({ ol: 'none', cast: false });
  for (const [u, v] of W.fx ? [[L * 0.55, w * 0.9], [L - 1.4, -w * 0.7]] : [[L - 0.8, w * 0.6]]) {
    const [px, py] = at(u, v), x = cv.X(px), y = cv.Y(py);
    for (const [i, j] of [[0, -2], [0, 2], [-2, 0], [2, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) cv.px(x + i, y + j, Math.abs(i + j) === 2 ? c : '#ffffff');
    cv.px(x, y, '#ffffff');
  }
}

// ───────────── 盾 ─────────────
const SHIELDS = new Set(['heater', 'round', 'kite', 'tower']);
export const hasFineShield = (S) => SHIELDS.has(S.kind);
function outline(kind, z) {
  const w = 3.3 * z, h = 4.05 * z;
  if (kind === 'round') { const o = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; o.push([Math.cos(a) * 3.35 * z, Math.sin(a) * 3.5 * z]); } return o; }
  if (kind === 'kite') return [[-w * 0.95, -h * 0.72], [-w * 0.6, -h * 0.96], [0, -h * 1.08], [w * 0.6, -h * 0.96], [w * 0.95, -h * 0.72], [w * 0.9, -h * 0.1], [w * 0.5, h * 0.55], [0, h * 1.12], [-w * 0.5, h * 0.55], [-w * 0.9, -h * 0.1]];
  if (kind === 'tower') return [[-w * 0.92, -h * 0.9], [-w * 0.5, -h * 1.02], [0, -h * 1.08], [w * 0.5, -h * 1.02], [w * 0.92, -h * 0.9], [w * 0.98, h * 0.6], [w * 0.5, h * 0.94], [0, h * 1.08], [-w * 0.5, h * 0.94], [-w * 0.98, h * 0.6]];
  return [[-w, -h * 0.82], [-w * 0.5, -h * 0.94], [0, -h * 1.05], [w * 0.5, -h * 0.94], [w, -h * 0.82], [w * 0.99, h * 0.08], [w * 0.72, h * 0.58], [w * 0.34, h * 0.88], [0, h * 1.08], [-w * 0.34, h * 0.88], [-w * 0.72, h * 0.58], [-w * 0.99, h * 0.08]];
}
// cx, cy: 盾の まんなか、g: 大きさ（hero-shield-fit.js。1 = 札の 絵）。もどりち: { id, pts }（★の かざり用）
export function fineShield(cv, P, A, S, cx, cy, sx0, g) {
  const z = S.big ? 1.08 : 1, sx = sx0 * (P.side ? 1 : 0.92) * g;
  const at = (k) => outline(S.kind, z * k).map(([u, v]) => [cx + u * sx, cy + v * g]), in1 = (k) => at(1 - (1 - k) / Math.sqrt(g));
  const pts = at(1), leatherFace = S.face === 'leather';
  const rim = metal(leatherFace ? 'bronze' : S.rim || S.mk || 'iron');
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.back || (P.side && !A.near)) {
    // うら（板・ふち・うでを とおす 革）
    cv.poly(pts, tone('board'), { n: 'sphere', cx: 0.4, cy: 0.4 });
    for (const u of [-2.1, -0.7, 0.7, 2.1]) cv.crease([[cx + u * sx, cy - 4.6 * g * z], [cx + u * sx, cy + 4.6 * g * z]], 0.14, -0.4, { parts: [id] });
    trim(cv, [...pts, pts[0]], id, rim, 0.5);
    cv.part({ ol: 'line' });
    cv.poly([[cx - 2.4 * sx, cy - 0.6 * g], [cx + 2.4 * sx, cy - 0.6 * g], [cx + 2.4 * sx, cy + 0.6 * g], [cx - 2.4 * sx, cy + 0.6 * g]], tone('leather'), { cx: 0.6, cy: 0.4 });
    for (const s of [-1, 1]) { cv.part({ ol: 'soft' }); cv.ell(cx + s * 2.2 * sx, cy, 0.32 * g, 0.36 * g, tone('gold'), { bulge: 0.9 }); }
    return { id, pts };
  }
  // ふち → 面 → 金の すじ → もよう
  cv.poly(pts, rim, { n: 'bevel', bw: 0.7, bs: 1 });
  cv.glaze(cx - 2.4 * sx, cy - 3.0 * g * z, 1.1 * g, 0.8 * g, '#ffffff', 0.5, { parts: [id] });
  cv.part({ ol: 'line' });
  const f = cv.cur;
  const paint = S.kind === 'heater' || S.kind === 'tower';
  const faceM = leatherFace ? leather6(S.c || '#9a6a3a') : S.face === 'scale' ? cloth6(S.c || '#4a9a6a') : S.c && S.face !== 'metal' ? cloth6(S.c) : paint && S.mk === 'iron' ? cloth6('#3f6fc0') : metal(S.mk || 'iron');
  const k = cv.k;
  // うろこ: 半円を ずらして ならべる
  const scale = S.face === 'scale' ? (ix, iy) => { const y = iy / k, r = Math.floor(y / 1.05), x = ix / k + (r & 1 ? 0.62 : 0), dx = x - Math.round(x / 1.24) * 1.24, dy = y - r * 1.05; const d = Math.hypot(dx / 0.62, dy / 1.05); return d > 0.96 ? -0.5 : d > 0.7 ? -0.12 : dy < 0.4 && dx < 0 ? 0.2 : 0.04; } : null;
  cv.poly(in1(0.78), faceM, { n: 'sphere', cx: 0.72, cy: 0.62, tex: scale });
  if (!scale) cv.glaze(cx - 1.2 * sx, cy - 1.5 * g, 0.8 * g, 1.8 * g, leatherFace ? '#f0c890' : '#eaf4ff', leatherFace ? 0.3 : 0.42, { parts: [f], rot: 0.35 });
  if (leatherFace) {
    // 革の ぬいめ・しわ・びょう
    const q = in1(0.66);
    stitch(cv, [...q, q[0]], f, '#e4bc84', 0.8);
    fold(cv, bez([cx - 2.0 * sx, cy + 1.2 * g], [cx - 0.6 * sx, cy + 2.2 * g], [cx + 1.2 * sx, cy + 2.0 * g]), f, 0.3);
    fold(cv, bez([cx + 0.6 * sx, cy - 2.2 * g], [cx + 1.8 * sx, cy - 1.4 * g], [cx + 2.0 * sx, cy - 0.2 * g]), f, 0.26);
  } else { const q = in1(0.71); trim(cv, [...q, q[0]], f, S.rim === 'gold' && !paint ? metal('silver') : tone('gold'), 0.17); }
  const by = cy + 0.05 * g;
  if (S.emblem === 'gem') crest(cv, cx, by, sx * 0.98, gem6(S.gemc || '#4a9aff'), g);
  else if (S.emblem === 'dragon' || S.emblem === 'cross') crest(cv, cx, by, sx * 0.95, undefined, g);
  else {
    // まんなかの 金具（まるい こぶ）
    cv.part({ ol: 'line' });
    cv.ell(cx, by, 1.45 * sx, 1.5 * g, metal(S.boss || S.rim || 'bronze'), { bulge: 0.55 });
    cv.part({ ol: 'soft' });
    cv.ell(cx, by, 0.9 * sx, 0.95 * g, metal(S.boss || S.rim || 'bronze'), { bulge: 1 });
  }
  const n = S.kind === 'round' ? 6 : 0;
  const riv = n ? Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.5; return [Math.cos(a) * 2.95, Math.sin(a) * 3.1]; }) : S.kind === 'tower' ? [[-2.7, -3.5], [2.7, -3.5], [-2.8, 2.5], [2.8, 2.5], [0, 4.0]] : S.kind === 'kite' ? [[-2.8, -2.9], [2.8, -2.9], [0, 4.0]] : [[-2.9, -3.0], [2.9, -3.0], [0, 3.9], [-2.9, 0.4], [2.9, 0.4]];
  for (const [u, v] of riv) { cv.part({ ol: 'none' }); cv.ell(cx + u * sx * z, cy + v * z * g, 0.28, 0.3, leatherFace ? tone('gold') : tone(S.rim === 'gold' ? 'silver' : 'gold'), { bulge: 0.95 }); }
  return { id, pts };
}
