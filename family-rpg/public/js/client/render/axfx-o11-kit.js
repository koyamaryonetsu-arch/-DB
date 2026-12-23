// 第137回 F（o11）: 幻・伝説の いちばん 強い 技の え の どうぐばこ（axfx-o11-〜.js だけが つかう）
// ・絵は「1回だけ 細かく 描いて しまっておく」（spr・scn）。毎コマは はる だけなので 軽い
//   art(なまえ, 幅, 高さ, かきかた) … 主役の 絵（まん中が 0,0）。1 が たたかいの 画面の 1ドット（256×144）、中は RES ばいの こまかさ
//   scene(なまえ, かきかた, live) … 敵の うしろの 背景（256×144）。live(x, p) … 毎コマ うごく ぶん（星の またたき・雲）
// ・使って いない 絵は 新しい 順に CAP まで（すてた 物は 次に 使う 時に また 描く）
// ・つぶ: o11Spr（絵を うごかす）・o11Back（うしろの 絵）・o11Dragon（せなかの 線に そって うねる 竜）・o11Cut（筆の 斬り）・o11Fan（光の すじ）・o11Dome・o11Wave・o11Stream
import { softGlow, disc, clamp01, lerp, easeOut, easeInOut, rnd, hash } from './axkit.js';
import { AX_BACK, useBack, backEnv } from './axfx-back.js';
import { kf } from './axfx-o4-kit.js';
import { heroRoomy, heroLookKey } from './hero.js';
import { equipKey } from './chars.js';

export { softGlow, disc, clamp01, lerp, easeOut, easeInOut, rnd, hash, kf };
export const TAU = Math.PI * 2;
const RES = 4, BRES = 3;
const CAP = 7e6; // しまって おく 画素の 数（1画素 4バイト）
const has = () => typeof document !== 'undefined' && typeof Path2D !== 'undefined';

// ───────────── 色 ─────────────
const hex = (h) => { const s = h.length === 4 ? h.replace(/[0-9a-f]/gi, '$&$&') : h; return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); };
const to = (a) => `#${a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => { const A = hex(a), B = hex(b); return to(A.map((v, i) => v + (B[i] - v) * t)); };
export const shade = (c, t = 0.35) => mix(c, '#1c1040', t); // かげは 青むらさきへ
export const lite = (c, t = 0.35) => mix(c, '#fff6dc', t); // 光は あたたかい 白へ
export const alpha = (c, a) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };

// ───────────── かたちを 描く どうぐ（絵の 中だけで つかう。Path2D） ─────────────
export const P = (d) => new Path2D(d);
export const el = (cx, cy, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot, 0, TAU); return p; };
export const box = (x0, y0, w, h, r = 0) => { const p = new Path2D(); r = Math.min(r, w / 2, h / 2); p.moveTo(x0 + r, y0); p.arcTo(x0 + w, y0, x0 + w, y0 + h, r); p.arcTo(x0 + w, y0 + h, x0, y0 + h, r); p.arcTo(x0, y0 + h, x0, y0, r); p.arcTo(x0, y0, x0 + w, y0, r); p.closePath(); return p; };
export const poly = (pts) => { const p = new Path2D(); pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
export const starP = (cx, cy, r, inner = 0.45, n = 5, rot = 0) => poly(Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + rot + (i / (n * 2)) * TAU, q = i % 2 ? r * inner : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }));
export const INK = '#1a1430';
// ぬる: なめらかな 地色 → 右下の かげ → 左上の 光 → ふち。o: { d（かげの 三日月の 太さ）, hi, lo, line, lw, g（たての グラデーションの 高さ [y0, y1]）, flat }
export function S(x, path, col, o = {}) {
  const d = o.d ?? 1.6;
  if (o.g) { const g = x.createLinearGradient(o.gx?.[0] ?? 0, o.g[0], o.gx?.[1] ?? 0, o.g[1]); g.addColorStop(0, o.hi || lite(col, 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, o.lo || shade(col, 0.3)); x.fillStyle = g; } else x.fillStyle = col;
  x.fill(path);
  if (!o.flat && d > 0) {
    x.save(); x.clip(path);
    const cut = (dx, dy, c) => { const q = new Path2D(); q.rect(-400, -400, 800, 800); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy])); x.fillStyle = c; x.fill(q, 'evenodd'); };
    cut(-d, -d * 1.1, alpha(shade(o.lo || col, 0.55), 0.55));
    cut(d * 0.5, d * 0.55, alpha(lite(o.hi || col, 0.6), 0.55));
    x.restore();
  }
  if (o.line !== null) { x.strokeStyle = o.line || INK; x.lineWidth = o.lw ?? 0.9; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(path); }
}
export const L = (x, path, col = INK, w = 0.7) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(path); };
export const F = (x, path, col) => { x.fillStyle = col; x.fill(path); };
export const clip = (x, path, fn) => { x.save(); x.clip(path); fn(); x.restore(); };
export const at = (x, dx, dy, s, fn, rot = 0, sy = s) => { x.save(); x.translate(dx, dy); if (rot) x.rotate(rot); x.scale(s, sy); fn(); x.restore(); };
export const vgrad = (x, y0, y1, stops) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const rgrad = (x, cx, cy, r, stops) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
export const glowA = (x, cx, cy, r, c, a = 1) => { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = a; x.fillStyle = rgrad(x, cx, cy, r, [[0, c], [0.35, alpha(c, 0.45)], [1, alpha(c, 0)]]); x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); };
export const say = (x, str, cx, cy, sz, col, ink = null, w = 0.25) => { x.font = `bold ${sz}px KizunaRound, "Hiragino Maru Gothic ProN", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (ink) { x.lineJoin = 'round'; x.strokeStyle = ink; x.lineWidth = sz * w; x.strokeText(str, cx, cy); } x.fillStyle = col; x.fillText(str, cx, cy); };
// きずなの紋章（金の わ・星・下で むすんだ リボン）
export function crest(x, cx, cy, r, col = '#ffd23a', o = {}) {
  at(x, cx, cy, r / 10, () => {
    const ring = el(0, 0, 9.2); ring.addPath(el(0, 0, 6.9));
    x.fillStyle = vgrad(x, -10, 10, [[0, lite(col, 0.6)], [0.5, col], [1, shade(col, 0.35)]]); x.fill(ring, 'evenodd');
    if (!o.soft) { L(x, el(0, 0, 9.2), o.ink || INK, 0.8); L(x, el(0, 0, 6.9), o.ink || INK, 0.6); }
    S(x, P('M-7.5 5 Q-3 8 0 7.4 Q3 8 7.5 5 L8.6 10 L5 9.4 L3.4 12 L0 9.4 L-3.4 12 L-5 9.4 L-8.6 10 Z'), col, { d: 1, lw: 0.7, line: o.soft ? null : o.ink });
    S(x, starP(0, -0.4, 6.4), lite(col, 0.35), { d: 1.1, lw: 0.7, line: o.soft ? null : o.ink });
  });
}

// ───────────── しまって おく ところ ─────────────
const ART = new Map(), SCN = new Map(), store = new Map();
let used = 0;
export function art(name, w, h, paint, res = RES) { ART.set(name, { w, h, paint, res }); }
export function scene(name, paint, live = null) { SCN.set(name, { paint, live }); }
export const O11_ART = ART, O11_SCENES = SCN;
function keep(key, make) {
  let c = store.get(key);
  if (c !== undefined) { store.delete(key); store.set(key, c); return c; }
  try { c = has() ? make() : null; } catch (e) { console.error(`[o11] ${key}`, e); c = null; }
  store.set(key, c);
  used += c ? c.width * c.height : 0;
  for (const [k, v] of store) { if (used <= CAP || k === key) break; used -= v ? v.width * v.height : 0; store.delete(k); }
  return c;
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
export function spr(name) {
  const A = ART.get(name);
  if (!A) return null;
  return keep(name, () => { const c = canvas(A.w * A.res, A.h * A.res), x = c.getContext('2d'); x.scale(A.res, A.res); x.translate(A.w / 2, A.h / 2); A.paint(x); return c; });
}
// 使った 人の いまの すがた（その 人の 見た目・職業・装備の、ゲームの 絵 そのまま）を 大きく 出す 時の 絵の なまえ。人で なければ null
export function meArt(c) {
  const w = c.who;
  if (!w || !w.job) return null;
  const look = w.look || {}, ek = equipKey(w.eq || undefined, w.job), name = `me|${heroLookKey(look)}|${w.job}|${ek}`;
  if (!ART.has(name)) { for (const k of ART.keys()) if (k.startsWith('me|')) ART.delete(k); art(name, 21, 25, (x) => { const h = heroRoomy(look, w.job, ek, 'down', 0); x.drawImage(h, -10.5, -12.5, 21, 25); }, 8); }
  return name;
}
// 1色で そめた うつし（かげ・ひかり）
export function sil(name, color) {
  return keep(`${name}|${color}`, () => { const s = spr(name); if (!s) return null; const c = canvas(s.width, s.height), x = c.getContext('2d'); x.drawImage(s, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; });
}
// 背景は かきかたを ならび（[f, f, …]）に すると、用意する 時に 1コマ 1つずつ 描ける
const half = new Map();
function scn(name, steps = 99) {
  const A = SCN.get(name);
  if (!A) return null;
  const key = `@${name}`, F = Array.isArray(A.paint) ? A.paint : [A.paint];
  if (!store.has(key) && has()) {
    let h = half.get(name);
    if (!h) { const c = canvas(256 * BRES, 144 * BRES), x = c.getContext('2d'); x.scale(BRES, BRES); x.lineJoin = 'round'; x.lineCap = 'round'; h = { c, x, i: 0 }; half.set(name, h); }
    try { while (h.i < F.length && steps-- > 0) F[h.i++](h.x); } catch (e) { console.error(`[o11] ${name}`, e); h.i = F.length; }
    if (h.i < F.length) return null;
    half.delete(name);
    return keep(key, () => h.c);
  }
  return keep(key, () => null);
}
// ためる 間に、その 技の 絵を 1コマ 1まいずつ 用意する（はじめて 使う 時の ひっかかりを へらす）。play を からの fx で 1回 うごかして 名前を あつめる
export function warmUp(play, fx, mk, ms) {
  if (!has()) return;
  const rec = [], f = Object.create(fx);
  f.add = (p) => { rec.push(p); }; f.parts = [];
  try { play(f, mk(f)); } catch { return; }
  const jobs = [], seen = new Set();
  const add = (k, fn) => { if (!seen.has(k)) { seen.add(k); if (!store.has(k)) jobs.push(fn); } };
  rec.sort((a, b) => (a.delay || 0) - (b.delay || 0));
  for (const p of rec) {
    if (p.kind === 'o11Back' && SCN.has(p.v)) { const A = SCN.get(p.v); if (!seen.has(`@${p.v}`) && !store.has(`@${p.v}`)) (Array.isArray(A.paint) ? A.paint : [0]).forEach(() => jobs.push(() => scn(p.v, 1))); seen.add(`@${p.v}`); }
    else if (p.img && ART.has(p.img)) { add(p.img, () => spr(p.img)); if (p.ghostCol && p.ghost) add(`${p.img}|${p.ghostCol}`, () => sil(p.img, p.ghostCol)); if (p.flashAt !== undefined) add(`${p.img}|#ffffff`, () => sil(p.img, '#ffffff')); }
    else if (p.pal && p.C) { for (const q of ['head', 'body', 'tail', 'leg']) add(`dr_${p.pal}_${q}`, () => spr(`dr_${p.pal}_${q}`)); add(`dr_${p.pal}_body3`, () => body3(p.pal, spr(`dr_${p.pal}_body`))); }
  }
  const gap = Math.max(4, Math.min(16, (ms || 200) / (jobs.length + 1)));
  jobs.forEach((fn, i) => fx.at(8 + i * gap, fn));
  // 背景は ためる 間に もう 変わりはじめる（続けて 大技が 出ても、明るい 野原に もどって また 暗く ならない。目に やさしい）
  const b = rec.find((p) => p.kind === 'o11Back' && !(p.delay > 0));
  if (b && ms > 60) { const live = fx.parts.some((p) => p.kind === 'o11Back' && p.v === b.v && !(p.delay > 0)), n = store.has(`@${b.v}`) ? 0 : [].concat(SCN.get(b.v).paint).length, d = n ? 8 + n * gap : 1; fx.add({ ...b, delay: d, fin: live ? 40 : 130, fout: 60, life: Math.max(120, ms - d + (b.fin ?? 200) + 60) }); }
}

// なめらかな 線（Catmull-Rom）
export function curve(ctrl, steps = 14) {
  const pts = [], n = ctrl.length;
  const f = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < n - 1; i++) { const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(n - 1, i + 2)]; for (let k = 0; k < steps; k++) { const t = k / steps; pts.push([f(p0[0], p1[0], p2[0], p3[0], t), f(p0[1], p1[1], p2[1], p3[1], t)]); } }
  pts.push(ctrl[n - 1].slice());
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, total: cum[cum.length - 1] || 1 };
}
// 線の 上の 点 [x, y, むき]
function onCurve(C, d, hint = 1) {
  const { pts, cum, total } = C;
  if (d <= 0) { const a = pts[0], b = pts[1]; const an = Math.atan2(b[1] - a[1], b[0] - a[0]); return [a[0] + Math.cos(an) * d, a[1] + Math.sin(an) * d, an, 1]; }
  if (d >= total) { const a = pts[pts.length - 2], b = pts[pts.length - 1]; const an = Math.atan2(b[1] - a[1], b[0] - a[0]); return [b[0] + Math.cos(an) * (d - total), b[1] + Math.sin(an) * (d - total), an, pts.length - 1]; }
  let lo = 1, hi = pts.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cum[m] < d) lo = m + 1; else hi = m; }
  const i = lo, u = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
  const a = pts[i - 1], b = pts[i];
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0]), i];
}

// ───────────── つぶの かきかた ─────────────
const envf = (p, fin = 80, fout = 180) => clamp01(p.age / Math.max(1, p.fin ?? fin)) * clamp01((p.life - p.age) / Math.max(1, p.fout ?? fout));
const eases = { lin: (t) => t, out: easeOut, in: (t) => t * t, io: easeInOut, back: (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2) };
// kf と おなじ キー。5ばんめの あとに その 区間の ease（文字）も 書ける: [ms, x, y, s, rot, a, 'out']
export function kf2(keys, age, ease = 'io') {
  let i = 0; while (i < keys.length - 1 && age > keys[i + 1][0]) i++;
  const A = keys[i], B = keys[Math.min(keys.length - 1, i + 1)];
  const v = (K, j, d) => { for (let q = keys.indexOf(K); q >= 0; q--) if (keys[q][j] !== undefined && typeof keys[q][j] === 'number') return keys[q][j]; return d; };
  const u = B === A || age <= A[0] ? 0 : clamp01((age - A[0]) / Math.max(1, B[0] - A[0]));
  const e = (eases[typeof B[6] === 'string' ? B[6] : ease] || easeInOut)(u);
  return [1, 2, 3, 4, 5].map((j) => { const d = [0, 0, 1, 0, 1][j - 1]; const a = v(A, j, d), b = v(B, j, a); return a + (b - a) * e; });
}
function stamp(x, img, w, h, px, py, s, r, a, flip, sx = 1, sy = 1) {
  x.save(); x.globalAlpha = Math.min(1, a); x.translate(px, py); if (r) x.rotate(r); x.scale(s * sx * (flip ? -1 : 1), s * sy);
  x.drawImage(img, -w / 2, -h / 2, w, h); x.restore();
}
function drawSpr(x, p) {
  const e = envf(p);
  if (e <= 0.004) return;
  const A = ART.get(p.img);
  let [px, py, s, r, a] = p.keys ? kf2(p.keys, p.age, p.ease) : [p.x, p.y, p.s ?? 1, p.rot ?? 0, 1];
  p.x = px; p.y = py;
  a *= e * (p.a ?? 1);
  s *= p.z ?? 1;
  if (p.bob) py -= Math.abs(Math.sin(p.age / (p.bobMs || 90) + (p.ph || 0))) * p.bob;
  if (p.sway) r += Math.sin(p.age / (p.swayMs || 130) + (p.ph || 0)) * p.sway;
  if (p.spin) r += p.spin * p.age / 1000;
  if (A?.round) r = 0; // まるい けむりは 回しても 同じに 見える（回さない ほうが 3ばい 軽い）
  if (p.shakeA) { px += (hash(Math.floor(p.age / 24) + 1) - 0.5) * p.shakeA; py += (hash(Math.floor(p.age / 24) + 9) - 0.5) * p.shakeA; }
  if (p.pulse) s *= 1 + Math.sin(p.age / (p.pulseMs || 110)) * p.pulse;
  if (p.glow && a > 0.02) { x.globalCompositeOperation = 'lighter'; softGlow(x, px, py, (p.glowR || Math.max(A?.w || 20, A?.h || 20) * 0.75) * s, p.glow, a * (p.glowA ?? 0.6)); }
  if (!A) return;
  const img = spr(p.img);
  if (!img) return;
  x.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
  if (p.ghost && p.keys) for (let g = p.ghost; g >= 1; g--) { const q = kf2(p.keys, Math.max(0, p.age - g * (p.ghostMs || 34)), p.ease); if (Math.hypot(q[0] - px, q[1] - py) > 1.5) stamp(x, p.ghostCol ? sil(p.img, p.ghostCol) || img : img, A.w, A.h, q[0], q[1], q[2] * (p.z ?? 1), A.round || A.orb ? 0 : q[3], a * 0.34 * (1 - g / (p.ghost + 1)), p.flip); }
  const sq = p.squash ? 1 + p.squash * Math.sin(p.age / (p.bobMs || 90) * 2 + (p.ph || 0) * 2) : 1;
  if (p.wipe) { // 下から（または 左から）あらわれる
    const u = easeOut(clamp01(p.age / p.wipe)); x.save(); x.beginPath();
    if (p.wipeDir === 'x') x.rect(px - A.w * s / 2, py - A.h * s / 2, A.w * s * u, A.h * s); else x.rect(px - A.w * s, py + A.h * s / 2 - A.h * s * u, A.w * s * 2, A.h * s * u + 1);
    x.clip(); stamp(x, img, A.w, A.h, px, py, s, r, a, p.flip); x.restore();
  } else stamp(x, img, A.w, A.h, px, py, s, r, a, p.flip, 1 / Math.sqrt(sq), sq);
  if (p.flashAt !== undefined && p.age > p.flashAt && p.age < p.flashAt + 160) { const w = sil(p.img, '#ffffff'); if (w) stamp(x, w, A.w, A.h, px, py, s, r, a * (1 - (p.age - p.flashAt) / 160) * 0.8, p.flip); }
}
// 竜: head・body・tail の 絵（axfx-o11-art-dragon.js の art `dr_色_…`）を 線に そって ならべる
// p: { C（curve）, d0 → d1（あたまの すすむ 道の り）, travel, len, w, pal, legs, amp, fly }
// からだ 3まいを 0.6ずつ ずらして つないだ 絵（しっぽ がわ → 頭 がわの じゅんに かさねる）
const body3 = (pal, body) => (body?.width && has() ? keep(`dr_${pal}_body3`, () => {
  const k = body.width / 0.95, c = canvas(Math.ceil(k * 2.15), body.height), x = c.getContext('2d');
  for (let i = 0; i < 3; i++) x.drawImage(body, i * k * 0.6, 0);
  return c;
}) : null);
function drawDragon(x, p) {
  const e = envf(p, 120, 220);
  if (e <= 0.004) return;
  const body = spr(`dr_${p.pal}_body`), head = spr(`dr_${p.pal}_head`), tail = spr(`dr_${p.pal}_tail`), leg = p.legs === false ? null : spr(`dr_${p.pal}_leg`);
  const u = clamp01(p.age / p.travel), k = (eases[p.ease] || eases.io)(u);
  const D = lerp(p.d0, p.d1, k);
  const w = p.w, len = p.len;
  const H = onCurve(p.C, D);
  p.x = H[0]; p.y = H[1];
  if (p.glow) { x.globalCompositeOperation = 'lighter'; for (let s = 0; s < len; s += w * 3) { const q = onCurve(p.C, D - s); if (q[0] > -20 && q[0] < 276 && q[1] > -20 && q[1] < 164) softGlow(x, q[0], q[1], w * 1.5, p.glow, e * 0.42); } }
  if (!body) return;
  x.globalCompositeOperation = p.add ? 'lighter' : 'source-over';
  const step = w * 0.5, sw = (s) => Math.sin(s / (w * 1.9) - p.age / 95) * (p.amp ?? w * 0.22) * clamp01(s / (w * 2));
  const put = (img, s, bw, bh, ox = 0) => {
    const q = onCurve(p.C, D - s), n = q[2] + Math.PI / 2, o = sw(s);
    const far = Math.max(bw, bh) * 0.75 + Math.abs(ox) + 4;
    if (q[0] < -far || q[0] > 256 + far || q[1] < -far || q[1] > 144 + far) return; // 画面の そと
    const flip = Math.cos(q[2]) < 0;
    // 1ぴきで 60まい はるので、save・restore の かわりに 場所を じかに きめる（同じ 所に はる）
    const co = Math.cos(q[2]), si = Math.sin(q[2]), f = flip ? -1 : 1, px = q[0] + Math.cos(n) * o, py = q[1] + Math.sin(n) * o;
    if (M) x.setTransform(M.a * co + M.c * si, M.b * co + M.d * si, (M.c * co - M.a * si) * f, (M.d * co - M.b * si) * f, M.a * px + M.c * py + M.e, M.b * px + M.d * py + M.f);
    else { x.save(); x.translate(px, py); x.rotate(q[2]); if (flip) x.scale(1, -1); }
    x.drawImage(img, -bw / 2 + ox, -bh / 2, bw, bh);
    if (!M) x.restore();
  };
  const M = x.getTransform?.();
  x.globalAlpha = e * (p.a ?? 1);
  const th = (s) => { const v = s / len; return w * (v < 0.12 ? lerp(0.78, 1, v / 0.12) : v > 0.45 ? lerp(1, 0.22, (v - 0.45) / 0.55) : 1); };
  if (tail) put(tail, len + w * 0.4, w * 1.9, w * 1.5);
  // 細い しっぽの ほうほど こまかく ならべる（すきまを あけない）
  const S = []; for (let s = step; s < len && S.length < 64; s += th(s) * 0.6) S.push(s);
  const a = S.findIndex((s) => s > len * 0.24), b = S.findIndex((s) => s > len * 0.6);
  // まがりと 太さの かわりが 小さい 所は、3まい つないだ 絵で はる（はる 数が 1/3。見た目は 同じ）
  const tri = body3(p.pal, body), turn = (s0, s1) => { const d = onCurve(p.C, D - s0)[2] - onCurve(p.C, D - s1)[2]; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  for (let i = S.length - 1; i >= 0; i--) {
    const s = S[i], t = th(s), m = i - 1, n = i - 2, at = (q) => leg && (q === a || q === b);
    if (tri && n >= 0 && !at(i) && !at(m) && !at(n) && th(S[n]) < t * 1.1 && t < th(S[n]) * 1.1 && turn(S[n], s) < 0.13) { const u = th(S[m]); put(tri, S[m], u * 2.15, u * 1.62); i -= 2; continue; }
    if (at(i)) put(leg, s, t * 2, t * 2.7, 0);
    put(body, s, t * 0.95, t * 1.62);
  }
  if (head) put(head, -w * 0.55, w * 3.4, w * 3.12);
  if (M) x.setTransform(M);
}
// 花が ひらく: 花びら 1まいの 絵（img。ねもとが 下の まん中）を 3かさねの 輪に。p: { x, y, r, open, img, n, rot, core }
function drawHana(x, p) {
  const e = envf(p, 40, 200), A = ART.get(p.img), img = spr(p.img);
  if (e <= 0.004 || !img) return;
  x.globalCompositeOperation = 'source-over';
  const k = p.r / A.h;
  for (let g = 0; g < 3; g++) {
    const n = [p.n || 9, 8, 6][g], u = clamp01((p.age - (2 - g) * 0.12 * p.open) / (p.open * 0.76)), b = 1 + 1.9 * Math.pow(u - 1, 3) + 0.9 * Math.pow(u - 1, 2), z = [1, 0.74, 0.48][g] * k * (0.12 + 0.88 * b);
    x.globalAlpha = e * (p.a ?? 1);
    for (let i = 0; i < n; i++) { x.save(); x.translate(p.x, p.y); x.rotate((i + g * 0.5) / n * TAU + (p.rot || 0) + (1 - u) * 0.9 + p.age / 4200); x.scale(z * (0.55 + 0.45 * u), z); x.drawImage(img, -A.w / 2, -A.h, A.w, A.h); x.restore(); }
  }
  if (p.core) { const c = spr(p.core), C = ART.get(p.core), q = clamp01(p.age / p.open - 0.3) * p.r / 60; if (c && q > 0) stamp(x, c, C.w, C.h, p.x, p.y, q, p.age / 1600, e * (p.a ?? 1)); }
}
export const O11_FINE = {
  o11Hana(x, p) { drawHana(x, p); },
  o11Spr(x, p) { drawSpr(x, p); },
  o11Dragon(x, p) { drawDragon(x, p); },
  // 筆で はらった ような 斬り（x0,y0 → x1,y1。bow … ふくらみ、w … 太さ、col・core）。sweep で のびて、のこって、細く 消える
  o11Cut(x, p) {
    const u = clamp01(p.age / (p.sweep || 90)), v = clamp01((p.age - (p.sweep || 90) - (p.hold || 60)) / Math.max(1, p.life - (p.sweep || 90) - (p.hold || 60)));
    const a = 1 - v * v; if (a <= 0.01) return;
    const dx = p.x1 - p.x0, dy = p.y1 - p.y0, Ln = Math.hypot(dx, dy) || 1, nx = -dy / Ln, ny = dx / Ln, bow = p.bow || 0;
    const pt = (t) => { const b = Math.sin(t * Math.PI) * bow; return [p.x0 + dx * t + nx * b, p.y0 + dy * t + ny * b]; };
    const t0 = v * 0.35, t1 = easeOut(u), N = 16;
    const blade = (w) => { x.beginPath(); const back = []; for (let i = 0; i <= N; i++) { const q = i / N, t = lerp(t0, t1, q), [bx, by] = pt(t), h = w * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, Math.pow(q, 1.5)))), 0.8) * (1 - v * 0.75); if (i) x.lineTo(bx + nx * h, by + ny * h); else x.moveTo(bx, by); back.push([bx - nx * h * 0.55, by - ny * h * 0.55]); } for (let i = N; i >= 0; i--) x.lineTo(back[i][0], back[i][1]); x.closePath(); x.fill(); };
    x.globalCompositeOperation = 'source-over';
    if (p.ink) { x.globalAlpha = a * 0.85; x.fillStyle = p.ink; blade(p.w * 1.5); }
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * 0.4; x.fillStyle = p.col; blade(p.w * 2.1);
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.fillStyle = p.col; blade(p.w);
    x.fillStyle = p.core || '#ffffff'; blade(p.w * 0.45);
    if (u < 1) { const [hx, hy] = pt(t1); x.globalCompositeOperation = 'lighter'; softGlow(x, hx, hy, p.w * 4, p.core || '#ffffff', 0.9); }
  },
  // 光の すじ（うしろから さす 光・後光）。n 本、r、ゆっくり 回る
  o11Fan(x, p) { const a = envf(p, 160, 260) * (p.a ?? 0.35); if (a <= 0.01) return; fan(x, p, a); },
  // 地面に ふくらむ 光の ドーム（ばくはつ）。r … さいごの 半径、cols [そと, 中, しん]
  o11Dome(x, p) {
    const u = clamp01(p.age / (p.grow || 260)), k = easeOut(u), a = clamp01((p.life - p.age) / (p.fout || 420)) * (p.a ?? 1);
    if (a <= 0.01) return;
    const r = p.r * (0.15 + 0.85 * k) * (1 + (p.age / p.life) * 0.08), sy = p.sy ?? 0.62;
    const C = p.cols || ['#ff8a2a', '#ffd23a', '#ffffff'];
    x.save(); x.beginPath(); x.rect(-20, -40, 300, p.y + 44); x.clip(); x.translate(p.x, p.y); x.scale(1, sy);
    x.globalCompositeOperation = 'source-over';
    [[1, C[0], 0.5], [0.8, C[1], 0.75], [0.5, C[2], 0.95]].forEach(([q, c, aa]) => { x.globalAlpha = a * aa; disc(x, 0, 0, r * q * (q < 0.6 ? 1 - 0.5 * (p.age / p.life) : 1), c); });
    x.globalAlpha = a; x.strokeStyle = C[2]; x.lineWidth = 1.6; x.beginPath(); x.arc(0, 0, r, Math.PI, TAU); x.stroke();
    x.restore();
    x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * 0.8; x.fillStyle = C[1]; x.beginPath(); x.ellipse(p.x, p.y, r * 1.15, 3.2, 0, 0, TAU); x.fill();
  },
  // 光の 川（curve に そって 流れる 太い すじ。水・風・気）。w、cols [ふち, 中, しん]、flow … 流れる はやさ
  o11Stream(x, p) {
    const a = envf(p, 60, 200) * (p.a ?? 1); if (a <= 0.01) return;
    const g = (eases[p.ease] || easeOut)(clamp01(p.age / (p.grow || 200))), T = p.C.total, tail = p.tail ? Math.max(0, g * T - p.tail) : clamp01((p.age - (p.life - (p.fall || 0))) / Math.max(1, p.fall || 1)) * T * (p.fall ? 1 : 0);
    const head = g * T; if (head - tail < 1) return;
    const N = Math.max(4, Math.min(34, Math.round((head - tail) / 6)));
    const w0 = p.w, wv = (q) => w0 * (p.taper === false ? 1 : 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.12 + q * 0.75))) * (1 + 0.12 * Math.sin(q * 17 - p.age / 45));
    const qs = Array.from({ length: N + 1 }, (_, i) => { const q = i / N, o = onCurve(p.C, lerp(tail, head, q)); return [o[0], o[1], o[2] + Math.PI / 2, wv(q)]; });
    const rib = (m, off = 0) => { x.beginPath(); qs.forEach(([px, py, n, w], i) => { const X = px + Math.cos(n) * (w * m + off), Y = py + Math.sin(n) * (w * m + off); i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); for (let i = N; i >= 0; i--) { const [px, py, n, w] = qs[i]; x.lineTo(px - Math.cos(n) * w * m, py - Math.sin(n) * w * m); } x.closePath(); x.fill(); };
    const C = p.cols;
    if (p.glow !== false) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = a * 0.3; x.fillStyle = C[0]; rib(1.7); }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = a; x.fillStyle = C[0]; rib(1); x.fillStyle = C[1]; rib(0.68); x.fillStyle = C[2]; rib(0.26);
    // 流れる 白い すじ
    x.strokeStyle = C[2]; x.lineWidth = Math.max(0.6, w0 * 0.09);
    for (let j = 0; j < (p.lines ?? 5); j++) { const off = (hash(j + 3) - 0.5) * 1.5, ph = (hash(j * 7 + 1) + p.age / (p.flow || 420)) % 1, l = 0.16; x.globalAlpha = a * 0.8 * Math.sin(ph * Math.PI); x.beginPath(); for (let i = 0; i <= 6; i++) { const q = clamp01(ph + (i / 6) * l), o = onCurve(p.C, lerp(tail, head, q)), n = o[2] + Math.PI / 2, X = o[0] + Math.cos(n) * wv(q) * off, Y = o[1] + Math.sin(n) * wv(q) * off; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
  },
  // よこ いっぱいの しょうげき波（地面を はう。x … まん中、y … 地面）
  o11Quake(x, p) {
    const u = clamp01(p.age / p.life), k = easeOut(u), a = 1 - u; if (a <= 0.01) return;
    x.globalCompositeOperation = 'source-over';
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const d = k * p.r * (0.35 + i * 0.11), h = (p.h || 16) * (1 - u) * (0.4 + hash(i + (p.seed || 0)) * 0.8) * (0.5 + i * 0.09), bx = p.x + s * d; x.globalAlpha = a; x.fillStyle = p.col || '#e8d8b8'; x.beginPath(); x.moveTo(bx - 5, p.y + 2); x.lineTo(bx + s * 4, p.y - h); x.lineTo(bx + 5, p.y + 2); x.closePath(); x.fill(); x.fillStyle = p.core || '#ffffff'; x.globalAlpha = a * 0.7; x.beginPath(); x.moveTo(bx - 2, p.y + 2); x.lineTo(bx + s * 3, p.y - h * 0.7); x.lineTo(bx + 2, p.y + 2); x.closePath(); x.fill(); }
  },
};
function fan(x, p, a) {
  const n = p.n || 12, rot = (p.rot0 || 0) + p.age / 1000 * (p.spin ?? 0.35), r = p.r || 200;
  x.globalCompositeOperation = p.add === false ? 'source-over' : 'lighter'; x.fillStyle = p.color || '#ffe8a0'; x.globalAlpha = a;
  x.beginPath(); for (let i = 0; i < n; i++) { const b = rot + (i / n) * TAU, h = (TAU / n) * 0.24 * (0.7 + hash(i) * 0.8); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(b - h) * r, p.y + Math.sin(b - h) * r); x.lineTo(p.x + Math.cos(b + h) * r, p.y + Math.sin(b + h) * r); x.closePath(); } x.fill();
}
Object.assign(O11_FINE, useBack({
  o11Back(x, p, t, fx) {
    const e = backEnv(p); if (e <= 0.004) return;
    // 同じ 背景が もう しっかり 出て いる（ためる 間の ぶん と 重なる 所）→ 2かい かかない
    if (fx?.parts && fx.parts.some((q) => q !== p && q.kind === 'o11Back' && q.v === p.v && !(q.delay > 0) && (backEnv(q) > e || (backEnv(q) === e && fx.parts.indexOf(q) < fx.parts.indexOf(p))) && backEnv(q) > 0.98)) return;
    const c = scn(p.v), A = SCN.get(p.v);
    // のばさずに そのまま うつす（軽い）
    if (c) { x.globalAlpha = e * (p.a ?? 1); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, 256, 144); if (c.width) { x.drawImage(c, 0, 0, 3, 432, -4, 0, 4, 144); x.drawImage(c, 765, 0, 3, 432, 256, 0, 4, 144); } x.imageSmoothingEnabled = true; if (x.globalAlpha >= 1 && fx) fx.covered = true; }
    if (A?.live) { x.save(); A.live(x, p, e); x.restore(); }
  },
  // 敵の うしろを とおる 絵・光・竜
  o11BSpr(x, p) { drawSpr(x, p); },
  o11BHana(x, p) { drawHana(x, p); },
  o11BDragon(x, p) { drawDragon(x, p); },
  o11BStream(x, p) { O11_FINE.o11Stream(x, p); },
  o11BFan(x, p) { const a = envf(p, 160, 260) * (p.a ?? 0.35); if (a > 0.01) fan(x, p, a); },
  o11BGlow(x, p, t, fx) { if (p.ask && p.lit === undefined) p.lit = fx?.guard ? fx.guard.take() : true; const a = envf(p, 160, 260) * (p.a ?? 0.6) * (p.lit === false ? 0.2 : 1); if (a > 0.01) { x.globalCompositeOperation = 'lighter'; softGlow(x, p.x, p.y, p.r * (1 + 0.06 * Math.sin(p.age / 90)), p.color, a); } },
}));

// ── 幻の 仕上げ（幻の 職業の 大技だけ）: 虹と 金の ふち・足もとの 紋章の わ
// 第138回: 絵を 回して つぶして はると とても 重い（1まい 3ms）ので、線の まま かく。同じ 色・太さの 物は 1つの 道に まとめる
let RINGS = null;
const rings = () => RINGS || (RINGS = (() => {
  const all = (n, r0, f) => { const q = new Path2D(); for (let i = 0; i < n; i++) if (f(i)) q.addPath(f(i), new DOMMatrix().rotate(r0 + i * 360 / n)); return q; };
  const tick = P('M-4 -86 L4 -86 M-4 -90 L4 -90 M0 -94 L0 -83');
  return {
    circles: [[106, 2.4, 1], [100, 0.9, 0.8], [78, 1.6, 1], [74, 0.7, 0.7], [44, 1.4, 0.9]].map(([r, w, a]) => [el(0, 0, r), w, a]),
    stars: all(24, 0, (i) => i % 3 === 0 && starP(0, -89, 8)), ticks: all(24, 0, (i) => i % 3 > 0 && tick), dia: all(12, 0, () => P('M0 -58 L3 -52 L0 -46 L-3 -52 Z')),
    penta: [starP(0, 0, 73, 0.382, 5, 0), starP(0, 0, 73, 0.382, 5, TAU / 10)],
  };
})());
function drawRing(x, a) {
  const R = rings(), st = (q, c, w, k = 1) => { x.globalAlpha = a * k; x.strokeStyle = c; x.lineWidth = w; x.stroke(q); }, fl = (q, c) => { x.globalAlpha = a; x.fillStyle = c; x.fill(q); };
  for (const [q, w, k] of R.circles) st(q, '#ffc23a', w, k);
  fl(R.stars, '#ffd05a'); st(R.ticks, '#ffb52a', 1.4);
  st(R.penta[0], '#ffc84a', 1.8); st(R.penta[1], '#ffb43c', 1, 0.6);
  fl(R.dia, '#ffb52a');
}
// ふちの 虹と 金の かざり（まん中は あいて いる）
art('gen_edge', 256, 144, (x) => {
  x.translate(-128, -72);
  const g = x.createLinearGradient(0, 0, 256, 144); ['#ffd84a', '#ff8ab8', '#b88aff', '#6ac8ff', '#7af0b0', '#ffe27a', '#ffb04a'].forEach((c, i) => g.addColorStop(i / 6, c));
  for (let i = 0; i < 9; i++) { x.globalAlpha = 0.34 * (1 - i / 9) ** 2; x.strokeStyle = g; x.lineWidth = 2; x.strokeRect(i * 1.6 + 1, i * 1.6 + 1, 254 - i * 3.2, 142 - i * 3.2); }
  x.globalAlpha = 1; x.strokeStyle = g; x.lineWidth = 1.5; x.strokeRect(0.9, 0.9, 254.2, 142.2);
  for (const [a, b, sx, sy] of [[0, 144, 1, -1], [256, 144, -1, -1], [0, 0, 1, 1], [256, 0, -1, 1]]) { x.save(); x.translate(a, b); x.scale(sx, sy); const q = P('M2 26 Q3 9 9 5 Q15 2 30 2 M2 18 Q9 17 11 11 Q17 9 20 2 M5 24 Q12 25 13 19 M24 5 Q25 12 19 13'); L(x, q, 'rgba(90,40,10,0.7)', 2.6); L(x, q, '#ffe08a', 1.4); S(x, starP(8, 8, 5), '#ffd83a', { d: 0.8, lw: 0.8 }); x.restore(); }
}, 3);
O11_FINE.o11Edge = (x, p) => {
  const e = envf(p, 260, 360) * (p.a ?? 1), c = e > 0.01 && spr('gen_edge'); if (!c) return;
  // ふちだけ うつす（まん中は とうめいなので かかない）
  x.globalAlpha = e * (0.82 + 0.18 * Math.sin(p.age / 130)); const R3 = 3; x.imageSmoothingEnabled = false; for (const [a, b, w, h] of [[0, 0, 32, 28], [224, 0, 32, 28], [0, 116, 32, 28], [224, 116, 32, 28], [32, 0, 192, 12], [32, 132, 192, 12], [0, 28, 12, 88], [244, 28, 12, 88]]) x.drawImage(c, a * R3, b * R3, w * R3, h * R3, a, b, w, h);
  x.imageSmoothingEnabled = true;
  // ふちを 走る 光
  x.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const u = (p.age / 1500 + i / 4) % 1 * 800, q = u < 256 ? [u, 1] : u < 400 ? [255, u - 256] : u < 656 ? [656 - u, 143] : [1, 800 - u]; softGlow(x, q[0], q[1], 13, i % 2 ? '#fff6c8' : '#ffd8f0', e * 0.9); }
};
O11_FINE.o11Ring = () => {};
AX_BACK.o11Ring = (x, p) => {
  const e = envf(p, 200, 420) * (p.a ?? 0.8); if (!(e > 0.01) || !has()) return;
  const k = easeOut(clamp01(p.age / 300)), k2 = 1 + clamp01((p.age - p.hit) / 300) * 0.35;
  for (const [s, dir, a] of [[1, 1, 1], [0.5, -1.7, 0.85]]) { x.save(); x.translate(p.x, p.y); x.scale(1, 0.27); x.rotate(dir * p.age / 900); const z = p.s * s * (0.3 + 0.7 * k) * k2; x.scale(z, z); x.lineJoin = 'round'; x.lineCap = 'round'; drawRing(x, e * a); x.restore(); }
};

// 光の 絵（64ドット）を 大きく のばしても なめらかに
for (const T of [O11_FINE, AX_BACK]) for (const k of Object.keys(T)) if (k.startsWith('o11')) { const f = T[k]; T[k] = (x, p, t, fx) => { x.imageSmoothingEnabled = true; f(x, p, t, fx); x.imageSmoothingEnabled = false; }; }

// ───────────── 足しかた ─────────────
export const put = (c, kind, o) => { c.fx.add({ kind, x: o.keys ? o.keys[0][1] : o.x ?? c.center.x, y: o.keys ? o.keys[0][2] : o.y ?? c.center.y, life: o.life ?? 600, ...o }); };
export const sprite = (c, img, o) => put(c, o.behind ? 'o11BSpr' : 'o11Spr', { img, ...o, ...(o.behind ? { back: true } : {}) });
export const back = (c, v, o = {}) => put(c, 'o11Back', { v, x: 128, y: 72, life: c.len, fin: 200, fout: 360, back: true, ...o });
export const fanFx = (c, x, y, o = {}) => put(c, o.behind ? 'o11BFan' : 'o11Fan', { x, y, ...o, ...(o.behind ? { back: true } : {}) });
export const bglow = (c, x, y, r, color, o = {}) => put(c, 'o11BGlow', { x, y, r, color, back: true, ...o });
export const cut = (c, x0, y0, x1, y1, o = {}) => put(c, 'o11Cut', { x: x1, y: y1, x0, y0, x1, y1, w: 5, col: '#8ad8ff', life: 380, ...o });
export const dome = (c, x, y, r, cols, o = {}) => put(c, 'o11Dome', { x, y, r, cols, life: 760, ...o, a: (o.a ?? 1) * (0.15 + 0.85 * calm(c)) });
export const quakeFx = (c, x, y, o = {}) => put(c, 'o11Quake', { x, y, r: 130, life: 460, seed: rnd(0, 99), ...o });
export function stream(c, ctrl, o = {}) { const C = curve(ctrl); const e = ctrl[ctrl.length - 1]; put(c, o.behind ? 'o11BStream' : 'o11Stream', { C, x: e[0], y: e[1], w: 9, cols: ['#3a8ae8', '#8ad8ff', '#ffffff'], life: 700, ...o, ...(o.behind ? { back: true } : {}) }); return C; }
export function dragon(c, pal, ctrl, o = {}) { const C = curve(ctrl); const len = o.len ?? 90; put(c, o.behind ? 'o11BDragon' : 'o11Dragon', { pal, C, len, w: 9, d0: 0, d1: C.total + (o.exit ? len + 30 : 0), travel: 700, life: 900, x: ctrl[0][0], y: ctrl[0][1], ...o, ...(o.behind ? { back: true } : {}) }); return C; }
// まるく まがる 道（2次の 曲線を 8つの 点に）
export const bez = (x0, y0, cx, cy, x1, y1, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; });
// 大きな 当たりの 時の やわらかい 光（全面の 白い 光の かわり。目に やさしい。続けて 光る 時は render/flashguard.js に きいて うすく する）
// 速い 設定では 光と 光の 間が つまるので、大きな 光を うすく する
export const calm = (c) => (c.fx.tempo > 1.4 ? 0.12 : 1);
export const bloom = (c, x, y, delay, color = '#fff4d8', r = 170) => { bglow(c, x, y, r, color, { delay, life: 460, fin: 60, fout: 380, a: 0.58 * calm(c), ask: true }); c.fx.glow(x, y, { color, r: r * 0.55, delay, life: 300, alpha: 0.6 * calm(c) }); };
// もこもこの 爆発（fire・smoke・white・dark・pink・aqua … axfx-o11-art-base.js の puff_〜）
export function puffs(c, x, y, o = {}) {
  const { v = 'fire', n = 7, r = 26, s = 1, delay = 0, life = 620, rise = 14, gap = 22, sy = 0.7 } = o;
  for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = Math.sqrt(hash(i * 3.7 + 1)) * r, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * sy, z = s * rnd(0.7, 1.25); sprite(c, `puff_${v}`, { behind: o.behind, keys: [[0, lerp(x, px, 0.3), lerp(y, py, 0.3), z * 0.25], [150, px, py, z, 0, 1, 'out'], [life, px + (px - x) * 0.25, py - rise, z * 1.2, 0.4, 1, 'lin']], life, fin: 20, fout: life * 0.55, delay: delay + i * gap, ph: i }); }
}
export const nOf = (c, n) => (c.n > 1 ? Math.max(2, Math.round((n * 1.7) / c.n)) : n);
// 幻の 仕上げを のせる（H … いちばん 大きな 当たり）: はじめから ふちが 虹と 金に 光り、当たりの 前に 紋章の わが ひろがり、当たりで 金の 星が 画面 いっぱいに、あとに 金の 光が ふる
export function phantom(c, H, o = {}) {
  const x = o.x ?? 128, y = 123, cols = o.cols || ['#ffffff', '#ffe8a0', '#ffd23a'], quiet = c.fx.tempo > 1.4;
  put(c, 'o11Edge', { x: 128, y: 72, life: c.len });
  put(c, 'o11Ring', { x, y, s: c.all || c.party ? 1.12 : 0.92, hit: 340, delay: Math.max(0, H - 340), life: Math.min(c.len - H + 330, 1000), back: true, a: quiet ? 0.5 : 0.85 });
  for (let i = 0; i < 14; i++) { const a = -Math.PI * (0.03 + i / 14 * 0.96), r = 104 + hash(i * 3) * 50, z = 0.55 + hash(i) * 0.5; sprite(c, i % 5 === 2 ? 'crest' : 'star', { keys: [[0, x, 96, 0.2, 0], [330, x + Math.cos(a) * r, 98 + Math.sin(a) * r * 0.66, z * (i % 5 === 2 ? 0.7 : 1.1), 4 * (i % 2 ? 1 : -1), 1, 'out'], [800, x + Math.cos(a) * r * 1.12, 122 + Math.sin(a) * r * 0.5, z * 0.8, 7 * (i % 2 ? 1 : -1), 1, 'in']], delay: H + 10 + (i % 4) * 14, life: Math.min(740, c.len - H - 40), fin: 20, fout: 320 }); }
  for (let i = 0; i < 12; i++) c.fx.twinkle(10 + hash(i + 7) * 236, 14 + hash(i + 2) * 84, { color: cols[i % 3], size: 5 + hash(i) * 5, delay: H + 160 + i * 34, life: 420, vy: 26 });
}
// 敵の 足もと
export const footY = (t) => (t.foot ? t.foot : Math.min(126, t.y + (t.h || 32) / 2));
const burstOf = (col) => { const [r, g, b] = hex(col); const m = Math.max(r, g, b), n = Math.min(r, g, b); if (m - n < 30) return 'burst_white'; if (r === m) return b > g + 30 ? 'burst_pink' : g > 150 ? 'burst' : 'burst_red'; if (g === m) return 'burst_green'; return r > g ? 'burst_violet' : 'burst_blue'; };
// あたり（白い 光・火花・わ）。どの 技も さいごは これ＋ 自分の 絵
export function hitFx(c, t, delay, o = {}) {
  const { r = 20, cols = ['#ffffff', '#fff6b0', '#ffd23a'], heavy = false, n = 16 } = o, { k, fx } = c;
  fx.glow(t.x, t.y, { color: cols[2] || cols[1], r: r * (calm(c) < 1 ? 1.3 : 2.2) * c.sz, delay, life: 340, alpha: calm(c) < 1 ? 0.5 : 0.85 });
  fx.impact(t.x, t.y, { r: r * c.sz, color: cols[0], delay });
  sprite(c, burstOf(cols[2] || cols[1]), { keys: [[0, t.x, t.y, 0.4], [80, t.x, t.y, r / 12 * c.sz, 0.2, 1, 'out'], [230, t.x, t.y, r / 11 * c.sz, 0.3]], life: 240, fin: 10, fout: 150, delay });
  fx.sparks(t.x, t.y, { colors: cols, n: nOf(c, n), speed: heavy ? 190 : 140, delay, life: 460, len: 7, g: 70 });
  k.shockwave(t.x, t.y, { r0: r * 0.4, r1: r * 2.7, color: cols[1], w: heavy ? 2.6 : 1.8, delay: delay + 10, life: 360 });
  if (heavy) fx.hitStop(260, delay, calm(c) < 1 ? 0.8 : 2.2);
}
// 味方の らんへ 光が わたる（画面の 下の はし。いる 人の 所だけ）
export const partyXs = (c) => (c.allyPts?.length ? c.allyPts.map((p) => p.x) : [0, 1, 2, 3].map((i) => c.W / 2 + (i - 1.5) * 58));
export function toParty(c, delay, cols = ['#ffffff', '#fff6b0', '#7dffb0'], o = {}) {
  if (!c.fromAlly) return;
  partyXs(c).forEach((px, i) => {
    stream(c, [[o.x ?? c.center.x, o.y ?? 60], [lerp(o.x ?? c.center.x, px, 0.55), 96], [px, 147]], { cols: [cols[2], cols[1], cols[0]], w: 3.4, grow: 260, tail: 60, life: 420, fout: 120, behind: true, delay: delay + i * 40, lines: 2 });
    c.fx.glow(px, c.H - 2, { color: cols[2], r: 26, delay: delay + 240 + i * 40, life: 420, alpha: 0.7 });
    c.fx.sparks(px, c.H - 4, { colors: cols, n: 6, speed: 60, ang: -Math.PI / 2, spread: 0.9, g: -40, drag: 0.94, delay: delay + 250 + i * 40, life: 420 });
  });
}
