// 第5部 第1〜3章: 赤い しるしだけを 追って 歩いても、同じ 地図を 行ったり 来たり しない（第3章の ゆりかごの間で、着いて すぐ 来た 戸を さして いた）
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { questMarks } from '../public/js/shared/data/quest-targets.js';
import { C17B, C17B_MAP, PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
import { HALL_POS17B as H, YARD_POS17B as Y } from '../public/js/shared/maps/c17b-rows.js';
import { C17B_OBJ } from '../public/js/shared/data/c17b-objective.js';
import { PART5_C17D_OPEN } from '../public/js/shared/maps/c17d-flags.js';
import { findLoops, stages } from './part5-mark-walk.mjs';

test('全部の 段 × 全部の 出入り口から、しるしだけで 歩く: 行ったり 来たりに ならない', { skip: !PART5_C17D_OPEN }, () => {
  const { bad, hops } = findLoops();
  assert.ok(stages().length > 120 && hops > 10000, `${stages().length} ${hops}`);
  assert.deepEqual(bad.map((b) => `${b.stage}「${b.obj}」 ${b.loop.join(' → ')}`), []);
});
test('ゆりかごの間に 着いた すぐ あと: しるしは 前の 場面の 線。数え係の あと 走り出す 前に 切れた 人は、庭の 場面の 線へ・走り出したら 森へ', { skip: !PART5_C17B_OPEN }, () => {
  const marks = (list, obj, map) => questMarks({ flags: Object.fromEntries(list.map((f) => [f, true])), quests: {} }, map, obj, []).filter((q) => q.kind === 'main').map((q) => [q.x, q.y]);
  const upto = (f) => ['c17a_start', 'c17a_pika', 'c17_act1', ...Object.values(C17B).slice(0, Object.values(C17B).indexOf(f) + 1)];
  assert.deepEqual(marks(upto(C17B.start), C17B_OBJ.go, C17B_MAP.cradle), [[H.stand.x, H.scene.y]]);
  assert.ok(MAPS[C17B_MAP.cradle].triggers.some((t) => t.script === 'c17b_cradle_event' && t.y === H.scene.y));
  assert.deepEqual(marks(upto(C17B.calm), C17B_OBJ.calm, C17B_MAP.garden), [[Y.stand.x, Y.again.y]]);
  assert.deepEqual(marks(upto(C17B.calm), C17B_OBJ.calm, C17B_MAP.cradle), [[H.door.x, H.door.y]], '庭へ');
  assert.deepEqual(marks(upto(C17B.wake), C17B_OBJ.calm, C17B_MAP.garden), [[Y.south[1].x, Y.south[1].y]]);
});
