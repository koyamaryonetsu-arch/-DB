// 第6部 第1章 第2幕（土地の 係）: 地図の 形。どこへも 歩いて 行ける・天びんを どう 動かしても 閉じこめられない・くずれて 流される 先は 歩ける
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildC18b } from '../public/js/shared/maps/c18b.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import * as R from '../public/js/shared/maps/c18b-rows.js';
import { GLASS_TILES18, LOAD18, loadAt, loadPose, slideAt } from '../public/js/shared/c18b-rules.js';

const maps = buildC18b(), RP = maps.slice(0, 3), kuga = maps[3], BT = maps.slice(4, 7), shelf = maps[7];
const tile = (m, on, x, y) => { const g = m.gates.find((q) => q.x === x && q.y === y); return g ? (on.has(g.flag) ? g.open : g.closed) : m.tiles[y * m.w + x]; };
const solidAt = (m, on) => { const s = Array.from({ length: m.w * m.h }, (_, i) => !!TILE_INFO[m.tiles[i]]?.solid); for (const g of m.gates) s[g.y * m.w + g.x] = !!TILE_INFO[on.has(g.flag) ? g.open : g.closed]?.solid; return (x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h || s[y * m.w + x]; };
const flood = (m, from, on = new Set(), s = solidAt(m, on)) => { const seen = new Set(), q = [[from.x, from.y]]; if (s(from.x, from.y)) return seen; seen.add(`${from.x},${from.y}`); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && !s(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } } return seen; };
const can = (S, p) => S.has(`${p.x},${p.y}`), by = (S, p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => S.has(`${p.x + a},${p.y + b}`));
const flip = (on, f) => { const n = new Set(on); if (n.has(f)) n.delete(f); else n.add(f); return n; }, key = (on) => [...on].sort().join();

test('船団: 天びんを 動かして 出口・宝・場面へ 行ける。はじめの 形の ままでは、出口へ 行けない', () => {
  RP.forEach((m, i) => {
    const P = R.ROPE_POS18B[i], got = new Set(), seen = new Set(['']), q = [new Set()]; while (q.length) { const on = q.pop(), S = flood(m, P.arrive, on); for (const k of S) got.add(k); for (const r of R.SCALES18B[i]) if (by(S, r)) { const n = flip(on, r.flag); if (!seen.has(key(n))) { seen.add(key(n)); q.push(n); } } }
    for (const k of ['north', 'south', 'back', 'talk']) assert.ok(can(got, P[k]), `${i + 1} ${k}`); for (const [x, y] of R.ROPE_CHESTS18B[i]) assert.ok(can(got, { x, y }), `${i + 1} 宝 ${x},${y}`);
    for (const r of R.SCALES18B[i]) assert.ok(by(got, r), `${i + 1} 取っ手 ${r.x},${r.y}`); for (const l of R.LOADS18B[i]) assert.ok(can(got, l), `${i + 1} 荷 ${l.x},${l.y}`); if (P.boss) for (const k of ['boss', 'bossStart']) assert.ok(can(got, P[k]), k);
    assert.ok(!can(flood(m, P.arrive), P.north), `${i + 1} はじめから 通れて しまう`);
  });
});
test('船団: 天びんが どの 形でも、どの 船からも、取っ手か 出口へ 行って もどれる（閉じこめられない）', () => {
  RP.forEach((m, i) => {
    const P = R.ROPE_POS18B[i], flags = [...new Set(m.gates.map((g) => g.flag))];
    for (let b = 0; b < 1 << flags.length; b++) { const on0 = new Set(flags.filter((_, j) => b >> j & 1)), s = solidAt(m, on0), done = new Set();
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (done.has(`${x},${y}`) || s(x, y)) continue; const S = flood(m, { x, y }, on0, s); for (const k of S) done.add(k); if (S.size < 3) continue; const seen = new Set([key(on0)]), q = [on0]; let out = false;
        while (q.length && !out) { const on = q.pop(), F = flood(m, { x, y }, on); if (can(F, P.arrive)) { out = true; break; } for (const r of R.SCALES18B[i]) if (by(F, r)) { const n = flip(on, r.flag); if (!seen.has(key(n))) { seen.add(key(n)); q.push(n); } } }
        assert.ok(out, `${i + 1} ${x},${y} [${key(on0)}]`); } }
  });
});
test('札の 家: 20より 多い 物・戸 3つ・寝台・机へ 行ける', () => {
  const P = R.KUGA_POS18B, S = flood(kuga, P.arrive); for (const k of ['south', 'north', 'back', 'door7', 'door7Back', 'kuga', 'mate', 'rest', 'peddler', 'haruka', 'talk']) assert.ok(can(S, P[k]), k); assert.ok(R.KUGA_ITEMS18B.length >= 24); assert.equal(new Set(R.KUGA_ITEMS18B.map((q) => q.id)).size, R.KUGA_ITEMS18B.length);
  for (const q of R.KUGA_ITEMS18B) assert.ok([-1, 0, 1].some((a) => by(S, { x: q.x + a, y: q.y })), q.id);
});
test('びんの 山: 歩いて 上まで 行ける・布を おろすと、坂を 通らずに 段から 段へ', () => {
  BT.forEach((m, i) => {
    const P = R.BOTTLE_POS18B[i], S = flood(m, P.arrive); for (const k of ['north', 'south', 'back', 'talk']) assert.ok(can(S, P[k]), `${i + 1} ${k}`); for (const [x, y] of [...R.BOTTLE_CHESTS18B[i], ...R.SLEEPERS18B[i]]) assert.ok(can(S, { x, y }), `${i + 1} ${x},${y}`); if (P.boss) for (const k of ['boss', 'bossStart', 'view']) assert.ok(can(S, P[k]), k);
    const on = new Set(R.CLOTHS18B[i].map((q) => q.flag)), s = solidAt(m, on), run = (x, y) => s(x, y) || GLASS_TILES18.has(tile(m, on, x, y)); for (const q of R.CLOTHS18B[i]) { assert.ok(by(S, q), q.flag); const F = flood(m, P.arrive, on, run); assert.ok(by(F, q), `${q.flag} 布の 道`); }
  });
});
test('びんの 坂: どの マスにも 流される 先が あり、そこは 歩ける 砂・坂より 下', () => {
  BT.forEach((m, i) => { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (GLASS_TILES18.has(m.tiles[y * m.w + x])) { const q = slideAt(R.SLIDES18B[i], x, y); assert.ok(q, `${i + 1} ${x},${y}`); assert.ok(q.back.y > y); assert.equal(m.tiles[q.back.y * m.w + q.back.x], T.C18B_GSAND, `${i + 1} back ${q.back.x},${q.back.y}`); } });
});
test('落ちる 荷: 静か → きしむ 1.5秒 → 落ちる → 上がる', () => { const l = { at: 0 }, a = LOAD18.period - LOAD18.warn - LOAD18.hit - LOAD18.up; assert.deepEqual([0, a, a + LOAD18.warn, a + LOAD18.warn + LOAD18.hit].map((t) => loadAt(l, t)), [0, 1, 2, 3]); assert.equal(loadPose(l, 0).h, 1); assert.equal(loadPose(l, a + LOAD18.warn + 300).h, 0); });
test('上の たな: 帳面・四十本へ 行ける', () => { const P = R.SHELF_POS18B, S = flood(shelf, P.arrive); for (const k of ['south', 'kuga', 'haruka', 'talk']) assert.ok(can(S, P[k]), k); for (const p of [P.book, P.forty, ...P.shelves]) assert.ok(by(S, p)); });
