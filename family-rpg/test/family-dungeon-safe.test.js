// 家族ダンジョンの 安全: サーバーが とちゅうで 止まっても 元の 場所と 持ち物が 無事・切れて もどったら 続きから・レベル差・馬車と 仲間・途中で 帰る
import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { FAMILY_DUNGEON_OPEN, FD_LOBBY, isFdMap, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN, FD_OUT, FD_ROOM, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, joinFdRun, leaveFd, fdInside, fdRunOf, fdPrize, putAt, backNote } from '../public/js/shared/world/family-dungeon.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { syncParty, partyOf } from '../public/js/shared/world/party.js';
import { fixedWorld } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { compareChar } from '../tools/save-compat.mjs';
import { addItem, itemCount, computeStats } from '../public/js/shared/stats.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { FD_LOOKS } from '../public/js/shared/data/items-fd.js';
import { GAMES, bonk } from '../public/js/shared/world/qv-scenes-fd-rooms.js';
import { warpKind, ruraMapOk, escapeMapOk } from '../public/js/shared/data/warp-kinds.js';
import { FD_MAPS_ALL } from './famdun-play.js';
import { crew, dress, extra, playRun, tick, walk, sceneOf } from './famdun-play.js';

const backAt = FAMILY_DUNGEON_OPEN ? FD_IN : FD_OUT; // 旗が 閉じて いる 間は 門の 前

test('サーバーが とちゅうで 止まっても: 部屋・主・戦い・終わりの 部屋・広間の どこからでも、持ち物は そのまま、歩ける 所から。よそから 来た 人は 元の 場所', async () => {
  for (const stop of ['room', 'chase', 'fight', 'chest', 'lobby']) {
    let data = null, before = null, home = null;
    const cut = (world, bots) => { world.saveNow({ urgent: true }); data = JSON.parse(JSON.stringify(world.data)); before = Object.fromEntries(bots.map((b) => [b.s.charId, b.s.char.name])); home = bots.map((b) => b.s.char.soloPos || null); };
    if (stop === 'lobby') { const { world, bots } = await crew(31, 2); for (const b of bots) world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y, 'up', true); await tick(world, bots, 3); cut(world, bots); }
    else await playRun(33, 2, { rooms: ['catch'], on: async (p, k, ph) => { if (!data && (stop === 'room' ? k === 30 : ph === stop)) { cut(p.world, p.bots); if (!p.run.hall) p.run.hall = { ph: 'chest' }; } } });
    assert.ok(data, stop);
    const old = Object.fromEntries(Object.entries(data.characters).map(([id, c]) => [id, c]));
    const world = fixedWorld(1, { data: JSON.parse(JSON.stringify(data)) }), ids = Object.keys(before), bots = [];
    for (const [i, id] of ids.entries()) {
      const b = new Bot(world, before[id]); await b.login(); b.send({ t: 'play', id }); await b.settle(); bots.push(b);
      const s = b.s, h = home[i];
      assert.ok(s.inWorld, `${stop}: 始められる`);
      assert.deepEqual(compareChar(old[id], s.char), [], `${stop}: 持ち物`);
      assert.deepEqual([s.map, s.x, s.y], h ? [h.map, h.x, h.y] : [backAt.map, backAt.x, backAt.y], `${stop}: ${i}番目の 人の 場所`);
      const x = Math.floor(s.x), y = Math.floor(s.y); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => !isBlocked(MAPS[s.map], x + a, y + c, () => true)), '歩ける');
    }
    await tick(world, bots, 40); assert.ok(bots.every((b) => !isFdRunMap(b.s.map) && !b.s.busy));
  }
});
test('通信が 切れて もどる: 少しなら 続きから・長く たったら 広間（門）から。家族が 中に いれば また 入れる。途中で 帰っても 残りの 人は 続く', async () => {
  let step = 0, back = null, seat = null;
  const r = await playRun(41, 3, { rooms: ['sync', 'oni'], on: async (p, k, ph) => {
    const B = p.bots[1], w = p.world;
    if (step === 0 && k === 40) { step = 1; seat = [B.s.map, B.s.charId]; w.offline = false; w.awayMs = 10 * 60 * 1000; w.disconnect(B.s, B.s.conn); assert.ok(B.s.away); }
    else if (step === 1 && k === 120) { step = 2; back = new Bot(w, 'ママ'); await back.login(); back.send({ t: 'play', id: seat[1] }); assert.ok(back.s.inWorld && !back.s.away && back.s.map === seat[0], '続きから'); assert.equal(fdRunOf(w, back.s), p.run); p.bots[1] = back; w.offline = true; }
    else if (step === 2 && ph === 'oni') { step = 3; leaveFd(w, p.bots[1].s); assert.equal(p.bots[1].s.map, FD_LOBBY); assert.equal(fdInside(w, p.run).length, 2); }
    else if (step === 3 && ph === 'chase') { step = 4; joinFdRun(w, p.run, p.bots[1].s); assert.ok(isFdRunMap(p.bots[1].s.map)); }
  } });
  assert.equal(step, 4); assert.ok(r.ok, JSON.stringify(r.log)); assert.equal(r.run.hall.people.length, 3);
});
// maxMin … ★2に 34で 行くと、上限（40）の 人が なかなか 倒れず、1回の 戦いが 長い（進みは する）
test('レベル差が 大きい 家族（34と150）・よその パーティーの 人・馬車と 仲間を 連れた 人・夜: 終わりまで できて、仲間の 並びは そのまま', async () => {
  for (const star of [1, 2]) {
    let keep = null, night = 0, fights = 0;
    const r = await playRun(51 + star, 3, { star, lv: 34, maxMin: 75, on: async (p, k) => {
      if (k === 0) { dress(p.bots[1].s.char, 1, 150); const c = p.bots[0].s.char, F = JSON.parse(fs.readFileSync(new URL('./fixtures/typical-ch4-seed41.json', import.meta.url), 'utf8'));
        c.companions = F.companions; c.partyKeys = F.companions.slice(0, 3).map((x) => x.key); c.wagonKeys = F.companions.slice(3, 5).map((x) => x.key); syncParty(p.world, partyOf(p.world, p.bots[0].s)); keep = p.bots.map((b) => JSON.stringify([b.s.char.partyKeys, b.s.char.wagonKeys, b.s.char.guests, b.s.char.companions])); const t = p.world.now; p.world.now = () => t.call(p.world) + 11 * 3600000; night = 1; }
      for (const b of p.world.battles.values()) { assert.ok(b.battle.allies.every((a) => a.kind === 'player'), '仲間は 戦いに いない'); fights++; }
    } });
    assert.ok(fights);
    assert.ok(r.ok && night, `★${star} ${JSON.stringify(r.log)}`);
    assert.deepEqual(r.bots.map((b) => JSON.stringify([b.s.char.partyKeys, b.s.char.wagonKeys, b.s.char.guests, b.s.char.companions])), keep);
  }
});

test('力が 足りない 家族でも 止まらない: 負けても 逃げても 主の 減った 体力は そのまま 続きから（主の 強さは かえない）。逃げた あとは 出口から 帰れる', async () => {
  const seen = []; let fled = 0, last = null, no = 0;
  const r = await playRun(73, 2, { lv: 20, rooms: ['sync'], on: async (p) => {
    const st = p.run.st, b = [...p.world.battles.values()][0]?.battle;
    if (b && b !== last) { last = b; no++; seen.push([!!st.last, b.enemies[0].maxHp, b.enemies[0].hp / b.enemies[0].maxHp]); }
    if (b && no === 1 && !fled && b.enemies[0].hp < b.enemies[0].maxHp * 0.95) { fled = b.enemies[0].hp / b.enemies[0].maxHp; const a = b.allies.find((x) => x.alive); b.pendingEnd = { outcome: 'flee' }; assert.ok(a && b.canFlee); }
  } });
  assert.ok(r.ok, JSON.stringify(r.log)); assert.ok(fled && r.log.some((l) => l[0] === 'again'));
  assert.ok(Math.abs(seen[1][2] - fled) < 0.03, '続きの 体力');
  for (let i = 1; i < seen.length; i++) { assert.equal(seen[i][1], seen[0][1], '主の 強さは 同じ'); assert.ok(seen[i][2] <= seen[i - 1][2] + 1e-9); }
});

test('リレミト・糸・ルーラ・羽: 広間は たてものと 同じ（ルーラ ○）。部屋では ルーラと 羽は 使えず、糸と リレミトは 使った 人だけ 広間へ。残った 家族は 続けられて、また 入れる', async () => {
  for (const id of FD_MAPS_ALL) assert.deepEqual([warpKind(MAPS[id]), ruraMapOk(MAPS[id]), escapeMapOk(MAPS[id]), !!MAPS[id].noEscape], id === FD_LOBBY ? ['house', true, false, false] : ['dungeon', false, true, true], id);
  const { world, bots } = await crew(77, 3), [A, B, C] = bots;
  dress(B.s.char, 2, 150); B.s.follow = C.s.follow = true; // ついていく 人も つれて いかない
  for (const b of bots) { b.s.char.visited = { town: true }; addItem(b.s.char, 'guide_thread', 1); addItem(b.s.char, 'return_wing', 1); b.s.char.mp = 999; }
  const use = (b, m) => { b.msgs.length = 0; b.send({ t: 'menu', ref: 'self', ...m }); return b.msgs.filter((x) => x.t === 'menuRes').pop(); };
  const wing = { action: 'useItem', id: 'return_wing', place: 'town' }, thread = { action: 'useItem', id: 'guide_thread' }, rura = { action: 'cast', id: 'rura', place: 'town' }, exit = { action: 'cast', id: 'riremito' };
  const run = startFdRun(world, bots.map((b) => b.s)); await tick(world, bots, 3);
  const at = A.s.map, n = itemCount(A.s.char, 'return_wing');
  for (const m of [wing, rura]) { const r = use(A, m); assert.ok(!r?.ok, JSON.stringify(r)); assert.equal(A.s.map, at); }
  assert.equal(itemCount(A.s.char, 'return_wing'), n, '羽は へらない');
  // リーダーが 糸 → 1人だけ 広間へ
  const t = itemCount(A.s.char, 'guide_thread'), r = use(A, thread);
  assert.ok(r.ok && r.text.includes('広間へもどってきた')); assert.deepEqual([A.s.map, B.s.map, C.s.map, itemCount(A.s.char, 'guide_thread')], [FD_LOBBY, at, at, t - 1]);
  await tick(world, bots, 40); assert.equal(fdInside(world, run).length, 2, '残りの 人は 続く');
  joinFdRun(world, run, A.s); assert.equal(fdInside(world, run).length, 3);
  // リレミトを 覚えて いる 人
  const { learnedAbilities } = await import('../public/js/shared/stats.js'), m = bots.find((b) => learnedAbilities(b.s.char).includes('riremito'));
  assert.ok(m, 'リレミトの 人'); assert.ok(use(m, exit).ok); assert.equal(m.s.map, FD_LOBBY); assert.equal(fdInside(world, run).length, 2);
  // 広間: リレミト・糸は ×、羽は ○
  assert.ok(!use(m, thread).ok && m.s.map === FD_LOBBY); assert.ok(use(m, wing).ok); assert.equal(m.s.map, 'overworld');
});

test('2人が 同時に 扉を 押した 時: 先に えらんだ 人の 冒険が 始まり、あとから ★を えらんでも、やり直しに ならない', async () => {
  const { world, bots } = await crew(79, 2), [A, B] = bots, R = LOBBY_ROOM;
  for (const [b, x] of [[A, 5.2], [B, 5.8]]) world.placeSession(b.s, FD_LOBBY, R.x + x, R.y + 1.5, 'up', true);
  for (const b of bots) { b.send({ t: 'interact', kind: 'tile', x: R.x + 5, y: R.y }); assert.ok(b.s.busy, '話が 出る'); }
  const stay = B.flushQueue; B.flushQueue = () => {}; // B は まだ えらんで いない
  for (let i = 0; i < 40 && !world.fdRuns?.size; i++) await tick(world, bots);
  const run = [...world.fdRuns.values()][0], st = run.st, seq = world.fdSeq; assert.equal(run.game, 'chase'); assert.equal(fdInside(world, run).length, 2);
  B.flushQueue = stay; await tick(world, bots, 120);
  assert.deepEqual([[...world.fdRuns.values()].length, world.fdSeq, run.st === st, fdRunOf(world, A.s) === run, fdRunOf(world, B.s) === run], [1, seq, true, true, true]);
  assert.ok(bots.every((b) => isFdRunMap(b.s.map) && !b.s.busy) && fdInside(world, run).length === 2);
});

// ───── 点検の 直し ─────
const sentTo = (world) => { const out = [], send = world.send; world.send = function (s, m) { out.push([s, m]); return send.call(this, s, m); }; return out; };
test('部屋で へった HPは、主の 広場に 入る 時に 全快（倒れた 人も）。家族の 画面の HPも いつも 新しい', async () => {
  let sent = null, seen = 0;
  const r = await playRun(71, 3, { rooms: ['quiz'], on: async (p, k, ph) => {
    sent ||= sentTo(p.world);
    if (ph === 'done' && !seen) { seen = 1; const [A, B, C] = p.bots.map((b) => b.s.char); A.hp = 1; B.hp = 0; C.hp = 9; for (const c of [A, B, C]) c.mp = 0; }
    if (ph === 'chase' && seen === 1) {
      seen = 2; for (const b of p.bots) { const c = b.s.char, st = computeStats(c); assert.deepEqual([c.hp, c.mp], [st.maxHp, st.maxMp]); }
      const hp = (s) => sent.filter(([to, m]) => to === s && m?.t === 'party').at(-1)[1].party.members.map((m) => m.hp);
      const all = p.bots.map((b) => b.s.char.hp); for (const b of p.bots) assert.deepEqual(hp(b.s), all, '全快の あと');
      const g = sceneOf(p.world, p.bots[0]); bonk(g, g.k, p.bots[1].s, 10); for (const b of p.bots) assert.equal(hp(b.s)[1], p.bots[1].s.char.hp, 'ころんだ あと');
      p.run.hall = { ph: 'chest' };
    }
  } });
  assert.equal(seen, 2); assert.ok(r.ok);
});
test('せーの！: 同じ 印に 2人なら、数えた 1人だけ「待ってて」・ほかの 人は あいて いる 印へ。動かない 人が いても 1分くらいまで', async () => {
  const { world, bots } = await crew(5, 3), run = startFdRun(world, bots.map((b) => b.s)); run.st.list = ['sync']; run.st.room = 'sync';
  for (const [i, b] of bots.entries()) putAt(world, b.s, b.s.map, FD_ROOM.sync, i);
  await tick(world, bots, 5);
  const g = sceneOf(world, bots[0]), sy = run.st.sy, put = (b, x, y) => world.placeSession(b.s, b.s.map, x, y, 'up', true), say = (b) => GAMES.sync.hud(g, g.k, b.s).s, t0 = world.now();
  put(bots[0], sy.m[0].x, sy.m[0].y); await tick(world, bots, 2); put(bots[1], sy.m[0].x + 0.1, sy.m[0].y); put(bots[2], sy.m[1].x, sy.m[1].y); await tick(world, bots, 2);
  assert.deepEqual([say(bots[0]), say(bots[2])], ['そのまま、待ってて！', 'そのまま、待ってて！']); assert.match(say(bots[1]), /あいている印へ/);
  const near = sy.m[0].x; put(bots[1], near, sy.m[0].y); put(bots[0], near + 0.5, sy.m[0].y); await tick(world, bots, 2); assert.equal(say(bots[0]), 'そのまま、待ってて！', '先に 乗った 人が 先');
  // 3人目は ずっと 動かない
  put(bots[2], FD_ROOM.sync.x + 1.5, FD_ROOM.sync.y + 11.5);
  let k = 0; for (; k < 3000 && run.st.ph === 'play'; k++) { for (const [i, b] of bots.slice(0, 2).entries()) { const m = sy.wait > 0 ? null : sy.m[i]; if (m) walk(world, b, m.x, m.y, 4.6); } await tick(world, bots); }
  const sec = (world.now() - t0) / 1000; assert.ok(run.st.ph !== 'play' && sec > 25 && sec < 75, `${sec}秒`);
});
test('鐘: 答えて いない 人へは 重ねて 送らない。同じ パーティーの 人が 洞窟から 来たら、門を 出る 時に 元の 場所へ。ルーラで 出たら 忘れる', async () => {
  const { world, bots } = await crew(12, 3), [A, B] = bots, R = LOBBY_ROOM, sent = sentTo(world), asks = (b) => sent.filter(([s, m]) => s === b.s && m?.t === 'invite');
  const cave = Object.values(MAPS).find((m) => m.pyramid).id;
  const ring = async () => { world.placeSession(A.s, FD_LOBBY, R.x + 3.5, R.y + 7.5, 'up', true); A.send({ t: 'interact', kind: 'tile', x: R.x + 3, y: R.y + 6 }); for (let i = 0; i < 80 && A.s.busy; i++) await tick(world, bots); };
  const go = async (b) => { b.send({ t: 'party', action: 'accept' }); await tick(world, bots, 2); };
  const out = async (b) => { const w = MAPS[FD_LOBBY].warps[0]; world.placeSession(b.s, FD_LOBBY, w.x + 0.5, w.y - 0.5, 'down', true); b.send({ t: 'move', x: w.x + 0.5, y: w.y + 0.3, dir: 'down', seq: b.s.posSeq }); await tick(world, bots, 2); };
  delete B.s.char.soloPos; world.placeSession(B.s, cave, 20.5, 20.5, 'down', true); const at = [cave, 20.5, 20.5], pos = () => [B.s.map, B.s.x, B.s.y];
  await ring(); await ring(); await ring(); assert.equal(asks(B).length, 1, '窓は 1つ'); assert.match(asks(B)[0][1].note, /ここへもどる/);
  B.send({ t: 'party', action: 'late' }); await ring(); assert.equal(asks(B).length, 2, '出せなかった あとは また 呼べる');
  await go(B); assert.equal(B.s.map, FD_LOBBY); assert.equal(B.s.char.soloPos.map, cave);
  await out(B); assert.deepEqual(pos(), at); assert.ok(!B.s.char.soloPos && !B.s.fdFrom);
  // ルーラなどで 出た: 忘れる（あとで 急に とばされない）
  await ring(); await go(B); assert.ok(B.s.char.soloPos); world.placeSession(B.s, 'overworld', 62.5, 63.5, 'down', true); await tick(world, bots, 2); assert.ok(!B.s.char.soloPos && !B.s.fdFrom);
  // 町や 野原から: 門の 前へ（みんなと いっしょ）
  await ring(); await go(B); assert.ok(!B.s.fdFrom); await out(B); assert.equal(B.s.map, FD_OUT.map); assert.ok(Math.hypot(B.s.x - FD_OUT.x, B.s.y - FD_OUT.y) < 2);
  // もう 自分の 元の 場所が ある 人（ほかの 人の 冒険を 手伝って いる）の しるしは 変えない
  const own = { map: 'overworld', x: 60.5, y: 60.5, dir: 'down' }; B.s.char.soloPos = own; world.placeSession(B.s, ...at, 'down', true); await ring(); await go(B); await out(B); assert.deepEqual([pos(), B.s.char.soloPos], [at, own]); delete B.s.char.soloPos;
  // 先頭が ぬけて 1人に なった 時: わけを 出して 元の 場所へ
  world.placeSession(B.s, ...at, 'down', true); await ring(); await go(B); bots[2].send({ t: 'party', action: 'leave' }); await tick(world, bots, 2); sent.length = 0;
  A.send({ t: 'party', action: 'leave' }); await tick(world, bots, 3); assert.deepEqual(pos(), at); assert.ok(!B.s.char.soloPos);
  assert.ok(sent.some(([s, m]) => s === B.s && m?.t === 'toast' && /ソラがパーティーからはなれて.*\n.*もどった/.test(m.text)));
});
test('見た目装備が 消えて いたら、次の 大きい ごほうびで もう 一度（持って いる・着て いる・しまって ある 時は 出ない）', async () => {
  const { world, bots } = await crew(8, 1), s = bots[0].s, c = s.char, t0 = world.now, day = (d) => { world.now = () => t0.call(world) + d * 86400000; return fdPrize(world, s, 1); };
  const [a, b] = [day(0), day(1)].map((r) => FD_LOOKS.find((id) => ITEMS[id].name === r.look)), n = (id) => itemCount(c, id); assert.deepEqual([n(a), n(b)], [1, 1]);
  c.items = c.items.filter((e) => e.id !== a && e.id !== b); c.equip.head = b; // a は 消えた・b は 着て いる
  const r = day(2); assert.ok(r.text.includes(ITEMS[a].name) && !r.text.includes(ITEMS[b].name)); assert.deepEqual([n(a), n(b), n(FD_LOOKS.find((id) => ITEMS[id].name === r.look))], [1, 0, 1]);
  c.items = c.items.filter((e) => e.id !== a); assert.equal(n(a), 0); fdPrize(world, s, 1); assert.equal(n(a), 0, '同じ 日には 出ない');
  c.stash = { ...(c.stash || {}), items: [{ id: a, n: 1 }] }; day(3); assert.equal(n(a), 0, 'しまって ある');
});
test('2回目の 追いかけだけ、★1も 分身が 1つ まざる（1回目は 出ない）。もう 開いた 宝箱は からっぽ', async () => {
  let one = 0, two = 0, sent = null;
  const r = await playRun(5, 2, { rooms: ['sync'], on: async (p, k, ph) => {
    sent ||= sentTo(p.world); const st = p.run.st;
    if (ph === 'chase' && !st.last) one = Math.max(one, st.fake.length);
    if (ph === 'chase' && st.last) { if (!two) st.fakeT = 0; two = Math.max(two, st.fake.length); }
  } });
  assert.ok(r.ok); assert.deepEqual([one, two], [0, 1]);
  const A = r.bots[0], g = sceneOf(r.world, A), h = r.run.hall, use = () => g.d.use(g, A.s, { x: A.s.x, y: A.s.y }, g.k), last = () => sent.filter(([s, m]) => s === A.s && m?.t === 'toast').at(-1)[1].text;
  r.world.placeSession(A.s, A.s.map, HALL_ROOM.x + HALL_ROOM.chest[0], HALL_ROOM.y + HALL_ROOM.chest[1] + 1, 'up', true);
  assert.ok(use()); assert.match(last(), /手に入れた/); for (let i = 0; i < h.boxes; i++) h.open[i] = true; use(); assert.equal(last(), 'からっぽだ');
});

test('図鑑: 主は 全部の 数に 入らない（もう そろえた 人は そろった まま・1人で 遊ぶ 人も そろえられる）。会った 人の 図鑑の さいごに のる', async () => {
  const { MONSTERS } = await import('../public/js/shared/data/monsters.js'), { MONSTERS_FD } = await import('../public/js/shared/data/family-dungeon.js');
  const { bestiaryOrder, bestiaryCounted } = await import('../public/js/shared/data/companions.js'), { shioriTracks } = await import('../public/js/shared/world/shiori.js');
  const fd = Object.keys(MONSTERS_FD), n = bestiaryCounted(MONSTERS), order = bestiaryOrder(MONSTERS);
  assert.ok(fd.length >= 3 && fd.every((sp) => MONSTERS_FD[sp].dexExtra && !n.includes(sp)));
  if (FAMILY_DUNGEON_OPEN) assert.deepEqual(order.slice(-fd.length), fd); // ならびの さいご
  assert.deepEqual(order.filter((sp) => !fd.includes(sp)), n);
  const { bots } = await crew(31, 1), c = bots[0].s.char, dex = () => shioriTracks(c).find((t) => t.id === 'zukan');
  c.kills = {}; c.bestiary = Object.fromEntries(n.map((sp) => [sp, { seen: 1 }]));
  assert.deepEqual([dex().now, dex().total], [n.length, n.length], '前に そろえた 人');
  for (const sp of fd) { c.bestiary[sp] = { seen: 3 }; c.kills[sp] = 2; }
  assert.deepEqual([dex().now, dex().total], [n.length, n.length], '会っても 数は かわらない');
});
test('広間で ★を 選んで いる 間: ほかの 家族の 帯に「○○が選んでいます…」。動きは 止めない。やめる・切れるで 消える', async () => {
  const { world, bots } = await crew(44, 3), [A, B, C] = bots, R = LOBBY_ROOM, hud = (b) => sceneSnap(world, b.s)?.h;
  world.placeSession(A.s, FD_LOBBY, R.x + 5.5, R.y + 1.5, 'up', true); world.placeSession(B.s, FD_LOBBY, R.x + 9.5, R.y + 5.5, 'up', true);
  await tick(world, bots, 3); assert.ok(!hud(A) && !hud(B));
  const hold = A.flushQueue; A.flushQueue = () => {}; // A は まだ えらんで いない
  A.send({ t: 'interact', kind: 'tile', x: R.x + 5, y: R.y }); await tick(world, bots, 5);
  assert.ok(A.s.busy); assert.match(hud(B).s, /^ソラが選んでいます…$/); assert.ok(!hud(A) && !hud(C)); assert.ok(!B.s.busy);
  const y = B.s.y; for (let i = 0; i < 10; i++) { walk(world, B, R.x + 9.5, R.y + 8.5); await tick(world, bots); } assert.ok(B.s.y > y + 0.5, '歩ける');
  A.flushQueue = hold; for (let i = 0; i < 60 && A.s.busy; i++) await tick(world, bots); await tick(world, bots, 3); assert.ok(!A.s.fdPick && !/選んで/.test(hud(B)?.s || ''));
});
test('「ここへもどるよ」と 案内する 所は、本当に その 場所へ もどる（ほかは「入口へ」）', async () => {
  const { world, bots } = await crew(45, 1), s = bots[0].s; let n = 0;
  for (const m of Object.values(MAPS)) {
    if (isFdMap(m.id) || !escapeMapOk(m) || m.noEscape || m.past || m.noRura) continue;
    const at = []; for (let i = 0; i < m.w * m.h && at.length < 40; i += 7) { const x = i % m.w, y = (i - x) / m.w; if (!isBlocked(m, x, y, world.hasFlagFn(s))) at.push([x + 0.5, y + 0.5]); }
    for (const [x, y] of at) {
      s.map = m.id; if (isBlocked(m, Math.floor(x), Math.floor(y), world.hasFlagFn(s))) continue;
      world.goBack(s, { map: m.id, x, y, dir: 'up', ...(m.layoutVer ? { lv: m.layoutVer } : {}) }); n++;
      if (backNote(m.id).includes('ここへ')) assert.deepEqual([s.map, s.x, s.y], [m.id, x, y], m.id);
    }
  }
  assert.ok(n > 100); assert.match(backNote('c11d_tower3'), /入口へ/);
});
test('鐘と パーティーの さそいが 重なっても、どの 窓の 答えも その 窓の 人にだけ 効く（どちらが 先でも・前の 版の 画面でも）。切れて もどったら 鐘も もう 一度', async () => {
  const { world, bots } = await crew(13, 1), [A] = bots, R = LOBBY_ROOM, sent = sentTo(world), B = await extra(world, 1), H = await extra(world, 2); bots.push(B, H);
  const own = B.s.partyId, sid = (b) => b.s.id, ans = async (o) => { B.send({ t: 'party', ...o }); await tick(world, bots, 2); };
  const ring = async () => { world.placeSession(A.s, FD_LOBBY, R.x + 3.5, R.y + 7.5, 'up', true); A.send({ t: 'interact', kind: 'tile', x: R.x + 3, y: R.y + 6 }); for (let i = 0; i < 80 && A.s.busy; i++) await tick(world, bots); assert.equal(B.s.fdCall?.sid, sid(A)); };
  const ask = () => H.send({ t: 'party', action: 'invite', sid: sid(B) }), told = (b) => sent.some(([s, m]) => s === b.s && m?.t === 'toast' && /今は難しい/.test(m.text));
  const both = async (first) => { if (B.s.partyId !== own) B.send({ t: 'party', action: 'leave' }); await tick(world, bots, 2); B.s.invitedBy = B.s.invitedOld = B.s.fdCall = null; world.placeSession(B.s, 'overworld', 62.5, 63.5, 'down', true); if (first === 'bell') { await ring(); ask(); } else { ask(); await ring(); } sent.length = 0; };
  for (const first of ['bell', 'ask']) {
    await both(first); await ans({ action: 'accept', fd: sid(A) }); assert.equal(B.s.partyId, A.s.partyId, `${first}: 鐘に 行く`); assert.equal(B.s.map, FD_LOBBY);
    await ans({ action: 'accept', sid: sid(H) }); assert.equal(B.s.partyId, H.s.partyId, `${first}: その あと ハナの さそい`);
    await both(first); await ans({ action: 'accept', sid: sid(H) }); assert.equal(B.s.partyId, H.s.partyId); assert.ok(B.s.fdCall, `${first}: 鐘は のこる`);
    await both(first); await ans({ action: 'decline', fd: sid(A) }); assert.ok(told(A) && !told(H), `${first}: 鐘に 今はいい`); assert.ok(!B.s.fdCall); await ans({ action: 'accept', sid: sid(H) }); assert.equal(B.s.partyId, H.s.partyId);
    await both(first); await ans({ action: 'late', fd: sid(A) }); assert.ok(!B.s.fdCall); await ans({ action: 'decline', sid: sid(H) }); assert.ok(told(H) && !told(A), `${first}: 時間切れでも ハナの さそいは のこる`);
  }
  // もう 切れた 鐘の 窓に「行く」: だれの パーティーにも 入らない。前の 版の 画面（fd も sid も ない）は 今まで通り
  await both('bell'); B.s.fdCall = null; const was = B.s.partyId; await ans({ action: 'accept', fd: sid(A) }); assert.equal(B.s.partyId, was); assert.equal(B.s.invitedBy.sid, sid(H));
  await both('bell'); await ans({ action: 'accept' }); assert.equal(B.s.partyId, A.s.partyId); assert.equal(B.s.map, FD_LOBBY);
  // 切れて もどる: 鐘も さそいも もう 一度。鳴らした 人が 広間を 出て いたら 鐘は 忘れる
  const back = async () => { world.goAway(B.s); sent.length = 0; const n = new Bot(world, B.s.char.name); await n.login(); world.resumeSession(n.s, B.s); await tick(world, bots, 1); assert.ok(!B.s.away); return sent.filter(([s, m]) => s === B.s && m?.t === 'invite').map(([, m]) => (m.fd ? '鐘' : 'さそい')).sort(); };
  await both('bell'); assert.deepEqual(await back(), ['さそい', '鐘']);
  world.placeSession(A.s, 'overworld', 62.5, 63.5, 'down', true); assert.deepEqual(await back(), ['さそい']); assert.ok(!B.s.fdCall);
});
