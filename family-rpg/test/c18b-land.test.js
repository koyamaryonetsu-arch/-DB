// 第6部 第1章 第2幕（土地の 係）: 地図の 形。どこへも 歩いて 行ける・荷を どう 置いても 閉じこめられない・くずれて 流される 先は 歩ける
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildC18b } from '../public/js/shared/maps/c18b.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import * as R from '../public/js/shared/maps/c18b-rows.js';
import { GLASS_TILES18, LOAD18, loadAt, loadPose, slideAt } from '../public/js/shared/c18b-rules.js';

const maps = buildC18b(), RP = maps.slice(0, 3), kuga = maps[3], BT = maps.slice(4, 7), shelf = maps[7];
// '@sc1:1' … 組1が たる・'@sc45:01,12' … 組4と 5の 荷の ならび・'|c18b_rope' … または その 印（shared/c18b-scales.js と おなじ 読み方）。on … 印の 名前と 'sc1=2' の あつまり
const load = (on, p) => +([...on].find((k) => k.startsWith(`sc${p}=`)) || 'x=0').split('=')[1], has = (on, f) => f.split('|').some((q) => { const m = /^@sc(\d+):(.+)$/.exec(q); return m ? m[2].split(',').includes([...m[1]].map((p) => load(on, p)).join('')) : on.has(q); }), put = (on, p, n) => new Set([...on].filter((k) => !k.startsWith(`sc${p}=`)).concat(n ? [`sc${p}=${n}`] : []));
const tile = (m, on, x, y) => { const g = m.gates.find((q) => q.x === x && q.y === y); return g ? (has(on, g.flag) ? g.open : g.closed) : m.tiles[y * m.w + x]; };
const solidAt = (m, on) => { const s = Array.from({ length: m.w * m.h }, (_, i) => !!TILE_INFO[m.tiles[i]]?.solid); for (const g of m.gates) s[g.y * m.w + g.x] = !!TILE_INFO[has(on, g.flag) ? g.open : g.closed]?.solid; return (x, y) => x < 0 || y < 0 || x >= m.w || y >= m.h || s[y * m.w + x]; };
const flood = (m, from, on = new Set(), s = solidAt(m, on)) => { const seen = new Set(), q = [[from.x, from.y]]; if (s(from.x, from.y)) return seen; seen.add(`${from.x},${from.y}`); while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && !s(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } } return seen; };
const can = (S, p) => S.has(`${p.x},${p.y}`), by = (S, p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => S.has(`${p.x + a},${p.y + b}`));
const key = (on) => [...on].sort().join(), near = (S, q) => Array.from({ length: q.w }, (_, i) => q.x - Math.floor((q.w - 1) / 2) + i).some((x) => by(S, { x, y: q.y }));
const states = (i) => { const ps = [...new Set(R.SCALES18B[i].map((q) => q.pair))]; let l = [new Set()]; for (const p of ps) l = l.flatMap((on) => [0, 1, 2, 3].map((n) => put(on, p, n))); return l; };
// from から 歩いて、行ける かごに 荷を 置きかえながら 行ける 所 ぜんぶ
const tour = (i, from, on0, stop) => { const m = RP[i], got = new Set(), seen = new Set([key(on0)]), q = [on0]; while (q.length) { const on = q.shift(), S = flood(m, from, on); for (const k of S) got.add(k); if (stop?.(S)) return true; for (const r of R.SCALES18B[i]) if (by(S, r)) for (let n = 0; n < 4; n++) { const o = put(on, r.pair, n); if (!seen.has(key(o))) { seen.add(key(o)); q.push(o); } } } return stop ? false : got; };

test('船団: 荷を 置きかえて 出口・宝・場面・調べる 物へ 行ける。はじめの 形の ままでは、どの 板も 渡って いない', () => {
  RP.forEach((m, i) => {
    const P = R.ROPE_POS18B[i], got = tour(i, P.arrive, new Set());
    for (const k of ['north', 'south', 'back', 'talk']) assert.ok(can(got, P[k]), `${i + 1} ${k}`); for (const [x, y] of R.ROPE_CHESTS18B[i]) assert.ok(can(got, { x, y }), `${i + 1} 宝 ${x},${y}`);
    for (const r of R.SCALES18B[i]) assert.ok(by(got, r), `${i + 1} かご ${r.x},${r.y}`); for (const l of R.LOADS18B[i]) assert.ok(can(got, l), `${i + 1} 荷 ${l.x},${l.y}`); if (P.boss) for (const k of ['boss', 'bossStart']) assert.ok(can(got, P[k]), k);
    for (const q of R.ROPE_ITEMS18B[i]) assert.ok(near(got, q) || can(got, q), `${i + 1} ${q.id}`); assert.ok(!can(flood(m, P.arrive), P.north), `${i + 1} はじめから 通れて しまう`);
    const S = flood(m, P.arrive, new Set(['c18b_rope'])); assert.ok(can(S, P.north), `${i + 1} 帰りの 近道`); assert.ok(can(flood(m, P.back, new Set(['c18b_rope'])), P.arrive));
  });
});
test('船団: 荷が どの 形でも、どの 船からも、自分で 出口へ もどれる（閉じこめられない）', () => {
  RP.forEach((m, i) => { const P = R.ROPE_POS18B[i]; for (const rope of [0, 1]) for (const st of states(i)) { const on = rope ? new Set([...st, 'c18b_rope']) : st, s = solidAt(m, on), done = new Set(); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (done.has(`${x},${y}`) || s(x, y)) continue; const S = flood(m, { x, y }, on, s); for (const k of S) done.add(k); if (S.size < 3) continue; assert.ok(tour(i, { x, y }, on, (F) => can(F, P.arrive)), `${i + 1} ${x},${y} [${key(on)}]`); } } });
});
test('船団: 板が 渡るのは、同じ 高さの 時だけ（旗の 色と 合う）', () => {
  const ends = [[[0, 1], [0, 2]], [[0, 1], [0, 2], [2, 3]], [[0, 1], [0, 2], [1, 3]]], lv = (s, on) => (s.pair ? s.lv[load(on, s.pair)] : s.lv);
  R.PLANKS18B.forEach((l, i) => l.filter((q) => q.flag?.startsWith('@')).forEach((q, j) => { const [a, b] = ends[i][j].map((n) => R.SHIPS18B[i][n]); for (const on of states(i)) assert.equal(has(on, q.flag), lv(a, on) === lv(b, on), `${i + 1} 板${j} [${key(on)}]`); }));
});
test('札の 家: 台本の 物の ぜんぶへ、どの 時でも 行ける。裏の 戸は、ふたの たなが 動くまで 見えない', () => {
  const P = R.KUGA_POS18B; assert.ok(new Set(R.KUGA_ITEMS18B.filter((q) => !q.blank).map((q) => q.id)).size + R.KUGA_WALL18B.length >= 25);
  for (const fl of [[], ['c18b_call'], ['c18b_call', 'c18b_kite']]) { const on = new Set(fl), S = flood(kuga, P.arrive, on); for (const k of ['south', 'back', 'door7', 'door7Back', 'kuga', 'mate', 'rest', 'peddler', 'haruka', 'talk']) assert.ok(can(S, P[k]), `${k} [${fl}]`); assert.equal(can(S, P.north), on.has('c18b_kite'));
    for (const q of [...R.KUGA_ITEMS18B, ...R.KUGA_WALL18B]) if ((!q.flag || on.has(q.flag)) && !on.has(q.not) && (q.id !== 'back' || on.has('c18b_kite'))) assert.ok(near(S, q), `${q.id} [${fl}]`); }
});
test('びんの 山・たな: 調べる 物へ 行ける', () => {
  BT.forEach((m, i) => { const S = flood(m, R.BOTTLE_POS18B[i].arrive); for (const q of R.BOTTLE_ITEMS18B[i]) assert.ok(near(S, q) || can(S, q), `${i + 1} ${q.id}`); });
  const S = flood(shelf, R.SHELF_POS18B.arrive); for (const q of [...R.SHELF_ITEMS18B, ...R.SHELF_WALL18B]) assert.ok(near(S, q), q.id);
});
test('びんの 山: 歩いて 上まで 行ける・布を おろすと、坂を 通らずに 段から 段へ', () => {
  BT.forEach((m, i) => {
    const P = R.BOTTLE_POS18B[i], S = flood(m, P.arrive); for (const k of ['north', 'south', 'back', 'talk']) assert.ok(can(S, P[k]), `${i + 1} ${k}`); for (const [x, y] of [...R.BOTTLE_CHESTS18B[i], ...R.SLEEPERS18B[i]]) assert.ok(can(S, { x, y }), `${i + 1} ${x},${y}`); if (P.boss) for (const k of ['boss', 'bossStart', 'view']) assert.ok(can(S, P[k]), k);
    if (!i) { const s0 = solidAt(m, new Set()); assert.ok(by(flood(m, P.arrive, new Set(), (x, y) => s0(x, y) || GLASS_TILES18.has(m.tiles[y * m.w + x])), { x: 28, y: 27 }), 'はじめから しいて ある 布'); assert.ok(can(S, { x: 25, y: 39 }), '山番の 所'); }
    const on = new Set(R.CLOTHS18B[i].map((q) => q.flag)), s = solidAt(m, on), run = (x, y) => s(x, y) || GLASS_TILES18.has(tile(m, on, x, y)); for (const q of R.CLOTHS18B[i]) { assert.ok(by(S, q), q.flag); const F = flood(m, P.arrive, on, run); assert.ok(by(F, q), `${q.flag} 布の 道`); }
  });
});
test('びんの 坂: どの マスにも 流される 先が あり、そこは 歩ける 砂・坂より 下', () => {
  BT.forEach((m, i) => { for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (GLASS_TILES18.has(m.tiles[y * m.w + x])) { const q = slideAt(R.SLIDES18B[i], x, y); assert.ok(q, `${i + 1} ${x},${y}`); assert.ok(q.back.y > y); assert.equal(m.tiles[q.back.y * m.w + q.back.x], T.C18B_GSAND, `${i + 1} back ${q.back.x},${q.back.y}`); } });
});
test('落ちる 荷: 静か → きしむ 1.5秒 → 落ちる → 上がる', () => { const l = { at: 0 }, a = LOAD18.period - LOAD18.warn - LOAD18.hit - LOAD18.up; assert.deepEqual([0, a, a + LOAD18.warn, a + LOAD18.warn + LOAD18.hit].map((t) => loadAt(l, t)), [0, 1, 2, 3]); assert.equal(loadPose(l, 0).h, 1); assert.equal(loadPose(l, a + LOAD18.warn + 300).h, 0); });
test('上の たな: 帳面・四十本へ 行ける', () => { const P = R.SHELF_POS18B, S = flood(shelf, P.arrive); for (const k of ['south', 'kuga', 'haruka', 'talk']) assert.ok(can(S, P[k]), k); for (const p of [P.book, P.forty, ...P.shelves]) assert.ok(by(S, p)); });
