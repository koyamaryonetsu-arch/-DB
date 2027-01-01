// レースを コントローラーだけで: 扉（練習）→ 遊び方 → ★ → 乗り物 → 走る → 結果 → もう一度 → 広間。本物の Input・えらぶ 画面・サーバーの 世界（絵だけ なし）
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, fdOf, markClear } from '../public/js/shared/data/family-dungeon.js';
import { LOBBY_ROOM, FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { Input } from '../public/js/client/input.js';
import { RaceGame } from '../public/js/client/race.js';
import { RaceUi } from '../public/js/client/race-ui.js';
import { crew, tick } from './famdun-play.js';
import { answers } from './qb-helpers.js';
import { RaceBot, clock } from './race-play.js';
import { El, hands, size, dom } from './fd-dom.js';

const R = LOBBY_ROOM, RIDES = ['horse', 'carpet', 'bicycle', 'unicycle', 'cloud', 'pegasus', 'book', 'taxi'];
class PadBot extends RaceBot { // 走りは 人の まねの 指を コントローラーで。えらぶ のは press だけ
  constructor(world, bot, opt = {}) {
    super(world, bot, { skill: 1, ...opt }); const g = this.g, down = this.down_ = new Set(), I = Object.create(Input.prototype); this.snds = [];
    this.gp = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ get pressed() { return down.has(i); } })) };
    Object.assign(I, { stack: [], held: new Set(), stick: {}, hot: null, pad: { prev: {}, dir: { x: 0, y: 0 }, repeat: {}, run: false, on: true }, quickPad: 6 }); g.game.input = this.I = I; g.snd = (id) => this.snds.push(id);
    g.open = () => { g.el = { remove() {} }; g.view = { ready: () => true, track() {}, shake: 0, art: { frames() {}, still: () => null } }; g.hud = { say() {}, off() {}, skill() {}, on: {} }; g.keys = new Set(); this.root = new El('div'); g.ui = new RaceUi(this.root, g); g.ui.thumb = () => new El('canvas'); g.ui.stills = null; I.hot = (a) => g.key(a); I.hotDirs = () => !!g.ui.navs(); };
    g.close = () => { g.el = g.st = null; I.hot = I.hotDirs = null; };
    const think = () => this.think(), read = RaceGame.prototype.read; g.pad = () => this.gp; g.read = () => { if (!this.hands) { const i = think(); this.gp.axes[0] = i.x * 0.9; down[i.brake ? 'add' : 'delete'](1); down[i.skill ? 'add' : 'delete'](0); this.used = true; } const o = read.call(g); if (!this.hands) this.read_ = o; return o; };
  }
  press() {} // 道具の「じどうで えらぶ」は 使わない
  step(dt) { const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator'); Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [this.gp] }, configurable: true }); try { if (this.g.st && this.g.st.ph !== 'race' && this.used) { this.used = false; this.down_.clear(); if (!this.keep) this.gp.axes[0] = 0; } this.I.update(); super.step(dt); if (this.g.st) this.g.ui.update(this.g, clock.now); } finally { if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator; } }
  get ring() { const u = this.g.ui; return [...u.cards, ...u.btns, ...u.askB].filter((b) => b.c.has('pad-focus') && (u.askB.includes(b) ? !u.askBox.hidden : true)).map((b) => b.text.replace(/\s+/g, ' ').trim()); }
}
const world_ = async (seed, n) => { const o = await crew(seed, n); for (const b of o.bots) { b.s.char.vehicles = RIDES.slice(); o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); markClear(b.s.char, fdOf('side'), 1); } return o; };
for (const [name, w, h] of [['横', 844, 390], ['縦', 390, 844]]) test(`${name}の 画面: 扉から 結果まで、コントローラーだけで 通る`, { timeout: 600000 }, () => dom(async () => {
  size(w, h); const wide = w > h, { world, bots } = await world_(7, 1), b = bots[0];
  answers(b, [['練習する', (l) => l[2].findIndex((o) => String(o.label ?? o).includes('練習する'))], ['', 0]]); world.placeSession(b.s, FD_LOBBY, R.x + 11.5, R.y + 1.5, 'up', true); b.send({ t: 'interact', kind: 'tile', x: R.x + 11, y: R.y }); for (let i = 0; i < 80 && b.s.map === FD_LOBBY; i++) await tick(world, bots); assert.match(b.s.map, /^famdun_race/, '扉 → 中'); answers(b, []);
  const p = new PadBot(world, b), H = hands(world, bots, [p]), g = p.g; g.game.field.mapId = b.s.map; await H.until(() => g.st, 600, '始まる'); await H.run(20);
  const next = wide ? 'right' : 'down', prev = wide ? 'left' : 'up';
  // 遊び方: スティックでも 十字キーでも。はしでは 止まる
  assert.match(p.ring.join(), /家族で競う/); assert.equal(p.ring.length, 1); await H.push(p, prev); assert.match(p.ring.join(), /家族で競う/, 'はし');
  await H.stick(p, wide ? 1 : 0, wide ? 0 : 1); assert.match(p.ring.join(), /ボスを抜く/); assert.equal(g.st.opt.mode, 'boss'); await H.push(p, prev); assert.equal(g.st.opt.mode, 'family');
  if (!wide) await H.push(p, 'down'); await H.push(p, 'down'); assert.match(p.ring.join(), /1レース/); await H.push(p, 'right'); assert.match(p.ring.join(), /3レース/); assert.equal(g.st.opt.races, 1, 'わくが のる だけ'); await H.push(p, 'a'); assert.equal(g.st.opt.races, 3); assert.match(p.ring.join(), /3レース/, '決めても わくは そのまま'); await H.push(p, 'left'); await H.push(p, 'a'); assert.equal(g.st.opt.races, 1);
  await H.push(p, 'up'); if (!wide) await H.push(p, 'up'); await H.push(p, 'a'); assert.equal(g.ui.step, 'course');
  // ★: 開いて いない 札にも のれるが、決まらない（さわった 時と 同じ「ブッ」）
  await H.push(p, prev); await H.push(p, prev); await H.push(p, prev); await H.push(p, prev); assert.equal(g.st.opt.star, 1); await H.push(p, next); const locked = g.ui.cards[1].c.has('off'); assert.equal(g.st.opt.star, locked ? 1 : 2); if (locked) { assert.match(p.ring.join(), /？？？/); p.snds.length = 0; await H.push(p, 'a'); assert.deepEqual([g.st.ph, g.st.opt.star, p.snds.at(-1)], ['menu', 1, 'cancel']); } await H.push(p, prev);
  await H.push(p, 'b'); assert.equal(g.ui.step, 'mode', 'B … もどる'); await H.push(p, 'a'); for (let i = 0; i < 5; i++) await H.push(p, 'down'); assert.match(p.ring.join(), /これに決める/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'ride', 200, '乗り物へ');
  // 乗り物: おした ままで くりかえし・見えて いない 所は スクロール・「戻る」
  const n = g.st.rides.length, cols = wide ? 4 : 3; assert.ok(n >= 8); const first = g.st.my.ride; await H.push(p, 'right'); assert.notEqual(g.st.my.ride, first); assert.ok(El.seen, '見える 所へ'); assert.equal(g.st.my.ride, g.st.rides[1].id); await H.push(p, 'down'); assert.equal(g.st.my.ride, g.st.rides[1 + cols].id);
  await H.push(p, 'down', 70); assert.match(p.ring.join(), /これで走る/, 'おした まま … いちばん 下の ボタンまで'); await H.push(p, 'left'); assert.match(p.ring.join(), /戻る/); await H.push(p, 'a'); await H.until(() => g.st.ph === 'menu', 200, '戻る'); await H.push(p, 'a'); for (let i = 0; i < 5; i++) await H.push(p, 'down'); await H.push(p, 'a'); await H.until(() => g.st.ph === 'ride', 200);
  await H.push(p, 'b'); await H.until(() => g.st.ph === 'menu', 200, 'B … もどる'); await H.push(p, 'a'); for (let i = 0; i < 5; i++) await H.push(p, 'down'); await H.push(p, 'a'); await H.until(() => g.st.ph === 'ride', 200);
  // 「帰る？」: START で 開く・左右で 選ぶ・B で とじる
  await H.push(p, 'start'); assert.equal(g.ui.askBox.hidden, false); assert.deepEqual(p.ring, ['続ける'], 'はじめは「続ける」'); await H.push(p, 'right'); assert.deepEqual(p.ring, ['帰る']); await H.push(p, 'left'); await H.push(p, 'a'); assert.equal(g.ui.askBox.hidden, true); await H.push(p, 'start'); await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, true); assert.equal(g.st.ph, 'ride');
  await H.push(p, 'right'); const ride = g.st.my.ride; await H.push(p, 'a'); await H.until(() => g.st.ph === 'race' && clock.now + g.off > g.st.t0, 4000, '出発'); assert.equal(g.st.my.ride, ride);
  // 走る: 曲がる・ブレーキ・技・「帰る？」の 間は ハンドルに ならない
  p.hands = true; assert.equal(p.I.hotDirs(), false); p.gp.axes[0] = 0.9; await H.run(3); assert.equal(g.st.inp.x, 1); p.gp.axes[0] = 0; p.down_.add(14).add(1); await H.run(3); assert.deepEqual([g.st.inp.x, g.st.inp.brake], [-1, true]); p.down_.clear(); g.st.r.gauge = 1; await H.push(p, 'a'); assert.ok(g.st.uses > 0 && g.st.r.gauge < 1, '技');
  p.gp.axes[0] = 1; await H.push(p, 'start'); assert.deepEqual([g.ui.askBox.hidden, g.st.inp.x, p.ring.join()], [false, 0, '続ける'], 'たおした ままの スティックでは、選ぶ 所も 動かない'); p.gp.axes[0] = 0; await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, true); p.hands = false;
  p.keep = true; await H.until(() => g.st.done, 20000, 'ゴール'); assert.ok(p.read_); p.hands = true; p.gp.axes[0] = -1; await H.until(() => g.st.ph === 'result', 4000, '結果');
  // 結果: 走って いた 時の スティック・A の 連打では 決まらない
  p.down_.add(0); await H.run(6); p.down_.delete(0); await H.run(6); assert.equal(g.st.ph, 'result'); assert.match(p.ring.join(), /広間へ/); p.gp.axes[0] = 0; await H.run(60);
  await H.push(p, 'left'); assert.match(p.ring.join(), /もう一度/); await H.push(p, 'right'); await H.push(p, 'left'); await H.push(p, 'a'); await H.until(() => g.st.ph === 'menu', 300, 'もう一度');
  await H.push(p, 'b'); assert.equal(g.ui.askBox.hidden, false); await H.push(p, 'right'); await H.push(p, 'a'); await H.until(() => b.s.map === FD_LOBBY, 600, '広間へ');
}));
test('ボスを抜く: 遊び方 → ミッション → コース。エースを えらぶ・1つずつ もどる・「もう一度」でも おぼえて いる。1人の 時は 2つだけ', { timeout: 300000 }, () => dom(async () => {
  size(844, 390); const { world, bots } = await world_(11, 2), run = startFdRun(world, bots.map((b) => b.s), 'race', 1), ps = bots.map((b) => new PadBot(world, b)), H = hands(world, bots, ps), [p, q] = ps, u = () => p.g.ui, o = () => run.st.opt; ps.forEach((x, i) => { x.g.game.field.mapId = bots[i].s.map; });
  await H.until(() => ps.every((x) => x.g.st), 600); await H.run(20); await H.push(p, 'right'); await H.push(p, 'a'); assert.equal(u().step, 'mission'); assert.equal(u().cards.length, 3); assert.match(p.ring.join(), /エースを勝たせる/, 'はじめは エース');
  await H.push(p, 'left'); assert.equal(o().mission, 'all'); assert.ok(!u().btns.some((b) => /ママ/.test(b.text)), 'エースを えらぶ 所は、エースの 時だけ'); await H.push(p, 'left'); assert.equal(o().mission, 'all', 'はし'); await H.push(p, 'right'); await H.push(p, 'down'); assert.match(p.ring.join(), /コースへ/);
  await H.push(p, 'left'); assert.match(p.ring.join(), /ママ/); await H.push(p, 'a'); assert.deepEqual([o().mission, o().ace], ['ace', 1]); assert.match(q.root.text, /ソラが選んでいます.*エースを勝たせる（ママ）/); await H.push(p, 'right'); await H.push(p, 'a'); assert.equal(u().step, 'course');
  await H.push(p, 'b'); assert.equal(u().step, 'mission'); await H.push(p, 'b'); assert.equal(u().step, 'mode'); await H.push(p, 'a'); await H.push(p, 'a'); assert.equal(u().step, 'mission', '札で きめても 先へは 進まない'); assert.match(p.ring.join(), /ママ/, 'エースの 名前へ'); u().cards[1].click(); assert.equal(u().step, 'mission');
  size(390, 844); await H.push(p, 'up'); assert.match(p.ring.join(), /エースを勝たせる/); await H.push(p, 'right'); assert.match(p.ring.join(), /ママ/, '縦の 画面でも 名前へ とどく'); await H.push(p, 'left'); await H.push(p, 'a'); assert.equal(o().ace, 0); await H.push(p, 'right'); await H.push(p, 'a'); assert.equal(o().ace, 1); await H.push(p, 'down'); for (let i = 0; i < 4; i++) await H.push(p, 'right'); assert.match(p.ring.join(), /コースへ/); await H.push(p, 'a'); size(844, 390); assert.equal(u().step, 'course'); await H.push(p, 'a'); await H.until(() => ps.every((x) => x.g.st.ph === 'ride'), 300, '乗り物へ');
  assert.match(p.root.text, /エースを勝たせる.*ママが、.+より先にゴール/); assert.match(q.root.text, /あなたが、.+より先にゴール/); for (const x of ps) await H.push(x, 'a'); await H.until(() => run.st.ph === 'load', 300); await H.run(20); assert.match(q.root.text, /あなたが、.+より先にゴール.*助ける.*風よけ/s);
  await H.until(() => run.st.ph === 'result', 30000, '結果'); await H.run(60); assert.ok(run.st.res.vd); await H.push(p, 'left'); assert.match(p.ring.join(), /もう一度/); await H.push(p, 'a'); await H.until(() => p.g.st.ph === 'menu', 300); await H.run(10); await H.push(p, 'a'); assert.equal(u().step, 'mission'); assert.deepEqual([o().mode, o().mission, o().ace], ['boss', 'ace', 1]);
  q.g.ev(['q']); q.g.send(true); await H.until(() => p.g.st.ps.size === 1 && o().ace === 0, 300); await H.run(5); assert.equal(u().cards.length, 2); assert.doesNotMatch(p.root.text, /家族みんな|1人も残さず/);
}));
test('家族が 選んで いる 時・決めた 後は、さわる 時と 同じく 動かない。キーボードも 同じ。さわると わくが 消える', { timeout: 300000 }, () => dom(async () => {
  size(844, 390); const { world, bots } = await world_(9, 2), run = startFdRun(world, bots.map((b) => b.s), 'race', 1), ps = bots.map((b) => new PadBot(world, b)), H = hands(world, bots, ps), [p, q] = ps; ps.forEach((x, i) => { x.g.game.field.mapId = bots[i].s.map; });
  await H.until(() => ps.every((x) => x.g.st), 600); await H.run(20); const opt = JSON.stringify(run.st.opt); for (const k of ['right', 'down', 'a', 'left']) await H.push(q, k); assert.equal(JSON.stringify(run.st.opt), opt); assert.equal(run.st.ph, 'menu'); assert.deepEqual(q.ring, []);
  await H.push(q, 'b'); assert.deepEqual(q.ring, ['続ける']); await H.push(q, 'a'); assert.ok(q.g.ui.askBox.hidden && /^famdun_race/.test(bots[1].s.map));
  const key = async (x, a) => { x.I.emit(a); await H.run(8); }; p.gp.connected = false; await H.run(5); await key(p, 'right'); assert.equal(p.g.st.opt.mode, 'boss'); await key(p, 'left'); await key(p, 'a'); await key(p, 'down'); await key(p, 'a'); await H.until(() => run.st.ph === 'ride', 200, 'キーボード'); assert.equal(p.ring.length, 1); p.root.on.pointerdown(); assert.deepEqual(p.ring, []);
  await H.until(() => q.g.st.ph === 'ride', 200); await H.push(q, 'right'); const r = q.g.st.my.ride; assert.equal(r, q.g.st.rides[1].id); await H.push(q, 'a'); assert.ok(q.g.st.my.ok); await H.push(q, 'right'); await H.push(q, 'down'); assert.equal(q.g.st.my.ride, r); assert.deepEqual(q.ring, []); assert.equal(run.st.ph, 'ride');
  // おくれて 来た 前の 答えで、えらんだ 所が もどらない
  const L = p.g.st.rides; p.down = p.up = 90; for (let i = 0; i < 4; i++) { p.I.emit('right'); await H.run(3); } assert.equal(p.g.st.my.ride, L[4].id); await H.run(40); assert.equal(p.g.st.my.ride, L[4].id);
}));
