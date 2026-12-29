// 台本で 明るく する 前に、立って いる 物の 絵を まつ（client/scene-wait.js）。長くても 2秒
import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneWait, SCENE_WAIT } from '../public/js/client/scene-wait.js';
const run = async (f, at = null) => { let t = 0; await sceneWait(f, async (ms) => { t += ms; if (at && t >= at[0]) at[1](); }); return t; };
test('立って いる 物が ない 地図・もう できて いる・描かない 地図は、まったく またない', async () => {
  const map = { scenery: [{ k: 'a' }] };
  for (const f of [null, {}, { map: {} }, { map: { scenery: [] } }, { map, sceneMem: { m: map, none: true } }, { map, sceneMem: { m: map, set: { ready: true } } }]) assert.equal(await run(f), 0);
});
test('できたら すぐ・前の 地図の 絵では 明るく しない・できなくても 2秒で 明るく なる', async () => {
  const map = { scenery: [{ k: 'a' }] }, set = { ready: false }, f = { map, sceneMem: { m: {}, set: { ready: true } } };
  assert.equal(await run(f, [300, () => { f.sceneMem = { m: map, set }; set.ready = true; }]), 300);
  assert.equal(await run({ map, sceneMem: { m: map, set: { ready: false } } }), SCENE_WAIT); assert.equal(await run({ map }), SCENE_WAIT);
});
