// 名探偵「1本の物語」の 絵の 入口: 文の データの id が 全部 あり、押す 所が 小さすぎず 重ならない
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { roomItems, roomSpot, clueSteps, partSpot, PIC_IDS, CARD2 } from '../public/js/client/render/mystery-story-pics.js';
const url = new URL('../public/js/shared/data/mystery-story1.js', import.meta.url), S = existsSync(url) ? (await import(url)).STORY1 : null;
const SIZES = [[390, 400], [560, 390], [360, 380], [600, 360]];

test('部屋の 押す 所: 絵の 中に 入り、44ドット いじょうで、重ならない', { skip: !S }, () => {
  for (const [id, R] of Object.entries(S.rooms)) {
    assert.deepEqual([...roomItems(id)].sort(), R.spots.map((s) => s.id).sort(), id);
    for (const ch of [1, 2, 3]) for (const [w, h] of SIZES) {
      const who = R.people[ch] || [], P = [...R.spots.map((s) => s.id), ...who].map((i) => [i, ...roomSpot(id, i, w, h, who)]);
      P.forEach(([n, x, y, r], i) => {
        assert.ok(r >= 22 && x >= r && y >= r && x + r <= w && y + r <= h, `${id} ${n} ${w}x${h}`);
        for (const [m, X, Y, q] of P.slice(i + 1)) assert.ok(Math.hypot(x - X, y - Y) >= Math.max(r + q, w === 390 ? 56 : 44), `${id} ${n} ${m} ${w}x${h}`);
      });
    }
  }
});
test('札と 場面の 絵が 全部 ある', { skip: !S }, () => {
  for (const [k, c] of Object.entries(S.cards)) if (!c.by) assert.ok(clueSteps(c.art || k) > (c.act || []).length, k);
  JSON.stringify(S, (k, v) => { const p = Array.isArray(v) && v[0] === 'pic' ? v[1] : k === 'pic' ? v : null; if (typeof p === 'string') assert.ok(PIC_IDS.includes(p), p); return v; });
});
test('「話」の 札にも 自分の 絵が あり、調べて 中身が 分かる 札は 前と 後の 2まい', { skip: !S }, () => {
  for (const [k, c] of Object.entries(S.cards)) if (c.by) assert.ok(clueSteps(c.art || k) > 0, k); // 無いと、赤い 帽子の 絵に なって しまう
  for (const [k, l] of Object.entries(CARD2)) { assert.ok(S.cards[k], k); assert.equal(l.length, 2, k); }
  assert.ok(PIC_IDS.includes('shadow'));
  for (const p of ['hallam', 'alone', 'fin']) assert.ok(PIC_IDS.includes(p), p); // 朝の 広間・犯人が 分かった 時・おわり
  assert.equal(clueSteps('match'), 1); // 形合わせの 当たり
});
test('体の 触る 所は 重ならない', () => {
  const P = ['hat', 'pose', 'hand'].map((p) => partSpot(p, 340, 255)); for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) >= 44);
});
