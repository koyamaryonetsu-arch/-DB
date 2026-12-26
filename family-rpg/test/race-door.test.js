// レース（家族ダンジョンの 3つ目）の 入口と 出口: 広間 → 3つ目の 扉 → 1レース・3レース・ボス → 結果 → 終わりの 部屋 → 宝箱 → 広間 → 門の 外。やめた・切れた・選ぶ 人が 抜けた 時も、だれも 取り残されない
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FAMILY_DUNGEON_OPEN, FD_LIST, FD_LOBBY, FD_HALLS, clearedOf, bestOf, fdOf, isFdRunMap, markClear, openStar, prizeOf } from '../public/js/shared/data/family-dungeon.js';
import { RACE_MAPS } from '../public/js/shared/data/race.js';
import { FD_IN, FD_OUT, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { fdInside, fdPrize } from '../public/js/shared/world/family-dungeon.js';
import { raceRides } from '../public/js/shared/data/race-rides.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { compareChar } from '../tools/save-compat.mjs';
import { answers } from './qb-helpers.js';
import { crew, dress, tick, walk } from './famdun-play.js';
import { Bot } from './helpers.js';
import { playRace, withClock, cutLine } from './race-play.js';

const race = fdOf('race'), side = fdOf('side'), R = LOBBY_ROOM, X = 13;
const withReady = async (v, fn) => { const old = race.ready; race.ready = v; try { return await fn(); } finally { race.ready = old; } };
const LOGIN = ['tm_spread', 'monster_bond'];
const story = (c) => JSON.stringify([c.objective, Object.keys(c.flags).filter((k) => c.flags[k] && !LOGIN.includes(k)), c.chests, c.equip, c.guests, c.partyKeys, c.wagonKeys, c.companions, c.level, c.exp, c.job, c.respawn, c.visited, c.items]);
const clone = (c) => JSON.parse(JSON.stringify(c)), texts = (b, from) => b.msgs.slice(from).map((m) => JSON.stringify(m)).join('\n');
async function press(world, bots, b, x, y, choice = 0) {
  answers(b, [['挑戦する（2人から）', 0], ['', choice]]); world.placeSession(b.s, FD_LOBBY, R.x + x + 0.5, R.y + y + 1.5, 'up', true); const from = b.msgs.length;
  b.send({ t: 'interact', kind: 'tile', x: R.x + x, y: R.y + y }); assert.ok(b.s.busy, '話が 出る');
  for (let i = 0; i < 80 && b.s.busy; i++) await tick(world, bots); assert.ok(!b.s.busy); answers(b, []); return texts(b, from);
}
const go = async (world, bots, b, x, y, until) => { for (let i = 0; i < 400 && !until(); i++) { walk(world, b, x, y); await tick(world, bots); } assert.ok(until(), `${b.s.map} ${b.s.x},${b.s.y}`); };
const lobby = async (seed, n) => { const o = await crew(seed, n); for (const b of o.bots) { b.s.char.vehicles = ['horse', 'carpet']; o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); } return o; };
const enter = async (world, bots) => { await press(world, bots, bots[0], X, 0); await tick(world, bots, 4); const run = [...world.fdRuns.values()].at(-1); assert.ok(run && bots.every((b) => RACE_MAPS.includes(b.s.map)), '全員 中へ'); return run; };
async function chests(world, bots, run) { // 宝箱を 開けて、広間 → 門の 外
  assert.ok(bots.every((b) => FD_HALLS.includes(b.s.map)), '全員 終わりの 部屋へ'); for (let i = 0; i < 300 && run.hall.ph !== 'chest'; i++) await tick(world, bots);
  const n = bots.length; for (const [i, b] of bots.entries()) { const at = () => run.hall.got.has(b.s.charId); for (let x = HALL_ROOM.x + 2; x < HALL_ROOM.x + 13 && !at(); x += 0.8) { world.placeSession(b.s, b.s.map, x, HALL_ROOM.y + 4.6, 'up', true); b.send({ t: 'interact', kind: 'tile', x, y: HALL_ROOM.y + 3.6 }); await tick(world, bots); } assert.ok(at(), `宝箱 ${i}/${n}`); }
  for (const b of bots) { await go(world, bots, b, HALL_ROOM.x + 7.5, HALL_ROOM.y + 10.5, () => b.s.map === FD_LOBBY); for (let i = 0; i < 40 && b.s.busy; i++) await tick(world, bots); await go(world, bots, b, R.x + 9.5, R.y + 10.6, () => b.s.map === FD_OUT.map); assert.ok(Math.hypot(b.s.x - FD_OUT.x, b.s.y - FD_OUT.y) < 1.5); }
}

test('旗が 閉じて いる 間は「？？？」と 今までの 文の まま。中へ 入れず、お知らせも 出ない。開くと 2つ目の ★1から', async () => {
  assert.equal(FD_LIST[2], race); assert.equal(NEWS.some((n) => n.id === 'fd-race'), FAMILY_DUNGEON_OPEN && race.ready);
  const { world, bots } = await lobby(4, 2), [A, B] = bots;
  await withReady(false, async () => { markClear(A.s.char, side, 1); assert.match(await press(world, bots, A, X, 0), /？？？\\n（新しい遊びを、準備している所。お楽しみに！）/); assert.equal(world.fdRuns?.size || 0, 0); Object.assign(A.s.char.quests, { fdClr: 0, fdStar: {} }); });
  await withReady(true, async () => {
    assert.match(await press(world, bots, A, X, 0), /かけぬけろ！竜のとりで.*★をクリアすると開く/); markClear(B.s.char, side, 1);
    assert.match(await press(world, bots, A, X, 0, 1), /疾走！大陸グランプリ.*2人で中へ入る/); assert.equal(world.fdRuns?.size || 0, 0, 'やめる');
    const run = await enter(world, bots); assert.equal(run.st.ph, 'menu'); assert.equal(run.st.host, 0);
  });
});
test('2人と 5人: 扉 → 1レース（つづけて もう一度）→ 3レース → 宝箱 → 広間 → 門の 外。物語・持ち物は そのまま', () => withReady(true, async () => {
  for (const n of [2, 5]) {
    const { world, bots } = await lobby(20 + n, n); markClear(bots[0].s.char, side, 1); const was = bots.map((b) => clone(b.s.char)), keep = bots.map((b) => story(b.s.char));
    const run = await enter(world, bots), one = await playRace({ crew: { world, bots }, run, star: 1, races: 1, skill: 1, seed: 3, stay: true }); assert.equal(one.res.length, 1); assert.deepEqual(bots.map((b) => b.s.map), bots.map(() => RACE_MAPS[run.slot]));
    world.handle(bots[0].s, { t: 'rc', no: run.st.no, e: [['M']] }, bots[0].conn); assert.equal(run.st.ph, 'menu');
    let r = null; for (let t = 0; t < 4 && !run.hall; t++) { r = await playRace({ crew: { world, bots }, run, star: 1, races: 3, skill: 1, seed: 7 + t, maxMin: 10, stay: t < 3 && !one.res[0].win }); if (r.ok) break; if (run.st.won) { world.handle(bots[0].s, { t: 'rc', no: run.st.no, e: [['E']] }, bots[0].conn); } else if (!run.hall) world.handle(bots[0].s, { t: 'rc', no: run.st.no, e: [['M']] }, bots[0].conn); }
    assert.ok(run.hall && run.st.won >= 1, `${n}人 勝って 終わる`); assert.equal(run.part, 1); assert.deepEqual(bots.map((b) => story(b.s.char)), keep, '宝箱の 前まで そのまま');
    await chests(world, bots, run); bots.forEach((b, i) => { assert.ok(b.s.char.gold > was[i].gold && b.s.char.quests.fdDay); assert.deepEqual(compareChar(was[i], b.s.char), []); assert.ok(clearedOf(b.s.char, race) >= 1 && bestOf(b.s.char, race, 1) > 90); assert.equal(clearedOf(b.s.char, side), i ? 0 : 1); });
  }
}));
test('前の セーブ（第4部・★の 記録が 古い 形）: 入って、勝って、記録が つく。前からの 記録と 物は へらない', () => withReady(true, async () => {
  const { world, bots } = await lobby(31, 2), F = JSON.parse(fs.readFileSync(new URL('./fixtures/typical-ch4-seed41.json', import.meta.url), 'utf8')), c = bots[0].s.char;
  for (const k of ['vehicles', 'items', 'flags', 'companions', 'gold', 'level', 'exp']) if (F[k] !== undefined) c[k] = clone(F[k]); c.quests = { ...(F.quests || {}), fdClr: 3 + 2 * 4, fdBest: { side1: 40 } }; assert.ok(raceRides(c).length); const was = clone(c);
  assert.equal(openStar([c], race), 1); const run = await enter(world, bots); let p = null; for (let s = 1; s < 9 && !run.st.won; s++) { if (run.st.ph === 'result') world.handle(bots[0].s, { t: 'rc', no: 0, e: [['M']] }, bots[0].conn); p = await playRace({ crew: { world, bots }, run, mode: 'boss', skill: 1, jobs: ['mage', 'samurai'], seed: s, stay: true }); } assert.ok(run.st.won, JSON.stringify(p.res));
  c.job = was.job; assert.deepEqual([clearedOf(c, FD_LIST[0]), clearedOf(c, side), clearedOf(c, race), c.quests.fdBest.side1], [3, 2, 1, 40]); assert.deepEqual(compareChar(was, c), []);
}));
test('やめる・選ぶ 人が 抜ける: 抜けた 人は 広間。残りは 続き、扉から また 入れる。さいごの 1人が 勝った 後に やめても、宝箱の 部屋へ', () => withReady(true, () => withClock(async () => {
  let step = 0; const { world, bots } = await lobby(40, 3); markClear(bots[0].s.char, side, 1); const run = await enter(world, bots);
  const p = await playRace({ crew: { world, bots }, run, skill: 1, seed: 6, stay: true, on: async (k, q) => {
    if (step === 0 && run.st.ph === 'race' && k % 60 === 0 && run.st.ps.get(0).r.s > 700) { step = 1; q.ps[0].g.ev(['q']); q.ps[0].g.send(true); } // 選ぶ 人が やめる
    else if (step === 1 && bots[0].s.map === FD_LOBBY) { step = 2; assert.equal(run.st.host, 1); await press(world, bots, bots[0], X, 0); await tick(world, bots, 3); assert.ok(RACE_MAPS.includes(bots[0].s.map), 'とちゅうから'); assert.equal([...run.st.ps.values()].filter((o) => o.id).length, 3, '同じ 席'); q.ps[0].g.game.field.mapId = bots[0].s.map; }
  } });
  assert.equal(step, 2); assert.equal(p.res.length, 1);
  run.st.won = 1; run.st.part = 0.6; const say = (i, ...e) => world.handle(bots[i].s, { t: 'rc', no: run.st.no, e: [e] }, bots[i].conn);
  say(0, 'q'); say(1, 'q'); await tick(world, bots, 2); assert.deepEqual(bots.map((b) => b.s.map), [FD_LOBBY, FD_LOBBY, RACE_MAPS[run.slot]]); say(2, 'q'); await tick(world, bots, 2); assert.ok(FD_HALLS.includes(bots[2].s.map) && run.hall);
})));
test('全員の 回線が 切れても、もどれば 続き。だれも いない まま 3分 たつと 片づき、次は 外から', () => withReady(true, () => withClock(async () => {
  const { world, bots } = await lobby(50, 2); markClear(bots[0].s.char, side, 1); const run = await enter(world, bots); let cut = 0;
  await playRace({ crew: { world, bots }, run, skill: 0.6, seed: 2, stay: true, maxMin: 5, on: (k, q) => { if (!cut && run.st.ph === 'race' && run.st.ps.get(0).r.s > 500) { cut = k; cutLine(q, 0); cutLine(q, 1); } } });
  assert.ok(cut); const id = bots.map((b) => b.s.charId), wait = async (sec) => { for (let i = 0; i < sec * 5; i++) { world.tick(200); if (i % 50 === 0) await tick(world, []); } };
  await wait(140); assert.equal(run.st.ph, 'result', 'かわりに 走って、レースは 終わる'); const back = async (i) => { const b = new Bot(world, bots[i].name); await b.login(); b.send({ t: 'play', id: id[i] }); await b.settle(); return b; };
  const a = await back(0); assert.ok(RACE_MAPS.includes(a.s.map)); world.handle(a.s, { t: 'rc', e: [['in']] }, a.conn); await tick(world, [a], 4); assert.equal(run.st.host, 0); world.handle(a.s, { t: 'rc', no: 0, e: [['E']] }, a.conn); await tick(world, [a], 4); assert.ok(a.s.map === FD_LOBBY || run.hall, '1人でも 広間へ 帰れる');
  await wait(400); const b = await back(1); assert.ok(!isFdRunMap(b.s.map) && b.s.inWorld && !b.s.busy, '長く 切れて いた 人は、広間か、パーティーに 入る 前の 自分の 所から');
})));
test('ごほうび: ★ごとの 物は 前の 2つより 多く ならない。1レースと ボスは 時間が 短い 分 少なく。レベルは レースに かかわらない', async () => {
  for (let s = 1; s <= 5; s++) { const a = prizeOf(Math.min(3, s)), b = prizeOf(s), c = prizeOf(s, 0.6); assert.deepEqual(b, a); assert.deepEqual(c.big, a.big); assert.ok(c.gold <= a.gold * 0.61 && c.mats.every(([id, n], i) => id === a.mats[i][0] && n <= a.mats[i][1])); }
  const { world, bots } = await crew(3, 1), c = bots[0].s.char; fdPrize(world, bots[0].s, 5, 1); const g = c.gold; fdPrize(world, bots[0].s, 5, 0.6); assert.equal(c.gold - g, 4800, '大きい ごほうびは 1日 1回');
  const o = await crew(9, 2, 5); dress(o.bots[1].s.char, 1, 150); for (const b of o.bots) b.s.char.job = 'mage'; assert.ok(o.bots[1].s.char.level > o.bots[0].s.char.level); let seen = 0; // レベル5と 150。乗り物と 職業が 同じなら、走りの 元の 数も 同じ
  await playRace({ crew: o, seed: 9, stay: true, on: (k, p) => { if (p.run.st.ph !== 'race') return; const [a, b] = [0, 1].map((i) => p.run.st.ps.get(i)); assert.deepEqual(a.r.st, b.r.st); assert.equal(a.r.pace, b.r.pace); seen = 1; return false; } }); assert.ok(seen);
});
