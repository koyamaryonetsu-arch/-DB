// 人の コマを 画面の うら（Web Worker）で かく。画面を 止めない ため（render/hero-cache.js が つかう）
import { paintFrame } from './hero-frame.js';

self.onmessage = (e) => {
  const j = e.data;
  try {
    const f = paintFrame(j);
    self.postMessage({ id: j.id, f }, [f.rgba.buffer]);
  } catch (err) {
    self.postMessage({ id: j.id, error: String((err && err.message) || err) });
  }
};
self.postMessage({ ready: true });
