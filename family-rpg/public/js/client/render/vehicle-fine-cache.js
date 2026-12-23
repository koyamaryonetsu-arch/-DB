// 生き物の 乗り物の こまかい 絵を おぼえて、人を のせる（フィールドの 2D・2.5D・乗り物屋の 見本）
//   ・乗り物だけの 絵（人より うしろ・まえ の 2まい）は 画面の うらで かく（hero-cache.js の request に ならぶ）。家族で おなじ 乗り物なら 1つを 使い回す
//   ・まだの コマは 近い コマ、1つも ない ときは null（よぶ がわが これまでの 絵を 出す）
import { FINE, RUN, hasFine, stateOf, fineSeat, fineFrameAt } from './vehicle-fine.js';
import { VEHICLE_ART, viewOf } from './vehicle-art.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { riderPart, drawRider, CanvasLru } from './rider.js';

export { hasFine };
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
  constructor(f) { this.lo = layerCanvas(f.lo); this.hi = layerCanvas(f.hi); this.width = 1; this.height = [this.lo, this.hi].reduce((n, c) => n + (c ? c.width * c.height : 0), 0); }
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
  frames(id, view) { return view === 'back' ? ORDER.slice(0, RUN) : ORDER; }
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
  ride(id, key, riderOf, dir, time) {
    if (!hasFine(id)) return null;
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
    const c = compose(id, m, riderOf, dir, view, g);
    return c && this.rides.set(k + g, c);
  }
}

const D = 4; // 1マスの ドット
function compose(id, m, riderOf, dir, view, f) {
  const F = FINE[id], A = VEHICLE_ART[id], S = stateOf(f);
  const [w, h] = F.size || A.size(view);
  const R = fineSeat(id, view, S, A?.rider(view, 0));
  const rider = riderOf?.(dir, R.frame ?? 0), part = rider && riderPart(rider);
  if (riderOf && !part) return null;
  const flip = dir === 'right';
  // わく: まんなかは これまでの 絵と おなじ（左右 おなじだけ 広げる）、下は そのまま、上は はみ出す 分
  let l = 0, r = w * D, t = 0;
  const grow = (x0, y0, x1) => { l = Math.min(l, x0); r = Math.max(r, x1); t = Math.min(t, y0); };
  for (const c of [m.lo, m.hi]) if (c) grow(c.x, c.y, c.x + c.width);
  if (part) { const px = flip ? 32 - part.x - part.w : part.x; grow(Math.floor((R.x + px) * D), Math.floor((R.y + part.y) * D), Math.ceil((R.x + px + part.w) * D)); }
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
    if (F.roof !== undefined) { x.beginPath(); x.rect(-pad, F.roof * D, c.width, c.height); x.clip(); } // やねの 上に 髪が つきでない
    x.scale(2, 2); // drawRider は res 4 の ものさし
    drawRider(x, rider, Math.round(R.x * D) / 2, Math.round(R.y * D) / 2, Math.min(42, R.crop ?? 42, h - R.y), flip);
    x.restore();
  }
  if (m.hi) x.drawImage(m.hi, m.hi.x, m.hi.y);
  let o = c;
  if (flip) { o = flipCanvas(c); o.res = c.res; }
  o.sw = w / 2; // 2D の かげの はば（これまでと おなじ）
  return o;
}
