// こまかい ぼうし・ヘルメット・はちまき・額当て・ヘッドホン（hero-fine.js から kind ごとに。あたまの まわりの 大きさは 今の 絵と おなじ）
//   G: hero-gear.js の headOf（kind・c・band・line…）  x: 職業ごとの かざり（hero-fine-wear.js の STYLE の hat）
import { bez, arc, trim, tone, gem6, cloth6, gold, silver, leather, dark6, satin6, white6, glow6, fab, mixC, lumOf } from './hero-fine-wear-kit.js';
import { fineMat } from './hero-fine-canvas.js';
import { mixI, hex, ramp } from './hero-raster.js';

const memo = new Map();
const once = (k, f) => { let v = memo.get(k); if (v === undefined) { v = f(); memo.set(k, v); } return v; };
// つやの ある かたい もの（ヘルメット）
const shell = (c) => once('s' + c, () => {
  if (lumOf(c) > 216) return fineMat({ r: ['#4c5684', '#8a96c2', '#c0cae6', '#e4eaf8', '#fbfcff', '#ffffff'], th: [-0.34, 0.0, 0.34, 0.64, 0.86], spec: 0.965, sc: '#ffffff', ln: '#2a2e54' });
  const r = ramp(c, 5, { light: 1.15 });
  return fineMat({ r: [mixC(r[0], '#140c26', 0.35), r[0], r[1], r[2], r[3], mixC(r[4], '#ffffff', 0.4)], th: [-0.34, 0.0, 0.36, 0.66, 0.88], spec: 0.968, sc: '#ffffff', ln: mixC(r[0], '#140c26', 0.55) });
});
const S = (H) => (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
const sph = (H, side, v = -4.4) => ({ n: 'sphere', sph: [H.X(side ? 0.2 : -0.8), H.y + v, H.rx * 1.3, H.ry * 1.25], cx: 0.96 });
const star = (u, v, r, sx = 1, q = 0.46, n = 5) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, k = i % 2 ? r * q : r; o.push([u + Math.cos(a) * k * sx, v + Math.sin(a) * k]); } return o; };
const GLYPH = {
  star: (u, v, r, sx) => [star(u, v, r, sx)],
  sun: (u, v, r, sx) => [star(u, v, r, sx, 0.66, 10)],
  flame: (u, v, r, sx) => [[[0, -1], [0.4, -0.4], [0.75, -0.3], [0.8, 0.4], [0.35, 0.95], [-0.35, 0.95], [-0.8, 0.4], [-0.55, -0.2], [-0.3, -0.5]].map(([a, b]) => [u + a * r * sx, v + b * r])],
  leaf: (u, v, r, sx) => [0, 72, 144, 216, 288].map((d) => { const a = ((d - 90) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[0.12, 0], [0.5, -0.38], [0.98, -0.14], [0.84, 0], [0.98, 0.14], [0.5, 0.38]].map(([p, q]) => [u + (p * c - q * s) * r * sx, v + (p * s + q * c) * r]); }),
  bolt: (u, v, r, sx) => [[[0.3, -1], [-0.62, 0.14], [-0.06, 0.14], [-0.34, 1], [0.64, -0.24], [0.1, -0.24], [0.52, -1]].map(([a, b]) => [u + a * r * sx, v + b * r])],
  fan: (u, v, r, sx) => [0, 90, 180, 270].map((d) => { const a = ((d - 60) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[0.1, -0.05], [0.42, -0.5], [0.86, -0.42], [0.98, 0.02], [0.6, 0.16]].map(([p, q]) => [u + (p * c - q * s) * r * sx, v + (p * s + q * c) * r]); }),
};
function glyph(cv, H, k, u, v, r, m, sx = 1, ol = 'soft') {
  let i = 0;
  for (const p of GLYPH[k](u, v, r, sx)) { cv.part({ ol, cast: ol !== 'none' }); cv.poly(S(H)(p), Array.isArray(m) ? m[i++ % m.length] : m, { n: 'bevel', bw: 0.35, bs: 0.8 }); }
}
function medal(cv, H, k, u, v, r, sx, m = gold(), in_ = null, gm = null) {
  cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, r * sx, r, m, { bulge: 0.7 });
  if (in_) { cv.part({ ol: 'soft' }); cv.ell(H.X(u), H.y + v, r * 0.72 * sx, r * 0.72, in_, { bulge: 0.5 }); }
  glyph(cv, H, k, u, v, r * 0.62, gm || m, sx, in_ ? 'none' : 'soft');
}
const gleam = (cv, H, id, u, v, rx, ry, a = 0.7, rot = -0.4) => { cv.glaze(H.X(u), H.y + v, rx, ry, '#ffffff', a, { parts: [id], rot }); };

// ── はちまき・額当て ──
function band(cv, H, view, m, tm, o = {}) {
  const Q = S(H), side = view === 'side', t = o.t || -3.7, b = o.b || -1.7;
  const tails = side || view === 'back';
  if (tails) {
    const x = side ? -7.7 : 0;
    for (const L of side ? [[[x, -2.7], [x - 2.5, -2.5], [x - 4.0, 0.9], 0.76], [[x, -2.4], [x - 1.5, 0.6], [x - 2.5, 4.0], 0.72]] : [[[x, -2.6], [x - 1.6, 0.2], [x - 2.8, 4.0], 0.8], [[x, -2.6], [x + 1.4, 0.6], [x + 2.2, 5.0], 0.78]]) {
      const p = bez(L[0], L[1], L[2], 6), n = p.length - 1, l = [], r = [];
      p.forEach(([u, v], i) => { const q = p[Math.min(n, i + 1)], a = p[Math.max(0, i - 1)], dx = q[0] - a[0], dy = q[1] - a[1], k = Math.hypot(dx, dy) || 1, w = L[3] * (0.62 + 0.5 * (i / n)); l.push([u - (dy / k) * w, v + (dx / k) * w]); r.push([u + (dy / k) * w, v - (dx / k) * w]); });
      cv.part({ ol: 'line' });
      const id = cv.cur;
      cv.poly(Q([...l, ...r.reverse()]), m, { cx: 0.7, cy: 0.4 });
      cv.crease(Q(p.slice(1)), 0.13, -0.36, { parts: [id] });
      if (tm) trim(cv, Q([l[n - 1].map((q, i) => (q + l[n][i]) / 2), r[1] ? r[1].map((q, i) => (q + r[0][i]) / 2) : r[0]]), id, tm, 0.28);
    }
  }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (side) cv.poly(Q([[7.05, t + 0.1], [6.85, b - 0.1], [-7.9, b + 0.4], [-7.9, t + 0.6]]), m, { cx: 0.7, cy: 0.6 });
  else cv.poly(Q([[-8.15, t], ...arc(0, t + 1.4, 8.15, 1.4, 190, 350, 10), [8.15, t], [8.25, b], ...arc(0, b + 1.2, 8.25, 1.4, 350, 190, 10), [-8.25, b]]), m, { cx: 0.85, cy: 0.5 });
  const line = (dv, d) => cv.crease(Q(side ? [[6.8, (t + b) / 2 + dv], [-7.8, (t + b) / 2 + 0.5 + dv]] : arc(0, (t + b) / 2 + 1.35 + dv, 8.2, 1.4, 192, 348, 10)), 0.14, d, { parts: [id] });
  line(-0.1, -0.36); line(0.16, 0.24);
  if (tm) { trim(cv, Q(side ? [[7, t + 0.3], [-7.9, t + 0.8]] : arc(0, t + 1.62, 8.15, 1.4, 190, 350, 12)), id, tm, 0.15); trim(cv, Q(side ? [[7, b - 0.32], [-7.9, b + 0.2]] : arc(0, b + 0.98, 8.25, 1.4, 190, 350, 12)), id, tm, 0.15); }
  if (tails) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? -7.8 : 0), H.y - 2.3, side ? 0.8 : 1.15, 1.0, m, { bulge: 0.85 }); }
  return id;
}
const HAT = {
  headband(cv, H, view, G, x) {
    band(cv, H, view, cloth6(G.c || '#d9534f'), x.trim ? gold() : null);
    if (x.mark && view !== 'back') medal(cv, H, x.mark, view === 'side' ? 6.1 : 0, view === 'side' ? -2.9 : -3.3, 1.35, view === 'side' ? 0.55 : 1, gold(), cloth6(x.markC || '#c8202c'));
  },
  hitai26(cv, H, view, G, x) {
    // 額当て: ぬのの おび ＋ ほりの ある 金ぞくの いた（この ゲームの しるし）
    band(cv, H, view, fab(G.c || '#26304e'), x.trim ? gold() : null, { t: -4.4, b: -1.8 });
    if (view === 'back') return;
    const side = view === 'side', Q = S(H), pm = x.plate === 'gold' ? gold() : silver();
    const pts = side ? [[7.45, -4.7], [7.3, -1.9], [3.2, -1.6], [3.0, -4.5]] : [[-3.9, -4.9], [0, -5.7], [3.9, -4.9], [3.7, -2.0], [0, -1.5], [-3.7, -2.0]];
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q(pts), pm, { n: 'bevel', bw: 0.5, bs: 0.85 });
    gleam(cv, H, id, side ? 4.4 : -2.4, -4.2, 1.1, 0.45, 0.6);
    for (const [u, v] of side ? [[3.7, -4.0], [3.8, -2.2]] : [[-3.1, -4.3], [3.1, -4.3], [-3.0, -2.5], [3.0, -2.5]]) { cv.part({ ol: 'none' }); cv.ell(H.X(u), H.y + v, 0.28, 0.3, gold(), { bulge: 0.9 }); }
    glyph(cv, H, x.mark || 'star', side ? 5.7 : 0, -3.35, 1.3, x.markC ? cloth6(x.markC) : gold(), side ? 0.62 : 1, 'line');
  },
  // ── ヘルメットと 光る バイザー ──
  arhelmet(cv, H, view, G, x) {
    const Q = S(H), side = view === 'side', back = view === 'back', m = shell(G.c || '#f8f8f6');
    const two = x.two, ln = glow6(two ? '#ff7a2a' : G.line || '#28ccff'), ln2 = two ? glow6('#3ac0ff') : ln, navy = dark6('#22305a');
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.4, -2.3], ...arc(-0.6, -1.8, 8.0, 8.3, -18, -190, 18), [-8.6, -1.9]]), m, sph(H, true));
    else cv.poly(Q([[-8.35, -1.9], ...arc(0, -1.8, 8.2, 8.4, 180, 360, 20), [8.35, -1.9]]), m, sph(H, false));
    // まんなかの 高い すじ（こんの いた）・よこの 通気口
    if (side) {
      cv.part({ ol: 'soft', clip: id });
      const r = cv.cur;
      cv.poly(Q([...arc(-0.6, -1.8, 8.4, 8.8, -28, -168, 14), ...arc(-0.6, -1.8, 7.2, 7.2, -168, -28, 14)]), navy, { cx: 0.7, cy: 0.5 });
      trim(cv, Q(arc(-0.6, -1.8, 7.2, 7.25, -168, -28, 14)), r, ln, 0.17);
      for (const u of [-1.6, 0, 1.6]) { cv.part({ ol: 'soft', clip: id }); cv.poly(Q([[u - 0.5, -6.6], [u + 0.4, -6.6], [u + 0.2, -5.4], [u - 0.7, -5.4]]), navy, { n: [0.2, 0.3] }); }
    } else {
      cv.part({ ol: 'soft', clip: id });
      const r = cv.cur;
      cv.poly(Q([[-1.7, -11], [1.7, -11], [2.2, -1.8], [-2.2, -1.8]]), navy, { cx: 0.6, cy: 0.3 });
      for (const s of [-1, 1]) trim(cv, Q([[s * 1.6, -11], [s * 2.05, -1.8]]), r, s < 0 ? ln : ln2, 0.19);
      for (const s of [-1, 1]) for (const v of [-6.9, -5.7]) { cv.part({ ol: 'soft', clip: id }); cv.poly(Q([[s * 4.0, v], [s * 5.6, v + 0.35], [s * 5.7, v + 0.9], [s * 4.0, v + 0.55]]), navy, { n: [0.2, 0.3] }); }
    }
    // よこの ひかる 線
    cv.part({ ol: 'none', clip: id, cast: false });
    if (side) cv.stroke(Q([[7.2, -3.4], [3.0, -4.2], [-2.0, -4.3], [-9.0, -3.4]]), 0.26, H.facing > 0 ? ln : ln2, { n: [0, 0] });
    else for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(Q([[s * 8.8, -3.2], [s * 5.6, -3.9], [s * 2.2, -4.2]]), 0.26, s < 0 ? ln : ln2, { n: [0, 0] }); }
    gleam(cv, H, id, side ? -2.6 : -4.4, -7.4, 1.9, 0.85, 0.85, side ? 0 : -0.7);
    // つば
    cv.part({ ol: 'line' });
    const br = cv.cur;
    if (side) cv.poly(Q([[5.4, -2.9], [8.6, -3.0], [10.6, -2.1], [10.3, -1.3], [-8.7, -1.3], [-8.9, -2.5]]), m, { cx: 0.6, cy: 0.7 });
    else cv.poly(Q([[-8.8, -2.6], [0, -3.1], [8.8, -2.6], [9.3, -1.6], [8.6, -1.0], [0, -1.3], [-8.6, -1.0], [-9.3, -1.6]]), m, { cx: 0.85, cy: 0.7 });
    trim(cv, Q(side ? [[10.6, -1.35], [-8.9, -1.4]] : [[-9.2, -1.2], [0, -1.5], [9.2, -1.2]]), br, navy, 0.22);
    if (!back) {
      // ひたいの ライト（まんなかが 光る）
      const u = side ? 5.2 : 0, sx = side ? 0.6 : 1;
      cv.part({ ol: 'line' });
      cv.ell(H.X(u), H.y - 5.5, 1.75 * sx, 1.7, silver(), { bulge: 0.75 });
      cv.part({ ol: 'line' });
      cv.ell(H.X(u), H.y - 5.5, 1.2 * sx, 1.15, dark6('#1a2244'), { bulge: 0.4 });
      glyph(cv, H, 'fan', u, -5.5, 1.05, two ? [glow6('#ff8a3a'), glow6('#4ac8ff')] : [glow6('#bff4ff')], sx, 'none');
      visor(cv, H, view, two);
    }
  },
  // 作業の ヘルメット（白・線・しるし。バイザーと ライトの ない 形）
  hardhat(cv, H, view, G) {
    const Q = S(H), side = view === 'side', m = shell(G.c || '#f8f8f6'), ln = G.stripe ? gold() : G.line ? cloth6(G.line) : silver();
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.4, -2.3], ...arc(-0.6, -1.8, 8.0, 8.3, -18, -190, 18), [-8.6, -1.9]]), m, sph(H, true));
    else cv.poly(Q([[-8.35, -1.9], ...arc(0, -1.8, 8.2, 8.4, 180, 360, 20), [8.35, -1.9]]), m, sph(H, false));
    const ridge = side ? [arc(-0.6, -1.8, 7.2, 7.3, -36, -160, 14)] : [[[-1.5, -10.4], [-2.1, -2]], [[1.5, -10.4], [2.1, -2]]];
    for (const l of ridge) { const p = Q(l); cv.crease(p, 0.18, -0.4, { parts: [id] }); cv.crease(p.map(([a, b]) => [a - 0.4, b - (side ? 0.4 : 0)]), 0.16, 0.3, { parts: [id] }); }
    trim(cv, Q(side ? [[7.2, -3.6], [3.0, -4.6], [-2.0, -4.8], [-9.0, -3.8]] : [[-8.8, -3.5], [-4.2, -4.5], [0, -4.8], [4.2, -4.5], [8.8, -3.5]]), id, ln, 0.34);
    gleam(cv, H, id, side ? -2.6 : -4.4, -7.4, 1.9, 0.85, 0.85, side ? 0 : -0.7);
    cv.part({ ol: 'line' });
    const br = cv.cur;
    if (side) cv.poly(Q([[5.4, -2.9], [8.6, -3.0], [10.6, -2.1], [10.3, -1.3], [-8.7, -1.3], [-8.9, -2.5]]), m, { cx: 0.6, cy: 0.7 });
    else cv.poly(Q([[-8.8, -2.6], [0, -3.1], [8.8, -2.6], [9.3, -1.6], [8.6, -1.0], [0, -1.3], [-8.6, -1.0], [-9.3, -1.6]]), m, { cx: 0.85, cy: 0.7 });
    trim(cv, Q(side ? [[10.6, -1.4], [-8.9, -1.45]] : [[-9.2, -1.2], [0, -1.5], [9.2, -1.2]]), br, ln, 0.18);
    if (view === 'back') return;
    const u = side ? 4.8 : 0, q = side ? 0.62 : 1;
    if (G.badge) { cv.part({ ol: 'line' }); cv.poly(Q([[-1.6, -8.0], [0, -8.4], [1.6, -8.0], [1.5, -6.2], [0, -5.0], [-1.5, -6.2]].map(([a, b]) => [u + a * q, b])), gold(), { n: 'bevel', bw: 0.5 }); glyph(cv, H, 'star', u, -6.9, 1.0, gold(), q); } else if (G.mark === 'diamond') {
      cv.part({ ol: 'line' }); cv.poly(Q([[0, -9.0], [1.7, -6.8], [0, -4.6], [-1.7, -6.8]].map(([a, b]) => [u + a * q, b])), silver(), { n: 'bevel', bw: 0.4 });
      cv.part({ ol: 'soft' }); cv.poly(Q([[0, -8.2], [1.1, -6.8], [0, -5.4], [-1.1, -6.8]].map(([a, b]) => [u + a * q, b])), gem6(G.markC || '#3a9ae0'), { n: 'bevel', bw: 0.5 });
    } else { cv.part({ ol: 'soft' }); cv.poly(Q([[-0.6, -8.4], [0.6, -8.4], [0.6, -7.2], [1.8, -7.2], [1.8, -6.0], [0.6, -6.0], [0.6, -4.9], [-0.6, -4.9], [-0.6, -6.0], [-1.8, -6.0], [-1.8, -7.2], [-0.6, -7.2]].map(([a, b]) => [u + a * q, b])), cloth6(G.cross || '#2aa04a'), { n: [-0.2, -0.3] }); }
  },
  visor(cv, H, view, G) {
    const Q = S(H), side = view === 'side', c = G.c || '#2a62c8', bm = cloth6(mixC(c, '#ffffff', 0.12)), m = shell(c);
    if (!G.big) return false;
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.9, -4.2], [6.8, -2.3], [-7.8, -1.8], [-7.9, -3.7]]), bm, { cx: 0.7, cy: 0.5 });
    else cv.poly(Q([[-8.2, -4.2], ...arc(0, -2.7, 8.2, 1.4, 190, 350, 10), [8.2, -4.2], [8.3, -2.3], ...arc(0, -1.1, 8.3, 1.4, 350, 190, 10), [-8.3, -2.3]]), bm, { cx: 0.85, cy: 0.4 });
    trim(cv, Q(side ? [[7, -3.9], [-8, -3.4]] : arc(0, -2.45, 8.2, 1.4, 188, 352, 12)), id, gold(), 0.2);
    trim(cv, Q(side ? [[7, -2.6], [-8, -2.1]] : arc(0, -1.35, 8.3, 1.4, 188, 352, 12)), id, gold(), 0.2);
    if (view === 'back') { cv.part({ ol: 'line' }); cv.poly(Q([[-1.4, -3.9], [1.4, -3.9], [1.2, -2.3], [-1.2, -2.3]]), gold(), { n: 'bevel', bw: 0.4 }); return; }
    cv.part({ ol: 'line' });
    const b = cv.cur;
    if (side) { cv.poly(Q([[5.6, -3.9], [9.4, -3.6], [11.8, -2.1], [11.4, -0.8], [5.4, -1.7]]), m, { cx: 0.6, cy: 0.8 }); trim(cv, Q([[11.7, -1.0], [5.3, -1.95]]), b, gold(), 0.26); gleam(cv, H, b, 8.0, -2.9, 1.7, 0.34, 0.85, H.facing * 0.2); } else {
      cv.poly(Q([[-7.6, -3.0], [-3.6, -3.5], [3.6, -3.5], [7.6, -3.0], [9.7, -1.5], [6.0, -0.2], [0, 0.15], [-6.0, -0.2], [-9.7, -1.5]]), m, { cx: 0.8, cy: 0.8 });
      trim(cv, Q([[-9.6, -1.35], [-6.0, -0.35], [0, 0.0], [6.0, -0.35], [9.6, -1.35]]), b, gold(), 0.28);
      gleam(cv, H, b, -4.2, -2.1, 2.7, 0.5, 0.85, 0.06); gleam(cv, H, b, 4.6, -1.7, 1.2, 0.34, 0.5, 0);
      glyph(cv, H, 'star', 0, -3.9, 1.5, gold(), 1, 'line');
    }
  },
  // ── 帽子（中おれ・シルクハット） ──
  fedora26(cv, H, view, G, x) { brim(cv, H, view, G, 'fedora', x); },
  silk33(cv, H, view, G, x) { brim(cv, H, view, G, 'silk', x); },
  crown43j(cv, H, view, G) {
    const Q = S(H), side = view === 'side', w = side ? 4.2 : 4.9;
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-w, -6.0], [-w - 0.5, -10.2], [-w * 0.52, -8.4], [0, -11.6], [w * 0.52, -8.4], [w + 0.5, -10.2], [w, -6.0], [0, -5.5]]), gold(), { n: 'bevel', bw: 0.6, bs: 0.7 });
    trim(cv, Q([[-w - 0.2, -6.7], [0, -6.2], [w + 0.2, -6.7]]), id, gold(), 0.26);
    for (const [u, v, c] of [[-w - 0.4, -10.2, 0], [0, -11.6, 0], [w + 0.4, -10.2, 0]]) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, 0.55, 0.6, gold(), { bulge: 0.95 }); void c; }
    if (view === 'back') return;
    for (const [u, v, c, r] of side ? [[1.4, -7.6, G.gemc, 0.8]] : [[0, -7.9, G.gemc, 1.0], [-2.9, -7.4, G.gem2, 0.62], [2.9, -7.4, G.gem2, 0.62]]) { cv.part({ ol: 'line' }); const g = cv.cur; cv.ell(H.X(u), H.y + v, r * 0.9, r, gem6(c || '#3a6ae8'), { bulge: 1 }); gleam(cv, H, g, u - 0.25, v - 0.35, 0.3, 0.25, 0.9, 0); }
  },
  // ── 制帽（たかく そった 前・金の かざり） ──
  conductor(cv, H, view, G, x) {
    const Q = S(H), side = view === 'side', back = view === 'back', c = G.c || '#1f2f5a', m = fab(c), bm = G.band ? gold() : gold();
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.7, -3.6], [8.6, -9.4], [5.4, -10.6], [-1.6, -9.6], [-8.6, -8.2], [-9.4, -6.6], [-8.2, -3.2]]), m, { n: 'sphere', sph: [H.X(0), H.y - 7.6, 9.6, 6.4], cx: 0.9 });
    else cv.poly(Q([[-8.1, -3.2], [-9.7, -7.0], [-8.4, -9.0], [-4.0, back ? -9.2 : -10.4], [0, back ? -9.4 : -11.0], [4.0, back ? -9.2 : -10.4], [8.4, -9.0], [9.7, -7.0], [8.1, -3.2]]), m, { n: 'sphere', sph: [H.X(-1.0), H.y - 7.6, 10.4, 6.6], cx: 0.9 });
    // うえの まるい ふち（パイピング）と しわ
    trim(cv, Q(side ? [[8.4, -8.8], [2.0, -8.4], [-9.2, -6.9]] : [[-9.6, -7.0], [-4.6, -8.2], [0, -8.6], [4.6, -8.2], [9.6, -7.0]]), id, gold(), 0.17);
    cv.crease(Q(side ? [[5.4, -8.4], [4.6, -5]] : [[-5.0, -8.0], [-4.4, -5]]), 0.2, -0.36, { parts: [id] });
    if (!side) cv.crease(Q([[5.0, -8.0], [4.4, -5]]), 0.2, -0.36, { parts: [id] });
    // おび（黒の つや ＋ 金の 2本線）
    cv.part({ ol: 'line' });
    const b = cv.cur;
    if (side) cv.poly(Q([[6.9, -5.4], [6.7, -2.9], [-8.2, -2.5], [-8.5, -5.0]]), satin6('#1a1622'), { cx: 0.7, cy: 0.5 });
    else cv.poly(Q([[-8.4, -5.2], [0, -5.7], [8.4, -5.2], [8.3, -2.7], [0, -3.1], [-8.3, -2.7]]), satin6('#1a1622'), { cx: 0.85, cy: 0.5 });
    for (const d of [0.4, 2.0]) trim(cv, Q(side ? [[7, -5.4 + d], [-8.6, -5.0 + d]] : [[-8.5, -5.2 + d], [0, -5.7 + d], [8.5, -5.2 + d]]), b, bm, 0.26);
    if (back) return;
    // つば（エナメル・金の ふち）
    cv.part({ ol: 'line' });
    const p = cv.cur;
    if (side) cv.poly(Q([[5.8, -3.3], [9.0, -3.0], [11.0, -1.3], [9.8, -0.9], [5.6, -2.0]]), satin6('#14101c'), { cx: 0.6, cy: 0.8 });
    else cv.poly(Q([[-7.2, -3.2], [0, -3.7], [7.2, -3.2], [8.3, -1.4], [4.8, -0.6], [0, -0.35], [-4.8, -0.6], [-8.3, -1.4]]), satin6('#14101c'), { cx: 0.8, cy: 0.85 });
    trim(cv, Q(side ? [[10.8, -1.1], [5.6, -2.2]] : [[-8.2, -1.3], [-4.8, -0.75], [0, -0.5], [4.8, -0.75], [8.2, -1.3]]), p, gold(), 0.2);
    gleam(cv, H, p, side ? 7.6 : -3.4, -2.2, side ? 1.2 : 2.2, 0.34, 0.7, 0);
    const u = side ? 6.6 : 0, sx = side ? 0.6 : 1;
    // 金の はねの かざりと 星
    if (!side) for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const w = cv.cur; cv.poly(Q([[s * 1.0, -6.4], [s * 2.6, -7.6], [s * 4.6, -8.0], [s * 4.0, -7.2], [s * 4.4, -6.8], [s * 3.4, -6.4], [s * 3.6, -5.9], [s * 1.2, -5.6]]), gold(), { n: 'bevel', bw: 0.4 }); void w; }
    medal(cv, H, x.mark || 'star', u, -6.6, 1.7, sx, gold(), cloth6(x.markC || '#c8202c'));
  },
  // ── 野球帽 ──
  bbcap(cv, H, view, G, x) {
    const Q = S(H), side = view === 'side', back = view === 'back', m = cloth6(G.c || '#2a3a8a'), tm = x.trim === 'white' ? white6() : gold();
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.4, -2.3], ...arc(-0.6, -1.4, 8.0, 8.2, -20, -186, 16), [-8.4, -1.2], [-4.0, -1.8]]), m, sph(H, true));
    else cv.poly(Q([[-8.2, -1.2], ...arc(0, -1.4, 8.2, 8.3, 180, 360, 18), [8.2, -1.2], [5.0, -2.2], [0, -2.6], [-5.0, -2.2]]), m, sph(H, false));
    // 6まいの はぎあわせ・うえの ボタン
    for (const l of side ? [[[-0.8, -9.6], [3.2, -7.4], [4.4, -2.6]], [[-0.8, -9.6], [-3.6, -7.0], [-4.6, -1.8]]] : [[[0, -9.6], [-3.8, -7.4], [-4.8, -2.2]], [[0, -9.6], [3.8, -7.4], [4.8, -2.2]]]) { const p = Q(bez(...l, 6)); cv.crease(p, 0.15, -0.46, { parts: [id] }); cv.crease(p.map(([a, b]) => [a - 0.36, b]), 0.13, 0.26, { parts: [id] }); }
    cv.part({ ol: 'soft' }); cv.ell(H.X(side ? -0.8 : 0), H.y - 9.6, 0.8, 0.5, tm, { bulge: 0.9 });
    gleam(cv, H, id, side ? -3.0 : -4.6, -7.0, 1.4, 0.6, 0.35, -0.6);
    if (back) { cv.part({ ol: 'line' }); cv.poly(Q([[-2.6, -1.6], ...arc(0, -1.6, 2.6, 2.4, 180, 360, 8), [2.6, -1.6]]), dark6('#1c1826'), { n: [0, 0.3] }); trim(cv, Q([[-8, -1.6], [8, -1.6]]), id, tm, 0.18); return; }
    // つば（ぬいめ）
    cv.part({ ol: 'line' });
    const b = cv.cur;
    if (side) cv.poly(Q([[5.2, -3.0], [9.0, -2.9], [11.2, -1.7], [10.8, -0.9], [5.0, -1.4]]), m, { cx: 0.6, cy: 0.8 });
    else cv.poly(Q([[-6.9, -2.7], [0, -3.5], [6.9, -2.7], [8.0, -1.1], [4.4, -0.5], [0, -0.35], [-4.4, -0.5], [-8.0, -1.1]]), m, { cx: 0.8, cy: 0.85 });
    trim(cv, Q(side ? [[11, -1.1], [5, -1.65]] : [[-7.9, -1.1], [-4.4, -0.65], [0, -0.5], [4.4, -0.65], [7.9, -1.1]]), b, tm, 0.2);
    cv.crease(Q(side ? [[5.4, -2.3], [10.2, -1.7]] : [[-6.6, -1.8], [0, -2.3], [6.6, -1.8]]), 0.12, -0.36, { parts: [b] });
    const u = side ? 4.6 : 0, sx = side ? 0.62 : 1;
    if (x.panel) { cv.part({ ol: 'soft', clip: id }); cv.poly(Q(side ? [[7.6, -2.6], [7.0, -7.6], [3.6, -8.0], [3.0, -2.6]] : [[-3.9, -2.6], [-3.0, -8.0], [0, -8.8], [3.0, -8.0], [3.9, -2.6]]), white6(), { cx: 0.6, cy: 0.4 }); }
    glyph(cv, H, x.mark || 'star', u, -5.6, 2.0, x.markC ? cloth6(x.markC) : gold(), sx, 'line');
  },
  // ── コック帽（ひだの ある つつ・もこもこ・金の おび・5つの 星） ──
  toque(cv, H, view, G, x) {
    if ((G.h || 0) < 2) return false;
    const Q = S(H), side = view === 'side', m = white6('#fffdf6', '#9a92bc'), cx = side ? -0.6 : 0;
    cv.part({ ol: 'line' });
    const t = cv.cur;
    if (side) cv.poly(Q([[6.7, -2.3], [6.2, -8.0], [-7.4, -8.0], [-7.6, -2.0]]), m, { cx: 0.85, cy: 0.2 });
    else cv.poly(Q([[-7.0, -1.9], [0, -2.4], [7.0, -1.9], [7.3, -8.0], [-7.3, -8.0]]), m, { cx: 0.86, cy: 0.2 });
    for (let u = -6; u <= 6; u += 1.5) { const p = Q([[cx + u, -7.6], [cx + u * 0.97, -4.2]]); cv.crease(p, 0.15, -0.34, { parts: [t] }); cv.crease(p.map(([a, b]) => [a - 0.32, b]), 0.12, 0.2, { parts: [t] }); }
    cv.part({ ol: 'soft', clip: t });
    const g = cv.cur;
    cv.poly(Q([[-8.4, -4.0], [0, -4.4], [8.4, -4.0], [8.4, -2.5], [0, -2.9], [-8.4, -2.5]]), x.bandC ? cloth6(x.bandC) : gold(), { cx: 0.85, cy: 0.5 });
    for (const d of [0.15, 1.35]) trim(cv, Q([[-8.4, -4.0 + d], [0, -4.4 + d], [8.4, -4.0 + d]]), g, gold(), 0.18);
    // もこもこ（うしろの だん → まえの だん）
    for (const [u, v, a, b] of side ? [[-5.4, -9.6, 3.6, 3.0], [4.2, -9.6, 3.4, 2.9], [-0.6, -10.8, 4.6, 3.2], [-3.0, -8.9, 3.6, 2.5], [2.2, -8.9, 3.4, 2.4]] : [[-6.2, -9.4, 3.4, 2.9], [6.2, -9.4, 3.4, 2.9], [-2.8, -11.0, 3.9, 3.0], [2.8, -11.0, 3.9, 3.0], [-3.9, -8.9, 3.3, 2.4], [3.9, -8.9, 3.3, 2.4], [0, -9.2, 3.6, 2.7]]) {
      cv.part({ ol: 'soft', lc: '#8a84ac' });
      cv.ell(H.X(u), H.y + v, a, b, m, { bulge: 0.75, bias: 0.05 });
    }
    if (view === 'back') return;
    for (const [i, u] of (side ? [2.2, 5.0] : x.stars === 3 ? [-3.2, 0, 3.2] : [-5.0, -2.5, 0, 2.5, 5.0]).entries()) { cv.part({ ol: 'line' }); cv.poly(Q(star(u, side ? -5.8 : -5.9 - (2 - Math.abs(i - 2)) * 0.25, 1.15, side ? 0.7 : 0.95)), gold(), { n: 'bevel', bw: 0.3 }); }
  },
  // ── 消防の ヘルメット ──
  firehelmet(cv, H, view, G, x) {
    const Q = S(H), side = view === 'side', back = view === 'back', m = shell(G.c || '#e8c04a'), fl = dark6('#1e2a5a');
    cv.part({ ol: 'line' });
    const f = cv.cur;
    if (side) cv.poly(Q([[-1.4, -2.6], [-8.8, -2.6], [-10.6, 4.2], [-8.0, 5.6], [-5.6, 5.0], [-2.4, 2.8]]), fl, { cx: 0.7 });
    else if (back) cv.poly(Q([[-8.6, -2.6], [8.6, -2.6], [9.8, 4.4], [5, 5.6], [0, 5.2], [-5, 5.6], [-9.8, 4.4]]), fl, { cx: 0.8 });
    else cv.poly(Q([[-8.6, -2.6], [8.6, -2.6], [10.4, 3.6], [8.4, 4.6], [7.1, 3.6], [6.8, -0.6], [-6.8, -0.6], [-7.1, 3.6], [-8.4, 4.6], [-10.4, 3.6]]), fl, { cx: 0.7 });
    trim(cv, Q(side ? [[-2.2, 1.6], [-10.2, 2.4]] : [[-10.6, 2.0], [0, 2.4], [10.6, 2.0]]), f, cloth6('#ffe23a'), 0.42);
    trim(cv, Q(side ? [[-2.2, 1.6], [-10.2, 2.4]] : [[-10.6, 2.0], [0, 2.4], [10.6, 2.0]]), f, silver(), 0.18);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.5, -2.3], ...arc(-0.6, -1.8, 8.0, 8.4, -18, -190, 18), [-8.6, -2.0]]), m, sph(H, true));
    else cv.poly(Q([[-8.4, -1.9], ...arc(0, -1.8, 8.2, 8.4, 180, 360, 20), [8.4, -1.9]]), m, sph(H, false));
    // とさか（あかい いた）
    cv.part({ ol: 'line' });
    const c = cv.cur;
    if (side) cv.poly(Q([...arc(-0.6, -1.8, 9.0, 9.8, -34, -160, 14), ...arc(-0.6, -1.8, 7.4, 7.6, -160, -34, 14)]), cloth6('#d8202c'), { cx: 0.8, cy: 0.7 });
    else cv.poly(Q([[-1.0, -10.9], [0, -11.6], [1.0, -10.9], [1.3, -4], [-1.3, -4]]), cloth6('#d8202c'), { cx: 0.8, cy: 0.2 });
    trim(cv, Q(side ? arc(-0.6, -1.8, 7.5, 7.75, -160, -34, 14) : [[0, -11.4], [0, -4]]), c, gold(), 0.2);
    gleam(cv, H, id, side ? -3.4 : -4.6, -6.6, 1.7, 0.8, 0.8, side ? -0.3 : -0.7);
    if (back) return;
    // バイザー（すきとおった 板を 上げた ところ）と つば
    cv.part({ ol: 'line' });
    const b = cv.cur;
    if (side) cv.poly(Q([[5.8, -3.6], [9.2, -3.4], [10.9, -2.0], [10.4, -1.2], [5.6, -1.7]]), m, { cx: 0.6, cy: 0.8 });
    else cv.poly(Q([[-7.4, -3.0], [0, -3.8], [7.4, -3.0], [8.5, -1.4], [4.4, -0.8], [0, -0.7], [-4.4, -0.8], [-8.5, -1.4]]), m, { cx: 0.8, cy: 0.85 });
    trim(cv, Q(side ? [[10.8, -1.5], [5.6, -2.0]] : [[-8.4, -1.4], [-4.4, -0.95], [0, -0.85], [4.4, -0.95], [8.4, -1.4]]), b, cloth6('#d8202c'), 0.22);
    medal(cv, H, 'flame', side ? 5.3 : 0, -5.7, 2.0, side ? 0.6 : 1, gold(), cloth6('#d8202c'), cloth6('#ffd23a'));
    void x;
  },
  // ── ヘッドセット・ゲーミング ヘッドホン ──
  headset(cv, H, view, G, x) { phones(cv, H, view, shell(G.c || '#2a2a36'), gold(), glow6('#7ae4ff'), glow6('#7ae4ff'), 1.0, silver(), x.low); },
  gameset(cv, H, view, G, x) { phones(cv, H, view, G.c && lumOf(G.c) > 200 ? shell(G.c) : shell(G.c || '#1c1c26'), gold(), glow6(G.neon === '#ffffff' ? '#ffb03a' : G.neon || '#ff48d8'), glow6(G.neon2 || G.neon || '#38e8ff'), 1.3, dark6('#26223a'), x.low); },
  // ── ふくめん（黒い カードの 男） ──
  cowl(cv, H, view, G, x) {
    if (!x.cowl) return false;
    const Q = S(H), side = view === 'side', back = view === 'back', m = dark6(G.c || '#26222e', '#a0a8f0');
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (side) cv.poly(Q([[6.6, -3.4], ...arc(-0.8, -1.0, 8.3, 8.6, -26, -190, 18), [-8.6, 3.6], [-7.4, 6.6], [-3.4, 7.4], [-0.6, 6.6], [0.4, 3.0], [2.6, -1.0], [5.0, -2.2]]), m, sph(H, true, -2.4));
    else if (back) cv.poly(Q([[-8.4, 5.8], ...arc(0, -1.2, 8.6, 8.8, 180, 360, 20), [8.4, 5.8], [5, 7.4], [0, 7.9], [-5, 7.4]]), m, sph(H, false, -2.4));
    else cv.poly(Q([[-8.0, 5.4], ...arc(0, -1.2, 8.6, 8.8, 180, 360, 20), [8.0, 5.4], [6.7, 5.8], [6.9, 2.0], [6.4, -1.4], [3.4, -2.6], [0, -1.6], [-3.4, -2.6], [-6.4, -1.4], [-6.9, 2.0], [-6.7, 5.8]]), m, sph(H, false, -2.4));
    trim(cv, Q(side ? [[6.6, -3.2], [5.0, -2.0], [2.7, -0.8], [0.5, 3.0], [-0.5, 6.6]] : back ? [[-8.2, 5.6], [-5, 7.1], [0, 7.6], [5, 7.1], [8.2, 5.6]] : [[-6.6, 5.8], [-6.85, 2.0], [-6.35, -1.55], [-3.4, -2.8], [0, -1.8], [3.4, -2.8], [6.35, -1.55], [6.85, 2.0], [6.6, 5.8]]), id, gold(), 0.3);
    // まんなかの 金の すじ・ひたいの しるし
    cv.part({ ol: 'soft', clip: id });
    if (side) cv.stroke(Q(arc(-0.8, -1.0, 8.0, 8.3, -40, -180, 14)), 0.44, gold(), { lw: 0.7 });
    else cv.poly(Q([[-0.6, -11], [0.6, -11], [0.9, back ? 8 : -3.4], [-0.9, back ? 8 : -3.4]]), gold(), { cx: 0.7, cy: 0.2 });
    gleam(cv, H, id, side ? -3.0 : -4.4, -6.4, 1.8, 0.8, 0.3, -0.6);
    if (!back) glyph(cv, H, 'star', side ? 5.6 : 0, -5.0, 1.7, gold(), side ? 0.6 : 1, 'line');
  },
};
function brim(cv, H, view, G, k, x) {
  const Q = S(H), side = view === 'side', c = G.c || '#17171d', white = lumOf(c) > 200, m = white ? white6('#fdfcff', '#8a90c0') : lumOf(c) < 60 ? satin6(c) : cloth6(c), bm = G.band ? (lumOf(G.band) < 60 ? satin6(G.band) : cloth6(G.band)) : satin6('#3a3a46');
  const silk = k === 'silk', tm = x.plain ? (white ? silver() : satin6('#4a4a5c')) : silk || !white ? gold() : silver();
  // つば（うしろがわの はし → まえ）
  cv.part({ ol: 'line' });
  const b = cv.cur;
  if (side) cv.poly(Q([[9.6, -3.9], [11.0, -3.0], [9.8, -1.9], [4, -1.8], [-4, -1.8], [-9.0, -2.1], [-10.6, -3.4], [-8.6, -3.7]]), m, { cx: 0.7, cy: 0.85 });
  else cv.poly(Q([[-9.4, -3.9], [-11.2, -3.6], [-10.4, -2.2], [-6, -1.4], [0, -1.1], [6, -1.4], [10.4, -2.2], [11.2, -3.6], [9.4, -3.9]]), m, { cx: 0.85, cy: 0.85 });
  trim(cv, Q(side ? [[10.8, -2.9], [9.6, -2.15], [4, -2.05], [-4, -2.05], [-9.0, -2.35], [-10.4, -3.3]] : [[-11, -3.4], [-10.2, -2.4], [-6, -1.65], [0, -1.35], [6, -1.65], [10.2, -2.4], [11, -3.4]]), b, tm, 0.18);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (silk) cv.poly(Q(side ? [[6.0, -3.0], [6.4, -9.6], [6.6, -10.6], [-7.2, -10.6], [-7.0, -9.6], [-6.6, -3.0]] : [[-6.3, -2.7], [-6.5, -9.0], [-7.1, -10.5], [0, -10.9], [7.1, -10.5], [6.5, -9.0], [6.3, -2.7], [0, -2.3]]), m, { cx: 0.92, cy: 0.12 });
  else cv.poly(Q(side ? [[5.8, -3.0], [6.4, -8.4], [4.8, -10.2], [1.0, -9.6], [-2.4, -10.4], [-6.0, -9.2], [-6.8, -3.0]] : [[-6.3, -2.7], [-6.9, -8.6], [-4.4, -10.8], [-1.6, -10.2], [0, -9.4], [1.6, -10.2], [4.4, -10.8], [6.9, -8.6], [6.3, -2.7], [0, -2.3]]), m, { cx: 0.92, cy: 0.35 });
  if (!silk) { if (side) cv.crease(Q([[4.6, -8.6], [0, -8.2], [-4.4, -8.8]]), 0.22, -0.46, { parts: [id] }); else { cv.crease(Q([[0, -9.6], [0, -6.4]]), 0.26, -0.55, { parts: [id] }); for (const s of [-1, 1]) cv.crease(Q(bez([s * 4.6, -9.6], [s * 3.2, -8.4], [s * 3.4, -6.4], 6)), 0.2, -0.36, { parts: [id] }); } } else {
    // つやの たてすじ・うえの ふち
    cv.glaze(H.X(side ? -2.2 : -4.0), H.y - 7.6, 0.7, 3.4, white ? '#ffffff' : '#c8d4ff', white ? 0.5 : 0.55, { parts: [id] });
    cv.glaze(H.X(side ? 3.8 : 4.6), H.y - 7.4, 0.35, 3.0, white ? '#ffffff' : '#a8b8f0', 0.36, { parts: [id] });
    trim(cv, Q(side ? [[6.6, -10.2], [-7.2, -10.2]] : [[-7.1, -10.1], [0, -10.45], [7.1, -10.1]]), id, tm, 0.17);
  }
  // おび・かざり
  cv.part({ ol: 'soft', clip: id });
  const r = cv.cur;
  cv.poly(Q(side ? [[7, -5.6], [7, -3.2], [-7.4, -3.2], [-7.4, -5.6]] : [[-7.4, -5.6], [0, -5.1], [7.4, -5.6], [7.4, -2.9], [0, -2.5], [-7.4, -2.9]]), bm, { cx: 0.88, cy: 0.4 });
  for (const d of [0.2, 2.35]) trim(cv, Q(side ? [[7, -5.6 + d], [-7.4, -5.6 + d]] : [[-7.4, -5.6 + d], [0, -5.1 + d], [7.4, -5.6 + d]]), r, tm, 0.14);
  if (view === 'back') return;
  const u = side ? 0.6 : 3.7;
  if (!x.plain && (!white || silk)) { cv.part({ ol: 'line' }); const g = cv.cur; cv.ell(H.X(u), H.y - 4.2, 1.15, 1.25, tm, { bulge: 0.8 }); cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y - 4.2, 0.66, 0.74, gem6(white ? '#3a6ae8' : '#e8303a'), { bulge: 1 }); gleam(cv, H, cv.cur, u - 0.2, -4.5, 0.26, 0.24, 0.9, 0); void g; }
}
function phones(cv, H, view, m, tm, n1, n2, z, inn, lo = 1) {
  const Q = S(H), side = view === 'side';
  const cup = (u, v, rx, ry, g) => {
    cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, rx * z, ry * z, inn, { bulge: 0.7 });
    cv.part({ ol: 'line' }); const c = cv.cur; cv.ell(H.X(u), H.y + v, rx * z * 0.84, ry * z * 0.84, m, { bulge: 0.8 });
    cv.part({ ol: 'none', cast: false }); cv.stroke(arc(0, 0, rx * z * 0.56, ry * z * 0.56, 0, 360, 18).map(([a, b]) => [H.X(u) + a, H.y + v + b]), 0.24, g, { n: [0, 0] });
    cv.part({ ol: 'none' }); cv.ell(H.X(u), H.y + v, rx * z * 0.26, ry * z * 0.26, tm, { bulge: 0.9 });
    gleam(cv, H, c, u - rx * 0.4, v - ry * 0.6, 0.5, 0.36, 0.6);
  };
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (side) { cv.stroke(Q([[-1.2, -1.0], [-0.8, -5.6], [0.2, lo < 1 ? -8.2 : -9.8]]), 0.46 * z, m, { lw: 0.8 }); trim(cv, Q([[-1.2, -1.0], [-0.8, -5.6], [0.2, lo < 1 ? -8.2 : -9.8]]), id, tm, 0.15); cup(-1.2, 0.7, 1.5, 1.75, H.facing > 0 ? n1 : n2); } else {
    cv.stroke(Q(arc(0, -0.6, 8.35 * lo, 9.4 * (lo < 1 ? 0.84 : 1), 194, 346, 18)), 0.5 * z, m, { lw: 0.8 });
    trim(cv, Q(arc(0, -0.6, 8.35 * lo, 9.4 * (lo < 1 ? 0.84 : 1), 194, 346, 18)), id, tm, 0.15);
    for (const s of [-1, 1]) cup(s * 8.15, 0.8, 1.25, 1.7, s < 0 ? n1 : n2);
  }
  if (view === 'back') return;
  cv.part({ ol: 'line' });
  cv.stroke(Q(side ? bez([-0.4, 2.2], [2.0, 5.0], [5.4, 5.0], 8) : bez([-7.6, 2.4], [-6.8, 5.4], [-3.2, 5.6], 8)), 0.26, m, { lw: 0.8 });
  cv.part({ ol: 'line' });
  cv.ell(H.X(side ? 5.8 : -2.7), H.y + (side ? 5.0 : 5.6), 0.78, 0.62, inn, { bulge: 0.9 });
  cv.part({ ol: 'none', cast: false });
  cv.ell(H.X(side ? 6.1 : -2.5), H.y + (side ? 5.0 : 5.6), 0.3, 0.3, n2, { n: [0, 0] });
}
// ひかる バイザー（目は すけて 見える。うえから したへ うすく・ななめの ひかり）
const VIS = (c) => once('v' + c, () => fineMat({ r: [mixC(c, '#0a2a5a', 0.34), mixC(c, '#0a2a5a', 0.1), c, mixC(c, '#ffffff', 0.3), mixC(c, '#ffffff', 0.62)], th: [-0.2, 0.2, 0.52, 0.8], ln: '#0a2a48' }));
function visor(cv, H, view, two) {
  const Q = S(H), side = view === 'side', R = H.rx, c1 = two ? '#ff8a3a' : '#3ad4ff', c2 = two ? '#38b4ff' : '#5ae4ff';
  const pts = Q(side ? [[R - 5.0, -1.2], [R + 0.7, -1.0], [R + 1.25, 0.9], [R + 0.6, 3.0], [R - 2.0, 3.1], [R - 4.6, 2.4]] : [[-7.3, -1.2], [0, -1.6], [7.3, -1.2], [7.8, 0.6], [7.0, 2.8], [3.0, 3.3], [0.7, 2.5], [-0.7, 2.5], [-3.0, 3.3], [-7.0, 2.8], [-7.8, 0.6]]);
  // したの 目と まゆ
  const xs = pts.map(([x]) => cv.X(x)), ys = pts.map(([, y]) => cv.Y(y)), keep = [];
  const x0 = Math.max(0, Math.min(...xs)), x1 = Math.min(cv.w - 1, Math.max(...xs)), y0 = Math.max(0, Math.min(...ys)), y1 = Math.min(cv.h - 1, Math.max(...ys));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * cv.w + x; if (cv.fix[i] >= 0) keep.push(i, cv.fix[i]); }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(pts, VIS(c1), { n: 'row', cx: 0.5, cy: -0.9, bias: 0.02 });
  let id2 = id;
  if (two && !side) { cv.part({ ol: 'none', clip: id, cast: false }); id2 = cv.cur; cv.poly(Q([[1.0, -2], [9, -2], [9, 4], [-1.0, 4]]), VIS(c2), { n: [0.25, 0.1] }); }
  for (let q = 0; q < keep.length; q += 2) { const i = keep[q]; if (cv.pt[i] === id || cv.pt[i] === id2) cv.fix[i] = mixI(keep[q + 1], hex(cv.pt[i] === id ? c1 : c2), 0.3); }
  // ななめの ひかり・ふち
  for (const [u, w, a] of side ? [[R - 3.4, 0.5, 0.55], [R - 1.9, 0.25, 0.4]] : [[-5.4, 0.7, 0.6], [-3.6, 0.3, 0.45], [5.0, 0.5, 0.4]]) cv.glaze(H.X(u), H.y + 0.8, w, 2.4, '#ffffff', a, { parts: [id, id2], rot: 0.5 });
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(Q(side ? [[R - 5, -0.9], [R + 0.9, -0.7]] : [[-7.4, -0.9], [0, -1.25], [7.4, -0.9]]), 0.24, glow6('#e8fdff'), { n: [0, 0] });
  if (side) return;
  // よこの とめ具
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(H.X(s * 7.7), H.y + 0.6, 0.8, 1.35, dark6('#22305a'), { bulge: 0.8 }); cv.part({ ol: 'none', cast: false }); cv.ell(H.X(s * 7.7), H.y + 0.6, 0.3, 0.42, glow6(s < 0 ? c1 : c2), { n: [0, 0] }); }
}
export const hasFineHat = (G) => !!G && (G.kind === 'combo79' ? G.parts.every((g) => HAT[g.kind] && g.kind !== 'cowl') : !!HAT[G.kind] && !(G.kind === 'cowl') && !(G.kind === 'visor' && !G.big) && !(G.kind === 'toque' && (G.h || 0) < 2));
export function drawFineHat(cv, H, view, G, x = {}) {
  if (G.kind === 'combo79') { for (const g of G.parts) HAT[g.kind](cv, g.dy ? { ...H, X: H.X, y: H.y - g.dy } : H, view, { ...G, ...g }, x); return; }
  HAT[G.kind](cv, H, view, G, x);
}
void leather; void tone;
