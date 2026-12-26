// 横から見る 冒険（家族ダンジョンの 2つ目）の 入口と 出口: 広間 → 鐘 → 2つ目の 扉 → ★ → クリア → 終わりの 部屋 → 宝箱 → 広間 → 門の 外。やめた・切れた・サーバーが 止まった 時も、もどる 所と 持ち物は 変わらない
import test from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { FAMILY_DUNGEON_OPEN, FD_LIST, FD_LOBBY, FD_HALLS, clearedOf, fdOf, isFdRunMap, markClear, bestOf, markBest, timeText } from '../public/js/shared/data/family-dungeon.js';
import { SIDE_MAPS } from '../public/js/shared/data/famact.js';
import { FD_IN, FD_OUT, HALL_ROOM, LOBBY_ROOM } from '../public/js/shared/maps/family-dungeon.js';
import { endFd, fdInside, startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { screenOld } from '../public/js/shared/screen-maps.js';
import { NEWS } from '../public/js/shared/data/news.js';
import { fixedWorld } from './c9a-play.js';
import { Bot } from './helpers.js';
import { compareChar } from '../tools/save-compat.mjs';
import { answers } from './qb-helpers.js';
import { crew, extra, tick, walk } from './famdun-play.js';
import { playSide } from './famact-play.js';

const side = fdOf('side'), R = LOBBY_ROOM, back = FAMILY_DUNGEON_OPEN ? FD_IN : FD_OUT;
const withReady = async (v, fn) => { const old = side.ready; side.ready = v; try { return await fn(); } finally { side.ready = old; } };
// 物語の ようす（場所・持ち物・目標・仲間）。宝箱の ごほうびは 別に みる
const LOGIN = ['tm_spread', 'monster_bond']; // 冒険と 関係なく、始める 時に いつも つく しるし
const story = (c) => JSON.stringify([c.objective, Object.keys(c.flags).filter((k) => c.flags[k] && !LOGIN.includes(k)), c.chests, c.equip, c.guests, c.partyKeys, c.wagonKeys, c.companions, c.level, c.exp, c.job, c.respawn, c.visited]);
const clone = (c) => JSON.parse(JSON.stringify(c));
const texts = (b, from) => b.msgs.slice(from).map((m) => JSON.stringify(m)).join('\n');
async function press(world, bots, b, x, y, choice = 0) { // 前に 立って 押す
  answers(b, [['挑戦する（2人から）', 0], ['', choice]]); world.placeSession(b.s, FD_LOBBY, R.x + x + 0.5, R.y + y + 1.5, 'up', true); const from = b.msgs.length;
  b.send({ t: 'interact', kind: 'tile', x: R.x + x, y: R.y + y }); assert.ok(b.s.busy, '話が 出る');
  for (let i = 0; i < 80 && b.s.busy; i++) await tick(world, bots); assert.ok(!b.s.busy); answers(b, []); return texts(b, from);
}
const go = async (world, bots, b, x, y, until) => { for (let i = 0; i < 400 && !until(); i++) { walk(world, b, x, y); await tick(world, bots); } assert.ok(until(), `${b.s.map} ${b.s.x},${b.s.y}`); };

test('2つ目の 扉: まだの 間は「？？？」・1つ目の ★1を クリアすると 開く。お知らせも ready と いっしょ', async () => {
  assert.equal(FD_LIST[1], side);
  assert.equal(NEWS.some((n) => n.id === 'fd-side'), FAMILY_DUNGEON_OPEN && side.ready);
  const { world, bots } = await crew(4, 2), [A, B] = bots; for (const b of bots) world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true);
  await withReady(false, async () => { markClear(A.s.char, FD_LIST[0], 1); assert.match(await press(world, bots, A, 9, 0), /準備している所/); assert.equal(world.fdRuns?.size || 0, 0); Object.assign(A.s.char.quests, { fdClr: 0, fdStar: {} }); });
  await withReady(true, async () => {
    assert.match(await press(world, bots, A, 9, 0), /おいかけっこの森.*★をクリアすると開く/); assert.equal(world.fdRuns?.size || 0, 0);
    markClear(B.s.char, FD_LIST[0], 1); // 家族の 1人が 開いて いれば よい
    const t = await press(world, bots, A, 9, 0); assert.match(t, /まずは腕だめし/); assert.ok(!t.includes('めやす'));
    await tick(world, bots, 4); assert.ok(bots.every((b) => SIDE_MAPS.includes(b.s.map)));
  });
});
test('古い 画面: 1つ目だけ 知って いる 画面の 人は、2つ目へ 入れない', async () => {
  const old = { web: true, maps: 99, fd: true }, now = { ...old, fdSide: true };
  assert.ok(!screenOld({ conn: old }, 'famdun') && !screenOld({ conn: old }, FD_LOBBY) && screenOld({ conn: old }, SIDE_MAPS[0]) && !screenOld({ conn: now }, SIDE_MAPS[1]));
  const { world, bots } = await crew(5, 2); Object.assign(bots[1].s.conn, old);
  const at = [bots[1].s.map, bots[1].s.x, bots[1].s.y], run = startFdRun(world, bots.map((b) => b.s), 'side', 1);
  assert.deepEqual([bots[1].s.map, bots[1].s.x, bots[1].s.y], at); assert.deepEqual([...run.ids], [bots[0].s.charId]);
});
test('はじめから おわりまで: 広間 → 鐘で 家族を 呼ぶ → 2つ目の 扉 → クリア → 終わりの 部屋 → 宝箱 → 広間 → 門の 外', { timeout: 600000 }, async () => withReady(true, async () => {
  const { world, bots } = await crew(14, 1), A = bots[0], B = await extra(world, 1); bots.push(B); markClear(A.s.char, FD_LIST[0], 1);
  await press(world, bots, A, 3, 6); assert.ok(B.s.fdCall, '呼ばれた'); B.send({ t: 'party', action: 'accept' }); await tick(world, bots, 2); assert.equal(B.s.map, FD_LOBBY);
  const was = bots.map((b) => clone(b.s.char)), keep = bots.map((b) => story(b.s.char));
  await press(world, bots, A, 9, 0); await tick(world, bots, 4);
  const run = [...world.fdRuns.values()][0]; assert.deepEqual([run.game, run.star, fdInside(world, run).length], ['side', 1, 2]);
  const r = await playSide({ crew: { world, bots }, run, up: 60, down: 60 }); assert.ok(r.ok, JSON.stringify(r.marks));
  assert.ok(bots.every((b) => FD_HALLS.includes(b.s.map) && clearedOf(b.s.char, side) === 1)); assert.deepEqual(run.hall.news, ['「かけぬけろ！竜のとりで」の★★が開いた！', ...(fdOf('race')?.ready ? ['「疾走！大陸グランプリ」の★が開いた！'] : [])]);
  assert.deepEqual(bots.map((b) => story(b.s.char)), keep, '物語は そのまま');
  for (let i = 0; i < 300 && run.hall.ph !== 'chest'; i++) await tick(world, bots);
  for (const [i, b] of bots.entries()) { const x = HALL_ROOM.x + 6.7 + i * 1.6, y = HALL_ROOM.y + 4.6; await go(world, bots, b, x, y, () => Math.hypot(b.s.x - x, b.s.y - y) < 0.2); b.send({ t: 'interact', kind: 'tile', x: b.s.x, y: b.s.y - 1 }); await tick(world, bots, 2); }
  assert.equal(run.hall.got.size, 2); bots.forEach((b, i) => { assert.ok(b.s.char.gold > was[i].gold && b.s.char.quests.fdDay); assert.deepEqual(compareChar(was[i], b.s.char), []); });
  // 下の とびら → 広間 → 下の 出口 → 門の 前
  for (const b of bots) {
    await go(world, bots, b, HALL_ROOM.x + 7.5, HALL_ROOM.y + 10.5, () => b.s.map === FD_LOBBY); for (let i = 0; i < 40 && b.s.busy; i++) await tick(world, bots);
    await go(world, bots, b, R.x + 9.5, R.y + 10.6, () => b.s.map === FD_OUT.map); assert.ok(Math.hypot(b.s.x - FD_OUT.x, b.s.y - FD_OUT.y) < 1.5);
  }
  assert.deepEqual(bots.map((b) => story(b.s.char)), keep);
}));
test('やめる: 1人が「やめる」→ 広間へ。残りの 人は 続き、扉から また 入れる', { timeout: 600000 }, async () => withReady(true, async () => {
  let keep = null, was = null, step = 0;
  const r = await playSide({ n: 2, seed: 6, on: async (k, p) => {
    const b = p.bots[1]; if (!k) { was = clone(b.s.char); delete was.dungeonFrom; keep = story(b.s.char); markClear(p.bots[0].s.char, FD_LIST[0], 1); }
    if (step === 0 && k === 1200) { p.ps[1].g.ev(['q']); p.ps[1].g.send(true); step = 1; }
    if (step === 1 && k === 1260) { assert.equal(b.s.map, FD_LOBBY); assert.equal(story(b.s.char), keep); assert.deepEqual(compareChar(was, b.s.char), []); assert.equal(b.s.char.gold, was.gold); assert.ok(p.run.st && p.bots[0].s.map !== FD_LOBBY);
      await press(p.world, p.bots, b, 9, 0); await tick(p.world, p.bots, 3); assert.ok(SIDE_MAPS.includes(b.s.map), 'とちゅうから'); p.ps[1].g.game.field.mapId = b.s.map; step = 2; }
  } });
  assert.ok(r.ok && step === 2, JSON.stringify(r.marks)); assert.ok(r.bots.every((b) => FD_HALLS.includes(b.s.map)));
}));
test('全員 切れて 長く たつ・サーバーが とちゅうで 止まる: 道の とちゅう・ボス・ゴール・終わりの 部屋の どこからでも、広間（門の 前）から。何も 変わらない', { timeout: 600000 }, async () => {
  for (const stop of ['play', 'boss', 'win', 'hall']) {
    let data = null, was = null, keep = null, ids = null;
    const cut = (p) => { was = p.bots.map((b) => clone(b.s.char)); keep = p.bots.map((b) => story(b.s.char)); ids = p.bots.map((b) => [b.name, b.s.charId]); p.world.saveNow({ urgent: true }); data = clone(p.world.data); };
    let live = null;
    await playSide({ n: 2, seed: 8, on: (k, p) => { live = p; if (stop === 'play' ? k === 1500 : p.run.st?.ph === stop) { cut(p); return false; } return true; } });
    if (!data) { assert.equal(stop, 'hall'); cut(live); }
    // サーバーが 止まって、新しく なった
    const world = fixedWorld(2, { data: clone(data) }), bots = [];
    for (const [i, [name, id]] of ids.entries()) {
      const b = new Bot(world, name); await b.login(); b.send({ t: 'play', id }); await b.settle(); bots.push(b);
      const h = was[i].soloPos || back; // 家族の 所へ よそから 来た 人は、元の 場所
      assert.deepEqual([b.s.map, b.s.x, b.s.y], [h.map, h.x, h.y], stop); assert.deepEqual(compareChar(was[i], b.s.char), [], stop); assert.ok(story(b.s.char) === keep[i], stop); assert.equal(b.s.char.gold, was[i].gold);
      const [x, y] = [Math.floor(b.s.x), Math.floor(b.s.y)]; assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, c]) => !isBlocked(MAPS[b.s.map], x + a, y + c, () => true)), '歩ける');
    }
    await tick(world, bots, 40); assert.ok(bots.every((b) => !isFdRunMap(b.s.map) && !b.s.busy));
    // サーバーは そのまま、全員 切れて 長く たった
    const w = live.world; for (const b of live.bots) { b.gone = true; w.disconnect(b.s, b.s.conn); } w.fdRuns.clear();
    const b = new Bot(w, ids[0][0]); await b.login(); b.send({ t: 'play', id: ids[0][1] }); await b.settle(); await tick(w, [b], 4);
    assert.ok([back.map, FD_LOBBY].includes(b.s.map), `${stop} ${b.s.map}`); assert.equal(story(b.s.char), keep[0]); assert.deepEqual(compareChar(was[0], b.s.char), []);
  }
});
test('2人が 同時に 扉を 押した 時: 先に えらんだ 人の 冒険が 始まり、あとから えらんでも やり直しに ならない', async () => withReady(true, async () => {
  const { world, bots } = await crew(9, 2), [A, B] = bots; markClear(A.s.char, FD_LIST[0], 1);
  for (const [b, x] of [[A, 9.2], [B, 9.8]]) world.placeSession(b.s, FD_LOBBY, R.x + x, R.y + 1.5, 'up', true);
  for (const b of bots) b.send({ t: 'interact', kind: 'tile', x: R.x + 9, y: R.y });
  const stay = B.flushQueue; B.flushQueue = () => {}; // B は まだ えらんで いない
  for (let i = 0; i < 40 && !world.fdRuns?.size; i++) await tick(world, bots); const run = [...world.fdRuns.values()][0]; assert.ok(SIDE_MAPS.includes(A.s.map)); assert.equal(run.ids.size, 2);
  const t0 = run.st; B.flushQueue = stay; await tick(world, bots, 120);
  assert.deepEqual([...world.fdRuns.values()], [run]); assert.equal(run.st, t0); assert.ok(bots.every((b) => SIDE_MAPS.includes(b.s.map) && !b.s.busy));
}));
test('古い 機械だけ 絵を 軽くする: 速い 機械は そのまま・軽くして 速く なれば そのまま・30コマの 機械（軽くしても 同じ）は 元に もどす', async () => {
  const { SideGame } = await import('../public/js/client/famact.js');
  const run = (msOf) => { const g = Object.assign(Object.create(SideGame.prototype), { q: 0, st: {}, lighten(q) { this.q = q; } }), l = []; let t = 1000; for (let i = 0; i < 3000; i++) { t += msOf(g.q, i); g.pace(t); if (l.at(-1) !== g.q) l.push(g.q); } return l; };
  assert.deepEqual(run(() => 16.7), [0]);
  assert.deepEqual(run((q) => [40, 34, 24, 18][q]), [0, 1, 2, 3]);
  assert.deepEqual(run((q) => [24, 17, 17, 17][q]), [0, 1]);
  assert.equal(run(() => 33.4).at(-1), 0); // 省エネ
  assert.deepEqual(run((q, i) => (i > 900 && i < 906 ? 200 : i === 1500 ? 900 : 16.7)), [0]); // 一しゅんの ひっかかり
});
test('よこ持ち: A・B ボタンの 下を「見えない 所」と 数える（自分・ボス・進む 先が 見える）。たて持ちと ボタンの ない 画面は 前と 同じ', async () => {
  const { SideGame } = await import('../public/js/client/famact.js'), { levelOf } = await import('../public/js/shared/data/famact.js'), L = levelOf(3), F = L.stages.at(-1), old = globalThis.document;
  const W = 760, u = 360 / 9.6, vw = W / u, box = { 'btn-a': [660, 738], 'btn-b': [582, 660] }; let shown = box;
  globalThis.document = { getElementById: (id) => { const q = shown[id]; return { getBoundingClientRect: () => (q ? { left: q[0], right: q[1], width: q[1] - q[0] } : { left: 0, right: 0, width: 0 }) }; } };
  const cam = (stage, x, face, o = {}) => Object.assign(Object.create(SideGame.prototype), { W, u, bo: o.boss ? { x: o.boss } : null, st: { L, stage, ph: o.boss ? 'boss' : 'play', b: { x, face, vx: 0 } } }).camX(vw, !!o.tall, 1000);
  try {
    const see = 582 / u, Z = L.stages[1];
    for (let x = F.x0 + 1; x < F.x1; x += 0.5) for (let X = F.x0 + 3; X < F.x1 - 2; X += 0.5) for (const f of [1, -1]) {
      const c = cam(4, x, f, { boss: X }); assert.ok(x - c > 0.4 && x - c < see - 0.4, `自分 ${x}`); if (Math.abs(x - X) < see - 5.2) assert.ok(X - c > 1.9 && X - c < see - 1.9, `ボス ${x} ${X}`);
    }
    const c = cam(1, Z.x0 + 60, 1); assert.ok(c + see - (Z.x0 + 60) > 9, '進む 先'); assert.ok(Z.x1 - cam(1, Z.x1 - 1, 1) <= see + 0.01, '扉');
    shown = { 'btn-a': [22, 100], 'btn-b': [100, 178] }; const l = cam(1, Z.x0 + 1, -1); assert.ok(Z.x0 + 1 - l > 178 / u, `左きき ${l} ${Z.x0}`);
    const plain = (x, f, lead) => Math.max(Z.x0, Math.min(Z.x1 - vw, x + f * lead - vw / 2));
    assert.ok(Math.abs(cam(1, Z.x0 + 60, 1, { tall: true }) - plain(Z.x0 + 60, 1, 1.1)) < 1e-9); shown = {}; assert.ok(Math.abs(cam(1, Z.x0 + 60, 1) - plain(Z.x0 + 60, 1, 2)) < 1e-9);
  } finally { if (old === undefined) delete globalThis.document; else globalThis.document = old; }
});
test('いちばん 速い タイム: ない 人・おかしな 値は 空の まま。速い 時だけ 書きかわり、札と クリアの 絵に 出る', async () => withReady(true, async () => {
  const d = side, c = { quests: { fdClr: 1 } };
  for (const v of [undefined, null, 5, 'a', [], {}, { side1: 'x' }, { side1: NaN }, { side1: -3 }, { side1: null }, { side1: Infinity }, { side1: {} }]) { const q = { quests: { fdBest: v } }; assert.equal(bestOf(q, d, 1), 0); assert.ok(markBest(q, d, 1, 61000)); assert.equal(bestOf(q, d, 1), 61); }
  assert.equal(bestOf({}, d, 1), 0); assert.equal(bestOf(null, d, 1), 0); assert.equal(bestOf({ quests: { fdBest: 'side1' } }, d, 1), 0);
  assert.ok(markBest(c, d, 1, 63400)); assert.ok(!markBest(c, d, 1, 63400)); assert.ok(!markBest(c, d, 1, 70000)); assert.ok(markBest(c, d, 1, 39000)); assert.ok(markBest(c, d, 2, 90000)); assert.ok(!markBest(c, d, 3, NaN));
  assert.deepEqual(c.quests, { fdClr: 1, fdBest: { side1: 39, side2: 90 } }); assert.equal(bestOf(c, FD_LIST[0], 1), 0); assert.equal(timeText(39), '0分39秒');
  const { world, bots } = await crew(21, 2), [A, B] = bots; markClear(A.s.char, FD_LIST[0], 1); for (const b of bots) world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true);
  const row = (t) => /"rows":\[\{[^}]*\}/.exec(t)?.[0]; assert.ok(!row(await press(world, bots, A, 9, 0, 3)).includes('best'));
  A.s.char.quests.fdBest = { side1: 30 };
  assert.ok(row(await press(world, bots, A, 9, 0, 3)).includes('"best":"0分30秒"')); assert.equal(world.fdRuns?.size || 0, 0);
  const run = startFdRun(world, bots.map((b) => b.s), 'side', 1); endFd(world, run, { ms: 39000 });
  const { sceneSnap } = await import('../public/js/shared/world/qv-scenes.js'); await tick(world, bots, 4);
  assert.deepEqual(sceneSnap(world, B.s).ph.bt, { [A.s.charId]: ['0分30秒', 0], [B.s.charId]: ['0分39秒', 1] }); assert.equal(sceneSnap(world, B.s).ph.time, '0分39秒');
  assert.deepEqual([bestOf(A.s.char, d, 1), bestOf(B.s.char, d, 1)], [30, 39]);
}));
