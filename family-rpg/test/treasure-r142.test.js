// 第142回 T: 宝の地図 … 地方に 散らばる・持って いた 地図を 移す・クリアした 地図を「残す／無くす」・階段の 色・前の セーブ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, isBlocked, tileAt } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { caveInfo, floorMapId, parseFloorId, clearedFlag, foundFlag, seed36, repairTreasureMaps, mergeTreasureMaps, TM_MAX } from '../public/js/shared/data/treasure.js';
import { TM_REGIONS, TM_REGION, tmOpenRegions } from '../public/js/shared/data/treasure-regions.js';
import { treasureHintLines, nearRura, howToGoLine, landmarks } from '../public/js/shared/data/treasure-hint.js';
import { grantTreasureMap, pickDigSpot, spreadTreasureMaps, removeTreasureMap, SPREAD_FLAG } from '../public/js/shared/world/treasure.js';
import { caveLeft } from '../public/js/shared/maps/treasure-cave.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { Bot, tickN } from './helpers.js';

const allFlags = Object.fromEntries(TM_REGIONS.map((r) => r.need).filter(Boolean).map((f) => [f, true]));
const recAt = (seed, map, extra = {}) => {
  const s = pickDigSpot(seed, map);
  return { id: seed36(seed), seed, lv: 3, map, x: s.x, y: s.y, found: false, cleared: false, ...extra };
};
async function hero(seed = 7, name = 'ソラ', world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false })) {
  const bot = new Bot(world, name);
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  for (const f of STORY_STEPS.slice(0, STORY_STEPS.indexOf('c1_clear') + 1)) c.flags[f] = true;
  c.flags.tm_intro = true;
  return { world, bot, c };
}
const put = (world, bot, map, x, y) => {
  world.placeSession(bot.s, map, x, y, 'down');
  Object.assign(bot, { map, x, y, seq: bot.s.posSeq });
};
const says = (bot) => bot.msgs.filter((m) => m.t === 'script').flatMap((m) => m.steps).filter((s) => s[0] === 'say').map((s) => s[2]).join('\n');

test('地方の 表: マップが あり、しるしの 1文字は かさならず、洞窟の ID が 往復で 同じ', () => {
  assert.equal(new Set(TM_REGIONS.map((r) => r.code)).size, TM_REGIONS.length);
  assert.equal(TM_REGION.overworld.code, 'o', '前の セーブの ID は そのまま');
  assert.equal(TM_REGION.sea.code, 's');
  for (const r of TM_REGIONS) {
    assert.ok(MAPS[r.map], r.map);
    const tm = recAt(4321, r.map);
    assert.deepEqual(parseFloorId(floorMapId(tm, 2)), { seed: 4321, lv: 3, spot: { map: r.map, x: tm.x, y: tm.y }, floor: 2 });
    assert.ok(MAPS[floorMapId(tm, 1)]?.tm, `${r.map} の 洞窟`);
  }
  assert.equal(parseFloorId('tm_abc_3_z10x10_1'), null, '知らない 地方');
});

test('ほる 場所: どの 地方でも、歩ける 地面・下の マスに 出られる・入り口や 人から はなれて いる', () => {
  for (const r of TM_REGIONS) {
    const m = MAPS[r.map];
    const seen = new Set();
    for (let i = 0; i < 300; i++) {
      const s = pickDigSpot(i * 7919 + 13, r.map, [], (f) => f === r.need);
      assert.ok(s, `${r.map} に ほれる 所が ある`);
      seen.add(`${s.x},${s.y}`);
      assert.ok(r.ground.includes(tileAt(m, s.x, s.y)));
      assert.ok(!isBlocked(m, s.x, s.y + 1, (f) => f === r.need), `${r.map} ${s.x},${s.y} の 下`);
      assert.ok(!TILE_INFO[tileAt(m, s.x, s.y + 1)]?.sail || r.map === 'sea');
      assert.ok(!m.warps.some((w) => Math.abs(w.x - s.x) <= 4 && Math.abs(w.y - s.y) <= 4), `${r.map} ${s.x},${s.y} 出入り口`);
      assert.ok(!m.gates.some((g) => !g.tm && g.x === s.x && g.y === s.y), `${r.map} ${s.x},${s.y} しかけ`);
    }
    assert.ok(seen.size >= 12, `${r.map} ${seen.size}か所`);
  }
});

test('とざされて いる 道の 先は えらばない（シロガネ・コガネ）', () => {
  // シロガネ: まだ 雪の かべ（c3_mammoth）の 東へは 行けない
  const has0 = (f) => f === 'c3_start', has1 = (f) => /^c3_/.test(f);
  const xs = (has) => Math.max(...Array.from({ length: 400 }, (_, i) => pickDigSpot(i * 31 + 5, 'north', [], has).x));
  assert.ok(xs(has0) < xs(has1) + 1);
  for (let i = 0; i < 400; i++) {
    const s = pickDigSpot(i * 31 + 5, 'south', [], (f) => f === 'c4_start');
    assert.ok(s.y < 60, `砂嵐の かべの 南は まだ（${s.x},${s.y}）`);
  }
});

test('ヒント: 新しい 地方でも 目じるしと 地面が 言える・先の 場所の 名前は 出さない・近い ルーラ', () => {
  for (const r of TM_REGIONS) {
    const tm = recAt(99, r.map);
    const l = treasureHintLines(tm).join('');
    assert.ok(l.startsWith(`${MAPS[r.map].name}の地図。`), l);
    assert.ok(!/地面に、宝/.test(l), `${r.map} の 地面の 名前: ${l}`);
    const names = landmarks(r.map).map((o) => o.name);
    assert.equal(new Set(names).size, names.length, `${r.map} の 目じるしが 重ならない`);
    assert.ok(!names.some((n) => /影の城|根の国|空中要塞|地下迷宮|砂にうもれた船|海底神殿/.test(n)), names.join('・'));
  }
  const c = { visited: { town: true, village: true, port: true, dragon_village: true, duna: true }, flags: {} };
  assert.equal(nearRura({ map: 'overworld', x: 40, y: 30 }, c).name, 'ルミナの町');
  assert.equal(nearRura({ map: 'north', x: 64, y: 90 }, c).name, '竜守りの村');
  assert.equal(nearRura({ map: 'sand_sea', x: 20, y: 20 }, c).name, '砂の港ドゥナ');
  assert.equal(nearRura({ map: 'c13a_road', x: 20, y: 20 }, c), null, '行った ことの ない 町は 出さない');
  assert.equal(nearRura({ map: 'c13a_road', x: 4, y: 16 }, { visited: {}, flags: { c12c_mio: true, c13a_start: true } }).name, 'アクアリア');
  assert.match(howToGoLine({ map: 'overworld_past', x: 40, y: 30 }, { visited: { p_hamlet: true }, flags: {} }, 'overworld'), /時の砂時計.*「.*」が近い/);
  assert.equal(howToGoLine({ map: 'north', x: 64, y: 90 }, c, 'north'), '');
});

test('新しい 地図: 行ける 地方だけ・かたよらない', async () => {
  const { world, c } = await hero(3);
  for (let i = 0; i < 20; i++) assert.equal(grantTreasureMap(world, c, { lv: 2 }).map, 'overworld', '船の 前は ミドリナ地方だけ');
  c.treasureMaps = [];
  Object.assign(c.flags, allFlags);
  for (let i = 0; i < TM_MAX; i++) assert.ok(grantTreasureMap(world, c, { lv: 2 }));
  const n = {};
  for (const t of c.treasureMaps) n[t.map] = (n[t.map] || 0) + 1;
  assert.equal(Object.keys(n).length, TM_REGIONS.length, `どの 地方にも（${JSON.stringify(n)}）`);
  assert.ok(Math.max(...Object.values(n)) <= 12, JSON.stringify(n));
  assert.equal(grantTreasureMap(world, { ...c, treasureMaps: [] }, { lv: 1, map: 'overworld', plain: true }).map, 'overworld');
});

test('持って いる 地図: ミドリナに 4まい 以上なら 3まいを のこして 移す（1回だけ・見つけた 地図は そのまま・知らせ 1回）', async () => {
  const { world, bot, c } = await hero(5);
  const list = Array.from({ length: 8 }, (_, i) => recAt(1000 + i, 'overworld'));
  Object.assign(list[0], { found: true });
  Object.assign(list[1], { found: true, cleared: true });
  c.treasureMaps = list;
  c.chests[`tm_${seed36(1007)}_1_0`] = true; // 手伝った 時の 宝箱の きろく
  bot.send({ t: 'quit' });
  const before = JSON.parse(JSON.stringify(list));
  // まだ ほかの 地方へ 行けない → 動かさない・あとで
  bot.send({ t: 'play', id: c.id });
  assert.deepEqual(c.treasureMaps, before);
  assert.ok(!c.flags[SPREAD_FLAG]);
  bot.send({ t: 'quit' });
  Object.assign(c.flags, { c2_ship: true, c3_start: true });
  bot.msgs.length = 0;
  bot.send({ t: 'play', id: c.id });
  const home = c.treasureMaps.filter((t) => !t.found && t.map === 'overworld');
  assert.equal(home.length, 3);
  assert.deepEqual(home.map((t) => t.seed), [1002, 1003, 1004], '前からの 3まいは そのまま');
  assert.deepEqual(c.treasureMaps.slice(0, 5), before.slice(0, 5));
  for (const t of c.treasureMaps.slice(5)) {
    assert.ok(['sea', 'north'].includes(t.map) && t.moved);
    assert.equal(t.id, seed36(t.seed));
  }
  assert.ok(c.chests[`tm_${seed36(1007)}_1_0`], '宝箱の きろくは そのまま');
  await tickN(world, 3);
  await bot.settle();
  assert.match(says(bot), /3まいの場所が、ほかの地方に移った/);
  assert.equal(c.tmNote, undefined);
  // 2回目は 何も しない
  const after = JSON.stringify(c.treasureMaps);
  for (let i = 0; i < 3; i++) c.treasureMaps.push(recAt(2000 + i, 'overworld'));
  bot.send({ t: 'quit' });
  bot.msgs.length = 0;
  bot.send({ t: 'play', id: c.id });
  await tickN(world, 3);
  assert.equal(JSON.stringify(c.treasureMaps.slice(0, 8)), after);
  assert.doesNotMatch(says(bot), /移った/);
});

test('移す とき: 同じ 地図を 持つ 家族は 同じ 場所へ・だれかが 見つけた 地図と 中に いる 洞窟は 動かさない', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(9), rateLimit: false });
  const mk = (id, seeds, flags) => (world.data.characters[id] = { id, name: id, flags, chests: {}, treasureMaps: seeds.map((s) => recAt(s, 'overworld')) });
  const seeds = [11, 12, 13, 14, 15, 16, 17];
  const a = mk('a', seeds, { ...allFlags });
  const b = mk('b', [15, 16, 17, 99], { c2_ship: true });
  b.treasureMaps[0].found = true; // 15 は もう ほった
  const d = mk('d', [14], { ...allFlags });
  d.pos = { map: floorMapId(d.treasureMaps[0], 1), x: 3, y: 3 }; // 14 の 洞窟の 中で 終わった
  assert.equal(spreadTreasureMaps(world, a), 4);
  const of = (c, s) => c.treasureMaps.find((t) => t.seed === s);
  for (const s of [16, 17]) {
    assert.equal(of(a, s).map, 'sea', '2人とも 行ける 地方');
    assert.deepEqual([of(a, s).map, of(a, s).x, of(a, s).y], [of(b, s).map, of(b, s).x, of(b, s).y]);
  }
  assert.equal(of(a, 15).map, 'overworld');
  assert.equal(of(a, 14).map, 'overworld');
  assert.deepEqual(of(b, 15), { ...recAt(15, 'overworld'), found: true });
  assert.equal(b.tmNote.sea, 2, '相手にも 知らせる');
  // あとから 相手が 入っても、同じ 場所の まま
  const pos = JSON.stringify(a.treasureMaps);
  spreadTreasureMaps(world, b);
  assert.equal(JSON.stringify(a.treasureMaps), pos);
});

// クリア済みの 洞窟の 1階に いる
async function inCleared(seed = 21) {
  const { world, bot, c } = await hero(seed);
  const tm = recAt(777, 'overworld', { found: true, cleared: true });
  c.treasureMaps = [tm];
  c.flags[clearedFlag(tm.seed)] = c.flags[foundFlag(tm.seed)] = true;
  const f1 = MAPS[floorMapId(tm, 1)];
  put(world, bot, f1.id, f1.tm.arrive.x, f1.tm.arrive.y);
  return { world, bot, c, tm: c.treasureMaps[0], f1 };
}

test('クリアした 洞窟から 出る（階段・羽・糸）と しるし（ask）→「残す」は もう 聞かない', async () => {
  for (const how of ['stairs', 'wing', 'thread']) {
    const { world, bot, c, f1 } = await inCleared();
    const tm = c.treasureMaps[0];
    assert.ok(!tm.ask);
    if (how === 'stairs') {
      const ex = f1.triggers.find((t) => t.script === 'tm_exit');
      await bot.walkTo(ex.x, ex.y);
      await bot.settle();
    } else {
      const id = how === 'wing' ? 'return_wing' : 'guide_thread';
      c.visited.town = true;
      c.items.push({ id, n: 1 });
      bot.send({ t: 'menu', action: 'useItem', id, place: 'town' });
    }
    assert.ok(!MAPS[bot.s.map].tm, how);
    assert.equal(tm.ask, true, how);
    // 書いて 読んでも のこる
    const up = upgradeSave(JSON.parse(JSON.stringify(world.data))).data.characters[c.id];
    assert.equal(up.treasureMaps[0].ask, true);
    bot.send({ t: 'menu', action: 'tmap', op: 'keep', id: tm.id });
    assert.ok(tm.keep && !tm.ask);
    assert.ok(bot.msgs.filter((m) => m.t === 'menuRes').pop().ok);
    put(world, bot, f1.id, f1.tm.arrive.x, f1.tm.arrive.y);
    put(world, bot, 'overworld', tm.x + 0.5, tm.y + 1.5);
    assert.ok(!tm.ask, '二度と 聞かない');
    const k = { treasureMaps: JSON.parse(JSON.stringify(c.treasureMaps)) };
    repairTreasureMaps(k);
    assert.equal(k.treasureMaps[0].keep, true);
  }
});

test('主を まだ たおして いない 洞窟では 聞かない・「残す」も できない', async () => {
  const { world, bot, c, tm, f1 } = await inCleared(22);
  tm.cleared = false;
  delete c.flags[clearedFlag(tm.seed)];
  put(world, bot, 'overworld', tm.x + 0.5, tm.y + 1.5);
  assert.ok(!tm.ask);
  bot.send({ t: 'menu', action: 'tmap', op: 'keep', id: tm.id });
  assert.ok(!tm.keep);
  assert.ok(f1);
});

test('「無くす」: のこりの 宝箱を 数える・地図と 宝箱の きろくが 消える・洞窟には もう 入れない', async () => {
  const { world, bot, c, tm } = await inCleared(23);
  const info = caveInfo(tm.seed, tm.lv);
  const all = Array.from({ length: info.floors }, (_, i) => MAPS[floorMapId(tm, i + 1)].chests).flat();
  assert.deepEqual(caveLeft(c.chests, tm), { chests: all.length - 1, eggs: 1 });
  for (const ch of all) c.chests[ch.id] = true;
  assert.deepEqual(caveLeft(c.chests, tm), { chests: 0, eggs: 0 });
  bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
  assert.equal(c.treasureMaps.length, 1, '中に いる 間は 無くせない');
  put(world, bot, 'overworld', tm.x + 0.5, tm.y + 1.5);
  bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
  assert.equal(c.treasureMaps.length, 0);
  assert.ok(!Object.keys(c.chests).some((k) => k.startsWith('tm_')));
  await bot.examine(tm.x, tm.y);
  assert.equal(bot.s.map, 'overworld');
});

test('抜け道なし: 家族が 同じ 地図を 持つ・洞窟の 中に 家族が いる ときは、無くしても 宝箱の きろくが のこる', async () => {
  const world = new GameWorld({ offline: false, rng: makeRng(31), checkPassword: () => true, rateLimit: false });
  const A = await hero(31, 'パパ', world), B = await hero(31, 'ユイ', world);
  const tm = recAt(888, 'overworld', { found: true, cleared: true });
  const f1 = MAPS[floorMapId(tm, 1)];
  const id = f1.chests[0].id;
  for (const x of [A, B]) {
    x.c.treasureMaps = [JSON.parse(JSON.stringify(tm))];
    x.c.flags[clearedFlag(tm.seed)] = true;
    x.c.chests[id] = true;
    put(world, x.bot, 'overworld', tm.x + 0.5, tm.y + 1.5);
  }
  B.bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
  assert.equal(B.c.treasureMaps.length, 0);
  assert.ok(B.c.chests[id], 'パパの 洞窟で もう 1回 開けられない');
  // パパの 洞窟の 中に ユイが いる 間に パパが 無くす: 主が また あらわれない・宝箱も のこる
  put(world, B.bot, f1.id, f1.tm.arrive.x, f1.tm.arrive.y);
  A.bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
  assert.equal(A.c.treasureMaps.length, 0);
  assert.ok(A.c.flags[clearedFlag(tm.seed)] && A.c.chests[id]);
  // 誰も 持たず、中にも いない → 消える
  put(world, B.bot, 'overworld', tm.x + 0.5, tm.y + 1.5);
  A.c.treasureMaps = [JSON.parse(JSON.stringify(tm))];
  removeTreasureMap(A.c, tm.id, world);
  assert.ok(!A.c.chests[id]);
});

test('家族と 入って いた とき: 同じ 地図を 持つ 人 それぞれに しるし・持って いない 人には つかない', async () => {
  const world = new GameWorld({ offline: false, rng: makeRng(32), checkPassword: () => true, rateLimit: false });
  const A = await hero(32, 'パパ', world), B = await hero(32, 'ユイ', world), C = await hero(32, 'ケン', world);
  const tm = recAt(889, 'overworld', { found: true, cleared: true });
  const f1 = MAPS[floorMapId(tm, 1)];
  A.c.treasureMaps = [{ ...tm }];
  B.c.treasureMaps = [{ ...tm }];
  C.c.treasureMaps = [recAt(890, 'overworld')];
  for (const x of [A, B, C]) { put(world, x.bot, f1.id, f1.tm.arrive.x, f1.tm.arrive.y); put(world, x.bot, 'overworld', tm.x + 0.5, tm.y + 1.5); }
  assert.ok(A.c.treasureMaps[0].ask && B.c.treasureMaps[0].ask && !C.c.treasureMaps[0].ask);
  A.bot.send({ t: 'menu', action: 'tmap', op: 'keep', id: tm.id });
  assert.ok(B.c.treasureMaps[0].ask, '1人の 返事は ほかの 人に かかわらない');
});

test('手伝う人が まだ 行けない 地方でも、リーダーと いっしょに 入って 出られる・パーティーが おわると 自分の 場所へ', async () => {
  const world = new GameWorld({ offline: false, rng: makeRng(33), checkPassword: () => true, rateLimit: false });
  const A = await hero(33, 'パパ', world), B = await hero(33, 'ユイ', world);
  Object.assign(A.c.flags, allFlags);
  const tm = recAt(891, 'c7i_snow');
  A.c.treasureMaps = [tm];
  A.bot.send({ t: 'party', action: 'invite', sid: B.bot.s.id });
  B.bot.send({ t: 'party', action: 'accept' });
  const home = [B.c.soloPos.map, B.c.soloPos.x, B.c.soloPos.y];
  put(world, A.bot, 'c7i_snow', tm.x + 0.5, tm.y + 1.5);
  put(world, B.bot, 'c7i_snow', tm.x + 0.5, tm.y + 1.5);
  B.bot.s.follow = true;
  await A.bot.examine(tm.x, tm.y);
  assert.equal(A.bot.s.map, floorMapId(tm, 1));
  assert.equal(B.bot.s.map, floorMapId(tm, 1), 'いっしょに 入る');
  B.bot.send({ t: 'party', action: 'leave' });
  await tickN(world, 3);
  assert.deepEqual([B.bot.s.map, B.bot.s.x, B.bot.s.y], home, '自分の 冒険の 場所へ');
  assert.equal(grantTreasureMap(world, B.c, { lv: 3 }).map, 'overworld', '手伝った 人が もらう 地図は、自分が 行ける 地方');
});

test('ダイゴ: クリアした 地図を まとめて 整理（いいえ → そのまま／宝箱の ある 地図は のこす／全部）', async () => {
  const { world, bot, c } = await hero(41);
  const n = MAPS.overworld.npcById.tm_hunter;
  const done = [recAt(51, 'overworld', { found: true, cleared: true }), recAt(52, 'sea', { found: true, cleared: true, keep: true })];
  const open = recAt(53, 'overworld');
  const reset = () => { c.treasureMaps = JSON.parse(JSON.stringify([...done, open])); };
  const talk = async (...picks) => {
    put(world, bot, 'overworld', n.x + 0.5, n.y + 1.5);
    const list = [...picks];
    Object.defineProperty(bot, 'choice', { get: () => list.shift() ?? 0, set() {}, configurable: true });
    bot.msgs.length = 0;
    await bot.talk('tm_hunter');
    await bot.settle();
  };
  reset();
  for (const ch of Array.from({ length: caveInfo(51, 3).floors }, (_, i) => MAPS[floorMapId(done[0], i + 1)].chests).flat()) c.chests[ch.id] = true;
  await talk(1, 2);
  assert.equal(c.treasureMaps.length, 3, 'いいえ');
  assert.match(says(bot), /クリアした地図は、2まいじゃな。\nそのうち1まいは、宝箱が残っておるぞ/);
  await talk(1, 0);
  assert.deepEqual(c.treasureMaps.map((t) => t.seed), [52, 53], '宝箱を 開け終えた 地図だけ');
  await talk(1, 0);
  assert.deepEqual(c.treasureMaps.map((t) => t.seed), [53], '全部');
  await talk(1);
  assert.deepEqual(c.treasureMaps.map((t) => t.seed), [53], 'クリアした 地図が なければ 聞かない・まだの 地図は 消えない');
});

test('前の セーブ: 第4章の ころの 本物の 形の セーブに 前の 地図を 入れて 読みこんでも、地図・宝箱・場所が そのまま', async () => {
  const base = JSON.parse(fs.readFileSync(new URL('./fixtures/typical-ch4-seed41.json', import.meta.url)));
  const ch = base.characters ? Object.values(base.characters)[0] : base.char || base;
  const maps = [recAt(61, 'overworld', { found: true, cleared: true, at: 5 }), recAt(62, 'sea', { found: true, known: true }), recAt(63, 'overworld')];
  const old = { ...ch, id: 'old', treasureMaps: JSON.parse(JSON.stringify(maps)), flags: { ...ch.flags, [clearedFlag(61)]: true, [foundFlag(61)]: true, [foundFlag(62)]: true } };
  old.chests = { ...old.chests, [`tm_${seed36(61)}_1_0`]: true };
  const f = MAPS[`tm_${seed36(62)}_3_s${maps[1].x}x${maps[1].y}_1`];
  old.pos = { map: f.id, x: f.tm.arrive.x, y: f.tm.arrive.y, dir: 'down' };
  delete old.soloPos;
  const { data } = upgradeSave({ characters: { old } });
  const world = new GameWorld({ offline: true, rng: makeRng(1), rateLimit: false, data });
  const bot = new Bot(world, old.name);
  await bot.login();
  bot.send({ t: 'play', id: 'old' });
  const c = world.data.characters.old;
  assert.deepEqual(c.treasureMaps, maps, '3まいまでは 動かさない');
  assert.equal(bot.s.map, f.id, '今 入って いる 洞窟から');
  assert.ok(c.chests[`tm_${seed36(61)}_1_0`] && c.flags[clearedFlag(61)]);
});

test('スマホと 家族サーバーの 合わせ: 片方だけ 移した → 移した 場所・片方で ほって いたら ほった 場所・残すは のこる', () => {
  const b = recAt(71, 'overworld');
  const mv = { ...recAt(71, 'sea'), moved: true };
  const at = (r) => [r.map, r.x, r.y];
  assert.deepEqual(at(mergeTreasureMaps([b], [b], [mv])[0]), at(mv));
  assert.deepEqual(at(mergeTreasureMaps([b], [mv], [b])[0]), at(mv));
  const dug = mergeTreasureMaps([b], [mv], [{ ...b, found: true }])[0];
  assert.deepEqual(at(dug), at(b));
  assert.ok(dug.found);
  const cl = { ...b, found: true, cleared: true, ask: true };
  const k = mergeTreasureMaps([cl], [cl], [{ ...cl, ask: undefined, keep: true }])[0];
  assert.ok(k.keep && !k.ask);
});

test('画面: フィールドの 階段は まだ＝金色・クリア＝青い 灰色（別の 絵）で、どの 地方にも 出る', async () => {
  const { syncTreasureGates } = await import('../public/js/client/ui/treasure.js');
  const { paintTile, hasTileArt } = await import('../public/js/client/render/tiles.js');
  const a = recAt(81, 'north', { found: true }), b = recAt(82, 'c13a_road', { found: true, cleared: true });
  const game = { me: { treasureMaps: [a, b, recAt(83, 'south')] } };
  const gates = (id) => MAPS[id].gates.filter((g) => g.tm);
  syncTreasureGates(game);
  assert.deepEqual(gates('north').map((g) => g.open), [T.TM_STAIRS_NEW]);
  assert.deepEqual(gates('c13a_road').map((g) => g.open), [T.TM_STAIRS_DONE]);
  assert.equal(gates('south').length, 0);
  a.cleared = true;
  syncTreasureGates(game);
  assert.deepEqual(gates('north').map((g) => g.open), [T.TM_STAIRS_DONE], 'クリアしたら 色が かわる');
  game.me = { treasureMaps: [] };
  syncTreasureGates(game);
  assert.equal(gates('north').length + gates('c13a_road').length, 0, '無くした 地図の 階段は 消える');
  assert.ok(hasTileArt(T.TM_STAIRS_NEW) && hasTileArt(T.TM_STAIRS_DONE));
  assert.notDeepEqual(paintTile(T.TM_STAIRS_NEW), paintTile(T.TM_STAIRS_DONE));
  assert.ok(tmOpenRegions({}).length === 1);
});
