// 人の コマを 画面の うら（Web Worker）で かく。画面を 止めない ため（render/hero-cache.js が つかう）
import { paintFrame } from './hero-frame.js';

export function workerJob(j) {
  try { return { id: j.id, f: paintFrame(j) }; } catch (err) { return { id: j.id, error: String((err && err.message) || err) }; }
}

// うらで 読まれた ときだけ はたらく（テストは ふつうに 読む）
if (typeof WorkerGlobalScope !== 'undefined') {
  self.onmessage = (e) => {
    const r = workerJob(e.data);
    self.postMessage(r, r.f ? [r.f.rgba.buffer] : []);
  };
  self.postMessage({ ready: true });
}
