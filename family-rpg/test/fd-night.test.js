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
import { KURO } from '../public/js/shared/world/qv-scenes-fd-night.js';
import { startFdRun, fdPrize, putAt } from '../public/js/shared/world/family-dungeon.js';
import { qvScreen } from '../public/js/shared/data/quests-v2.js';
import { makeRng } from '../public/js/shared/rng.js';
import { playRun, crew, sceneOf, tick, walk } from './famdun-play.js';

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
// 主の 所から 始める（shut … 画面を 閉じて いる 人の 番号）
const others = (n) => Array.from({ length: n - 1 }, (_, i) => i + 1);
async function kuroAt(seed, n, shut) {
  const { world, bots } = await crew(seed, n, 167), st = startFdRun(world, bots.map((b) => b.s), 'chase', 4).st, R = FD_ROOM.kuro;
  st.list = ['tomare', 'yoru', 'sync']; st.room = 'tomare'; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM.tomare, i));
  for (let i = 0; i < 100 && !st.tm; i++) await tick(world, bots);
  const g = sceneOf(world, bots[0]); st.room = 'kuro'; st.ph = 'chase'; KURO.open(g, g.k);
  bots.forEach((b, i) => { world.placeSession(b.s, b.s.map, R.x + 4 + i * 3, R.y + 9, 'up', true); if (shut.includes(i)) b.s.hidden = true; });
  return { world, bots, st, g };
}
test('クロマク: 画面を 閉じて いる 人は ねらわない。起きて いる 人が 2人からは つづけて ねらわない。みんな 閉じて いる 間は 待つ', async () => {
  const start = async (seed, n, shut) => {
    const { world, bots, st, g } = await kuroAt(seed, n, shut), aims = []; // aims … ねらわれた 順（人の 番号）
    // 1回 ねらう たびに「スカッ」で 終わらせる（つかまえない・おそわれない）
    const go = async (max, want) => { for (let k = 0; k < max && aims.length < want; k++) { await tick(world, bots); st.life = 3; if (st.ku.ph === 'mark') { aims.push(bots.findIndex((b) => b.s.id === st.ku.who)); Object.assign(st.ku, { ph: 'hide', t: 100, who: null }); } } };
    return { world, bots, st, g, aims, go };
  };
  { const { aims, go } = await start(401, 2, [1]); await go(400, 8); assert.deepEqual(aims, Array(8).fill(0), '2人で 1人 閉じて いる'); }
  { const { aims, go } = await start(402, 3, [0, 2]); await go(400, 8); assert.deepEqual(aims, Array(8).fill(1), '3人で 2人 閉じて いる'); }
  { const { aims, go } = await start(403, 3, [1]); await go(400, 8); assert.equal(aims.length, 8); assert.ok(aims.every((a, i) => a !== 1 && a !== aims[i - 1]), `起きて いる 2人は かわるがわる ${aims}`); }
  { const { world, bots, st } = await kuroAt(405, 2, []); for (let i = 0; i < 200 && st.ku.ph !== 'rush'; i++) await tick(world, bots); const s = bots.find((b) => b.s.id === st.ku.who).s; s.hidden = true; await tick(world, bots); assert.equal(st.ku.ph, 'hide', 'とちゅうで 閉じた → ねらい直す'); assert.equal(st.life, 3); }
  const { bots, st, aims, go } = await start(404, 2, [0, 1]); await go(300, 1); assert.deepEqual([aims.length, st.ku.ph, st.life], [0, 'hide', 3], 'みんな 閉じて いる → 待つ');
  bots[1].s.hidden = false; await go(60, 1); assert.deepEqual(aims, [1], 'もどった 人から また 始まる');
});
test('クロマク: 残りが 画面を 閉じて いても、起きて いる 1人だけで つかまえられる（2人・4人）', async () => {
  for (const n of [2, 4]) {
    const { world, bots, st } = await kuroAt(410 + n, n, others(n)), R = FD_ROOM.kuro, b = bots[0], v = 5.6; let hit = 0, k = 0;
    // 1人の 人の まね: とびかかって きたら 主から はなれ、広い 方へ 回る。息が 切れたら さわる
    for (; k < 5000 && st.ph === 'chase'; k++) {
      const o = st.ku, s = b.s; st.life = 3; hit = Math.max(hit, o.hit);
      if (o.ph === 'tired') walk(world, b, o.x, o.y, v);
      else if (o.ph !== 'rush') walk(world, b, R.x + R.w / 2, R.y + R.h / 2, v);
      else { const l = Array.from({ length: 16 }, (_, i) => i / 16 * 6.283).map((a) => { const x = s.x + Math.cos(a) * 3, y = s.y + Math.sin(a) * 3, out = Math.max(0, R.x + 2 - x, x - R.x - R.w + 2, R.y + 3 - y, y - R.y - R.h + 2); return { x, y, sc: Math.min(...[0.33, 0.66, 1].map((f) => Math.hypot(s.x + (x - s.x) * f - o.x, s.y + (y - s.y) * f - o.y))) - out * 2 }; }).sort((p, q) => q.sc - p.sc)[0]; walk(world, b, l.x, l.y, v); }
      await tick(world, bots);
    }
    assert.ok(st.ph !== 'chase' && hit === 2, `${n}人 ${st.ph} ${hit}`); if (process.env.SHOW) console.log(n, '人', k / 20, '秒');
  }
});
test('夜の 鬼（夜道・おにごっこ）: 画面を 閉じて 立って いる 人を 追わない・つかまえない。開いて いる 人は つかまえる', async () => {
  for (const [room, key] of [['yoru', 'yo'], ['oni', 'on']]) for (const shut of [2, 1]) {
    const { world, bots } = await crew(420, 2, 167), st = startFdRun(world, bots.map((b) => b.s), 'chase', 4).st; st.list = [room, 'sync', 'quiz']; st.room = room; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM[room], i));
    for (let i = 0; i < 100 && !st[key]; i++) await tick(world, bots);
    bots.slice(2 - shut).forEach((b) => { b.s.hidden = true; }); const who = new Set();
    for (let k = 0; k < 1200 && st.life === 3; k++) { await tick(world, bots); for (const id of Object.keys(st[key].safe)) who.add(id); }
    assert.equal(st.life, shut === 2 ? 3 : 2, `${room} ${shut}`); assert.ok(!who.has(bots[1].s.id));
  }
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
// 鬼の そば（1.5マス）で 始める。star 3 … もどった 人の 守りは なし
async function oniNear(seed, room, star, n = 1) {
  const { world, bots } = await crew(seed, n, 167), st = startFdRun(world, bots.map((b) => b.s), 'chase', star).st, key = { yoru: 'yo', oni: 'on' }[room]; st.list = [room, 'sync', 'quiz']; st.room = room; bots.forEach((b, i) => putAt(world, b.s, b.s.map, FD_ROOM[room], i));
  for (let i = 0; i < 100 && !st[key]; i++) await tick(world, bots);
  const o = st[key], R = FD_ROOM[room], hits = () => o.hit;
  const set = () => { st.t = 20000; o.quiet = 0; o.go = true; bots.forEach((b) => world.placeSession(b.s, b.s.map, R.x + 2.5, R.y + 7.5, 'up', true)); o.l.forEach((m, i) => Object.assign(m, { x: R.x + 2.5, y: R.y + 9 + i, hold: 0, calm: 0, t: room === 'yoru' ? 6000 : 0, dash: 1e9, st: 'run', who: bots[0].s.id, was: false, way: null, to: null })); };
  return { world, bots, st, o, set, hits };
}
const shutFor = { hidden: (w, s) => { s.hidden = true; s.hiddenAt = w.now(); }, away: (w, s) => { s.away = true; s.awayAt = w.now(); s.conn0 = s.conn; s.conn = null; } };
const reopen = (s) => { s.hidden = s.away = false; if (s.conn0) { s.conn = { send: s.conn0.send?.bind(s.conn0) }; s.conn0 = null; } }; // つなぎ直すと conn は 新しい
test('夜の 鬼: みんな 画面を 閉じて（切れて）もどった 時、そばに 鬼が いても 2びょうは つかまらない。そのあとは つかまる。10びょうに 1回まで', async () => {
  for (const room of ['yoru', 'oni']) for (const how of ['hidden', 'away']) for (const n of [1, 2]) {
    const name = `${room} ${how} ${n}人`, { world, bots, o, set, hits, st } = await oniNear(440 + n, room, 4, n), go = (k) => tick(world, bots, k);
    const blink = async () => { bots.forEach((b) => shutFor[how](world, b.s)); await go(20); set(); bots.forEach((b) => reopen(b.s)); await go(1); };
    set(); await blink(); assert.ok(bots.every((b) => o.safe[b.s.id] > 1900 && o.safe[b.s.id] <= 2000), `${name} ${JSON.stringify(o.safe)}`);
    await go(36); assert.equal(hits(), 0, `${name} 2びょうは つかまらない`); assert.equal(st.life, 3);
    set(); await go(60); assert.ok(hits() > 0, `${name} そのあとは つかまる`);
    // すぐ また 閉じて 開いても、守りは 付かない → 10びょう たつと また 付く
    for (const id in o.safe) delete o.safe[id]; st.diz = null; st.guard = 1e15; await blink(); assert.deepEqual(o.safe, {}, `${name} くり返し`);
    bots.forEach((b) => world.placeSession(b.s, b.s.map, FD_ROOM[room].x + 2.5, FD_ROOM[room].y + 7.5, 'up', true)); o.l.forEach((m) => { m.hold = 1e9; m.st = 'laugh'; m.t = 1e9; }); await go(200); for (const id in o.safe) delete o.safe[id];
    await blink(); assert.ok(bots.every((b) => o.safe[b.s.id] > 1900), `${name} 10びょう あと`);
  }
});
test('おにごっこ ★3までは 前の まま: 画面を 閉じて もどっても、守りは 付かない', async () => {
  const { world, bots, st, o, set } = await oniNear(450, 'oni', 3); set(); bots[0].s.hidden = true; await tick(world, bots, 1); bots[0].s.hidden = false; await tick(world, bots, 1);
  assert.ok(!st.back && !Object.keys(o.safe).length);
});
