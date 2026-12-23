
import { paintFrame } from './hero-frame.js?v=9cac4326539a';

export function workerJob(j) {
try { return { id: j.id, f: paintFrame(j) }; } catch (err) { return { id: j.id, error: String((err && err.message) || err) }; }
}


if (globalThis.WorkerGlobalScope) {
self.onmessage = (e) => {
const r = workerJob(e.data);
self.postMessage(r, r.f ? r.f.bufs || [r.f.rgba.buffer] : []);
};
self.postMessage({ ready: true });
}
