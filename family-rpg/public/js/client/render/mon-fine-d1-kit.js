// 第139回 D1 の どうぐ: よこむきの 4本足（足の ながさ・ばしょが 自由）・まえむきの ワイバーンと 竜の 顔・コウモリ・はさみ・ふしの しっぽ・ほのお・こけ・時計 など
//   ざひょうは mon-fine-kit.js と おなじ（1ドット = 2マス。今の 絵の 部品の 場所に そのまま あわせる）
import { M6, tone, shape, at, curve, mirror, lock, eye, ink, dot, batWing, scales, tufted, starPts, fang, ouch, claw as clawM, mouthIn, tongue, mix, clamp, INK } from './mon-fine-kit.js';
import { pawLeg, hoof } from './mon-fine-rig.js';

export const gold = tone('gold'), steel = tone('steel'), silver = tone('silver'), wood = tone('wood'), iron = tone('iron');
export const WHITE = M6(['#7c80a8', '#b2b8d6', '#dce0f0', '#f4f6fc', '#ffffff', '#ffffff'], '#4c4c74', [-0.46, -0.16, 0.14, 0.48, 0.9]);
export const LEAF = M6(['#24441c', '#366626', '#4f8c34', '#76b848', '#a8dc6c', '#e8f8b8'], '#182c14');
export const PINK = M6(['#a83a5c', '#d45c7c', '#f28098', '#ffa2b2', '#ffd0d6', '#ffffff'], '#6a2040');
export const hash = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

// ───────────── うごき ─────────────
// 足を じめんに つけた もの: 上ほど うごき、倒れると ひくく なる。h … せの 高さ
export function stand(S, h, o = {}) {
  const up = -S.breath * (o.b ?? 0.9) + S.wind * (o.low ?? 3.6) - S.hit * (o.rise ?? 1.4) + S.hurt * 2.4, lx = S.hurt * 3.4 + S.wind * (o.back ?? 1.6) - S.hit * (o.fwd ?? 4), q = 1 - S.down * (o.sq ?? 0.28);
  return (x, y) => [x * (1 + S.down * (o.wide ?? 0.05)) + lx * clamp(-y / h), y * q + up * clamp(-y / (h * 0.5))];
}
// とぶ もの: ぜんぶが 上下し、倒れると おちる
export function hover(S, o = {}) {
  const y0 = -S.breath * (o.b ?? 1.3) + S.wind * 3 - S.hit * (o.dive ?? 2) + S.hurt * 2 + S.down * (o.drop ?? 8), x0 = S.hurt * 3 - S.hit * (o.fwd ?? 0);
  return (x, y) => [x + x0, y + y0];
}

// ───────────── こまかい もよう ─────────────
// 毛の すじ（K … ざひょう、list … [x, y, むき, ながさ]）
export function furs(cv, parts, K, list, o = {}) {
  for (const [x, y, a = o.a ?? 0.5, l = o.l ?? 3] of list) { const c = Math.cos(a) * l, s = Math.sin(a) * l; cv.crease([K([x, y]), K([x + c * 0.5 - s * 0.14, y + s * 0.5 + c * 0.14]), K([x + c, y + s])], o.r ?? 0.32, o.d ?? -0.22, { parts }); }
}
// ばらばらに ちらした 点（いつも おなじ）
export function sprinkle(x0, y0, x1, y1, gx, gy, seed = 1) {
  const out = [];
  let j = 0;
  for (let y = y0; y <= y1; y += gy, j++) for (let x = x0 + (j % 2 ? gx / 2 : 0); x <= x1; x += gx) { const n = seed + j * 31 + Math.round(x * 3); out.push([x + (hash(n) - 0.5) * gx * 0.5, y + (hash(n + 7) - 0.5) * gy * 0.5]); }
  return out;
}
// 4つの さきの 星
export const star4 = (x, y, r, q = 0.24, rot = 0) => Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + rot + (i * Math.PI) / 4, R = i % 2 ? r * q * 1.4 : r; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
export const GLOWY = M6(['#e8b84a', '#ffdc78', '#fff0b0', '#fffbe0', '#ffffff', '#ffffff'], '#7a5a24');
export function starAt(cv, p, r, o = {}) { cv.part({ ol: o.ol || 'none', clip: o.clip ?? null, cast: false }); cv.poly(o.five ? starPts(p[0], p[1], r, 0.46, o.rot || 0) : star4(p[0], p[1], r, o.q ?? 0.26, o.rot || 0), o.m || GLOWY, o.ol ? { n: 'bevel', bw: r * 0.4 } : { n: [-0.3, -0.5] }); }
// 星座（点と 線）
export function stars(cv, pts, links, o = {}) {
  for (const [a, b] of links) { const p = pts[a], q = pts[b]; cv.part({ ol: 'none', clip: o.clip ?? null, cast: false }); cv.stroke([p, q], o.w ?? 0.55, o.line, { n: [-0.3, -0.5] }); }
  pts.forEach((p, i) => { cv.glaze(p[0], p[1], (o.r?.[i] ?? 3) * 1.5, (o.r?.[i] ?? 3) * 1.5, o.glow || '#bfe4ff', 0.4); starAt(cv, p, o.r?.[i] ?? 3, { clip: o.clip, five: o.five, m: o.m, q: 0.34 }); });
}
// こけ: 上は もこもこ、下は たれる。pts … 上の 線（ひだり → みぎ）、dep … たれる 深さ
const FLOWER = ['#ffffff', '#ffe8f2', '#fff4c0'];
export function moss(cv, K, pts, o = {}) {
  const P = curve(pts, 6), n = P.length - 1, dep = o.dep ?? 5, up = [], dn = [];
  P.forEach((p, i) => { const u = i / n, e = Math.sin(Math.PI * clamp(u * 0.94 + 0.03)); up.push([p[0], p[1] - (Math.abs(Math.sin(u * Math.PI * (o.bumps || 4))) * 1.8 + 0.6) * Math.min(1, e * 2.4)]); dn.unshift([p[0], p[1] + dep * (0.5 + 0.5 * hash(i * 3 + (o.seed || 1))) * Math.min(1, e * 2) * (i % 2 ? 1 : 0.62) + 0.4]); });
  const id = cv.part({ ol: 'line', cast: true });
  cv.poly([...up, ...dn].map((p) => K(p)), o.m || LEAF, { n: 'sphere', cy: 0.55 });
  for (let i = 2; i < n; i += 3) { const p = P[i], q = (y) => K([p[0], p[1] + y]); cv.crease([K([p[0] - 1.4, p[1] + 0.6]), q(1.8), K([p[0] + 1.4, p[1] + 0.6])], 0.36, i % 2 ? -0.3 : 0.26, { parts: [id] }); }
  (o.flowers || []).forEach(([x, y, r = 1], i) => { const p = K([x, y]); for (let k = 0; k < 5; k++) dot(cv, p[0] + Math.cos(k * 1.257 - 1.57) * 1.3 * r, p[1] + Math.sin(k * 1.257 - 1.57) * 1.3 * r, 0.85 * r, 0.85 * r, FLOWER[i % 3]); dot(cv, p[0], p[1], 0.62 * r, 0.62 * r, '#f0a83a'); });
  return id;
}

// もこもこの 毛（雲・ひつじ）: list … [x, y, はんけい]。まとめて 1つの りんかく、中に うずまきの すじ
export function wool(cv, B, list, m, o = {}) {
  const id = cv.part({ ol: 'line' });
  const g = o.globe; // ぜんたいの まるみ [x, y, rx, ry]（左上が あかるく 右下が くらい）
  for (const [x, y, r] of list) { const p = B([x, y]), u = g ? (x - g[0]) / g[2] : 0, v = g ? (y - g[1]) / g[3] : 0; cv.ell(p[0], p[1], r, r * 0.94, m, { bulge: g ? 0.6 : o.bulge ?? 0.82, bias: (o.bias || 0) - u * 0.2 - v * 0.4 }); }
  for (const [x, y, r, a = 0, f = 1] of o.curls || []) { const p = B([x, y]), P = Array.from({ length: 12 }, (_, i) => { const t = a + f * i * 0.42, q = r * (1 - i * 0.066); return [p[0] + Math.cos(t) * q, p[1] + Math.sin(t) * q * 0.9]; }); cv.crease(P, o.cw ?? 0.5, o.cd ?? -0.24, { parts: [id] }); cv.crease(P.slice(2, 9).map(([X, Y]) => [X + 0.7, Y + 0.8]), 0.36, 0.16, { parts: [id] }); }
  return id;
}

// ───────────── ほのお ─────────────
const F1 = M6(['#a01c1a', '#c82e1c', '#ea4a24', '#fa6a30', '#ff9450', '#ffc08a'], '#5a1014', [-0.5, -0.1, 0.4, 0.8, 1]), F2 = M6(['#e8681a', '#f88a24', '#ffa838', '#ffc25a', '#ffdc8c', '#fff0c0'], '#a83e10', [-0.5, -0.1, 0.4, 0.8, 1]), F3 = M6(['#ffc83a', '#ffdc54', '#ffee80', '#fff8b4', '#ffffff', '#ffffff'], '#d8861c', [-0.5, -0.1, 0.4, 0.8, 1]);
const B1 = M6(['#123c94', '#1c56c0', '#2c7ce8', '#50a4fa', '#8cccff', '#c8ecff'], '#0c2050', [-0.5, -0.1, 0.4, 0.8, 1]), B2 = M6(['#2c8ce8', '#48b0fa', '#78d0ff', '#a8e6ff', '#d4f6ff', '#ffffff'], '#1c58a8', [-0.5, -0.1, 0.4, 0.8, 1]), B3 = M6(['#a4e8ff', '#c4f4ff', '#e4fcff', '#ffffff', '#ffffff', '#ffffff'], '#58b0e0', [-0.5, -0.1, 0.4, 0.8, 1]);
export const FIRE = [F1, F2, F3], BLUEFIRE = [B1, B2, B3];
// p … ねもと、a … むき、L … ながさ、w … はば、k … ゆれ（-1〜1）
export function flame(cv, p, a, L, w, k = 0, m = FIRE, o = {}) {
  const T = at(p[0], p[1], a + Math.PI / 2), q = k * L * 0.12;
  const body = (s, z) => shape([[-w * 0.34 * s, 0.4], [-w * 0.62 * s, -L * 0.2 * z], [-w * 0.5 * s + q * 0.4, -L * 0.5 * z], [-w * 0.12 * s + q * 1.2, -L * 0.76 * z], [w * 0.1 * s + q * 2, -L * z], [w * 0.2 * s + q * 1.2, -L * 0.66 * z], [w * 0.5 * s + q * 0.6, -L * 0.42 * z], [w * 0.6 * s, -L * 0.18 * z], [w * 0.34 * s, 0.4]], 3);
  cv.part({ ol: o.ol || 'line', cast: false }); cv.poly(T.all(body(1, 1)), m[0], { n: 'sphere' });
  cv.part({ ol: 'none', cast: false }); cv.poly(T.all(body(0.68, 0.72)), m[1], { n: 'sphere' });
  cv.part({ ol: 'none', cast: false }); cv.poly(T.all(body(0.38, 0.46)), m[2], { n: 'sphere' });
}
// 火の粉
export const embers = (list, col = '#ffb44a') => (g, S) => { for (const [x, y, r, ph] of list) { const p = (S.t + ph) % 1; g.star(x + Math.sin(p * 6) * 1.4, y - p * 9, r * Math.sin(p * Math.PI) + 0.25, col, 0.95, '#fff4c0'); } };
export const twinkle = (list, col = '#fff0b0') => (g, S) => { for (const [x, y, r, ph, c] of list) g.star(x, y, r * (0.35 + 0.75 * Math.sin(((S.t + ph) % 1) * Math.PI)), c || col, 0.95); };

// ───────────── 口 ─────────────
// p … まんなか、w … はば（はんぶん）。とじた 口は 弓、あくと 赤い 口
export function mouth(cv, S, p, w, o = {}) {
  const c = o.col || '#3a1a26', dir = o.sad ? -1 : 1;
  if (S.open > 0.25) { const h = w * (0.5 + S.open * 0.8), id = cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - w, p[1] - 0.4], [p[0], p[1] + 0.2], [p[0] + w, p[1] - 0.4], [p[0] + w * 0.66, p[1] + h * 0.7], [p[0], p[1] + h], [p[0] - w * 0.66, p[1] + h * 0.7]], 4), mouthIn, { n: [0, 0] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1] + h, w * 0.66, h * 0.5, tongue); if (o.fang) for (const d of [-1, 1]) fang(cv, p[0] + d * w * 0.6, p[1] - 0.2, 0.8, 2.2); } else {
    if (o.cat) for (const d of [-1, 1]) ink(cv, curve([[p[0], p[1] - 0.6], [p[0] + d * w * 0.5, p[1] + 1.2], [p[0] + d * w, p[1]]], 5), c, 2); else ink(cv, curve([[p[0] - w, p[1] - 0.6 * dir], [p[0], p[1] + w * 0.28 * dir], [p[0] + w, p[1] - 0.6 * dir]], 5), c, 2);
    if (o.fang) for (const d of [-1, 1]) fang(cv, p[0] + d * w * 0.56, p[1] + 0.2, 0.8, 2.4);
  }
}

// 体（りんかく → はら → かた・もも の ふくらみ）
function bodyOf(cv, B, o) {
  const id = cv.part({ ol: 'line' }), P = shape(B.all(o.body), 5), xs = o.body.map((p) => p[0]), ys = o.body.map((p) => p[1]), c = B([o.c[0] - 2, o.c[1] - 1]), rx = (Math.max(...xs) - Math.min(...xs)) / 2, ry = (Math.max(...ys) - Math.min(...ys)) / 2;
  cv.poly(o.amp ? tufted(P, o.amp, o.gap || 3.4) : P, o.m, { n: 'sphere', sph: [c[0], c[1], rx * 1.1, ry * 1.12], cx: 0.95 });
  const all = [id];
  if (o.belly) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(B.all(o.belly[0]), 4), o.belly[1], { cy: 0.6 }); all.push(cv.cur); }
  for (const [x, y, a, b, r] of o.bulge || []) { cv.part({ ol: 'none', clip: all.slice(), cast: false }); const p = B([x, y]); cv.ell(p[0], p[1], a, b, o.m, { bulge: 0.72, rot: r || 0 }); all.push(cv.cur); }
  return all;
}
// ───────────── よこむきの 4本足（ひだりむき） ─────────────
// ざひょうは 立ちすがたの 絵の 場所を そのまま。c … 体の まんなか
//  o: c, m, far, body（りんかく）, amp・gap, belly:[pts, m], bulge:[[x, y, rx, ry, rot]], legs:[{ h:[x, y], f, F（まえ足）, near, r, pw, hw }], leg（'hoof' / 'paw'）, paw・pawFar・claw・hoofM,
//     neck:{ from, mid, r, m, amp, gap }, head:{ x, y, s, rot, paint(cv, T, S), pre, post }, tail・back・skin・over(cv, B, S, …)
export function side(o) {
  const [cx, cy] = o.c;
  return (cv, S) => {
    const dn = S.down, tall = -Math.max(...o.legs.map((l) => l.h[1])), low = -S.breath * 0.6 + S.wind * 4.4 + S.hurt * 2.4 - S.hit * 2.6 + dn * (o.sink ?? tall * 0.62), fw = -S.hit * (o.fwd ?? 6.4) + S.wind * 4.2 + S.hurt * 3.6;
    const K = at(cx + fw, cy + low, S.wind * -0.05 + S.hit * 0.1 + S.hurt * 0.045), B = ([x, y]) => K([x - cx, y - cy]), HD = o.head;
    B.all = (l) => l.map(B);
    const nod = S.breath * 0.5 + S.hurt * 3 + S.wind * 3 - S.hit * 1.4 + dn * (o.nod ?? 8), hp = B([HD.x, HD.y]), T = at(hp[0] - dn * 2, hp[1] + nod, (HD.rot || 0) + K.rot * 0.5 - S.hurt * 0.12 - S.wind * 0.12 + S.hit * 0.05 - dn * 0.1, HD.s || 1);
    const leg = (l) => {
      const f = dn ? [l.f + (l.F ? -15 : 10) * Math.min(1, tall / 34), 0] : l.F && S.hit ? [l.f - (l.near ? 13 : 9) * S.hit * Math.min(1, tall / 28), -(l.near ? 13 : 7) * S.hit * Math.min(1, tall / 34)] : [l.f + (l.F ? 0 : S.hit * 4), 0], hp0 = B(l.h), ln = dn ? Math.hypot(f[0] - hp0[0], hp0[1] + 5) * 1.01 : (-l.h[1] - (o.leg === 'hoof' ? 5.6 : l.pw * 0.8)) * (l.F ? 1.012 : 1.045);
      const q = { l: [ln * 0.52, ln * 0.5], r: l.r, bend: l.F ? 1 : -1, m: l.near ? o.m : o.far, bias: l.near ? 0 : -0.08, ol: l.near && l.soft !== false ? 'soft' : 'line' };
      return o.leg === 'hoof' ? hoof(cv, B(l.h), f, { ...q, hoof: o.hoofM, hw: l.hw || 3.4, lift: f[1] < -3 ? 1 : 0 }) : pawLeg(cv, B(l.h), f, { ...q, pw: l.pw, paw: (l.near ? o.paw : o.pawFar) || q.m, claw: o.claw });
    };
    o.back?.(cv, B, S, T);
    o.tail?.(cv, B, S);
    for (const l of o.legs) if (!l.near) { const r = leg(l); o.legX?.(cv, r, S, l); }
    o.under?.(cv, B, S);
    if (o.legsUnder) for (const l of o.legs) if (l.near) { const r = leg(l); o.legX?.(cv, r, S, l); }
    const all = o.shell ? o.shell(cv, B, S) : bodyOf(cv, B, o);
    o.skin?.(cv, B, S, all);
    if (!o.legsUnder) for (const l of o.legs) if (l.near) { const r = leg(l); o.legX?.(cv, r, S, l); }
    o.mid?.(cv, B, S, T);
    if (o.neck) { const N = o.neck, e = T(N.to || [5, 3]), id2 = cv.part({ ol: 'soft', root: true }), Q = curve([B(N.from), B(N.mid), e], 6), n = Q.length - 1, R = Q.map((_, i) => { const u = (i / n) * (N.r.length - 1), k = Math.min(N.r.length - 2, Math.floor(u)); return mix(N.r[k], N.r[k + 1], u - k); }); if (N.amp) cv.poly(tufted(ribbon(Q, R), N.amp, N.gap || 4, 0.6), N.m || o.m, { n: 'sphere', cx: 0.85 }); else cv.stroke(Q, R, N.m || o.m, { lw: 0.95 }); N.over?.(cv, B, S, T, id2); }
    HD.pre?.(cv, T, S);
    HD.paint(cv, T, S);
    HD.post?.(cv, T, S);
    o.over?.(cv, B, S, T);
  };
}
// 線 と 太さ → おびの りんかく
export function ribbon(P, R) {
  const n = P.length - 1, up = [], dn = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; up.push([p[0] + nx * R[i], p[1] + ny * R[i]]); dn.unshift([p[0] - nx * R[i], p[1] - ny * R[i]]); });
  return [...up, ...dn];
}

// ───────────── はさみ・ふし ─────────────
// T … 手くび（はさみは 上 = -y むき）。o: w（てのひらの はんぶんの はば）, h, L（ゆびの ながさ）, m, tip（ゆびの 内がわ・さきの 色）, gap（いつもの ひらき）, open, teeth
export function pincer(cv, T, o) {
  const { w, h, L, m } = o, g = (o.gap ?? 0.12) + (o.open || 0) * 0.5, s = T.s, tm = o.tip || m;
  // うごく ゆび（内がわ）
  const J = at(...T([w * 0.5, -h * 0.82]), T.rot + g * T.fx, s, T.fx);
  cv.part({ ol: 'line' }); cv.poly(shape(J.all([[-w * 0.3, 1.4], [-w * 0.24, -L * 0.42], [-w * 0.34, -L * 0.86], [w * 0.16, -L * 0.6], [w * 0.5, -L * 0.2], [w * 0.42, 1.8]]), 4), tm, { n: 'sphere' });
  // うごかない 大きい ゆび（外がわ）
  const J2 = at(...T([-w * 0.42, -h * 0.78]), T.rot - g * 0.5 * T.fx, s, T.fx), id = cv.part({ ol: 'line' });
  cv.poly(shape(J2.all([[-w * 0.62, 2], [-w * 0.78, -L * 0.36], [-w * 0.4, -L * 0.8], [w * 0.28, -L * 1.06], [w * 0.1, -L * 0.62], [w * 0.2, -L * 0.24], [w * 0.62, 1]]), 4), tm, { n: 'sphere' });
  if (o.teeth !== false) for (const k of [0.3, 0.52, 0.72]) { const p = J2([w * 0.16, -L * k]); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 1 * s, 1.1 * s, o.toothM || clawM); }
  const pid = cv.part({ ol: 'line' }), c = T([-w * 0.1, -h * 0.5]);
  cv.poly(shape(T.all([[-w * 0.34, 1], [-w * 0.94, -h * 0.34], [-w * 0.98, -h * 0.76], [-w * 0.4, -h * 1.02], [w * 0.4, -h * 1.02], [w * 0.98, -h * 0.76], [w * 0.92, -h * 0.34], [w * 0.34, 1]]), 4), m, { n: 'sphere', sph: [c[0], c[1], w * 1.2 * s, h * 0.72 * s] });
  o.palm?.(cv, T, pid);
  return pid;
}
// ふしの ある しっぽ・うで: pts … ふしの まんなか（ねもと → さき）、rs … 大きさ
export function beads(cv, pts, rs, m, o = {}) {
  const n = pts.length;
  for (let k = 0; k < n; k++) {
    const i = o.rev ? k : n - 1 - k, p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], r = Math.atan2(b[1] - a[1], b[0] - a[0]), R = rs[i], id = cv.part({ ol: 'line' });
    cv.ell(p[0], p[1], R * (o.long ?? 1.08), R, m, { rot: r });
    const c = Math.cos(r), s = Math.sin(r);
    for (const q of [-0.36, 0.42]) cv.crease(curve([[-0.86, q - 0.1], [0, q + 0.06], [0.86, q - 0.1]].map(([v, u]) => [p[0] + (c * u - s * v) * R, p[1] + (s * u + c * v) * R]), 4), 0.4, q < 0 ? 0.2 : -0.26, { parts: [id] });
    o.each?.(cv, p, R, r, id, i);
  }
}
// 虫・カニの 足: ねもと → ひざ → さき（さきは とがる）
export function bugLeg(cv, a, b, c, r, m, o = {}) {
  cv.part({ ol: 'line', cast: o.cast }); cv.stroke([a, b], [r, r * 0.92], m, { bias: o.bias || 0 });
  cv.part({ ol: 'line', cast: o.cast }); lock(cv, b, [mix(b[0], c[0], 0.55) + (o.bow || 0), mix(b[1], c[1], 0.45)], c, r * 0.94, o.m2 || m, { ol: 'line', root: false, tip: o.tip ?? 0.3, bias: o.bias || 0 });
  cv.part({ ol: 'soft', cast: false }); cv.ell(b[0], b[1], r * 0.98, r * 0.98, m, { bias: (o.bias || 0) + 0.04 });
}
// 茎の さきの 目（カニ）
export function stalkEye(cv, S, a, p, r, d, o) {
  cv.part({ ol: 'line' }); cv.stroke([a, [mix(a[0], p[0], 0.6), mix(a[1], p[1], 0.5)], [p[0], p[1] + r * 0.5]], [r * 0.5, r * 0.42, r * 0.42], o.m);
  cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r * 1.08, r * 1.12, o.m);
  if (S.hurt && !S.shut) ouch(cv, p[0], p[1], r * 0.6, d, INK, 3); else eye(cv, p[0], p[1] + 0.1, r * 1.78, r * 1.86, { side: d, iris: o.iris, lid: (o.lid ?? 0.04) + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.2 : o.tilt || 0, pupil: 'round', pr: o.pr ?? 0.56, ir: o.ir ?? 0.78, look: [-d * 0.16, 0.1], bold: false, shut: S.shut });
}

// ───────────── 時計 ─────────────
const FACE = M6(['#a08c64', '#ccba90', '#efe2c0', '#fbf4e0', '#ffffff', '#ffffff'], '#5c4a30');
export { FACE };
export function clock(cv, p, r, o = {}) {
  const [x, y] = p;
  cv.part({ ol: 'line', cast: o.cast !== false }); cv.ell(x, y, r, r, o.rim || gold);
  const id = cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.82, r * 0.82, o.face || FACE, { bulge: 0.5 });
  const dk = o.ink || '#4a3420';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, big = i % 3 === 0, q = (k) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]; if (r > 12) { cv.part({ ol: 'none', cast: false }); cv.stroke([q(big ? 0.56 : 0.65), q(0.73)], big ? r * 0.034 : r * 0.02, o.tick || M6(['#8a6428', '#a87c34', '#c49a4a', '#dab668', '#f0d490', '#fff0c0']), { n: [0, 0] }); } else if (big) { const e = q(0.64); dot(cv, e[0], e[1], r * 0.06 + 0.2, r * 0.06 + 0.2, '#a87c34'); } }
  const hand = (a, L, w, c) => { cv.part({ ol: 'none', cast: false }); const T = at(x, y, a); cv.poly(T.all([[-w, r * 0.1], [-w * 1.1, -L * r * 0.7], [0, -L * r], [w * 1.1, -L * r * 0.7], [w, r * 0.1]]), c, { n: [0, 0] }); };
  const HM = o.handM || M6(['#2a1a14', '#3a2418', '#4a3020', '#5c402c', '#7a5a40', '#a88464']);
  hand(o.h ?? 0, 0.42, r * 0.062, HM); hand(o.m ?? 1.05, 0.62, r * 0.046, o.minM || HM);
  if (o.s !== undefined) { const a = o.s; ink(cv, [[x - Math.sin(a) * r * 0.14, y + Math.cos(a) * r * 0.14], [x + Math.sin(a) * r * 0.68, y - Math.cos(a) * r * 0.68]], o.secCol || '#e84a3c', r > 12 ? 2 : 1); }
  cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.08 + 0.2, r * 0.08 + 0.2, gold);
  if (o.glass !== false) { cv.glaze(x - r * 0.3, y - r * 0.42, r * 0.36, r * 0.16, '#ffffff', 0.6, { rot: -0.6, parts: [id] }); }
  return id;
}
// 歯車
export function gear(cv, p, r, o = {}) {
  const n = o.n || 10, [x, y] = p, P = [], rot = o.rot || 0, q = o.depth ?? 0.2;
  for (let i = 0; i < n; i++) for (const [k, R] of [[-0.3, r * (1 - q)], [-0.2, r], [0.2, r], [0.3, r * (1 - q)]]) { const a = rot + ((i + k) / n) * Math.PI * 2; P.push([x + Math.cos(a) * R, y + Math.sin(a) * R]); }
  const id = cv.part({ ol: 'line', cast: o.cast !== false }); cv.poly(P, o.m || gold, { n: 'bevel', bw: r * 0.16, tilt: [-0.12, -0.2] });
  cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.62, r * 0.62, o.m || gold, { bulge: 0.6 }); const rid = cv.cur;
  for (let i = 0; i < 5; i++) { const a = rot + i * 1.257, e = [x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4]; dot(cv, e[0], e[1], r * 0.1, r * 0.1, o.hole || '#5a3a10'); }
  cv.part({ ol: 'soft', cast: false }); cv.ell(x, y, r * 0.2, r * 0.2, o.hub || iron);
  return [id, rid];
}

// ───────────── まえむきの 竜の 顔 ─────────────
// はんぶんの はば 約16。o: m, m2（まゆ・くらい 色）, jaw, iris, dark, lid, tilt, half（りんかく）, back(cv,T,S)（つの など 顔の うしろ）, front(cv,T,S,id), fangs, white, eye:[x,y,w,h], nose:[y, はば], brow（false … なし）, web（耳の ひれ）
const HALF = [[0, -14.6], [8, -14], [14, -9], [15.4, -2], [13, 4], [11, 9], [8, 12.6], [0, 14.2]];
export function dragonFace(cv, T, S, o) {
  const s = T.s, P = (l) => T.all(l), op = S.open * (o.jawDrop ?? 8), [ex, ey, ew, eh] = o.eye || [7.6, -2.8, 6.4, 6], ny = o.noseY ?? 6.6;
  o.back?.(cv, T, S);
  if (o.web) for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 2 + S.hurt * 4, W = o.fin || [[25, -10], [26, 0], [20, 8]], t = W.map(([x, y]) => [x, y + e]); cv.part({ ol: 'line' }); cv.poly(P([[10, -8], t[0], [mix(t[0][0], t[1][0], 0.5) - 6, mix(t[0][1], t[1][1], 0.5) + 1], t[1], [mix(t[1][0], t[2][0], 0.5) - 5, mix(t[1][1], t[2][1], 0.5)], t[2], [10, 8]].map(([x, y]) => [d * x, y])), o.web, { n: 'sphere', cx: 0.6 }); for (const q of t) lock(cv, T([d * 10, 0]), T([d * 17, q[1] * 0.5]), T([d * q[0], q[1]]), 1.3 * s, o.m2, { tip: 0.3, ol: 'soft', cast: false }); }
  if (op > 0.5) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(P([[-9, 8], [9, 8], [8, 12 + op], [0, 14.6 + op], [-8, 12 + op]]), 4), mouthIn, { n: [0, 0] }); if (op > 3) { cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, 12.4 + op * 0.7]), 4.6 * s, 3.6 * s, tongue); } }
  cv.part({ ol: 'line' }); cv.poly(shape(P([[-9, 9.6 + op * 0.7], [-4.4, 11.4 + op], [0, 12 + op], [4.4, 11.4 + op], [9, 9.6 + op * 0.7], [7, 15 + op], [0, 17.6 + op], [-7, 15 + op]]), 4), o.jaw, { n: 'sphere' });
  if (op > 3) for (const d of [-1, 1]) fang(cv, ...T([d * 5.4, 11.6 + op]), 1.1 * s, 3.4 * s, -1);
  const id = cv.part({ ol: 'line' }), c = T([-1, -2]);
  cv.poly(shape(P(mirror(o.half || HALF)), 4), o.m, { n: 'sphere', sph: [c[0], c[1], 17.4 * s, 16.6 * s] });
  if (o.scale !== false) scales(cv, id, c[0] - 15 * s, c[1] - 12 * s, c[0] + 16 * s, c[1] + 5 * s, { gap: 4.4 * s, h: 3.2 * s, d: 0.16, skip: (x) => Math.abs(x - c[0]) < 4 * s });
  const nid = cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(P(mirror([[0, -10], [3.2, -6], [3.8, 1], [7, 4.4], [8.6, 9], [5.4, 12.6], [0, 13.4]])), 4), o.muz || o.m, { n: 'sphere', bias: 0.05 });
  for (const y of [-7, -3.8, -0.6]) cv.crease(curve(P([[-2.8, y], [0, y + 1], [2.8, y]]), 4), 0.45 * s, -0.24, { parts: [nid] });
  for (const d of [-1, 1]) { const p = T([d * 3.8, ny]); dot(cv, p[0], p[1], 1.2 * s, 0.85 * s, o.dark, d * 0.5); cv.crease(P([[d * 2, ny - 1.7], [d * 4, ny - 2], [d * 6, ny - 0.4]]), 0.5 * s, 0.36, { parts: [nid] }); }
  ink(cv, P(curve([[-10, 7.6], [-6.4, 10.6], [0, 11.2], [6.4, 10.6], [10, 7.6]], 5)), o.dark, 2);
  if (o.fangs !== false) for (const [x, h] of [[7, 4], [3.8, 2.4]]) for (const d of [-1, 1]) if (x > 5 || op > 3) fang(cv, ...T([d * x, 9.8]), 1.15 * s, h * s, 1);
  for (const d of [-1, 1]) {
    const p = T([d * ex, ey]);
    if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], ew * 0.46 * s, d, o.eyeInk || o.dark); } else eye(cv, p[0], p[1], ew * s, eh * s, { side: d, iris: o.iris, lid: o.lid ?? 0.24, tilt: (o.tilt ?? 0.26) + S.hit * 0.08, pupil: o.pupil || 'slit', pr: o.pr ?? 0.5, ir: 0.82, shut: S.shut, look: [-d * 0.22, 0.1], bold: true, white: o.white, pc: o.pc });
    if (o.brow !== false) { cv.part({ ol: 'soft', cast: true }); cv.poly(shape(P([[d * (ex - 4.6), ey - 1], [d * (ex - 2), ey - 4.6], [d * (ex + 4), ey - 8], [d * (ex + 8), ey - 7.2], [d * (ex + 5.6), ey - 4.4], [d * (ex + 0.6), ey - 2.6]]), 3), o.m2, { n: 'sphere', bias: 0.05 }); }
  }
  o.front?.(cv, T, S, id);
}
// つの（ねもと → さき。わの すじ）
export function horn(cv, T, pts, r, m, rings = 3) {
  const P = curve(T.all(pts), 7), n = P.length - 1, id = cv.part({ ol: 'line' });
  cv.stroke(P, P.map((_, i) => (r * (1 - i / n) ** 0.8 + 0.3) * T.s), m);
  for (let i = 0; i < rings; i++) { const k = Math.min(n - 1, 2 + i * 3), a = P[k], b = P[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L * r * T.s, ny = (b[0] - a[0]) / L * r * T.s; cv.crease([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny]], 0.45, -0.34, { parts: [id] }); }
  return id;
}
// ───────────── まえむきの まく の つばさ（ワイバーン・コウモリ・石像） ─────────────
// U … 体の うごき、V … みぎの つばさの [ねもと, ひじ, 手くび, ゆびさき…, おわり]（わくの 場所）。もようの ための W(x, y) も かえす
export function membrane(cv, U, S, d, V, o) {
  const X = Math.max(...V.map((p) => p[0])), f = S.flap * (o.flap ?? 5) + S.hit * (o.hitUp ?? 4) - S.wind * (o.windUp ?? -5) - S.down * (o.fall ?? 26), sq = 1 - S.wind * 0.12 - S.down * 0.12 + (S.flap < 0 ? S.flap * 0.03 : 0), x0 = V[0][0];
  const W = (x, y) => { const k = clamp((x - x0) / (X - x0)); return U(d * (x0 + (x - x0) * sq), y - f * k * (0.5 + k * 0.5)); };
  const p = V.map(([x, y]) => W(x, y)), id = batWing(cv, p[0], p[1], p[2], p.slice(3, -1), { web: o.web, bone: o.bone, claw: o.claw, end: p[p.length - 1], cs: d, dip: o.dip ?? 0.16, bias: d > 0 ? -0.06 : 0.02 });
  return { W, id: [id] };
}
