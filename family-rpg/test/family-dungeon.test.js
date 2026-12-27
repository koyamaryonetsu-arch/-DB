// 家族ダンジョン（data/family-dungeon.js・world/family-dungeon.js）: 旗が 閉じて いる 間は 何も 出ない・★の ひらき方・2人で 通す・切れても 続く・宝箱
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { FAMILY_DUNGEON_OPEN, FD_LIST, FD_BOSS, FD_HALLS, FD_LOBBY, FD_DOORS, clearedOf, markClear, openStar, needText, fdEnc, FD_ROOMS, pickRooms, roomKey } from '../public/js/shared/data/family-dungeon.js';
import { FD_GATE, FD_IN, FD_OUT, HALL_ROOM, LOBBY_ROOM, attachFamilyDungeon } from '../public/js/shared/maps/family-dungeon.js';
import { SD_DOOR } from '../public/js/shared/maps/secret-dungeon.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { startFdRun, fdInside } from '../public/js/shared/world/family-dungeon.js';
import { newRunner, stepRunner } from '../public/js/shared/fd-chase.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { FD_LOOKS } from '../public/js/shared/data/items-fd.js';
import { fdPrize } from '../public/js/shared/world/family-dungeon.js';
import { holdOn, holdOf, holdCandidates } from '../public/js/shared/world/hold.js';
import { HOLDS } from '../public/js/shared/data/holds.js';
import { partyOf } from '../public/js/shared/world/party.js';
import { answers } from './qb-helpers.js';
import { crew, extra, playRun, tick, sceneOf, walk } from './famdun-play.js';

test('旗が 閉じて いる 間: 町に 入口も 案内人も なく、図鑑などの 一覧にも 出ない（開いた 版では 門が 1つ だけ ある）', () => {
  assert.ok(MAPS.famdun && MAPS[FD_HALLS[0]]);
  if (FAMILY_DUNGEON_OPEN) { const o = MAPS.overworld; assert.deepEqual([o.fdProps.length, o.marks.length, o.warps.filter((w) => w.to.map === FD_LOBBY).length], [1, 1, 1]); return; }
  assert.ok(!MAPS.overworld.fdProps && !MAPS.overworld.marks && !MAPS.overworld.warps.some((w) => w.to.map === FD_LOBBY));
  assert.ok(!Object.keys(MONSTERS).includes(FD_BOSS) && MONSTERS[FD_BOSS], '名前では 引ける');
  assert.ok(MAPS.famdun && MAPS[FD_HALLS[0]]);
});
test('旗が 開くと: 南門の 外、秘密のダンジョンの 右どなりに「わいわいの門」（人・しかけと ぶつからず、道も ふさがない・広場は そのまま）→ 広間 → 門の 前', { skip: FAMILY_DUNGEON_OPEN && '門の 置き方は、置く 前の 地図と くらべる（閉じた 版で）' }, () => {
  const ow = MAPS.overworld, m = { overworld: { ...ow, tiles: ow.tiles.slice(), npcs: ow.npcs.slice(), triggers: ow.triggers.slice(), warps: ow.warps.slice(), signs: ow.signs.slice() } };
  attachFamilyDungeon(m, true);
  const o = m.overworld, G = FD_GATE, inn = o.warps.filter((w) => w.to.map === FD_LOBBY), hall = m[FD_LOBBY], sign = o.signs.filter((q) => !ow.signs.includes(q));
  assert.deepEqual([inn.length, sign.length, o.fdProps.length, o.marks.length], [1, 1, 1, 1]);
  assert.ok(G.y === SD_DOOR.y && G.x - SD_DOOR.x >= 4 && G.x - SD_DOOR.x <= 5);
  const changed = Array.from(o.tiles).flatMap((t, i) => (t !== ow.tiles[i] ? [`${i % o.w},${Math.floor(i / o.w)}`] : []));
  assert.deepEqual(changed, [`${sign[0].x},${sign[0].y}`], '変わる マスは 立て札だけ');
  const solid = [...o.fdSolid].map((k) => k.split(',').map(Number)), used = [...solid, [G.x, G.y], [sign[0].x, sign[0].y]];
  for (const [x, y] of used) {
    assert.ok(!isBlocked(ow, x, y, () => false), 'もとは 草');
    for (const k of ['npcs', 'warps', 'signs', 'chests', 'boards', 'actions', 'sparkles']) assert.ok(!(ow[k] || []).some((n) => n.x === x && n.y === y), `${k} ${x},${y}`);
    assert.ok(!ow.triggers.some((t) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h));
  }
  // まわりの どこへも、門が ない 時と 同じに 行ける
  const reach = (mm) => { const seen = new Set(['55,60']), q = [[55, 60]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = `${a},${b}`; if (a < 46 || a > 74 || b < 54 || b > 68 || seen.has(k) || isBlocked(mm, a, b, () => false)) continue; seen.add(k); q.push([a, b]); } } return seen; };
  const before = reach(ow), after = reach(o);
  assert.deepEqual([...before].filter((k) => !after.has(k)).sort(), [...solid.map(([x, y]) => `${x},${y}`), `${sign[0].x},${sign[0].y}`].sort());
  // 広間: 入った 所・帰る 所は 通れる、扉は 3マスずつ、出口は 町の 門の 前へ
  for (const [x, y] of [[FD_IN.x, FD_IN.y], [FD_IN.x, FD_IN.y - 2]]) assert.ok(!isBlocked(hall, Math.floor(x), Math.floor(y), () => false));
  assert.equal(hall.actions.filter((a) => /^fd_door/.test(a.script)).length, FD_DOORS * 3);
  assert.deepEqual([hall.warps[0].to.map, hall.famOnly], ['overworld', false]);
  assert.ok(!isBlocked(o, Math.floor(FD_OUT.x), Math.floor(FD_OUT.y), () => false) && !inn.some((w) => w.y === Math.floor(FD_OUT.y)));
});
test('★: ★1から はじまり、クリアで 1つ 上と 次の ダンジョンが 開く。だれか 1人が 開いて いれば みんなで 入れる', () => {
  const d = FD_LIST[0], a = { quests: { hoka: 3 } }, b = {};
  assert.deepEqual([openStar([a, b], d), clearedOf(a, d)], [1, 0]);
  assert.ok(markClear(a, d, 1) && !markClear(a, d, 1));
  assert.deepEqual([openStar([a, b], d), openStar([b], d), a.quests.hoka], [2, 1, 3]);
  markClear(a, d, 3); assert.equal(openStar([a], d), 4); // ★4 … 夜の遊園地（test/fd-night.test.js）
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
test('2人で 通す: 部屋 → 主（にげる → もう一度）→ ならんで 喜ぶ → 1人1つの 宝箱 → 広間へ', async () => {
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
  assert.equal(A.s.map, FD_LOBBY); assert.ok(B.s.map.startsWith('famdun_hall'));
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
test('広間: 1人でも 見られる・遊ぶのは 2人から・鐘で 家族を 呼ぶ → 扉から 始まる', async () => {
  const { world, bots } = await crew(4, 1), A = bots[0], B = await extra(world, 1), R = LOBBY_ROOM; bots.push(B);
  const say = async (b, x, y) => { // 前に 立って 押す（「はい」・★1を 選ぶ）
    world.placeSession(b.s, FD_LOBBY, R.x + x + 0.5, R.y + y + 1.5, 'up', true); b.send({ t: 'interact', kind: 'tile', x: R.x + x, y: R.y + y });
    assert.ok(b.s.busy, '話が 出る'); for (let i = 0; i < 60 && b.s.busy; i++) await tick(world, bots); assert.ok(!b.s.busy);
  };
  answers(A, [['練習する', 1]]); await say(A, 5, 0); assert.equal(world.fdRuns?.size || 0, 0, '1人では 始まらない（練習だけ。fd-practice.test.js）'); answers(A, []);
  assert.equal(A.s.map, FD_LOBBY);
  // 鐘 → 呼ばれた 家族が「行く」で 広間へ（パーティーにも 入る）
  await say(A, 3, 6); assert.ok(B.s.fdCall, '呼ばれた');
  B.send({ t: 'party', action: 'accept' }); await tick(world, bots);
  assert.deepEqual([B.s.map, B.s.partyId === A.s.partyId], [FD_LOBBY, true]); assert.ok(Math.hypot(A.s.x - B.s.x, A.s.y - B.s.y) > 0.9, '重ならない');
  await say(A, 9, 0); assert.equal(world.fdRuns?.size || 0, 0, '？の 扉は 開かない');
  await say(A, 5, 0); await tick(world, bots, 5);
  assert.equal(fdInside(world, [...world.fdRuns.values()][0]).length, 2);
});
test('見た目装備 6つ: 大きい ごほうび（1日 1回）の 時だけ、まだ ない 物を 1つずつ。そろったら もう 出ない', async () => {
  const { world, bots } = await crew(8, 1), s = bots[0].s, t0 = world.now;
  assert.equal(FD_LOOKS.length, 6);
  assert.ok(FD_LOOKS.every((id) => ITEMS[id]?.src === 'fdf') && Object.keys(ITEMS).some((id) => id.startsWith('fdf_')) === FAMILY_DUNGEON_OPEN, '旗が 閉じて いる 間は 一覧に 出ない');
  const got = [];
  for (let d = 0; d < 8; d++) { world.now = () => t0.call(world) + d * 86400000; const a = fdPrize(world, s, 1), b = fdPrize(world, s, 1); assert.ok(a.big && !b.big && !b.look, `${d}日目`); if (a.look) got.push(a.look); }
  assert.deepEqual([...got].sort(), FD_LOOKS.map((id) => ITEMS[id].name).sort());
  assert.equal(s.char.quests.fdLook, 63);
  assert.ok(FD_LOOKS.every((id) => JSON.stringify(s.char).includes(id)));
});

test('鐘で 呼ばれた 時: 行けない 所（千年前・ひみつのダンジョン・話の とちゅう・別の 冒険）では 動かず、何も へらない。よそから 来た 人は 元の 場所へ もどれる', async () => {
  const { world, bots } = await crew(12, 2), [A, B] = bots, home = [B.s.map, B.s.x, B.s.y, 'down', true], C = await extra(world, 2); bots.push(C);
  const R = LOBBY_ROOM, texts = [], send = world.send; world.send = function (s, m) { if (m?.t === 'toast' && s === B.s) texts.push(m.text); return send.call(this, s, m); };
  const ring = async () => { world.placeSession(A.s, FD_LOBBY, R.x + 3.5, R.y + 7.5, 'up', true); A.send({ t: 'interact', kind: 'tile', x: R.x + 3, y: R.y + 6 }); assert.ok(A.s.busy); for (let i = 0; i < 80 && A.s.busy; i++) await tick(world, bots); };
  const go = async (b) => { b.send({ t: 'party', action: 'accept' }); await tick(world, bots, 2); };
  const past = Object.values(MAPS).find((m) => m.past && m.kind !== 'dungeon').id, sd = Object.values(MAPS).find((m) => m.noEscape && m.sd?.floor)?.id, pyr = Object.values(MAPS).find((m) => m.pyramid).id;
  for (const map of [past, sd].filter(Boolean)) {
    world.placeSession(B.s, map, 20.5, 20.5, 'down', true); texts.length = 0; await ring(); assert.ok(!B.s.fdCall, map); assert.ok(texts.some((t) => t.includes('外へ出てから')), '窓は 出さずに 知らせだけ');
    await go(B); assert.equal(B.s.map, map);
    B.s.fdCall = { sid: A.s.id, partyId: A.s.partyId, at: world.now(), inP: true }; texts.length = 0; await go(B); assert.equal(B.s.map, map); assert.ok(texts.some((t) => t.includes('外へ出てから')), '窓が 出た あとに 入った 時');
  }
  // ピラミッドは 糸で 出られる 所なので、行ける（data/warp-kinds.js と 同じ 考え方）
  world.placeSession(B.s, pyr, 20.5, 20.5, 'down', true); await ring(); await go(B); assert.equal(B.s.map, FD_LOBBY);
  // 話・戦いの とちゅう
  world.placeSession(B.s, ...home); await ring(); B.s.busy = 'script'; B.send({ t: 'party', action: 'accept' }); assert.equal(B.s.map, home[0]); B.s.busy = null; assert.ok(!B.s.fdCall);
  // ふつうの 所からは 行ける
  await ring(); await go(B); assert.equal(B.s.map, FD_LOBBY);
  // よその パーティーの 人: 来て、ぬけたら 元の 場所へ
  world.placeSession(C.s, past, 21.5, 20.5, 'down', true); const at = [C.s.map, C.s.x, C.s.y], items = JSON.stringify([C.s.char.items, C.s.char.equip, C.s.char.gold]);
  await ring(); await go(C); assert.equal(C.s.map, FD_LOBBY); assert.equal(C.s.partyId, A.s.partyId);
  C.send({ t: 'party', action: 'leave' }); await tick(world, bots, 3);
  assert.deepEqual([C.s.map, C.s.x, C.s.y], at); assert.equal(JSON.stringify([C.s.char.items, C.s.char.equip, C.s.char.gold]), items);
  // 冒険の 中の 人は 呼ばれない
  const run = startFdRun(world, [B.s, C.s]); assert.ok(run); await ring(); assert.ok(!B.s.fdCall && !C.s.fdCall);
});
test('床の ボタンで 待つ 仲間が いる 時に 鐘で 呼ばれたら、仲間は もどって きて、だれも いなく ならない', async () => {
  const { world, bots } = await crew(13, 2), [A, B] = bots;
  const [f, d] = Object.entries(HOLDS).find(([, h]) => h.maps.some((m) => !MAPS[m]?.noEscape && !MAPS[m]?.past));
  const c = A.s.char, map = d.maps.find((m) => !MAPS[m].noEscape && !MAPS[m].past);
  world.placeSession(A.s, map, 10.5, 10.5, 'down', true);
  let who = holdCandidates(world, partyOf(world, A.s))[0]?.who;
  if (!who) { c.guests = ['luca']; const { syncParty } = await import('../public/js/shared/world/party.js'); syncParty(world, partyOf(world, A.s)); who = holdCandidates(world, partyOf(world, A.s))[0]?.who; }
  assert.ok(who, '待つ 仲間'); const before = JSON.stringify([c.partyKeys, c.wagonKeys, c.guests, c.companions]);
  assert.ok(holdOn(world, A.s, f, who)); assert.ok(holdOf(world, partyOf(world, A.s)));
  A.s.fdCall = { sid: B.s.id, partyId: A.s.partyId, at: world.now() }; world.placeSession(B.s, FD_LOBBY, FD_IN.x, FD_IN.y, 'up', true);
  A.send({ t: 'party', action: 'accept' }); await tick(world, bots, 2);
  assert.equal(A.s.map, FD_LOBBY); assert.ok(!holdOf(world, partyOf(world, A.s)) && !c.hold);
  assert.equal(JSON.stringify([c.partyKeys, c.wagonKeys, c.guests, c.companions]), before);
});
