// 第173回: 第6部 第1章 第1幕の 下じき。旗が 閉じて いる 間は、なにも かわらない（地図・台本・目標・しおり・古い 画面の 番号・お知らせ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { C18A_LINE, C18A_MAP_IDS, C18A_NEED, PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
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
import { C18A_OBJ_ALL } from '../public/js/shared/data/c18a-objective.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { CHAPTERS, storyPlace, storyNext } from '../public/js/shared/world/shiori.js';
import { knownChapter } from '../public/js/shared/screen-maps.js';
import { SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';

const root = new URL('..', import.meta.url).pathname, shut = { skip: PART6_C18A_OPEN };
test('閉じて いる 間: 地図・台本・行き来・店・お知らせに 1つも 出ない', shut, () => {
  assert.equal(Object.keys(MAPS).filter((id) => /^c18/.test(id)).length, 0); assert.ok(!Object.values(MAPS).some((m) => (m.warps || []).some((w) => C18A_MAP_IDS.includes(w.to?.map)) || [...(m.npcs || []), ...(m.triggers || [])].some((n) => /^c18/.test(n.id))));
  for (const [k, f] of Object.entries(SCRIPTS)) if (/^c18/.test(k)) assert.deepEqual(f({ flag: () => true, char: {}, c: {} }), [], k);
  assert.ok(!NEWS.some((n) => /第6部|c18/.test(JSON.stringify(n)))); assert.equal(SHOP_RANK_TOP, 25); assert.equal(knownChapter(MAPS), 17);
});
test('閉じて いる 間: 第5部を 終えた 人の 目標・しおりは 前の まま（もし 先の 印が あっても）', shut, () => {
  const c = { flags: Object.fromEntries(['p_attack', 'c15_act1', 'c15_act2', 'c15_act3', 'c15_clear', ...[C15A, C16A, C16B, C16C, C16D, C17A, C17B, C17C, C17D].flatMap((o) => Object.values(o)).filter((f) => typeof f === 'string'), C18A_NEED].map((f) => [f, true])), objective: C17D_OBJ.walk, quests: {} };
  for (const more of [[], C18A_LINE]) { for (const f of more) c.flags[f] = true; assert.equal(objectiveFromFlags(c), C17D_OBJ.walk); assert.equal(repairObjective(c), false); assert.equal(c.objective, C17D_OBJ.walk); assert.deepEqual([storyPlace(c).part, storyPlace(c).label], [5, '第5部 第3章']); assert.ok(storyNext(c).end); }
  assert.ok(!CHAPTERS.some((q) => q.part === 6)); for (const t of C18A_OBJ_ALL) assert.ok(!KNOWN_OBJECTIVES.has(t), t);
});
test('開けた 形: 地図の 行き来・目標・しおり・飛ぶ 場面の 入口', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c18a-open-hook.mjs', 'test/c18a-base-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 240000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stderr.slice(-1500)); assert.ok(r.stdout.includes('@@ok'));
});
