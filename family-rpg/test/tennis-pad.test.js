// テニスを コントローラーだけで: 扉（練習）→ 遊び方 → ★ → 職業と 装備・準備 → 試合 → 結果 → もう一度 → 広間。本物の Input・えらぶ 画面・サーバーの 世界（絵だけ なし）。組分けも
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, fdOf, markClear } from '../public/js/shared/data/family-dungeon.js';
import { LOBBY_ROOM, FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { Input } from '../public/js/client/input.js';
import { TennisGame } from '../public/js/client/tennis.js';
import { TennisUi } from '../public/js/client/tennis-ui.js';
import { crew, tick } from './famdun-play.js';
import { answers } from './qb-helpers.js';
import { clock } from './race-play.js';
import { TennisBot } from './tennis-play.js';
import { El, hands, size, dom } from './fd-dom.js';

const R = LOBBY_ROOM;
class PadBot extends TennisBot {
  constructor(world, bot, opt = {}) {
    super(world, bot, { skill: 1, ...opt }); const g = this.g, down = this.down_ = new Set(), I = Object.create(Input.prototype), read = TennisGame.prototype.read, push = TennisGame.prototype.push; this.snds = []; this.kits = 0;
    this.gp = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ get pressed() { return down.has(i); } })) };
    Object.assign(I, { stack: [], held: new Set(), stick: {}, hot: null, pad: { prev: {}, dir: { x: 0, y: 0 }, repeat: {}, run: false, on: true }, quickPad: 6 }); g.game.input = this.I = I; g.snd = (id) => this.snds.push(id); g.game.fdKit = { openRace: () => { this.kits++; }, close() {} }; g.game.me = bot.s.char;
    const open = g.open; g.open = () => { open(); this.root = new El('div'); g.ui = new TennisUi(this.root, g); g.ui.thumb = () => new El('canvas'); g.hud.dir = { x: 0, y: 0 }; I.hot = (a) => g.key(a); I.hotDirs = () => !!g.ui.navs(); }; g.close = () => { g.el = g.st = null; I.hot = I.hotDirs = null; };
    g.pad = () => this.gp; g.push = (k) => { if (!this.hands) g.press.push(k); else push.call(g, k); }; g.read = () => (this.hands ? read.call(g) : this.think());
  }
  tap() {} // 道具の「じどうで えらぶ」は 使わない
  step(dt) { const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [this.gp] }, configurable: true }); try { this.I.update(); super.step(dt); if (this.g.st) this.g.ui.update(this.g, clock.now); } finally { if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator; } }
  get ring() { const u = this.g.ui; return [...u.cards, ...u.btns, ...u.askB].filter((b) => b.c.has('pad-focus') && (u.askB.includes(b) ? !u.askBox.hidden : true)).map((b) => b.text.replace(/\s+/g, ' ').trim()); }
}
const lobby = async (seed, n) => { const o = await crew(seed, n); for (const b of o.bots) { o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); markClear(b.s.char, fdOf('chase'), 1); } return o; };
const find = async (H, p, re, keys = ['down', 'right']) => { for (let i = 0; i < 14 && !re.test(p.ring.join()); i++) await H.push(p, keys[i % keys.length]); assert.match(p.ring.join(), re); };

for (const [name, w, h] of [['横', 844, 390], ['縦', 390, 844]]) test(`${name}の 画面: 扉から 結果まで、コントローラーだけで 通る`, { timeout: 600000 }, () => dom(async () => {
  size(w, h); const wide = w > h, { world, bots } = await lobby(7, 1), b = bots[0], next = wide ? 'right' : 'down', prev = wide ? 'left' : 'up';
  answers(b, [['練習する', (l) => l[2].findIndex((o) => String(o.label ?? o).includes('練習する'))], ['', 0]]); world.placeSession(b.s, FD_LOBBY, R.x + 15.5, R.y + 1.5, 'up', true); b.send({ t: 'interact', kind: 'tile', x: R.x + 15, y: R.y }); for (let i = 0; i < 80 && b.s.map === FD_LOBBY; i++) await tick(world, bots); assert.match(b.s.map, /^famdun_tennis/, '扉 → 中'); answers(b, []);
  const p = new PadBot(world, b), H = hands(world, bots, [p]), g = p.g; g.game.field.mapId = b.s.map; await H.until(() => g.st, 600, '始まる'); await H.run(20);
  assert.match(p.ring.join(), /家族で対戦/); assert.equal(p.ring.length, 1); await H.push(p, next); assert.match(p.ring.join(), /ボスに挑む/); await H.push(p, prev); await H.push(p, 'a'); assert.equal(g.ui.step, 'course'); assert.equal(g.st.opt.mode, 'vs');
  assert.match(p.ring.join(), /草原の村のコート/); await H.push(p, next); assert.match(p.ring.join(), /？？？/); assert.equal(g.st.opt.star, 1); p.snds.length = 0; await H.push(p, 'a'); assert.deepEqual([g.st.ph, p.snds.at(-1)], ['menu', 'cancel']); await H.push(p, 'b'); assert.equal(g.ui.step, 'mode', 'B … もどる'); await H.push(p, 'a');
  await find(H, p, /これに決める/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'ride', 200, 'したくへ'); assert.match(p.ring.join(), /準備よし/, 'はじめは「準備よし」'); assert.match(g.ui.box.text, /コンピューター/);
  if (g.st.kit) { await find(H, p, /職業と装備/, ['left']); await H.push(p, 'a'); assert.equal(p.kits, 1); } await H.push(p, 'b'); await H.until(() => g.st.ph === 'menu', 200, 'B … もどる'); await H.push(p, 'a'); await find(H, p, /これに決める/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'ride', 200);
  await H.push(p, 'start'); assert.deepEqual(p.ring, ['続ける'], 'START … 帰る？'); await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, true); await find(H, p, /準備よし/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'race' && g.srv() > g.st.G.t0 - 1500, 4000, '試合'); const G = g.st.G;
  p.hands = true; G.sv = null; assert.equal(p.I.hotDirs(), false); const x0 = g.st.my.x; p.gp.axes[0] = 1; await H.run(20); assert.ok(g.st.my.x > x0 + 0.8, '走る'); p.gp.axes[0] = 0; p.down_.add(12); const y0 = g.st.my.y; await H.run(20); assert.ok(g.st.my.y > y0 + 0.5, '十字キーで 前へ'); p.down_.clear();
  g.press = []; const got = []; g.swing = (k) => got.push(k); await H.until(() => g.srv() > G.t0 + 50, 400); for (const k of ['a', 'b', 'x', 'y']) await H.push(p, k); assert.deepEqual(got, ['hit', 'high', 'skill', 'soft']); delete g.swing;
  p.gp.axes[0] = 1; await H.push(p, 'start'); assert.equal(g.ui.askBox.hidden, false); const x1 = g.st.my.x; await H.run(10); assert.ok(Math.abs(g.st.my.x - x1) < 0.6, '「帰る？」の 間は 走らない'); p.gp.axes[0] = 0; await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, true); p.hands = false;
  await H.until(() => g.st.ph === 'result', 60000, '結果'); p.down_.add(0); await H.run(6); p.down_.delete(0); await H.run(6); assert.equal(g.st.ph, 'result', 'A の 連打では 決まらない'); assert.match(g.ui.box.text, /練習　おわり/); await H.run(60);
  await H.push(p, 'left'); assert.match(p.ring.join(), /もう一度/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'menu', 300, 'もう一度'); await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, false); await H.push(p, 'right'); await H.push(p, 'a'); await H.until(() => b.s.map === FD_LOBBY, 600, '広間へ');
}));
test('組分け: えらぶ 人だけが、名前を おして うつせる・くじ。ほかの 人は 動かせない。5人を こえる 片よりは できない', { timeout: 300000 }, () => dom(async () => {
  size(844, 390); const { world, bots } = await lobby(9, 4), run = startFdRun(world, bots.map((b) => b.s), 'tennis', 1), ps = bots.map((b) => new PadBot(world, b)), H = hands(world, bots, ps), [p, q] = ps; ps.forEach((x, i) => { x.g.game.field.mapId = bots[i].s.map; });
  await H.until(() => ps.every((x) => x.g.st), 600); await H.run(20); for (const k of ['right', 'down', 'a']) await H.push(q, k); assert.equal(run.st.ph, 'menu'); assert.deepEqual(q.ring, []); await H.push(p, 'a'); await find(H, p, /これに決める/); await H.push(p, 'a'); await H.until(() => ps.every((x) => x.g.st.ph === 'ride'), 300);
  assert.deepEqual(run.st.opt.teams.map((l) => l.length), [2, 2]); q.g.ui.btns.length && await find(H, q, /準備よし/); assert.ok(!q.g.ui.btns.some((b) => /くじ|戻る/.test(b.text))); const was = JSON.stringify(run.st.opt.teams); q.g.ev(['t', 0]); q.g.ev(['T']); q.g.send(true); await H.run(20); assert.equal(JSON.stringify(run.st.opt.teams), was);
  const name = p.g.st.ps.get(run.st.opt.teams[0][0]).name, i = run.st.opt.teams[0][0]; await find(H, p, new RegExp(`^${name}`), ['left']); await H.push(p, 'a'); await H.run(20); assert.ok(run.st.opt.teams[1].includes(i), '移る'); const T = run.st.opt.teams; assert.ok(T.every((l) => l.length >= 1 && l.length <= 3)); for (const x of ps) assert.deepEqual(x.g.st.opt.teams, T);
  await find(H, p, /くじで決める/); await H.push(p, 'a'); await H.run(20); assert.deepEqual(run.st.opt.teams.map((l) => l.length).sort(), [2, 2]); assert.deepEqual(run.st.opt.teams.flat().sort(), [0, 1, 2, 3]);
}));
test('コンピューターの 強さ: 3人の 時だけ 行が 出る。えらぶ 人が コントローラーで かえると、全員に 同じ 強さが 見える。組を 移すと、相手と 味方が かわる', { timeout: 300000 }, () => dom(async () => {
  size(390, 844); for (const n of [3, 2]) {
    const { world, bots } = await lobby(11, n), run = startFdRun(world, bots.map((b) => b.s), 'tennis', 1), ps = bots.map((b) => new PadBot(world, b)), H = hands(world, bots, ps), [p] = ps; ps.forEach((x, i) => { x.g.game.field.mapId = bots[i].s.map; });
    await H.until(() => ps.every((x) => x.g.st), 600); await H.run(20); await H.push(p, 'a'); await find(H, p, /これに決める/); await H.push(p, 'a'); await H.until(() => ps.every((x) => x.g.st.ph === 'ride'), 300); if (n < 3) { assert.doesNotMatch(p.g.ui.box.text, /最強/); continue; }
    assert.ok(ps.slice(1).every((x) => /のコンピューターふつう/.test(x.g.ui.box.text.replace(/\s/g, '')) && !x.g.ui.btns.some((b) => /最強/.test(b.text)))); await find(H, p, /最強/, ['left']); await H.push(p, 'a'); await H.run(20); assert.equal(run.st.opt.cpu, 3); assert.match(p.ring.join(), /最強/, 'わくは そのまま'); for (const x of ps.slice(1)) assert.match(x.g.ui.box.text, /最強/);
    const side = () => ps.map((x) => (/味方のコンピューター/.test(x.g.ui.box.text.replace(/\s/g, '')) ? 1 : 0)), want = () => { const T = run.st.opt.teams, k = T[0].length < T[1].length ? 0 : 1; return ps.map((x) => (T[k].includes(x.g.st.me) ? 1 : 0)); }; assert.deepEqual(side(), want()); const was = side().join(); for (let i = 0; i < 3 && side().join() === was; i++) { p.g.ui.move1(i); await H.run(20); assert.deepEqual(side(), want()); } assert.notEqual(side().join(), was);
    await find(H, p, /準備よし/); await H.push(p, 'a'); await H.run(20); assert.ok(run.st.ps.get(p.g.st.me).ok); assert.ok(!p.g.ui.btns.some((b) => /最強|くじ|戻る/.test(b.text))); assert.match(p.g.ui.box.text, /最強/); assert.doesNotMatch(p.g.ui.box.text, /名前を押すと/); // 「準備よし」の 後は、組も 強さも かえられない（画面も サーバーも）
    const T = JSON.stringify(run.st.opt); p.g.ui.move1(0); p.g.ev(['T']); p.g.ev(['o', { cpu: 0 }]); p.g.send(true); await H.run(20); assert.equal(JSON.stringify(run.st.opt), T); assert.equal(run.st.ph, 'ride');
  }
}));
