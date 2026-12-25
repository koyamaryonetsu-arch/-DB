// 第5部 第2・3章の「次の 行き先」の 赤い しるし（取りこみ p5-int3。第1章は c15-marks.test.js）。旗を 開けた 形で、火から・氷からの 2つの 順
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// わざと いくつか 出す 所（どれからでも よい 所だけ）
const MANY = [
  ['c16a_valley', /^赤い山か、青い山へ/, 2], // どちらの 山からでも
  ['c15a_beach', /^名前を呼んで、色をもどそう（/, 3], ['c16a_valley', /^名前を呼んで、色をもどそう（/, 2], // 6つの 所は、どの 順でも（よんだ 所は 消える）
];
test('第2・3章: 赤い しるしは 1つ・すんだ 所に 残らない・歩ける 所に ある', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c17-marks.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000, maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr.slice(-900));
  const o = JSON.parse(r.stdout.trim().split('\n').pop());
  assert.ok(o.n > 2000 && o.objs.length > 50, `${o.n} ${o.objs.length}`);
  assert.deepEqual(o.many.filter(([m, t, k]) => !MANY.some(([a, b, max]) => a === m && b.test(t) && k <= max)).map((q) => q[3]), []);
  assert.deepEqual(o.stale.filter((q) => !/「眠るロボットに、毛布をかけよう」/.test(q)), [], '毛布の 広場だけは、同じ 広場で 遊びが つづく');
  assert.deepEqual(o.far, []);
});
