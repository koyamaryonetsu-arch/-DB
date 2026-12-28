// 第6部 第1章 第1幕の 下じきを、旗を 開けた 形で 見る（node --import ./test/c18a-open-hook.mjs test/c18a-base-play.mjs。test/c18a-base.test.js から）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld } from './c9a-play.js';
import { quiet } from './qb-helpers.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18A, C18A_LINE, C18A_MAP_IDS, C18A_NEED, PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C16A } from '../public/js/shared/maps/c16a-flags.js';
import { C16B } from '../public/js/shared/maps/c16b-flags.js';
import { C16C } from '../public/js/shared/maps/c16c-flags.js';
import { C16D } from '../public/js/shared/maps/c16d-flags.js';
import { C17A } from '../public/js/shared/maps/c17a-flags.js';
import { C17B } from '../public/js/shared/maps/c17b-flags.js';
import { C17C } from '../public/js/shared/maps/c17c-flags.js';
import { C17D } from '../public/js/shared/maps/c17d-flags.js';
import { C17D_OBJ } from '../public/js/shared/data/c17d-objective.js';
import { objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
import { storyPlace, chapterLabel } from '../public/js/shared/world/shiori.js';
import { knownChapter, screenOld } from '../public/js/shared/screen-maps.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript } from '../public/js/shared/world/scripts.js';

assert.ok(PART6_C18A_OPEN); assert.equal(knownChapter(MAPS), 18);
for (const id of C18A_MAP_IDS) { const m = MAPS[id]; assert.ok(m && !m.c15 && m.c18 && !m.noRura, id); for (const w of m.warps) { assert.ok(MAPS[w.to.map], id); assert.ok(!isBlocked(MAPS[w.to.map], Math.floor(w.to.x), Math.floor(w.to.y), () => true), `${id} → ${w.to.map}`); } }
assert.ok(screenOld({ conn: { web: true, maps: 17 } }, C18A_MAP_IDS[0]), '古い 画面の 人は 入れない');
const world = fixedWorld(18001), P = await player15(world, 'ソラ', 'c15_act2', []), s = P.bot.s, c = s.char;
for (const f of ['c15_act3', 'c15_clear', ...[C15A, C16A, C16B, C16C, C16D, C17A, C17B, C17C, C17D].flatMap((o) => Object.values(o)).filter((f) => typeof f === 'string'), C18A_NEED]) c.flags[f] = true;
c.objective = C17D_OBJ.walk; repairObjective(c); assert.equal(c.objective, C18A_OBJ.go, '前の 版の 目標の 人も、つづきの 目標に');
assert.equal(storyPlace(c).part, 5);
const want = C18A_LINE.map((f) => C18A_OBJ[Object.keys(C18A).find((k) => C18A[k] === f)]); C18A_LINE.forEach((f, i) => { c.flags[f] = true; assert.equal(objectiveFromFlags(c), PART6_C18B_OPEN ? want[i].replace(/（続きは.*）$/, '') : want[i], f); const p = storyPlace(c); assert.equal(p.label, '第6部 第1章 第1幕'); assert.equal(!!p.title, f === C18A.act1, '章の 名前は 題の 札の あと'); });
assert.equal(chapterLabel(18), '第1章'); assert.equal(chapterLabel(15), '第1章');
// 飛ぶ 場面の 入口: 終わると つづきへ（いまは すぐ）
let after = 0; SCRIPTS.c18a_test = () => [['say', null, 'ア'], ['fuuraFly', { id: 'c18a' }], ['call', () => { after++; }], ['say', null, 'イ']]; runScript(world, s, 'c18a_test'); await quiet(world, [P.bot]); assert.equal(after, 1); assert.ok(!s.busy);
console.log('@@ok'); process.exit(0);
