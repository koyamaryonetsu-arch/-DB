// 第2・3章（名もない大地）の リレミト・導きの糸・ルーラ・帰り道の羽（data/warp-kinds.js）※ ネタバレ注意
//   旗を 開けた 形で ためすので、別の node（c16-warp.mjs）で 動かす
import { test } from 'node:test';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { PART5_C17C_OPEN, C17C, C17C_NEED } from '../public/js/shared/maps/c17c-flags.js';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ruraPlaceTable } from '../public/js/shared/data/rura-places.js';
import { noNameLand, regionName } from '../public/js/shared/data/warp-kinds.js';

test('旗を 開けた 形: 第2・3章の どの 地図でも、使える・使えないが きまりの とおり', { timeout: 900000 }, () => {
  const r = spawnSync(process.execPath, ['--import', './test/c17d-open-hook.mjs', 'test/c16-warp.mjs'], { cwd: fileURLToPath(new URL('..', import.meta.url)), encoding: 'utf8', timeout: 880000 });
  assert.equal(r.status, 0, r.stdout.slice(-3000) + r.stderr.slice(-3000));
});
test('旗の とおり: 谷は 第2章が 開いて いる 時だけ 行き先に 出る・番号の 大地の きまりは 第3章が 開いて いる 時だけ はたらく', () => {
  assert.equal(!!ruraPlaceTable().c16a_valley, PART5_C16A_OPEN);
  assert.equal(noNameLand('c15c_village', { [C17C_NEED]: true, [C17C.start]: true }), PART5_C17C_OPEN); // 野営地で はじめて 名前を よんでから
  assert.equal(noNameLand('c15c_village', { [C17C_NEED]: true }), false);
  assert.equal(noNameLand('c9a_festival', { [C17C_NEED]: true, [C17C.start]: true }), false, 'ほかの 世界は かわらない');
  assert.equal(regionName('c15c_village'), '名もない大地');
});
