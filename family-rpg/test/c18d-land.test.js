// 第6部 第1章 第4幕の 土地（森 1〜3階・幹 1〜2階・うろ）: 一人で 上まで 行ける・どこで 枝が もどっても 閉じこめられない・調べる 物と 箱へ 行ける・しかけの 行き先 ※ ネタバレ注意
import test from 'node:test';
import assert from 'node:assert/strict';
import { isSolid } from '../public/js/shared/tiles.js';
import { buildC18d } from '../public/js/shared/maps/c18d.js';
import { NEST_POS18D, NEST_ITEMS18D, NEST_CHESTS18D, TRUNK_POS18D, TRUNK_ITEMS18D, TRUNK_CHESTS18D, TOP_POS18D, TOP_ITEMS18D, RAFT18D } from '../public/js/shared/maps/c18d-rows.js';
import { DOORS18D } from '../public/js/shared/maps/c18d-spots.js';
import { fallAt, ikiAt, FALL18D, IKI18D, track18 } from '../public/js/shared/c18d-rules.js';

const list = buildC18d(), by = (id) => list.find((m) => m.id === id), near = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (m, p) => p.y * m.w + p.x, inR = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
const cells = (q) => Array.from({ length: q.w * q.h }, (_, i) => ({ x: q.x + (i % q.w), y: q.y + Math.floor(i / q.w) }));
// down … 下がって いる 枝・raft … 水の 上の 巣・iki … 'up'（葉と 根が 上へ はこぶ）／'still'（根の 橋を わたれる）／undefined（待てば どちらも できる）
const walkable = (m, x, y, o) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return false; const g = m.gates.find((q) => q.x === x && q.y === y), open = g && (g.flag.startsWith('@fw') ? o.down?.includes(Number(g.flag.slice(3))) : o.raft); return !isSolid(g ? (open ? g.open : g.closed) : m.tiles[y * m.w + x]); };
function flood(m, start, o = {}) {
  const seen = new Set(), l = [start]; const go = (p) => { const k = key(m, p); if (!seen.has(k) && walkable(m, p.x, p.y, o)) { seen.add(k); l.push(p); } }; go(start);
  while (l.length) {
    const { x, y } = l.pop(), d = m.drops18?.find((q) => inR(q, x, y)); if (d) { go(d.to); continue; }
    const v = m.leaves18?.find((q) => inR(q, x, y)), r = m.roots18?.find((q) => inR(q, x, y)); if (v && o.iki !== 'still') go(v.to); if (r && o.iki !== 'still') go(r.to); if (r && o.iki === 'up') continue;
    for (const [a, b] of near) go({ x: x + a, y: y + b });
  }
  return (p) => seen.has(key(m, p));
}
const touch = (at, p) => at(p) || near.some(([a, b]) => at({ x: p.x + a, y: p.y + b }));
// フウラを 呼びながら 進む: 白い 枝は 1本だけ・黒い 枝は のこる
function climb(m, start, o = {}) {
  const black = new Set(o.black || []); let all = [flood(m, start, { ...o, down: [...black] })], grew = true; const got = (p) => all.some((f) => f(p));
  while (grew) { grew = false; for (const b of m.branch18) if (!b.done && b.call.some(got)) { b.done = 1; if (b.c === 'k') black.add(b.id); for (const q of b.call.filter(got)) all.push(flood(m, q, { ...o, down: [...black, b.id] })); grew = true; } }
  for (const b of m.branch18) delete b.done; return { got, black: [...black] };
}
[0, 1, 2].forEach((n) => test(`森 ${n + 1}階: 呼んで 上まで・どこからでも もどれる・物と 箱`, () => {
  const m = by(`c18d_nest_${n + 1}`), P = NEST_POS18D[n], none = flood(m, P.arrive), c = climb(m, P.arrive, { raft: true }), dry = climb(m, P.arrive, { raft: false });
  assert.ok(P.south.every(none), '南の 口'); assert.ok(!P.north.some(none) , '枝を 下げないと 上へ 行けない'); assert.ok(P.north.every(c.got) && c.got(P.back), '北の 口'); for (const b of m.branch18) assert.ok(b.call.every(c.got), `止まり木 ${b.id}`);
  for (const b of m.branch18) { assert.ok(m.tiles[b.perch.y * m.w + b.perch.x], 'とまる 所'); }
  // 閉じこめない: 行ける どの マスからも、白い 枝が 上がり、黒い 枝が まだの 時でも、南の 口へ 出られる
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const p = { x, y }; if (!c.got(p) || !walkable(m, x, y, { raft: true })) continue; for (const raft of [true, false]) { if (!raft && !dry.got(p)) continue; const out = climb(m, p, { raft }); assert.ok(P.south.some(out.got), `閉じこめられる ${m.id} ${x},${y}`); } }
  for (const d of m.drops18) { assert.ok(walkable(m, d.to.x, d.to.y, {}), `下りる 先 ${d.to.x},${d.to.y}`); assert.ok(cells(d).some(c.got), `下り口 ${d.x},${d.y}`); assert.ok(d.to.y > d.y); }
  for (const q of NEST_ITEMS18D[n]) assert.ok(touch(c.got, q), `物 ${q.id}`); for (const [x, y] of NEST_CHESTS18D[n]) assert.ok(touch(c.got, { x, y }), `箱 ${x},${y}`); for (const k of ['towa', 'haruka', 'start', 'rest', 'boss', 'bossStart', 'nestStart']) if (P[k]) assert.ok(c.got(P[k]), k);
  for (const t of m.falls18) assert.ok(cells(t).some(c.got), '落ちる 巣'); const t = track18(m.lead18), e = t.at(t.len); assert.ok(e.x > 0 && e.y > 0);
  if (n === 1) { assert.ok(!climb(m, P.arrive, { raft: false }).got(RAFT18D.chest), '水の 上の 巣が 落ちるまでは 行けない'); }
}));
[0, 1].forEach((n) => test(`幹 ${n + 1}階: 葉・根・はしごで 上まで・もどれる・物と 箱`, () => {
  const m = by(`c18d_trunk_${n + 1}`), P = TRUNK_POS18D[n], at = flood(m, P.arrive), still = flood(m, P.arrive, { iki: 'still' });
  assert.ok(P.south.every(at) && P.north.every((p) => touch(at, p)) && at(P.back)); assert.ok(P.north.every((p) => touch(still, p)), 'はしごと 根だけでも 上へ 行ける（風を 待たない 道）');
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (at({ x, y })) for (const iki of ['up', 'still']) assert.ok(P.south.some(flood(m, { x, y }, { iki })) || P.south.some(flood(m, { x, y })), `もどれない ${x},${y}`);
  for (const l of [...m.leaves18, ...m.roots18, ...m.drops18]) { assert.ok(cells(l).some(at), `しかけ ${l.x},${l.y}`); assert.ok(walkable(m, l.to.x, l.to.y, {}), `行き先 ${l.to.x},${l.to.y}`); const g = [...m.leaves18, ...m.roots18, ...m.drops18].some((q) => inR(q, l.to.x, l.to.y)); assert.ok(!g, `行き先が、また しかけの 上 ${l.to.x},${l.to.y}`); }
  for (const q of TRUNK_ITEMS18D[n]) assert.ok(touch(at, q), `物 ${q.id}`); for (const [x, y] of TRUNK_CHESTS18D[n]) assert.ok(touch(at, { x, y }), `箱 ${x},${y}`); for (const k of ['towa', 'towa2', 'tsugi', 'rest', 'bossStart', 'ooiki']) if (P[k]) assert.ok(touch(at, P[k]), k);
}));
test('うろ: 南の すそから、鳥の 前・古い ぬい目・調べる 物へ', () => { const m = by('c18d_top'), P = TOP_POS18D, at = flood(m, P.arrive); for (const k of ['stop', 'front', 'oldStand', 'towaStop', 'haruka', 'kuga', 'tsugi', 'homori']) assert.ok(at(P[k]), k); for (const q of TOP_ITEMS18D) assert.ok(touch(at, q) || q.id === 'hikari', q.id); });
test('しかけの 時こく: 巣は 落ちる 前に きしむ・木の 息は 上がる 8秒と 止まる 8秒', () => {
  const t = { x: 3, y: 4 }, C = FALL18D.calm + FALL18D.warn + FALL18D.fall, s = Array.from({ length: C / 20 }, (_, i) => fallAt(t, 1e6 + i * 20)), n = (v) => s.filter((q) => q === v).length * 20; assert.equal(n(1), FALL18D.warn); assert.equal(n(2), FALL18D.fall); for (let i = 1; i < s.length; i++) if (s[i] === 2 && s[i - 1] !== 2) assert.equal(s[i - 1], 1);
  assert.ok(ikiAt(0).up && !ikiAt(IKI18D.up).up && ikiAt(IKI18D.up + IKI18D.still - 100).warn && !ikiAt(IKI18D.up + 100).warn);
});
test('三軒の 戸口: 灯・トワ・家の 人の 所へ 行ける', async () => {
  const { MAPS } = await import('../public/js/shared/maps/index.js'), { TOWN_POS18C } = await import('../public/js/shared/maps/c18c-rows.js'), { attachPeople18d } = await import('../public/js/shared/maps/c18d-people.js'), m = MAPS.c18c_town; if (!MAPS.c18d_top) { const q = Object.fromEntries(['c18c_town', 'c18c_edge', 'c18c_in_towa'].map((k) => [k, { ...MAPS[k], tiles: MAPS[k].tiles.slice(), npcs: [], triggers: [], actions: [], scenery: [] }])); for (const l of buildC18d()) q[l.id] = l; attachPeople18d(q); m.tiles = q.c18c_town.tiles; }
  const at = flood(m, TOWN_POS18C.arrive); for (const [k, d] of Object.entries(DOORS18D)) { for (const q of ['lamp', 'at', 'towa']) assert.ok(at(d[q]), `${k} ${q}`); assert.ok(isSolid(m.tiles[d.door.y * m.w + d.door.x]), `${k} 戸`); assert.ok(cells(d.area).every(at), `${k} 線`); }
});
