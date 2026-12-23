// こまかい 小物（手に もつ せんす・電車・本・マイク・おたま…）と、手の しるし（右うでの こて・黒い 手ぶくろ）
//   hasFineProp(kind) / fineProp(cv, P, A, B)   hasFineMarks(B) / fineMarks(cv, A, P, B)
import { bez, lerp, arc, trim, tone, gem6, cloth6, gold, silver, leather, dark6, satin6, white6, glow6, sx, ball, starPts, glint, mark } from './hero-fine-wear-kit.js';

const PROP = {
  sensu(cv, x, y, d) {
    // ひらいた おうぎ（金の ふち・日の しるし・ほね）
    const cx = x + d * 0.2, cy = y - 0.2, R = 4.3, fan = arc(cx, cy, R * sx, R, -158, -22, 16);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[cx, cy], ...fan], white6('#fffaf0', '#a08cb0'), { cx: 0.7, cy: 0.3 });
    cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([...arc(cx, cy, R * sx, R, -158, -22, 14), ...arc(cx, cy, R * 0.8 * sx, R * 0.8, -22, -158, 14)], gold(), { cx: 0.8, cy: 0.3 });
    cv.part({ ol: 'none', clip: id, cast: false }); ball(cv, cx, cy - R * 0.56, 0.95, cloth6('#d8242c'), { bulge: 0.4 });
    for (let i = 1; i < 8; i++) { const a = ((-158 + (136 * i) / 8) * Math.PI) / 180; const p = [[cx + Math.cos(a) * 0.9 * sx, cy + Math.sin(a) * 0.9], [cx + Math.cos(a) * R * sx, cy + Math.sin(a) * R]]; cv.crease(p, 0.13, -0.38, { parts: [id] }); }
    cv.part({ ol: 'line' }); cv.poly([[cx - 0.7, cy - 1.0], [cx + 0.7, cy - 1.0], [cx + 0.25, cy + 0.6], [cx - 0.25, cy + 0.6]], tone('leather'), { n: 'bevel', bw: 0.2 });
    cv.part({ ol: 'line' }); ball(cv, cx, cy, 0.42, gold());
  },
  train41a(cv, x, y, d) {
    // 赤い 電車の もけい（白い おび・まど・ライト）
    const a = x + d * 0.7, b = y - 1.9, Q = (l) => l.map(([u, v]) => [a + d * u, b + v]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-3.3, -1.5], [2.3, -1.6], [3.3, -0.7], [3.5, 1.3], [-3.3, 1.3]]), cloth6('#d8202c'), { cx: 0.6, cy: 0.6 });
    cv.part({ ol: 'none', clip: id }); cv.poly(Q([[-4, 0.25], [4, 0.25], [4, 0.75], [-4, 0.75]]), white6(), { n: [0, -0.2] });
    for (const u of [-2.6, -1.2, 0.2]) { cv.part({ ol: 'soft', clip: id }); cv.poly(Q([[u, -0.95], [u + 0.95, -0.95], [u + 0.95, -0.1], [u, -0.1]]), gem6('#7ac8f4'), { n: [-0.3, -0.4] }); }
    cv.part({ ol: 'soft', clip: id }); cv.poly(Q([[1.9, -1.1], [2.8, -0.7], [3.1, 0.0], [1.9, 0.0]]), dark6('#22305a'), { n: [-0.2, -0.3] });
    trim(cv, Q([[-3.4, -1.3], [2.3, -1.4]]), id, silver(), 0.18);
    cv.part({ ol: 'none', cast: false }); ball(cv, a + d * 3.1, b + 0.5, 0.36, glow6('#fff2a0'));
    for (const u of [-2.2, 1.8]) { cv.part({ ol: 'line' }); ball(cv, a + d * u, b + 1.5, 0.6, silver()); }
  },
  ball41a(cv, x, y, d) {
    const a = x + d * 0.6, b = y - 1.9;
    cv.part({ ol: 'line' });
    const id = cv.cur;
    ball(cv, a, b, 1.75, white6('#fffdf6', '#9a92bc'));
    for (const s of [-1, 1]) { const c = bez([a + s * 1.0, b - 1.4], [a + s * 0.25, b], [a + s * 1.0, b + 1.4], 6); trim(cv, c, id, cloth6('#d8202c'), 0.13); for (let i = 1; i < 6; i++) trim(cv, [[c[i][0] - 0.25, c[i][1] - 0.12], [c[i][0] + 0.25, c[i][1] + 0.12]], id, cloth6('#d8202c'), 0.1); }
    glint(cv, a - 0.6, b - 0.8, 1);
  },
  book33(cv, x, y, d) {
    const a = x + d * 0.8, b = y - 1.0, Q = (l) => l.map(([u, v]) => [a + d * u, b + v]);
    cv.part({ ol: 'line' }); cv.poly(Q([[-1.6, -2.1], [1.7, -2.3], [1.9, 1.8], [-1.4, 2.0]]), white6(), { n: [0.2, 0.2] });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-1.9, -2.2], [1.3, -2.4], [1.5, 1.7], [-1.7, 1.9]]), cloth6('#24407e'), { n: 'bevel', bw: 0.4, bs: 0.5 });
    trim(cv, Q([[-1.5, -1.9], [1.0, -2.05], [1.15, 1.4], [-1.35, 1.55], [-1.5, -1.9]]), id, gold(), 0.13);
    mark(cv, a - d * 0.2, b - 0.3, 0.9, 'star', gold(), { ol: 'none' });
    cv.part({ ol: 'none' }); cv.stroke(Q([[0.6, 1.7], [0.7, 2.9]]), 0.2, cloth6('#d8303a'), { n: [0, -0.2] });
  },
  mic66b(cv, x, y, d, B) {
    const pink = B.micC === 'pink', h = pink ? cloth6('#ff6ab4') : dark6('#2a2c48');
    cv.part({ ol: 'line' });
    const id = cv.cur, e = [x + d * 1.0, y - 2.7];
    cv.cap(x - d * 0.4, y + 1.3, 0.42, e[0], e[1], 0.66, h);
    cv.crease([[x - d * 0.5, y + 1.0], [e[0] - 0.2, e[1]]], 0.14, 0.5, { parts: [id] });
    cv.part({ ol: 'line' }); ball(cv, x + d * 1.35, y - 3.9, 1.45, silver());
    const g = cv.cur;
    for (const q of [-0.7, 0, 0.7]) { cv.crease([[x + d * 1.35 + q - 0.6, y - 5.2], [x + d * 1.35 + q + 0.6, y - 2.6]], 0.1, -0.36, { parts: [g] }); cv.crease([[x + d * 1.35 + q + 0.6, y - 5.2], [x + d * 1.35 + q - 0.6, y - 2.6]], 0.1, -0.36, { parts: [g] }); }
    cv.part({ ol: 'line' }); cv.stroke([[x + d * 1.2 - 1.05, y - 3.0], [x + d * 1.2 + 1.05, y - 3.0]], 0.3, gold(), { n: [-0.1, -0.4] });
    glint(cv, x + d * 1.35 - 0.5, y - 4.6, 1);
  },
  ladle66b(cv, x, y, d) {
    const m = silver();
    cv.part({ ol: 'line' }); cv.stroke(bez([x - d * 0.6, y + 2.6], [x + d * 0.6, y - 1.0], [x + d * 1.2, y - 4.0], 7), 0.32, m, { lw: 0.8 });
    cv.part({ ol: 'line' }); cv.stroke([[x - d * 0.7, y + 2.9], [x - d * 0.4, y + 1.6]], 0.46, gold(), { lw: 0.8 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.ell(x + d * 2.1, y - 4.8, 1.75, 1.6, m, { bulge: 0.9 });
    cv.part({ ol: 'soft', clip: id }); cv.ell(x + d * 2.1, y - 5.1, 1.4, 0.75, tone('steel'), { n: [0.3, 0.45] });
    glint(cv, x + d * 1.5, y - 4.4, 1);
  },
  scroll(cv, x, y, d) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.cap(x - d * 0.7, y - 3.4, 0.95, x + d * 0.4, y + 1.7, 0.95, white6('#fff6de', '#a08a70'));
    cv.part({ ol: 'soft', clip: id }); cv.cap(x - d * 0.32, y - 1.5, 1.05, x - d * 0.14, y - 0.6, 1.05, cloth6('#c8202c'), { cap: false });
    for (const [u, v] of [[-0.82, -4.2], [0.52, 2.4]]) { cv.part({ ol: 'line' }); cv.ell(x + d * u, y + v, 0.85, 0.5, gold(), { bulge: 0.9 }); }
    cv.part({ ol: 'line' }); ball(cv, x - d * 0.22, y - 1.05, 0.66, gem6('#e8303a'));
  },
  stick33(cv, x, y, d) {
    // 金の にぎりの つえ
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.stroke([[x + d * 0.1, y - 1.6], [x + d * 0.9, y + 8.6]], 0.4, satin6('#1c1826'), { lw: 0.9 });
    cv.crease([[x - 0.1, y - 1], [x + d * 0.8 - 0.15, y + 8]], 0.13, 0.5, { parts: [id] });
    cv.part({ ol: 'line' }); cv.stroke([[x + d * 0.8, y + 7.6], [x + d * 0.9, y + 8.8]], 0.46, gold(), { lw: 0.8 });
    cv.part({ ol: 'line' }); ball(cv, x, y - 2.5, 1.15, gold());
    cv.part({ ol: 'line' }); ball(cv, x, y - 2.6, 0.6, gem6('#e8303a'));
    glint(cv, x - 0.4, y - 3.1, 1);
  },
  watch33(cv, x, y, d) {
    // 大きな 金の 懐中時計
    cv.part({ ol: 'none' }); cv.stroke(bez([x, y + 0.2], [x + d * 1.6, y + 0.6], [x + d * 1.4, y - 1.2], 6), 0.17, gold(), { n: [-0.1, -0.4] });
    const a = x + d * 1.4, b = y - 2.6;
    cv.part({ ol: 'line' }); ball(cv, a, b, 1.95, gold(), { bulge: 0.6 });
    cv.part({ ol: 'line' }); ball(cv, a, b, 1.42, white6('#fffdf6', '#8a90c0'), { bulge: 0.3 });
    cv.part({ ol: 'none', cast: false }); cv.stroke([[a, b], [a, b - 1.05]], 0.15, dark6('#1c1a2a'), { n: [0, 0] }); cv.stroke([[a, b], [a + 0.65, b + 0.3]], 0.15, cloth6('#c8202c'), { n: [0, 0] });
    glint(cv, a - 0.8, b - 1.1, 1);
  },
  cardgun33(cv, x, y, d) {
    // カードを とばす 銀の つつ（トランプの 星）
    const Q = (l) => l.map(([u, v]) => [x + d * u, y + v]);
    cv.part({ ol: 'line' }); cv.poly(Q([[-0.6, 0.8], [0.6, 0.6], [0.9, -1.2], [-0.4, -1.2]]), dark6('#2a3258'), { cx: 0.6 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-0.9, -2.7], [3.4, -2.9], [3.5, -1.3], [-0.8, -1.0]]), silver(), { cx: 0.5, cy: 0.7 });
    trim(cv, Q([[-1, -1.9], [3.5, -2.1]]), id, gold(), 0.15);
    cv.part({ ol: 'line' }); cv.poly(Q([[3.1, -4.4], [5.0, -4.0], [4.6, -0.5], [2.8, -0.9]]), white6(), { n: 'bevel', bw: 0.25, bs: 0.4 });
    cv.part({ ol: 'none' }); cv.poly(starPts(x + d * 3.9, y - 2.5, 0.8), cloth6('#d8303a'), { n: [0, 0] });
  },
  card(cv, x, y, d) {
    const Q = (l) => l.map(([u, v]) => [x + d * u, y + v]);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-0.9, -2.9], [2.8, -3.5], [3.1, -1.1], [-0.6, -0.4]]), satin6('#1c1826'), { n: 'bevel', bw: 0.3, bs: 0.6 });
    trim(cv, Q([[-0.7, -2.6], [2.6, -3.15], [2.85, -1.25], [-0.45, -0.7], [-0.7, -2.6]]), id, gold(), 0.15);
    cv.part({ ol: 'soft' }); cv.poly(Q([[-0.2, -2.3], [0.7, -2.45], [0.8, -1.7], [-0.1, -1.55]]), gold(), { n: 'bevel', bw: 0.2 });
    glint(cv, x + d * 2.2, y - 2.9, 2, '#ffe9a0');
  },
  medbox(cv, x, y, d) {
    const a = x + d * 0.7, b = y - 1.0, g = glow6('#5af0ff');
    cv.part({ ol: 'line' }); cv.stroke(bez([a - 0.8, b - 1.4], [a, b - 2.7], [a + 0.8, b - 1.4], 6), 0.24, silver(), { lw: 0.8 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[a - 1.9, b - 1.5], [a + 1.9, b - 1.5], [a + 1.95, b + 1.6], [a - 1.95, b + 1.6]], white6('#f8fdff', '#6a90c0'), { n: 'bevel', bw: 0.5, bs: 0.6 });
    trim(cv, [[a - 2, b - 0.8], [a + 2, b - 0.8]], id, g, 0.14);
    cv.part({ ol: 'none', cast: false }); cv.poly([[a - 0.3, b - 0.5], [a + 0.3, b - 0.5], [a + 0.3, b + 0.1], [a + 0.9, b + 0.1], [a + 0.9, b + 0.7], [a + 0.3, b + 0.7], [a + 0.3, b + 1.3], [a - 0.3, b + 1.3], [a - 0.3, b + 0.7], [a - 0.9, b + 0.7], [a - 0.9, b + 0.1], [a - 0.3, b + 0.1]], glow6('#1ec88a'), { n: [0, 0] });
  },
  cucumber(cv, x, y, d) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.stroke(bez([x - d * 0.6, y + 1.8], [x + d * 0.9, y - 1.0], [x + d * 0.8, y - 4.2], 8), 0.78, cloth6('#2e9a34'), { lw: 0.95 });
    for (const q of [-0.3, 0.25]) cv.crease(bez([x - d * 0.6 + q, y + 1.8], [x + d * 0.9 + q, y - 1.0], [x + d * 0.8 + q, y - 4.2], 6), 0.12, q < 0 ? 0.46 : -0.36, { parts: [id] });
    cv.part({ ol: 'line' }); cv.poly(starPts(x + d * 0.8, y - 4.8, 0.9), cloth6('#ffd23a'), { n: 'bevel', bw: 0.3 });
  },
  glass79(cv, x, y, d) {
    // 大きな 金の 虫めがね
    const a = x + d * 2.7, b = y - 5.0, e = [x + d * 1.3, y - 2.7];
    cv.part({ ol: 'line' });
    const h = cv.cur;
    cv.cap(x - d * 0.4, y + 1.6, 0.56, e[0], e[1], 0.5, tone('leather'));
    for (const t of [0.2, 0.75]) { const p = lerp([x - d * 0.4, y + 1.6], e, t); trim(cv, [[p[0] - 0.9, p[1] - d * 0.3], [p[0] + 0.9, p[1] + d * 0.3]], h, gold(), 0.2); }
    cv.part({ ol: 'line' }); ball(cv, a, b, 2.9, gold(), { bulge: 0.7 });
    cv.part({ ol: 'line' });
    const g = cv.cur;
    ball(cv, a, b, 2.2, gem6('#8ad8ff'), { bulge: 0.75 });
    cv.glaze(a - 0.6, b - 0.8, 0.9, 0.5, '#ffffff', 0.85, { parts: [g], rot: -0.5 }); cv.glaze(a + 0.8, b + 1.0, 0.55, 0.3, '#ffffff', 0.5, { parts: [g], rot: -0.5 });
    glint(cv, a + d * 1.6, b - 1.9, 2, '#fff6b0');
  },
};
export const hasFineProp = (kind) => !!PROP[kind];
export function fineProp(cv, P, A, B) {
  const [x, y] = A.hand;
  PROP[B.prop](cv, x, y, P.side ? P.facing : A.s || 1, B);
}

// ───────────── カードマンの 顔の カード（つやの ある 板・金の IC・星の しるし） ─────────────
export function cardFace(cv, H, view, lv) {
  const Q = (l) => l.map(([u, v]) => [H.X(u), H.y + v]), fr = satin6('#1a1622'), rim = lv > 2 ? gold() : lv > 1 ? silver() : white6(), m = cloth6('#e0182e');
  if (view === 'back') { for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke(Q([[s * 8.4, 0.9], [s * 7.0, 1.2]]), 0.36, fr, { lw: 0.8 }); } return; }
  const side = view === 'side', R = H.rx;
  cv.part({ ol: 'line' });
  if (side) cv.stroke(Q([[R - 2.0, 1.0], [-0.6, 0.6], [-1.8, 1.0]]), 0.42, fr, { lw: 0.8 }); else for (const s of [-1, 1]) cv.stroke(Q([[s * 4.6, 1.0], [s * 7.3, 0.8]]), 0.42, fr, { lw: 0.8 });
  cv.part({ ol: 'line' });
  const o = side ? [[R - 2.8, -1.1], [R + 0.8, -1.4], [R + 1.4, 1.2], [R + 0.8, 3.9], [R - 2.8, 3.8]] : [[-4.8, -1.0], [0, -1.5], [4.8, -1.0], [5.1, 1.4], [4.8, 3.7], [0, 4.1], [-4.8, 3.7], [-5.1, 1.4]];
  cv.poly(Q(o), rim, { n: 'bevel', bw: 0.4, bs: 0.7 });
  const cu = side ? R - 0.8 : 0;
  cv.part({ ol: 'soft' });
  const id = cv.cur;
  cv.poly(Q(o.map(([u, v]) => [cu + (u - cu) * 0.9, 1.35 + (v - 1.35) * 0.84])), m, { n: 'row', cx: 0.85, cy: 0.35 });
  const Z = side ? 0.42 : 1, at = (u, v) => [cu + u * Z, v];
  cv.part({ ol: 'soft', clip: id }); cv.poly(Q([at(-3.6, -0.1), at(-1.7, -0.25), at(-1.7, 1.25), at(-3.6, 1.35)]), gold(), { n: 'bevel', bw: 0.3 });
  const st = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.72 : 1.6; st.push(at(1.7 + Math.cos(a) * r, 0.75 + Math.sin(a) * r)); }
  cv.part({ ol: 'soft', clip: id }); cv.poly(Q(st), lv > 2 ? gold() : white6(), { n: 'bevel', bw: 0.35 });
  cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Q([at(-3.8, 2.7), at(3.8, 2.7)]), 0.22, white6(), { n: [-0.1, -0.2] });
  for (const [u, w, a] of [[-0.6, 0.55, 0.4], [0.5, 0.22, 0.3]]) cv.glaze(H.X(cu + u * Z), H.y + 1.2, w * Z, 2.6, '#ffffff', a, { parts: [id], rot: 0.5 });
}

// ───────────── 手の しるし ─────────────
export const hasFineMarks = (B) => !!B && (!!B.kote85 || !!B.hand83) && !B.kote86 && !B.hand79;
export function fineMarks(cv, A, P, B) {
  const z = P.fem ? 0.89 : 1, s = P.side ? P.facing : A.s || 1;
  if (B.kote85 && A.right && A.el && A.wr) {
    // こて（あかがねの いた 3まい・金の ふち・ほのおの 石）と 手ぶくろ
    const m = B.kote85 === 'ryu' ? cloth6('#a8281c') : cloth6('#8a2a1c'), g = gold();
    const at = (t) => lerp(A.el, A.wr, t);
    for (const [a, b, r] of [[0.1, 0.5, 1.78], [0.42, 0.82, 1.66], [0.74, 1.1, 1.56]]) {
      const p = at(a), q = at(b);
      cv.part({ ol: 'line' });
      const id = cv.cur;
      cv.cap(p[0], p[1], r * z, q[0], q[1], r * 0.94 * z, m, { cap: false });
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
      trim(cv, [[p[0] - (dy / l) * 2, p[1] + (dx / l) * 2], [p[0] + (dy / l) * 2, p[1] - (dx / l) * 2]], id, g, 0.22);
    }
    cv.part({ ol: 'line' });
    const h = cv.cur;
    cv.ell(A.hand[0], A.hand[1], 1.42 * z, 1.5 * z, dark6('#3a1a1c'), { bulge: 0.85 });
    trim(cv, [[A.hand[0] - 1.5, A.hand[1] - 0.6], [A.hand[0] + 1.5, A.hand[1] - 0.6]], h, g, 0.2);
    const c = at(0.52);
    cv.part({ ol: 'line' }); ball(cv, c[0] + (P.side ? 0 : s * 0.3), c[1], 0.82, g);
    cv.part({ ol: 'soft' }); ball(cv, c[0] + (P.side ? 0 : s * 0.3), c[1], 0.52, gem6('#ff8a2a'));
    glint(cv, c[0] + (P.side ? 0 : s * 0.3) - 0.2, c[1] - 0.25, 0);
  }
  if (B.hand83 && !A.right) {
    const oni = B.hand83 === 'oni', [x, y] = A.hand;
    if (oni && A.wr) { const a = lerp(A.el, A.wr, 0.5); cv.part({ ol: 'line' }); const c = cv.cur; cv.cap(a[0], a[1], 1.7 * z, A.wr[0], A.wr[1], 1.55 * z, dark6('#2a1c30', '#c08ae8'), { cap: false }); trim(cv, [[a[0] - 2, a[1] + 0.2], [a[0] + 2, a[1] + 0.2]], c, gold(), 0.2); }
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.ell(x, y, (oni ? 1.62 : 1.42) * z, (oni ? 1.66 : 1.5) * z, dark6('#1c1824', oni ? '#c08ae8' : '#8fa2ee'), { bulge: 0.88 });
    for (const d of [-0.55, 0.05, 0.65]) cv.crease([[x + d, y + 0.5], [x + d, y + 1.5]], 0.13, -0.4, { parts: [id] });
    if (oni) {
      // ひかる ひびと 小さな つめ
      cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[x - 1.1, y - 0.7], [x - 0.3, y - 0.1], [x + 0.3, y - 0.5], [x + 1.1, y + 0.3]], 0.17, glow6('#ff4a2a'), { n: [0, 0] });
      for (const d of [-0.8, 0.0, 0.8]) { cv.part({ ol: 'line' }); cv.poly([[x + d - 0.3, y + 1.2], [x + d + 0.3, y + 1.2], [x + d, y + 2.2]], cloth6('#e8482c'), { n: 'bevel', bw: 0.2 }); }
    }
  }
}
void leather;
