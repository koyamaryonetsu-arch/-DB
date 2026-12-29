// 台本の ['fade', 'in']: 家具・木など、立って いる 物の 絵（render/c15-scenery.js。うらで かく）が できて から 明るく する。DOM を 使わない（test/scene-wait.test.js）
//   前は、初めて 入る 部屋の 場面で、家具の ない 部屋が 数秒 見えて、会話の 途中で ぱっと 出た。長くても 2秒で 明るく する（止まらない）
export const SCENE_WAIT = 2000;
export const sceneReady = (f) => { const m = f?.sceneMem; if (!f?.map?.scenery?.length || (m?.m === f.map && m.none)) return true; return !!(m?.m === f.map && m.set?.ready); };
export async function sceneWait(f, wait, max = SCENE_WAIT) { for (let t = 0; t < max && !sceneReady(f); t += 50) await wait(50); }
