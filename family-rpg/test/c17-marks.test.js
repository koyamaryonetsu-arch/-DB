// 第5部 第2・3章の「次の 行き先」の 赤い しるし（取りこみ p5-int3。第1章は c15-marks.test.js）。旗を 開けた 形で、火から・氷からの 2つの 順
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

// わざと いくつか 出す 所（どれからでも よい 所だけ）
const MANY = [
  ['c16a_valley', /^赤い山か、青い山へ/, 2], ['c17b_garden', /^庭の奥の、低い月に/, 2], // どちらの 山からでも・どちらの 月でも
  ['c15a_beach', /^名前を呼んで、色をもどそう（/, 3], ['c16a_valley', /^名前を呼んで、色をもどそう（/, 2], // 6つの 所は、どの 順でも（よんだ 所は 消える）
];
// しるしの 所には 何も ないが、正しい 所
const ALONE = {
  c16b_1: ['34,49'], c16b_2: ['24,59'], c16c_1: ['14,9', '29,25', '32,88'], c16d_3: ['22,27'], c17b_cradle: ['32,92'], // 遊びの 品（渡し台・氷を 置く 岸・灯り・太鼓・ゆりかご）
  c16a_valley: ['36,50.5', '36,32', '36,19.6'], c16a_cave_2: ['17,15'], c16d_2: ['20,34'], c16d_4: ['15,15', '15,10'], c17a_room: ['13,13', '11,10'], // 着く 手前で、かならず 場面の わくを ふむ
  c17a_iron: ['31,42', '31,23'], c17c_back: ['15,18'], // 広場の 遊び・走る ゴールの とびら・相棒の せなか
};
test('第2・3章: 赤い しるしは 1つ・すんだ 所に 残らない・歩ける 所に ある', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c17-marks.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 170000, maxBuffer: 1 << 26 });
  assert.equal(r.status, 0, r.stderr.slice(-900));
  const o = JSON.parse(r.stdout.trim().split('\n').pop());
  assert.ok(o.n > 2000 && o.objs.length > 50, `${o.n} ${o.objs.length}`);
  assert.deepEqual(o.many.filter(([m, t, k]) => !MANY.some(([a, b, max]) => a === m && b.test(t) && k <= max)).map((q) => q[3]), []);
  assert.deepEqual(o.stale.filter((q) => !/「ねむるロボットに、毛布をかけよう」/.test(q)), [], '毛布の 広場だけは、同じ 広場で 遊びが つづく');
  assert.deepEqual(o.far, []);
  const alone = Object.entries(ALONE).flatMap(([m, l]) => l.map((p) => `${m} ${p}`));
  assert.deepEqual(Object.keys(o.none).filter((k) => !alone.includes(k)).map((k) => `${k} ${o.none[k]}`), [], '行っても 何も 起きない 所に しるしを 置かない');
});
