// 生き物の 乗り物の こまかい 絵（res 8）: 登録と よびだし
//   絵 … vehicle-fine-horse.js（馬の ほねぐみ）・-list-horse.js（馬 10とう）・-beast.js・-dragon.js・-bird.js・-sky.js、どうぐ … -kit.js
//   おぼえる・人を のせる … vehicle-fine-cache.js（かくのは 画面の うら hero-worker.js）
//   res 4 の 画面・まだ かけて いない 間は これまでの 絵（vehicle-art.js・sky-art.js・dragon-art.js）
import { VehCanvas, Glow, VX, VY, wave } from './vehicle-fine-kit.js';
import { HORSES } from './vehicle-fine-list-horse.js';
import { BEASTS } from './vehicle-fine-beast.js';
import { DRAGONS } from './vehicle-fine-dragon.js';
import { BIRDS } from './vehicle-fine-bird.js';
import { SKY } from './vehicle-fine-sky.js';

export const FINE = { ...HORSES, ...BEASTS, ...DRAGONS, ...BIRDS, ...SKY };
export const RUN = 6; // 走る 1まわりの コマ。6・7 … まばたき（2・3コマめの かわり）、8〜13 … とくべつな うごき（alt の ある 乗り物）
export const hasFine = (id) => Object.hasOwn(FINE, id);

// コマの 番号 → うごき（t … 0〜1、bob … 上下、shut … 目を とじる）
export function stateOf(f) {
  const b = f === 6 || f === 7, t = (b ? f - 4 : f % 8) / RUN;
  return { f: b ? f - 4 : f % 8, t, shut: b, alt: f >= 8, bob: -(0.5 - 0.5 * Math.cos(t * Math.PI * 2)), nod: wave(t, 0.1), ear: wave(t, 0.3) * 0.5, ear2: wave(t, 0.55) * 0.5, sway: 1 };
}
// ゲームの 時計 → コマ（72ms ごと。3秒に 1回 まばたき）
export function fineFrameAt(id, time) {
  const A = FINE[id], ms = A.ms || 72, k = Math.floor(time / ms), f = k % RUN, n = Math.floor(k / RUN), every = Math.max(3, Math.round(3000 / (ms * RUN)));
  if (A.alt && n % 24 >= 21) return 8 + f;
  return n % every === 2 && (f === 2 || f === 3) ? f + 4 : f;
}
// 人の わくの 左上（マス）。r0 … 今の 乗り物の 0コマめの いち（vehicle-art.js の rider）。座る ところは かえない
export function fineSeat(id, view, S, r0) {
  const A = FINE[id];
  if (A.seat) { const [x, y] = A.seat(view); return { x, y, crop: A.crop, frame: 0 }; }
  return { ...r0, y: r0.y + (A.hopY ? A.hopY(S) : A.calm ? 0 : S.bob) };
}

// layer: 'under'・'back'（人より うしろ）、'front'・'over'（人より まえ）→ { w, h, rgba } か null
export function paintFineLayer(id, view, f, layer) {
  const A = FINE[id], S = stateOf(f);
  if (layer === 'under' || layer === 'over') {
    if (!A.fx) return null;
    const g = new Glow(A.dim, A.off?.(view));
    A.fx(g, view, S, layer);
    return g.done();
  }
  const cv = new VehCanvas(A.dim, A.off?.(view));
  A.paint(cv, view, layer, S);
  return cv.finish({ cast: 0.6 });
}
// 1コマ: 人より うしろ（lo）と まえ（hi）。まわりを 切りとる。x・y … 乗り物の 絵の 左上から（ドット）
export function paintMount({ id, view, f }) {
  const A = FINE[id], S = stateOf(f), out = { bufs: [] };
  for (const [k, layer, fx] of [['lo', 'back', 'under'], ['hi', 'front', 'over']]) {
    const cv = new VehCanvas(A.dim, A.off?.(view));
    A.paint(cv, view, layer, S);
    let img = cv.finish({ cast: 0.6 });
    if (A.fx) { const g = new Glow(A.dim, A.off?.(view)); A.fx(g, view, S, fx); img = g.onto(img, k === 'hi'); }
    out[k] = crop(img);
    if (out[k]) out.bufs.push(out[k].rgba.buffer);
  }
  return out;
}
function crop({ w, h, rgba }) {
  const px = new Uint32Array(rgba.buffer, rgba.byteOffset, w * h);
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (!px[i]) continue;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    y1 = y;
  }
  if (x1 < 0) return null;
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, o = new Uint32Array(cw * ch);
  for (let y = 0; y < ch; y++) o.set(px.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + cw), y * cw);
  return { x: x0 - VX * 4, y: y0 - VY * 4, w: cw, h: ch, rgba: new Uint8ClampedArray(o.buffer) };
}
export { VX, VY };
