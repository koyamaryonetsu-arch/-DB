// 「仲間に するか」の 窓: ほかの 窓の 裏に 出さない・出して いる 人を 家族の 場面から 置いて いかない
//   world/recruit-share.js（checkBefriendWait）・world/ask-free.js（askLetGo・handsFree）・client/calm.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS } from '../public/js/shared/maps/index.js';
import { FD_LOBBY, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { inPrep } from '../public/js/shared/world/fd-kit.js';
import { queueBefriendWait, befriendWaitList, checkBefriendWait } from '../public/js/shared/world/recruit-share.js';
import { askLetGo, handsFree } from '../public/js/shared/world/ask-free.js';
import { glassCompanions } from '../public/js/shared/world/time-glass.js';
import { STAR_ITEM } from '../public/js/shared/world/star-sight.js';
import { BOOKMARK } from '../public/js/shared/data/story-ch6c.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { ownerState } from '../public/js/shared/world/owner-state.js';
import { calmAsk, calmNow } from '../public/js/client/calm.js';
import { crew, tick } from './famdun-play.js';
import { setup, take, scene, family, step, quiet, isDone, place } from './qb-helpers.js';
import { talkTo } from './fq-helpers.js';
import { QB_BY_ID } from '../public/js/shared/data/quests-b.js';

const asks = (b) => b.msgs.filter((m) => m.t === 'calmAsk').length;
const wait1 = (b) => queueBefriendWait(b.s.char, 'pururin', 1, 'パパ');
// 窓を 出した まま に する（台本の へんじを しない）
const asking = (world, b) => b.s.busy === 'script' && !!world.runs.get(b.s.runId)?.meta.ask;
async function openAsk(world, b, n = 6) {
  wait1(b); Object.assign(b.s, { invuln: 0, reading: false });
  for (let i = 0; i < n && !b.s.busy; i++) world.tick(50);
  assert.ok(asking(world, b), '窓が 出て いる');
}

test('「職業と装備」の 準備の 間は 出ない・押しても 答えに ならない。やめた あとに 出る', { timeout: 120000 }, async () => {
  const { world, bots } = await crew(3, 2), [a, b] = bots;
  for (const x of bots) { x.conn.fdKit = true; world.placeSession(x.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); }
  // さきに 窓が 出て いた 人も 準備に 入る（窓は とじる）
  await openAsk(world, b);
  (world.fdGo ||= []).push({ list: bots.map((x) => x.s), id: 'side', star: 1, wait: 0 });
  await tick(world, bots, 2);
  assert.ok(inPrep(world, a.s) && inPrep(world, b.s));
  wait1(a);
  await tick(world, bots, 40);
  assert.ok(inPrep(world, b.s) && !isFdRunMap(b.s.map));
  for (const x of bots) { assert.ok(!x.s.busy && !x.s.befriendOffer); assert.equal(checkBefriendWait(world, x.s, true), false); } a.send({ t: 'fdKit', k: 'q' }); b.send({ t: 'fdKit', k: 'q' });
  assert.equal(befriendWaitList(b.s.char).length, 1);
  world.tick(50); world.tick(50); assert.ok(!inPrep(world, b.s) && b.s.map === FD_LOBBY);
  for (let i = 0; i < 100 && !b.s.busy; i++) world.tick(50); assert.ok(asking(world, b), 'やめた あとに 出る');
});

test('画面だけの 窓: 新しい 画面には 先に「手が あいたら 教えて」と たのむ。返事で 出す・その 時 だめなら また たのむ。前の 画面には すぐ', { timeout: 120000 }, async () => {
  const { world, bots: [a, b] } = await crew(4, 2);
  b.conn.calm = true; wait1(a); wait1(b);
  world.tick(50); assert.ok(a.s.befriendOffer, '前の 画面'); assert.ok(!b.s.befriendOffer); assert.equal(asks(b), 1);
  for (let i = 0; i < 60; i++) world.tick(50); assert.equal(asks(b), 1, '毎回は 送らない');
  for (let i = 0; i < 60; i++) world.tick(50); assert.equal(asks(b), 2, '5びょうで もう 一度'); assert.ok(!b.s.busy);
  b.s.flying = true; b.send({ t: 'calm' }); assert.ok(!b.s.busy); b.s.flying = false;
  b.send({ t: 'calm' }); assert.ok(b.s.befriendOffer && b.s.busy === 'script');
  // まって いない 人・窓が もう ある 人の 返事は なにも おこさない
  const run = b.s.runId; b.send({ t: 'calm' }); assert.equal(b.s.runId, run);
});

test('画面: メニュー・ほかの 窓・字を 打って いる・遊びの 間は 返事しない。とじて 0.3びょう たったら 1回だけ', async () => {
  const doc = globalThis.document, body = { classList: { contains: () => false } }; let cover = null, tag = 'BODY';
  globalThis.document = { body, querySelector: () => cover, get activeElement() { return { tagName: tag }; } };
  try {
    const g = () => ({ state: 'field', input: { busy: false }, net: { sent: [], send(m) { this.sent.push(m); } } });
    assert.ok(calmNow(g()));
    for (const o of [{ state: 'battle' }, { busy: true }, { menuOpen: true }, { input: { busy: true } }, { fdAsk: true }, { fdKit: { w: {} } }, { race: { live: true } }, { tennis: { live: true } }, { script: { running: true } }, { battle: {} }]) assert.ok(!calmNow({ ...g(), ...o }), JSON.stringify(o));
    cover = {}; assert.ok(!calmNow(g())); cover = null; tag = 'INPUT'; assert.ok(!calmNow(g())); tag = 'BODY';
    const q = g(); q.menuOpen = true; let t = 0;
    const p = calmAsk(q, async (ms) => { t += ms; if (t >= 2000) q.menuOpen = false; }); await calmAsk(q, async () => {}); // 2つめは かさねない
    await p; assert.deepEqual(q.net.sent, [{ t: 'calm' }]); assert.ok(t >= 2300); assert.equal(q.calmRun, false);
    const z = g(); z.state = 'title'; await calmAsk(z, async () => {}); assert.equal(z.net.sent.length, 0);
  } finally { globalThis.document = doc; }
});

test('砂時計・星読み・しおり・途中から 入る 場面: 窓を 出して いる 家族も いっしょ。魔物は あとで また きく', { timeout: 120000 }, async () => {
  const { world, bots } = await crew(5, 2), [a, b] = bots, c = a.s.char;
  const at = (map) => { const m = Object.values(MAPS).find(map); for (const x of bots) { x.queue = []; x.choice = 0; Object.assign(x.s, { map: m.id, x: m.w / 2, y: m.h / 2 }); } };
  await openAsk(world, b); assert.ok(handsFree(world, b.s) && b.s.busy, '見る だけでは とじない');
  assert.deepEqual(glassCompanions(world, a.s), [b.s]); assert.ok(!b.s.busy);
  c.guests = ['minamo']; c.keyItems.push(STAR_ITEM, BOOKMARK); a.s.starSight = null;
  for (const [action, map] of [['starSight', (m) => m.id === a.s.map], ['bookmark', (m) => m.tkFloor === 1]]) {
    at(map); await openAsk(world, b, 40); b.queue = []; a.send({ t: 'menu', action });
    assert.equal(a.s.busy, 'script', action); assert.equal(b.s.runId, a.s.runId, `${action}: いっしょに 見る`);
    assert.equal(befriendWaitList(b.s.char).length >= 1, true); for (let i = 0; i < 400 && a.s.busy; i++) await tick(world, bots, 1); assert.ok(!a.s.busy);
    b.s.char.befriendWait = undefined; delete b.s.char.befriendWait; for (let i = 0; i < 200 && b.s.busy; i++) await tick(world, bots, 1);
  }
  // 台本の とちゅうで 近くの 家族を 集める
  assert.ok(runScript(world, a.s, 'bond_dream')); const run = world.runs.get(a.s.runId); run.parts = run.parts.filter((m) => m !== b.s); b.s.busy = null; b.s.runId = null;
  await openAsk(world, b); run.gatherNear(); assert.equal(b.s.runId, run.id); assert.ok(run.parts.includes(b.s));
});

test('リーダーが 窓を 出して いても、物語は「リーダーが いない」に ならない', { timeout: 120000 }, async () => {
  const { world, bots: [a, b] } = await crew(6, 2);
  await openAsk(world, a);
  assert.equal(ownerState(world, b.s, a.s), 'ok');
  Object.assign(b.s, { map: a.s.map, x: a.s.x, y: a.s.y, busy: null });
  assert.ok(runScript(world, b.s, 'bond_dream', { story: true }) !== false);
  assert.ok(a.s.runId && a.s.runId === b.s.runId, 'リーダーも いっしょに');
});

test('遊びの 場面: 始まったら 窓は とじて、遊びの 間は 出ない（出たり 消えたり しない）。場面の おわりを 止めず、あとで 出る', { timeout: 120000 }, async () => {
  const { world, bot, c } = await setup(171), [b2] = await family(world, bot, ['ママ']), bots = [bot, b2];
  take(c, 'b4'); await place(bot, 'tower_1f', 11, 19); await place(b2, 'tower_1f', 12, 19); await step(world, bots, 4);
  await talkTo(bot, QB_BY_ID.b4.npc); await step(world, bots, 4);
  const g = scene(world, c, 'b4'); assert.ok(g.live);
  const n = b2.msgs.length; wait1(b2);
  await step(world, bots, 100); assert.ok(!b2.msgs.slice(n).some((m) => m.t === 'script'), '遊びの 間は 出ない');
  // おわりの 話: 窓の 人も いっしょに 見る
  g.live = false; const live = g.d.liveFor; g.d.liveFor = undefined;
  try {
    b2.s.invuln = 0; await openAsk(world, b2); g.k.finish([['say', null, 'おわりの 話']]);
    b2.queue = []; world.tick(50); assert.ok(bot.s.busy && b2.s.runId === bot.s.runId, '2人で 見る');
  } finally { g.d.liveFor = live; }
  b2.choice = 0; await quiet(world, bots); assert.ok(isDone(c, 'b4')); assert.ok(!bot.s.busy && !b2.s.busy);
});

test('のこり: 家族を busy だけで はぶく 所が ふえて いない（場面・移動・戦いに 入れる 所は askLetGo で 見る）', () => {
  const dir = new URL('../public/js/shared/world/', import.meta.url), OK = {
    'scripts.js': /freeNote\(m\)/, // 台本が 切れた 時の 知らせ だけ
    'c11c-steps.js': /m\.flying\) return false/, // 本人の 足もと
    'qv-scenes-fd-hall.js': /m\.fdPick && m\.busy/, // 「○○が 選んで います」の 字
    'quests-v2.js': /m\.busy \|\| m\.battleId \|\| m\.reading/, // 出会いを 少し 待つ だけ（始める 時は askLetGo）
    'travel.js': /m\.follow && !m\.busy/, // 使う 所は みな 空の 上の 人だけ（空では 窓を 出さない）
    'qv-scenes-fd-rooms.js': /動ける 人/, 'qv-scenes-fd.js': /list = here\(g\)/, // 冒険の 中では 窓を 出さない
    'qv-scenes.js': /k\.parts = g\.people\.filter/, // すぐ 上で askLetGo
    'c18b-play.js': /m\.sl18|m\.slp/, 'c18b-watch.js': /of herds\(W\)/, 'c18c-watch.js': /bugs\(W\)/, // ここの m は 魔物（眠って いる 魔物・山番の 群れ）
  }, bad = [];
  for (const f of fs.readdirSync(dir)) if (f.endsWith('.js')) for (const [i, l] of fs.readFileSync(new URL(f, dir), 'utf8').split('\n').entries()) {
    if (/^\s*\/\//.test(l)) continue;
    if ((/\bm\.busy\b(?! *(===|=|!==) )/.test(l) || /filter\(\((s|x|q)\) =>[^)]*!\1\.busy/.test(l)) && !OK[f]?.test(l)) bad.push(`${f}:${i + 1} ${l.trim().slice(0, 120)}`);
  }
  assert.deepEqual(bad, []);
  assert.equal(typeof askLetGo, 'function');
});
