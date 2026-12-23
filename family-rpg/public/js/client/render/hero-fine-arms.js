// こまかい 武器（res 8）の 道具ばこ。武器の 絵は hero-fine-weapons.js（剣・短剣・オノ・やり）・hero-fine-weapons2.js（つえ・おうぎ・ツメ・ムチ・道具 など）
//   ざひょう: u … 手から 武器の さきへ、v … よこ（o: からだの そとがわの v の むき）。からだの よこ 1.2ばいは うちけすので、むきで 太さが かわらない
//   きまり: 光は ひだりうえ。明るい 面・暗い 面・ふちの 光の 3つで 材料を 見せる。★4 … 刻みの 光、★5 … 金の すじと 刻みの 光（まわりに うるさい 光は 出さない）
import { bez, tone, cloth6, clothRamp, gem6, blade6, metal6, fineMat } from './hero-fine-canvas.js';
import { ramp, mixC } from './hero-raster.js';
import { metalRamp, glow } from './hero-outfit.js';
import { accentOf, glowOf, FX_COL, ORNATE } from './hero-gear-looks.js';

export { bez, tone, cloth6, gem6, blade6, metal6, fineMat, glow, mixC, accentOf, glowOf, FX_COL };
export const metal = (k) => metal6(k, metalRamp(k));
const memo = new Map();
const once = (k, f) => { let v = memo.get(k); if (v === undefined) { v = f(); memo.set(k, v); } return v; };
const LINE = '#140c26';
// 1色の つやの ある 材料（うるし・プラスチック・石 など）
export const gloss = (c, dark = 1) => once('g' + c + dark, () => { const r = clothRamp(c, dark); return fineMat({ r: [r[0], r[1], r[2], r[3], r[4], mixC(r[5], '#ffffff', 0.7)], th: [-0.34, 0.02, 0.36, 0.72, 0.93], ln: mixC(r[0], LINE, 0.5) }); });
// 木・革・石（つや なし）
export const matte = (c) => once('m' + c, () => { const r = clothRamp(c); return fineMat({ r, th: [-0.4, -0.04, 0.34, 0.74, 0.96], ln: mixC(r[0], LINE, 0.45) }); });
// 水晶: 面ごとに はっきり 色が かわる・いちばん 明るい 所は 白
export const crystal = (c) => once('x' + c, () => {
  const r = ramp(c, 5, { light: 1.25 });
  return fineMat({ r: [mixC(r[0], r[1], 0.4), mixC(r[1], r[2], 0.25), r[2], r[3], mixC(r[4], '#ffffff', 0.35), '#ffffff'], th: [-0.3, 0.06, 0.4, 0.66, 0.88], ln: mixC(r[0], LINE, 0.25) });
});
// 黒い 鋼（面の 色は 黒いまま、ふちだけ 白く 光る）
export const darkSteel = (c = '#2a2638') => once('d' + c, () => { const r = ramp(c, 5); return fineMat({ r: ['#0a0812', mixC(r[0], '#0a0812', 0.3), mixC(r[1], r[2], 0.3), mixC(r[2], '#6a6890', 0.35), '#a8a6cc', '#f4f2ff'], th: [-0.36, 0.0, 0.44, 0.74, 0.93], ln: '#04030a' }); });
export const FUR = () => cloth6('#f3eee2');
export const BLACK = () => once('black', () => fineMat({ r: ['#0a0a10', '#17151f', '#272431', '#3d3949', '#6a6580', '#c8c4dc'], th: [-0.36, 0.0, 0.42, 0.76, 0.94], ln: '#050409' }));
export const WHITE = () => once('white', () => fineMat({ r: ['#6e6a80', '#a7a3b8', '#d4d1de', '#efedf4', '#ffffff', '#ffffff'], th: [-0.34, 0.02, 0.36, 0.7, 0.93], ln: '#3a3550' }));

export const stars = (W) => (ORNATE.on ? W.stars || 0 : 0);
// やいばの 材料。金は 名前や ランクで よく 出るので、ふちを 白銀・しんを 金に して 上品に 見せる
export function bladeMats(W, def = 'iron') {
  if (W.blade) return { edge: blade6(W.blade), core: null };
  const mk = W.mk || def;
  if (mk === 'gold') return { edge: once('goldedge', () => fineMat({ r: ['#5a4630', '#9a8258', '#cfba86', '#efe3bc', '#fffbea', '#ffffff'], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: '#3a2408' })), core: tone('gold') };
  if (mk === 'dark') return { edge: darkSteel(), core: null };
  if (mk === 'dragon') return { edge: once('dragonedge', () => fineMat({ r: ['#0e2a22', '#1f5a44', '#3f9270', '#7cc6a0', '#c6f0d8', '#ffffff'], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: '#071812' })), core: metal('dragon') };
  if (mk === 'platinum' || mk === 'light') return { edge: tone('silver'), core: null };
  return { edge: metal(mk), core: null };
}
// つば・金具の 材料（★4 から 金）
export const fitM = (W, low = 'bronze') => (stars(W) >= 4 || W.mk === 'gold' || (W.rank || 0) >= 7 ? tone('gold') : metal(W.mk === 'bronze' ? 'bronze' : low));

// 名前の ことば → 七宝（ほうろう）・うるしの 色。ない ときは 品ごとに 赤・青・緑・むらさき
const INK = [[/むらさき|魔|夢/, '#6a34b4'], [/かげ|影|夜|暗/, '#2c2a58'], [/水|潮|青|川|海|波/, '#1f62b8'], [/火|炎|カード|ごちそう|太陽/, '#b8242e'], [/木|森|草|葉|根|守/, '#1f7a4c'], [/氷|雪|つらら/, '#3a8ed0'], [/金|王|いただき|歯車/, '#a8202e']];
const POOL = ['#b8242e', '#1f58b0', '#1f7a4c', '#5a34a4'];
export function inkOf(S) {
  if (S.ink) return S.ink; // 見分けの 色（hero-fine-marks.js）
  const n = S.name || '';
  for (const [re, c] of INK) if (re.test(n)) return c;
  let h = 0; for (let i = 0; i < n.length; i++) h = (h * 31 + n.charCodeAt(i)) >>> 0;
  return POOL[h % POOL.length];
}

const lerp = (a, b, t) => a + (b - a) * t;
export const mirror = (half) => half.concat(half.slice().reverse().filter(([, v]) => Math.abs(v) > 1e-6).map(([u, v]) => [u, -v]));

// z: ぶんまわしの 大きさ（上の 武器ほど 堂々と）
// q: みための はば（1 = 縦と おなじ わりあい）
export function armsKit(cv, F, W, o, z = 1, q = 1) {
  const asp = (cv.T ? cv.T.sx / cv.T.sy : 1) / q;
  const { c, s } = F, [hx, hy] = F.T(0, 0);
  const at = (u, v) => [hx + ((u * c - v * s) * z) / asp, hy + (u * s + v * c) * z];
  const Q = (list) => list.map(([u, v]) => at(u, v));
  const lit = -s * -0.48 + c * -0.62 > 0 ? 1 : -1; // 光の あたる がわの v の むき
  const K = { cv, F, W, o, at, Q, lit, asp, z, st: stars(W), acc: accentOf(W), gl: glowOf(W) };
  // ── 面 ──
  // ふちどりの ある 新しい パーツ
  K.shape = (list, m, n = 'bevel', op = {}) => { cv.part({ ol: op.ol || 'line' }); cv.poly(Q(list), m, { n, bw: (op.bw ?? 0.42) * z, bs: op.bs ?? 0.9, cx: op.cx, cy: op.cy, bias: op.bias, tex: op.tex }); return cv.cur; };
  // すでに ある パーツ（id と、その あとに 重ねた もの）の 上 だけに
  K.on = (id, list, m, n = [0, 0], op = {}) => {
    const clip = Array.isArray(id) ? id : Array.from({ length: cv.cur - id + 1 }, (_, i) => id + i);
    cv.part({ ol: op.ol || 'none', cast: false, clip }); cv.poly(Q(list), m, { n, bw: op.bw ?? 0.3, bs: op.bs ?? 0.8, cx: op.cx, cy: op.cy, bias: op.bias });
    return cv.cur;
  };
  K.cut = (list, r, d, ids) => cv.crease(Q(list), r, d, ids === undefined ? {} : { parts: Array.isArray(ids) ? ids : [ids] });
  K.ink = (list, r, m, id) => { cv.part({ ol: 'none', cast: false, clip: id ?? null }); cv.stroke(Q(list), r * z, m, { n: [-0.2, -0.36] }); return cv.cur; };
  // まるい もの（かたむいても 形が くずれない）
  K.disc = (u, v, ru, rv, m, op = {}) => {
    const p = [], n = op.seg || 18, ph = op.rot || 0;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * ru, y = Math.sin(a) * rv; p.push([u + x * Math.cos(ph) - y * Math.sin(ph), v + x * Math.sin(ph) + y * Math.cos(ph)]); }
    cv.part({ ol: op.ol || 'line', clip: op.clip ?? null, cast: op.cast });
    cv.poly(Q(p), m, { n: op.n || 'sphere', cx: op.bulge ?? 0.9, cy: op.bulge ?? 0.9, bias: op.bias, bw: op.bw, bs: op.bs });
    return cv.cur;
  };
  // わ（ひもや 鎖の わ・つばの 手まもり）
  K.ring = (u, v, ru, rv, w, m, op = {}) => {
    const p = []; for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2; p.push([u + Math.cos(a) * ru, v + Math.sin(a) * rv]); }
    cv.part({ ol: op.ol || 'line' }); cv.stroke(Q(p), w * z, m); return cv.cur;
  };
  // ひも・管・つる（丸い 太さ）
  K.tube = (list, r, m, op = {}) => { cv.part({ ol: op.ol || 'line', clip: op.clip ?? null }); cv.stroke(Q(list), Array.isArray(r) ? r.map((q) => q * z) : r * z, m, op); return cv.cur; };
  // 白い 光の 点（2ドット）
  K.hi = (u, v, col = '#ffffff') => { const [x, y] = at(u, v), X = cv.X(x), Y = cv.Y(y); cv.part({ ol: 'none', cast: false }); cv.px(X, Y, col); cv.px(X + 1, Y, col); };
  // 宝石: 金の わくに はめた 石。上に 光、下に すけた 明るみ
  K.gem = (u, v, r, col = K.acc, op = {}) => {
    if (op.bezel !== false) K.disc(u, v, r + 0.42, r + 0.42, op.m || tone('gold'), { bulge: 0.8 });
    const id = K.disc(u, v, r, r, gem6(col), { ol: 'soft', bulge: 0.95 });
    const [x, y] = at(u, v);
    r *= z;
    if (r > 0.6) cv.glaze(x + r * 0.24, y + r * 0.36, r * 0.6, r * 0.46, mixC(col, '#ffffff', 0.55), 0.55, { parts: [id] });
    const X = cv.X(x - r * 0.42 / asp), Y = cv.Y(y - r * 0.46);
    cv.part({ ol: 'none', cast: false }); cv.px(X, Y, '#ffffff'); cv.px(X + 1, Y, '#ffffff'); if (r > 0.75) cv.px(X, Y + 1, '#ffffff');
    return id;
  };
  // 光る 玉（つえ など）: ガラスの 玉の 中に あかり
  K.orb = (u, v, r, col, op = {}) => {
    const id = K.disc(u, v, r, r, gem6(col), { bulge: 0.98, seg: 24 }), [x, y] = at(u, v), r0 = r;
    r *= z;
    cv.glaze(x + (r * 0.2) / asp, y + r * 0.3, (r * 0.72) / asp, r * 0.6, mixC(col, '#ffffff', 0.62), 0.5, { parts: [id] });
    if (op.swirl !== false) K.cut([[u - r0 * 0.5, v + r0 * 0.5], [u + r0 * 0.1, v + r0 * 0.2], [u + r0 * 0.55, v - r0 * 0.35]], 0.13, 0.3, id);
    const X = cv.X(x - (r * 0.45) / asp), Y = cv.Y(y - r * 0.5);
    cv.part({ ol: 'none', cast: false });
    for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [-1, 1], [-1, 2]]) cv.px(X + i, Y + j, '#ffffff');
    return id;
  };
  // ── 柄 ──
  // にぎり: 革ひも（leather）・ひしがたの 糸まき（cord）・はりがね（wire）
  K.grip = (u0, u1, w, col, kind = 'leather') => {
    if (W.dyeGrip) col = W.dyeGrip;
    cv.part({ ol: 'line' }); const id = cv.cur;
    const m = kind === 'cord' ? cloth6(col) : matte(col);
    cv.stroke(Q([[u0, 0], [u1, 0]]), w * z, m, { cap0: false, cap1: false });
    const g = kind === 'wire' ? 0.5 : kind === 'cord' ? 0.86 : 0.72;
    for (let i = u0 + 0.25; i < u1 - 0.1; i += g) {
      if (kind === 'cord') { cv.crease(Q([[i, -w], [i + g * 0.5, 0], [i, w]]), 0.12, -0.42, { parts: [id] }); cv.crease(Q([[i + g * 0.5, -w], [i + g, 0], [i + g * 0.5, w]]), 0.1, 0.36, { parts: [id] }); } else { cv.crease(Q([[i, -w], [i + 0.4, w]]), 0.12, -0.5, { parts: [id] }); if (kind === 'wire') cv.crease(Q([[i + 0.22, -w], [i + 0.62, w]]), 0.1, 0.55, { parts: [id] }); }
    }
    return id;
  };
  K.pommel = (u, r, m, col = null) => { K.disc(u, 0, r, r, m, { bulge: 0.95 }); if (col) K.gem(u, 0, r * 0.5, col, { bezel: false }); };
  // 金の わ・口金（v の はば w）
  K.band = (u, w, len, m) => { const id = K.shape([[u - len / 2, -w], [u + len / 2, -w], [u + len / 2, w], [u - len / 2, w]], m, [-0.1, -0.2], { ol: 'line' }); K.on(id, [[u - len / 2, 0.15 * w * lit], [u + len / 2, 0.15 * w * lit], [u + len / 2, w * lit], [u - len / 2, w * lit]], m, [-0.32, -0.5]); K.cut([[u - len / 2, -w * lit * 0.7], [u + len / 2, -w * lit * 0.7]], 0.2, -0.36, [id]); return id; };
  // 長い 柄: 木（木目）・うるし・金ぞく。rings: 金の わの 場所
  K.shaft = (u0, u1, w, m, op = {}) => {
    if (cv.icon && u0 < -7 && W.shape !== 'standmic') { if (op.rings) op = { ...op, rings: op.rings.map((r) => (r < -6.4 ? -6.4 : r)) }; u0 = -7; } // 札の 絵: 長い 柄は 手もとを みじかく（先の かざりが 大きく 見える）
    if (W.dyeShaft) m = op.grain ? matte(W.dyeShaft) : gloss(W.dyeShaft);
    cv.part({ ol: 'line' }); const id = cv.cur;
    cv.stroke(Q([[u0, 0], [u1, 0]]), op.w1 ? [w * z, op.w1 * z] : w * z, m, { cap0: !!op.cap, cap1: false });
    if (op.grain) for (let i = u0 + 0.6, k = 0; i < u1 - 1; i += 2.6, k++) cv.crease(Q([[i, (k & 1 ? 0.3 : -0.28) * w], [i + 1.9, (k & 1 ? 0.12 : -0.42) * w]]), 0.11, -0.32, { parts: [id] });
    if (op.spiral) for (let i = u0 + 0.6; i < u1 - 0.6; i += op.spiral) K.ink([[i, -w], [i + op.spiral * 0.6, w]], 0.13, op.spiralM || tone('gold'), id);
    cv.crease(Q([[u0 + 0.4, 0.42 * w * lit], [u1 - 0.4, 0.42 * w * lit]]), 0.12, op.grain ? 0.2 : 0.34, { parts: [id] });
    for (const r of op.rings || []) K.band(r, w + 0.26, 0.62, op.ringM || tone('gold'));
    return id;
  };
  // ── やいば ──
  // list: [[u, まんなかの v, ＋がわの はば, －がわの はば], …] 根もと → さき。明るい 面・暗い 面・ふちの 光・（みぞ・しん）
  K.blade = (list, M, op = {}) => {
    const { edge, core } = M;
    const side = (k, f = 1) => list.map(([u, m, a, b], i) => [i === list.length - 1 && f < 1 ? u - 0.5 : u, m + (k > 0 ? a : -b) * f]);
    const mid = list.map(([u, m, a, b]) => [u, m + (op.ridge ? op.ridge * (op.ridge > 0 ? a : b) : 0)]);
    cv.part({ ol: 'line', lc: op.lc }); const id = cv.cur;
    cv.poly(Q([...side(1), ...side(-1).reverse()]), edge, { n: [0, 0] });
    const face = (k) => K.on(id, [...side(k), ...mid.slice().reverse()], edge, k === lit ? op.nl || [-0.16, -0.22] : op.nd || [0.32, 0.36]);
    const a = face(lit), b = face(-lit), ids = [id, a, b];
    if (core) {
      const f = op.coreW || 0.56, inner = (k) => list.map(([u, m, p, q], i) => [i === 0 ? u : i === list.length - 1 ? u - 1.5 : u - 0.1, m + (k > 0 ? p : -q) * f]);
      cv.part({ ol: 'soft', cast: false, clip: ids }); cv.poly(Q([...inner(1), ...inner(-1).reverse()]), core, { n: [-0.12, -0.26] }); const ci = cv.cur;
      K.on(ci, [...inner(-lit), ...mid.slice().reverse()], core, [0.3, 0.3]); ids.push(ci, cv.cur);
    }
    cv.crease(Q(side(lit, 0.86)), op.ew ?? 0.15, 0.6, { parts: [id, a] });
    cv.crease(Q(side(-lit, 0.86)), op.ew ?? 0.14, 0.5, { parts: [id, b] });
    if (op.fuller) { const n = list.length, m2 = mid.slice(0, n - 1), L = m2[n - 2]; m2[n - 2] = [L[0] - 0.4, L[1]]; cv.crease(Q(m2), op.fuller, -0.42, { parts: ids }); }
    // ななめの つや（みがいた 鋼）
    for (const t of op.sheen || []) { const i = Math.min(list.length - 2, Math.floor(t * (list.length - 1))), q = t * (list.length - 1) - i, u = lerp(list[i][0], list[i + 1][0], q), m = lerp(list[i][1], list[i + 1][1], q), w = lerp(lit > 0 ? list[i][2] : list[i][3], lit > 0 ? list[i + 1][2] : list[i + 1][3], q); cv.crease(Q([[u, m + w * lit], [u + 1.2, m]]), 0.26, 0.4, { parts: [a] }); }
    K.mid = mid; K.bids = ids;
    return ids;
  };
  // ★の しるし: ★4 は 刻みの 光（点）、★5 は 金の すじに 刻みの 光。path: やいばの まんなかの 線
  K.runes = (ids, path, op = {}) => {
    if (K.st < 4) return;
    const p = path, L = p.length - 1;
    if (K.st >= 5 && op.line !== false) K.ink(p, 0.17, op.lineM || tone('gold'), ids);
    const g = glow(op.col || K.gl), n = op.n || 4;
    cv.part({ ol: 'none', cast: false, clip: ids });
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.6) / (n + 0.4)) * L, a = Math.floor(t), q = t - a, u = lerp(p[a][0], p[Math.min(L, a + 1)][0], q), v = lerp(p[a][1], p[Math.min(L, a + 1)][1], q), r = op.r || 0.34;
      cv.poly(Q([[u - r * 1.5, v], [u, v - r], [u + r * 1.5, v], [u, v + r]]), g, { n: [0, 0] });
    }
  };
  // 名前の 力（炎・氷・雷 など）: やいばの ふちに その 色の 光
  K.fxEdge = (ids, path, r = 0.2) => { const col = FX_COL[W.fx]; if (col && W.fx !== 'shine') K.ink(path, r, glow(col), ids); };
  // きらめき: 金ぞくの 上の 小さな 4つの 光（歩く コマで 場所が かわる）。★5 は 2つ・★4 と ＋ は 1つ
  K.glint = (list, col = K.gl) => {
    if (cv.trial || !list.length) return;
    const n = K.st >= 5 ? 2 : K.st >= 4 || W.star || W.plus || W.fx ? 1 : 0;
    const f = W.f || 0;
    for (let i = 0; i < n; i++) {
      const p = list[(f + i * 2) % list.length]; if (i && list.length < 3) break;
      const [x, y] = at(p[0], p[1]), X = cv.X(x), Y = cv.Y(y), big = i === 0;
      if (X < 7 || Y < 7 || X > cv.w - 8 || Y > cv.h - 8) continue; // りんかくの ぶんも あけて、えの はしに さわらない
      cv.part({ ol: 'none', cast: false });
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]) cv.px(X + a, Y + b, '#ffffff');
      if (big) for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2], [0, -3], [0, 3]]) cv.px(X + a, Y + b, col);
    }
  };
  // ── かざり ──
  // 羽 1まい（根もと → さき、はば w）。じくの すじ と 羽の 目
  K.feather = (u0, v0, u1, v1, w, m, op = {}) => {
    const du = u1 - u0, dv = v1 - v0, l = Math.hypot(du, dv) || 1, x = du / l, y = dv / l, b = op.bend || 0;
    const P = (t, k) => [u0 + du * t - y * (k + b * t * t * l), v0 + dv * t + x * (k + b * t * t * l)];
    const id = K.shape([P(0, 0.2 * w), P(0.3, 0.92 * w), P(0.7, w), P(0.92, 0.6 * w), P(1.03, 0), P(0.9, -0.5 * w), P(0.65, -0.82 * w), P(0.3, -0.76 * w), P(0, -0.2 * w)], m, op.n || 'sphere', { ol: op.ol, cx: 0.6, cy: 0.6 });
    cv.crease(Q([P(0.02, 0), P(0.5, 0.02), P(0.94, 0)]), 0.12, op.dark ? 0.5 : -0.36, { parts: [id] });
    if (w > 0.6) for (const t of [0.42, 0.66]) cv.crease(Q([P(t, 0), P(t + 0.12, w * 0.9)]), 0.1, -0.26, { parts: [id] });
    return id;
  };
  // つばさ: 長い 羽から じゅんに 重ねる（sd: 上下の がわ）。list: [さきの u, さきの v, はば]
  K.wing = (u0, v0, list, sd, m, op = {}) => { const ids = []; for (const [u, v, w] of list) ids.push(K.feather(u0, v0 * sd, u, v * sd, w, m, { bend: (op.bend || 0) * sd, ...op })); return ids; };
  // 紋章（この ゲームの しるし: 小さな 盾に 石）
  K.crest = (u, v, z = 1, col = K.acc) => {
    const S = (k) => [[-1.35, 0], [-0.75, -1.05], [0.6, -1.15], [1.1, -0.95], [0.95, 0], [1.1, 0.95], [0.6, 1.15], [-0.75, 1.05]].map(([a, b]) => [u + a * z * k, v + b * z * k]);
    K.shape(S(1.12), tone('gold'), 'bevel', { bw: 0.4 });
    K.gem(u, v, 0.62 * z, col, { bezel: false });
  };
  // 星
  K.star = (u, v, R, m, op = {}) => {
    const p = [], n = op.points || 5, r = R * (op.inner || 0.46), ph = op.rot ?? 0;
    for (let i = 0; i < n * 2; i++) { const a = ph + (i / (n * 2)) * Math.PI * 2, q = i % 2 ? r : R; p.push([u + Math.cos(a) * q, v + Math.sin(a) * q]); }
    const id = K.shape(p, m, 'bevel', { bw: R * 0.32, bs: 0.95, ol: op.ol });
    for (let i = 0; i < n * 2; i += 2) cv.crease(Q([[u, v], [lerp(u, p[i][0], 0.8), lerp(v, p[i][1], 0.8)]]), 0.12, 0.36, { parts: [id] });
    return id;
  };
  // 三日月（ひらく むき th）
  K.crescent = (u, v, R, w, th, m, op = {}) => {
    const p = [], q = [], H = op.half || 2.25, n = 12;
    for (let i = 0; i <= n; i++) { const a = th + Math.PI - H + (i / n) * H * 2; p.push([u + Math.cos(a) * R, v + Math.sin(a) * R]); }
    const su = u + Math.cos(th) * w, sv = v + Math.sin(th) * w, r = R - w * 0.32;
    for (let i = n - 1; i >= 1; i--) { const a = th + Math.PI - H * 0.86 + (i / n) * H * 1.72; q.push([su + Math.cos(a) * r, sv + Math.sin(a) * r]); }
    const id = K.shape(p.concat(q), m, 'bevel', { bw: op.bw ?? 0.45, bs: 0.95 });
    return id;
  };
  // ふさ・リボン（がめんの 下へ たれる）
  K.tassel = (u, v, len, col, sw = 0) => {
    const [x, y] = at(u, v), m = cloth6(col);
    cv.part({ ol: 'line' }); cv.stroke([[x, y], [x + sw * 0.3, y + len * 0.4]], 0.16, tone('gold'));
    cv.part({ ol: 'line' }); const id = cv.cur, t = y + len * 0.4;
    cv.poly([[x + sw * 0.3 - 0.36, t], [x + sw * 0.3 + 0.36, t], [x + sw + 0.66, y + len], [x + sw - 0.66, y + len]], m, { cx: 0.8 });
    cv.crease([[x + sw * 0.3, t + 0.4], [x + sw, y + len]], 0.12, -0.45, { parts: [id] });
  };
  return K;
}
