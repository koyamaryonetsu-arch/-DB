// こまかい つえ・おうぎ・ムチ と 道具（res 8）。道具ばこは hero-fine-arms.js
import { armsKit, fitM, bladeMats, metal, tone, cloth6, gem6, blade6, fineMat, crystal, darkSteel, gloss, matte, BLACK, WHITE, glow, mixC, mirror, bez, FX_COL } from './hero-fine-arms.js';
import { N, OV, both, has, fire } from './hero-fine-weapons.js';

const PI = Math.PI, D = PI / 180;
const upto = (cv, id) => Array.from({ length: cv.cur - id + 1 }, (_, i) => id + i);
const fxC = (W) => (W.fx && W.fx !== 'shine' ? FX_COL[W.fx] : null);

// ───────────── つえ ─────────────
// 長い 柄: 上の 品は うるし に 金の わと らせん、下の 品は 木
function pole(K, L, W, col, op = {}) {
  const top = has(W) || (W.rank || 0) >= 7, g = op.g || fitM(W);
  K.shaft(op.u0 ?? -10.5, op.u1 ?? L - 1.6, op.w ?? 0.66, op.m || (top ? gloss(col) : matte(col)), { grain: !top && !op.m, rings: top ? [(op.u0 ?? -10.5) + 0.5, -4.4, 4.8] : [], ringM: g });
  if (top && op.spiral !== false) { const id = K.cv.cur; void id; for (const u of [6.4, 7.6]) K.ink([[u, -0.7], [u + 1.1, 0.7]], 0.15, g, upto(K.cv, K.cv.cur - 20)); }
  K.grip(-1.7, 1.7, (op.w ?? 0.66) + 0.08, op.grip || '#3a2648', 'cord');
}
// 先の うけ（花の がくの ような 金具）
const collar = (K, u, g, z = 1) => { K.shape(mirror([[u - 1.4 * z, -0.85 * z], [u - 0.2 * z, -1.7 * z], [u + 0.7 * z, -1.35 * z], [u + 0.4 * z, 0]]), g, 'bevel', { bw: 0.4 }); K.band(u - 1.3 * z, 1.0 * z, 0.5, g); };
const ST = {
  oak(K, L, W) {
    const top = has(W), wd = matte(top ? '#8a5a3a' : '#8f6236'), leaf = gloss('#4fae48');
    K.tube([[-10.5, 0], [-4, 0.3], [2, -0.2], [L - 5, 0.35], [L - 2.4, -0.2]], [0.66, 0.68, 0.72, 0.8, 1.0], wd); const id = K.cv.cur;
    for (let u = -9; u < L - 4; u += 2.6) K.cut([[u, 0.25], [u + 1.8, -0.1]], 0.11, -0.4, [id]);
    K.grip(-1.6, 1.6, 0.8, '#4a5a2a', 'leather');
    // まるく からむ 枝と 葉
    K.tube([[L - 2.6, -0.2], [L - 0.6, -2.2], [L + 2.0, -2.2], [L + 3.6, -0.4], [L + 3.0, 1.6]], [1.0, 0.8, 0.66, 0.5, 0.3], wd, { ol: 'soft' }); K.tube([[L - 2.6, 0.2], [L - 1.2, 2.0], [L + 0.8, 2.5]], [0.9, 0.7, 0.36], wd, { ol: 'soft' });
    if (top) K.orb(L + 0.9, 0, 1.55, /hana/.test(W.id || '') ? '#ff7ab8' : W.orb || '#7fd06a'); else if (W.orb) K.gem(L + 0.7, 0, 0.9, W.orb);
    for (const [u, v, a, b] of [[L + 2.8, -1.8, L + 5.4, -2.6], [L + 1.0, 2.4, L + 3.4, 3.6], [L - 0.8, -2.0, L - 1.6, -4.4], [L + 3.2, 0.8, L + 5.8, 1.0]]) K.feather(u, v, a, b, 0.75, leaf);
    if (/hana/.test(W.id || '')) for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2; K.disc(L + 4.6 + Math.cos(a) * 1.05, -2.2 + Math.sin(a) * 1.05, 0.75, 0.75, cloth6('#ff9ac8'), { ol: 'soft' }); }
    K.glint([[L + 1.6, 0.7 * K.lit], [L + 4.4, -2.2]]);
  },
  // 三日月 ふたつで 玉を だく
  wizard(K, L, W) {
    const g = tone('gold'), c = W.orb || '#c070ff';
    pole(K, L, W, W.fx === 'fire' ? '#7a2030' : '#3a2a72');
    if (W.fx === 'fire') both((d) => K.shape(OV([[L - 0.6, 1.4], [L + 0.4, 3.6], [L + 2.8, 4.6], [L + 2.2, 3.4], [L + 4.8, 3.6], [L + 3.4, 1.9]], d), fire()));
    K.crescent(L + 1.2, 0, 3.4, 1.7, 0, g, { half: 2.35 }); collar(K, L - 1.6, g); K.orb(L + 1.5, 0, 1.75, c);
    both((d) => K.disc(L + 3.8, 2.6 * d, 0.4, 0.4, gem6(K.acc), { ol: 'soft' })); K.glint([[L + 2.2, 0.8 * K.lit], [L - 1, 2.6], [L + 4.4, -2.2]]);
  },
  healing(K, L, W) {
    const g = tone('gold'), c = W.orb || '#7dffb0';
    pole(K, L, W, '#e2dcf0', { m: gloss('#d8d2ea') });
    both((d) => K.wing(L - 0.6, 0.6, [[L - 3.0, 3.6, 0.56], [L - 1.4, 4.4, 0.6]], d, WHITE(), { bend: 0.1 }));
    const p = [[L - 1.8, -0.8], [L - 0.2, -0.8], [L - 0.3, -2.4], [L - 0.7, -3.2], [L + 1.0, -3.6], [L + 2.7, -3.2], [L + 2.3, -2.4], [L + 2.2, -0.8], [L + 3.6, -0.8], [L + 4.4, -1.2], [L + 4.9, 0]];
    K.shape(mirror(p), g, 'bevel', { bw: 0.5 }); K.orb(L + 1.0, 0, 1.45, c); K.glint([[L + 4.2, 0.3], [L + 1.4, 3], [L + 1.4, 0.7]], '#e8ffee');
  },
  // うず: 波の かたちの 銀で 玉を つつむ
  wave(K, L, W) {
    const g = has(W) ? tone('gold') : tone('silver'), c = W.orb || '#5ad8ff';
    pole(K, L, W, '#1e5a86');
    K.tube([[L - 2.0, 0], [L - 1.2, -2.2], [L + 0.8, -3.2], [L + 3.2, -2.4], [L + 4.0, -0.2], [L + 3.0, 1.6], [L + 1.8, 1.9]], [0.7, 0.72, 0.68, 0.6, 0.5, 0.4, 0.26], g); K.tube([[L - 1.4, 0.4], [L - 0.8, 2.4], [L + 0.4, 3.4], [L + 1.6, 3.2]], [0.6, 0.5, 0.4, 0.22], g, { ol: 'soft' });
    collar(K, L - 1.7, g); K.orb(L + 1.2, -0.3, 1.8, c); for (const [u, v, r] of [[L + 4.2, 2.6, 0.55], [L + 5.2, 1.0, 0.4], [L + 2.8, 4.2, 0.4]]) K.disc(u, v, r, r, gem6(mixC(c, '#ffffff', 0.3)), { ol: 'soft' });
    K.glint([[L + 2, 0.5 * K.lit], [L + 3.6, -1.4]], '#d8f6ff');
  },
  // 星: 金の わの 中に 星・まわりに 小さな 星くず
  star(K, L, W) {
    const g = tone('gold'), night = W.mk === 'star', c = W.gemc || (W.orb && W.orb !== '#ffe066' ? W.orb : '#4a8aff');
    pole(K, L, W, night ? '#24307a' : '#3a2a72');
    K.ring(L + 1.9, 0, 3.0, 3.0, 0.36, night ? tone('silver') : g); collar(K, L - 1.4, g);
    K.star(L + 1.9, 0, 3.7, g, { inner: 0.42 }); K.gem(L + 1.9, 0, 0.95, c, { bezel: false });
    for (const [u, v, r] of [[L + 0.2, 3.9, 0.95], [L + 4.8, -3.2, 0.8], [L + 5.4, 2.4, 0.6]]) K.star(u, v, r, WHITE(), { ol: 'soft' });
    K.glint([[L + 4.8, 0], [L + 1, 2.4], [L + 1, -2.4]], '#fff0a8');
  },
  // 水晶: 金の つめが 水晶の むれを だく
  crystal(K, L, W) {
    const g = tone(W.mk === 'sea' ? 'silver' : 'gold'), c = W.orb || '#9ae6ff', m = crystal(c);
    pole(K, L, W, W.mk === 'sea' ? '#24284a' : '#2a4a8a');
    both((d) => { const id = K.shape(OV([[L - 0.4, 0.5], [L + 1.6, 3.4], [L + 4.0, 3.8], [L + 2.8, 1.6], [L + 1.0, 0.3]], d), m, [0.12, 0.12]); K.on(id, OV([[L + 0.2, 0.6], [L + 3.6, 3.6], [L + 2.8, 1.6], [L + 1.0, 0.3]], d), m, d === K.lit ? [-0.42, -0.6] : [0.3, 0.36]); });
    const id = K.shape([[L - 0.6, -0.8], [L + 1.0, -1.7], [L + 4.2, -1.4], [L + 6.6, 0.1], [L + 4.0, 1.5], [L + 1.0, 1.7], [L - 0.6, 0.8]], m, [0, 0]);
    K.on(id, OV([[L - 0.6, 0.8], [L + 1.0, 1.7], [L + 4.0, 1.5], [L + 6.6, 0], [L + 4.0, 0.5], [L + 1.0, 0.5]], K.lit), m, [-0.45, -0.62]); K.on(id, OV([[L - 0.6, -0.8], [L + 1.0, -1.7], [L + 4.2, -1.4], [L + 6.6, 0], [L + 4.0, -0.5], [L + 1.0, -0.6]], K.lit), m, [0.34, 0.34]);
    K.cut([[L + 0.4, 0], [L + 5.6, 0.05]], 0.13, 0.5, upto(K.cv, id)); K.cut([[L + 4.1, -1.3], [L + 4.0, 1.3]], 0.11, 0.45, upto(K.cv, id));
    both((d) => K.tube(OV([[L - 2.0, 0.4], [L - 1.0, 1.9], [L + 0.8, 2.2], [L + 1.8, 1.5]], d), [0.6, 0.56, 0.46, 0.24], g)); collar(K, L - 1.6, g); K.gem(L - 1.0, 0, 0.6);
    K.glint([[L + 5, 0.3], [L + 2.6, 0.9 * K.lit], [L + 3, 3]], '#ffffff');
  },
  // わ（しゃくじょう）: 大きな わに 小さな わ
  ring(K, L, W) {
    const g = tone('gold'), c = W.orb || '#ff5a8a', C = L + 2.0, sw = (W.f || 0) ? 0.25 : -0.15;
    pole(K, L, W, '#5a2438');
    both((d) => { for (const [u, k] of [[C - 1.8, 3.5], [C + 0.2, 4.1]]) K.ring(u + sw * d, k * d, 1.0, 1.0, 0.24, tone('silver'), { ol: 'soft' }); });
    K.ring(C, 0, 3.2, 3.2, 0.52, g); K.cut(N(10, (t) => [C + Math.cos(t * PI * 2) * 3.2, Math.sin(t * PI * 2) * 3.2]), 0.1, 0.3, [K.cv.cur]);
    K.shape(mirror([[C + 3.2, -0.9], [C + 3.8, -0.5], [C + 5.6, 0]]), g); collar(K, L - 1.6, g); both((d) => K.shape(OV([[C - 2.8, 0.6], [C - 0.8, 1.7], [C - 1.4, 0.5]], d), g, 'bevel', { ol: 'soft' }));
    K.orb(C, 0, 1.6, c); K.glint([[C + 0.7, 0.8 * K.lit], [C + 3.2, 0.8], [C - 0.6, -3.1]]);
  },
  // 羽: 大きな つばさが 玉を だく
  wing(K, L, W) {
    const g = tone('gold'), c = W.orb || '#7ad0ff', f = W.mk === 'dark' ? metal('dark') : W.fx === 'fire' ? fire() : WHITE(), f2 = W.mk === 'dark' ? metal('magic') : W.mk === 'light' || W.mk === 'gold' ? tone('gold') : tone('silver');
    pole(K, L, W, W.mk === 'dark' ? '#2a2242' : '#e4dcf2', { m: W.mk === 'dark' ? null : gloss('#ded6ec'), grip: '#5a2a4a' });
    both((d) => { K.wing(L - 0.4, 0.8, [[L - 3.0, 3.6, 0.62], [L - 2.4, 5.0, 0.72], [L - 0.4, 5.8, 0.78]], d, f, { bend: 0.12, dark: W.mk === 'dark' }); K.wing(L + 0.2, 0.9, [[L + 2.0, 5.2, 0.74], [L + 3.6, 3.8, 0.66]], d, f2, { bend: 0.1 }); });
    collar(K, L - 1.2, g); K.disc(L + 1.2, 0, 2.05, 2.05, g, { bulge: 0.7 }); K.orb(L + 1.2, 0, 1.6, c); K.shape(mirror([[L + 2.9, -0.9], [L + 3.6, -0.5], [L + 5.4, 0]]), g);
    K.glint([[L + 1.9, 0.7 * K.lit], [L - 1.4, 5.0], [L + 4.6, 0]]);
  },
  // 竜: からだを まきつけ、口もとに 玉
  dragon(K, L, W) {
    const o = K.o, g = tone('gold'), c = W.orb || fxC(W) || '#5ad8ff', dm = W.fx === 'fire' ? gloss('#c83a2a') : W.mk === 'magic' ? metal('magic') : metal('dragon');
    pole(K, L, W, W.fx === 'fire' ? '#4a1c24' : '#24443a', { u1: L - 0.4 });
    for (const u of [L - 8.4, L - 5.6]) K.tube(OV([[u, -0.8], [u + 0.8, 0.3], [u + 1.6, 0.95]], o), [0.3, 0.55, 0.3], dm, { ol: 'soft' });
    K.tube(OV([[L - 3.4, -0.9], [L - 2.2, 1.0], [L - 0.2, 0.6], [L + 0.6, -1.8], [L + 2.6, -3.0], [L + 4.4, -2.4]], o), [0.5, 0.8, 0.95, 0.95, 0.9, 0.95], dm); const b = K.cv.cur; for (const [u, v] of [[L - 1.2, 0.9], [L + 0.4, -0.8], [L + 1.4, -2.4]]) K.cut(OV([[u - 0.4, v - 0.4], [u + 0.4, v + 0.3]], o), 0.14, -0.44, [b]);
    for (const [u, v, a, q] of [[L + 0.2, -2.0, L - 0.4, -3.8], [L + 2.0, -3.4, L + 1.4, -5.0]]) K.shape(OV([[u - 0.5, v + 0.4], [a, q], [u + 0.7, v]], o), g, 'bevel', { bw: 0.3 });
    const h = K.shape(OV([[L + 3.2, -3.4], [L + 5.2, -3.4], [L + 7.4, -2.0], [L + 7.6, -1.0], [L + 5.6, -1.2], [L + 6.6, 0.4], [L + 4.8, -0.2], [L + 3.4, -1.2]], o), dm, 'bevel', { bw: 0.6 }); K.shape(OV([[L + 3.8, -3.2], [L + 1.8, -5.2], [L + 4.8, -3.8]], o), g); K.disc(L + 5.2, -2.3 * o, 0.38, 0.38, gem6('#ffb43a'), { ol: 'soft' }); void h;
    K.orb(L + 3.2, 1.3 * o, 1.6, c); K.glint([[L + 3.8, 1.8 * o], [L + 6, -2.4 * o], [L + 1.4, -4.4 * o]]);
  },
  ankh(K, L, W) {
    const g = tone('gold'), b = gloss('#1e4aa8'), c = W.orb || '#3a8aff';
    pole(K, L, W, '#24409a');
    const loop = K.shape(N(18, (t) => { const a = -PI + 0.42 + t * (PI * 2 - 0.84), r = 2.3; return [L + 3.4 + Math.cos(a) * r * 1.25, Math.sin(a) * r]; }).concat(N(14, (t) => { const a = PI - 0.6 - t * (PI * 2 - 1.2), r = 1.25; return [L + 3.5 + Math.cos(a) * r * 1.3, Math.sin(a) * r]; })), g, 'bevel', { bw: 0.45 }); void loop;
    K.shape(mirror([[L - 1.6, -0.9], [L - 0.2, -0.75], [L - 0.6, -3.9], [L + 1.4, -3.9], [L + 1.3, -0.8], [L + 1.8, 0]]), g, 'bevel', { bw: 0.42 }); both((d) => K.shape(OV([[L - 0.1, 1.3], [L + 0.9, 1.3], [L + 0.9, 3.4], [L - 0.1, 3.4]], d), b, 'bevel', { ol: 'soft', bw: 0.3 }));
    K.gem(L + 0.4, 0, 0.95, c); if (has(W)) both((d) => K.feather(L - 1.0, 0.6 * d, L - 4.0, 3.2 * d, 0.6, g, { bend: 0.1 * d })); K.glint([[L + 5.8, 0.8], [L + 0.6, 3.6], [L + 0.6, -3.6]]);
  },
  broom(K, L, W) {
    const hot = W.fx === 'fire', st = matte(hot ? '#d88a38' : '#d6b35a'), g = has(W) ? tone('gold') : metal('bronze');
    K.shaft(-10.5, L - 0.6, 0.66, has(W) ? gloss('#6a2a22') : matte('#8a5a30'), { grain: true, rings: has(W) ? [-9.8, 5.2] : [] }); K.grip(-1.7, 1.7, 0.74, '#4a2a4a', 'cord');
    const tail = K.shape([[L - 1.4, -1.0], [L + 1.4, -2.0], [L + 4.6, -2.9], [L + 6.6, -2.2], [L + 5.8, -1.3], [L + 7.6, -0.6], [L + 6.6, 0], [L + 7.8, 0.8], [L + 5.9, 1.3], [L + 6.8, 2.3], [L + 4.6, 2.9], [L + 1.4, 2.0], [L - 1.4, 1.0]], st, 'sphere', { cx: 0.6, cy: 0.6 });
    for (let i = -4; i <= 4; i++) { const v = i * 0.62; K.cut([[L + 0.4, v * 0.42], [L + 3.4, v * 0.86], [L + 6.2, v]], 0.11, i & 1 ? 0.36 : -0.46, [tail]); }
    if (hot) for (const v of [-1.8, -0.5, 0.8, 2.0]) K.on(tail, [[L + 4.0, v], [L + 5.6, v - 0.8], [L + 8, v], [L + 5.6, v + 0.8]], glow('#ff7a2a'), [0.4, 0.4]);
    for (const u of [L - 1.4, L + 0.2]) K.band(u, 1.3 + (u - L + 1.4) * 0.2, 0.7, u < L - 1 ? g : cloth6('#b8283a')); K.gem(L - 0.6, 0, 0.55); if (has(W)) K.tassel(L - 1.4, -1.0 * K.o, 3.4, '#c8303a', 0.3);
    K.glint([[L + 4.4, 1.0 * K.lit], [4, 0.4 * K.lit]]);
  },
  // ステッキ・指し棒: 黒い うるしに 金の 頭と 石
  cane(K, L, W) {
    const o = K.o, g = tone('gold'), id = W.id || '', white = /gekka|kid/.test(id) || W.mk === 'dark', point = /homeroom|kaigi|bucho|teacher|yohou|weather|caster/.test(id), m = white ? WHITE() : point ? gloss('#5a2a22') : BLACK();
    if (point) { // 先の 細い 指し棒
      K.shaft(-3.4, L * 0.45, 0.72, m, { cap: true, rings: [-2.6] }); K.shaft(L * 0.42, L + 1.6, 0.46, tone('silver'), { w1: 0.3 }); K.band(L * 0.44, 0.92, 0.9, g); K.disc(L + 2.4, 0, 0.95, 0.95, gem6('#e83848')); K.disc(L + 2.4, 0, 0.5, 0.5, g, { ol: 'none', bulge: 0.8 }); if (has(W)) { K.crest(3.2, 0, 0.85); K.star(L * 0.62, 0, 1.1, g); }
      K.glint([[L + 2.8, 0.4], [L * 0.7, 0.2]]); return;
    }
    K.shaft(-5.4, L - 0.6, 0.7, m, { rings: [-4.9, 3.0], spiral: 0 }); const s = K.cv.cur; void s; K.shape([[-6.6, -0.5], [-5.4, -0.75], [-5.4, 0.75], [-6.6, 0.5]], g);
    if (/detective|tantei/.test(id)) { K.tube(OV([[L - 0.6, 0], [L + 1.4, 0], [L + 2.8, 0.8], [L + 3.0, 2.4], [L + 2.0, 3.6], [L + 0.8, 3.6]], o), [0.72, 0.8, 0.84, 0.84, 0.8, 0.66], g); K.disc(L + 0.6, 3.6 * o, 0.8, 0.8, g, { ol: 'soft' }); K.band(L - 0.8, 1.05, 1.0, g); K.gem(L + 2.6, 1.0 * o, 0.62); } else { K.shape(mirror([[L - 1.2, -0.95], [L - 0.2, -1.5], [L + 0.8, -1.2], [L + 1.0, 0]]), g); K.disc(L + 2.2, 0, 1.75, 1.75, g, { bulge: 0.8 }); K.orb(L + 2.3, 0, 1.35, W.orb || K.acc); both((d) => K.feather(L - 0.4, 0.8 * d, L + 2.0, 3.8 * d, 0.62, g, { bend: -0.12 * d })); K.shape(mirror([[L + 3.6, -0.7], [L + 4.1, -0.4], [L + 5.4, 0]]), g); }
    K.glint([[L + 2.8, 0.7 * K.lit], [1.6 + L * 0.3, 0.4 * K.lit]]);
  },
  // 天候棒: 青い 3節・先に 雲・あわ・雷雲
  clima(K, L, W) {
    const o = K.o, b = gloss('#2a66d6'), s = tone('silver'), g = has(W) ? tone('gold') : s, seg = (L + 9) / 3; K.shaft(-9, L, 0.68, b, { cap: true }); for (const u of [-9, -9 + seg, -9 + seg * 2]) K.band(u + 0.2, 0.98, 1.0, g);
    const tip = W.tip || (W.fx || has(W) ? 'zeus' : 'none'), puff = (l, m) => { K.cv.part({ ol: 'line' }); for (const [u, v, r] of l) { const [x, y] = K.at(u, v); K.cv.ell(x, y, (r * K.z) / K.asp, r * K.z, m, { bulge: 0.85 }); } };
    collar(K, L - 0.4, g, 0.9);
    if (tip === 'none') K.orb(L + 1.2, 0, 1.2, '#7ad0ff'); else if (tip === 'bubble') { K.orb(L + 1.6, 0, 1.75, '#7ad0ff'); for (const [u, v, r] of [[L + 4.4, 1.8 * o, 0.8], [L + 4.8, -0.9 * o, 0.6], [L + 2.8, -2.7 * o, 0.55]]) K.disc(u, v, r, r, gem6('#c8ecff'), { ol: 'soft' }); } else {
      const dk = tip === 'zeus' && W.mk !== 'light', sun = W.mk === 'light';
      if (sun) { for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; K.shape([[L + 3.4 + Math.cos(a - 0.3) * 1.8, -1.2 * o + Math.sin(a - 0.3) * 1.8], [L + 3.4 + Math.cos(a) * 3.6, -1.2 * o + Math.sin(a) * 3.6], [L + 3.4 + Math.cos(a + 0.3) * 1.8, -1.2 * o + Math.sin(a + 0.3) * 1.8]], tone('gold'), 'bevel', { bw: 0.3 }); } K.orb(L + 3.4, -1.2 * o, 2.0, '#ffb43a'); }
      if (tip === 'zeus') K.shape(OV([[L + 1.4, 1.2], [L - 0.4, 3.2], [L + 0.8, 3.2], [L - 1.2, 5.4], [L + 2.2, 3.4], [L + 1.2, 3.1], [L + 3.2, 1.4]], o), fineMat({ r: ['#8a5a10', '#c89020', '#f0c03a', '#ffe46a', '#fff6b8', '#ffffff'], th: [-0.36, 0, 0.34, 0.7, 0.92], ln: '#4a2a08' }), 'bevel', { bw: 0.4 });
      puff([[L + 1.8, 1.8 * o, 1.35], [L + 1.8, -1.6 * o, 1.3], [L + 3.6, 1.2 * o, 1.35], [L + 3.7, -0.9 * o, 1.3], [L + 2.4, 0, 1.9]], dk ? cloth6('#646490') : WHITE());
      if (dk) { both((d) => K.disc(L + 2.8, 0.9 * d, 0.46, 0.42, WHITE(), { ol: 'soft' })); K.hi(L + 1.6, 0, '#241a34'); }
    }
    K.glint([[2.6, 0.4 * K.lit], [L - 3, 0.4 * K.lit]], '#fff0a0');
  },
  // 月の スティック
  moonstick(K, L, W) {
    const g = tone('gold'), pk = gloss(W.pink ? '#ff96cc' : '#f06aa8'), c = W.pink ? '#ff9ad8' : '#cfe4ff', top = W.mk === 'gold';
    K.shaft(-3.8, L - 0.6, 0.74, pk, { cap: true, rings: [-3.2, 3.0, L - 2.4] }); K.pommel(-4.3, 0.85, g, '#ff6aa8');
    if (top) both((d) => K.wing(L - 0.8, 0.5, [[L - 2.4, 3.4, 0.55], [L - 0.8, 4.4, 0.6]], d, WHITE(), { bend: 0.1 }));
    collar(K, L - 0.4, g, 0.9); K.crescent(L + 2.8, 0, 3.4, 1.7, 0, g, { half: 2.3 }); const m = crystal(c), id = K.shape([[L + 1.4, 0], [L + 3.2, -1.5], [L + 5.2, 0], [L + 3.2, 1.5]], m, [0.1, 0.1]); K.on(id, OV([[L + 1.4, 0], [L + 3.2, 1.5], [L + 5.2, 0]], K.lit), m, [-0.45, -0.6]); K.cut([[L + 3.2, -1.3], [L + 3.2, 1.3]], 0.11, 0.4, [id, id + 1]);
    K.gem(L - 0.5, 0, 0.55, '#ff6aa8'); K.glint([[L + 3.8, 0.4 * K.lit], [L + 1, 2.8], [L + 1, -2.8]], '#ffd8ee');
  },
  // ハートの ロッド
  heartrod(K, L, W) {
    const g = tone('gold'), silver = W.mk === 'silver', rich = W.rich || has(W), C = L + 3.0, H = (z) => N(24, (t) => { const a = t * PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [C + y * 0.165 * z, x * 0.165 * z]; }).slice(0, -1);
    K.shaft(-3.8, L - 0.4, 0.74, silver ? tone('silver') : gloss('#f47ab2'), { cap: true, rings: [-3.2, 3.0, L - 2.4] }); K.pommel(-4.3, 0.85, g, '#ff6aa8');
    if (rich) both((d) => K.wing(L - 0.4, 0.8, [[L - 1.6, 4.0, 0.62], [L + 0.4, 5.2, 0.7], [L + 2.6, 5.4, 0.66]], d, silver ? tone('silver') : WHITE(), { bend: 0.1 }));
    collar(K, L - 0.2, g, 0.9); K.shape(H(1.26), silver ? tone('silver') : g, 'bevel', { bw: 0.4 }); const id = K.shape(H(0.98), silver ? crystal('#d8e4ff') : gem6('#e8203a'), 'bevel', { bw: 1.0, bs: 0.9 }); const [x, y] = K.at(C + 0.8, 1.2 * K.lit); K.cv.glaze(x, y, 0.85, 0.6, '#ffffff', 0.7, { parts: [id], rot: -0.5 });
    K.shape([[C + 1.9, -1.4], [C + 4.0, -1.7], [C + 3.2, -0.6], [C + 4.6, 0], [C + 3.2, 0.6], [C + 4.0, 1.7], [C + 1.9, 1.4]], g, 'bevel', { bw: 0.35 }); K.gem(C + 2.6, 0, 0.42, '#5ab8ff', { bezel: false });
    K.glint([[C + 1.2, 1.4 * K.lit], [C + 4, 0], [C - 1, -2.2]], '#ffd0e4');
  },
  elder(K, L, W) {
    const m = matte('#a08a70'), g = tone('gold'); K.shape([[-3.6, -0.9], [1.0, -0.8], [L - 1, -0.42], [L + 0.8, 0], [L - 1, 0.42], [1.0, 0.8], [-3.6, 0.9]], m, 'row', { cx: 0.8 });
    for (const [u, r] of [[-3.4, 1.0], [1.8, 0.98], [4.2, 0.84], [6.4, 0.72], [8.2, 0.6]]) { const id = K.disc(u * (L / 10.8), 0, r, r, m, { bulge: 0.95 }); K.cut([[u * (L / 10.8), -r * 0.8], [u * (L / 10.8), r * 0.8]], 0.12, -0.46, [id]); }
    K.gem(-3.4, 0, 0.5, '#8ad0ff'); K.band(-1.9, 0.98, 0.4, g); K.glint([[L + 0.2, 0], [4, 0.3 * K.lit]], '#d8f0ff');
  },
  // 光の やいばの つえ
  kouma(K, L, W) {
    const g = tone('gold'), cv = K.cv, c = W.fx === 'dark' ? '#a45aff' : W.fx === 'fire' ? '#ff8a3a' : W.fx === 'holy' || !W.fx ? '#ffd23a' : FX_COL[W.fx], hot = mixC(c, '#ffffff', 0.55), B = 7.6;
    pole(K, L, W, '#241e34', { m: BLACK(), spiral: false });
    both((d) => K.shape(OV([[L - 1.2, 0.7], [L + 0.8, 1.6], [L + 3.4, 3.8], [L + 0.4, 3.2], [L - 2.4, 1.9]], d), g, 'bevel', { bw: 0.45 }));
    cv.part({ ol: 'none', cast: false }); cv.poly(K.Q(mirror([[L - 0.4, -1.7], [L + 1.6, -1.9], [L + B * 0.7, -1.4], [L + B + 0.6, 0]])), glow(c), { n: [0.9, 0.4] });
    cv.part({ ol: 'soft', cast: false, lc: mixC(c, '#000000', 0.12) }); cv.poly(K.Q(mirror([[L - 0.2, -1.05], [L + 1.8, -1.15], [L + B * 0.66, -0.8], [L + B, 0]])), glow(hot), { n: [0.2, 0.2] }); const id = cv.cur; K.on(id, mirror([[L, -0.5], [L + B * 0.6, -0.42], [L + B - 1, 0]]), glow('#ffffff'), [-0.5, -0.6]);
    if (W.fx === 'fire') both((d) => K.on(id, OV([[L, 0.3], [L + 2, 1.4], [L + 6, 0.9], [L + 6, 0.5]], d), glow(d > 0 ? '#ff7a3a' : '#5ac8ff'), [0.4, 0.2]));
    collar(K, L - 0.8, g); K.gem(L - 0.4, 0, 0.8, W.orb && W.orb !== '#ff5a8a' ? W.orb : K.acc); K.glint([[L + B - 0.6, 0.2], [L + 3, 0.6 * K.lit], [L + 2, 2.8]], hot);
  },
  // 千年の つえ: 金の 柄・三日月の かざり・赤い 石
  frieren(K, L, W) {
    const o = K.o, g = tone('gold'); K.shaft(-10.5, L - 0.6, 0.64, has(W) ? WHITE() : gloss('#c89a3a'), { rings: [-9.8, -4.4, 4.8, L - 2.4] }); K.grip(-1.7, 1.7, 0.74, '#7a2434', 'cord');
    const C = L + 2.6; K.crescent(C, -0.2 * o, 3.9, 1.8, (o > 0 ? 1 : -1) * PI * 0.5, g, { half: 2.3 }); collar(K, L - 0.8, g); K.shape(mirror([[C + 3.0, -0.9], [C + 3.8, -0.5], [C + 6.0, 0]]), g); K.crescent(C, 0.2 * o, 2.2, 0.8, (o > 0 ? 1 : -1) * PI * 0.5, tone('silver'), { half: 1.9 }); K.orb(C, 0.5 * o, 1.4, '#e0283a');
    for (const [u, v] of [[C - 1.8, 3.2], [C + 1.8, 3.2]]) K.star(u, v * o, 0.85, WHITE(), { ol: 'soft' }); K.glint([[C + 0.6, 1.0 * o], [C + 4.8, 0], [C, -3.6 * o]], '#ffd0c8');
  },
};

// ───────────── おうぎ ─────────────
// ひらいた 面: 折り目ごとに 明るい・暗い を くりかえす。r(i): 折り目の さき
function fold(K, u0, R, t0, t1, n, m, op = {}) {
  const P = (t, r) => [u0 + Math.cos(t * D) * r, Math.sin(t * D) * r], T = (i) => t0 + ((t1 - t0) * i) / n, rr = op.r || (() => R), pts = [];
  for (let i = 0; i <= n; i++) pts.push(P(T(i), rr(i)));
  const id = K.shape([[u0 - 0.2, -0.3], ...pts, [u0 - 0.2, 0.3]], m, [0, 0]);
  for (let i = 0; i < n; i++) K.on(id, [P(T(i), 0.8), P(T(i), rr(i)), P(T(i + 1), rr(i + 1)), P(T(i + 1), 0.8)], m, i & 1 ? op.nd || [0.2, 0.24] : op.nl || [-0.14, -0.2]);
  return { id, ids: upto(K.cv, id), P, T };
}
function fanHandle(K, m, g) { K.shape([[-2.6, -0.62], [-2.2, -0.75], [2.2, -0.5], [2.2, 0.5], [-2.2, 0.75], [-2.6, 0.62]], m, 'row', { cx: 0.7 }); K.pommel(-2.7, 0.6, g); }
const arcL = (F, R, n = 10, a = 0.02, b = 0.98, tt = null) => N(n, (t) => F.P(F.T((a + (b - a) * t) * tt), R));
const FN = {
  // 羽の おうぎ: 羽を 7まい・根もとに 金の かざり
  feather(K, L, W) {
    const R = L + 1.0, g = fitM(W), dk = W.mk === 'dark', m = dk ? metal('dark') : WHITE(), tip = dk ? metal('magic') : fxC(W) ? blade6(fxC(W)) : has(W) ? blade6('#5ab0e8') : blade6('#e87ab0');
    fanHandle(K, gloss('#5a2434'), g); K.tassel(-2.4, 0.5 * K.o, 4, has(W) ? K.acc : '#c8303a', 0.3 * K.o);
    const n = 7; for (const i of [0, 6, 1, 5, 2, 4, 3]) { const t = (-63 + (126 * i) / (n - 1)) * D, r = R * (i === 3 ? 1.08 : 1), c = Math.cos(t), s = Math.sin(t), id = K.feather(1.6 + c * 0.6, s * 0.6, 1.6 + c * r, s * r, 1.35, m, { dark: dk }); K.on(id, [[1.6 + c * r * 0.78 - s * 2, s * r * 0.78 + c * 2], [1.6 + c * r * 1.15 - s * 2, s * r * 1.15 + c * 2], [1.6 + c * r * 1.15 + s * 2, s * r * 1.15 - c * 2], [1.6 + c * r * 0.78 + s * 2, s * r * 0.78 - c * 2]], tip, [-0.12, -0.18]); K.disc(1.6 + c * r * 0.86, s * r * 0.86, 0.42, 0.42, g, { ol: 'none' }); }
    K.shape(N(8, (t) => [1.2 + Math.cos((-80 + 160 * t) * D) * 2.7, Math.sin((-80 + 160 * t) * D) * 2.7]).concat([[1.0, 0]]), g, 'bevel', { bw: 0.5 }); K.gem(2.2, 0, 0.8); K.glint([[R - 0.6, 0.6], [R * 0.7, 4.4], [R * 0.7, -4]]);
  },
  // 紙の おうぎ: 金の ふち・色の 絵
  fan(K, L, W) {
    const R = L + 1.2, g = tone('gold'), c2 = W.c2 || '#c83a3a', c1 = W.c1 && W.c1 !== '#fff0f8' ? W.c1 : /card/.test(W.id || '') ? '#e84a4a' : '#fff4f0', n = 9;
    fanHandle(K, gloss('#4a2030'), g); K.tassel(-2.4, 0.5 * K.o, 4.4, c2, 0.4 * K.o); const F = fold(K, 1.6, R, -66, 66, n, cloth6(c1));
    K.ink(arcL(F, R - 1.2, 10, 0, 1, n), 0.75, cloth6(c2), F.ids); K.ink(arcL(F, R - 0.24, 10, 0, 1, n), 0.26, g, F.ids); K.ink(arcL(F, R - 2.2, 10, 0, 1, n), 0.15, g, F.ids);
    if (/card|trump|yokoku/.test(W.id || '')) for (const i of [2, 4.5, 7]) K.shape([-1, 0, 1, 0].map((q, j) => { const [u, v] = F.P(F.T(i), R * 0.52); return [u + [1.0, 0, -1.0, 0][j], v + [0, 0.7, 0, -0.7][j]]; }), i === 4.5 ? BLACK() : gloss('#d02a3a'), [0, -0.1], { ol: 'none' }); else if (/fruit/.test(W.id || '')) [['#ff8a2a', 2], ['#e8304a', 4.5], ['#7ac83a', 7]].forEach(([c, i]) => { const [u, v] = F.P(F.T(i), R * 0.52); K.disc(u, v, 0.95, 0.95, gloss(c), { ol: 'soft' }); }); else { const [u, v] = F.P(0, R * 0.52); K.disc(u, v, 1.35, 1.35, cloth6(c2), { ol: 'none', bulge: 0.4 }); }
    for (let i = 0; i <= n; i += n / 3) K.ink([F.P(F.T(i), 0.6), F.P(F.T(i), R * 0.42)], 0.16, g, F.ids); K.gem(1.8, 0, 0.7, has(W) ? K.acc : c2); K.glint([[R - 0.2, 1], [R * 0.6, 4.6]]);
  },
  // 鉄の おうぎ: 刃の ついた 金ぞくの 板
  tessen(K, L, W) {
    const R = L + 1.0, g = has(W) ? tone('gold') : tone('silver'), M = bladeMats(W, 'steel'), base = W.mk === 'gold' ? gloss('#8a1e2e') : W.mk === 'dark' ? darkSteel() : W.mk === 'light' ? metal('sea') : M.edge, n = 8;
    fanHandle(K, BLACK(), g); K.tassel(-2.4, 0.5 * K.o, 4.4, W.mk === 'dark' ? '#8a2ac8' : '#e0a030', 0.4 * K.o);
    for (let i = 0; i < n; i++) { const t = (-60 + (120 * (i + 0.5)) / n), P = (d, r) => [1.6 + Math.cos((t + d) * D) * r, Math.sin((t + d) * D) * r], a = 120 / n / 2 + 0.6, id = K.shape([[1.5, 0], P(-a, R - 0.4), P(0, R + 1.4), P(a, R - 0.4)], base, i & 1 ? [0.16, 0.2] : [-0.14, -0.2], { ol: 'line' }); K.on(id, [P(-a, R - 1.3), P(-a, R - 0.4), P(0, R + 1.4), P(a, R - 0.4), P(a, R - 1.3), P(0, R - 0.2)], g, i & 1 ? [0.0, 0.0] : [-0.3, -0.42]); K.cut([P(0, 2.4), P(0, R - 1)], 0.1, 0.32, [id]); }
    const all = upto(K.cv, K.cv.cur - n * 2); K.ink(N(10, (t) => { const a = (-58 + 116 * t) * D; return [1.6 + Math.cos(a) * R * 0.44, Math.sin(a) * R * 0.44]; }), 0.2, g, all); if (has(W)) K.crest(1.6 + R * 0.64, 0, 1.15); K.gem(1.8, 0, 0.72); K.glint([[R + 1.6, 0.5], [R * 0.7, 5], [R * 0.7, -5]]);
  },
  // つばさの おうぎ
  wing(K, L, W) {
    const o = K.o, R = L + 1.4, g = fitM(W), w = fxC(W), a = WHITE(), b = w ? blade6(w) : W.mk === 'gold' ? tone('gold') : blade6(W.c2 && W.c2 !== '#c83a3a' ? W.c2 : '#9acdf4');
    fanHandle(K, gloss('#2a3a72'), g); K.tassel(-2.4, 0.5 * o, 4.0, w || '#4a9ae8', 0.4 * o); const n = 7;
    for (let i = 0; i < n; i++) { const t = (-72 + (128 * i) / (n - 1)) * o * D, r = R * (0.62 + 0.46 * (i / (n - 1))); K.feather(1.8, 0, 1.8 + Math.cos(t) * r, Math.sin(t) * r, 1.15, i & 1 ? b : a, { bend: 0.12 * o }); }
    for (let i = 0; i < 5; i++) { const t = (-60 + 24 * i) * o * D; K.feather(1.8, 0, 1.8 + Math.cos(t) * 3.4, Math.sin(t) * 3.4, 0.9, i & 1 ? a : b, { ol: 'soft' }); }
    K.shape(mirror([[0.8, -1.2], [2.4, -1.4], [3.4, 0]]), g); K.gem(2.0, 0, 0.8); K.glint([[R * 0.6, 5.6 * o], [R * 0.9, 1.6 * o], [2.6, -3 * o]]);
  },
  // ほのおの おうぎ: 火の 羽が ならぶ
  phoenix(K, L, W) {
    const R = L + 1.0, g = tone('gold'), F = fire(), w = fxC(W) && W.fx !== 'fire' ? FX_COL[W.fx] : null, base = w ? blade6(w) : F, n = 9;
    fanHandle(K, gloss('#7a1c24'), g); K.tassel(-2.4, 0.5 * K.o, 4.2, '#ff8a2a', 0.4 * K.o);
    for (let i = 0; i < n; i++) { const t = (-64 + (128 * i) / (n - 1)), P = (d, r) => [1.6 + Math.cos((t + d) * D) * r, Math.sin((t + d) * D) * r], id = K.shape([[1.5, 0], P(-8, R * 0.7), P(-6, R * 0.95), P(4, R + (i & 1 ? 0.6 : 2.0)), P(8, R * 0.9), P(9, R * 0.66)], base, [0.12, 0.16]); K.on(id, [[1.6, 0], P(-4, R * 0.6), P(1.5, R * (i & 1 ? 0.92 : 1.02)), P(5, R * 0.6)], base, [-0.18, -0.26]); K.on(id, [P(-2.4, R * 0.36), P(0, R * 0.8), P(3, R * 0.36)], glow(w ? '#ffffff' : '#ffe68a'), [0.2, 0.2]); }
    K.shape(N(9, (t) => [1.4 + Math.cos((-78 + 156 * t) * D) * 2.9, Math.sin((-78 + 156 * t) * D) * 2.9]).concat([[1.0, 0]]), g, 'bevel', { bw: 0.6 }); both((d) => K.cut(OV([[1.8, 0.6], [2.8, 2.4]], d), 0.12, -0.44)); K.gem(2.2, 0, 0.9, w ? K.acc : '#ff4a2a'); K.glint([[R + 1, 1], [R * 0.7, 4.8], [R * 0.7, -4.6]], '#ffe08a');
  },
  // まるい うちわ: 夜空に 月・雪・雷の 絵
  moon(K, L, W) {
    const g = tone('gold'), C = L - 0.6, R = 4.1, c = W.c1 && W.c1 !== '#fff0f8' ? W.c1 : /okan/.test(W.id || '') ? '#d8342e' : /spirit/.test(W.id || '') ? '#4a9ad8' : W.mk === 'dark' || W.mk === 'iron' ? '#2a3272' : '#24387e';
    fanHandle(K, gloss('#4a2030'), g); K.shaft(1.6, C - R + 0.6, 0.5, gloss('#6a3a2a')); K.tassel(-2.4, 0.5 * K.o, 4.2, '#e0a030', 0.4 * K.o); K.disc(C, 0, R + 0.5, R + 0.5, g, { bulge: 0.6, seg: 26 }); const id = K.disc(C, 0, R, R, cloth6(c), { ol: 'soft', bulge: 0.5, seg: 26 });
    for (let i = -2; i <= 2; i++) K.cut([[C - R + 0.4, i * 0.3], [C + R - 0.6, i * 1.4]], 0.1, i & 1 ? 0.18 : -0.24, [id]);
    if (/okan/.test(W.id || '')) K.on(id, [[C + 2.8, -0.6], [C - 0.4, -1.6], [C + 0.2, 0], [C - 2.8, 0.2], [C + 1.0, 2.0], [C + 0.2, 0.7]], glow('#ffe46a'), [0.2, 0.1], { ol: 'soft' }); else if (/spirit/.test(W.id || '')) { for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2, x = Math.cos(a), y = Math.sin(a); K.ink([[C, 0], [C + x * 2.7, y * 2.7]], 0.2, WHITE(), id); K.ink([[C + x * 1.8 - y * 0.7, y * 1.8 + x * 0.7], [C + x * 1.3, y * 1.3], [C + x * 1.8 + y * 0.7, y * 1.8 - x * 0.7]], 0.15, WHITE(), id); } } else { K.crescent(C + 0.4, -0.2, 2.4, 1.2, 0.6, W.c2 === 'silver' ? tone('silver') : g); for (const [u, v, r] of [[C + 1.6, 1.0, 0.7], [C - 1.4, 2.0, 0.5], [C + 2.2, -2.2, 0.45]]) K.star(u, v, r, WHITE(), { ol: 'none' }); }
    K.gem(C - R - 0.3, 0, 0.65); K.glint([[C + 2.4, 2.4 * K.lit], [C - 1, -3]]);
  },
};

// ───────────── ムチ（手もとに まるめて もつ） ─────────────
// x: 外へ、y: 下へ（K は がめんに まっすぐな 道具ばこ。s: 外の むき）
function coil(K, W, r, m, op = {}) {
  const s = K.s, X = (x, y) => [x * s, y], cv = K.cv, loop = (cx, cy, rx, ry, a0, a1, k, ol) => { const p = N(16, (t) => { const a = a0 + (a1 - a0) * t; return X(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }); K.tube(p, k, m, { ol }); const id = cv.cur; if (op.braid !== false) for (let i = 1; i < 16; i++) { const [x, y] = p[i], [u, v] = p[i - 1], dx = x - u, dy = y - v, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; K.cut([[x + nx * k - dx * 0.3, y + ny * k - dy * 0.3], [x + dx * 0.3 - nx * k, y + dy * 0.3 - ny * k]], op.br || 0.11, op.bd || -0.42, [id]); } return p; };
  const y0 = 1.2, tail = N(8, (t) => { const q = bez([4.6, 1.4], [5.6, 4.6], [3.8 + (W.f ? 0.5 : 0), 7.8], 8)[Math.round(t * 8)]; return X(q[0], q[1]); });
  loop(2.4, y0 + 0.9, 2.2, 1.9, 0.5, PI * 2 + 0.4, r * 0.86, 'line'); const ring = loop(2.4, y0, 3.2, 2.7, 0.6, PI * 2 + 0.5, r, 'line');
  K.tube(tail, N(8, (t) => r * (1 - (op.taper ?? 0.55) * t)), m, { ol: 'line' }); const tid = cv.cur; if (op.braid !== false) for (let i = 1; i < 8; i++) K.cut([[tail[i][0] - r, tail[i][1] - 0.2], [tail[i][0] + r, tail[i][1] + 0.3]], 0.11, op.bd || -0.42, [tid]);
  return { ring, tail, tip: tail[8], X };
}
function whipGrip(K, col, g, gemC, big = false) {
  const s = K.s; K.F2 = [[-0.1 * s, -2.8], [0.2 * s, 1.6]]; K.tube([[-0.1 * s, -2.6], [0.2 * s, 1.6]], 0.86, cloth6(col), { ol: 'line' }); const id = K.cv.cur; for (let y = -2.2; y < 1.4; y += 0.7) { K.cut([[-0.9, y], [0.9, y + 0.4]], 0.12, -0.46, [id]); }
  K.shape([[-1.15, -2.2], [1.15, -2.2], [1.0, -1.6], [-1.0, -1.6]].map(([a, b]) => [a, b - 0.3]), g, 'bevel', { bw: 0.25 });
  if (big) { K.shape([[-1.5, -3.0], [-1.9, -5.0], [-0.8, -3.9], [0, -5.4], [0.8, -3.9], [1.9, -5.0], [1.5, -3.0], [0, -2.4]], g, 'bevel', { bw: 0.4 }); K.gem(0, -3.4, 0.62, gemC, { bezel: false }); } else { K.disc(-0.1 * s, -3.4, 1.05, 1.05, g); if (gemC) K.gem(-0.1 * s, -3.4, 0.52, gemC, { bezel: false }); }
}
const WH = {
  whip(K, L, W) { const g = fitM(W, 'iron'), T = coil(K, W, 0.62, W.fx || W.c && W.c !== '#a0703a' ? gloss(W.c) : W.mk === 'sea' ? gloss('#2a7ab0') : matte('#9a6636')); whipGrip(K, '#4a2a30', g, has(W) ? K.acc : null); if (fxC(W)) K.ink(T.tail.slice(3), 0.2, glow(W.fx === 'fire' ? '#ffd86a' : '#ffffff'), null); K.disc(T.tip[0], T.tip[1], 0.55, 0.7, g); K.glint([T.ring[10], T.ring[5]]); },
  chain(K, L, W) {
    const cv = K.cv, s = K.s, m = W.mk === 'gold' ? tone('gold') : W.mk === 'dark' ? darkSteel() : W.mk === 'dragon' ? metal('dragon') : W.mk === 'iron' ? metal('iron') : tone('steel'), g = fitM(W), link = (p, a, k) => { if (k & 1) { K.disc(p[0], p[1], 0.85, 0.34, m, { rot: a, seg: 10 }); } else { K.disc(p[0], p[1], 0.92, 0.7, m, { rot: a, seg: 12 }); K.disc(p[0], p[1], 0.46, 0.26, BLACK(), { rot: a, seg: 8, ol: 'none' }); } };
    const R = N(15, (t) => { const a = 0.6 + t * PI * 2; return [s * (2.4 + Math.cos(a) * 3.2), 1.2 + Math.sin(a) * 2.7]; }), T = bez([4.8 * s, 1.6], [6.0 * s, 4.8], [(4.0 + (W.f ? 0.5 : 0)) * s, 7.4], 7); for (const L2 of [R, T]) for (let i = 0; i < L2.length - 1; i++) link(L2[i], Math.atan2(L2[i + 1][1] - L2[i][1], L2[i + 1][0] - L2[i][0]), i);
    const e = T[7]; K.shape([[e[0] - 0.9, e[1] - 0.3], [e[0], e[1] - 1.0], [e[0] + 0.9, e[1] - 0.3], [e[0] + 0.5, e[1] + 0.8], [e[0], e[1] + 2.6], [e[0] - 0.5, e[1] + 0.8]], W.mk === 'gold' ? tone('silver') : g, 'bevel', { bw: 0.5, bs: 1 }); void cv;
    whipGrip(K, '#3a2438', g, has(W) ? K.acc : null); K.glint([R[9], [e[0], e[1] + 0.8]]);
  },
  // いばら: みどりの つる・とげ・赤い ばら
  thorn(K, L, W) { const m = gloss('#3c8a3e'), g = fitM(W, 'bronze'), T = coil(K, W, 0.56, m, { bd: 0.3 }); for (const i of [1, 4, 7, 10, 13]) { const [x, y] = T.ring[i], dx = x - 2.4 * K.s, dy = y - 1.2, l = Math.hypot(dx, dy); K.shape([[x - dy / l * 0.5, y + dx / l * 0.5], [x + dx / l * 1.4, y + dy / l * 1.4], [x + dy / l * 0.5, y - dx / l * 0.5]], blade6('#e8e0b8'), [-0.2, -0.3]); } for (const i of [6, 12]) K.feather(T.ring[i][0], T.ring[i][1], T.ring[i][0] + 1.6 * K.s, T.ring[i][1] + 1.4, 0.7, gloss('#5ab84a')); whipGrip(K, '#4a3422', g, has(W) ? K.acc : null); const [x, y] = T.tip; if (has(W)) { for (const [a, b, r] of [[0, 0, 1.4], [-0.5, -0.3, 0.9], [0.4, -0.2, 0.8], [0, 0.1, 0.5]]) K.disc(x + a, y + b, r, r, gloss('#d82a4a'), { ol: 'soft', bulge: 1 }); } else K.shape([[x - 0.6, y - 0.4], [x, y + 1.6], [x + 0.6, y - 0.4]], m); K.glint([T.ring[9]]); },
  snake(K, L, W) {
    const c = W.c || (W.mk === 'platinum' ? '#a87ae0' : '#5a9a3c'), m = gloss(c), g = fitM(W, 'bronze'), T = coil(K, W, 0.74, m, { taper: 0.1, bd: -0.34 }); for (const i of [2, 5, 8, 11, 14]) { const [x, y] = T.ring[i]; K.shape([[x - 0.45, y], [x, y - 0.5], [x + 0.45, y], [x, y + 0.5]], blade6('#f0e08a'), [-0.1, -0.2], { ol: 'none' }); }
    whipGrip(K, '#3a3a24', g, has(W) ? K.acc : null); const [x, y] = T.tip, s = K.s; K.tube([[x + 0.3 * s, y + 2.2], [x + 0.6 * s, y + 3.4]], 0.14, gloss('#e8304a')); const h = K.shape([[x - 0.9, y - 0.6], [x - 1.5, y + 0.8], [x - 0.6 + 0.3 * s, y + 2.4], [x + 0.6 + 0.3 * s, y + 2.4], [x + 1.5, y + 0.8], [x + 0.9, y - 0.6]], m, 'bevel', { bw: 0.7 }); void h; both((d) => K.disc(x + 0.75 * d, y + 0.9, 0.34, 0.34, gem6('#ff4a2a'), { ol: 'soft' })); K.glint([T.ring[9]]);
  },
  scorpion(K, L, W) { const s = K.s, m = gloss('#8a3426'), g = fitM(W, 'bronze'), R = N(12, (t) => { const a = 0.6 + t * PI * 2; return [s * (2.4 + Math.cos(a) * 3.2), 1.2 + Math.sin(a) * 2.7]; }), T = bez([4.8 * s, 1.6], [6.2 * s, 4.8], [4.0 * s, 7.4], 5); for (const p of [...R.slice(0, -1), ...T]) { const id = K.disc(p[0], p[1], 0.95, 0.95, m, { bulge: 1, seg: 12 }); K.cut([[p[0] - 0.6, p[1] - 0.1], [p[0] + 0.5, p[1] - 0.2]], 0.12, 0.4, [id]); } const e = T[5]; K.shape([[e[0] - 0.8, e[1] - 0.2], [e[0] + 0.8, e[1] - 0.2], [e[0] + 0.7, e[1] + 1.4], [e[0] - 1.6 * s, e[1] + 3.0], [e[0] - 0.6 * s, e[1] + 1.2]], blade6('#e8c080'), 'bevel', { bw: 0.4, bs: 1 }); whipGrip(K, '#3a2430', g, has(W) ? K.acc : null); K.glint([R[8]]); },
  // 星の ムチ: 光る 糸に 星が ならぶ
  star(K, L, W) { const c = W.c || '#3a4aa8', g = tone('gold'), T = coil(K, W, 0.5, W.mk === 'gold' ? g : gloss(c), { braid: false, taper: 0.4 }); K.ink(T.ring, 0.16, glow(mixC(c, '#ffffff', 0.5)), null); [[1, '#ffe066'], [5, '#8ad0ff'], [9, '#ff9ac8'], [13, '#ffe066']].forEach(([i, q]) => K.star(T.ring[i][0], T.ring[i][1], 1.15, blade6(q), { rot: PI / 2 })); K.star(T.tail[4][0], T.tail[4][1], 0.9, WHITE(), { rot: -PI / 2 }); K.star(T.tip[0], T.tip[1] + 0.6, 2.1, g, { rot: -PI / 2 }); K.gem(T.tip[0], T.tip[1] + 0.6, 0.55, K.acc, { bezel: false }); whipGrip(K, '#24307a', g, K.acc); K.glint([[T.tip[0], T.tip[1] - 0.6], T.ring[9]], '#fff2b0'); },
  // 王の ムチ: 王冠の 柄・金の あみ・先に 宝石の おもり
  royal(K, L, W) {
    const g = tone('gold'), fc = fxC(W), body = W.fx === 'fire' ? gloss('#c8382a') : W.mk === 'dark' ? darkSteel('#3a2450') : W.mk === 'magic' ? gloss('#6a3ab0') : W.fx === 'wind' ? gloss('#1e8a78') : W.mk === 'light' ? gloss('#4a5ab8') : gloss('#a8202e'), T = coil(K, W, 0.72, body, { bd: 0.42, br: 0.13, taper: 0.35 });
    for (const i of [2, 7, 12]) { const [x, y] = T.ring[i], [u, v] = T.ring[i + 1], a = Math.atan2(v - y, u - x); K.disc(x, y, 0.5, 1.0, g, { rot: a, seg: 12 }); } K.disc(T.tail[4][0], T.tail[4][1], 0.9, 0.46, g, { seg: 12 });
    if (fc) K.ink(T.tail, 0.15, glow(fc), null); const [x, y] = T.tip; K.shape([[x - 1.0, y - 0.6], [x + 1.0, y - 0.6], [x + 1.3, y + 0.6], [x, y + 3.0], [x - 1.3, y + 0.6]], g, 'bevel', { bw: 0.5 }); K.gem(x, y + 0.7, 0.75, K.acc, { bezel: false }); whipGrip(K, '#3a1c44', g, K.acc, true); K.glint([[x, y + 2.2], T.ring[10], [0.6, -4.2]]);
  },
  // 稲妻の ムチ
  raikou(K, L, W) { const g = tone('gold'), s = K.s, y = W.mk === 'star' ? gloss('#34449c') : g, T = coil(K, W, 0.86, y, { bd: -0.5, br: 0.15, taper: 0.4 }), j = W.f ? 0.4 : 0, b = glow('#ffe84a'), z = (p, r = 0.3) => { K.cv.part({ ol: 'line', lc: '#b8860a', cast: false }); K.cv.stroke(K.Q(p.map(([a, c]) => [a * s, c])), r, b, { n: [0.4, 0.2] }); }; z([[5.6, -2.6], [7.0, -2.0 - j], [6.4, -1.2], [8.2, 0.2 + j]], 0.3); z([[6.4, 5.4], [7.4, 6.0 + j], [6.8, 6.7], [8.0, 8.0]], 0.26); K.shape([[T.tip[0] - 0.8, T.tip[1] - 0.6], [T.tip[0] + 0.9, T.tip[1] - 0.4], [T.tip[0] + 0.1, T.tip[1] + 0.9], [T.tip[0] + 1.0, T.tip[1] + 1.0], [T.tip[0] - 0.8, T.tip[1] + 3.2], [T.tip[0] - 0.2, T.tip[1] + 1.6], [T.tip[0] - 1.1, T.tip[1] + 1.4]], blade6('#ffe46a'), 'bevel', { bw: 0.4 }); whipGrip(K, '#8a1e2a', g, '#ffd23a', true); K.glint([T.ring[9], T.ring[4]], '#fff2a0'); },
  // 三つまたの ムチ
  gringham(K, L, W) { const g = tone('gold'), s = K.s, m = gloss(W.c || '#c8283e'), sw = W.f ? 0.5 : 0; for (const [c1, e] of [[[0.4, 5.2], [0.8, 8.6 + sw]], [[3.4, 3.6], [4.0, 7.8 - sw]], [[5.4, 1.0], [6.8, 4.8 + sw]]]) { const p = bez([0.6 * s, 2.0], [c1[0] * s, c1[1]], [e[0] * s, e[1]], 9); K.tube(p, N(9, (t) => 0.62 - 0.2 * t), m); const id = K.cv.cur; for (let i = 1; i < 9; i++) K.cut([[p[i][0] - 0.5, p[i][1] - 0.3], [p[i][0] + 0.5, p[i][1] + 0.3]], 0.11, 0.4, [id]); const a = Math.atan2(p[9][1] - p[7][1], p[9][0] - p[7][0]), q = (u, v) => [p[9][0] + u * Math.cos(a) - v * Math.sin(a), p[9][1] + u * Math.sin(a) + v * Math.cos(a)]; K.shape([q(-0.4, 0), q(-0.6, 1.2), q(2.4, 0), q(-0.6, -1.2)], g, 'bevel', { bw: 0.5, bs: 1 }); } K.disc(0.5 * s, 2.0, 1.15, 1.15, g); K.gem(0.5 * s, 2.0, 0.55, K.acc, { bezel: false }); whipGrip(K, '#2a1e4a', g, W.gemc || '#3a9aff', true); K.glint([[4.0 * s, 8.4], [6.8 * s, 5.6]]); },
  // ふしの ある 棒: 先に 風の うず
  dashin(K, L, W) {
    const g = tone('gold'), m = gloss(W.taiji ? '#e4d8b8' : W.c && !fxC(W) ? W.c : '#b8864a'), rod = /gold|fish|tsuri|taikobo2/.test(W.id || ''); K.grip(-3.0, 1.6, 0.74, W.taiji ? '#24409a' : '#5a2a34', 'cord'); K.pommel(-3.3, 0.85, g, K.acc); K.shaft(1.4, L + 0.6, 0.66, m, { w1: 0.5 }); for (let u = 2.6; u < L; u += 1.8) K.band(u, 0.96, 0.62, g);
    const C = L + 2.6, sw = (W.f || 0) * 1.2, sp = (r0, r1, t0, n) => N(12, (t) => { const a = t0 + sw + t * n, r = r0 + (r1 - r0) * t; return [C + Math.cos(a) * r, Math.sin(a) * r]; }); K.tube(sp(3.4, W.taiji ? 2.4 : 0.8, 0, 4.6), N(12, (t) => 0.12 + 0.2 * Math.sin(t * PI)), glow('#a8f4da'), { n: [0.6, 0.4] }); K.tube(sp(3.4, W.taiji ? 2.4 : 0.8, PI, 4.6), N(12, (t) => 0.12 + 0.2 * Math.sin(t * PI)), glow('#ffffff'), { n: [0.8, 0.6] }); void rod;
    if (W.taiji) { const [x, y] = K.at(C, 0), R = 2.1 * K.z, r = R / K.asp, cv = K.cv; cv.part({ ol: 'line' }); cv.ell(x, y, r, R, WHITE(), { bulge: 0.7 }); const id = cv.cur; const half = (q, m2, o2) => { cv.part({ ol: 'none', cast: false, clip: upto(cv, id) }); q(m2, o2); }; half((k) => cv.poly([[x, y - R - 1], [x + r + 1, y - R - 1], [x + r + 1, y + R + 1], [x, y + R + 1]], k, { n: [0, 0] }), BLACK()); half((k) => cv.ell(x, y - R / 2, r / 2, R / 2, k, { n: [0, 0] }), BLACK()); half((k) => cv.ell(x, y + R / 2, r / 2, R / 2, k, { n: [0, 0] }), WHITE()); half((k) => cv.ell(x, y - R / 2, r * 0.18, R * 0.18, k, { n: [0, 0] }), WHITE()); half((k) => cv.ell(x, y + R / 2, r * 0.18, R * 0.18, k, { n: [0, 0] }), BLACK()); K.ring(C, 0, 2.2, 2.2, 0.2, g, { ol: 'soft' }); } else K.orb(C, 0, 0.95, '#6af0c0');
    K.glint([[L * 0.5, 0.3 * K.lit], [C + 2, 1.8]], '#d8fff0');
  },
};

// ───────────── 道具 ─────────────
const TL = {
  penlight(K, L, W) { const c = W.orb || '#ff6ab0', cv = K.cv; K.shaft(-3.0, 1.6, 0.98, WHITE(), { cap: true }); K.band(1.6, 1.15, 0.7, tone('silver')); K.disc(-0.4, 0.5 * K.lit, 0.4, 0.4, gloss('#ff4a7a'), { ol: 'soft' }); cv.part({ ol: 'none', cast: false }); cv.poly(K.Q(mirror([[2.0, -1.5], [L, -1.5], [L + 1.4, 0]])), glow(c), { n: [0.9, 0.4] }); cv.part({ ol: 'soft', cast: false, lc: c }); cv.poly(K.Q(mirror([[2.0, -1.0], [L - 0.4, -1.0], [L + 0.6, 0]])), glow(mixC(c, '#ffffff', 0.5)), { n: [0.2, 0.2] }); const id = cv.cur; K.on(id, mirror([[2.2, -0.45], [L - 0.8, -0.45], [L, 0]]), glow('#ffffff'), [-0.5, -0.6]); if (has(W)) K.star(1.6, 0, 1.1, tone('gold')); K.glint([[L, 0.4], [L * 0.5, 0.6]], c); },
  // ハリセン: 折った 紙
  harisen(K, L, W) { const top = has(W), m = WHITE(), n = 7; K.grip(-2.8, 1.8, 0.86, top ? '#c8202e' : '#b83038', 'cord'); K.pommel(-3.0, 0.8, fitM(W, 'iron')); const id = K.shape([[1.4, -1.0], [L + 1.4, -3.6], [L + 1.4, 3.6], [1.4, 1.0]], m, [0, 0]); for (let i = 0; i < n; i++) { const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n; K.on(id, [[1.4, a], [L + 1.4 + (i & 1 ? 0 : 0.4), a * 3.6], [L + 1.4 + (i & 1 ? 0.4 : 0), b * 3.6], [1.4, b]], m, i & 1 ? [0.36, 0.4] : [-0.16, -0.24]); } const ids = upto(K.cv, id); K.ink([[L + 0.2, -3.6], [L + 0.2, 3.6]], 0.36, top ? tone('gold') : gloss('#d8343e'), ids); if (top) { K.disc(L - 2.8, 0, 1.5, 1.5, gloss('#d8242e'), { ol: 'none', bulge: 0.5 }); K.crest(L - 2.8, 0, 0.9); } K.band(1.6, 1.3, 0.8, top ? tone('gold') : gloss('#d8343e')); K.glint([[L, 2.6 * K.lit]]); },
  flag(K, L, W) { const o = K.o, wv = W.f ? -0.5 : 0.5, g = tone('gold'), id0 = W.id || '', c = /railman/.test(id0) ? '#2a9a5a' : '#e03a34'; K.shaft(-3.2, L + 0.4, 0.5, gloss('#7a4a30'), { cap: true }); K.disc(L + 1.0, 0, 0.8, 0.8, g); const p = OV([[L - 0.2, 0.4], [L + 0.3, 3.4], [L - 0.4, 6.8], [L - 2.6 + wv, 7.4], [L - 4.8, 6.6], [L - 4.6, 3.4], [L - 5.0, 0.4]], o), id = K.shape(p, cloth6(c), 'row', { cx: 0.35 }); K.on(id, OV([[L + 1, 3.6], [L + 1, 9], [L - 6, 9], [L - 6, 3.6]], o), WHITE(), [-0.1, -0.16]); for (const v of [2.0, 4.8]) { K.cut(OV([[L, v], [L - 2.4, v + 0.5], [L - 5, v]], o), 0.3, -0.32, [id, id + 1]); K.cut(OV([[L, v + 0.8], [L - 2.4, v + 1.3], [L - 5, v + 0.8]], o), 0.24, 0.26, [id, id + 1]); } if (has(W)) { K.ink(OV([[L - 0.5, 0.4], [L - 0.1, 3.4], [L - 0.8, 6.8]], o), 0.2, g, [id, id + 1]); K.ink(OV([[L - 4.6, 0.4], [L - 4.2, 3.4], [L - 4.4, 6.6]], o), 0.2, g, [id, id + 1]); } K.glint([[L + 1.2, 0.2]]); },
  ladle(K, L, W) { const o = K.o, m = has(W) ? tone('gold') : tone('silver'), C = L + 1.0; K.tube(OV([[-2.8, 0], [-4.4, 0.2], [-4.6, 1.4], [-3.6, 1.8]], o), 0.32, m); K.shaft(-2.8, L - 0.8, 0.42, m); K.grip(-2.4, 1.8, 0.66, has(W) ? '#b8283a' : '#2a2a3a', 'leather'); K.disc(C, 0.5 * o, 2.6, 2.6, m, { bulge: 0.9, seg: 22 }); if (!K.P.back) { const q = K.disc(C, 0.5 * o, 1.95, 1.95, m, { ol: 'soft', bulge: -0.9, seg: 20 }); if (has(W)) { K.disc(C - 0.1, 0.5 * o, 1.6, 1.6, gloss('#e8a04a'), { ol: 'none', bulge: 0.4 }); for (const [u, v, c] of [[0.6, 0.5, '#6ac04a'], [-0.6, -0.4, '#fff4e0'], [0.2, -0.7, '#e8603a']]) K.disc(C + u, 0.5 * o + v, 0.4, 0.4, gloss(c), { ol: 'none' }); } void q; } if (has(W)) K.gem(2.6, 0, 0.55); K.glint([[C + 1.4, 1.8 * K.lit]]); },
  whisk(K, L, W) { const m = has(W) ? tone('gold') : tone('silver'), R = L + 1.4; for (const w of [3.0, 1.9, 0.7]) both((d) => K.tube(N(10, (t) => [2.4 + (R - 2.4) * t, d * w * Math.sin(PI * Math.pow(t, 1.35))]), 0.2, m, { ol: w > 2 ? 'line' : 'soft' })); K.shaft(-3.0, 2.2, 0.8, gloss('#f084ac'), { cap: true, rings: has(W) ? [-2.4] : [] }); K.shape([[1.6, -0.95], [3.2, -0.7], [3.2, 0.7], [1.6, 0.95]], m); if (has(W)) { K.disc(R - 2.2, 0, 1.5, 1.6, WHITE(), { ol: 'soft' }); K.star(R - 2.2, 0, 0.9, gloss('#ff7ab8'), { ol: 'none' }); K.gem(2.3, 0, 0.45); } K.glint([[R - 1, 1.8 * K.lit]]); },
  mop(K, L, W) { const y = WHITE(), sw = W.f ? -0.35 : 0.35, cv = K.cv; K.shaft(-10.5, L - 0.4, 0.56, tone('silver'), { cap: true }); K.shape([[-10.5, -0.68], [-7.4, -0.68], [-7.4, 0.68], [-10.5, 0.68]], gloss('#2f64d0'), 'row'); K.shape([[L - 1.4, -2.0], [L + 0.4, -2.0], [L + 0.4, 2.0], [L - 1.4, 2.0]], gloss('#4a5a86')); for (let i = 0; i < 9; i++) { const v = -3.0 + i * 0.75, [a, b] = K.at(L + 1.2, v), len = 3.6 + ((i * 5) % 3) * 0.55; cv.part({ ol: 'line' }); cv.stroke([[a, b], [a + v * 0.2 + sw, b + len * 0.5], [a + v * 0.34 + sw * 1.5, b + len]], [0.62, 0.56, 0.34], y); const id = cv.cur; cv.crease([[a, b + 1], [a + v * 0.2 + sw, b + len * 0.6]], 0.1, -0.4, { parts: [id] }); } for (const [u, v, r] of [[L + 1.2, -1.9, 1.5], [L + 1.2, 1.9, 1.5], [L + 2.2, 0, 2.0]]) K.disc(u, v, r, r, y, { ol: 'soft', bulge: 0.9 }); for (const v of [-2, -0.8, 0.6, 1.8]) K.cut([[L + 0.4, v * 0.8], [L + 3, v]], 0.12, -0.4); K.glint([[4, 0.3 * K.lit]]); },
  brush(K, L, W) { K.shaft(-10.5, L - 0.6, 0.58, matte('#c8925a'), { grain: true, cap: true }); K.shape([[L - 1.0, -3.7], [L + 0.9, -3.8], [L + 0.9, 3.8], [L - 1.0, 3.7]], gloss(W.c || '#2a6ad0'), 'bevel', { bw: 0.6 }); const id = K.shape([[L + 0.8, -3.5], [L + 3.0, -3.8], [L + 3.0, 3.8], [L + 0.8, 3.5]], cloth6('#d4ebff'), [-0.05, -0.1]); for (let v = -3.1; v < 3.4; v += 0.7) K.cut([[L + 1, v], [L + 2.9, v * 1.06]], 0.13, -0.46, [id]); K.band(L - 1.2, 0.95, 0.7, metal('iron')); K.glint([[L, 2.8 * K.lit]]); },
  standmic(K, L, W) { const o = K.o, g = has(W) ? tone('gold') : tone('silver'), [bx, by] = K.at(-10.2, 0), cv = K.cv; cv.part({ ol: 'line' }); cv.ell(bx, by + 0.2, 2.3, 0.85, BLACK(), { bulge: 0.9 }); K.shaft(-10, L - 0.2, 0.4, g); K.grip(-1.6, 1.6, 0.6, '#3a2a4a', 'cord'); K.band(3.2, 0.8, 1.1, BLACK()); K.tube(OV([[L - 0.6, 0], [L + 1.2, 0.7], [L + 2.6, 1.5]], o), [0.52, 0.62, 0.76], BLACK()); micHead(K, L + 4.0, 2.2 * o, 1.85, g); if (has(W)) K.star(6.4, 0, 1.2, g); K.glint([[L + 4.6, 2.8 * o]]); },
  mic(K, L, W) { const top = W.mk === 'gold' || has(W), g = top ? tone('gold') : tone('silver'), b = W.mk === 'gold' && !has(W) ? g : BLACK(); K.shape([[-3.2, -0.6], [L - 2.4, -1.05], [L - 2.4, 1.05], [-3.2, 0.6]], b, 'row', { cx: 0.85 }); K.cut([[-2.6, 0.3 * K.lit], [L - 3, 0.6 * K.lit]], 0.16, 0.5); K.band(L - 2.4, 1.35, 0.9, g); micHead(K, L - 0.2, 0, 1.95, g); if (top) { K.star(2.6, 0, 0.95, g, { ol: 'soft' }); K.disc(-3.4, 0, 0.72, 0.72, gem6(K.acc), { ol: 'soft' }); } if (/idol/.test(W.id || '')) for (const [u, v, c] of [[L + 2.6, 2.0, '#ff7ab8'], [L + 3.2, -1.4, '#7ad0ff']]) K.star(u, v, 0.8, blade6(c)); K.glint([[L + 0.6, 1.0 * K.lit]]); },
  pillow(K, L, W) { const m = WHITE(), top = has(W), id = K.shape([[-0.2, -0.7], [0.6, -2.7], [2.0, -3.5], [L * 0.6, -3.3], [L + 0.2, -3.9], [L + 1.4, -3.0], [L + 1.1, 0], [L + 1.4, 3.0], [L + 0.2, 3.9], [L * 0.6, 3.3], [2.0, 3.5], [0.6, 2.7], [-0.2, 0.7]], m, 'sphere', { cx: 0.75, cy: 0.75 }); for (const p of [[[1.0, -2.2], [2.8, -1.2]], [[1.0, 2.2], [2.8, 1.2]], [[L + 0.8, -3], [L - 1, -1.6]], [[L + 0.8, 3], [L - 1, 1.6]]]) K.cut(p, 0.2, -0.36, [id]); K.ink([[1.2, -2.9], [L * 0.6, -2.8], [L + 0.4, -3.2]], 0.15, top ? tone('gold') : blade6('#8ab0e8'), id); K.ink([[1.2, 2.9], [L * 0.6, 2.8], [L + 0.4, 3.2]], 0.15, top ? tone('gold') : blade6('#8ab0e8'), id); K.crescent(L * 0.52, 0, 1.5, 0.8, 0.6, top ? tone('gold') : blade6('#a8c4f4'), { bw: 0.3 }); if (top) both((d) => K.feather(L * 0.52, 1.6 * d, L * 0.9, 2.6 * d, 0.45, blade6('#bcd8f8'), { ol: 'none' })); K.glint([[L, 2.6 * K.lit]]); },
  selfie(K, L, W) { const g = has(W) ? tone('gold') : tone('silver'), p = L - 0.4; K.shaft(-3.8, 1.8, 0.86, BLACK(), { cap: true }); K.disc(0.2, 0.4 * K.lit, 0.3, 0.3, gem6('#ff4a5a'), { ol: 'none' }); K.shaft(1.8, L * 0.5, 0.52, g); K.shaft(L * 0.5, L, 0.38, g); K.band(L * 0.5, 0.74, 0.5, BLACK()); K.shape([[p, -2.2], [p + 1.0, -2.2], [p + 1.0, 2.2], [p, 2.2]], BLACK()); const id = K.shape([[p + 0.6, -2.0], [p + 6.4, -2.0], [p + 6.4, 2.0], [p + 0.6, 2.0]], has(W) ? g : BLACK(), 'bevel', { bw: 0.4 }); K.on(id, [[p + 1.1, -1.55], [p + 5.8, -1.55], [p + 5.8, 1.55], [p + 1.1, 1.55]], glow('#3aa0f0'), [0.9, 0.4]); K.on(id, [[p + 1.8, 0.3], [p + 3.4, 1.2], [p + 3.4, -1.2]].map(([u, v]) => [u + 0.6, v]), glow('#ffffff'), [-0.5, -0.5]); K.on(id, [[p + 1.1, -1.55], [p + 1.8, -1.55], [p + 1.8, 1.55], [p + 1.1, 1.55]], glow('#ff5a6a'), [0.7, 0.3]); K.hi(p + 6.1, 0, '#8ad0ff'); K.glint([[p + 5.4, 1.2 * K.lit]]); },
  pad(K, L, W) {
    const o = K.o, g = has(W) ? tone('gold') : metal('iron'), tab = /facility/.test(W.id || '');
    if (tab) { const id = K.shape([[-0.8, -3.6], [6.6, -3.6], [7.4, -2.9], [7.4, 2.9], [6.6, 3.6], [-0.8, 3.6], [-1.6, 2.9], [-1.6, -2.9]], tone('silver'), 'bevel', { bw: 0.5 }); K.on(id, [[-0.6, -2.9], [6.4, -2.9], [6.4, 2.9], [-0.6, 2.9]], darkSteel('#1a2a4a'), [0, 0]); for (let i = 0; i < 5; i++) K.on(id, [[0.4, -2.3 + i], [1.2 + [1.6, 3.0, 2.2, 4.0, 3.2][i], -2.3 + i], [1.2 + [1.6, 3.0, 2.2, 4.0, 3.2][i], -1.7 + i], [0.4, -1.7 + i]], glow(['#5ad8ff', '#7af0b0', '#ffd23a', '#5ad8ff', '#ff8ab0'][i]), [0.5, 0.3]); K.gem(6.9, 0, 0.42); K.glint([[6.4, 2.4 * K.lit]]); return; }
    K.tube(OV([[6.8, 0], [9.0, 2.8], [7.4, 6.2], [5.0, 6.4]], o), 0.24, BLACK()); const id = K.shape(OV([[-0.6, -1.6], [0.8, -2.4], [6.2, -2.4], [7.6, -1.4], [8.0, 0.6], [7.6, 3.0], [6.4, 3.4], [5.2, 2.2], [4.6, 1.5], [2.4, 1.5], [1.8, 2.2], [0.6, 3.4], [-0.6, 3.0], [-1.0, 0.6]], o), has(W) ? gloss('#5a34b8') : BLACK(), 'bevel', { bw: 0.7 }); void id;
    K.shape(OV([[0.9, -1.4], [1.7, -1.4], [1.7, -0.7], [2.4, -0.7], [2.4, 0.1], [1.7, 0.1], [1.7, 0.8], [0.9, 0.8], [0.9, 0.1], [0.2, 0.1], [0.2, -0.7], [0.9, -0.7]], o), tone('silver'), 'bevel', { ol: 'soft', bw: 0.2 }); for (const [u, v, c] of [[5.8, -1.2, '#ff4a5a'], [6.6, -0.3, '#4a9aff'], [5.8, 0.6, '#4ad86a'], [5.0, -0.3, '#ffd23a']]) K.disc(u, v * o, 0.46, 0.46, gem6(c), { ol: 'soft' }); if (has(W)) K.star(3.6, -0.6 * o, 0.9, g, { ol: 'none' }); else K.disc(3.6, -0.6 * o, 0.36, 0.36, g, { ol: 'none' }); K.glint([[6.8, -1.6 * o]]);
  },
  darkfeather(K, L, W) { const c = W.orb || '#b450f0', f = metal('dark'), s = tone('silver'), sw = W.f ? -0.3 : 0.3; pole(K, L, W, '#2a2238', { m: BLACK(), g: s, spiral: false }); both((d) => K.wing(L - 1.0, 0.6, [[L - 3.2, 3.4, 0.7], [L - 1.6, 4.8, 0.78], [L + 0.8, 5.0, 0.76], [L + 2.6, 3.8, 0.66]], d, f, { bend: 0.12, dark: true })); collar(K, L - 1.0, s); K.orb(L + 1.0, 0, 1.75, c); const [x, y] = K.at(L - 3.4, 0.9); K.cv.part({ ol: 'soft' }); K.cv.stroke([[x, y], [x + sw, y + 1.6]], 0.12, s); K.cv.part({ ol: 'line' }); K.cv.stroke([[x + sw, y + 1.5], [x + sw * 1.6, y + 2.8], [x + sw * 1.4, y + 4.2]], [0.3, 0.62, 0.12], f); K.glint([[L + 1.8, 0.6 * K.lit]], c); },
  slipper(K, L, W) { const o = K.o, B = (l) => OV(l, o), sole = gloss('#b8476c'), up = cloth6('#f27aaa'), w = WHITE(); K.shape(B([[-1.6, -1.0], [L - 0.4, -1.0], [L + 1.2, -0.4], [L + 1.3, 0.5], [L + 0.4, 0.8], [-1.6, 0.8], [-2.4, 0.2], [-2.2, -0.7]]), sole, 'bevel', { bw: 0.4 }); K.shape(B([[-1.9, 0.2], [L + 0.8, 0.2], [L + 0.4, 0.8], [-1.6, 0.8]]), cloth6('#fbd0de'), [-0.1, -0.2], { ol: 'none' }); const id = K.shape(B([[L * 0.32, 0.6], [L * 0.36, 2.0], [L * 0.5, 3.3], [L * 0.7, 3.8], [L * 0.9, 3.2], [L + 0.8, 1.8], [L + 1.2, 0.6]]), up, 'sphere', { cx: 0.8, cy: 0.8 }); K.ink(B([[L * 0.33, 0.7], [L * 0.38, 2.0], [L * 0.52, 3.2], [L * 0.62, 3.6]]), 0.5, w, id); K.cut(B([[L * 0.7, 3.0], [L * 0.96, 1.9]]), 0.22, 0.44, [id]); K.disc(L * 0.62, 2.7 * o, 1.15, 1.15, w, { bulge: 1 }); for (const [a, b] of [[-0.4, 0.2], [0.3, -0.3], [0.2, 0.5]]) K.cut([[L * 0.62 + a, 2.7 * o + b], [L * 0.62 + a + 0.3, 2.7 * o + b + 0.3]], 0.12, -0.4); K.glint([[L * 0.8, 3 * o]]); },
  // 手品の ステッキ・チョーク・指し棒・ティアラ・小さな 魔法の つえ
  wand33(K, L, W) {
    const g = tone('gold'), k = W.kind33, id = W.id || '';
    if (k === 'chalk') { K.shape([[-2.0, -0.95], [L, -0.95], [L + 0.6, 0], [L, 0.95], [-2.0, 0.95]], WHITE(), 'row', { cx: 0.8 }); K.shape([[-2.4, -1.05], [0.6, -1.05], [0.6, 1.05], [-2.4, 1.05]], gloss('#4a8ad8'), 'row', { cx: 0.8 }); K.glint([[L - 0.4, 0.4 * K.lit]]); return; }
    if (k === 'pointer') { K.shaft(-3.2, L * 0.4, 0.74, BLACK(), { cap: true }); K.shaft(L * 0.38, L, 0.44, tone('silver'), { w1: 0.3 }); K.band(L * 0.4, 0.86, 0.6, g); K.disc(L + 0.8, 0, 1.0, 1.0, gem6('#e8303e')); K.glint([[L + 1, 0.3]]); return; }
    if (k === 'tiara') { const [x, y] = K.at(L * 0.6, 0), cv = K.cv, p = (l) => l.map(([a, b]) => [x + a / K.asp * 1.1, y + b * 1.1]); cv.part({ ol: 'line' }); cv.poly(p([[-3.0, 0.4], [-2.8, -2.0], [-1.6, -0.9], [-0.9, -2.9], [0, -1.6], [0, -4.2], [0.9, -2.9], [1.6, -0.9], [2.8, -2.0], [3.0, 0.4], [1.6, 1.2], [-1.6, 1.2]]), g, { n: 'bevel', bw: 0.45 }); cv.part({ ol: 'line' }); cv.ell(x, y - 1.4, 0.75, 0.95, gem6('#e8203a'), { bulge: 0.95 }); for (const d of [-1, 1]) { cv.part({ ol: 'soft' }); cv.ell(x + d * 1.6, y + 0.1, 0.4, 0.44, gem6('#7ac8ff'), { bulge: 0.95 }); } K.glint([[L * 0.6, 0]]); return; }
    if (k === 'stick' || !k && !has(W)) { K.shaft(-3.4, L + 0.4, 0.74, BLACK(), { cap: true }); for (const [a, b] of [[L - 1.8, L + 0.8], [-3.8, -2.0]]) K.shape([[a, -0.84], [b, -0.84], [b, 0.84], [a, 0.84]], WHITE(), 'row', { cx: 0.8 }); K.glint([[L, 0.4 * K.lit]]); return; }
    // 上の 品: からまる 枝の 柄・先に 星の 光
    K.shape([[-3.4, -1.0], [1.4, -0.85], [L - 1, -0.44], [L + 0.8, 0], [L - 1, 0.44], [1.4, 0.85], [-3.4, 1.0]], matte('#7a4a30'), 'row', { cx: 0.8 }); K.pommel(-3.8, 1.05, g, K.acc); for (const u of [1.8, 2.8]) K.band(u, 1.05, 0.44, g); K.ink([[3.6, -0.7], [5.0, 0.6], [6.4, -0.5], [7.8, 0.4]], 0.15, g); const bolt = /harry/.test(id); if (bolt) K.shape([[L + 0.6, -0.4], [L + 2.4, -1.4], [L + 2.2, -0.2], [L + 4.6, -0.6], [L + 2.6, 1.4], [L + 2.6, 0.3]], blade6('#ffe46a'), 'bevel', { bw: 0.3 }); else K.star(L + 2.2, 0, 1.9, blade6('#ffe89a'), { inner: 0.36, points: 4 }); K.glint([[L + 2.4, 0.3], [4, 0.4 * K.lit]], '#fff2a8');
  },
};
function micHead(K, u, v, r, g) { const id = K.disc(u, v, r, r, tone('silver'), { bulge: 0.95, seg: 22 }); for (let i = -2; i <= 2; i++) { const q = i * r * 0.4, h = Math.sqrt(Math.max(0, r * r - q * q)) * 0.9; K.cut([[u + q - h * 0.5, v - h * 0.86], [u + q + h * 0.5, v + h * 0.86]], 0.1, -0.4, [id]); K.cut([[u + q + h * 0.5, v - h * 0.86], [u + q - h * 0.5, v + h * 0.86]], 0.1, -0.4, [id]); } K.ring(u, v, 0.28, r, 0.2, g, { ol: 'none' }); }

export const LOOKS3 = { staff: [ST, 1.04], fan: [{ ...FN }, 1.1], whip: [WH, 1.06] };
export const TOOLS3 = TL;
void armsKit;
