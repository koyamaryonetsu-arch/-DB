// 台本の 見張り（client/game.js の watchStuck）: 返事を 待って いる 間は「止まった」と まちがえない・画面が 止まって いた 間は 数えない
//   回線が 遅い・画面が 重い 時に、場面が 3びょうで おわりに なって いた（stuck:busy）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../public/js/client/game.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { runSteps } from '../public/js/shared/world/scripts.js';
import { Bot } from './helpers.js';

function fake() {
  const box = { children: [], classList: { contains: () => false, remove() {} } };
  const sent = [], ends = [], notes = [], helps = [];
  const g = Object.assign(Object.create(Game.prototype), {
    busy: true, watchRun: null, ackRun: { t: 'ack', runId: 'r1', n: 3, choice: 1 }, battleClosing: false, menuOpen: false, stuckT: null,
    script: { running: false }, input: { busy: false, dir: { x: 0, y: 0 }, stack: [] }, field: { riding: null }, net: { status: 'ok', send: (m) => sent.push(m) }, state: 'field',
    endScript() { ends.push(1); this.busy = false; }, waitNote(on, t) { notes.push(on ? t || 'leader' : null); }, showRescue() { helps.push(1); },
  });
  return { g, box, sent, ends, notes, helps };
}
async function clock(fn) {
  const doc = globalThis.document, now = performance.now.bind(performance);
  let t = 1000;
  const f = fake();
  globalThis.document = { getElementById: () => f.box, querySelectorAll: () => [] };
  performance.now = () => t;
  try { await fn(f, (ms, step = 100) => { for (let k = 0; k < ms; k += step) { t += step; f.g.watchStuck(step, false); } }); } finally { performance.now = now; globalThis.document = doc; }
}
const asked = (f) => f.sent.filter((m) => m.t === 'ack' && m.again).length, resyncs = (f) => f.sent.filter((m) => m.t === 'resync').length;

test('返事を 送った あと: おわりに しない・2びょうから 知らせ・8びょうごとに 同じ 返事（番号と えらんだ 物）で 聞き直す', () => clock((f, run) => {
  run(3500);
  assert.deepEqual([f.ends.length, asked(f), f.notes.at(-1)], [0, 0, '次の場面を待っています…']);
  run(5000);
  assert.deepEqual([f.ends.length, asked(f)], [0, 1]);
  assert.deepEqual(f.sent.at(-1), { t: 'ack', runId: 'r1', n: 3, choice: 1, again: true });
  run(20000);
  assert.deepEqual([f.ends.length, asked(f), resyncs(f)], [0, 3, 0], '何びょう 待っても 場面は 切らない');
}));
test('組の ようすの 表が 出て いる 所でも: 待ちの 知らせと「動けない時はここ」が 出る。文が 出て いる 間は 出ない', () => clock((f, run) => {
  const item = (c) => ({ hidden: false, id: '', classList: { contains: (x) => x === c }, getClientRects: () => [1] });
  f.box.children = [item('dialog')]; run(32000);
  assert.deepEqual([f.notes.some(Boolean), f.helps.length], [false, 0]);
  f.box.children = [item('c14c-board'), item('qs-hud')]; run(2500);
  assert.deepEqual([f.notes.at(-1), f.helps.length], ['次の場面を待っています…', 0]);
  run(28500);
  assert.ok(f.helps.length > 0 && !f.ends.length);
}));
test('番号の ない 前の 版の サーバー: 1回だけ resync で 聞く', () => clock((f, run) => {
  f.g.ackRun = { t: 'ack', runId: 'r1' };
  run(30000);
  assert.deepEqual([f.ends.length, asked(f), resyncs(f)], [0, 0, 1]);
}));
test('聞き直しの 答えは、まだ 待って いる 時だけ 使う（もとの 答えが 先に 来たら 捨てる ＝ 同じ 場面を 2回 出さない）', () => {
  const { g } = fake(), st = (m) => g.staleAgain(m);
  const script = (n, runId = 'r1') => ({ t: 'script', runId, n, again: true }), end = { t: 'scriptEnd', runId: 'r1', again: true }, fight = { t: 'battleStart', runId: 'r1', snap: { id: 'b1' }, again: true };
  assert.deepEqual([st(script(4)), st(end), st(fight)], [false, false, false]);
  assert.deepEqual([st(script(3)), st(script(4, 'r0'))], [true, true]);
  g.ackRun.fights = ['b1']; assert.equal(st(fight), true); assert.equal(st({ ...fight, snap: { id: 'b2' } }), false, '続けて 2つ目の 戦いの 知らせが とどいて いない 時は 使う'); assert.equal(st(script(4)), false);
  g.ackRun = null; assert.deepEqual([st(script(4)), st(end), st(fight), st({ t: 'script', runId: 'r1', n: 4 })], [true, true, true, false]);
});
test('戦いの けっかを 読んで いる 間に、つづきと 聞き直しの 答えが 両方 来ても、つづきは 1回だけ', async () => {
  const { g } = fake(), got = []; let open;
  const closed = new Promise((r) => { open = r; });
  Object.assign(g, { waiters: [], battleCount: 1, waitBattleClosed: () => closed, script: { running: false, enqueue: (m) => got.push(m) } });
  const a = g.onMessage({ t: 'script', runId: 'r1', n: 4, steps: [] }), b = g.onMessage({ t: 'script', runId: 'r1', n: 4, steps: [], again: true });
  open(); await a; await b;
  assert.deepEqual(got.map((m) => !!m.again), [false]);
});
test('前の 台本の おわりの 知らせが、次の 台本の 始まった あとに おくれて 来ても、次の 台本を 終わらせない', async () => {
  const { g, ends } = fake(), got = [];
  Object.assign(g, { waiters: [], battleCount: 0, clearScene() { got.push('clear'); }, waitBattleClosed: async () => {}, script: { running: false, enqueue: (m) => got.push(m.runId) } });
  await g.onMessage({ t: 'script', runId: 'r1', n: 1, steps: [] });
  await g.onMessage({ t: 'script', runId: 'r2', n: 1, steps: [] });
  g.script.running = true; g.ackRun = null;
  await g.onMessage({ t: 'scriptEnd', runId: 'r1', cut: true });
  assert.deepEqual([g.scriptEnded, g.busy, ends.length, got], [false, true, 0, ['r1', 'r2']]);
  g.script.running = false; g.ackRun = { t: 'ack', runId: 'r2', n: 1 }; // 次の 台本の 返事を 待って いる 時も おなじ
  await g.onMessage({ t: 'scriptEnd', runId: 'r1' }); await g.onMessage({ t: 'scriptEnd', runId: 'r1', again: true });
  assert.deepEqual([g.scriptEnded, ends.length, g.ackRun?.runId], [false, 0, 'r2']);
  await g.onMessage({ t: 'scriptEnd', runId: 'r2' });
  assert.deepEqual([g.scriptEnded, ends.length, g.busy], [true, 1, false], '自分の おわりの 知らせでは 終わる');
});
async function player(seed) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false }), bot = new Bot(world, 'コウ');
  await bot.login(); await bot.createAndPlay('warrior'); await bot.settle();
  return { world, bot, s: bot.s, tick: () => new Promise((r) => setImmediate(r)) };
}
const win = (ctx) => { for (const e of ctx.battle.enemies) if (e.alive) ctx.battle.kill(e); ctx.battle.checkEnd(); };
const TWO = [['say', null, 'はじめ'], ['battle', 'shadow_attack'], ['battle', 'treant'], ['gold', 100], ['choice', 'どっち？', ['左', '右'], [[['flag', 'tw_left']], [['flag', 'tw_right']]]], ['say', null, 'おわり'], ['flag', 'tw_end']];
test('1つの 台本に 戦いが 2つ: 2つ目の 間に 1つ目の 返事の 聞き直しが 来ても、2つ目の 今の ようすだけ（古い 戦いは 出ない・やり直しに ならない）', async () => {
  const { world, bot, s, tick } = await player(8), { g } = fake();
  runSteps(world, s, TWO); await tick();
  const m1 = bot.msgs.filter((m) => m.t === 'script').at(-1), ack = { t: 'ack', runId: m1.runId, n: m1.n }; bot.queue = [];
  g.ackRun = { ...ack, fights: [] };
  bot.send(ack); await tick();
  const b1 = world.battles.get(s.battleId); g.ackRun.fights.push(b1.battle.id); win(b1);
  for (let i = 0; i < 400 && (!s.battleId || s.battleId === b1.battle.id); i++) { world.tick(50); await tick(); }
  const b2 = world.battles.get(s.battleId); assert.ok(b2 && b2 !== b1);
  b2.battle.enemies[0].hp -= 1; const hp = b2.battle.enemies[0].hp, n = bot.msgs.length;
  bot.send({ ...ack, again: true }); await tick();
  const got = bot.msgs.slice(n).filter((m) => ['battleStart', 'script', 'scriptEnd', 'enter'].includes(m.t));
  assert.deepEqual(got.map((m) => [m.t, m.snap.id, m.again, m.resume]), [['battleStart', b2.battle.id, true, true]]);
  assert.ok(world.battles.get(s.battleId) === b2 && b2.battle.enemies[0].hp === hp && world.battles.size === 1, '戦いは その まま');
  assert.equal(g.staleAgain(got[0]), false, '2つ目を まだ 見て いない 画面は、ここから 入れる');
  g.ackRun.fights.push(b2.battle.id); assert.equal(g.staleAgain(got[0]), true, 'もう 戦って いる 画面は、出し直さない');
});
for (const old of [true, false]) test(`${old ? '前の 版の 画面（番号の ない 返事）' : '今の 画面'}: 戦い 2つと えらぶ 所の ある 台本を 最後まで`, async () => {
  const { world, bot, s, tick } = await player(9); bot.oldAck = old; bot.choice = 1; const g0 = s.char.gold, seen = [];
  const h = world.handle.bind(world); world.handle = (x, m, c) => { if (m.t === 'ack') seen.push(m.n); return h(x, m, c); };
  runSteps(world, s, TWO); let k = 0, last = null;
  for (let i = 0; i < 2000 && (world.runs.size || bot.queue.length); i++) { bot.flushQueue(); const c = world.battles.get(s.battleId); if (c && c !== last && !c.battle.over) { last = c; k++; win(c); } world.tick(50); await tick(); }
  assert.ok(!world.runs.size && s.busy === null && s.char.flags.tw_end && s.char.flags.tw_right && !s.char.flags.tw_left);
  assert.deepEqual([k, seen], [2, old ? [undefined, undefined, undefined] : [1, 2, 3]]);
  assert.ok(s.char.gold >= g0 + 100);
});
test('サーバー: 同じ 返事が 2回 とどいても 1つしか 進まない・聞き直しには いまの ところ・終わって いれば おわり・番号の ない 前の 版の 画面も 進む', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(5), rateLimit: false }), bot = new Bot(world, 'コウ');
  await bot.login(); await bot.createAndPlay('warrior'); await bot.settle();
  const s = bot.s, tick = () => new Promise((r) => setImmediate(r)), got = [];
  const send0 = world.send.bind(world); world.send = (to, m) => { if (to === s) got.push(m); if (m.t !== 'script') send0(to, m); }; // 台本は bot に わたさない（自分で 返事を する）
  const g0 = s.char.gold, last = () => got.filter((m) => m.t === 'script').at(-1);
  runSteps(world, s, [['say', null, '一'], ['sync'], ['gold', 100], ['choice', 'どっち？', ['左', '右'], [[['flag', 'sa_left']], [['flag', 'sa_right']]]], ['say', null, '二'], ['sync'], ['flag', 'sa_end']]);
  await tick();
  const a = last(); assert.equal(a.n, 1);
  bot.send({ t: 'ack', runId: a.runId, n: 1 }); await tick();
  const b = last(); assert.equal(b.n, 2);
  bot.send({ t: 'ack', runId: a.runId, n: 1 }); await tick(); // おくれて きた 同じ 返事
  assert.ok(last() === b && !s.char.flags.sa_left, 'つぎの「どっち？」に かってに 答えない');
  const k = got.length; bot.send({ t: 'ack', runId: a.runId, n: 1, again: true }); await tick();
  const c = last(); assert.ok(got.length === k + 1 && c.again && c.n === 2 && c.steps.length === b.steps.length, 'いまの ところだけを もう一度');
  bot.send({ t: 'ack', runId: a.runId, n: 2, choice: 1, again: true }); await tick(); // 返事が とどいて いなかった 時は、聞き直しが 返事に なる
  assert.ok(s.char.flags.sa_right && !s.char.flags.sa_left && last().n === 3);
  bot.send({ t: 'ack', runId: a.runId }); await tick(); // 前の 版の 画面
  assert.ok(s.char.flags.sa_end && s.busy === null && s.char.gold === g0 + 100);
  bot.send({ t: 'ack', runId: a.runId, n: 3, again: true });
  assert.deepEqual(got.at(-1), { t: 'scriptEnd', runId: a.runId, again: true });
});
test('返事を 待って いない（台本が ないのに「台本中」）: 今までどおり 3びょうで 動ける', () => clock((f, run) => {
  f.g.ackRun = null;
  run(2900); assert.equal(f.ends.length, 0);
  run(400); assert.equal(f.ends.length, 1);
}));
test('通信が 切れて いる 間は 聞かない（つなぎ直しに まかせる）', () => clock((f, run) => {
  f.g.net.status = 'lost';
  run(20000);
  assert.deepEqual([f.ends.length, asked(f)], [0, 0]);
}));
test('画面が 止まって いた 間（スマホを 閉じて いた）は 数えない', () => clock((f, run) => {
  f.g.ackRun = null;
  run(500); run(60000, 60000);
  assert.equal(f.ends.length, 0);
  run(2000); assert.equal(f.ends.length, 1);
}));
