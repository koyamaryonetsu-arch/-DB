// おいかけっこの森 ★5「あらしの森」（world/qv-scenes-fd-storm.js・画面へ 送る 形・ごほうび）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LIST, FD_ROOMS, pickRooms, markClear, openStar, starsOf } from '../public/js/shared/data/family-dungeon.js';
import { FD_LIFE, FD_NIGHT_PRIZES, FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { FD_MAPS_STORM, FD_STORM_RIDE } from '../public/js/shared/data/fd-storm.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { midOf, cellOf, FT } from '../public/js/shared/world/qv-scenes-fd-storm.js';
import { startFdRun, fdPrize, putAt } from '../public/js/shared/world/family-dungeon.js';
import { qvScreen } from '../public/js/shared/data/quests-v2.js';
import { makeRng } from '../public/js/shared/rng.js';
import { playRun, crew, sceneOf, tick } from './famdun-play.js';

const D = FD_LIST[0], OPEN = starsOf(D) > 4, drop = (p, b) => { p.world.disconnect(b.s, b.s.conn); b.gone = true; }, V = 4.6;
async function room(seed, n, id) { const { world, bots } = await crew(seed, n, 177), run = startFdRun(world, bots.map((b) => b.s), 'chase', 5), key = { michi: 'mi', kuzure: 'kz' }[id]; run.st.list = [id, 'sync', 'quiz']; run.st.room = id; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM[id], i)); for (let i = 0; i < 100 && !run.st[key]; i++) await tick(world, bots); return { world, bots, run, o: run.st[key], g: sceneOf(world, bots[0]), R: FD_ROOM[id] }; }

test('部屋えらび: ★5は 8種類から 3つ。あらしの 部屋が かならず 1つ（★4までは 出ない）', { skip: !OPEN }, () => {
  const rng = makeRng(9), storm = ['michi', 'kuzure'], seen = new Set(); assert.equal(Object.keys(FD_ROOMS).length, 8);
  for (const star of [1, 2, 3, 4]) for (let i = 0; i < 40; i++) assert.ok(!pickRooms(star, new Set(), () => rng.next()).some((r) => storm.includes(r)));
  for (let i = 0; i < 120; i++) { const l = pickRooms(5, new Set(), () => rng.next()); assert.ok(l.length === 3 && new Set(l).size === 3 && l.some((r) => storm.includes(r))); l.forEach((r) => seen.add(r)); }
  assert.equal(seen.size, 8);
});
test('あらしの 部屋: 1人・2人・5人の どの 人数でも おわる', { skip: !OPEN }, async () => {
  for (const id of ['michi', 'kuzure']) for (const n of [1, 2, 5]) {
    let ok = false; await playRun(500 + n, n, { star: 5, skill: 0.9, speed: V, rooms: [id], maxMin: 5, on: async (p, k, ph) => { p.run.st.life = 2; if (ph === 'chase' && !ok) { ok = true; p.run.hall = { ph: 'chest' }; } } });
    assert.ok(ok, `${id} ${n}人`);
  }
});
test('道案内: 正しい 道は 案内役の 画面にだけ 送る。通った 床と 穴は みんなに 見える。案内役の カメラは 先頭の 人', { skip: !OPEN }, async () => {
  const { world, bots, o, g } = await room(31, 3, 'michi'), G = g.st.mi, boss = bots.find((b) => b.s.id === o.who), other = bots.find((b) => b !== boss);
  assert.ok(boss); assert.match(sceneSnap(world, boss.s).gr[3], /1/); assert.doesNotMatch(sceneSnap(world, other.s).gr[3], /1/); assert.ok(!JSON.stringify(sceneSnap(world, other.s)).includes('way'));
  assert.equal(sceneSnap(world, boss.s).c[2], 2); assert.notEqual(sceneSnap(world, other.s).c?.[2], 2);
  const box = { x: FD_ROOM.michi.x + 2, y: FD_ROOM.michi.y + 4, w: 5, h: 8 }, step = async (c) => { const m = midOf(box, c); world.placeSession(other.s, other.s.map, m.x, m.y, 'up', true); assert.equal(cellOf(box, other.s), c); await tick(world, bots, 1); };
  await step(o.way[0]); assert.ok(o.on.includes(o.way[0])); for (const b of bots) assert.match(sceneSnap(world, b.s).gr[3], /2/);
  const bad = Array.from({ length: 5 }, (_, i) => 35 + i).find((c) => !o.way.includes(c)); await step(bad);
  assert.equal(o.slip, 1); assert.ok(o.hole.includes(bad)); assert.ok(other.s.y > box.y + 16, '入口へ もどる'); for (const b of bots) assert.match(sceneSnap(world, b.s).gr[3], /4/); void G;
});
test('道案内: 案内役が 切れたら ほかの 人へ。1人だけ 残ったら、その 人に 道が 見える', { skip: !OPEN }, async () => {
  const { world, bots, o } = await room(32, 3, 'michi'), P = { world }, a = bots.find((b) => b.s.id === o.who), first = o.who; drop(P, a); const live = bots.filter((b) => !b.gone);
  for (let i = 0; i < 1200 && (o.who === first || !o.who) && !o.solo; i++) await tick(world, live); assert.ok(o.who && o.who !== first); const T = FD_ROOM.michi, b = live.find((q) => q.s.id === o.who); assert.ok(Math.hypot(b.s.x - T.x - T.tower[0], b.s.y - T.y - T.tower[1]) < 1.6, '見はり台の 上');
  b.s.away = true; b.gone = true; const c = live.find((q) => !q.gone); // 切れて まだ 待って いる 間（パーティーは のこる） for (let i = 0; i < 1200 && !o.solo; i++) await tick(world, [c]); assert.ok(o.solo); assert.match(sceneSnap(world, c.s).gr[3], /1/);
});
test('くずれる床: 踏んだ 床は ひび → 穴。相手は 残った 床だけを うごき、となりが なくなれば 行き止まり。とどかなく なったら もどる', { skip: !OPEN }, async () => {
  const { world, bots, o, g } = await room(33, 2, 'kuzure'), n0 = o.no; for (let i = 0; i < 60 && o.wait > 0; i++) await tick(world, bots);
  const G = { x: FD_ROOM.kuzure.x + 2, y: FD_ROOM.kuzure.y + 3, w: 7, h: 6 }, far = o.q.c < 21 ? 38 : 3, m = midOf(G, far); world.placeSession(bots[0].s, bots[0].s.map, m.x, m.y, 'up', true); await tick(world, bots, 1); assert.ok(o.f[far] > 0); assert.match(sceneSnap(world, bots[1].s).gr[3], /3/);
  for (let i = 0; i < 25; i++) await tick(world, bots); assert.equal(o.f[far], -1); assert.ok(bots[0].s.y > G.y + 12, '落ちた 人は 入口へ');
  o.f = o.f.map((_, c) => (c === o.q.c ? 0 : -1)); o.q.to = null; const m2 = midOf(G, o.q.c); Object.assign(o.q, m2); o.look = 9999; await tick(world, bots, 2); assert.equal(o.no, n0 + 1, '行き止まり');
  for (let i = 0; i < 80 && o.q.got; i++) await tick(world, bots); for (let i = 0; i < 40 && o.wait > 0; i++) await tick(world, bots); assert.ok(o.f.every((v) => v === 0)); // つぎは 新しい 床
  const c = o.q.c = 24, l = [c - 1, c + 1, c - 7, c + 7]; Object.assign(o.q, midOf(G, c), { to: null }); o.f = o.f.map((_, i) => (i === c || i === c + 1 ? 0 : [...l, c + 2, c - 6, c + 8].includes(i) ? -1 : 0)); o.look = 0; o.wait = 0; const was = o.no; await tick(world, bots, 2); assert.ok(o.f.every((v) => v === 0) && o.no === was, 'とどかない → 床が もどる'); void g;
});
test('主: さわられる 前に 1回 とびのく（つぎまで 間が ある）。90秒を すぎると つかれて おそく なる', { skip: !OPEN }, async () => {
  let leap = 0, n = 0;
  await playRun(542, 2, { star: 5, skill: 0, speed: 0, rooms: ['sync'], maxMin: 3, on: async (p, k, ph) => {
    const st = p.run.st; if (ph === 'sync') { st.sy && (st.ph = 'done'); return; } if (ph !== 'chase' || !st.ku) return; const w = st.ku.l[0]; n++;
    if (n === 2) { w.cool = 0; p.world.placeSession(p.bots[0].s, p.bots[0].s.map, w.x + 1.5, w.y, 'left', true); }
    if (n > 2 && w.ph === 'leap') leap = w.cool;
    if (n > 20) p.run.hall = { ph: 'chest' };
  } });
  assert.ok(leap > 4000, String(leap)); assert.ok(FT.tired >= 60000 && FT.cool > FT.leap + FT.after);
});
test('主: 1ぴき つかまえると 12秒。間に合わないと 2ひきとも もどり、ハートが 1つ へる。両方で 戦いへ（2体）', { skip: !OPEN }, async () => {
  let step = 0, left = 0, foes = 0; const seen = [];
  await playRun(541, 3, { star: 5, skill: 0, speed: 0, rooms: ['sync'], maxMin: 6, on: async (p, k, ph) => {
    const st = p.run.st; if (ph === 'sync') { st.sy && (st.ph = 'done'); return; } if (ph !== 'chase' && ph !== 'fight') return; if (step < 3) st.life ||= 2;
    const put = (b, w) => { w.cool = 1e9; p.world.placeSession(b.s, b.s.map, w.x, w.y, 'up', true); }; // cool … とびのいた すぐ後（つかまえられる 間）
    if (step === 0 && st.ku) { step = 1; st.guard = 0; put(p.bots[0], st.ku.l[0]); return; }
    if (step === 1 && st.ku.l[0].held) { step = 2; seen.push(Math.round(st.ku.left / 1000)); st.ku.left = 40; st.guard = 0; const E = FD_ROOM.futa; for (const b of p.bots) p.world.placeSession(b.s, b.s.map, E.x + 12.5, E.y + 15.5, 'up', true); st.ku.l[1].x = E.x + 3; st.ku.l[1].y = E.y + 3; return; }
    if (step === 2 && !st.ku.l[0].held) { step = 3; left = st.life; put(p.bots[0], st.ku.l[0]); return; }
    if (step === 3 && st.ku.l[0].held && ph === 'chase') { put(p.bots[1], st.ku.l[1]); return; }
    if (step === 3 && ph === 'chase' && !st.ku.l[0].held) { put(p.bots[0], st.ku.l[0]); return; }
    if (ph === 'fight') { const c = [...p.world.battles.values()][0]; if (c) { foes = c.battle.enemies.length; p.run.hall = { ph: 'chest' }; } }
  } });
  assert.deepEqual([step, seen[0], left, foes], [3, 12, 1, 2]);
});
test('ごほうび: ★5の 初めての クリアで、かぶと・称号・乗り物（1回だけ。乗り物は だれでも 乗れて 売り物では ない）。★4までの 画面は 入れない', { skip: !OPEN }, async () => {
  const { world, bots } = await crew(34, 2, 177), s = bots[0].s, it = FD_NIGHT_PRIZES[5]; assert.equal(ITEMS[it].src, 'fdf'); assert.ok(VEHICLES[FD_STORM_RIDE].gift && !VEHICLES[FD_STORM_RIDE].jobs.length); assert.equal(FD_LIFE[5], 2);
  markClear(s.char, D, 4); assert.equal(openStar([s.char], D), 5); assert.ok(!fdPrize(world, s, 4, 1, 'chase').text.includes(VEHICLES[FD_STORM_RIDE].name)); markClear(s.char, D, 5);
  const a = fdPrize(world, s, 5, 1, 'chase').text, b = fdPrize(world, s, 5, 1, 'chase').text; for (const w of [FD_TITLES[5], VEHICLES[FD_STORM_RIDE].name, ITEMS[it].name]) { assert.ok(a.includes(w), w); assert.ok(!b.includes(w)); }
  assert.equal(s.char.vehicles.filter((v) => v === FD_STORM_RIDE).length, 1); assert.ok(qvScreen(s.char).done.some((q) => q.title === FD_TITLES[5]));
  for (const id of FD_MAPS_STORM) { const m = MAPS[id]; assert.ok(m.famOnly !== undefined && m.fdStorm); assert.ok(screenOld({ conn: { web: true, maps: 99, fd: true, fdNight: true } }, id) && !screenOld({ conn: { web: true, maps: 99, fd: true, fdNight: true, fdStorm: true } }, id)); for (const r of ['michi', 'kuzure', 'futa']) { const R = FD_ROOM[r]; assert.ok(!isBlocked(m, Math.floor(R.x + R.start[0]), Math.floor(R.y + R.start[1]))); } }
});
