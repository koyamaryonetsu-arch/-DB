// 家族ダンジョンの 共通の 記録（★と 最速タイム。data/fd-record.js）: 前の セーブ・前の 版へ もどした 時・2つの セーブを 1つに する 時
import test from 'node:test';
import assert from 'node:assert/strict';
import { clearedOf, markClear, bestOf, markBest, mergeFdRecord, starsOf } from '../public/js/shared/data/fd-record.js';
import { FD_LIST, openStar, fdOf } from '../public/js/shared/data/family-dungeon.js';

const [chase, side] = FD_LIST, race = fdOf('race');
// 前の 版（fdClr だけ）の 読み書き。そのままの 写し
const oldRead = (c, d) => Math.floor((Math.max(0, Number(c.quests?.fdClr) || 0)) / 4 ** d.no) % 4;
const oldMark = (c, d, star) => { const n = Math.min(3, star), was = oldRead(c, d); if (n > was) c.quests = { ...(c.quests || {}), fdClr: (Number(c.quests?.fdClr) || 0) + (n - was) * 4 ** d.no }; };

test('前の セーブ: fdClr だけの 記録を、そのまま 読む。書いても 前の 所は 消えない', () => {
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const c = { quests: { fdClr: a + b * 4, fdDay: 9, fdLook: 5 } }; assert.deepEqual([clearedOf(c, chase), clearedOf(c, side), clearedOf(c, race)], [a, b, 0]);
    assert.ok(markClear(c, race, 1)); assert.deepEqual([clearedOf(c, chase), clearedOf(c, side), clearedOf(c, race)], [a, b, 1]); assert.equal(c.quests.fdDay, 9); assert.equal(c.quests.fdLook, 5);
    for (const d of [chase, side]) assert.equal(oldRead(c, d), clearedOf(c, d));
  }
  for (const v of [undefined, null, 'x', [], { race: 'x' }, { race: NaN }, { race: -2 }, { race: null }, 7]) assert.equal(clearedOf({ quests: { fdStar: v } }, race), 0);
  assert.equal(clearedOf({ quests: { fdStar: { race: 99 } } }, race), starsOf(race)); assert.equal(clearedOf(null, race), 0);
});
test('前の 版へ もどしても 困らない: ★3までは 前の 版でも 見える。前の 版で すすめた 分も、また 新しい 版で 読める', () => {
  const c = { quests: {} }; for (let s = 1; s <= 5; s++) { markClear(c, race, s); assert.equal(oldRead(c, race), Math.min(3, s)); assert.equal(clearedOf(c, race), s); }
  assert.ok(!markClear(c, race, 4)); assert.equal(clearedOf(c, race), 5); assert.equal(openStar([c], race), 5);
  oldMark(c, side, 2); oldMark(c, chase, 1); assert.deepEqual([clearedOf(c, chase), clearedOf(c, side), clearedOf(c, race)], [1, 2, 5]);
  markClear(c, side, 3); assert.deepEqual([oldRead(c, chase), oldRead(c, side), oldRead(c, race)], [1, 3, 3]);
  // ★を 5つに ふやした ダンジョン（前の 2つを ★5に する 時）
  const wide = { ...side, lv: [1, 1, 1, 1, 1] }, three = { ...side, lv: [1, 1, 1] }; assert.equal(clearedOf(c, wide), 3); markClear(c, wide, 4); assert.equal(clearedOf(c, wide), 4); assert.equal(oldRead(c, side), 3); assert.equal(clearedOf(c, three), 3);
});
test('2つの セーブを 1つに する: ★は 上の ほう・タイムは 速い ほう', async () => {
  assert.deepEqual(mergeFdRecord('fdStar', { race: 4, side: 1 }, { race: 2, chase: 3 }), { race: 4, side: 1, chase: 3 });
  assert.deepEqual(mergeFdRecord('fdBest', { race1: 104, race2: 99 }, { race1: 101, race3: 120 }), { race1: 101, race2: 99, race3: 120 });
  assert.deepEqual(mergeFdRecord('fdBest', null, { race1: 'x', race2: 90 }), { race2: 90 }); assert.equal(mergeFdRecord('fdDay', 1, 2), undefined);
  const c = {}; markBest(c, race, 5, 108400); assert.equal(bestOf(c, race, 5), 108); assert.ok(!markBest(c, race, 5, 108700)); assert.ok(markBest(c, race, 5, 107000));
});
test('2つの セーブを 1つに する: 前の 版で ついた ★（fdClr）も、ダンジョンごとに 多い ほうが のこる（でたらめ 3000組）', () => {
  let x = 7; const rnd = (n) => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor((x / 2147483648) * n); }, L = [chase, side, race];
  const make = () => { const c = { quests: {} }; for (let i = rnd(6); i > 0; i--) { const d = L[rnd(3)]; if (rnd(2)) markClear(c, d, 1 + rnd(starsOf(d))); else oldMark(c, d, 1 + rnd(3)); } return c; }; // 新しい 版と 前の 版で、まぜて 遊んだ 人
  const pick = (k, a, b) => mergeFdRecord(k, a.quests[k], b.quests[k]);
  for (let k = 0; k < 3000; k++) { const a = make(), b = make(), m = { quests: { fdClr: pick('fdClr', a, b), fdStar: pick('fdStar', a, b) } }; for (const d of L) { assert.equal(clearedOf(m, d), Math.max(clearedOf(a, d), clearedOf(b, d))); assert.equal(oldRead(m, d), Math.max(oldRead(a, d), oldRead(b, d))); } }
  assert.equal(mergeFdRecord('fdClr', undefined, 9), 9); assert.equal(mergeFdRecord('fdClr', 'x', NaN), undefined); assert.equal(mergeFdRecord('fdClr', undefined, undefined), undefined);
});
