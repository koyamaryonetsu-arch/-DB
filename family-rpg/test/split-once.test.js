// 家族が 分かれて 進めて よい 場面（fn.split）: 同じ 物語の 同じ 場面は 1回だけ（world/scripts.js の runScript・ScriptRun.join、world/family-call.js）
//   前は、リーダーが 場面の 中（「呼ぶ？」と 聞かれて いる 間・戦いの 間も）に、後から 来た 家族が 同じ 線を ふむと、もう 1つ 始まって、ボスも ごほうびも 2回分に なった
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { fixedWorld, place } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { runScript, WAIT_AWAY_MS, WAIT_HIDDEN_MS } from '../public/js/shared/world/scripts.js';
import { C15C_LINE } from '../public/js/shared/maps/c15c-flags.js';
import { C15D_LINE } from '../public/js/shared/maps/c15d-flags.js';
import { C16A_LINE } from '../public/js/shared/maps/c16a-flags.js';
import { C16B_LINE } from '../public/js/shared/maps/c16b-flags.js';
import { C16C_LINE } from '../public/js/shared/maps/c16c-flags.js';
import { C16B_MARK } from '../public/js/shared/maps/c16b-names.js';
import { C16A } from '../public/js/shared/maps/c16a-flags.js';
import { C16A_MARK } from '../public/js/shared/maps/c16a-names.js';
import { NO_ASK, HOLD } from '../public/js/shared/world/family-call.js';
import { questMarks, questHop } from '../public/js/shared/data/quest-targets.js';
import { objective16a } from '../public/js/shared/data/story-c16a.js';
import { objective16 } from '../public/js/shared/data/c16bc-objective.js';
import { answers } from './qb-helpers.js';

const FL = [...C15C_LINE, ...C15D_LINE, 'c15b_start', 'c15b_boss', 'c15_act2', 'c15c_w9', ...[1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), 'c15c_j1', 'c15c_j5'];
const A = [...C16A_LINE], up = (l, f) => l.slice(0, l.indexOf(f) + 1), B = (f) => [...A, ...up(C16B_LINE, f), C16B_MARK.river], C = (f) => [...A, ...up(C16C_LINE, f)], D = (...l) => [...A, ...C16B_LINE, ...C16C_LINE, C16B_MARK.river, ...l];
// [台本, 地図, 線の 上, 線の 手前, もう 立って いる しるし, 終わると 立つ しるし, 戦いの 数]
const SCENES = [
  ['c16b_start_event', 'c16b_1', [27, 53], [27, 55], A, 'c16b_start', 0],
  ['c16b_lamp_event', 'c16b_1', [27, 40], [27, 43], B('c16b_start'), 'c16b_lamp', 0],
  ['c16b_boss_event', 'c16b_3', [21, 32], [21, 34], B('c16b_cross'), 'c16_act2', 1],
  ['c16c_start_event', 'c16c_1', [6, 14], [3, 14], A, 'c16c_start', 0],
  ['c16c_wool_event', 'c16c_1', [24, 14], [21, 14], C('c16c_start'), 'c16c_wool_met', 0],
  ['c16c_crack_event', 'c16c_2', [24, 34], [21, 34], C('c16c_slope'), 'c16c_cave', 0],
  ['c16c_boss_event', 'c16c_3', [22, 33], [22, 36], C('c16c_cave'), 'c16_act3', 1],
  ['c16d_start_event', 'c16d_1', [9, 6], [9, 4], D(), 'c16d_start', 0],
  ['c16d_meet_event', 'c16d_1', [18, 37], [18, 34], D('c16d_start'), 'c16d_meet', 0],
  ['c16d_door_event', 'c16d_4', [15, 24], [15, 28], D('c16d_start', 'c16d_meet', 'c16d_forest', 'c16d_m1', 'c16d_dark', 'c16d_heart', 'c16d_beat', 'c16d_side', 'c16d_boss', 'c16d_name'), 'c16_act4', 0],
];
const FAR = ['c16a_valley', 36, 44], ASK = /来ていない家族/;
let seed = 26000;
async function family(n, flags, off = []) {
  const world = fixedWorld(++seed), bots = [];
  for (let i = 0; i < n; i++) {
    const { bot, c } = await player15(world, ['ソラ', 'ハナ', 'リク'][i], 'c15_act2', [...FL, ...flags]);
    for (const f of off) delete c.flags[f];
    bot.s.repelUntil = world.now() + 1e9; bots.push(bot);
  }
  for (const b of bots.slice(1)) await joinParty(world, bots[0], b);
  const fights = new Set(), set0 = world.battles.set.bind(world.battles); world.battles.set = (k, v) => { fights.add(k); return set0(k, v); };
  return { world, bots, a: bots[0], b: bots[1], r: bots[2], c: bots[0].s.char, fights };
}
const steps = (q, from = 0) => q.msgs.slice(from).filter((m) => m.t === 'script').flatMap((m) => m.steps);
const said = (q, re, from = 0) => steps(q, from).some((st) => re.test(st[0] === 'say' ? st[2] : st[0] === 'choice' ? st[1] : ''));
const says = (q) => steps(q).filter((st) => st[0] === 'say').length;
const toasts = (q, re) => q.msgs.filter((m) => m.t === 'toast' && re.test(m.text)).length;
const bag = (q) => JSON.stringify([...(q.s.char.items || [])].map((e) => [e.id ?? e[0], e.n ?? e[1]]).sort());
const running = (o, id) => [...o.world.runs.values()].filter((r) => r.meta.scriptId === id).length;
const put = async (o, q, map, [x, y]) => { o.world.placeSession(q.s, map, x + 0.5, y + 0.5, 'up', true); await tickN(o.world, 1); };
const tread = async (o, q, [x, y]) => { q.x = x + 0.5; q.y = y + 0.5; q.send({ t: 'move', x: q.x, y: q.y, dir: 'up', moving: true, seq: q.seq }); await tickN(o.world, 2); };
const free = (o) => o.bots.every((q) => !q.s.busy && !q.s.runId);
// はじめから みんな そろって 見た 時の もち物
const together = new Map();
async function normal(sc, n) {
  const [id, map, on, before, flags, flag, fight] = sc, key = `${id}${n}`;
  if (!together.has(key)) {
    const o = await family(n, flags); for (const q of o.bots) await put(o, q, map, before);
    const old = o.bots.map(bag); await tread(o, o.a, on); assert.ok(await quiet(o.world, o.bots), id);
    assert.ok(o.c.flags[flag], `${id} そろって`); assert.equal(o.fights.size, fight, id); assert.ok(!said(o.a, ASK));
    together.set(key, { old, now: o.bots.map(bag) });
  }
  return together.get(key);
}
async function done(sc, o, how) {
  const [id, , , , , flag, fight] = sc;
  assert.ok(await quiet(o.world, o.bots), `${id} ${how} 動けない 人が いる`); assert.ok(free(o), `${id} ${how}`);
  assert.ok(o.c.flags[flag], `${id} ${how} しるし`); assert.equal(o.fights.size, fight, `${id} ${how} 戦いの 数`); assert.equal(running(o, id), 0);
  const n = await normal(sc, o.bots.length); o.bots.forEach((q, i) => assert.equal(bag(q), n.now[i], `${id} ${how} ${q.s.char.name}の 品`));
}

for (const n of [2, 3]) test(`第2章の 10場面・${n}人: 「呼ぶ？」の 間に 家族が 線を ふんでも 1回だけ。だれも 見のがさない`, { timeout: 600000 }, async () => {
  for (const sc of SCENES) for (const choice of [1, 0]) {
    const [id, map, on, before, flags, flag] = sc, how = `${n}人 ${choice ? '先に見る' : '呼ぶ'}`, o = await family(n, flags), { a, world } = o, rest = o.bots.slice(1);
    for (const q of rest) await put(o, q, ...[FAR[0], FAR.slice(1)]);
    await put(o, a, map, before); await tread(o, a, on);
    assert.ok(said(a, ASK), `${id} ${how} 聞く`); assert.equal(running(o, id), 1); assert.ok(!o.c.flags[flag]);
    // リーダーは まだ 答えない。家族が 着いて 線を ふむ
    for (const q of rest) { await put(o, q, map, before); await tread(o, q, on); await step(world, rest, 2); assert.equal(running(o, id), 1, `${id} ${how} もう1つ 始まった`); assert.equal(q.s.runId, a.s.runId, `${id} ${how} いっしょに`); }
    await step(world, rest, 40); assert.ok(!o.c.flags[flag], `${id} ${how} 答える 前に 進まない`);
    a.choice = choice; await quiet(world, o.bots);
    // みんな 着いて いるので、「呼んで、待つ」でも すぐ 始まる
    await done(sc, o, how); for (const q of rest) assert.ok(says(q) >= says(a), `${id} ${how} ${q.s.char.name}も 全部 見た ${says(q)}/${says(a)}`);
    // もう一度 線を ふんでも 何も 始まらない
    const from = a.msgs.length; for (const q of o.bots) { await put(o, q, map, before); await tread(o, q, on); } await quiet(world, o.bots); assert.equal(o.fights.size, sc[6]); assert.ok(!said(a, ASK, from), id);
  }
});

test('答える 前に 家族が 着いただけ（線は ふまない）でも、始まる 時に いっしょに 入る', async () => {
  const sc = SCENES[1], [, map, on, before, flags] = sc, o = await family(2, flags), { a, b, world } = o;
  await put(o, b, FAR[0], FAR.slice(1)); await put(o, a, map, before); await tread(o, a, on); await put(o, b, map, [27, 48]); await step(world, [b], 5); assert.ok(!b.s.busy);
  a.choice = 1; await done(sc, o, '着いただけ'); assert.ok(says(b) >= says(a));
});

test('答える 前に リーダーが 切れた: 後から 来た 家族が 始められる。もどった リーダーも 動ける・2回目は ない', async () => {
  for (const sc of [SCENES[1], SCENES[2], SCENES[6]]) {
    const [id, map, on, before, flags, flag, fight] = sc, o = await family(2, flags), { a, b, world } = o;
    await put(o, b, FAR[0], FAR.slice(1)); await put(o, a, map, before); await tread(o, a, on); assert.ok(said(a, ASK));
    world.offline = false; world.goAway(a.s); world.offline = true; a.queue = [];
    await put(o, b, map, before); await tread(o, b, on); assert.equal(running(o, id), 1); assert.equal([...world.runs.values()][0].init, b.s, `${id} ハナが 始めた`);
    assert.ok(await quiet(world, [b]), id); assert.ok(o.c.flags[flag], id); assert.equal(o.fights.size, fight); assert.ok(!a.s.busy && !a.s.runId, `${id} リーダーも 自由`);
    a.s.away = false; await tread(o, a, before); await tread(o, a, on); await quiet(world, o.bots); assert.equal(o.fights.size, fight, `${id} 2回目は ない`); assert.ok(free(o));
  }
});
test('いっしょに 見て いる 家族が いる 時に リーダーが 切れた: しばらくで 放されて、家族が 始められる', async () => {
  const sc = SCENES[1], [id, map, on, before, flags, flag] = sc, o = await family(2, flags), { a, b, world } = o;
  await put(o, b, FAR[0], FAR.slice(1)); await put(o, a, map, before); await tread(o, a, on); await put(o, b, map, before); await tread(o, b, on); assert.equal(b.s.runId, a.s.runId);
  world.offline = false; world.goAway(a.s); a.queue = []; b.queue = []; for (let i = 0; i < 30 * 20 && b.s.busy; i++) await tickN(world, 1); assert.ok(!b.s.busy, '放された');
  world.offline = true; await put(o, b, map, before); await tread(o, b, on); assert.ok(await quiet(world, [b])); assert.ok(o.c.flags[flag], id);
});

test('主・モフ大王: 聞かれて いない 時も、会話の 間・戦いの 間に 来た 家族は 同じ 戦いに 入る。ボスも ごほうびも 1回分', { timeout: 300000 }, async () => {
  for (const sc of [SCENES[2], SCENES[6]]) for (const n of [2, 3]) for (const when of ['会話', '戦い']) {
    const [id, map, on, before, flags, flag] = sc, how = `${n}人 ${when}`, o = await family(n, flags), { a, world } = o, rest = o.bots.slice(1);
    // 呼ばない 人（となりの 山に いる 時と 同じ）: 手が はなせない 間に 始まる
    for (const q of rest) { await put(o, q, id.startsWith('c16b') ? 'c16c_1' : 'c16b_1', id.startsWith('c16b') ? [30, 14] : [27, 45]); }
    await put(o, a, map, before); await tread(o, a, on); assert.ok(!said(a, ASK), `${id} となりの 山の 人は 待たない`); assert.equal(running(o, id), 1);
    if (when === '戦い') { for (let i = 0; i < 400 && a.s.busy !== 'battle'; i++) { a.flushQueue(); await tickN(world, 1); } assert.equal(a.s.busy, 'battle'); }
    for (const q of rest) { await put(o, q, map, before); await tread(o, q, on); assert.equal(running(o, id), 1, `${id} ${how}`); assert.equal(q.s.runId, a.s.runId, `${id} ${how} いっしょに`); assert.equal(q.s.busy, when === '戦い' ? 'battle' : 'script'); }
    assert.ok(world.battles.size <= 1); await done(sc, o, how); assert.ok(o.c.flags[flag]);
    for (const q of rest) assert.ok(said(q, /大きな穴が開いていた|奥の氷の壁が、飛んで/), `${id} ${how} 戦いの あとも 見た`);
  }
});

test('今は 入れない 時は、短い 文だけ（動けなく ならない）。文は くり返さない', async () => {
  const sc = SCENES[2], [id, map, on, before, flags] = sc, o = await family(2, flags), { a, b, world } = o;
  await put(o, b, 'c16c_1', [30, 14]); await put(o, a, map, before); await tread(o, a, on);
  for (let i = 0; i < 400 && a.s.busy !== 'battle'; i++) { a.flushQueue(); await tickN(world, 1); }
  const ctx = [...world.battles.values()][0]; ctx.opts.solo = true; // とちゅうから 入れない 戦い（席が いっぱい・もうすぐ 終わる 時と 同じ）
  await put(o, b, map, before); for (let i = 0; i < 6; i++) { await tread(o, b, on); await tread(o, b, before); }
  assert.ok(!b.s.busy && !b.s.runId); assert.equal(running(o, id), 1); assert.equal(toasts(b, /ソラが、もう始めているよ/), 1);
  ctx.opts.solo = false; assert.ok(await quiet(world, o.bots)); assert.ok(free(o) && o.c.flags.c16_act2); assert.equal(o.fights.size, 1);
  const n = (q) => (q.s.char.items || []).find((e) => (e.id ?? e[0]) === 'star_shard'); assert.deepEqual(n(b), n(a), '章の ごほうびは、待った 人にも 1回');
});

test('2つの 山で、別々の 場面は 今までどおり 同時に 進む', async () => {
  const o = await family(2, [...A, 'c16b_start', 'c16c_start']), { a, b, world } = o;
  await put(o, a, 'c16b_1', [27, 43]); await put(o, b, 'c16c_1', [21, 14]); await tread(o, a, [27, 40]); await tread(o, b, [24, 14]);
  assert.equal(running(o, 'c16b_lamp_event'), 1); assert.equal(running(o, 'c16c_wool_event'), 1); assert.notEqual(a.s.runId, b.s.runId);
  assert.ok(await quiet(world, o.bots)); assert.ok(o.c.flags.c16b_lamp && o.c.flags.c16c_wool_met); assert.ok(!said(a, ASK) && !said(b, ASK)); assert.ok(free(o));
});

// ───── 前の 章（第4部・第5部 第1章）の 分かれて 進める 場面も、同じ 直しで 1回だけ ─────
const lines = () => { const out = []; for (const m of Object.values(MAPS)) for (const t of [...(m.triggers || []), ...(m.npcs || []).map((n) => ({ ...n, w: 1, h: 3 }))]) if (SCRIPTS[t.script]?.split && STORY_SCRIPTS.has(t.script) && /^c1[2345]/.test(t.script) && !out.some((e) => e[1].script === t.script)) out.push([m.id, t]); return out; };
test('第4部・第5部 第1章の 分かれて 進める 場面も、後から 線を ふんだ 家族は 同じ 場面に 入る', { timeout: 600000 }, async () => {
  const seen = [];
  for (const [map, t] of lines()) {
    const mk = () => family(2, t.show?.all || [], t.show?.not || []), at = [t.x + Math.floor(t.w / 2), t.y + Math.floor(t.h / 2)];
    // はじめから 2人で 見た 時
    const o1 = await mk(); for (const q of o1.bots) await put(o1, q, map, at); runScript(o1.world, o1.a.s, t.script); if (!o1.a.s.busy) continue; assert.ok(await quiet(o1.world, o1.bots), t.script);
    // リーダーが 場面の 中に いる 間に、ハナが 着く
    const o = await mk(), { a, b, world } = o; await put(o, b, ...(map === 'c15a_beach' ? ['c12a_forest', [3, 3]] : ['c15a_beach', [60, 40]])); await put(o, a, map, at); assert.ok(runScript(world, a.s, t.script)); await step(world, [b], 3);
    await put(o, b, map, at); if (!b.s.busy) runScript(world, b.s, t.script); assert.equal(running(o, t.script), 1, `${t.script} もう1つ 始まった`); assert.equal(b.s.runId, a.s.runId, t.script);
    assert.ok(await quiet(world, o.bots), t.script); assert.ok(free(o), t.script); assert.equal(o.fights.size, o1.fights.size, `${t.script} 戦い`);
    o.bots.forEach((q, i) => { assert.equal(bag(q), bag(o1.bots[i]), `${t.script} 品`); });
    seen.push(t.script);
  }
  for (const id of ['c12a_elder_event', 'c12a_pocket_event', 'c14c_table_event', 'c14c_hoshi_water_event', 'c14d_big_event', 'c14d_party_event', 'c15b_head']) assert.ok(seen.includes(id), `${id} を 見た: ${seen}`);
});

// ───── 湯かげん: 「後で行く」と 言われたら、60秒は 聞かない ─────
test('湯が できた 時: 「後で行く」の 家族は 60秒 呼ばない（先に 見る のと 同じに 進む）。まだ 答えて いない 家族は 待つ', async () => {
  assert.equal(NO_ASK, 60000);
  const mk = async (n) => {
    const o = await family(n, [...A.slice(0, 3), C16A_MARK.dig], [C16A.bath, C16A.drum, C16A.cave, C16A.act1]), { world, c } = o; for (const q of o.bots.slice(1)) await put(o, q, 'c16a_road', [22, 6]); await put(o, o.a, FAR[0], [36, 35]); await step(world, o.bots, 3);
    const g = world.qvScenes.get(`${c.id}:c16a_yu`); Object.assign(g.st, { r: 3, b: 3, R: 3, B: 3 }); return { ...o, g };
  };
  { // 2人: 呼ぶ → 後で行く → もう 聞かずに 始まる
    const o = await mk(2), { a, b, c, world } = o; b.choice = 1; const t = world.now(); let at = 0;
    for (let i = 0; i < 1200 && !c.flags[C16A.bath]; i++) { await step(world, o.bots); if (!at && c.flags[C16A.bath]) at = world.now() - t; }
    assert.ok(c.flags[C16A.bath], '始まる'); assert.ok(at < HOLD, `すぐ 始まる ${at}`); assert.equal(a.msgs.filter((m) => m.t === 'script' && JSON.stringify(m.steps).includes('来ていない家族')).length, 1, '聞くのは 1回'); assert.equal(toasts(a, /ハナは、後で来るって/), 1); assert.equal(b.s.map, 'c16a_road');
  }
  { // 3人: ハナは 後で・リクは まだ 答えない → リクを 待つ。リクが 来たら いっしょに 始まる
    const o = await mk(3), { a, b, r, c, world } = o; b.choice = 1; for (let i = 0; i < 160; i++) { await step(world, [a, b]); } assert.ok(!c.flags[C16A.bath], 'リクを 待つ'); assert.ok(r.queue.length);
    for (let i = 0; i < 900 && !c.flags[C16A.bath]; i++) await step(world, o.bots); assert.ok(c.flags[C16A.bath]); assert.equal(r.s.map, FAR[0]); assert.ok(says(r) > 5);
    assert.equal(b.msgs.filter((m) => m.t === 'script' && JSON.stringify(m.steps).includes('呼んでいる')).length, 1, 'ハナを もう一度 呼ばない');
  }
});

// ───── 第2章の 間の 赤い 印 ─────
test('第2章の 間は、村・森・滝では 見張り（24,7）・ほかの 所では ルーラの 案内が 出る。見張りの 先は 本当に 北への 道', async () => {
  const base = [...FL], ALL = [...A, ...C16B_LINE, ...C16C_LINE, 'c16d_start', 'c16d_meet', 'c16d_forest', 'c16d_dark', 'c16d_heart', 'c16d_beat', 'c16d_side', 'c16d_boss', 'c16d_name'];
  const o = await family(1, [], []), c0 = o.c, main = (c, m) => questMarks(c, m, c.objective, []).filter((q) => q.kind === 'main');
  for (let i = 1; i <= ALL.length; i++) {
    const flags = { ...c0.flags, ...Object.fromEntries([...base, ...ALL.slice(0, i)].map((f) => [f, true])) }, has = (f) => !!flags[f], c = { ...c0, flags, objective: has(C16A.act1) ? objective16(has) : objective16a(has) }, how = `${ALL[i - 1]} ${c.objective}`;
    assert.deepEqual(main(c, 'c15c_village').map((q) => [q.x, q.y]), [[24, 7]], how);
    for (const m of ['c15c_jungle', 'c15c_fall', 'c15c_cove']) assert.equal(main(c, m).length, 1, `${m} ${how}`);
    for (const m of ['c15a_beach', 'c15a_grass', 'c15b_sea', 'c15b_nest', 'c14a_town', 'overworld']) { const h = questHop(c, m, c.objective); assert.ok(main(c, m).length || h?.how === 'rura', `${m} ${how}`); }
    assert.ok(main(c, 'c16a_road').length, how);
  }
  // 始まる 前は、見張りには 出ない
  const c = { ...c0, flags: { ...c0.flags, ...Object.fromEntries(base.map((f) => [f, true])) } }; c.objective = objective16a((f) => !!c.flags[f]); assert.ok(!main(c, 'c15c_village').some((q) => q.y === 7));
  // 見張りに 話すと 北への 道へ
  const p = await family(1, [C16A.start]); await place(p.a, 'c15c_village', 24, 8); answers(p.a, [['出かける', 0]]); p.a.send({ t: 'interact', kind: 'npc', id: 'c15c_x_watch' }); await quiet(p.world, p.bots); assert.equal(p.a.s.map, 'c16a_road');
});

// ───── 進めて いた 人の 画面が 閉じた・通信が 切れた: 30秒ほどで、ほかの 家族が 続きを 引きつぐ ─────
//   k … 進める 人の 何回目の 返事の 前で いなく なるか（'戦い' … 戦いの さいちゅう）。どこで いなく なっても、ボスは 1回・ごほうびは はじめから そろって 見た 時と 同じ
const FULL = !!process.env.FULL;
const sec = async (o, s) => { for (let i = 0; i < s * 10; i++) { for (const c of o.world.battles.values()) if (!c.battle.over && !c.battle.pendingEnd) { for (const e of c.battle.enemies) if (e.alive) c.battle.kill(e); c.battle.checkEnd(); } await tickN(o.world, 1, 100); } };
const gone = (o, q, mode) => { if (mode === '閉じる') q.send({ t: 'vis', hidden: true }); else { q.queue = []; o.world.disconnect(q.s, q.conn); } };
async function comeBack(o, q, mode) {
  if (mode === '閉じる') { q.send({ t: 'vis', hidden: false }); return q; }
  const b = new Bot(o.world, q.name); await b.login(); b.send({ t: 'play', id: q.s.char.id }); b.s.repelUntil = 1e15; o.bots[o.bots.indexOf(q)] = b; return b;
}
// story … { id, map, before, tread(o, q) … 線を ふむ・話す, flags, off, flag }
async function away1(sc, { lead, mode, k, late = false }) {
  const o = await family(2, sc.flags, sc.off), { world } = o; world.offline = false; let [x, y] = lead ? [o.a, o.b] : [o.b, o.a]; const how = `${sc.id} ${lead ? 'リーダー' : '手伝い'}が ${mode} ${k}${late ? ' 後から 来た' : ''}`;
  await put(o, y, 'overworld', [18, 94]); await put(o, x, sc.map, sc.before); await sc.tread(o, x); assert.equal(running(o, sc.id), 1, how); const run = [...world.runs.values()].find((r) => r.meta.scriptId === sc.id); assert.equal(run.init, x.s, how);
  const come = async () => { await put(o, y, sc.map, sc.before); if (!y.s.busy) await sc.tread(o, y); };
  if (!late) { await come(); assert.equal(y.s.runId, x.s.runId, `${how} いっしょに`); }
  let n = 0, hit = false;
  for (let i = 0; i < 6000 && world.runs.size; i++) {
    if (k === '戦い' ? x.s.busy === 'battle' : run.waiting && x.queue.length && !x.inBattle && ++n === k) { hit = true; break; }
    for (const c of world.battles.values()) if (!c.battle.over && !c.battle.pendingEnd) { for (const e of c.battle.enemies) if (e.alive) c.battle.kill(e); c.battle.checkEnd(); }
    for (const q of o.bots) q.flushQueue(); await tickN(world, 1);
  }
  if (!hit) return { n };
  y.flushQueue(); gone(o, x, mode); const closed = !run.reopens();
  await sec(o, 3); y.flushQueue(); await sec(o, WAIT_HIDDEN_MS / 1000); y.flushQueue(); await tickN(world, 2);
  if (!late) assert.ok(!y.s.busy || (run.init === y.s && run.waiting), `${how} 30秒で 動ける か 続きを 進められる`);
  if (!y.s.busy && !(late && closed)) { await come(); assert.ok(running(o, sc.id) <= 1, how); assert.ok(y.s.busy || closed || o.c.flags[sc.flag], `${how} 続きが 始まる`); }
  for (let i = 0; i < 3000 && (y.s.busy || y.queue.length); i++) await step(world, [y]);
  assert.ok(!y.s.busy, `${how} さいごまで`); if (!(late && closed)) assert.ok(sc.flag ? o.c.flags[sc.flag] : true, `${how} しるし`);
  x = await comeBack(o, x, mode); assert.ok(await quiet(world, o.bots), `${how} もどった 人`); assert.ok(free(o), how);
  // もどった 人が もう一度 ふんでも、2回目は ない
  if (sc.flag) { for (const q of o.bots) { await put(o, q, sc.map, sc.before); await tickN(world, 1); } assert.equal(o.fights.size, sc.fights, `${how} 戦い`); }
  return { n, hit, o, x, y, how };
}
async function matrix(sc, ks0) {
  const base = await family(2, sc.flags, sc.off); for (const q of base.bots) await put(base, q, sc.map, sc.before); await sc.tread(base, base.a); if (!base.a.s.busy) return 0; await quiet(base.world, base.bots); sc.fights = base.fights.size; sc.flag ||= sc.off.find((f) => base.c.flags[f]);
  const probe = await away1(sc, { lead: false, mode: '閉じる', k: 1e9 }); let count = 0;
  const all = [...Array(probe.n).keys()].map((i) => i + 1), ks = [...(FULL ? all : [...new Set(ks0 || [1, Math.ceil(probe.n / 2), probe.n])]), ...(sc.fights ? ['戦い'] : [])];
  for (const k of ks) for (const lead of [false, true]) for (const mode of ['閉じる', '切れる']) for (const late of [false, true]) {
    if (!FULL && late && (lead || mode === '切れる')) continue;
    const r = await away1(sc, { lead, mode, k, late }); if (!r.hit) continue; count++;
    // 後から 来た 人は、来る 前の 分は もらわない ことが ある（おすそわけの ある 所は 同じ）。どちらも 2回分には ならない
    r.o.bots.forEach((q, i) => { const w = new Map(JSON.parse(bag(base.bots[i]))), h = new Map(JSON.parse(bag(q)));
      if (!late || q.s === r.x.s) { if (!(late && sc.fights && q.s !== r.x.s)) assert.deepEqual([...h], [...w], `${r.how} ${q.s.char.name}の 品`); } else for (const [id, n] of h) assert.ok(n <= (w.get(id) || 0), `${r.how} ${q.s.char.name} ${id} が 多い`); });
    if (sc.flag) assert.ok(r.o.c.flags[sc.flag], r.how);
  }
  return count;
}
const ofLine = ([id, map, on, before, flags, flag]) => ({ id, map, before, flags, off: [], flag, tread: (o, q) => tread(o, q, on) });
test('第2章の 10場面: 進めて いた 人が 画面を 閉じる・切れる × 話の 前・戦い中・戦いの 後 … 残った 家族が 続きを 引きつぐ（戦い直さない・2回分に ならない）', { timeout: 3600000 }, async () => {
  assert.ok(WAIT_HIDDEN_MS <= 30000 && WAIT_AWAY_MS <= 30000); let n = 0;
  for (const sc of SCENES) n += await matrix(ofLine(sc)); assert.ok(n > 100, `${n}`); if (FULL) console.log('ch2', n);
});
test('第4部・第5部 第1章の 分かれて 進める 場面でも、続きを 引きつぐ', { timeout: 3600000 }, async () => {
  let n = 0; for (const [map, t] of lines()) { if (map === 'overworld') continue;
    n += await matrix({ id: t.script, map, before: [t.x + Math.floor(t.w / 2), t.y + Math.floor(t.h / 2)], flags: t.show?.all || [], off: t.show?.not || [], flag: null, tread: async (o, q) => { if (!q.s.busy) runScript(o.world, q.s, t.script); await tickN(o.world, 2); } }); }
  assert.ok(n > 40, `${n}`); if (FULL) console.log('part4', n);
});
test('すぐ もどった 時は 今までどおり 一緒に 続き・手伝いの 人が 3分 もどらず 抜けても、リーダーは ボスの 後の 続きから', async () => {
  const sc = ofLine(SCENES[2]), start = async () => { const o = await family(3, sc.flags), { a, b, world } = o; world.offline = false; await put(o, a, 'overworld', [18, 94]); await put(o, o.r, 'overworld', [18, 94]); await put(o, b, sc.map, sc.before); await sc.tread(o, b);
    for (let i = 0; i < 900 && !o.c.flags.c16b_m4 && !(o.fights.size && !world.battles.size && b.s.busy === 'script'); i++) await step(world, [b]); assert.equal(o.fights.size, 1); await put(o, a, sc.map, sc.before); await tread(o, a, [21, 32]); assert.equal(a.s.runId, b.s.runId); return o; };
  { const o = await start(), { a, b, world } = o, run = [...world.runs.values()][0]; gone(o, b, '閉じる'); await sec(o, 20); assert.equal(a.s.busy, 'script', 'まだ 待つ'); b.send({ t: 'vis', hidden: false }); assert.equal(run.init, b.s); assert.ok(await quiet(world, o.bots)); assert.ok(o.c.flags.c16_act2); assert.equal(o.fights.size, 1); }
  { const o = await start(), { a, b, world } = o; gone(o, b, '切れる'); await sec(o, 25); a.flushQueue(); assert.ok(!a.s.busy); assert.ok(toasts(a, /ハナの通信が切れました。\n同じ所へ行くと、続きを見られます/), '案内'); await put(o, a, 'c16b_1', [27, 45]); await sec(o, 200); assert.ok(!world.sessions.has(b.s.id), '抜けた');
    await put(o, a, sc.map, sc.before); await tread(o, a, [21, 32]); assert.equal(a.s.busy, 'script'); assert.ok(await quiet(world, [a, o.r])); assert.ok(o.c.flags.c16_act2); assert.equal(o.fights.size, 1, '戦い直さない'); assert.equal(world.runs.size, 0); }
  { // リーダーも いなく なったら、のこした 続きは 片づける
    const o = await start(), { a, b, world } = o; gone(o, b, '切れる'); await sec(o, 230); assert.equal(world.runs.size, 1); gone(o, a, '切れる'); await sec(o, 230); assert.equal(world.runs.size, 0); }
});
test('でたらめに 閉じる・切れる・もどる・線を ふむ（3人）: 動けない 人も 二重の 戦いも 出ない', { timeout: 3600000 }, async () => {
  const { makeRng } = await import('../public/js/shared/rng.js');
  for (let i = 0; i < (FULL ? 400 : 40); i++) {
    const sc = ofLine(SCENES[i % SCENES.length]), fight = SCENES[i % SCENES.length][6], rnd = makeRng(9000 + i), o = await family(3, sc.flags), { world } = o, log = []; world.offline = false; const st = o.bots.map(() => 'いる'); const D = (n) => rnd.int(0, n - 1);
    for (const q of o.bots) await put(o, q, ...(D(2) ? [sc.map, sc.before] : ['overworld', [18, 94]]));
    for (let k = 0; k < 40; k++) {
      const j = D(3), q = o.bots[j], a = D(6);
      if (st[j] === 'いる') {
        if (a === 0) { gone(o, q, '閉じる'); st[j] = '閉じる'; } else if (a === 1) { gone(o, q, '切れる'); st[j] = '切れる'; } else if (a < 4 && !q.s.busy) { await put(o, q, sc.map, sc.before); if (!q.s.busy) await sc.tread(o, q); } else for (let z = 0; z < 6; z++) await step(world, [q]);
      } else if (a < 2 && world.sessions.has(q.s.id)) { await comeBack(o, q, st[j]); st[j] = 'いる'; } else await sec(o, 1 + D(15));
      log.push(`${j}${st[j]}${a}`); assert.ok(running(o, sc.id) <= 1, `${sc.id} ${i} ${log}`);
    }
    for (let j = 0; j < 3; j++) if (st[j] !== 'いる' && world.sessions.has(o.bots[j].s.id)) await comeBack(o, o.bots[j], st[j]);
    const live = o.bots.filter((q) => world.sessions.has(q.s.id)); assert.ok(await quiet(world, live), `${sc.id} ${i} 動けない ${log}`);
    if (live[0] !== o.a) continue; // リーダーが 抜けた: 物語は そこまで
    for (let z = 0; z < 4 && !o.c.flags[sc.flag]; z++) { await put(o, o.a, sc.map, sc.before); if (!o.a.s.busy) await sc.tread(o, o.a); assert.ok(await quiet(world, live), `${sc.id} ${i} ${log}`); }
    assert.ok(o.c.flags[sc.flag], `${sc.id} ${i} 進めない ${log}`); assert.equal(o.fights.size, fight, `${sc.id} ${i} 戦い ${log}`);
  }
});
