// こまかい 剣・短剣・オノ・やり（res 8）。形の 名前は shared/data/gear-looks.js、色・長さは hero-gear.js の weaponOf
//   道具ばこは hero-fine-arms.js。K.blade の list: [u, まんなか, ＋の はば, －の はば]
import { armsKit, bladeMats, fitM, metal, tone, cloth6, gem6, blade6, fineMat, crystal, darkSteel, gloss, matte, FUR, BLACK, WHITE, glow, mixC, mirror, bez, FX_COL } from './hero-fine-arms.js';
import { metalRamp } from './hero-outfit.js';

const N = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const OV = (list, k) => list.map(([u, v]) => [u, v * k]);
const PI = Math.PI;
const both = (f) => { f(-1); f(1); };
const has = (W) => (W.stars || 0) >= 4;
const FIRE = () => fineMat({ r: ['#5a0e10', '#a8201a', '#e04a1e', '#ff8a2e', '#ffcf5a', '#fff6c8'], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: '#3a0a10' });
let fireM = null;
const fire = () => (fireM ??= FIRE());
const steelOf = (W, def) => bladeMats(W, def);
const plain = (m) => ({ edge: m, core: null });

// ───────────── 剣 ─────────────
// つかの まとめ: にぎり・つかがしら
function hilt(K, len, col, kind, pm, pr = 0.95, pc = null, w = 0.6) {
  K.grip(-len, 1.6, w, col, kind);
  K.pommel(-len - pr * 0.6, pr, pm, pc);
}
const SW = {
  // はばの 広い 剣: 紋章の つば・ふかい みぞ
  broad(K, L, W) {
    const g = fitM(W), M = steelOf(W, 'steel');
    hilt(K, 2.2, '#3a2a4a', 'leather', g, 1.0, K.acc);
    const ids = K.blade([[2.2, 0, 1.35, 1.35], [3.2, 0, 1.75, 1.75], [L * 0.55, 0, 1.62, 1.62], [L - 2.4, 0, 1.5, 1.5], [L - 0.7, 0, 0.7, 0.7], [L + 0.4, 0, 0, 0]], M, { fuller: 0.3, sheen: [0.3, 0.5] });
    K.shape(mirror([[1.2, -2.6], [0.7, -3.6], [1.5, -4.2], [2.7, -3.7], [2.5, -2.4], [2.7, -1.0], [3.3, 0]]), g);
    K.crest(2.0, 0, 0.85);
    K.runes(ids, [[3.8, 0], [L - 3, 0]]);
    K.glint([[L - 1.2, 1.0], [L * 0.6, -1.4], [1.6, 3.8]]);
  },
  long(K, L, W) { SW.broad(K, L, W); },
  hero(K, L, W) { SW.holy(K, L, W); },
  // 木の葉の 剣
  leaf(K, L, W) {
    const g = fitM(W), M = steelOf(W, 'bronze');
    hilt(K, 1.9, '#4a3a22', 'cord', g, 0.95, has(W) ? K.acc : null);
    const ids = K.blade([[2.0, 0, 0.95, 0.95], [L * 0.32, 0, 1.0, 1.0], [L * 0.62, 0, 1.8, 1.8], [L - 2.2, 0, 1.25, 1.25], [L + 0.3, 0, 0, 0]], M, { sheen: [0.5] });
    for (const t of [0.36, 0.5, 0.64, 0.76]) both((d) => K.cut([[L * t, 0], [L * t + 1.3, 0.95 * d]], 0.11, -0.3, ids)); // 葉の すじ
    K.shape(mirror([[1.2, -2.2], [2.4, -3.2], [2.7, -1.6], [2.3, -0.7], [2.8, 0]]), g);
    K.gem(1.95, 0, 0.5);
    K.runes(ids, [[3.4, 0], [L - 2.4, 0]]);
    K.glint([[L - 1.4, 0.8], [L * 0.6, -1.5]]);
  },
  // 木刀・木の剣（天下一の 大木刀も）: 木目・ぬのを まいた つか
  wood(K, L, W) {
    const big = has(W), wd = matte(big ? '#a86a34' : '#b98048'), w = big ? 1.5 : 1.2;
    K.grip(-3.2, 1.4, 0.68, big ? '#c8302a' : '#5a3a26', 'cord');
    const ids = K.blade([[1.2, 0, w * 0.8, w * 0.8], [2.6, 0.02, w, w], [L * 0.6, 0.25, w * 0.96, w * 0.96], [L - 1.2, 0.6, w * 0.8, w * 0.8], [L + 0.2, 0.7, 0.1, 0.1]], plain(wd), { ew: 0.13 });
    for (const [a, b, v] of [[2.8, L * 0.5, 0.55], [L * 0.35, L - 2, -0.4], [L * 0.55, L - 1.4, 0.85]]) K.cut(bez([a, v * K.lit], [(a + b) / 2, (v + 0.35) * K.lit], [b, (v + 0.1) * K.lit], 5), 0.12, -0.34, ids);
    if (big) { K.band(2.0, w + 0.3, 1.0, tone('gold')); K.crest(2.0, 0, 0.8); K.on(ids, [[L - 3.6, -3], [L - 2.8, -3], [L - 2.8, 3], [L - 3.6, 3]], tone('gold'), [-0.2, -0.3]); } else K.band(1.7, w + 0.35, 0.8, matte('#7a4a26'));
    K.runes(ids, [[4, 0.1], [L - 4.4, 0.35]], { line: false, n: 3 });
    K.glint([[L - 1.6, 1.2], [L * 0.5, -0.8]]);
  },
  // 細身の剣: 手を 守る 金の つる・細い 長い は
  rapier(K, L, W) {
    const g = fitM(W, 'silver'), o = K.o, M = steelOf(W, 'silver');
    hilt(K, 2.1, '#2c2444', 'wire', g, 0.85, K.acc);
    K.tube(OV([[2.0, 0.6], [1.6, 2.2], [0.2, 2.9], [-1.4, 2.5], [-2.5, 0.8]], o), 0.26, g);
    K.tube(OV([[2.2, 0.6], [2.6, 1.9], [1.5, 2.7], [0.2, 2.9]], o), 0.2, g);
    const ids = K.blade([[2.2, 0, 0.72, 0.72], [L * 0.5, 0, 0.62, 0.62], [L - 1.6, 0, 0.46, 0.46], [L + 0.9, 0, 0, 0]], M, { fuller: 0.12 });
    K.shape(mirror([[1.5, -2.0], [1.3, -3.2], [2.0, -3.5], [2.4, -2.6], [2.5, -0.9], [3.0, 0]]), g);
    K.disc(1.7, 0, 0.75, 1.55, g, { bulge: 0.95 });
    K.gem(1.9, 0, 0.5, K.acc, { bezel: false });
    K.runes(ids, [[3.6, 0], [L - 3, 0]], { r: 0.22, n: 3 });
    K.glint([[L - 0.4, 0], [L * 0.6, 0.4], [2, 3 * o]]);
  },
  // 三日月刀: さきで 広がって そる は・金の 彫り
  scimitar(K, L, W) {
    const g = fitM(W), e = -K.o, M = steelOf(W, 'steel');
    K.grip(-1.8, 1.5, 0.62, '#5a2030', 'wire');
    K.shape(OV([[-1.5, -0.7], [-2.6, -0.95], [-3.5, -0.2], [-3.2, 1.2], [-2.4, 1.6], [-2.5, 0.8], [-1.5, 0.8]], e), g);
    const cu = (t) => -2.1 * t * t, bel = (t) => 1.35 * Math.sin(PI * 0.9 * t);
    const st = N(10, (t) => { const u = 2.0 + (L - 1.9) * t, m = cu(t), a = 0.85 + bel(t) * (t < 0.98 ? 1 : 0), b = 0.8 - 0.25 * t; return t > 0.99 ? [u + 0.4, (m - 0.6) * e, 0, 0] : [u, m * e, e > 0 ? a : b, e > 0 ? b : a]; });
    const ids = K.blade(st, M, { ridge: 0.12 * e, ew: 0.17, sheen: [0.66] });
    const inl = st.slice(1, -2).map(([u, m]) => [u, m + 0.05 * e]);
    K.cut(inl.map(([u, v]) => [u, v + 0.45 * e]), 0.12, -0.36, ids);
    K.shape(mirror([[1.2, -1.9], [0.9, -2.9], [1.7, -3.4], [2.5, -2.8], [2.3, -1.0], [2.9, 0]]), g);
    K.gem(1.95, 0, 0.62);
    K.runes(ids, inl);
    K.fxEdge(ids, st.slice(1, -1).map(([u, m, a, b]) => [u, m + (e > 0 ? a : -b) * 0.72]), 0.16);
    K.glint([[L - 1.6, (cu(0.88) + 0.7) * e], [L * 0.55, 0.9 * e], [L + 0.2, cu(1) * e]]);
  },
  // 大剣: はば広の は・かぎの ある 根もと・紋章の 大つば
  great(K, L, W) {
    const g = fitM(W), M = steelOf(W, 'steel'), dark = W.mk === 'dark';
    hilt(K, 3.6, dark ? '#5a1c2a' : '#3a2c4e', 'leather', g, 1.15, K.acc, 0.64);
    const ids = K.blade([[2.3, 0, 1.3, 1.3], [3.3, 0, 1.35, 1.35], [3.7, 0, 2.7, 2.7], [4.7, 0, 2.15, 2.15], [L * 0.62, 0, 2.05, 2.05], [L - 2.4, 0, 2.0, 2.0], [L + 0.6, 0, 0, 0]], M, { fuller: 0.4, sheen: [0.45, 0.66], ew: 0.18 });
    both((d) => K.cut([[4.8, 1.2 * d], [L - 3, 1.12 * d]], 0.12, -0.34, ids));
    K.shape(mirror([[1.0, -3.0], [0.2, -4.4], [0.9, -5.3], [2.0, -5.0], [2.7, -3.8], [2.4, -1.5], [3.1, 0]]), g);
    both((d) => K.disc(1.1, 4.5 * d, 0.42, 0.42, gem6(K.acc), { ol: 'soft' }));
    K.crest(1.9, 0, 1.05);
    K.runes(ids, [[5, 0], [L - 3, 0]], { r: 0.42 });
    K.fxEdge(ids, [[5, 1.75 * K.lit], [L - 2.6, 1.7 * K.lit]]);
    K.glint([[L - 1.4, 1.2], [L * 0.6, -1.8], [1.4, 4.8]]);
  },
  // 炎の剣: なみうつ は。根もとは 赤、さきは 金の 火
  flame(K, L, W) {
    const hot = W.fx === 'fire' && !W.blade, g = fitM(W), M = hot ? plain(fire()) : steelOf(W, 'steel');
    hilt(K, 2.0, '#7a1c1c', 'wire', g, 0.95, hot ? '#ff5a2a' : K.acc);
    const c = (t) => 0.6 * Math.sin(t * PI * 4.4) * (1 - 0.3 * t), st = N(16, (t) => (t === 1 ? [L + 0.6, c(1), 0, 0] : [2.2 + (L - 2.8) * t, c(t), 1.45 - 0.45 * t, 1.45 - 0.45 * t]));
    const ids = K.blade(st, M, { ew: 0.16 });
    const mid = st.slice(1, -1).map(([u, m]) => [u, m]);
    if (hot) { K.ink(mid, 0.42, glow('#ffd86a'), ids); K.ink(mid.slice(4), 0.2, glow('#fffbe0'), ids); } else K.cut(mid, 0.2, -0.36, ids);
    both((d) => { K.shape(OV([[1.2, 0.8], [0.5, 2.4], [1.2, 4.2], [2.6, 5.2], [2.4, 3.9], [3.8, 4.1], [3.0, 2.8], [4.0, 2.4], [2.8, 1.0]], d), g); });
    K.gem(2.1, 0, 0.85, hot ? '#ff4a2a' : K.acc);
    if (!hot) K.runes(ids, mid.slice(1, -3));
    K.glint([[L - 1, c(0.95)], [L * 0.55, 1.1], [2.4, 4.6]], '#ffd070');
  },
  // 水晶の剣: 面に わかれた すきとおる は。つばも 水晶の むれ
  crystal(K, L, W) {
    const c = W.blade || (W.fx && W.fx !== 'shine' ? FX_COL[W.fx] : W.mk === 'gold' ? '#ffd98a' : '#8fd2ff'), m = crystal(c), g = tone(has(W) || W.mk === 'gold' ? 'gold' : 'silver');
    hilt(K, 1.9, '#26365e', 'cord', g, 0.95, c);
    both((d) => { K.shape(OV([[1.7, 1.0], [2.8, 4.9], [3.3, 2.4], [2.9, 0.9]], d), m, 'bevel', { bw: 0.7 }); K.shape(OV([[1.8, 0.7], [5.0, 3.2], [4.2, 1.4], [2.9, 0.6]], d), m, 'bevel', { bw: 0.6 }); });
    cvBlade();
    function cvBlade() {
      const o1 = [[2.6, -1.0], [4.0, -2.0], [L * 0.66, -1.7], [L - 1.9, -1.35], [L + 0.9, 0.1], [L - 2.8, 1.6], [L * 0.5, 1.85], [3.6, 1.7], [2.6, 1.0]];
      const id = K.shape(o1, m, [0, 0]);
      const li = K.lit, F1 = (l, n) => K.on(id, OV(l, li), m, n);
      F1([[2.6, 1.0], [3.8, 1.9], [L * 0.5, 2.0], [L * 0.44, 0.2], [3.4, 0.1]], [-0.34, -0.5]);
      F1([[L * 0.5, 2.0], [L - 2.6, 1.8], [L + 0.9, 0], [L * 0.44, 0.2]], [-0.5, -0.66]);
      F1([[3.4, 0.1], [L * 0.44, 0.2], [L * 0.6, -0.5], [L * 0.6, -2.2], [3.8, -2.2], [2.6, -1.0]], [0.34, 0.3]);
      F1([[L * 0.6, -0.5], [L + 0.9, 0], [L - 1.9, -1.8], [L * 0.6, -2.2]], [0.1, 0.1]);
      const all = Array.from({ length: 5 }, (_, i) => id + i);
      K.cut(OV([[3.4, 0.1], [L * 0.44, 0.2], [L + 0.6, 0]], li), 0.12, 0.5, all);
      K.cut(OV([[L * 0.44, 0.2], [L * 0.5, 1.8]], li), 0.1, 0.4, all);
      K.cut(OV([[L * 0.44, 0.2], [L * 0.6, -0.5], [L * 0.6, -1.7]], li), 0.1, 0.34, all);
      K.cut(OV([[4.0, 1.25], [L * 0.44, 1.35]], li), 0.2, 0.4, all);
      if (K.st >= 4) { K.ink([[4, 0], [L - 2, 0]], 0.13, glow(mixC(c, '#ffffff', 0.5)), all); K.runes(all, [[4.4, 0], [L - 2.6, 0]], { line: false, col: '#ffffff', n: 3 }); }
    }
    K.shape(mirror([[1.2, -2.0], [1.6, -2.7], [2.5, -2.1], [2.5, -0.9], [3.0, 0]]), g);
    K.gem(2.0, 0, 0.7, c);
    K.glint([[L - 1.2, 0.5], [L * 0.5, 1.2], [3.2, 4]], '#ffffff');
  },
  // 稲妻の剣: いなずまの 形に おれた は
  bolt(K, L, W) {
    const g = fitM(W, 'silver'), y = W.blade || '#ffe46a', M = W.mk === 'gold' ? steelOf({ mk: 'silver' }) : W.blade ? { edge: tone('silver'), core: blade6(W.blade) } : steelOf(W, 'silver');
    hilt(K, 1.9, '#24346e', 'cord', g, 0.95, y);
    const zig = [[2.3, 0, 1.3, 1.3], [L * 0.36, 0.5, 1.5, 1.5], [L * 0.42, 0.9, 1.9, 1.6], [L * 0.46, -0.7, 1.5, 1.7], [L * 0.7, -0.1, 1.35, 1.35], [L * 0.75, 0.4, 1.7, 1.2], [L * 0.79, -0.5, 1.1, 1.3], [L - 1.2, 0, 0.75, 0.75], [L + 0.8, 0.3, 0, 0]];
    const ids = K.blade(zig, M, { ew: 0.17, coreW: 0.42 });
    K.ink(zig.slice(0, -1).map(([u, m]) => [u + 0.6, m]), 0.24, glow(y), ids);
    both((d) => { K.shape(OV([[1.2, 0.7], [1.0, 2.6], [2.6, 3.0], [2.2, 4.0], [4.6, 4.7], [3.2, 3.0], [3.6, 2.4], [2.7, 1.0]], d), g); });
    K.gem(2.0, 0, 0.75, y);
    K.glint([[L - 0.6, 0.2], [L * 0.45, 1.3], [3.8, 4.2]], y);
  },
  // 竜の剣: みねに とげ・ひろげた 竜の つばさの つば・竜の 目
  dragon(K, L, W) {
    const g = fitM(W), d0 = K.o, M = steelOf(W, 'dragon'), wing = W.mk === 'gold' || has(W) ? gloss('#8a2430') : gloss('#2c6a4c');
    hilt(K, 2.0, '#3a2430', 'cord', g, 1.0, K.acc);
    for (let u = 3.6; u < L - 2.2; u += 2.1) K.shape(OV([[u, 0.8], [u + 0.9, 1.5], [u - 0.2, 3.0], [u + 2.2, 1.3], [u + 2.2, 0.8]], d0), M.core || M.edge, 'bevel', { bw: 0.5 });
    const ids = K.blade([[2.3, 0, 1.35, 1.35], [L * 0.5, 0.1 * d0, 1.5, 1.5], [L - 2.6, 0.2 * d0, 1.4, 1.4], [L + 0.7, 0.9 * d0, 0, 0]], M, { fuller: 0.2, sheen: [0.4] });
    both((d) => {
      // 竜の つばさ（まくと ほね）
      const id = K.shape(OV([[2.6, 0.9], [4.0, 2.4], [5.2, 4.8], [3.4, 4.2], [2.9, 5.4], [1.8, 4.1], [0.7, 4.7], [0.9, 2.6], [1.3, 0.8]], d), wing, 'sphere', { cx: 0.7, cy: 0.7 });
      for (const q of [[5.0, 4.6], [2.8, 5.1], [0.8, 4.4]]) K.ink(OV([[2.0, 0.9], q], d), 0.17, g, id);
      K.ink(OV([[2.6, 0.9], [4.0, 2.4], [5.1, 4.6]], d), 0.24, g, id);
    });
    K.shape(mirror([[1.2, -1.2], [2.4, -1.5], [3.6, -0.6], [3.9, 0]]), g);
    K.gem(2.2, 0, 0.72, has(W) ? K.acc : '#e83a2a', { bezel: false });
    K.runes(ids, [[4.4, 0], [L - 3, 0.15 * d0]]);
    K.fxEdge(ids, [[4, -1.0 * d0], [L - 2.6, -0.85 * d0]]);
    K.glint([[L - 1.2, 0.4 * d0], [L * 0.6, -1.2 * d0], [4.8, 4.4]]);
  },
  // 聖剣: 羽を かさねた つばさの つば・白い は・大きな 宝石
  holy(K, L, W) {
    const g = tone('gold'), M = W.mk === 'dark' ? steelOf(W) : W.blade ? steelOf(W) : W.mk === 'gold' ? steelOf(W) : plain(tone('silver')), jewel = W.gemc || (K.st >= 5 ? K.acc : '#3a8aff');
    hilt(K, 2.1, '#24409a', 'wire', g, 1.0, jewel);
    const ids = K.blade([[2.6, 0, 1.15, 1.15], [4.2, 0, 1.75, 1.75], [L * 0.6, 0, 1.5, 1.5], [L - 2.4, 0, 1.5, 1.5], [L + 0.8, 0, 0, 0]], M, { fuller: M.core ? 0 : 0.22, sheen: [0.36, 0.56], ew: 0.17 });
    const wh = W.mk === 'dark' ? metal('dark') : WHITE();
    both((d) => { K.wing(2.0, 0.7, [[0.9, 4.6, 0.66], [2.5, 5.4, 0.72]], d, g, { bend: -0.12 }); K.wing(2.2, 0.7, [[4.2, 4.9, 0.7], [5.0, 3.4, 0.62]], d, wh, { bend: -0.1 }); });
    K.shape(mirror([[1.1, -1.3], [2.6, -1.6], [3.4, -0.8], [4.4, 0]]), g);
    K.gem(2.2, 0, 0.88, jewel, { bezel: false });
    K.runes(ids, [[5.0, 0], [L - 2.6, 0]], { r: 0.38 });
    K.fxEdge(ids, [[4.6, 1.25 * K.lit], [L - 2.6, 1.15 * K.lit]], 0.15);
    K.glint([[L - 1.0, 0.7], [L * 0.6, 1.2], [3.0, 5.2]], '#fff2b0');
  },
  // 刀: 波の 刃もん・ひしがたの つかまき・つばの 形（花・炎・きずなの わ）
  katana(K, L, W) {
    const edgeC = W.edge, g = fitM(W), e = -1, hot = W.hot;
    const wrap = W.wrap || (W.fx === 'dark' ? '#3a1c4a' : W.fx === 'ice' ? '#1e4a7a' : W.mk === 'gold' ? '#8a1c26' : '#2c2a44');
    K.grip(-3.6, 1.5, 0.66, wrap, 'cord');
    K.band(-3.7, 0.78, 0.7, g);
    const base = hot ? plain(fire()) : edgeC ? plain(blade6(edgeC)) : steelOf(W, 'steel');
    const m = edgeC === '#1c1824' || edgeC === '#2a2632' ? plain(darkSteel(edgeC)) : base;
    const b = (t) => 1.55 * t * t, w = 1.08;
    const st = N(8, (t) => (t === 1 ? [L + 0.5, b(1) - 0.35, 0, 0] : [2.0 + (L - 2.4) * t, b(t), w * (1 - 0.14 * t), w * (1 - 0.2 * t)]));
    const ids = K.blade(st, { edge: m.edge, core: null }, { ridge: 0.34, ew: 0.15 });
    // 刃もん（なみ）: は の がわが 白く
    const wavy = N(18, (t) => [2.2 + (L - 3.0) * t, b(t) - (0.18 + 0.2 * Math.sin(t * 30)) * w]), low = N(8, (t) => [2.2 + (L - 2.4) * t, b(t) - w * 0.98]);
    K.on(ids, [...wavy, [L + 0.3, b(1) - 0.4], ...low.reverse()], hot || edgeC || W.blade ? m.edge : tone('silver'), [-0.42, -0.6], { bias: 0.1 });
    if (W.mk === 'gold' && !edgeC && !W.blade) K.ink(N(8, (t) => [3 + (L - 5) * t, b((1 + (L - 5) * t) / L) + 0.62]), 0.16, tone('gold'), ids);
    if (W.mark === 'bolt') K.ink([[3.4, -0.2], [5, 0.6], [6, -0.1], [7.6, 0.8], [8.6, 0.1], [10.2, 1.1], [11.2, 0.6], [L - 1.4, 1.3]], 0.17, glow('#ffffff'), ids);
    K.runes(ids, N(4, (t) => [4 + (L - 6.4) * t, b(0.15 + t * 0.62) + 0.3]), { r: 0.28, line: false });
    K.fxEdge(ids, low.slice(1).reverse().map(([u, v]) => [u, v + 0.24]), 0.15);
    // つば
    if (W.tsuba === 'flame') { const p = []; for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2, r = i % 2 ? 1.5 : 2.5; p.push([1.6 + Math.cos(a + 0.2) * r * 0.62, Math.sin(a + 0.2) * r]); } K.shape(p, fire(), 'bevel', { bw: 0.5 }); } else if (W.tsuba === 'flower') { for (let i = 0; i < 5; i++) { const a = (i / 5) * PI * 2 + 0.3; K.disc(1.6 + Math.cos(a) * 0.75, Math.sin(a) * 1.35, 0.8, 0.95, tone('gold'), { ol: 'soft' }); } } else {
      const p = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * PI * 2, r = 2.15 * (1 + 0.09 * Math.cos(a * 4)); p.push([1.6 + Math.cos(a) * r * 0.5, Math.sin(a) * r]); } // 四つの 花びらの つば
      const id = K.shape(p, g, 'bevel', { bw: 0.5 }); both((d) => K.on(id, [[1.35, 0.85 * d], [1.85, 0.85 * d], [1.85, 1.45 * d], [1.35, 1.45 * d]], BLACK()));
    }
    K.disc(1.7, 0, 0.5, 0.62, W.tsuba === 'flower' ? gem6('#ff6aa8') : has(W) ? gem6(K.acc) : tone('bronze'), { ol: 'soft' });
    void e;
    K.glint([[L - 0.8, b(0.95)], [L * 0.55, -0.3], [L * 0.75, b(0.75) - 0.5]], hot ? '#ff9a5a' : K.gl);
  },
  // 玉の剣: 大きな 玉を つばに だいた 剣
  raijin(K, L, W) {
    const g = tone('gold'), col = W.orb || '#6ac8ff', w = (W.wide || 1.45) + 0.1, M = steelOf(W, 'silver');
    hilt(K, W.wide ? 2.8 : 2.1, '#2e2a5a', 'cord', g, 0.95, col);
    const ids = K.blade([[2.6, 0, w, w], [L * 0.55, 0, w * 0.94, w * 0.94], [L - 2.2, 0, w * 0.88, w * 0.88], [L + 0.6, 0, 0, 0]], M, { fuller: 0.26, sheen: [0.4, 0.6] });
    both((d) => { K.shape(OV([[1.1, 0.8], [1.2, 3.4], [0.3, 4.4], [1.6, 4.9], [2.9, 4.0], [2.7, 2.2], [3.2, 0.9]], d), g); K.cut(OV([[1.9, 1.7], [1.9, 3.8]], d), 0.13, -0.4); });
    K.disc(2.1, 0, 1.75, 1.75, g, { bulge: 0.7 });
    K.orb(2.1, 0, 1.32, col);
    K.ink([[4.2, 0], [5.6, 0.45], [6.4, -0.4], [7.8, 0.4], [8.6, -0.3], [L - 2.6, 0.1]], 0.17, glow(mixC(col, '#ffffff', 0.3)), ids); // いなずまの 彫り
    K.runes(ids, [[5, 0], [L - 3, 0]], { line: false, n: 3 });
    K.glint([[L - 1, 0.7], [L * 0.6, -1.1], [1.4, 4.5]], col);
  },
  // 光の剣: 金の つかから 光の やいば。しんは 白・まわりは 青い 光
  hikari(K, L, W) {
    const g = tone('gold'), c = W.faint ? '#9ab8d0' : '#4aa8ff', cv = K.cv;
    hilt(K, 2.2, '#4a3a7a', 'wire', g, 0.95, c);
    cv.part({ ol: 'none', cast: false });
    const out = (w, a, b) => K.Q(mirror([[a, 0.0], [a + 0.2, w], [L - 2.6, w * 0.92], [b, 0]]));
    if (!W.faint) cv.poly(out(1.85, 2.6, L + 1.2), glow('#58aef8'), { n: [0.9, 0.4] });
    cv.part({ ol: 'soft', lc: W.faint ? '#7a90aa' : '#3a86e0', cast: false });
    cv.poly(out(1.22, 2.6, L + 0.6), glow('#a8dcff'), { n: [0.4, 0.2] }); const id = cv.cur;
    K.on(id, mirror([[2.6, 0.78], [L - 2.8, 0.7], [L - 0.4, 0]]), glow('#ffffff'), [-0.5, -0.6]);
    both((d) => { K.shape(OV([[1.0, 0.7], [1.1, 2.6], [2.4, 3.9], [4.4, 3.6], [3.2, 2.8], [3.0, 1.0]], d), g); K.cut(OV([[1.7, 1.2], [2.5, 3.2]], d), 0.12, -0.38); });
    K.gem(2.0, 0, 0.82, c);
    K.glint([[L - 0.6, 0.4], [L * 0.6, -1.0]], '#c8ecff');
  },
  // きばの 大刀: 大きく ふくらむ は・根もとに 白い 毛皮
  tessaiga(K, L, W) {
    const e = -K.o, pat = W.pat, cv = K.cv;
    K.grip(-3.0, 1.6, 0.68, '#4a4460', 'cord');
    K.band(-3.1, 0.8, 0.7, fitM(W));
    const M = pat === 'diamond' ? plain(crystal(W.blade)) : pat === 'dark' ? plain(darkSteel()) : steelOf(W.blade ? W : { ...W, mk: W.mk === 'gold' ? 'silver' : W.mk }, 'silver');
    const bel = (t) => 1.0 + 1.75 * Math.sin(PI * 0.82 * t), cu = (t) => -1.9 * t * t;
    const st = N(12, (t) => { const u = 2.2 + (L - 1.6) * t; if (t === 1) return [u + 0.4, (cu(1) - 0.9) * e, 0, 0]; const a = bel(t), b = 1.05; return [u, cu(t) * e, e > 0 ? a : b, e > 0 ? b : a]; });
    const ids = K.blade(st, M, { ridge: 0.2 * e, ew: 0.2, sheen: [0.34, 0.56] });
    const ed = st.slice(1, -1).map(([u, m, a, b]) => [u, m + (e > 0 ? a : -b) * 0.62]), mid = st.slice(1, -1).map(([u, m]) => [u, m + 0.1 * e]);
    if (pat === 'dark') { K.ink(ed, 0.24, glow('#b070ff'), ids); for (const i of [2, 5, 8]) K.hi(mid[i][0], mid[i][1], '#d8b0ff'); } else if (pat === 'diamond') { for (let i = 1; i < 9; i += 2) { K.cut([mid[i], [mid[i][0] + 1.1, mid[i][1] + 1.2 * e]], 0.12, 0.5, ids); K.cut([[mid[i][0] + 1.1, mid[i][1] + 1.2 * e], [mid[i][0] + 2.2, mid[i][1] - 0.1 * e]], 0.12, -0.3, ids); } } else if (pat === 'scale') { for (let i = 1; i < 10; i += 1.5) for (const q of i % 3 < 1.5 ? [-0.1, 1.1] : [0.5]) { const j = mid[Math.floor(i)]; K.cut([[j[0] - 0.5, j[1] + (q - 0.55) * e], [j[0] + 0.45, j[1] + q * e], [j[0] - 0.5, j[1] + (q + 0.55) * e]], 0.13, -0.36, ids); } } else if (pat === 'wind') { K.ink(bez(mid[1], [mid[5][0], mid[5][1] + 2.2 * e], mid[9], 8), 0.2, glow('#bfe6ff'), ids); K.ink(bez(mid[3], [mid[6][0], mid[6][1] + 1.0 * e], mid[8], 8), 0.13, glow('#ffffff'), ids); } else K.cut(mid, 0.16, -0.34, ids);
    K.runes(ids, mid.slice(1, -2), { line: false });
    // 毛皮
    const fur = FUR();
    for (const [u, v, r] of [[1.5, -1.7, 0.95], [1.5, 1.7, 0.95], [2.7, -1.3, 0.95], [2.7, 1.3, 0.95], [1.6, 0, 1.1], [3.2, 0, 0.95]]) K.disc(u, v, r, r, fur, { ol: 'soft', bulge: 0.8, seg: 12 });
    for (const [u, v] of [[3.6, 0.7], [3.9, -0.4], [3.2, 1.9], [3.0, -2.0], [0.8, 2.1], [0.8, -2.1]]) K.shape([[u - 0.9, v - 0.45], [u + 0.5, v], [u - 0.9, v + 0.45]], fur, [-0.2, -0.3], { ol: 'none' });
    void cv;
    K.glint([[L - 1, cu(0.93) * e], [L * 0.55, 1.8 * e], [L * 0.7, 1.4 * e]]);
  },
  // 黒い 十字の 大刀: 黒い 鋼の は・金の ふちの 十字の つば
  yoru(K, L, W) {
    const e = -K.o, g = tone('gold');
    K.grip(-3.8, 1.4, 0.68, '#6a1c2a', 'cord');
    K.pommel(-4.3, 0.95, g, K.acc);
    const cu = (t) => -1.35 * t * t;
    const st = N(9, (t) => (t === 1 ? [L + 0.7, (cu(1) - 0.7) * e, 0, 0] : [2.6 + (L - 3) * t, cu(t) * e, e > 0 ? 1.3 + 0.35 * t : 1.05, e > 0 ? 1.05 : 1.3 + 0.35 * t]));
    const ids = K.blade(st, plain(darkSteel()), { ridge: 0.1 * e, ew: 0.22, sheen: [0.3, 0.55], lc: '#000000' });
    K.on(ids, [...st.map(([u, m, a, b]) => [u, m + (e > 0 ? a : -b)]), ...st.map(([u, m, a, b]) => [u, m + (e > 0 ? a : -b) * 0.62]).reverse()], tone('silver'), [-0.3, -0.42]); // みがいた はさき
    K.runes(ids, st.slice(1, -2).map(([u, m]) => [u, m - 0.35 * e]), { col: '#ff5a6a' });
    const id = K.shape(mirror([[1.0, -3.4], [0.6, -4.4], [1.7, -5.6], [2.8, -4.4], [2.4, -3.4], [2.4, -1.1], [3.6, -0.9], [4.4, 0]]), BLACK(), 'bevel', { bw: 0.4 });
    K.ink([[1.7, -4.6], [1.7, 4.6]], 0.2, g, id); K.ink([[1.2, 0], [4.0, 0]], 0.2, g, id);
    both((d) => K.disc(1.7, 4.4 * d, 0.5, 0.5, gem6('#e83848'), { ol: 'soft' }));
    K.gem(1.8, 0, 0.72, '#e83848');
    K.glint([[L - 0.8, cu(0.94) * e], [L * 0.6, 0.9 * e], [1.7, -5]], '#ffb0b8');
  },
  // 竜の つばさの 大剣: 白銀の 広い は・青い 宝石
  dai(K, L, W) {
    const g = tone('gold'), wm = tone('silver');
    hilt(K, 2.2, '#24409a', 'cord', g, 1.05, '#3a8aff');
    const ids = K.blade([[2.8, 0, 1.5, 1.5], [4.4, 0, 2.0, 2.0], [L * 0.6, 0, 1.85, 1.85], [L - 2.4, 0, 1.85, 1.85], [L + 0.7, 0, 0, 0]], plain(metal(W.mk === 'gold' ? 'steel' : W.mk || 'steel')), { fuller: 0.34, sheen: [0.4, 0.58], ew: 0.18 });
    both((d) => K.cut([[4.8, 1.05 * d], [L - 2.8, 0.98 * d]], 0.12, 0.36, ids));
    both((d) => {
      const id = K.shape(OV([[2.9, 1.0], [3.4, 2.6], [2.6, 4.0], [3.2, 5.6], [1.2, 4.6], [0.2, 5.6], [-0.2, 4.0], [-1.4, 4.2], [-0.2, 2.2], [1.3, 0.9]], d), wm, 'bevel', { bw: 0.5 });
      for (const q of [[2.8, 5.0], [0.3, 5.0], [-1.0, 3.9]]) K.cut(OV([[1.8, 1.4], q], d), 0.14, -0.44, [id]);
      K.ink(OV([[2.6, 1.2], [3.0, 2.6], [2.3, 4.0], [2.9, 5.2]], d), 0.16, g, id);
    });
    K.shape(mirror([[1.1, -1.4], [2.9, -1.8], [4.2, -0.7], [4.9, 0]]), g);
    K.gem(2.3, 0, 1.05, '#2a7aff', { bezel: false });
    K.runes(ids, [[5.6, 0], [L - 3, 0]], { r: 0.4 });
    K.glint([[L - 1.2, 0.9], [L * 0.6, 1.5], [2.8, 5]]);
  },
  // 竜の 頭の 剣: 竜の 口から やいば
  shinma(K, L, W) {
    const g = tone('gold');
    hilt(K, 2.6, '#7a1c2a', 'wire', g, 1.0, K.acc);
    const ids = K.blade([[3.6, 0, 1.4, 1.4], [L * 0.55, 0, 1.42, 1.42], [L - 2.2, 0, 1.35, 1.35], [L + 0.7, 0, 0, 0]], steelOf({ ...W, mk: W.mk === 'gold' ? 'silver' : W.mk }, 'silver'), { fuller: 0.26, sheen: [0.4, 0.6] });
    both((d) => { K.shape(OV([[2.0, 1.4], [0.9, 2.7], [-0.6, 3.6], [-2.0, 5.4], [0.6, 4.6], [2.2, 3.2], [2.8, 1.8]], d), g); K.cut(OV([[1.9, 2.2], [0.2, 3.7]], d), 0.13, -0.42); K.shape(OV([[2.8, 1.6], [2.6, 3.2], [3.8, 2.0]], d), g); });
    const h = K.shape(mirror([[1.0, -1.3], [1.7, -2.3], [3.0, -2.3], [4.2, -1.9], [5.4, -2.0], [5.0, -1.2], [4.4, -0.7], [4.6, 0]]), g, 'bevel', { bw: 0.6 });
    both((d) => { K.cut(OV([[3.0, 1.1], [4.8, 1.5]], d), 0.13, -0.5, [h]); K.disc(2.9, 1.25 * d, 0.46, 0.4, gem6('#ff3a2a'), { ol: 'soft' }); });
    K.cut([[1.6, 0], [4.2, 0]], 0.14, -0.4, [h]);
    K.gem(2.0, 0, 0.5, K.acc, { bezel: false });
    K.runes(ids, [[5.6, 0], [L - 3, 0]]);
    K.glint([[L - 1.1, 0.8], [L * 0.6, 1.1], [-1.2, 4.8]]);
  },
  // 鳥の つばさの 剣: 青い つか・赤い 石・鳥の むねの 紋章
  roto(K, L, W) {
    const g = tone('gold');
    hilt(K, 2.2, '#1e3cae', 'cord', g, 1.05, '#e8202a');
    const ids = K.blade([[3.0, 0, 1.3, 1.3], [4.4, 0, 1.65, 1.65], [L * 0.6, 0, 1.5, 1.5], [L - 2.3, 0, 1.45, 1.45], [L + 0.7, 0, 0, 0]], W.ryu ? { edge: tone('silver'), core: metal('ryuma') } : plain(metal(W.mk === 'gold' ? 'steel' : 'silver')), { fuller: 0.26, sheen: [0.4, 0.6] });
    both((d) => K.wing(2.0, 0.8, W.ryu ? [[0.4, 4.6, 0.9], [2.2, 5.6, 0.86], [4.4, 5.0, 0.8]] : [[0.2, 3.9, 0.62], [1.4, 5.2, 0.7], [2.9, 5.5, 0.72], [4.2, 4.4, 0.62]], d, g, { bend: -0.1 }));
    K.shape(mirror([[1.0, -1.3], [2.8, -1.7], [3.8, -0.9], [5.4, 0]]), g);
    K.cut([[3.4, 0], [5.0, 0]], 0.13, -0.4);
    K.gem(2.2, 0, 0.92, '#e8202a', { bezel: false });
    K.runes(ids, [[6, 0], [L - 2.8, 0]]);
    K.glint([[L - 1.1, 0.8], [L * 0.6, 1.2], [1.8, 5.2]]);
  },
  // 天空の剣: 白銀の つばさ・緑の 光の すじ
  tenku(K, L, W) {
    const wm = tone('silver'), g = tone('gold');
    hilt(K, 2.2, '#1e6a58', 'wire', g, 1.0, '#3ad890');
    const ids = K.blade([[2.8, 0, 1.2, 1.2], [4.4, 0, 1.72, 1.72], [L * 0.6, 0, 1.5, 1.5], [L - 2.4, 0, 1.45, 1.45], [L + 0.8, 0, 0, 0]], plain(blade6('#d4f2e6')), { sheen: [0.4, 0.6], ew: 0.17 });
    K.ink([[4.4, 0], [L - 2, 0]], 0.36, glow('#3ae08a'), ids); K.ink([[4.8, 0], [L - 2.6, 0]], 0.14, glow('#e8fff4'), ids);
    both((d) => {
      const id = K.shape(OV([[1.2, 0.9], [0.9, 3.0], [2.4, 5.4], [3.2, 4.1], [4.8, 5.0], [4.6, 3.3], [6.2, 3.2], [4.4, 1.9], [3.2, 0.9]], d), wm, 'bevel', { bw: 0.5 });
      for (const q of [[2.4, 4.8], [4.5, 4.5], [5.6, 3.0]]) K.ink(OV([[2.0, 1.4], q], d), 0.14, glow('#5af0a0'), id);
    });
    K.shape(mirror([[1.1, -1.3], [2.7, -1.6], [3.7, -0.8], [4.6, 0]]), g);
    K.gem(2.2, 0, 0.92, '#22c878', { bezel: false });
    K.glint([[L - 1, 0.7], [L * 0.6, 1.2], [4.4, 4.6]], '#a8ffd0');
  },
  // サーベル: 手を つつむ 金の つば・少し そる 細い は
  saber(K, L, W) {
    const o = K.o, e = -o, g = metal(W.guard || 'gold');
    K.grip(-2.6, 1.6, 0.64, '#241e30', 'wire');
    K.pommel(-3.0, 0.8, g, has(W) ? K.acc : null);
    const c = (t) => 0.95 * t * t, st = N(8, (t) => (t === 1 ? [L + 0.8, c(1.1) * e, 0, 0] : [2.2 + (L - 2.8) * t, c(t) * e, 0.82 - 0.2 * t, 0.82 - 0.2 * t]));
    const ids = K.blade(st, steelOf({ ...W, mk: W.mk === 'gold' ? 'silver' : W.mk }, 'silver'), { ridge: 0.2 * e, fuller: 0.13, sheen: [0.5] });
    const cup = K.shape(OV([[2.6, -1.9], [2.9, 0.4], [2.4, 2.2], [1.3, 3.4], [-0.6, 3.7], [-2.2, 2.9], [-3.0, 1.0], [-2.3, 1.2], [-1.5, 2.2], [-0.2, 2.7], [0.9, 2.3], [1.5, 1.0], [1.4, -1.9]], o), g, 'bevel', { bw: 0.5 });
    K.cut(OV([[2.3, -1.4], [2.3, 1.0], [1.2, 2.8], [-0.6, 3.2], [-2.0, 2.4]], o), 0.12, -0.4, [cup]);
    K.disc(2.0, -2.2 * o, 0.6, 0.6, g, { ol: 'soft' });
    K.gem(2.1, 0, 0.5, K.acc, { bezel: false });
    K.runes(ids, st.slice(1, -2).map(([u, m]) => [u, m]), { r: 0.22, n: 3 });
    K.glint([[L - 0.4, c(1) * e], [L * 0.6, 0.6 * e], [-0.4, 3.4 * o]]);
  },
  // 封印の 木刀: 白い ぬのと お札
  bokken(K, L, W) {
    const wd = matte('#c08a50'), band = WHITE(), sw = (W.f || 0) ? -0.35 : 0.35;
    K.grip(-3.2, 1.4, 0.68, '#e8e4da', 'leather');
    K.disc(1.6, 0, 0.7, 1.6, BLACK());
    const ids = K.blade(N(6, (t) => [2 + (L - 1.8) * t, 0.7 * t * t, 1.15 - (t === 1 ? 1.1 : 0.15 * t), 1.15 - (t === 1 ? 1.1 : 0.15 * t)]), plain(wd));
    K.cut([[3, 0.4], [L - 1, 0.9]], 0.12, -0.34, ids);
    for (let u = 2.8; u < L - 2.4; u += 1.8) { const q = K.on(ids, [[u, -2.2], [u + 0.8, -2.2], [u + 1.4, 2.4], [u + 0.6, 2.4]], band, [-0.3, -0.4], { ol: 'soft' }); K.cut([[u + 0.4, -2.2], [u + 1.0, 2.4]], 0.1, -0.3, [q]); }
    for (const [u, v, len] of [[2.4, -0.8, 3.0], [L * 0.62, 0.8, 2.5]]) { const [x, y] = K.at(u, v), cv = K.cv; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly([[x - 0.6, y + 0.6], [x + 0.6, y + 0.6], [x + 0.6 + sw, y + len], [x - 0.6 + sw, y + len]], cloth6('#fbf0d0'), { cx: 0.4 }); cv.part({ ol: 'none', cast: false, clip: id }); cv.stroke([[x, y + 1.1], [x + sw * 0.7, y + len - 0.5]], 0.17, cloth6('#c8302a'), { n: [0, -0.2] }); }
    K.glint([[L - 1.4, 0.6]]);
  },
};

export const FINE_SWORDS = SW;
export { N, OV, both, has, fire, plain, steelOf, hilt, metalRamp };

