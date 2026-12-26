// おいかけっこの森 ★4「夜の遊園地」（world/qv-scenes-fd-night.js・client/render/fd-dark.js の 送る 形）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LIST, pickRooms, roomKey, markClear, clearedOf, openStar } from '../public/js/shared/data/family-dungeon.js';
import { FD_LIFE, FD_MAPS_NIGHT, FD_NIGHT_PRIZES, FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { FD_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { startFdRun, fdPrize, putAt } from '../public/js/shared/world/family-dungeon.js';
import { qvScreen } from '../public/js/shared/data/quests-v2.js';
import { makeRng } from '../public/js/shared/rng.js';
import { playRun, crew, sceneOf, tick } from './famdun-play.js';

const D = FD_LIST[0], drop = (p, b) => { p.world.disconnect(b.s, b.s.conn); b.gone = true; };
test('部屋えらび: ★4だけ 夜の 部屋が 入り、かならず 1つは ある。★1〜3は 今まで どおり', () => {
  const rng = makeRng(5), night = ['yoru', 'tomare'], seen = new Set();
  for (const star of [1, 2, 3]) for (let i = 0; i < 40; i++) assert.ok(!pickRooms(star, new Set(), () => rng.next()).some((r) => night.includes(r)));
  for (let i = 0, last = ''; i < 80; i++) { const l = pickRooms(4, new Set([last]), () => rng.next()); assert.ok(l.length === 3 && new Set(l).size === 3 && l.some((r) => night.includes(r)) && roomKey(l) !== last); last = roomKey(l); l.forEach((r) => seen.add(r)); }
  assert.equal(seen.size, 6);
});
test('夜の 部屋: 1人・2人・5人の どの 人数でも おわる', async () => {
  for (const room of ['yoru', 'tomare']) for (const n of [1, 2, 5]) {
    let ok = false; await playRun(300 + n, n, { star: 4, skill: 0.9, speed: 4.6, rooms: [room], maxMin: 5, on: async (p, k, ph) => { p.run.st.life = 3; if (ph === 'chase' && !ok) { ok = true; p.run.hall = { ph: 'chest' }; } } });
    assert.ok(ok, `${room} ${n}人`);
  }
});
test('切れた 時: 明かりを 持つ 人 → ほかの 人へ うつる。主に ねらわれた 人 → ねらい直す。どちらも 終わりまで いける', async () => {
  let cut = 0, held = 0, ok = false;
  await playRun(311, 3, { star: 4, skill: 0.9, speed: 4.6, rooms: ['yoru'], maxMin: 5, on: async (p, k, ph) => {
    const run = p.run, g = sceneOf(p.world, p.bots.find((b) => !b.gone)); run.st.life = 3;
    if (!cut && k > 60 && g?.st.yo) { const b = p.bots.find((x) => x.s.id === g.st.yo.who); if (b) { cut = b.s.id; drop(p, b); } } else if (cut && ph === 'yoru' && g?.st.yo) { if (g.st.yo.who !== cut) held++; }
    if (ph === 'chase') { ok = true; run.hall = { ph: 'chest' }; }
  } });
  assert.ok(cut && held > 0 && ok, JSON.stringify([!!cut, held, ok]));
  let gone = 0, again = 0;
  await playRun(312, 3, { star: 4, skill: 0.9, speed: 4.6, rooms: ['tomare'], maxMin: 8, on: async (p, k, ph) => {
    p.run.st.life = 3; const st = p.run.st;
    if (!gone && st.ku?.ph === 'rush') { const b = p.bots.find((x) => x.s.id === st.ku.who); gone = b.s.id; drop(p, b); } else if (gone && st.ku?.who && st.ku.who !== gone) again++;
    if (ph === 'fight') p.run.hall = { ph: 'chest' };
  } });
  assert.ok(gone && again > 0);
});
test('ハート: ★4は 3つ（★1〜3は なし）。つづけて へらない。なくなると みんな 広間へ', async () => {
  const a = await crew(21, 2, 40); assert.equal(startFdRun(a.world, a.bots.map((b) => b.s), 'chase', 1).st.life, undefined);
  const { world, bots } = await crew(22, 2, 167), run = startFdRun(world, bots.map((b) => b.s), 'chase', 4);
  run.st.list = ['tomare', 'yoru', 'sync']; run.st.room = 'tomare'; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM.tomare, i));
  assert.equal(run.st.life, FD_LIFE[4]); assert.equal(bots[0].s.map, FD_MAPS_NIGHT[0]);
  for (let i = 0; i < 100 && !run.st.tm; i++) await tick(world, bots);
  for (const left of [2, 1, 0]) { run.st.guard = 0; run.st.tm.left = 1; await tick(world, bots, 2); assert.equal(run.st.life, left); if (left) { run.st.tm.left = 1; await tick(world, bots, 2); assert.equal(run.st.life, left, 'すぐには へらない'); } }
  assert.equal(run.st.ph, 'over');
  for (let i = 0; i < 400 && bots.some((b) => FD_MAPS_NIGHT.includes(b.s.map)); i++) await tick(world, bots);
  assert.ok(bots.every((b) => /^famdun/.test(b.s.map) && !FD_MAPS_NIGHT.includes(b.s.map)), bots.map((b) => b.s.map).join());
});
test('夜道: 明かりの 外の 鍵と 鬼は、画面へ 送らない（鬼は 近い 時だけ 目の 場所）', async () => {
  const { world, bots } = await crew(23, 2, 167), run = startFdRun(world, bots.map((b) => b.s), 'chase', 4), R = FD_ROOM.yoru;
  run.st.list = ['yoru', 'tomare', 'sync']; run.st.room = 'yoru'; bots.forEach((b, i) => putAt(world, b.s, b.s.map, R, i));
  for (let i = 0; i < 100 && !run.st.yo; i++) await tick(world, bots);
  const g = sceneOf(world, bots[0]), o = g.st.yo, L = bots[0].s; o.who = L.id;
  o.k.forEach((q, i) => { q.x = L.x + (i ? 0 : 1); q.y = L.y - (i ? 9 : 1); }); Object.assign(o.l[0], { x: L.x, y: L.y - 7 });
  const snap = sceneSnap(world, L), txt = JSON.stringify(snap.o); assert.equal((txt.match(/fd_key/g) || []).length, 1); assert.ok(!txt.includes('fd_yoru'));
  assert.equal(snap.dk.e.length, 1); o.l[0].y = L.y - 12; assert.equal(sceneSnap(world, L).dk.e.length, 0, 'とおい 鬼は 目も 送らない');
});
test('ごほうび: ★4の 初めての クリアで 帽子と 称号（1回だけ）。古い 画面は ★4へ 入れない', async () => {
  const { world, bots } = await crew(24, 2, 167), s = bots[0].s, hat = FD_NIGHT_PRIZES[4]; assert.equal(ITEMS[hat].src, 'fdf');
  markClear(s.char, D, 3); assert.equal(openStar([s.char], D), 4); markClear(s.char, D, 4); assert.equal(clearedOf(s.char, D), 4);
  assert.ok(fdPrize(world, s, 4, 1, 'chase').text.includes(FD_TITLES[4])); assert.ok(!fdPrize(world, s, 4, 1, 'chase').text.includes(FD_TITLES[4])); assert.ok(!fdPrize(world, bots[1].s, 3, 1, 'chase').text.includes('称号'));
  assert.ok(qvScreen(s.char).done.some((q) => q.title === FD_TITLES[4])); assert.ok(!qvScreen(bots[1].s.char).done.some((q) => Object.values(FD_TITLES).includes(q.title)));
  for (const id of FD_MAPS_NIGHT) { assert.ok(MAPS[id].famOnly); assert.ok(screenOld({ conn: { web: true, maps: 99, fd: true } }, id) && !screenOld({ conn: { web: true, maps: 99, fd: true, fdNight: true } }, id)); }
});
