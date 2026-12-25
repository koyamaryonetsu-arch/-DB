// 第2・3章（名もない大地）の リレミト・導きの糸・ルーラ・帰り道の羽（data/warp-kinds.js）※ ネタバレ注意
//   旗を 開けた 形で ためすので、別の node（c16-warp.mjs）で 動かす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { noRuraText, regionName } from '../public/js/shared/data/warp-kinds.js';

test('旗を 開けた 形: 第2・3章の どの 地図でも、使える・使えないが きまりの とおり', { timeout: 900000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c16-warp.mjs'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 880000 });
  assert.equal(r.status, 0, r.stdout.slice(-3000) + r.stderr.slice(-3000));
});
test('旗が 閉じて いる 間: 谷は 行き先に 出ない・番号の 大地の きまりは はたらかない', () => {
  assert.ok(!ruraPlaceTable().c16a_valley);
  assert.equal(noRuraText({ id: 'c15c_village' }, { c17_act2: true, c17c_camp: true }), '');
  assert.equal(regionName('c15c_village'), '名もない大地');
});
