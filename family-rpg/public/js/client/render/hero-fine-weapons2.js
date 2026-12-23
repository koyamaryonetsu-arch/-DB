// こまかい 短剣・オノ・やり・バット・ブーメラン・ツメ（res 8）。道具ばこは hero-fine-arms.js
import { armsKit, fitM, bladeMats, metal, tone, cloth6, gem6, blade6, fineMat, crystal, darkSteel, gloss, matte, FUR, BLACK, WHITE, glow, mixC, mirror, bez, FX_COL } from './hero-fine-arms.js';
import { N, OV, both, has, fire, plain, hilt } from './hero-fine-weapons.js';

const PI = Math.PI;
const steelOf = bladeMats;

// ───────────── 短剣（小さいので、つばと 宝石で 見せる） ─────────────
const DG = {
  knife(K, L, W) {
    const g = fitM(W), e = K.o;
    K.grip(-2.6, 1.4, 0.66, '#4a3040', 'leather'); K.pommel(-2.9, 0.7, g);
    const ids = K.blade([[1.8, 0, 0.95, 0.95], [L * 0.6, 0.1 * e, 1.05, 1.05], [L - 1.6, 0.05 * e, 0.8, 0.8], [L + 0.6, 0.35 * e, 0, 0]], steelOf(W, 'steel'), { ridge: 0.3 * e, sheen: [0.4] });
    K.shape(mirror([[1.1, -1.5], [1.9, -1.8], [2.2, -0.8], [2.3, 0]]), g);
    K.gem(1.7, 0, 0.4); K.runes(ids, [[3, 0], [L - 1.6, 0]], { n: 2, r: 0.26 });
    K.glint([[L - 0.8, 0.2]]);
  },
  dirk(K, L, W) {
    const g = fitM(W, 'silver');
    hilt(K, 1.8, '#3a1c3e', 'wire', g, 0.8, K.acc);
    const ids = K.blade([[1.9, 0, 0.8, 0.8], [2.8, 0, 1.2, 1.2], [L - 2, 0, 0.9, 0.9], [L + 0.7, 0, 0, 0]], steelOf(W, 'silver'), { fuller: 0.16, sheen: [0.5] });
    K.shape(mirror([[1.2, -1.8], [0.8, -2.7], [1.8, -3.0], [2.4, -2.0], [2.2, -0.7], [2.7, 0]]), g);
    K.gem(1.8, 0, 0.52); K.runes(ids, [[3.2, 0], [L - 1.8, 0]], { n: 2, r: 0.26 });
    K.glint([[L - 0.8, 0.2], [1.6, 2.6]]);
  },
  // クナイ: 黒い 鋼の ひしがた・わに 色の ぬの
  kunai(K, L, W) {
    const o = K.o;
    K.tassel(-3.2, 0.7 * o, 3.4, has(W) ? K.acc : '#b8303a', 0.5 * o);
    K.ring(-3.2, 0, 1.05, 1.05, 0.34, W.mk === 'gold' || has(W) ? tone('gold') : metal('iron'));
    K.grip(-2.2, 1.3, 0.56, '#5a2434', 'cord');
    const ids = K.blade([[1.1, 0, 0.6, 0.6], [2.5, 0, 1.75, 1.75], [L - 1.4, 0, 0.7, 0.7], [L + 1.0, 0, 0, 0]], W.mk === 'gold' ? { edge: tone('steel'), core: null } : steelOf(W, 'dark'), { sheen: [0.4] });
    K.band(1.2, 0.85, 0.6, fitM(W));
    if (has(W)) K.gem(2.6, 0, 0.45);
    K.runes(ids, [[3.4, 0], [L - 1.4, 0]], { n: 2, r: 0.26 });
    K.fxEdge(ids, [[2.8, 1.1 * K.lit], [L - 1, 0.4 * K.lit]], 0.14);
    K.glint([[L - 0.4, 0], [3, 1]]);
  },
  // 曲がった 短剣: 銀の 彫りの つかがしら
  jambiya(K, L, W) {
    const g = fitM(W, 'silver'), e = -K.o;
    K.grip(-1.8, 1.4, 0.66, '#7a2a2a', 'wire');
    K.shape(mirror([[-1.6, -0.75], [-2.7, -1.9], [-3.4, -1.2], [-3.1, 0]]), g); K.gem(-2.6, 0, 0.42);
    const c = (t) => 2.7 * t * t, st = N(8, (t) => (t === 1 ? [L + 0.5, 3.3 * e, 0, 0] : [1.8 + (L - 2) * t, c(t) * e, 1.15 * (1 - 0.6 * t), 1.15 * (1 - 0.6 * t)]));
    const ids = K.blade(st, steelOf(W, 'silver'), { ridge: 0.15 * e, sheen: [0.4] });
    K.shape(mirror([[1.0, -1.4], [1.7, -2.1], [2.2, -1.2], [2.5, 0]]), g); K.gem(1.7, 0, 0.5);
    K.runes(ids, st.slice(1, -2).map(([u, m]) => [u, m]), { n: 3, r: 0.24 });
    K.fxEdge(ids, st.slice(1, -1).map(([u, m, a]) => [u, m + a * 0.6 * e]), 0.13);
    K.glint([[L - 0.2, 2.6 * e], [L * 0.5, 0.4 * e]]);
  },
  stiletto(K, L, W) {
    const g = fitM(W, 'silver');
    hilt(K, 1.9, '#2e2a58', 'wire', g, 0.8, K.acc, 0.54);
    const ids = K.blade([[1.8, 0, 0.72, 0.72], [L * 0.55, 0, 0.5, 0.5], [L + 1.6, 0, 0, 0]], steelOf(W, 'silver'), { ew: 0.12 });
    K.shape(mirror([[1.2, -1.6], [0.7, -2.6], [1.5, -3.0], [2.2, -2.2], [2.1, -0.7], [3.0, 0]]), g);
    both((d) => K.disc(1.3, 2.6 * d, 0.42, 0.42, gem6(K.acc), { ol: 'soft' }));
    K.gem(1.8, 0, 0.55); K.fxEdge(ids, [[2.6, 0], [L, 0]], 0.12);
    K.glint([[L + 0.4, 0], [L * 0.5, 0.3]]);
  },
  // 波の 短剣
  kris(K, L, W) {
    const g = fitM(W), d = K.o, dk = W.fx === 'dark' || W.fx === 'fire' && !W.blade;
    hilt(K, 1.8, '#4a1a44', 'cord', g, 0.85, K.acc);
    const c = (t) => 0.55 * Math.sin(t * PI * 3.6), st = N(12, (t) => (t === 1 ? [L + 0.8, c(1), 0, 0] : [2.0 + (L - 2.4) * t, c(t), 1.15 - 0.5 * t, 1.15 - 0.5 * t]));
    const ids = K.blade(st, dk ? plain(darkSteel('#3a2250')) : steelOf(W, 'steel'), { ew: 0.15 }), mid = st.slice(1, -1).map(([u, m]) => [u, m]);
    if (dk) K.ink(mid, 0.2, glow(W.fx === 'fire' ? '#ff9a4a' : '#c86aff'), ids); else { K.cut(mid, 0.13, -0.38, ids); K.runes(ids, mid.slice(0, -2), { n: 3, r: 0.24 }); K.fxEdge(ids, mid, 0.14); }
    K.shape(OV([[1.1, -1.4], [0.9, -2.2], [2.0, -2.0], [2.3, -0.8], [2.6, 0.3], [2.5, 1.7], [3.2, 2.9], [1.8, 3.3], [1.1, 1.8]], d), g);
    K.gem(1.75, 0.1 * d, 0.56);
    K.glint([[L - 0.6, c(0.94)], [L * 0.5, 0.6], [2.2, 2.6 * d]]);
  },
  // 星の 短剣
  star(K, L, W) {
    const c = W.blade || (W.fx && W.fx !== 'shine' && FX_COL[W.fx]) || '#8fc8ff';
    hilt(K, 1.7, '#24307a', 'cord', tone('gold'), 0.8, c);
    const id = K.shape([[2.2, -0.9], [3.6, -1.6], [L - 1.4, -1.0], [L + 1.0, 0], [L - 1.4, 1.0], [3.6, 1.6], [2.2, 0.9]], crystal(c), 'bevel', { bw: 0.8, bs: 1 });
    K.cut([[3, 0], [L + 0.4, 0]], 0.13, 0.5, [id]);
    K.star(1.8, 0, 2.5, tone('gold'), { inner: 0.42 }); K.gem(1.8, 0, 0.55, W.gemc || '#4a7aff', { bezel: false });
    K.glint([[L - 0.4, 0.2], [3.6, 0.8]], '#fff2b0');
  },
  // 万年筆・赤ペン: つやの ある 軸・金の ペン先
  pen(K, L, W) {
    const c = W.id && /black_star|spy/.test(W.id) ? '#c8242e' : has(W) ? '#1c2a5e' : '#2f5fd0', b = gloss(c), g = tone('gold');
    K.shaft(-3.2, L - 3.4, 0.98, b, { cap: true });
    K.band(-0.9, 1.05, 0.5, g); K.band(L - 3.6, 1.0, 0.7, g);
    K.shape([[-3.0, 0.8 * K.lit], [1.6, 0.85 * K.lit], [1.9, 1.15 * K.lit], [1.4, 1.35 * K.lit], [-2.8, 1.25 * K.lit]], g, [-0.2, -0.35], { ol: 'soft' });
    const id = K.shape([[L - 3.3, -0.8], [L - 1.6, -0.95], [L + 0.8, 0], [L - 1.6, 0.95], [L - 3.3, 0.8]], g); K.cut([[L - 1.9, 0], [L + 0.4, 0]], 0.12, -0.6, [id]); K.disc(L - 1.9, 0, 0.24, 0.24, BLACK(), { ol: 'none' });
    if (has(W)) K.star(-3.4, 0, 0.9, g);
    K.glint([[L - 0.4, 0.1], [-2, 0.5 * K.lit]]);
  },
  // 包丁: 広い は と 木の え／ 三徳・牛刀: 波もんの 鋼・黒い えに 金
  kitchen(K, L, W) { cleaver(K, L, W, false); },
  chefknife(K, L, W) { cleaver(K, L, W, true); },
};
function cleaver(K, L, W, chef) {
  const e = K.o, m = metal(chef ? 'steel' : 'iron'), h = K.shape([[-3.3, -0.75], [-3.1, -1.0], [1.4, -0.72], [1.4, 0.72], [-3.1, 1.0], [-3.3, 0.75]], chef ? BLACK() : matte('#b57a42'), 'row', { cx: 0.7 });
  if (chef) for (const u of [-2.2, -0.9]) K.disc(u, 0, 0.32, 0.32, tone('gold'), { ol: 'soft' }); else K.cut([[-3, 0.2], [1.2, 0.15]], 0.12, -0.35, [h]);
  const p = chef ? [[1.8, -0.85], [L * 0.7, -0.8], [L + 1.0, 0.2], [L - 1.2, 1.4], [L * 0.55, 1.95], [2.0, 2.05]] : [[1.8, -1.0], [L + 0.2, -1.0], [L + 0.5, -0.3], [L - 0.9, 2.3], [2.0, 2.6]];
  const id = K.shape(OV(p, e), m, [-0.02, -0.06]);
  const ed = chef ? [[2.0, 1.45], [L * 0.55, 1.35], [L - 1.4, 0.85], [L + 0.6, 0.15]] : [[2.0, 1.95], [L - 1.2, 1.7]];
  K.on(id, OV([...ed, ...p.slice(chef ? 2 : 3)], e), tone('silver'), [-0.4, -0.55]);
  if (chef) { const w = N(14, (t) => [2 + (L - 1.6) * t, 0.75 - 0.6 * t * t + 0.2 * Math.sin(t * 26)]); K.cut(OV(w, e), 0.12, -0.36, [id]); K.cut(OV(w.map(([u, v]) => [u, v - 0.5]), e), 0.1, 0.36, [id]); }
  K.cut(OV([[2.4, -0.5], [L - 0.8, -0.45]], e), 0.13, 0.42, [id]);
  K.band(1.7, 1.05, 0.7, chef ? tone('gold') : tone('silver'));
  if (K.st >= 4) K.gem(3.2, 0.1 * e, 0.4);
  K.glint([[L - 0.8, 0.9 * e], [L * 0.6, 1.2 * e]]);
}

// ───────────── オノ ─────────────
// 刃の ある 頭: face（面）と みがいた 刃の おび・ふちの 金
function axeHead(K, W, out, band, M, op = {}) {
  const id = K.shape(out, M.core || M.edge, op.n || [0.06, 0.08], { ol: 'line' });
  K.on(id, band, M.edge, [-0.3, -0.42]); const b = cur(K);
  K.cut(band.slice(0, op.inner || Math.floor(band.length / 2)), 0.16, -0.5, [id, b]);
  if (op.trim) K.ink(op.trim, 0.2, op.trimM || tone('gold'), [id, b]);
  return [id, b];
}
const cur = (K) => K.cv.cur;
function haft(K, L, W, col = '#6a4028', u0 = -4) {
  const top = has(W) || (W.rank || 0) >= 7;
  K.shaft(u0, L + 0.4, 0.66, matte(col), { grain: true });
  K.grip(-1.9, 1.7, 0.74, top ? '#5a2234' : '#3e2a24', 'leather');
  K.pommel(u0 - 0.1, 0.85, fitM(W, 'iron'), has(W) ? K.acc : null);
}
const AX = {
  stone(K, L, W) {
    const st = matte('#8f8a98'), o = K.o;
    haft(K, L, W, '#8a5a30', -3.6);
    const id = K.shape(OV([[L - 4.6, 0.2], [L - 5.6, 3.4], [L - 4.0, 5.2], [L - 1.4, 5.4], [L + 0.6, 4.0], [L + 1.0, 1.6], [L + 0.2, -1.6], [L - 3.4, -1.8]], o), st, 'bevel', { bw: 1.2, bs: 0.8 });
    for (const p of [[[L - 4.4, 3.0], [L - 2.6, 2.2], [L - 1.6, 3.6]], [[L - 0.6, 1.6], [L - 1.6, 0.4]], [[L - 3.2, 4.6], [L - 2.2, 3.4]]]) K.cut(OV(p, o), 0.14, -0.4, [id]);
    K.cut(OV([[L - 5.0, 3.6], [L - 3.6, 4.8], [L - 1.4, 5.0], [L + 0.2, 3.8]], o), 0.2, 0.42, [id]);
    for (const q of [L - 3.0, L - 1.9, L - 0.8]) K.ink(OV([[q - 0.5, -1.7], [q + 0.5, 1.2]], o), 0.24, matte('#d2b080'), id);
    K.glint([[L - 1, 4.6 * o]]);
  },
  axe(K, L, W) {
    const o = K.o, M = steelOf(W, 'steel');
    haft(K, L, W);
    const ids = axeHead(K, W, OV([[L - 3.8, 0.5], [L - 4.6, 1.6], [L - 6.4, 3.4], [L - 5.4, 5.2], [L - 3.0, 6.2], [L - 0.4, 5.8], [L + 1.4, 4.2], [L + 0.4, 1.8], [L - 0.2, 0.5]], o), OV([[L - 5.6, 2.8], [L - 4.4, 4.0], [L - 2.8, 4.7], [L - 0.8, 4.4], [L + 0.7, 3.2], [L + 1.4, 4.2], [L - 0.4, 5.8], [L - 3.0, 6.2], [L - 5.4, 5.2], [L - 6.4, 3.4]], o), M, { inner: 5 });
    K.cut(OV([[L - 2.0, 1.2], [L - 2.4, 3.6]], o), 0.14, 0.4, ids);
    K.shape(OV([[L - 3.2, -1.5], [L - 0.6, -1.5], [L - 0.2, 1.4], [L - 3.6, 1.4]], o), fitM(W, 'iron'));
    K.gem(L - 1.9, 0, 0.6); K.glint([[L - 3, 5.4 * o]]);
  },
  // ひげの オノ: 海賊の 赤い ぬの
  pirate(K, L, W) {
    const o = K.o, M = steelOf(W, 'steel');
    haft(K, L, W, '#5a3424', -4);
    const ids = axeHead(K, W, OV([[L - 2.8, 0.5], [L - 4.0, 2.0], [L - 7.6, 4.2], [L - 6.0, 6.0], [L - 3.0, 7.0], [L - 0.2, 6.4], [L + 1.6, 4.6], [L + 1.0, 1.4], [L - 0.2, 0.5]], o), OV([[L - 6.8, 4.2], [L - 5.0, 4.8], [L - 3.0, 5.5], [L - 0.8, 5.0], [L + 0.8, 3.4], [L + 1.6, 4.6], [L - 0.2, 6.4], [L - 3.0, 7.0], [L - 6.0, 6.0], [L - 7.6, 4.2]], o), M, { inner: 5 });
    for (const q of [2.0, 3.2]) K.disc(L - 1.6, q * o, 0.3, 0.3, BLACK(), { ol: 'none' });
    void ids;
    K.shape(OV([[L - 2.8, -1.4], [L + 0.2, -1.4], [L + 0.2, 1.2], [L - 2.8, 1.2]], o), fitM(W, 'iron'));
    K.shape(OV([[L - 2.2, -1.3], [L - 1.3, -3.4], [L - 0.5, -1.3]], o), M.edge);
    K.tassel(L - 3.2, -0.6 * o, 4.2, '#c8303a', -0.6 * o);
    K.glint([[L - 2.6, 6.2 * o]]);
  },
  // 両刃の オノ
  battle(K, L, W) {
    const M = steelOf(W, 'steel'), g = fitM(W);
    haft(K, L, W, '#4e3038', -4.4);
    both((d0) => {
      const d = d0 === K.o ? d0 : d0 * 0.8;
      const ids = axeHead(K, W, OV([[L - 3.6, 0.4], [L - 4.4, 1.8], [L - 7.0, 3.6], [L - 5.8, 5.2], [L - 2.8, 6.2], [L + 0.2, 5.6], [L + 2.2, 4.0], [L + 0.4, 2.0], [L - 0.4, 0.4]], d), OV([[L - 6.2, 3.1], [L - 4.6, 4.1], [L - 2.7, 4.7], [L - 0.4, 4.3], [L + 1.4, 3.1], [L + 2.2, 4.0], [L + 0.2, 5.6], [L - 2.8, 6.2], [L - 5.8, 5.2], [L - 7.0, 3.6]], d), M, { inner: 5 });
      K.ink(OV([[L - 4.6, 2.6], [L - 2.4, 3.7], [L - 0.2, 2.9]], d), 0.18, g, ids);
      K.fxEdge(ids, OV([[L - 5.8, 4.4], [L - 2.8, 5.5], [L + 0.4, 5.0]], d), 0.16);
    });
    K.shape(mirror([[L - 4.0, -1.0], [L - 2.0, -1.7], [L, -1.0], [L + 2.6, 0]]), g); K.gem(L - 1.9, 0, 0.85);
    K.glint([[L - 1, 5.6], [L - 3, -5.8], [L + 1.4, 3.6]]);
  },
  // 大まさかり: 大きな 三日月の 刃・すかしの 彫り
  crescent(K, L, W) {
    const o = K.o, M = steelOf(W, 'steel'), g = fitM(W);
    haft(K, L, W, '#4a2c34', -4.6);
    const ids = axeHead(K, W, OV([[L - 0.8, 0.4], [L - 5.0, 0.4], [L - 5.6, 2.2], [L - 9.2, 2.6], [L - 8.4, 4.8], [L - 5.8, 6.6], [L - 2.4, 7.0], [L + 0.8, 6.0], [L + 3.0, 3.8], [L + 3.2, 1.4], [L + 0.6, 2.0]], o), OV([[L - 8.4, 3.1], [L - 6.8, 4.2], [L - 4.8, 5.1], [L - 2.4, 5.4], [L + 0.2, 4.6], [L + 2.0, 3.0], [L + 3.2, 1.4], [L + 3.0, 3.8], [L + 0.8, 6.0], [L - 2.4, 7.0], [L - 5.8, 6.6], [L - 8.4, 4.8], [L - 9.2, 2.6]], o), M, { inner: 7, trim: K.st >= 5 ? OV([[L - 7.4, 3.6], [L - 4.8, 4.6], [L - 2.4, 4.9], [L, 4.1], [L + 1.8, 2.6]], o) : null });
    // すかし（きずなの むすび目の 形）
    K.disc(L - 4.2, 3.0 * o, 0.62, 0.62, BLACK(), { ol: 'soft', clip: ids }); K.disc(L - 0.8, 3.0 * o, 0.62, 0.62, BLACK(), { ol: 'soft', clip: ids });
    K.gem(L - 2.5, 2.7 * o, 0.8);
    K.runes(ids, OV([[L - 6.6, 5.0], [L - 2.4, 6.1], [L + 1.2, 4.7]], o), { line: false });
    K.fxEdge(ids, OV([[L - 8.0, 4.3], [L - 5.6, 5.9], [L - 2.4, 6.3], [L + 0.5, 5.4], [L + 2.4, 3.6]], o), 0.16);
    K.shape(OV([[L - 3.8, -0.5], [L - 2.6, -2.0], [L - 1.4, -4.0], [L - 1.0, -1.8], [L - 0.4, -0.5]], o), g);
    K.band(L - 5.4, 1.0, 0.7, g); K.shape(mirror([[L - 0.9, -1.0], [L + 0.6, -0.9], [L + 1.9, 0]]), g);
    K.glint([[L - 2, 6.4 * o], [L + 2.4, 3.4 * o], [L - 7.8, 4.2 * o]]);
  },
  // 大づち: 角の ある 鋼の 頭・金の おび・紋章
  hammer(K, L, W) {
    const g = fitM(W), hot = W.fx === 'fire', m = hot ? darkSteel('#3a2a30') : W.mk === 'gold' ? metal('steel') : (steelOf(W, 'steel').core || steelOf(W, 'steel').edge);
    haft(K, L, W, '#5a3828', -4.4);
    const id = K.shape([[L - 3.6, -2.4], [L - 3.2, -4.4], [L + 1.0, -4.4], [L + 1.4, -2.4], [L + 1.4, 2.4], [L + 1.0, 4.4], [L - 3.2, 4.4], [L - 3.6, 2.4]], m, 'bevel', { bw: 0.9, bs: 0.8 });
    both((d) => { const q = K.shape(OV([[L - 3.9, 3.0], [L + 1.7, 3.0], [L + 1.5, 4.9], [L - 3.7, 4.9]], d), g, 'bevel', { bw: 0.6 }); K.cut(OV([[L - 3.4, 3.9], [L + 1.2, 3.9]], d), 0.13, -0.44, [q]); });
    if (hot) K.ink([[L - 2.6, -2.2], [L - 1.0, -1.2], [L - 2.0, 0.2], [L, 1.2], [L - 1.2, 2.4]], 0.26, glow('#ff8a3a'), id);
    if (W.fx === 'bolt') K.ink([[L + 0.6, -2.4], [L - 0.8, -1.8], [L - 0.2, 1.6], [L - 2.6, 2.4]], 0.2, glow('#ffe46a'), id);
    K.crest(L - 1.1, 0, 1.25);
    K.shape(mirror([[L + 1.3, -1.0], [L + 1.9, -0.8], [L + 3.2, 0]]), g);
    K.runes([id], [[L - 2.9, -2.3], [L - 2.9, 2.3]], { line: false, n: 3 });
    K.glint([[L + 0.6, 3.6], [L - 2.8, -3.8], [L + 2, 0]]);
  },
  pick(K, L, W) {
    const M = steelOf(W, 'steel'), g = fitM(W);
    haft(K, L, W, '#8a5a34', -4);
    both((d0) => { const d = d0 === K.o ? d0 : d0 * 0.66, id = K.shape(OV([[L - 1.4, 0.4], [L - 1.6, 3.2], [L - 3.8, 7.2], [L - 0.6, 5.6], [L + 0.9, 3.0], [L + 1.0, 0.4]], d), M.edge, 'bevel', { bw: 0.8, bs: 0.95 }); K.cut(OV([[L - 0.2, 0.8], [L - 0.7, 3.4], [L - 3.0, 6.4]], d), 0.13, -0.4, [id]); });
    K.shape([[L - 2.0, -1.5], [L + 1.5, -1.5], [L + 1.5, 1.5], [L - 2.0, 1.5]], g, 'bevel', { bw: 0.5 }); K.gem(L - 0.2, 0, 0.75);
    K.glint([[L - 2.6, 6.2], [L, -3.4]]);
  },
  // 竜の オノ: うろこの 頭・きばの 刃
  dragon(K, L, W) {
    const o = K.o, M = steelOf(W, 'dragon'), g = fitM(W), sc = W.fx === 'fire' || W.mk === 'gold' ? gloss('#9a2632') : M.core || M.edge;
    haft(K, L, W, '#3a3040', -4.4);
    const id = K.shape(OV([[L - 0.2, 0.4], [L - 5.2, 0.4], [L - 6.2, 2.4], [L - 9.0, 2.2], [L - 7.2, 4.0], [L - 7.4, 5.8], [L - 5.2, 5.2], [L - 4.0, 7.2], [L - 2.4, 5.6], [L - 0.2, 7.0], [L + 0.4, 5.0], [L + 2.6, 5.0], [L + 1.8, 3.2], [L + 3.6, 1.8], [L + 0.6, 1.6]], o), W.mk === 'gold' ? tone('silver') : M.edge, 'bevel', { bw: 1.0, bs: 0.95 });
    const h = K.shape(OV([[L - 0.4, 0.4], [L - 4.8, 0.4], [L - 5.4, 2.4], [L - 4.0, 4.0], [L - 1.6, 4.2], [L + 0.8, 3.2], [L + 0.6, 1.4]], o), sc, 'sphere', { cx: 0.7, cy: 0.7 });
    for (const [u, v] of [[L - 4.2, 2.8], [L - 2.6, 3.4], [L - 0.8, 3.0], [L - 3.4, 1.4], [L - 0.2, 1.8]]) K.cut(OV([[u - 0.6, v], [u, v + 0.5], [u + 0.6, v]], o), 0.13, -0.42, [h]);
    K.gem(L - 1.9, 1.9 * o, 0.85, has(W) ? K.acc : '#e83a2a');
    K.shape(OV([[L - 4.0, -0.5], [L - 4.4, -2.6], [L - 2.4, -1.8], [L - 1.8, -3.4], [L - 0.6, -0.5]], o), g); K.shape(mirror([[L - 0.6, -1.0], [L + 0.8, -0.9], [L + 3.6, 0]]), g);
    K.glint([[L - 3.8, 6.2 * o], [L + 2, 4.4 * o], [L + 2.4, 0]]);
  },
  // とげの 大刀: うろこの 身・白い ぬの
  samehada(K, L, W) {
    const sm = gloss('#50719e'), w = 2.1;
    K.grip(-3.4, 2.4, 0.74, '#33415f', 'cord'); K.pommel(-3.9, 0.95, tone('gold'), K.acc);
    both((d) => { for (let u = L * 0.5; u < L - 0.6; u += 1.4) K.shape(OV([[u - 0.6, w - 0.4], [u + 0.9, w + 1.3], [u + 1.0, w - 0.4]], d), sm, 'bevel', { bw: 0.4 }); });
    const id = K.shape([[2.2, -w * 0.8], [3.4, -w], [L - 1.8, -w * 1.1], [L, -w * 0.8], [L + 0.9, 0], [L, w * 0.8], [L - 1.8, w * 1.1], [3.4, w], [2.2, w * 0.8]], sm, 'sphere', { cx: 0.8, cy: 0.8 });
    for (let u = L * 0.5, i = 0; u < L - 0.2; u += 1.05, i++) for (const v of i & 1 ? [-1.5, 0, 1.5] : [-0.8, 0.8]) { K.cut([[u - 0.5, v - 0.6], [u + 0.5, v], [u - 0.5, v + 0.6]], 0.14, -0.44, [id]); K.cut([[u - 0.1, v - 0.4], [u + 0.2, v]], 0.12, 0.4, [id]); }
    for (let u = 2.4; u < L * 0.52; u += 1.35) K.on(id, [[u - 0.6, -3], [u + 0.7, -3], [u + 1.4, 3], [u + 0.1, 3]], FUR(), [-0.16, -0.24], { ol: 'none' });
    const last = cur(K); for (let u = 2.5; u < L * 0.52 + 0.6; u += 1.35) { K.cut([[u, -2.6], [u + 0.8, 2.6]], 0.14, -0.5, Array.from({ length: last - id }, (_, i) => id + 1 + i)); }
    K.glint([[L - 0.6, 1.0], [L * 0.7, -1.4]]);
  },
  tekkyu(K, L, W) { ballChain(K, L, W); },
  // フライパン・中華なべ: 鉄の つや・あぶらの 光・木や 黒の え
  pan(K, L, W) { panDraw(K, L, W, false); },
  wok(K, L, W) { panDraw(K, L, W, true); },
  monkey(K, L, W) { wrench(K, L, W, false); },
  pipewrench(K, L, W) { wrench(K, L, W, true); },
  keyboard(K, L, W) {
    const id = K.shape([[-1.4, -2.3], [L, -2.3], [L + 0.5, -1.8], [L + 0.5, 1.8], [L, 2.3], [-1.4, 2.3], [-1.9, 1.8], [-1.9, -1.8]], BLACK(), 'bevel', { bw: 0.5 });
    const C = ['#ff5a6a', '#ffa83a', '#ffe84a', '#6aea7a', '#4ad8ff', '#6a8aff', '#c86aff'];
    for (let i = 0; i < 9; i++) for (let r = 0; r < 3; r++) { const u = -1.2 + i * ((L + 1) / 9), v = -1.6 + r * 1.15; if (r === 2 && i > 2 && i < 6) { if (i === 3) K.on(id, [[u, v], [u + 3.2, v], [u + 3.2, v + 0.8], [u, v + 0.8]], glow('#d8f4ff'), [0.9, 0.4]); continue; } K.on(id, [[u, v], [u + 0.86, v], [u + 0.86, v + 0.8], [u, v + 0.8]], glow(C[(i + r) % 7]), [0.9, 0.4]); K.cut([[u, v + 0.75], [u + 0.86, v + 0.75]], 0.1, -0.4); }
    if (has(W)) K.crest(L - 0.4, -2.2, 0.62);
    K.glint([[L, 1.8]]);
  },
};
function panDraw(K, L, W, wok) {
  const { cv, at } = K, R = (W.r || (wok ? 3.5 : 3)) + 0.5, cx = L + 0.6 + R, gold = W.mk === 'gold' || has(W), back = K.P.back;
  K.shaft(-3.4, L - 0.2, 0.7, wok ? matte('#a86e3c') : BLACK(), { cap: true, grain: wok, rings: gold ? [-2.6] : [] });
  K.shape([[L - 1.2, -0.7], [L + 1.4, -0.9], [L + 1.4, 0.9], [L - 1.2, 0.7]], gold ? tone('gold') : metal('steel'), 'bevel', { bw: 0.3 });
  if (wok) K.ring(L + 0.6 + 2 * R + 0.5, 0, 0.8, 1.3, 0.3, metal('iron'));
  const body = W.fx === 'fire' ? darkSteel('#40262c') : wok ? metal('steel') : darkSteel('#30303e');
  const id = K.disc(cx, 0, R, R, body, { bulge: 0.7, seg: 28 }), [x, y] = at(cx, 0), z = K.z;
  if (back) { K.ring(cx, 0, R * 0.6, R * 0.6, 0.14, body, { ol: 'none' }); K.cut([[cx - R * 0.5, R * 0.6 * K.lit], [cx + R * 0.4, R * 0.7 * K.lit]], 0.2, 0.4, [id]); } else {
    const q = K.disc(cx, 0, R - 0.55, R - 0.55, body, { ol: 'soft', bulge: -0.75, seg: 28 });
    cv.glaze(x + 0.7, y + 0.9 * z, 1.9 * z, 1.5 * z, wok ? '#ffffff' : '#8a90c0', 0.3, { parts: [q], rot: -0.6 });
    cv.glaze(x - 1.2, y - 1.4 * z, 0.9 * z, 0.4 * z, '#ffffff', 0.5, { parts: [q], rot: -0.7 });
    if (gold) K.ring(cx, 0, R - 0.3, R - 0.3, 0.16, tone('gold'), { ol: 'none' });
if (W.fx === 'fire' || /star_chef/.test(W.id || '')) { cv.glaze(x + 0.4, y + 1.2 * z, 2.2 * z, 1.6 * z, '#ff8a2a', 0.75, { parts: [q] }); cv.glaze(x + 0.4, y + 1.7 * z, 1.2 * z, 0.8 * z, '#ffe08a', 0.8, { parts: [q] }); }
  }
  if (K.st >= 5) K.gem(L + 0.2, 0, 0.55);
  K.glint([[cx + R * 0.6, R * 0.6 * K.lit], [cx - R * 0.5, -R * 0.6]]);
}
function wrench(K, L, W, pipe) {
  const o = K.o, st = metal('steel'), top = has(W), hdl = pipe ? gloss(top ? '#1e7a5a' : '#c8282e') : st, g = top ? tone('gold') : metal('iron');
  const h = K.shape([[-3.6, -0.7], [-3.2, -1.05], [L - 2.4, -0.78], [L - 2.4, 0.78], [-3.2, 1.05], [-3.6, 0.7]], hdl, 'bevel', { bw: 0.4 });
  K.cut([[-2.0, 0], [L - 3, 0]], 0.26, -0.34, [h]); K.disc(-2.7, 0, 0.36, 0.42, BLACK(), { ol: 'none' });
  const j = K.shape(OV(pipe ? [[L - 3.0, -1.1], [L - 0.8, -1.1], [L - 0.8, 3.2], [L - 2.0, 3.2], [L - 2.1, 1.1], [L - 3.0, 1.1]] : [[L - 3.2, -1.4], [L - 1.8, -2.7], [L + 1.4, -2.8], [L + 1.8, -1.6], [L + 1.2, -0.7], [L - 0.6, -0.7], [L - 0.7, 0.7], [L - 3.2, 1.2]], o), st, 'bevel', { bw: 0.55 });
  const k = K.shape(OV(pipe ? [[L - 1.0, -0.7], [L + 2.0, -0.9], [L + 2.4, 3.4], [L + 1.0, 3.7], [L + 0.8, 0.8], [L - 1.0, 0.8]] : [[L - 2.2, 0.7], [L + 1.2, 0.7], [L + 1.4, 2.0], [L - 2.2, 2.2]], o), st, 'bevel', { bw: 0.5 });
  for (let i = 0; i < 4; i++) K.cut(OV(pipe ? [[L + 0.8, 1.3 + i * 0.6], [L + 1.3, 1.5 + i * 0.6]] : [[L - 0.2 + i * 0.36, 0.7], [L - 0.2 + i * 0.36, 1.1]], o), 0.11, -0.6, [k]);
  void j;
  const n = K.shape(OV(pipe ? [[L - 0.6, -1.4], [L + 0.5, -1.4], [L + 0.5, 1.4], [L - 0.6, 1.4]] : [[L - 3.0, 1.1], [L - 1.4, 1.1], [L - 1.4, 2.5], [L - 3.0, 2.5]], o), g, 'bevel', { bw: 0.3 });
  for (let i = 0; i < 4; i++) K.cut(OV(pipe ? [[L - 0.5, -1 + i * 0.62], [L + 0.4, -1 + i * 0.62]] : [[L - 2.7 + i * 0.36, 1.2], [L - 2.7 + i * 0.36, 2.4]], o), 0.1, -0.5, [n]);
  if (top) K.crest(L - 3.6, 0, 0.72);
  K.glint([[L + 0.8, -2 * o], [L * 0.4, 0.4]]);
}
// くさりの 鉄球（オノと バット）
function ballChain(K, L, W) {
  const o = K.o, iron = metal('iron'), bm = W.mk === 'dark' ? darkSteel() : metal(W.mk || 'steel'), sp = tone(has(W) ? 'gold' : 'iron'), sag = (W.f || 0) ? 0.3 : 0;
  K.shaft(-3.0, 3.2, 0.72, matte('#5a3a2a'), { grain: true }); K.grip(-1.8, 1.6, 0.78, '#6a2430', 'leather'); K.band(3.2, 1.05, 0.9, fitM(W, 'iron')); K.pommel(-3.3, 0.85, fitM(W, 'iron'), has(W) ? K.acc : null);
  if (W.hatchet) { const h = K.shape(OV([[-0.4, -0.7], [2.2, -0.7], [3.4, -2.8], [1.8, -3.7], [-1.0, -3.2]], o), metal('steel'), 'bevel', { bw: 0.6 }); K.cut(OV([[-0.6, -2.9], [1.8, -3.3], [3.0, -2.6]], o), 0.2, 0.5, [h]); }
  const cu = L - 2.4, cv2 = 1.8 * o, p = bez([4.0, 0], [(4 + cu) / 2, (3.0 + sag) * o], [cu - 2.6, cv2], 6);
  for (let i = 0; i < p.length; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], r = Math.atan2(b[1] - a[1], b[0] - a[0]); if (i & 1) K.disc(p[i][0], p[i][1], 0.7, 0.3, iron, { rot: r, seg: 10 }); else { K.disc(p[i][0], p[i][1], 0.72, 0.56, iron, { rot: r, seg: 12 }); K.disc(p[i][0], p[i][1], 0.34, 0.2, BLACK(), { rot: r, seg: 8, ol: 'none' }); } }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2 + 0.39, x = Math.cos(a), y = Math.sin(a); K.shape([[cu + x * 2.0 - y * 0.85, cv2 + y * 2.0 + x * 0.85], [cu + x * 4.2, cv2 + y * 4.2], [cu + x * 2.0 + y * 0.85, cv2 + y * 2.0 - x * 0.85]], sp, 'bevel', { bw: 0.5, bs: 1 }); }
  const id = K.disc(cu, cv2, 2.6, 2.6, bm, { bulge: 0.95, seg: 24 });
  K.cut([[cu - 1.6, cv2 + 1.5 * K.lit], [cu + 0.4, cv2 + 2.0 * K.lit]], 0.24, 0.42, [id]);
  for (const [a, b] of [[1.1, -1.1], [-1.1, 1.1], [1.2, 1.1], [-1.2, -1.1]]) K.disc(cu + a, cv2 + b, 0.42, 0.42, sp, { ol: 'soft' });
  if (has(W)) K.gem(cu, cv2, 0.75);
  K.glint([[cu + 1, cv2 + 1.8 * K.lit], [cu + 3.4, cv2]]);
}

// ───────────── やり ─────────────
function pole(K, L, W, col, lac = false) {
  const top = has(W) || (W.rank || 0) >= 7;
  K.shaft(-11, L - 1.4, 0.62, lac || top ? gloss(col) : matte(col), { grain: !lac && !top, rings: top ? [-10, -8.6, -4.4, 4.6] : [-10] , ringM: fitM(W, 'iron') });
  K.grip(-1.8, 1.8, 0.7, '#2e2238', 'cord');
}
const SP = {
  spear(K, L, W) {
    pole(K, L, W, '#8a5a32');
    const ids = K.blade([[L - 1.8, 0, 0.7, 0.7], [L + 0.4, 0, 1.7, 1.7], [L + 2.6, 0, 1.2, 1.2], [L + 5.8, 0, 0, 0]], steelOf(W, 'bronze'), { fuller: 0.18, sheen: [0.5] });
    K.band(L - 1.9, 1.05, 1.1, fitM(W)); K.tassel(L - 2.8, 0.8 * K.o, 3.6, '#b8303a', 0.3 * K.o); K.runes(ids, [[L, 0], [L + 4, 0]], { n: 3 });
    K.glint([[L + 4, 0.3]]);
  },
  spear2(K, L, W) {
    const g = fitM(W, 'iron');
    pole(K, L, W, '#6a4a34');
    both((d) => K.shape(OV([[L - 2.2, 0.5], [L - 1.2, 2.0], [L - 2.8, 3.4], [L + 0.2, 3.0], [L + 1.0, 1.2], [L + 0.4, 0.4]], d), steelOf(W, 'steel').edge));
    const ids = K.blade([[L - 1.6, 0, 0.8, 0.8], [L + 0.6, 0, 1.5, 1.5], [L + 3.0, 0, 1.15, 1.15], [L + 6.2, 0, 0, 0]], steelOf(W, 'steel'), { fuller: 0.2, sheen: [0.55] });
    K.band(L - 1.9, 1.1, 1.1, g); K.gem(L - 0.2, 0, 0.6); K.runes(ids, [[L + 1, 0], [L + 4.4, 0]], { n: 3 });
    K.glint([[L + 4.6, 0.3], [L, 2.6]]);
  },
  coral(K, L, W) {
    const c = gloss('#f0707e');
    pole(K, L, W, '#8a6a5a');
    both((d) => { K.tube(OV([[L - 1.4, 0.2], [L + 0.4, 2.0], [L + 2.6, 2.4], [L + 3.8, 3.2]], d), [0.7, 0.66, 0.5, 0.26], c); K.tube(OV([[L + 0.6, 2.0], [L, 3.4], [L + 0.8, 4.2]], d), [0.5, 0.42, 0.2], c); });
    K.tube([[L - 1.6, 0], [L + 2, 0.2], [L + 5.4, 0]], [0.9, 0.75, 0.2], c); K.band(L - 1.9, 1.05, 1.0, tone('gold')); K.disc(L - 0.2, 0, 0.5, 0.5, WHITE(), { ol: 'soft' });
    K.glint([[L + 4, 0.2]]);
  },
  // ほこやり: 上に 刃・外に オノ・内に かぎ
  halberd(K, L, W) {
    const o = K.o, g = fitM(W), M = steelOf(W, 'steel');
    pole(K, L, W, W.mk === 'dark' ? '#2a2438' : '#3a2a5e', true);
    const ids = axeHead(K, W, OV([[L - 1.6, 0.5], [L - 2.2, 1.8], [L - 4.2, 3.2], [L - 3.2, 5.0], [L - 0.6, 6.0], [L + 1.8, 5.2], [L + 3.2, 3.2], [L + 1.4, 2.2], [L + 0.8, 0.5]], o), OV([[L - 3.4, 2.7], [L - 2.4, 3.8], [L - 0.6, 4.6], [L + 1.2, 4.0], [L + 2.4, 2.7], [L + 3.2, 3.2], [L + 1.8, 5.2], [L - 0.6, 6.0], [L - 3.2, 5.0], [L - 4.2, 3.2]], o), M, { inner: 5 });
    K.fxEdge(ids, OV([[L - 3.4, 4.2], [L - 0.6, 5.3], [L + 1.8, 4.5]], o), 0.15);
    K.shape(OV([[L - 1.4, -0.5], [L - 2.4, -2.4], [L - 4.6, -3.6], [L - 1.0, -3.4], [L + 0.8, -1.4], [L + 0.8, -0.5]], o), M.edge);
    const b = K.blade([[L - 0.6, 0, 0.8, 0.8], [L + 2.2, 0, 1.3, 1.3], [L + 4.2, 0, 0.9, 0.9], [L + 7.2, 0, 0, 0]], M, { fuller: 0.16, sheen: [0.5] });
    K.shape(mirror([[L - 2.6, -1.0], [L - 0.6, -1.6], [L + 1.2, -0.9], [L + 1.8, 0]]), g); K.gem(L - 0.4, 0, 0.78); K.runes(b, [[L + 2, 0], [L + 5.4, 0]], { n: 3 });
    K.glint([[L + 5.6, 0.3], [L - 0.6, 5.4 * o], [L + 2.4, 3.4 * o]]);
  },
  // 三つまた: 波の 彫り・海の 石
  trident(K, L, W) {
    const M = steelOf(W, 'sea'), g = fitM(W), m = M.edge;
    pole(K, L, W, '#1e4a72', true);
    both((d) => { const id = K.shape(OV([[L - 2.0, 0.4], [L - 1.4, 2.4], [L + 0.4, 3.6], [L + 2.8, 3.5], [L + 2.4, 4.5], [L + 6.2, 3.0], [L + 3.0, 1.7], [L + 3.0, 2.5], [L + 0.8, 2.2], [L + 0.2, 0.5]], d), m, 'bevel', { bw: 0.5, bs: 1 }); K.cut(OV([[L - 1, 1.4], [L + 0.6, 2.9], [L + 4.8, 3.0]], d), 0.12, 0.4, [id]); });
    const b = K.blade([[L - 1.2, 0, 0.7, 0.7], [L + 3.6, 0, 0.72, 0.72], [L + 4.0, 0, 1.6, 1.6], [L + 7.6, 0, 0, 0]], M, { fuller: 0.14 });
    K.shape(mirror([[L - 2.8, -1.1], [L - 1.0, -1.7], [L + 0.4, -1.0], [L + 1.2, 0]]), g); K.gem(L - 0.9, 0, 0.8); K.runes(b, [[L + 1.2, 0], [L + 5.6, 0]], { n: 3, r: 0.26 });
    K.glint([[L + 6, 0.2], [L + 4.6, 3.2], [L + 4.6, -3.0]], '#c8f4ff');
  },
  // 騎士の やり: らせんの 溝・大きな かさ
  lance(K, L, W) {
    const M = steelOf(W, 'silver'), g = fitM(W, 'silver'), c = W.fx && FX_COL[W.fx] ? FX_COL[W.fx] : '#d83a4a';
    K.shaft(-8, 2, 0.7, gloss('#d8d4e4'), { rings: [-7.4, -4] }); K.grip(-1.8, 1.4, 0.76, '#2a3a78', 'cord'); K.pommel(-8.2, 0.9, g, K.acc);
    const ids = K.blade([[2.6, 0, 1.75, 1.75], [L * 0.7, 0, 1.45, 1.45], [L + 3, 0, 0.85, 0.85], [L + 7.4, 0, 0, 0]], M, { ew: 0.16, coreW: 0.5 });
    for (let u = 3.6; u < L + 4.4; u += 2.0) { const w = 1.8 * (1 - (u - 2.6) / (L + 6)); K.cut([[u, -w], [u + 1.4, w]], 0.2, -0.42, ids); K.cut([[u + 0.35, -w], [u + 1.75, w]], 0.12, 0.42, ids); }
    const cup = K.shape([[1.4, -1.2], [2.0, -3.2], [3.6, -3.6], [4.2, -2.6], [4.2, 2.6], [3.6, 3.6], [2.0, 3.2], [1.4, 1.2]], g, 'bevel', { bw: 0.8 }); K.cut([[3.3, -3.0], [3.3, 3.0]], 0.14, -0.42, [cup]);
    K.gem(2.7, 0, 0.85, has(W) ? K.acc : c); both((d) => K.disc(2.8, 2.2 * d, 0.36, 0.36, gem6(K.acc), { ol: 'soft' }));
    K.glint([[L + 5, 0], [L * 0.8, 0.9 * K.lit], [3.4, 2.8]]);
  },
  // 羽の やり
  winged(K, L, W) {
    const g = fitM(W), M = steelOf(W, 'silver'), f = W.mk === 'dark' ? metal('dark') : WHITE();
    pole(K, L, W, '#3a3a8a', true);
    both((d) => { K.wing(L - 1.2, 0.6, [[L - 4.6, 3.8, 0.62], [L - 3.4, 5.2, 0.7], [L - 1.2, 5.6, 0.7]], d, f, { bend: 0.12 }); K.wing(L - 0.6, 0.6, [[L + 1.0, 4.4, 0.66], [L + 1.8, 2.8, 0.56]], d, g, { bend: 0.1 }); });
    const ids = K.blade([[L - 1.0, 0, 0.8, 0.8], [L + 1.6, 0, 1.75, 1.75], [L + 4.0, 0, 1.15, 1.15], [L + 7.4, 0, 0, 0]], M, { fuller: 0.18, sheen: [0.5] });
    K.shape(mirror([[L - 2.6, -1.1], [L - 0.8, -1.7], [L + 0.8, -0.9], [L + 1.6, 0]]), g); K.gem(L - 0.7, 0, 0.85);
    K.runes(ids, [[L + 2, 0], [L + 5.4, 0]], { n: 3 }); K.fxEdge(ids, [[L + 1.6, 1.2 * K.lit], [L + 5.6, 0.5 * K.lit]], 0.15);
    K.glint([[L + 5.8, 0.2], [L - 2.4, 5], [L + 1.6, 1.2 * K.lit]]);
  },
  // 竜の やり
  dragon(K, L, W) {
    const o = K.o, g = fitM(W), M = steelOf(W, 'dragon'), sw = (W.f || 0) ? 0.5 : -0.3;
    pole(K, L, W, '#5a1c2c', true);
    K.tassel(L - 2.8, -0.8 * o, 4.4, W.fx === 'ice' ? '#3a8ad8' : '#d8303a', sw);
    both((d) => K.shape(OV([[L - 1.6, 0.8], [L - 3.2, 2.4], [L - 5.0, 3.0], [L - 2.8, 3.6], [L - 0.4, 2.6], [L + 0.6, 1.0]], d), g));
    const st = [[L - 0.6, 0, 1.2, 1.2], [L + 1.8, 0.1 * o, 1.7, 1.7], [L + 4.4, 0.4 * o, 1.2, 1.2], [L + 7.4, 1.1 * o, 0, 0]];
    K.shape(OV([[L + 0.8, 1.2], [L + 0.4, 3.6], [L + 2.6, 2.6], [L + 3.0, 1.2]], o), M.edge); const ids = K.blade(st, M, { fuller: 0.18, sheen: [0.45] });
    const h = K.shape(mirror([[L - 2.6, -1.1], [L - 1.0, -1.9], [L + 0.6, -1.7], [L + 1.4, -0.9], [L + 1.2, 0]]), g, 'bevel', { bw: 0.5 }); both((d) => K.disc(L - 0.4, 1.0 * d, 0.42, 0.38, gem6('#ff3a2a'), { ol: 'soft' })); K.cut([[L - 2, 0], [L + 1, 0]], 0.12, -0.44, [h]);
    K.runes(ids, [[L + 2, 0.1 * o], [L + 5.2, 0.6 * o]], { n: 3 }); K.fxEdge(ids, [[L + 1.8, 1.2 * K.lit], [L + 5, 0.4 * o + 0.7 * K.lit]]);
    K.glint([[L + 6, 0.8 * o], [L + 1, 3 * o]]);
  },
  // 旗の やり: 号令の 旗
  pennant(K, L, W) {
    const o = K.o, g = tone('gold'), wv = (W.f || 0) ? 0.5 : -0.4, race = !has(W), c = race ? '#f4f4f8' : '#2c4cb0';
    pole(K, L, W, race ? '#c8ccd8' : '#4a2430', true);
    const p = OV([[L - 1.8, 0.6], [L - 1.4, 5.0], [L - 2.0, 9.0 + wv], [L - 4.0, 7.4 + wv], [L - 6.2, 8.8 + wv * 1.4], [L - 6.6, 4.6], [L - 6.4, 0.6]], o), id = K.shape(p, cloth6(c), 'row', { cx: 0.4 });
    for (const v of [2.8, 5.4]) { K.cut(OV([[L - 1.8, v], [L - 4, v + 0.5], [L - 6.4, v - 0.1]], o), 0.3, -0.3, [id]); K.cut(OV([[L - 1.8, v + 0.7], [L - 4, v + 1.2], [L - 6.4, v + 0.6]], o), 0.24, 0.26, [id]); }
    if (race) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { if ((i + j) & 1) continue; const u = L - 1.8 - j * 1.55, v = 0.7 + i * 1.8; K.on(id, OV([[u, v], [u, v + 1.8], [u - 1.55, v + 1.8], [u - 1.55, v]], o), BLACK(), [0, 0]); } else { K.ink(OV([[L - 2.2, 0.6], [L - 1.9, 5], [L - 2.4, 8.4 + wv]], o), 0.22, g, id); K.ink(OV([[L - 6.0, 0.6], [L - 6.2, 4.6], [L - 5.8, 8.2 + wv]], o), 0.22, g, id); K.crest(L - 4.1, 3.7 * o, 1.35); }
    const ids = K.blade([[L - 0.8, 0, 0.7, 0.7], [L + 1.0, 0, 1.5, 1.5], [L + 5.8, 0, 0, 0]], steelOf({ ...W, mk: 'silver' }), { fuller: 0.16 }); K.band(L - 1.1, 1.15, 0.9, g); K.gem(L + 0.2, 0, 0.55); void ids;
    K.glint([[L + 4.4, 0.2], [L - 4, 4 * o]]);
  },
  // ぼう: うるしの ぼう・金の 両はし・きずなの 結び
  rod(K, L, W) {
    const g = tone('gold'), police = /police/.test(W.id || ''), m = police ? BLACK() : gloss('#c82a28');
    const a = police ? -6 : -10.5; K.shaft(a, L + 3.4, 0.78, m, { cap: true }); K.grip(-1.8, 1.8, 0.86, police ? '#3a3a4a' : '#5a1420', 'cord');
    for (const [p, q] of [[L + 1.4, L + 4.2], [a - 0.6, a + 2.0]]) { const id = K.shape([[p, -1.05], [q, -1.05], [q, 1.05], [p, 1.05]], police ? tone('silver') : g, 'bevel', { bw: 0.5 }); for (const t of [0.3, 0.7]) K.cut([[p + (q - p) * t, -1], [p + (q - p) * t, 1]], 0.13, -0.5, [id]); }
    if (police) { K.shape(OV([[2.2, 0.6], [3.2, 0.6], [3.2, 3.4], [2.2, 3.4]], K.o), m, 'row', {}); K.star(5.2, 0, 1.1, g); } else { K.ink([[4.4, -0.7], [6, 0.7]], 0.2, g); K.ink([[4.4, 0.7], [6, -0.7]], 0.2, g); }
    K.gem(L + 2.8, 0, 0.6); K.glint([[L + 3.4, 0.6 * K.lit], [L * 0.6, 0.5 * K.lit]]);
  },
  // 大がまの やり: 月の 刃・むらさきの 光
  glaive(K, L, W) {
    const o = K.o, g = tone('gold'), m = fineMat({ r: ['#2c2450', '#5a4c94', '#9a8cd0', '#d2caf0', '#f4f0ff', '#ffffff'], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: '#1a1236' });
    pole(K, L, W, '#4a2c7a', true);
    const ids = axeHead(K, W, OV([[L - 1.4, 0.6], [L + 0.2, 2.2], [L + 2.8, 3.6], [L + 5.8, 4.4], [L + 8.4, 5.8], [L + 7.4, 3.4], [L + 5.0, 1.2], [L + 2.4, -0.3], [L - 0.4, -0.9]], o), OV([[L - 0.4, 1.3], [L + 1.6, 2.1], [L + 4.0, 2.9], [L + 6.4, 3.6], [L + 8.4, 5.8], [L + 5.8, 4.4], [L + 2.8, 3.6], [L + 0.2, 2.2]], o), { edge: m, core: null }, { inner: 4 });
    K.ink(OV([[L, -0.2], [L + 2.4, 0.6], [L + 4.8, 2.0], [L + 6.6, 3.0]], o), 0.3, glow('#b47aff'), ids);
    K.shape(OV([[L - 0.2, -0.7], [L - 0.2, -2.6], [L - 3.4, -4.4], [L - 2.4, -2.4], [L - 2.2, -0.7]], o), m); K.crescent(L - 1.2, 0, 1.9, 1.1, K.o * PI / 2 * -1, g); K.gem(L - 1.3, 0, 0.8, '#b45aff');
    K.runes(ids, OV([[L + 1, 2.3], [L + 6, 3.9]], o), { line: false, n: 3 }); K.glint([[L + 7.2, 4.6 * o], [L + 3, 3 * o], [L - 2.6, -3.6 * o]], '#dcc0ff');
  },
  // まとい: 白い ばれん・金の ふち
  matoi(K, L, W) {
    const g = tone('gold'), wh = WHITE(), sw = (W.f || 0) ? 0.4 : -0.3, top = has(W);
    pole(K, L, W, '#1e1a2e', true);
    for (const v of [-2.9, 2.9, -1.95, 1.95, -1, 1, 0]) K.shape([[L - 1.4, v * 0.86 - 0.62], [L - 1.4, v * 0.86 + 0.62], [L - 5.8 + Math.abs(v) * 0.3, v + 0.75 + sw], [L - 7.2 + Math.abs(v) * 0.4, v + sw], [L - 5.8 + Math.abs(v) * 0.3, v - 0.75 + sw]], wh, [-0.02 - v * 0.1, 0], { ol: 'soft' });
    K.shape([[L - 1.8, -3.5], [L - 0.7, -3.7], [L - 0.7, 3.7], [L - 1.8, 3.5]], top ? g : wh);
    const b = K.shape([[L - 0.7, -1.8], [L + 1.8, -2.1], [L + 1.8, 2.1], [L - 0.7, 1.8]], wh, 'bevel', { bw: 0.5 }); if (top) { K.ink([[L - 0.4, -1.6], [L + 1.5, -1.8], [L + 1.5, 1.8], [L - 0.4, 1.6]], 0.17, g, b); K.gem(L + 0.6, 0, 0.75, '#e83a2a'); } else K.disc(L + 0.6, 0, 0.8, 0.8, cloth6('#24306a'), { ol: 'soft' });
    K.disc(L + 3.4, 0, 1.6, 1.6, top ? g : wh); K.cut([[L + 1.8, 0], [L + 5, 0]], 0.12, -0.34);
    K.glint([[L + 4.2, 0.6 * K.lit], [L - 1.2, 3.2]]);
  },
};

// ───────────── バット ─────────────
const batProfile = (L) => [[-2.4, 0.6], [2.4, 0.62], [L * 0.5, 1.15], [L - 2.4, 1.85], [L - 0.6, 1.8], [L + 0.4, 1.25], [L + 0.7, 0]];
function batBody(K, L, m, f = 1) {
  const p = batProfile(L), id = K.shape([...p.map(([u, w]) => [u, w * f]), ...p.slice(0, -1).reverse().map(([u, w]) => [u, -w * f])], m, [0.04, 0.05]);
  K.on(id, [...p.map(([u, w]) => [u, w * f * K.lit]), ...p.slice(0, -1).reverse().map(([u, w]) => [u, w * f * 0.2 * K.lit])], m, [-0.24, -0.34]);
  K.on(id, [...p.map(([u, w]) => [u, -w * f * K.lit]), ...p.slice(0, -1).reverse().map(([u, w]) => [u, -w * f * 0.5 * K.lit])], m, [0.4, 0.44]);
  const ids = [id, id + 1, id + 2]; K.cut(p.slice(1, 5).map(([u, w]) => [u + 0.3, w * f * 0.6 * K.lit]), 0.2, 0.5, ids);
  return ids;
}
const BT = {
  bat(K, L, W) { const ids = batBody(K, L, matte(W.c || '#d6a262')); for (const v of [-0.7, 0.1, 0.9]) K.cut([[L * 0.45, v * 0.5], [L - 1, v]], 0.11, -0.3, ids); K.grip(-2.4, 2.2, 0.72, has(W) ? '#b8242e' : '#4a3040', 'leather'); K.pommel(-2.6, 1.0, matte('#c08a50')); if (has(W)) { K.on(ids, [[L * 0.62, -3], [L * 0.7, -3], [L * 0.7, 3], [L * 0.62, 3]], tone('gold'), [-0.2, -0.3]); K.crest(L - 1.7, 0, 0.95); } if (W.fx === 'fire') { K.on(ids, [[L - 3.4, -3], [L - 2.4, -1.2], [L - 3.6, 0], [L - 2.2, 1.2], [L - 3.4, 3], [L + 2, 3], [L + 2, -3]], glow('#ff7a2a'), [0.7, 0.5]); } K.glint([[L - 0.8, 0.8 * K.lit], [L * 0.6, 0.6 * K.lit]]); },
  bamboo(K, L, W) {
    // 竹刀・竹の バット: 4まいの 竹・つる・革
    const m = matte(W.c || '#c8b46a'), g = has(W) ? tone('gold') : matte('#f0ead8'); K.shaft(-3.6, L + 0.8, 0.98, m, { cap: true }); const id = cur(K); K.cut([[1.6, 0.36], [L + 0.4, 0.36]], 0.12, -0.5, [id]); K.cut([[1.6, -0.34], [L + 0.4, -0.34]], 0.12, -0.5, [id]);
    for (const t of [0.42, 0.62, 0.82]) { K.cut([[L * t, -1], [L * t, 1]], 0.16, -0.5, [id]); K.cut([[L * t + 0.35, -1], [L * t + 0.35, 1]], 0.12, 0.4, [id]); }
    K.grip(-3.6, 1.4, 1.02, '#f0ead8', 'leather'); K.disc(1.7, 0, 0.6, 2.0, has(W) ? g : matte('#8a4a2a')); K.tube([[1.8, 1.1 * K.lit], [L + 0.6, 0.9 * K.lit]], 0.13, WHITE(), { ol: 'soft' }); K.band(L * 0.66, 1.15, 0.8, g); K.shape(mirror([[L - 0.6, -1.15], [L + 1.0, -0.9], [L + 1.3, 0]]), matte('#f0ead8')); if (has(W)) K.gem(L * 0.66, 0, 0.5); K.glint([[L * 0.5, 0.6 * K.lit]]);
  },
  mbat(K, L, W) { const c = W.fx === 'dark' || /tsuki/.test(W.id || '') ? '#3a3a7a' : null, ids = batBody(K, L, c ? gloss(c) : metal('steel')), a = has(W) ? tone('gold') : gloss('#2a62c8'); K.on(ids, [[L * 0.52, -3], [L * 0.6, -3], [L * 0.6, 3], [L * 0.52, 3]], a, [-0.15, -0.25]); K.on(ids, [[L * 0.64, -3], [L * 0.67, -3], [L * 0.67, 3], [L * 0.64, 3]], a, [-0.15, -0.25]); K.grip(-2.4, 2.4, 0.74, has(W) ? '#8a1c2a' : '#24243a', 'cord'); K.pommel(-2.6, 1.0, metal('iron')); if (W.fx === 'bolt') K.ink([[L * 0.7, 1], [L * 0.8, -0.8], [L * 0.86, 0.7], [L, -0.6]], 0.2, glow('#ffe46a'), ids); if (has(W)) K.star(L - 2, 0, 1.15, tone('gold'), { ol: 'soft' }); K.glint([[L - 0.8, 1 * K.lit], [L * 0.45, 0.6 * K.lit]]); },
  // 金の バット: 大きな 星・赤い おび・つばさの 彫り
  gbat(K, L, W) {
    const pink = W.mk === 'dark', ids = batBody(K, L, pink ? darkSteel() : tone('gold'), 1.14); const r = gloss('#b8202e');
    K.on(ids, [[L * 0.42, -3], [L * 0.52, -3], [L * 0.52, 3], [L * 0.42, 3]], r, [-0.12, -0.2]); for (const t of [0.41, 0.53]) K.ink([[L * t, -2.2], [L * t, 2.2]], 0.16, WHITE(), ids);
    K.star(L - 2.0, 0, 1.5, WHITE(), { ol: 'soft' }); K.gem(L - 2.0, 0, 0.52, K.acc, { bezel: false }); both((d) => { for (const [a, b] of [[0.6, 1.5], [0.66, 1.2], [0.72, 0.9]]) K.cut([[L * 0.56, 0.3 * d], [L * a, b * 0.8 * d]], 0.12, -0.46, ids); });
    K.grip(-2.6, 2.5, 0.76, '#8a1c2a', 'cord'); K.pommel(-2.9, 1.15, tone('gold'), K.acc); K.band(2.7, 0.95, 0.6, tone('gold'));
    K.glint([[L - 0.6, 1.1 * K.lit], [L * 0.34, 0.6 * K.lit], [L * 0.6, 1.0 * K.lit]]);
  },
  club(K, L, W) { spikeClub(K, L, W, false); },
  spiked(K, L, W) { spikeClub(K, L, W, true); },
  tekkyu(K, L, W) { ballChain(K, L, W); },
};
function spikeClub(K, L, W, sp) {
  const top = has(W) || (W.rank || 0) >= 7, m = sp && top ? darkSteel('#383048') : matte(W.c || '#7a5030'), g = fitM(W, 'iron');
  if (sp) both((d) => { for (const [u, w] of [[L * 0.48, 1.4], [L * 0.7, 1.9], [L - 1.6, 2.2]]) K.shape(OV([[u - 0.8, w - 0.3], [u, w + 1.5], [u + 0.8, w - 0.3]], d), g, 'bevel', { bw: 0.5, bs: 1 }); });
  const ids = batBody(K, L, m, 1.3);
  if (!sp) { for (const [u, v, r] of [[L * 0.5, 0.9, 0.62], [L - 2, -1.4, 0.7], [L - 0.7, 1.1, 0.55], [L * 0.72, -1, 0.5]]) { K.disc(u, v, r, r * 0.9, m, { ol: 'soft', clip: ids }); K.cut([[u - r * 0.5, v], [u + r * 0.4, v + 0.1]], 0.11, -0.5); } for (const v of [-0.4, 0.5]) K.cut([[L * 0.35, v * 0.6], [L * 0.6, v], [L - 1, v * 1.3]], 0.13, -0.36, ids); } else { for (const u of [L * 0.58, L * 0.84]) { const q = K.on(ids, [[u - 0.5, -3], [u + 0.5, -3], [u + 0.5, 3], [u - 0.5, 3]], g, [-0.1, -0.2], { ol: 'soft' }); void q; } for (const [u, v] of [[L * 0.71, 0.1], [L * 0.46, 0], [L - 0.7, 0]]) K.disc(u, v, 0.62, 0.62, g, { ol: 'line' }); }
  K.grip(-2.6, 2.4, 0.78, top ? '#6a1c2e' : '#3a2a22', 'leather'); K.pommel(-2.9, 1.05, g, has(W) ? K.acc : null);
  if (has(W)) K.gem(L * 0.84, 0, 0.7); K.fxEdge(ids, [[L * 0.4, 0.8 * K.lit], [L - 1, 1.6 * K.lit]]);
  K.glint([[L - 1, 1.4 * K.lit], [L * 0.7, 2.6]]);
}

// ───────────── ブーメラン ─────────────
const BM = {
  // くの字: 木は しま もよう・金ぞくは 刃の ふち
  boomer(K, L, W) {
    const o = K.o, m = W.mk ? steelOf(W).core || steelOf(W).edge : gloss(W.c || '#c8904e'), tr = W.mk ? tone('silver') : null;
    const p = OV([[-2.2, -0.7], [2.2, -1.35], [5.6, -1.5], [7.0, -0.6], [6.8, 1.0], [5.4, 3.8], [3.8, 6.4], [2.6, 6.2], [2.8, 4.6], [4.0, 1.9], [3.8, 0.9], [1.6, 0.8], [-2.2, 0.8]], o), id = K.shape(p, m, 'bevel', { bw: 0.7, bs: 0.9 });
    if (tr) K.ink(OV([[-1.6, -0.7], [2.2, -1.1], [5.6, -1.2], [6.6, -0.4], [6.4, 0.9], [5.0, 3.6], [3.6, 5.8]], o), 0.24, tr, id); else for (const [a, b] of [[[1.8, -1.2], [2.0, 0.8]], [[2.6, -1.3], [2.8, 0.8]], [[4.0, 4.0], [5.6, 4.0]], [[3.6, 4.8], [5.2, 4.8]]]) K.ink(OV([a, b], o), 0.24, cloth6(W.wrap || '#c83a3a'), id);
    K.grip(-2.2, 0.8, 0.86, W.wrap && W.wrap !== '#ffffff' ? W.wrap : '#c83a3a', 'cord'); K.gem(5.1, 0.1 * o, 0.7, W.gemc || K.acc, { m: fitM(W) });
    K.fxEdge([id], OV([[1.6, -0.9], [5.5, -1.0], [6.4, 0.4], [4.4, 4.4]], o), 0.15); K.glint([[6.2, -0.6 * o], [3.8, 5.2 * o]]);
  },
  // 十字: 4まいの 刃（手裏剣）
  cross(K, L, W) {
    const M = steelOf(W, 'steel'), g = fitM(W), C = 4.2, R = 5.0;
    for (let i = 0; i < 4; i++) {
      const a = PI + (i * PI) / 2, x = Math.cos(a), y = Math.sin(a), P = (r, t) => [C + x * r - y * t, y * r + x * t], id = K.shape([P(0.4, -0.9), P(1.6, -1.5), P(R, 0.4), P(2.4, 1.0), P(0.4, 0.9)], M.edge, [0, 0]);
      const li = -(K.F.c * -y + 0) >= 0; void li; K.on(id, [P(0.4, 0), P(R, 0.4), P(1.6, -1.5), P(0.4, -0.9)], M.edge, [-0.3, -0.42]); K.on(id, [P(0.4, 0), P(R, 0.4), P(2.4, 1.0), P(0.4, 0.9)], M.edge, [0.3, 0.32]); K.cut([P(0.8, 0), P(R - 0.6, 0.35)], 0.13, -0.4, [id, id + 1, id + 2]);
      if (M.core || W.fx && FX_COL[W.fx] && W.fx !== 'shine') K.ink([P(1.2, 0), P(3.4, 0.2)], 0.2, W.fx && FX_COL[W.fx] && W.fx !== 'shine' ? glow(FX_COL[W.fx]) : tone('gold'), [id, id + 1, id + 2]);
    }
    K.disc(C, 0, 1.55, 1.55, g, { bulge: 0.75 }); K.gem(C, 0, 0.8, K.acc, { bezel: false }); K.glint([[C + 3.8, 0.4], [C, 3.6], [C, -3.6]]);
  },
  star(K, L, W) {
    const m = W.mk && W.mk !== 'gold' ? steelOf(W).edge : tone('gold'), C = 3.8; const id = K.star(C, 0, 4.4, m, { rot: PI, inner: 0.44 });
    for (let i = 0; i < 5; i++) { const a = PI + (i / 5) * PI * 2; K.disc(C + Math.cos(a) * 3.0, Math.sin(a) * 3.0, 0.34, 0.34, gem6(i & 1 ? '#5ab8ff' : '#ff6a8a'), { ol: 'soft' }); } void id;
    K.gem(C, 0, 1.0, W.gemc || '#ff5a7a', { m: tone('silver') }); K.glint([[C + 2.6, 1.6], [C - 0.6, 3.4], [C + 1.2, -2.8]]);
  },
  crescent(K, L, W) {
    const o = K.o, M = steelOf(W, 'steel'), out = OV(bez([-2.0, 0.6], [2.6, 12], [7.4, 0.2], 12), o), inn = OV(bez([7.0, 0.6], [2.6, 7.2], [-1.6, -0.4], 12), o), mid = out.map((p, i) => [(p[0] + inn[12 - i][0]) / 2, (p[1] + inn[12 - i][1]) / 2]);
    const id = K.shape([...out, ...inn], M.core || M.edge, [0.05, 0.05]); K.on(id, [...out, ...mid.slice().reverse()], M.edge, [-0.3, -0.42]); const ids = [id, id + 1]; K.cut(mid, 0.14, -0.44, ids); K.cut(out.slice(1, -1).map((p, i) => [p[0] * 0.92 + mid[i + 1][0] * 0.08, p[1] * 0.92 + mid[i + 1][1] * 0.08]), 0.15, 0.5, ids);
    if (K.st >= 4) for (const i of [3, 9]) K.disc(mid[i][0], mid[i][1], 0.4, 0.4, gem6(K.acc), { ol: 'soft' }); K.gem(mid[6][0], mid[6][1], 0.78, K.acc, { m: fitM(W) }); K.fxEdge(ids, mid, 0.16);
    K.grip(-1.6, 1.4, 0.8, '#3a3a7a', 'cord'); K.glint([[2.6, 5.8 * o], [6, 2 * o]]);
  },
  // つばさ: 羽を 重ねた 刃
  wing(K, L, W) {
    const o = K.o, g = fitM(W), M = steelOf(W, 'silver'), f = W.mk === 'gold' ? WHITE() : W.mk ? M.edge : W.c ? blade6(W.c) : WHITE(), f2 = W.mk === 'gold' ? tone('gold') : W.fx && FX_COL[W.fx] && W.fx !== 'shine' ? blade6(FX_COL[W.fx]) : M.core || M.edge;
    K.shape(OV([[-2.2, -0.6], [2, -1.0], [5.6, -0.2], [5.8, 1.4], [3, 1.4], [-2.2, 0.7]], o), g);
    for (const [u, v, w, k] of [[3.4, 4.0, 0.7, 1], [5.0, 5.0, 0.76, 0], [6.8, 5.4, 0.82, 1], [8.4, 5.0, 0.86, 0]]) K.feather(4.0, 0.4 * o, u, v * o, w, k ? f2 : f, { bend: 0.1 * o });
    const lead = K.shape(OV([[2.2, -1.1], [6.0, -1.0], [9.6, 1.6], [10.4, 4.6], [8.6, 2.6], [5.6, 1.2], [3, 0.8]], o), W.mk === 'gold' ? tone('gold') : f, 'bevel', { bw: 0.6 }); K.cut(OV([[3.4, -0.2], [6, 0.1], [9.2, 2.2]], o), 0.13, -0.4, [lead]);
    K.grip(-2.0, 1.6, 0.74, '#2a4a8a', 'cord'); K.gem(4.0, 0.1 * o, 0.92, K.acc, { m: g }); K.glint([[8.8, 1.6 * o], [6, 4 * o], [5, -0.4 * o]]);
  },
  bone(K, L, W) { const o = K.o, m = WHITE(), p = OV([[-1.8, 0], [5.6, -0.2], [2.8, 6.2]], o); for (const [u, v] of [[-2.3, -0.7], [-2.3, 0.7], [2.0, 6.6], [3.4, 6.9]]) K.disc(u, v * o, 0.85, 0.85, m); K.tube([p[0], [2, -0.1 * o], p[1], [4.6, 2.6 * o], p[2]], [0.7, 0.8, 1.05, 0.8, 0.7], m, { ol: 'soft' }); const id = cur(K); K.cut(OV([[0.6, 0.3], [2.4, 0.2]], o), 0.12, -0.4, [id]); K.cut(OV([[4.9, 1.6], [4.3, 2.8]], o), 0.12, -0.4, [id]); K.grip(-1.4, 1.2, 0.78, '#8a3a2a', 'cord'); K.gem(5.2, 0.1 * o, 0.7); K.glint([[5.8, -0.4 * o], [3, 5.4 * o]]); },
  // 玉: 2色の つや玉・金の 帯と 光る ボタン
  ball(K, L, W) {
    const { cv, at } = K, [x, y] = at(3.4, 0), z = K.z, R = 3.2 * z, r = R / K.asp, top = gloss(W.top || '#e8302a'), pc = gloss(W.patc || '#e8302a'), H = (a, b) => [x + (a * R) / K.asp, y + b * R], g = has(W) ? tone('gold') : BLACK();
    cv.part({ ol: 'line' }); const id = cv.cur; cv.ell(x, y, r, R, WHITE(), { bulge: 0.95 }); const sp = { n: 'sphere', sph: [x, y, r, R], cx: 0.95 }, cl = (m, p, o2 = sp) => { cv.part({ ol: 'none', cast: false, clip: Array.from({ length: cv.cur - id + 1 }, (_, i) => id + i) }); cv.poly(p, m, o2); };
    cl(top, [H(-1.1, -1.1), H(1.1, -1.1), H(1.1, 0), H(-1.1, 0)]);
    if (W.pat === 'stripes') for (const d of [-1, 1]) cl(pc, [H(d * 0.3, -1), H(d * 0.62, -1), H(d * 0.8, -0.14), H(d * 0.5, -0.14)]); else if (W.pat === 'h') { for (const d of [-1, 1]) cl(pc, [H(d * 0.34, -1), H(d * 0.6, -1), H(d * 0.66, 0), H(d * 0.4, 0)]); cl(pc, [H(-0.4, -0.66), H(0.4, -0.66), H(0.4, -0.42), H(-0.4, -0.42)]); } else if (W.pat === 'master') for (const d of [-1, 1]) K.disc(3.4, 0, 0.01, 0.01, pc); 
    if (W.pat === 'master') for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false, clip: [id, id + 1] }); cv.ell(x + (d * R * 0.55) / K.asp, y - R * 0.42, r * 0.22, R * 0.24, pc, { bulge: 0.7 }); }
    cl(g, [H(-1.1, -0.13), H(1.1, -0.13), H(1.1, 0.13), H(-1.1, 0.13)], { n: [-0.05, -0.2] });
    cv.part({ ol: 'line' }); cv.ell(x, y, r * 0.36, R * 0.36, g, { bulge: 0.7 }); cv.part({ ol: 'soft' }); cv.ell(x, y, r * 0.22, R * 0.22, has(W) ? gem6(K.acc) : WHITE(), { bulge: 0.9 });
    cv.glaze(x - r * 0.45, y - R * 0.55, r * 0.3, R * 0.2, '#ffffff', 0.75, { rot: -0.6 }); cv.glaze(x + r * 0.3, y + R * 0.7, r * 0.5, R * 0.16, '#ffffff', 0.35, {});
    K.glint([[5.4, 1.6 * K.lit]]);
  },
};

// ───────────── ツメ（手の うえ） ─────────────
function claws(K, W, list, M, bend) {
  for (const [v0, len, v1] of list) { const id = K.shape([[0.2, v0 - 0.62], [len * 0.55, v0 * 1.05 - 0.5 + bend * 0.25], [len, v1], [len * 0.5, v0 * 1.05 + 0.62 + bend * 0.2], [0.2, v0 + 0.62]], M.edge, [0.12, 0.12]); K.on(id, [[0.2, v0 + 0.62 * K.lit], [len * 0.52, v0 * 1.05 + 0.56 * K.lit + bend * 0.22], [len, v1], [len * 0.5, v0 * 1.05 + bend * 0.22], [0.2, v0]], M.edge, [-0.32, -0.44]); if (W.fx && FX_COL[W.fx] && W.fx !== 'shine') K.ink([[len * 0.3, v0], [len * 0.6, v0 * 1.05 + bend * 0.3], [len - 0.6, v1]], 0.14, glow(FX_COL[W.fx]), [id, id + 1]); }
}
function gauntlet(K, m, g, op = {}) {
  const w = op.w || 2.3, id = K.shape([[-3.0, -w * 0.84], [0.4, -w], [1.8, -w * 0.8], [1.8, w * 0.8], [0.4, w], [-3.0, w * 0.84]], m, 'bevel', { bw: 0.7 });
  for (const [a, b] of [[-3.1, -2.4], [0.9, 1.6]]) K.on(id, [[a, -3], [b, -3], [b, 3], [a, 3]], g, [-0.12, -0.24], { ol: 'soft' }); return id;
}
const CL = {
  knuckle(K, L, W) {
    const M = steelOf(W, 'steel'), m = M.core || M.edge, g = fitM(W, 'iron');
    const id = K.shape([[-0.9, -2.0], [0.4, -2.5], [2.0, -2.4], [2.7, -1.4], [2.7, 1.4], [2.0, 2.4], [0.4, 2.5], [-0.9, 2.0]], m, 'bevel', { bw: 0.7 }); K.cut([[0.4, -2.2], [0.4, 2.2]], 0.16, -0.46, [id]);
    for (const v of [-1.65, -0.55, 0.55, 1.65]) K.shape([[2.0, v - 0.55], [3.8, v], [2.0, v + 0.55]], g, 'bevel', { bw: 0.4, bs: 1 }); K.gem(0.9, 0, 0.68); if (/motoyan/.test(W.id || '')) { K.ring(-1.6, 1.2 * K.o, 1.0, 1.0, 0.24, metal('steel')); K.ring(-2.6, 2.6 * K.o, 0.9, 0.9, 0.24, metal('steel')); }
    K.glint([[3.2, 1.6], [3.2, -0.5]]);
  },
  claw(K, L, W) { claws(K, W, [[-1.5, 6.0, -1.3], [0, 6.8, 0.4], [1.5, 6.0, 2.0]], steelOf(W, 'steel'), 0.5); gauntlet(K, has(W) ? gloss('#2a5aa0') : matte('#7a5038'), fitM(W, 'iron')); K.gem(-0.6, 0, 0.66); K.glint([[5.8, 0.4], [5, 1.8]]); },
  fang(K, L, W) { claws(K, W, [[-1.5, 5.0, -1.0], [0, 5.8, 0.5], [1.5, 5.0, 2.0]], plain(WHITE()), 0.6); gauntlet(K, gloss('#4a7a9a'), fitM(W)); K.gem(-0.6, 0, 0.6); K.glint([[4.8, 0.5]]); },
  beast(K, L, W) {
    const m = plain(W.fx === 'dark' || /makai|hanyo/.test(W.id || '') ? blade6('#e8a0a8') : WHITE()), fur = cloth6(W.c || (/makai/.test(W.id || '') ? '#4a3a6a' : W.mk === 'iron' ? '#8a8a9a' : '#ece6da'));
    claws(K, W, [[-2.0, 4.8, -1.0], [-0.7, 5.8, 0.4], [0.7, 5.8, 1.8], [2.0, 4.8, 3.0]], m, 0.9);
    for (const [u, v, r] of [[-2.6, -1.4, 1.1], [-2.6, 1.4, 1.1], [-1.2, -1.9, 1.1], [-1.2, 1.9, 1.1], [-1.6, 0, 1.5], [0.3, -1.3, 1.05], [0.3, 1.3, 1.05], [0.4, 0, 1.1]]) { const id = K.disc(u, v, r, r, fur, { ol: 'soft', seg: 12 }); K.cut([[u - 0.5, v - 0.3], [u + 0.4, v]], 0.1, -0.4, [id]); }
    K.gem(-0.8, 0, 0.62, has(W) ? K.acc : '#e8a83a'); K.glint([[5, 0.6], [4.4, 2.6]]);
  },
  tiger(K, L, W) { const M = steelOf(W, 'steel'); claws(K, W, [[-1.5, 7.6, 0.2], [0, 8.6, 1.8], [1.5, 7.6, 3.4]], M, 1.2); const g = fitM(W), id = gauntlet(K, gloss(W.fx === 'dark' ? '#3a2a6a' : '#d87a24'), g); for (const u of [-1.9, -0.9]) both((d) => K.on(id, OV([[u, 2.4], [u + 0.5, 2.4], [u + 0.2, 0.9]], d), BLACK())); K.gem(-0.5, 0, 0.62); K.glint([[7.4, 1.4], [6.4, 3]]); },
  // カタール: 手の 先に 広い 刃・よこの 小さな 刃
  katar(K, L, W) {
    const M = steelOf(W, 'silver'), g = fitM(W, 'silver');
    both((d) => K.shape(OV([[0.6, 1.4], [2.0, 2.4], [6.0, 3.6], [3.0, 1.4]], d), M.edge, 'bevel', { bw: 0.6, bs: 1 }));
    const ids = K.blade([[1.6, 0, 2.0, 2.0], [3.4, 0, 1.7, 1.7], [6.6, 0, 0.95, 0.95], [9.4, 0, 0, 0]], M, { fuller: 0.2, sheen: [0.34], ew: 0.17 });
    both((d) => K.shape(OV([[-3.0, 1.7], [1.6, 2.0], [1.6, 2.7], [-3.0, 2.4]], d), g, 'bevel', { bw: 0.3 }));
    K.shape(mirror([[0.9, -2.9], [2.0, -2.7], [2.3, -1.0], [3.4, 0]]), g); K.gem(1.8, 0, 0.75); K.runes(ids, [[4, 0], [7.4, 0]], { n: 3 }); K.fxEdge(ids, [[3, 1.2 * K.lit], [7.4, 0.5 * K.lit]], 0.15); K.glint([[8, 0.2], [4.6, 1.0 * K.lit], [5, 3]]);
  },
  // 大きな こぶし: 板を 重ねた 鋼の こて
  fist(K, L, W) {
    const c = W.c, m = c ? gloss(c) : W.mk === 'gold' ? metal('steel') : metal(W.mk || 'iron'), g = fitM(W);
    const cu = K.shape([[-3.6, -2.0], [-0.6, -2.4], [-0.6, 2.4], [-3.6, 2.0]], m, 'bevel', { bw: 0.6 }); K.cut([[-2.2, -2.1], [-2.2, 2.1]], 0.15, -0.46, [cu]); K.shape([[-3.9, -2.4], [-3.0, -2.5], [-3.0, 2.5], [-3.9, 2.4]], g, 'bevel', { bw: 0.3 });
    const h = K.shape([[-0.9, -2.7], [0.8, -3.1], [2.4, -2.8], [3.2, -1.6], [3.2, 1.6], [2.4, 2.8], [0.8, 3.1], [-0.9, 2.7]], m, 'sphere', { cx: 0.85, cy: 0.85 }); K.cut([[1.7, -2.6], [2.0, 0], [1.7, 2.6]], 0.15, -0.46, [h]); K.cut([[1.4, -2.5], [1.7, 0], [1.4, 2.5]], 0.12, 0.36, [h]);
    for (const v of [-1.95, -0.65, 0.65, 1.95]) K.shape([[2.2, v - 0.62], [3.5, v - 0.55], [4.0, v], [3.5, v + 0.55], [2.2, v + 0.62]], g, 'bevel', { bw: 0.4 }); K.crest(0.3, 0, 0.95);
    if (W.fx && FX_COL[W.fx] && W.fx !== 'shine') K.ink([[-2.9, 0], [-1.2, 0]], 0.3, glow(FX_COL[W.fx]), cu); K.glint([[3.4, 1.8], [1.2, 2.2 * K.lit], [-2.6, 1.6 * K.lit]]);
  },
  dragon(K, L, W) {
    const g = fitM(W), sc = W.mk === 'gold' ? gloss('#a82a34') : gloss('#2f9460'); claws(K, W, [[-1.8, 6.4, 0.0], [0, 7.4, 1.4], [1.8, 6.4, 3.2]], W.mk === 'gold' ? plain(tone('gold')) : plain(tone('silver')), 1.1);
    both((d) => { K.shape(OV([[-0.8, 1.8], [-3.8, 3.8], [-2.8, 1.8]], d), g); K.shape(OV([[-2.2, 1.7], [-5.0, 2.6], [-3.6, 1.2]], d), g); });
    const id = gauntlet(K, sc, g, { w: 2.5 }); for (const [u, v] of [[-2.0, -1.2], [-2.0, 0.2], [-2.0, 1.4], [-1.1, -0.6], [-1.1, 0.9], [-0.1, -1.4], [-0.1, 1.5]]) K.cut([[u - 0.35, v - 0.55], [u + 0.35, v], [u - 0.35, v + 0.55]], 0.13, -0.42, [id]); K.gem(0.1, 0, 0.72, has(W) ? K.acc : '#ffcc3a'); K.glint([[6.2, 1], [5.4, 2.8]]);
  },
  // 風の こて: 玉から 風の うず
  fujin(K, L, W) {
    const g = tone('gold'), col = W.orb || '#6af0c8', m = gloss(W.c || '#24806c'), sw = (W.f || 0) * 1.2;
    const sp = (r0, r1, t0, n) => N(12, (t) => { const a = t0 + sw + t * n, r = r0 + (r1 - r0) * t; return [4.6 + Math.cos(a) * r * 0.86, Math.sin(a) * r]; }); K.tube(sp(3.2, 0.7, 0, 4.4), [0.12, 0.16, 0.2, 0.24, 0.28, 0.3, 0.3, 0.3, 0.28, 0.26, 0.24, 0.22, 0.2], glow('#b8fbe6'), { ol: 'line', n: [0.6, 0.4] }); K.tube(sp(3.0, 1.0, PI, 3.4), 0.18, glow(col), { ol: 'soft', n: [0.6, 0.4] });
    const id = K.shape([[-4.2, -2.0], [-0.6, -2.7], [1.6, -2.5], [2.8, -1.4], [2.8, 1.4], [1.6, 2.5], [-0.6, 2.7], [-4.2, 2.0]], m, 'bevel', { bw: 0.7 }); for (const u of [-3.2, -2.2]) K.cut([[u, -2.3], [u, 2.3]], 0.15, -0.44, [id]); for (const [a, b] of [[-4.4, -3.8], [1.2, 1.9]]) K.on(id, [[a, -3], [b, -3], [b, 3], [a, 3]], g, [-0.1, -0.24], { ol: 'soft' });
    both((d) => K.feather(-1.4, 1.8 * d, -4.4, 3.8 * d, 0.7, g, { bend: 0.1 * d })); K.disc(-0.6, 0, 1.75, 1.75, g, { bulge: 0.7 }); K.orb(-0.6, 0, 1.3, col); K.glint([[2.2, 1.6], [-3.6, 1.4 * K.lit]], '#c8ffee');
  },
};

export const LOOKS2 = {
  dagger: [DG, 1.3, 'dagger'], axe: [AX, 1.12, 'axe'], spear: [SP, 1.06, 'spear'], bat: [BT, 1.12, 'bat'], boomerang: [BM, 1.12, 'boomerang'], claw: [CL, 1.12, 'claw'],
};
export { DG, AX, BT, cur, steelOf };
