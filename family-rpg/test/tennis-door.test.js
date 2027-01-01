// テニス（家族ダンジョンの 4つ目）の 入口と 出口: 広間 → 4つ目の 扉 → 対戦・ボス → 結果 → 宝箱 → 広間 → 門の 外。★の 開き方・古い 画面・前の 画面の 扉の 場所・サーバーの 入れ直し・前の セーブ
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FAMILY_DUNGEON_OPEN, FD_LIST, FD_LOBBY, FD_HALLS, clearedOf, bestOf, markBest, fdOf, isFdRunMap, markClear, openStar } from '../public/js/shared/data/family-dungeon.js';
import { TENNIS_MAPS, TENNIS_OPEN } from '../public/js/shared/data/tennis.js';
import { FD_IN, FD_OUT, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { realData } from '../public/js/shared/world/level-cap.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { compareChar } from '../tools/save-compat.mjs';
import { answers } from './qb-helpers.js';
import { fixedWorld } from './c9a-play.js';
import { Bot } from './helpers.js';
import { crew, tick, walk } from './famdun-play.js';
import { withClock } from './race-play.js';
import { playTennis } from './tennis-play.js';

const D = fdOf('tennis'), chase = fdOf('chase'), R = LOBBY_ROOM, clone = (c) => JSON.parse(JSON.stringify(c)), LOGIN = ['tm_spread', 'monster_bond'];
const story = (c) => JSON.stringify([c.objective, Object.keys(c.flags).filter((k) => c.flags[k] && !LOGIN.includes(k)), c.chests, c.equip, c.guests, c.partyKeys, c.wagonKeys, c.companions, c.level, c.exp, c.job, c.respawn, c.visited, c.items]);
const lobby = async (seed, n) => { const o = await crew(seed, n); for (const b of o.bots) o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); return o; };
async function press(world, bots, b, x, choice = 0) { answers(b, [['挑戦する（2人から）', 0], ['', choice]]); world.placeSession(b.s, FD_LOBBY, R.x + x, R.y + 1.5, 'up', true); const from = b.msgs.length; b.send({ t: 'interact', kind: 'tile', x: Math.floor(R.x + x), y: R.y }); for (let i = 0; i < 80 && b.s.busy; i++) await tick(world, bots); answers(b, []); return b.msgs.slice(from).map((m) => JSON.stringify(m)).join('\n'); }
const go = async (world, bots, b, x, y, until) => { for (let i = 0; i < 400 && !until(); i++) { walk(world, b, x, y); await tick(world, bots); } assert.ok(until(), `${b.s.map} ${b.s.x},${b.s.y}`); };
const enter = async (world, bots, x = 15.5) => { await press(world, bots, bots[0], x); await tick(world, bots, 4); const run = [...world.fdRuns.values()].at(-1); assert.ok(run && bots.every((b) => TENNIS_MAPS.includes(b.s.map)), '全員 中へ'); return run; };
const say = (world, run, b, ...e) => { for (let i = 0; i < 4; i++) world.tick(200); world.handle(b.s, { t: 'tn', no: run.st.no, e: [e] }, b.conn); }; // 結果が 出てから 0.6秒は 決まらない

test('扉: 1つ目の ★1で 開く。旗を 閉じると「？？？」。4つの 扉は どれも 自分の 場所で 開き、前の 画面の 扉の 場所（5・9・13）も その 扉が 開く', async () => {
  assert.equal(FD_LIST[3], D); assert.equal(D.lv.length, TENNIS_OPEN); assert.ok(FD_LIST.every((d) => MONSTERS[d.art]), '絵の 魔物が ある'); assert.equal(NEWS.some((n) => n.id === 'fd-tennis'), FAMILY_DUNGEON_OPEN && D.ready);
  const { world, bots } = await lobby(4, 2), [A] = bots; assert.match(await press(world, bots, A, 15.5), /おいかけっこの森.*★をクリアすると開く/); assert.equal(world.fdRuns?.size || 0, 0);
  markClear(A.s.char, chase, 1); assert.match(await press(world, bots, A, 15.5, 1), /打ち返せ！大陸テニス.*2人で中へ入る/); D.ready = false; try { assert.match(await press(world, bots, A, 15.5), /？？？/); } finally { D.ready = true; } assert.equal(world.fdRuns?.size || 0, 0);
  markClear(A.s.char, fdOf('side'), 1); for (const [l, conn] of [[[6, 9.5, 13, 16.5, 2.5], {}], [[3.5, 7.5, 11.5, 15.5], { web: true, fdTennis: true, fdMy: false }], [[5.2, 9.2, 13.2], { web: true, fdTennis: false, fdMy: false }]]) { Object.assign(A.s.conn, { web: false }, conn); for (const [i, x] of l.entries()) assert.match(await press(world, bots, A, x, 1), new RegExp(FD_LIST[i].door || FD_LIST[i].name), `${x}`); } A.s.conn.web = false;
  const o = await lobby(6, 2); markClear(o.bots[0].s.char, chase, 1); const run = await enter(o.world, o.bots, 15.2); assert.deepEqual([run.game, run.st.ph, run.st.host], ['tennis', 'menu', 0]);
});
test('古い 画面の 人は 入れない（広間までは 今までどおり）', async () => {
  { const { bots } = await crew(7, 1), s = bots[0].s; for (const [v, ok] of [[1, false], [2, false], [3, false], [undefined, false], [4, true]]) { bots[0].send({ t: 'hello', pw: 'test', ...(v ? { tennis: v } : {}) }); assert.equal(s.conn.fdTennis, ok, `前の 画面（1〜3）は 読みこみ直しの 案内 ${v}`); } }
  const old = { web: true, maps: 99, fd: true, fdSide: true, fdRace: true }; for (const id of TENNIS_MAPS) { assert.ok(MAPS[id].famOnly); assert.ok(screenOld({ conn: old }, id)); assert.ok(!screenOld({ conn: { ...old, fdTennis: true } }, id)); } assert.ok(!screenOld({ conn: old }, FD_LOBBY) && !screenOld({ conn: old }, 'famdun_race'));
  const { world, bots } = await crew(5, 2); Object.assign(bots[1].s.conn, old, { fdTennis: false }); const at = [bots[1].s.map, bots[1].s.x, bots[1].s.y], run = startFdRun(world, bots.map((b) => b.s), 'tennis', 1); assert.deepEqual([bots[1].s.map, bots[1].s.x, bots[1].s.y], at); assert.deepEqual([...run.ids], [bots[0].s.charId]);
});
test('対戦 → もう一度 → ボス → 宝箱 → 広間 → 門の 外。物語・持ち物は 宝箱まで そのまま。前の セーブ（第4部）でも', () => withClock(async () => {
  const { world, bots } = await lobby(22, 3), F = JSON.parse(fs.readFileSync(new URL('./fixtures/typical-ch4-seed41.json', import.meta.url), 'utf8')), c = bots[1].s.char; for (const k of ['vehicles', 'items', 'flags', 'companions', 'gold', 'level', 'exp']) if (F[k] !== undefined) c[k] = clone(F[k]); c.quests = { ...(F.quests || {}), fdClr: 3 + 2 * 4, fdBest: { side1: 40 } }; markClear(bots[0].s.char, chase, 1);
  const was = bots.map((b) => clone(b.s.char)), keep = bots.map((b) => story(b.s.char)), run = await enter(world, bots); await playTennis({ crew: { world, bots }, run, mode: 'vs', skill: 0.8, seed: 3, stay: true }); assert.deepEqual([run.st.won.part, run.st.won.ms], [0.5, 0]); assert.ok(bots.every((b) => clearedOf(b.s.char, D) === 0 && b.s.map === TENNIS_MAPS[run.slot]));
  for (let t = 0; t < 6 && run.st.won.part < 0.8; t++) { say(world, run, bots[0], 'M'); assert.equal(run.st.ph, 'menu'); await playTennis({ crew: { world, bots }, run, mode: 'boss', skill: 1, seed: 7 + t, stay: true }); } assert.equal(run.st.won.part, 0.8); assert.equal(openStar([bots[1].s.char], D), Math.min(2, TENNIS_OPEN)); assert.deepEqual(bots.map((b) => story(b.s.char)), keep);
  say(world, run, bots[1], 'E'); assert.ok(!run.hall, 'えらぶ 人だけ'); say(world, run, bots[0], 'E'); await tick(world, bots, 3); assert.ok(run.hall && bots.every((b) => FD_HALLS.includes(b.s.map))); for (let i = 0; i < 300 && run.hall.ph !== 'chest'; i++) await tick(world, bots);
  for (const b of bots) { const at = () => run.hall.got.has(b.s.charId); for (let x = HALL_ROOM.x + 2; x < HALL_ROOM.x + 13 && !at(); x += 0.8) { world.placeSession(b.s, b.s.map, x, HALL_ROOM.y + 4.6, 'up', true); b.send({ t: 'interact', kind: 'tile', x, y: HALL_ROOM.y + 3.6 }); await tick(world, bots); } assert.ok(at(), '宝箱'); }
  for (const b of bots) { await go(world, bots, b, HALL_ROOM.x + 7.5, HALL_ROOM.y + 10.5, () => b.s.map === FD_LOBBY); for (let i = 0; i < 40 && b.s.busy; i++) await tick(world, bots); await go(world, bots, b, R.x + 9.5, R.y + 10.6, () => b.s.map === FD_OUT.map); }
  bots.forEach((b, i) => { const q = b.s.char; assert.ok(q.gold > was[i].gold); assert.deepEqual(compareChar(was[i], q), []); assert.ok(clearedOf(q, D) === 1 && bestOf(q, D, 1) > 15); }); assert.deepEqual([clearedOf(c, chase), clearedOf(c, fdOf('side')), c.quests.fdBest.side1], [3, 2, 40]);
}));
test('1本も 返せない 7対0でも 宝箱。対戦だけ なら「クリア」・時間・★は 出ない。部屋の 主と 写真は その ★の テニスの ボス', () => withClock(async () => {
  const { world, bots } = await lobby(32, 2); markClear(bots[0].s.char, chase, 1); const run = await enter(world, bots); await playTennis({ crew: { world, bots }, run, mode: 'vs', skill: [1, 0], seed: 3, stay: true, on: (k, q) => { q.ps[1].think = () => ({ x: 0, y: 0 }); } });
  const R = run.st.res; assert.deepEqual(R.score.slice().sort(), [0, 7]); assert.ok(R.ms < 70000, `${R.ms}`); assert.ok(run.st.won?.vs); assert.equal(R.short, 0); const b1 = bots[1].msgs.length; say(world, run, bots[1], 'q'); await tick(world, bots); const txt = JSON.stringify(bots[1].msgs.slice(b1)); assert.match(txt, /対戦/); assert.doesNotMatch(txt, /クリア！/); assert.equal(bots[1].s.map, FD_LOBBY, '先に 帰る 人も もらう');
  const n = bots[0].msgs.length; say(world, run, bots[0], 'E'); await tick(world, bots, 6); assert.ok(run.hall.vs); const all = JSON.stringify(bots[0].msgs.slice(n)); assert.match(all, /対戦おつかれさま！/); assert.match(all, /tboss1/); assert.match(all, /"tb":1/); assert.doesNotMatch(all, /クリア！|0分|ベストタイム/); assert.equal(clearedOf(bots[0].s.char, D), 0);
}));
test('短い 対戦（25秒より 前）・負けた ボスだけでは 宝箱は なし。サーバーを 入れ直すと、広間から（セーブは そのまま）', () => withClock(async () => {
  const { world, bots } = await lobby(31, 2); markClear(bots[0].s.char, chase, 1); const run = await enter(world, bots); let k0 = 0; await playTennis({ crew: { world, bots }, run, mode: 'vs', skill: 0.6, seed: 3, stay: true, on: (k, p) => { const G = p.run.st.G; if (p.run.st.ph === 'race' && !k0) { k0 = 1; G.score = [6, 6]; } } }); assert.ok(run.st.res.ms < 25000); assert.ok(!run.st.won); assert.equal(run.st.res.short, 1); say(world, run, bots[0], 'E'); await tick(world, bots, 3); assert.ok(!run.hall && bots.every((b) => b.s.map === FD_LOBBY));
  const r2 = startFdRun(world, bots.map((b) => b.s), 'tennis', 1); await playTennis({ crew: { world, bots }, run: r2, skill: 0.5, seed: 4, maxMin: 0.7 }); assert.equal(r2.st.ph, 'race'); const was = bots.map((b) => story(b.s.char)); let data = null; world.storage = { save: (d) => { data = clone(d); } }; world.markDirty(); world.saveNow({ urgent: true });
  const w2 = fixedWorld(1, { data }), back = []; for (const b of bots) { const q = new Bot(w2, b.name); await q.login(); q.send({ t: 'play', id: b.s.charId }); await q.settle(); back.push(q); } await tick(w2, back, 5); assert.equal(back[0].s.map, FD_LOBBY); assert.ok(back.every((b) => b.s.inWorld && !isFdRunMap(b.s.map)), 'さそわれた 人は、パーティーに 入る 前の 自分の 所から'); assert.deepEqual(back.map((b) => story(b.s.char)), was); assert.ok(realData(w2.data));
}));
test('作り直す 前の タイム: セーブに 残し、新しい タイムとは 別に 数える（★の 進みは そのまま）', () => {
  const D = fdOf('tennis'), c = { quests: { fdBest: { tennis1: 41, race1: 90 }, fdStar: { tennis: 3 } } };
  assert.equal(bestOf(c, D, 1), 0); assert.equal(clearedOf(c, D), 3); assert.ok(markBest(c, D, 1, 70000)); assert.equal(bestOf(c, D, 1), 70); assert.ok(!markBest(c, D, 1, 80000)); assert.deepEqual(c.quests.fdBest, { tennis1: 41, race1: 90, tennis2_1: 70 }); assert.equal(bestOf(c, fdOf('race'), 1), 90);
});
