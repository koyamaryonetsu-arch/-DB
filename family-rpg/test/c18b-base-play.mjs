// 第6部 第1章 第2幕の 下じきを、旗を 開けた 形で 見る（node --import ./test/c18b-open-hook.mjs test/c18b-base-play.mjs。test/c18b-base.test.js から）
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { C17D } from '../public/js/shared/maps/c17d-flags.js';
import { C18A, C18A_MAP, PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js';
import { C18B, C18B_LINE, C18B_MAP, C18B_MAP_IDS, C18B_SHOP_RANK, PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { C18B_MARK } from '../public/js/shared/maps/c18b-names.js';
import { C18A_OBJ } from '../public/js/shared/data/c18a-objective.js';
import { C18B_OBJ, objective18b } from '../public/js/shared/data/c18b-objective.js';
import { objective17d } from '../public/js/shared/data/c17d-objective.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { storyShopRank, SHOP_RANK_TOP } from '../public/js/shared/data/shop-rank.js';
import { baseFlags } from './c18b-base-flags.mjs';

assert.ok(PART6_C18A_OPEN && PART6_C18B_OPEN);
// 地図: 行き来の 先が ある・立てる。入口から ぜんぶの 地図へ 行ける。印の 順に 開く
const okShow = (s, has) => !s || ([s.all || []].flat().every(has) && ![s.not || []].flat().some(has));
for (const id of C18B_MAP_IDS) {
  const m = MAPS[id]; assert.ok(m && !m.c15 && m.c18 && !m.noRura && m.ruraHere, id);
  for (const w of m.warps) { const t = MAPS[w.to.map]; assert.ok(t, id); assert.ok(!isBlocked(t, Math.floor(w.to.x), Math.floor(w.to.y), () => true), `${id} → ${w.to.map}`); }
  assert.ok(m.warps.some((w) => !w.show), `${id} いつでも もどれる`);
}
const reach = (has) => { const seen = new Set([C18A_MAP.top]), q = [C18A_MAP.top]; while (q.length) for (const w of MAPS[q.pop()].warps) if (/^c18/.test(w.to.map) && okShow(w.show, has) && !seen.has(w.to.map)) { seen.add(w.to.map); q.push(w.to.map); } return C18B_MAP_IDS.filter((id) => seen.has(id)); };
const upTo = (k) => { const on = new Set(C18B_LINE.slice(0, C18B_LINE.indexOf(C18B[k]) + 1)); return (f) => on.has(f); };
const { r1, r2, r3, kuga, shelf } = C18B_MAP;
assert.deepEqual(reach(() => false), [], '始まる 前は 入れない');
assert.deepEqual(reach(upTo('start')), [r1, r2, r3]); assert.deepEqual(reach(upTo('rope')), [r1, r2, r3, kuga]); assert.deepEqual(reach(upTo('call')), [r1, r2, r3, kuga]);
assert.ok(!reach(upTo('kite')).includes(shelf)); assert.deepEqual(reach(upTo('eater')), C18B_MAP_IDS);
const gate = MAPS[C18A_MAP.top].warps.find((w) => w.to.map === r1); assert.ok(!isBlocked(MAPS[C18A_MAP.top], gate.x, gate.y, () => true), '頂上の 下り口に 立てる');
// 目標・しおり・店の ランク
const c = { flags: baseFlags(), objective: C18A_OBJ.act1, quests: {} };
assert.equal(objectiveFromFlags(c), C18B_OBJ.go); repairObjective(c); assert.equal(c.objective, C18B_OBJ.go, '第1幕で 止まって いた 人も、つづきの 目標に');
assert.equal(storyPlace(c).label, '第6部 第1章 第1幕'); assert.equal(storyShopRank(c), 26);
for (const f of C18B_LINE) {
  c.flags[f] = true; const k = Object.keys(C18B).find((q) => C18B[q] === f); assert.equal(objectiveFromFlags(c), C18B_OBJ[k], f); assert.ok(KNOWN_OBJECTIVES.has(C18B_OBJ[k]), f);
  assert.equal(storyPlace(c).label, '第6部 第1章 第2幕'); assert.equal(storyShopRank(c), C18B_LINE.indexOf(f) >= C18B_LINE.indexOf(C18B.kuga) ? C18B_SHOP_RANK : 26, f);
}
assert.equal(SHOP_RANK_TOP, 27); assert.equal(objective17d((f) => f === C17D.morning || f === C18A.act1), C18B_OBJ.go);
assert.equal(objective18b((f) => f === C18B_MARK.flown), C18B_OBJ.flown); assert.equal(objective18b((f) => f === C18B_MARK.shelf), C18B_OBJ.shelf);
console.log('@@ok'); process.exit(0);
