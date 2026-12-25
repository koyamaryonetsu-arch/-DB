// 第159回 第5部 第3章 第4幕の 土地の 絵: 星の 甲板（maps/c17d-rows.js・render/c17d-deck.js・render/c17dx-npc-art.js）
import test from 'node:test';
import assert from 'node:assert/strict';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { MAPS, bodyPoints } from '../public/js/shared/maps/index.js';
import { buildDeck } from '../public/js/shared/maps/c17d.js';
import { DECK_POS17D as P, DECK_ROWS17D as ROWS, DECK_C17D, half17d } from '../public/js/shared/maps/c17d-rows.js';
import { PART5_C17D_OPEN, C17D_MAP } from '../public/js/shared/maps/c17d-flags.js';
import { C17C_PAINTERS } from '../public/js/client/render/tiles-c17c.js';
import { HIDDEN15 } from '../public/js/client/c15b-view.js';
import { BOX17D, U17D } from '../public/js/client/render/c17d-deck.js';
import { paintC17dxSpecial, C17DX_SPECIALS } from '../public/js/client/render/c17dx-npc-art.js';

test('旗が 閉じて いる 間は、地図が ない・ほかの 地図は この マスを つかわない', () => {
  assert.equal(!!MAPS[C17D_MAP.deck], PART5_C17D_OPEN);
  for (const m of Object.values(MAPS)) if (!Object.values(C17D_MAP).includes(m.id)) assert.ok(!m.deck17 && !m.tiles.some((id) => id >= 1971 && id <= 1973), m.id);
});
test('マス 1971〜1973: 番号が 重ならない・代わりの 絵が ある・1まい絵が かわりに 出る', () => {
  const ids = Object.values(T); for (const k of ['DECK', 'RAIL', 'BED']) { const id = T[`C17D_${k}`]; assert.equal(ids.filter((v) => v === id).length, 1, k); assert.equal(!!TILE_INFO[id].solid, k !== 'DECK'); assert.ok(C17C_PAINTERS[id] && HIDDEN15.has(id), k); }
});
test('甲板: 歩ける 所は かならず 絵の 甲板の 上・まわりは ぜんぶ 手すり・どこへも 歩いて 行ける・ゆりかごの 左右を 2人で 通れる', () => {
  const m = buildDeck(), at = (x, y) => ROWS[y]?.[x] || ' ', free = (x, y) => bodyPoints(x, y).every(([a, b]) => { const t = TILE_INFO[m.tiles[Math.floor(b) * m.w + Math.floor(a)]]; return t && t.id !== T.VOID && !t.solid; });
  ROWS.forEach((r, y) => [...r].forEach((c, x) => { if (c !== ' ') { for (const d of [0.15, 0.85]) assert.ok(Math.abs(x + 0.5 - DECK_C17D.x) <= half17d(y + d) + 0.7, `${x},${y}`); assert.ok(x >= BOX17D[0] && y >= BOX17D[1] && x < BOX17D[2] && y < BOX17D[3]); } if (c === 'd') for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.notEqual(at(x + a, y + b), ' ', `${x},${y}`); }));
  const seen = new Set(), go = [[P.arrive.x, P.arrive.y]]; while (go.length) { const [x, y] = go.pop(), k = `${x},${y}`; if (seen.has(k) || at(x, y) !== 'd') continue; seen.add(k); go.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  assert.equal(seen.size, ROWS.join('').split('d').length - 1); for (const k of ['arrive', 'zero', 'stand', 'star']) assert.ok(seen.has(`${P[k].x},${P[k].y}`), k);
  for (const s of [-1, 1]) { let w = 0; for (let x = 0; x < 6; x += 0.1) if (free(DECK_C17D.x + s * x, P.bed.y + 0.5)) w += 0.1; assert.ok(w >= 1.4, `${s} ${w}`); }
  assert.ok((BOX17D[2] - BOX17D[0]) * U17D <= 2048 && (BOX17D[3] - BOX17D[1]) * U17D <= 2048);
});
test('ゆりかごの 絵: わくから はみ出さない', () => {
  for (const k of C17DX_SPECIALS) for (const f of [0, 1]) { const p = paintC17dxSpecial(k, 'down', f).done; let e = 0; for (let x = 0; x < p.w; x++) e += !!p.px[x]; for (let y = 0; y < p.h; y++) e += !!p.px[y * p.w] + !!p.px[y * p.w + p.w - 1]; assert.equal(e, 0, `${k}${f}`); assert.ok(p.px.some(Boolean)); }
});

test('名前の 札: つけて いない 物は 出さない・長さは いつも 同じ・ます目は 画面の 上の 半分に ぜんぶ 入る', async () => {
  const { steps17, times17, slots17, NAMES_SEC17 } = await import('../public/js/client/render/c17d-names.js'), { LAND } = await import('../public/js/shared/land-names.js');
  await import('../public/js/shared/maps/index.js'); const e = (n) => ({ n, by: 'ソラ', t: 1, ch: 0 });
  const few = steps17({ names: { beach: e('はま'), mt_red: e('赤'), mt_blue: e('青') }, buddy: e('モコ') }, ['ソラ']), all = steps17({ names: Object.fromEntries(Object.keys(LAND).filter((k) => k !== 'buddy').map((k) => [k, e(LAND[k].ideas[0])])), buddy: e('モコ') }, ['ソラ', 'ハナ', 'ユウ', 'リク', 'アオ']);
  for (const s of [few, all]) { const t = times17(s), z = t[t.length - 1]; assert.ok(Math.abs(z.t + z.d - NAMES_SEC17) < 0.01); assert.equal(z.cards[0].key, 'buddy'); assert.ok(t.every((q) => q.d > 0.4)); }
  const keys = (s) => s.flatMap((q) => q.cards.map((c) => c.key)).filter(Boolean); assert.deepEqual(keys(few), ['beach', 'mt_red', 'mt_blue', 'buddy']); assert.equal(keys(all).length, Object.keys(LAND).length, 'ぜんぶの 名前が 1回ずつ');
  for (const n of [12, 30, 31, 55, 70]) { const l = slots17(n, 390, 844); assert.equal(l.length, n); assert.equal(new Set(l.map(String)).size, n, `${n}まい: 重ならない`); assert.ok(l.every(([x, y]) => x > 0.05 && x < 0.95 && y < 0.57)); }
});
test('船の 明かり: 先から 順に、さいごは 船 ぜんぶ', async () => {
  const { lampTo17, BOX17D } = await import('../public/js/client/render/c17d-deck.js'); let p = -1; for (let i = 0; i <= 40; i++) { const v = lampTo17(i / 40); assert.ok(v >= p); p = v; } assert.equal(lampTo17(0), BOX17D[1]); assert.equal(lampTo17(1), BOX17D[3]);
});
test('相棒の 6段め: わく・足もとは 5段めと 同じ、ちがうのは 頭の まわりだけ。乗った 時の 形も 同じ 場所', async () => {
  const { paintC15Buddy: B, STAGES, C15_BUDDY_SPECIALS } = await import('../public/js/client/render/c15-buddy-art.js'), { BUDDY_RIDES, grownRide } = await import('../public/js/client/render/vehicle-fine-buddy.js'), { fineSeat, stateOf } = await import('../public/js/client/render/vehicle-fine.js'), { VEHICLE_ART } = await import('../public/js/client/render/vehicle-art.js');
  for (const k of ['size', 'k', 'head', 'leg', 'u', 'frill']) assert.deepEqual(STAGES[6][k], STAGES[5][k], k); assert.ok(C15_BUDDY_SPECIALS.includes('c15_buddy_6_joy'));
  for (const [dir, w] of [['left', ''], ['down', ''], ['up', ''], ['left', '_joy'], ['down', '_roar'], ['left', '_sleep']]) {
    const a = B(`c15_buddy_5${w}`, dir, 0).done, b = B(`c15_buddy_6${w}`, dir, 0).done; assert.deepEqual([a.w, a.h, a.res], [b.w, b.h, b.res]);
    let n = 0, low = 0, edge = 0; for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) { const i = y * b.w + x; if ((a.px[i] || null) !== (b.px[i] || null)) { n++; if (y > b.h * (w === '_sleep' ? 0.98 : 0.84)) low++; } if (b.px[i] && (y === 0 || x === 0 || x === b.w - 1)) edge++; }
    assert.ok(n > 300, `${dir}${w} ${n}`); assert.deepEqual([low, edge], [0, 0], `${dir}${w}`);
  }
  for (const id of ['c15_buddy_run', 'c15_buddy_ride', 'c15_buddy_ride_ao', 'c15_buddy_ride_mi']) { assert.ok(BUDDY_RIDES[`${id}_6`]); assert.equal(grownRide(id, 6), `${id}_6`); assert.equal(grownRide(id, 5), `${id}_5`); for (const v of ['side', 'front', 'back']) assert.deepEqual(fineSeat(`${id}_6`, v, stateOf(1), VEHICLE_ART[`${id}_6`].rider(v, 0)), fineSeat(id, v, stateOf(1), VEHICLE_ART[id].rider(v, 0))); }
});
test('谷の 北の 丘: 印が つくまで 何も かわらない・水と がけは そのまま・手前から 船を 見上げられる・2回 よんでも 1つ', async () => {
  const { putHill17 } = await import('../public/js/shared/maps/c17d-hill.js'), { VAL_ROWS16A, VAL_POS16A: V } = await import('../public/js/shared/maps/c16a-rows.js'), at = { x: 24, y: 9 }; const ids = { r: T.C16A_RED, b: T.C16A_BLUE, '#': T.C16A_CLIFF, R: T.C16A_RIM, O: T.C16A_HOLE, T: T.C16A_TREE, B: T.C16A_BUSH, K: T.C16A_ROCK, f: T.C16A_FLOWER, F: T.C16A_BLOOM };
  const m = { w: 72, h: 56, tiles: VAL_ROWS16A.flatMap((r) => [...r].map((c) => ids[c] || T.C16A_GRASS)), gates: [] }; putHill17(m, at, 'c17d_land'); const n = m.gates.length; putHill17(m, at, 'c17d_land'); assert.equal(m.gates.length, n); assert.equal(m.scenery.length, 1);
  assert.ok(m.gates.every((g) => g.flag === 'c17d_land' && g.closed === m.tiles[g.y * 72 + g.x] && ![T.C16A_RED, T.C16A_BLUE, T.C16A_CLIFF].includes(g.closed))); assert.ok(m.gates.some((g) => g.x === at.x && g.y === at.y && g.open === T.C16A_FILL));
  const solid = (x, y) => { const g = m.gateAt.get(y * 72 + x); return !!TILE_INFO[g ? g.open : m.tiles[y * 72 + x]].solid; }, seen = new Set(), go = [[V.camp.x - 8, V.camp.y - 5]]; while (go.length) { const [x, y] = go.pop(), k = y * 72 + x; if (x < 1 || y < 1 || x > 70 || y > 54 || seen.has(k) || solid(x, y)) continue; seen.add(k); go.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const [x, y] of [[24, 12], [24, 10], [24, 14]]) assert.ok(seen.has(y * 72 + x), `${x},${y} へ 行ける`);
});

test('夜の 丘の 船: 明かりは 題の 後だけ。だいだい色で、まど・手すりと 手前の 草の 2つの 高さ（元の 谷の 明かりは のこる）', async () => {
  const { putHill17 } = await import('../public/js/shared/maps/c17d-hill.js'), { C17D } = await import('../public/js/shared/maps/c17d-flags.js'), old = { x: 1, y: 2, r: 1 };
  const m = { w: 72, h: 56, tiles: Array(72 * 56).fill(T.C16A_GRASS), gates: [], nightGlow: [old] }; putHill17(m, { x: 24, y: 9 }, C17D.land); const l = m.nightGlow.filter((q) => q !== old);
  assert.equal(m.nightGlow[0], old); assert.ok(l.length >= 6); for (const q of l) { assert.equal(q.flag, C17D.clear); assert.ok(q.col[0] > q.col[1] && q.col[1] > q.col[2]); assert.ok(Number.isInteger(q.x) && Number.isInteger(q.y)); } assert.ok(l.some((q) => q.up > 2) && l.some((q) => q.up < 1));
  const n = m.nightGlow.length; putHill17(m, { x: 24, y: 9 }, C17D.land); assert.equal(m.nightGlow.length, n);
});
test('名前の 札を 消す 合図: 曲の だんは すぐ 終わり、1.5秒 かけて うすく なる。札が ない 時は 何も しない', async () => {
  const { hideNames17, drawNames17 } = await import('../public/js/client/render/c17d-names.js'), f = { map: {}, vw: 200, vh: 400, game: { busy: true } }, g = { field: f }; hideNames17(g); assert.equal(f.names17, undefined);
  f.names17 = { m: f.map, t: 45, last: performance.now(), speed: 1, steps: [], n: 0 }; f.end17 = { end17: 'names', names17: 1 }; hideNames17(g); assert.equal(f.end17, null); const off = f.names17.off; assert.ok(off > 0); hideNames17(g); assert.equal(f.names17.off, off); f.names17.off = performance.now() - 1600; drawNames17(f, null, null); assert.equal(f.names17, null); assert.equal(f.end17, null);
});
test('古い 札・枝の 2まいの 札・風の 羽の 絵が ある', () => { for (const k of ['c17dx_tag', 'c17dx_tags', 'c17dx_feather']) { assert.ok(C17DX_SPECIALS.includes(k)); assert.ok(paintC17dxSpecial(k, 'down', 0).done.px.some(Boolean), k); } });
