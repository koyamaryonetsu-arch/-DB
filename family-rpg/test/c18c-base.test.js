// 第6部 第1章 第3幕の 下じき。旗が 閉じて いる 間は、なにも かわらない（地図・台本・目標・しおり・店の ランク・お知らせ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { C18B_OBJ, objective18b } from '../public/js/shared/data/c18b-objective.js';
import { C18C_OBJ_ALL } from '../public/js/shared/data/c18c-objective.js';
import { C18B, C18B_SHOP_RANK, C18B_TILES, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18C_LINE, C18C_MAP_IDS, C18C_TILES, PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK, C18C_GIFT, SHIP18C } from '../public/js/shared/maps/c18c-names.js';
import { KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { CHAPTERS } from '../public/js/shared/world/shiori.js';
import { SHOP_RANK_TOP, STORY_SHOP_RANK_OPEN } from '../public/js/shared/data/shop-rank.js';

const root = new URL('..', import.meta.url).pathname, shut = { skip: PART6_C18C_OPEN };
test('旗: 第3幕が 開く 時は、第2幕も 開いて いる', () => { assert.ok(!PART6_C18C_OPEN || PART6_C18B_OPEN); });
test('タイルの わくは 第2幕と 重ならない・印の 名前は 1回ずつ・帰る 人は 十一人', () => {
  assert.deepEqual(C18C_TILES, { land: [2201, 2270], story: [2271, 2300] }); assert.ok(C18C_TILES.land[0] > C18B_TILES.story[1]);
  for (const [k, v] of Object.entries(T)) if (/^C18C_/.test(k)) assert.ok(v >= 2201 && v <= 2270, k); else if (/^C18CX_/.test(k)) assert.ok(v >= 2271 && v <= 2300, k); else assert.ok(v < 2201 || v > 2300, k);
  const all = [...C18C_LINE, ...Object.values(C18C_MARK), ...Object.values(C18C_GIFT)]; assert.equal(new Set(all).size, all.length); assert.equal(Object.keys(SHIP18C).length, 11);
});
test('閉じて いる 間: 地図・行き来・台本・店・お知らせ・しおりに 1つも 出ない', shut, () => {
  assert.ok(!Object.keys(MAPS).some((id) => /^c18c/.test(id))); assert.ok(!Object.values(MAPS).some((m) => (m.warps || []).some((w) => C18C_MAP_IDS.includes(w.to?.map)) || [...(m.npcs || []), ...(m.triggers || [])].some((n) => /^c18c/.test(n.id))));
  for (const [k, f] of Object.entries(SCRIPTS)) if (/^c18c/.test(k)) assert.deepEqual(f({ flag: () => true, char: {}, c: {} }), [], k);
  assert.ok(!NEWS.some((n) => /帆の下の町|c18c/.test(JSON.stringify(n)))); assert.ok(SHOP_RANK_TOP <= C18B_SHOP_RANK); assert.ok(!(28 in STORY_SHOP_RANK_OPEN));
  assert.ok(!CHAPTERS.some((q) => (q.acts || []).some((a) => a.title === '帆の下の町')));
});
test('閉じて いる 間: 目標は 第2幕の 終わりの まま', shut, () => {
  assert.equal(objective18b((f) => f === C18B.act2 || C18C_LINE.includes(f)), C18B_OBJ.act2); for (const t of C18C_OBJ_ALL) assert.ok(!KNOWN_OBJECTIVES.has(t), t);
});
test('開けた 形: 地図の 行き来・目標・しおり・店の ランク', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c18c-open-hook.mjs', 'test/c18c-base-play.mjs'], { cwd: root, encoding: 'utf8', timeout: 240000, env: { ...process.env, NODE_TEST_CONTEXT: '' } });
  assert.equal(r.status, 0, r.stderr.slice(-1500)); assert.ok(r.stdout.includes('@@ok'));
});
