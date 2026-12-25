// 丘の 話を 見のがした 人が、第2章の 開いた 形で 旅立つ 時（c16-miss.test.js から。旗を 開けて）: 目標は オオドンの 話へ・近づくと 先に 聞かれる・見たら 旅立ちの 目標へ・「後で」でも 旅立てる
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld, place, stepOn } from './c9a-play.js';
import { quiet } from './qb-helpers.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK, C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { C16A, C16A_GO_OBJ } from '../public/js/shared/maps/c16a-flags.js';
import { C15D_OBJ } from '../public/js/shared/data/story-c15d.js';
import { objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
for (const later of [false, true]) {
  const w = fixedWorld(9700 + later), { bot, c } = await player15(w, 'ソラ', C15A.act1, [...C15B_LINE, ...C15C_LINE, ...C15D_LINE, ...Object.values(C15D_MARK).filter((f) => typeof f === 'string'), C15D_MISSED]);
  c.quests.c15dMiss = 3; bot.s.repelUntil = 1e15;
  for (const old of ['赤い山と青い山の間へ…（続きはアップデートで！）', C16A_GO_OBJ, null]) { c.objective = old; repairObjective(c); assert.equal(c.objective, C15D_OBJ.miss); assert.equal(repairObjective(c), false); }
  const saw = (t) => bot.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(t));
  bot.choice = later ? 1 : 0; await place(bot, C15C_MAP.village, 28, 42, 'up'); await stepOn(bot, 28, 41); assert.ok(await quiet(w, [bot]));
  assert.ok(saw('終わりまで、聞いておらんな')); assert.equal(!!c.flags[C16A.start], later); assert.equal(!!c.flags[C15D_MISSED], later);
  assert.equal(c.objective, objectiveFromFlags(c)); assert.notEqual(c.objective, C15D_OBJ.miss, '案内は 消える'); assert.equal(repairObjective(c), false);
  if (!later) { assert.ok(saw('空しか見えない')); assert.equal(c.objective, C16A_GO_OBJ); bot.msgs.length = 0; await place(bot, C15C_MAP.village, 28, 42, 'up'); await stepOn(bot, 28, 41); assert.ok(await quiet(w, [bot])); assert.ok(c.flags[C16A.start] && !saw('聞いておらんな')); }
}
console.log('ok');
