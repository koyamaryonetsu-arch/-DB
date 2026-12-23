


import { FINE, RUN, hasFine, stateOf, fineSeat, fineFrameAt } from './vehicle-fine.js?v=9cac4326539a';
import { VEHICLE_ART, viewOf } from './vehicle-art.js?v=9cac4326539a';
import { makeCanvas, flipCanvas } from './pixel.js?v=9cac4326539a';
import { riderPart, drawRider, CanvasLru } from './rider.js?v=9cac4326539a';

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
ask(id, view, f, idle = false) {
const k = `${id}|${view}|${f}`;
const a = this.asked.get(k);
if (a) {

if (a.idle && !idle) { const i = this.heroes.later.indexOf(a.job); if (i >= 0) { this.heroes.later.splice(i, 1); this.heroes.extra.push(a.job); } a.idle = false; }
return;
}
if (this.layers.m.has(k)) return;
const job = { mount: { id, view, f }, done: (r) => { this.asked.delete(k); if (r) this.layers.set(k, new Mount(r)); else this.bad = (this.bad || new Set()).add(k); } };
if (this.bad?.has(k)) return;
this.asked.set(k, { idle, job });
(idle ? this.heroes.later : this.heroes.extra).push(job);
}
frames(id, view) { return view === 'back' ? ORDER.slice(0, RUN) : ORDER; }

want(id) {
if (this.warm.has(id) || !hasFine(id)) return;
this.warm.clear(); // メモリの ため、さきがきは いま えらんで いる 1つだけ
this.warm.add(id);
for (const v of ['side', 'front', 'back']) for (const f of this.frames(id, v)) this.ask(id, v, f, true);
}

near(id, view, f) {
const get = (q) => this.layers.get(`${id}|${view}|${q}`);
const g = get(f);
if (g) return [g, f];
const b = stateOf(f).f;
for (let d = 0; d <= RUN / 2; d++) for (const q of [(b + d) % RUN, (b - d + RUN) % RUN]) { const m = get(q); if (m) return [m, q]; }
return null;
}

ride(id, key, riderOf, dir, time) {
if (!hasFine(id)) return null;
let f = fineFrameAt(id, time);
const view = viewOf(dir);
if (view === 'back' && (f === 6 || f === 7)) f -= 4;
const k = `${id}|${key}|${dir}|`;
const hit = this.rides.get(k + f);
if (hit) return hit;
for (const q of this.frames(id, view)) this.ask(id, view, q);
if (f >= 8) this.ask(id, view, f);
const n = this.near(id, view, f);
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
