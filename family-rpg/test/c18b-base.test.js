// 第6部 第1章 第2幕の 下じき。旗が 閉じて いる 間は、なにも かわらない（地図・台本・目標・しおり・店の ランク・お知らせ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { C17D_OBJ } from '../public/js/shared/data/c17d-objective.js';
import { C18A_OBJ, objective18a } from '../public/js/shared/data/c18a-objective.js';
import { C18B_OBJ_ALL } from '../public/js/shared/data/c18b-objective.js';
import { C18A, C18A_SHOP_RANK, C18A_TILES, PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { C18B_LINE, C18B_MAP_IDS, C18B_TILES, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK } from '../public/js/shared/maps/c18b-names.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { CHAPTERS } from '../public/js/shared/world/shiori.js';
import { SHOP_RANK_TOP, STORY_SHOP_RANK_OPEN } from '../public/js/shared/data/shop-rank.js';
import { baseFlags } from './c18b-base-flags.mjs';

const root = new URL('..', import.meta.url).pathname, shut = { skip: PART6_C18B_OPEN };
test('旗: 第2幕が 開く 時は、第1幕も 開いて いる', () => { assert.ok(!PART6_C18B_OPEN || PART6_C18A_OPEN); });
test('タイルの わくは 第1幕と 重ならない・印の 名前は 1回ずつ', () => {
  assert.deepEqual(C18B_TILES, { land: [2091, 2170], story: [2171, 2200] }); assert.ok(C18B_TILES.land[0] > C18A_TILES.story[1]);
  for (const [k, v] of Object.entries(T)) if (/^C18B_/.test(k)) assert.ok(v >= 2091 && v <= 2170, k); else if (/^C18BX_/.test(k)) assert.ok(v >= 2171 && v <= 2200, k); else assert.ok(v < 2091 || v > 2200, k);
  const all = [...C18B_LINE, ...Object.values(C18B_MARK)]; assert.equal(new Set(all).size, all.length);
});
test('閉じて いる 間: 地図・行き来・台本・店・お知らせ・しおりに 1つも 出ない', shut, () => {
  assert.ok(!Object.keys(MAPS).some((id) => /^c18b/.test(id))); assert.ok(!Object.values(MAPS).some((m) => (m.warps || []).some((w) => C18B_MAP_IDS.includes(w.to?.map)) || [...(m.npcs || []), ...(m.triggers || [])].some((n) => /^c18b/.test(n.id))));
  for (const [k, f] of Object.entries(SCRIPTS)) if (/^c18b/.test(k)) assert.deepEqual(f({ flag: () => true, char: {}, c: {} }), [], k);
  assert.ok(!NEWS.some((n) => /びんの山|c18b/.test(JSON.stringify(n)))); assert.ok(SHOP_RANK_TOP <= C18A_SHOP_RANK); assert.ok(!(27 in STORY_SHOP_RANK_OPEN));
  assert.ok(!CHAPTERS.some((q) => (q.acts || []).some((a) => a.title === 'びんの山')));
});
test('閉じて いる 間: 目標は 前の まま（もし 先の 印が あっても）', shut, () => {
  const c = { flags: baseFlags(), objective: PART6_C18A_OPEN ? C18A_OBJ.act1 : C17D_OBJ.walk, quests: {} }, want = c.objective;
  for (const more of [[], C18B_LINE]) { for (const f of more) c.flags[f] = true; assert.equal(objectiveFromFlags(c), want); assert.equal(repairObjective(c), false); assert.equal(c.objective, want); }
  assert.equal(objective18a((f) => f === C18A.act1), C18A_OBJ.act1); for (const t of C18B_OBJ_ALL) assert.ok(!KNOWN_OBJECTIVES.has(t), t);
});
test('開けた 形: 地図の 行き来・目標・しおり・店の ランク', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c18b-open-hook.mjs', 'test/c18b-base-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 240000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stderr.slice(-1500)); assert.ok(r.stdout.includes('@@ok'));
});
