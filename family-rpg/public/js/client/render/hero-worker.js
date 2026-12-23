// 人の コマを 画面の うら（Web Worker）で かく。画面を 止めない ため（render/hero-cache.js が つかう）
import { paintFrame } from './hero-frame.js';

// 魔物の 絵: うらで ImageBitmap に して わたす（画面の がわの 仕事を へらす）
async function toBitmap(r) {
  try {
    const bmp = await createImageBitmap(new ImageData(r.f.rgba, r.f.w, r.f.h));
    return { id: r.id, f: { w: r.f.w, h: r.f.h, res: r.f.res, bmp } };
  } catch { return r; }
}
export function workerJob(j) {
  try { return { id: j.id, f: paintFrame(j) }; } catch (err) { return { id: j.id, error: String((err && err.message) || err) }; }
}

// うらで 読まれた ときだけ はたらく（テストは ふつうに 読む）
if (globalThis.WorkerGlobalScope) {
  self.onmessage = async (e) => {
    let r = workerJob(e.data);
    if (r.f && e.data.mon?.bmp && globalThis.createImageBitmap) r = await toBitmap(r);
    if (r.f?.bmp) { self.postMessage(r, [r.f.bmp]); return; }
    self.postMessage(r, r.f ? r.f.bufs || [r.f.rgba.buffer] : []);
  };
  self.postMessage({ ready: true });
}
