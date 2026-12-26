// 宝の地図 × 家族: 手伝って いる 人の 画面にも、リーダーの 見つけた 洞窟の 階段が 出て、入れる（前は 自分の 地図の 階段だけ 出て いた）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { TM_MAX, caveInfo, floorMapId, foundFlag, clearedFlag, seed36 } from '../public/js/shared/data/treasure.js';
import { pickDigSpot, normalizeTreasure } from '../public/js/shared/world/treasure.js';
import { treasureCavesOf } from '../public/js/shared/world/party.js';
import { canCall } from '../public/js/shared/world/travel.js';
import { FLUTE_ID } from '../public/js/shared/data/sky.js';
import { treasureCaves, updateTreasureAsk } from '../public/js/client/ui/treasure.js';
import { SkyClient } from '../public/js/client/sky.js';
import { Bot, tickN } from './helpers.js';

const rec = (seed, extra = {}, map = 'overworld') => { const s = pickDigSpot(seed, map); return { id: seed36(seed), seed, lv: 1, map, x: s.x, y: s.y, found: true, cleared: false, ...extra }; };
const put = (world, b, map, x, y) => { world.placeSession(b.s, map, x, y, 'down'); Object.assign(b, { map, x, y, seq: b.s.posSeq }); };
async function family(seed, names = ['ソラ', 'ハナ']) {
  const world = new GameWorld({ offline: false, rng: makeRng(seed), checkPassword: () => true, rateLimit: false }), out = [];
  for (const n of names) {
    const b = new Bot(world, n);
    await b.login('x'); await b.createAndPlay('warrior'); await b.settle();
    for (const f of STORY_STEPS.slice(0, STORY_STEPS.indexOf('c1_clear') + 1)) b.s.char.flags[f] = true;
    b.s.char.flags.tm_intro = true;
    out.push(b);
  }
  return { world, P: out };
}
const join = (a, b) => { a.send({ t: 'party', action: 'invite', sid: b.s.id }); b.send({ t: 'party', action: 'accept' }); };
const own = (b, l) => { b.s.char.treasureMaps = l; for (const t of l) if (t.found) b.s.char.flags[foundFlag(t.seed)] = true; };
// 届いた 知らせだけから 作る 画面（client/game.js の party・self と 同じ）
function screen(b) {
  const party = b.msgs.filter((m) => m.t === 'party').pop()?.party, me = b.msgs.filter((m) => m.t === 'self').pop()?.char || b.s.char;
  return { sid: b.s.id, party, me, worldCaves: party?.worldCaves || null, worldFlagSet: new Set(party?.worldFlags || []), state: 'none', field: { map: MAPS[b.s.map], mapId: b.s.map },
    visitingLeader() { return party && party.members.length > 1 && party.leader !== b.s.id ? party.members.find((m) => m.sid === party.leader) : null; } };
}
const seen = (b) => treasureCaves(screen(b)).map((t) => `${seed36(t.seed)}${t.cleared ? '*' : ''}`).sort();
const ids = (...l) => l.map((t) => `${t.id}${t.cleared ? '*' : ''}`).sort();

test('入る・リーダーが ほる・手伝う 人が ほる・クリア・捨てる・リーダー交代・ぬける: 階段が すぐ 合う', async () => {
  const { world, P: [a, b] } = await family(61);
  const A1 = rec(11), A2 = rec(12, { found: false }), A3 = rec(13, { found: false }), B1 = rec(21, { cleared: true });
  own(a, [A1, A2, A3]); own(b, [B1]);
  world.sendSelf(a.s); world.sendSelf(b.s);
  assert.deepEqual(seen(b), ids(B1), '1人の 時は 自分の');
  join(a, b); await tickN(world, 2);
  assert.deepEqual(seen(b), ids(A1), '手伝いの 間は リーダーの だけ');
  assert.deepEqual(seen(a), ids(A1));
  assert.ok(screen(b).worldFlagSet.has(foundFlag(A1.seed)), 'しるしは リーダーの 世界の 旗');
  // 画面の 階段（同じ マップに いる まま かわる）
  const gates = () => MAPS.overworld.gates.filter((g) => g.tm).map((g) => [g.x, g.y, g.open]);
  updateTreasureAsk(screen(b));
  assert.deepEqual(gates(), [[A1.x, A1.y, T.TM_STAIRS_NEW]]);
  // リーダーが ほる
  put(world, a, 'overworld', A2.x + 0.5, A2.y + 1.5); a.s.follow = b.s.follow = false;
  await a.examine(A2.x, A2.y);
  assert.deepEqual(seen(b), ids(A1, A2)); assert.deepEqual(seen(a), ids(A1, A2));
  // 手伝う 人が ほる → リーダーの 画面にも
  put(world, b, 'overworld', A3.x + 0.5, A3.y + 1.5);
  await b.examine(A3.x, A3.y);
  assert.equal(b.s.map, floorMapId(A3, 1)); assert.ok(A3.found);
  assert.deepEqual(seen(a), ids(A1, A2, A3), 'リーダーの 画面'); assert.deepEqual(seen(b), ids(A1, A2, A3));
  // クリア（色）
  A1.cleared = true; world.sendSelf(a.s);
  assert.deepEqual(seen(b), ids(A1, A2, A3)); updateTreasureAsk(screen(b));
  assert.deepEqual(gates().find((g) => g[0] === A1.x && g[1] === A1.y)[2], T.TM_STAIRS_DONE);
  // 捨てる
  put(world, a, 'overworld', A1.x + 0.5, A1.y + 1.5); put(world, b, 'overworld', A1.x + 0.5, A1.y + 0.5);
  a.send({ t: 'menu', action: 'tmap', op: 'discard', id: A1.id });
  assert.deepEqual(seen(b), ids(A2, A3)); updateTreasureAsk(screen(b)); assert.equal(gates().length, 2, '消える');
  // かわらない 時は 送り直さない
  const n = b.msgs.filter((m) => m.t === 'party').length; world.sendSelf(a.s); world.sendSelf(a.s);
  assert.equal(b.msgs.filter((m) => m.t === 'party').length, n);
  // リーダー交代
  a.send({ t: 'party', action: 'leader', sid: b.s.id });
  assert.deepEqual(seen(a), ids(B1)); assert.deepEqual(seen(b), ids(B1));
  a.send({ t: 'party', action: 'leader', sid: b.s.id }); // リーダーで ない 人は 変えられない
  a.send({ t: 'party', action: 'leave' }); await tickN(world, 2);
  assert.deepEqual(seen(a), ids(A2, A3), 'ぬけたら 自分の'); assert.deepEqual(seen(b), ids(B1));
  // 階段の マスは 立てる・歩ける（埋まらない）
  assert.ok(!TILE_INFO[T.TM_STAIRS_NEW].solid && !TILE_INFO[T.TM_STAIRS_DONE].solid);
});

test('外に 残った 人が 後から 1人で 入って 合流・切れて もどる・外へ 出る・また 入る', async () => {
  const { world, P: [a, b] } = await family(62);
  const tm = rec(31); own(a, [tm]); join(a, b); await tickN(world, 2);
  a.s.follow = b.s.follow = false;
  put(world, a, 'overworld', tm.x + 0.5, tm.y + 1.5); put(world, b, 'overworld', tm.x + 0.5, tm.y + 1.5);
  a.choice = b.choice = 0;
  await a.examine(tm.x, tm.y);
  assert.equal(a.s.map, floorMapId(tm, 1)); assert.equal(b.s.map, 'overworld', '自動追跡 オフは 外に 残る');
  assert.deepEqual(seen(b), ids(tm));
  await b.examine(tm.x, tm.y);
  assert.equal(b.s.map, a.s.map, '合流'); assert.equal(world.hostOf(b.s), a.s);
  // 切れて もどる（同じ 洞窟・まだ 手伝い）
  world.disconnect(b.s, b.conn); await tickN(world, 5);
  const c = new Bot(world, 'ハナ'); await c.login('x'); c.send({ t: 'play', id: b.s.char.id }); await c.settle();
  assert.equal(c.s.map, floorMapId(tm, 1)); assert.equal(world.hostOf(c.s), a.s);
  assert.deepEqual(c.msgs.filter((m) => m.t === 'enter').pop().party.worldCaves, { overworld: [[tm.x, tm.y, tm.id]] });
  // 外へ → また 入る
  put(world, c, 'overworld', tm.x + 0.5, tm.y + 1.5); c.choice = 0;
  await c.examine(tm.x, tm.y); assert.equal(c.s.map, floorMapId(tm, 1));
});

test('主: リーダーが 外に いる 間は 始まらず、わけを 知らせる。来たら 一緒に 戦い、階段の 色が 変わる・同じ 地図を 持つ 人には 見つけた しるしも', { timeout: 120000 }, async () => {
  const { world, P: [a, b] } = await family(63);
  const tm = rec(41), mine = { ...tm, found: false };
  own(a, [tm]); own(b, [mine]); join(a, b); await tickN(world, 2);
  a.s.follow = b.s.follow = false;
  Object.assign(b.s.char, { level: 60, hp: 9999 });
  const last = MAPS[floorMapId(tm, caveInfo(tm.seed, tm.lv).floors)], boss = last.npcById.tm_boss;
  put(world, a, 'overworld', tm.x + 0.5, tm.y + 1.5); put(world, b, last.id, boss.x + 0.5, boss.y + 2.5);
  b.msgs.length = 0;
  b.send({ t: 'interact', kind: 'npc', id: 'tm_boss' }); await tickN(world, 5); await b.settle();
  assert.equal(world.battles.size, 0); assert.ok(b.msgs.some((m) => m.t === 'toast' && /リーダーのソラと一緒に/.test(m.text)));
  put(world, a, last.id, boss.x + 1.5, boss.y + 2.5);
  b.send({ t: 'interact', kind: 'npc', id: 'tm_boss' });
  for (let i = 0; i < 400 && !world.battles.size; i++) { a.flushQueue(); b.flushQueue(); await tickN(world, 1); }
  const ctx = [...world.battles.values()][0]; assert.ok(ctx, '戦いが 始まる');
  for (const x of ctx.battle.enemies) x.hp = 1;
  for (let i = 0; i < 20; i++) { await a.settle(); await b.settle(); }
  assert.ok(a.s.char.flags[clearedFlag(tm.seed)]);
  assert.ok(tm.cleared, 'リーダーの 地図が クリア');
  assert.ok(mine.cleared && b.s.char.flags[foundFlag(tm.seed)], '自分の 地図も（ぬけた 後の 自分の 階段）');
  assert.ok(seen(b).includes(`${tm.id}*`), '手伝う 人の 階段の 色');
  // 前の セーブ: しるしが ない「発見」の 地図
  const old = { flags: {}, treasureMaps: [rec(42)] }; normalizeTreasure(old); assert.ok(old.flags[foundFlag(42)]);
});

test('送る 量: 地図が 99まいでも 小さい・1人の 時は 送らない', async () => {
  const list = Array.from({ length: TM_MAX }, (_, i) => rec(1e9 + i * 7919, { cleared: i % 2 === 0 }));
  const size = JSON.stringify(treasureCavesOf({ treasureMaps: list })).length;
  assert.ok(size < 2600, `${size}`);
  const { world, P: [a] } = await family(64, ['ソラ']);
  own(a, list); world.sendParty(world.parties.get(a.s.partyId));
  assert.equal(a.msgs.filter((m) => m.t === 'party').pop().party.worldCaves, undefined);
});

test('同じ 形の 見落とし: 笛を 持って いない 人も、リーダーが 持って いれば「大鳥」の ボタンが 出る（サーバーは 前から 呼べる）', async () => {
  const { world, P: [a, b] } = await family(65);
  Object.assign(a.s.char.flags, { c2_clear: true, sky_flute: true }); (a.s.char.keyItems ||= []).push(FLUTE_ID);
  const has = (x) => Object.getOwnPropertyDescriptor(SkyClient.prototype, 'hasFlute').get.call({ game: screen(x) });
  world.sendSelf(b.s); assert.ok(!has(b));
  join(a, b); await tickN(world, 2);
  const g = pickDigSpot(5, 'overworld'); put(world, b, 'overworld', g.x + 0.5, g.y + 0.5);
  assert.ok(canCall(world, b.s).ok); assert.ok(has(b));
  b.send({ t: 'party', action: 'leave' }); assert.ok(!has(b));
});
