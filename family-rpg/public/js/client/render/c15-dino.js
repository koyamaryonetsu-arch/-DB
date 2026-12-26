// 第5部: 首長の 群れ（第150回）。部品の 絵（c15-dino-parts.js）を つないで 歩かせる。2D と 2.5D で おなじ 形
//   どこに いるか・足の 場所は shared/c15-herd.js（時こくだけで きまる）
//   poseLongneck … 1ぴきを 四角の ならび（quad）に する: { part, g（far おくの 足・body 体・near 手前の 足・dust）, p（かど 4つ。[x, y]。y は 上が プラス。足もとの まん中が 0）, uv, sh }
//   DinoSet … 部品の 絵を ならべた 1まい（うらで かく。できた 物から つかう）。立って いる 物（c15-scenery.js）も これで ならべる
import { MONS } from './mon-fine-cache.js';
import { DINO_PARTS, CUT } from './c15-dino-parts.js';
import { herdNow, LONGNECK } from '../../shared/c15-herd.js';
import { condOk } from '../../shared/maps/index.js';
import { makeCanvas } from './pixel.js';

const TS = 16, TAU = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t;

// ───────────── つなぐ ─────────────
// part の 絵を、原点を (x, y) に、a だけ まわして おく（a は 絵の 時計まわりが プラス）。k … たてに のばす
export function rigid(out, kind, part, g, [x, y], a, s, k = 1, sh = '') {
  const D = DINO_PARTS[kind][part], c = Math.cos(a), n = Math.sin(a), q = (u, v) => { const X = (u - D.x) * s, Y = (v - D.y) * s * k; return [x + X * c - Y * n, y - (X * n + Y * c)]; };
  out.push({ part, g, sh, p: [q(0, 0), q(0, D.h), q(D.w, D.h), q(D.w, 0)], uv: [0, 0, 1, 1] });
}
// すね: ひざから 足もとへ。足の うらは 地面に たいら
function shinTo(out, kind, g, kn, foot, len, s, toe, sh) {
  const D = DINO_PARTS[kind].shin, dx = foot[0] - kn[0], N = 5, cut = [];
  // 上から 下へ N だんに 切って、まん中の 線を ひざ → 足へ なめらかに ずらす（足の うらは まっすぐの まま）
  for (let i = 0; i <= N; i++) { const v = (i / N) * D.h, u = Math.max(0, Math.min(1, (v - D.y) / len)), e = u * u * (3 - 2 * u), y = v < D.y ? kn[1] + (D.y - v) * s : v > D.y + len ? foot[1] - (v - D.y - len) * s : mix(kn[1], foot[1], u); cut.push([kn[0] + dx * mix(u, e, 0.5), y, v / D.h]); }
  for (let i = 0; i < N; i++) { const [x0, y0, v0] = cut[i], [x1, y1, v1] = cut[i + 1], L = D.x * s, W = (D.w - D.x) * s, t = (v) => (v * D.h - D.y > len * 0.86 ? toe : 0); out.push({ part: 'shin', g, sh, p: [[x0 - L, y0 + t(v0) * L], [x1 - L, y1 + t(v1) * L], [x1 + W, y1 - t(v1) * W], [x0 + W, y0 - t(v0) * W]], uv: [0, v0, 1, v1] }); }
}
// まげる（くび・しっぽ）: P … 点の ならび（ねもと → 先）。back … せなかが 進む むきの 右がわ（くび）
export function strip(out, kind, part, g, P, s, back) {
  const D = DINO_PARTS[kind][part], n = P.length - 1, L = D.w - D.x, up = D.y * s, dn = (D.h - D.y) * s, nor = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = back ? -1 : 1; return [-(b[1] - a[1]) / d * k, (b[0] - a[0]) / d * k]; });
  for (let i = 0; i < n; i++) { const [a, b] = [P[i], P[i + 1]], [p, q] = [nor[i], nor[i + 1]], o = (z, m, h) => [z[0] + m[0] * h, z[1] + m[1] * h]; out.push({ part, g, sh: '', bend: 1, p: [o(a, p, up), o(a, p, -dn), o(b, q, -dn), o(b, q, up)], uv: [(D.x + (i / n) * L) / D.w, 0, (D.x + ((i + 1) / n) * L) / D.w, 1] }); }
}
// ひざの 場所（もも l1・すね l2。d … まがる むき）
export function kneeOf(a, b, l1, l2, d) {
  const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.min(Math.hypot(dx, dy), (l1 + l2) * 0.9995), q = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)), L = Math.hypot(dx, dy) || 1;
  return [a[0] + (dx / L) * q + (dy / L) * h * d, a[1] + (dy / L) * q - (dx / L) * h * d];
}
// p から len の 長さを n に 分けて、a(u) の むきに つづく 点
export function chain(p, len, n, a) { const out = [p]; let [x, y] = p; for (let i = 0; i < n; i++) { const q = a((i + 0.5) / n); x += Math.cos(q) * len / n; y += Math.sin(q) * len / n; out.push([x, y]); } return out; }

// d … herdNow の 1ぴき、dz … 手前・おくの 足の、画面での 上下の ずれ（ドット。2.5D は すこし ちぢむ）、dip … 頭を さげて 人を 見る 0〜1
export function poseLongneck(d, dz, dip = 0) {
  const L = LONGNECK, s = d.s, out = [], t = d.t / 1000, w = d.stand && !d.walk ? 0 : 1, big = s < 0.45 ? 1.35 : 1;
  const bob = (w ? Math.sin((d.t / d.C) * TAU * 2 + 0.6) * 1.8 : 0) + Math.sin(t * 1.3) * 0.8, roll = w * Math.sin((d.t / d.C) * TAU) * 0.012, H = (L.h + bob) * s, cr = Math.cos(roll), sr = Math.sin(roll);
  const B = (x, y) => [(x * cr + y * sr) * s, H + (x * sr - y * cr) * s]; // 体の 中の 場所（y は 下が ＋）
  const leg = (f, g) => {
    const hip = B(...(f.leg === 'F' ? L.hipF : L.hipH)), gr = f.side > 0 ? -dz : dz, foot = [(f.leg === 'F' ? L.hipF : L.hipH)[0] * s - f.dx, gr + f.up + 1.5 * s];
    hip[1] += gr * 0.42; hip[0] += f.side * -1.5 * s;
    const len = Math.hypot(foot[0] - hip[0], foot[1] - hip[1]), full = (L.thigh + L.shin) * s, k = len > full * 0.985 ? len / (full * 0.985) : gr > 0 ? Math.min(1, Math.max(0.8, len / (full * 0.96))) : 1, l1 = L.thigh * s * k, l2 = L.shin * s * k;
    const kn = kneeOf(hip, foot, l1, l2, f.leg === 'F' ? -1 : 1), sh = f.side > 0 ? '' : '~d';
    const an = (a, b) => -(Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2), toe = f.down ? 0 : f.up * -0.02 / s;
    rigid(out, 'longneck', f.leg === 'F' ? 'thighF' : 'thighH', g, hip, an(hip, kn), s, k, sh);
    shinTo(out, 'longneck', g, kn, foot, L.shin, s, toe, sh);
  };
  for (const f of d.feet) if (f.side < 0) leg(f, 'far');
  const sw = Math.sin(t * 0.72), sw2 = Math.sin(t * 0.72 - 0.9);
  rigid(out, 'longneck', 'body', 'body', [0, H], -roll, s);
  strip(out, 'longneck', 'tail', 'body', chain(B(70, -15), 150 * s, 10, (u) => -0.3 + u * 0.52 + sw2 * 0.13 * u + Math.sin(t * 1.44 - u * 2.4) * 0.1 * u), s, false);
  // くび: ゆったり のび、歩くたびに すこし 前後に
  const nod = w * Math.sin((d.t / d.C) * TAU * 2 - 0.5) * 0.035, a0 = 0.92 - dip * 0.95 + sw * 0.05 + nod, a1 = 0.34 - dip * 1.15 + Math.sin(t * 0.72 - 0.5) * 0.1;
  const N = chain(B(-64, -19), 128 * s * (s < 0.45 ? 0.72 : 1), 12, (u) => Math.PI - mix(a0, a1, u) + Math.sin(u * Math.PI) * 0.1);
  strip(out, 'longneck', 'neck', 'body', N, s, true);
  const cyc = (t + d.i * 3.3) % 14, eat = !dip && d.i % 2 === 0, part = (t * 1000 + d.i * 700) % 4300 < 150 ? 'head_shut' : eat ? (cyc < 9 ? (Math.floor(t * 1.7) % 2 ? 'head_leaf' : 'head_chew') : 'head') : 'head';
  rigid(out, 'longneck', part, 'body', N[12], mix(a1, a0, 0.12) * 0.62 + 0.02, s * big);
  for (const f of d.feet) if (f.side > 0) leg(f, 'near');
  // 足が ついた 時の 砂ぼこり
  for (const f of d.feet) if (f.k >= 0 && f.k < 620 && !d.sunk && !d.walk) { const k = f.k / 620, x = (f.leg === 'F' ? L.hipF : L.hipH)[0] * s - f.dx, y = f.side > 0 ? -dz : dz; for (const q of [-1, 1]) { const r = (6 + 9 * k) * s * 1.3, cx = x + q * (13 + 15 * k) * s, cy = y + (3 + 5 * k) * s; out.push({ part: 'dust', g: f.side > 0 ? 'near' : 'far', sh: '', a: 0.62 * (1 - k), p: [[cx - r, cy + r * 0.7], [cx - r, cy - r * 0.7], [cx + r, cy - r * 0.7], [cx + r, cy + r * 0.7]], uv: [0, 0, 1, 1] }); } }
  if (d.sunk) { for (const q of out) q.p = q.p.map(([x, y]) => [x, y - L.h * 0.5 * s]); out.splice(0, out.length, ...out.filter((q) => q.g === 'body')); } // ぬかるみ: 足は 見えない
  if (d.dir > 0) for (const q of out) q.p = q.p.map(([x, y]) => [-x, y]);
  return out;
}

// ───────────── 部品の 絵を ならべた 1まい ─────────────
const ORDER = ['body', 'thighF', 'thighH', 'shin', 'neck', 'tail', 'head', 'head_shut', 'head_leaf', 'head_chew'], DARK = ['thighF', 'thighH', 'shin'], AW = 356; // AW … 1まいの はば（せかいの ドット）
export class DinoSet {
  // dark … くらい 絵（「~d」。おくの 足）も つくる 部品。aw 0 … はばは 1000ドット
  constructor(kind, half = false, order = ORDER, dark = DARK, aw = AW) {
    this.kind = kind; this.half = half; this.k = half ? CUT.half : CUT.full; this.names = order; this.at = {}; this.ver = 0; this.done = new Set(); this.asked = new Set(); this.bad = new Set(); this.lazy = false; this.wants = new Set();
    this.w = aw || 1000;
    let x = 1, y = 1, row = 0;
    const put = (id, D) => { if (x + D.w + 1 > this.w) { x = 1; y += row + 1; row = 0; } this.at[id] = [x, y, D.w, D.h]; x += D.w + 1; row = Math.max(row, D.h); };
    for (const n of order) { put(n, DINO_PARTS[kind][n]); if (dark.includes(n)) put(`${n}~d`, DINO_PARTS[kind][n]); }
    if (kind !== 'scene') put('dust', { w: 24, h: 24 });
    this.h = Math.ceil((y + row + 1) / 4) * 4;
    this.dark = new Set(dark);
  }
  get ready() { return this.need().every((n) => this.done.has(n) || this.bad.has(n)); }
  need() { return this.lazy ? [...this.wants] : this.names; }
  has(n) { return this.done.has(n); }
  want(n) { if (!this.at[n] || !DINO_PARTS[this.kind][n] || this.wants.has(n)) return; this.wants.add(n); if (this.canvas) this.start(); }
  // 絵を たのむ（うらの はたらき手。いなければ 手の あいた 時に ここで）
  start() {
    if (!this.canvas) {
      this.canvas = makeCanvas(this.w * this.k, this.h * this.k); this.g = this.canvas.getContext('2d');
      if (this.at.dust) { const [x, y, w, h] = this.at.dust.map((v) => v * this.k), q = this.g.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, w / 2); q.addColorStop(0, 'rgba(244,234,206,1)'); q.addColorStop(0.55, 'rgba(238,224,190,0.72)'); q.addColorStop(1, 'rgba(238,224,190,0)'); this.g.fillStyle = q; this.g.fillRect(x, y, w, h); }
    }
    for (const n of this.need()) if (!this.asked.has(n)) { this.asked.add(n); this.ask(n); }
  }
  ask(n) {
    const got = (f) => { if (!f) { this.bad.add(n); return null; } return () => this.put(n, f); };
    MONS.push({ dino: { kind: this.kind, part: n, half: this.half }, pri: 1 }, true, got);
  }
  put(n, f) {
    const im = f.bmp || new ImageData(f.rgba instanceof Uint8ClampedArray ? f.rgba : new Uint8ClampedArray(f.rgba), f.w, f.h), c = makeCanvas(f.w, f.h), g = c.getContext('2d'), k = this.k;
    if (f.bmp) g.drawImage(im, 0, 0); else g.putImageData(im, 0, 0);
    this.g.drawImage(c, this.at[n][0] * k, this.at[n][1] * k);
    if (this.dark.has(n)) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(18,42,66,0.36)'; g.fillRect(0, 0, f.w, f.h); this.g.drawImage(c, this.at[`${n}~d`][0] * k, this.at[`${n}~d`][1] * k); }
    this.done.add(n); this.ver++;
  }
}
const sets = {};
export function dinoSet(kind = 'longneck') { const s = sets[kind] || (sets[kind] = new DinoSet(kind, (globalThis.navigator?.deviceMemory || 8) <= 2)); s.start(); return s; }

// ───────────── 地面の 影（1まいの やわらかい 絵）─────────────
const SH = { w: 216, h: 48, x: 102, y: 24 };
let shade = null;
export function herdShadow() {
  if (shade) return shade;
  const c = makeCanvas(SH.w, SH.h), g = c.getContext('2d'), im = g.createImageData(SH.w, SH.h), cap = (x, y, ax, ay, ra, bx, by, rb) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - ax - dx * t, y - ay - dy * t) / mix(ra, rb, t); };
  for (let y = 0; y < SH.h; y++) for (let x = 0; x < SH.w; x++) {
    const X = x - SH.x + 0.5, Y = y - SH.y + 0.5, q = Math.min(Math.hypot(X / 46, Y / 17), cap(X, Y, -34, 0, 11, -88, -3, 5), cap(X, Y, 34, 0, 11, 100, 2, 2)), a = Math.max(0, Math.min(1, (1.12 - q) / 0.42)), i = (y * SH.w + x) * 4;
    im.data[i] = 10; im.data[i + 1] = 22; im.data[i + 2] = 48; im.data[i + 3] = a * a * (3 - 2 * a) * 92;
  }
  g.putImageData(im, 0, 0);
  return (shade = c);
}
const SHK = 1.25; // 影の 大きさ（体に たいして）

// いまの 群れ（1フレームに 1回）。頭を さげる ぐあいも ここで なめらかに
export function herdOf(f) {
  const m = f.map, h = m?.herd;
  if (!h || (h.flag && !f.hasFlag(h.flag))) return [];
  const now = f.game?.sky?.now?.() ?? Date.now();
  if (f.herdMem?.now === now && f.herdMem.m === m) return f.herdMem.list;
  const list = herdNow(h, now).filter((d) => !d.show || condOk(d.show, (k) => f.hasFlag(k))), old = f.herdMem?.m === m ? f.herdMem.list : [], dt = Math.min(200, now - (f.herdMem?.now ?? now));
  for (const d of list) {
    // 前を 人が 通ると 頭を さげて のぞきこむ（こわく ない。ゆっくり）
    const hx = d.x + d.dir * 9.5 * d.s, near = Math.abs(f.me.x - hx) < 4.2 && Math.abs(f.me.y - d.y) < 4 && d.s > 0.5 ? 1 : 0, was = old.find((o) => o.i === d.i)?.dip ?? 0;
    d.dip = was + (near - was) * Math.min(1, dt / 900);
  }
  f.herdMem = { m, now, list };
  return list;
}

// ───────────── 2D ─────────────
const DZ = 0.8; // 2D での 上下の ちぢみ
export function shadowAt2D(ctx, d, camX, camY) {
  const w = SH.w * d.s * SHK, h = SH.h * d.s * SHK, x = d.x * TS - camX, y = d.y * TS - camY;
  ctx.imageSmoothingEnabled = true; ctx.save(); ctx.translate(x, y); if (d.dir > 0) ctx.scale(-1, 1);
  ctx.drawImage(herdShadow(), -SH.x * d.s * SHK, -SH.y * d.s * SHK, w, h); ctx.restore(); ctx.imageSmoothingEnabled = false;
}
export function herdShadow2D(f, ctx, camX, camY, vw) {
  for (const d of herdOf(f)) { const x = d.x * TS - camX; if (x < -190 || x > vw + 190) continue; shadowAt2D(ctx, d, camX, camY); }
}
// 四角を 1まいずつ（ねじれて いる 時は、ひだり上の 三角の むきで）
export function drawQuads2D(ctx, A, quads, X, Y) {
  const K = A.k; ctx.save(); ctx.imageSmoothingEnabled = true;
  const M = ctx.getTransform(), R = M.a, VW = ctx.canvas.width, VH = ctx.canvas.height, up = !M.b && !M.c && M.d === R;
  for (const q of quads) {
    const id = q.part + q.sh; if (q.part !== 'dust' && !A.has(q.part)) continue;
    const [ax, ay, w, h] = A.at[id], [u0, v0, u1, v1] = q.uv, sx = ax + u0 * w, sy = ay + v0 * h, sw = (u1 - u0) * w, sh = (v1 - v0) * h, [a, b, c, e] = q.p;
    // まん中の 線に あわせる（となりと すき間が あかない ように 少し のばす）
    const ux = (e[0] - a[0] + c[0] - b[0]) / 2, uy = (e[1] - a[1] + c[1] - b[1]) / 2, vx = (b[0] - a[0] + c[0] - e[0]) / 2, vy = (b[1] - a[1] + c[1] - e[1]) / 2, cx = (a[0] + b[0] + c[0] + e[0]) / 4, cy = (a[1] + b[1] + c[1] + e[1]) / 4, z = q.bend ? 1.06 : 1;
    if (up) { const hx = (Math.abs(ux) * z + Math.abs(vx)) / 2 + 1, hy = (Math.abs(uy) * z + Math.abs(vy)) / 2 + 1, mx = X + cx, my = Y - cy; if ((mx + hx) * R + M.e < 0 || (mx - hx) * R + M.e > VW || (my + hy) * R + M.f < 0 || (my - hy) * R + M.f > VH) continue; } // 画面の 外の 部品は かかない
    ctx.setTransform(M); ctx.transform(ux * z / sw, -uy * z / sw, vx / sh, -vy / sh, X + cx - (ux * z + vx) / 2, Y - cy + (uy * z + vy) / 2);
    if (q.a !== undefined) ctx.globalAlpha = q.a;
    ctx.drawImage(A.canvas, sx * K, sy * K, sw * K, sh * K, 0, 0, sw, sh); ctx.globalAlpha = 1;
  }
  ctx.restore(); ctx.imageSmoothingEnabled = false;
}
export function herdObjs2D(f, ctx, objs, camX, camY, vw) {
  const list = herdOf(f); if (!list.length) return;
  const A = dinoSet();
  for (const d of list) {
    const X = d.x * TS - camX, Y = d.y * TS - camY; if (X < -230 || X > vw + 230) continue;
    const gz = LONGNECK.gap * d.s, Q = poseLongneck(d, gz * TS * DZ, d.dip), of = (g) => Q.filter((q) => q.g === g);
    objs.push({ y: d.y - gz, draw: () => drawQuads2D(ctx, A, of('far'), X, Y) }, { y: d.y - 0.1, draw: () => { if (d.sunk) { ctx.save(); ctx.beginPath(); ctx.rect(X - 120, Y - 200, 240, 204); ctx.clip(); } drawQuads2D(ctx, A, of('body'), X, Y); if (d.sunk) ctx.restore(); } }, { y: d.y + gz, draw: () => drawQuads2D(ctx, A, of('near'), X, Y) });
  }
}

// ───────────── 2.5D ─────────────
// ぜんぶで 1つの かたち（毎フレーム 点を おきなおす）。UP … 画面の 上の むき、SIN … 地面の たての ちぢみ
export class Herd3D {
  constructor(THREE, scene, UP) {
    Object.assign(this, { THREE, scene, UP }); this.list = [];
    this.g = new THREE.BufferGeometry(); this.cap = 0;
    this.mat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.04, side: 2, vertexColors: true });
    this.mesh = new THREE.Mesh(this.g, this.mat); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 2; scene.add(this.mesh);
    const t = new THREE.CanvasTexture(herdShadow()); t.colorSpace = THREE.SRGBColorSpace;
    this.shMat = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.shades = [];
  }
  room(n) {
    if (n <= this.cap) return;
    this.cap = Math.ceil(n * 1.3); const { THREE } = this, idx = [], c = this.cap;
    this.pos = new THREE.Float32BufferAttribute(new Float32Array(c * 12), 3); this.uv = new THREE.Float32BufferAttribute(new Float32Array(c * 8), 2); this.col = new THREE.Float32BufferAttribute(new Float32Array(c * 16).fill(1), 4);
    for (let i = 0; i < c; i++) idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    this.g.setAttribute('position', this.pos); this.g.setAttribute('uv', this.uv); this.g.setAttribute('color', this.col); this.g.setIndex(idx);
  }
  update(f, cam, PULL, SIN) {
    const list = (this.list = herdOf(f)), A = dinoSet(), { THREE, UP } = this;
    if (!list.length) { this.mesh.visible = false; for (const m of this.shades) m.visible = false; return; }
    if (this.ver !== A.ver) {
      const t = performance.now(); // できた 物から（まとめて 送る）
      if (A.ready || !this.tex || t - (this.at || 0) > 400) { this.at = t; this.ver = A.ver; if (!this.tex) { this.tex = new THREE.CanvasTexture(A.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.generateMipmaps = true; this.tex.minFilter = 1008; this.mat.map = this.tex; this.mat.needsUpdate = true; } else this.tex.needsUpdate = true; }
    }
    const Q = [], me = f.me.x;
    for (const d of [...list].sort((a, b) => a.y - b.y)) {
      if (Math.abs(d.x - me) > 34) continue;
      const gz = LONGNECK.gap * d.s, up = gz * TS * SIN; // 手前・おくの 足は、ほんとうの 場所に 立てる（画面での 場所は おなじ）
      const dir = [cam.position.x - d.x, cam.position.y, cam.position.z - d.y], dl = Math.hypot(...dir) || 1; d.pull = dir.map((v) => (v / dl) * PULL); // 人と おなじだけ カメラの 方へ
      for (const q of poseLongneck(d, up, d.dip)) if (q.part === 'dust' || A.has(q.part)) Q.push([d, q, q.g === 'far' ? -gz : q.g === 'near' ? gz : 0, q.g === 'far' ? -up : q.g === 'near' ? up : 0]);
    }
    this.room(Math.max(1, Q.length));
    const P = this.pos.array, U = this.uv.array, C = this.col.array;
    Q.forEach(([d, q, z, up], i) => {
      const [ax, ay, w, h] = A.at[q.part + q.sh], [u0, v0, u1, v1] = q.uv, u = [u0, u0, u1, u1], v = [v0, v1, v1, v0];
      for (let k = 0; k < 4; k++) { const Y = (q.p[k][1] + up) / TS, o = i * 12 + k * 3, lay = i * 0.0006; P[o] = d.x + q.p[k][0] / TS + UP.x * Y + d.pull[0]; P[o + 1] = UP.y * Y + lay * 0.6 + d.pull[1]; P[o + 2] = d.y + z + UP.z * Y + lay + d.pull[2]; U[i * 8 + k * 2] = (ax + 0.15 + u[k] * (w - 0.3)) / A.w; U[i * 8 + k * 2 + 1] = 1 - (ay + 0.15 + v[k] * (h - 0.3)) / A.h; C[i * 16 + k * 4 + 3] = q.a ?? 1; }
    });
    this.g.setDrawRange(0, Q.length * 6); this.pos.needsUpdate = this.uv.needsUpdate = this.col.needsUpdate = true;
    this.mesh.visible = Q.length > 0 && !!this.tex;
    list.forEach((d, i) => {
      let m = this.shades[i]; if (!m) { const g = new THREE.PlaneGeometry(SH.w / TS, SH.h / TS); g.rotateX(-Math.PI / 2); g.translate((SH.w / 2 - SH.x) / TS, 0, 0); m = this.shades[i] = new THREE.Mesh(g, this.shMat); m.renderOrder = 1; this.scene.add(m); }
      m.visible = Math.abs(d.x - me) < 34; m.position.set(d.x, 0.02, d.y); m.scale.set(d.s * SHK * (d.dir > 0 ? -1 : 1), 1, d.s * SHK); });
    for (let i = list.length; i < this.shades.length; i++) this.shades[i].visible = false;
  }
  // 体に かくれて いるか（人の 影を 出す）
  covers(x, y) { return this.list.some((d) => { const u = (x - d.x) * d.dir / d.s, w = (d.y - y) / d.s; return w > 0.9 && ((Math.abs(u) < 4.8 && w < 8.8) || (u >= 4.8 && u < 10.4 && Math.abs(w - 7.4 - (u - 4.8) * 0.8) < 1.8)); }); }
  clear() { this.list = []; this.mesh.visible = false; for (const m of this.shades) m.visible = false; }
}

// ───────────── のぞきこむ 大きな 顔（第151回。画面の 上に かさねる 紙。client/c15b-view.js の updateFace）─────────────
// k … 0（画面の 外）〜 1（右上から くびを のばして、まん中の 上に 顔）
export function drawFace(g, W, H, k, time) {
  const A = dinoSet(); if (!A.has('head') || !A.has('neck')) return;
  const t = time / 1000, s = Math.min(W * 0.56, H * 0.42) / DINO_PARTS.longneck.head.w, Q = [], e = 1 - k;
  const X = W * 0.52 + e * W * 0.75 + Math.sin(t * 0.8) * 3, Y = Math.min(H * 0.36, W * 0.62) - e * H * 0.5 + Math.sin(t * 1.1) * 4;
  // 顔の つけ根（0, 0）から、右上へ くびを たどる（ねもと → 先 の じゅんに ならべなおす）
  const up = chain([0, 0], 150 * s, 12, (u) => 0.2 + u * 0.95 + Math.sin(t * 0.8 + u) * 0.02).reverse();
  strip(Q, 'longneck', 'neck', 'body', up, s * 1.15, true);
  rigid(Q, 'longneck', time % 4300 < 160 && A.has('head_shut') ? 'head_shut' : 'head', 'body', [0, 0], 0.02 + Math.sin(t * 0.8) * 0.02, s * 1.2);
  drawQuads2D(g, A, Q, X, Y);
}
