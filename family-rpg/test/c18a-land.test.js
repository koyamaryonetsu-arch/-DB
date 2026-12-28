// 第6部 第1章 第1幕（第173回 土地の 係）: 地図の 形。どこへも 歩いて 行ける・綱を どう 引いても 閉じこめられない・突風で 飛ばされる 先は 歩ける
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildC18a } from '../public/js/shared/maps/c18a.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';
import * as R from '../public/js/shared/maps/c18a-rows.js';
import { WIND18, windAt, inLane } from '../public/js/shared/c18a-wind.js';

const maps = buildC18a(), [drift, w1, w2, w3, w4, top] = maps, WR = [w1, w2, w3, w4];
const solidAt = (m, on) => (x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return true; const g = m.gates.find((q) => q.x === x && q.y === y); return !!TILE_INFO[g ? (on.has(g.flag) ? g.open : g.closed) : m.tiles[y * m.w + x]]?.solid; };
const flood = (m, from, on = new Set()) => { const s = solidAt(m, on), seen = new Set(), q = [[from.x, from.y]]; if (s(from.x, from.y)) return seen; seen.add(`${from.x},${from.y}`); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && !s(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } } return seen; };
const can = (S, p) => S.has(`${p.x},${p.y}`), by = (S, p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => S.has(`${p.x + a},${p.y + b}`));

test('浜: 場面と 調べる 物の 所へ 歩いて 行ける', () => {
  const P = R.DRIFT_POS18A, S = flood(drift, P.arrive);
  for (const k of ['north', 'south', 'back', 'stand', 'noct', 'spica', 'fuura', 'run', 'callStand']) assert.ok(can(S, P[k]), k);
  for (const p of [...P.doors, ...P.letters, ...P.hats, ...P.lost, P.perch, P.kites, P.umbrella, P.mast, P.bottles]) assert.ok(can(S, p) || by(S, p), JSON.stringify(p));
  for (const [x, y] of R.DRIFT_CHESTS18A) assert.ok(can(S, { x, y }), `chest ${x},${y}`);
});
test('船の 山: 上への 階段・場面・宝へ 行ける（綱を 引けば）', () => {
  WR.forEach((m, i) => {
    const P = R.WRECK_POS18A[i], ropes = R.ROPES18A.filter((r) => r.floor === i + 1), all = new Set(); let states = [{ on: new Set() }]; const key = (o) => [...o].sort().join(), seen = new Set(['']);
    const got = new Set(); while (states.length) { const { on } = states.pop(), S = flood(m, P.arrive, on); for (const k of S) got.add(k); for (const r of ropes) if (by(S, r)) { const n = new Set(on); if (n.has(r.flag)) n.delete(r.flag); else n.add(r.flag); if (!seen.has(key(n))) { seen.add(key(n)); states.push({ on: n }); } } } void all;
    for (const k of ['north', 'south', 'back', 'stand']) assert.ok(can(got, P[k]), `${i + 1}階 ${k}`);
    for (const [x, y] of R.WRECK_CHESTS18A[i]) assert.ok(can(got, { x, y }), `${i + 1}階 宝 ${x},${y}`);
    for (const r of ropes) assert.ok(by(got, r), `${i + 1}階 ${r.flag}`);
    for (const k of ['log', 'bed', 'clock', 'lamp', 'dishes', 'menu', 'sail', 'blue', 'cargo', 'rest']) if (P[k]) assert.ok([-3, -2, -1, 0, 1, 2, 3].some((a) => by(got, { x: P[k].x + a, y: P[k].y })), `${i + 1}階 ${k}`);
    for (const l of R.WIND18A[i]) assert.ok(can(got, l.back), `${i + 1}階 ${l.id} back`);
  });
});
test('綱を どう 引いても、どの 床からも 出口か 綱か あなへ 行ける（閉じこめられない）', () => {
  WR.forEach((m, i) => {
    const P = R.WRECK_POS18A[i], ropes = R.ROPES18A.filter((r) => r.floor === i + 1), n = 1 << ropes.length;
    const start = (on) => flood(m, P.arrive, on), step = (on, S) => ropes.filter((r) => by(S, r)).map((r) => { const o = new Set(on); if (o.has(r.flag)) o.delete(r.flag); else o.add(r.flag); return o; });
    for (let b = 0; b < n; b++) { const on = new Set(ropes.filter((_, j) => b >> j & 1).map((r) => r.flag)), done = new Set();
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (done.has(`${x},${y}`) || solidAt(m, on)(x, y)) continue; const S = flood(m, { x, y }, on); for (const k of S) done.add(k); if (S.size < 3) continue;
        const out = (o, s, seen) => { if (can(s, P.arrive) || (P.spouts || []).some((q) => by(s, q))) return true; const k = [...o].sort().join(); if (seen.has(k)) return false; seen.add(k); return step(o, s).some((q) => out(q, flood(m, { x, y }, q), seen)); };
        assert.ok(out(on, S, new Set()), `${i + 1}階 ${x},${y} [${[...on]}]`); } } void start;
  });
});
test('突風: 静か → 布が 1秒 先に → 突風。道の 外へ 落ちる・綱で 止まる', () => {
  for (const L of R.WIND18A) for (const l of L) { assert.ok(!inLane(l, l.back.x, l.back.y), l.id); assert.ok(l.back.y > l.y, `${l.id} 下の 足場`); }
  const l = { id: 't', at: 0, off: 'a', on: 'b' }, has = (...k) => (f) => k.includes(f), A = WIND18.period - WIND18.warn - WIND18.gust; assert.equal(windAt(l, 0, has()), -1); assert.equal(windAt(l, 0, has('b')), 0); assert.equal(windAt(l, A, has('b')), 1); assert.equal(windAt(l, A + WIND18.warn, has('b')), 2); assert.equal(windAt(l, 0, has('a', 'b')), -1);
});
test('頂上: 場面の 所へ 行ける', () => { const P = R.TOP_POS18A, S = flood(top, P.arrive); for (const k of ['south', 'back', 'boss', 'stand', 'climb', 'haruka', 'fire', 'birds', 'gull', 'small']) assert.ok(can(S, P[k]), k); for (const p of [P.tip, P.bow]) assert.ok(can(S, p) || by(S, p)); });
