// 家族ダンジョン（data/family-dungeon.js・world/family-dungeon.js）: 旗が 閉じて いる 間は 何も 出ない・★の ひらき方・2人で 通す・切れても 続く・宝箱
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { FAMILY_DUNGEON_OPEN, FD_LIST, FD_BOSS, FD_HALLS, clearedOf, markClear, openStar, needText, fdEnc, FD_ROOMS, pickRooms, roomKey } from '../public/js/shared/data/family-dungeon.js';
import { FD_GATE, HALL_ROOM, attachFamilyDungeon } from '../public/js/shared/maps/family-dungeon.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { startFdRun, fdInside } from '../public/js/shared/world/family-dungeon.js';
import { newRunner, stepRunner } from '../public/js/shared/fd-chase.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { makeRng } from '../public/js/shared/rng.js';
import { crew, playRun, tick, sceneOf, walk } from './famdun-play.js';

test('旗が 閉じて いる 間: 町に 入口も 案内人も なく、図鑑などの 一覧にも 出ない', () => {
  assert.equal(FAMILY_DUNGEON_OPEN, false);
  assert.ok(!MAPS.overworld.npcs.some((n) => n.id === 'fd_guide') && !MAPS.overworld.triggers.some((t) => t.id === 'fd_gate'));
  assert.ok(!Object.keys(MONSTERS).includes(FD_BOSS) && MONSTERS[FD_BOSS], '名前では 引ける');
  assert.ok(MAPS.famdun && MAPS[FD_HALLS[0]]);
});
test('旗が 開くと: 町の 広場に 入口と 案内人（ほかの 人・しかけと ぶつからない）', () => {
  const ow = MAPS.overworld, m = { overworld: { ...ow, tiles: ow.tiles.slice(), npcs: ow.npcs.slice(), triggers: ow.triggers.slice() } };
  attachFamilyDungeon(m, true);
  const g = m.overworld.npcs.find((n) => n.id === 'fd_guide');
  assert.ok(g && m.overworld.triggers.some((t) => t.x === FD_GATE.x && t.y === FD_GATE.y));
  for (const [x, y] of [[58, 35], [59, 35], [60, 35], [61, 35], [62, 35], [59, 36], [60, 36]]) {
    assert.ok(!ow.npcs.some((n) => n.x === x && n.y === y) && !ow.warps.some((w) => w.x === x && w.y === y) && !(ow.signs || []).some((w) => w.x === x && w.y === y) && !ow.chests.some((w) => w.x === x && w.y === y), `${x},${y}`);
  }
});
test('★: ★1から はじまり、クリアで 1つ 上と 次の ダンジョンが 開く。だれか 1人が 開いて いれば みんなで 入れる', () => {
  const d = FD_LIST[0], a = { quests: { hoka: 3 } }, b = {};
  assert.deepEqual([openStar([a, b], d), clearedOf(a, d)], [1, 0]);
  assert.ok(markClear(a, d, 1) && !markClear(a, d, 1));
  assert.deepEqual([openStar([a, b], d), openStar([b], d), a.quests.hoka], [2, 1, 3]);
  markClear(a, d, 3); assert.equal(openStar([a], d), 3);
  const next = { no: 1, id: 'side', name: 'x', need: ['chase', 1] };
  assert.deepEqual([openStar([b], next), openStar([a, b], next)], [0, 1]);
  markClear(a, next, 2); assert.deepEqual([clearedOf(a, d), clearedOf(a, next)], [3, 2], 'ほかの ダンジョンの 記録と まざらない');
  assert.match(needText(next, 1), /おいかけっこの森.*★をクリア/);
});
test('にげる動き: 1人だけが 追っても すぐには つかまらない。2人で はさむと つかまる', () => {
  const free = (x, y) => x > 0 && y > 0 && x < 16 && y < 14, run = (n) => {
    const r = newRunner('m', 'mame', 8, 6), ps = Array.from({ length: n }, (_, i) => ({ x: 3 + i * 10, y: 7 })), rng = makeRng(7);
    for (let t = 0; t < 60000; t += 50) {
      for (const [i, p] of ps.entries()) { const near = Math.hypot(r.x - p.x, r.y - p.y) < 1.4 || r.panic > 0, x = r.x + (near || n < 2 ? 0 : i ? 2 : -2), d = Math.hypot(x - p.x, r.y - p.y); if (d > 0.1) { p.x += (x - p.x) / d * 0.25; p.y += (r.y - p.y) / d * 0.25; } }
      if (stepRunner(r, 50, ps, { need: 2, free, rng: () => rng.next() })) return t;
    }
    return 1e9;
  };
  assert.ok(run(1) > 40000, `1人 ${run(1)}`);
  assert.ok(run(2) < 40000, `2人 ${run(2)}`);
});
test('2人で 通す: 部屋 → 主（にげる → もう一度）→ ならんで 喜ぶ → 1人1つの 宝箱 → 町へ', async () => {
  const r = await playRun(5, 2), [A, B] = r.bots;
  assert.ok(r.ok, JSON.stringify(r.log));
  assert.deepEqual(r.log.map((l) => l[0]).filter((p) => p !== 'won'), [r.run.st.list[0], 'done', r.run.st.list[1], 'done', 'chase', 'fight', 'fled', 'chase', 'fight', 'cheer', 'chest']);
  for (const b of r.bots) assert.equal(clearedOf(b.s.char, FD_LIST[0]), 1);
  assert.equal(r.run.hall.people.length, 2);
  const g = sceneOf(r.world, A), gold = A.s.char.gold;
  for (const [i, b] of r.bots.entries()) { for (let k = 0; k < 60; k++) { walk(r.world, b, HALL_ROOM.x + 6.7 + i * 1.6, HALL_ROOM.y + 4.6); await tick(r.world, r.bots); } b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y - 1 }); await tick(r.world, r.bots, 2); }
  assert.equal(g.st.got.size, 2);
  assert.ok(A.s.char.gold > gold && A.s.char.quests.fdDay && B.s.char.quests.fdDay);
  const g2 = A.s.char.gold; A.send({ t: 'interact', kind: 'tile', x: A.s.x, y: A.s.y - 1 }); assert.equal(A.s.char.gold, g2, '2つめは なし');
  A.s.fdOut = { text: '' }; await tick(r.world, r.bots, 2);
  assert.equal(A.s.map, 'overworld'); assert.ok(B.s.map.startsWith('famdun'));
});
test('リーダーが 切れても 残った 人で 終わりまで', async () => {
  let cut = false;
  const r = await playRun(9, 3, { on: async (p, k, ph) => {
    if (!cut && ph === 'chase') { cut = true; p.world.disconnect(p.bots[0].s, p.bots[0].s.conn); p.bots[0].gone = true; }
  } });
  assert.ok(cut && r.ok, JSON.stringify(r.log));
});
test('1人に なっても 終わりまで できる・★2と★3も 終わる', async () => {
  for (const [n, star] of [[1, 1], [2, 2], [5, 3]]) { const r = await playRun(21 + n, n, { star, }); assert.ok(r.ok, `${n}人 ★${star} ${JSON.stringify(r.log)}`); assert.equal(clearedOf(r.bots[0].s.char, FD_LIST[0]), star); }
});
test('部屋: どの 遊びも 1人・3人で おわる。同じ 組は つづかない', async () => {
  for (const [room, n] of [['sync', 3], ['quiz', 3], ['oni', 3], ['catch', 1], ['oni', 1]]) {
    let ok = false; await playRun(40 + n, n, { star: 3, rooms: [room], maxMin: 4, on: async (p, k, ph) => { if (ph === 'chase' && !ok) { ok = true; p.run.hall = { ph: 'chest' }; } } });
    assert.ok(ok, `${room} ${n}人`);
  }
  const rng = makeRng(3), names = Object.keys(FD_ROOMS);
  for (const star of [1, 2, 3]) { let last = ''; for (let i = 0; i < 40; i++) { const l = pickRooms(star, new Set([last]), () => rng.next()); assert.equal(new Set(l).size, star > 2 ? 3 : 2); assert.ok(l.every((r) => names.includes(r)) && roomKey(l) !== last); last = roomKey(l); } }
});
test('部屋の とちゅうで 1人 切れても、残りの 人数で すすむ（印・鍵が へる）', async () => {
  for (const room of ['sync', 'quiz', 'oni']) {
    let cut = 0, ok = false;
    await playRun(61, 3, { rooms: [room], maxMin: 4, on: async (p, k, ph) => { if (!cut && k === 60) { cut = 1; p.world.disconnect(p.bots[1].s, p.bots[1].s.conn); p.bots[1].gone = true; } if (ph === 'chase' && !ok) { ok = true; p.run.hall = { ph: 'chest' }; } } });
    assert.ok(cut && ok, room);
  }
});
test('仲間は 戦いに 入らず、並びも そのまま。古い 画面は 入れない', async () => {
  const { world, bots } = await crew(3, 2), s = bots[0].s;
  for (const st of [1, 2, 3]) for (const l of [0, 1]) assert.ok(FIXED_ENCOUNTERS[fdEnc(st, l)].famOnly && FIXED_ENCOUNTERS[fdEnc(st, l)].loseOk);
  const keys = JSON.stringify(s.char.partyKeys || []), run = startFdRun(world, bots.map((b) => b.s));
  await tick(world, bots, 5);
  assert.equal(fdInside(world, run).length, 2);
  assert.equal(JSON.stringify(s.char.partyKeys || []), keys);
  assert.ok(screenOld({ conn: { web: true, maps: 99 } }, 'famdun') && !screenOld({ conn: { web: true, maps: 99, fd: true } }, 'famdun'));
});
