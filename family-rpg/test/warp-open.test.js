// 全部の 地図の、全部の 出口（MAPS の warps）: 出口が 使える 時に ①その マスが ふさがって いない ②着く 所から 歩いて 行ける ③行き先の 着く 所が かべの 中で ない
//   第6部 第4幕で、出口と 同じ マスに「ふさぐ 物」を 置いて、終われなく なって いた（幹 2階 → うろ）。物・人・宝箱を 出口に 重ねると、ここで 落ちる
//   ・仕掛けの マス（gates）は、開く 印が ある なら 通れる ものと して 数える（いつ 開くかは それぞれの 幕の テスト）
//   ・昔と 今（timePair）・おもてと うら（c11b.other）は、同じ 所で 行き来 できる ものと して 重ねて 歩く
//   ・となりに ならんだ、同じ 行き先の 出口は 1つの 口（外がわの マスは、内がわの マスを ふむので とどかない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { TILE_INFO } from '../public/js/shared/tiles.js';

// わざと 歩いて 行けない 口（理由）。ここに 書いて よいのは、本当に 歩かないで 渡る 所だけ
const NOT_ON_FOOT = {
  mine1: '線路の すきまは トロッコで 渡る', mine2: '線路の すきまは トロッコで 渡る',
  c15c_jungle: '川と がけは、相棒に 乗って 走る 遊び（world/qv-scenes-c15c3.js）で 通る',
  c19a_tane_1: '段は、植えた ふうせん草で 跳ぶ（どの 置き方からでも 行き来 できる 事は test/c19a-base.test.js が 全部 たどる）',
};
// 口が あるのに、よその 地図の 口からは 着かない 地図（台本・遊びで 入る。出る 時だけ 歩く）
const BY_SCRIPT = [/^sd_gate$/, /^rival_room_/, /^jq_/, /^c16b_race$/];

const no = () => false, yes = () => true, open = (t) => t !== undefined && !(TILE_INFO[t]?.solid ?? true), D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const gatesOf = (m) => new Map((m.gates || []).map((g) => [g.y * m.w + g.x, g])), opens = (g) => !!g && [g.open, g.closed, ...(g.levels || []).map((l) => l[1])].some(open);
const pairOf = (m, maps) => maps[m.timePair] || maps[m.c11b?.other];
// 人は、台本で どいたり、話して 通したり する。いつも 立って いる（印の 無い）人と 宝箱だけ
const onTop = (m, x, y) => [...(m.chests || []).filter((c) => c.x === x && c.y === y).map((c) => `宝箱 ${c.id}`), ...(m.npcs || []).filter((n) => !n.show && n.solid !== false && !n.wander && Math.floor(n.x) === x && Math.floor(n.y) === y).map((n) => `人 ${n.id}`)];

export function badExits(maps, only = null) {
  const bad = [], grids = new Map(), into = new Map(), used = new Set();
  const grid = (m) => { let c = grids.get(m.id); if (c) return c; const G = gatesOf(m); c = new Uint8Array(m.w * m.h); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) c[y * m.w + x] = !isBlocked(m, x, y, no) || !isBlocked(m, x, y, yes) || opens(G.get(y * m.w + x)) ? 1 : 0; grids.set(m.id, c); return c; };
  for (const m of Object.values(maps)) for (const w of m.warps || []) for (const to of [w.to, w.alt?.to].filter(Boolean)) {
    if (!maps[to.map]) { bad.push(`${m.id} ${w.x},${w.y}: 行き先 ${to.map} が ない`); continue; } const a = { from: m.id, map: to.map, x: Math.floor(to.x), y: Math.floor(to.y) }; (into.get(to.map) || into.set(to.map, []).get(to.map)).push(a);
    if (!grid(maps[to.map])[a.y * maps[to.map].w + a.x]) bad.push(`${m.id} ${w.x},${w.y}: 着く 所 ${to.map} ${a.x},${a.y} が かべの 中`);
  }
  const walk = (from) => { // 歩いて 行ける マス（地図ごと）。ほかの 口は ふんだら 出るので 通りぬけない
    const seen = new Map(), q = [], put = (m, x, y) => { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return; const k = y * m.w + x, s = seen.get(m.id) || seen.set(m.id, new Set()).get(m.id); if (s.has(k) || !grid(m)[k]) return; s.add(k); q.push([m, x, y]); };
    for (const a of from) put(maps[a.map], a.x, a.y); const start = new Set(from.map((a) => `${a.map} ${a.x},${a.y}`));
    while (q.length) { const [m, x, y] = q.pop(), w = m.warpAt.get(y * m.w + x), p = pairOf(m, maps); if (w && (w.to.map === m.id || w.to.map === p?.id)) put(maps[w.to.map], Math.floor(w.to.x), Math.floor(w.to.y)); if (w && !start.has(`${m.id} ${x},${y}`)) continue; for (const [a, b] of D4) put(m, x + a, y + b); if (p) put(p, x, y); }
    return seen;
  };
  for (const m of Object.values(maps)) {
    if (!m.warps?.length || (only && !only(m))) continue; const G = gatesOf(m), p = pairOf(m, maps), left = new Set(m.warps);
    for (const w of m.warps) { // ① その マス
      const on = new Set(w.show?.all || []), where = `${m.id} ${w.x},${w.y} → ${w.to.map}`; if (isBlocked(m, w.x, w.y, (f) => on.has(f)) && !opens(G.get(w.y * m.w + w.x))) bad.push(`${where}: ふさがって いる（${TILE_INFO[m.tiles[w.y * m.w + w.x]]?.name}）`);
      for (const q of onTop(m, w.x, w.y)) bad.push(`${where}: ${q} が 重なる`);
    }
    while (left.size) { // ② 口（となりに ならんだ 同じ 行き先）ごと
      const mouth = [left.values().next().value]; left.delete(mouth[0]); for (let i = 0; i < mouth.length; i++) for (const w of [...left]) if (w.to.map === mouth[i].to.map && Math.abs(w.x - mouth[i].x) + Math.abs(w.y - mouth[i].y) === 1) { left.delete(w); mouth.push(w); }
      const to = mouth[0].to.map; if (to === m.id) continue; const where = `${m.id} ${mouth[0].x},${mouth[0].y} → ${to}`, reach = (seen) => mouth.some((w) => seen.get(m.id)?.has(w.y * m.w + w.x));
      const all = [...(into.get(m.id) || []), ...((p && into.get(p.id)) || [])].filter((a) => a.from !== m.id && a.from !== p?.id), back = pairOf(maps[to] || m, maps)?.id, other = all.filter((a) => a.from !== to && a.from !== back), use = other.length ? other : all;
      if (!use.length) { used.add(m.id); if (!BY_SCRIPT.some((r) => r.test(m.id))) bad.push(`${where}: 着く 所が ない`); const seen = walk(mouth.map((w) => ({ map: m.id, x: w.x, y: w.y }))); if ((seen.get(m.id)?.size || 0) < mouth.length + 5) bad.push(`${where}: 口の 前が ふさがって いる`); continue; }
      if (reach(walk(use))) continue; if (NOT_ON_FOOT[m.id] && reach(walk(all))) used.add(m.id); else bad.push(`${where}: 着く 所（${[...new Set(use.map((a) => `${a.from}から ${a.x},${a.y}`))].slice(0, 3).join('・')}）から 歩いて 行けない`);
    }
  }
  return { bad, used };
}

test('全部の 地図の 出口: ふさがって いない・着く 所から 歩いて 行ける・着く 所が かべの 中で ない', () => {
  const { bad, used } = badExits(MAPS); assert.deepEqual(bad, []);
  for (const id of Object.keys(NOT_ON_FOOT)) assert.ok(used.has(id), `${id} は もう 書かなくて よい`); for (const r of BY_SCRIPT) assert.ok([...used].some((id) => r.test(id)), `${r} は もう 書かなくて よい`);
});

test('出口に ふさぐ 物・宝箱を 重ねたら 見つかる。口の 前を ふさいでも 見つかる', () => {
  const id = 'c18d_trunk_2', m = MAPS[id]; if (!m) return; const only = (q) => q.id === id, solid = m.tiles[0], w = m.warps.find((q) => q.to.map === 'c18d_top'), k = w.y * m.w + w.x; assert.ok(!open(solid)); assert.deepEqual(badExits(MAPS, only).bad, []);
  const copy = (o) => ({ ...MAPS, [id]: Object.assign(Object.create(Object.getPrototypeOf(m)), m, { gateAt: undefined }, o) }), tiles = (l) => { const t = Array.from(m.tiles); for (const i of l) t[i] = solid; return t; };
  assert.match(badExits(copy({ gates: m.gates.filter((g) => g.x !== w.x || g.y !== w.y), tiles: tiles([k]) }), only).bad.join(), /31,3 → c18d_top: ふさがって いる/);
  assert.match(badExits(copy({ chests: [...m.chests, { id: 't', x: w.x, y: w.y }] }), only).bad.join(), /宝箱 t が 重なる/);
  assert.match(badExits(copy({ tiles: tiles([k - 1, k + 1, k + m.w]) }), only).bad.join(), /歩いて 行けない/);
});
