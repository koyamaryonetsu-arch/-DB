// 第6部 第1章 第3幕の 下じきを、旗を 開けた 形で 見る（node --import ./test/c18c-open-hook.mjs test/c18c-base-play.mjs。test/c18c-base.test.js から）
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C18B, C18B_MAP, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18C, C18C_LINE, C18C_MAP as W, C18C_MAP_IDS, C18C_SHOP_RANK, PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { C18C_MARK as K } from '../public/js/shared/maps/c18c-names.js';
import { TOWN_GATE18C } from '../public/js/shared/maps/c18c-rows.js';
import { C18B_OBJ } from '../public/js/shared/data/c18b-objective.js';
import { C18C_OBJ, C18C_OBJ_ALL, objective18c } from '../public/js/shared/data/c18c-objective.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { storyShopRank, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { baseFlags } from './c18c-base-flags.mjs';

assert.ok(PART6_C18B_OPEN && PART6_C18C_OPEN);
// 地図: 行き来の 先が ある・立てる。入口から ぜんぶの 地図へ 行ける。印の 順に 開く
const okShow = (s, has) => !s || ([s.all || []].flat().every(has) && ![s.not || []].flat().some(has));
for (const id of C18C_MAP_IDS) {
  const m = MAPS[id]; assert.ok(m && !m.c15 && m.c18 && !m.noRura && m.ruraHere, id);
  for (const w of m.warps) { const t = MAPS[w.to.map]; assert.ok(t, id); assert.ok(!isBlocked(m, w.x, w.y, () => true), `${id} の 出口 ${w.x},${w.y} に 立てる`); assert.ok(!isBlocked(t, Math.floor(w.to.x), Math.floor(w.to.y), () => true), `${id} → ${w.to.map}`); }
  assert.ok(m.warps.some((w) => !w.show), `${id} いつでも もどれる`);
}
const reach = (has) => { const seen = new Set([C18B_MAP.r3]), q = [C18B_MAP.r3]; while (q.length) for (const w of MAPS[q.pop()].warps) if (/^c18c/.test(w.to.map) && okShow(w.show, has) && !seen.has(w.to.map)) { seen.add(w.to.map); q.push(w.to.map); } return C18C_MAP_IDS.filter((id) => seen.has(id)); };
const base = [W.town, W.edge, W.intowa, W.inguest, W.inhall, W.hold], sail = [W.s1, W.s2, W.s3], sort = (l) => C18C_MAP_IDS.filter((id) => l.includes(id)), has = (...l) => (f) => l.includes(f);
assert.deepEqual(reach(() => false), [], '始まる 前は 入れない'); assert.deepEqual(reach(has(K.came)), sort(base)); assert.deepEqual(reach(has(K.came, C18C.window)), sort([...base, W.inwin]));
assert.deepEqual(reach(has(K.came, C18C.window, K.up)), sort([...base, W.inwin, ...sail])); assert.deepEqual(reach(has(K.came, K.up, C18C.window, C18C.moth)), C18C_MAP_IDS);
assert.ok(!isBlocked(MAPS[C18B_MAP.r3], TOWN_GATE18C.x, TOWN_GATE18C.y, () => true), '町側の 道に 立てる');
// 目標・しおり・店の ランク
const c = { flags: baseFlags(), objective: C18B_OBJ.act2, quests: {} };
assert.equal(objectiveFromFlags(c), C18C_OBJ.go); repairObjective(c); assert.equal(c.objective, C18C_OBJ.go, '第2幕で 止まって いた 人も、つづきの 目標に');
assert.equal(storyPlace(c).label, '第6部 第1章 第2幕'); assert.equal(storyShopRank(c), 27);
const ORDER = [C18C.start, K.room, K.talk, C18C.guest, K.went, C18C.home, K.foot, C18C.window, K.up, C18C.moth, C18C.act3];
assert.equal(C18C_OBJ_ALL.length, ORDER.length + 1); assert.equal(new Set(C18C_OBJ_ALL).size, C18C_OBJ_ALL.length);
ORDER.forEach((f, i) => { c.flags[f] = true; const want = C18C_OBJ_ALL[i + 1]; assert.equal(objectiveFromFlags(c), want, f); assert.ok(KNOWN_OBJECTIVES.has(want), want); assert.equal(storyPlace(c).label, '第6部 第1章 第3幕'); assert.equal(storyShopRank(c), C18C_SHOP_RANK, f); });
assert.equal(SHOP_RANK_TOP, 28); assert.equal(C18C_LINE.length, 7); assert.equal(objective18c((f) => f === C18B.act2), C18C_OBJ.go);
console.log('@@ok'); process.exit(0);
