// 第6部 第1章 第3幕の 土地（町・帆の 上 1〜3階）: 歩ける 所が つながる・ぬい目だけで 行ける・面を 動かしても 閉じこめられない ※ ネタバレ注意
import test from 'node:test';
import assert from 'node:assert/strict';
import { isSolid } from '../public/js/shared/tiles.js';
import { buildC18c } from '../public/js/shared/maps/c18c.js';
import { TOWN_POS18C, TOWN_ITEMS18C, TOWN_ROWS18C, SAIL_POS18C, SAIL_ROWS18C, SAIL_CHESTS18C, SAIL_ITEMS18C, PANELS18C, DROPS18C, TEARS18C } from '../public/js/shared/maps/c18c-rows.js';
const solid = isSolid, near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const flood = (m, s, only = null) => { const seen = new Set([s.y * m.w + s.x]), l = [s]; while (l.length) { const { x, y } = l.pop(); for (const [a, b] of near) { const X = x + a, Y = y + b, k = Y * m.w + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || solid(m.tiles[k]) || (only && !only(X, Y))) continue; seen.add(k); l.push({ x: X, y: Y }); } } return (p) => seen.has(p.y * m.w + p.x); };
const cells = (q) => Array.from({ length: q.w * q.h }, (_, i) => ({ x: q.x + (i % q.w), y: q.y + Math.floor(i / q.w) })), list = buildC18c(), by = (id) => list.find((m) => m.id === id), town = by('c18c_town'), sails = [1, 2, 3].map((n) => by(`c18c_sail_${n}`));
test('町: 入口から、戸・広場・はしご・綱倉へ 歩いて 行け、調べる 物は 前に 立てる', () => {
  const at = flood(town, TOWN_POS18C.arrive); for (const [k, p] of Object.entries(TOWN_POS18C)) assert.ok(at(p), k); assert.ok(TOWN_ROWS18C.join('').includes('h') && TOWN_ROWS18C.join('').includes('='));
  for (const q of TOWN_ITEMS18C) { assert.ok(solid(town.tiles[q.y * town.w + q.x]), `${q.id} は 物の 所`); assert.ok(near.some(([a, b]) => at({ x: q.x + a, y: q.y + b })), q.id); }
});
test('面を 動かしても、歩ける マスは かわらない（閉じこめない）', () => { for (const m of sails) for (const g of m.gates) assert.ok(!solid(g.open) && !solid(g.closed)); assert.deepEqual(PANELS18C.flat().map((p) => p.id), [1, 2, 3, 4, 5, 6, 7, 8, 9]); });
sails.forEach((m, n) => test(`帆の 上 ${n + 1}階: 道・ぬい目・巻き上げ機・高い 所・破れ目`, () => {
  const P = SAIL_POS18C[n], r = SAIL_ROWS18C[n], at = flood(m, P.arrive), ch = (p) => r[p.y]?.[p.x], seam = flood(m, P.arrive, (x, y) => r[y][x] === 's');
  assert.ok(seam(P.north) && seam(P.back) && seam(P.south), 'ぬい目だけで 上へ 行ける'); for (const k of ['tsugi', 'boss', 'bossStart', 'shop']) if (P[k]) assert.ok(at(P[k]), k);
  const high = []; for (const p of PANELS18C[n]) {
    const inside = (q) => q.x >= p.x && q.y >= p.y && q.x < p.x + p.w && q.y < p.y + p.h; if (p.pit) assert.ok(inside(p.pit) && at(p.pit)); if (p.chest) { assert.ok(inside(p.chest)); assert.ok(SAIL_CHESTS18C[n].some(([x, y]) => x === p.chest.x && y === p.chest.y), `宝 ${p.id}`); }
    for (const h of p.hop || []) { assert.ok(cells(h).every((q) => inside(q) && ch(q) === p.ch), `はずむ 所 ${p.id}`); assert.equal(ch(h.to), 'H'); assert.ok(!at(h.to), `高い 所 ${p.id} へは 歩いて 行けない`); high.push(flood(m, h.to)); }
    for (const q of p.reel) assert.ok(near.some(([a, b]) => { const s = { x: q.x + a, y: q.y + b }; return ch(s) !== 't' && (at(s) || high.some((f) => f(s))); }), `機 ${p.id}`);
  }
  assert.equal(high.length, DROPS18C[n].length); for (const f of high) assert.ok(DROPS18C[n].some((d) => cells(d).some(f)), '高い 所から おりられる');
  for (const d of DROPS18C[n]) { assert.ok(cells(d).every((q) => ch(q) === 'H')); assert.equal(ch(d.to), 's', `おりる 先 ${d.to.x},${d.to.y}`); assert.ok(at(d.to)); }
  for (const t of TEARS18C[n]) { assert.ok(cells(t).every((q) => ch(q) === 't'), `破れ目 ${t.x},${t.y}`); if (n) assert.equal(SAIL_ROWS18C[n - 1][t.back.y][t.back.x], 's', `落ちた 先 ${t.back.x},${t.back.y}`); }
  for (const [x, y] of SAIL_CHESTS18C[n]) assert.ok(at({ x, y }) || high.some((f) => f({ x, y })), `箱 ${x},${y}`); for (const q of SAIL_ITEMS18C[n]) assert.ok(near.some(([a, b]) => at({ x: q.x + a, y: q.y + b })), q.id);
}));
test('しおり場・家の 中・綱倉・一番 高い 所: 台本の 立つ 所・調べる 物・箱へ 行ける', async () => {
  const R = await import('../public/js/shared/maps/c18c-rows.js'), S = (id, P, I, extra = []) => { const m = by(id), at = flood(m, P.arrive), pts = Object.entries(P).filter(([k, p]) => !['chairs', 'tear', 'line'].includes(k)); for (const [k, p] of [...pts, ...extra]) assert.ok(at(p), `${id} ${k}`); for (const q of I) assert.ok(near.some(([a, b]) => at({ x: q.x + a, y: q.y + b })), `${id} ${q.id}`); return at; };
  const E = R.EDGE_POS18C.chairs; S('c18c_edge', R.EDGE_POS18C, R.EDGE_ITEMS18C, Array.from({ length: E.n }, (_, i) => [`いす ${i}`, { x: E.x + i * E.dx, y: E.y }]));
  S('c18c_in_towa', R.TOWA_POS18C, R.TOWA_ITEMS18C); S('c18c_in_guest', R.GUEST_POS18C, R.GUEST_ITEMS18C); S('c18c_in_hall', R.HALL_POS18C, R.HALL_ITEMS18C); S('c18c_in_window', R.WIN_POS18C, R.WIN_ITEMS18C); S('c18c_hold', R.HOLD_POS18C, [], R.HOLD_CHESTS18C.map(([x, y]) => ['箱', { x, y }]));
  S('c18c_top', R.TOP_POS18C, []); const top = by('c18c_top'), at = flood({ ...top, tiles: top.tiles.map((t, k) => top.gates.find((g) => g.y * top.w + g.x === k)?.open ?? t) }, R.TOP_POS18C.arrive); for (const q of R.TOP_ITEMS18C) assert.ok(at(q) || near.some(([a, b]) => at({ x: q.x + a, y: q.y + b })), q.id);
});
