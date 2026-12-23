// 生き物の 乗り物の こまかい 絵を おぼえて、人を のせる（フィールドの 2D・2.5D・乗り物屋の 見本）
//   ・乗り物だけの 絵（人より うしろ・まえ の 2まい）は 画面の うらで かく（hero-cache.js の request に ならぶ）。家族で おなじ 乗り物なら 1つを 使い回す
//   ・まだの コマは 近い コマ、1つも ない ときは null（よぶ がわが これまでの 絵を 出す）
import { FINE, RUN, hasFine as known, stateOf, fineSeat, fineFrameAt, sizeOf, val } from './vehicle-fine.js';
import { VEHICLE_ART, viewOf, sampleRider } from './vehicle-art.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { riderPart, drawRider, CanvasLru } from './rider.js';

import { ARM_KEYS } from './vehicle-fine-aura.js';
import { clothRamp } from './hero-fine-canvas.js';

// えがく 時に まちがいが 出た 絵: その 乗り物だけ これまでの 絵に もどす（画面 ぜんたいの 描画を 止めない）
const broken = new Set();
export const hasFine = (id) => known(id) && !broken.has(id);
export const isBroken = (id) => broken.has(id);
function guard(id, fn) {
  try { return fn(); } catch (e) {
    broken.add(id);
    console.error('[kizuna] 乗り物の 絵', id, e);
    return null;
  }
}

const ORDER = [0, 3, 1, 4, 2, 5, 6, 7];
const low = () => (globalThis.navigator?.deviceMemory || 8) <= 2;

function layerCanvas(l) {
  if (!l) return null;
  const c = makeCanvas(l.w, l.h);
  c.getContext('2d').putImageData(new ImageData(l.rgba, l.w, l.h), 0, 0);
  c.x = l.x;
  c.y = l.y;
  return c;
}
// 乗り物 1コマ（lo・hi）。CanvasLru が 大きさを かぞえる
class Mount {
  constructor(f) { this.texts = f.texts || []; this.lo = layerCanvas(f.lo); this.hi = layerCanvas(f.hi); this.arm = f.arm && layerCanvas(f.arm); // のびる 腕（乗る 人の はだ・服の 色に ぬりかえる）
    this.width = 1; this.height = [this.lo, this.hi, this.arm].reduce((n, c) => n + (c ? c.width * c.height : 0), 0); }
}

export class MountCache {
  constructor(heroes) {
    this.heroes = heroes;
    this.layers = new CanvasLru(low() ? 12 : 28);
    this.rides = new CanvasLru(low() ? 16 : 40);
    this.asked = new Map(); // たのんで いる コマ → { idle, job }
    this.warm = new Set();
  }
  // now … 乗って いるのに 1まいも ない: まっさきに（hero-cache.js の next）
  ask(id, view, f, idle = false, now = false) {
    const k = `${id}|${view}|${f}`;
    const a = this.asked.get(k);
    if (a && now) this.first(a.job);
    if (a) {
      // さきがきの 列に いる ものが いま いる: まえへ
      if (a.idle && !idle) { const i = this.heroes.later.indexOf(a.job); if (i >= 0) { this.heroes.later.splice(i, 1); this.heroes.extra.push(a.job); } a.idle = false; }
      return;
    }
    if (this.layers.m.has(k)) return;
    const job = { mount: { id, view, f }, done: (r) => { this.asked.delete(k); if (r) this.layers.set(k, new Mount(r)); else this.bad = (this.bad || new Set()).add(k); } };
    if (this.bad?.has(k)) return;
    this.asked.set(k, { idle, job });
    (idle ? this.heroes.later : this.heroes.extra).push(job);
    if (now) this.first(job);
  }
  first(job) {
    if (job.now) return;
    job.now = true;
    for (const l of [this.heroes.later, this.heroes.extra]) { const i = l.indexOf(job); if (i >= 0) { l.splice(i, 1); this.heroes.extra.unshift(job); return; } }
  }
  frames(id, view) { return view === 'back' || FINE[id].noBlink ? ORDER.slice(0, RUN) : ORDER; }
  // えらんで いる 乗り物: 手が あいた 時に 3つの むきを さきに かいて おく（走りだした 時に すぐ 出る）
  want(id) {
    if (this.warm.has(id) || !hasFine(id)) return;
    this.warm.clear(); // メモリの ため、さきがきは いま えらんで いる 1つだけ
    this.warm.add(id);
    for (const v of ['side', 'front', 'back']) for (const f of this.frames(id, v)) this.ask(id, v, f, true);
  }
  // いちばん 近い コマ
  near(id, view, f) {
    const get = (q) => this.layers.get(`${id}|${view}|${q}`);
    const g = get(f);
    if (g) return [g, f];
    const b = stateOf(f).f;
    for (let d = 0; d <= RUN / 2; d++) for (const q of [(b + d) % RUN, (b - d + RUN) % RUN]) { const m = get(q); if (m) return [m, q]; }
    return null;
  }
  // 人を のせた 絵。riderOf(dir, コマ) … 人の 絵（res 8）。null なら 乗り物だけ
  ride(id, key, riderOf, dir, time) { return hasFine(id) ? guard(id, () => this.draw(id, key, riderOf, dir, time)) : null; }
  draw(id, key, riderOf, dir, time) {
    let f = fineFrameAt(id, time);
    const view = viewOf(dir);
    if (view === 'back' && (f === 6 || f === 7)) f -= 4;
    const k = `${id}|${key}|${dir}|`;
    const hit = this.rides.get(k + f);
    if (hit) return hit;
    const n = this.near(id, view, f);
    if (!n) this.ask(id, view, stateOf(f).f, false, true);
    for (const q of this.frames(id, view)) this.ask(id, view, q);
    if (f >= 8) this.ask(id, view, f);
    if (!n) return null;
    const [m, g] = n;
    if (g !== f) { const h = this.rides.get(k + g); if (h) return h; }
    // 走る 術: 人の 走る コマが まだの 間は 乗る 姿勢で 出して、おぼえない
    if (FINE[id].run && riderOf?.run && !riderOf.run(dir, runStep(g, FINE[id]))) { const w = this.rides.get(k + 'w' + g); if (w) return w; const c = compose(id, m, (d, q) => riderOf(d, q), dir, view, g); return c && this.rides.set(k + 'w' + g, c); }
    const c = compose(id, m, riderOf, dir, view, g);
    return c && this.rides.set(k + g, c);
  }
}

// 腕の 絵の しるしの 色 → 乗る 人の はだ・そでの 色
function tintArm(c, { skin, cloth }) {
  const o = makeCanvas(c.width, c.height), x = o.getContext('2d');
  x.drawImage(c, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height), n = (h) => { const v = parseInt(h.slice(1), 16); return ((v & 255) << 16) | (v & 0xff00) | (v >> 16); }, map = new Map();
  [[ARM_KEYS.skin, clothRamp(skin)], [ARM_KEYS.cloth, clothRamp(cloth)]].forEach(([K, R]) => K.forEach((k, i) => map.set(n(k), n(R[i]))));
  const px = new Uint32Array(d.data.buffer);
  for (let i = 0; i < px.length; i++) if (px[i] >>> 24 === 255) { const v = map.get(px[i] & 0xffffff); if (v !== undefined) px[i] = (v | 0xff000000) >>> 0; }
  x.putImageData(d, 0, 0);
  return o;
}

const D = 4; // 1マスの ドット
const runStep = (f, F) => Math.floor(((f % RUN) / RUN) * 8 + (val(F.runAt) || 0)) % 8; // 乗り物の 6コマ → 走る 8コマ
function compose(id, m, riderOf, dir, view, f) {
  const F = FINE[id], A = VEHICLE_ART[id], S = stateOf(f);
  const [w, h] = sizeOf(id, view, A);
  const R = fineSeat(id, view, S, A?.rider(view, 0));
  if (F.step) R.frame = Math.floor((f % RUN) / 3); // ペダルを こぐ・足ぶみ（人の 2つの 姿勢）
  // 走る 術（忍び走り・桜の風）: 人は 自分の 足で 走る コマ。まだ なければ 乗る 姿勢
  const rider = (F.run && riderOf?.run?.(dir, runStep(f, F))) || riderOf?.(dir, R.frame ?? 0), part = rider && riderPart(rider);
  if (riderOf && !part && !F.noRider) return null;
  const flip = dir === 'right';
  // わく: まんなかは これまでの 絵と おなじ（左右 おなじだけ 広げる）、下は そのまま、上は はみ出す 分
  let l = 0, r = w * D, t = 0;
  const grow = (x0, y0, x1) => { l = Math.min(l, x0); r = Math.max(r, x1); t = Math.min(t, y0); };
  for (const c of [m.lo, m.hi, m.arm]) if (c) grow(c.x, c.y, c.x + c.width);
  if (part) { const px = flip ? 32 - part.x - part.w : part.x; grow(Math.floor((R.x + px) * D), Math.floor((R.y + part.y) * D), Math.ceil((R.x + px + part.w) * D)); }
  if (F.lean && view === 'side') grow(l - 30, t - 20, r + 12);
  const lean = view === 'side' ? Number(val(F.lean, S)) || 0 : 0, ghosts = val(F.ghosts, view) || [], roof = val(F.roof, view);
  if (ghosts.length) { const G = ghosts; grow(l, t - Math.max(0, ...G.map((q) => -q[1])) * D, r + Math.max(0, ...G.map((q) => q[0])) * D * 0.6); }
  const pad = Math.max(-l, r - w * D) + 1;
  t -= 1;
  const c = makeCanvas(w * D + pad * 2, h * D - t);
  c.res = 8;
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.translate(pad, -t);
  if (m.lo) x.drawImage(m.lo, m.lo.x, m.lo.y);
  if (part) {
    x.save();
    if (roof !== undefined) { x.beginPath(); x.rect(-pad, roof * D, c.width, c.height); x.clip(); } // やねの 上に 髪が つきでない
    // 窓の ある 乗り物: 人は 窓の 中だけに 見える
    const win = val(F.win, view, S);
    if (Array.isArray(win)) { x.beginPath(); for (const W of win) { W.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * D, b * D)); x.closePath(); } x.clip(); }
    x.scale(2, 2); // drawRider は res 4 の ものさし
    const X = Math.round(R.x * D) / 2, Y = Math.round(R.y * D) / 2, rows = Math.min(42, val(F.crop, view) ?? R.crop ?? 42, h - R.y);
    if (lean) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.translate(X + 32, Y + 60); x.rotate(lean); x.translate(-X - 32, -Y - 60); } // まえに かたむく
    for (const [gx, gy, a] of ghosts) { x.globalAlpha = a; drawRider(x, rider, X + gx * 2, Y + gy * 2, rows, flip); x.globalAlpha = 1; } // 残像
    drawRider(x, rider, X, Y, rows, flip);
    x.restore();
  }
  if (m.arm && part) x.drawImage(tintArm(m.arm, sampleRider(riderOf('down', 0))), m.arm.x, m.arm.y);
  if (m.hi) x.drawImage(m.hi, m.hi.x, m.hi.y);
  let o = c;
  if (flip) {
    o = flipCanvas(c);
    o.res = c.res;
    // 字（ナンバーなど）だけ、もとの むきに もどす
    const q = m.texts.length && o.getContext('2d');
    if (q) q.setTransform(1, 0, 0, 1, 0, 0);
    for (const [bx, by, bw, bh] of m.texts) {
      const X = pad + bx, Y = by - t;
      q.clearRect(c.width - X - bw, Y, bw, bh);
      q.drawImage(c, X, Y, bw, bh, c.width - X - bw, Y, bw, bh);
    }
  }
  o.sw = w / 2; // 2D の かげの はば（これまでと おなじ）
  return o;
}
