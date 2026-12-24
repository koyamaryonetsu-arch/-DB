// 点検: 遅い・ゆれる・切れる 回線で、本物の サーバー（ScriptRun）と 本物の 画面の しょり（onMessage・ScriptPlayer・watchStuck）を つないで、
//   場面が 最後まで 進む・ごほうびと しるしが ちょうど 1回・だれも 動けない ままに ならない、を たしかめる（時計は にせもの。文は 自動で 送る）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../public/js/client/game.js';
import { ScriptPlayer } from '../public/js/client/ui/script.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { runScript } from '../public/js/shared/world/scripts.js';
import { itemCount } from '../public/js/shared/stats.js';
import { makeRng } from '../public/js/shared/rng.js';
import { addPlayer, fixedWorld, place } from './c9a-play.js';
import { joinParty } from './qb-helpers.js';
import { Bot } from './helpers.js';

const SEEDS = Number(process.env.SEEDS || 3), VERBOSE = !!process.env.VERBOSE;
let T = 1000; // 画面の 時計（ミリびょう）
const real = performance.now.bind(performance);
const box = { children: [], classList: { contains: () => false, remove() {}, add() {}, toggle() {} }, append() {}, hidden: false, innerHTML: '' };
const flushMicro = async () => { for (let i = 0; i < 3; i++) await new Promise((r) => setImmediate(r)); };

const story = (id, fn) => { SCRIPTS[id] = fn; STORY_SCRIPTS.add(id); };
const ASK = (k) => ['choice', 'どっち？', ['左', '右'], [[['flag', `zc_l${k}`], ['gold', 10]], [['flag', `zc_r${k}`], ['gold', 10]]]];
story('zc_long', () => [['say', null, '一'], ['sync'], ['gold', 100], ['item', 'herb', 1], ASK(1), ASK(2), ['sync'], ['item', 'herb', 1], ['say', null, '二'], ['sync'], ASK(3), ['flag', 'zc_end']]);
story('zc_fight', () => [['battle', 'shadow_attack'], ['item', 'herb', 1], ['battle', 'treant'], ['gold', 100], ASK(1), ['say', null, '二'], ['flag', 'zc_end']]);
story('zc_short', () => [['flag', 'zc_s'], ['item', 'herb', 1]]);

class Phone { // 1台の 画面
  constructor(world, P, net) {
    Object.assign(this, { world, P, cfg: net, up: [], down: [], timers: [], log: [], upAt: 0, downAt: 0 });
    const g = this.g = Object.assign(Object.create(Game.prototype), {
      busy: false, watchRun: null, ackRun: null, curRun: null, scriptEnded: false, battleClosing: false, menuOpen: false, stuckT: null, state: 'field', waiters: [], battleCount: 0, battle: null, battleWaiters: [],
      input: { busy: false, dir: { x: 0, y: 0 }, stack: [] }, field: { riding: null, finishMoves() {}, moveActor() {}, actors: new Map() }, sky: { scriptEnd() {} }, me: { name: P.bot.name },
      net: { status: 'ok', mode: 'server', send: (m) => this.sendUp(m) }, menu: { close() {} }, hud: {},
    });
    g.waitNote = () => {}; g.clearScene = () => {}; g.showRescue = () => { this.help ||= T; };
    g.endScript = () => { g.busy = false; this.log.push([T, 'end']); };
    g.resetUI = () => { g.script.reset(); g.battle = null; g.battleClosing = false; g.battleWaiters = []; g.busy = false; g.scriptEnded = false; g.watchRun = g.ackRun = g.curRun = null; };
    g.script = new ScriptPlayer(g);
    g.script.closeDialog = () => {};
    g.script.step = (st) => new Promise((r) => { this.timers.push([T + 200 + net.rng.next() * net.read, () => r(st[0] === 'choice' ? 1 : null)]); });
    // 戦いの 画面は かんたんに（聞き直しの 見分け・数え方・けっかを 読む 間 は 本物と 同じ 順）
    g.onBattleStart = (m) => {
      if (g.staleAgain(m)) return;
      g.battleCount += 1;
      if (g.ackRun) (g.ackRun.fights ||= []).push(m.snap?.id);
      g.script.skipForBattle(); g.battle = { id: m.snap.id }; g.state = 'battle';
      this.timers.push([T + 1500, () => { const c = world.battles.get(m.snap.id); if (c && !c.battle.over) { for (const e of c.battle.enemies) if (e.alive) c.battle.kill(e); c.battle.checkEnd(); } }]);
    };
    g.onBattleEnd = (m) => {
      const b = g.battle; if (!b) { g.net.send({ t: 'resultDone' }); return; }
      g.battleClosing = true;
      this.timers.push([T + 300 + net.rng.next() * 9000, () => {
        g.net.send({ t: 'resultDone' }); if (g.battle !== b) return;
        g.battle = null; g.state = 'field'; g.battleClosing = false; const ws = g.battleWaiters; g.battleWaiters = []; for (const w of ws) w();
      }]);
    };
    this.hook();
  }
  hook() { const bot = this.P.bot; this.conn = bot.conn; bot.queue = []; const c = this.conn; bot.conn.send = (m) => { if (this.conn === c) this.sendDown(JSON.parse(JSON.stringify(m))); }; }
  lag() { const { rng, lag } = this.cfg; return rng.next() < 0.25 ? lag * 3 * rng.next() : lag * 0.3 * rng.next(); }
  sendUp(m) { if (this.g.net.status !== 'ok') return; const c = this.conn; this.upAt = Math.max(this.upAt, T + this.lag()); this.up.push([this.upAt, JSON.parse(JSON.stringify(m)), c]); }
  sendDown(m) { this.downAt = Math.max(this.downAt, T + this.lag()); this.down.push([this.downAt, m]); }
  cut() { this.g.net.status = 'lost'; this.up = []; this.down = []; const { s, conn } = this.P.bot; this.conn = null; this.world.disconnect(s, conn); this.cutAt = T; }
  async back() {
    const b = new Bot(this.world, this.P.bot.name); const got = []; b.conn.send = (m) => { b.onMsg(JSON.parse(JSON.stringify(m))); got.push(m); };
    await b.login(); b.send({ t: 'play', id: this.P.c.id }); assert.ok(b.resumed); b.s.repelUntil = 1e15;
    this.P.bot = b; this.hook(); this.g.net.status = 'ok'; this.upAt = this.downAt = T; for (const m of got) this.sendDown(JSON.parse(JSON.stringify(m)));
  }
  async step() {
    const g = this.g;
    while (this.up.length && this.up[0][0] <= T) { const [, m, c] = this.up.shift(); if (c === this.conn && c) this.world.handle(this.P.bot.s, m, c); }
    while (this.down.length && this.down[0][0] <= T) {
      const m = this.down.shift()[1];
      if (m.t === 'enter') { g.resetUI(); g.state = 'field'; this.log.push([T, 'enter']); }
      else if (['script', 'scriptEnd', 'battleStart', 'battleEnd'].includes(m.t)) { this.log.push([T, m.t, m.runId, m.n, m.again ? 'again' : '']); g.onMessage(m); }
      await flushMicro();
    }
    const due = this.timers.filter((t) => t[0] <= T); this.timers = this.timers.filter((t) => t[0] > T); for (const t of due) t[1]();
    await flushMicro();
    if (g.state === 'field') g.watchStuck(100, !g.busy);
  }
  quiet() { return !this.up.some((x) => x[1].t !== 'clientError') && !this.down.some((x) => ['script', 'scriptEnd', 'enter', 'battleStart', 'battleEnd'].includes(x[1].t)) && !this.g.busy && !this.g.script.running && this.g.state === 'field' && this.g.net.status === 'ok'; }
}
const at = { map: 'overworld', x: 18, y: 94 };
async function play(seed, ids, { lag, cuts = 0, twice = false }) {
  const rng = makeRng(seed * 7 + 3), world = fixedWorld(3000 + seed, { offline: false });
  const A = await addPlayer(world, 'パパ', 'c2_clear'), B = await addPlayer(world, 'ユイ', 'c2_clear');
  joinParty(world, A.bot, B.bot);
  await place(A.bot, at.map, at.x, at.y, 'up', { bots: [B.bot] }); await place(B.bot, at.map, at.x + 1, at.y, 'up', { bots: [A.bot] });
  const net = { rng, lag, read: 3000 }, ps = [new Phone(world, A, net), new Phone(world, B, net)];
  if (twice) for (const p of ps) { const f = p.sendUp.bind(p); p.sendUp = (m) => { f(m); if (m.t === 'ack') f(m); }; p.g.net.send = (m) => p.sendUp(m); }
  const before = [A, B].map((p) => ({ herb: itemCount(p.c, 'herb') }));
  const golds = []; for (const [i, p] of [A, B].entries()) { let v = p.c.gold; golds[i] = []; Object.defineProperty(p.c, 'gold', { configurable: true, enumerable: true, get: () => v, set: (x) => { golds[i].push(x - v); v = x; } }); }
  const cutAt = Array.from({ length: cuts }, () => [T + rng.next() * 40000, Math.floor(rng.next() * 2), 1000 + rng.next() * 14000]).sort((a, b) => a[0] - b[0]);
  let i = 0, idle = 0; const t0 = T;
  for (; T - t0 < 900000; T += 100) {
    if (i < ids.length && !A.bot.s.busy && !B.bot.s.busy && !A.bot.s.away && !B.bot.s.away && !world.runs.size && (i === 0 || ids[i] === 'zc_short' || ps.every((p) => p.quiet()))) { if (runScript(world, A.bot.s, ids[i])) i++; }
    if (cutAt.length && T >= cutAt[0][0]) { const c = cutAt.shift(), p = ps[c[1]]; if (p.g.net.status === 'ok') { p.cut(); p.backAt = T + c[2]; } }
    for (const p of ps) if (p.backAt && T >= p.backAt) { p.backAt = 0; await p.back(); }
    world.tick(100); await flushMicro();
    for (const p of ps) await p.step();
    idle = i === ids.length && !world.runs.size && !world.battles.size && ps.every((p) => p.quiet() && !p.P.bot.s.busy) ? idle + 1 : 0;
    if (idle > 30) break;
  }
  const again = ps[0].log.filter((x) => x[4] === 'again').length;
  const res = { seed, sec: Math.round((T - t0) / 1000), done: idle > 30, help: ps.map((p) => (p.help ? Math.round((p.help - t0) / 1000) : 0)), again, asks: world.data.errorLog?.map((e) => e.where) || [], golds, herb: [A, B].map((p, k) => itemCount(p.c, 'herb') - before[k].herb), A, B, ps };
  if (VERBOSE || !res.done) console.log(JSON.stringify({ ...res, A: 0, B: 0, ps: 0, tail: res.done ? undefined : ps.map((p) => [p.log.slice(-12), p.g.busy, p.g.watchRun, p.g.curRun, p.g.ackRun, p.g.script.running, p.g.state, p.P.bot.s.busy, p.P.bot.s.runId]) }));
  return res;
}
async function withClock(fn) {
  const doc = globalThis.document, d0 = Date.now;
  globalThis.document = { getElementById: () => box, querySelectorAll: () => [] }; performance.now = () => T;
  const base = d0(); Date.now = () => base + T;
  try { await fn(); } finally { performance.now = real; globalThis.document = doc; Date.now = d0; }
}
const count = (l, n) => l.filter((x) => x === n).length;
for (const [name, opt] of [['ふつう', { lag: 300 }], ['とても 遅い（ときどき 30びょう）', { lag: 10000 }], ['とても 遅い＋返事が いつも 2回 とどく', { lag: 10000, twice: true }], ['遅い＋切れて もどる', { lag: 6000, cuts: 4 }]]) {
  test(`${name}: 続く 文と えらぶ 所 → すぐ 次の 短い 台本`, () => withClock(async () => {
    for (let s = 0; s < SEEDS; s++) {
      const r = await play(s, ['zc_long', 'zc_short'], opt), f = r.A.c.flags, m = `seed ${s}`;
      assert.ok(r.done, `${m} 終わらない`);
      assert.ok(f.zc_end && f.zc_s && f.zc_r1 && f.zc_r2 && f.zc_r3 && !f.zc_l1 && !f.zc_l2 && !f.zc_l3, `${m} しるし ${JSON.stringify(Object.keys(f).filter((k) => k.startsWith('zc')))}`);
      assert.deepEqual([count(r.golds[0], 100), count(r.golds[0], 10), r.herb[0]], [1, 3, 3], m);
      if (!opt.cuts) assert.deepEqual([count(r.golds[1], 100), count(r.golds[1], 10), r.herb[1]], [1, 3, 3], `${m} いっしょの 人`);
      else assert.ok(count(r.golds[1], 100) <= 1 && count(r.golds[1], 10) <= 3 && r.herb[1] <= 3, `${m} いっしょの 人`);
    }
  }));
  test(`${name}: 戦いから 始まる 台本（戦い 2つ）→ すぐ 次の 短い 台本`, () => withClock(async () => {
    for (let s = 0; s < SEEDS; s++) {
      const r = await play(100 + s, ['zc_fight', 'zc_short'], opt), f = r.A.c.flags, m = `seed ${s}`;
      assert.ok(r.done, `${m} 終わらない`);
      assert.ok(f.zc_end && f.zc_s && f.zc_r1 && !f.zc_l1, `${m} しるし`);
      assert.deepEqual([count(r.golds[0], 100), count(r.golds[0], 10)], [1, 1], m);
    }
  }));
}
